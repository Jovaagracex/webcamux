// ==================== TITIK MASUK APLIKASI ====================
// Menghubungkan semua modul dan mengelola state global aplikasi.

import { initCamera } from './camera.js';
import { initRenderer } from './renderer.js';
import {
  EFFECTS,
  toggleEffect,
  getActiveEffects,
  setEffectIntensity,
  resetEffects,
} from './effects/index.js';
import { initAdjustments } from './ui.js';
import { initCapture } from './capture.js';
import { initGallery } from './gallery.js';
import { initDecor } from './decor.js';
import { showToast } from './errors.js';

// State global aplikasi
export const state = {
  stream: null,
  track: null,
  width: 1280,
  height: 720,
  fps: 0,
  _frames: 0,
  _t0: performance.now(),
  mirror: true,
  format: 'image/png',
  mode: 'photo', // photo | burst | collage | video
  timerSec: 0,
  muted: false,
  effects: [],
  effectIntensity: 1,
  adjustments: { bright: 100, cont: 100, sat: 100, hue: 0, blur: 0, sharp: 0 },
  recording: false,
  isHidden: false,
  watermark: false,
  decor: { frame: 'none', stickers: [], texts: [] },
  stickerSize: 48,
};

// Inisialisasi seluruh aplikasi
async function initApp() {
  try {
    await initCamera(state);
    initRenderer(state);
    initAdjustments(state);
    initCapture(state);
    initGallery(state);
    initDecor(state);
    setupVisibilityHandling();
    showToast('Kamera siap digunakan.', 'success', 2000);
  } catch (err) {
    console.error('Gagal inisialisasi aplikasi:', err);
  }
}

// Tangani visibilitas tab (hentikan render saat tab tidak aktif)
function setupVisibilityHandling() {
  document.addEventListener('visibilitychange', () => {
    state.isHidden = document.hidden;
    if (state.isHidden) {
      // loop renderer akan dicek di renderer.js
    } else {
      // renderer akan melanjutkan otomatis
    }
  });
}

initApp();

export { state, toggleEffect, getActiveEffects, setEffectIntensity, resetEffects, EFFECTS };
