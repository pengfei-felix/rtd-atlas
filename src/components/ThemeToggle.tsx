import { useEffect, useState } from 'react';

/**
 * 日间 / 夜间双主题切换。
 * 使用 CSS `.dark:block` / `.dark:hidden` 双图标控制显隐，避免 SSR 水合瞬间图标闪跳。
 */
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const isDarkNow = document.documentElement.classList.contains('dark');
    const next = !isDarkNow;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('atlas-theme', next ? 'dark' : 'light');
    } catch {
      /* 隐私模式下忽略 */
    }
  };

  const label = dark ? '切换至浅色洁净室主题' : '切换至深色石墨主题';

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-lg border border-transparent p-2 text-[var(--fg-muted)] transition hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
      aria-label={label}
      title={label}
    >
      <svg
        className="hidden dark:block"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg
        className="block dark:hidden"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  );
}
