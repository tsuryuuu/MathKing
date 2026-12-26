# MathKing: aturan kerja

Aplikasi latihan matematika berbahasa Indonesia. Sumber ada di `src/`, hasil rakitan di `dist/`.

## Aturan auto-push (wajib)

Setiap ada permintaan perubahan, fitur baru, perbaikan bug, atau refactoring, selesaikan
siklus ini sampai tuntas sebelum memberi laporan akhir.

1. **Edit modul terkait**
   - Ubah hanya berkas sumber (`src/`); jangan mengedit `dist/` langsung.
   - Pertahankan struktur modular. Berkas baru di `src/` wajib didaftarkan di `src/urutan.json`.
   - Kunci `localStorage` `kalkulus-tanpa-batas.v1` tidak boleh berubah.
2. **Rakit dan uji**
   - `python3 build.py` (lalu perbarui Artifact MathKing bila `dist/app.html` berubah).
   - `npm test`. Bila ada tes gagal, perbaiki dulu sebelum lanjut.
3. **Commit dan push** ke `tsuryuuu/MathKing`, branch `main`
   - `git status`
   - `git add .`
   - `git commit -m "<tipe>: <deskripsi singkat dan jelas dalam bahasa Indonesia>"`
     (mis. `feat: tambah topik matriks`, `fix: perbaiki tampilan pecahan`, `refactor: pecah modul fitur.js`)
   - `git push origin main`
   - Tidak perlu meminta izin lagi untuk push.
4. **Konfirmasi di akhir jawaban:** hash commit singkat, pesan commit, dan bahwa perubahan
   sudah masuk `main` di GitHub.

## Aturan versi cache PWA (wajib)

Setiap mengubah kode aplikasi, menambah materi, atau memperbaiki bug, sebelum build dan push:

1. Nomor versi cache Service Worker wajib naik (`mathking-v1` → `mathking-v2`, dst.), supaya
   PWA yang sudah terpasang di HP memuat pembaruan tanpa instal ulang.
2. `sw.js` dan `manifest.json` harus ikut terkemas ke hasil build (`dist/`), dan kunci
   `localStorage` `kalkulus-tanpa-batas.v1` tidak boleh berubah.

## Gaya kerja
- Bahasa Indonesia santai; jelaskan rencana 2-3 poin sebelum menulis kode.
- Fitur lama harus tetap jalan; antisipasi input kosong, data rusak, dan jaringan putus.
- Jangan menaruh API key atau kredensial di kode.
