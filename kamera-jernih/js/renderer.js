// ==================== MODUL RENDERER ====================
// Loop requestAnimationFrame, menggambar video ke canvas,
// menerapkan efek filter dan pemrosesan piksel.

import { state } from './main.js';
import { applyColorFilters } from './effects/colorFilters.js';
import { applyPixelEffects } from './effects/pixelEffects.js';
import { applyDistortEffects } from './effects/distortEffects.js';

let frameId = null;
let videoReady = false;

export function initRenderer(state) {
  const video = document.getElementById('video');
  const canvas = document.getElementById('preview');
  const ctx = canvas.getContext('2d', { alpha: false });

  if (!video || !canvas || !ctx) return;

  // Pastikan smoothing berkualitas tinggi
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  video.onloadedmetadata = () => {
    videoReady = true;
    resizeCanvas(state, video, canvas, ctx);
    startLoop();
  };

  video.onresize = () => {
    resizeCanvas(state, video, canvas, ctx);
  };
}

function resizeCanvas(state, video, canvas, ctx) {
  const dpr = window.devicePixelRatio || 1;
  const w = video.videoWidth;
  const h = video.videoHeight;

  state.width = w;
  state.height = h;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
}

export function startLoop() {
  if (frameId) cancelAnimationFrame(frameId);
  loop();
}

export function stopLoop() {
  if (frameId) {
    cancelAnimationFrame(frameId);
    frameId = null;
  }
}

function loop() {
  if (state.isHidden) {
    frameId = requestAnimationFrame(loop);
    return;
  }

  const t = performance.now();
  state._frames++;
  if (t - state._t0 >= 1000) {
    state.fps = Math.round((state._frames * 1000) / (t - state._t0));
    state._frames = 0;
    state._t0 = t;

    const fpsLabel = document.getElementById('fpsLabel');
    if (fpsLabel) fpsLabel.textContent = state.fps + ' FPS';
  }

  drawFrame();
  frameId = requestAnimationFrame(loop);
}

export function drawFrame() {
  const video = document.getElementById('video');
  const canvas = document.getElementById('preview');
  const ctx = canvas.getContext('2d', { alpha: false });

  if (!video || !canvas || !ctx || videoReady === false) return;

  const w = video.videoWidth;
  const h = video.videoHeight;

  // Reset transform dan terapkan mirror
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dpr = window.devicePixelRatio || 1;
  ctx.scale(dpr, dpr);

  if (state.mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Terapkan CSS filter terlebih dahulu (agar drawImage bawahnya terkena filter)
  applyColorFilters(ctx, w, h, state);

  // 2. Gambar video ke canvas dengan filter yang sudah diatur
  ctx.drawImage(video, 0, 0, w, h);

  // 3. Reset filter untuk operasi piksel di bawahnya
  ctx.filter = 'none';

  // 4. Ambil data piksel untuk efek distort / pixel
  const imgData = ctx.getImageData(0, 0, w, h);

  // Efek piksel (glitch, mosaic, halftone, dll)
  const afterPixel = applyPixelEffects(imgData.data, w, h, state);
  ctx.putImageData(afterPixel, 0, 0);

  // 5. Efek distort membutuhkan pembacaan ulang piksel, dilakukan pada canvas baru
  applyDistortEffects(ctx, w, h, state);

  // 6. Hiasan live (stiker, teks) akan digambar oleh modul decor
  // (diimplementasikan di capture.js / decor.js saat ambil foto)
}

export function isVideoReady() {
  return videoReady;
}
