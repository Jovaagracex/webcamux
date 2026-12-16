// ==================== NAVBAR INTERAKSI ====================

export const initNavbar = ({ setLang, getLang }) => {
  const navbar = document.getElementById('navbar');
  const btnMenu = document.getElementById('btnMenu');
  const navbarMenu = document.getElementById('navbarMenu');
  const btnLang = document.getElementById('btnLang');
  const langId = document.getElementById('footerLangId');
  const langEn = document.getElementById('footerLangEn');

  // Scroll effect: glass blur
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 20) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  });

  // Mobile menu toggle
  btnMenu.addEventListener('click', () => {
    const isOpen = navbarMenu.classList.toggle('open');
    btnMenu.setAttribute('aria-expanded', isOpen);
  });

  // Lang switcher topbar
  btnLang.addEventListener('click', () => {
    const next = getLang() === 'id' ? 'en' : 'id';
    setLang(next);
  });

  // Footer lang switchers
  langId.addEventListener('click', () => setLang('id'));
  langEn.addEventListener('click', () => setLang('en'));

  // Close menu when clicking a link
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      navbarMenu.classList.remove('open');
      btnMenu.setAttribute('aria-expanded', 'false');
    });
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

    if (e.key === 'm' || e.key === 'M') {
      // Mirror toggle (diimplementasikan di app.js)
      window.dispatchEvent(new CustomEvent('keyMirror'));
    }
    if (e.key === 'f' || e.key === 'F') {
      // Fullscreen
      const el = document.documentElement;
      if (!document.fullscreenElement) {
        el.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen();
      }
    }
    if (e.key === 'Escape') {
      navbarMenu.classList.remove('open');
      btnMenu.setAttribute('aria-expanded', 'false');
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('open'));
    }
  });
};
