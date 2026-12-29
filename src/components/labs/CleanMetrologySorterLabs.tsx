import { useMemo, useState } from 'react';
import { DualAxisBarLineChart, MultiCurveChart } from '../charts/CleanroomCharts';

/* ==========================================================================
   LAB-07 · CLEAN / WET 湿法清洗实验室
   - 实现 Bleed-and-Feed 在线排旧补新 vs Opportunity Dump-and-Fill 机会换槽联动
   - 绘制 热磷酸（H₃PO₄, 165°C 去 Si₃N₄）溶解硅浓度（60–100 ppm 安全窗 vs >120 ppm 背镀红线）SVG 曲线
   - 保留 HF-last 出槽自然氧化层再生与 Q-Time 走廊入口门控模型
   ========================================================================== */

function calcPhosphoricSiPpm(wafers: number, bleedAndFeed: boolean, preSeasoned: boolean): number {
  const initPpm = preSeasoned ? 64 : 18; // 新酸是否已用硅酸盐/假片预润槽至 64 ppm
  if (!bleedAndFeed) {
    // 无补液自然线性+蒸发浓缩累积：约 190 片即突破 120 ppm 氧化硅过饱和析出红线
    return Number(Math.min(155, initPpm + wafers * 0.34 + Math.pow(wafers / 240, 2) * 14).toFixed(1));
  }
  // 开启 Bleed-and-Feed 定额排旧补鲜酸闭环：动态平衡在 ~92 ppm，缓步微升至 360+ 片
  const eq = 92;
  const relaxed = eq - (eq - initPpm) * Math.exp(-wafers / 55) + (wafers / 400) * 14;
  return Number(Math.min(140, relaxed).toFixed(1));
}

export function CleanLab() {
  const [bathWafers, setBathWafers] = useState(210);
  const [bleedAndFeed, setBleedAndFeed] = useState<boolean>(true);
  const [preSeasoned, setPreSeasoned] = useState<boolean>(true);
  const [oppDump, setOppDump] = useState<boolean>(true);
  const [qtimeMin, setQtimeMin] = useState(45);

  const curPpm = useMemo(
    () => calcPhosphoricSiPpm(bathWafers, bleedAndFeed, preSeasoned),
    [bathWafers, bleedAndFeed, preSeasoned],
  );

  const ppmSeries = useMemo(() => {
    const xs: number[] = [];
    for (let w = 0; w <= 400; w += 20) xs.push(w);
    return [
      {
        id: 'bleed-on',
        label: '开启 Bleed-and-Feed 在线排补',
        color: 'var(--ok)',
        points: xs.map((w) => ({ x: w, y: calcPhosphoricSiPpm(w, true, preSeasoned) })),
      },
      {
        id: 'bleed-off',
        label: '无排补静态累积 (快速触顶)',
        color: 'var(--danger)',
        dashed: true,
        points: xs.map((w) => ({ x: w, y: calcPhosphoricSiPpm(w, false, preSeasoned) })),
      },
    ];
  }, [preSeasoned]);

  const bathStatus = useMemo(() => {
    if (curPpm < 60) {
      return {
        label: `低硅过蚀风险 (${curPpm} ppm < 60 ppm)：新酸缺硅会猛烈攻击底层 SiO₂，须先投假片润槽！`,
        color: 'var(--accent)',
      };
    }
    if (curPpm <= 100) {
      return {
        label: `黄金高选择比窗口 (${curPpm} ppm ∈ 60–100 ppm)：Si₃N₄/SiO₂ 选择比稳定 > 80:1`,
        color: 'var(--ok)',
      };
    }
    if (curPpm <= 120) {
      return {
        label: oppDump
          ? `临近上限缓冲带 (${curPpm} ppm)：已触发 Opportunity Dump & Fill，趁下游炉管满载波谷提前换槽（零瓶颈损失）`
          : `末期高危预警 (${curPpm} ppm)：未开启机会换槽，随时可能在来料波峰被迫硬停换酸 75 min！`,
        color: 'var(--accent)',
      };
    }
    return {
      label: `过饱和背镀红线 (${curPpm} ppm > 120 ppm)：SiO₂ 胶体析出反镀晶圆表面 → P0 强制锁槽 Dump & Fill！`,
      color: 'var(--danger)',
    };
  }, [curPpm, oppDump]);

  const oxideInfo = useMemo(() => {
    const thickness = (1.5 + 2.8 * Math.log10(1 + qtimeMin / 12)).toFixed(1);
    const risk =
      qtimeMin <= 60
        ? { label: '安全区（满足 Pre-Gate / Pre-Epi 表面氧剂量红线）', color: 'var(--ok)' }
        : qtimeMin <= 120
          ? { label: '走廊告急（ISSG / 外延层须启用单片快车道紧急插队）', color: 'var(--accent)' }
          : { label: 'Q-Time 违约（自然氧化超标 → 阻断入炉并退回 DHF 重洗）', color: 'var(--danger)' };
    return { thickness, risk };
  }, [qtimeMin]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左侧：热磷酸硅浓度 SVG 曲线 + Bleed-and-Feed / Opportunity Dump 联动 */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="clean-wafers-slider" className="font-semibold text-[var(--fg)]">
              165°C 热磷酸（H₃PO₄）槽累计剥离片数与硅浓度控制
            </label>
            <span className="font-mono font-bold text-[var(--primary)]">
              {bathWafers} 片 · [Si] = {curPpm} ppm
            </span>
          </div>

          <input
            id="clean-wafers-slider"
            aria-label="热磷酸槽累计处理晶圆片数"
            type="range"
            min={0}
            max={400}
            step={10}
            value={bathWafers}
            onChange={(e) => setBathWafers(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={bleedAndFeed}
              onClick={() => setBleedAndFeed((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                bleedAndFeed
                  ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--ok)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
              }`}
            >
              Bleed-and-Feed 排旧补新: {bleedAndFeed ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={preSeasoned}
              onClick={() => setPreSeasoned((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                preSeasoned
                  ? 'border-[var(--primary)] bg-[var(--bg-elevated)] text-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
              }`}
            >
              新槽硅酸盐预润槽: {preSeasoned ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={oppDump}
              onClick={() => setOppDump((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                oppDump
                  ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
              }`}
            >
              Opportunity 趁波谷换槽: {oppDump ? 'ON' : 'OFF'}
            </button>
          </div>

          <MultiCurveChart
            title="热磷酸（H₃PO₄）溶解硅浓度演化曲线 (ppm)"
            subtitle="60–100 ppm 黄金选择比安全带 vs >120 ppm 氧化硅过饱和背镀红线"
            series={ppmSeries}
            xMin={0}
            xMax={400}
            yMin={0}
            yMax={160}
            xTicks={[0, 100, 200, 300, 400]}
            yTicks={[0, 40, 80, 120, 160]}
            xLabel="累计剥离 Si₃N₄ 晶圆数 (片)"
            yLabel="溶解硅 [Si] (ppm)"
            bands={[{ yFrom: 60, yTo: 100, color: 'var(--ok)', opacity: 0.12 }]}
            hThresholds={[
              { y: 120, label: '120 ppm 氧化硅背镀爆粒红线', color: 'var(--danger)' },
              { y: 60, label: '60 ppm 最低护底阈值', color: 'var(--ok)', align: 'left' },
            ]}
            activePoint={{
              x: bathWafers,
              y: curPpm,
              label: `${bathWafers} 片 (${bleedAndFeed ? 'Bleed&Feed' : '无补液'}) → ${curPpm} ppm`,
            }}
            height={215}
            ariaLabel="热磷酸槽溶解硅浓度随片数演化与安全窗口曲线"
          />

          <div
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold"
            style={{ color: bathStatus.color }}
            aria-live="polite"
          >
            {bathStatus.label}
          </div>
        </div>

        {/* 右侧：Q-Time 走廊起点与上游门控 */}
        <div className="flex flex-col justify-between space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-5">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-[var(--fg)]">
              HF-Last 干燥出槽 → 下游入炉 Q-Time 走廊起点模拟
            </div>
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="clean-qtime-slider" className="text-[var(--fg-secondary)]">
                  出槽暴露空气等待时长
                </label>
                <span className="font-mono font-bold text-[var(--primary)]">{qtimeMin} min</span>
              </div>
              <input
                id="clean-qtime-slider"
                aria-label="清洗出槽后暴露等待分钟数"
                type="range"
                min={0}
                max={240}
                step={5}
                value={qtimeMin}
                onChange={(e) => setQtimeMin(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--primary)]"
              />
            </div>

            <div
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-xs"
              aria-live="polite"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[var(--fg-muted)]">自然氧化层厚度</span>
                <span className="font-mono text-sm font-bold text-[var(--fg)]">≈ {oxideInfo.thickness} Å</span>
              </div>
              <p className="mt-1.5 font-semibold" style={{ color: oxideInfo.risk.color }}>
                {oxideInfo.risk.label}
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-[11px] leading-relaxed text-[var(--fg-secondary)]">
            <div>
              <strong className="text-[var(--fg)]">1. Opportunity Dump &amp; Fill 协同：</strong>
              整槽换热磷酸并脱水沸腾需 60–90 min。RTD 实时扫描下游炉管 RPT，在下游全满无需进料的窗口提前触发换酸，将有效产能损失压至近零。
            </div>
            <div>
              <strong className="text-[var(--fg)]">2. 上游虚拟门控（Upstream Gating）：</strong>
              若下游炉管/ALD 无空闲预约令牌（Kanban Token），RTD 必须在<strong>入洗前</strong>将批次扣留在干态 FOUP，严禁盲目下水启动不可逆 Q-Time 倒计时！
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   LAB-08 · METROLOGY 量测与检测实验室
   - 修复 ≥25% 恒锁 99% 的假算式！
   - 基于 Kingman G/G/m (m=3) 排队近似绘制：
     抽样率 (2%–50%) → 量测排队时长爆炸曲线 vs W@R (Wafer-at-Risk) 风险暴露曲线的双轴博弈 SVG 图
   - 自动计算并标出最优平衡点（Optimal Pareto Point）
   ========================================================================== */

const MET_RECIPES = [
  {
    id: 'film',
    name: '膜厚椭偏 (1× · 5m)',
    serviceMin: 5,
    ca2cs2: 1.05,
    desc: '光谱椭偏速度快，支持高抽样率（25%–40%）而不引发排队拥堵。',
  },
  {
    id: 'cd',
    name: 'CD-SEM (3× · 14m)',
    serviceMin: 14,
    ca2cs2: 1.35,
    desc: '真空抽气 + 多视场电子束线宽扫描，ADI/AEI 核心门控瓶颈（最优抽样 ~16%–20%）。',
  },
  {
    id: 'ocd',
    name: 'OCD 三维散射 (5× · 22m)',
    serviceMin: 22,
    ca2cs2: 1.45,
    desc: 'Fin/GAA 三维形貌光谱拟合，高抽样（>28%）即触发 Kingman 曲棍球棒排队爆炸！',
  },
  {
    id: 'defect',
    name: '明场缺陷扫描 (11× · 46m)',
    serviceMin: 46,
    ca2cs2: 1.7,
    desc: '单批扫描近 1 小时，抽样率一旦超 14% 即打爆 3 台并行机群，必须与快配方物理分流！',
  },
];

const SAMPLING_BUCKETS = [4, 8, 12, 16, 20, 25, 30, 38, 45, 50];

function evalMetrologyKingman(samplingPct: number, serviceMin: number, varTerm: number) {
  const m = 3; // 3 台并行合格量测机群
  const prodLotsPerHour = 19; // 上游主工艺区出站总流量 (Lots/h)
  const lambdaMet = prodLotsPerHour * (samplingPct / 100); // 进入量测站到达率 (Lots/h)
  const muPerTool = 60 / serviceMin; // 单台服务率 (Lots/h)
  const rho = lambdaMet / (m * muPerTool); // 真实系统利用率 ρ (不再有 ≥25% 恒锁 99% 的假算式！)

  let queueMin: number;
  if (rho >= 0.965) {
    queueMin = 240; // 超稳态饱和爆炸上限
  } else {
    // Kingman G/G/m 多服务器重交通排队近似: W_q = ((ca²+cs²)/2) * (ρ^(sqrt(2(m+1))-1) / (m*(1-ρ))) * t_s
    const expPow = Math.sqrt(2 * (m + 1)) - 1; // m=3 -> 1.828
    const rawWq = (varTerm / 2) * (Math.pow(rho, expPow) / (m * (1 - rho))) * serviceMin;
    queueMin = Math.min(240, Number(rawWq.toFixed(1)));
  }

  const feedbackLagMin = Number((queueMin + serviceMin).toFixed(1));
  // Wafer-at-Risk (W@R) = 抽样间隔漏检盲区片数 + 量测排队与检测滞后期间上游继续盲跑的在途片数
  const blindGapWafers = 25 * (100 / Math.max(2, samplingPct) - 1) * 0.28;
  const lagInFlightWafers = 25 * (prodLotsPerHour / 3) * (feedbackLagMin / 60);
  const wafersAtRisk = Math.round(blindGapWafers + lagInFlightWafers);

  return {
    rhoPct: Math.min(100, Math.round(rho * 100)),
    queueMin: Math.round(queueMin),
    feedbackLagMin,
    wafersAtRisk,
  };
}

export function MetrologyLab() {
  const [sampling, setSampling] = useState(18); // 2% .. 50%
  const [recipeId, setRecipeId] = useState('cd');

  const recipe = MET_RECIPES.find((r) => r.id === recipeId) ?? MET_RECIPES[1];

  const cur = useMemo(
    () => evalMetrologyKingman(sampling, recipe.serviceMin, recipe.ca2cs2),
    [sampling, recipe],
  );

  const chartSeries = useMemo(() => {
    const rows = SAMPLING_BUCKETS.map((p) => {
      const r = evalMetrologyKingman(p, recipe.serviceMin, recipe.ca2cs2);
      return {
        label: `${p}%`,
        barValue: r.wafersAtRisk,
        lineValue: r.queueMin,
      };
    });

    let optIdx = 0;
    let minRisk = Infinity;
    rows.forEach((r, idx) => {
      // 综合风险目标：最小化 W@R 且排队不饱和
      const score = r.barValue + r.lineValue * 1.2;
      if (score < minRisk) {
        minRisk = score;
        optIdx = idx;
      }
    });

    // 匹配离当前滑块最近的柱体高亮
    let hiIdx = 0;
    let minDist = Infinity;
    SAMPLING_BUCKETS.forEach((p, idx) => {
      const d = Math.abs(p - sampling);
      if (d < minDist) {
        minDist = d;
        hiIdx = idx;
      }
    });

    return { rows, optIdx, hiIdx, optPct: SAMPLING_BUCKETS[optIdx] };
  }, [recipe, sampling]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="met-sampling-slider" className="font-semibold text-[var(--fg)]">
              动态采样率 Dynamic Sampling (2%–50%)
            </label>
            <span className="font-mono font-bold text-[var(--primary)]">{sampling}%</span>
          </div>
          <input
            id="met-sampling-slider"
            aria-label="动态量测抽样率百分比"
            type="range"
            min={2}
            max={50}
            step={2}
            value={sampling}
            onChange={(e) => setSampling(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-[var(--fg-secondary)]">切换量测 Recipe 时长复杂度（3 机并行池）：</div>
            <div className="grid grid-cols-2 gap-1.5">
              {MET_RECIPES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRecipeId(r.id)}
                  aria-pressed={recipeId === r.id}
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                    recipeId === r.id
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                      : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center" aria-live="polite">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">机群利用率 ρ</div>
              <div
                className="font-mono text-base font-bold"
                style={{ color: cur.rhoPct >= 85 ? 'var(--danger)' : 'var(--primary)' }}
              >
                {cur.rhoPct}%
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">G/G/3 排队 Wq</div>
              <div className="font-mono text-base font-bold text-[var(--accent)]">{cur.queueMin} m</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">W@R 风险暴露</div>
              <div className="font-mono text-base font-bold text-[var(--fg)]">{cur.wafersAtRisk} 片</div>
            </div>
          </div>

          <div
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-xs leading-relaxed text-[var(--fg-secondary)]"
            aria-live="polite"
          >
            <strong className="text-[var(--fg)]">Kingman 博弈诊断（当前配方最优抽样 ≈ {chartSeries.optPct}%）：</strong>
            {cur.rhoPct >= 88
              ? 'ρ 已冲入 Kingman 曲棍球棒爆炸区！过高的抽样率导致量测排队激增，APC 反馈严重滞后反而推高在途盲跑风险片（W@R）！'
              : sampling <= 8
                ? '虽然量测零排队，但抽样间隔过大导致漏检盲区扩大（W@R 偏高）；建议联动 FDC 健康度对高风险腔体定向升采样。'
                : '处于低排队延迟与低漏检盲区的帕累托黄金平衡带，APC R2R 闭环新鲜度最佳。'}
          </div>
        </div>

        <div className="lg:col-span-7">
          <DualAxisBarLineChart
            title="抽样率 (4%–50%)：W@R 风险暴露片数 vs Kingman G/G/3 排队延迟"
            subtitle="揭示为何盲目拉高抽样率会因排队滞后反向引爆风险晶圆数（点击柱体切换抽样率）"
            data={chartSeries.rows}
            barLabel="W@R 风险片"
            barUnit="片"
            lineLabel="排队时长 Wq"
            lineUnit="min"
            highlightIndex={chartSeries.hiIdx}
            optimalIndex={chartSeries.optIdx}
            optimalText={`最优 ~${chartSeries.optPct}%`}
            onSelectIndex={(idx) => setSampling(SAMPLING_BUCKETS[idx])}
            height={255}
            ariaLabel="量测动态抽样率与风险晶圆数及Kingman排队时长双轴博弈图"
          />
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   LAB-09 · SORTER 晶圆分选与载具流转实验室
   - 完整覆盖 6 大核心作业模式（Split / Merge / Slot-Map Shuffle / Laser-OCR Verify / Filler-Monitor Auto-Insert / FOSB-to-FOUP Wafer Start）
   - 4-Load-Port 交换死锁（Circular Deadlock）vs 原子端口预留（Atomic Port Reservation）交互状态图
   - Cu / Non-Cu 载具池防混隔离校验
   ========================================================================== */

const SORTER_MODES = [
  {
    id: 'split',
    name: '1. Split 拆批 (SAW 先导片/异常抽离)',
    portsNeeded: 3,
    wph: 245,
    note: '1 源盒 + 2 目标空盒同步在位；拆 1–2 片先导片时 E84/E87 装卸开门固定开销占比超 70%，属典型端口受限。',
  },
  {
    id: 'merge',
    name: '2. Merge 合批 (先导回并/炉管凑批)',
    portsNeeded: 3,
    wph: 260,
    note: '2–3 个子批源盒回并至同一目标 FOUP；须严格校验各源盒工艺步骤、污染等级一致并刷新 SEMI E90 槽位血缘。',
  },
  {
    id: 'shuffle',
    name: '3. Slot-Map Shuffle 随机洗牌/翻转',
    portsNeeded: 2,
    wph: 145,
    note: '打散槽位顺序消除炉管/腔室首尾片累积偏差（前沿厂正改用工艺机 EFEM S16F11 精益随机化免除独立倒片）。',
  },
  {
    id: 'ocr',
    name: '4. Laser-OCR / SEMI T7 刻号核验',
    portsNeeded: 2,
    wph: 185,
    note: '每片须经预对准器找 Notch (4–6.5s) 并用红光/880nm 红外读取 M13/T7 二维码，严防多层镀膜后账实错位。',
  },
  {
    id: 'insert',
    name: '5. Filler / Monitor Auto-Insert 自动配片',
    portsNeeded: 3,
    wph: 215,
    note: '从裸片仓（BWS）或控片盒自动抽取挡控片插入产品盒指定槽位，必须在炉管/光刻主工艺开跑前准时备妥。',
  },
  {
    id: 'start',
    name: '6. FOSB-to-FOUP Wafer Start 投片入线',
    portsNeeded: 2,
    wph: 310,
    note: '将硅片厂来料运输盒（FOSB）在 ISO Class 1 微环境内批量转入产线认证 FOUP（可用 5 片并行手提速）并首读 T7 建档。',
  },
];

export function SorterLab() {
  const [modeId, setModeId] = useState('split');
  const [atomicReserve, setAtomicReserve] = useState<boolean>(false);
  const [zone, setZone] = useState<'NON_CU' | 'CU'>('NON_CU');

  const mode = SORTER_MODES.find((m) => m.id === modeId) ?? SORTER_MODES[0];

  const ports = useMemo(() => {
    if (!atomicReserve) {
      // 贪婪异步派盒引发 4-Port 环形死锁：Job A (1拆2，需3口) 占 LP1/LP2，Job B (2合1，需3口) 抢占 LP3/LP4
      return [
        { lp: 'LP-1', owner: 'Job-A', box: 'SRC-A (25片)', status: 'HOLD_WAIT', color: 'var(--danger)' },
        { lp: 'LP-2', owner: 'Job-A', box: 'EMPTY-A1', status: 'HOLD_WAIT', color: 'var(--danger)' },
        { lp: 'LP-3', owner: 'Job-B', box: 'SRC-B1 (12片)', status: 'HOLD_WAIT', color: 'var(--danger)' },
        { lp: 'LP-4', owner: 'Job-B', box: 'SRC-B2 (13片)', status: 'HOLD_WAIT', color: 'var(--danger)' },
      ];
    }
    // 原子端口预留：Job A 一次性锁定 LP1~LP3 顺畅倒片，LP4 留作缓冲/Job B 在近端 OHB 待命不盲目落口
    return [
      { lp: 'LP-1', owner: 'Job-A [原子锁]', box: 'SRC-A (25片)', status: 'ACTIVE', color: 'var(--ok)' },
      { lp: 'LP-2', owner: 'Job-A [原子锁]', box: 'EMPTY-A1', status: 'ACTIVE', color: 'var(--ok)' },
      { lp: 'LP-3', owner: 'Job-A [原子锁]', box: 'EMPTY-A2', status: 'ACTIVE', color: 'var(--ok)' },
      { lp: 'LP-4', owner: '预留缓冲口', box: 'Job-B 在 OHB 待命', status: 'STANDBY', color: 'var(--primary)' },
    ];
  }, [atomicReserve]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左侧：完整 6 大作业模式 WPH 与端口需求对比 */}
        <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="text-xs font-semibold text-[var(--fg)]">
            Sorter 6 大核心作业模式吞吐与多端口协同对比（点击切换）
          </div>
          <div className="space-y-1.5">
            {SORTER_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModeId(m.id)}
                aria-pressed={modeId === m.id}
                className={`w-full rounded-lg border p-2 text-left transition ${
                  modeId === m.id
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                  <span className="font-semibold text-[var(--fg)]">{m.name}</span>
                  <span className="font-mono text-[11px] font-bold text-[var(--primary)]">
                    {m.wph} WPH · 需 {m.portsNeeded} Ports
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div className="h-full bg-[var(--primary)]" style={{ width: `${(m.wph / 330) * 100}%` }} />
                </div>
              </button>
            ))}
          </div>

          <div
            className="rounded-lg border border-[var(--primary-border)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--fg-secondary)]"
            aria-live="polite"
          >
            <strong className="text-[var(--fg)]">模式机理：</strong>
            {mode.note}
          </div>
        </div>

        {/* 右侧：4-Load-Port 交换死锁 vs 原子端口预留状态图 + Cu/Non-Cu 隔离 */}
        <div className="flex flex-col justify-between space-y-3 lg:col-span-6">
          <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--fg)]">
                4-Load-Port 多盒同步死锁 vs 原子端口预留（Atomic Reservation）
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={atomicReserve}
                onClick={() => setAtomicReserve((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                  atomicReserve
                    ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--ok)]'
                    : 'border-[var(--danger)] bg-[var(--bg-elevated)] text-[var(--danger)]'
                }`}
              >
                {atomicReserve ? '✓ 原子端口预留 ON' : '✕ 贪婪异步落盒 (死锁!)'}
              </button>
            </div>

            {/* 4-Load-Port 状态交互 SVG */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
              <svg
                viewBox="0 0 460 154"
                className="w-full select-none"
                role="img"
                aria-label="Sorter 四装载口死锁与原子端口预留状态对比图"
              >
                {/* OHT 天车轨道 */}
                <line x1="12" y1="22" x2="448" y2="22" stroke="var(--border-strong)" strokeWidth="2" strokeDasharray="5 3" />
                <text x="16" y="14" fill="var(--fg-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
                  AMHS OHT OVERHEAD TRACK
                </text>
                {!atomicReserve ? (
                  <text x="444" y="14" textAnchor="end" fill="var(--danger)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
                    ⚠ OHT 载 EMPTY-A2 与 TGT-B 空中盘旋阻塞！
                  </text>
                ) : (
                  <text x="444" y="14" textAnchor="end" fill="var(--ok)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">
                    ✓ Job-A 三盒齐套成组落口 · 轨道畅通
                  </text>
                )}

                {/* LP-1 .. LP-4 */}
                {ports.map((p, idx) => {
                  const x = 14 + idx * 110;
                  return (
                    <g key={p.lp}>
                      <rect
                        x={x}
                        y={34}
                        width={98}
                        height={62}
                        rx={7}
                        fill="var(--bg-subtle)"
                        stroke={p.color}
                        strokeWidth="1.7"
                      />
                      <text x={x + 8} y={50} fill="var(--fg)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
                        {p.lp}
                      </text>
                      <text x={x + 90} y={50} textAnchor="end" fill={p.color} fontSize="8.2" fontWeight="700" fontFamily="var(--font-mono)">
                        {p.status}
                      </text>
                      <text x={x + 8} y={67} fill="var(--fg-secondary)" fontSize="8.5" fontWeight="600">
                        {p.owner}
                      </text>
                      <text x={x + 8} y={82} fill="var(--fg-muted)" fontSize="8" fontFamily="var(--font-mono)">
                        {p.box}
                      </text>
                    </g>
                  );
                })}

                {/* EFEM Sorter 腔体底座 */}
                <rect
                  x="14"
                  y="106"
                  width="428"
                  height="38"
                  rx="8"
                  fill={atomicReserve ? 'var(--primary-soft)' : 'var(--bg-subtle)'}
                  stroke={atomicReserve ? 'var(--primary)' : 'var(--danger)'}
                  strokeWidth="1.4"
                />
                <text
                  x="228"
                  y="129"
                  textAnchor="middle"
                  fill={atomicReserve ? 'var(--primary)' : 'var(--danger)'}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {atomicReserve
                    ? 'ISO Class 1 EFEM · 双臂机械手高速执行 Job-A (1 拆 2)'
                    : 'DEADLOCK · Job-A 缺第 3 口等空盒，Job-B 缺第 3 口等目标盒，双双永久互锁！'}
                </text>
              </svg>
            </div>
          </div>

          {/* FOUP 污染隔离校验 */}
          <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--fg)]">FOUP 载具池与微环境硬隔离</span>
              <div className="inline-flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setZone('NON_CU')}
                  aria-pressed={zone === 'NON_CU'}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                    zone === 'NON_CU'
                      ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--ok)]'
                      : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
                  }`}
                >
                  FEOL Non-Cu 池
                </button>
                <button
                  type="button"
                  onClick={() => setZone('CU')}
                  aria-pressed={zone === 'CU'}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                    zone === 'CU'
                      ? 'border-[var(--danger)] bg-[var(--bg-elevated)] text-[var(--danger)]'
                      : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
                  }`}
                >
                  BEOL Cu 专用池
                </button>
              </div>
            </div>
            <p className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-[11px] leading-relaxed text-[var(--fg-secondary)]">
              {zone === 'NON_CU'
                ? '白/绿色 Info-Pad + RFID 双重防呆：若 Cu 污染盒误抵前端 Sorter，E87 载具校验立即拉响互锁拒绝开门，杜绝铜原子扩散污染栅氧。'
                : '红/橙色 Cu 专用载具 + 独立洗盒机回路（DMS 约 34 min 水洗周期）：跨子池空盒水位低于 15% 时 RTD 提前触发空盒调拨与洗盒提权。'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
