// Resolve the palette before loading the stylesheet, including on deep links.
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem('theme'); } catch {}
  function update() {
    const theme = ['dark', 'light'].includes(preference) ? preference : system.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  }
  update();
  system.addEventListener('change', update);
  window.addEventListener('storage', event => {
    if (event.key === 'theme' || event.key === null) {
      preference = event.newValue;
      update();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.theme-toggle')) return;
    preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', preference); } catch {}
    update();
  });
})();
