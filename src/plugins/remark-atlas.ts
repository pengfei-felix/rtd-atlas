/**
 * remark-atlas：把原 MkDocs Material 内容里用到的扩展语法，转换成 Astro 可渲染的结构。
 *
 * 1. 站内 .md 相对链接 → 带 base 的绝对 URL（例如 ../litho/index.md#x → /rtd-atlas/litho/#x）
 * 2. 标题显式锚点 `## 标题 {#id}` → <h2 id="id">
 * 3. 链接后的属性列表 `[文字](x.md){ .md-button }` → <a class="md-button">
 * 4. 图标短码 `:material-xxx:{ .lg .middle }` / `:octicons-xxx:` → 构建期内联 SVG（不依赖图标字体/CDN）
 * 5. 提示块 `> [!WARNING] 标题` → <div class="admonition warning">（GitHub 上也能正常阅读）
 */
import path from 'node:path';
import { visit, SKIP } from 'unist-util-visit';
import { getIconData, iconToSVG, iconToHTML, replaceIDs } from '@iconify/utils';
import mdi from '@iconify-json/mdi/icons.json' with { type: 'json' };
import octicon from '@iconify-json/octicon/icons.json' with { type: 'json' };
import type { Root, Link, Text, Heading, Blockquote, Paragraph, PhrasingContent } from 'mdast';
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
const ALERT_RE = /^\[!(NOTE|TIP|INFO|WARNING|DANGER|CAUTION|IMPORTANT|SUCCESS|QUESTION|EXAMPLE|QUOTE|ABSTRACT|BUG|FAILURE)\][ \t]*([^\n]*)\n?/i;

const ALERT_TITLES: Record<string, string> = {
  note: '注意',
  tip: '提示',
  info: '说明',
  warning: '警告',
  danger: '危险',
  caution: '小心',
  important: '重要',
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

/** 把 docs 内相对 .md 链接转成带 base 的站点 URL */
export function resolveDocHref(href: string, filePath: string, opts: RemarkAtlasOptions): string {
  if (/^([a-z]+:|\/\/|#|mailto:)/i.test(href)) return href;
  const [rawPath, hash] = href.split('#');
  if (!rawPath.endsWith('.md') && !rawPath.endsWith('.mdx')) return href;
  const abs = path.resolve(path.dirname(filePath), decodeURI(rawPath));
  let rel = path.relative(opts.contentDir, abs).split(path.sep).join('/');
  rel = rel.replace(/\.mdx?$/, '');
  if (rel === 'index') rel = '';
  else if (rel.endsWith('/index')) rel = rel.slice(0, -'/index'.length);
  const base = opts.base.replace(/\/$/, '');
  const url = `${base}/${rel ? `${rel}/` : ''}`;
  return hash ? `${url}#${hash}` : url;
}

export default function remarkAtlas(opts: RemarkAtlasOptions) {
  return (tree: Root, file: { path?: string; history?: string[] }) => {
    const filePath = file.path ?? file.history?.[0] ?? '';

    // 1. 链接重写
    visit(tree, ['link', 'definition'], (node) => {
      const n = node as Link;
      if (filePath && n.url) n.url = resolveDocHref(n.url, filePath, opts);
    });

    // 2. 标题显式锚点
    visit(tree, 'heading', (node: Heading) => {
      const last = node.children[node.children.length - 1];
      if (last && last.type === 'text') {
        const m = last.value.match(HEADING_ID_RE);
        if (m) {
          last.value = last.value.replace(HEADING_ID_RE, '');
          const prevData = (node.data ?? {}) as Record<string, any>;
          node.data = { ...prevData, hProperties: { ...(prevData.hProperties ?? {}), id: m[1] } };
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
          // 链接后紧跟 { .class }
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
          // 图标短码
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

    // 5. 提示块
    visit(tree, 'blockquote', (node: Blockquote) => {
      const first = node.children[0] as Paragraph | undefined;
      if (!first || first.type !== 'paragraph') return;
      const head = first.children[0] as PhrasingContent | undefined;
      if (!head || head.type !== 'text') return;
      const m = (head as Text).value.match(ALERT_RE);
      if (!m) return;
      const type = m[1].toLowerCase();
      const title = m[2].trim() || ALERT_TITLES[type] || type;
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
