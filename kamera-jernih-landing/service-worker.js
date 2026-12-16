// ==================== SERVICE WORKER (PWA Offline) ====================

const CACHE = 'kamera-jernih-v1';
const ASSETS = [
  './',
  './index.html',
  './app.html',
  './terms.html',
  './privacy.html',
  './404.html',
  './manifest.json',
  './css/variables.css',
  './css/reset.css',
  './css/typography.css',
  './css/layout.css',
  './css/navbar.css',
  './css/hero.css',
  './css/polaroid.css',
  './css/marquee.css',
  './css/live-preview.css',
  './css/features.css',
  './css/steps.css',
  './css/gallery.css',
  './css/testimonials.css',
  './css/faq.css',
  './css/cta.css',
  './css/footer.css',
  './css/popup.css',
  './css/safe-area.css',
  './css/animations.css',
  './css/themes.css',
  './css/responsive.css',
  './js/main.js',
  './js/navbar.js',
  './js/theme.js',
  './js/i18n.js',
  './js/particles.js',
  './js/parallax.js',
  './js/scrollReveal.js',
  './js/magneticButton.js',
  './js/customCursor.js',
  './js/marquee.js',
  './js/livePreview.js',
  './js/deviceDetect.js',
  './js/gestures.js',
  './js/share.js',
  './js/installPrompt.js',
  './js/performanceMode.js',
  './js/features.js',
  './js/steps.js',
  './js/gallery.js',
  './js/testimonials.js',
  './js/faq.js',
  './js/shutterTransition.js',
  './js/popup.js',
  './js/utils.js',
  './assets/logo/logo.svg',
  './assets/logo/favicon.svg',
];

// Install: cache semua aset
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
});

// Aktifkan: hapus cache lama
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
});

// Fetch: cache-first untuk aset, network-first untuk halaman
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Cache-first untuk aset statis
  if (ASSETS.includes(url.pathname) || url.pathname.startsWith('/css/') || url.pathname.startsWith('/js/') || url.pathname.startsWith('/assets/')) {
    e.respondWith(
      caches.match(e.request).then((res) => res || fetch(e.request))
    );
    return;
  }

  // Network-first untuk HTML
  e.respondWith(
    fetch(e.request).then((res) => {
      const clone = res.clone();
      caches.open(CACHE).then((cache) => cache.put(e.request, clone));
      return res;
    }).catch(() => caches.match(e.request).then((res) => res || caches.match('./index.html')))
  );
});
