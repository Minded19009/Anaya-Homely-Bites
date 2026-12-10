// Restore the shared theme before the error page is painted.
(() => {
  let theme;
  try { theme = localStorage.getItem('anaya-theme'); } catch {}
  if (theme !== 'dark' && theme !== 'light') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();
