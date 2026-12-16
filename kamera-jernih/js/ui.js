// ==================== UI & PENGATURAN ====================
// Panel, tombol tema, layar penuh, penyesuaian warna, dan toast.

import { state, toggleEffect, getActiveEffects, setEffectIntensity, resetEffects, EFFECTS } from './main.js';
import { showToast } from './errors.js';

let currentPanel = null;

// Inisialisasi panel slide-in dan tombol tutup
export function initAdjustments(state) {
  setupPanelToggles();
  setupThemeToggle();
  setupFullscreen();
  setupRangeControls(state);
  setupEffectGrid();
  setupResetButtons();
  setupTimerButtons();
  setupFormatSelect();
  setupMirrorToggle();
  setupFlipCam();
  setupWatermarkToggle();
}

// --- Panel toggle ---
function setupPanelToggles() {
  const openEffects = document.getElementById('btnOpenEffects');
  const closeEffects = document.getElementById('closeEffects');
  const openAdjust = document.getElementById('btnOpenAdjust');
  const closeAdjust = document.getElementById('closeAdjust');
  const openDecor = document.getElementById('btnOpenDecor');
  const closeDecor = document.getElementById('closeDecor');
  const closePanel = document.getElementById('closePanel');
  const closeGallery = document.getElementById('closeGallery');
  const panelControls = document.getElementById('panelControls');
  const panelEffects = document.getElementById('panelEffects');
  const panelAdjust = document.getElementById('panelAdjust');
  const panelDecor = document.getElementById('panelDecor');
  const panelGallery = document.getElementById('panelGallery');

  if (openEffects) openEffects.addEventListener('click', () => openPanel(panelEffects));
  if (closeEffects) closeEffects.addEventListener('click', () => closePanelEl(panelEffects));
  if (openAdjust) openAdjust.addEventListener('click', () => openPanel(panelAdjust));
  if (closeAdjust) closeAdjust.addEventListener('click', () => closePanelEl(panelAdjust));
  if (openDecor) openDecor.addEventListener('click', () => openPanel(panelDecor));
  if (closeDecor) closeDecor.addEventListener('click', () => closePanelEl(panelDecor));
  if (closePanel) closePanel.addEventListener('click', () => closePanelEl(panelControls));
  if (closeGallery) closeGallery.addEventListener('click', () => closePanelEl(panelGallery));
}

function openPanel(panel) {
  closeAllPanels();
  panel.classList.add('open');
  currentPanel = panel;
}

function closePanelEl(panel) {
  panel.classList.remove('open');
  currentPanel = null;
}

function closeAllPanels() {
  document.querySelectorAll('.panel').forEach((p) => p.classList.remove('open'));
  currentPanel = null;
}

// --- Tema gelap/terang ---
function setupThemeToggle() {
  const btn = document.getElementById('btnTheme');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const light = document.body.classList.toggle('light');
    localStorage.setItem('kj_theme', light ? 'light' : 'dark');
  });
  const saved = localStorage.getItem('kj_theme');
  if (saved === 'light' || (!saved && window.matchMedia('(prefers-color-scheme: light)').matches)) {
    document.body.classList.add('light');
  }
}

// --- Fullscreen ---
function setupFullscreen() {
  const btn = document.getElementById('btnFullscreen');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const wrap = document.getElementById('cameraWrap');
    if (!wrap) return;
    if (!document.fullscreenElement) {
      wrap.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  });
}

// --- Kontrol warna (range) ---
function setupRangeControls(state) {
  const ranges = [
    { id: 'sBright', out: 'vBright', key: 'bright', fmt: (v) => v + '%' },
    { id: 'sCont', out: 'vCont', key: 'cont', fmt: (v) => v + '%' },
    { id: 'sSat', out: 'vSat', key: 'sat', fmt: (v) => v + '%' },
    { id: 'sHue', out: 'vHue', key: 'hue', fmt: (v) => v + '°' },
    { id: 'sBlur', out: 'vBlur', key: 'blur', fmt: (v) => v + 'px' },
    { id: 'sSharp', out: 'vSharp', key: 'sharp', fmt: (v) => v.toFixed(1) },
  ];

  ranges.forEach(({ id, out, key, fmt }) => {
    const inp = document.getElementById(id);
    const outEl = document.getElementById(out);
    if (!inp || !outEl) return;
    inp.addEventListener('input', () => {
      const v = parseFloat(inp.value);
      state.adjustments[key] = v;
      outEl.textContent = fmt(v);
    });
  });

  // Sticker size
  const stkInp = document.getElementById('sStkSize');
  const stkOut = document.getElementById('stkSizeVal');
  if (stkInp && stkOut) {
    stkInp.addEventListener('input', () => {
      state.stickerSize = parseInt(stkInp.value, 10);
      stkOut.textContent = state.stickerSize + 'px';
    });
  }

  // Text size
  const txtInp = document.getElementById('sTxtSize');
  const txtOut = document.getElementById('txtSizeVal');
  if (txtInp && txtOut) {
    txtInp.addEventListener('input', () => {
      txtOut.textContent = txtInp.value + 'px';
    });
  }
}

// Reset efek
function setupResetButtons() {
  const btnResetEff = document.getElementById('btnResetEff');
  if (btnResetEff) {
    btnResetEff.addEventListener('click', () => {
      state.effects.length = 0;
      renderEffectGrid();
    });
  }
  const btnResetAdj = document.getElementById('btnResetAdj');
  if (btnResetAdj) {
    btnResetAdj.addEventListener('click', () => {
      state.adjustments = { bright: 100, cont: 100, sat: 100, hue: 0, blur: 0, sharp: 0 };
      document.getElementById('sBright').value = 100;
      document.getElementById('sCont').value = 100;
      document.getElementById('sSat').value = 100;
      document.getElementById('sHue').value = 0;
      document.getElementById('sBlur').value = 0;
      document.getElementById('sSharp').value = 0;
      ['vBright', 'vCont', 'vSat', 'vHue', 'vBlur', 'vSharp'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) el.textContent = ['100%', '100%', '100%', '0°', '0px', '0'][i];
      });
    });
  }
}

// --- Efek grid ---
function setupEffectGrid() {
  renderEffectGrid();

  const intensityInp = document.getElementById('effIntensity');
  const intensityOut = document.getElementById('effIntVal');
  if (intensityInp && intensityOut) {
    intensityInp.addEventListener('input', () => {
      const v = parseFloat(intensityInp.value) / 100;
      state.effectIntensity = v;
      intensityOut.textContent = Math.round(v * 100) + '%';
    });
  }
}

export function renderEffectGrid() {
  const grid = document.getElementById('effectsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  EFFECTS.forEach((eff) => {
    const active = state.effects.some((e) => e.id === eff.id);
    const item = document.createElement('div');
    item.className = 'effect-item' + (active ? ' active' : '');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-pressed', active ? 'true' : 'false');
    item.tabIndex = 0;
    item.title = eff.label;

    const cv = document.createElement('canvas');
    cv.width = 84;
    cv.height = 84;
    item.appendChild(cv);

    const badge = document.createElement('div');
    badge.className = 'badge';
    badge.textContent = eff.label;
    item.appendChild(badge);

    const ring = document.createElement('div');
    ring.className = 'ring';
    item.appendChild(ring);

    renderEffectThumb(cv, eff);

    item.addEventListener('click', () => {
      toggleEffect(state.effects, eff.id);
      renderEffectGrid();
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleEffect(state.effects, eff.id);
        renderEffectGrid();
      }
    });
    grid.appendChild(item);
  });
}

function renderEffectThumb(cv, eff) {
  const ctx = cv.getContext('2d', { alpha: false });
  const w = cv.width;
  const h = cv.height;
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, w, h);

  const video = document.getElementById('video');
  if (video && video.videoWidth) {
    ctx.drawImage(video, 0, 0, w, h);
  } else {
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, w / 2, h);
    ctx.fillStyle = '#555';
    ctx.fillRect(w / 2, 0, w, h);
  }

  if (eff.cat === 'filter' && eff.filter) {
    ctx.filter = eff.filter;
    ctx.drawImage(video || cv, 0, 0, w, h);
    ctx.filter = 'none';
  } else if (eff.cat === 'pixel' || eff.cat === 'distort') {
    try {
      const id = ctx.getImageData(0, 0, w, h);
      // render sederhana untuk thumbnail
      ctx.putImageData(id, 0, 0);
    } catch (e) {
      // fallback
    }
  }

  if (state.effects.some((e) => e.id === eff.id)) {
    ctx.fillStyle = 'rgba(34, 211, 238, 0.18)';
    ctx.fillRect(0, 0, w, h);
  }
}

// --- Timer ---
function setupTimerButtons() {
  const buttons = ['tOff', 't3', 't5', 't10'];
  buttons.forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      state.timerSec = parseInt(btn.dataset.sec, 10) || 0;
      buttons.forEach((bid) => {
        const b = document.getElementById(bid);
        if (b) b.classList.toggle('active', b === btn);
      });
    });
  });
}

// --- Format foto ---
function setupFormatSelect() {
  const sel = document.getElementById('fmtSelect');
  if (!sel) return;
  sel.addEventListener('change', () => {
    state.format = sel.value;
  });
}

// --- Mirror toggle ---
function setupMirrorToggle() {
  const toggle = document.getElementById('mirrorToggle');
  if (!toggle) return;
  toggle.addEventListener('change', () => {
    state.mirror = toggle.checked;
  });
}

// --- Flip kamera ---
function setupFlipCam() {
  const btn = document.getElementById('btnFlipCam');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const { flipCamera } = await import('./camera.js');
    await flipCamera(state);
  });
}

// --- Watermark toggle ---
function setupWatermarkToggle() {
  const toggle = document.getElementById('wmToggle');
  if (!toggle) return;
  toggle.addEventListener('change', () => {
    state.watermark = toggle.checked;
  });
}

// Export untuk digunakan modul lain
export { closeAllPanels, openPanel };
