# Standar audit generator soal

Dibaca saat menambah atau mengubah generator soal (`src/js/kalkulus|sekolah|trik|diskrit/`). Tujuannya satu: tidak ada soal dengan kunci salah, pilihan kembar, atau angka aneh yang sampai ke pengguna.

## Bentuk generator

Generator didaftarkan dengan `KC.register({ id, group, title, gen(r, level), ... })`. `gen` menerima `r` (PRNG berbenih, `KC.RNG`) dan `level` 1-3, lalu mengembalikan `{ stem, options, steps, hints, verify?, ... }`. Jangan pakai `Math.random` di dalam `gen`: soal harus bisa dibuat ulang dari kode soal (`KC.parseCode`).

## Aturan wajib

1. **Verifikasi ganda deterministik.** Kunci dihitung dua cara yang berbeda, misalnya simbolik lalu numerik (`KC.N`, `A.compile`), lewat `verify()` yang mengembalikan `{ ok, detail }`. Hasil `ok: false` membuat mesin mencoba benih lain (sampai 60 kali). Tanpa `verify`, soal dianggap soal konsep dan dilabeli "Soal konsep: kunci dari definisi". Label itu hanya untuk soal yang memang konsep, bukan jalan pintas.
2. **Tepat satu jawaban benar.** `finalize` menolak bila yang benar bukan satu, ada pilihan kembar, atau pengecoh setara dengan kunci (secara simbolik pada beberapa titik uji, atau bernilai sama). Jangan melonggarkan pemeriksaan ini.
3. **Minimal 3 pengecoh**, masing-masing punya `why` yang menjelaskan kesalahan berpikir yang khas. Pengecoh dibuat dari kesalahan nyata (tanda, lupa aturan rantai, lupa `+C`), bukan angka acak. Pakai `KC.nearQ` dan `KC.uniq` untuk kandidat numerik.
4. **Pembahasan per opsi.** Setiap opsi wajib berisi `why`; tes `fase24.js` memeriksanya untuk materi baru. Tiap soal juga punya `intuition`, `steps`, dan `hints`.
5. **Anti pembagian nol, NaN, Infinity.** Pilih parameter supaya penyebut, akar, dan logaritma terdefinisi di seluruh daerah yang dipakai. Hasil numerik diperiksa dengan `Number.isFinite`. Teks soal atau opsi tidak boleh memuat `NaN`, `undefined`, atau `Infinity` (dijaga tes). Bilangan rasional memakai `Q` agar tidak ada galat pembulatan dan overflow tertangkap.
6. **Format angka Indonesia.** Desimal memakai koma (`KC.dec` menghasilkan `{,}` di LaTeX). Jawaban ketikan pengguna menerima `1.050` sebagai seribu lima puluh dan `2,5` sebagai dua koma lima (`005_parser.js`). Jangan menulis desimal bertitik di teks soal.
7. **Rapikan tampilan, jangan ubah nilai.** `KC.rapikan` sudah menangani `+ -`, koefisien `1x`, dan pangkat `^1`. Bila masih ada bentuk janggal seperti `1x` atau `x^{1}` di keluaran, perbaiki generatornya, bukan lewat tambalan di tampilan.
8. **Ragam cukup.** Tiap level sebaiknya menghasilkan minimal 30 soal unik dari 120 benih (dijaga `tes/fase9.js` dan `fase24.js` untuk kelompok yang sudah terdaftar). Materi baru ditambahkan ke daftar pengawasnya.
9. **Grafik dan teks ikut benar.** Bila soal punya grafik, rumusnya dihitung dari data yang sama dengan kunci, bukan disalin terpisah.

## Sebelum selesai

- Jalankan generator baru untuk semua level dan 120 benih; tidak boleh ada yang melempar galat atau menghasilkan opsi kembar.
- Baca sendiri 3 pembahasan acak di tiap level: hasil akhir disebut, langkah tidak berhenti di pecahan.
- Bila ini perbaikan bug kunci salah, tulis tes yang gagal pada kode lama lebih dulu.
- Daftarkan berkas baru di `src/urutan.json`, dan di `PAKET` (`build.py`) bila materinya termasuk paket jenjang.
