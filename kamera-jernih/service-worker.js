// ==================== SERVICE WORKER ====================
// Cache offline agar aplikasi dapat diakses tanpa jaringan setelah kunjungan pertama.

const CACHE = 'kamera-jernih-v1';
const ASSETS = [
  './',
  './index.html',
  './css/variables.css',
  './css/reset.css',
  './css/layout.css',
  './css/camera.css',
  './css/controls.css',
  './css/gallery.css',
  './css/animations.css',
  './css/themes.css',
  './js/main.js',
  './js/camera.js',
  './js/renderer.js',
  './js/capture.js',
  './js/gallery.js',
  './js/storage.js',
  './js/ui.js',
  './js/sound.js',
  './js/errors.js',
  './js/utils.js',
  './js/stickers.js',
  './js/frames.js',
  './js/textOverlay.js',
  './js/decor.js',
  './js/effects/index.js',
  './js/effects/colorFilters.js',
  './js/effects/pixelEffects.js',
  './js/effects/distortEffects.js',
  './js/effects/shaders.js',
  './manifest.json',
];

// Install: cache semua aset statis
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

// Fetch: ambil dari cache, jika tidak ada coba jaringan
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
