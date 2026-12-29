import { useMemo, useState } from 'react';
import { HorizontalGantt, type GanttItem } from './charts/CleanroomCharts';

type StrategyId = 'rtd' | 'fifo' | 'cr' | 'qtime' | 'setup';
type LotPriority = 'SUPER_HOT' | 'HOT' | 'ENG' | 'STD';

interface SimLot {
  id: string;
  product: string;
  layer: string;
  reticle: string;
  priority: LotPriority;
  arrivalMin: number; // 到达队列时间（相对当前 T=0，负值代表已等待时间）
  procMin: number; // 本站曝光加工时长
  qtimeRemainMin: number | null; // 距上机最晚允许时刻（分钟），null 表示无 Q-Time 约束
  cr: number; // Critical Ratio (<1 滞后紧迫，>1 充裕)
  reticleReady: boolean; // 光罩是否已在机台/近端 Stocker
}

const CURRENT_RETICLE = 'RET-M4-28A';

const BASE_LOTS: SimLot[] = [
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
    reticleReady: false, // 光罩仍在远端 Stocker，未预搬需等待 14 min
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

const SUPER_HOT_LOT: SimLot = {
  id: 'LOT-8899',
  product: 'N3-XPU',
  layer: 'EUV-V1',
  reticle: 'RET-EV-01Z',
  priority: 'SUPER_HOT',
  arrivalMin: -6,
  procMin: 20,
  qtimeRemainMin: 46,
  cr: 0.48,
  reticleReady: true,
};

const STRATEGIES: { id: StrategyId; label: string; short: string; desc: string }[] = [
  {
    id: 'rtd',
    label: 'RTD 多目标综合',
    short: 'P0 Filter → P1–P3 Score',
    desc: '按 P1 Q-Time 濒危保护、P2 Super Hot/Hot 急件与 P3 同罩聚合+预搬规避协同打分，可实时调节 Q-Time vs 同罩 Setup 交换比权重。',
  },
  {
    id: 'fifo',
    label: 'FIFO 先到先服务',
    short: 'First-In First-Out',
    desc: '严格按入站等待时长排程。规则极简，但对 Q-Time 硬窗、Super Hot 急件与换罩损耗完全盲视。',
  },
  {
    id: 'cr',
    label: 'CR 紧迫度优先',
    short: 'Critical Ratio',
    desc: '优先排交期最紧的 Lot（CR 越小越靠前）。有利于拉升 OTD，但易在 T<20m 盲抢远端未就绪光罩并引发 Q-Time 踩踏。',
  },
  {
    id: 'qtime',
    label: 'Q-Time 余量优先',
    short: 'Min Slack First',
    desc: '把 Q-Time 剩余宽裕度最短的 Lot 提到最前。可将超时风险压到极低，但频繁打断同光罩连跑导致 Setup 损耗上升。',
  },
  {
    id: 'setup',
    label: 'Setup 最小化',
    short: 'Same Reticle Campaign',
    desc: '优先连续加工与机台当前同 Reticle 的批次。局部稼动率最高，但极易饿死紧迫 Q-Time 批与 Super Hot 急件。',
  },
];

interface ScoreBreakdown {
  total: number;
  items: { label: string; value: number }[];
  ruleStage: string;
}

interface RunnerUpTrace {
  id: string;
  product: string;
  totalScore: number;
  gap: number;
  whyLost: string;
}

interface ScheduledLot extends SimLot {
  decisionAtMin: number;
  prevReticle: string;
  startMin: number;
  endMin: number;
  setupMin: number;
  reticleChangeMin: number;
  reticleWaitMin: number;
  waitTotalMin: number;
  qtimeViolated: boolean;
  reason: string;
  breakdown: ScoreBreakdown;
  runnerUp: RunnerUpTrace | null;
}

interface SimOptions {
  strategy: StrategyId;
  prePosition: boolean;
  injectSuperHot: boolean;
  qtimeVsSetupWeight: number; // 0..100: 100 全偏 Q-Time, 0 全偏 Setup
}

function evalCandidate(
  lot: SimLot,
  now: number,
  activeReticle: string,
  opts: SimOptions,
): { breakdown: ScoreBreakdown; reason: string; whySummary: string } {
  const sameReticle = lot.reticle === activeReticle;
  // 公平物理规则：所有策略共享同一 AMHS 预搬运开关，绝无策略专属后门
  const reticleWait = !lot.reticleReady ? (opts.prePosition && now >= 20 ? 0 : 14) : 0;
  const setupCost = (sameReticle ? 0 : 10) + reticleWait;
  const slack = lot.qtimeRemainMin !== null ? lot.qtimeRemainMin - (now + setupCost) : null;

  if (opts.strategy === 'fifo') {
    const waitScore = -lot.arrivalMin;
    return {
      breakdown: {
        total: waitScore,
        ruleStage: 'L0 · FIFO 入站先后',
        items: [{ label: '已排队等待 (min)', value: waitScore }],
      },
      reason: `最早入站（已等 ${Math.abs(lot.arrivalMin)}m）`,
      whySummary: `入站等待仅 ${Math.abs(lot.arrivalMin)}m`,
    };
  }

  if (opts.strategy === 'cr') {
    const crScore = Math.round((2 - lot.cr) * 100);
    return {
      breakdown: {
        total: crScore,
        ruleStage: 'L0 · CR 交期紧迫度',
        items: [{ label: `CR=${lot.cr.toFixed(2)} 换算分`, value: crScore }],
      },
      reason: `交期最紧 (CR=${lot.cr.toFixed(2)})`,
      whySummary: `CR=${lot.cr.toFixed(2)} 交期较宽裕`,
    };
  }

  if (opts.strategy === 'qtime') {
    const qtScore = slack !== null ? 500 - slack : -lot.arrivalMin;
    return {
      breakdown: {
        total: qtScore,
        ruleStage: slack !== null ? 'P1 · 最小 Q-Time 宽裕度' : 'P4 · 无窗 FIFO 兜底',
        items:
          slack !== null
            ? [{ label: `预计上机余量 (${slack}m)`, value: qtScore }]
            : [{ label: '无 Q-Time 约束 · 按等待时长', value: qtScore }],
      },
      reason: slack !== null ? `Q-Time 净余量 ${slack}m` : `无窗兜底 (${Math.abs(lot.arrivalMin)}m)`,
      whySummary: slack !== null ? `Q-Time 余量较充裕 (${slack}m)` : '无 Q-Time 硬窗约束',
    };
  }

  if (opts.strategy === 'setup') {
    const sameBonus = sameReticle ? 220 : 0;
    const costPen = -setupCost * 6;
    const fifoTie = Math.round(-lot.arrivalMin * 0.25);
    const total = sameBonus + costPen + fifoTie;
    return {
      breakdown: {
        total,
        ruleStage: sameReticle ? 'P3 · 同光罩 Campaign 连跑' : 'P3 · 最小换罩开销',
        items: [
          { label: '同 Reticle 命中奖分', value: sameBonus },
          { label: `换罩/等罩惩罚 (-${setupCost}m)`, value: costPen },
          { label: 'P4 等待时长平局微调', value: fifoTie },
        ],
      },
      reason: sameReticle ? '同 Reticle 零换罩连跑' : `异罩切换 (${setupCost}m)`,
      whySummary: sameReticle ? '虽同罩但入站较晚' : `需切换光罩 (+${setupCost}m)`,
    };
  }

  // RTD 多目标综合（可调 Q-Time vs 同罩 Setup 交换比）
  const qtFactor = (opts.qtimeVsSetupWeight / 50); // 0..2.0 (默认 65 -> 1.30)
  const setupFactor = ((100 - opts.qtimeVsSetupWeight) / 50); // 2.0..0 (默认 35 -> 0.70)

  const rawQt =
    slack === null
      ? 0
      : slack <= 12
        ? 185
        : slack <= 30
          ? 130
          : slack <= 55
            ? 75
            : 28;
  const qtScore = Math.round(rawQt * qtFactor);

  const prioScore =
    lot.priority === 'SUPER_HOT' ? 145 : lot.priority === 'HOT' ? 78 : lot.priority === 'ENG' ? 22 : 0;

  const crScore = Math.round(Math.max(0, (1.2 - lot.cr) * 75));
  const setupScore = Math.round((sameReticle ? 78 : 0) * setupFactor - (!sameReticle ? 12 * setupFactor : 0));
  const remotePen = !lot.reticleReady && reticleWait > 0 ? (opts.prePosition && now < 20 ? -95 : -45) : 0;
  const ageTie = Math.round(Math.abs(lot.arrivalMin) * 0.2);

  const total = qtScore + prioScore + crScore + setupScore + remotePen + ageTie;

  const stage =
    qtScore >= 130
      ? 'P1 · Q-Time 红区濒危抢救'
      : lot.priority === 'SUPER_HOT'
        ? 'P2 · Super Hot 战略插单'
        : sameReticle && setupScore >= 45
          ? 'P3 · 同罩 Campaign 聚合'
          : 'P3 · 多因子帕累托综合';

  const parts: string[] = [];
  if (qtScore >= 90) parts.push('P1 救窗');
  if (lot.priority === 'SUPER_HOT') parts.push('P2 SuperHot');
  else if (lot.priority === 'HOT') parts.push('Hot 升权');
  if (sameReticle && setupScore > 0) parts.push('同罩聚合');
  if (remotePen < -60) parts.push('延后等预搬');
  if (parts.length === 0) parts.push(`综合 ${total} 分`);

  const whyNotParts: string[] = [];
  if (remotePen < 0) whyNotParts.push(`光罩在远端需等 ${reticleWait}m`);
  if (!sameReticle) whyNotParts.push('需换罩 10m');
  if (slack === null) whyNotParts.push('无 Q-Time 急迫窗');
  else whyNotParts.push(`Q-Time 余量 ${slack}m`);

  return {
    breakdown: {
      total,
      ruleStage: stage,
      items: [
        { label: 'Q-Time 紧迫度分', value: qtScore },
        { label: 'Lot 等级 (SuperHot/Hot)', value: prioScore },
        { label: 'CR 交期追赶分', value: crScore },
        { label: '同光罩 Setup 节省分', value: setupScore },
        { label: '远端光罩未就绪降权', value: remotePen },
        { label: 'P4 队列老化防饿死', value: ageTie },
      ],
    },
    reason: parts.join(' · '),
    whySummary: whyNotParts.join('，'),
  };
}

function simulate(opts: SimOptions): {
  schedule: ScheduledLot[];
  qtimeViolations: number;
  totalSetupMin: number;
  avgWaitMin: number;
  oeePct: number;
} {
  const pool = opts.injectSuperHot ? [...BASE_LOTS, SUPER_HOT_LOT] : [...BASE_LOTS];
  const remaining = [...pool];
  const schedule: ScheduledLot[] = [];
  let now = 0;
  let activeReticle = CURRENT_RETICLE;

  while (remaining.length > 0) {
    const evaluated = remaining.map((lot, idx) => ({
      lot,
      idx,
      ...evalCandidate(lot, now, activeReticle, opts),
    }));

    evaluated.sort((a, b) => b.breakdown.total - a.breakdown.total);
    const winner = evaluated[0];
    const second = evaluated.length > 1 ? evaluated[1] : null;

    const picked = remaining.splice(winner.idx, 1)[0];
    const sameReticle = picked.reticle === activeReticle;
    const reticleChangeMin = sameReticle ? 0 : 10;
    // 对所有策略 100% 公平一致的物理换罩/远端等罩模型
    const reticleWaitMin = !picked.reticleReady ? (opts.prePosition && now >= 20 ? 0 : 14) : 0;
    const setupMin = reticleChangeMin + reticleWaitMin;
    const startMin = now + setupMin;
    const endMin = startMin + picked.procMin;
    const qtimeViolated = picked.qtimeRemainMin !== null && startMin > picked.qtimeRemainMin;

    schedule.push({
      ...picked,
      decisionAtMin: now,
      prevReticle: activeReticle,
      startMin,
      endMin,
      setupMin,
      reticleChangeMin,
      reticleWaitMin,
      waitTotalMin: Math.abs(picked.arrivalMin) + startMin,
      qtimeViolated,
      reason: winner.reason,
      breakdown: winner.breakdown,
      runnerUp: second
        ? {
            id: second.lot.id,
            product: `${second.lot.product} · ${second.lot.layer}`,
            totalScore: second.breakdown.total,
            gap: Number((winner.breakdown.total - second.breakdown.total).toFixed(1)),
            whyLost: second.whySummary,
          }
        : null,
    });

    now = endMin;
    activeReticle = picked.reticle;
  }

  const totalProc = schedule.reduce((a, b) => a + b.procMin, 0);
  const totalSetupMin = schedule.reduce((a, b) => a + b.setupMin, 0);
  const qtimeViolations = schedule.filter((s) => s.qtimeViolated).length;
  const avgWaitMin = Math.round(schedule.reduce((a, b) => a + b.waitTotalMin, 0) / schedule.length);
  const oeePct = Math.round((totalProc / Math.max(1, totalProc + totalSetupMin)) * 100);

  return { schedule, qtimeViolations, totalSetupMin, avgWaitMin, oeePct };
}

export default function DispatchSimulator() {
  const [strategy, setStrategy] = useState<StrategyId>('rtd');
  const [prePosition, setPrePosition] = useState<boolean>(true);
  const [injectSuperHot, setInjectSuperHot] = useState<boolean>(false);
  const [qtimeVsSetupWeight, setQtimeVsSetupWeight] = useState<number>(65);
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);

  const current = STRATEGIES.find((s) => s.id === strategy)!;
  const result = useMemo(
    () => simulate({ strategy, prePosition, injectSuperHot, qtimeVsSetupWeight }),
    [strategy, prePosition, injectSuperHot, qtimeVsSetupWeight],
  );

  const inspectedIndex = useMemo(() => {
    if (!selectedLotId) return 0;
    const idx = result.schedule.findIndex((s) => s.id === selectedLotId);
    return idx >= 0 ? idx : 0;
  }, [result.schedule, selectedLotId]);

  const inspected = result.schedule[inspectedIndex];

  const ganttItems: GanttItem[] = useMemo(
    () =>
      result.schedule.map((lot) => ({
        id: lot.id,
        label: lot.id,
        subLabel: `${lot.layer} · ${lot.reticle.replace('RET-', '')}`,
        setupStart: lot.decisionAtMin,
        procStart: lot.startMin,
        procEnd: lot.endMin,
        qtimeDeadline: lot.qtimeRemainMin,
        violated: lot.qtimeViolated,
        tone:
          lot.priority === 'SUPER_HOT' ? 'superhot' : lot.priority === 'HOT' ? 'hot' : 'primary',
      })),
    [result.schedule],
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--shadow-md)]">
      {/* 顶栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2 w-2 rounded-full bg-[var(--ok)] shadow-[0_0_8px_var(--ok)]" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--fg)]">
            CLEANROOM DISPATCH WORKBENCH v3.0
          </span>
          <span className="hidden rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-muted)] sm:inline">
            Tool: LITHO-07 · 初始在机光罩 {CURRENT_RETICLE}
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--fg-muted)]">
          {result.schedule.length} Lots 公平物理基线推演
        </span>
      </div>

      {/* 策略切换 + 真实工程环境开关 */}
      <div className="space-y-3.5 border-b border-[var(--border)] px-5 py-4">
        <div className="flex flex-wrap gap-2">
          {STRATEGIES.map((s) => {
            const active = s.id === strategy;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStrategy(s.id)}
                aria-pressed={active}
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

        {/* 对所有策略公平生效的物理工程开关与交换比滑块 */}
        <div className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5 lg:grid-cols-12">
          <div className="flex flex-wrap items-center gap-3 lg:col-span-7">
            <button
              type="button"
              role="switch"
              aria-checked={prePosition}
              onClick={() => setPrePosition((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                prePosition
                  ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--fg)] shadow-xs'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
              }`}
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: prePosition ? 'var(--ok)' : 'var(--fg-muted)' }}
              />
              <span>AMHS 光罩预搬运（Pre-position，T≥20m 免远端等罩）</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={injectSuperHot}
              onClick={() => setInjectSuperHot((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                injectSuperHot
                  ? 'border-[var(--danger)] bg-[var(--bg-elevated)] text-[var(--fg)] shadow-xs'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
              }`}
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: injectSuperHot ? 'var(--danger)' : 'var(--fg-muted)' }}
              />
              <span>注入突发 Super Hot 插单（LOT-8899 · EUV 急件）</span>
            </button>
          </div>

          <div className="flex flex-col justify-center lg:col-span-5">
            <div className="flex items-center justify-between text-[11px]">
              <label htmlFor="rtd-tradeoff-slider" className="font-medium text-[var(--fg-secondary)]">
                Q-Time 保护 vs 同罩 Setup 交换比
              </label>
              <span className="font-mono font-semibold text-[var(--primary)]">
                {strategy === 'rtd'
                  ? `QT ${qtimeVsSetupWeight}% : Setup ${100 - qtimeVsSetupWeight}%`
                  : '仅 RTD 模式生效'}
              </span>
            </div>
            <input
              id="rtd-tradeoff-slider"
              aria-label="Q-Time 保护与同罩 Setup 交换比权重"
              type="range"
              min={0}
              max={100}
              step={5}
              disabled={strategy !== 'rtd'}
              value={qtimeVsSetupWeight}
              onChange={(e) => setQtimeVsSetupWeight(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--primary)] disabled:opacity-40"
            />
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[var(--fg-secondary)]">{current.desc}</p>
      </div>

      {/* KPI 指标对比条 */}
      <div
        className="grid grid-cols-2 gap-px border-b border-[var(--border)] bg-[var(--border)] sm:grid-cols-4"
        aria-live="polite"
      >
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

      {/* 可视化 SVG 甘特时间轴 + Why / Why-Not 规则命中解释器 */}
      <div className="space-y-3.5 border-b border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:p-5">
        <HorizontalGantt
          items={ganttItems}
          selectedId={inspected.id}
          onSelect={(id) => setSelectedLotId(id)}
        />

        {/* Why / Why-Not 规则命中解释条 */}
        {inspected && (
          <div
            className="grid gap-3 rounded-xl border border-[var(--primary-border)] bg-[var(--bg-elevated)] p-3.5 lg:grid-cols-12"
            aria-live="polite"
          >
            <div className="space-y-1.5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[var(--primary)] px-2 py-0.5 font-mono text-[10.5px] font-bold text-white dark:text-slate-950">
                  WHY · 顺位 #{inspectedIndex + 1}
                </span>
                <span className="font-mono text-xs font-bold text-[var(--fg)]">
                  {inspected.id} ({inspected.product} · {inspected.layer})
                </span>
                <span className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--primary)]">
                  {inspected.breakdown.ruleStage}
                </span>
              </div>

              <p className="text-xs text-[var(--fg-secondary)]">
                在决策时刻 <strong className="font-mono text-[var(--fg)]">T+{inspected.decisionAtMin}m</strong>（在机光罩{' '}
                <span className="font-mono">{inspected.prevReticle}</span>），以总分{' '}
                <strong className="font-mono text-[var(--primary)]">{inspected.breakdown.total}</strong> 胜出；
                {inspected.setupMin === 0
                  ? '同光罩零换罩直接连续曝光。'
                  : `经历 ${inspected.reticleChangeMin}m 换罩${inspected.reticleWaitMin > 0 ? ` + ${inspected.reticleWaitMin}m 远端等罩` : '（光罩已就绪/预搬到位）'} 后于 T+${inspected.startMin}m 上机。`}
              </p>

              {/* Score Breakdown 胶囊 */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {inspected.breakdown.items.map((bi) => (
                  <span
                    key={bi.label}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--fg-secondary)]"
                  >
                    {bi.label}:{' '}
                    <strong
                      style={{
                        color:
                          bi.value > 0 ? 'var(--primary)' : bi.value < 0 ? 'var(--danger)' : 'var(--fg-muted)',
                      }}
                    >
                      {bi.value > 0 ? `+${bi.value}` : bi.value}
                    </strong>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 lg:col-span-5">
              <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                WHY-NOT · 次优候选对比
              </div>
              {inspected.runnerUp ? (
                <p className="mt-1 text-xs leading-relaxed text-[var(--fg-secondary)]">
                  击败了当时第 2 顺位候选{' '}
                  <strong className="font-mono text-[var(--fg)]">{inspected.runnerUp.id}</strong>（
                  {inspected.runnerUp.product}，得分{' '}
                  <span className="font-mono">{inspected.runnerUp.totalScore}</span>，分差{' '}
                  <strong className="font-mono text-[var(--primary)]">+{inspected.runnerUp.gap}</strong>）：次优批因「
                  {inspected.runnerUp.whyLost}」被延后排程。
                </p>
              ) : (
                <p className="mt-1 text-xs text-[var(--fg-muted)]">
                  该批次为队列最后一批候选，无后续竞争批次。
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 窄屏横向滑动提示 */}
      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-1.5 text-[11px] text-[var(--fg-muted)] sm:hidden">
        <span>点击任意行可切换上方 Why-Not 规则拆解</span>
        <span className="font-mono text-[var(--primary)]">← 左右滑动表格 →</span>
      </div>

      {/* 派工结果序列明细表 */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-subtle)] font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
              <th className="whitespace-nowrap px-4 py-2.5">顺序</th>
              <th className="whitespace-nowrap px-4 py-2.5">Lot / 产品</th>
              <th className="whitespace-nowrap px-4 py-2.5">Reticle 光罩</th>
              <th className="whitespace-nowrap px-4 py-2.5">CR / 优先级</th>
              <th className="whitespace-nowrap px-4 py-2.5">上机时刻</th>
              <th className="whitespace-nowrap px-4 py-2.5">Q-Time 状态</th>
              <th className="whitespace-nowrap px-4 py-2.5">派工命中理由</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {result.schedule.map((lot, idx) => {
              const isSel = lot.id === inspected.id;
              return (
                <tr
                  key={lot.id}
                  onClick={() => setSelectedLotId(lot.id)}
                  className={`cursor-pointer transition-colors ${
                    isSel ? 'bg-[var(--primary-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono font-bold text-[var(--primary)]">
                    #{idx + 1}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <div className="font-mono font-semibold text-[var(--fg)]">{lot.id}</div>
                    <div className="text-[11px] text-[var(--fg-muted)]">
                      {lot.product} · {lot.layer}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px]">
                    <span className="text-[var(--fg-secondary)]">{lot.reticle}</span>
                    {!lot.reticleReady && (
                      <span className="ml-1.5 rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent)]">
                        {lot.reticleWaitMin === 0 ? '已预搬到位' : '远端 Stocker'}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono">
                    <span className="mr-1.5 text-[var(--fg)]">{lot.cr.toFixed(2)}</span>
                    {lot.priority === 'SUPER_HOT' && (
                      <span className="rounded border border-[var(--danger)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--danger)]">
                        SUPER HOT
                      </span>
                    )}
                    {lot.priority === 'HOT' && (
                      <span className="rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                        HOT
                      </span>
                    )}
                    {lot.priority === 'ENG' && (
                      <span className="rounded border border-[var(--primary-border)] bg-[var(--primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--primary)]">
                        ENG
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[var(--fg-secondary)]">
                    T+{lot.startMin}m
                    {lot.setupMin > 0 && (
                      <span className="ml-1 text-[10px] text-[var(--accent)]">(+{lot.setupMin}m 换罩/等罩)</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono">
                    {lot.qtimeRemainMin === null ? (
                      <span className="text-[var(--fg-muted)]">—</span>
                    ) : lot.qtimeViolated ? (
                      <span className="rounded-full border border-[var(--danger)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--danger)]">
                        超时 +{lot.startMin - lot.qtimeRemainMin}m
                      </span>
                    ) : (
                      <span className="rounded-full border border-[var(--ok)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ok)]">
                        安全 (余 {lot.qtimeRemainMin - lot.startMin}m)
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-[var(--fg-secondary)]">{lot.reason}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
