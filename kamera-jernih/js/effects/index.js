// ==================== REGISTRI EFEK ====================
// Daftar semua efek tersedia dan pengelola stack efek.

export const EFFECTS = [
  // Filter warna (ctx.filter)
  { id: 'normal', label: 'Normal', cat: 'filter', filter: 'none' },
  { id: 'bw', label: 'Hitam Putih', cat: 'filter', filter: 'grayscale(100%)' },
  { id: 'sepia', label: 'Sepia', cat: 'filter', filter: 'sepia(100%)' },
  { id: 'invert', label: 'Invert', cat: 'filter', filter: 'invert(100%)' },
  { id: 'vintage', label: 'Vintage', cat: 'filter', filter: 'sepia(40%) contrast(1.15) brightness(1.05) saturate(0.85)' },
  { id: 'cool', label: 'Cool', cat: 'filter', filter: 'hue-rotate(-18deg) saturate(1.15) brightness(1.03)' },
  { id: 'warm', label: 'Warm', cat: 'filter', filter: 'hue-rotate(18deg) saturate(1.1) brightness(1.02)' },
  { id: 'highcontrast', label: 'Kontras Tinggi', cat: 'filter', filter: 'contrast(1.6) brightness(1.05)' },
  { id: 'fade', label: 'Pudar', cat: 'filter', filter: 'brightness(1.1) contrast(0.85) saturate(0.9)' },
  { id: 'dramatic', label: 'Dramatis', cat: 'filter', filter: 'contrast(1.75) saturate(1.35) brightness(0.95)' },
  { id: 'neon', label: 'Neon', cat: 'filter', filter: 'contrast(2) saturate(1.6)' },
  { id: 'cyberpunk', label: 'Cyberpunk', cat: 'filter', filter: 'contrast(1.9) saturate(1.5) hue-rotate(20deg) brightness(1.1)' },

  // Efek piksel (getImageData / putImageData)
  { id: 'pixel', label: 'Pixel Art', cat: 'pixel' },
  { id: 'glitch', label: 'Glitch RGB', cat: 'pixel' },
  { id: 'mosaic', label: 'Mozaik', cat: 'pixel' },
  { id: 'halftone', label: 'Halftone Komik', cat: 'pixel' },
  { id: 'thermal', label: 'Thermal', cat: 'pixel' },
  { id: 'sketch', label: 'Sketsa Pensil', cat: 'pixel' },
  { id: 'cartoon', label: 'Kartun', cat: 'pixel' },

  // Efek distorsi geometris
  { id: 'kaleido', label: 'Kaleidoskop', cat: 'distort' },
  { id: 'dmirror', label: 'Cermin Ganda', cat: 'distort' },
  { id: 'fisheye', label: 'Fisheye', cat: 'distort' },
  { id: 'concave', label: 'Cekung', cat: 'distort' },
  { id: 'swirl', label: 'Putaran', cat: 'distort' },
  { id: 'ripple', label: 'Riak Air', cat: 'distort' },
  { id: 'tv', label: 'TV Jadul', cat: 'distort' },
];

let effectIntensity = 1;

// Dapatkan efek yang sedang aktif (filter category)
export function getActiveFilterEffects(effects) {
  return effects.filter((e) => EFFECTS.find((x) => x.id === e.id)?.cat === 'filter');
}

// Dapatkan efek piksel yang aktif
export function getActivePixelEffects(effects) {
  return effects.filter((e) => EFFECTS.find((x) => x.id === e.id)?.cat === 'pixel');
}

// Dapatkan efek distorsi yang aktif
export function getActiveDistortEffects(effects) {
  return effects.filter((e) => EFFECTS.find((x) => x.id === e.id)?.cat === 'distort');
}

// Toggle efek dalam stack
export function toggleEffect(effects, id) {
  const idx = effects.findIndex((e) => e.id === id);
  if (idx >= 0) {
    effects.splice(idx, 1);
  } else {
    effects.push({ id, params: {} });
  }
  return effects;
}

// Reset semua efek
export function resetEffects(effects) {
  effects.length = 0;
  return effects;
}

// Set intensitas efek global
export function setEffectIntensity(value) {
  effectIntensity = Math.max(0, Math.min(1, value));
}

export function getEffectIntensity() {
  return effectIntensity;
}

// Dapatkan definisi efek berdasarkan id
export function getEffectDef(id) {
  return EFFECTS.find((e) => e.id === id) || null;
}

export { EFFECTS, effectIntensity, setEffectIntensity };
