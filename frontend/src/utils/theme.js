const KEY = 'lafp_theme';
const THEMES = ['light', 'dark', 'system'];
const media = window.matchMedia('(prefers-color-scheme: dark)');

export function getTheme() {
  const value = localStorage.getItem(KEY);
  return THEMES.includes(value) ? value : 'system';
}

function apply() {
  const theme = getTheme();
  const dark = theme === 'dark' || (theme === 'system' && media.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

export function setTheme(theme) {
  localStorage.setItem(KEY, theme);
  apply();
}

export function initTheme() {
  apply();
  media.addEventListener('change', apply);
}
