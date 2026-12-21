import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 知识文章直接从仓库根的 docs/ 读取（保持与 GitHub 上的目录结构一致，
 * 「在 GitHub 上编辑此页」可以一一对应到源文件）。
 *
 * id 规则：保留原始大小写与中文文件名，去掉扩展名；index 映射为目录本身。
 *   docs/index.md                  → 'index'（路由映射为站点根）
 *   docs/litho/index.md            → 'litho'
 *   docs/litho/00-结论速览.md       → 'litho/00-结论速览'
 * 这样 URL 与原 MkDocs 站点（use_directory_urls）保持一致，旧链接不失效。
 */
const docs = defineCollection({
  loader: glob({
    base: './docs',
    pattern: ['**/*.{md,mdx}', '!stylesheets/**'],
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
  }),
});

export const collections = { docs };
