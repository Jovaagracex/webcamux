// ==================== TEKS TAMBAHAN ====================
// Tambah teks ke preview dan foto hasil tangkapan.

import { showToast } from './errors.js';

export function initTextOverlay(state) {
  const btnAdd = document.getElementById('btnAddTxt');
  if (!btnAdd) return;
  btnAdd.addEventListener('click', () => {
    const input = document.getElementById('txtInput');
    const txt = input.value.trim();
    if (!txt) {
      showToast('Ketik teks terlebih dahulu.', 'info');
      return;
    }
    const video = document.getElementById('video');
    const w = video.videoWidth || 400;
    const h = video.videoHeight || 300;
    const fontSel = document.getElementById('txtFont');
    const colorInp = document.getElementById('txtColor');
    const sizeInp = document.getElementById('sTxtSize');
    state.decor.texts.push({
      id: 't_' + Date.now(),
      text: txt,
      x: w / 2,
      y: h / 2 - 80,
      rot: 0,
      size: parseInt(sizeInp.value || '32', 10),
      color: colorInp.value || '#ffffff',
      font: fontSel.value || 'Sans',
    });
    input.value = '';
    showToast('Teks ditambahkan ke preview.', 'success', 1500);
  });
}

export function drawTexts(ctx) {
  state.decor.texts.forEach((t) => {
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.rot);
    const fontFamily = t.font === 'Serif' ? 'serif' : t.font === 'Mono' ? 'monospace' : 'sans-serif';
    ctx.font = t.size + 'px ' + fontFamily;
    ctx.fillStyle = t.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.text, 0, 0);
    ctx.restore();
  });
}

export function clearTexts(state) {
  state.decor.texts = [];
}
