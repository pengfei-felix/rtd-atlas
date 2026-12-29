/**
 * remark-atlas：把 Markdown 扩展语法转换成 Astro 可渲染的结构。
 *
 * 1. 站内 .md/.mdx 相对链接与静态资源路径 → 带 base 的绝对 URL
 * 2. 标题显式锚点 `## 标题 {#id}` → <h2 id="id">
 * 3. 链接后的属性列表 `[文字](x.md){ .class }` → <a class="class">
 * 4. 图标短码 `:material-xxx:{ .lg .middle }` / `:octicons-xxx:` → 构建期内联 SVG（零 CDN）
 * 5. 提示块 `> [!WARNING] 标题` → <div class="admonition warning">（完整覆盖 14 种类型中文标题）
 */
import path from 'node:path';
import { visit, SKIP } from 'unist-util-visit';
import { getIconData, iconToSVG, iconToHTML, replaceIDs } from '@iconify/utils';
import mdi from '@iconify-json/mdi/icons.json' with { type: 'json' };
import octicon from '@iconify-json/octicon/icons.json' with { type: 'json' };
import type { Root, Link, Image, Text, Heading, Blockquote, Paragraph, PhrasingContent } from 'mdast';
import type { IconifyJSON } from '@iconify/types';

export interface RemarkAtlasOptions {
  /** 站点 base，例如 '/rtd-atlas' 或 ''（自定义域名） */
  base: string;
  /** 内容根目录的绝对路径（docs/） */
  contentDir: string;
}

const ICON_SETS: Record<string, IconifyJSON> = {
  material: mdi as IconifyJSON,
  octicons: octicon as IconifyJSON,
};

const ICON_RE = /:(material|octicons)-([a-z0-9-]+):(\{[^}]*\})?/g;
const ATTR_RE = /^\{\s*([^}]*)\}/;
const HEADING_ID_RE = /\s*\{\s*#([\w-]+)\s*\}\s*$/;
const ALERT_RE =
  /^\[!(NOTE|TIP|INFO|WARNING|DANGER|CAUTION|IMPORTANT|SUCCESS|QUESTION|EXAMPLE|QUOTE|ABSTRACT|BUG|FAILURE)\][ \t]*([^\n]*)\n?/i;

const ALERT_TITLES: Record<string, string> = {
  note: '说明',
  tip: '工程提示',
  info: '背景信息',
  warning: '注意与边界',
  danger: '高危禁令',
  caution: '谨慎操作',
  important: '关键契约',
  success: '验证结论',
  question: '现场追问',
  example: '产线算例',
  quote: '文献摘录',
  abstract: '核心摘要',
  bug: '常见缺陷',
  failure: '失效模式',
};

function renderIcon(set: string, name: string, extraClasses: string[]): string | null {
  const data = getIconData(ICON_SETS[set], name);
  if (!data) return null;
  const svg = iconToSVG(data, { height: '1.2em' });
  const cls = ['atlas-icon', ...extraClasses].join(' ');
  return iconToHTML(replaceIDs(svg.body), {
    ...svg.attributes,
    class: cls,
    'aria-hidden': 'true',
    fill: 'currentColor',
  });
}

function parseClasses(attr: string): string[] {
  return attr
    .split(/\s+/)
    .filter((t) => t.startsWith('.'))
    .map((t) => t.slice(1));
}

/** 把 docs 内相对 .md 链接或根路径资源统一转成带 base 的站点 URL */
export function resolveDocHref(href: string, filePath: string, opts: RemarkAtlasOptions): string {
  if (/^([a-z]+:|\/\/|#|mailto:)/i.test(href)) return href;
  const base = opts.base.replace(/\/$/, '');
  if (href.startsWith('/')) {
    if (base && (href === base || href.startsWith(`${base}/`))) return href;
    return `${base}${href}`;
  }
  const [rawPath, hash] = href.split('#');
  if (!rawPath.endsWith('.md') && !rawPath.endsWith('.mdx')) return href;
  const abs = path.resolve(path.dirname(filePath), decodeURI(rawPath));
  let rel = path.relative(opts.contentDir, abs).split(path.sep).join('/');
  rel = rel.replace(/\.mdx?$/, '');
  if (rel === 'index') rel = '';
  else if (rel.endsWith('/index')) rel = rel.slice(0, -'/index'.length);
  const url = `${base}/${rel ? `${rel}/` : ''}`;
  return hash ? `${url}#${hash}` : url;
}

export default function remarkAtlas(opts: RemarkAtlasOptions) {
  return (tree: Root, file: { path?: string; history?: string[] }) => {
    const filePath = file.path ?? file.history?.[0] ?? '';

    // 1. 链接与图片路径重写
    visit(tree, ['link', 'definition', 'image'], (node) => {
      const n = node as Link | Image;
      if (filePath && n.url) n.url = resolveDocHref(n.url, filePath, opts);
    });

    // 2. 标题显式锚点
    visit(tree, 'heading', (node: Heading) => {
      const last = node.children[node.children.length - 1];
      if (last && last.type === 'text') {
        const m = last.value.match(HEADING_ID_RE);
        if (m) {
          last.value = last.value.replace(HEADING_ID_RE, '');
          const prevData = (node.data ?? {}) as Record<string, unknown>;
          const prevProps = (prevData.hProperties ?? {}) as Record<string, unknown>;
          node.data = { ...prevData, hProperties: { ...prevProps, id: m[1] } };
        }
      }
    });

    // 3 + 4. 属性列表与图标短码
    visit(tree, (node: any) => {
      if (!node.children || !Array.isArray(node.children)) return;
      const out: any[] = [];
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child.type === 'text') {
          let value: string = child.value;
          const prev = out[out.length - 1];
          if (prev && prev.type === 'link') {
            const m = value.match(ATTR_RE);
            if (m) {
              const classes = parseClasses(m[1]);
              prev.data = {
                ...prev.data,
                hProperties: { ...(prev.data?.hProperties ?? {}), className: classes },
              };
              value = value.slice(m[0].length);
            }
          }
          if (ICON_RE.test(value)) {
            ICON_RE.lastIndex = 0;
            let last = 0;
            let m: RegExpExecArray | null;
            while ((m = ICON_RE.exec(value))) {
              if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
              const html = renderIcon(m[1], m[2], m[3] ? parseClasses(m[3].slice(1, -1)) : []);
              out.push(html ? { type: 'html', value: html } : { type: 'text', value: m[0] });
              last = m.index + m[0].length;
            }
            if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
            continue;
          }
          ICON_RE.lastIndex = 0;
          if (value) out.push({ ...child, value });
          continue;
        }
        out.push(child);
      }
      node.children = out;
    });

    // 5. 提示块（14 种类型全中文默认标题）
    visit(tree, 'blockquote', (node: Blockquote) => {
      const first = node.children[0] as Paragraph | undefined;
      if (!first || first.type !== 'paragraph') return;
      const head = first.children[0] as PhrasingContent | undefined;
      if (!head || head.type !== 'text') return;
      const m = (head as Text).value.match(ALERT_RE);
      if (!m) return;
      const type = m[1].toLowerCase();
      const title = m[2].trim() || ALERT_TITLES[type] || '说明';
      (head as Text).value = (head as Text).value.slice(m[0].length);
      if (!(head as Text).value) first.children.shift();
      if (first.children.length === 0) node.children.shift();
      const titleNode: Paragraph = {
        type: 'paragraph',
        children: [{ type: 'text', value: title }],
        data: { hProperties: { className: ['admonition-title'] } },
      };
      node.children.unshift(titleNode);
      node.data = {
        ...node.data,
        hName: 'div',
        hProperties: { className: ['admonition', type], role: 'note' },
      };
      return SKIP;
    });
  };
}
