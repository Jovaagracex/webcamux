// ==================== BINGKAI FOTO ====================
// Bingkai yang diterapkan saat foto diambil (burned into canvas).

const FRAMES = [
  { id: 'none', label: 'Tanpa' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'film', label: 'Film Strip' },
  { id: 'neon', label: 'Neon' },
  { id: 'bunga', label: 'Bunga' },
  { id: 'thin', label: 'Tipis Putih' },
];

export function initFrames(state) {
  const grid = document.getElementById('frameGrid');
  if (!grid) return;
  grid.innerHTML = '';
  FRAMES.forEach((f) => {
    const b = document.createElement('button');
    b.className = 'btn compact ghost' + (state.decor.frame === f.id ? ' active' : '');
    b.textContent = f.label;
    b.setAttribute('aria-label', 'Pilih bingkai ' + f.label);
    b.addEventListener('click', () => {
      state.decor.frame = f.id;
      document.querySelectorAll('#frameGrid .btn').forEach((bb) => {
        bb.classList.toggle('active', bb.textContent === f.label);
      });
    });
    grid.appendChild(b);
  });
}

export function drawFrame(ctx, w, h, frameId) {
  ctx.save();
  if (frameId === 'polaroid') {
    ctx.fillStyle = '#fff';
    const bw = Math.max(20, Math.round(w * 0.03));
    ctx.fillRect(0, 0, w, bw);
    ctx.fillRect(0, 0, bw, h);
    ctx.fillRect(w - bw, 0, bw, h);
    ctx.fillRect(0, h - bw * 2, w, bw * 2);
  } else if (frameId === 'film') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < w; i += 60) {
      ctx.fillRect(i, 12, 18, 8);
      ctx.fillRect(i, h - 20, 18, 8);
    }
  } else if (frameId === 'neon') {
    ctx.shadowColor = 'rgba(34,211,238,0.7)';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.shadowColor = 'rgba(244,114,182,0.6)';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.shadowBlur = 0;
  } else if (frameId === 'bunga') {
    ctx.fillStyle = 'rgba(244,114,182,0.25)';
    for (let i = 0; i < Math.min(w, h) / 40; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 30 + Math.random() * 40, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (frameId === 'thin') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, w - 16, h - 16);
  }
  ctx.restore();
}

export function getFrameLabel(frameId) {
  const f = FRAMES.find((x) => x.id === frameId);
  return f ? f.label : 'Tanpa';
}
