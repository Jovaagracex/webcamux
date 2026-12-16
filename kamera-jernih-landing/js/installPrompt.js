// ==================== TOMBOL INSTAL PWA ====================

let deferredPrompt = null;

export function initInstallPrompt() {
  const btnInstall = document.getElementById('btnInstall');
  const iosHint = document.getElementById('iosHint');
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

  // Jika sudah terinstall, sembunyikan tombol
  if (isStandalone) {
    if (btnInstall) btnInstall.classList.add('hidden');
    if (iosHint) iosHint.classList.add('hidden');
    return;
  }

  // Deteksi iOS Safari
  if (isIOS && !isStandalone) {
    if (iosHint) iosHint.classList.remove('hidden');
    if (btnInstall) btnInstall.classList.add('hidden');
    return;
  }

  // Android / desktop Chrome beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (btnInstall) btnInstall.classList.remove('hidden');
  });

  if (btnInstall) {
    btnInstall.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        btnInstall.classList.add('hidden');
      }
      deferredPrompt = null;
    });
  }
}
