// ==================== TEMA GELAP / TERANG ====================

export const initTheme = () => {
  const btn = document.getElementById('btnTheme');
  const html = document.documentElement;
  const body = document.body;

  const saved = localStorage.getItem('kj_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Terapkan tema awal
  const isDark = saved === 'dark' || (!saved && prefersDark);
  if (isDark) {
    html.classList.add('dark');
    body.classList.add('dark');
  }

  // Pantau perubahan preferensi sistem
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!saved) {
      if (e.matches) {
        html.classList.add('dark');
        body.classList.add('dark');
      } else {
        html.classList.remove('dark');
        body.classList.remove('dark');
      }
    }
  });

  btn.addEventListener('click', () => {
    const isDarkNow = html.classList.toggle('dark');
    body.classList.toggle('dark', isDarkNow);
    localStorage.setItem('kj_theme', isDarkNow ? 'dark' : 'light');
  });
};
