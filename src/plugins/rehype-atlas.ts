/**
 * rehype-atlas：HTML 层收尾。
 * - 去掉 md_in_html 遗留的 `markdown` 属性
 * - 原始 HTML 中的 href/src：站内 .md 相对链接与以 / 开头的根路径统一补上 base
 * - 表格外包一层可横向滚动的容器
 */
import { visit } from 'unist-util-visit';
import type { Root, Element } from 'hast';
import { resolveDocHref, type RemarkAtlasOptions } from './remark-atlas';

export default function rehypeAtlas(opts: RemarkAtlasOptions) {
  const base = opts.base.replace(/\/$/, '');
  const withBase = (url: string) =>
    url.startsWith('/') && !url.startsWith('//') && !(base && (url === base || url.startsWith(`${base}/`)))
      ? `${base}${url}`
      : url;

  return (tree: Root, file: { path?: string; history?: string[] }) => {
    const filePath = file.path ?? file.history?.[0] ?? '';
    visit(tree, 'element', (node: Element, index, parent) => {
      const p = node.properties ?? {};
      if ('markdown' in p) delete p.markdown;
      for (const attr of ['href', 'src'] as const) {
        const v = p[attr];
        if (typeof v === 'string') {
          let next = filePath ? resolveDocHref(v, filePath, opts) : v;
          next = withBase(next);
          p[attr] = next;
        }
      }
      if (node.tagName === 'table' && parent && typeof index === 'number') {
        const pe = parent as Element;
        if (pe.type === 'element' && (pe.properties?.className as string[] | undefined)?.includes('table-wrap')) return;
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrap'] },
          children: [node],
        };
      }
    });
  };
}
