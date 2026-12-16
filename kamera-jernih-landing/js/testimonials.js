// ==================== TESTIMONI ====================

const testimonials = [
  {
    stars: '★★★★★',
    text: "Efek-efeknya keren-keren, foto selfie jadi lebih hidup. Sangat direkomendasikan!",
    name: 'Andi Saputra',
    role: 'Content Creator',
  },
  {
    stars: '★★★★☆',
    text: 'Cepat, gratis, dan tidak perlu daftar. Hasil foto jernih banget.',
    name: 'Rina Lestari',
    role: 'Mahasiswa',
  },
  {
    stars: '★★★★★',
    text: 'Mode burst dan strip photobooth bikin acara bareng teman seru!',
    name: 'Budi Wijaya',
    role: 'Fotografer',
  },
];

export const renderTestimonials = () => {
  const slider = document.getElementById('testimonialSlider');
  if (!slider) return;
  slider.innerHTML = testimonials.map((t) => `
    <div class="testimonial-card section-reveal">
      <div class="testimonial-stars">${t.stars}</div>
      <p>"${t.text}"</p>
      <div class="testimonial-author">
        <div class="testimonial-avatar"></div>
        <div>
          ${t.name}<span>${t.role}</span>
        </div>
      </div>
    </div>
  `).join('');
};
