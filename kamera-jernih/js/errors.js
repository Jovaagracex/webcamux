// ==================== PESAN ERROR RAMAH ====================
// Menampilkan pesan error yang mudah dipahami pengguna.

export function showError(err) {
  let msg = err.message || 'Terjadi kesalahan yang tidak diketahui.';

  if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
    msg =
      'Izin kamera ditolak. Buka ikon kunci di address bar, izinkan akses kamera, lalu refresh halaman.';
  } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
    msg = 'Kamera tidak ditemukan pada perangkat ini.';
  } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
    msg = 'Kamera sedang digunakan aplikasi lain atau tidak dapat diakses.';
  } else if (err.name === 'OverconstrainedError') {
    msg = 'Kamera tidak mendukung resolusi yang diminta. Coba resolusi lebih rendah.';
  } else if (err.name === 'NotSupportedError') {
    msg = 'Browser Anda tidak mendukung fitur kamera ini.';
  }

  showToast(msg, 'error', 8000);
  console.error(err);
}

export function showToast(msg, type = 'info', ms = 3000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = 'show ' + (type === 'success' ? 'success' : type === 'error' ? 'error' : '');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), ms);
}
