import { useState } from 'react';

interface LayerNode {
  id: string;
  abbr: string;
  name: string;
  horizon: string;
  role: string;
  interfaceWithRtd: string;
  pitfall: string;
  docSlug: string;
  highlight?: boolean;
}

const LAYERS: LayerNode[] = [
  {
    id: 'aps',
    abbr: 'ERP / APS',
    name: '企业计划与高级排产',
    horizon: '周 ~ 天级',
    role: '决定订单交付目标、晶圆投料计划（Wafer Start / CONWIP）与各区域宏观产能负荷平衡。',
    interfaceWithRtd: '向下输出 Lot 交期（Due Date）、目标 WIP 水位、瓶颈配额与 Critical Ratio 基准。',
    pitfall: '若 APS 忽视 Fab 真实有效产能与动态瓶颈漂移，会向 RTD 下发物理不可行的交期目标。',
    docSlug: 'method/aps-rts-rtd-loop',
  },
  {
    id: 'rts',
    abbr: 'RTS',
    name: '中短期实时调度',
    horizon: '小时 ~ 班次级',
    role: '在未来 2~8 小时窗口内做跨站协同、组炉窗口规划、PM/Seasoning 统筹与瓶颈预保护。',
    interfaceWithRtd: '向 RTD 下发推荐序列、预约窗口（Reservation）与班次级规则权重偏置。',
    pitfall: 'RTS 与 RTD 权责不清会导致“上层刚排完、下层秒推翻”，引发高频改派抖动。',
    docSlug: 'method/rts-rtd',
  },
  {
    id: 'rtd',
    abbr: 'RTD',
    name: '实时派工引擎（核心）',
    horizon: '秒 ~ 分钟级',
    role: '执行 Filter（资格与硬约束过滤）→ Score/Rank（多维打分排序）→ Anti-thrashing（防抖锁定）。',
    interfaceWithRtd: '承上启下的实时决策中枢：在机台空闲、Lot 完工或 Port 释放瞬间给出带理由、可回放的派工指令。',
    pitfall: '把所有业务诉求堆成几百条不可维护的 if-else，没有 Shadow Mode 与回放门槛就贸然上线。',
    docSlug: 'method/rule-library',
    highlight: true,
  },
  {
    id: 'mes',
    abbr: 'MES',
    name: '制造执行系统',
    horizon: '实时事务级',
    role: '维护在制品（WIP）路由、Lot 状态、工艺规格、Equipment/Chamber 资质与 Q-Time 计时真源。',
    interfaceWithRtd: '向 RTD 推送 Track-In / Track-Out、Hold、Rework、EQP State 变更事件；接收并校验派工结果。',
    pitfall: 'MES 状态同步延迟或腔体级数据缺失，会让 RTD 排出“纸面可行、现场报错”的幽灵派工。',
    docSlug: 'method/system-architecture',
  },
  {
    id: 'eap',
    abbr: 'EAP',
    name: '设备自动化程序',
    horizon: '毫秒 ~ 秒级',
    role: '通过 SECS/GEM 直连机台与腔体，负责 Recipe 下发、Load Port 交互、载具校验与异常上报。',
    interfaceWithRtd: '反馈真实机台/腔体可用性、加工剩余时间（RPT）与实际进出料事件，支撑精确预测。',
    pitfall: '仅采集 Tool 级状态而缺乏 Chamber 级实时事件，在 Etch/TF 区会导致严重误判。',
    docSlug: 'method/data-model',
  },
  {
    id: 'amhs',
    abbr: 'MCS / AMHS',
    name: '物料控制与天车系统',
    horizon: '秒 ~ 分钟级',
    role: '调度 OHT 天车、Stocker、Reticle Pod 与 Load Port，完成 FOUP 与辅助资源的物理搬运。',
    interfaceWithRtd: '向 RTD 提供搬送 ETA 与 Port 拥堵度；接收 RTD 的 Pre-position（预搬送）与高优搬送请求。',
    pitfall: 'RTD 不看 OHT 到达时间与 Reticle 搬运耗时，是光刻区机台空转（White Space）的第一大来源。',
    docSlug: 'topics/amhs-mcs-coupling',
  },
];

interface Props {
  base: string;
}

export default function CimArchitecture({ base }: Props) {
  const [selectedId, setSelectedId] = useState<string>('rtd');
  const active = LAYERS.find((l) => l.id === selectedId) ?? LAYERS[2];

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-md)] sm:p-6">
      {/* 节点链条 */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {LAYERS.map((layer, idx) => {
          const isSelected = layer.id === selectedId;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => setSelectedId(layer.id)}
              className={`relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] shadow-[var(--shadow-sm)]'
                  : layer.highlight
                    ? 'border-[var(--primary-border)] bg-[var(--bg-subtle)] hover:border-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-[10px] text-[var(--fg-muted)]">L{idx + 1}</span>
                <span className="font-mono text-[10px] text-[var(--accent)]">{layer.horizon}</span>
              </div>
              <div
                className={`mt-1.5 font-mono text-sm font-bold ${
                  isSelected || layer.highlight ? 'text-[var(--primary)]' : 'text-[var(--fg)]'
                }`}
              >
                {layer.abbr}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-[var(--fg-muted)]">{layer.name}</div>
            </button>
          );
        })}
      </div>

      {/* 选中层详情 */}
      <div className="mt-5 grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:grid-cols-3 sm:p-5">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--primary)]">
            核心职责 · {active.horizon}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{active.role}</p>
        </div>
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ok)]">
            与 RTD 的接口边界
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{active.interfaceWithRtd}</p>
        </div>
        <div className="flex flex-col justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              一线工程常见坑点
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{active.pitfall}</p>
          </div>
          <a
            href={`${base}${active.docSlug}/`}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            深入阅读 {active.abbr} 专题文档 →
          </a>
        </div>
      </div>
    </div>
  );
}
