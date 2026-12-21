import { useMemo, useState } from 'react';

export interface ZoneCardData {
  id: string;
  code: string;
  name: string;
  enName: string;
  role: string;
  granularity: string;
  summary: string;
  tags: string[];
  status: '1.0' | '0.1';
  slug: string;
  basicsAnchor: string;
}

const ZONES: ZoneCardData[] = [
  {
    id: 'litho',
    code: 'Z-01',
    name: 'Litho 光刻',
    enName: 'Photolithography',
    role: '全厂物流枢纽 · 典型主瓶颈',
    granularity: 'Lot → Tool + Reticle',
    summary: '单片反复重入 18~40 次，同时求解机台匹配、Reticle/Pod 辅助资源同步与温层/Overlay 切换。',
    tags: ['Bottleneck', 'Reticle', 'Dedication', 'Setup'],
    status: '1.0',
    slug: 'litho',
    basicsAnchor: 'litho',
  },
  {
    id: 'etch',
    code: 'Z-02',
    name: 'Etch 刻蚀',
    enName: 'Dry / Plasma Etch',
    role: '决策粒度最细 · Chamber 级',
    granularity: 'Lot → Chamber',
    summary: 'Cluster Tool 内多腔体各有资质、PM/Clean/Seasoning 窗口、污染序列与刻蚀后 Q-Time 窗口。',
    tags: ['Chamber', 'Q-Time', 'Pollution', 'Setup'],
    status: '1.0',
    slug: 'etch',
    basicsAnchor: 'etch',
  },
  {
    id: 'diffusion',
    code: 'Z-03',
    name: 'Diffusion 扩散',
    enName: 'Furnace / Thermal',
    role: '批量代价最高 · 组炉核心区',
    granularity: 'Batch → Furnace',
    summary: '围绕组炉满载率与 SRB（Single Run Batch）权衡、温区 Campaign 切换、Boat 资源与出炉波峰治理。',
    tags: ['Batch', 'Q-Time', 'Setup'],
    status: '1.0',
    slug: 'diffusion',
    basicsAnchor: 'diffusion',
  },
  {
    id: 'implant',
    code: 'Z-04',
    name: 'Implant 离子注入',
    enName: 'Ion Implantation',
    role: '高切换代价 · 隐性瓶颈常客',
    granularity: 'Batch → Tool',
    summary: '换源/换能阶 Setup Family 代价极高，叠加高能力机保护、元素污染隔离与注入后 Q-Time 约束。',
    tags: ['Bottleneck', 'Setup', 'Pollution', 'Q-Time'],
    status: '1.0',
    slug: 'implant',
    basicsAnchor: 'implant',
  },
  {
    id: 'tf',
    code: 'Z-05',
    name: 'Thin Film 薄膜',
    enName: 'CVD / PVD / ALD',
    role: '腔体绑定与耗材寿命耦合',
    granularity: 'Lot → Chamber',
    summary: 'Chamber Dedication、靶材分段寿命、膜厚/应力 R2R 反馈与返工回路协同派工。',
    tags: ['Chamber', 'Dedication', 'R2R'],
    status: '1.0',
    slug: 'tf',
    basicsAnchor: 'tf',
  },
  {
    id: 'cmp',
    code: 'Z-06',
    name: 'CMP 化学机械抛光',
    enName: 'Chemical Mechanical Planarization',
    role: '强闭环控制 · Post-CMP 接续',
    granularity: 'Lot → Tool + Platen',
    summary: 'Pad/Conditioner 退化曲线、量测 R2R 闭环等待、金属/氧化层污染隔离与 Post-CMP 清洗硬窗。',
    tags: ['R2R', 'Q-Time', 'Pollution'],
    status: '1.0',
    slug: 'cmp',
    basicsAnchor: 'cmp',
  },
  {
    id: 'clean',
    code: 'Z-07',
    name: 'Clean / Wet 清洗',
    enName: 'Wet Bench / Single Wafer',
    role: '贯穿全程 · Q-Time 走廊起点',
    granularity: 'Batch / Lot → Bath',
    summary: '不是孤立一站，而是进炉前/刻蚀后/研磨后的关键节点；Bath 药液寿命与出口限流决定下游 Q-Time 生死。',
    tags: ['Q-Time', 'Batch', 'Pollution'],
    status: '1.0',
    slug: 'clean',
    basicsAnchor: 'clean',
  },
  {
    id: 'metrology',
    code: 'Z-08',
    name: 'Metrology 量测',
    enName: 'CD-SEM / Overlay / Film',
    role: '产能消费者兼 R2R 数据源',
    granularity: 'Lot → Tool',
    summary: '动态采样规则、长 Recipe 产能陷阱与数据紧急度排序，直接影响下游 Litho/CMP 闭环放行。',
    tags: ['R2R', 'Bottleneck'],
    status: '1.0',
    slug: 'metrology',
    basicsAnchor: 'metrology',
  },
  {
    id: 'sorter',
    code: 'Z-09',
    name: 'Sorter / Stocker',
    enName: 'FOUP Pool & AMHS Buffer',
    role: '载具池与存储缓冲层',
    granularity: 'FOUP / Slot → Port',
    summary: '不在晶圆加工主线上，却决定“哪片在哪个载具里”；FOUP 池枯竭或污染分区失控会直接让机台空转。',
    tags: ['Carrier', 'Pollution'],
    status: '1.0',
    slug: 'sorter',
    basicsAnchor: 'sorter',
  },
];

const ALL_TAGS = ['全部', 'Bottleneck', 'Q-Time', 'Reticle', 'Chamber', 'Batch', 'Setup', 'Pollution', 'R2R', 'Dedication', 'Carrier'];

interface Props {
  base: string;
}

export default function ZoneAtlasFilter({ base }: Props) {
  const [selectedTag, setSelectedTag] = useState('全部');

  const filtered = useMemo(() => {
    if (selectedTag === '全部') return ZONES;
    return ZONES.filter((z) => z.tags.includes(selectedTag));
  }, [selectedTag]);

  const join = (p: string) => `${base}${p.replace(/^\//, '')}/`;

  return (
    <div>
      {/* 约束筛选栏 */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--fg-muted)]">
          按约束筛选:
        </span>
        {ALL_TAGS.map((tag) => {
          const active = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-all ${
                active
                  ? 'border-[var(--primary)] bg-[var(--primary)] font-semibold text-white shadow-sm dark:text-slate-950'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--primary-border)] hover:text-[var(--fg)]'
              }`}
            >
              {tag}
            </button>
          );
        })}
        <span className="ml-auto font-mono text-xs text-[var(--fg-muted)]">
          {filtered.length} / {ZONES.length} 区
        </span>
      </div>

      {/* 区域卡片网格 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((z) => (
          <div
            key={z.id}
            className="group relative flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-sm)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--primary-border)] hover:shadow-[var(--shadow-md)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[var(--primary)]">{z.code}</span>
                <span className={`badge ${z.status === '1.0' ? 'badge--done' : 'badge--wip'}`}>
                  {z.status === '1.0' ? '完整档案 v1.0' : '骨架 v0.1'}
                </span>
              </div>

              <h3 className="mt-2.5 text-base font-bold tracking-tight text-[var(--fg)]">
                <a href={join(z.slug)} className="transition-colors group-hover:text-[var(--primary)]">
                  {z.name}
                </a>
              </h3>
              <p className="font-mono text-[11px] text-[var(--fg-muted)]">
                {z.enName} · <span className="text-[var(--fg-secondary)]">{z.granularity}</span>
              </p>

              <p className="mt-2.5 text-xs font-medium text-[var(--accent)]">{z.role}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{z.summary}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--border)]">
              <div className="flex flex-wrap gap-1.5">
                {z.tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTag(t)}
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition ${
                      selectedTag === t
                        ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] ring-1 ring-[var(--primary-border)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs font-medium">
                <a
                  href={join(z.slug)}
                  className="inline-flex items-center gap-1 text-[var(--primary)] transition hover:underline"
                >
                  进入区域档案 <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </a>
                <a
                  href={join(`basics/${z.basicsAnchor}`)}
                  className="text-[var(--fg-muted)] transition hover:text-[var(--primary)]"
                >
                  工艺基础 →
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
