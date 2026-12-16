// ==================== GESTUR SENTUH (Pointer Events) ====================
// Tap-to-focus, pinch-to-zoom, swipe ganti efek, swipe tutup panel, drag stiker.

export function initGestures({ onSwitchEffect, onClosePanel, onTapFocus, onPinchZoom }) {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let isPinching = false;
  let initialDistance = 0;
  let initialScale = 1;

  const getDistance = (t1, t2) => {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Pinch-to-zoom pada pratinjau kamera
  const cameraWrap = document.getElementById('cameraWrap') || document.getElementById('liveCameraWrap');
  if (cameraWrap && onPinchZoom) {
    cameraWrap.style.touchAction = 'none';

    cameraWrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        if (e.touches && e.touches.length === 2) {
          isPinching = true;
          initialDistance = getDistance(e.touches[0], e.touches[1]);
          initialScale = 1;
        } else {
          touchStartX = e.clientX;
          touchStartY = e.clientY;
          touchStartTime = Date.now();
          if (onTapFocus) {
            // Debounce tap untuk focus
            setTimeout(() => {
              if (!isPinching && Date.now() - touchStartTime < 250) {
                onTapFocus({ x: e.offsetX, y: e.offsetY });
              }
            }, 100);
          }
        }
      }
    }, { passive: false });

    window.addEventListener('pointermove', (e) => {
      if (isPinching && e.touches && e.touches.length === 2) {
        const dist = getDistance(e.touches[0], e.touches[1]);
        const scale = dist / initialDistance;
        onPinchZoom(scale);
      }
    }, { passive: false });

    window.addEventListener('pointerup', () => {
      isPinching = false;
    });
  }

  // Swipe kiri/kanan untuk ganti efek (di area kamera)
  let swipeStartX = 0;
  let swipeStartTime = 0;

  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      swipeStartX = e.clientX;
      swipeStartTime = Date.now();
    }
  });

  document.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch' && onSwitchEffect) {
      const dx = e.clientX - swipeStartX;
      const dt = Date.now() - swipeStartTime;
      if (Math.abs(dx) > 60 && dt < 400) {
        if (dx > 0) {
          onSwitchEffect('next');
        } else {
          onSwitchEffect('prev');
        }
      }
    }
  });

  // Swipe ke bawah untuk tutup panel (bottom sheet)
  const panels = document.querySelectorAll('.panel');
  panels.forEach((panel) => {
    let panelStartY = 0;
    panel.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') panelStartY = e.clientY;
    });
    panel.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch' && onClosePanel) {
        const dy = e.clientY - panelStartY;
        if (dy > 80) {
          onClosePanel(panel);
        }
      }
    });
  });

  return { destroy: () => {} };
}
