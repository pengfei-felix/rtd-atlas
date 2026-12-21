import { useMemo, useState } from 'react';

const THERMAL_PROFILES = [
  { id: 'wetox', name: 'Wet Oxidation', peak: 950, duration: 5.5, batch: 100, note: '水汽氧化长厚场氧，对前道清洗 Q-Time 极敏感，需严控入炉温度防滑移。' },
  { id: 'dryox', name: 'Dry Oxidation', peak: 1050, duration: 7.0, batch: 100, note: '干氧生长高致密栅氧，厚薄均匀性要求苛刻，常配 Monitor Wafer 同炉。' },
  { id: 'lpcvd', name: 'LPCVD SiN/Poly', peak: 780, duration: 8.5, batch: 150, note: '虽为成膜但因立式炉管大批量特性归属扩散区，管壁累计沉积需定期清洗。' },
  { id: 'rta', name: 'Spike RTA (单片)', peak: 1050, duration: 0.15, batch: 1, note: '毫秒~秒级快速热退火，用于注入后激活，无组炉等待但受热预算约束。' },
];

export function DiffusionLab() {
  const [mbs, setMbs] = useState(4); // Min Batch Size (Lots, max 6)
  const [arrRate, setArrRate] = useState(8); // Lots/day
  const [mwt, setMwt] = useState(6); // Max Wait Time (hours)
  const [profileId, setProfileId] = useState('wetox');

  const metrics = useMemo(() => {
    const expectedWaitH = Math.min(mwt, ((mbs - 1) / Math.max(1, arrRate)) * 24 * 0.65);
    const effectiveBatch = Math.min(6, Math.max(1, Math.min(mbs, 1 + (arrRate / 24) * mwt)));
    const util = Math.min(98, Math.round((effectiveBatch / 6) * 100));
    const qtimeRisk = expectedWaitH > 4.5 ? '高危' : expectedWaitH > 2.5 ? '警戒' : '健康';
    const qtimeColor = expectedWaitH > 4.5 ? 'var(--danger)' : expectedWaitH > 2.5 ? 'var(--accent)' : 'var(--ok)';
    return { expectedWaitH: expectedWaitH.toFixed(1), effectiveBatch: effectiveBatch.toFixed(1), util, qtimeRisk, qtimeColor };
  }, [mbs, arrRate, mwt]);

  const profile = THERMAL_PROFILES.find((p) => p.id === profileId) ?? THERMAL_PROFILES[0];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="text-xs font-semibold text-[var(--fg)]">SRB（顺序规则组炉）参数博弈沙盘（满炉 = 6 Lots / 150 片）</div>
        {[
          { label: '最小开炉批数 MBS', val: mbs, min: 1, max: 6, unit: 'Lots', set: setMbs },
          { label: '同温区来料速率', val: arrRate, min: 3, max: 15, unit: 'Lots/天', set: setArrRate },
          { label: '最大等待窗 MWT', val: mwt, min: 1, max: 12, unit: '小时', set: setMwt },
        ].map((s) => (
          <label key={s.label} className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--fg-secondary)]">{s.label}</span>
              <span className="font-mono font-semibold text-[var(--primary)]">
                {s.val} {s.unit}
              </span>
            </div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              value={s.val}
              onChange={(e) => s.set(Number(e.target.value))}
              className="w-full accent-[var(--primary)]"
            />
          </label>
        ))}

        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">满载率</div>
            <div className="font-mono text-base font-bold text-[var(--primary)]">{metrics.util}%</div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">平均等炉</div>
            <div className="font-mono text-base font-bold text-[var(--fg)]">{metrics.expectedWaitH} h</div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">Q-Time 风险</div>
            <div className="font-mono text-base font-bold" style={{ color: metrics.qtimeColor }}>
              {metrics.qtimeRisk}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="text-xs font-semibold text-[var(--fg)]">典型热工艺曲线与批/单片对比</div>
        <div className="flex flex-wrap gap-1.5">
          {THERMAL_PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProfileId(p.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                profileId === p.id
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
          <svg viewBox="0 0 320 96" className="h-24 w-full" aria-label="Thermal profile">
            <line x1="20" y1="82" x2="305" y2="82" stroke="currentColor" className="text-[var(--border-strong)]" strokeWidth="1" />
            <line x1="20" y1="12" x2="20" y2="82" stroke="currentColor" className="text-[var(--border-strong)]" strokeWidth="1" />
            <path
              d={
                profile.id === 'rta'
                  ? 'M 20 80 L 145 80 L 160 16 L 175 80 L 300 80'
                  : profile.id === 'lpcvd'
                    ? 'M 20 75 L 75 34 L 225 34 L 295 75'
                    : 'M 20 76 L 80 20 L 210 20 L 295 76'
              }
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="26" y="20" className="fill-[var(--fg-muted)] font-mono text-[9px]">
              Peak {profile.peak} °C
            </text>
            <text x="215" y="92" className="fill-[var(--fg-muted)] font-mono text-[9px]">
              周期 ~{profile.duration} h · {profile.batch} 片/次
            </text>
          </svg>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--fg-secondary)]">{profile.note}</p>
        </div>
      </div>
    </div>
  );
}

const IMP_SPECIES = ['B+', 'BF2+', 'P+', 'As+', 'Ge+'];
const IMP_SETUP: Record<string, { min: number; kind: 'SAME' | 'PURGE' | 'BLOCK'; note: string }> = {
  '0-0': { min: 2, kind: 'SAME', note: '同物种 B+ 仅调能量/剂量（<3 min 级联不断流）。' },
  '0-1': { min: 8, kind: 'PURGE', note: '同为硼族，切换 BF3 质量分析磁铁，需短时调束。' },
  '0-2': { min: 28, kind: 'PURGE', note: 'P 型 → N 型跨物种切换：需 Ar 惰性清腔 20+ min 并校验残留。' },
  '0-3': { min: 32, kind: 'PURGE', note: 'B+ → As+ 跨气源换型，叠加剧毒砷烷吹扫与级联排空。' },
  '0-4': { min: 25, kind: 'PURGE', note: '掺杂剂 → PAI 改性物种 Ge+，需换气并重新自动调束。' },
  '1-0': { min: 10, kind: 'PURGE', note: 'BF2+ → B+ 同源降氟，注意氟蚀离子源寿命监控。' },
  '1-1': { min: 2, kind: 'SAME', note: '同物种连跑；高剂量厚胶需监控靶室放气气压。' },
  '1-2': { min: 35, kind: 'BLOCK', note: '高风险交叉污染（含氟+Mo++重叠风险），高敏感层硬过滤禁切。' },
  '1-3': { min: 35, kind: 'BLOCK', note: 'P/N 异型交叉污染红线，需强制隔离或延长清腔+控片。' },
  '1-4': { min: 26, kind: 'PURGE', note: '需彻底清氟后切 GeF4。' },
  '2-0': { min: 30, kind: 'PURGE', note: 'N 型 → P 型切换，磷记忆效应强，需满额 Ar 清腔。' },
  '2-1': { min: 35, kind: 'BLOCK', note: '高风险跨型禁切，避免磷记忆污染超浅结 BF2+。' },
  '2-2': { min: 2, kind: 'SAME', note: '同物种 P+ 连跑，中束流高能段注意多价态束流跌落。' },
  '2-3': { min: 22, kind: 'PURGE', note: '同 N 型但换气源（PH3 → AsH3），需完整吹扫与调束。' },
  '2-4': { min: 24, kind: 'PURGE', note: '换气切 Ge+ PAI 注入。' },
  '3-0': { min: 32, kind: 'PURGE', note: 'As+ → B+ 跨型大换型，严防砷残余污染 P-Well。' },
  '3-1': { min: 35, kind: 'BLOCK', note: '跨型高风险禁切。' },
  '3-2': { min: 24, kind: 'PURGE', note: 'AsH3 → PH3 同 N 型换气。' },
  '3-3': { min: 2, kind: 'SAME', note: '同物种 As+ 大束流源漏连跑，关注阴极寿命软锁。' },
  '3-4': { min: 26, kind: 'PURGE', note: '换气切 Ge+。' },
  '4-0': { min: 22, kind: 'PURGE', note: '非掺杂 Ge+ → B+，无电学反型污染但需清腔调束。' },
  '4-1': { min: 22, kind: 'PURGE', note: 'Ge+ → BF2+ 常规跨物种换气。' },
  '4-2': { min: 22, kind: 'PURGE', note: 'Ge+ → P+ 常规跨物种换气。' },
  '4-3': { min: 24, kind: 'PURGE', note: 'Ge+ → As+ 常规跨物种换气。' },
  '4-4': { min: 2, kind: 'SAME', note: '同物种 PAI 改性连跑。' },
};

export function ImplantLab() {
  const [doseExp, setDoseExp] = useState(14.5); // 10^13 to 10^16
  const [currentMa, setCurrentMa] = useState(8); // 0.5 to 30 mA
  const [overheadSec, setOverheadSec] = useState(10); // 7 to 25 s
  const [pair, setPair] = useState('0-2');

  const calc = useMemo(() => {
    const dose = Math.pow(10, doseExp);
    const area = 1166.32; // cm^2 (300mm with 1.65x overscan)
    const e = 1.602e-19;
    const tBeam = (dose * area * e) / (currentMa * 1e-3);
    const tTotal = overheadSec + tBeam;
    const wph = Math.min(500, Math.round(3600 / tTotal));
    const lotMin = ((tTotal * 25) / 60).toFixed(1);
    const regime = tBeam > overheadSec * 1.5 ? 'Dose-Limited（束流受限）' : 'Mechanical-Limited（机械受限）';
    return { tBeam: tBeam.toFixed(1), wph, lotMin, regime, isDose: tBeam > overheadSec * 1.5 };
  }, [doseExp, currentMa, overheadSec]);

  const setupInfo = IMP_SETUP[pair];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="text-xs font-semibold text-[var(--fg)]">300mm 单片第一性 WPH 物理计算器</div>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--fg-secondary)]">注入剂量 Dose (log₁₀)</span>
            <span className="font-mono font-semibold text-[var(--primary)]">
              10^{doseExp.toFixed(1)} ions/cm²
            </span>
          </div>
          <input
            type="range"
            min={13}
            max={16}
            step={0.1}
            value={doseExp}
            onChange={(e) => setDoseExp(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--fg-secondary)]">有效束流 Beam Current</span>
            <span className="font-mono font-semibold text-[var(--primary)]">{currentMa.toFixed(1)} mA</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={30}
            step={0.5}
            value={currentMa}
            onChange={(e) => setCurrentMa(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--fg-secondary)]">机械传片与 Twist 索引基线</span>
            <span className="font-mono font-semibold text-[var(--primary)]">{overheadSec} s/片</span>
          </div>
          <input
            type="range"
            min={7}
            max={25}
            step={1}
            value={overheadSec}
            onChange={(e) => setOverheadSec(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />
        </label>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">小时产能</div>
            <div className="font-mono text-base font-bold text-[var(--primary)]">{calc.wph} WPH</div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">25片批耗时</div>
            <div className="font-mono text-base font-bold text-[var(--fg)]">{calc.lotMin} m</div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">纯束流时间</div>
            <div className="font-mono text-base font-bold text-[var(--accent)]">{calc.tBeam} s</div>
          </div>
        </div>
        <div
          className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-center font-mono text-xs font-semibold"
          style={{ color: calc.isDose ? 'var(--accent)' : 'var(--ok)' }}
        >
          当前工作区间：{calc.regime}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="text-xs font-semibold text-[var(--fg)]">跨物种 From → To 换型与污染矩阵（分钟）</div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center font-mono text-[11px]">
            <thead>
              <tr>
                <th className="p-1 text-left text-[var(--fg-muted)]">From\To</th>
                {IMP_SPECIES.map((s) => (
                  <th key={s} className="p-1 text-[var(--fg-secondary)]">
                    {s}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {IMP_SPECIES.map((rName, r) => (
                <tr key={rName}>
                  <td className="p-1 text-left text-[var(--fg-secondary)]">{rName}</td>
                  {IMP_SPECIES.map((_, c) => {
                    const key = `${r}-${c}`;
                    const cell = IMP_SETUP[key];
                    const cls =
                      cell.kind === 'SAME'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : cell.kind === 'PURGE'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400';
                    return (
                      <td key={c} className="p-1">
                        <button
                          type="button"
                          onClick={() => setPair(key)}
                          className={`w-full rounded-md py-1 font-semibold ${cls} ${
                            pair === key ? 'ring-2 ring-[var(--primary)]' : ''
                          }`}
                        >
                          {cell.kind === 'BLOCK' ? 'BLK' : `${cell.min}m`}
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
          <strong className="text-[var(--fg)]">切换解析：</strong>
          {setupInfo.note}
        </div>
      </div>
    </div>
  );
}
