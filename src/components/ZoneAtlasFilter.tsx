import { useMemo, useState } from 'react';
import { withBase } from '../lib/paths';

export interface ZoneCardData {
  id: string;
  code: string;
  name: string;
  shortName: string;
  enName: string;
  role: string;
  granularity: string;
  featurePill: string;
  summary: string;
  tags: string[];
  slug: string;
  basicsAnchor: string;
}

const ZONES: ZoneCardData[] = [
  {
    id: 'litho',
    code: 'Z-01',
    name: 'Litho 光刻',
    shortName: 'Litho',
    enName: 'Photolithography',
    role: '全厂物流枢纽 · 典型主瓶颈',
    granularity: 'Lot → Tool + Reticle',
    featurePill: '18–50+ 次重入',
    summary: '单片反复重入 18~50+ 次，同时求解机台匹配、Reticle/Pod 辅助资源同步与温层/Overlay 切换。',
    tags: ['Bottleneck', 'Reticle', 'Dedication', 'Setup'],
    slug: 'litho',
    basicsAnchor: 'litho',
  },
  {
    id: 'etch',
    code: 'Z-02',
    name: 'Etch 刻蚀',
    shortName: 'Etch',
    enName: 'Dry / Plasma Etch',
    role: '决策粒度最细 · Chamber 级',
    granularity: 'Lot → Chamber',
    featurePill: '⌈25/m⌉ 腔降级',
    summary: 'Cluster Tool 内多腔体各有资质、PM/Clean/Seasoning 窗口、污染序列与刻蚀后 Q-Time 窗口。',
    tags: ['Chamber', 'Q-Time', 'Pollution', 'Setup'],
    slug: 'etch',
    basicsAnchor: 'etch',
  },
  {
    id: 'diffusion',
    code: 'Z-03',
    name: 'Diffusion 扩散',
    shortName: 'Diff',
    enName: 'Furnace / Thermal',
    role: '批量代价最高 · 组炉核心区',
    granularity: 'Batch → Furnace',
    featurePill: '100–150 片 p-Batch',
    summary: '围绕组炉满载率与不满炉开炉（SRB）权衡、温区 Campaign 切换、Boat 资源与出炉波峰治理。',
    tags: ['Batch', 'Q-Time', 'Setup'],
    slug: 'diffusion',
    basicsAnchor: 'diffusion',
  },
  {
    id: 'implant',
    code: 'Z-04',
    name: 'Implant 离子注入',
    shortName: 'Implant',
    enName: 'Ion Implantation',
    role: '高切换代价 · 隐性瓶颈常客',
    granularity: 'Lot / s-Batch → Tool',
    featurePill: '10¹¹–10¹⁶ 换源调束',
    summary: '换源/换能阶 Setup Family 代价极高，叠加高能力机保护、元素污染隔离与注入后 Q-Time 约束。',
    tags: ['Bottleneck', 'Setup', 'Pollution', 'Q-Time'],
    slug: 'implant',
    basicsAnchor: 'implant',
  },
  {
    id: 'tf',
    code: 'Z-05',
    name: 'Thin Film 薄膜',
    shortName: 'Thin Film',
    enName: 'CVD / PVD / ALD',
    role: '腔体绑定与耗材寿命耦合',
    granularity: 'Lot → Chamber',
    featurePill: '4 类拓扑 · kWh 靶寿',
    summary: 'Chamber Dedication、靶材分段寿命、膜厚/应力 R2R 反馈与返工回路协同派工。',
    tags: ['Chamber', 'Dedication', 'R2R'],
    slug: 'tf',
    basicsAnchor: 'tf',
  },
  {
    id: 'cmp',
    code: 'Z-06',
    name: 'CMP 化学机械抛光',
    shortName: 'CMP',
    enName: 'Chemical Mechanical Planarization',
    role: '强闭环控制 · Post-CMP 接续',
    granularity: 'Lot → Tool + Platen',
    featurePill: 'Pad 釉化 · 多盘串联',
    summary: 'Pad/Conditioner 退化曲线、量测 R2R 闭环等待、金属/氧化层污染隔离与 Post-CMP 清洗硬窗。',
    tags: ['R2R', 'Q-Time', 'Pollution'],
    slug: 'cmp',
    basicsAnchor: 'cmp',
  },
  {
    id: 'clean',
    code: 'Z-07',
    name: 'Clean / Wet 清洗',
    shortName: 'Clean',
    enName: 'Wet Bench / Single Wafer',
    role: '贯穿全程 · Q-Time 走廊起点',
    granularity: 'Batch / Lot → Bath',
    featurePill: '60–100 ppm 走廊起点',
    summary: '不是孤立一站，而是进炉前/刻蚀后/研磨后的关键节点；Bath 药液寿命与出口限流决定下游 Q-Time 生死。',
    tags: ['Q-Time', 'Batch', 'Pollution'],
    slug: 'clean',
    basicsAnchor: 'clean',
  },
  {
    id: 'metrology',
    code: 'Z-08',
    name: 'Metrology 量测',
    shortName: 'Metrology',
    enName: 'CD-SEM / Overlay / Film',
    role: '产能消费者兼 R2R 数据源',
    granularity: 'Lot → Tool',
    featurePill: 'G/G/m 抽样 · W@R 门控',
    summary: '动态采样规则、长 Recipe 产能陷阱与数据紧急度排序，直接影响下游 Litho/CMP 闭环放行。',
    tags: ['R2R', 'Bottleneck'],
    slug: 'metrology',
    basicsAnchor: 'metrology',
  },
  {
    id: 'sorter',
    code: 'Z-09',
    name: 'Sorter / Stocker',
    shortName: 'Sorter',
    enName: 'FOUP Pool & AMHS Buffer',
    role: '载具池与存储缓冲层',
    granularity: 'FOUP / Slot → Port',
    featurePill: '6 模式倒片 · 防死锁',
    summary: '不在晶圆加工主线上，却决定“哪片在哪个载具里”；FOUP 池枯竭或污染分区失控会直接让机台空转。',
    tags: ['Carrier', 'Pollution'],
    slug: 'sorter',
    basicsAnchor: 'sorter',
  },
];

// 按晶圆物理重入制造流顺序排列的 9 区导览环
const LOOP_ORDER: { id: string; stepNote: string }[] = [
  { id: 'sorter', stepNote: '投片/配片' },
  { id: 'clean', stepNote: '前洗起窗' },
  { id: 'diffusion', stepNote: '热氧/炉管' },
  { id: 'tf', stepNote: '薄膜沉积' },
  { id: 'litho', stepNote: '黄光核心' },
  { id: 'etch', stepNote: '图形刻蚀' },
  { id: 'implant', stepNote: '离子掺杂' },
  { id: 'cmp', stepNote: '全局平坦' },
  { id: 'metrology', stepNote: '量测闭环' },
];

const ALL_TAGS = [
  '全部',
  'Bottleneck',
  'Q-Time',
  'Reticle',
  'Chamber',
  'Batch',
  'Setup',
  'Pollution',
  'R2R',
  'Dedication',
  'Carrier',
];

export interface ZoneAtlasFilterProps {
  base?: string;
}

export default function ZoneAtlasFilter(_props: ZoneAtlasFilterProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [matchMode, setMatchMode] = useState<'AND' | 'OR'>('AND');
  const [focusZoneId, setFocusZoneId] = useState<string | null>(null);

  const toggleTag = (tag: string) => {
    setFocusZoneId(null);
    if (tag === '全部') {
      setSelectedTags([]);
      return;
    }
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const filtered = useMemo(() => {
    if (focusZoneId) {
      return ZONES.filter((z) => z.id === focusZoneId);
    }
    if (selectedTags.length === 0) return ZONES;
    return ZONES.filter((z) =>
      matchMode === 'AND'
        ? selectedTags.every((t) => z.tags.includes(t))
        : selectedTags.some((t) => z.tags.includes(t)),
    );
  }, [selectedTags, matchMode, focusZoneId]);

  const matchedIds = useMemo(() => new Set(filtered.map((z) => z.id)), [filtered]);

  return (
    <div>
      {/* 9 区晶圆重入流循环迷你 SVG 导览条 */}
      <div className="mb-4 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-mono font-semibold uppercase tracking-wider text-[var(--primary)]">
            RE-ENTRANT WAFER LOOP · 9 区晶圆重入流微循环（点击节点聚焦单区）
          </span>
          <span className="font-mono text-[10.5px] text-[var(--fg-muted)]">
            单片往返 400–1,200 道工序 · 18–50+ 次重入黄光鼓点
          </span>
        </div>
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 880 78"
            className="min-w-[640px] w-full select-none"
            role="img"
            aria-label="9 大前道工艺区晶圆重入流循环导览图"
          >
            {/* 底部重入回流虚线弧 */}
            <path
              d="M 818 46 L 818 66 Q 818 72 810 72 L 172 72 Q 164 72 164 64 L 164 48"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.3"
              strokeDasharray="4 3"
            />
            <polygon points="164,46 160,53 168,53" fill="var(--accent)" />
            <text
              x="490"
              y="68"
              textAnchor="middle"
              fill="var(--accent)"
              fontSize="9"
              fontWeight="600"
              fontFamily="var(--font-mono)"
            >
              ↺ 层间重入回流（Re-entrant Flow：ADI/AEI 闭环 → 下一层清洗/成膜/光刻/刻蚀/注入/CMP）
            </text>

            {LOOP_ORDER.map((item, idx) => {
              const zone = ZONES.find((z) => z.id === item.id)!;
              const x = 10 + idx * 96;
              const y = 8;
              const w = 80;
              const h = 38;
              const active = matchedIds.has(zone.id);
              const isFocused = focusZoneId === zone.id;
              const isDrum = zone.id === 'litho';

              return (
                <g key={zone.id}>
                  <g
                    onClick={() => setFocusZoneId((prev) => (prev === zone.id ? null : zone.id))}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={7}
                      fill={
                        isFocused || (isDrum && active)
                          ? 'var(--primary-soft)'
                          : active
                            ? 'var(--bg-subtle)'
                            : 'var(--bg-elevated)'
                      }
                      stroke={
                        isFocused || (isDrum && active)
                          ? 'var(--primary)'
                          : active
                            ? 'var(--border-strong)'
                            : 'var(--border)'
                      }
                      strokeWidth={isFocused ? 2.2 : isDrum ? 1.5 : 1}
                      opacity={active ? 1 : 0.38}
                    />
                    <text
                      x={x + w / 2}
                      y={y + 15}
                      textAnchor="middle"
                      fill={isFocused ? 'var(--primary)' : active ? 'var(--fg)' : 'var(--fg-muted)'}
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {zone.shortName}
                    </text>
                    <text
                      x={x + w / 2}
                      y={y + 29}
                      textAnchor="middle"
                      fill={isFocused ? 'var(--primary)' : 'var(--fg-muted)'}
                      fontSize="8.5"
                    >
                      {item.stepNote}
                    </text>
                  </g>

                  {idx < LOOP_ORDER.length - 1 && (
                    <g opacity={active ? 0.85 : 0.3}>
                      <line
                        x1={x + w + 2}
                        y1={y + h / 2}
                        x2={x + w + 12}
                        y2={y + h / 2}
                        stroke="var(--primary)"
                        strokeWidth="1.4"
                      />
                      <polygon
                        points={`${x + w + 14},${y + h / 2} ${x + w + 9},${y + h / 2 - 3} ${x + w + 9},${y + h / 2 + 3}`}
                        fill="var(--primary)"
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 多约束组合筛选栏 */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--fg-muted)]">
          多约束组合筛选:
        </span>
        {ALL_TAGS.map((tag) => {
          const active =
            tag === '全部' ? selectedTags.length === 0 && !focusZoneId : selectedTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              aria-pressed={active}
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

        {selectedTags.length > 1 && (
          <button
            type="button"
            onClick={() => setMatchMode((m) => (m === 'AND' ? 'OR' : 'AND'))}
            className="rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent)] transition hover:opacity-90"
            title="切换多标签交集（AND）或并集（OR）逻辑"
          >
            逻辑: {matchMode === 'AND' ? 'AND 交集' : 'OR 并集'}
          </button>
        )}

        {(selectedTags.length > 0 || focusZoneId) && (
          <button
            type="button"
            onClick={() => {
              setSelectedTags([]);
              setFocusZoneId(null);
            }}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-1 font-mono text-[11px] text-[var(--fg-secondary)] hover:border-[var(--primary-border)] hover:text-[var(--primary)]"
          >
            重置
          </button>
        )}

        <span className="ml-auto font-mono text-xs text-[var(--fg-muted)]" aria-live="polite">
          {filtered.length} / {ZONES.length} 区
        </span>
      </div>

      {/* 无交集匹配空态提示 */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-6 text-center text-xs text-[var(--fg-secondary)]">
          当前没有同时包含 <span className="font-mono font-semibold text-[var(--primary)]">{selectedTags.join(' + ')}</span> 的单一工艺区。
          <div className="mt-2.5 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setMatchMode('OR')}
              className="rounded-lg border border-[var(--primary-border)] bg-[var(--primary-soft)] px-3 py-1 font-semibold text-[var(--primary)]"
            >
              切换为 OR 并集查看
            </button>
            <button
              type="button"
              onClick={() => setSelectedTags([])}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-[var(--fg-secondary)]"
            >
              重置全部
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((z) => (
            <div
              key={z.id}
              className="group relative flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-sm)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--primary-border)] hover:shadow-[var(--shadow-md)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[var(--primary)]">{z.code}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary-border)] bg-[var(--primary-soft)] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--primary)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                    {z.featurePill}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold tracking-tight text-[var(--fg)]">
                  <a href={withBase(z.slug)} className="transition-colors group-hover:text-[var(--primary)]">
                    {z.name}
                  </a>
                </h3>
                <p className="font-mono text-[11px] text-[var(--fg-muted)]">
                  {z.enName} · <span className="text-[var(--fg-secondary)]">{z.granularity}</span>
                </p>

                <p className="mt-2.5 text-xs font-medium text-[var(--accent)]">{z.role}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">{z.summary}</p>
              </div>

              <div className="mt-4 border-t border-[var(--border)] pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {z.tags.map((t) => {
                    const isTagSelected = selectedTags.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleTag(t)}
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition ${
                          isTagSelected
                            ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] ring-1 ring-[var(--primary-border)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-medium">
                  <a
                    href={withBase(z.slug)}
                    className="inline-flex items-center gap-1 text-[var(--primary)] transition hover:underline"
                  >
                    进入区域档案 <span className="transition-transform group-hover:translate-x-0.5">→</span>
                  </a>
                  <a
                    href={withBase(`basics/${z.basicsAnchor}`)}
                    className="text-[var(--fg-muted)] transition hover:text-[var(--primary)]"
                  >
                    00 工艺物理 →
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
