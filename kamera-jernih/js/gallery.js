// ==================== GALERI & LIGHTBOX ====================
// Render thumbnail, lightbox, unduh, bagikan, unduh semua ZIP, hapus semua.

import { state } from './main.js';
import { idbGetAll, idbDel, idbClear } from './storage.js';
import { blobToBytes, downloadBlob, buildZip } from './utils.js';
import { showToast } from './errors.js';

export function initGallery(state) {
  const btnDlAll = document.getElementById('btnDlAll');
  const btnClearAll = document.getElementById('btnClearAll');
  const lbClose = document.getElementById('lbClose');
  const lightbox = document.getElementById('lightbox');
  const lbWrap = document.getElementById('lbWrap');
  const lbActions = document.getElementById('lbActions');

  if (btnDlAll) {
    btnDlAll.addEventListener('click', async () => {
      const items = await idbGetAll();
      if (items.length === 0) { showToast('Galeri kosong.', 'info'); return; }
      const entries = [];
      let n = 1;
      for (const it of items) {
        const ext = it.format === 'image/jpeg' ? 'jpg' : it.format === 'image/webp' ? 'webp' : it.type === 'video' ? 'mp4' : 'png';
        entries.push({ name: 'kamera-jernih-' + n + '.' + ext, data: await blobToBytes(it.blob) });
        n++;
      }
      const zip = await buildZip(entries);
      downloadBlob(new Blob([zip], { type: 'application/zip' }), 'kamera-jernih-galeri.zip');
      showToast('Unduh semua selesai (ZIP).', 'success', 2000);
    });
  }

  if (btnClearAll) {
    btnClearAll.addEventListener('click', async () => {
      const items = await idbGetAll();
      if (items.length === 0) { showToast('Galeri sudah kosong.', 'info'); return; }
      if (!confirm('Hapus semua foto dan video di galeri? Tidak dapat dibatalkan.')) return;
      await idbClear();
      renderGallery();
      showToast('Semua dihapus.', 'info', 2000);
    });
  }

  if (lbClose) {
    lbClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  }
}

// Render semua thumbnail galeri
export async function renderGallery() {
  try {
    const items = await idbGetAll();
    const grid = document.getElementById('galleryGrid');
    const empty = document.getElementById('galleryEmpty');
    if (!grid) return;
    grid.innerHTML = '';
    if (items.length === 0) {
      if (empty) empty.classList.remove('hidden');
      return;
    }
    if (empty) empty.classList.add('hidden');

    items.forEach((it) => {
      const div = document.createElement('div');
      div.className = 'gallery-thumb';
      div.setAttribute('role', 'button');
      div.tabIndex = 0;
      div.aria-label = 'Preview ' + it.type + ' ' + new Date(it.ts).toLocaleString('id-ID');

      let url = it.url;
      if (!url || url.indexOf('blob:') !== 0) {
        url = URL.createObjectURL(it.blob);
        it.url = url;
      }

      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      div.appendChild(img);

      const cap = document.createElement('div');
      cap.className = 'cap';
      cap.textContent = (it.type === 'video' ? '🎬 ' : '📷 ') + formatTs(it.ts) + ' • ' + (it.format || '').split('/')[1].toUpperCase();
      div.appendChild(cap);

      div.addEventListener('click', () => openLightbox(it));
      div.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openLightbox(it); });
      grid.appendChild(div);
    });
  } catch (e) {
    console.error('Gagal render galeri:', e);
  }
}

function formatTs(ts) {
  return new Date(ts).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Buka lightbox untuk item yang dipilih
export function openLightbox(item) {
  const lightbox = document.getElementById('lightbox');
  const lbWrap = document.getElementById('lbWrap');
  const lbActions = document.getElementById('lbActions');
  if (!lightbox || !lbWrap || !lbActions) return;

  let url = item.url;
  if (!url || url.indexOf('blob:') !== 0) {
    url = URL.createObjectURL(item.blob);
    item.url = url;
  }

  lbWrap.innerHTML = '';
  if (item.type === 'video') {
    const vid = document.createElement('video');
    vid.controls = true;
    vid.src = url;
    vid.style.maxWidth = '100%';
    vid.style.maxHeight = '78vh';
    vid.style.borderRadius = '12px';
    lbWrap.appendChild(vid);
  } else {
    const img = document.createElement('img');
    img.src = url;
    lbWrap.appendChild(img);
  }

  lbActions.innerHTML = '';

  const dl = document.createElement('button');
  dl.className = 'btn primary';
  dl.textContent = 'Unduh';
  dl.addEventListener('click', () => {
    const ext = item.format === 'image/jpeg' ? 'jpg' : item.format === 'image/webp' ? 'webp' : item.type === 'video' ? 'mp4' : 'png';
    downloadBlob(item.blob, 'kamera-jernih-' + Date.now() + '.' + ext);
  });
  lbActions.appendChild(dl);

  if (navigator.share) {
    const sh = document.createElement('button');
    sh.className = 'btn';
    sh.textContent = 'Bagikan';
    sh.addEventListener('click', async () => {
      try {
        const ext = item.format === 'image/jpeg' ? 'jpg' : item.format === 'image/webp' ? 'webp' : item.type === 'video' ? 'mp4' : 'png';
        await navigator.share({ files: [new File([item.blob], 'kamera-jernih.' + ext, { type: item.format || 'image/png' })] });
      } catch (e) {
        showToast('Bagikan dibatalkan atau tidak didukung.', 'info');
      }
    });
    lbActions.appendChild(sh);
  }

  const del = document.createElement('button');
  del.className = 'btn danger';
  del.textContent = 'Hapus';
  del.addEventListener('click', () => {
    if (confirm('Hapus foto/video ini dari galeri?')) {
      idbDel(item.id).then(() => {
        if (item.url) URL.revokeObjectURL(item.url);
        renderGallery();
        closeLightbox();
        showToast('Dihapus.', 'info', 2000);
      });
    }
  });
  lbActions.appendChild(del);

  lightbox.classList.add('open');
}

export function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbWrap = document.getElementById('lbWrap');
  const lbActions = document.getElementById('lbActions');
  if (lightbox) lightbox.classList.remove('open');
  if (lbWrap) lbWrap.innerHTML = '';
  if (lbActions) lbActions.innerHTML = '';
}
