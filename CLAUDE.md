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

Permintaan lewat komentar di Artifact juga mengikuti siklus ini: ubah `src/`, jangan mengedit
halaman Artifact langsung (perubahannya akan tertimpa saat Artifact dirakit ulang dari repo).

## Aturan versi cache PWA (wajib)

Setiap mengubah kode aplikasi, menambah materi, atau memperbaiki bug, sebelum build dan push:

1. Nomor versi cache Service Worker wajib naik (`mathking-v1` → `mathking-v2`, dst.), supaya
   PWA yang sudah terpasang di HP memuat pembaruan tanpa instal ulang.
   `build.py` menaikkannya otomatis (dicatat di `pwa/versi.json`); ikutkan berkas itu di commit.
2. `sw.js` dan `manifest.json` harus ikut terkemas ke hasil build (`dist/`), dan kunci
   `localStorage` `kalkulus-tanpa-batas.v1` tidak boleh berubah.

## Struktur versi web
- `dist/app.html` (artifact) tetap satu berkas; `dist/index.html` memuat materi per jenjang dari `dist/paket/`.
- Pembagian paket ada di `PAKET` pada `build.py`. Kode yang dipakai lintas jenjang harus di berkas inti,
  bukan di dalam paket; `tes/paket.js` memeriksa tiap paket berdiri sendiri.
- Font lokal ada di `aset/font/`; jangan menambah tautan ke server font luar.

## Roadmap / Next Update
### FASE 5 (Pemolesan Akhir)
Dikerjakan serentak setelah semua jalur materi lengkap.
- [x] Pilih jenjang saat pertama buka (supaya anak SD tidak ikut mengunduh paket kalkulus).
- [x] Tombol simpan semua materi offline dengan progress bar.
- [x] Peta fondasi visual di tab Belajar (prasyarat tiap materi sampai tingkat SD).

## Roadmap Jangka Panjang (Pasca-v49)
Hasil audit v48 (2026-12-28).

### Selesai di v50 (Smart Daily Coach & Data Safety)
- [x] Kartu "Hari Ini Ngapain?" di Statistik dan ringkasannya di Belajar: latih topik lemah dan ulang kartu jatuh tempo.
- [x] Target Harian (default 10, diatur di kartunya) sebagai patokan streak; riwayat sebelum v50 tetap dihitung.
- [x] Pengingat menyalin cadangan data setiap 25 soal baru (atau bila belum pernah).
- [x] Pratinjau jawaban Universitas/Diskrit menampilkan titik ribuan seperti yang diketik.

### Fokus utama v51
- [x] Tambah variasi soal pada 15 generator kalkulus terparah: tiap level kini minimal 30 soal unik dari 120 seed (bentuk baru di `src/js/kalkulus/066_gen_zvar6.js`, dijaga `tes/fase9.js`).
- [x] Tes Penempatan singkat untuk pengguna baru dari nol (`src/js/ui/133_tes.js`; hasil tidak dicatat ke statistik).
- [x] Variasi tahap dua: 15 level pada 12 topik yang ragamnya di bawah 10 kini minimal 30 dari 120 seed (`src/js/kalkulus/066_gen_zvar7.js`, dijaga `tes/fase9.js`). Sisanya paling tipis 10 ragam.
- [x] Kartu "Coba geser" di 12 materi Limit dan 9 materi Deret (`src/js/ui/134_jelajah.js`, dijaga `tes/fase11.js`). Grafik pembahasan soal latihan Limit sudah punya slider (dekat / makin jauh, dijaga `tes/fase16.js`); soal latihan Deret tidak punya grafik.

### Temuan audit lain (belum dikerjakan)
- [x] Nama kartu hafalan (116 KB) jadi paket malas `src/js/hafal/200_nama.js`; halaman utama 1178 KB → 1063 KB (dijaga `tes/fase12.js`).
- [x] Kunjungan pertama tidak lagi mengunduh `index.html` dan font dua kali (service worker memakai `no-cache`, dijawab 304).
- [x] Urutan lapisan `U.render` dirakit di satu tempat (`src/js/ui/136_render.js`, kait di `U.kait`). Modul baru menambah kait di sana, jangan membungkus `U.render` lagi (dijaga `tes/fase16.js`).
- [x] Soal konsep diberi label jujur ("Soal konsep: kunci dari definisi"), verifikasi yang tadinya cuma teks dijadikan hitungan, dan kunci salah di Galat hampiran deret level sedang diperbaiki (dijaga `tes/fase14.js`).
- [x] Audit kunci vs pembahasan (2026-12-30): tidak ada kunci salah lain yang ditemukan lewat pindaian otomatis + cek sampel; pengecoh mati di Luas permukaan diperbaiki. Beberapa pembahasan limit berhenti di pecahan (mis. 6/2) tanpa hasil akhir.
- [x] Pembahasan limit selalu menyebut hasil akhirnya, dan teks "Idenya/Caranya" mengikuti jenis soal di topik campuran (dijaga `tes/fase15.js`).
- [x] Coretan soal yang belum dijawab bertahan setelah muat ulang (12 jam, kunci terpisah `mathking.coret`); Back Android menutup coretan/laci lewat `CloseWatcher` (dijaga `tes/fase13.js`).
- [x] Pembahasan turunan dasar (soal jalur `G.deriv`) punya grafik dan slider garis singgung; pilihan kembar di akar kompleks diperbaiki; soal limit di titik berhingga memakai slider mendekati titik (`tes/fase16.js`, `tes/fase14.js`). Variasi turunan "f(x)=…, tentukan f'(a)" juga bergrafik.
- [x] Buku Salah mengulang soal dengan bentuk yang sama (`U.bentukSoal` di `113_belajar.js`, disimpan di `salah[..].b`), bukan sekadar topik dan level yang sama.
- [x] Grafik kurva + garis singgung untuk turunan implisit (kurva `{F}` di `U.plotSVG`, digambar per kisi) dan parametrik.
- [x] Rekap mingguan per topik: naik, turun, perlu diulang (`log[tgl].t`; data lama tanpa `t` diabaikan). Ketiganya dijaga `tes/fase17.js`.
- [x] Grafik implisit/parametrik punya slider yang menggeser titik di kurva (`U.geser.jejak` di `126_geser.js`).
- [x] Sesi "Latih semua" dari rekap mingguan, 3 soal per topik lemah (`src/js/ui/137_ulas.js`, sesi bertipe `ulas`).
- [x] Buku Salah menampilkan soal terakhir dan penjelasan pilihan yang salah (`salah[..].s` dan `.k`). Ketiganya dijaga `tes/fase18.js`.
- [x] Lengkapi sub-materi yang belum ada di jalur yang sudah ada (2026-12-31): 4 Diskrit, 10 SD/SMP/SMA, 8 kalkulus (`src/js/kalkulus/142_gen_lengkap.js`).
- [x] Sub-materi baru diurutkan (`src/js/kalkulus/143_urut.js`); slider kurva polar dan metode Euler; tes "dua tab" diberi jeda antar tab (gagal sesekali karena tes membalap peramban, bukan bug aplikasi).
- [x] Ujian per bab (`src/js/ui/138_ujian.js`: 2 menit per soal, kunci di rapor, simpanan sementara `mathking.ujian`) dan slider medan vektor divergensi/curl (dijaga `tes/fase19.js`).
- [x] Tanda silabus kuliah (`src/js/ui/139_silabus.js`, dijaga `tes/fase20.js`): Matematika Diskrit dan Kalkulus, dengan simulasi UTS/UAS dari daftar silabus. Bagian silabus yang belum ada materinya tercatat di isian `kurang`.
- [x] Semua bagian silabus Kalkulus dan Matdis kini punya materi (10 materi baru: `144_sigma.js`, `145_pertidaksamaan.js`, `146/147_dk_silabus*.js`) dan riwayat nilai ujian (`store.ujian`, maks 60; dijaga `tes/fase21.js`).
- [x] Kartu "Siap UTS/UAS?", rangkuman per pertemuan (`src/js/ui/140_siap.js`), paket hafalan Diskrit (`141_kartu_dk.js`), dek rumus cakupan ujian, dan riwayat nilai ikut cadangan data (dijaga `tes/fase22.js`).
- [x] Hitung mundur ujian dengan jatah harian (`store.prefs.jadwal`), latihan campuran 10 soal berbobot kelemahan, dan rangkuman siap cetak (dijaga `tes/fase23.js`).
- [x] Rangkuman padat dua kolom (rumus panjang turun baris), jadwal `.ics` (`142_kalender.js`), dan banner pratinjau repo (`node alat/banner.js`). Dijaga `tes/fase23.js`.
- [ ] Sudah diuji di HP asli oleh Gao (2026-12-30, aman); Safari/iOS belum dipastikan.

## Gaya kerja
- Bahasa Indonesia santai; jelaskan rencana 2-3 poin sebelum menulis kode.
- Fitur lama harus tetap jalan; antisipasi input kosong, data rusak, dan jaringan putus.
- Jangan menaruh API key atau kredensial di kode.
- [x] Perbandingan dengan kurikulum luar (2027-01-02): 15 materi pelengkap (`src/js/*/148`–`153_*_tambah.js`, dijaga `tes/fase24.js`). Belum ada sebagai jalur sendiri: aljabar linear, statistika universitas, metode numerik.
