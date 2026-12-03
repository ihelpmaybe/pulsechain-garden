/** Color theme persistence for garden / iris / paper. */

export const THEMES = ['garden', 'iris', 'paper'];
const KEY = 'garden-theme';

export function readTheme() {
  try {
    const t = localStorage.getItem(KEY);
    if (THEMES.includes(t)) return t;
  } catch { /* private mode */ }
  return 'garden';
}

export function applyTheme(name) {
  const theme = THEMES.includes(name) ? name : 'garden';
  document.documentElement.setAttribute('data-theme', theme);
  // boot script may have set an inline paper flash-guard — clear for dark themes
  if (theme === 'paper') document.documentElement.style.background = '#d9d2bd';
  else document.documentElement.style.background = '';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'paper' ? '#efe9d8' : '#000');
  }
  document.querySelectorAll('[data-theme-set]').forEach((btn) => {
    const on = btn.getAttribute('data-theme-set') === theme;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  return theme;
}

export function wireThemeControls(root = document) {
  applyTheme(readTheme());
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-set]');
    if (!btn) return;
    applyTheme(btn.getAttribute('data-theme-set'));
  });
}
