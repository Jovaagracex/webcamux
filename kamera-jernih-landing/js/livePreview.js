// ==================== PRATINJAU LIVE KAMERA ====================

export const initLivePreview = () => {
  const video = document.getElementById('liveVideo');
  const canvas = document.getElementById('liveCanvas');
  const btnCam = document.getElementById('liveBtnCam');
  const btnText = document.getElementById('liveBtnCamText');
  const overlay = document.querySelector('.live-overlay');
  const effectBtns = document.querySelectorAll('.live-btn-effect');
  const ctx = canvas.getContext('2d');

  let stream = null;
  let animId = null;
  let currentEffect = 'normal';

  const resizeCanvas = () => {
    const wrap = video.parentElement;
    canvas.width = wrap.clientWidth;
    canvas.height = wrap.clientHeight;
  };

  const applyFilter = (effect) => {
    switch (effect) {
      case 'bw': ctx.filter = 'grayscale(100%)'; break;
      case 'sepia': ctx.filter = 'sepia(100%)'; break;
      case 'neon': ctx.filter = 'contrast(2) saturate(1.6)'; break;
      case 'glitch': ctx.filter = 'invert(100%) hue-rotate(90deg) contrast(2)'; break;
      case 'cyberpunk': ctx.filter = 'contrast(1.9) saturate(1.5) hue-rotate(20deg) brightness(1.1)'; break;
      default: ctx.filter = 'none'; break;
    }
  };

  const draw = () => {
    if (video.readyState >= 2) {
      resizeCanvas();
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    }
    animId = requestAnimationFrame(draw);
  };

  const startCamera = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      video.srcObject = stream;
      video.style.display = 'block';
      canvas.style.display = 'none';
      overlay.classList.add('hidden');
      btnText.textContent = 'Kamera Aktif';
      btnCam.style.background = '#22c55e';
      draw();
    } catch (err) {
      alert('Tidak dapat mengakses kamera. Pastikan izin kamera diberikan.');
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    cancelAnimationFrame(animId);
    video.srcObject = null;
    video.style.display = 'none';
    canvas.style.display = 'block';
    canvas.width = 0;
    canvas.height = 0;
    overlay.classList.remove('hidden');
    btnText.textContent = 'Nyalakan Kamera';
    btnCam.style.background = 'var(--brand-red)';
  };

  btnCam.addEventListener('click', () => {
    if (stream) {
      stopCamera();
    } else {
      startCamera();
    }
  });

  effectBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentEffect = btn.dataset.effect;
      effectBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilter(currentEffect);
    });
  });

  window.addEventListener('resize', resizeCanvas);

  return { stopCamera };
};
