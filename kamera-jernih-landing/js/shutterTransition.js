// ==================== ANIMASI SHUTTER KE APP.HTML ====================

export const initShutterTransition = () => {
  const btn = document.getElementById('btnCta');
  const btnFinal = document.querySelector('.btn-cta-final');
  if (!btn && !btnFinal) return;

  const trigger = (targetUrl) => {
    const shutter = document.createElement('div');
    shutter.style.position = 'fixed';
    shutter.style.inset = '0';
    shutter.style.background = '#000';
    shutter.style.zIndex = '9999';
    shutter.style.transform = 'scaleY(0)';
    shutter.style.transformOrigin = 'top';
    shutter.style.transition = 'transform 0.4s ease';
    document.body.appendChild(shutter);

    requestAnimationFrame(() => {
      shutter.style.transform = 'scaleY(1)';
    });

    setTimeout(() => {
      window.location.href = targetUrl;
    }, 400);
  };

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    trigger('/app.html');
  });

  btnFinal.addEventListener('click', (e) => {
    e.preventDefault();
    trigger('/app.html');
  });
};
