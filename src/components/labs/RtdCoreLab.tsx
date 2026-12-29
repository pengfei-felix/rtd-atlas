import { useMemo, useState } from 'react';

interface CandidateLot {
  id: string;
  tag: string;
  qtimeScore: number; // 0-100 越高越紧迫
  crScore: number; // 0-100 越高越滞后
  setupScore: number; // 0-100 越高换型越小
  wipScore: number; // 0-100 越高越需补下游饥饿
  note: string;
  p0FailKey?: 'qual' | 'reticlePm' | 'consumable';
  p0ReasonCode?: string;
  p0ReasonDesc?: string;
}

const LOTS: CandidateLot[] = [
  {
    id: 'LOT-A01 (Q-Time 告急)',
    tag: 'QT=18m',
    qtimeScore: 96,
    crScore: 72,
    setupScore: 35,
    wipScore: 55,
    note: '清洗后栅氧前窗仅剩 18 min，需换型 15 min',
    p0FailKey: 'reticlePm',
    p0ReasonCode: 'P0_AUX_RETICLE_IN_PM',
    p0ReasonDesc: '唯一配套光罩正处于 SEMI E109 Haze 周期检视 PM，硬过滤剔除并触发异常升级报警',
  },
  {
    id: 'LOT-B08 (同族零换型)',
    tag: 'Setup=0',
    qtimeScore: 22,
    crScore: 48,
    setupScore: 98,
    wipScore: 60,
    note: '与当前机台配方一致，无换型损耗但交期充裕',
    p0FailKey: 'consumable',
    p0ReasonCode: 'P0_RUL_BELOW_LOT_NEED',
    p0ReasonDesc: '当前腔室剩余 RF Hours 仅够 14 片（不足整批 25 片），为防批中停机锁腔执行 P0 禁派',
  },
  {
    id: 'LOT-C15 (Hot 滞后批)',
    tag: 'CR=0.62',
    qtimeScore: 45,
    crScore: 95,
    setupScore: 40,
    wipScore: 70,
    note: '大客户加急 Lot，交期严重滞后',
    p0FailKey: 'qual',
    p0ReasonCode: 'P0_CHAMBER_UNQUALIFIED',
    p0ReasonDesc: '该关键层在当前腔室的 MES Qualification 已超期（需先跑 Pilot 复测），硬约束一票否决',
  },
  {
    id: 'LOT-D22 (保瓶颈补料)',
    tag: 'WIP-Starve',
    qtimeScore: 35,
    crScore: 64,
    setupScore: 72,
    wipScore: 96,
    note: '下游 EUV 光刻机队列低于安全水位，急需上游精准输血',
  },
  {
    id: 'LOT-E04 (均衡普通批)',
    tag: 'STD',
    qtimeScore: 58,
    crScore: 60,
    setupScore: 78,
    wipScore: 50,
    note: '全部资质、辅助资源与耗材寿命合规，小换型即可上机',
  },
];

const VENDORS = [
  {
    name: 'Applied Materials SmartFactory Rx / APF',
    origin: '国际标杆',
    tier: 'L2–L3',
    latency: '< 300 ms',
    core: '图形化 Activity 规则流 + 实时状态缓存 + 广泛生态插件',
    bestFor: '全球 300mm 逻辑/存储晶圆厂主流 RTD 工业基线',
  },
  {
    name: 'INFICON FPS (Factory Scheduler / FabTime)',
    origin: '国际标杆',
    tier: 'L3–L4',
    latency: '秒级 ~ 分钟级',
    core: 'Next-Arrival 前瞻排程 + 数字孪生状态快照 + OEE/CT 归因',
    bestFor: '多约束瓶颈区前瞻预约与跨区物流平衡',
  },
  {
    name: 'Flexciton (Hybrid MILP/CP + AI)',
    origin: '国际标杆',
    tier: 'L4',
    latency: '1–4 min (RTS)',
    core: '分解式 MILP/CP 滚动时域优化 + 秒级 RTD 规则兜底执行',
    bestFor: 'Litho 光罩双资源 / Diffusion 组炉 / Timelink Q-Time 走廊',
  },
  {
    name: 'IBM SiView Standard / Siemens Opcenter',
    origin: '国际标杆',
    tier: 'L2–L3',
    latency: '< 500 ms',
    core: 'MES 事务强一致紧耦合规则库 + APS/RTD 统一主数据',
    bestFor: '超大规模 Foundry 高可靠防呆或车规 IDM 多产线协同',
  },
  {
    name: '国产主流 12 寸 CIM/RTD（上扬/赛美特/喆塔/格创等）',
    origin: '国产演进',
    tier: 'L2–L4',
    latency: '50–300 ms',
    core: '云原生微服务内存网格 + 可视化规则编排 + 局部 CP-SAT 求解器',
    bestFor: '国内 12 寸逻辑/存储/特色工艺厂自主可控替代与定制闭环',
  },
  {
    name: '头部 Fab 自研 Hybrid OR + Safe-Mask DRL',
    origin: '前沿架构',
    tier: 'L3–L5',
    latency: '< 100 ms (在线)',
    core: 'P0 硬约束安全掩码 + 异步 CP/MIP 预约 + 历史事件流 Shadow 回放',
    bestFor: '百亿美金级先进节点差异化算法迭代与暗灯工厂闭环',
  },
];

export function RtdCoreLab() {
  const [tab, setTab] = useState<'apf' | 'solver'>('apf');
  const [wQtime, setWQtime] = useState(40);
  const [wCr, setWCr] = useState(30);
  const [wSetup, setWSetup] = useState(20);
  const [wWip, setWWip] = useState(10);

  // P0 硬约束故障模拟开关（开启即代表现场发生该项硬约束不满足，触发 P0 直接剔除）
  const [p0QualFail, setP0QualFail] = useState(true);
  const [p0ReticlePm, setP0ReticlePm] = useState(false);
  const [p0ConsumableLow, setP0ConsumableLow] = useState(false);

  const totalW = Math.max(1, wQtime + wCr + wSetup + wWip);

  const { eligibleRanked, filteredOut } = useMemo(() => {
    const passed: Array<
      CandidateLot & { q: number; c: number; s: number; w: number; total: number }
    > = [];
    const blocked: CandidateLot[] = [];

    for (const lot of LOTS) {
      const isBlocked =
        (lot.p0FailKey === 'qual' && p0QualFail) ||
        (lot.p0FailKey === 'reticlePm' && p0ReticlePm) ||
        (lot.p0FailKey === 'consumable' && p0ConsumableLow);

      if (isBlocked) {
        blocked.push(lot);
      } else {
        const q = (lot.qtimeScore * wQtime) / totalW;
        const c = (lot.crScore * wCr) / totalW;
        const s = (lot.setupScore * wSetup) / totalW;
        const w = (lot.wipScore * wWip) / totalW;
        passed.push({ ...lot, q, c, s, w, total: q + c + s + w });
      }
    }

    passed.sort((a, b) => b.total - a.total);
    return { eligibleRanked: passed, filteredOut: blocked };
  }, [wQtime, wCr, wSetup, wWip, totalW, p0QualFail, p0ReticlePm, p0ConsumableLow]);

  const resetAll = () => {
    setWQtime(40);
    setWCr(30);
    setWSetup(20);
    setWWip(10);
    setP0QualFail(true);
    setP0ReticlePm(false);
    setP0ConsumableLow(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-1 text-xs">
          <button
            type="button"
            onClick={() => setTab('apf')}
            aria-pressed={tab === 'apf'}
            className={`rounded-md px-3 py-1.5 font-medium transition ${
              tab === 'apf'
                ? 'bg-[var(--bg-elevated)] text-[var(--primary)] shadow-sm'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            P0 硬过滤 + P3 多因子打分沙盘
          </button>
          <button
            type="button"
            onClick={() => setTab('solver')}
            aria-pressed={tab === 'solver'}
            className={`rounded-md px-3 py-1.5 font-medium transition ${
              tab === 'solver'
                ? 'bg-[var(--bg-elevated)] text-[var(--primary)] shadow-sm'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            国内外标杆平台与 L0–L5 架构矩阵
          </button>
        </div>
        {tab === 'apf' && (
          <button
            type="button"
            onClick={resetAll}
            className="rounded-md border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition hover:border-[var(--primary-border)] hover:text-[var(--primary)]"
          >
            重置默认状态 (40/30/20/10)
          </button>
        )}
      </div>

      {tab === 'apf' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* 左侧：P0 硬过滤模拟开关 + P3 权重滑块 */}
          <div className="space-y-4 lg:col-span-5">
            <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--fg)]">
                  阶段 1：P0 硬约束过滤（Hard Filter · 一票否决）
                </span>
                <span className="rounded border border-[var(--danger)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--danger)]">
                  剔除 {filteredOut.length} 批
                </span>
              </div>
              <p className="text-[11px] text-[var(--fg-muted)]">
                开启下列现场异常开关时，对应批次在进入打分层前即被 P0 剪枝剔除，权重再高也绝不允许违规上机：
              </p>

              {[
                {
                  id: 'p0-qual',
                  active: p0QualFail,
                  toggle: () => setP0QualFail((v) => !v),
                  label: '腔室未 Qual 拦截 (剔除 LOT-C15 Hot 批)',
                },
                {
                  id: 'p0-reticle',
                  active: p0ReticlePm,
                  toggle: () => setP0ReticlePm((v) => !v),
                  label: '唯一光罩在检视 PM (剔除 LOT-A01 急窗批)',
                },
                {
                  id: 'p0-rul',
                  active: p0ConsumableLow,
                  toggle: () => setP0ConsumableLow((v) => !v),
                  label: '腔体 RF 耗材余量不足整批 (剔除 LOT-B08)',
                },
              ].map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  role="switch"
                  aria-checked={sw.active}
                  onClick={sw.toggle}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                    sw.active
                      ? 'border-[var(--danger)] bg-[var(--bg-elevated)] font-semibold text-[var(--fg)]'
                      : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span>{sw.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      sw.active
                        ? 'border border-[var(--danger)] text-[var(--danger)]'
                        : 'border border-[var(--border)] text-[var(--fg-muted)]'
                    }`}
                  >
                    {sw.active ? 'BLOCKED' : 'PASS'}
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
              <div className="text-xs font-semibold text-[var(--fg)]">
                阶段 2：P3 归一化权重调节（仅对通过 P0 的合法候选生效）
              </div>
              {[
                { id: 'w-qt', label: 'Q-Time 紧迫度', val: wQtime, set: setWQtime, color: 'var(--danger)' },
                { id: 'w-cr', label: 'CR 交期 / Hot Lot', val: wCr, set: setWCr, color: 'var(--accent)' },
                { id: 'w-st', label: 'Setup 换型节省', val: wSetup, set: setWSetup, color: 'var(--primary)' },
                { id: 'w-wp', label: 'WIP 平衡 / 保瓶颈', val: wWip, set: setWWip, color: 'var(--ok)' },
              ].map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={item.id} className="flex items-center gap-1.5 text-[var(--fg-secondary)]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.label}
                    </label>
                    <span className="font-mono font-semibold text-[var(--fg)]">
                      {item.val} ({Math.round((item.val / totalW) * 100)}%)
                    </span>
                  </div>
                  <input
                    id={item.id}
                    aria-label={`${item.label}权重`}
                    type="range"
                    min={0}
                    max={100}
                    value={item.val}
                    onChange={(e) => item.set(Number(e.target.value))}
                    className="w-full accent-[var(--primary)]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 右侧：带刻度堆叠得分横条 + P0 剔除回执 */}
          <div className="space-y-3 lg:col-span-7" aria-live="polite">
            <div className="flex items-center justify-between px-1 text-[11px] font-mono text-[var(--fg-muted)]">
              <span>合法候选排序 ({eligibleRanked.length} Lots)</span>
              <span>得分标尺: 0 · 25 · 50 · 75 · 100</span>
            </div>

            {eligibleRanked.map((lot, idx) => (
              <div
                key={lot.id}
                className={`rounded-xl border p-3 transition ${
                  idx === 0
                    ? 'border-[var(--primary-border)] bg-[var(--primary-soft)]'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                        idx === 0
                          ? 'bg-[var(--primary)] text-white dark:text-slate-950'
                          : 'border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-[var(--fg)]">{lot.id}</span>
                    <span className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-secondary)]">
                      {lot.tag}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-[var(--primary)]">{lot.total.toFixed(1)} 分</span>
                </div>

                {/* 带 25/50/75 刻度的堆叠得分横条 */}
                <div className="relative mt-2">
                  <div className="flex h-3 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]">
                    <div
                      style={{ width: `${lot.q}%`, backgroundColor: 'var(--danger)' }}
                      title={`Q-Time 贡献: ${lot.q.toFixed(1)}`}
                    />
                    <div
                      style={{ width: `${lot.c}%`, backgroundColor: 'var(--accent)' }}
                      title={`CR/Hot 贡献: ${lot.c.toFixed(1)}`}
                    />
                    <div
                      style={{ width: `${lot.s}%`, backgroundColor: 'var(--primary)' }}
                      title={`Setup 贡献: ${lot.s.toFixed(1)}`}
                    />
                    <div
                      style={{ width: `${lot.w}%`, backgroundColor: 'var(--ok)' }}
                      title={`WIP 保瓶颈贡献: ${lot.w.toFixed(1)}`}
                    />
                  </div>
                  {[25, 50, 75].map((tick) => (
                    <span
                      key={tick}
                      style={{ left: `${tick}%` }}
                      className="pointer-events-none absolute top-0 h-3 w-px bg-[var(--border-strong)]"
                    />
                  ))}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-[var(--fg-secondary)]">{lot.note}</span>
                  <span className="font-mono text-[10px] text-[var(--fg-muted)]">
                    QT {lot.q.toFixed(0)} + CR {lot.c.toFixed(0)} + ST {lot.s.toFixed(0)} + WIP {lot.w.toFixed(0)}
                  </span>
                </div>
              </div>
            ))}

            {/* P0 硬过滤剔除池 */}
            {filteredOut.length > 0 && (
              <div className="rounded-xl border border-dashed border-[var(--danger)] bg-[var(--bg-subtle)] p-3">
                <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--danger)]">
                  P0 HARD-FILTERED OUT · 硬约束否决池（不参与 P3 加权打分）
                </div>
                <div className="mt-2 space-y-2">
                  {filteredOut.map((lot) => (
                    <div
                      key={lot.id}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--fg)] line-through opacity-80">{lot.id}</span>
                        <span className="rounded border border-[var(--danger)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--danger)]">
                          {lot.p0ReasonCode}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--fg-secondary)]">{lot.p0ReasonDesc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]">
                <th className="whitespace-nowrap px-3 py-2.5 font-semibold">平台 / 演进路线</th>
                <th className="whitespace-nowrap px-3 py-2.5 font-semibold">阵营</th>
                <th className="whitespace-nowrap px-3 py-2.5 font-semibold">谱系层级</th>
                <th className="whitespace-nowrap px-3 py-2.5 font-semibold">决策延迟</th>
                <th className="whitespace-nowrap px-3 py-2.5 font-semibold">核心技术机制</th>
                <th className="whitespace-nowrap px-3 py-2.5 font-semibold">典型适用定位</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {VENDORS.map((v) => (
                <tr key={v.name} className="hover:bg-[var(--bg-subtle)]">
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-[var(--fg)]">{v.name}</td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className="rounded border border-[var(--primary-border)] bg-[var(--primary-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--primary)]">
                      {v.origin}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono font-semibold text-[var(--accent)]">
                    {v.tier}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[var(--fg-secondary)]">{v.latency}</td>
                  <td className="px-3 py-2.5 text-[var(--fg-secondary)]">{v.core}</td>
                  <td className="px-3 py-2.5 text-[var(--fg-muted)]">{v.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
