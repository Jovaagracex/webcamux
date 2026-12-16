// ==================== MARQUEE EFEK ====================

export const initMarquee = () => {
  const track = document.getElementById('marqueeTrack');
  const clone = document.getElementById('marqueeTrackClone');
  if (!track || !clone) return;

  const effects = [
    'Normal', 'Hitam Putih', 'Sepia', 'Invert', 'Vintage', 'Cool', 'Warm',
    'Kontras Tinggi', 'Pudar', 'Dramatis', 'Neon', 'Cyberpunk', 'Pixel Art',
    'Glitch RGB', 'Kaleidoskop', 'Thermal', 'Sketsa Pensil', 'Kartun', 'Mozaik',
    'Cermin Ganda', 'Fisheye', 'Cekung', 'Putaran', 'Riak Air', 'TV Jadul', 'Halftone Komik',
  ];

  const render = (target) => {
    target.innerHTML = effects.map((e) => `<span>${e}</span>`).join('');
    // Duplicate for seamless loop
    target.innerHTML += target.innerHTML;
  };

  render(track);
  render(clone);
};
