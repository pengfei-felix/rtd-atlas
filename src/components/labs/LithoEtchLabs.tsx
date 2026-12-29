import { useMemo, useState } from 'react';
import { DualAxisBarLineChart, MultiCurveChart } from '../charts/CleanroomCharts';

/* ==========================================================================
   LAB-01 · LITHO 光刻实验室
   - 联机 PED（Expose → PEB）秒级窗口（0–180s：≤60s 安全、60–120s 预警、>120s 失控）
   - 双资源微模拟（替代静态常量）
   - EUV 剂量 (15–60 mJ/cm²) → WPH 衰减曲线 + 六代扫描仪 WPH vs 单机成本($M) 双轴图
   ========================================================================== */

const LITHO_STEPS = [
  {
    id: 1,
    title: 'Coat 涂胶',
    unit: 'Track',
    bottleneck: '低',
    rtd: '校验 BARC/光刻胶管路（单杯限 ~5 路）与胶瓶保质期，跨胶种排空需 4–7 min。',
  },
  {
    id: 2,
    title: 'Soft Bake 前烘',
    unit: 'Track',
    bottleneck: '低',
    rtd: '热板升温快、降温重稳至 ±0.3 °C 极慢；同温区配方必须聚簇连跑避免热等待。',
  },
  {
    id: 3,
    title: 'Expose 曝光',
    unit: 'Scanner (鼓点)',
    bottleneck: '极高',
    rtd: '全厂最贵资产（EUV $180M–$380M），须同步满足 Tool + Reticle + Pod + Dedication 绑定。',
  },
  {
    id: 4,
    title: 'PEB 后烘',
    unit: 'Track',
    bottleneck: '高 (PED <60s)',
    rtd: '化学放大胶(CAR)曝光后光酸持续扩散并受痕量胺中和，联机 PED 严控 ≤60 秒！',
  },
  {
    id: 5,
    title: 'Develop 显影',
    unit: 'Track',
    bottleneck: '中',
    rtd: '区分碱性 PTD 与有机 NTD 显影杯；若显影杯故障将反压 STK 触发 PED 超时。',
  },
  {
    id: 6,
    title: 'Hard Bake / ADI',
    unit: 'Track → Metrology',
    bottleneck: '闭环门控',
    rtd: '出站进入 ADI 量测回灌 8+ 项套刻 R2R APC；超规触发 5–6h 可逆去胶返工环路。',
  },
];

const SCANNER_GENS = [
  { label: 'i-line', subLabel: '365nm', barValue: 240, lineValue: 7 },
  { label: 'KrF', subLabel: '248nm', barValue: 360, lineValue: 14 },
  { label: 'ArF Dry', subLabel: '193nm', barValue: 305, lineValue: 34 },
  { label: 'ArFi', subLabel: 'NA 1.35', barValue: 295, lineValue: 80 },
  { label: 'Low-NA EUV', subLabel: 'NA 0.33', barValue: 195, lineValue: 215 },
  { label: 'High-NA', subLabel: 'NA 0.55', barValue: 150, lineValue: 380 },
];

type LithoStrategyKey = 'fifo' | 'prefetch' | 'cluster';

function calcEuvWph(doseMj: number, mode: 'lowNa' | 'highNa'): number {
  // 第一性双工件台扫描节拍方程: t_wafer = max(t_align, N_shot * (D * L_scan / P_slit + t_step)) + t_swap
  const nShot = mode === 'lowNa' ? 96 : 138; // High-NA 变形半场拼接场数更高
  const pSlit = mode === 'lowNa' ? 235 : 275;
  const tStep = mode === 'lowNa' ? 0.068 : 0.062;
  const tAlign = 9.8;
  const tSwap = 1.9;
  const tExp = nShot * ((doseMj * 0.033) / pSlit + tStep);
  const tWafer = Math.max(tAlign, tExp) + tSwap;
  return Math.round(3600 / tWafer);
}

// 12 批班次队列微模拟（光罩分布 + 小批穿插）
const SHIFT_QUEUE = [
  { wafers: 25, mask: 'M1', remote: false, resistSwitch: false },
  { wafers: 25, mask: 'M2', remote: true, resistSwitch: false },
  { wafers: 25, mask: 'M1', remote: false, resistSwitch: false },
  { wafers: 2, mask: 'M3', remote: true, resistSwitch: true }, // SAW 先导小批
  { wafers: 25, mask: 'M2', remote: false, resistSwitch: false },
  { wafers: 25, mask: 'M4', remote: true, resistSwitch: false },
  { wafers: 25, mask: 'M1', remote: false, resistSwitch: false },
  { wafers: 25, mask: 'M3', remote: false, resistSwitch: false },
  { wafers: 3, mask: 'M4', remote: false, resistSwitch: true }, // 工程小批
  { wafers: 25, mask: 'M2', remote: false, resistSwitch: false },
];

export function LithoLab() {
  const [activeStep, setActiveStep] = useState(4);
  const [pedSec, setPedSec] = useState(42); // 0–180 秒！
  const [euvDose, setEuvDose] = useState(32); // 15–60 mJ/cm²
  const [strategy, setStrategy] = useState<LithoStrategyKey>('cluster');

  const stepInfo = LITHO_STEPS.find((s) => s.id === activeStep) ?? LITHO_STEPS[3];

  // 微模拟计算真实 OEE、等罩损耗与有效 WPH
  const microSim = useMemo(() => {
    const rawWph = calcEuvWph(euvDose, 'lowNa');
    const ordered =
      strategy === 'cluster'
        ? [...SHIFT_QUEUE].sort((a, b) => a.mask.localeCompare(b.mask))
        : [...SHIFT_QUEUE];

    let totalProcMin = 0;
    let totalMaskWaitMin = 0;
    let totalTrackDrainMin = 0;
    let totalWafers = 0;
    let curMask = 'M1';

    ordered.forEach((lot, idx) => {
      const lotProc = (lot.wafers / rawWph) * 60;
      totalProcMin += lotProc;
      totalWafers += lot.wafers;

      if (lot.mask !== curMask) {
        if (strategy === 'fifo') {
          // 未预取：远端 Stocker OHT + 冷区耦合 ~11m，近端 ~4.5m
          totalMaskWaitMin += lot.remote ? 11.5 : 4.5;
        } else if (strategy === 'prefetch') {
          // E87/E109 提前预取至机台 IRL 内置库（≤13s = 0.22m），仅首轮远端偶发未掩蔽
          totalMaskWaitMin += lot.remote && idx < 2 ? 3.2 : 0.35;
        } else {
          // Campaign 聚簇后仅跨族切 3 次且全由 IRL 掩蔽
          totalMaskWaitMin += 0.22;
        }
        curMask = lot.mask;
      }

      if (lot.resistSwitch) {
        totalTrackDrainMin += strategy === 'cluster' ? 2.5 : 5.5;
      }
    });

    const totalTime = totalProcMin + totalMaskWaitMin + totalTrackDrainMin;
    const oee = Math.round((totalProcMin / Math.max(1, totalTime)) * 95); // 乘 95% 机械可用率基线
    const avgMaskWait = (totalMaskWaitMin / ordered.length).toFixed(1);
    const effWph = Math.round((totalWafers / Math.max(1, totalTime)) * 60);

    const desc =
      strategy === 'fifo'
        ? '按到达先后直派：频繁跨罩且未预取至机台内置库（IRL），Scanner 反复干等 Stocker 耦合与 OHT 送罩。'
        : strategy === 'prefetch'
          ? '联动 SEMI E87/E109 提前 1–2 批将光罩预取至机台 IRL（≤13s 极速换罩），掩蔽绝大部分跨库搬运耗时。'
          : '同光罩家族聚簇（Reticle Train）+ IRL 预取 + 大小批穿插（防小批留白与跨胶排空），逼近瓶颈理论极限产能。';

    return { rawWph, effWph, oee, avgMaskWait, desc };
  }, [euvDose, strategy]);

  // 联机 PED 物理模型（0–180 秒，绝非 15 分钟安全！）
  const pedStatus = useMemo(() => {
    // 每增加 60s 约引起 5–12nm 量级酸扩散与表面胺中和 T-topping CD 漂移
    const driftNm =
      pedSec <= 60
        ? pedSec * 0.012
        : pedSec <= 120
          ? 0.72 + (pedSec - 60) * 0.065
          : 4.62 + (pedSec - 120) * 0.145;

    if (pedSec <= 60) {
      return {
        tier: '黄金安全窗 (≤ 60 s)',
        detail: '潜像光酸受控，联机机械手直入 PEB 热板（±0.3 °C）',
        color: 'var(--ok)',
        drift: driftNm.toFixed(2),
      };
    }
    if (pedSec <= 120) {
      return {
        tier: '酸扩散预警 (60–120 s)',
        detail: '晶圆滞留 STK 缓存架，需立即抢占备用 PEB 热板并暂停前段新片涂胶',
        color: 'var(--accent)',
        drift: driftNm.toFixed(2),
      };
    }
    return {
      tier: 'CD 失控告警 (> 120 s)',
      detail: '表层光酸被痕量胺中和形成 T-topping 畸变 → EAP 自动 Hold 并转去胶返工',
      color: 'var(--danger)',
      drift: driftNm.toFixed(2),
    };
  }, [pedSec]);

  const doseCurveSeries = useMemo(() => {
    const doses = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
    return [
      {
        id: 'low-na',
        label: 'Low-NA EUV (NXE:3800E 级)',
        color: 'var(--primary)',
        points: doses.map((d) => ({ x: d, y: calcEuvWph(d, 'lowNa') })),
      },
      {
        id: 'high-na',
        label: 'High-NA EUV (EXE:5000 半场拼接)',
        color: 'var(--accent)',
        dashed: true,
        points: doses.map((d) => ({ x: d, y: calcEuvWph(d, 'highNa') })),
      },
    ];
  }, []);

  return (
    <div className="space-y-4">
      {/* Inline 6-step stepper */}
      <div>
        <div className="mb-2 text-xs font-semibold text-[var(--fg)]">
          Scanner + Track 联机（Inline CPT）6 步流水线（点击工步查看硬约束）
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {LITHO_STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveStep(s.id)}
              aria-pressed={activeStep === s.id}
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

      {/* 双资源微模拟 + 0–180s 秒级联机 PED 窗口 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--fg)]">
              双资源（Tool + Reticle）10 批队列微模拟
            </span>
            <span className="font-mono text-[11px] text-[var(--primary)]">
              物理节拍 {microSim.rawWph} WPH
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { k: 'fifo', label: '基础 FIFO' },
                { k: 'prefetch', label: 'IRL 光罩预取 (E109)' },
                { k: 'cluster', label: '光罩聚簇 + 预预约' },
              ] as const
            ).map((item) => (
              <button
                key={item.k}
                type="button"
                onClick={() => setStrategy(item.k)}
                aria-pressed={strategy === item.k}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  strategy === item.k
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="litho-dose-slider" className="text-[var(--fg-secondary)]">
                EUV 目标曝光剂量 Dose（压制光子散粒噪声）
              </label>
              <span className="font-mono font-bold text-[var(--primary)]">{euvDose} mJ/cm²</span>
            </div>
            <input
              id="litho-dose-slider"
              aria-label="EUV 目标曝光剂量"
              type="range"
              min={15}
              max={60}
              step={1}
              value={euvDose}
              onChange={(e) => setEuvDose(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--primary)]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center" aria-live="polite">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">有效 OEE</div>
              <div className="font-mono text-base font-bold text-[var(--primary)]">{microSim.oee}%</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">批均等罩</div>
              <div className="font-mono text-base font-bold text-[var(--accent)]">{microSim.avgMaskWait}m</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">净产出率</div>
              <div className="font-mono text-base font-bold text-[var(--fg)]">{microSim.effWph} WPH</div>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-[var(--fg-muted)]">{microSim.desc}</p>
        </div>

        {/* 联机 PED 0-180 秒硬窗口 */}
        <div className="flex flex-col justify-between space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="litho-ped-slider" className="font-semibold text-[var(--fg)]">
                联机 PED（Expose → PEB 后烘前驻留）秒级红线
              </label>
              <span className="font-mono font-bold text-[var(--primary)]">{pedSec} s</span>
            </div>
            <input
              id="litho-ped-slider"
              aria-label="联机 PED 曝光至后烘延迟秒数"
              type="range"
              min={0}
              max={180}
              step={2}
              value={pedSec}
              onChange={(e) => setPedSec(Number(e.target.value))}
              className="w-full accent-[var(--primary)]"
            />
            <div className="flex justify-between font-mono text-[10px] text-[var(--fg-muted)]">
              <span>0s</span>
              <span className="text-[var(--ok)]">≤60s 黄金安全窗</span>
              <span className="text-[var(--accent)]">60–120s 预警</span>
              <span className="text-[var(--danger)]">&gt;120s 酸扩散失控</span>
            </div>
          </div>

          <div
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-xs"
            aria-live="polite"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold" style={{ color: pedStatus.color }}>
                {pedStatus.tier}
              </span>
              <span className="font-mono font-bold text-[var(--fg)]">ΔCD ≈ +{pedStatus.drift} nm</span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--fg-secondary)]">{pedStatus.detail}</p>
          </div>

          <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]">
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.min(100, (pedSec / 180) * 100)}%`,
                backgroundColor: pedStatus.color,
              }}
            />
            <span style={{ left: '33.33%' }} className="absolute top-0 h-full w-0.5 bg-[var(--ok)]" />
            <span style={{ left: '66.66%' }} className="absolute top-0 h-full w-0.5 bg-[var(--danger)]" />
          </div>
        </div>
      </div>

      {/* 两组核心工程可视化图表 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <MultiCurveChart
          title="EUV 曝光剂量 → 物理 WPH 衰减曲线"
          subtitle="剂量翻倍压制随机缺陷时，扫描速度成比例受限（剂量-产能倒挂）"
          series={doseCurveSeries}
          xMin={15}
          xMax={60}
          yMin={80}
          yMax={240}
          xTicks={[15, 25, 35, 45, 60]}
          yTicks={[80, 120, 160, 200, 240]}
          xLabel="Dose (mJ/cm²)"
          yLabel="WPH"
          vThresholds={[{ x: 22, label: '工件台机械极限拐点', color: 'var(--ok)' }]}
          activePoint={{
            x: euvDose,
            y: microSim.rawWph,
            label: `${euvDose} mJ/cm² → ${microSim.rawWph} WPH`,
          }}
          ariaLabel="EUV 曝光剂量与扫描仪小时产能衰减曲线"
        />

        <DualAxisBarLineChart
          title="六代光刻机标称 WPH vs 单机资本开支 ($M)"
          subtitle="资本跨度超 50 倍，决定 EUV/ArFi 为全厂 TOC 鼓点"
          data={SCANNER_GENS}
          barLabel="标称 WPH"
          barUnit="WPH"
          barMax={400}
          lineLabel="单机造价"
          lineUnit="$M"
          lineMax={420}
          highlightIndex={4}
          ariaLabel="六代光刻扫描仪产能与单机造价双轴对比图"
        />
      </div>
    </div>
  );
}

/* ==========================================================================
   LAB-02 · ETCH 刻蚀实验室
   - 真实 Cluster Tool 拓扑 SVG（EFEM Load Ports → Dual LL → VTM → PM1~PM4）
   - 严格 ⌈25/m_avail⌉ 轮次模型 + Lot Cascading 批间重叠开关
   - SEASONING 养腔期间产品片产能严格为 0 WPH！
   - 同平台（FEOL 导体 ICP 刻蚀腔）四配方族切换污染矩阵
   ========================================================================== */

type EtchChamberState = 'RUN' | 'DRIFT' | 'CLEAN' | 'SEASONING' | 'PM_DOWN';

const ETCH_STATE_META: Record<
  EtchChamberState,
  { label: string; short: string; color: string; desc: string }
> = {
  RUN: {
    label: 'RUN 量产就绪',
    short: 'RUN',
    color: 'var(--ok)',
    desc: 'OES 视窗与 RF 阻抗健康，可派发 Fin/Gate 关键层与常规层。',
  },
  DRIFT: {
    label: 'DRIFT 速率微漂',
    short: 'DRIFT',
    color: 'var(--primary)',
    desc: 'Focus Ring 末期边缘鞘层偏移：关键层 P0 硬拦截，仅限非关键层降级复用。',
  },
  CLEAN: {
    label: 'CLEAN 原位干洗',
    short: 'CLEAN',
    color: 'var(--accent)',
    desc: '正在执行无晶圆等离子体清腔（WAC / Chamber Clean），产品产能 = 0 WPH。',
  },
  SEASONING: {
    label: 'SEASONING 养腔假片',
    short: 'SEASON',
    color: 'var(--accent)',
    desc: '拆腔湿洗后正连续跑 15–25 片 Seasoning Dummy 稳定腔壁聚合物，产品有效产能严格 = 0 WPH！',
  },
  PM_DOWN: {
    label: 'PM_DOWN 拆腔维保',
    short: 'DOWN',
    color: 'var(--danger)',
    desc: 'RF Hours 耗尽破真空换件（Swap-Kit），物理隔离不可派工（0 WPH）。',
  },
};

const STATE_CYCLE: EtchChamberState[] = ['RUN', 'DRIFT', 'CLEAN', 'SEASONING', 'PM_DOWN'];

// 严格限定在同平台：300mm FEOL 导体 ICP 刻蚀平台（如 Lam Kiyo / AMAT Sym3）内部配方族
const CONDUCTOR_FAMILIES = [
  'SiGe/Fin (Cl₂/HBr)',
  'Poly Gate (HBr/O₂)',
  'TiN HM (Cl₂/BCl₃)',
  'BARC/Ox Open (CF₄)',
];

const CONDUCTOR_MATRIX: Record<string, { risk: 'OK' | 'WAC+SEAS' | 'BLOCK'; min: number; note: string }> = {
  '0-0': { risk: 'OK', min: 1, note: '同族 Fin/SiGe 氯溴工艺连跑，仅需片间常规 25s WAC 清腔。' },
  '0-1': { risk: 'OK', min: 2, note: '同属纯硅/多晶硅 HBr/Cl₂ 导体族，60s O₂/Cl₂ WAC 后即可平滑接续。' },
  '0-2': { risk: 'WAC+SEAS', min: 18, note: '切入 TiN 金属硬掩模前须调整 ESC 温区并预涂腔壁基准态。' },
  '0-3': { risk: 'WAC+SEAS', min: 15, note: '硅刻蚀转氟碳开掩模可行，但随后回切硅层代价极高。' },
  '1-0': { risk: 'WAC+SEAS', min: 14, note: 'Poly 富氧步后腔壁残留氧化硅膜，回切超薄 SiGe 须跑 5 片 Seasoning 稳选择比。' },
  '1-1': { risk: 'OK', min: 1, note: '同族 Poly Gate 连跑，配合 ADI-to-AEI 前馈 R2R 微调过刻时间。' },
  '1-2': { risk: 'WAC+SEAS', min: 20, note: '富氧态直接遇 TiClₓ 易结成难清 TiOCl 沉积层，必须先深度除氧清腔。' },
  '1-3': { risk: 'OK', min: 4, note: '同机原位先开 BARC 再刻 Poly 属标准集成序列，后接无偏压 WAC。' },
  '2-0': { risk: 'BLOCK', min: 0, note: 'P0 硬禁切：TiN 腔壁残余 Ti/BCl₃ 会直接诱发 Fin/GAA 沟道金属沾污与微掩模缺陷！' },
  '2-1': { risk: 'WAC+SEAS', min: 28, note: 'TiN 切回非敏感 Poly 须执行长时 Cl₂ 干洗 + 10 片硅假片润腔覆盖金属痕迹。' },
  '2-2': { risk: 'OK', min: 1, note: '同族 TiN 硬掩模连跑；注意出腔后严控去氯水洗 Q-Time (<30 min)。' },
  '2-3': { risk: 'BLOCK', min: 0, note: 'P0 硬禁切：TiN 残余遇富氟 CF₄ 生成高沸点不挥发 TiFₓ 颗粒源，引发爆粒锁腔！' },
  '3-0': { risk: 'BLOCK', min: 0, note: 'P0 硬禁切：氟元素电负性极强极难抽净，痕量氟记忆会毒化 SiGe/Fin 选择比导致击穿！' },
  '3-1': { risk: 'WAC+SEAS', min: 25, note: '含氟开腔回切 Poly 必须执行除氟等离子体干洗 + 8 片 Seasoning 重建腔壁态。' },
  '3-2': { risk: 'BLOCK', min: 0, note: 'P0 硬禁切：残余氟碳聚合物与 TiN 氯基交叉反应生成非挥发氟化钛微粒。' },
  '3-3': { risk: 'OK', min: 1, note: '同族含氟 BARC/Hardmask Open 专用腔连续运行。' },
};

function calcEtchWph(mAvail: number, cascading: boolean): { wph: number; rounds: number; lotMin: number } {
  if (mAvail <= 0) return { wph: 0, rounds: 0, lotMin: 0 };
  const tChamberSec = 115 + 35; // 115s 主刻+过刻 + 35s 片间原位 WAC = 150s/片/腔
  const llOverheadSec = 95; // 批级抽破真空与首尾传输固定开销
  const rounds = Math.ceil(25 / mAvail);

  if (!cascading) {
    // 非重叠排空模式：严格受 ⌈25/m⌉ 向上取整尾轮空置支配
    const lotSec = rounds * tChamberSec + llOverheadSec;
    const wph = Math.round((25 * 3600) / lotSec);
    return { wph, rounds, lotMin: Number((lotSec / 60).toFixed(1)) };
  }
  // 允许同配方 Lot Cascading（批间流水重叠）：尾轮空闲腔立即抓 LP2 下一批晶圆，仅受 VTM 机械手交接折损
  const vtmEff = mAvail === 4 ? 0.96 : mAvail === 3 ? 0.98 : 1.0;
  const steadyWph = Math.round(((3600 / tChamberSec) * mAvail) * vtmEff);
  const lotSec = (25 / Math.max(1, steadyWph)) * 3600;
  return { wph: steadyWph, rounds, lotMin: Number((lotSec / 60).toFixed(1)) };
}

export function EtchLab() {
  const [chambers, setChambers] = useState<EtchChamberState[]>(['RUN', 'RUN', 'SEASONING', 'DRIFT']);
  const [lotCascading, setLotCascading] = useState<boolean>(false);
  const [isCriticalLayer, setIsCriticalLayer] = useState<boolean>(true);
  const [selectedPair, setSelectedPair] = useState('2-0');

  const cycleChamber = (idx: number) => {
    setChambers((prev) =>
      prev.map((st, i) => (i === idx ? STATE_CYCLE[(STATE_CYCLE.indexOf(st) + 1) % STATE_CYCLE.length] : st)),
    );
  };

  // 可用于当前产品批次的有效并行腔数：SEASONING / CLEAN / PM_DOWN 严格为 0！
  const mAvail = useMemo(
    () =>
      chambers.filter((st) => st === 'RUN' || (!isCriticalLayer && st === 'DRIFT')).length,
    [chambers, isCriticalLayer],
  );

  const currentPerf = useMemo(() => calcEtchWph(mAvail, lotCascading), [mAvail, lotCascading]);
  const fullPerf = useMemo(() => calcEtchWph(4, lotCascading), [lotCascading]);
  const dropPct = fullPerf.wph > 0 ? Math.round((1 - currentPerf.wph / fullPerf.wph) * 100) : 100;

  const degradationSeries = useMemo(() => {
    const ms = [0, 1, 2, 3, 4];
    return [
      {
        id: 'cascade-on',
        label: '允许批间重叠 (Lot Cascading)',
        color: 'var(--ok)',
        dashed: true,
        points: ms.map((m) => ({ x: m, y: calcEtchWph(m, true).wph })),
      },
      {
        id: 'cascade-off',
        label: '批间排空 ⌈25/m⌉ 向上取整模型',
        color: 'var(--primary)',
        points: ms.map((m) => ({ x: m, y: calcEtchWph(m, false).wph })),
      },
    ];
  }, []);

  const pairInfo = CONDUCTOR_MATRIX[selectedPair];

  // PM1~PM4 在 Cluster Tool SVG 中的几何方位
  const pmCoords = [
    { idx: 0, x: 215, y: 12, label: 'PM-1' },
    { idx: 1, x: 355, y: 12, label: 'PM-2' },
    { idx: 2, x: 215, y: 150, label: 'PM-3' },
    { idx: 3, x: 355, y: 150, label: 'PM-4' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左侧：真实 Cluster Tool 拓扑 SVG */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--fg)]">
              300mm 真空 Cluster Tool 拓扑（点击 SVG 内 PM1~PM4 切换腔态）
            </span>
            <span className="font-mono text-xs font-bold text-[var(--primary)]" aria-live="polite">
              可用腔 m={mAvail}/4 · 产品产能 {currentPerf.wph} WPH (折损 -{dropPct}%)
            </span>
          </div>

          {/* 工程控制开关条 */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={lotCascading}
              onClick={() => setLotCascading((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                lotCascading
                  ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--fg)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: lotCascading ? 'var(--ok)' : 'var(--fg-muted)' }}
              />
              允许批间重叠 (Lot Cascading)
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={isCriticalLayer}
              onClick={() => setIsCriticalLayer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                isCriticalLayer
                  ? 'border-[var(--primary)] bg-[var(--bg-elevated)] text-[var(--fg)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: isCriticalLayer ? 'var(--primary)' : 'var(--fg-muted)' }}
              />
              {isCriticalLayer ? '当前派发：关键层 (禁入 DRIFT 腔)' : '当前派发：非关键层 (允许 DRIFT 腔)'}
            </button>
          </div>

          {/* Cluster Tool 真实拓扑 SVG */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
            <svg
              viewBox="0 0 490 222"
              className="w-full select-none"
              role="img"
              aria-label="300mm 刻蚀机 EFEM、Dual Load Lock、VTM 真空机械手与 PM1 至 PM4 拓扑图"
            >
              {/* EFEM 大气前端 + 3 Load Ports */}
              <rect
                x="52"
                y="34"
                width="62"
                height="154"
                rx="8"
                fill="var(--bg-subtle)"
                stroke="var(--border-strong)"
              />
              <text
                x="83"
                y="52"
                textAnchor="middle"
                fill="var(--fg)"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                EFEM
              </text>
              <text x="83" y="65" textAnchor="middle" fill="var(--fg-muted)" fontSize="8">
                ATM Robot
              </text>

              {[0, 1, 2].map((lp) => (
                <g key={lp}>
                  <rect
                    x="10"
                    y={42 + lp * 48}
                    width="38"
                    height="36"
                    rx="5"
                    fill="var(--primary-soft)"
                    stroke="var(--primary-border)"
                  />
                  <text
                    x="29"
                    y={63 + lp * 48}
                    textAnchor="middle"
                    fill="var(--primary)"
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                  >
                    LP-{lp + 1}
                  </text>
                </g>
              ))}

              {/* Dual Load Lock */}
              {['LL-A', 'LL-B'].map((ll, idx) => (
                <g key={ll}>
                  <rect
                    x="124"
                    y={58 + idx * 62}
                    width="54"
                    height="44"
                    rx="6"
                    fill="var(--bg-subtle)"
                    stroke="var(--border-strong)"
                  />
                  <text
                    x="151"
                    y={81 + idx * 62}
                    textAnchor="middle"
                    fill="var(--fg)"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                  >
                    {ll}
                  </text>
                  <text x="151" y={93 + idx * 62} textAnchor="middle" fill="var(--fg-muted)" fontSize="7.8">
                    真空锁
                  </text>
                </g>
              ))}

              {/* 中央六边形 VTM 真空传输腔 */}
              <polygon
                points="192,111 232,76 340,76 380,111 340,146 232,146"
                fill="var(--bg-subtle)"
                stroke="var(--primary-border)"
                strokeWidth="1.5"
              />
              <circle cx="286" cy="111" r="22" fill="var(--bg-elevated)" stroke="var(--primary)" strokeDasharray="3 2" />
              <line x1="270" y1="111" x2="302" y2="111" stroke="var(--primary)" strokeWidth="2.2" />
              <text
                x="286"
                y="106"
                textAnchor="middle"
                fill="var(--primary)"
                fontSize="9"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                VTM
              </text>
              <text x="286" y="124" textAnchor="middle" fill="var(--fg-muted)" fontSize="7.5">
                双臂真空手
              </text>

              {/* PM1 ~ PM4 可点击工艺腔 */}
              {pmCoords.map((pm) => {
                const st = chambers[pm.idx];
                const meta = ETCH_STATE_META[st];
                const usable = st === 'RUN' || (!isCriticalLayer && st === 'DRIFT');
                return (
                  <g
                    key={pm.label}
                    onClick={() => cycleChamber(pm.idx)}
                    className="cursor-pointer"
                  >
                    {/* 闸阀 Gate Valve */}
                    <rect
                      x={pm.x + 42}
                      y={pm.y < 100 ? 71 : 145}
                      width="32"
                      height="6"
                      fill={usable ? 'var(--ok)' : 'var(--danger)'}
                    />
                    <rect
                      x={pm.x}
                      y={pm.y}
                      width="116"
                      height="60"
                      rx="9"
                      fill="var(--bg-elevated)"
                      stroke={meta.color}
                      strokeWidth={usable ? 2 : 1.5}
                      strokeDasharray={usable ? undefined : '4 2'}
                    />
                    <text
                      x={pm.x + 10}
                      y={pm.y + 20}
                      fill="var(--fg)"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {pm.label}
                    </text>
                    <text
                      x={pm.x + 106}
                      y={pm.y + 20}
                      textAnchor="end"
                      fill={meta.color}
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {meta.short}
                    </text>
                    <text
                      x={pm.x + 10}
                      y={pm.y + 37}
                      fill="var(--fg-secondary)"
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                    >
                      {usable ? '产品片可进腔' : st === 'SEASONING' ? '跑假片 (产品=0 WPH)' : '产品禁入 (0 WPH)'}
                    </text>
                    <text x={pm.x + 10} y={pm.y + 51} fill="var(--fg-muted)" fontSize="8">
                      点击轮换状态 ↻
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--fg-secondary)]">
            <strong className="text-[var(--fg)]">⌈25/m⌉ 尾轮气泡诊断：</strong>
            {mAvail === 0
              ? '当前无合格产品腔可用，整机有效产品产出为 0 WPH（Seasoning 假片不计入产品良片产能）！'
              : `25 片标准批在 m=${mAvail} 腔下需跑 ⌈25/${mAvail}⌉ = ${currentPerf.rounds} 轮（单批 ${currentPerf.lotMin} min）；${
                  lotCascading
                    ? '已开启 Lot Cascading，尾轮空闲腔无缝衔接下一批。'
                    : `未开启批间重叠时，最后一轮存在 ${mAvail * currentPerf.rounds - 25} 个空置腔位气泡。`
                }`}
          </div>
        </div>

        {/* 右侧：降级曲线联动 SVG */}
        <div className="flex flex-col justify-between space-y-3 lg:col-span-5">
          <MultiCurveChart
            title="可用腔数 m → 整机有效 WPH 降级曲线"
            subtitle="对比理想批间重叠 vs 批间排空 ⌈25/m⌉ 阶梯折损"
            series={degradationSeries}
            xMin={0}
            xMax={4}
            yMin={0}
            yMax={100}
            xTicks={[0, 1, 2, 3, 4]}
            yTicks={[0, 25, 50, 75, 100]}
            formatX={(v) => `${v}腔`}
            xLabel="合格产品腔数 m_avail"
            yLabel="产品 WPH"
            activePoint={{
              x: mAvail,
              y: currentPerf.wph,
              label: `m=${mAvail} (${lotCascading ? '重叠' : '排空'}) → ${currentPerf.wph} WPH`,
            }}
            ariaLabel="刻蚀多腔集群可用腔数与有效产能降级曲线"
          />

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-[11px] leading-relaxed text-[var(--fg-secondary)]">
            <strong className="text-[var(--fg)]">物理纠偏要点：</strong>
            腔室处于 <code className="font-mono text-[var(--accent)]">SEASONING</code>（湿洗后跑 15–25 片硅假片恢复腔壁聚合物稳态）期间，虽然射频在点火，但<strong>产品晶圆有效产出严格为 0 WPH</strong>，RTD 绝不可将其折算为半速产品腔！
          </div>
        </div>
      </div>

      {/* 下方：同平台（FEOL 导体 ICP 刻蚀）配方族切换污染矩阵 */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--fg)]">
            同平台内（300mm FEOL 导体 ICP 刻蚀腔）配方族切换与卤素记忆矩阵
          </span>
          <span className="font-mono text-[11px] text-[var(--fg-muted)]">
            点击任意 From → To 单元格查看腔壁化学机理
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-x-auto lg:col-span-7">
            <table className="w-full border-collapse text-center font-mono text-[11px]">
              <thead>
                <tr>
                  <th className="whitespace-nowrap p-1.5 text-left text-[var(--fg-muted)]">From \ To</th>
                  {CONDUCTOR_FAMILIES.map((c) => (
                    <th key={c} className="whitespace-nowrap p-1.5 text-[var(--fg-secondary)]">
                      {c.split(' ')[0]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CONDUCTOR_FAMILIES.map((row, r) => (
                  <tr key={row}>
                    <td className="whitespace-nowrap p-1.5 text-left font-sans text-xs font-medium text-[var(--fg-secondary)]">
                      {row}
                    </td>
                    {CONDUCTOR_FAMILIES.map((_, c) => {
                      const key = `${r}-${c}`;
                      const cell = CONDUCTOR_MATRIX[key];
                      const styleCls =
                        cell.risk === 'OK'
                          ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--ok)]'
                          : cell.risk === 'WAC+SEAS'
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--danger)] bg-[var(--bg-elevated)] text-[var(--danger)]';
                      return (
                        <td key={c} className="p-1">
                          <button
                            type="button"
                            onClick={() => setSelectedPair(key)}
                            className={`w-full rounded-md border px-2 py-1.5 font-semibold transition ${styleCls} ${
                              selectedPair === key ? 'ring-2 ring-[var(--primary)]' : ''
                            }`}
                          >
                            {cell.risk === 'BLOCK' ? 'BLOCK' : `${cell.risk} (${cell.min}m)`}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            className="flex flex-col justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 text-xs lg:col-span-5"
            aria-live="polite"
          >
            <div className="font-mono text-[11px] font-bold text-[var(--primary)]">
              {CONDUCTOR_FAMILIES[Number(selectedPair.split('-')[0])]} →{' '}
              {CONDUCTOR_FAMILIES[Number(selectedPair.split('-')[1])]}
            </div>
            <p className="mt-1.5 leading-relaxed text-[var(--fg-secondary)]">{pairInfo.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
