# MathKing

Aplikasi latihan matematika (SD sampai kalkulus) dalam satu file HTML.

## Cara pakai
    python3 build.py      # rakit src/ menjadi dist/app.html dan dist/index.html

Buka `dist/index.html` di browser. Urutan berkas ada di `src/urutan.json`;
berkas baru wajib didaftarkan di sana.

## Tes (butuh Node + Playwright)
    node tes/perilaku.js  # data rusak, keyboard, sesi kuis/maraton, klik acak
    node tes/teks.js      # teks semua soal: rumus rusak, angka janggal
    node tes/layar.js     # semua layar di lebar 375 px

Jalankan `python3 build.py` dulu sebelum tes. Temuan "nol-x-atau-pangkat-1" di
teks.js berasal dari langkah penjelasan yang memang sengaja menulis pangkat 1.
