# Kamera Jernih

Aplikasi kamera berbasis browser (single-page, tanpa framework) dengan foto jernih, efek real-time, stiker, frame, teks, galeri IndexedDB, dan dukungan PWA.

## Fitur Utama

- Akses webcam lewat `getUserMedia` dengan resolusi hingga 3840×2160 dan fallback bertahap
- Dropdown kamera dan tombol balik depan/belakang
- Info resolusi dan FPS aktif
- Canvas dengan `devicePixelRatio` untuk layar retina
- `imageSmoothingEnabled` dan `imageSmoothingQuality = "high"`
- Foto PNG kualitas penuh, JPG (0.95), dan WebP
- Tombol cermin (mirror) default aktif untuk kamera depan
- Zoom digital dan fokus tap-to-focus (bila didukung)
- Timer hitung mundur (Off, 3s, 5s, 10s) dengan animasi layar
- Efek flash dan suara shutter (Web Audio API)
- Mode burst 4 foto (strip photobooth) dan kolase 2×2
- Rekam video singkat (MediaRecorder, unduh WebM/MP4)
- 22 efek real-time (filter warna + piksel + distorsi)
- Slider kecerahan, kontras, saturasi, hue, blur, ketajaman
- Stack efek dengan urutan yang bisa diubah
- Stiker emoji, bingkai, dan teks tambahan
- Watermark opsional
- Galeri IndexedDB (tidak hilang saat refresh), lightbox, unduh, bagikan (Web Share API), unduh semua ZIP, hapus semua
- Tema gelap/terang, glassmorphism, layar penuh
- Shortcut Spasi/Enter untuk ambil foto
- PWA: manifest.json dan service worker untuk install & offline
- Semua pemrosesan di perangkat pengguna, tidak ada upload ke server

## Struktur Folder

```
kamera-jernih/
├── index.html
├── manifest.json
├── service-worker.js
├── README.md
├── css/
│   ├── variables.css
│   ├── reset.css
│   ├── layout.css
│   ├── camera.css
│   ├── controls.css
│   ├── gallery.css
│   ├── animations.css
│   └── themes.css
├── js/
│   ├── main.js
│   ├── camera.js
│   ├── renderer.js
│   ├── capture.js
│   ├── gallery.js
│   ├── storage.js
│   ├── ui.js
│   ├── sound.js
│   ├── errors.js
│   ├── utils.js
│   ├── stickers.js
│   ├── frames.js
│   ├── textOverlay.js
│   ├── decor.js
│   └── effects/
│       ├── index.js
│       ├── colorFilters.js
│       ├── pixelEffects.js
│       ├── distortEffects.js
│       └── shaders.js
└── assets/
    ├── icons/
    ├── frames/
    ├── sounds/
    └── fonts/
```

## Cara Menjalankan di Lokal

Akses webcam membutuhkan **localhost atau HTTPS**. Jalankan lewat server lokal:

### npx serve (direkomendasikan)
```bash
npx serve .
```
Buka `http://localhost:3000`

### VS Code Live Server
Buka folder `kamera-jernih` di VS Code, klik "Go Live".

### Python
```bash
python -m http.server 8000
```
Buka `http://localhost:8000`

> Jangan buka `index.html` langsung lewat `file://`, karena izin kamera tidak akan diberikan.

## Cara Deploy Gratis

### Netlify Drop
1. Buka [netlify.com/drop](https://app.netlify.com/drop)
2. Seret folder `kamera-jernih` ke layar
3. Selesai, akan mendapat URL HTTPS otomatis

### Vercel
1. Unggah ke GitHub atau lewat [vercel.com](https://vercel.com)
2. Import project dan deploy
3. Akan mendapat URL HTTPS otomatis

### GitHub Pages
1. Buat repo di GitHub, unggah semua file
2. Masuk ke Settings → Pages
3. Pilih sumber branch (misalnya `main`) dan folder `/root`
4. Selesai, akan tersedia di `https://<user>.github.io/<repo>/`

## 5 Ide Pengembangan Lanjutan

1. **Face Filter dengan MediaPipe Face Mesh** — pasang stiker yang menempel pada wajah (topi, kacamata, higienis) secara real-time.
2. **MediaPipe Selfie Segmentation** — ganti latar belakang kamera dengan gambar atau blur asli.
3. **Edit Foto Setelah Diambil** — crop, putar, filter tambahan, dan simpan versi hasil edit ke galeri.
4. **Sinkronisasi Cloud** — gabungkan dengan Firebase/Supabase agar galeri tersinkron antar perangkat.
5. **Timelapse / Stop Motion** — ambil foto setiap X detik otomatis, lalu gabung jadi video atau GIF.

## Privasi

Semua pemrosesan foto dan video terjadi di perangkat pengguna (client-side). Tidak ada file yang diunggah ke server apapun.

## Lisensi

Gratis untuk digunakan dan dikembangkan.
