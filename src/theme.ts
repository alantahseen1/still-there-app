export type Theme = 'auto' | 'light' | 'dark';

export function readTheme(): Theme {
  const saved = localStorage.getItem('theme');
  return saved === 'light' || saved === 'dark' ? saved : 'auto';
}

/** Applies the theme and matches the iPhone status bar to the page. */
export function applyTheme(): void {
  const theme = readTheme();
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0e1d21' : '#eef2f0');
}

export function saveTheme(theme: Theme): void {
  localStorage.setItem('theme', theme);
  applyTheme();
}
