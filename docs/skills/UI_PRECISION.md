# Standar UI: Academic Precision

Dibaca saat mengubah tampilan, CSS, atau menambah komponen di `src/js/ui/` dan `src/css/app.css`.

## Arah desain

Kertas hangat, garis tipis, satu aksen biru, rumus sebagai pusat perhatian. Pelanggaran yang ditolak:
- gradasi ungu, biru neon, atau warna pelangi;
- glassmorphism (blur tembus pandang) yang menurunkan kontras rumus KaTeX;
- bayangan tebal atau kabur, dan kartu seragam tanpa hierarki huruf dan ruang napas.

## Token (selalu pakai variabel, bukan warna mentah)

| Token | Terang | Gelap |
| --- | --- | --- |
| `--bg` | `#faf9f6` | `#0b0f19` |
| `--surface` / `--surface2` | `#ffffff` / `#f2f0eb` | `#111827` / `#1e293b` |
| `--ink` / `--ink2` | `#0f172a` / `#526077` | `#e8edf5` / `#9aa8bd` |
| `--line` | `#e2e8f0` | `rgba(255,255,255,.08)` |
| `--accent` | `#1e40af` | `#8aacfa` |
| `--good` / `--bad` | `#059669` / `#dc2626` | `#34d399` / `#f87171` |
| `--amber` (streak, pencapaian saja) | `#d97706` | `#fbbf24` |

Mode gelap ada di dua blok `app.css` (preferensi sistem dan `data-theme="dark"`); ubah keduanya bersama. Warna baru ditambahkan sebagai token di kedua mode.

## Huruf dan bentuk

- `--head` Space Grotesk untuk judul dan angka besar; `--font` Inter (15px/1.6) untuk narasi; `--mono` JetBrains Mono untuk kode soal, skor, timer, persen dengan angka tabular.
- Font lokal di `aset/font/` (tanpa tautan ke server font luar).
- Radius `--r` 14px (kartu), `--r2` 10px (tombol); bayangan hanya `--shadow` yang tipis.
- Komponen yang sudah ada dipakai ulang: `.card`, `.sec`, `.btn` (`.primary`, `.ghost`, `.sm`), `.opt` (keycap dengan `.L` huruf A-E dan `.T` isi), `.seg`, `.chip`, `.tile`, `.bar`, `.plotbox`, `.bento`, `.toast`. Komponen baru meniru pola ini, bukan gaya baru.

## Layar HP

- Uji di **360 dan 375 px**. Halaman tidak boleh bergeser ke samping (`scrollWidth` tidak melebihi lebar layar); rumus panjang bergulir di dalam kotaknya sendiri.
- Di bawah 900 px navigasi pindah ke bawah (5 tab) dan menu materi menjadi laci; konten diberi ruang agar tidak tertutup navigasi, termasuk `env(safe-area-inset-*)`.
- Sasaran sentuh sedikitnya sekitar 44 px. Grafik dengan slider memakai `touch-action: pan-y` agar menggeser slider tidak menarik halaman.
- Papan ketik bawaan yang terbuka menyembunyikan navigasi bawah supaya isian tidak tertutup.

## Interaksi dan aksesibilitas

- Tekan tombol: `transform: scale(.985)`; fokus papan ketik memakai `:focus-visible` garis aksen 2px.
- Gerak hanya menjelaskan perubahan (pindah soal, buka panel) dan sebentar. Semua transisi dan animasi mati saat `prefers-reduced-motion: reduce`.
- Tombol ikon punya `aria-label`. Benar dan salah tidak hanya dibedakan lewat warna (ada label `tag` dan huruf pilihan).
- Teks pengguna, data simpanan, dan tempelan cadangan selalu di-escape (`U.esc`) sebelum masuk `innerHTML`.
- Bahasa Indonesia santai, kalimat aktif, tombol berupa kata kerja ("Latih Kelemahan Sekarang"), galat menyebut apa yang salah dan langkah berikutnya.

## Modul baru

Tambahkan lapisan tampilan lewat `U.kait.<nama>` dan daftarkan di `src/js/ui/136_render.js`. Jangan membungkus `U.render` lagi.

## Zero console error

Tidak boleh ada `pageerror` atau galat konsol saat membuka aplikasi, berpindah tab, berlatih, membuka materi, dan memuat ulang. Tes yang menjaganya: `tes/perilaku.js`, `tes/layar.js`, dan `pageerror` di setiap tes fase. Tes baru untuk fitur UI wajib ikut menyimpan `pageerror` dan memeriksanya kosong di akhir.

## Sebelum selesai

- Lihat hasilnya di 375 px, terang dan gelap; periksa kontras teks kecil.
- `npm test` lulus semua, termasuk `tes/layar.js` (tidak melebar di 375 px).
- Bila menambah komponen atau token, perbarui `docs/ARSITEKTUR.md` bagian standar UI.
