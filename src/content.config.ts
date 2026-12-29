import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 知识文章直接从仓库根的 docs/ 读取（保持与 GitHub 上的目录结构一致，
 * 「在 GitHub 上编辑此页」可以一一对应到源文件）。
 *
 * id 规则：保留原始大小写与中文文件名，去掉扩展名；index 映射为目录本身。
 *   docs/litho/index.md            → 'litho'
 *   docs/litho/01-八重约束.md       → 'litho/01-八重约束'
 * 这样 URL 与历史站点（use_directory_urls）保持一致，旧链接不失效。
 */
const docs = defineCollection({
  loader: glob({
    base: './docs',
    pattern: ['**/*.{md,mdx}', '!stylesheets/**', '!index.md'],
    generateId: ({ entry }) => {
      let id = entry.replace(/\\/g, '/').replace(/\.mdx?$/, '');
      if (id === 'index') return 'index';
      if (id.endsWith('/index')) id = id.slice(0, -'/index'.length);
      return id;
    },
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    /** 设为 false 则不在页面底部显示编辑/纠错链接 */
    editable: z.boolean().default(true),
    /** 可选：挂载在正文内的交互式实验室 ID（rtd-core / litho / etch / diffusion / implant / tf / cmp / clean / metrology / sorter） */
    lab: z.string().optional(),
    /** 文档体例分类（驱动顶部工程元信息条与自动化台账） */
    doc_type: z
      .enum([
        'foundation',
        'zone_overview',
        'zone_process',
        'zone_method',
        'cross_topic',
        'engine',
        'ops',
        'sample',
        'reference',
      ])
      .optional(),
    /** 内容成熟度等级 */
    maturity: z.enum(['draft', 'beta', 'stable']).default('stable'),
    /** 页面语义版本号 */
    version: z.string().default('3.0'),
    /** 主导证据等级 */
    evidence_tier: z.enum(['literature', 'standard', 'vendor', 'field_heuristic', 'mixed']).optional(),
    /** 是否包含需按产线实测标定的经验阈值初值 */
    calibration_required: z.boolean().default(false),
    /** 显式适用产线边界（晶圆尺寸 / 自动化程度 / 形态） */
    wafer_scope: z.string().optional(),
    /** 目标读者角色 */
    audience: z.array(z.string()).optional(),
    /** 关联 SEMI 国际标准编号（如 E10, E87, E94, E109） */
    semi_standards: z.array(z.string()).optional(),
    /** 前置阅读建议 */
    prerequisites: z
      .array(
        z.union([
          z.string(),
          z.object({
            label: z.string(),
            slug: z.string(),
          }),
        ]),
      )
      .optional(),
    /** 最近技术审校日期 */
    last_reviewed: z.string().optional(),
  }),
});

export const collections = { docs };
