# MathKing

Aplikasi latihan matematika (SD sampai kalkulus) dengan dua hasil rakitan:
satu berkas HTML untuk artifact, dan versi web (PWA) yang memuat materi per jenjang.

## Cara pakai
    python3 build.py      # rakit src/ menjadi dist/app.html dan dist/index.html

Buka `dist/index.html` di browser. Urutan berkas ada di `src/urutan.json`;
berkas baru wajib didaftarkan di sana.

## Tes (butuh Node)
    npm install && npx playwright install chromium   # sekali saja
    npm test                                         # rakit + semua tes

- `tes/perilaku.js`: data rusak, keyboard, sesi kuis/maraton, klik acak
- `tes/teks.js`: teks semua soal (rumus rusak, angka janggal)
- `tes/layar.js`: semua layar di lebar 375 px
- `tes/pwa.js`: manifest, service worker, font dan materi saat offline
- `tes/paket.js`: tiap paket jenjang sama dengan versi satu berkas, gagal muat, tombol pasang

- `tes/fase2.js`: keypad matematika, kertas coretan, banner versi baru

- `tes/diskrit.js`: generator Matematika Diskrit (ratusan seed), jalur baru, tampilan 375 px
- `tes/fase3.js`: keypad latihan per langkah, coretan setengah layar, jembatan fondasi
- `tes/fase5.js`: pilih jenjang, simpan offline, slider grafik, tabel kebenaran, peta fondasi

## Offline
Font disimpan lokal (`aset/font/`, lisensi OFL). Materi jenjang tersimpan setelah pernah dibuka;
aplikasi yang sudah dipasang menyimpan semuanya.
Tombol **Simpan semua materi offline** (menu, bagian Pengaturan) mengunduh semuanya sekaligus.

GitHub Actions (`.github/workflows/ci.yml`) menjalankan `npm test` di setiap push.

## GitHub Pages (PWA)
1. Ubah repo menjadi public (akun gratis).
2. Settings → Pages → Source: **GitHub Actions**.
3. Jalankan ulang workflow (tab Actions → Run workflow) atau push sesuatu.

Ikon dibuat oleh `pwa/buat_ikon.js`. Data latihan tersimpan per alamat web; pindahkan
lewat salin cadangan di tab Statistik.
