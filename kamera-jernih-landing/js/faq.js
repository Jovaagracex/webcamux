// ==================== FAQ AKORDEON ====================

const faqs = [
  {
    q: 'Apakah foto yang saya ambil diunggah ke server?',
    a: 'Tidak. Semua pemrosesan foto terjadi di perangkat Anda (client-side). Tidak ada data yang dikirim ke mana pun.',
  },
  {
    q: 'Browser apa yang didukung?',
    a: 'Semua browser modern yang mendukung getUserMedia dan ES Modules: Chrome, Edge, Firefox, Safari, dan Opera.',
  },
  {
    q: 'Kenapa kamera tidak menyala?',
    a: 'Pastikan Anda membuka lewat http://localhost atau HTTPS, dan telah memberikan izin kamera di browser.',
  },
  {
    q: 'Apakah Kamera Jernih gratis?',
    a: 'Ya, sepenuhnya gratis. Tidak ada langganan atau biaya tersembunyi.',
  },
];

export const renderFAQ = () => {
  const accordion = document.getElementById('faqAccordion');
  if (!accordion) return;
  accordion.innerHTML = faqs.map((f, i) => `
    <div class="faq-item ${i === 0 ? 'open' : ''}">
      <div class="faq-question" onclick="toggleFAQ(this)">
        ${f.q}
        <svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <div class="faq-answer">${f.a}</div>
    </div>
  `).join('');
};

window.toggleFAQ = (el) => {
  const item = el.parentElement;
  const isOpen = item.classList.toggle('open');
  const answer = item.querySelector('.faq-answer');
  answer.style.maxHeight = isOpen ? '300px' : '0';
};
