import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 全文检索（Pagefind 纯前端静态索引 · Linear Command Palette 风格）。
 * - 索引在构建后由 `pagefind --site dist` 生成到 dist/pagefind/，GitHub Pages 开箱即用；
 * - 运行时按 base 加载 `${base}pagefind/pagefind.js`，并把 baseUrl 设为 base，
 *   保证搜索结果跳转在子路径 / 自定义域名两种模式下都正确。
 */

interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: { title?: string };
  sub_results?: { title: string; url: string; excerpt: string }[];
}
interface Pagefind {
  options: (o: Record<string, unknown>) => Promise<void>;
  init?: () => Promise<void>;
  debouncedSearch: (
    q: string,
    opts?: Record<string, unknown>,
    ms?: number,
  ) => Promise<{ results: { id: string; data: () => Promise<PagefindResultData> }[] } | null>;
}

interface Props {
  base: string;
}

const SUGGESTIONS = ['Q-time', 'Reticle', '组炉', 'CONWIP', 'AMHS', 'Chamber'];

export default function Search({ base }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PagefindResultData[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const [active, setActive] = useState(0);
  const pf = useRef<Pagefind | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const load = useCallback(async () => {
    if (pf.current || status === 'loading') return;
    setStatus('loading');
    try {
      const url = `${base}pagefind/pagefind.js`;
      const mod = (await import(/* @vite-ignore */ url)) as Pagefind;
      await mod.options({ baseUrl: base, excerptLength: 30 });
      await mod.init?.();
      pf.current = mod;
      setStatus('ready');
    } catch {
      setStatus('unavailable');
    }
  }, [base, status]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      load();
      setTimeout(() => inputRef.current?.focus(), 20);
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
    }
  }, [open, load]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!pf.current || !query.trim()) {
        setResults([]);
        return;
      }
      const search = await pf.current.debouncedSearch(query.trim(), {}, 150);
      if (!search || cancelled) return;
      const data = await Promise.all(search.results.slice(0, 12).map((r) => r.data()));
      if (!cancelled) {
        setResults(data);
        setActive(0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query, status]);

  const go = (url: string) => {
    window.location.href = url;
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active].url);
    }
  };

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--fg-muted)] shadow-[var(--shadow-sm)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--fg)] md:w-64"
        aria-label="搜索文档"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="hidden truncate md:inline">搜索文档、约束、术语…</span>
        <kbd className="ml-auto hidden rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--fg-muted)] md:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-3 pt-[11vh] backdrop-blur-md"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="全文检索"
        >
          <div className="flex max-h-[72vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]">
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-[var(--fg-muted)]" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKey}
                placeholder="输入关键词搜索：Q-time、Reticle、组炉、CONWIP…"
                className="h-13 flex-1 bg-transparent text-[0.95rem] text-[var(--fg)] outline-none placeholder:text-[var(--fg-muted)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="rounded-md px-1.5 py-0.5 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
                >
                  清空
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]"
              >
                ESC
              </button>
            </div>

            <div className="overflow-y-auto">
              {status === 'unavailable' && (
                <p className="p-6 text-sm text-[var(--fg-muted)]">
                  搜索索引不可用。索引在 <code>npm run build</code> 后由 Pagefind 生成，请使用 <code>npm run preview</code> 预览。
                </p>
              )}
              {status === 'loading' && <p className="p-6 text-sm text-[var(--fg-muted)]">正在加载静态索引…</p>}
              {status === 'ready' && query.trim() && results.length === 0 && (
                <p className="p-8 text-center text-sm text-[var(--fg-muted)]">没有找到与「{query}」匹配的内容</p>
              )}
              {results.length > 0 && (
                <ul ref={listRef} className="space-y-1 p-2">
                  {results.map((r, i) => (
                    <li key={r.url} data-idx={i}>
                      <a
                        href={r.url}
                        onMouseEnter={() => setActive(i)}
                        className={`block rounded-xl px-3.5 py-3 transition ${
                          i === active
                            ? 'bg-[var(--primary-soft)] shadow-[inset_0_0_0_1px_var(--primary-border)]'
                            : 'hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--fg)]">{r.meta.title ?? r.url}</span>
                          <span className="font-mono text-[11px] text-[var(--fg-muted)]">↵</span>
                        </div>
                        <div
                          className="search-excerpt mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]"
                          dangerouslySetInnerHTML={{ __html: r.excerpt }}
                        />
                        {r.sub_results && r.sub_results.length > 1 && (
                          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                            {r.sub_results.slice(1, 4).map((s) => (
                              <span
                                key={s.url}
                                className="cursor-pointer rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--fg-muted)] transition hover:border-[var(--primary-border)] hover:text-[var(--primary)]"
                                onClick={(e) => {
                                  e.preventDefault();
                                  go(s.url);
                                }}
                              >
                                # {s.title}
                              </span>
                            ))}
                          </div>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {status === 'ready' && !query.trim() && (
                <div className="p-5">
                  <p className="mb-2.5 text-xs font-medium text-[var(--fg-muted)]">常用关键词</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setQuery(s);
                          inputRef.current?.focus();
                        }}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--fg-secondary)] transition hover:border-[var(--primary-border)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)]"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2 text-[11px] text-[var(--fg-muted)]">
              <div className="flex items-center gap-3">
                <span>↑↓ 选择</span>
                <span>↵ 打开</span>
                <span>ESC 关闭</span>
              </div>
              <span>Pagefind 纯前端索引</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
