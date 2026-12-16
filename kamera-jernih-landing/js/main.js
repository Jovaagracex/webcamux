// ==================== TITIK MASUK APLIKASI LANDING ====================
// Mengimpor dan menginisialisasi semua modul.

import { initTheme } from './theme.js';
import { initI18n, setLang, getLang } from './i18n.js';
import { initNavbar } from './navbar.js';
import { initParticles } from './particles.js';
import { initParallax } from './parallax.js';
import { initScrollReveal } from './scrollReveal.js';
import { initMagneticButtons } from './magneticButton.js';
import { initCustomCursor } from './customCursor.js';
import { initMarquee } from './marquee.js';
import { initLivePreview } from './livePreview.js';
import { initDeviceDetect } from './deviceDetect.js';
import { initGestures } from './gestures.js';
import { initInstallPrompt } from './installPrompt.js';
import { perfManager } from './performanceMode.js';
import { renderFeatures } from './features.js';
import { renderSteps } from './steps.js';
import { renderGallery } from './gallery.js';
import { renderTestimonials } from './testimonials.js';
import { renderFAQ } from './faq.js';
import { initShutterTransition } from './shutterTransition.js';
import { initPopup } from './popup.js';

export const initApp = () => {
  // Deteksi perangkat & performa (pertama)
  initDeviceDetect();
  perfManager.init();

  // Tema & bahasa
  initTheme();
  initI18n();

  // Modul UI
  initNavbar({ setLang, getLang });
  initMarquee();
  initScrollReveal();
  initMagneticButtons();
  initCustomCursor();
  initShutterTransition();
  initPopup();
  initInstallPrompt();

  // Gestur sentuh
  initGestures({
    onSwitchEffect: (dir) => {
      // Diimplementasikan di livePreview.js atau capture.js
    },
    onClosePanel: (panel) => {
      panel.classList.remove('open');
    },
    onTapFocus: (pos) => {
      // Tap-to-focus di kamera
    },
    onPinchZoom: (scale) => {
      // Pinch-to-zoom di pratinjau
    },
  });

  // Konten dinamis
  renderFeatures();
  renderSteps();
  renderGallery();
  renderTestimonials();
  renderFAQ();

  // Partikel dan parallax (hanya pointer fine / desktop)
  if (window.matchMedia('(pointer: fine)').matches) {
    initParticles();
    initParallax();
  }

  // Pratinjau live kamera
  initLivePreview();
};
