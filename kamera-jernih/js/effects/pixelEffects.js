// ==================== EFEK PIKSEL ====================
// Pemrosesan piksel melalui getImageData / putImageData.
// Semua fungsi menerima Uint8ClampedArray (rgba) dan mengembalikan objek {data}.

export function applyPixelEffects(data, w, h, state) {
  const intensity = state.effectIntensity || 1;
  const pixelEffects = state.effects.filter(
    (e) => e.cat === 'pixel'
  );

  let result = { data };

  for (const eff of pixelEffects) {
    const defId = eff.id;
    result = runPixelEffect(defId, result.data, w, h, eff.params || {}, intensity);
  }

  return result;
}

function runPixelEffect(id, data, w, h, params, intensity) {
  switch (id) {
    case 'pixel': return effectPixel(data, w, h, Math.max(2, Math.round(8 * (1 - intensity) + 2)));
    case 'glitch': return effectGlitch(data, w, h, intensity);
    case 'mosaic': return effectMosaic(data, w, h, Math.max(2, Math.round(12 * (1 - intensity) + 4)));
    case 'halftone': return effectHalftone(data, w, h, intensity);
    case 'thermal': return effectThermal(data, w, h);
    case 'sketch': return effectSketch(data, w, h);
    case 'cartoon': return effectCartoon(data, w, h);
    default: return { data };
  }
}

// ---------- Pixel Art ----------
function effectPixel(data, w, h, block) {
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < h; y += block) {
    for (let x = 0; x < w; x += block) {
      const i = (y * w + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      for (let yy = 0; yy < block && y + yy < h; yy++) {
        for (let xx = 0; xx < block && x + xx < w; xx++) {
          const j = ((y + yy) * w + (x + xx)) * 4;
          out[j] = r;
          out[j + 1] = g;
          out[j + 2] = b;
          out[j + 3] = a;
        }
      }
    }
  }
  return { data: out };
}

// ---------- Glitch RGB ----------
function effectGlitch(data, w, h, intensity) {
  const out = new Uint8ClampedArray(data);
  const amount = Math.max(1, Math.round(14 * intensity));
  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() < 0.008 * intensity) {
      const shift = Math.floor(Math.random() * amount * 4);
      const j = i + shift;
      if (j >= 0 && j + 3 < data.length) {
        out[i] = data[j];
        out[i + 1] = data[j + 1];
        out[i + 2] = data[j + 2];
      }
    }
  }
  return { data: out };
}

// ---------- Mozaik ----------
function effectMosaic(data, w, h, block) {
  return effectPixel(data, w, h, block);
}

// ---------- Halftone Komik ----------
function effectHalftone(data, w, h, intensity) {
  const out = new Uint8ClampedArray(data.length);
  const cell = Math.max(2, Math.round(10 * (1 - intensity) + 4));

  for (let y = 0; y < h; y += cell) {
    for (let x = 0; x < w; x += cell) {
      let sr = 0, sg = 0, sb = 0, n = 0;
      for (let yy = y; yy < y + cell && yy < h; yy++) {
        for (let xx = x; xx < x + cell && xx < w; xx++) {
          const i = (yy * w + xx) * 4;
          sr += data[i];
          sg += data[i + 1];
          sb += data[i + 2];
          n++;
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

// ---------- Thermal ----------
function effectThermal(data, w, h) {
  const out = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    let tr, tg, tb;
    if (gray < 64) {
      tr = gray * 4; tg = 0; tb = 0;
    } else if (gray < 128) {
      tr = 255; tg = (gray - 64) * 4; tb = 0;
    } else if (gray < 192) {
      tr = 255; tg = 255; tb = (gray - 128) * 4;
    } else {
      tr = 255; tg = 255; tb = 255;
    }
    out[i] = tr;
    out[i + 1] = tg;
    out[i + 2] = tb;
    out[i + 3] = data[i + 3];
  }
  return { data: out };
}

// ---------- Sketsa Pensil ----------
function effectSketch(data, w, h) {
  const out = new Uint8ClampedArray(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const gx = getPx(data, w, h, x + 1, y, 0) - getPx(data, w, h, x - 1, y, 0);
      const gy = getPx(data, w, h, x, y + 1, 0) - getPx(data, w, h, x, y - 1, 0);
      const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 1.2);
      const v = 255 - mag;
      out[i] = v;
      out[i + 1] = v;
      out[i + 2] = v;
    }
  }
  return { data: out };
}

// ---------- Kartun (posterize + edge) ----------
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
    if (sk[i] < 100) {
      out[i] = 0;
      out[i + 1] = 0;
      out[i + 2] = 0;
    }
  }
  return { data: out };
}

function getPx(data, w, h, x, y, c) {
  x = x < 0 ? 0 : x >= w ? w - 1 : x;
  y = y < 0 ? 0 : y >= h ? h - 1 : y;
  return data[(y * w + x) * 4 + c];
}
