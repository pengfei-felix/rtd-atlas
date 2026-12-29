// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkAtlas from './src/plugins/remark-atlas';
import rehypeAtlas from './src/plugins/rehype-atlas';
import { siteConfig } from './src/site.config';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

/**
 * site / base 统一由环境变量管理：
 * - GitHub Pages 项目页：SITE_URL=https://<user>.github.io  PUBLIC_BASE_PATH=/<repo>
 * - 自定义域名：         SITE_URL=https://your.domain       PUBLIC_BASE_PATH=（空）
 * 未设置时使用 src/site.config.ts 里的 defaults。
 */
const site = (env.SITE_URL || siteConfig.defaults.site).replace(/\/$/, '');
const rawBase = env.BASE_PATH ?? env.PUBLIC_BASE_PATH ?? siteConfig.defaults.base;
const base = rawBase === '' || rawBase === '/' ? '/' : `/${rawBase.replace(/^\/|\/$/g, '')}`;

const contentDir = fileURLToPath(new URL('./docs', import.meta.url));
const pluginOpts = { base: base === '/' ? '' : base, contentDir };

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [react(), mdx()],
  markdown: {
    remarkPlugins: [remarkMath, [remarkAtlas, pluginOpts]],
    rehypePlugins: [
      rehypeKatex,
      [rehypeAtlas, pluginOpts],
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          test: ['h2', 'h3', 'h4'],
          properties: { className: ['heading-anchor'], ariaHidden: 'true', tabIndex: -1 },
          content: { type: 'text', value: '#' },
        },
      ],
    ],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      // 禁用强制自动折行，确保 ASCII 架构图、矩阵与规则伪代码严格对齐并通过横向滚动浏览
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
