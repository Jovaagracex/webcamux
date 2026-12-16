// ==================== RENDER CARA KERJA ====================

const steps = [
  {
    number: '1',
    title: 'Izinkan Kamera',
    desc: 'Klik tombol mulai dan berikan izin akses kamera di browser.',
  },
  {
    number: '2',
    title: 'Pilih Efek',
    desc: 'Pilih lebih dari 80 efek untuk foto selfie Anda.',
  },
  {
    number: '3',
    title: 'Ambil & Unduh',
    desc: 'Tekan shutter, lalu unduh hasil foto langsung.',
  },
];

export const renderSteps = () => {
  const grid = document.getElementById('stepsGrid');
  if (!grid) return;
  grid.innerHTML = steps.map((s) => `
    <div class="step-card section-reveal">
      <div class="step-number">${s.number}</div>
      <h3>${s.title}</h3>
      <p>${s.desc}</p>
    </div>
  `).join('');
};
