# MathKing: kontrak kerja agen

Sumber kebenaran tunggal. `CLAUDE.md` hanya menunjuk ke sini. Rencana dan riwayat ada di `ROADMAP.md`.

## Status terkini (per 2027-01-02)
- Rilis terakhir: cache `mathking-v38` (nomor asli selalu di `pwa/versi.json`). Label milestone di ROADMAP (v50, v51) bukan nomor cache.
- 237 materi: SD 31, SMP 21, SMA 33, Olimpiade 18, Kalkulus 102, Matematika Diskrit 25, Trik 7.
- PWA tanpa backend, vanilla JS/CSS/HTML, KaTeX. Live: https://tsuryuuu.github.io/MathKing/
- `src/` (modular) dirakit `python3 build.py` menjadi `dist/` (tidak ikut git); diuji oleh `tes/`.

## Aturan mutlak
1. Kunci `localStorage` tetap `kalkulus-tanpa-batas.v1`; data lama harus terbaca dan data rusak tidak boleh membuat aplikasi gagal.
2. Setiap rilis yang mengubah aplikasi menaikkan versi cache. `build.py` yang menaikkan; jangan edit `sw.js` hasil rakitan. Commit `pwa/versi.json`. Perubahan dokumen saja tidak menaikkan versi.
3. Desain *Academic Precision*: tanpa gradasi ungu/neon atau glassmorphism berat. Layar 360-375 px tidak boleh bergeser ke samping.
4. Generator soal baru: kunci diverifikasi dengan cara kedua, tepat satu jawaban benar, pembahasan untuk tiap pilihan. Soal konsep diberi label jujur.
5. Terima input kosong dan angka gaya Indonesia (`1.050`, `2,5`). Fitur lama dan progres siswa tetap jalan.
6. Edit hanya `src/` (bukan `dist/`). Berkas baru di `src/` didaftarkan di `src/urutan.json`.
7. Tanpa API key atau kredensial di kode, tanpa server font luar, tanpa data pribadi orang lain (silabus cukup kode mata kuliah).
8. `LICENSE` (Apache-2.0) dan `NOTICE` jangan diubah tanpa diminta.

## Siklus kerja tertutup
1. Baca `AGENTS.md` dan `ROADMAP.md`.
2. Jelaskan rencana 2-3 poin, lalu edit `src/` (tambah tes untuk perilaku baru).
3. Untuk perubahan aplikasi, paksa versi naik tepat satu dari `HEAD`, lalu rakit dan uji:
   ```bash
   git show HEAD:pwa/versi.json > pwa/versi.json && sed -i 's/"sidik": "[^"]*"/"sidik": ""/' pwa/versi.json
   npm test   # build.py + semua tes/; beberapa menit; perbaiki sampai lulus semua
   ```
4. Bila `dist/app.html` berubah, perbarui Artifact MathKing. Permintaan dari komentar Artifact juga lewat `src/`.
5. Perbarui progres di `ROADMAP.md` (dan bagian Status di atas bila berubah).
6. `git status`, `git add .`, `git commit -m "<tipe>: <deskripsi singkat bahasa Indonesia>"`, `git push origin main` (tanpa minta izin ulang).
7. Laporkan ringkasan, versi cache, hash commit, dan 2-3 "Next Vibe". Bahasa Indonesia santai.

## Baca hanya saat perlu
| Kebutuhan | Buka |
| --- | --- |
| Urutan rakit | `src/urutan.json` |
| Pembagian paket per jenjang | `PAKET` di `build.py` (kode lintas jenjang harus di inti; dijaga `tes/paket.js`) |
| Mesin soal (`KC.register`, validasi) | `src/js/inti/006_problem.js` |
| Simpanan, cadangan, gabung dua tab | `src/js/ui/109_ui1.js`, `112_fitur.js`, `130_gabung.js` |
| Urutan lapisan render | `src/js/ui/136_render.js` (modul baru menambah kait di `U.kait`, jangan membungkus `U.render`) |
| Token warna dan komponen | `src/css/app.css` |
| Cara pasang dan struktur folder | `README.md` |
