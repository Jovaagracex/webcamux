// ==================== POPUP KAMERA TPI KIRI ====================

export const initPopup = () => {
  const popup = document.getElementById('sidePopup');
  const btnClose = document.getElementById('popupClose');
  const video = document.getElementById('popupVideo');
  let stream = null;

  // Auto-open popup after 1.5 detik
  const openTimeout = setTimeout(() => {
    popup.classList.add('open');
  }, 1500);

  btnClose.addEventListener('click', () => {
    popup.classList.remove('open');
    stopCamera();
    clearTimeout(openTimeout);
  });

  // Close when clicking outside
  popup.addEventListener('click', (e) => {
    if (e.target === popup) {
      popup.classList.remove('open');
      stopCamera();
    }
  });

  const startCamera = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      video.srcObject = stream;
    } catch (err) {
      // Silent fail for popup preview
      console.debug('Popup kamera tidak dapat diakses:', err.message);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    video.srcObject = null;
  };

  // Start camera when popup opens
  const observer = new MutationObserver(() => {
    if (popup.classList.contains('open') && !stream) {
      startCamera();
    }
  });
  observer.observe(popup, { attributes: true, attributeFilter: ['class'] });
};
