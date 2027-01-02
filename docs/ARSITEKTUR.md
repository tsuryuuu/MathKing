# Arsitektur MathKing

Dokumen hidup: perbarui setiap kali **struktur modul** atau **skema `localStorage`** berubah. Aturan kerja ada di `AGENTS.md`, rencana di `ROADMAP.md`. Bila dokumen ini berbeda dengan kode, kodenya yang benar dan dokumen ini harus diperbaiki.

Terakhir diperbarui: 2027-01-02 (cache `mathking-v42`, 237 materi).

## 1. Struktur modul `src/`

Urutan rakit ditentukan `src/urutan.json`. Nomor di awal nama berkas juga dipakai `PAKET` di `build.py` untuk membagi paket per jenjang.

| Bagian | Nomor | Isi |
| --- | --- | --- |
| `kepala.html`, `badan.html`, `kaki.html` | | kerangka halaman |
| `css/` | | `font.css`, `app.css` (token dan komponen) |
| `vendor/` | 001 | KaTeX |
| `js/inti/` | 002-006 | PRNG dan bilangan rasional, aljabar simbolik, LaTeX, parser jawaban, registri materi dan pembuat soal |
| `js/kalkulus/` | 007-066, 142-144, 151 | generator kalkulus |
| `js/sekolah/` | 067-104, 139-141, 145, 148-150, 153 | SD, SMP, SMA, Olimpiade |
| `js/trik/` | 105-108 | trik berhitung |
| `js/diskrit/` | 122-125, 138, 146, 147, 152 | Matematika Diskrit |
| `js/hafal/` | 200 | paket nama kartu hafalan (dimuat belakangan) |
| `js/ui/` | 109-121, 126-142 | antarmuka |

Modul `ui` yang paling sering disentuh:

| Berkas | Tugas |
| --- | --- |
| `109_ui1.js` | penyimpanan, state layar `U.S`, tampilan dasar |
| `110_ui2.js` | sesi latihan, kuis, maraton |
| `111_hafal.js`, `141_kartu_dk.js` | kartu hafalan |
| `112_fitur.js` | lapisan data cadangan (`U.cad`: `buat`, `periksa`, `terapkan`, `ringkas`), rekap mingguan |
| `143_impor.js` | tampilan cadangan: unduh/impor `.json`, dialog pratinjau dan konfirmasi, dialog lisensi |
| `113_belajar.js` | Buku Salah, rute, peta progres |
| `115_paket.js`, `116_pasang.js`, `120_baru.js` | muat paket, pasang PWA, versi baru |
| `126_geser.js`, `134_jelajah.js` | grafik dengan slider |
| `128_jenjang.js`, `133_tes.js` | pilih jenjang, tes penempatan |
| `130_gabung.js` | gabung simpanan antar tab |
| `132_harian.js` | "Hari Ini Ngapain?", target harian |
| `136_render.js` | satu-satunya penentu urutan lapisan `U.render` |
| `138_ujian.js`, `139_silabus.js`, `140_siap.js`, `142_kalender.js` | ujian, silabus, persiapan UTS/UAS, `.ics` |

**Alur soal:** `KC.register(materi)`, lalu generator membuat soal dari angka benih dan level 1-3. Mesin menolak soal bila kunci tidak tepat satu, pilihan kembar, pengecoh senilai kunci, atau pengecoh kurang dari 3.

**Alur rakit:** `python3 build.py` menghasilkan `dist/app.html` (satu berkas, untuk Artifact) dan `dist/index.html` + `dist/paket/` + `sw.js` + `manifest.json` (PWA). Versi cache naik otomatis di `pwa/versi.json` bila isi berubah.

## 2. Kontrak state `localStorage`

Kunci utama: `kalkulus-tanpa-batas.v1` (JSON). **Jangan diganti.** Tanggal memakai format `YYYY-MM-DD` waktu lokal.

| Kunci | Bentuk | Arti |
| --- | --- | --- |
| `topics` | `{id: {n, c, lv, run}}` | soal, benar, level adaptif 1-3, runtun naik/turun level |
| `total` | `{n, c}` | total soal dan benar |
| `best` | `{streak, marathon}` | rekor |
| `days` | `{tanggal: jumlah}` | soal per hari |
| `capai` | `{tanggal: 1}` | hari yang memenuhi target |
| `mulaiTarget` | tanggal | awal berlakunya aturan target |
| `log` | `{tanggal: {n, c, g, t}}` | rincian per bab (`g`) dan materi (`t`) sebagai `[dikerjakan, benar]` |
| `akhir` | `{id: "10110..."}` | maksimal 10 jawaban terakhir |
| `salah` | `{"id\|level": {t, l, salah, benar, waktu, b, s, k}}` | Buku Salah; `b` bentuk, `s` soal, `k` alasan salah |
| `cards` | `{idKartu: {ok, n, due, box, salah}}` | jadwal ulang hafalan, `box` maksimal 5 |
| `ujian` | `{waktu: {b, j, n, ok, t}}` | riwayat nilai, dipulihkan maksimal 60 |
| `cadang` | `{n}` | jumlah soal saat cadangan terakhir |
| `prefs` | `mode, level, format, scope, track, theme, kbHP, jenjang, offline, target, jadwal, tes` | pengaturan; `jadwal` = `{univ\|diskrit: {UTS, UAS}}` (per mata kuliah); `tes` = `{jenjang, topik, soal, waktu}` (satu hasil, yang terbaru) |

**Cadangan dan gabung dua tab:** `U.cad.buat()` menulis `{app, versi: 1, cek, dibuat, data}` (`dibuat` = `Date.now()`, hanya keterangan: nilai tidak wajar diabaikan, bukan alasan menolak); `data` memuat `topics, total, best, days, cards, log, salah, akhir, ujian, capai, mulaiTarget, target, jadwal, tes`, dan `cek` adalah sidik 53-bit dari `JSON.stringify(data)`. Impor selalu lewat tiga langkah: `periksa(teks)` (murni, tidak menyentuh `store`), dialog pratinjau di `143_impor.js`, lalu `terapkan(h)` setelah pengguna menekan "Ganti data". Aturan `periksa()`:
- **Ditolak seluruhnya** (tidak ada pemulihan separuh): bukan JSON utuh, lebih dari 3 MB, `app`/`versi` salah, `cek` ada tetapi tidak cocok, bagian wajib (`topics`, `total`) hilang, bagian bukan objek, angka negatif/pecahan/bukan angka, tanggal yang tidak ada di kalender, level di luar 1-3, kunci `__proto__`, `tes` atau jadwal tidak sah.
- **Diterima dengan catatan** (bisa diperbaiki tanpa menebak): benar > dikerjakan (disamakan), topik tak dikenal pada `salah` (dilewati), bagian atau kunci jadwal asing (diabaikan), riwayat ujian di atas 60 (dipotong).
- Cadangan tanpa `cek` (format lama) diterima setelah bentuknya lolos, dengan peringatan di dialog.
- `terapkan()` memotret `store` dulu; bila ada galat di tengah, isi lama dikembalikan dan hasilnya `false`.
- `tes` dan `jadwal` yang kosong atau tidak ada di cadangan tidak menghapus yang ada di perangkat; dialog menulis "dipertahankan".

Gabung dua tab (`130_gabung.js`): angka bertambah dijumlahkan selisihnya, rekor diambil terbesar, `prefs.*` diambil dari tab ini, kecuali `prefs.tes` yang dipilih berdasarkan `waktu` terbaru.

**Unduh cadangan:** `U.unduhCadangan()` memakai kapabilitas Artifact `downloads` bila `window.claude` ada (unduhan biasa diblokir viewer Artifact), dan tautan unduh di web/PWA. Cadangan dicatat (`store.cadang`) hanya bila penyimpanan benar-benar diterima; di Artifact tanpa kapabilitas tidak dicatat. Artifact MathKing mendeklarasikan `downloads`.

**Lisensi pihak ketiga:** teks ada di `NOTICE`, `aset/lisensi/KaTeX.txt`, dan `aset/font/LICENSE.txt`. `build.py` menyalin `KaTeX.txt` ke `dist/lisensi/` dan menanam ketiganya ke aplikasi lewat token `__LISENSI__` di `143_impor.js` (tombol "Lisensi komponen" di kaki halaman). Mengganti versi KaTeX berarti mengganti `KaTeX.txt` juga.

Kunci lain: `mathking.coret` (coretan, 12 jam), `mathking.ujian` dan `mathking.ujian.selesai` (ujian berjalan).

**Aturan menambah field:**
1. Beri nilai bawaan yang aman, lalu bersihkan di `sehatkan()` (`109_ui1.js`).
2. Masukkan ke `buat()`, `periksa()` dan `bersihkan()` (`112_fitur.js`), dan tambahkan barisnya di `ringkas()` bila perlu tampil di pratinjau.
3. Tentukan cara gabung dua tab di `130_gabung.js` (jumlahkan, ambil terbesar, atau utuh).
4. `U.savePrefs` menggabung (`Object.assign`) ke `prefs`, jadi kunci baru di `prefs` tidak perlu didaftar di sana dan tidak akan terhapus. Jangan mengganti `store.prefs` dengan objek baru.

## 3. Standar UI *Academic Precision*

Prinsip: kertas hangat, garis tipis, satu aksen biru, rumus jadi pusat perhatian. Tanpa gradasi ungu/neon, glassmorphism berat, atau bayangan tebal.

| Token | Terang | Gelap |
| --- | --- | --- |
| `--bg` | `#faf9f6` | `#0b0f19` |
| `--surface` | `#ffffff` | `#111827` |
| `--surface2` | `#f2f0eb` | `#1e293b` |
| `--ink` / `--ink2` | `#0f172a` / `#526077` | `#e8edf5` / `#9aa8bd` |
| `--line` | `#e2e8f0` | `rgba(255,255,255,.08)` |
| `--accent` | `#1e40af` | `#8aacfa` |
| `--good` / `--bad` | `#059669` / `#dc2626` | `#34d399` / `#f87171` |
| `--amber` (streak, pencapaian) | `#d97706` | `#fbbf24` |

Selalu pakai token, jangan warna mentah.

- **Huruf:** `--head` Space Grotesk (judul, angka besar), `--font` Inter 15px/1.6 (teks), `--mono` JetBrains Mono dengan angka tabular (skor, timer, persen). Semua lokal.
- **Bentuk:** radius `--r` 14px (kartu), `--r2` 10px (tombol); bayangan `--shadow` tipis.

| Komponen | Kelas |
| --- | --- |
| Kartu, jarak antarbagian | `.card`, `.sec` |
| Tombol | `.btn`, `.btn.primary`, `.btn.ghost`, `.btn.sm` |
| Pilihan jawaban (keycap) | `.opt` dengan `.L` (huruf A-E) dan `.T` (isi); status `.sel`, `.ok`, `.bad`, `.dim` |
| Pilihan bersegmen | `.seg` dengan `aria-pressed` |
| Label kecil | `.chip`, `.chip.lv1/.lv2/.lv3` |
| Daftar materi | `.grid` dan `.tile` |
| Progres | `.bar` |
| Grafik | `.plotbox` dan `.cap` |
| Dasbor | `.bento` |
| Notifikasi singkat | `.toast` lewat `U.toast()` |

- **Responsif:** di bawah 900px navigasi pindah ke bawah (5 tab) dan menu materi jadi laci. Uji di 360-375px; rumus panjang bergulir di dalam kotaknya, halaman tidak boleh bergeser ke samping.
- **Interaksi:** tombol ditekan `scale(.985)`; `:focus-visible` bergaris aksen 2px; hormati `prefers-reduced-motion`.
- **Aksesibilitas:** tombol ikon wajib punya `aria-label`; benar/salah tidak hanya dibedakan lewat warna.
- **Teks:** bahasa Indonesia santai dan jelas; teks dari pengguna atau simpanan di-escape dengan `U.esc`.

**Syarat browser:** parser soal memakai regex lookbehind, jadi butuh Safari/iOS 16.4+ (Chrome, Edge, Firefox modern aman). Skrip pemeriksa di awal `badan.html` menampilkan pesan bila fitur itu tidak ada. Jangan menambah fitur yang lebih baru dari itu tanpa menaikkan syarat ini (periksa juga CSS: `:has()`, `dvh`, `color-mix` sudah dipakai).
