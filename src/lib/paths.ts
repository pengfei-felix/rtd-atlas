import { siteConfig } from '../site.config';
import { nav, type NavItem } from '../config/nav';

/** 规范化后的 base：'/rtd-atlas/' 或 '/' */
export const BASE = `/${import.meta.env.BASE_URL.replace(/^\/|\/$/g, '')}/`.replace(/^\/\/$/, '/');

/**
 * 给站内路径拼接 base。所有站内链接 / 静态资源都必须走这个函数，禁止硬编码 '/'.
 *   withBase('')            → '/rtd-atlas/'
 *   withBase('litho')       → '/rtd-atlas/litho/'
 *   withBase('/favicon.svg')→ '/rtd-atlas/favicon.svg'
 */
export function withBase(path = ''): string {
  const clean = path.replace(/^\//, '');
  if (!clean) return BASE;
  const isFile = /\.[a-z0-9]+(\?.*)?(#.*)?$/i.test(clean.split('/').pop() ?? '');
  const [p, hash] = clean.split('#');
  const withSlash = isFile || p.endsWith('/') ? p : `${p}/`;
  return `${BASE}${withSlash}${hash ? `#${hash}` : ''}`;
}

/** 文档 id → 站内 URL（id 'index' 为首页） */
export const docHref = (id: string) => withBase(id === 'index' ? '' : id);

/** 文档 id → 路由参数 */
export const docSlug = (id: string) => (id === 'index' ? undefined : id);

/** 规范化 slug（nav 里首页是空串，内容集合里是 'index'） */
const norm = (s?: string) => (s === 'index' ? '' : s ?? undefined);

export interface FlatNav {
  label: string;
  slug: string;
  trail: NavItem[];
  /** 所属直接父分区/工艺区名称（用于上一页/下一页卡片上下文提示） */
  contextLabel?: string;
}

/** 按阅读顺序拍平导航并自动去重，用于上一页 / 下一页与面包屑 */
export function flattenNav(items: NavItem[] = nav, trail: NavItem[] = [], seen = new Set<string>()): FlatNav[] {
  const out: FlatNav[] = [];
  for (const item of items) {
    const nextTrail = [...trail, item];
    if (item.slug !== undefined && !seen.has(item.slug)) {
      seen.add(item.slug);
      const parent = trail.length > 0 ? trail[trail.length - 1]?.label : undefined;
      out.push({
        label: item.label,
        slug: item.slug,
        trail: nextTrail,
        contextLabel: parent,
      });
    }
    if (item.items) {
      out.push(...flattenNav(item.items, nextTrail, seen));
    }
  }
  return out;
}

export function findInNav(id: string) {
  const flat = flattenNav();
  const slug = norm(id);
  const idx = flat.findIndex((f) => f.slug === slug);
  return {
    current: idx >= 0 ? flat[idx] : undefined,
    prev: idx > 0 ? flat[idx - 1] : undefined,
    next: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : undefined,
  };
}

/** 顶层分区的入口：自身 slug，否则取第一个后代页面 */
export function firstSlug(item: NavItem): string | undefined {
  if (item.slug !== undefined) return item.slug;
  for (const c of item.items ?? []) {
    const s = firstSlug(c);
    if (s !== undefined) return s;
  }
  return undefined;
}

export function containsSlug(item: NavItem, slug: string): boolean {
  if (item.slug === slug) return true;
  return (item.items ?? []).some((c) => containsSlug(c, slug));
}

export { siteConfig, nav };
