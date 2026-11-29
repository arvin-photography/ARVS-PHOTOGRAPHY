// Darkroom (default) / Daylight theme. The choice is remembered per visitor; index.html
// applies it before the first paint so a Daylight visitor never sees a dark flash.

const KEY = 'arv-theme';
const COLORS = { dark: '#0a0a09', light: '#f2ede3' }; // browser UI colour (mobile address bar)
const listeners = new Set();
const root = document.documentElement;

export const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

export const onThemeChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

function apply(theme) {
  if (theme === 'light') root.dataset.theme = 'light';
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[theme]);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
  listeners.forEach((fn) => fn(theme));
}

/* Switch theme. With an origin element, the new theme opens out of it like light through
   a lens (View Transitions API; other browsers simply switch). */
export function setTheme(theme, origin) {
  if (theme === getTheme()) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!origin || !document.startViewTransition || reduce) {
    apply(theme);
    return;
  }
  const r = origin.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  root.style.setProperty('--vt-x', `${x}px`);
  root.style.setProperty('--vt-y', `${y}px`);
  root.style.setProperty('--vt-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  document.startViewTransition(() => apply(theme));
}
