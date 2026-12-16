// ==================== PARALLAX & TILT 3D POLAROID ====================

export const initParallax = () => {
  const polaroids = document.querySelectorAll('.polaroid');
  if (!polaroids.length) return;

  const handleMove = (e) => {
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;

    polaroids.forEach((p) => {
      const offsetX = (x - 0.5) * 20;
      const offsetY = (y - 0.5) * 20;
      p.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${parseFloat(p.style.getPropertyValue('--rot') || 0)}deg)`;
    });
  };

  window.addEventListener('mousemove', debounce(handleMove, 16));

  // Reset on leave
  window.addEventListener('mouseleave', () => {
    polaroids.forEach((p) => {
      p.style.transform = `translate(0, 0) rotate(${parseFloat(p.style.getPropertyValue('--rot') || 0)}deg)`;
    });
  });
};

const debounce = (fn, wait) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
};
