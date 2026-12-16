// ==================// STIKER EMOJI ==================
// Manajemen stiker emoji yang bisa ditambahkan ke preview dan foto.

const EMOJIS = ['😀','😎','🥳','❤️','🔥','⭐','🎉','🐶','🌈','👑','😍','🤩','🙈','💋','😂','😇','😺','🦄','🌟','💎'];

export function initStickers(state) {
  const grid = document.getElementById('emojiGrid');
  if (!grid) return;
  grid.innerHTML = '';
  EMOJIS.forEach((em) => {
    const b = document.createElement('button');
    b.className = 'btn compact ghost';
    b.textContent = em;
    b.style.fontSize = '22px';
    b.style.padding = '8px';
    b.setAttribute('aria-label', 'Tambah stiker ' + em);
    b.addEventListener('click', () => addSticker(state, em));
    grid.appendChild(b);
  });
}

export function addSticker(state, emoji) {
  const video = document.getElementById('video');
  const w = video.videoWidth || 400;
  const h = video.videoHeight || 300;
  const s = {
    id: 's_' + Date.now(),
    emoji: emoji,
    x: w / 2,
    y: h / 2,
    rot: 0,
    size: state.stickerSize || 48,
  };
  state.decor.stickers.push(s);
}

export function removeSticker(state, id) {
  state.decor.stickers = state.decor.stickers.filter((s) => s.id !== id);
}

export function clearStickers(state) {
  state.decor.stickers = [];
}

export function drawStickers(ctx) {
  state.decor.stickers.forEach((s) => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.font = s.size + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.emoji, 0, 0);
    ctx.restore();
  });
}
