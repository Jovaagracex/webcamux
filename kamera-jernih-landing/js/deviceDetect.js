// ==================== DETEKSI PERANGKAT & KEMAMPUAN ====================

export const device = {
  isMobile: false,
  isTablet: false,
  isDesktop: false,
  isIOS: false,
  isAndroid: false,
  isSafari: false,
  isChrome: false,
  hasTouch: false,
  hasMultipleCameras: false,
  hardwareConcurrency: navigator.hardwareConcurrency || 4,
  deviceMemory: navigator.deviceMemory || 4,
  fps: 60,
  performanceMode: 'normal', // normal | hemat
  orientation: window.matchMedia('(orientation: portrait)').matches ? 'portrait' : 'landscape',
};

export function initDeviceDetect() {
  const ua = navigator.userAgent;

  device.isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  device.isAndroid = /Android/.test(ua);
  device.isSafari = /Safari/.test(ua) && !/Chrome/.test(ua);
  device.isChrome = /Chrome/.test(ua);
  device.hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;

  // Deteksi tablet vs mobile vs desktop
  if (device.isIOS && navigator.maxTouchPoints > 0 && screen.width > 768) {
    device.isTablet = true;
  } else if (device.isAndroid && screen.width > 768) {
    device.isTablet = true;
  } else if (screen.width <= 768 && device.hasTouch) {
    device.isMobile = true;
  } else {
    device.isDesktop = true;
  }

  // Orientasi
  const orientationMedia = window.matchMedia('(orientation: landscape)');
  device.orientation = orientationMedia.matches ? 'landscape' : 'portrait';
  orientationMedia.addEventListener('change', (e) => {
    device.orientation = e.matches ? 'landscape' : 'portrait';
    document.body.setAttribute('data-orientation', device.orientation);
  });
  document.body.setAttribute('data-orientation', device.orientation);

  // Deteksi performa perangkat
  if (device.hardwareConcurrency <= 4 || device.deviceMemory <= 4 || device.isMobile) {
    device.performanceMode = 'hemat';
  }

  // Deteksi multiple kamera
  if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
    navigator.mediaDevices.enumerateDevices().then((devs) => {
      const videoInputs = devs.filter((d) => d.kind === 'videoinput');
      device.hasMultipleCameras = videoInputs.length > 1;
    }).catch(() => {});
  }

  // Expose ke window untuk modul lain
  window.device = device;
  return device;
}

export function getDevice() {
  return device;
}

export function isLowEnd() {
  return device.performanceMode === 'hemat' || device.isMobile;
}
