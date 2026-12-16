// ==================== KURSOR KUSTOM (DESKTOP) ====================

export const initCustomCursor = () => {
  const cursor = document.getElementById('customCursor');
  if (!cursor) return;

  const isMobile = window.matchMedia('(pointer: coarse)').matches;
  if (isMobile) {
    cursor.style.display = 'none';
    return;
  }

  window.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });

  // Hover effect on interactive elements
  const interactables = document.querySelectorAll('a, button, .polaroid, .live-btn-effect');
  interactables.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '40px';
      cursor.style.height = '40px';
      cursor.style.backgroundColor = 'rgba(255, 45, 85, 0.2)';
      cursor.style.borderColor = 'transparent';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '20px';
      cursor.style.height = '20px';
      cursor.style.backgroundColor = 'transparent';
      cursor.style.borderColor = 'var(--brand-red)';
    });
  });
};
