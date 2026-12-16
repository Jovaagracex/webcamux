// ==================== GALERI CONTOH & LIGHTBOX ====================

const galleryItems = [
  { caption: 'Neon', color: '#ff2d55' },
  { caption: 'Hitam Putih', color: '#ffffff' },
  { caption: 'Sepia', color: '#d4a373' },
  { caption: 'Cyberpunk', color: '#7c3aed' },
  { caption: 'Glitch', color: '#22d3ee' },
  { caption: 'Vintage', color: '#7c3aed' },
];

export const renderGallery = () => {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  grid.innerHTML = galleryItems.map((item) => `
    <div class="gallery-item" onclick="openLightbox('${item.color}', '${item.caption}')">
      <div class="gallery-img" style="background: linear-gradient(135deg, ${item.color}, #111);"></div>
      <div class="gallery-caption">${item.caption}</div>
    </div>
  `).join('');
};

window.openLightbox = (color, caption) => {
  const lb = document.getElementById('galleryLightbox');
  if (!lb) {
    const box = document.createElement('div');
    box.id = 'galleryLightbox';
    box.className = 'gallery-lightbox';
    box.innerHTML = `
      <button class="lb-close" onclick="closeLightbox()">&times;</button>
      <div class="lb-content"></div>
    `;
    document.body.appendChild(box);
    document.getElementById('galleryLightbox').querySelector('.lb-content').innerHTML = `
      <div style="width:100%;height:100%;background:linear-gradient(135deg,${color},#111);border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;font-weight:700;">${caption}</div>
    `;
    document.getElementById('galleryLightbox').classList.add('open');
  } else {
    lb.querySelector('.lb-content').innerHTML = `
      <div style="width:100%;height:100%;background:linear-gradient(135deg,${color},#111);border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;font-weight:700;">${caption}</div>
    `;
    lb.classList.add('open');
  }
};

window.closeLightbox = () => {
  const lb = document.getElementById('galleryLightbox');
  if (lb) lb.classList.remove('open');
};
