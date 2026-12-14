/**
 * 站点统一配置 —— 换成你自己的 GitHub 仓库时，只需要改这里。
 *
 * 部署相关的 site / base 不写死在这里，而是由环境变量决定（见 astro.config.ts）：
 *   SITE_URL          站点源，例如 https://<username>.github.io 或 https://atlas.example.com
 *   PUBLIC_BASE_PATH  子路径，例如 /rtd-atlas；绑定自定义域名时设为空字符串
 * GitHub Actions 中会通过 actions/configure-pages 自动注入这两个值。
 */

/** 仓库地址可被环境变量 PUBLIC_REPO_URL 覆盖（Actions 中自动设为当前仓库，fork 后无需改代码） */
const repoUrl = (import.meta.env?.PUBLIC_REPO_URL as string | undefined) || 'https://github.com/pengfei-felix/rtd-atlas';

export const siteConfig = {
  title: 'RTD 派工图志',
  shortTitle: 'RTD Atlas',
  description: '半导体 Fab 实时派工（RTD / APS）的区域派工档案 —— 多区域，一套体例',
  author: 'Pengfei Li',
  lang: 'zh-CN',

  /** 本地开发与未注入环境变量时的默认部署参数 */
  defaults: {
    site: 'https://pengfei-felix.github.io',
    base: '/rtd-atlas',
  },

  github: {
    /** 仓库主页，导航栏右上角图标跳转到这里 */
    repoUrl: repoUrl.replace(/\/$/, ''),
    /** 默认分支，「在 GitHub 上编辑此页」使用 */
    branch: 'main',
    /** 内容目录（相对仓库根） */
    contentDir: 'docs',
    /** 「提交纠错 Issue」使用的 Issue Form 模板文件名 */
    correctionTemplate: 'content-correction.yml',
  },

  footer: {
    copyright: '© Pengfei Li · 内容仅收公开资料与个人分析',
  },
} as const;

export const editUrl = (filePath: string) =>
  `${siteConfig.github.repoUrl}/edit/${siteConfig.github.branch}/${filePath.replace(/^\.?\//, '')}`;

export const issueUrl = (opts: { title: string; pageUrl: string; filePath: string }) => {
  const params = new URLSearchParams({
    template: siteConfig.github.correctionTemplate,
    title: `[纠错] ${opts.title}`,
    'page-url': opts.pageUrl,
    'source-file': opts.filePath,
  });
  return `${siteConfig.github.repoUrl}/issues/new?${params.toString()}`;
};
