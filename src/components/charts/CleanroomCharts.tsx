import { useId, useState } from 'react';

/* ==========================================================================
   CleanroomCharts.tsx — 零外链依赖的洁净室工程级 React SVG 图表原语库
   全量采用 global.css 主题 CSS 变量，亮/暗双模式自适应，坐标刻度零重叠
   ========================================================================== */

export interface DualAxisDatum {
  label: string;
  barValue: number;
  lineValue: number;
  subLabel?: string;
}

export interface DualAxisBarLineChartProps {
  title?: string;
  subtitle?: string;
  data: DualAxisDatum[];
  barLabel: string;
  barUnit?: string;
  barColor?: string;
  barMax?: number;
  lineLabel: string;
  lineUnit?: string;
  lineColor?: string;
  lineMax?: number;
  highlightIndex?: number;
  optimalIndex?: number;
  optimalText?: string;
  height?: number;
  onSelectIndex?: (index: number) => void;
  ariaLabel?: string;
}

export function DualAxisBarLineChart({
  title,
  subtitle,
  data,
  barLabel,
  barUnit = '',
  barColor = 'var(--primary)',
  barMax,
  lineLabel,
  lineUnit = '',
  lineColor = 'var(--accent)',
  lineMax,
  highlightIndex,
  optimalIndex,
  optimalText = '最优平衡点',
  height = 230,
  onSelectIndex,
  ariaLabel = '双轴柱线工程对比图',
}: DualAxisBarLineChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const uid = useId().replace(/:/g, '');

  const W = 580;
  const H = height;
  const padL = 54;
  const padR = 56;
  const padT = 28;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const computedBarMax = barMax ?? Math.max(1, ...data.map((d) => d.barValue)) * 1.15;
  const computedLineMax = lineMax ?? Math.max(1, ...data.map((d) => d.lineValue)) * 1.15;

  const n = Math.max(1, data.length);
  const stepX = plotW / n;
  const barW = Math.min(34, Math.max(12, stepX * 0.48));

  const xOf = (i: number) => padL + stepX * (i + 0.5);
  const yBar = (v: number) => padT + plotH - Math.min(1, Math.max(0, v / computedBarMax)) * plotH;
  const yLine = (v: number) => padT + plotH - Math.min(1, Math.max(0, v / computedLineMax)) * plotH;

  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yLine(d.lineValue).toFixed(1)}`)
    .join(' ');

  const activeIdx = hoverIdx ?? highlightIndex ?? null;
  const activeDatum = activeIdx !== null && data[activeIdx] ? data[activeIdx] : null;

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 shadow-[var(--shadow-sm)]">
      {(title || activeDatum) && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
          <div>
            {title && <div className="text-xs font-semibold text-[var(--fg)]">{title}</div>}
            {subtitle && <div className="text-[11px] text-[var(--fg-muted)]">{subtitle}</div>}
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[var(--fg-secondary)]">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: barColor }} />
              {barLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--fg-secondary)]">
              <span className="inline-block h-0.5 w-3.5 rounded-full" style={{ backgroundColor: lineColor }} />
              {lineLabel}
            </span>
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full select-none overflow-visible"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={`barGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={barColor} stopOpacity="0.88" />
            <stop offset="100%" stopColor={barColor} stopOpacity="0.38" />
          </linearGradient>
          <linearGradient id={`barActive-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={barColor} stopOpacity="1" />
            <stop offset="100%" stopColor={barColor} stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* 轴顶单位说明 */}
        <text x={padL - 6} y={14} textAnchor="end" fill="var(--fg-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
          {barUnit || barLabel}
        </text>
        <text x={W - padR + 6} y={14} textAnchor="start" fill={lineColor} fontSize="9.5" fontFamily="var(--font-mono)">
          {lineUnit || lineLabel}
        </text>

        {/* 横向网格与左右双轴刻度 */}
        {ticks.map((t) => {
          const y = padT + plotH * (1 - t);
          const leftVal = computedBarMax * t;
          const rightVal = computedLineMax * t;
          const fmt = (v: number) => (v >= 100 ? Math.round(v).toString() : v >= 10 ? v.toFixed(0) : v.toFixed(1));
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={t === 0 ? 'var(--border-strong)' : 'var(--border)'}
                strokeDasharray={t === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={padL - 7}
                y={y + 3.5}
                textAnchor="end"
                fill="var(--fg-muted)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                {fmt(leftVal)}
              </text>
              <text
                x={W - padR + 7}
                y={y + 3.5}
                textAnchor="start"
                fill="var(--fg-secondary)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                {fmt(rightVal)}
              </text>
            </g>
          );
        })}

        {/* 最优平衡点竖向参考虚线 */}
        {optimalIndex !== undefined && data[optimalIndex] && (
          <g>
            <line
              x1={xOf(optimalIndex)}
              y1={padT - 4}
              x2={xOf(optimalIndex)}
              y2={padT + plotH}
              stroke="var(--ok)"
              strokeWidth="1.3"
              strokeDasharray="3 3"
            />
            <rect
              x={Math.min(W - padR - 76, Math.max(padL, xOf(optimalIndex) - 38))}
              y={4}
              width={76}
              height={15}
              rx={4}
              fill="var(--bg-subtle)"
              stroke="var(--ok)"
              strokeWidth="1"
            />
            <text
              x={Math.min(W - padR - 38, Math.max(padL + 38, xOf(optimalIndex)))}
              y={14.5}
              textAnchor="middle"
              fill="var(--ok)"
              fontSize="8.8"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              {optimalText}
            </text>
          </g>
        )}

        {/* 柱状序列 */}
        {data.map((d, i) => {
          const cx = xOf(i);
          const top = yBar(d.barValue);
          const h = Math.max(2, padT + plotH - top);
          const isHi = i === highlightIndex || i === hoverIdx;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectIndex?.(i)}
              className={onSelectIndex ? 'cursor-pointer' : undefined}
            >
              {isHi && (
                <rect
                  x={cx - stepX * 0.44}
                  y={padT}
                  width={stepX * 0.88}
                  height={plotH}
                  rx={6}
                  fill="var(--primary-soft)"
                />
              )}
              <rect
                x={cx - barW / 2}
                y={top}
                width={barW}
                height={h}
                rx={4}
                fill={isHi ? `url(#barActive-${uid})` : `url(#barGrad-${uid})`}
                stroke={isHi ? barColor : 'none'}
                strokeWidth={isHi ? 1.4 : 0}
              />
              {/* X 轴标签 */}
              <text
                x={cx}
                y={padT + plotH + 16}
                textAnchor="middle"
                fill={isHi ? 'var(--primary)' : 'var(--fg-secondary)'}
                fontSize="9.5"
                fontWeight={isHi ? '700' : '500'}
                fontFamily="var(--font-mono)"
              >
                {d.label}
              </text>
              {d.subLabel && (
                <text
                  x={cx}
                  y={padT + plotH + 29}
                  textAnchor="middle"
                  fill="var(--fg-muted)"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                >
                  {d.subLabel}
                </text>
              )}
            </g>
          );
        })}

        {/* 折线序列 */}
        {data.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={lineColor}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* 折线节点圆点 */}
        {data.map((d, i) => {
          const cx = xOf(i);
          const cy = yLine(d.lineValue);
          const isHi = i === highlightIndex || i === hoverIdx;
          return (
            <g
              key={`pt-${d.label}`}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectIndex?.(i)}
              className={onSelectIndex ? 'cursor-pointer' : undefined}
            >
              {isHi && <circle cx={cx} cy={cy} r={7.5} fill={lineColor} fillOpacity="0.2" />}
              <circle
                cx={cx}
                cy={cy}
                r={isHi ? 4.5 : 3.2}
                fill="var(--bg-elevated)"
                stroke={lineColor}
                strokeWidth={isHi ? 2.5 : 2}
              />
            </g>
          );
        })}
      </svg>

      {/* 底部实时读数条（避免 SVG 内部文字重叠） */}
      {activeDatum && (
        <div
          className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-[11px]"
          aria-live="polite"
        >
          <span className="font-semibold text-[var(--fg)]">
            当前档位：{activeDatum.label}
            {activeDatum.subLabel ? ` (${activeDatum.subLabel})` : ''}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[var(--primary)]">
              {barLabel}: <strong>{activeDatum.barValue}</strong> {barUnit}
            </span>
            <span style={{ color: lineColor }}>
              {lineLabel}: <strong>{activeDatum.lineValue}</strong> {lineUnit}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   MultiCurveChart — 多物理曲线 + 安全/危险区带 + 阈值虚线 + 动态工作点红圈
   ========================================================================== */

export interface CurvePoint {
  x: number;
  y: number;
}

export interface CurveSeries {
  id: string;
  label: string;
  color: string;
  points: CurvePoint[];
  dashed?: boolean;
  strokeWidth?: number;
}

export interface HorizontalThreshold {
  y: number;
  label: string;
  color: string;
  align?: 'left' | 'right';
}

export interface VerticalThreshold {
  x: number;
  label: string;
  color: string;
}

export interface ShadedBand {
  yFrom: number;
  yTo: number;
  color: string;
  opacity?: number;
}

export interface ActiveOperatingPoint {
  x: number;
  y: number;
  label?: string;
  color?: string;
}

export interface MultiCurveChartProps {
  title?: string;
  subtitle?: string;
  series: CurveSeries[];
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel?: string;
  yLabel?: string;
  xTicks?: number[];
  yTicks?: number[];
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  hThresholds?: HorizontalThreshold[];
  vThresholds?: VerticalThreshold[];
  bands?: ShadedBand[];
  activePoint?: ActiveOperatingPoint;
  annotations?: { x: number; y: number; text: string; color?: string }[];
  height?: number;
  ariaLabel?: string;
}

export function MultiCurveChart({
  title,
  subtitle,
  series,
  xMin,
  xMax,
  yMin,
  yMax,
  xLabel,
  yLabel,
  xTicks,
  yTicks,
  formatX = (v) => `${v}`,
  formatY = (v) => `${v}`,
  hThresholds = [],
  vThresholds = [],
  bands = [],
  activePoint,
  annotations = [],
  height = 235,
  ariaLabel = '多曲线工程特性图',
}: MultiCurveChartProps) {
  const W = 580;
  const H = height;
  const padL = 56;
  const padR = 24;
  const padT = 26;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const spanX = Math.max(1e-9, xMax - xMin);
  const spanY = Math.max(1e-9, yMax - yMin);

  const sx = (x: number) => padL + ((Math.min(xMax, Math.max(xMin, x)) - xMin) / spanX) * plotW;
  const sy = (y: number) => padT + plotH - ((Math.min(yMax, Math.max(yMin, y)) - yMin) / spanY) * plotH;

  const resolvedXTicks =
    xTicks ?? [0, 0.25, 0.5, 0.75, 1].map((t) => Number((xMin + spanX * t).toFixed(2)));
  const resolvedYTicks =
    yTicks ?? [0, 0.25, 0.5, 0.75, 1].map((t) => Number((yMin + spanY * t).toFixed(2)));

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 shadow-[var(--shadow-sm)]">
      {(title || series.length > 0) && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
          <div>
            {title && <div className="text-xs font-semibold text-[var(--fg)]">{title}</div>}
            {subtitle && <div className="text-[11px] text-[var(--fg-muted)]">{subtitle}</div>}
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10.5px]">
            {series.map((s) => (
              <span key={s.id} className="inline-flex items-center gap-1.5 text-[var(--fg-secondary)]">
                <span
                  className="inline-block h-0.5 w-3.5"
                  style={{
                    backgroundColor: s.color,
                    borderTop: s.dashed ? `2px dashed ${s.color}` : undefined,
                  }}
                />
                {s.label}
              </span>
            ))}
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full select-none overflow-visible"
        role="img"
        aria-label={ariaLabel}
      >
        {/* 轴单位标签 */}
        {yLabel && (
          <text x={padL} y={14} textAnchor="start" fill="var(--fg-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
            {yLabel}
          </text>
        )}
        {xLabel && (
          <text
            x={W - padR}
            y={H - 5}
            textAnchor="end"
            fill="var(--fg-muted)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            {xLabel}
          </text>
        )}

        {/* 背景色带（安全窗/警戒带） */}
        {bands.map((b, idx) => {
          const yTop = sy(Math.max(b.yFrom, b.yTo));
          const yBot = sy(Math.min(b.yFrom, b.yTo));
          return (
            <rect
              key={idx}
              x={padL}
              y={yTop}
              width={plotW}
              height={Math.max(0, yBot - yTop)}
              fill={b.color}
              fillOpacity={b.opacity ?? 0.08}
            />
          );
        })}

        {/* Y 轴网格与刻度 */}
        {resolvedYTicks.map((yv, idx) => {
          const y = sy(yv);
          return (
            <g key={`yt-${idx}`}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={idx === 0 ? 'var(--border-strong)' : 'var(--border)'}
                strokeDasharray={idx === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={padL - 7}
                y={y + 3.5}
                textAnchor="end"
                fill="var(--fg-muted)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                {formatY(yv)}
              </text>
            </g>
          );
        })}

        {/* X 轴网格与刻度 */}
        {resolvedXTicks.map((xv, idx) => {
          const x = sx(xv);
          return (
            <g key={`xt-${idx}`}>
              <line
                x1={x}
                y1={padT}
                x2={x}
                y2={padT + plotH}
                stroke={idx === 0 ? 'var(--border-strong)' : 'var(--border)'}
                strokeDasharray={idx === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={x}
                y={padT + plotH + 16}
                textAnchor="middle"
                fill="var(--fg-muted)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                {formatX(xv)}
              </text>
            </g>
          );
        })}

        {/* 竖向阈值虚线 */}
        {vThresholds.map((vt, idx) => {
          const x = sx(vt.x);
          return (
            <g key={`vt-${idx}`}>
              <line
                x1={x}
                y1={padT}
                x2={x}
                y2={padT + plotH}
                stroke={vt.color}
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <text
                x={Math.min(W - padR - 4, Math.max(padL + 4, x + 4))}
                y={padT + 11 + idx * 12}
                textAnchor={x > W - padR - 95 ? 'end' : 'start'}
                fill={vt.color}
                fontSize="8.8"
                fontWeight="600"
                fontFamily="var(--font-mono)"
              >
                {vt.label}
              </text>
            </g>
          );
        })}

        {/* 横向阈值虚线 */}
        {hThresholds.map((ht, idx) => {
          const y = sy(ht.y);
          const isLeft = ht.align === 'left';
          return (
            <g key={`ht-${idx}`}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={ht.color}
                strokeWidth="1.3"
                strokeDasharray="5 3"
              />
              <text
                x={isLeft ? padL + 6 : W - padR - 6}
                y={y - 4}
                textAnchor={isLeft ? 'start' : 'end'}
                fill={ht.color}
                fontSize="8.8"
                fontWeight="600"
                fontFamily="var(--font-mono)"
              >
                {ht.label}
              </text>
            </g>
          );
        })}

        {/* 区间说明文字 */}
        {annotations.map((an, idx) => (
          <text
            key={`ann-${idx}`}
            x={sx(an.x)}
            y={sy(an.y)}
            textAnchor="middle"
            fill={an.color ?? 'var(--fg-muted)'}
            fontSize="9"
            fontWeight="600"
            fontFamily="var(--font-mono)"
          >
            {an.text}
          </text>
        ))}

        {/* 多条曲线 */}
        {series.map((s) => {
          if (s.points.length === 0) return null;
          const d = s.points
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
            .join(' ');
          return (
            <path
              key={s.id}
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth={s.strokeWidth ?? 2.3}
              strokeDasharray={s.dashed ? '5 3' : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {/* 动态当前工作点红圈 */}
        {activePoint && (
          <g>
            <line
              x1={sx(activePoint.x)}
              y1={sy(activePoint.y)}
              x2={sx(activePoint.x)}
              y2={padT + plotH}
              stroke={activePoint.color ?? 'var(--danger)'}
              strokeOpacity="0.45"
              strokeDasharray="2 2"
            />
            <circle
              cx={sx(activePoint.x)}
              cy={sy(activePoint.y)}
              r={9}
              fill={activePoint.color ?? 'var(--danger)'}
              fillOpacity="0.18"
            />
            <circle
              cx={sx(activePoint.x)}
              cy={sy(activePoint.y)}
              r={4.5}
              fill="var(--bg-elevated)"
              stroke={activePoint.color ?? 'var(--danger)'}
              strokeWidth="2.6"
            />
          </g>
        )}
      </svg>

      {activePoint?.label && (
        <div
          className="mt-1.5 flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-[11px]"
          aria-live="polite"
        >
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--fg)]">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: activePoint.color ?? 'var(--danger)' }}
            />
            当前工作点
          </span>
          <span className="font-semibold text-[var(--primary)]">{activePoint.label}</span>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   HorizontalGantt — 横向派工甘特时间轴（Setup 斜纹块 + 加工块 + Q-Time 硬窗红竖线）
   ========================================================================== */

export interface GanttItem {
  id: string;
  label: string;
  subLabel?: string;
  setupStart: number;
  procStart: number;
  procEnd: number;
  qtimeDeadline?: number | null;
  violated?: boolean;
  tone?: 'primary' | 'hot' | 'superhot';
  badge?: string;
}

export interface HorizontalGanttProps {
  items: GanttItem[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  timeHorizon?: number;
  ariaLabel?: string;
}

export function HorizontalGantt({
  items,
  selectedId,
  onSelect,
  timeHorizon,
  ariaLabel = '机台派工甘特时间轴',
}: HorizontalGanttProps) {
  const uid = useId().replace(/:/g, '');
  const maxEnd = Math.max(
    60,
    timeHorizon ?? 0,
    ...items.map((it) => Math.max(it.procEnd, it.qtimeDeadline ?? 0)),
  );
  const horizon = Math.ceil(maxEnd / 20) * 20;

  const W = 720;
  const padL = 122;
  const padR = 22;
  const padT = 26;
  const rowH = 28;
  const padB = 26;
  const plotW = W - padL - padR;
  const H = padT + items.length * rowH + padB;

  const tx = (t: number) => padL + (Math.min(horizon, Math.max(0, t)) / horizon) * plotW;

  const tickStep = horizon <= 140 ? 20 : horizon <= 240 ? 30 : 40;
  const ticks: number[] = [];
  for (let t = 0; t <= horizon; t += tickStep) ticks.push(t);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-mono font-semibold uppercase tracking-wider text-[var(--fg)]">
          GANTT TIMELINE · 点击任意批次查看 Why / Why-Not 规则命中
        </span>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10.5px] text-[var(--fg-secondary)]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-3.5 rounded-xs border border-[var(--accent)] bg-[var(--accent-soft)]" />
            换罩 / 等罩 Setup
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-3.5 rounded-xs bg-[var(--primary)]" />
            常规曝光
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-3.5 rounded-xs bg-[var(--accent)]" />
            Hot / 急件曝光
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-3 w-0.5 bg-[var(--danger)]" />
            Q-Time 硬截止窗
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="min-w-[540px] w-full select-none"
          role="img"
          aria-label={ariaLabel}
        >
          <defs>
            <pattern
              id={`setupHatch-${uid}`}
              width="6"
              height="6"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="6" height="6" fill="var(--accent-soft)" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--accent)" strokeWidth="2" strokeOpacity="0.65" />
            </pattern>
          </defs>

          {/* 时间刻度网格线 */}
          {ticks.map((t) => {
            const x = tx(t);
            return (
              <g key={t}>
                <line
                  x1={x}
                  y1={padT - 4}
                  x2={x}
                  y2={H - padB + 2}
                  stroke={t === 0 ? 'var(--border-strong)' : 'var(--border)'}
                  strokeDasharray={t === 0 ? undefined : '3 3'}
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={15}
                  textAnchor="middle"
                  fill="var(--fg-muted)"
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                >
                  T+{t}m
                </text>
              </g>
            );
          })}

          {/* T=20m 预搬运参考线 */}
          {20 < horizon && (
            <line
              x1={tx(20)}
              y1={padT}
              x2={tx(20)}
              y2={H - padB}
              stroke="var(--ok)"
              strokeOpacity="0.35"
              strokeDasharray="2 3"
              strokeWidth="1"
            />
          )}

          {/* 批次甘特行 */}
          {items.map((it, idx) => {
            const y = padT + idx * rowH;
            const isSel = selectedId === it.id;
            const xSetup = tx(it.setupStart);
            const xProc = tx(it.procStart);
            const xEnd = tx(it.procEnd);
            const setupW = Math.max(0, xProc - xSetup);
            const procW = Math.max(4, xEnd - xProc);

            const procFill =
              it.tone === 'superhot'
                ? 'var(--danger)'
                : it.tone === 'hot'
                  ? 'var(--accent)'
                  : 'var(--primary)';

            return (
              <g
                key={it.id}
                onClick={() => onSelect?.(it.id)}
                className={onSelect ? 'cursor-pointer' : undefined}
              >
                {/* 行高亮底框 */}
                <rect
                  x={4}
                  y={y + 1}
                  width={W - 8}
                  height={rowH - 2}
                  rx={5}
                  fill={isSel ? 'var(--primary-soft)' : idx % 2 === 1 ? 'var(--bg-subtle)' : 'transparent'}
                  stroke={isSel ? 'var(--primary-border)' : 'none'}
                  strokeWidth={isSel ? 1 : 0}
                />

                {/* 左侧行标签 */}
                <text
                  x={10}
                  y={y + 13}
                  fill={isSel ? 'var(--primary)' : 'var(--fg)'}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  #{idx + 1} {it.label}
                </text>
                {it.subLabel && (
                  <text
                    x={10}
                    y={y + 23.5}
                    fill="var(--fg-muted)"
                    fontSize="8.5"
                    fontFamily="var(--font-mono)"
                  >
                    {it.subLabel}
                  </text>
                )}

                {/* Setup 斜纹块 */}
                {setupW > 0.5 && (
                  <rect
                    x={xSetup}
                    y={y + 5}
                    width={setupW}
                    height={rowH - 10}
                    rx={3}
                    fill={`url(#setupHatch-${uid})`}
                    stroke="var(--accent)"
                    strokeWidth="1"
                  />
                )}

                {/* 曝光加工块 */}
                <rect
                  x={xProc}
                  y={y + 5}
                  width={procW}
                  height={rowH - 10}
                  rx={3}
                  fill={procFill}
                  fillOpacity={it.violated ? 0.85 : 0.92}
                  stroke={it.violated ? 'var(--danger)' : 'none'}
                  strokeWidth={it.violated ? 1.5 : 0}
                />

                {/* 加工块旁时长标注 */}
                <text
                  x={xEnd + 5}
                  y={y + 17.5}
                  fill={it.violated ? 'var(--danger)' : 'var(--fg-secondary)'}
                  fontSize="8.8"
                  fontWeight={it.violated ? '700' : '500'}
                  fontFamily="var(--font-mono)"
                >
                  {it.procStart}→{it.procEnd}m{it.violated ? ' ⚠超时' : ''}
                </text>

                {/* Q-Time 硬截止红竖线 */}
                {it.qtimeDeadline !== null && it.qtimeDeadline !== undefined && (
                  <g>
                    <line
                      x1={tx(it.qtimeDeadline)}
                      y1={y + 2}
                      x2={tx(it.qtimeDeadline)}
                      y2={y + rowH - 2}
                      stroke="var(--danger)"
                      strokeWidth="2"
                    />
                    <polygon
                      points={`${tx(it.qtimeDeadline) - 3.5},${y + 2} ${tx(it.qtimeDeadline) + 3.5},${y + 2} ${tx(it.qtimeDeadline)},${y + 7}`}
                      fill="var(--danger)"
                    />
                  </g>
                )}
              </g>
            );
          })}

          {/* 底部说明 */}
          <text
            x={padL}
            y={H - 7}
            fill="var(--fg-muted)"
            fontSize="9"
            fontFamily="var(--font-mono)"
          >
            注：红竖线▼为该 Lot 上机最晚 Q-Time 硬窗；绿虚线 T+20m 为 AMHS 远端光罩预搬运就绪时刻
          </text>
        </svg>
      </div>
    </div>
  );
}
