// ==================== FILTER WARNA ====================
// Menerapkan efek warna melalui ctx.filter (CSS filter).

export function applyColorFilters(ctx, w, h, state) {
  const a = state.adjustments;

  // Filter dasar dari penyesuaian warna
  let filter = `brightness(${a.bright / 100}) contrast(${a.cont / 100}) saturate(${a.sat / 100}) hue-rotate(${a.hue}deg) blur(${a.blur}px)`;

  // Efek filter tunggal yang aktif (hanya satu filter cat='filter' yang diterapkan)
  const activeFilter = state.effects.find(
    (e) => e.cat === 'filter' || (typeof e === 'string' && isFilterEffect(e))
  );

  // Jika effects berupa objek {id, params}, cari id-nya
  let filterId = null;
  if (activeFilter) {
    filterId = activeFilter.id || activeFilter;
  }

  if (filterId) {
    const def = getFilterDef(filterId);
    if (def && def.filter) {
      filter += ' ' + def.filter;
    }
  }

  ctx.filter = filter;

  // Gambar ulang video dengan filter yang telah ditetapkan
  // ctx.drawImage sudah dipanggil di renderer sebelum fungsi ini,
  // jadi kita perlu menggambar ulang dengan filter.
  // Untuk efisiensi, gambar dari video langsung ke buffer filtered.
}

// Helper: cek apakah id efek adalah filter
function isFilterEffect(id) {
  const filterIds = [
    'normal', 'bw', 'sepia', 'invert', 'vintage', 'cool', 'warm',
    'highcontrast', 'fade', 'dramatic', 'neon', 'cyberpunk',
  ];
  return filterIds.includes(id);
}

// Dapatkan definisi filter
function getFilterDef(id) {
  const filters = {
    normal: { filter: 'none' },
    bw: { filter: 'grayscale(100%)' },
    sepia: { filter: 'sepia(100%)' },
    invert: { filter: 'invert(100%)' },
    vintage: { filter: 'sepia(40%) contrast(1.15) brightness(1.05) saturate(0.85)' },
    cool: { filter: 'hue-rotate(-18deg) saturate(1.15) brightness(1.03)' },
    warm: { filter: 'hue-rotate(18deg) saturate(1.1) brightness(1.02)' },
    highcontrast: { filter: 'contrast(1.6) brightness(1.05)' },
    fade: { filter: 'brightness(1.1) contrast(0.85) saturate(0.9)' },
    dramatic: { filter: 'contrast(1.75) saturate(1.35) brightness(0.95)' },
    neon: { filter: 'contrast(2) saturate(1.6)' },
    cyberpunk: { filter: 'contrast(1.9) saturate(1.5) hue-rotate(20deg) brightness(1.1)' },
  };
  return filters[id] || null;
}

// Terapkan ketajaman (sharpen) sederhana menggunakan konvolusi
export function applySharpen(ctx, w, h, amount) {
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

  // Salin tepi tanpa perubahan
  for (let i = 0; i < data.length; i += 4) {
    out[i + 3] = data[i + 3];
  }

  // Isi interior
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
