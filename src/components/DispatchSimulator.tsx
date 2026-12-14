import { useMemo, useState } from 'react';

type StrategyId = 'fifo' | 'cr' | 'qtime' | 'setup' | 'rtd';

interface SimLot {
  id: string;
  product: string;
  layer: string;
  reticle: string;
  priority: 'HOT' | 'ENG' | 'STD';
  arrivalMin: number; // 到达队列时间（相对当前 T=0，负值代表已等待时间）
  procMin: number; // 本站加工时长
  qtimeRemainMin: number | null; // 剩余 Q-Time（分钟），null 表示无 Q-Time 约束
  cr: number; // Critical Ratio (<1 滞后紧迫，>1 充裕)
  reticleReady: boolean; // 光罩是否已在机台/近端 Stocker
}

const CURRENT_RETICLE = 'RET-M4-28A';

const INITIAL_LOTS: SimLot[] = [
  {
    id: 'LOT-8841',
    product: 'N5-SOC',
    layer: 'M4',
    reticle: 'RET-M4-28A',
    priority: 'STD',
    arrivalMin: -42,
    procMin: 28,
    qtimeRemainMin: null,
    cr: 1.18,
    reticleReady: true,
  },
  {
    id: 'LOT-8849',
    product: 'N5-AI',
    layer: 'VIA3',
    reticle: 'RET-V3-11C',
    priority: 'HOT',
    arrivalMin: -18,
    procMin: 24,
    qtimeRemainMin: 55,
    cr: 0.72,
    reticleReady: true,
  },
  {
    id: 'LOT-8852',
    product: 'N7-RF',
    layer: 'POLY',
    reticle: 'RET-PY-07B',
    priority: 'STD',
    arrivalMin: -35,
    procMin: 30,
    qtimeRemainMin: 38,
    cr: 0.88,
    reticleReady: true,
  },
  {
    id: 'LOT-8856',
    product: 'N5-SOC',
    layer: 'M4',
    reticle: 'RET-M4-28A',
    priority: 'STD',
    arrivalMin: -12,
    procMin: 26,
    qtimeRemainMin: 95,
    cr: 1.05,
    reticleReady: true,
  },
  {
    id: 'LOT-8860',
    product: 'N5-GPU',
    layer: 'M5',
    reticle: 'RET-M5-90X',
    priority: 'ENG',
    arrivalMin: -28,
    procMin: 22,
    qtimeRemainMin: null,
    cr: 0.64,
    reticleReady: false, // 光罩仍在远端 Stocker，需搬运 14 min
  },
  {
    id: 'LOT-8864',
    product: 'N5-AI',
    layer: 'VIA3',
    reticle: 'RET-V3-11C',
    priority: 'STD',
    arrivalMin: -8,
    procMin: 25,
    qtimeRemainMin: 68,
    cr: 0.94,
    reticleReady: true,
  },
];

const STRATEGIES: { id: StrategyId; label: string; short: string; desc: string }[] = [
  {
    id: 'rtd',
    label: 'RTD 多目标综合',
    short: 'Filter → Score → Anti-thrash',
    desc: '先做辅助资源可用性过滤，再按 Q-Time 紧迫度、Hot Lot、CR 与 Reticle 同罩聚合综合打分，平衡违规率与换罩损耗。',
  },
  {
    id: 'fifo',
    label: 'FIFO 先到先服务',
    short: 'First-In First-Out',
    desc: '严格按入站先后排程。最公平，但对 Q-Time 硬窗、Hot Lot 与换罩切换完全盲视。',
  },
  {
    id: 'cr',
    label: 'CR 紧迫度优先',
    short: 'Critical Ratio',
    desc: '优先排交期最紧的 Lot（CR 越小越靠前）。有利于改善 OTD，但容易忽视 Q-Time 与光罩就绪状态导致机台空等。',
  },
  {
    id: 'qtime',
    label: 'Q-Time 余量优先',
    short: 'Min Slack First',
    desc: '把 Q-Time 剩余最短的 Lot 提到最前。可将超时风险压到最低，但频繁切换 Reticle 会抬高 Setup Loss。',
  },
  {
    id: 'setup',
    label: 'Setup 最小化',
    short: 'Same Reticle Campaign',
    desc: '优先连续加工与当前机台同 Reticle/Recipe 的 Lot。换罩损耗最低，但极易饿死高优/紧迫 Q-Time Lot。',
  },
];

interface ScheduledLot extends SimLot {
  startMin: number;
  endMin: number;
  setupMin: number;
  waitTotalMin: number;
  qtimeViolated: boolean;
  reason: string;
}

function simulate(strategy: StrategyId): {
  schedule: ScheduledLot[];
  qtimeViolations: number;
  totalSetupMin: number;
  avgWaitMin: number;
  oeePct: number;
} {
  const remaining = [...INITIAL_LOTS];
  const schedule: ScheduledLot[] = [];
  let now = 0;
  let activeReticle = CURRENT_RETICLE;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestScore = -Infinity;
    let bestReason = '';

    remaining.forEach((lot, idx) => {
      const sameReticle = lot.reticle === activeReticle;
      const reticlePenalty = lot.reticleReady ? 0 : 14;
      const setupCost = (sameReticle ? 0 : 10) + reticlePenalty;
      const slack = lot.qtimeRemainMin !== null ? lot.qtimeRemainMin - now : null;

      let score = 0;
      let reason = '';

      if (strategy === 'fifo') {
        score = -lot.arrivalMin; // 越早到越高
        reason = `入站排队 ${Math.abs(lot.arrivalMin)}m`;
      } else if (strategy === 'cr') {
        score = -lot.cr * 100;
        reason = `CR=${lot.cr.toFixed(2)}`;
      } else if (strategy === 'qtime') {
        score = slack !== null ? 500 - slack : -lot.arrivalMin;
        reason = slack !== null ? `Q-Time 余量 ${slack}m` : '无 Q-Time 约束';
      } else if (strategy === 'setup') {
        score = (sameReticle ? 200 : 0) - setupCost * 5 - lot.arrivalMin * 0.2;
        reason = sameReticle ? '同 Reticle 零换罩' : `需换罩 (${setupCost}m)`;
      } else {
        // RTD 综合打分：Filter（远端光罩降权等待预搬）+ Q-Time 硬窗保护 + Hot/CR + 同罩聚合
        const qtUrgency = slack !== null ? (slack <= 45 ? 160 : slack <= 75 ? 95 : 35) : 0;
        const prioBonus = lot.priority === 'HOT' ? 75 : lot.priority === 'ENG' ? 20 : 0;
        const crBonus = Math.max(0, (1.2 - lot.cr) * 80);
        const setupBonus = sameReticle ? 48 : 0;
        const readyPenalty = !lot.reticleReady && now < 20 ? -90 : 0;
        score = qtUrgency + prioBonus + crBonus + setupBonus + readyPenalty;

        const parts: string[] = [];
        if (qtUrgency >= 95) parts.push('Q-Time 保护');
        if (lot.priority === 'HOT') parts.push('Hot 升权');
        if (sameReticle) parts.push('同罩聚合');
        if (readyPenalty < 0) parts.push('等待光罩预搬');
        if (parts.length === 0) parts.push(`综合得分 ${Math.round(score)}`);
        reason = parts.join(' · ');
      }

      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
        bestReason = reason;
      }
    });

    const picked = remaining.splice(bestIdx, 1)[0];
    const sameReticle = picked.reticle === activeReticle;
    // 如果策略是 RTD 且等到 t>=20 才选远端光罩 Lot，视为已完成 Pre-position（免等待）
    const reticleWait = !picked.reticleReady && !(strategy === 'rtd' && now >= 20) ? 14 : 0;
    const setupMin = (sameReticle ? 0 : 10) + reticleWait;
    const startMin = now + setupMin;
    const endMin = startMin + picked.procMin;
    const qtimeViolated = picked.qtimeRemainMin !== null && startMin > picked.qtimeRemainMin;

    schedule.push({
      ...picked,
      startMin,
      endMin,
      setupMin,
      waitTotalMin: Math.abs(picked.arrivalMin) + startMin,
      qtimeViolated,
      reason: bestReason,
    });

    now = endMin;
    activeReticle = picked.reticle;
  }

  const totalProc = schedule.reduce((a, b) => a + b.procMin, 0);
  const totalSetupMin = schedule.reduce((a, b) => a + b.setupMin, 0);
  const qtimeViolations = schedule.filter((s) => s.qtimeViolated).length;
  const avgWaitMin = Math.round(schedule.reduce((a, b) => a + b.waitTotalMin, 0) / schedule.length);
  const oeePct = Math.round((totalProc / (totalProc + totalSetupMin)) * 100);

  return { schedule, qtimeViolations, totalSetupMin, avgWaitMin, oeePct };
}

export default function DispatchSimulator() {
  const [strategy, setStrategy] = useState<StrategyId>('rtd');
  const current = STRATEGIES.find((s) => s.id === strategy)!;
  const result = useMemo(() => simulate(strategy), [strategy]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--shadow-md)]">
      {/* 顶栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2 w-2 rounded-full bg-[var(--ok)] shadow-[0_0_8px_var(--ok)]" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--fg)]">
            MINI DISPATCH SIMULATOR
          </span>
          <span className="hidden rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-muted)] sm:inline">
            Tool: LITHO-07 · 当前光罩 {CURRENT_RETICLE}
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--fg-muted)]">6 Lots 实时排队推演</span>
      </div>

      {/* 策略切换 Tab */}
      <div className="border-b border-[var(--border)] px-5 py-3.5">
        <div className="flex flex-wrap gap-2">
          {STRATEGIES.map((s) => {
            const active = s.id === strategy;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStrategy(s.id)}
                className={`rounded-lg border px-3 py-1.5 text-left text-xs transition-all ${
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] font-semibold text-[var(--primary)] shadow-sm'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
                }`}
              >
                <div>{s.label}</div>
                <div className="font-mono text-[10px] opacity-75">{s.short}</div>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{current.desc}</p>
      </div>

      {/* KPI 指标对比条 */}
      <div className="grid grid-cols-2 gap-px border-b border-[var(--border)] bg-[var(--border)] sm:grid-cols-4">
        <div className="bg-[var(--bg-elevated)] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">Q-Time 违规数</div>
          <div
            className={`mt-1 font-mono text-xl font-bold ${
              result.qtimeViolations === 0 ? 'text-[var(--ok)]' : 'text-[var(--danger)]'
            }`}
          >
            {result.qtimeViolations} <span className="text-xs font-normal text-[var(--fg-muted)]">Lots</span>
          </div>
        </div>
        <div className="bg-[var(--bg-elevated)] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">换罩 / 等待损耗</div>
          <div className="mt-1 font-mono text-xl font-bold text-[var(--fg)]">
            {result.totalSetupMin} <span className="text-xs font-normal text-[var(--fg-muted)]">min</span>
          </div>
        </div>
        <div className="bg-[var(--bg-elevated)] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">平均排队时长</div>
          <div className="mt-1 font-mono text-xl font-bold text-[var(--fg)]">
            {result.avgWaitMin} <span className="text-xs font-normal text-[var(--fg-muted)]">min</span>
          </div>
        </div>
        <div className="bg-[var(--bg-elevated)] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">机台有效稼动率</div>
          <div className="mt-1 font-mono text-xl font-bold text-[var(--primary)]">
            {result.oeePct}
            <span className="text-xs font-normal text-[var(--fg-muted)]">%</span>
          </div>
        </div>
      </div>

      {/* 派工结果序列 */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-subtle)] font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
              <th className="px-4 py-2.5">顺序</th>
              <th className="px-4 py-2.5">Lot / 产品</th>
              <th className="px-4 py-2.5">Reticle 光罩</th>
              <th className="px-4 py-2.5">CR / 优先级</th>
              <th className="px-4 py-2.5">上机时刻</th>
              <th className="px-4 py-2.5">Q-Time 状态</th>
              <th className="px-4 py-2.5">派工命中理由</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {result.schedule.map((lot, idx) => (
              <tr key={lot.id} className="transition-colors hover:bg-[var(--primary-soft)]">
                <td className="px-4 py-2.5 font-mono font-bold text-[var(--primary)]">#{idx + 1}</td>
                <td className="px-4 py-2.5">
                  <div className="font-mono font-semibold text-[var(--fg)]">{lot.id}</div>
                  <div className="text-[11px] text-[var(--fg-muted)]">
                    {lot.product} · {lot.layer}
                  </div>
                </td>
                <td className="px-4 py-2.5 font-mono text-[11px]">
                  <span className="text-[var(--fg-secondary)]">{lot.reticle}</span>
                  {!lot.reticleReady && (
                    <span className="ml-1.5 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] text-[var(--accent)]">
                      远端 Stocker
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 font-mono">
                  <span className="mr-1.5 text-[var(--fg)]">{lot.cr.toFixed(2)}</span>
                  {lot.priority === 'HOT' && (
                    <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--danger)]">
                      HOT
                    </span>
                  )}
                  {lot.priority === 'ENG' && (
                    <span className="rounded bg-[var(--primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--primary)]">
                      ENG
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 font-mono text-[var(--fg-secondary)]">
                  T+{lot.startMin}m
                  {lot.setupMin > 0 && (
                    <span className="ml-1 text-[10px] text-[var(--accent)]">(+{lot.setupMin}m 换罩/等料)</span>
                  )}
                </td>
                <td className="px-4 py-2.5 font-mono">
                  {lot.qtimeRemainMin === null ? (
                    <span className="text-[var(--fg-muted)]">—</span>
                  ) : lot.qtimeViolated ? (
                    <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--danger)]">
                      超时 +{lot.startMin - lot.qtimeRemainMin}m
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--ok)]">
                      安全 (余 {lot.qtimeRemainMin - lot.startMin}m)
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-[var(--fg-secondary)]">{lot.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
