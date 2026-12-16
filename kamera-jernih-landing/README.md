# Kamera Jernih — Landing Page

Landing page modern untuk aplikasi kamera online "Kamera Jernih", terinspirasi dari gaya Webcam Toy tetapi dengan identitas visual sendiri, animasi premium, dan tampilan hidup.

## Fitur Landing Page

- **Navbar tipis** dengan logo wordmark SVG, menu navigasi, toggle tema gelap/terang, dan pilihan bahasa (ID/EN)
- **Hero layar penuh** dengan logo besar, tagline, tombol CTA merah, dan partikel jatuh di canvas
- **Polaroid floating** di kiri-kanan dengan efek tilt 3D mengikuti kursor
- **Marquee efek** yang bergerak otomatis dengan daftar nama efek
- **Pratinjau live kamera** dengan 6 efek contoh yang bisa dicoba langsung
- **Fitur unggulan** dalam grid glassmorphism
- **Cara kerja** dalam 3 langkah beranimasi
- **Galeri contoh** dengan lightbox
- **Testimoni slider**
- **FAQ akordeon**
- **CTA penutup** dengan animasi shutter transisi ke `app.html`
- **Footer** dengan tautan legal, bahasa, dan media sosial
- **Kursor kustom** berbentuk lingkaran lensa (desktop)
- **Tombol magnetik** dan ripple saat diklik
- **Responsif** dari 360px hingga layar lebar

## Struktur File

```
kamera-jernih-landing/
├── index.html                  → halaman landing utama
├── app.html                    → placeholder aplikasi kamera
├── terms.html                  → Syarat Layanan
├── privacy.html                → Kebijakan Privasi
├── 404.html                    → halaman kesalahan
├── manifest.json               → konfigurasi PWA
├── robots.txt                  → instruksi crawler
├── sitemap.xml                 → peta situs untuk SEO
├── README.md
│
├── css/
│   ├── variables.css           → warna, ukuran, radius, bayangan
│   ├── reset.css               → reset dasar
│   ├── typography.css          → font & tipografi
│   ├── layout.css              → tata letak utama
│   ├── navbar.css              → navbar & menu
│   ├── hero.css                → section hero
│   ├── polaroid.css            → gaya foto polaroid
│   ├── marquee.css             → pita efek bergerak
│   ├── live-preview.css        → pratinjau kamera
│   ├── features.css            → kartu fitur
│   ├── steps.css               → cara kerja
│   ├── gallery.css             → galeri & lightbox
│   ├── testimonials.css        → slider testimoni
│   ├── faq.css                 → akordeon FAQ
│   ├── cta.css                 → blok penutup
│   ├── footer.css              → footer
│   ├── popup.css               → panel tepi kiri
│   ├── animations.css          → keyframes & transisi
│   ├── themes.css              → tema gelap/terang
│   └── responsive.css          → breakpoint HP & tablet
│
├── js/
│   ├── main.js                 → titik masuk & orkestrasi
│   ├── navbar.js               → interaksi navbar
│   ├── theme.js                → toggle gelap/terang
│   ├── i18n.js                 → terjemahan ID/EN
│   ├── particles.js            → partikel canvas (salju/konfeti)
│   ├── parallax.js             → tilt 3D polaroid
│   ├── scrollReveal.js         → animasi saat scroll
│   ├── magneticButton.js       → tombol magnetik
│   ├── customCursor.js         → kursor kustom lingkaran
│   ├── marquee.js              → render daftar efek
│   ├── livePreview.js          → kamera pratinjau & efek
│   ├── features.js             → render fitur
│   ├── steps.js                → render cara kerja
│   ├── gallery.js              → render galeri & lightbox
│   ├── testimonials.js         → render testimoni
│   ├── faq.js                  → render FAQ akordeon
│   ├── shutterTransition.js    → animasi shutter ke app.html
│   ├── popup.js                → panel kamera tepi kiri
│   └── utils.js                → fungsi bantu
│
├── data/
│   ├── effects.json            → daftar nama efek
│   ├── features.json           → data fitur
│   ├── faq.json                → data FAQ
│   ├── testimonials.json       → data testimoni
│   └── lang/
│       ├── id.json             → Bahasa Indonesia
│       └── en.json             → Bahasa Inggris
│
└── assets/
    ├── logo/
    │   ├── logo.svg            → wordmark Kamera Jernih
    │   └── favicon.svg         → ikon favicon
    ├── icons/                  → ikon fitur & sosial (SVG)
    ├── polaroids/              → ilustrasi SVG contoh foto
    ├── sounds/                 → suara shutter (opsional)
    └── og-image/               → gambar preview media sosial
```

## Cara Menjalankan di Lokal

Fitur kamera (`getUserMedia`) membutuhkan **localhost atau HTTPS**. Jangan buka `index.html` langsung lewat `file://`.

### Pilihan 1: npx serve (direkomendasikan)
```bash
cd kamera-jernih-landing
npx serve .
```
Buka browser: **`http://localhost:3000`**

### Pilihan 2: VS Code Live Server
1. Buka folder `kamera-jernih-landing` di VS Code.
2. Klik **"Go Live"** di pojok kanan bawah.
3. Browser akan terbuka otomatis di `http://127.0.0.1:5500` (atau port lain).

### Pilihan 3: Python
```bash
cd kamera-jernih-landing
python -m http.server 8000
```
Buka: **`http://localhost:8000`**

## Cara Deploy Gratis

### Netlify Drop
1. Buka [netlify.com/drop](https://app.netlify.com/drop)
2. Seret folder `kamera-jernih-landing` ke layar
3. Selesai — dapat URL HTTPS otomatis

### Vercel
1. Unggah ke GitHub atau lewat [vercel.com](https://vercel.com)
2. Import project dan deploy
3. Dapat URL HTTPS otomatis

### GitHub Pages
1. Buat repo di GitHub, unggah semua file
2. Masuk ke Settings → Pages
3. Pilih sumber branch (misalnya `main`) dan folder `/root`
4. Tersedia di `https://<user>.github.io/<repo>/`

## Teknis Penting

- **ES Modules**: semua file JS dihubungkan lewat `<script type="module">`
- **fetch JSON**: data di `data/lang/*.json` dapat diambil secara async jika diinginkan
- **PWA**: `manifest.json` memungkinkan install ke layar utama (ikons menggunakan SVG data-URI)
- **SEO**: title, meta description, Open Graph, favicon, sitemap.xml, robots.xml
- **Privasi**: semua pemrosesan kamera di sisi klien, tidak ada upload ke server
- **Bahasa**: antarmuka sepenuhnya dalam Bahasa Indonesia, dengan opsi Bahasa Inggris

## 5 Ide Pengembangan Lanjutan

1. **Face Filter dengan MediaPipe Face Mesh** — stiker yang menempel pada wajah secara real-time.
2. **MediaPipe Selfie Segmentation** — ganti latar belakang dengan gambar atau blur asli.
3. **Edit Foto Pasca-Capture** — crop, putar, filter tambahan, simpan hasil edit.
4. **Sinkronisasi Cloud** — Firebase/Supabase agar galeri tersinkron antar perangkat.
5. **Timelapse / Stop Motion** — ambil foto setiap X detik, gabung jadi video atau GIF.

## Lisensi

Gratis untuk digunakan dan dikembangkan.
