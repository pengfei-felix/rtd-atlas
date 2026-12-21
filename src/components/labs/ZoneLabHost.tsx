import { RtdCoreLab } from './RtdCoreLab';
import { LithoLab, EtchLab } from './LithoEtchLabs';
import { DiffusionLab, ImplantLab } from './DiffusionImplantLabs';
import { TfLab, CmpLab } from './TfCmpLabs';
import { CleanLab, MetrologyLab, SorterLab } from './CleanMetrologySorterLabs';

interface Props {
  lab: string;
}

const LAB_META: Record<string, { code: string; title: string; subtitle: string }> = {
  'rtd-core': {
    code: 'LAB-00 · RTD ENGINE',
    title: 'APF 多因子实时派工打分沙盘与求解器矩阵',
    subtitle: '拖动四维权重滑块，实时观察 12 寸 Fab 派工排序变化与 KPI 帕累托权衡',
  },
  litho: {
    code: 'LAB-01 · LITHO',
    title: '光刻 Inline 步进流 · 双资源派工与 PED/Q-Time 实验室',
    subtitle: '切换 Scanner+Track 工序节点、调节 PED 倒计时与光罩预取策略，量化瓶颈机台 OEE',
  },
  etch: {
    code: 'LAB-02 · ETCH',
    title: '刻蚀 Cluster Tool 多腔健康度与 F/Cl/Br 污染禁切矩阵',
    subtitle: '点击切换各腔体 PM / Seasoning / Drift 状态观察 WPH 非线性降级，查验化学交叉污染红线',
  },
  diffusion: {
    code: 'LAB-03 · DIFFUSION',
    title: '立式炉管 SRB 组炉权衡模拟器与热曲线图谱',
    subtitle: '调节最小组炉批数（MBS）、来料速率与最大等待窗（MWT），平衡满载率与 Q-Time 风险',
  },
  implant: {
    code: 'LAB-04 · IMPLANT',
    title: '离子注入第一性 WPH 物理计算器与跨物种换型矩阵',
    subtitle: '调节剂量、束流与机械开销定位 Mechanical/Dose 受限区，点击物种对查看 Ar 清腔与禁切红线',
  },
  tf: {
    code: 'LAB-05 · THIN FILM',
    title: '薄膜 Cluster Tool 交互式拓扑与多目标派工沙盘',
    subtitle: '点击腔体查看靶材 kWh 寿命与降级影响，调节 Dedication/Seasoning 权重与 Hot Lot 抢占模式',
  },
  cmp: {
    code: 'LAB-06 · CMP',
    title: 'CMP Pad 寿命退化曲线 · R2R 补偿与 6-Step 工艺流',
    subtitle: '拖动研磨垫累计片数滑块观察 MRR 衰减与 R2R 补时，核验 Cu / Non-Cu 绝对污染隔离',
  },
  clean: {
    code: 'LAB-07 · CLEAN / WET',
    title: '湿法清洗 Bath 药液寿命与 Q-Time 走廊起点模拟器',
    subtitle: '模拟 Bath 药液衰减与 Bleed-and-Feed 补液策略，量化出槽后 Native Oxide 生长与 Q-Time 边界',
  },
  metrology: {
    code: 'LAB-08 · METROLOGY',
    title: '量测动态采样率（Dynamic Sampling）与 APC 反馈延迟沙盘',
    subtitle: '调节抽样率与 Recipe 复杂度（1×–25×），平衡量测队列排队、在制风险片与 APC 反馈滞后',
  },
  sorter: {
    code: 'LAB-09 · SORTER',
    title: 'Sorter 六大作业模式 WPH 对比与 FOUP 载具池隔离面板',
    subtitle: '切换 Split/Merge/Shuffle/OCR/Dummy 作业模式与工艺区协同视图，核查 Cu/Non-Cu 载具防混',
  },
};

export default function ZoneLabHost({ lab }: Props) {
  const meta = LAB_META[lab];
  if (!meta) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[var(--shadow-md)]">
      <div className="cleanroom-grid flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary-border)] bg-[var(--primary-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
              {meta.code}
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-muted)]">INTERACTIVE SIMULATOR</span>
          </div>
          <h2 className="mt-1.5 text-base font-bold tracking-tight text-[var(--fg)] sm:text-lg">{meta.title}</h2>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{meta.subtitle}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {lab === 'rtd-core' && <RtdCoreLab />}
        {lab === 'litho' && <LithoLab />}
        {lab === 'etch' && <EtchLab />}
        {lab === 'diffusion' && <DiffusionLab />}
        {lab === 'implant' && <ImplantLab />}
        {lab === 'tf' && <TfLab />}
        {lab === 'cmp' && <CmpLab />}
        {lab === 'clean' && <CleanLab />}
        {lab === 'metrology' && <MetrologyLab />}
        {lab === 'sorter' && <SorterLab />}
      </div>
    </section>
  );
}
