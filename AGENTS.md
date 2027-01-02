# MathKing: kontrak kerja agen

Sumber kebenaran tunggal. `CLAUDE.md` hanya menunjuk ke sini. Rencana dan riwayat ada di `ROADMAP.md`. Aturan teknis rinci ada di `docs/`.

## Status terkini (per 2027-01-02)
- Rilis terakhir: cache `mathking-v42` (nomor asli selalu di `pwa/versi.json`). Label milestone di ROADMAP (v50, v51) bukan nomor cache.
- 237 materi: SD 31, SMP 21, SMA 33, Olimpiade 18, Kalkulus 102, Matematika Diskrit 25, Trik 7.
- PWA tanpa backend, vanilla JS/CSS/HTML, KaTeX. Live: https://tsuryuuu.github.io/MathKing/
- `src/` (modular) dirakit `python3 build.py` menjadi `dist/` (tidak ikut git); diuji oleh `tes/`.

## Aturan mutlak
1. Kunci `localStorage` tetap `kalkulus-tanpa-batas.v1`; data lama harus terbaca dan data rusak tidak boleh membuat aplikasi gagal.
2. Setiap rilis yang mengubah aplikasi menaikkan versi cache. `build.py` yang menaikkan; jangan edit `sw.js` hasil rakitan. Commit `pwa/versi.json`. Perubahan dokumen saja tidak menaikkan versi.
3. Desain *Academic Precision*: tanpa gradasi ungu/neon atau glassmorphism berat. Layar 360-375 px tidak boleh bergeser ke samping.
4. Generator soal baru: kunci diverifikasi dengan cara kedua, tepat satu jawaban benar, pembahasan untuk tiap pilihan. Soal konsep diberi label jujur.
5. Terima input kosong dan angka gaya Indonesia (`1.050`, `2,5`). Fitur lama dan progres siswa tetap jalan. Pengaturan (`prefs`) digabung, tidak pernah diganti utuh, supaya jadwal ujian dan hasil tes tidak hilang.
6. Edit hanya `src/` (bukan `dist/`). Berkas baru di `src/` didaftarkan di `src/urutan.json`.
7. Tanpa API key atau kredensial di kode, tanpa server font luar, tanpa data pribadi orang lain (silabus cukup kode mata kuliah).
8. `LICENSE` (Apache-2.0) dan `NOTICE` jangan diubah tanpa diminta.

## Siklus kerja tertutup (Looping Engineering, 6 fase)
1. **Grounding:** baca `AGENTS.md` dan `ROADMAP.md`. Isi repo mengalahkan ingatan chat dan memori.
2. **Progressive disclosure:** buka dokumen di tabel bawah hanya bila tugas menyentuh areanya.
3. **Clarify & plan:** rencana 2-3 poin; tanyakan dulu bila ada yang ambigu.
4. **Surgical execution:** edit hanya `src/` dan `tes/`. Perbaikan bug wajib test-first: tes gagal di kode lama, lulus setelah perbaikan. Cari akar masalah, bukan tambalan.
5. **Self-verification gate:** untuk perubahan aplikasi, paksa versi naik tepat satu dari `HEAD`, lalu uji sampai hijau semua:
   ```bash
   git show HEAD:pwa/versi.json > pwa/versi.json && sed -i 's/"sidik": "[^"]*"/"sidik": ""/' pwa/versi.json
   npm test   # build.py + semua tes/; beberapa menit
   ```
6. **State sync & push:** perbarui `ROADMAP.md`; `docs/ARSITEKTUR.md` bila struktur modul atau skema `localStorage` berubah; `AGENTS.md` hanya bila aturan main berubah. Lalu `git status`, `git add .`, `git commit -m "<tipe>: <deskripsi bahasa Indonesia>"`, `git push origin main` (tanpa minta izin ulang). Bila `dist/app.html` berubah, perbarui Artifact MathKing (komentar Artifact juga lewat `src/`).

Laporan akhir: ringkasan, bukti tes lulus, versi cache, hash commit, 2-3 "Next Vibe". Bahasa Indonesia santai.

## Baca hanya saat perlu
| Bila tugas menyentuh | Buka |
| --- | --- |
| Struktur modul, skema `localStorage`, alur build | `docs/ARSITEKTUR.md` |
| Generator soal, kunci, pengecoh, pembahasan, format angka | `docs/skills/MATH_AUDIT.md` |
| Tampilan, CSS, komponen, layar HP | `docs/skills/UI_PRECISION.md` |
| Urutan rakit; pembagian paket jenjang | `src/urutan.json`; `PAKET` di `build.py` |
| Urutan lapisan render | `src/js/ui/136_render.js` (tambah kait di `U.kait`, jangan bungkus `U.render`) |
| Cara pasang dan struktur folder | `README.md` |
