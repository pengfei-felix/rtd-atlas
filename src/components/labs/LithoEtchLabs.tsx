import { useMemo, useState } from 'react';

const LITHO_STEPS = [
  { id: 1, title: 'Coat 涂胶', unit: 'Track', bottleneck: '低', rtd: '校验抗反射层(BARC)/光刻胶管路匹配与胶瓶余量，防止跨胶种换管冲洗。' },
  { id: 2, title: 'Soft Bake 前烘', unit: 'Track', bottleneck: '低', rtd: '热板温区切换需 15–30 min 稳定时间，同温区配方必须聚簇连跑。' },
  { id: 3, title: 'Expose 曝光', unit: 'Scanner (鼓点)', bottleneck: '极高', rtd: '全厂最贵资产（EUV >1.5 亿 USD），必须同步满足 Tool + Reticle + Dedication 三重绑定。' },
  { id: 4, title: 'PEB 后烘', unit: 'Track', bottleneck: '中（严苛 Q-Time）', rtd: '化学放大胶(CAR)曝光后酸持续扩散，Expose→PEB 延迟（PED）必须严控在秒~分钟级。' },
  { id: 5, title: 'Develop 显影', unit: 'Track', bottleneck: '中', rtd: '显影液喷嘴与 EBR 能力匹配；若 Track 显影杯故障将反压 Scanner 停机。' },
  { id: 6, title: 'Hard Bake 坚膜', unit: 'Track', bottleneck: '低', rtd: '完成后出站进入 ADI 量测（CD/Overlay），若超规将触发光刻返工(Rework)回路。' },
];

const LITHO_STRATEGIES = {
  fifo: { name: '基础 FIFO', oee: 69, reticleWait: 18.5, cdRisk: '高', desc: '按到达顺序派工，频繁换罩且未预取，Scanner 大量时间干等 AMHS 送罩。' },
  prefetch: { name: 'Reticle Pre-fetching', oee: 78, reticleWait: 6.2, cdRisk: '中', desc: '提前 1–2 个 Lot 触发 MCS/AMHS 光罩预搬送至机台近端 Stocker，隐藏搬运 ETA。' },
  cluster: { name: '光罩聚簇 + 预预约', oee: 86, reticleWait: 2.1, cdRisk: '低', desc: '结合 Reticle Campaign 聚簇与下游 PEB/Track 腔体预留，兼顾瓶颈 OEE 与交期。' },
} as const;

export function LithoLab() {
  const [activeStep, setActiveStep] = useState(3);
  const [pedMin, setPedMin] = useState(12);
  const [strategy, setStrategy] = useState<keyof typeof LITHO_STRATEGIES>('cluster');

  const stepInfo = LITHO_STEPS.find((s) => s.id === activeStep) ?? LITHO_STEPS[2];
  const stratInfo = LITHO_STRATEGIES[strategy];

  const pedStatus = useMemo(() => {
    if (pedMin <= 15) return { label: '安全窗口（CD 漂移 < 0.8 nm）', color: 'var(--ok)', drift: (pedMin * 0.05).toFixed(2) };
    if (pedMin <= 35) return { label: '警戒区（需优先抢占 PEB 热板）', color: 'var(--accent)', drift: (0.75 + (pedMin - 15) * 0.14).toFixed(2) };
    return { label: '违规高危（酸扩散超标 → 触发返工/Hold）', color: 'var(--danger)', drift: (3.55 + (pedMin - 35) * 0.28).toFixed(2) };
  }, [pedMin]);

  return (
    <div className="space-y-4">
      {/* Inline 6-step stepper */}
      <div>
        <div className="mb-2 text-xs font-semibold text-[var(--fg)]">
          Scanner + Track 联机（Inline）6 步工艺流（点击任意工步查看 RTD 约束）
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {LITHO_STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveStep(s.id)}
              className={`rounded-xl border p-2.5 text-left transition ${
                activeStep === s.id
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] shadow-sm'
                  : 'border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="font-mono text-[10px] text-[var(--primary)]">STEP 0{s.id}</div>
              <div className="mt-0.5 text-xs font-semibold text-[var(--fg)]">{s.title}</div>
              <div className="mt-0.5 text-[10px] text-[var(--fg-muted)]">{s.unit}</div>
            </button>
          ))}
        </div>
        <div className="mt-2.5 rounded-xl border border-[var(--primary-border)] bg-[var(--bg-subtle)] p-3 text-xs">
          <span className="font-semibold text-[var(--fg)]">
            [{stepInfo.title} · 瓶颈度：{stepInfo.bottleneck}]
          </span>{' '}
          <span className="text-[var(--fg-secondary)]">{stepInfo.rtd}</span>
        </div>
      </div>

      {/* Dual resource strategy + PED slider */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <div className="text-xs font-semibold text-[var(--fg)]">双资源（Tool + Reticle）派工策略对比</div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(Object.keys(LITHO_STRATEGIES) as Array<keyof typeof LITHO_STRATEGIES>).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setStrategy(k)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  strategy === k
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                }`}
              >
                {LITHO_STRATEGIES[k].name}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">Scanner OEE</div>
              <div className="font-mono text-base font-bold text-[var(--primary)]">{stratInfo.oee}%</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">等罩损失</div>
              <div className="font-mono text-base font-bold text-[var(--accent)]">{stratInfo.reticleWait}m</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">交期风险</div>
              <div className="font-mono text-base font-bold text-[var(--fg)]">{stratInfo.cdRisk}</div>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-[var(--fg-muted)]">{stratInfo.desc}</p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--fg)]">PED（曝光→后烘）时间窗模拟</span>
            <span className="font-mono font-bold text-[var(--primary)]">{pedMin} min</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            value={pedMin}
            onChange={(e) => setPedMin(Number(e.target.value))}
            className="mt-2.5 w-full accent-[var(--primary)]"
          />
          <div className="mt-3 flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
            <span className="font-medium" style={{ color: pedStatus.color }}>
              {pedStatus.label}
            </span>
            <span className="font-mono font-bold text-[var(--fg)]">ΔCD ≈ {pedStatus.drift} nm</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full transition-all"
              style={{ width: `${Math.min(100, (pedMin / 60) * 100)}%`, backgroundColor: pedStatus.color }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

type ChamberState = 'PROD' | 'SEASONING' | 'PM_CLEAN' | 'DRIFT';

const CHAMBER_LABELS: Record<ChamberState, { label: string; wphFactor: number; color: string; desc: string }> = {
  PROD: { label: '量产就绪', wphFactor: 1.0, color: 'var(--ok)', desc: '腔体状态稳定，允许派发关键层与高优先级 Lot。' },
  SEASONING: { label: '养腔恢复中', wphFactor: 0.45, color: 'var(--accent)', desc: 'Wet Clean 后需跑 10–25 片 Seasoning Dummy 稳定腔壁聚合物。' },
  PM_CLEAN: { label: 'PM / 干洗中', wphFactor: 0.0, color: 'var(--danger)', desc: 'RF Hours 达上限停机维护，不可派工。' },
  DRIFT: { label: '刻蚀速率漂移', wphFactor: 0.65, color: 'var(--primary)', desc: '仅限降级派发非关键层，关键层自动硬过滤拦截。' },
};

const ETCH_CHEM = ['F 基 (Oxide/SiN)', 'Cl 基 (Poly/Metal)', 'Br 基 (Si Fin)', 'Metal (Al/TiN)'];
const ETCH_MATRIX: Record<string, { risk: 'OK' | 'PURGE' | 'BLOCK'; note: string }> = {
  '0-0': { risk: 'OK', note: '同族氟基工艺直接连跑，仅需常规干法清腔（Dry Clean）。' },
  '0-1': { risk: 'PURGE', note: 'F → Cl 切换需跑 15 min 惰性清腔 + 3 片 Seasoning 稳定腔壁。' },
  '0-2': { risk: 'PURGE', note: 'F → Br 切换易引起选择比漂移，需完整 Seasoning 序列。' },
  '0-3': { risk: 'BLOCK', note: '严禁介质腔体与金属刻蚀混跑，金属沾污直接报废 FEOL 栅极。' },
  '1-0': { risk: 'PURGE', note: 'Cl → F 切换需彻底除氯防残余腐蚀，耗时 20–30 min。' },
  '1-1': { risk: 'OK', note: '同族氯基连跑；出站后必须紧接 Post-Etch Ash/Clean 防 HCl 腐蚀。' },
  '1-2': { risk: 'OK', note: 'Cl/HBr 复合刻蚀常见兼容家族，注意 Focus Ring 损耗偏移。' },
  '1-3': { risk: 'BLOCK', note: '金属交叉污染红线（Hard Block），需专用金属刻蚀腔。' },
  '2-0': { risk: 'PURGE', note: 'Br → F 需腔壁剥离与重新养腔。' },
  '2-1': { risk: 'OK', note: 'Br/Cl 硅刻蚀同族，可共享腔体。' },
  '2-2': { risk: 'OK', note: '同族连跑；关注高纵横比 ARDE 与 RF Hours 寿命。' },
  '2-3': { risk: 'BLOCK', note: '严禁跨界金属污染。' },
  '3-0': { risk: 'BLOCK', note: '金属腔不可逆回切至非金属介质层。' },
  '3-1': { risk: 'BLOCK', note: '金属腔不可逆回切至前道多晶硅层。' },
  '3-2': { risk: 'BLOCK', note: '金属腔不可逆回切至 Fin 硅层。' },
  '3-3': { risk: 'OK', note: '金属刻蚀专用腔连跑；严格控制 Post-Etch 去氯 Q-Time (< 2 h)。' },
};

export function EtchLab() {
  const [chambers, setChambers] = useState<ChamberState[]>(['PROD', 'PROD', 'SEASONING', 'PROD']);
  const [selectedPair, setSelectedPair] = useState('0-1');

  const cycleChamber = (idx: number) => {
    const order: ChamberState[] = ['PROD', 'SEASONING', 'DRIFT', 'PM_CLEAN'];
    setChambers((prev) =>
      prev.map((st, i) => (i === idx ? order[(order.indexOf(st) + 1) % order.length] : st)),
    );
  };

  const effWph = useMemo(() => {
    const basePerChamber = 22;
    const sum = chambers.reduce((acc, st) => acc + basePerChamber * CHAMBER_LABELS[st].wphFactor, 0);
    // 非线性损失：当可用腔体减少时，传片机械臂调度效率略降
    const activeCount = chambers.filter((s) => s !== 'PM_CLEAN').length;
    const penalty = activeCount === 4 ? 1.0 : activeCount === 3 ? 0.96 : activeCount === 2 ? 0.88 : 0.75;
    return Math.round(sum * penalty);
  }, [chambers]);

  const pairInfo = ETCH_MATRIX[selectedPair];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--fg)]">4 腔体 Cluster Tool 状态点击切换</span>
          <span className="font-mono text-xs font-bold text-[var(--primary)]">有效产能 {effWph} WPH / 88</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {chambers.map((st, idx) => {
            const info = CHAMBER_LABELS[st];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => cycleChamber(idx)}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-left transition hover:border-[var(--primary-border)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[var(--fg)]">PM-{idx + 1}</span>
                  <span
                    className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold text-white dark:text-slate-950"
                    style={{ backgroundColor: info.color }}
                  >
                    {info.label}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-[var(--fg-muted)]">{info.desc}</p>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-[var(--fg-muted)]">
          提示：点击任意 PM 腔体轮换状态。Etch 派工必须下沉至 <strong>Chamber 级</strong>，单腔 PM/Seasoning 会导致机台能力矩阵动态降级。
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="text-xs font-semibold text-[var(--fg)]">化学体系 From → To 交叉污染矩阵（点击单元格）</div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center font-mono text-[11px]">
            <thead>
              <tr>
                <th className="p-1 text-left text-[var(--fg-muted)]">From \ To</th>
                {ETCH_CHEM.map((c, i) => (
                  <th key={i} className="p-1 text-[var(--fg-secondary)]">
                    {c.split(' ')[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ETCH_CHEM.map((row, r) => (
                <tr key={r}>
                  <td className="p-1 text-left font-sans text-[11px] text-[var(--fg-secondary)]">{row.split(' ')[0]}</td>
                  {ETCH_CHEM.map((_, c) => {
                    const key = `${r}-${c}`;
                    const cell = ETCH_MATRIX[key];
                    const bg =
                      cell.risk === 'OK'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : cell.risk === 'PURGE'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400';
                    return (
                      <td key={c} className="p-1">
                        <button
                          type="button"
                          onClick={() => setSelectedPair(key)}
                          className={`w-full rounded-md py-1.5 font-semibold transition ${bg} ${
                            selectedPair === key ? 'ring-2 ring-[var(--primary)]' : ''
                          }`}
                        >
                          {cell.risk}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--fg-secondary)]">
          <strong className="text-[var(--fg)]">规则说明：</strong>
          {pairInfo.note}
        </div>
      </div>
    </div>
  );
}
