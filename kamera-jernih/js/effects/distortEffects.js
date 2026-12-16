// ==================== EFEK DISTORSI ====================
// Efek geometris: fisheye, cekung, putaran, riak air, kaleidoskop,
// cermin ganda, dan TV jadul.

export function applyDistortEffects(ctx, w, h, state) {
  const intensity = state.effectIntensity || 1;
  const distortEffects = state.effects.filter(
    (e) => e.cat === 'distort'
  );

  if (distortEffects.length === 0) return;

  // Ambil frame saat ini sebagai sumber
  const source = ctx.getImageData(0, 0, w, h);
  const out = new Uint8ClampedArray(source.data.length);
  const time = Date.now() / 1000;

  for (const eff of distortEffects) {
    runDistort(eff.id, source.data, out, w, h, eff.params || {}, intensity, time);
    // Untuk efek berikutnya, gunakan output sebagai sumber baru
    for (let i = 0; i < source.data.length; i++) {
      source.data[i] = out.data[i];
    }
  }

  ctx.putImageData(source, 0, 0);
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

// ---------- Kaleidoskop ----------
function effectKaleido(data, out, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const qx = Math.abs(dx);
      const qy = Math.abs(dy);
      const px = Math.floor(cx + (x < cx ? qx : -qx));
      const py = Math.floor(cy + (y < cy ? qy : -qy));
      const xi = clamp(px, 0, w - 1);
      const yi = clamp(py, 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si];
      out[i + 1] = data[si + 1];
      out[i + 2] = data[si + 2];
      out[i + 3] = data[si + 3];
    }
  }
}

// ---------- Cermin Ganda ----------
function effectDMirror(data, out, w, h) {
  const mid = Math.floor(w / 2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = x < mid ? x : w - 1 - x;
      const si = (y * w + sx) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si];
      out[i + 1] = data[si + 1];
      out[i + 2] = data[si + 2];
      out[i + 3] = data[si + 3];
    }
  }
}

// ---------- Fisheye / Cembung ----------
function effectFisheye(data, out, w, h, intensity) {
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(cx, cy);
  const scale = 1 + 0.8 * intensity;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) / minDim;
      if (dist > 1) {
        const i = (y * w + x) * 4;
        out[i + 3] = 0;
        continue;
      }
      const ang = Math.atan2(dy, dx);
      const r = dist * Math.pow(dist, intensity * 1.2) * minDim * scale;
      const sx = cx + r * Math.cos(ang);
      const sy = cy + r * Math.sin(ang);
      const xi = clamp(Math.round(sx), 0, w - 1);
      const yi = clamp(Math.round(sy), 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si];
      out[i + 1] = data[si + 1];
      out[i + 2] = data[si + 2];
      out[i + 3] = data[si + 3];
    }
  }
}

// ---------- Cekung ----------
function effectConcave(data, out, w, h, intensity) {
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(cx, cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) / minDim;
      if (dist > 1) {
        const i = (y * w + x) * 4;
        out[i + 3] = 0;
        continue;
      }
      const ang = Math.atan2(dy, dx);
      const r = Math.sin(dist * Math.PI / 2) * minDim * (0.5 + 0.5 * intensity);
      const sx = cx + r * Math.cos(ang);
      const sy = cy + r * Math.sin(ang);
      const xi = clamp(Math.round(sx), 0, w - 1);
      const yi = clamp(Math.round(sy), 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si];
      out[i + 1] = data[si + 1];
      out[i + 2] = data[si + 2];
      out[i + 3] = data[si + 3];
    }
  }
}

// ---------- Putaran (Swirl) ----------
function effectSwirl(data, out, w, h, intensity) {
  const cx = w / 2;
  const cy = h / 2;
  const maxR = Math.min(cx, cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > maxR) {
        const i = (y * w + x) * 4;
        out[i + 3] = 0;
        continue;
      }
      const swirl = intensity * Math.PI * (1 - dist / maxR);
      const ang = Math.atan2(dy, dx) + swirl;
      const sx = cx + dist * Math.cos(ang);
      const sy = cy + dist * Math.sin(ang);
      const xi = clamp(Math.round(sx), 0, w - 1);
      const yi = clamp(Math.round(sy), 0, h - 1);
      const si = (yi * w + xi) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si];
      out[i + 1] = data[si + 1];
      out[i + 2] = data[si + 2];
      out[i + 3] = data[si + 3];
    }
  }
}

// ---------- Riak Air ----------
function effectRipple(data, out, w, h, intensity, time) {
  const cx = w / 2;
  const cy = h / 2;
  const amp = 8 * intensity;
  const freq = 0.006;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const offX = Math.sin(dist * freq + time * 4) * amp * (1 - dist / (Math.min(cx, cy) * 1.2));
      const offY = Math.cos(dist * freq + time * 4) * amp * (1 - dist / (Math.min(cx, cy) * 1.2));
      const sx = clamp(Math.round(x + offX), 0, w - 1);
      const sy = clamp(Math.round(y + offY), 0, h - 1);
      const si = (sy * w + sx) * 4;
      const i = (y * w + x) * 4;
      out[i] = data[si];
      out[i + 1] = data[si + 1];
      out[i + 2] = data[si + 2];
      out[i + 3] = data[si + 3];
    }
  }
}

// ---------- TV Jadul (scanline + noise) ----------
function effectTV(data, out, w, h, time) {
  // Copy data dulu
  for (let i = 0; i < data.length; i++) out[i] = data[i];

  // Scanlines
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      out[i] *= 0.65;
      out[i + 1] *= 0.65;
      out[i + 2] *= 0.65;
    }
  }

  // Noise acak
  for (let i = 0; i < data.length; i += 4) {
    if (Math.random() < 0.03) {
      const n = Math.random() * 40 - 20;
      out[i] = clamp(out[i] + n, 0, 255);
      out[i + 1] = clamp(out[i + 1] + n, 0, 255);
      out[i + 2] = clamp(out[i + 2] + n, 0, 255);
    }
  }
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}
