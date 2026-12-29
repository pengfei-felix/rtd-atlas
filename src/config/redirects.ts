/**
 * v3.0 信息架构收敛后退役/合并的旧路径映射表。
 * 由 src/pages/[...redirect].astro 在构建期生成轻量静态 HTML 重定向页（带 data-pagefind-ignore），
 * 确保历史外链、书签与搜索引擎收录 100% 零 404。
 */
export const REDIRECTS: Record<string, { to: string; title: string }> = {
  'common/02-qtime-corridor': {
    to: 'topics/qtime-corridor',
    title: 'Q-time 时间窗走廊治理',
  },
  'common/03-resource-contamination': {
    to: 'topics/support-resource',
    title: '辅助资源流转与污染隔离',
  },
  'common/04-stability': {
    to: 'method/rule-library',
    title: '规则库治理与防抖稳定性',
  },
  'method/rts-rtd': {
    to: 'method/aps-rts-rtd-loop',
    title: 'APS / RTS / RTD 分层闭环',
  },
  'topics/metric-conflict': {
    to: 'method/metrics',
    title: '指标口径、CT 分解与冲突验收',
  },
  'legend/constraint-types': {
    to: 'method/constraints',
    title: '约束四分类与建模原则',
  },
  'litho/00-结论速览': {
    to: 'litho',
    title: 'Litho 光刻区派工档案',
  },
  'litho/05-指标体系': {
    to: 'litho/04-指标与避坑',
    title: 'Litho 指标体系与避坑清单',
  },
  'litho/06-落地路线图': {
    to: 'litho/04-指标与避坑',
    title: 'Litho 落地路线与避坑清单',
  },
  'litho/08-避坑清单': {
    to: 'litho/04-指标与避坑',
    title: 'Litho 指标体系与避坑清单',
  },
  'litho/09-附录': {
    to: 'litho/05-形式化模型与文献',
    title: 'Litho 形式化模型与文献索引',
  },
};
