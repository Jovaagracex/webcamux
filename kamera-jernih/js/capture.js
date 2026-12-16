// ==================== AMBIL FOTO & VIDEO ====================
// Timer hitung mundur, burst, kolase, rekaman video, flash, dan shutter.

import { state, EFFECTS } from './main.js';
import { playShutter } from './sound.js';
import { showToast } from './errors.js';
import { idbPut } from './storage.js';
import { downloadBlob, blobToBytes } from './utils.js';
import { renderGallery } from './gallery.js';

let captureInterval = null;
let mediaRecorder = null;
let recordedChunks = [];

export function initCapture(state) {
  setupCaptureButton();
  setupModeButtons();
  setupStopCam();
}

function setupCaptureButton() {
  const btn = document.getElementById('captureFab');
  if (!btn) return;
  btn.addEventListener('click', () => takePhoto());
}

function setupModeButtons() {
  const modes = ['modePhoto', 'modeBurst', 'modeCollage', 'modeVideo'];
  modes.forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      modes.forEach((mid) => {
        const b = document.getElementById(mid);
        if (b) b.classList.toggle('active', b === btn);
      });
      updateRecIndicator();
      const msg = {
        photo: 'Mode: Foto',
        burst: 'Mode: Burst 4×',
        collage: 'Mode: Kolase 2×2',
        video: 'Mode: Video',
      }[state.mode];
      showToast(msg, 'info', 1500);
    });
  });
}

function setupStopCam() {
  const btn = document.getElementById('btnStopCam');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const { stopCamera } = await import('./camera.js');
    stopCamera(state);
    const video = document.getElementById('video');
    const canvas = document.getElementById('preview');
    const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
    if (video) video.srcObject = null;
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    showToast('Kamera dimatikan.', 'info', 2000);
  });
}

export function updateRecIndicator() {
  const ind = document.getElementById('recInd');
  const btn = document.getElementById('captureFab');
  if (state.mode === 'video' && state.recording) {
    ind.classList.remove('hidden');
    btn.classList.add('rec');
  } else {
    ind.classList.add('hidden');
    btn.classList.remove('rec');
  }
}

async function takePhoto() {
  if (state.mode === 'video') {
    if (state.recording) {
      stopVideo();
    } else {
      startVideo();
    }
    return;
  }

  if (state.timerSec > 0) {
    startTimer(state.timerSec);
  } else {
    doCaptureSingle();
  }
}

function startTimer(sec) {
  let n = sec;
  const big = document.getElementById('timerBig');
  const wrap = document.getElementById('cameraWrap');
  big.classList.remove('hidden');
  big.textContent = n;
  big.classList.add('show');
  wrap.classList.add('loading');

  clearInterval(captureInterval);
  captureInterval = setInterval(() => {
    n--;
    if (big) big.textContent = n > 0 ? n : '';
    if (n <= 0) {
      clearInterval(captureInterval);
      captureInterval = null;
      big.classList.remove('show');
      big.classList.add('hidden');
      wrap.classList.remove('loading');
      doCaptureSingle();
    }
  }, 1000);
}

async function doCaptureSingle() {
  if (!state.track) return;
  const blob = await captureFullRes();
  if (state.mode === 'burst') {
    doBurst();
  } else if (state.mode === 'collage') {
    doCollage([blob]);
  } else {
    savePhoto(blob);
  }
  triggerFlash();
  playShutter(state.muted);
}

function triggerFlash() {
  const flash = document.getElementById('flash');
  if (!flash) return;
  flash.classList.add('active');
  setTimeout(() => flash.classList.remove('active'), 120);
}

// Ambil foto pada resolusi asli kamera dengan semua efek & hiasan
export async function captureFullRes() {
  const video = document.getElementById('video');
  const w = video.videoWidth;
  const h = video.videoHeight;
  const dpr = window.devicePixelRatio || 1;

  const off = new OffscreenCanvas(w * dpr, h * dpr);
  const ctx = off.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Terapkan mirror
  if (state.mirror) {
    ctx.translate(w * dpr, 0);
    ctx.scale(-1, 1);
  }

  ctx.drawImage(video, 0, 0, w * dpr, h * dpr);

  // Filter warna + penyesuaian
  const a = state.adjustments;
  let filter = `brightness(${a.bright / 100}) contrast(${a.cont / 100}) saturate(${a.sat / 100}) hue-rotate(${a.hue}deg) blur(${a.blur}px)`;
  const activeFilter = state.effects.find((e) => e.cat === 'filter');
  if (activeFilter) {
    const def = EFFECTS.find((x) => x.id === activeFilter.id);
    if (def && def.filter) filter += ' ' + def.filter;
  }
  ctx.filter = filter;

  // Gambar ulang dengan filter
  const off2 = new OffscreenCanvas(w * dpr, h * dpr);
  const octx = off2.getContext('2d', { alpha: false });
  octx.drawImage(video, 0, 0, w * dpr, h * dpr);
  octx.filter = filter;
  octx.drawImage(video, 0, 0, w * dpr, h * dpr);
  octx.filter = 'none';

  // Sharpen
  if (a.sharp > 0) {
    applySharpen(octx, w * dpr, h * dpr, a.sharp);
  }

  // Efek piksel
  const pixelEffects = state.effects.filter((e) => e.cat === 'pixel');
  let img = octx.getImageData(0, 0, w * dpr, h * dpr);
  const intensity = state.effectIntensity || 1;
  for (const eff of pixelEffects) {
    img = runPixelEffect(eff.id, img.data, w * dpr, h * dpr, eff.params || {}, intensity);
  }
  octx.putImageData(img, 0, 0);

  ctx.drawImage(off2, 0, 0, w * dpr, h * dpr);

  // Efek distorsi
  const distortEffects = state.effects.filter((e) => e.cat === 'distort');
  if (distortEffects.length > 0) {
    const src = ctx.getImageData(0, 0, w * dpr, h * dpr);
    const outData = new Uint8ClampedArray(src.data.length);
    const time = Date.now() / 1000;
    for (const eff of distortEffects) {
      runDistort(eff.id, src.data, outData, w * dpr, h * dpr, eff.params || {}, intensity, time);
      for (let i = 0; i < src.data.length; i++) src.data[i] = outData[i];
    }
    ctx.putImageData(src, 0, 0);
  }

  // Hiasan (frame, stiker, teks, watermark)
  drawDecorOnCanvas(ctx, w * dpr, h * dpr, state);

  // Export sesuai format
  if (state.format === 'image/png') {
    const url = off.toDataURL('image/png');
    return dataURLToBlob(url);
  } else if (state.format === 'image/jpeg') {
    return await off.convertToBlob({ type: 'image/jpeg', quality: 0.95 });
  } else {
    return await off.convertToBlob({ type: 'image/webp', quality: 0.95 });
  }
}

function applySharpen(ctx, w, h, amount) {
  if (!amount || amount <= 0) return;
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  const out = new Uint8ClampedArray(data.length);
  const k = amount * 0.5;
  const kernel = [0, -k, 0, -k, 1 + 4 * k, -k, 0, -k, 0];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      let r = 0, g = 0, b = 0;
      for (let ky = 0; ky < 3; ky++) {
        for (let kx = 0; kx < 3; kx++) {
          const off = ((y + ky - 1) * w + (x + kx - 1)) * 4;
          const weight = kernel[ky * 3 + kx];
          r += data[off] * weight;
          g += data[off + 1] * weight;
          b += data[off + 2] * weight;
        }
      }
      out[idx] = clamp255(data[idx] + r);
      out[idx + 1] = clamp255(data[idx + 1] + g);
      out[idx + 2] = clamp255(data[idx + 2] + b);
      out[idx + 3] = data[idx + 3];
    }
  }
  for (let i = 0; i < data.length; i += 4) out[i + 3] = data[i + 3];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      data[idx] = out[idx];
      data[idx + 1] = out[idx + 1];
      data[idx + 2] = out[idx + 2];
    }
  }
  ctx.putImageData(img, 0, 0);
}

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function runPixelEffect(id, data, w, h, params, intensity) {
  switch (id) {
    case 'pixel':
      return effectPixel(data, w, h, Math.max(2, Math.round(8 * (1 - intensity) + 2)));
    case 'glitch':
      return effectGlitch(data, w, h, intensity);
    case 'mosaic':
      return effectMosaic(data, w, h, Math.max(2, Math.round(12 * (1 - intensity) + 4)));
    case 'halftone':
      return effectHalftone(data, w, h, intensity);
    case 'thermal':
      return effectThermal(data, w, h);
    case 'sketch':
      return effectSketch(data, w, h);
    case 'cartoon':
      return effectCartoon(data, w, h);
    default:
      return { data };
  }
}

function effectPixel(data, w, h, block) {
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < h; y += block) {
    for (let x = 0; x < w; x += block) {
      const i = (y * w + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      for (let yy = 0; yy < block && y + yy < h; yy++) {
        for (let xx = 0; xx < block && x + xx < w; xx++) {
          const j = ((y + yy) * w + (x + xx)) * 4;
          out[j] = r; out[j + 1] = g; out[j + 2] = b; out[j + 3] = a;
        }
      }
    }
  }
  return { data: out };
}

function effectGlitch(data, w, h, intensity) {
  const out = new Uint8ClampedArray(data);
  const amount = Math.max(1, Math.round(14 * intensity));
  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() < 0.008 * intensity) {
      const shift = Math.floor(Math.random() * amount * 4);
      const j = i + shift;
      if (j >= 0 && j + 3 < data.length) {
        out[i] = data[j]; out[i + 1] = data[j + 1]; out[i + 2] = data[j + 2];
      }
    }
  }
  return { data: out };
}

function effectMosaic(data, w, h, block) {
  return effectPixel(data, w, h, block);
}

function effectHalftone(data, w, h, intensity) {
  const out = new Uint8ClampedArray(data.length);
  const cell = Math.max(2, Math.round(10 * (1 - intensity) + 4));
  for (let y = 0; y < h; y += cell) {
    for (let x = 0; x < w; x += cell) {
      let sr = 0, sg = 0, sb = 0, n = 0;
      for (let yy = y; yy < y + cell && yy < h; yy++) {
        for (let xx = x; xx < x + cell && xx < w; xx++) {
          const i = (yy * w + xx) * 4;
          sr += data[i]; sg += data[i + 1]; sb += data[i + 2]; n++;
        }
      }
      const gray = (sr / n + sg / n + sb / n) / 3;
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      const r = cell / 2;
      for (let yy = y; yy < y + cell && yy < h; yy++) {
        for (let xx = x; xx < x + cell && xx < w; xx++) {
          const i = (yy * w + xx) * 4;
          const dx = xx - cx;
          const dy = yy - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const on = dist < r * (gray / 255) * (0.4 + 0.6 * intensity);
          out[i] = on ? 0 : 255;
          out[i + 1] = on ? 0 : 255;
          out[i + 2] = on ? 0 : 255;
          out[i + 3] = data[i + 3];
        }
      }
    }
  }
  return { data: out };
}

function effectThermal(data, w, h) {
  const out = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    let tr, tg, tb;
    if (gray < 64) { tr = gray * 4; tg = 0; tb = 0; }
    else if (gray < 128) { tr = 255; tg = (gray - 64) * 4; tb = 0; }
    else if (gray < 192) { tr = 255; tg = 255; tb = (gray - 128) * 4; }
    else { tr = 255; tg = 255; tb = 255; }
    out[i] = tr; out[i + 1] = tg; out[i + 2] = tb; out[i + 3] = data[i + 3];
  }
  return { data: out };
}

function effectSketch(data, w, h) {
  const out = new Uint8ClampedArray(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const gx = getPx(data, w, h, x + 1, y, 0) - getPx(data, w, h, x - 1, y, 0);
      const gy = getPx(data, w, h, x, y + 1, 0) - getPx(data, w, h, x, y - 1, 0);
      const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 1.2);
      const v = 255 - mag;
      out[i] = v; out[i + 1] = v; out[i + 2] = v;
    }
  }
  return { data: out };
}

function effectCartoon(data, w, h) {
  const out = new Uint8ClampedArray(data);
  const levels = 6;
  for (let i = 0; i < data.length; i += 4) {
    out[i] = Math.floor(data[i] / levels) * levels;
    out[i + 1] = Math.floor(data[i + 1] / levels) * levels;
    out[i + 2] = Math.floor(data[i + 2] / levels) * levels;
    out[i + 3] = data[i + 3];
  }
  const sk = effectSketch(data, w, h).data;
  for (let i = 0; i < data.length; i += 4) {
    if (sk[i] < 100) { out[i] = 0; out[i + 1] = 0; out[i + 2] = 0; }
  }
  return { data: out };
}

function getPx(data, w, h, x, y, c) {
  x = x < 0 ? 0 : x >= w ? w - 1 : x;
  y = y < 0 ? 0 : y >= h ? h - 1 : y;
  return data[(y * w + x) * 4 + c];
}

function runDistort(id, data, out, w, h, params, intensity, time) {
  switch (id) {
    case 'kaleido': return effectKaleido(data, out, w, h);
    case 'dmirror': return effectDMirror(data, out, w, h);
    case 'fisheye': return effectFisheye(data, out, w, h, intensity);
    case 'concave': return effectConcave(data, out, w, h, intensity);
    case 'swirl': return effectSwirl(data, out, w, h, intensity);
    case 'ripple': return effectRipple(data, out, w, h, intensity, time);
    case 'tv': return effectTV(data, out, w, h, time);
    default: return copyData(data, out);
  }
}

function copyData(data, out) {
  for (let i = 0; i < data.length; i++) out[i] = data[i];
}

function effectKaleido(data, out, w, h) {
  const cx = w / 2, cy = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx), qy = Math.abs(dy);
      const px = Math.floor(cx + (x < cx ? qx : -qx));
      const py = Math.floor(cy + (y < cy ? qy : -qy));
      const xi = clamp255(px, 0, w - 1);
      const yi = clamp255(py, 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si]; out[i + 1] = data[si + 1]; out[i + 2] = data[si + 2]; out[i + 3] = data[si + 3];
    }
  }
}

function effectDMirror(data, out, w, h) {
  const mid = Math.floor(w / 2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = x < mid ? x : w - 1 - x;
      const si = (y * w + sx) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si]; out[i + 1] = data[si + 1]; out[i + 2] = data[si + 2]; out[i + 3] = data[si + 3];
    }
  }
}

function effectFisheye(data, out, w, h, intensity) {
  const cx = w / 2, cy = h / 2, minDim = Math.min(cx, cy);
  const scale = 1 + 0.8 * intensity;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) / minDim;
      if (dist > 1) { const i = (y * w + x) * 4; out[i + 3] = 0; continue; }
      const ang = Math.atan2(dy, dx);
      const r = dist * Math.pow(dist, intensity * 1.2) * minDim * scale;
      const sx = cx + r * Math.cos(ang);
      const sy = cy + r * Math.sin(ang);
      const xi = clamp255(Math.round(sx), 0, w - 1);
      const yi = clamp255(Math.round(sy), 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si]; out[i + 1] = data[si + 1]; out[i + 2] = data[si + 2]; out[i + 3] = data[si + 3];
    }
  }
}

function effectConcave(data, out, w, h, intensity) {
  const cx = w / 2, cy = h / 2, minDim = Math.min(cx, cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) / minDim;
      if (dist > 1) { const i = (y * w + x) * 4; out[i + 3] = 0; continue; }
      const ang = Math.atan2(dy, dx);
      const r = Math.sin(dist * Math.PI / 2) * minDim * (0.5 + 0.5 * intensity);
      const sx = cx + r * Math.cos(ang);
      const sy = cy + r * Math.sin(ang);
      const xi = clamp255(Math.round(sx), 0, w - 1);
      const yi = clamp255(Math.round(sy), 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si]; out[i + 1] = data[si + 1]; out[i + 2] = data[si + 2]; out[i + 3] = data[si + 3];
    }
  }
}

function effectSwirl(data, out, w, h, intensity) {
  const cx = w / 2, cy = h / 2, maxR = Math.min(cx, cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > maxR) { const i = (y * w + x) * 4; out[i + 3] = 0; continue; }
      const swirl = intensity * Math.PI * (1 - dist / maxR);
      const ang = Math.atan2(dy, dx) + swirl;
      const sx = cx + dist * Math.cos(ang);
      const sy = cy + dist * Math.sin(ang);
      const xi = clamp255(Math.round(sx), 0, w - 1);
      const yi = clamp255(Math.round(sy), 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si]; out[i + 1] = data[si + 1]; out[i + 2] = data[si + 2]; out[i + 3] = data[si + 3];
    }
  }
}

function effectRipple(data, out, w, h, intensity, time) {
  const cx = w / 2, cy = h / 2;
  const amp = 8 * intensity, freq = 0.006;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const offX = Math.sin(dist * freq + time * 4) * amp * (1 - dist / (Math.min(cx, cy) * 1.2));
      const offY = Math.cos(dist * freq + time * 4) * amp * (1 - dist / (Math.min(cx, cy) * 1.2));
      const sx = clamp255(Math.round(x + offX), 0, w - 1);
      const sy = clamp255(Math.round(y + offY), 0, h - 1);
      const si = (sy * w + sx) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si]; out[i + 1] = data[si + 1]; out[i + 2] = data[si + 2]; out[i + 3] = data[si + 3];
    }
  }
}

function effectTV(data, out, w, h, time) {
  for (let i = 0; i < data.length; i++) out[i] = data[i];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      out[i] *= 0.65; out[i + 1] *= 0.65; out[i + 2] *= 0.65;
    }
  }
  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() < 0.03) {
      const n = Math.random() * 40 - 20;
      out[i] = clamp255(out[i] + n, 0, 255);
      out[i + 1] = clamp255(out[i + 1] + n, 0, 255);
      out[i + 2] = clamp255(out[i + 2] + n, 0, 255);
    }
  }
}

function clamp255(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

// Simpan foto ke IndexedDB & galeri
async function savePhoto(blob) {
  const id = 'p_' + Date.now();
  const url = URL.createObjectURL(blob);
  await idbPut({ id, type: 'photo', blob, url, w: 0, h: 0, ts: Date.now(), format: state.format });
  renderGallery();
  showToast('Foto tersimpan di galeri.', 'success', 2000);
}

// Burst 4 foto -> strip photobooth
async function doBurst() {
  const photos = [];
  for (let i = 0; i < 4; i++) {
    await new Promise((r) => setTimeout(r, 120));
    photos.push(await captureFullRes());
  }
  const video = document.getElementById('video');
  const w = video.videoWidth;
  const h = video.videoHeight;
  const strip = new OffscreenCanvas(w, h * 4 + 40);
  const sctx = strip.getContext('2d', { alpha: false });
  sctx.fillStyle = '#111';
  sctx.fillRect(0, 0, w, h * 4 + 40);
  let y = 10;
  for (const b of photos) {
    const img = await createImageBitmap(b);
    sctx.drawImage(img, 10, y, w - 20, h);
    img.close();
    y += h + 10;
  }
  const blob = await strip.convertToBlob({ type: 'image/png' });
  await savePhoto(blob);
  showToast('Strip burst tersimpan.', 'success', 2000);
}

// Kolase 2x2
async function doCollage(firstBlob) {
  const photos = [firstBlob];
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r, 100));
    photos.push(await captureFullRes());
  }
  const video = document.getElementById('video');
  const w = video.videoWidth;
  const h = video.videoHeight;
  const cw = w * 2 + 30;
  const ch = h * 2 + 30;
  const col = new OffscreenCanvas(cw, ch);
  const cctx = col.getContext('2d', { alpha: false });
  cctx.fillStyle = '#0a0a0a';
  cctx.fillRect(0, 0, cw, ch);
  const gap = 15;
  const layout = [{ x: gap, y: gap }, { x: w + gap, y: gap }, { x: gap, y: h + gap }, { x: w + gap, y: h + gap }];
  for (let i = 0; i < 4; i++) {
    const img = await createImageBitmap(photos[i]);
    cctx.drawImage(img, layout[i].x, layout[i].y, w, h);
    img.close();
  }
  const blob = await col.convertToBlob({ type: 'image/png' });
  await savePhoto(blob);
  showToast('Kolase 2×2 tersimpan.', 'success', 2000);
}

// Rekam video
async function startVideo() {
  try {
    const stream = state.stream;
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : 'video/mp4';
    const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12000000 });
    mediaRecorder = mr;
    recordedChunks = [];
    mr.ondataavailable = (e) => { if (e.data.size) recordedChunks.push(e.data); };
    mr.onstop = async () => {
      const blob = new Blob(recordedChunks, { type: mime });
      const id = 'v_' + Date.now();
      const url = URL.createObjectURL(blob);
      await idbPut({ id, type: 'video', blob, url, w: 0, h: 0, ts: Date.now(), format: mime });
      renderGallery();
      showToast('Video tersimpan.', 'success', 2000);
      downloadBlob(blob, 'kamera-jernih-video.' + (mime.includes('webm') ? 'webm' : 'mp4'));
      state.recording = false;
      updateRecIndicator();
    };
    mr.start(1000);
    state.recording = true;
    updateRecIndicator();
    showToast('Merekam video…', 'info', 2000);
  } catch (e) {
    showToast('Gagal memulai rekaman: ' + e.message, 'error');
  }
}

function stopVideo() {
  if (mediaRecorder && state.recording) {
    mediaRecorder.stop();
    mediaRecorder = null;
  }
  state.recording = false;
  updateRecIndicator();
}
