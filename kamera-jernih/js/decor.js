// ==================== HIASAN (DEKORASI) ====================
// Koordinasi stiker, frame, dan teks pada preview & foto hasil tangkapan.

import { initStickers, addSticker, drawStickers, clearStickers } from './stickers.js';
import { initFrames, drawFrame } from './frames.js';
import { initTextOverlay, drawTexts, clearTexts } from './textOverlay.js';

export function initDecor(state) {
  initStickers(state);
  initFrames(state);
  initTextOverlay(state);
}

// Gambar hiasan langsung pada canvas preview (ringan, untuk preview)
export function drawLiveDecor(ctx, w, h) {
  drawStickers(ctx);
  drawTexts(ctx);
}

// Gambar hiasan pada canvas resolusi penuh saat foto diambil (termasuk frame & watermark)
export function drawDecorOnCanvas(ctx, w, h, state) {
  drawFrame(ctx, w, h, state.decor.frame);
  drawStickers(ctx);
  drawTexts(ctx);
  if (state.watermark) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = Math.round(w / 25) + 'px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Kamera Jernih • Pribadi di perangkat Anda', w - 20, h - 20);
    ctx.restore();
  }
}

export function clearDecor(state) {
  clearStickers(state);
  clearTexts(state);
  state.decor.frame = 'none';
  const grid = document.getElementById('frameGrid');
  if (grid) {
    document.querySelectorAll('#frameGrid .btn').forEach((b) => b.classList.remove('active'));
    const first = grid.querySelector('.btn');
    if (first) first.classList.add('active');
  }
}
