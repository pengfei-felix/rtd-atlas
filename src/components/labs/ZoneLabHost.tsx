import { Suspense, lazy, type ComponentType, type LazyExoticComponent } from 'react';

interface Props {
  lab: string;
}

const LAZY_LABS: Record<string, LazyExoticComponent<ComponentType>> = {
  'rtd-core': lazy(() => import('./RtdCoreLab').then((m) => ({ default: m.RtdCoreLab }))),
  litho: lazy(() => import('./LithoEtchLabs').then((m) => ({ default: m.LithoLab }))),
  etch: lazy(() => import('./LithoEtchLabs').then((m) => ({ default: m.EtchLab }))),
  diffusion: lazy(() => import('./DiffusionImplantLabs').then((m) => ({ default: m.DiffusionLab }))),
  implant: lazy(() => import('./DiffusionImplantLabs').then((m) => ({ default: m.ImplantLab }))),
  tf: lazy(() => import('./TfCmpLabs').then((m) => ({ default: m.TfLab }))),
  cmp: lazy(() => import('./TfCmpLabs').then((m) => ({ default: m.CmpLab }))),
  clean: lazy(() => import('./CleanMetrologySorterLabs').then((m) => ({ default: m.CleanLab }))),
  metrology: lazy(() => import('./CleanMetrologySorterLabs').then((m) => ({ default: m.MetrologyLab }))),
  sorter: lazy(() => import('./CleanMetrologySorterLabs').then((m) => ({ default: m.SorterLab }))),
};

const LAB_META: Record<string, { code: string; title: string; subtitle: string }> = {
  'rtd-core': {
    code: 'LAB-00 · RTD ENGINE',
    title: 'P0 硬约束剪枝 + P3 多因子打分工作台与求解器谱系',
    subtitle: '模拟腔室资质/光罩 PM/耗材余量 P0 硬拦截，拖动四维权重观察带刻度堆叠得分与国内外架构对比',
  },
  litho: {
    code: 'LAB-01 · LITHO',
    title: '光刻联机 PED 秒级窗口 · EUV 剂量-WPH 衰减与六代机群双轴沙盘',
    subtitle: '微模拟双资源预取策略、卡控 0–180s 联机 PED 酸扩散窗口，联动 EUV 剂量衰减与机台 CapEx 曲线',
  },
  etch: {
    code: 'LAB-02 · ETCH',
    title: '刻蚀 Cluster Tool 拓扑点击降级 · ⌈25/m⌉ 批间重叠与同平台卤素矩阵',
    subtitle: '点击 VTM 外围 PM1–PM4 切换养腔/漂移/停机态，对比 Lot Cascading 重叠产能与导体腔内配方切换红线',
  },
  diffusion: {
    code: 'LAB-03 · DIFFUSION',
    title: '立式炉管 SRB 满批率双轴博弈 · 温区阶梯与 24 格石英舟映射盘',
    subtitle: '联动 MBS 1→6 满批率与等炉时长曲线、对比阶梯升温与随机乒乓损耗，实时映射挡片/控片/补位假片',
  },
  implant: {
    code: 'LAB-04 · IMPLANT',
    title: '离子注入第一性三束流衰减曲线 · 多步扭角/厚胶放气与 5 档换型矩阵',
    subtitle: '基于 1166.32 cm² 扫描面积计算 Quad/Octa 扭角与放气降流 WPH，查验 10¹¹–10¹⁶ 双区间拐点与清腔热力图',
  },
  tf: {
    code: 'LAB-05 · THIN FILM',
    title: '薄膜四大 300mm 集群硬件拓扑点杀器与 Dedication 倒 U 型排队权衡',
    subtitle: '点杀 Endura 串联 / Producer 双腔 / VECTOR 四站 / XP8 八腔单模块对比折损率，量化池化瓦解拐点',
  },
  cmp: {
    code: 'LAB-06 · CMP',
    title: 'CMP Pad 三阶段寿命 MRR 曲线 · 换垫 Partial Reset 与多盘寿命校验',
    subtitle: '追踪 Break-in 爬坡 → 稳态微衰 → 釉化陡降与 R2R 补时红点，对比 3 盘串联与 4 盘双模块并行存活率',
  },
  clean: {
    code: 'LAB-07 · CLEAN / WET',
    title: '湿法 Bleed-and-Feed 补液 · 热磷酸硅浓度双边窗口与 Q-Time 起跑线',
    subtitle: '联动排旧补新与 WIP 波谷换槽策略，监控 H₃PO₄ 60–100 ppm 溶解硅窗口与出槽自然氧化层再生',
  },
  metrology: {
    code: 'LAB-08 · METROLOGY',
    title: '量测 Kingman G/G/m 排队爆炸 vs W@R 在制风险片双轴博弈工作台',
    subtitle: '调节 2%–50% 动态抽样率与 Recipe 复杂度，自动定位 APC 反馈延迟与风险片暴露的最优帕累托平衡点',
  },
  sorter: {
    code: 'LAB-09 · SORTER',
    title: 'Sorter 六大作业模式吞吐解构与 4-Load-Port 原子端口预留防死锁状态机',
    subtitle: '全覆盖 Split/Merge/Shuffle/OCR/配片/FOSB 投片模式，交互推演多盒异步到达死锁与原子预留解锁',
  },
};

function LabSkeleton({ code }: { code: string }) {
  return (
    <div
      className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-5"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-[var(--primary)]">
          正在按需加载洁净室计算模块 ({code})…
        </span>
        <span className="font-mono text-[11px] text-[var(--fg-muted)]">LAZY CHUNK</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-36 animate-pulse rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]" />
        <div className="h-36 animate-pulse rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]" />
      </div>
    </div>
  );
}

export default function ZoneLabHost({ lab }: Props) {
  const meta = LAB_META[lab];
  const ActiveLab = LAZY_LABS[lab];
  if (!meta || !ActiveLab) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[var(--shadow-md)]">
      <div className="cleanroom-grid flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary-border)] bg-[var(--primary-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
              {meta.code}
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-muted)]">CLEANROOM WORKBENCH v3.0</span>
          </div>
          <h2 className="mt-1.5 text-base font-bold tracking-tight text-[var(--fg)] sm:text-lg">{meta.title}</h2>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{meta.subtitle}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <Suspense fallback={<LabSkeleton code={meta.code} />}>
          <ActiveLab />
        </Suspense>
      </div>
    </section>
  );
}
