// ==================== RENDER FITUR UNGGULAN ====================

const features = [
  {
    icon: `<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    title: 'Resolusi Tinggi',
    desc: 'Hasil foto hingga 4K, jernih di setiap detail.',
  },
  {
    icon: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><path d="M12 1a11 11 0 100 22 11 11 0 000-22zM12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    title: '80+ Efek',
    desc: 'Dari Hitam Putih hingga Cyberpunk dan Glitch.',
  },
  {
    icon: `<svg viewBox="0 0 24 24"><path d="M12 8v4l3 3M6 16h12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    title: 'Timer & Burst',
    desc: 'Hitung mundur dan ambil 4 foto beruntun.',
  },
  {
    icon: `<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    title: 'Strip Photobooth',
    desc: 'Gabungkan foto jadi strip 2×2 lucu.',
  },
  {
    icon: `<svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    title: 'Stiker & Bingkai',
    desc: 'Tambah emoji, teks, dan bingkai polaroid.',
  },
  {
    icon: `<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" fill="none"/></svg>`,
    title: 'Privasi Penuh',
    desc: 'Semua foto di perangkat Anda, tidak diunggah.',
  },
];

export const renderFeatures = () => {
  const grid = document.getElementById('featuresGrid');
  if (!grid) return;
  grid.innerHTML = features.map((f) => `
    <div class="feature-card section-reveal">
      <div class="feature-icon">${f.icon}</div>
      <h3>${f.title}</h3>
      <p>${f.desc}</p>
    </div>
  `).join('');
};
