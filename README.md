<p align="center">
  <img src="pwa/ikon-192.png" width="96" height="96" alt="Ikon MathKing">
</p>

<h1 align="center">MathKing</h1>

<p align="center">
  Latihan matematika berbahasa Indonesia, dari SD sampai kuliah.<br>
  Soal dibuat acak tanpa habis, dan setiap pilihan jawaban punya pembahasan.
</p>

<p align="center">
  <a href="https://tsuryuuu.github.io/MathKing/"><b>Buka aplikasinya</b></a>
</p>

<p align="center">
  <a href="https://github.com/tsuryuuu/MathKing/actions/workflows/ci.yml"><img src="https://github.com/tsuryuuu/MathKing/actions/workflows/ci.yml/badge.svg" alt="Status rakit dan uji"></a>
</p>

| Latihan | Materi | Belajar | Hafalan |
| :---: | :---: | :---: | :---: |
| <img src="docs/gambar/latihan.jpg" width="200" alt="Soal turunan dengan lima pilihan jawaban"> | <img src="docs/gambar/materi.jpg" width="200" alt="Kartu kesiapan UTS dan UAS"> | <img src="docs/gambar/belajar.jpg" width="200" alt="Target harian, akurasi, dan peta fondasi"> | <img src="docs/gambar/hafalan.jpg" width="200" alt="Kartu hafalan hukum logika"> |

## Isi aplikasi

- **237 materi** di empat jalur: Sekolah (SD, SMP, SMA), Olimpiade, Universitas (kalkulus), dan Matematika Diskrit.
- **Latihan** pilihan ganda atau ketik jawaban, tiga tingkat kesulitan, mode kuis dan maraton, kertas coretan.
- **Materi** dengan intuisi, rumus, contoh, jebakan umum, dan grafik yang bisa digeser.
- **Hafalan** kartu rumus dan nilai istimewa dengan jadwal ulang otomatis.
- **Persiapan ujian** kuliah: tanda silabus per pertemuan, perkiraan kesiapan UTS/UAS, hitung mundur dengan jatah latihan harian, rangkuman siap cetak (termasuk versi rumus saja), jadwal ke kalender, dan simulasi ujian berwaktu.
- **Catatan belajar**: target harian, streak, rekap mingguan, dan Buku Salah.

## Pasang di HP

Buka [tsuryuuu.github.io/MathKing](https://tsuryuuu.github.io/MathKing/), lalu:

- **Android (Chrome):** menu titik tiga, pilih *Instal aplikasi*.
- **iPhone (Safari):** tombol bagikan, pilih *Tambahkan ke Layar Utama*. Butuh iOS/Safari 16.4 atau lebih baru (browser yang lebih lama melihat pesan pemberitahuan). Sudah dicoba di iPhone pemilik pada 2026-12-30; uji otomatis di repo ini memakai Chromium.

Materi yang sudah pernah dibuka tetap bisa dipakai tanpa internet. Untuk mengunduh semuanya sekaligus,
pakai **Simpan semua materi offline** di menu Pengaturan.

## Data kamu

Semua riwayat latihan tersimpan di perangkatmu sendiri; aplikasi ini tidak memakai akun maupun server data.
Untuk pindah HP, salin teks **Cadangan data** di tab Statistik lalu tempel di perangkat baru.

## Untuk pengembang

Butuh Python 3 dan Node 22.

```bash
python3 build.py                                  # rakit src/ menjadi dist/
npm install && npx playwright install chromium    # sekali saja
npm test                                          # rakit + semua tes
npm run gambar                                    # perbarui gambar README
```

| Folder | Isi |
| --- | --- |
| `src/` | sumber; urutan rakit di `src/urutan.json` (berkas baru wajib didaftarkan) |
| `dist/` | hasil rakitan, jangan diedit: `app.html` (satu berkas) dan `index.html` (PWA) |
| `pwa/` | manifest, service worker, ikon, nomor versi cache |
| `aset/font/` | font lokal berlisensi OFL |
| `aset/lisensi/` | teks lisensi KaTeX (MIT) dan font KaTeX (OFL); ikut ke `dist/lisensi/` dan tertanam di aplikasi |
| `tes/` | tes otomatis di peramban (data rusak, layar 375 px, offline, kunci jawaban) |
| `alat/` | skrip bantu |

Setiap push ke `main` diuji oleh GitHub Actions lalu dipasang ke GitHub Pages.
Aturan kerja lengkap ada di [`CLAUDE.md`](CLAUDE.md).

## Lisensi

[Apache License 2.0](LICENSE), hak cipta 2026-2027 Gao. Komponen pihak ketiga dicantumkan di [`NOTICE`](NOTICE).
