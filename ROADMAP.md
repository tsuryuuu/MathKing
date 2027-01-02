# MathKing: peta jalan

Label milestone (v50, v51, v52+) adalah nama tahap, bukan nomor cache. Aturan kerja ada di `AGENTS.md`.

## Prioritas sekarang
- [ ] Uji di Safari/WebKit asli. Mesin uji otomatis hanya punya Chromium (unduhan WebKit diblokir jaringan sesi); yang ada baru audit fitur dan uji di HP pemilik (2026-12-30).
- [ ] Tandai silabus untuk `dk-automata`, `dk-peluang`, dan tiga materi `mul-*` bila silabus kuliahnya memang memuatnya (judul pertemuan sekarang tidak menyebutnya).

## Milestone v50: Smart Daily Coach & Data Safety (selesai)
- [x] Kartu "Hari Ini Ngapain?" di Statistik dan ringkasannya di Belajar (`132_harian.js`).
- [x] Target harian (bawaan 10) sebagai patokan streak; riwayat sebelumnya tetap dihitung.
- [x] Pengingat menyalin cadangan tiap 25 soal baru.
- [x] Pratinjau angka ribuan jalur Universitas (`1.050`).

## Milestone v51: Kedalaman soal & visualisasi (selesai)
- [x] Variasi 15 generator kalkulus yang paling cepat berulang (`066_gen_zvar6.js`, `tes/fase9.js`).
- [x] Variasi tahap dua: 15 level pada 12 topik (`066_gen_zvar7.js`). Yang paling tipis tersisa 10 ragam.
- [x] Tes Penempatan (`133_tes.js`).
- [x] Grafik dan slider: "Coba geser" di 12 materi Limit dan 9 materi Deret (`134_jelajah.js`, `tes/fase11.js`), slider di pembahasan soal Limit.
- [ ] Soal latihan Deret belum punya grafik.

## Milestone v52+: Ekspansi akademik & komersialisasi (belum dimulai)
- [ ] Pindah data lewat QR atau link singkat (perlu diputuskan: tanpa server atau tidak).
- [ ] Jalur kuliah Aljabar Linear.
- [ ] Jalur kuliah Statistika Universitas.
- [ ] Jalur kuliah Metode Numerik.
- [ ] Jalur tes masuk: SNBT dan TIU CPNS (cek kisi-kisi resmi tahun berjalan dulu).
- [ ] Multi-tema / white-label B2B (sekarang baru terang dan gelap).

## Sudah selesai setelah v51
- [x] Nama berkas unduhan memuat cap waktu (`mathking-cadangan-2027-01-02_203145.json`), berkas memuat `dibuat`, dan dialog impor menampilkan kapan berkas dibuat serta latihan terakhir di kedua sisi.
- [x] Silabus: `dk-poset` (pertemuan 5) dan `dk-warna` (pertemuan 15) bertanda. Dari 15 materi pelengkap hanya dua ini yang jelas cocok dengan judul pertemuan; materi sekolah dan Olimpiade memang di luar silabus kuliah.
- [x] Browser tanpa regex lookbehind (di bawah Safari/iOS 16.4) melihat pesan perbarui, bukan halaman kosong (`tes/fase27.js`).
- [x] `NOTICE` memuat rujukan ke `aset/lisensi/KaTeX.txt` (atas permintaan).
- [x] Lisensi: teks MIT KaTeX dan OFL font KaTeX ada di `aset/lisensi/`, ikut ke `dist/lisensi/` dan tertanam di aplikasi (tombol "Lisensi komponen").
- [x] Ekspor/impor cadangan `.json`: unduh berkas, impor berkas atau teks, dialog pratinjau isi (soal, topik, jadwal ujian, tes) dengan konfirmasi, pemeriksaan skema ketat plus sidik pemeriksa, penerapan semua-atau-tidak (`tes/fase26.js`). Sekaligus menutup galat lama: catatan salah bertopik tak dikenal membuat pemulihan berhenti di tengah.
- [x] Perbaikan: tanggal UTS/UAS dan hasil Tes Penempatan tidak lagi terhapus saat ganti materi, level, atau mode. `savePrefs` kini menggabung; hasil tes ikut cadangan dan dipilih berdasar waktu terbaru saat dua tab bertabrakan (`tes/fase25.js`). Data yang sudah terlanjur hilang harus diisi ulang.
- [x] Dokumentasi teknis dipindah ke `docs/` (`ARSITEKTUR.md`, `skills/MATH_AUDIT.md`, `skills/UI_PRECISION.md`).
- [x] Buku Salah mengulang soal sebentuk, menampilkan soal terakhir dan alasan salah.
- [x] Grafik turunan (dasar, implisit, parametrik), slider polar, metode Euler, medan vektor.
- [x] Rekap mingguan per topik dan sesi "Latih semua".
- [x] Sub-materi SD sampai kalkulus dan Diskrit dilengkapi, termasuk 15 materi dari perbandingan kurikulum luar (`tes/fase24.js`).
- [x] Tanda silabus Kalkulus (TIF-6012) dan Matematika Diskrit (TIF-6018), ujian per bab, riwayat nilai.
- [x] Kartu "Siap UTS/UAS?", rangkuman cetak, jadwal `.ics`, latihan campuran.
- [x] README bergambar, banner pratinjau repo, lisensi Apache-2.0.

Riwayat rinci (termasuk hasil audit v48) ada di git: `git show 08953bd:CLAUDE.md`.
