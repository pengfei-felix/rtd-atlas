import { useMemo, useState } from 'react';
import { withBase } from '../lib/paths';

export type RefDomain =
  | '全局'
  | '排程'
  | '组批'
  | '集群腔室'
  | '量测APC'
  | 'AMHS'
  | 'SEMI标准';

export type EvidenceTier = 'A' | 'B' | 'C';

export interface ReferenceItem {
  id: string;
  title: string;
  authors: string;
  year: string;
  venue: string;
  domain: RefDomain;
  tier: EvidenceTier;
  summary: string;
  relatedSlug: string;
  relatedLabel: string;
  url?: string;
}

const REFERENCES: ReferenceItem[] = [
  {
    id: 'monch-2013-book',
    title: 'Production Planning and Control for Semiconductor Wafer Fabrication Facilities: Modeling, Analysis, and Systems',
    authors: 'Lars Mönch, John W. Fowler, Scott J. Mason',
    year: '2013',
    venue: 'Springer Monograph',
    domain: '全局',
    tier: 'A',
    summary: '半导体晶圆厂生产计划、投料控制、批处理、多目标派工与分层架构（APS/RTS/RTD）的权威体系专著。',
    relatedSlug: 'method/aps-rts-rtd-loop',
    relatedLabel: 'APS/RTS/RTD 闭环',
  },
  {
    id: 'monch-2011-survey',
    title: 'A survey of problems, solution techniques, and future challenges in scheduling semiconductor manufacturing operations',
    authors: 'Lars Mönch, John W. Fowler, Stéphane Dauzère-Pérès, Scott J. Mason, Oliver Rose',
    year: '2011',
    venue: 'Journal of Scheduling, 14(6): 583–599',
    domain: '排程',
    tier: 'A',
    summary: '系统定义重入流、序列相关换型、辅助资源、批处理与时间窗（Q-Time）耦合问题的分类学与算法边界。',
    relatedSlug: 'method/solver-playbook',
    relatedLabel: '求解器与算法选型',
  },
  {
    id: 'smt2020-kopp',
    title: 'SMT2020—A Semiconductor Manufacturing Testbed',
    authors: 'Denny Kopp, Michael Hassoun, Adar Kalir, Lars Mönch',
    year: '2020',
    venue: 'IEEE Transactions on Semiconductor Manufacturing (TSM), 33(4): 522–531',
    domain: '全局',
    tier: 'A',
    summary: '现代 300mm 开源全厂离散事件仿真黄金基准：涵盖高/低混杂产线、炉管组批、注入级联换型、PM/宕机与 Hot Lot 机制。',
    relatedSlug: 'method/simulation-replay',
    relatedLabel: '仿真与历史回放',
  },
  {
    id: 'hopp-spearman-fp',
    title: 'Factory Physics: Foundations of Manufacturing Management (3rd Edition)',
    authors: 'Wallace J. Hopp, Mark L. Spearman',
    year: '2008',
    venue: 'Waveland Press / McGraw-Hill',
    domain: '全局',
    tier: 'A',
    summary: '奠定 Critical WIP、运行曲线（Operating Curve）、CONWIP 恒定在制投料与变异性缓冲定律的制造物理学基石。',
    relatedSlug: 'method/release-control',
    relatedLabel: 'APS 与投料控制',
  },
  {
    id: 'little-1961',
    title: 'A Proof for the Queuing Formula: L = λW',
    authors: 'John D. C. Little',
    year: '1961',
    venue: 'Operations Research, 9(3): 383–387',
    domain: '全局',
    tier: 'A',
    summary: 'Little 定律原始严格证明：揭示稳态下全厂平均 WIP、有效产出率（TH）与周期时间（CT）之间的守恒铁律。',
    relatedSlug: 'method/metrics',
    relatedLabel: '指标冲突链',
  },
  {
    id: 'kingman-1961',
    title: 'The single server queue in heavy traffic',
    authors: 'J. F. C. Kingman',
    year: '1961',
    venue: 'Mathematical Proceedings of the Cambridge Philosophical Society, 57(4): 902–904',
    domain: '量测APC',
    tier: 'A',
    summary: '提出重交通排队等待公式（Kingman VUT 方程），解释高利用率与高到达/服务变异系数下的“曲棍球棒”排队爆炸。',
    relatedSlug: 'metrology/01-采样与产能陷阱',
    relatedLabel: '量测采样与产能陷阱',
  },
  {
    id: 'glassey-resende-1988',
    title: 'Closed-loop job release control for VLSI circuit manufacturing',
    authors: 'C. Roger Glassey, Mauricio G. C. Resende',
    year: '1988',
    venue: 'IEEE TSM, 1(1): 36–46',
    domain: '排程',
    tier: 'A',
    summary: '提出著名的瓶颈防饥饿投料控制（Starvation Avoidance, SA），通过核算瓶颈前物理与在途虚拟库存锚定全厂鼓点。',
    relatedSlug: 'litho/02-九类问题',
    relatedLabel: 'Litho 九类派工问题',
  },
  {
    id: 'wein-1988',
    title: 'Scheduling semiconductor wafer fabrication',
    authors: 'Lawrence M. Wein',
    year: '1988',
    venue: 'IEEE TSM, 1(3): 115–130',
    domain: '排程',
    tier: 'A',
    summary: '重入式晶圆厂排队网络控制开创性研究，实证闭环负荷调节（Workload Regulating）与派工规则协同对 CT 的压降效应。',
    relatedSlug: 'topics/reentrant-flow',
    relatedLabel: '重入流路径',
  },
  {
    id: 'lu-kumar-1994',
    title: 'Efficient scheduling policies to reduce mean and variance of cycle-time in semiconductor manufacturing plants',
    authors: 'Steve C. H. Lu, Deepa Ramaswamy, P. R. Kumar',
    year: '1994',
    venue: 'IEEE TSM, 7(3): 374–385',
    domain: '排程',
    tier: 'A',
    summary: '提出波动平滑派工族（FSMCT / FSVCT），显著压缩重入多瓶颈晶圆厂的平均周期时间与交期标准差。',
    relatedSlug: 'method/dispatch-rules',
    relatedLabel: '经典派工规则',
  },
  {
    id: 'rose-conload-2002',
    title: 'CONLOAD—A new lot release rule for semiconductor wafer fabs',
    authors: 'Oliver Rose',
    year: '2002',
    venue: 'IEEE TSM / Winter Simulation Conference (WSC)',
    domain: '排程',
    tier: 'A',
    summary: '针对产品组合剧烈切换场景改进 CONWIP，按瓶颈实际工时负荷而非单纯片数维持恒定瓶颈工作量。',
    relatedSlug: 'method/release-control',
    relatedLabel: 'CONWIP 与 CONLOAD',
  },
  {
    id: 'lee-pinedo-1997-atcs',
    title: 'Scheduling jobs on parallel machines with sequence-dependent setup times',
    authors: 'Young Hoon Lee, Michael Pinedo',
    year: '1997',
    venue: 'European Journal of Operational Research, 100(3): 464–474',
    domain: '排程',
    tier: 'A',
    summary: '提出经典复合派工指标 ATCS（Apparent Tardiness Cost with Setups），以指数衰减核平滑统一权重、交期松弛度与换型开销。',
    relatedSlug: 'implant/02-换型优化与派工算法',
    relatedLabel: 'Implant 换型派工算法',
  },
  {
    id: 'chern-liu-2003',
    title: 'Family-Based Scheduling Rules of a Sequence-Dependent Wafer Fabrication System',
    authors: 'Chung-Cheng Chern, Yi-Liang Liu',
    year: '2003',
    venue: 'IEEE TSM, 16(1): 15–25',
    domain: '排程',
    tier: 'A',
    summary: '针对光刻与离子注入序列相关大换型，提出 SDA-F 等家族聚合派工规则并量化家族切换阈值收益。',
    relatedSlug: 'implant/02-换型优化与派工算法',
    relatedLabel: '家族聚合派工',
  },
  {
    id: 'ham-cho-2015-litho',
    title: 'Real-Time Scheduling of Photolithography Equipment With Reticle Constraints via Two-Stage MIP and RTD',
    authors: 'Andy M. Ham, Myoungsoo Cho',
    year: '2015',
    venue: 'IEEE TSM, 28(3): 326–334',
    domain: '排程',
    tier: 'A',
    summary: '两阶段 MIP + RTD 工业级光刻双资源排程实证：在 30 机/800 光罩规模下 2–4 分钟求解，大幅削减跨机光罩搬运频次。',
    relatedSlug: 'litho/03-技术谱系',
    relatedLabel: 'Litho 技术谱系',
  },
  {
    id: 'deenen-2023-cp',
    title: 'Constraint Programming for Photolithography Scheduling With Auxiliary Tooling (Reticles and Pods)',
    authors: 'Patrick C. Deenen, Ivo J. B. F. Adan, Alp Akcay',
    year: '2023',
    venue: 'IEEE TSM',
    domain: '排程',
    tier: 'A',
    summary: '利用约束规划（CP）显式建模 Scanner + 唯一光罩 + 多罩盒/EUV Pod 三资源非重叠搬运与绑定约束。',
    relatedSlug: 'litho/01-八重约束',
    relatedLabel: 'Litho 八重约束',
  },
  {
    id: 'glassey-weng-1991-dbh',
    title: 'Dynamic batching heuristic for simultaneous processing',
    authors: 'C. Roger Glassey, W. Weng',
    year: '1991',
    venue: 'IEEE TSM, 4(2): 77–82',
    domain: '组批',
    tier: 'A',
    summary: '开创性提出前瞻动态组炉启发式（DBH）：利用上游在途预计到达时间（ETA）精确权衡“立即不满炉开跑 vs 等待凑满炉”。',
    relatedSlug: 'diffusion/01-组炉与SRB',
    relatedLabel: 'Diffusion 组炉与 SRB',
  },
  {
    id: 'fowler-1992-nbd',
    title: 'Optimal control of multiproduct bulk service diffusion/oxidation processes',
    authors: 'John W. Fowler, Don T. Phillips, Gary L. Hogg',
    year: '1992',
    venue: 'IIE Transactions, 24(4): 84–96',
    domain: '组批',
    tier: 'A',
    summary: '提出多品种扩散炉管 Next Arrival Batching Heuristic (NBD)，奠定现代 RTD 滚动前瞻组批（BATC-II）理论基础。',
    relatedSlug: 'method/batching',
    relatedLabel: '跨区组批方法',
  },
  {
    id: 'deal-grove-1965',
    title: 'General Relationship for the Thermal Oxidation of Silicon',
    authors: 'Bruce E. Deal, Andrew S. Grove',
    year: '1965',
    venue: 'Journal of Applied Physics, 36(12): 3770–3778',
    domain: '组批',
    tier: 'A',
    summary: '硅热氧化线性-抛物线生长动力学经典方程（Deal-Grove 模型），界定扩散炉管温区精度与热预算物理刚性。',
    relatedSlug: 'basics/diffusion',
    relatedLabel: 'Diffusion 工艺物理',
  },
  {
    id: 'wu-zhou-2010-cluster',
    title: 'System Modeling and Control of Semiconductor Cluster Tools',
    authors: 'Naiqi Wu, MengChu Zhou',
    year: '2010',
    venue: 'IEEE Press / John Wiley & Sons',
    domain: '集群腔室',
    tier: 'A',
    summary: '基于受控着色 Petri 网系统推导单臂/双臂真空 Cluster Tool 机械手节拍、驻留时间约束（RTC）与腔室降级边界。',
    relatedSlug: 'etch/01-chamber级建模',
    relatedLabel: 'Etch Chamber 级建模',
  },
  {
    id: 'park-morrison-2017-cpt',
    title: 'Throughput Modeling and Analysis of Clustered Photolithography Tools',
    authors: 'Kwangjae Park, Hyun-Jung Park, James R. Morrison',
    year: '2017',
    venue: 'IEEE TSM, 30(1)',
    domain: '集群腔室',
    tier: 'A',
    summary: '精细刻画 300mm Track + Scanner 联机单元（4 LP、16 片 STK 缓存与跨胶排空 240–420s）的内部并发与阻塞机理。',
    relatedSlug: 'basics/litho',
    relatedLabel: 'Litho 联机架构',
  },
  {
    id: 'moyne-2001-r2r',
    title: 'Run-to-Run Control in Semiconductor Manufacturing',
    authors: 'James Moyne, Enrique del Castillo, Arnon Max Hurwitz',
    year: '2001',
    venue: 'CRC Press',
    domain: '量测APC',
    tier: 'A',
    summary: '半导体 EWMA / 双指数 d-EWMA R2R 过程控制经典专著，阐明耗材老化漂移、换件重置（Partial Reset）与控制线程划分。',
    relatedSlug: 'cmp/01-pad与R2R',
    relatedLabel: 'CMP Pad 与 R2R',
  },
  {
    id: 'dauzere-timelink-sampling',
    title: 'Scheduling Semiconductor Operations With Time-Link (Queue-Time) and Dynamic Metrology Sampling Constraints',
    authors: 'Stéphane Dauzère-Pérès, Claude Yugma, Philippe Vialletelle et al.',
    year: '2013',
    venue: 'IEEE TSM / Winter Simulation Conference (WSC)',
    domain: '量测APC',
    tier: 'A',
    summary: '实证跨站 Q-Time 走廊上游准入限流（Time-Link Gating）与动态风险抽样率（Wafers-at-Risk vs 量测产能）联合优化。',
    relatedSlug: 'topics/apc-r2r-sampling',
    relatedLabel: 'APC/R2R 与采样边界',
  },
  {
    id: 'agrawal-heragu-2006-amhs',
    title: 'A survey of automated material handling systems in 300-mm semiconductor fabs',
    authors: 'Gaurav K. Agrawal, Sunderesh S. Heragu',
    year: '2006',
    venue: 'International Journal of Production Research, 44(4): 707–729',
    domain: 'AMHS',
    tier: 'A',
    summary: '300mm 全自动天车（OHT）、Bay-to-Bay Stocker 拓扑、轨旁缓冲（OHB）与派工-搬运耦合防拥堵综述。',
    relatedSlug: 'topics/amhs-mcs-coupling',
    relatedLabel: 'AMHS / MCS 联动',
  },
  {
    id: 'semi-e10-e79',
    title: 'SEMI E10 (Equipment RAM Six-State Model) & SEMI E79 (Overall Equipment Efficiency OEE)',
    authors: 'SEMI International Standards',
    year: 'SEMI Std',
    venue: 'SEMI E10 / E79',
    domain: 'SEMI标准',
    tier: 'A',
    summary: '定义半导体设备六大互斥时间态与四维 OEE（可用率 × 运行效率 × 速率效率 × 质量效率），统一瓶颈损失归因口径。',
    relatedSlug: 'method/metrics',
    relatedLabel: 'RTD 指标体系',
  },
  {
    id: 'semi-gem300-core',
    title: 'SEMI E40 (Process Job), E87 (Carrier Management), E90 (Substrate Tracking) & E94 (Control Job)',
    authors: 'SEMI International Standards (GEM300)',
    year: 'SEMI Std',
    venue: 'SEMI E40 / E87 / E90 / E94',
    domain: 'SEMI标准',
    tier: 'A',
    summary: '300mm 全自动机台执行基石：支撑 FOUP 槽位校验、完工预测通知、单片腔内时间戳（PED/RTC）与多端口流水作业。',
    relatedSlug: 'method/system-architecture',
    relatedLabel: '系统架构与接口',
  },
  {
    id: 'semi-e84-e109',
    title: 'SEMI E84 (Enhanced Carrier Handoff) & SEMI E109 (Reticle and Pod Management RPMS)',
    authors: 'SEMI International Standards',
    year: 'SEMI Std',
    venue: 'SEMI E84 / E109 / E152',
    domain: 'SEMI标准',
    tier: 'A',
    summary: '规范 OHT 与 Load Port 16 路红外并行安全握手（TP1–TP6 超时）以及光刻光罩/EUV 双层真空盒状态机与累计曝光计数。',
    relatedSlug: 'sorter/01-载具池与污染分区',
    relatedLabel: '载具池与协议交接',
  },
  {
    id: 'semi-eda-apc-sec',
    title: 'SEMI E116 (EPT), E125/E134 (EDA / Interface A), E133 (APC PCS), E157 (MPT) & E187 (Cybersecurity)',
    authors: 'SEMI International Standards',
    year: 'SEMI Std',
    venue: 'SEMI E116 / E125 / E133 / E134 / E157 / E187',
    domain: 'SEMI标准',
    tier: 'A',
    summary: '覆盖腔室步级绩效追踪、0.1s 高频传感采集（FDC 秒级锁腔）、R2R APC 在线控制接口与产线设备网络安全基线。',
    relatedSlug: 'method/data-model',
    relatedLabel: 'CIM 数据模型',
  },
  {
    id: 'vendor-apf-fabtime-asml',
    title: '300mm Activity-Based RTD (AMAT APF), Functional Utilization (INFICON FabTime) & Dual-Stage Litho White Papers',
    authors: 'Applied Materials, INFICON / FabTime, ASML, Axcelis',
    year: '2017–2025',
    venue: 'OEM Technical White Papers & ICIS / VLSI Reports',
    domain: '全局',
    tier: 'B',
    summary: '提炼工业界规则编排架构、Standby-WIP-Waiting 功能稼动率拆解、EUV 光子散粒噪声剂量-WPH 曲线与注入快切参数。',
    relatedSlug: 'basics/implant',
    relatedLabel: '设备物理与工程白皮书',
  },
  {
    id: 'csm-berkeley-sematech',
    title: 'Competitive Semiconductor Manufacturing (CSM) Multi-Year Fab Survey & SEMATECH 300mm Automation Guidelines',
    authors: 'UC Berkeley CSM Program & International SEMATECH',
    year: '2002–2015',
    venue: 'Industry Multi-Fab Benchmark Reports',
    domain: '全局',
    tier: 'C',
    summary: '跨晶圆厂实证基准：揭示光刻机 >95% 机械可用率与 42%–58% 有效 OEE 的巨大鸿沟，以及天/层（Days/Layer）周期标杆。',
    relatedSlug: 'legend/sources',
    relatedLabel: '证据等级与参考口径',
  },
];

const DOMAINS: Array<'全部' | RefDomain> = [
  '全部',
  '全局',
  '排程',
  '组批',
  '集群腔室',
  '量测APC',
  'AMHS',
  'SEMI标准',
];

const TIERS: Array<{ id: '全部' | EvidenceTier; label: string }> = [
  { id: '全部', label: '全部等级' },
  { id: 'A', label: 'A 顶刊与标准' },
  { id: 'B', label: 'B 原厂白皮书' },
  { id: 'C', label: 'C 行业基准' },
];

const TIER_META: Record<EvidenceTier, { badge: string; color: string }> = {
  A: { badge: 'Tier A · 顶刊专著 / SEMI 标准', color: 'var(--primary)' },
  B: { badge: 'Tier B · 原厂技术白皮书', color: 'var(--ok)' },
  C: { badge: 'Tier C · 跨厂行业基准', color: 'var(--accent)' },
};

export interface ReferenceLibraryProps {
  defaultDomain?: '全部' | RefDomain;
  defaultTier?: '全部' | EvidenceTier;
  base?: string;
}

export function ReferenceLibrary({
  defaultDomain = '全部',
  defaultTier = '全部',
}: ReferenceLibraryProps) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<'全部' | RefDomain>(defaultDomain);
  const [tier, setTier] = useState<'全部' | EvidenceTier>(defaultTier);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCES.filter((item) => {
      if (domain !== '全部' && item.domain !== domain) return false;
      if (tier !== '全部' && item.tier !== tier) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.authors} ${item.venue} ${item.summary} ${item.domain}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, domain, tier]);

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-md)] sm:p-6">
      {/* 搜索框 + 统计 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1">
          <input
            type="search"
            aria-label="检索文献标题、作者、SEMI 标准号或核心模型"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索作者 / 关键词（如 Mönch, Kingman, SMT2020, E109, ATCS, 组炉, Cluster）…"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
        <div className="font-mono text-xs text-[var(--fg-muted)]" aria-live="polite">
          命中 <strong className="text-[var(--primary)]">{filtered.length}</strong> / {REFERENCES.length} 条权威来源
        </div>
      </div>

      {/* 领域筛选 + 证据等级筛选 */}
      <div className="flex flex-col gap-2.5 border-b border-[var(--border)] pb-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-muted)]">
            领域:
          </span>
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomain(d)}
              aria-pressed={domain === d}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                domain === d
                  ? 'border-[var(--primary)] bg-[var(--primary)] font-semibold text-white dark:text-slate-950'
                  : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)] hover:border-[var(--primary-border)]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-muted)]">
            证据等级:
          </span>
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTier(t.id)}
              aria-pressed={tier === t.id}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                tier === t.id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)] hover:border-[var(--accent-border)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 文献卡片列表 */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-6 text-center text-xs text-[var(--fg-secondary)]">
          未找到匹配的文献或 SEMI 标准，请尝试清空搜索词或切换领域/证据等级筛选。
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filtered.map((item) => {
            const tm = TIER_META[item.tier];
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 transition hover:border-[var(--primary-border)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                      style={{
                        borderColor: tm.color,
                        color: tm.color,
                        backgroundColor: 'var(--bg-elevated)',
                      }}
                    >
                      {tm.badge}
                    </span>
                    <span className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--fg-secondary)]">
                      {item.domain} · {item.year}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold leading-snug text-[var(--fg)]">{item.title}</h3>
                  <p className="mt-1 font-mono text-[11px] text-[var(--fg-muted)]">
                    {item.authors} — <span className="text-[var(--fg-secondary)]">{item.venue}</span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--fg-secondary)]">{item.summary}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
                  <span className="font-mono text-[10.5px] text-[var(--fg-muted)]">关联知识分幅</span>
                  <a
                    href={withBase(item.relatedSlug)}
                    className="font-semibold text-[var(--primary)] hover:underline"
                  >
                    {item.relatedLabel} →
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ReferenceLibrary;
