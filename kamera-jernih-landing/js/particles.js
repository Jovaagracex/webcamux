// ==================== PARTIKEL CANVAS (SALJU / KONFETI / BINTANG / HATI) ====================

export const initParticles = () => {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let type = 'snow'; // snow | confetti | stars | hearts
  let animId;

  const resize = () => {
    width = canvas.width = canvas.parentElement.clientWidth;
    height = canvas.height = canvas.parentElement.clientHeight;
  };
  window.addEventListener('resize', resize);
  resize();

  const random = (min, max) => Math.random() * (max - min) + min;

  const createParticle = () => ({
    x: random(0, width),
    y: random(-height, 0),
    vx: random(-0.5, 0.5),
    vy: random(0.5, 1.5),
    size: random(1, 3),
    angle: random(0, Math.PI * 2),
    vAngle: random(-0.02, 0.02),
    color: type === 'confetti' ? `hsl(${random(0, 360)}, 100%, 50%)` : 'rgba(255,255,255,0.6)',
    shape: type === 'hearts' ? 'heart' : type === 'stars' ? 'star' : 'circle',
  });

  for (let i = 0; i < 60; i++) particles.push(createParticle());

  const drawHeart = (x, y, size) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - size, y, x - size, y + size, x, y + size * 1.3);
    ctx.bezierCurveTo(x + size, y + size, x + size, y, x, y);
    ctx.closePath();
  };

  const drawStar = (x, y, size) => {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(
        x + Math.cos((18 + i * 72) * Math.PI / 180) * size,
        y - Math.sin((18 + i * 72) * Math.PI / 180) * size
      );
      ctx.lineTo(
        x + Math.cos((54 + i * 72) * Math.PI / 180) * (size * 0.5),
        y - Math.sin((54 + i * 72) * Math.PI / 180) * (size * 0.5)
      );
    }
    ctx.closePath();
  };

  const update = () => {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.vAngle;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();

      if (p.shape === 'circle') {
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      } else if (p.shape === 'heart') {
        drawHeart(0, 0, p.size);
        ctx.fill();
        ctx.restore();
        return;
      } else if (p.shape === 'star') {
        drawStar(0, 0, p.size);
        ctx.fill();
        ctx.restore();
        return;
      }
      ctx.fill();
      ctx.restore();

      if (p.y > height) {
        p.y = random(-20, -5);
        p.x = random(0, width);
      }
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
    });

    animId = requestAnimationFrame(update);
  };

  update();

  // Expose type switcher
  window.setParticleType = (t) => {
    type = t;
    particles = [];
    for (let i = 0; i < 60; i++) particles.push(createParticle());
  };

  return () => {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
  };
};
