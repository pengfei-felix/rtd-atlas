import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 全文检索（Pagefind 纯前端静态索引 · Cleanroom Command Palette）。
 * - 支持 ⌘K / Ctrl+K 平台自适应快捷键、Focus Trap、关闭焦点回退与无障碍 ARIA 列表属性；
 * - 对返回 URL 做 base 去重保护，确保 GitHub Pages 子路径与自定义域名均零 404。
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

const SUGGESTIONS = ['Q-time', 'Reticle', '组炉', 'CONWIP', 'AMHS', 'CP-SAT', 'SEMI E87', 'W@R'];

function normalizeResultUrl(rawUrl: string, base: string): string {
  const cleanBase = base.replace(/\/$/, '');
  if (!cleanBase) return rawUrl;
  const doublePrefix = `${cleanBase}${cleanBase}/`;
  if (rawUrl.startsWith(doublePrefix)) {
    return `${cleanBase}/${rawUrl.slice(doublePrefix.length)}`;
  }
  return rawUrl;
}

export default function Search({ base }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PagefindResultData[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const [active, setActive] = useState(0);
  const [shortcutLabel, setShortcutLabel] = useState('⌘K');

  const pf = useRef<Pagefind | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && !/Mac|iPhone|iPad|iPod/i.test(navigator.platform)) {
      setShortcutLabel('Ctrl K');
    }
  }, []);

  const load = useCallback(async () => {
    if (pf.current || status === 'loading') return;
    setStatus('loading');
    try {
      const url = `${base}pagefind/pagefind.js`;
      const mod = (await import(/* @vite-ignore */ url)) as Pagefind;
      await mod.options({ baseUrl: base, excerptLength: 32 });
      await mod.init?.();
      pf.current = mod;
      setStatus('ready');
    } catch {
      setStatus('unavailable');
    }
  }, [base, status]);

  const closeDialog = useCallback(() => {
    setOpen(false);
    setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !open)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        closeDialog();
      } else if (e.key === 'Tab' && open && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'input, button, a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeDialog]);

  useEffect(() => {
    if (open) {
      load();
      setTimeout(() => inputRef.current?.focus(), 20);
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open, load]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!pf.current || !query.trim()) {
        setResults([]);
        return;
      }
      const search = await pf.current.debouncedSearch(query.trim(), {}, 140);
      if (!search || cancelled) return;
      const data = await Promise.all(search.results.slice(0, 12).map((r) => r.data()));
      if (!cancelled) {
        setResults(
          data.map((d) => ({
            ...d,
            url: normalizeResultUrl(d.url, base),
            sub_results: d.sub_results?.map((s) => ({ ...s, url: normalizeResultUrl(s.url, base) })),
          })),
        );
        setActive(0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query, status, base]);

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      window.location.href = results[active].url;
    }
  };

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="group flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--fg-muted)] shadow-[var(--shadow-sm)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--fg)] md:w-64"
        aria-label={`搜索文档 (${shortcutLabel})`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="hidden truncate md:inline">搜索文档、SEMI 标准、约束…</span>
        <kbd className="ml-auto hidden rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--fg-muted)] md:inline">
          {shortcutLabel}
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-3 pt-[10vh] backdrop-blur-md"
          onMouseDown={(e) => e.target === e.currentTarget && closeDialog()}
          role="dialog"
          aria-modal="true"
          aria-label="全站知识检索"
        >
          <div
            ref={dialogRef}
            className="flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="shrink-0 text-[var(--fg-muted)]"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKey}
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls="pagefind-result-list"
                aria-activedescendant={results[active] ? `pf-opt-${active}` : undefined}
                aria-label="输入搜索关键词"
                placeholder="输入关键词：Q-time、Reticle、组炉、SEMI E87、CP-SAT…"
                className="h-13 flex-1 bg-transparent text-[0.95rem] text-[var(--fg)] outline-none placeholder:text-[var(--fg-muted)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="rounded-md px-2 py-0.5 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
                >
                  清空
                </button>
              )}
              <button
                type="button"
                onClick={closeDialog}
                aria-label="关闭搜索弹窗"
                className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                ESC
              </button>
            </div>

            <div className="overflow-y-auto" aria-live="polite">
              {status === 'unavailable' && (
                <div className="p-6 text-xs leading-relaxed text-[var(--fg-muted)]">
                  <p className="font-semibold text-[var(--fg)]">当前处于开发模式，静态全文索引尚未构建</p>
                  <p className="mt-1">
                    Pagefind 索引在执行 <code className="rounded bg-[var(--code-inline-bg)] px-1.5 py-0.5">npm run build</code> 后生成于{' '}
                    <code className="rounded bg-[var(--code-inline-bg)] px-1.5 py-0.5">dist/pagefind/</code>，可通过{' '}
                    <code className="rounded bg-[var(--code-inline-bg)] px-1.5 py-0.5">npm run preview</code> 验证完整中英文全文检索。
                  </p>
                </div>
              )}
              {status === 'loading' && <p className="p-6 text-sm text-[var(--fg-muted)]">正在加载本地静态索引…</p>}
              {status === 'ready' && query.trim() && results.length === 0 && (
                <p className="p-8 text-center text-sm text-[var(--fg-muted)]">没有找到与「{query}」匹配的工程文档</p>
              )}
              {results.length > 0 && (
                <ul ref={listRef} id="pagefind-result-list" role="listbox" className="space-y-1 p-2">
                  {results.map((r, i) => (
                    <li
                      key={r.url}
                      id={`pf-opt-${i}`}
                      role="option"
                      aria-selected={i === active}
                      data-idx={i}
                      onMouseEnter={() => setActive(i)}
                      className={`rounded-xl px-3.5 py-3 transition ${
                        i === active
                          ? 'bg-[var(--primary-soft)] shadow-[inset_0_0_0_1px_var(--primary-border)]'
                          : 'hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <a href={r.url} className="block">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--fg)]">{r.meta.title ?? r.url}</span>
                          <span className="font-mono text-[11px] text-[var(--fg-muted)]">↵</span>
                        </div>
                        <div
                          className="search-excerpt mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]"
                          dangerouslySetInnerHTML={{ __html: r.excerpt }}
                        />
                      </a>
                      {r.sub_results && r.sub_results.length > 1 && (
                        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                          {r.sub_results.slice(1, 4).map((s) => (
                            <a
                              key={s.url}
                              href={s.url}
                              className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--fg-muted)] transition hover:border-[var(--primary-border)] hover:text-[var(--primary)]"
                            >
                              # {s.title}
                            </a>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {status === 'ready' && !query.trim() && (
                <div className="p-5">
                  <p className="mb-2.5 text-xs font-medium text-[var(--fg-muted)]">高频检索词</p>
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
              <span>Pagefind 纯前端离线索引</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
