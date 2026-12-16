// ==================== INTERNASIONALISASI (ID/EN) ====================

const translations = {
  id: {
    nav: { efek: 'Efek', caraKerja: 'Cara Kerja', galeri: 'Galeri', faq: 'FAQ' },
    hero: {
      tagline: 'Ambil foto langsung di browser. Tidak ada daftar, tidak ada unggahan.',
      cta: 'Siap? Senyum!',
      note: 'Gratis • Tanpa daftar • Foto tidak diunggah ke server',
      scroll: 'Scroll untuk mengetahui lebih lanjut ↓',
    },
    efek: { title: 'Efek Populer' },
    live: {
      title: 'Coba Langsung',
      subtitle: 'Kamera aktif hanya saat Anda mengizinkan. Tidak ada foto yang disimpan server.',
      infoTitle: 'Tanpa Instalasi',
      infoDesc: 'Buka di browser, izinkan kamera, dan coba efek instan. Semua pemrosesan terjadi di perangkat Anda.',
      start: 'Nyalakan Kamera',
    },
    features: {
      title: 'Fitur Unggulan',
      subtitle: 'Semua yang Anda butuhkan untuk foto selfie yang memukau.',
    },
    steps: {
      title: 'Cara Kerja',
      subtitle: 'Tiga langkah sederhana untuk foto sempurna.',
    },
    gallery: {
      title: 'Galeri Contoh',
      subtitle: 'Hasil foto dengan berbagai efek kamera.',
    },
    testimonials: {
      title: 'Apa Kata Mereka',
      subtitle: 'Testimoni dari pengguna kami (contoh).',
    },
    faq: {
      title: 'Pertanyaan Umum',
      subtitle: 'Semua yang sering ditanya tentang Kamera Jernih.',
    },
    cta: {
      title: 'Siap untuk selfie jernih?',
      sub: 'Klik tombol di bawah dan mulai ambil foto dengan efek favorit Anda.',
      button: 'Mulai Kamera Sekarang',
    },
    footer: {
      tagline: 'Foto jernih, langsung di perangkatmu.',
      terms: 'Syarat Layanan',
      privacy: 'Kebijakan Privasi',
      id: 'ID',
      en: 'EN',
      copy: '© 2026 Kamera Jernih. Hak cipta dilindungi.',
    },
  },
  en: {
    nav: { efek: 'Effects', caraKerja: 'How It Works', galeri: 'Gallery', faq: 'FAQ' },
    hero: {
      tagline: 'Take photos directly in your browser. No signup, no uploads.',
      cta: 'Ready? Smile!',
      note: 'Free • No signup • Photos are not uploaded to server',
      scroll: 'Scroll to learn more ↓',
    },
    efek: { title: 'Popular Effects' },
    live: {
      title: 'Try Live',
      subtitle: 'Camera activates only when you allow it. No photos stored on server.',
      infoTitle: 'No Installation',
      infoDesc: 'Open in browser, allow camera, and try effects instantly. All processing happens on your device.',
      start: 'Start Camera',
    },
    features: {
      title: 'Featured',
      subtitle: 'Everything you need for stunning selfies.',
    },
    steps: {
      title: 'How It Works',
      subtitle: 'Three simple steps for perfect photos.',
    },
    gallery: {
      title: 'Example Gallery',
      subtitle: 'Photo results with various camera effects.',
    },
    testimonials: {
      title: 'What They Say',
      subtitle: 'Testimonials from our users (examples).',
    },
    faq: {
      title: 'Frequently Asked Questions',
      subtitle: 'Everything you often ask about Kamera Jernih.',
    },
    cta: {
      title: 'Ready for crystal clear selfies?',
      sub: 'Click the button below and start taking photos with your favorite effects.',
      button: 'Start Camera Now',
    },
    footer: {
      tagline: 'Crystal clear photos, directly on your device.',
      terms: 'Terms of Service',
      privacy: 'Privacy Policy',
      id: 'ID',
      en: 'EN',
      copy: '© 2026 Kamera Jernih. All rights reserved.',
    },
  },
};

let currentLang = 'id';

export const initI18n = () => {
  const saved = localStorage.getItem('kj_lang');
  if (saved && translations[saved]) {
    currentLang = saved;
  }
  applyLang(currentLang);
};

export const setLang = (lang) => {
  if (!translations[lang]) return;
  currentLang = lang;
  localStorage.setItem('kj_lang', lang);
  applyLang(lang);
  document.querySelectorAll('.lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
};

export const getLang = () => currentLang;

const applyLang = (lang) => {
  const t = translations[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const keys = key.split('.');
    let val = t;
    for (const k of keys) {
      val = val?.[k];
    }
    if (val) {
      el.textContent = val;
      if (el.matches('button.lang-btn')) {
        el.dataset.lang = lang;
      }
    }
  });
  document.documentElement.lang = lang;
};

export { translations };
