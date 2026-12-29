import { useState } from 'react';
import { withBase } from '../lib/paths';

interface CimNode {
  id: string;
  domain: 'PLAN' | 'CORE' | 'EXEC' | 'LOOP';
  abbr: string;
  name: string;
  horizon: string;
  protocols: string[];
  role: string;
  interfaceWithRtd: string;
  pitfall: string;
  docSlug: string;
  // SVG 坐标布局 (viewBox 820 x 360)
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CimEdge {
  from: string;
  to: string;
  protocol: string;
  path: string;
  labelX: number;
  labelY: number;
}

const NODES: CimNode[] = [
  {
    id: 'aps',
    domain: 'PLAN',
    abbr: 'ERP / APS',
    name: '企业计划与高级排产',
    horizon: '周 ~ 天级',
    protocols: ['CONWIP / SA', 'B2MML / ISA-95'],
    role: '决定订单交付目标、晶圆投料计划（Wafer Start / CONWIP）与各区域宏观产能负荷平衡。',
    interfaceWithRtd: '经 RTS 向下输出 Lot 交期（Due Date）、目标 WIP 水位、瓶颈配额与 Critical Ratio 基准。',
    pitfall: '若 APS 忽视 Fab 真实有效产能与动态瓶颈漂移，会向 RTD 下发物理不可行的交期目标。',
    docSlug: 'method/aps-rts-rtd-loop',
    x: 195,
    y: 18,
    w: 195,
    h: 58,
  },
  {
    id: 'rts',
    domain: 'PLAN',
    abbr: 'RTS 短周期排程',
    name: '班次滚动时域调度 (CP/MIP)',
    horizon: '班次 ~ 小时级',
    protocols: ['Rolling Horizon', 'Reservation API'],
    role: '在未来 2~8 小时窗口内做跨站协同、组炉窗口规划、光罩双资源分配、PM/Seasoning 统筹与瓶颈预保护。',
    interfaceWithRtd: '向 RTD 下发推荐序列、辅助资源预约窗口（Reservation）与班次级规则权重偏置；RTD 反馈现场偏离。',
    pitfall: 'RTS 与 RTD 权责不清会导致“上层刚排完、下层秒推翻”，引发高频改派与 OHT 搬运抖动。',
    docSlug: 'method/aps-rts-rtd-loop',
    x: 430,
    y: 18,
    w: 205,
    h: 58,
  },
  {
    id: 'rtd',
    domain: 'CORE',
    abbr: 'RTD 实时派工引擎',
    name: 'P0 硬过滤 → P1 救窗 → P2 护瓶颈 → P3 打分 → P4 防抖',
    horizon: '毫秒 ~ 秒级',
    protocols: ['Event-Driven', 'Why-Not Trace'],
    role: '全厂执行层实时决策枢纽：按 P0–P4 漏斗完成资格/污染过滤、Q-Time 抢救、瓶颈保供、多目标打分与防抖锁定。',
    interfaceWithRtd: '承接 RTS 预约指引，汇聚 MES/EAP/AMHS/APC/FDC 实时状态，在 Port 释放或完工前夕秒级输出可回放派工指令。',
    pitfall: '把所有业务诉求堆成上千条无优先级的 if-else，缺少 P0 硬掩码、Shadow Mode 与历史回放门槛就贸然上线。',
    docSlug: 'method/rule-library',
    x: 225,
    y: 122,
    w: 370,
    h: 78,
  },
  {
    id: 'apc',
    domain: 'LOOP',
    abbr: 'APC / R2R & VM',
    name: '批次间过程控制与虚拟量测',
    horizon: '批级 ~ 片级',
    protocols: ['SEMI E133 PCS', 'd-EWMA / Kalman'],
    role: '基于 ADI/AEI/膜厚实测或虚拟量测（VM）动态修正下一批曝光剂量、套刻偏置、刻蚀或 CMP 抛光时长。',
    interfaceWithRtd: '经 SEMI E133 向 RTD 输出线程就绪态（APC Block / Feedback Freshness）与 SAW 先导片拆批/免检信号。',
    pitfall: '派工若在多机间盲目打散同一产品图层，会稀释 R2R 控制线程样本，诱发补偿过冲与返工激增。',
    docSlug: 'topics/apc-r2r-sampling',
    x: 20,
    y: 126,
    w: 170,
    h: 70,
  },
  {
    id: 'fdc',
    domain: 'LOOP',
    abbr: 'FDC / RMS',
    name: '故障侦测分类与配方管理',
    horizon: '0.1s 高频流',
    protocols: ['SEMI E125/E134 EDA', 'SEMI E42/E157'],
    role: '通过 Interface A (EDA) 高频采集腔室射频/气压/OES 传感流侦测漂移；RMS 管控 Recipe/PPID 版本与参数合法性。',
    interfaceWithRtd: '异常触发 Auto Chamber Hold 秒级同步 RTD P0 硬过滤剔除问题腔；RMS 校验失败直接阻断上机。',
    pitfall: 'FDC 锁腔未实时同步 RTD 会造成批次已搬至 Load Port 才报错退回，白白消耗 AMHS 运力与 Q-Time 余量。',
    docSlug: 'topics/exception-and-hold',
    x: 630,
    y: 126,
    w: 170,
    h: 70,
  },
  {
    id: 'mes',
    domain: 'EXEC',
    abbr: 'MES 制造执行',
    name: 'WIP / Route / Q-Time 真源',
    horizon: '实时事务级',
    protocols: ['Track-In/Out', 'Qual Matrix'],
    role: '维护全厂在制品（WIP）工艺路由、Lot 属性、机台/腔室认证矩阵（Qualification）与跨站 Q-Time 计时真源。',
    interfaceWithRtd: '向 RTD 推送进出站、Hold、返工与资质变更事件；对 RTD 输出执行最终业务过账与防呆校验。',
    pitfall: 'MES 缺乏 Chamber 级细粒度模型或事件延迟，会让 RTD 排出“纸面合法、现场卡料”的幽灵派工。',
    docSlug: 'method/system-architecture',
    x: 75,
    y: 266,
    w: 205,
    h: 66,
  },
  {
    id: 'eap',
    domain: 'EXEC',
    abbr: 'EAP / Tool',
    name: '设备自动化 · Chamber / RPT',
    horizon: '毫秒 ~ 秒级',
    protocols: ['SEMI E40/E94', 'SEMI E90/E116'],
    role: '通过 GEM300 协议栈直连机台与各工艺腔，执行 Control/Process Job 下发、单片轨迹追踪与 E10/E116 状态采集。',
    interfaceWithRtd: '向 RTD 实时反馈腔室级健康态、剩余加工时间（RPT）与 Load Port 状态，承接 RTD 派工指令落地。',
    pitfall: '仅上报整机级（Tool-level）状态而屏蔽单腔 PM/Seasoning 与 RPT，会导致 Cluster Tool 产能严重误判。',
    docSlug: 'method/data-model',
    x: 310,
    y: 266,
    w: 200,
    h: 66,
  },
  {
    id: 'amhs',
    domain: 'EXEC',
    abbr: 'MCS / AMHS',
    name: 'OHT 天车 · Stocker · Reticle ETA',
    horizon: '秒 ~ 分钟级',
    protocols: ['SEMI E84/E87', 'SEMI E82/E88/E109'],
    role: '统筹全厂 OHT 天车轨道、Stocker 储位、Reticle Pod 库与 Load Port 光电交接，执行 FOUP 与光罩物理流转。',
    interfaceWithRtd: '向 RTD 提供精准搬运 ETA、空盒水位与端口拥堵度；执行 RTD 下发的 Pre-position（预搬送）指令。',
    pitfall: 'RTD 忽略 OHT 到达耗时与远端光罩调拨延迟，是光刻与刻蚀瓶颈机台产生空转（White Space）的头号元凶。',
    docSlug: 'topics/amhs-mcs-coupling',
    x: 540,
    y: 266,
    w: 205,
    h: 66,
  },
];

const EDGES: CimEdge[] = [
  {
    from: 'aps',
    to: 'rts',
    protocol: 'CONWIP / Due Date',
    path: 'M 390 47 L 430 47',
    labelX: 410,
    labelY: 36,
  },
  {
    from: 'aps',
    to: 'rtd',
    protocol: 'CR / WIP Quota',
    path: 'M 292 76 L 340 122',
    labelX: 280,
    labelY: 102,
  },
  {
    from: 'rts',
    to: 'rtd',
    protocol: '预约序列 / 权重偏置',
    path: 'M 525 76 L 478 122',
    labelX: 548,
    labelY: 102,
  },
  {
    from: 'apc',
    to: 'rtd',
    protocol: 'SEMI E133 APC',
    path: 'M 190 161 L 225 161',
    labelX: 207,
    labelY: 115,
  },
  {
    from: 'fdc',
    to: 'rtd',
    protocol: 'Chamber Hold / RMS',
    path: 'M 630 161 L 595 161',
    labelX: 615,
    labelY: 115,
  },
  {
    from: 'rtd',
    to: 'mes',
    protocol: 'WIP / Q-Time 事件',
    path: 'M 310 200 L 195 266',
    labelX: 222,
    labelY: 232,
  },
  {
    from: 'rtd',
    to: 'eap',
    protocol: 'SEMI E40 / E94 PJM/CJM',
    path: 'M 410 200 L 410 266',
    labelX: 410,
    labelY: 236,
  },
  {
    from: 'rtd',
    to: 'amhs',
    protocol: 'ETA / Pre-position',
    path: 'M 510 200 L 625 266',
    labelX: 602,
    labelY: 232,
  },
  {
    from: 'mes',
    to: 'eap',
    protocol: 'SEMI E90 / E116',
    path: 'M 280 299 L 310 299',
    labelX: 295,
    labelY: 348,
  },
  {
    from: 'eap',
    to: 'amhs',
    protocol: 'SEMI E84 / E87 / E109',
    path: 'M 510 299 L 540 299',
    labelX: 525,
    labelY: 348,
  },
  {
    from: 'eap',
    to: 'fdc',
    protocol: 'SEMI E125/E134 EDA',
    path: 'M 495 266 Q 695 252 715 196',
    labelX: 688,
    labelY: 236,
  },
  {
    from: 'apc',
    to: 'eap',
    protocol: 'Recipe Offset',
    path: 'M 105 196 Q 125 252 320 266',
    labelX: 132,
    labelY: 236,
  },
];

export interface CimArchitectureProps {
  base?: string;
}

export default function CimArchitecture(_props: CimArchitectureProps) {
  const [selectedId, setSelectedId] = useState<string>('rtd');
  const active = NODES.find((n) => n.id === selectedId) ?? NODES[2];

  const isEdgeActive = (e: CimEdge) => e.from === selectedId || e.to === selectedId;
  const connectedNodeIds = new Set<string>([
    selectedId,
    ...EDGES.filter(isEdgeActive).flatMap((e) => [e.from, e.to]),
  ]);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-md)] sm:p-6">
      {/* 顶栏说明与快捷键盘选择胶囊 */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--fg-muted)]">
          <span className="inline-block h-2 w-2 rounded-full bg-[var(--primary)]" />
          <span>300MM FAB CIM SPATIAL TOPOLOGY · 点击拓扑节点高亮协议链路</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {NODES.map((n) => {
            const sel = n.id === selectedId;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                aria-pressed={sel}
                className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] transition ${
                  sel
                    ? 'border-[var(--primary)] bg-[var(--primary)] font-semibold text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:border-[var(--primary-border)] hover:text-[var(--fg)]'
                }`}
              >
                {n.abbr.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 空间分层交互 SVG 拓扑图 */}
      <div className="cleanroom-grid overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2">
        <svg
          viewBox="0 0 820 360"
          className="min-w-[660px] w-full select-none"
          role="img"
          aria-label="半导体 Fab CIM 空间分层架构与 SEMI 标准协议交互拓扑图"
        >
          {/* 三层空间域背景分隔带 */}
          <rect
            x="170"
            y="8"
            width="485"
            height="78"
            rx="10"
            fill="var(--bg-elevated)"
            fillOpacity="0.45"
            stroke="var(--border)"
            strokeDasharray="4 4"
          />
          <text x="182" y="21" fill="var(--fg-muted)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
            PLANNING DOMAIN · 计划排程域
          </text>

          <rect
            x="55"
            y="252"
            width="710"
            height="102"
            rx="10"
            fill="var(--bg-elevated)"
            fillOpacity="0.45"
            stroke="var(--border)"
            strokeDasharray="4 4"
          />
          <text x="68" y="264" fill="var(--fg-muted)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
            EXECUTION TRIANGLE · 实时执行与物理搬运三角
          </text>

          {/* 拓扑协议连线 */}
          {EDGES.map((edge, idx) => {
            const hi = isEdgeActive(edge);
            return (
              <g key={idx} opacity={hi ? 1 : 0.34}>
                <path
                  d={edge.path}
                  fill="none"
                  stroke={hi ? 'var(--primary)' : 'var(--fg-muted)'}
                  strokeWidth={hi ? 2.1 : 1.2}
                  strokeDasharray={hi ? undefined : '3 3'}
                />
                <rect
                  x={edge.labelX - edge.protocol.length * 3.1 - 6}
                  y={edge.labelY - 8}
                  width={edge.protocol.length * 6.2 + 12}
                  height={14}
                  rx={4}
                  fill="var(--bg-elevated)"
                  stroke={hi ? 'var(--primary-border)' : 'var(--border)'}
                  strokeWidth="1"
                />
                <text
                  x={edge.labelX}
                  y={edge.labelY + 2}
                  textAnchor="middle"
                  fill={hi ? 'var(--primary)' : 'var(--fg-muted)'}
                  fontSize="8.3"
                  fontWeight={hi ? '700' : '500'}
                  fontFamily="var(--font-mono)"
                >
                  {edge.protocol}
                </text>
              </g>
            );
          })}

          {/* 节点渲染 */}
          {NODES.map((node) => {
            const isSel = node.id === selectedId;
            const isNeighbor = connectedNodeIds.has(node.id);
            const isCore = node.domain === 'CORE';
            const isLoop = node.domain === 'LOOP';

            const strokeColor = isSel
              ? 'var(--primary)'
              : isCore
                ? 'var(--primary-border)'
                : isLoop
                  ? 'var(--accent-border)'
                  : 'var(--border-strong)';

            const fillBg = isSel
              ? 'var(--primary-soft)'
              : isCore
                ? 'var(--bg-elevated)'
                : 'var(--bg-elevated)';

            return (
              <g
                key={node.id}
                onClick={() => setSelectedId(node.id)}
                className="cursor-pointer"
                opacity={isNeighbor ? 1 : 0.55}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx={10}
                  fill={fillBg}
                  stroke={strokeColor}
                  strokeWidth={isSel ? 2.2 : isCore ? 1.6 : 1.1}
                />

                {/* 节点顶栏：名称与时间尺度 */}
                <text
                  x={node.x + 12}
                  y={node.y + 21}
                  fill={isSel || isCore ? 'var(--primary)' : isLoop ? 'var(--accent)' : 'var(--fg)'}
                  fontSize={isCore ? '12.5' : '11.2'}
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {node.abbr}
                </text>
                <text
                  x={node.x + node.w - 10}
                  y={node.y + 20}
                  textAnchor="end"
                  fill="var(--accent)"
                  fontSize="8.8"
                  fontWeight="600"
                  fontFamily="var(--font-mono)"
                >
                  {node.horizon}
                </text>

                {/* 副标题 / 核心漏斗 */}
                <text
                  x={node.x + 12}
                  y={node.y + 39}
                  fill="var(--fg-secondary)"
                  fontSize={isCore ? '10' : '9.5'}
                  fontWeight={isCore ? '600' : '400'}
                >
                  {node.name}
                </text>

                {/* RTD 核心引擎专属 P0-P4 管道微胶囊 */}
                {isCore ? (
                  <g>
                    {[
                      { code: 'P0 硬过滤', c: 'var(--danger)' },
                      { code: 'P1 救窗', c: 'var(--accent)' },
                      { code: 'P2 护瓶颈', c: 'var(--primary)' },
                      { code: 'P3 打分', c: 'var(--ok)' },
                      { code: 'P4 防抖', c: 'var(--fg-secondary)' },
                    ].map((st, idx) => {
                      const bx = node.x + 12 + idx * 70;
                      const by = node.y + 49;
                      return (
                        <g key={st.code}>
                          <rect
                            x={bx}
                            y={by}
                            width={64}
                            height={19}
                            rx={4}
                            fill="var(--bg-subtle)"
                            stroke="var(--border-strong)"
                          />
                          <text
                            x={bx + 32}
                            y={by + 13}
                            textAnchor="middle"
                            fill={st.c}
                            fontSize="8.5"
                            fontWeight="700"
                            fontFamily="var(--font-mono)"
                          >
                            {st.code}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ) : (
                  node.h >= 64 && (
                    <text
                      x={node.x + 12}
                      y={node.y + 55}
                      fill="var(--fg-muted)"
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                    >
                      {node.protocols.join(' · ')}
                    </text>
                  )
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* 选中节点接口契约与踩坑详情 */}
      <div
        className="mt-4 grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:grid-cols-3 sm:p-5"
        aria-live="polite"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--primary)]">
              {active.abbr} · {active.horizon}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{active.role}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {active.protocols.map((p) => (
              <span
                key={p}
                className="rounded border border-[var(--primary-border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--primary)]"
              >
                {p}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ok)]">
            与 RTD 的实时接口契约
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{active.interfaceWithRtd}</p>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              产线一线踩坑点
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{active.pitfall}</p>
          </div>
          <a
            href={withBase(active.docSlug)}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            深入阅读 {active.abbr} 专题文档 →
          </a>
        </div>
      </div>
    </div>
  );
}
