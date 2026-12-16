// ==================== WEBSHARE API & UNDUH LINTAS PERANGKAT ====================

export async function shareFile(blob, fileName, mimeType) {
  const canShare = navigator.share && navigator.canShare
    ? navigator.canShare({ files: [new File([blob], fileName, { type: mimeType })] })
    : false;

  if (canShare) {
    try {
      await navigator.share({
        files: [new File([blob], fileName, { type: mimeType })],
        title: 'Kamera Jernih',
        text: 'Lihat hasil foto saya dari Kamera Jernih',
      });
      return { success: true, method: 'share' };
    } catch (err) {
      // User batal atau error
      return { success: false, method: 'share', error: err };
    }
  }

  // Fallback: unduh biasa
  downloadBlob(blob, fileName);
  return { success: true, method: 'download' };
}

export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function showIOSDownloadHint() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (!isIOS) return;
  const hint = document.createElement('div');
  hint.className = 'ios-download-hint';
  hint.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
    <span>Tekan lama foto lalu pilih <strong>Simpan ke Foto</strong></span>
  `;
  hint.style.position = 'fixed';
  hint.style.bottom = '20px';
  hint.style.left = '50%';
  hint.style.transform = 'translateX(-50%)';
  hint.style.background = 'rgba(0,0,0,0.8)';
  hint.style.color = '#fff';
  hint.style.padding = '12px 20px';
  hint.style.borderRadius = '30px';
  hint.style.fontSize = '14px';
  hint.style.zIndex = '100';
  hint.style.display = 'flex';
  hint.style.alignItems = 'center';
  hint.style.gap = '10px';
  document.body.appendChild(hint);
  setTimeout(() => hint.remove(), 5000);
}
