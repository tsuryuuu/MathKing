/* trik_materi.js: materi 5 bagian dengan 5 contoh berdiagram untuk tiap topik Trik Hitung Cepat. */
(function () {
  const KC = globalThis.KC, TF = KC.TF, SD = KC.SD, R = String.raw, M = KC.lampirMateri;
  const c = (judul, soal, grafik, cap, langkah, hasil, cek) => ({ judul, soal, grafik: Object.assign(grafik, { caption: cap }), langkah, hasil, cek });
  const eq = (a, b) => Math.abs(a - b) < 1e-9;

  // ============ 1. POROGAPIT ============
  M('trik-porogapit', {
    intuisi: R`Membagi artinya **membagi rata**. $412 \div 4$ berarti: ada 412 kelereng untuk 4 anak, tiap anak dapat berapa? Porogapit tidak membagi semuanya sekaligus. Kita bagikan dulu yang ratusan, sisanya ditukar jadi puluhan, lalu sisanya lagi ditukar jadi satuan. Empat gerakan yang diulang terus: **bagi → kali → kurang → turunkan**.`,
    konteks: R`Dipakai saat menyederhanakan pecahan, menghitung rata-rata, mengubah pecahan ke desimal, dan nanti pada **pembagian polinom** di Kalkulus, yang polanya sama persis.`,
    rumus: [
      [R`\text{dibagi}=\text{pembagi}\times\text{hasil}+\text{sisa}`, R`Rumus untuk **mengecek** jawaban. Kalau tidak pas, ada langkah yang salah.`],
      [R`0\le \text{sisa}<\text{pembagi}`, R`Sisa tidak boleh sama atau lebih besar dari pembagi. Kalau iya, angka hasil baginya kurang besar.`],
      [R`\text{satu angka diturunkan}\Rightarrow\text{satu angka di hasil bagi}`, R`Kalau angka yang diturunkan belum cukup dibagi, **tulis 0** di hasil bagi.`],
      [R`\text{sisa}\to \text{beri koma, tambah }0`, R`Untuk hasil desimal: taruh koma di hasil, tempel 0 di sisa, lalu lanjut membagi.`],
    ],
    contoh: [
      c('Kasus dasar (pemanasan)', R`Hitung $72\div3$.`, TF.porogapit(72, 3), R`Angka hijau di atas adalah hasil bagi, tiap angka tepat di atas kolomnya.`, [
        [R`7\div3=2`, 'Lihat angka paling kiri dulu: 7. Angka 3 masuk ke 7 sebanyak 2 kali (3 kali sudah 9, kelewatan). Tulis 2 di atas angka 7.'],
        [R`2\times3=6,\quad 7-6=1`, 'Kali balik lalu kurangi. Tersisa 1, artinya 1 puluhan belum terbagi.'],
        [R`1\to12`, 'Turunkan angka 2 di sebelah sisa 1. Sekarang bacanya 12.'],
        [R`12\div3=4,\quad 12-4\times3=0`, 'Tulis 4 di atas angka 2. Sisanya 0, selesai.'],
      ], R`$24$. Cek: $24\times3=72$.`, () => TF.divide(72, 3).text === '24'),
      c('Nol di tengah hasil bagi', R`Hitung $412\div4$.`, TF.porogapit(412, 4), R`Perhatikan baris dengan "1 ÷ 4 = 0": angka 0 itu wajib masuk ke hasil.`, [
        [R`4\div4=1,\quad 4-4=0`, 'Ratusan: 4 dibagi 4 = 1. Tulis 1 di atas angka 4. Sisa 0.'],
        [R`1\div4=0\ (\text{belum cukup})`, 'Turunkan angka 1. Angka 1 lebih kecil dari 4, jadi 4 masuk 0 kali. **Tulis 0** di atas angka 1. Di sinilah banyak orang melompat.'],
        [R`1-0\times4=1`, 'Kurangi 0, sisanya tetap 1.'],
        [R`1\to12,\quad 12\div4=3`, 'Turunkan angka 2 menjadi 12. Hasilnya 3, sisa 0.'],
      ], R`$103$, bukan $13$. Cek: $103\times4=412$.`, () => TF.divide(412, 4).text === '103'),
      c('Pembagian bersisa', R`Hitung $157\div6$.`, TF.porogapit(157, 6), R`Sisa akhir 1 lebih kecil dari pembagi 6, jadi sah.`, [
        [R`1\div6\ \text{tidak cukup}\Rightarrow 15`, 'Angka pertama cuma 1, lebih kecil dari 6. Ambil dua angka sekaligus: 15. (Nol di paling depan tidak perlu ditulis.)'],
        [R`15\div6=2,\quad 15-12=3`, 'Tulis 2 di atas angka 5. Sisa 3.'],
        [R`3\to37,\quad 37\div6=6`, 'Turunkan 7. Angka 6 masuk ke 37 sebanyak 6 kali (6×6=36).'],
        [R`37-36=1`, 'Tidak ada lagi yang bisa diturunkan, jadi 1 adalah sisa.'],
      ], R`$26$ sisa $1$. Cek: $6\times26+1=157$.`, () => TF.divide(157, 6).text === '26' && TF.divide(157, 6).rem === 1),
      c('Hasil berupa desimal', R`Hitung $15\div4$.`, TF.porogapit(15, 4, { dec: 4 }), R`Angka 0 berwarna adalah 0 tambahan setelah koma.`, [
        [R`15\div4=3,\quad 15-12=3`, 'Seperti biasa, dapat 3 sisa 3.'],
        [R`\text{hasil: }3{,}\ldots`, 'Angka di 15 sudah habis tetapi masih ada sisa. Taruh **koma** di belakang 3 pada hasil bagi.'],
        [R`30\div4=7,\quad 30-28=2`, 'Tempelkan 0 pada sisa 3 menjadi 30. Tulis 7 setelah koma.'],
        [R`20\div4=5,\quad 20-20=0`, 'Tempel 0 lagi pada sisa 2 menjadi 20. Tulis 5. Sisa 0, selesai.'],
      ], R`$3{,}75$. Cek: $3{,}75\times4=15$.`, () => TF.divide(15, 4, 4).text === '3,75'),
      c('Angka ribuan, pembagi 2 digit (soal jebakan)', R`Hitung $4824\div12$.`, TF.porogapit(4824, 12), R`Untuk pembagi 2 digit, mulai dengan dua angka pertama.`, [
        [R`48\div12=4,\quad 48-48=0`, '4 saja belum cukup, jadi ambil 48. Tulis 4 di atas angka 8.'],
        [R`2\div12=0`, 'Turunkan 2. Belum cukup dibagi 12, jadi **tulis 0** di hasil bagi.'],
        [R`2\to24,\quad 24\div12=2`, 'Turunkan 4 menjadi 24. Hasilnya 2.'],
        [R`24-24=0`, 'Habis tanpa sisa.'],
      ], R`$402$. Cek: $402\times12=4824$.`, () => TF.divide(4824, 12).text === '402'),
    ],
    jebakan: [
      [R`$412\div4=13$`, R`$103$. Angka 0 di tengah wajib ditulis.`],
      [R`$157\div6=25$ sisa $7$`, R`Sisa 7 lebih besar dari 6, jadi hasilnya bisa naik: $26$ sisa $1$.`],
      [R`$157\div6=26{,}1$ karena sisanya 1`, R`Sisa bukan angka desimal. $\tfrac16=0{,}1666\ldots$, jadi hasilnya $26{,}1666\ldots$`],
    ],
    pra: ['sd4-faktor'], lanjut: ['trik-desimal', 'trik-pecahan-akar'],
  });

  // ============ 2. PERKALIAN ============
  M('trik-perkalian', {
    intuisi: R`$34\times27$ terasa berat karena dua angkanya besar. Padahal $27=20+7$, jadi kita cukup menghitung **34 tujuh kali**, lalu **34 dua puluh kali**, lalu dijumlahkan. Perkalian bersusun hanyalah cara rapi menuliskan dua hitungan itu. Angka **simpanan** adalah puluhan yang dititipkan ke kolom sebelah kiri.`,
    konteks: R`Dipakai untuk luas, harga total, mengecek hasil porogapit, menghitung pangkat, dan mengalikan polinom di Aljabar.`,
    rumus: [
      [R`a\times(b+c)=a\times b+a\times c`, R`Sifat distributif. Ini alasan kenapa perkalian bersusun benar.`],
      [R`\text{satuan}\to\text{lurus},\ \text{puluhan}\to\text{geser 1},\ \text{ratusan}\to\text{geser 2}`, R`Geser ke kiri dengan menulis 0 penahan tempat.`],
      [R`\text{hasil kolom}=10\times\text{simpan}+\text{tulis}`, R`Kalikan dulu, **baru** tambahkan simpanan. Jangan dibalik.`],
    ],
    contoh: [
      c('Kasus dasar: 2 digit × 1 digit', R`Hitung $47\times6$.`, TF.kali(47, 6), R`Angka kecil berwarna di atas baris hasil adalah simpanan.`, [
        [R`7\times6=42`, 'Kalikan satuan dulu. Tulis 2, simpan 4 di kolom puluhan.'],
        [R`4\times6=24`, 'Kalikan puluhan. Jangan tambahkan simpanan sebelum mengalikan.'],
        [R`24+4=28`, 'Baru tambahkan simpanan 4. Tulis 28 di depan angka 2.'],
      ], R`$282$.`, () => 47 * 6 === 282),
      c('2 digit × 2 digit (baris menjorok)', R`Hitung $34\times27$.`, TF.kali(34, 27), R`Baris kedua diakhiri 0 pudar: itu penahan tempat puluhan.`, [
        [R`34\times7=238`, '4×7=28, tulis 8 simpan 2. Lalu 3×7=21, tambah 2 = 23. Baris pertama: 238.'],
        [R`\text{tulis }0\text{ di kolom satuan}`, 'Sekarang pengalinya angka 2 yang nilainya 20. Beri 0 dulu supaya semua bergeser satu kolom.'],
        [R`34\times2=68\Rightarrow680`, '4×2=8 ditulis di kolom puluhan, 3×2=6 di kolom ratusan.'],
        [R`238+680=918`, 'Jumlahkan per kolom dari kanan: 8+0=8; 3+8=11 tulis 1 simpan 1; 2+6+1=9.'],
      ], R`$918$.`, () => 34 * 27 === 918),
      c('Angka nol di tengah', R`Hitung $3024\times205$.`, TF.kali(3024, 205), R`Baris pengali 0 berisi nol semua. Boleh dilewati asalkan baris berikutnya tetap digeser 2 kolom.`, [
        [R`3024\times5=15120`, '4×5=20 (tulis 0 simpan 2), 2×5+2=12 (tulis 2 simpan 1), 0×5+1=1, 3×5=15.'],
        [R`3024\times0=0`, 'Angka tengah pengali adalah 0, hasilnya nol semua.'],
        [R`3024\times200=604800`, 'Angka 2 berada di ratusan, jadi tulis **dua** nol penahan, lalu 3024×2=6048.'],
        [R`15120+0+604800=619920`, 'Jumlahkan.'],
      ], R`$619.920$.`, () => 3024 * 205 === 619920),
      c('Dengan tanda negatif', R`Hitung $(-125)\times32$.`, TF.kali(125, 32), R`Hitung angkanya dulu tanpa tanda, tandanya dipasang di akhir.`, [
        [R`(-)\times(+)=(-)`, 'Tentukan tanda dulu: berbeda tanda, jadi hasilnya negatif.'],
        [R`125\times2=250`, '5×2=10 (tulis 0 simpan 1), 2×2+1=5, 1×2=2.'],
        [R`125\times30=3750`, 'Tulis 0 penahan, lalu 125×3=375.'],
        [R`250+3750=4000,\ \text{lalu beri tanda: }-4000`, 'Jumlahkan dan pasang tanda minusnya.'],
      ], R`$-4.000$.`, () => -125 * 32 === -4000),
      c('4 digit × 2 digit (angka besar)', R`Hitung $1234\times56$.`, TF.kali(1234, 56), R`Semakin panjang angkanya, semakin penting menulis simpanan kecil.`, [
        [R`1234\times6=7404`, '4×6=24 (tulis 4 simpan 2), 3×6+2=20 (tulis 0 simpan 2), 2×6+2=14 (tulis 4 simpan 1), 1×6+1=7.'],
        [R`1234\times50=61700`, 'Tulis 0 penahan, lalu 1234×5=6170.'],
        [R`7404+61700=69104`, 'Jumlahkan per kolom.'],
        [R`\text{cek kira-kira: }1200\times56=67200`, 'Perkiraan dekat dengan 69104, jadi masuk akal.'],
      ], R`$69.104$.`, () => 1234 * 56 === 69104),
    ],
    jebakan: [
      [R`$34\times27=238+68=306$`, R`Baris puluhan harus digeser: $238+680=918$.`],
      [R`$7\times6$: $(4+4)\times6$ saat ada simpanan`, R`Kalikan dulu ($4\times6=24$), baru tambah simpanan ($+4=28$).`],
      [R`$3024\times205$: baris $\times2$ digeser 1 kolom`, R`Angka 2 ada di ratusan, geser **2** kolom.`],
    ],
    pra: [], lanjut: ['trik-mental', 'trik-porogapit'],
  });

  // ============ 3. NEGATIF ============
  M('trik-negatif', {
    intuisi: R`Bayangkan **termometer** atau saldo utang. Angka negatif adalah posisi di kiri nol. **Menambah positif** berarti melangkah ke kanan, **menambah negatif** melangkah ke kiri. Mengurangi utang sama dengan mendapat uang, karena itu $-(-5)$ menjadi $+5$.`,
    konteks: R`Ini sumber kesalahan nomor satu di Aljabar dan Kalkulus: turunan $\cos x$, substitusi nilai negatif, dan mengurangkan suku dalam kurung.`,
    rumus: [
      [R`a+(-b)=a-b,\qquad a-(-b)=a+b`, R`Dua tanda yang berdempetan: beda → minus, sama → plus.`],
      [R`(+)(+)=(+),\ (-)(-)=(+),\ (+)(-)=(-),\ (-)(+)=(-)`, R`Berlaku untuk kali **dan** bagi.`],
      [R`(-x)^2=x^2,\qquad -x^2=-(x^2)`, R`Tanpa kurung, pangkat hanya "milik" angkanya, bukan tanda minusnya.`],
      [R`-5-8=-(5+8)=-13`, R`Dua-duanya ke kiri: jumlahkan, tandanya tetap minus. Ini **bukan** aturan "minus kali minus".`],
    ],
    contoh: [
      c('Tambah pada bilangan negatif', R`Hitung $-7+12$.`, SD.nl(-10, 10, [{ v: -7, t: 'mulai' }, { v: 5, t: 'akhir', c: 2 }], [{ a: -7, b: 5, t: '+12' }]), R`Mulai di −7, melangkah 12 ke kanan.`, [
        [R`\text{mulai di }-7`, 'Letakkan jari di −7.'],
        [R`-7+7=0`, 'Dari 12 langkah, pakai 7 langkah dulu untuk sampai ke nol.'],
        [R`12-7=5\Rightarrow -7+12=5`, 'Sisa 5 langkah ke kanan nol.'],
      ], R`$5$.`, () => -7 + 12 === 5),
      c('Minus bertemu minus', R`Hitung $3-(-6)$.`, SD.nl(-2, 12, [{ v: 3, t: 'mulai' }, { v: 9, t: 'akhir', c: 2 }], [{ a: 3, b: 9, t: '+6' }]), R`Mengurangi bilangan negatif membuat kita bergerak ke kanan.`, [
        [R`-(-6)=+6`, 'Dua tanda minus berdempetan berubah menjadi plus.'],
        [R`3-(-6)=3+6`, 'Tulis ulang soalnya sebelum menghitung.'],
        [R`3+6=9`, 'Melangkah 6 ke kanan dari 3.'],
      ], R`$9$.`, () => 3 - -6 === 9),
      c('Perkalian dan pembagian bertanda', R`Hitung $(-6)\times(-7)\div(-3)$.`, SD.SM.tb(['Tanda', 'Hasil'], [['(+) × (+)', '+'], ['(−) × (−)', '+'], ['(+) × (−)', '−'], ['(−) × (+)', '−']]), R`Tabel tanda, sama untuk pembagian.`, [
        [R`(-6)\times(-7)=+42`, 'Kerjakan dari kiri. Tanda sama → positif.'],
        [R`42\div(-3)`, 'Sekarang positif dibagi negatif.'],
        [R`=-14`, 'Tanda berbeda → negatif. 42 ÷ 3 = 14.'],
        [R`\text{3 tanda minus (ganjil)}\Rightarrow(-)`, 'Trik cek: hitung banyaknya minus. Genap → positif, ganjil → negatif.'],
      ], R`$-14$.`, () => (-6 * -7) / -3 === -14),
      c('Pangkat: −x² lawan (−x)²', R`Hitung $-3^2$ dan $(-3)^2$.`, SD.SM.tb(['Bentuk', 'Artinya', 'Hasil'], [['−3²', '−(3×3)', '−9'], ['(−3)²', '(−3)×(−3)', '9']]), R`Bedanya hanya sepasang kurung.`, [
        [R`-3^2=-(3\times3)`, 'Tanpa kurung, pangkat dikerjakan lebih dulu pada angka 3 saja.'],
        [R`=-9`, 'Tanda minus ditempel setelahnya.'],
        [R`(-3)^2=(-3)\times(-3)`, 'Dengan kurung, minus ikut dipangkatkan.'],
        [R`=9`, 'Minus kali minus menjadi plus.'],
      ], R`$-3^2=-9$ sedangkan $(-3)^2=9$.`, () => -(3 ** 2) === -9 && (-3) ** 2 === 9),
      c('Campuran desimal negatif (soal jebakan)', R`Hitung $-2{,}5-(-1{,}75)$.`, TF.susun(['2.50', '1.75'], '-'), R`Setelah tanda ditentukan, kurangkan angka yang besar dengan yang kecil.`, [
        [R`-2{,}5-(-1{,}75)=-2{,}5+1{,}75`, 'Minus bertemu minus jadi plus.'],
        [R`\text{2,5 lebih besar, tandanya minus}`, 'Jarak 2,5 dari nol lebih jauh daripada 1,75, jadi hasilnya ikut tanda 2,5.'],
        [R`2{,}50-1{,}75=0{,}75`, 'Luruskan koma, isi 0, lalu kurangkan (meminjam dua kali).'],
        [R`\Rightarrow -0{,}75`, 'Pasang tanda minus.'],
      ], R`$-0{,}75$.`, () => eq(-2.5 - -1.75, -0.75)),
    ],
    jebakan: [
      [R`$-5-8=13$ karena "minus ketemu minus"`, R`$-13$. Aturan itu untuk kali/bagi, atau $-(-)$ yang berdempetan.`],
      [R`$-4^2=16$`, R`$-16$. Yang $16$ adalah $(-4)^2$.`],
      [R`$10-(x-3)=10-x-3$`, R`$10-x+3$. Minus di depan kurung mengubah **semua** tanda di dalamnya.`],
    ],
    pra: ['sd6-bulat'], lanjut: ['trik-desimal', 'smp7-bilangan'],
  });

  // ============ 4. DESIMAL ============
  M('trik-desimal', {
    intuisi: R`Desimal adalah lanjutan **nilai tempat** ke kanan: persepuluhan, perseratusan, perseribuan. Koma hanyalah pagar antara bagian utuh dan bagian pecahan. Karena itu saat menambah, koma harus **satu garis lurus**, supaya persepuluhan bertemu persepuluhan. Persen artinya "per seratus".`,
    konteks: R`Uang, diskon, pengukuran, nilai limit, dan hampiran numerik semuanya memakai desimal.`,
    rumus: [
      [R`\text{tambah/kurang: koma lurus}`, R`Tempat kosong diisi 0: $12{,}5 = 12{,}500$.`],
      [R`\text{angka desimal hasil kali}=\text{jumlah angka desimal keduanya}`, R`$0{,}3\times0{,}02$: $1+2=3$ angka, jadi $0{,}006$.`],
      [R`\frac{a}{b}=\frac{a\times10^k}{b\times10^k}`, R`Bagi desimal: geser koma **keduanya** sama banyak sampai pembagi bulat.`],
      [R`\text{desimal}\times100=\text{persen},\qquad \text{persen}\div100=\text{desimal}`, R`$0{,}375=37{,}5\%=\tfrac{375}{1000}=\tfrac38$.`],
    ],
    contoh: [
      c('Penjumlahan beda panjang', R`Hitung $12{,}5+3{,}475$.`, TF.susun(['12.5', '3.475'], '+'), R`Angka 0 pudar adalah tambahan agar panjangnya sama.`, [
        [R`12{,}5=12{,}500`, 'Tambah 0 di belakang koma tidak mengubah nilai.'],
        [R`0+5,\ 0+7,\ 5+4=9`, 'Jumlahkan dari kanan: perseribuan, perseratusan, persepuluhan.'],
        [R`2+3=5,\ 1`, 'Lalu satuan dan puluhan. Koma hasil turun lurus.'],
      ], R`$15{,}975$.`, () => eq(12.5 + 3.475, 15.975)),
      c('Pengurangan dengan banyak nol', R`Hitung $10-0{,}008$.`, TF.susun(['10.000', '0.008'], '-'), R`Angka kecil di atas adalah nilai kolom setelah meminjam.`, [
        [R`10=10{,}000`, 'Tulis koma dan tiga nol supaya ada tempat untuk 0,008.'],
        [R`0-8\ \text{tidak bisa}`, 'Kolom perseribuan harus meminjam. Semua kolom di kirinya 0, jadi pinjam dari puluhan.'],
        [R`1\to0,\ \ 0\to9,9,9,\ \ 0\to10`, 'Pinjaman turun berantai: tiap kolom nol yang dilewati menjadi 9, kolom paling kanan menjadi 10.'],
        [R`10-8=2`, 'Sisanya tinggal dikurangi 0.'],
      ], R`$9{,}992$.`, () => eq(10 - 0.008, 9.992)),
      c('Perkalian desimal', R`Hitung $2{,}5\times0{,}04$.`, TF.alur(['25 × 4 = 100', ['1 + 2 = 3 angka desimal'], '0,100 = 0,1']), R`Kalikan dulu seperti bilangan bulat, koma menyusul.`, [
        [R`25\times4=100`, 'Abaikan koma.'],
        [R`2{,}5\ (1\text{ angka}),\ 0{,}04\ (2\text{ angka})`, 'Hitung banyak angka di belakang koma: total 3.'],
        [R`100\to0{,}100`, 'Dari kanan, geser koma 3 tempat.'],
        [R`=0{,}1`, 'Nol di ujung belakang koma boleh dibuang, **setelah** koma dipasang.'],
      ], R`$0{,}1$.`, () => eq(2.5 * 0.04, 0.1)),
      c('Pembagian desimal: geser koma', R`Hitung $7{,}2\div0{,}03$.`, TF.geser('7.2', 2), R`Koma 0,03 digeser 2 tempat menjadi 3, maka 7,2 juga harus digeser 2 tempat.`, [
        [R`0{,}03\to3`, 'Pembagi harus jadi bilangan bulat: geser koma 2 tempat.'],
        [R`7{,}2\to720`, 'Yang dibagi digeser 2 tempat juga. Tempat kosong diisi 0.'],
        [R`720\div3`, 'Soalnya sekarang pembagian biasa, nilainya sama persis.'],
        [R`=240`, 'Membagi dengan bilangan kecil membuat hasilnya besar, jadi 240 masuk akal.'],
      ], R`$240$.`, () => eq(7.2 / 0.03, 240)),
      c('Konversi desimal → persen → pecahan', R`Ubah $0{,}375$ ke persen dan pecahan paling sederhana.`, TF.alur(['0,375 = 37,5%', ['per seribu'], '375/1000', ['÷ 125'], '3/8']), R`Hafalkan: 0,375 = 3/8.`, [
        [R`0{,}375\times100=37{,}5\%`, 'Persen: geser koma 2 tempat ke kanan.'],
        [R`0{,}375=\frac{375}{1000}`, 'Tiga angka di belakang koma berarti per seribu.'],
        [R`\frac{375\div25}{1000\div25}=\frac{15}{40}`, 'Keduanya habis dibagi 25.'],
        [R`\frac{15\div5}{40\div5}=\frac{3}{8}`, 'Lalu dibagi 5. Tidak bisa disederhanakan lagi.'],
      ], R`$37{,}5\%=\dfrac38$.`, () => eq(3 / 8, 0.375)),
    ],
    jebakan: [
      [R`$0{,}5+0{,}25=0{,}30$`, R`$0{,}50+0{,}25=0{,}75$. Koma diluruskan, bukan angka ujung kanannya.`],
      [R`$0{,}2\times0{,}3=0{,}6$`, R`$0{,}06$. Total ada 2 angka desimal.`],
      [R`$7{,}2\div0{,}03=72\div3=24$`, R`Koma harus digeser sama banyak: $720\div3=240$.`],
    ],
    pra: ['sd5-pecahan'], lanjut: ['trik-pecahan-akar', 'trik-mental'],
  });

  // ============ 5. MENTAL MATH ============
  M('trik-mental', {
    intuisi: R`Penghitung cepat tidak punya otak lebih kencang. Mereka **mengganti soal** dengan soal lain yang nilainya sama tetapi lebih enak: angka bulat seperti 10, 100, 1000. Setelah itu tinggal **koreksi** selisihnya.`,
    konteks: R`Berguna di ujian tanpa kalkulator, belanja, dan untuk mengecek cepat apakah hasil hitunganmu masuk akal.`,
    rumus: [
      [R`(a+b)\times k=a\times k+b\times k`, R`Pecah bilangan menjadi puluhan dan satuan.`],
      [R`\times5=\times10\div2,\quad \times25=\times100\div4,\quad \times50=\times100\div2`, R`Untuk membagi, dibalik: $\div5=\times2\div10$, $\div25=\times4\div100$.`],
      [R`n\times99=100n-n,\qquad n\times101=100n+n`, R`Dekati dengan 100 lalu koreksi satu kali $n$.`],
      [R`10^k-b=(10^k-1-b)+1`, R`Kurangkan dari deretan 9 (tanpa meminjam), lalu tambah 1.`],
    ],
    contoh: [
      c('Sifat distributif', R`Hitung $48\times5$ di kepala.`, TF.luas([40, 8], 5), R`Persegi panjang 48 × 5 dipotong dua: luas totalnya tidak berubah.`, [
        [R`48=40+8`, 'Pecah menjadi puluhan dan satuan.'],
        [R`40\times5=200`, 'Bagian pertama: 4×5=20, tambah nol.'],
        [R`8\times5=40`, 'Bagian kedua.'],
        [R`200+40=240`, 'Gabungkan.'],
      ], R`$240$.`, () => 48 * 5 === 240),
      c('Kali 25', R`Hitung $36\times25$.`, TF.alur(['36 × 25', ['× 100'], '3600', ['÷ 4'], '900']), R`Karena 25 = 100 ÷ 4.`, [
        [R`25=\frac{100}{4}`, '25 adalah seperempat dari 100.'],
        [R`36\times100=3600`, 'Kali 100: tempel dua nol.'],
        [R`3600\div4=900`, 'Bagi 4: bagi 2 dua kali, 3600 → 1800 → 900.'],
      ], R`$900$.`, () => 36 * 25 === 900),
      c('Kali 99 dan 101', R`Hitung $47\times99$ dan $47\times101$.`, TF.susun(['4700', '47'], '-'), R`Untuk ×99 kita kurangi 47 dari 4700. Untuk ×101 kita tambah.`, [
        [R`47\times100=4700`, 'Dasar keduanya.'],
        [R`47\times99=4700-47`, '99 kelompok = 100 kelompok dikurangi 1 kelompok.'],
        [R`=4653`, 'Trik: 4700 − 50 + 3.'],
        [R`47\times101=4700+47=4747`, '101 kelompok = 100 kelompok ditambah 1. Untuk bilangan 2 digit, angkanya tinggal ditulis dua kali.'],
      ], R`$4653$ dan $4747$.`, () => 47 * 99 === 4653 && 47 * 101 === 4747),
      c('Meminjam pada ribuan berderet nol', R`Hitung $10.000-3.478$.`, TF.susun(['9999', '3478'], '-'), R`9999 − 3478 tidak perlu meminjam sama sekali.`, [
        [R`10000=9999+1`, 'Pecah dulu angkanya.'],
        [R`9999-3478=6521`, 'Tiap angka tinggal "9 dikurangi": 9−3=6, 9−4=5, 9−7=2, 9−8=1.'],
        [R`6521+1=6522`, 'Kembalikan 1 yang tadi disisihkan.'],
      ], R`$6.522$. Cek: $6522+3478=10000$.`, () => 10000 - 3478 === 6522),
      c('Coret nol pada pecahan besar', R`Hitung $\dfrac{45.000}{1.500}$.`, TF.alur(['45000 / 1500', ['coret 00 dan 00'], '450 / 15', ['bagi'], '30']), R`Nol yang dicoret harus sama banyak di atas dan bawah.`, [
        [R`\frac{45000}{1500}=\frac{450}{15}`, 'Coret dua nol di atas dan dua di bawah (artinya keduanya dibagi 100).'],
        [R`\frac{450}{15}=\frac{45}{15}\times10`, 'Simpan dulu satu nol, hitung 45 ÷ 15.'],
        [R`=3\times10=30`, 'Pasang kembali nol yang disimpan.'],
      ], R`$30$. Cek: $30\times1500=45000$.`, () => 45000 / 1500 === 30),
    ],
    jebakan: [
      [R`$36\times25=3600$`, R`3600 masih $36\times100$. Bagi 4: $900$.`],
      [R`$47\times99=4700-1$`, R`Yang dikurangi satu **kelompok** 47: $4700-47$.`],
      [R`$\frac{45000}{1500}$: coret 3 nol di atas, 2 di bawah`, R`Harus sama banyak, karena itu berarti membagi dengan bilangan yang sama.`],
    ],
    pra: ['trik-perkalian'], lanjut: ['trik-faktorial', 'trik-pecahan-akar'],
  });

  // ============ 6. FAKTORIAL ============
  M('trik-faktorial', {
    intuisi: R`$n!$ (dibaca "n faktorial") adalah banyak cara **menyusun n benda berbeda** dalam satu barisan: 3 buku bisa disusun $3\times2\times1=6$ cara. Angkanya membengkak sangat cepat, jadi triknya: **jangan dihitung penuh**. Buka sedikit saja sampai ada yang bisa dicoret.`,
    konteks: R`Peluang, permutasi, kombinasi, dan **deret Taylor** di Kalkulus.`,
    rumus: [
      [R`n!=n\times(n-1)\times(n-2)\times\cdots\times1`, R`$n$ bilangan cacah. Tidak ada faktorial bilangan negatif.`],
      [R`0!=1,\qquad 1!=1`, R`Menyusun nol benda ada tepat 1 cara: tidak melakukan apa-apa.`],
      [R`n!=n\times(n-1)!`, R`Kunci semua penyederhanaan.`],
      [R`\frac{n!}{(n-2)!}=n(n-1)`, R`Berlaku untuk $n\ge2$.`],
    ],
    contoh: [
      c('Dasar notasi', R`Hitung $5!$ dan $0!$.`, TF.alur(['5 × 4 × 3 × 2 × 1', ['kalikan berurutan'], '120']), R`Faktorial selalu turun satu-satu sampai 1.`, [
        [R`5!=5\times4\times3\times2\times1`, 'Tulis semua faktornya.'],
        [R`5\times4=20,\ 20\times3=60,\ 60\times2=120`, 'Kalikan bertahap. Kali 1 tidak mengubah apa-apa.'],
        [R`0!=1`, 'Ini kesepakatan yang membuat rumus n! = n × (n−1)! tetap benar: 1! = 1 × 0!.'],
      ], R`$5!=120$ dan $0!=1$.`, () => 5 * 4 * 3 * 2 === 120),
      c('Pecahan faktorial besar', R`Sederhanakan $\dfrac{10!}{8!}$.`, TF.coret([10, 9, '8!'], ['8!'], '90'), R`Garis miring menandai faktor yang dicoret.`, [
        [R`10!=10\times9\times8!`, 'Buka faktorial yang besar hanya sampai bertemu 8!.'],
        [R`\frac{10\times9\times\cancel{8!}}{\cancel{8!}}`, '8! ada di atas dan bawah, keduanya dicoret.'],
        [R`=10\times9=90`, 'Tidak perlu menghitung 10! = 3.628.800.'],
      ], R`$90$.`, () => 10 * 9 === 90),
      c('Mencari x', R`Tentukan $x$ jika $\dfrac{(x+1)!}{x!}=7$.`, TF.coret(['(x+1)', 'x!'], ['x!'], 'x + 1 = 7'), R`(x+1)! dibuka satu langkah saja.`, [
        [R`(x+1)!=(x+1)\times x!`, 'Pakai aturan n! = n × (n−1)! dengan n = x+1.'],
        [R`\frac{(x+1)\times\cancel{x!}}{\cancel{x!}}=7`, 'Coret x!.'],
        [R`x+1=7`, 'Tinggal persamaan sederhana.'],
        [R`x=7-1=6`, 'Pindahkan +1 ke kanan menjadi −1.'],
      ], R`$x=6$. Cek: $7!/6!=7$.`, () => 5040 / 720 === 7),
      c('Persamaan yang menjadi kuadrat', R`Tentukan $n$ jika $\dfrac{n!}{(n-2)!}=30$.`, TF.coret(['n', '(n−1)', '(n−2)!'], ['(n−2)!'], 'n(n−1) = 30'), R`Sisa setelah dicoret adalah dua bilangan berurutan.`, [
        [R`n!=n(n-1)(n-2)!`, 'Buka dua langkah sampai bertemu (n−2)!.'],
        [R`n(n-1)=30`, 'Coret (n−2)!.'],
        [R`n^2-n-30=0\Rightarrow(n-6)(n+5)=0`, 'Jadikan persamaan kuadrat lalu faktorkan. Cara cepat: 30 = 6 × 5, dua bilangan berurutan.'],
        [R`n=6\quad(n=-5\ \text{ditolak})`, 'Faktorial tidak boleh negatif, jadi −5 dibuang.'],
      ], R`$n=6$.`, () => 720 / 24 === 30),
      c('Soal jebakan: ada pengurangan', R`Hitung $\dfrac{7!-6!}{5!}$.`, TF.coret(['5!', '(42−6)'], ['5!'], '36'), R`Keluarkan faktor bersama dulu, baru coret.`, [
        [R`7!=7\times6\times5!,\quad 6!=6\times5!`, 'Ubah keduanya ke bentuk yang memuat 5!.'],
        [R`7!-6!=5!\,(42-6)`, 'Keluarkan 5! sebagai faktor bersama.'],
        [R`\frac{\cancel{5!}\,(36)}{\cancel{5!}}`, 'Baru sekarang boleh dicoret, karena atas sudah berbentuk perkalian.'],
        [R`=36`, 'Selesai.'],
      ], R`$36$.`, () => (5040 - 720) / 120 === 36),
    ],
    jebakan: [
      [R`$\frac{10!}{8!}=\frac{10}{8}$`, R`Tanda ! tidak bisa dicoret. Jawabannya $10\times9=90$.`],
      [R`$0!=0$`, R`$0!=1$.`],
      [R`$\frac{7!-6!}{5!}$: coret $5!$ dari $7!$ saja`, R`Pencoretan hanya boleh setelah seluruh pembilang berbentuk **perkalian**.`],
    ],
    pra: ['trik-perkalian'], lanjut: ['trik-pecahan-akar', 'der-taylor'],
  });

  // ============ 7. PECAHAN & AKAR ============
  M('trik-pecahan-akar', {
    intuisi: R`Pecahan $\frac{48}{72}$ dan $\frac23$ adalah potongan kue yang **sama besar**, hanya cara memotongnya berbeda. Menyederhanakan berarti mencari tulisan terpendek. Akar juga begitu: $\sqrt{72}$ adalah sisi persegi seluas 72, dan bisa ditulis $6\sqrt2$ karena persegi itu tersusun dari $6\times6$ persegi kecil seluas 2.`,
    konteks: R`Bentuk paling sederhana diminta hampir di setiap jawaban ujian, limit, trigonometri, dan turunan fungsi akar.`,
    rumus: [
      [R`\frac{a}{b}=\frac{a\div k}{b\div k}\quad(k\ne0)`, R`Atas dan bawah dibagi bilangan yang sama. Tidak boleh dikurangi.`],
      [R`\sqrt{a\times b}=\sqrt a\times\sqrt b\quad(a,b\ge0)`, R`Kunci memecah akar.`],
      [R`\sqrt{a+b}\ne\sqrt a+\sqrt b`, R`Contoh: $\sqrt{9+16}=5$, bukan $3+4=7$.`],
      [R`\text{ciri habis dibagi: }2\ (\text{genap}),\ 3\ (\text{jumlah angka}),\ 5\ (\text{ujung }0/5)`, R`Cara cepat mencari pembagi bersama.`],
    ],
    contoh: [
      c('Membagi bertahap', R`Sederhanakan $\dfrac{48}{72}$.`, TF.alur(['48/72', ['÷ 2'], '24/36', ['÷ 2'], '12/18', ['÷ 6'], '2/3']), R`Boleh bertahap dengan angka kecil, tidak harus langsung FPB.`, [
        [R`\frac{48\div2}{72\div2}=\frac{24}{36}`, 'Keduanya genap, bagi 2.'],
        [R`\frac{24\div2}{36\div2}=\frac{12}{18}`, 'Masih genap, bagi 2 lagi.'],
        [R`\frac{12\div6}{18\div6}=\frac{2}{3}`, '12 dan 18 sama-sama habis dibagi 6.'],
      ], R`$\dfrac23$.`, () => 48 * 3 === 72 * 2),
      c('Angka besar berujung nol', R`Sederhanakan $\dfrac{3.500}{4.200}$.`, TF.alur(['3500/4200', ['÷ 100'], '35/42', ['÷ 7'], '5/6']), R`Coret nol dulu, angkanya langsung mengecil.`, [
        [R`\frac{3500}{4200}=\frac{35}{42}`, 'Coret dua nol yang sama banyak (bagi 100).'],
        [R`\frac{35\div7}{42\div7}`, '35 = 5×7 dan 42 = 6×7.'],
        [R`=\frac56`, '5 dan 6 tidak punya faktor bersama lagi.'],
      ], R`$\dfrac56$.`, () => 3500 * 6 === 4200 * 5),
      c('Memecah akar', R`Sederhanakan $\sqrt{72}$.`, TF.alur(['√72', ['72 = 36 × 2'], '√36 × √2', ['√36 = 6'], '6√2']), R`Pilih kuadrat sempurna terbesar.`, [
        [R`72=36\times2`, 'Cari kuadrat sempurna terbesar yang membagi 72: 36.'],
        [R`\sqrt{72}=\sqrt{36}\times\sqrt2`, 'Akar perkalian boleh dipecah.'],
        [R`=6\sqrt2`, '√36 = 6 keluar, 2 tetap di dalam.'],
        [R`\text{kalau pakai }9:\ 3\sqrt8=3\times2\sqrt2`, 'Kalau yang dipilih terlalu kecil, pecah sekali lagi. Hasilnya tetap sama.'],
      ], R`$6\sqrt2$.`, () => eq(6 * Math.SQRT2, Math.sqrt(72))),
      c('Menjumlahkan akar', R`Sederhanakan $3\sqrt{12}-\sqrt{27}+\sqrt{75}$.`, TF.alur(['3√12 − √27 + √75', ['sederhanakan tiap akar'], '6√3 − 3√3 + 5√3', ['6 − 3 + 5'], '8√3']), R`Setelah semua berisi √3, tinggal hitung angka depannya.`, [
        [R`3\sqrt{12}=3\sqrt{4\times3}=6\sqrt3`, '√4 = 2, lalu dikalikan 3 yang sudah ada di depan.'],
        [R`\sqrt{27}=\sqrt{9\times3}=3\sqrt3`, 'Pakai kuadrat sempurna 9.'],
        [R`\sqrt{75}=\sqrt{25\times3}=5\sqrt3`, 'Pakai 25.'],
        [R`(6-3+5)\sqrt3=8\sqrt3`, 'Akar sejenis dihitung seperti benda yang sama.'],
      ], R`$8\sqrt3$.`, () => eq(3 * Math.sqrt(12) - Math.sqrt(27) + Math.sqrt(75), 8 * Math.sqrt(3))),
      c('Akar dalam pecahan negatif (soal jebakan)', R`Sederhanakan $\dfrac{\sqrt{108}}{-12}$.`, TF.alur(['√108 / (−12)', ['108 = 36 × 3'], '6√3 / (−12)', ['÷ 6'], '−√3 / 2']), R`Yang boleh dicoret hanya angka di luar akar.`, [
        [R`\sqrt{108}=\sqrt{36\times3}=6\sqrt3`, 'Sederhanakan akarnya dulu.'],
        [R`\frac{6\sqrt3}{-12}`, 'Positif dibagi negatif: hasilnya negatif.'],
        [R`=-\frac{6\div6}{12\div6}\sqrt3`, 'Coret 6 dengan 12. Angka 3 di dalam akar tidak boleh ikut dicoret.'],
        [R`=-\frac{\sqrt3}{2}`, 'Nilai ini akan sering muncul di trigonometri.'],
      ], R`$-\dfrac{\sqrt3}{2}$.`, () => eq(Math.sqrt(108) / -12, -Math.sqrt(3) / 2)),
    ],
    jebakan: [
      [R`$\frac{12+4}{4}=12$ (coret 4)`, R`$\frac{16}{4}=4$. Pencoretan hanya untuk **perkalian**.`],
      [R`$\sqrt{72}=36\sqrt2$`, R`36 harus diakar dulu: $6\sqrt2$.`],
      [R`$\sqrt{16}+\sqrt9=\sqrt{25}$`, R`$4+3=7$, sedangkan $\sqrt{25}=5$.`],
    ],
    pra: ['trik-porogapit', 'sd5-pecahan'], lanjut: ['lim-akar', 'smp9-pangkat'],
  });
})();

;
