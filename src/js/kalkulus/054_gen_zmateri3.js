/* gen_zmateri3.js */
/* gen_zmateri3.js: materi lengkap tahap 1c: bab Aplikasi Turunan (11 topik). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, TG = KC.TG, nd = KC.mnd, near = KC.mnear;
  const seg = (x1, y1, x2, y2, label) => ({ param: (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t], t0: 0, t1: 1, label });

  // ---------------------------------------------------------------- 1
  M('apl-ekstrem', {
    intuisi: R`Bayangkan kamu berjalan di lintasan pegunungan. Tepat di puncak bukit atau dasar lembah, tanahnya sesaat **datar**: tidak naik, tidak turun. Itu sebabnya titik tempat turunan bernilai nol ($f'=0$) adalah calon puncak atau lembah, disebut **titik kritis**. Tetapi datar belum tentu puncak (bisa hanya bahu jalan yang melandai), jadi kita masih perlu menguji: apakah kemiringan berubah dari naik ke turun (puncak), atau turun ke naik (lembah).`,
    konteks: R`Dipakai untuk mencari nilai terbesar atau terkecil suatu fungsi: laba maksimum, biaya minimum, titik tertinggi lintasan. Pada selang tertutup $[a,b]$, ekstrem mutlak ada di titik kritis atau di ujung selang.`,
    rumus: [
      [R`c\text{ titik kritis}\iff f'(c)=0\ \text{ atau } f'(c)\text{ tidak ada},\ c\in D_f`, 'Titik kritis harus berada di domain fungsi.'],
      [R`f\text{ punya ekstrem lokal di }c\Rightarrow c\text{ titik kritis}`, R`Teorema Fermat. Kebalikannya tidak berlaku: $f(x)=x^3$ punya $f'(0)=0$ tetapi tidak ada ekstrem di 0.`],
      [R`\text{Uji turunan I: } f'\ \text{berganti }(+\to-)\Rightarrow\text{maks lokal};\ (-\to+)\Rightarrow\text{min lokal}`, R`Jika tanda $f'$ tidak berganti, bukan ekstrem.`],
      [R`\text{Uji turunan II: } f'(c)=0,\ f''(c)<0\Rightarrow\text{maks};\ f''(c)>0\Rightarrow\text{min}`, R`Jika $f''(c)=0$, uji ini tidak memberi kesimpulan; pakai uji turunan I.`],
      [R`f\text{ kontinu pada }[a,b]\Rightarrow\text{ada maks dan min mutlak}`, 'Teorema Nilai Ekstrem. Bandingkan $f$ di titik kritis dan di kedua ujung.'],
    ],
    contoh: [
      { judul: 'Ekstrem lokal dengan uji turunan kedua (pemanasan)', soal: R`Tentukan titik ekstrem lokal $f(x)=x^{3}-3x^{2}-9x+5$ dan jenisnya.`,
        grafik: { xmin: -3, xmax: 5, ymin: -30, ymax: 20, curves: [{ f: (x) => x ** 3 - 3 * x * x - 9 * x + 5, label: 'f(x)' }], points: [{ x: -1, y: 10, label: 'maks lokal (−1, 10)' }, { x: 3, y: -22, label: 'min lokal (3, −22)' }], caption: R`Puncak di $x=-1$, lembah di $x=3$.` },
        langkah: [
          [R`f'(x)=3x^{2}-6x-9=3(x^{2}-2x-3)`, 'Turunkan, lalu keluarkan faktor 3.'],
          [R`f'(x)=3(x-3)(x+1)=0\;\Rightarrow\;x=3\ \text{atau}\ x=-1`, 'Faktorkan $x^2-2x-3$ (cari dua bilangan: hasil kali $-3$, jumlah $-2$). Inilah titik kritis.'],
          [R`f''(x)=6x-6`, 'Turunan kedua untuk uji.'],
          [R`f''(-1)=-12<0\Rightarrow\text{maks},\qquad f''(3)=12>0\Rightarrow\text{min}`, 'Substitusi tiap titik kritis ke $f\'\'$.'],
          [R`f(-1)=-1-3+9+5=10,\qquad f(3)=27-27-27+5=-22`, 'Hitung tinggi puncak dan lembah dari $f$ (bukan dari $f\'$).'],
        ],
        hasil: R`Maksimum lokal di $(-1,10)$ dan minimum lokal di $(3,-22)$.`,
        cek: () => { const f = (x) => x ** 3 - 3 * x * x - 9 * x + 5; return f(-1) === 10 && f(3) === -22 && near(nd(f, -1), 0, 1e-3) && near(nd(f, 3), 0, 1e-3); } },
      { judul: 'Ekstrem mutlak pada selang tertutup (jebakan ujian)', soal: R`Tentukan nilai maksimum dan minimum mutlak $f(x)=x^{3}-6x^{2}+9x+1$ pada selang $[0,4]$.`,
        grafik: { xmin: -0.3, xmax: 4.3, ymin: -1, ymax: 7, curves: [{ f: (x) => x ** 3 - 6 * x * x + 9 * x + 1, label: 'f(x)' }], hlines: [{ y: 5, label: 'maks 5' }, { y: 1, label: 'min 1' }], points: [{ x: 0, y: 1 }, { x: 1, y: 5, label: '(1, 5)' }, { x: 3, y: 1, label: '(3, 1)' }, { x: 4, y: 5, label: '(4, 5)' }], caption: R`Nilai maksimum 5 dicapai di dua titik ($x=1$ dan $x=4$); minimum 1 juga dua titik.` },
        langkah: [
          [R`f'(x)=3x^{2}-12x+9=3(x-1)(x-3)`, 'Turunkan dan faktorkan.'],
          [R`x=1,\ x=3\quad(\text{keduanya di dalam }[0,4])`, 'Titik kritis harus berada di dalam selang.'],
          [R`f(0)=1,\quad f(1)=1-6+9+1=5`, 'Nilai di ujung kiri dan titik kritis pertama.'],
          [R`f(3)=27-54+27+1=1,\quad f(4)=64-96+36+1=5`, 'Titik kritis kedua dan ujung kanan.'],
          [R`\text{terbesar}=5,\qquad \text{terkecil}=1`, 'Bandingkan keempat nilai kandidat.'],
        ],
        hasil: R`Maksimum mutlak $5$ (di $x=1$ dan $x=4$), minimum mutlak $1$ (di $x=0$ dan $x=3$).`,
        cek: () => { const f = (x) => x ** 3 - 6 * x * x + 9 * x + 1; return [f(0), f(1), f(3), f(4)].join() === '1,5,1,5'; } },
    ],
    jebakan: [
      [R`"$f'(c)=0$, jadi pasti ada puncak atau lembah di $c$"`, R`Contoh $f(x)=x^{3}$: $f'(0)=0$ tetapi tanda $f'$ tidak berganti. Cek perubahan tanda atau $f''$.`],
      [R`Pada selang tertutup hanya membandingkan titik kritis, lupa kedua ujung selang`, R`Ekstrem mutlak bisa ada di ujung. Daftar semua kandidat: titik kritis dalam selang **dan** $a$, $b$.`],
      [R`Memakai uji $f''$ lalu menyimpulkan "bukan ekstrem" saat $f''(c)=0$`, R`Saat $f''(c)=0$ ujinya tidak konklusif. Contoh $f=x^{4}$ punya minimum di 0 walau $f''(0)=0$. Pakai uji turunan I.`],
    ],
    pra: ['tur-tingkat-tinggi', 'tur-hasilbagi'], lanjut: ['apl-monoton', 'apl-optimasi', 'apl-interval'],
  });

  // ---------------------------------------------------------------- 2
  M('apl-monoton', {
    intuisi: R`Turunan adalah kemiringan. Kalau kemiringan positif, jalannya mendaki ($f$ naik); kalau negatif, jalannya menurun ($f$ turun). Jadi untuk tahu di bagian mana grafik naik atau turun, kita tidak perlu menggambar: cukup periksa **tanda $f'$** di tiap bagian. Titik-titik tempat $f'$ berganti tanda adalah titik pembagi selang.`,
    konteks: R`Dipakai untuk menentukan selang kenaikan dan penurunan, yang menjadi dasar uji turunan pertama untuk ekstrem, pembuktian pertidaksamaan, dan sketsa kurva.`,
    rumus: [
      [R`f'(x)>0\text{ pada selang }I\Rightarrow f\text{ naik pada }I`, R`Naik berarti $x_1<x_2\Rightarrow f(x_1)<f(x_2)$.`],
      [R`f'(x)<0\text{ pada selang }I\Rightarrow f\text{ turun pada }I`, R`Turun berarti $x_1<x_2\Rightarrow f(x_1)>f(x_2)$.`],
      [R`f'(x)=0\text{ pada seluruh }I\Rightarrow f\text{ konstan}`, R`Akibat dari Teorema Nilai Rata-rata.`],
      [R`\text{Titik pembagi: } f'(x)=0\ \text{ atau } f'(x)\ \text{tak ada, atau } x\notin D_f`, 'Gunakan titik-titik ini untuk memecah garis bilangan.'],
      [R`f'\ge0\text{ dengan nol hanya di titik-titik terpisah}\Rightarrow f\text{ tetap naik}`, R`Contoh: $x^3$ tetap naik meski $f'(0)=0$.`],
    ],
    contoh: [
      { judul: 'Polinom pangkat tiga (pemanasan)', soal: R`Tentukan selang naik dan turun $f(x)=x^{3}-3x$.`,
        grafik: { xmin: -2.3, xmax: 2.3, ymin: -3.5, ymax: 3.5, curves: [{ f: (x) => x ** 3 - 3 * x, label: 'f(x)' }], points: [{ x: -1, y: 2, label: '(−1, 2)' }, { x: 1, y: -2, label: '(1, −2)' }], caption: R`Naik sampai $x=-1$, turun sampai $x=1$, lalu naik lagi.` },
        langkah: [
          [R`f'(x)=3x^{2}-3=3(x-1)(x+1)`, 'Turunkan lalu faktorkan selisih kuadrat.'],
          [R`f'(x)=0\Rightarrow x=-1\ \text{atau}\ x=1`, 'Titik pembagi garis bilangan.'],
          [R`x<-1:\ f'(-2)=9>0;\quad -1<x<1:\ f'(0)=-3<0;\quad x>1:\ f'(2)=9>0`, 'Ambil satu titik uji di tiap selang, hitung tandanya.'],
          [R`\text{naik: }(-\infty,-1)\cup(1,\infty),\qquad \text{turun: }(-1,1)`, 'Tulis kesimpulan sebagai selang.'],
        ],
        hasil: R`Naik pada $(-\infty,-1)$ dan $(1,\infty)$; turun pada $(-1,1)$.`,
        cek: () => { const d = (x) => 3 * x * x - 3; return d(-2) > 0 && d(0) < 0 && d(2) > 0; } },
      { judul: 'Domain terbatas (jebakan ujian)', soal: R`Tentukan selang naik dan turun $f(x)=x\ln x$.`,
        grafik: { xmin: 0.02, xmax: 3, ymin: -0.7, ymax: 3.6, curves: [{ f: (x) => x * Math.log(x), label: 'f(x) = x ln x' }], points: [{ x: 1 / Math.E, y: -1 / Math.E, label: '(1/e, −1/e)' }], caption: R`Grafik hanya ada untuk $x>0$; lembahnya di $x=\frac1e$.` },
        langkah: [
          [R`D_f=\{x:\ x>0\}`, R`$\ln x$ hanya terdefinisi untuk $x>0$; semua selang harus berada di dalam domain.`],
          [R`f'(x)=\ln x+x\cdot\frac1x=\ln x+1`, 'Aturan hasil kali.'],
          [R`f'(x)=0\Rightarrow\ln x=-1\Rightarrow x=e^{-1}=\frac1e`, R`Selesaikan $\ln x=-1$ dengan mengeksponenkan.`],
          [R`0<x<\tfrac1e:\ f'(0{,}1)=\ln0{,}1+1\approx-1{,}30<0;\quad x>\tfrac1e:\ f'(1)=1>0`, 'Tanda di tiap selang.'],
          [R`\text{turun: }\left(0,\tfrac1e\right),\qquad \text{naik: }\left(\tfrac1e,\infty\right)`, 'Selang pertama dimulai dari 0, bukan dari $-\\infty$.'],
        ],
        hasil: R`Turun pada $\left(0,\dfrac1e\right)$ dan naik pada $\left(\dfrac1e,\infty\right)$.`,
        cek: () => near(nd((x) => x * Math.log(x), 1 / Math.E), 0, 1e-3) && Math.log(0.1) + 1 < 0 },
    ],
    jebakan: [
      [R`"$f'(0)=0$ pada $f=x^{3}$ berarti grafik berhenti naik di 0"`, R`$f'$ tidak berganti tanda di 0 ($f'\ge0$ di kedua sisi), jadi $x^{3}$ naik di seluruh $\mathbb R$.`],
      [R`Menyebut selang di luar domain, mis. turun pada $(-\infty,\tfrac1e)$ untuk $x\ln x$`, R`Tentukan domain dulu, lalu batasi semua selang di dalamnya.`],
      [R`Hanya menguji satu titik lalu menyimpulkan seluruh garis bilangan`, R`Tanda $f'$ bisa berganti di tiap titik pembagi. Ambil satu titik uji **di setiap selang**.`],
    ],
    pra: ['tur-pangkat', 'tur-hasilkali'], lanjut: ['apl-ekstrem', 'apl-belok', 'apl-mvt'],
  });

  // ---------------------------------------------------------------- 3
  M('apl-belok', {
    intuisi: R`Kecekungan menjelaskan bagaimana kurva melengkung. **Cekung ke atas** seperti mangkuk yang bisa menampung air ($f''>0$, kemiringannya makin besar). **Cekung ke bawah** seperti bukit atau topi ($f''<0$, kemiringannya makin kecil). **Titik belok** adalah titik tempat kurva berganti dari satu jenis lengkungan ke yang lain, seperti saat pengemudi membalik arah setir di tikungan berbentuk S.`,
    konteks: R`Dipakai untuk menggambar kurva secara akurat, mengenali titik perubahan laju pertumbuhan (kapan pertumbuhan mulai melambat), dan sebagai uji ekstrem.`,
    rumus: [
      [R`f''(x)>0\text{ pada }I\Rightarrow f\text{ cekung ke atas}`, R`Kurva berada di atas garis singgungnya.`],
      [R`f''(x)<0\text{ pada }I\Rightarrow f\text{ cekung ke bawah}`, R`Kurva berada di bawah garis singgungnya.`],
      [R`c\text{ titik belok}\iff f\text{ kontinu di }c\ \text{dan } f''\text{ berganti tanda di }c`, R`Calon: $f''(c)=0$ atau $f''(c)$ tak ada.`],
      [R`f''(c)=0\ \not\Rightarrow\ c\text{ titik belok}`, R`Contoh $f=x^4$: $f''(0)=0$ tetapi $f''\ge0$ di kedua sisi.`],
      [R`\text{Di titik belok, kemiringan }f'\text{ mencapai ekstrem}`, 'Kurva paling curam (atau paling landai) di titik belok.'],
    ],
    contoh: [
      { judul: 'Satu titik belok (pemanasan)', soal: R`Tentukan selang kecekungan dan titik belok $f(x)=x^{3}-6x^{2}+9x+1$.`,
        grafik: { xmin: -0.5, xmax: 4.5, ymin: -1, ymax: 8, curves: [{ f: (x) => x ** 3 - 6 * x * x + 9 * x + 1, label: 'f(x)' }, { f: (x) => 3 - 3 * (x - 2), label: 'singgung di titik belok' }], points: [{ x: 2, y: 3, label: 'belok (2, 3)' }], caption: R`Singgung di titik belok menembus kurva: kurva berganti dari cekung bawah ke cekung atas.` },
        langkah: [
          [R`f'(x)=3x^{2}-12x+9,\qquad f''(x)=6x-12`, 'Turunkan dua kali.'],
          [R`f''(x)=0\Rightarrow x=2`, 'Calon titik belok.'],
          [R`x<2:\ f''(0)=-12<0\ (\text{cekung bawah});\quad x>2:\ f''(3)=6>0\ (\text{cekung atas})`, 'Tanda $f\'\'$ berganti, jadi $x=2$ benar-benar titik belok.'],
          [R`f(2)=8-24+18+1=3`, 'Cari koordinat $y$: titik belok ditulis sebagai pasangan $(x,y)$.'],
        ],
        hasil: R`Cekung bawah pada $(-\infty,2)$, cekung atas pada $(2,\infty)$, titik belok $(2,3)$.`,
        cek: () => { const f = (x) => x ** 3 - 6 * x * x + 9 * x + 1; return f(2) === 3 && near(nd((x) => 3 * x * x - 12 * x + 9, 2), 0, 1e-3); } },
      { judul: 'Dua titik belok', soal: R`Tentukan titik belok $f(x)=x^{4}-4x^{3}$.`,
        grafik: { xmin: -1, xmax: 3.6, ymin: -25, ymax: 10, curves: [{ f: (x) => x ** 4 - 4 * x ** 3, label: 'f(x)' }], points: [{ x: 0, y: 0, label: 'belok (0, 0)' }, { x: 2, y: -16, label: 'belok (2, −16)' }], caption: R`Kurva berganti kecekungan di $x=0$ dan di $x=2$.` },
        langkah: [
          [R`f'(x)=4x^{3}-12x^{2},\qquad f''(x)=12x^{2}-24x=12x(x-2)`, 'Turunkan dua kali lalu faktorkan.'],
          [R`f''(x)=0\Rightarrow x=0\ \text{atau}\ x=2`, 'Dua calon titik belok.'],
          [R`x<0:\ f''(-1)=36>0;\quad 0<x<2:\ f''(1)=-12<0;\quad x>2:\ f''(3)=36>0`, 'Tanda $f\'\'$ berganti di kedua titik.'],
          [R`f(0)=0,\qquad f(2)=16-32=-16`, 'Koordinat $y$ kedua titik belok.'],
        ],
        hasil: R`Titik belok $(0,0)$ dan $(2,-16)$.`,
        cek: () => { const g = (x) => 12 * x * x - 24 * x; return g(-1) > 0 && g(1) < 0 && g(3) > 0 && 16 - 32 === -16; } },
    ],
    jebakan: [
      [R`"$f''(c)=0$, jadi $c$ pasti titik belok"`, R`Untuk $f=x^{4}$, $f''(0)=0$ tetapi $f''$ tidak berganti tanda: bukan titik belok. Periksa tanda di kedua sisi.`],
      [R`Mengira cekung ke atas berarti kurva sedang naik`, R`Cekung berkaitan dengan $f''$, naik/turun dengan $f'$. Mangkuk cekung atas bisa sedang turun (di sisi kirinya).`],
      [R`Menulis titik belok hanya dengan nilai $x$`, R`Titik belok adalah titik pada kurva: tulis $(x,f(x))$.`],
    ],
    pra: ['tur-tingkat-tinggi', 'apl-monoton'], lanjut: ['apl-interval', 'apl-ekstrem'],
  });

  // ---------------------------------------------------------------- 4
  M('apl-optimasi', {
    intuisi: R`Optimasi adalah mencari yang **terbaik** (terluas, termurah, tercepat) di antara semua kemungkinan yang diizinkan. Idenya: ubah soal cerita menjadi satu fungsi dengan satu variabel, lalu cari puncak atau lembahnya dengan turunan. Bagian tersulit bukan turunannya, melainkan menyusun fungsi dari kalimat soal dan memakai kendala untuk menghilangkan variabel ekstra.`,
    konteks: R`Dipakai untuk soal cerita seperti pagar dengan luas maksimum, kemasan dengan bahan minimum, kotak dengan volume maksimum, atau jarak dan waktu tempuh minimum.`,
    rumus: [
      [R`\text{Langkah: gambar}\to\text{variabel}\to f(\text{tujuan})\to\text{kendala}\to f(x)\to f'(x)=0\to\text{uji}`, 'Tuliskan tiap langkah; jangan lompat.'],
      [R`K=2(p+\ell),\qquad L=p\,\ell`, 'Persegi panjang: keliling dan luas.'],
      [R`V=\pi r^{2}h,\qquad A_{\text{tertutup}}=2\pi r^{2}+2\pi r h`, 'Silinder: volume dan luas permukaan.'],
      [R`V_{\text{kotak}}=x(a-2x)^{2},\quad 0<x<\tfrac a2`, 'Kotak terbuka dari karton persegi sisi $a$ dengan sudut dipotong $x\times x$.'],
      [R`f'(c)=0,\ f''(c)<0\Rightarrow\max;\quad f''(c)>0\Rightarrow\min`, 'Uji jenis ekstrem; periksa juga ujung domain.'],
    ],
    contoh: [
      { judul: 'Pagar dengan luas maksimum (pemanasan)', soal: R`Kawat sepanjang 100 m dipakai membuat pagar persegi panjang. Tentukan ukuran agar luasnya maksimum.`,
        grafik: { xmin: 0, xmax: 50, ymin: 0, ymax: 700, curves: [{ f: (p) => p * (50 - p), label: 'L(p) = p(50 − p)' }], points: [{ x: 25, y: 625, label: 'maks (25, 625)' }], caption: R`Luas sebagai fungsi panjang $p$: puncaknya di $p=25$.` },
        langkah: [
          [R`2(p+\ell)=100\;\Rightarrow\;\ell=50-p`, 'Kendala keliling dipakai untuk menyatakan $\\ell$ dalam $p$.'],
          [R`L(p)=p\,\ell=p(50-p)=50p-p^{2},\quad 0<p<50`, 'Fungsi tujuan (luas) dengan domain.'],
          [R`L'(p)=50-2p=0\Rightarrow p=25`, 'Titik kritis.'],
          [R`L''(p)=-2<0\Rightarrow\text{maksimum}`, 'Uji jenis ekstrem.'],
          [R`\ell=50-25=25,\qquad L=25\cdot25=625`, 'Ukuran optimal: persegi 25 m $\\times$ 25 m, luas 625 m².'],
        ],
        hasil: R`Ukuran $25\text{ m}\times25\text{ m}$ (persegi), luas maksimum $625\ \text{m}^{2}$.`,
        cek: () => 50 * 25 - 625 === 625 && near(nd((p) => p * (50 - p), 25), 0, 1e-3) },
      { judul: 'Kaleng dengan bahan minimum (jebakan ujian)', soal: R`Sebuah kaleng silinder tertutup bervolume $1000\ \text{cm}^{3}$. Tentukan jari-jari $r$ dan tinggi $h$ agar bahan (luas permukaan) minimum.`,
        grafik: (() => { const rr = Math.cbrt(500 / Math.PI), A = (r) => 2 * Math.PI * r * r + 2000 / r; return { xmin: 2, xmax: 10, ymin: 400, ymax: 1100, curves: [{ f: A, label: 'A(r)' }], points: [{ x: rr, y: A(rr), label: 'min (5,42; 553,6)' }], caption: R`Luas permukaan terhadap jari-jari: minimum di $r\approx5{,}42$ cm.` }; })(),
        langkah: [
          [R`\pi r^{2}h=1000\;\Rightarrow\;h=\frac{1000}{\pi r^{2}}`, 'Kendala volume menghilangkan $h$.'],
          [R`A(r)=2\pi r^{2}+2\pi r h=2\pi r^{2}+\frac{2000}{r}`, R`Substitusi $h$: $2\pi r\cdot\frac{1000}{\pi r^2}=\frac{2000}{r}$.`],
          [R`A'(r)=4\pi r-\frac{2000}{r^{2}}=0\;\Rightarrow\;r^{3}=\frac{500}{\pi}`, 'Samakan nol lalu kalikan $r^2$ dan bagi $4\\pi$: $4\\pi r^3=2000$.'],
          [R`r=\sqrt[3]{\tfrac{500}{\pi}}\approx5{,}42\ \text{cm}`, 'Hitung akar pangkat tiga.'],
          [R`A''(r)=4\pi+\frac{4000}{r^{3}}>0\Rightarrow\text{minimum}`, 'Positif untuk $r>0$.'],
          [R`h=\frac{1000}{\pi r^{2}}=2r\approx10{,}84\ \text{cm}`, R`Karena $\pi r^3=500$, diperoleh $h=\frac{1000}{\pi r^2}=\frac{2\pi r^3}{\pi r^2}=2r$.`],
        ],
        hasil: R`$r\approx5{,}42$ cm dan $h=2r\approx10{,}84$ cm (tinggi sama dengan diameter); luas minimum $\approx553{,}6\ \text{cm}^{2}$.`,
        cek: () => { const r = Math.cbrt(500 / Math.PI), h = 1000 / (Math.PI * r * r), A = (x) => 2 * Math.PI * x * x + 2000 / x; return near(h, 2 * r) && near(nd(A, r), 0, 1e-3) && near(A(r), 553.58, 1e-3); } },
    ],
    jebakan: [
      [R`Menurunkan fungsi yang masih berisi dua variabel (kendala tidak dipakai)`, R`Gunakan kendala untuk menyatakan satu variabel dengan variabel lain, sehingga fungsi hanya bergantung pada satu variabel.`],
      [R`Tidak memeriksa domain dan ujungnya (mis. $0<p<50$)`, R`Bandingkan nilai di titik kritis dengan perilaku di ujung domain, atau pakai uji turunan kedua.`],
      [R`Menjawab nilai variabel padahal soal menanyakan nilai maksimum (menjawab 25, bukan 625)`, R`Baca ulang pertanyaan: ukuran, atau nilai optimum? Sering diminta keduanya.`],
    ],
    pra: ['apl-ekstrem', 'tur-hasilkali'], lanjut: ['apl-jarak', 'apl-ekonomi', 'mul-lagrange'],
  });

  // ---------------------------------------------------------------- 5
  M('apl-laju', {
    intuisi: R`Saat balon ditiup, volume, jari-jari, dan luas permukaannya berubah **bersamaan** terhadap waktu, tetapi dengan kecepatan yang berbeda dan saling terkait lewat rumus geometri. Kalau kita tahu seberapa cepat satu besaran berubah, rumus yang menghubungkannya memungkinkan kita menghitung kecepatan perubahan besaran lain. Caranya: tulis hubungan antar besaran, **turunkan terhadap waktu $t$** (aturan rantai!), baru masukkan nilai sesaat yang diketahui.`,
    konteks: R`Dipakai untuk soal tangga yang meluncur, balon atau tangki yang terisi, bayangan yang memanjang, dan dua kendaraan yang menjauh. Kata kunci: "laju", "sedang bertambah", "pada saat".`,
    rumus: [
      [R`\text{Langkah: gambar}\to\text{hubungan}\to\dfrac{d}{dt}\to\text{substitusi nilai sesaat}`, R`Substitusi nilai sesaat **setelah** diturunkan, bukan sebelum.`],
      [R`V=\tfrac43\pi r^{3}\Rightarrow\frac{dV}{dt}=4\pi r^{2}\frac{dr}{dt}`, 'Bola.'],
      [R`A=\pi r^{2}\Rightarrow\frac{dA}{dt}=2\pi r\frac{dr}{dt}`, 'Lingkaran.'],
      [R`x^{2}+y^{2}=z^{2}\Rightarrow x\frac{dx}{dt}+y\frac{dy}{dt}=z\frac{dz}{dt}`, 'Hubungan Pythagoras (tangga, jarak dua benda).'],
      [R`V=\tfrac13\pi r^{2}h,\quad \frac rh=\text{konstan (segitiga sebangun)}`, 'Kerucut: gunakan kesebangunan untuk menghilangkan satu variabel.'],
    ],
    contoh: [
      { judul: 'Balon yang ditiup (pemanasan)', soal: R`Udara dipompa ke balon bola dengan laju $100\ \text{cm}^{3}/\text{s}$. Seberapa cepat jari-jarinya bertambah saat $r=10$ cm?`,
        grafik: TG((r) => (4 / 3) * Math.PI * r ** 3, (r) => 4 * Math.PI * r * r, 10, 0, 14, { ymin: 0, ymax: 11500, pl: '(10, 4189)', cap: R`Kemiringan kurva $V(r)$ di $r=10$ adalah $\frac{dV}{dr}=400\pi\approx1257$. Karena $\frac{dV}{dt}=\frac{dV}{dr}\cdot\frac{dr}{dt}$, laju jari-jari $=\frac{100}{400\pi}$.` }),
        langkah: [
          [R`V=\tfrac43\pi r^{3}`, 'Hubungan volume dan jari-jari bola.'],
          [R`\frac{dV}{dt}=4\pi r^{2}\,\frac{dr}{dt}`, R`Turunkan terhadap $t$; $r$ bergantung pada $t$, jadi ada faktor $\frac{dr}{dt}$.`],
          [R`100=4\pi(10)^{2}\,\frac{dr}{dt}=400\pi\,\frac{dr}{dt}`, 'Substitusi $\\frac{dV}{dt}=100$ dan $r=10$ (setelah diturunkan).'],
          [R`\frac{dr}{dt}=\frac{100}{400\pi}=\frac{1}{4\pi}\approx0{,}0796\ \text{cm/s}`, 'Selesaikan.'],
        ],
        hasil: R`Jari-jari bertambah dengan laju $\dfrac{1}{4\pi}\approx0{,}08$ cm/s.`,
        cek: () => near(100 / (4 * Math.PI * 100), 1 / (4 * Math.PI)) },
      { judul: 'Tangga yang meluncur (jebakan ujian)', soal: R`Tangga 5 m bersandar pada dinding tegak. Ujung bawahnya ditarik menjauhi dinding dengan laju $1\ \text{m/s}$. Seberapa cepat ujung atas bergeser turun saat ujung bawah berjarak 3 m dari dinding?`,
        grafik: (() => { const g = TG((x) => Math.sqrt(25 - x * x), (x) => -x / Math.sqrt(25 - x * x), 3, 0, 5, { ymin: 0, ymax: 5.6, pl: '(3, 4)', cap: R`Ujung atas tangga berada pada $y=\sqrt{25-x^{2}}$. Kemiringan $-\frac34$ berarti $y$ turun $\frac34$ satuan untuk tiap 1 satuan $x$; karena $x$ bertambah 1 m/s, $y$ turun $0{,}75$ m/s.` }); g.curves[1].label = 'singgung (kemiringan −3/4)'; return g; })(),
        langkah: [
          [R`x^{2}+y^{2}=25`, 'Hubungan Pythagoras; panjang tangga tetap.'],
          [R`2x\frac{dx}{dt}+2y\frac{dy}{dt}=0`, 'Turunkan kedua ruas terhadap $t$ (implisit).'],
          [R`x=3\Rightarrow y=\sqrt{25-9}=4`, 'Cari $y$ pada saat itu dari hubungan awal.'],
          [R`2(3)(1)+2(4)\frac{dy}{dt}=0`, R`Substitusi $x=3$, $\frac{dx}{dt}=1$, $y=4$.`],
          [R`\frac{dy}{dt}=-\frac{6}{8}=-\frac34\ \text{m/s}`, 'Tanda minus berarti $y$ berkurang (ujung atas turun).'],
        ],
        hasil: R`Ujung atas turun dengan laju $\dfrac34=0{,}75$ m/s ($\dfrac{dy}{dt}=-0{,}75$).`,
        cek: () => near(-(3 * 1) / 4, -0.75) && 9 + 16 === 25 },
    ],
    jebakan: [
      [R`Mensubstitusi $r=10$ **sebelum** menurunkan, sehingga $V=\frac43\pi\cdot1000$ konstan dan turunannya 0`, R`Nilai sesaat hanya dimasukkan setelah turunan terhadap $t$.`],
      [R`$\dfrac{dV}{dt}=4\pi r^{2}$ (lupa faktor $\frac{dr}{dt}$)`, R`$\dfrac{dV}{dt}=4\pi r^{2}\,\dfrac{dr}{dt}$. $r$ adalah fungsi dari $t$.`],
      [R`Mengabaikan tanda dan satuan jawaban (mis. laju turun ditulis positif tanpa penjelasan)`, R`Tanda negatif berarti berkurang. Tulis arah dan satuan (m/s, cm/s).`],
    ],
    pra: ['tur-implisit', 'tur-rantai'], lanjut: ['apl-optimasi', 'apl-linear'],
  });

  // ---------------------------------------------------------------- 6
  M('apl-newton', {
    intuisi: R`Misalkan kamu ingin menemukan titik tempat kurva memotong sumbu-$x$ (akar), tetapi persamaannya tidak bisa diselesaikan dengan aljabar. Tebak sebuah titik awal, gambar garis singgung di sana, lalu lihat di mana garis singgung itu memotong sumbu-$x$. Titik potong itu hampir selalu lebih dekat ke akar daripada tebakan semula. Ulangi, dan tebakan cepat "mengunci" ke akar: jumlah digit benar kira-kira berlipat dua tiap iterasi.`,
    konteks: R`Dipakai untuk mencari hampiran akar persamaan seperti $x^{3}-x-1=0$ atau $\cos x=x$, menghitung $\sqrt{a}$ tanpa kalkulator, dan menjadi dasar banyak algoritma numerik di komputer.`,
    rumus: [
      [R`x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}`, R`Syarat: $f'(x_n)\neq0$. Berhenti bila $|x_{n+1}-x_n|$ cukup kecil.`],
      [R`x_{n+1}=\frac12\left(x_n+\frac{a}{x_n}\right)`, R`Untuk $f(x)=x^{2}-a$: menghampiri $\sqrt a$ (metode Babilonia).`],
      [R`\text{garis singgung di }x_n:\ y=f(x_n)+f'(x_n)(x-x_n)`, R`Memotong sumbu-$x$ ($y=0$) di $x_{n+1}$.`],
      [R`|e_{n+1}|\approx\left|\frac{f''(r)}{2f'(r)}\right|e_n^{\,2}`, 'Konvergensi kuadratik bila tebakan cukup dekat dengan akar $r$ dan $f\'(r)\\neq0$.'],
      [R`\text{gagal bila: }f'(x_n)=0,\ \text{tebakan jauh, atau iterasi berputar}`, 'Selalu periksa $f(x_n)$ mendekati 0.'],
    ],
    contoh: [
      { judul: 'Menghampiri akar dua (pemanasan)', soal: R`Gunakan metode Newton dengan $f(x)=x^{2}-2$ dan tebakan awal $x_0=1$ untuk menghampiri $\sqrt2$. Hitung $x_1$, $x_2$, $x_3$.`,
        grafik: (() => { const g = TG((x) => x * x - 2, (x) => 2 * x, 1, 0, 2.5, { ymin: -2.5, ymax: 4.2, pl: 'x₀ = 1', tl: 'singgung di x₀' }); g.points.push({ x: 1.5, y: 0, label: 'x₁ = 1,5' }); g.caption = R`Garis singgung di $x_0=1$ memotong sumbu-$x$ di $x_1=1{,}5$, lebih dekat ke akar $\sqrt2\approx1{,}4142$.`; return g; })(),
        langkah: [
          [R`f'(x)=2x,\qquad x_{n+1}=x_n-\frac{x_n^{2}-2}{2x_n}`, 'Turunan dan rumus iterasi.'],
          [R`x_1=1-\frac{1-2}{2}=1+\frac12=1{,}5`, 'Substitusi $x_0=1$.'],
          [R`x_2=1{,}5-\frac{2{,}25-2}{3}=1{,}5-\frac{0{,}25}{3}\approx1{,}41667`, 'Substitusi $x_1=1{,}5$.'],
          [R`x_3=1{,}41667-\frac{(1{,}41667)^{2}-2}{2(1{,}41667)}\approx1{,}41422`, R`$(1{,}41667)^2\approx2{,}00694$; selisih $0{,}00694$ dibagi $2{,}8333$ menghasilkan $0{,}00245$.`],
          [R`\sqrt2\approx1{,}41421356`, 'Bandingkan: tiga iterasi sudah benar sampai 5 angka desimal.'],
        ],
        hasil: R`$x_1=1{,}5$, $x_2\approx1{,}41667$, $x_3\approx1{,}41422$ (nilai sebenarnya $\sqrt2\approx1{,}41421$).`,
        cek: () => { let x = 1; const xs = []; for (let i = 0; i < 3; i++) { x = x - (x * x - 2) / (2 * x); xs.push(x); } return near(xs[0], 1.5) && near(xs[1], 1.41667, 1e-4) && near(xs[2], 1.41422, 1e-4); } },
      { judul: 'Akar persamaan pangkat tiga', soal: R`Hampiri akar $x^{3}-x-1=0$ dengan $x_0=1{,}5$. Hitung $x_1$ dan $x_2$.`,
        grafik: (() => { const g = TG((x) => x ** 3 - x - 1, (x) => 3 * x * x - 1, 1.5, 0.8, 2, { ymin: -2, ymax: 3, pl: 'x₀ = 1,5' }); g.points.push({ x: 1.34783, y: 0, label: 'x₁ ≈ 1,348' }); g.caption = R`Akarnya sekitar $1{,}3247$. Garis singgung di $x_0=1{,}5$ memotong sumbu-$x$ di $x_1\approx1{,}348$.`; return g; })(),
        langkah: [
          [R`f(x)=x^{3}-x-1,\qquad f'(x)=3x^{2}-1`, 'Siapkan $f$ dan $f\'$.'],
          [R`f(1{,}5)=3{,}375-1{,}5-1=0{,}875,\qquad f'(1{,}5)=6{,}75-1=5{,}75`, 'Hitung di tebakan awal.'],
          [R`x_1=1{,}5-\frac{0{,}875}{5{,}75}\approx1{,}5-0{,}15217=1{,}34783`, 'Iterasi pertama.'],
          [R`f(x_1)\approx0{,}10068,\qquad f'(x_1)\approx4{,}44996`, 'Hitung di $x_1$: $x_1^2\\approx1{,}81665$, $x_1^3\\approx2{,}44852$.'],
          [R`x_2\approx1{,}34783-\frac{0{,}10068}{4{,}44996}\approx1{,}32520`, 'Iterasi kedua; akar sebenarnya $\\approx1{,}32472$.'],
        ],
        hasil: R`$x_1\approx1{,}3478$ dan $x_2\approx1{,}3252$ (akar sebenarnya $\approx1{,}3247$).`,
        cek: () => { const f = (x) => x ** 3 - x - 1, d = (x) => 3 * x * x - 1; const x1 = 1.5 - f(1.5) / d(1.5), x2 = x1 - f(x1) / d(x1); return near(x1, 1.34783, 1e-4) && near(x2, 1.3252, 1e-3); } },
    ],
    jebakan: [
      [R`Memilih tebakan awal dengan $f'(x_0)=0$ (singgung mendatar)`, R`Garis mendatar tidak memotong sumbu-$x$ (pembagian oleh 0). Pilih tebakan lain.`],
      [R`Menulis $x_{n+1}=x_n+\dfrac{f(x_n)}{f'(x_n)}$ (tanda plus)`, R`Tanda minus: $x_{n+1}=x_n-\dfrac{f(x_n)}{f'(x_n)}$.`],
      [R`Tebakan awal jauh dari akar sehingga iterasi melompat ke akar lain atau menyebar`, R`Sketsa grafik atau pakai teorema nilai antara untuk mencari selang akar, lalu mulai dari tebakan dekat.`],
    ],
    pra: ['tur-singgung', 'lim-ivt'], lanjut: ['apl-linear', 'der-galat', 'int-numerik'],
  });

  // ---------------------------------------------------------------- 7
  M('apl-mvt', {
    intuisi: R`Kalau kamu menempuh 120 km dalam 2 jam, kecepatan rata-ratamu 60 km/jam. Kecepatan sesaat tidak mungkin selalu di atas atau selalu di bawah 60; pasti ada satu saat speedometer menunjuk tepat 60. Itulah Teorema Nilai Rata-rata. **Teorema Rolle** adalah kasus khusus: kalau kamu berangkat dan kembali ke ketinggian yang sama, di suatu saat kamu pasti pernah berada di puncak (atau lembah) tempat kemiringannya nol.`,
    konteks: R`Dipakai untuk membuktikan bahwa turunan nol berarti fungsi konstan, bahwa tanda turunan menentukan naik/turun, pembuktian pertidaksamaan, dan soal "tentukan nilai $c$ yang dijamin teorema".`,
    rumus: [
      [R`\text{Rolle: }f\text{ kontinu pada }[a,b],\ \text{terdiferensialkan pada }(a,b),\ f(a)=f(b)\Rightarrow\exists c\in(a,b):\ f'(c)=0`, R`Ketiga syarat harus dipenuhi.`],
      [R`\text{TNRT: }\exists c\in(a,b):\quad f'(c)=\frac{f(b)-f(a)}{b-a}`, 'Syarat: kontinu di $[a,b]$ dan terdiferensialkan di $(a,b)$.'],
      [R`f'(x)=0\ \forall x\in I\Rightarrow f\text{ konstan}`, 'Akibat TNRT.'],
      [R`f'(x)=g'(x)\ \forall x\in I\Rightarrow f(x)=g(x)+C`, 'Dua fungsi dengan turunan sama hanya berbeda konstanta.'],
      [R`\text{Garis potong }(a,f(a))\text{--}(b,f(b))\ \parallel\ \text{garis singgung di }c`, 'Arti geometrisnya.'],
    ],
    contoh: [
      { judul: 'Teorema Rolle (pemanasan)', soal: R`Tunjukkan bahwa $f(x)=x^{2}-4x+3$ memenuhi syarat Rolle pada $[1,3]$ dan tentukan $c$.`,
        grafik: TG((x) => x * x - 4 * x + 3, (x) => 2 * x - 4, 2, 0, 4, { ymin: -1.6, ymax: 3.5, pl: 'c = 2, f(2) = −1', tl: 'singgung mendatar', cap: R`Titik ujung $(1,0)$ dan $(3,0)$ sama tinggi; di antaranya ada titik dengan singgung mendatar.` }),
        langkah: [
          [R`f\text{ polinom}\Rightarrow\text{kontinu di }[1,3]\text{ dan terdiferensialkan di }(1,3)`, 'Dua syarat pertama terpenuhi.'],
          [R`f(1)=1-4+3=0,\qquad f(3)=9-12+3=0`, 'Syarat ketiga: $f(1)=f(3)$.'],
          [R`f'(x)=2x-4=0`, 'Cari $c$ yang menjadikan turunan nol.'],
          [R`c=2\in(1,3)`, 'Memang berada di dalam selang.'],
        ],
        hasil: R`Syarat Rolle terpenuhi dan $c=2$.`,
        cek: () => 1 - 4 + 3 === 0 && 9 - 12 + 3 === 0 && 2 * 2 - 4 === 0 },
      { judul: 'Teorema Nilai Rata-rata dengan akar', soal: R`Tentukan $c$ pada TNRT untuk $f(x)=\sqrt{x}$ pada $[1,9]$.`,
        grafik: { xmin: 0, xmax: 10, ymin: 0, ymax: 3.6, curves: [{ f: Math.sqrt, label: 'f(x) = √x' }, { f: (x) => 1 + (x - 1) / 4, label: 'garis potong' }, { f: (x) => 2 + (x - 4) / 4, label: 'singgung di c = 4' }], points: [{ x: 1, y: 1, label: '(1, 1)' }, { x: 9, y: 3, label: '(9, 3)' }, { x: 4, y: 2, label: 'c = 4' }], caption: R`Garis singgung di $c=4$ sejajar dengan garis potong kedua ujung.` },
        langkah: [
          [R`f\text{ kontinu pada }[1,9],\ \text{terdiferensialkan pada }(1,9)`, R`$\sqrt x$ mulus di $x>0$, jadi syarat terpenuhi.`],
          [R`\frac{f(9)-f(1)}{9-1}=\frac{3-1}{8}=\frac14`, 'Kemiringan garis potong.'],
          [R`f'(c)=\frac{1}{2\sqrt c}=\frac14`, 'Samakan dengan turunan.'],
          [R`\sqrt c=2\Rightarrow c=4`, R`Kalikan silang: $2\sqrt c=4$.`],
          [R`4\in(1,9)\ \checkmark`, 'Nilai $c$ berada di dalam selang. Perhatikan: $c\\neq5$ (titik tengah).'],
        ],
        hasil: R`$c=4$.`,
        cek: () => near(nd(Math.sqrt, 4), (3 - 1) / 8) },
    ],
    jebakan: [
      [R`Memakai Rolle pada $f(x)=|x|$ di $[-1,1]$ karena $f(-1)=f(1)$`, R`$f$ tidak terdiferensialkan di 0, syarat Rolle gagal. Memang tidak ada $c$ dengan $f'(c)=0$.`],
      [R`Mengira $c$ selalu titik tengah $\frac{a+b}{2}$`, R`$c$ ditentukan dari $f'(c)=\frac{f(b)-f(a)}{b-a}$. Pada $\sqrt x$ di $[1,9]$, $c=4$, bukan 5.`],
      [R`Memakai TNRT pada $f(x)=\frac1x$ di $[-1,1]$`, R`$f$ tidak kontinu di $x=0$ (tidak terdefinisi), sehingga teorema tidak berlaku.`],
    ],
    pra: ['lim-kontinu', 'tur-singgung'], lanjut: ['apl-monoton', 'int-tfk'],
  });

  // ---------------------------------------------------------------- 8
  M('apl-interval', {
    intuisi: R`Menggambar kurva ibarat membuat peta: pertama tandai **batas wilayah** (domain dan asimtot), lalu **tempat yang pasti dilewati** (titik potong), kemudian **arah jalan** ($f'$: naik atau turun), dan **cara jalan melengkung** ($f''$: cekung). Dengan semua informasi ini, bentuk kurva praktis terkunci dan kamu bisa menggambarnya tanpa menghitung puluhan titik.`,
    konteks: R`Dipakai untuk sketsa grafik fungsi dan soal "analisis fungsi secara lengkap" di ujian: selang naik/turun, ekstrem, kecekungan, titik belok, dan asimtot dalam satu soal.`,
    rumus: [
      [R`\text{1. Domain, simetri: }f(-x)=f(x)\ (\text{genap}),\ f(-x)=-f(x)\ (\text{ganjil})`, 'Simetri mengurangi pekerjaan setengahnya.'],
      [R`\text{2. Titik potong: }x=0\Rightarrow y=f(0);\quad y=0\Rightarrow f(x)=0`, 'Titik yang pasti dilalui kurva.'],
      [R`\text{3. Asimtot: tegak }x=c\ (\text{penyebut }0);\ \text{datar }y=L=\lim_{x\to\pm\infty}f(x);\ \text{miring }y=mx+n`, 'Pecahan rasional dengan derajat pembilang = penyebut + 1 punya asimtot miring (lakukan pembagian).'],
      [R`\text{4. }f'\ \to\ \text{naik/turun, ekstrem lokal}`, 'Titik kritis dan tabel tanda.'],
      [R`\text{5. }f''\ \to\ \text{cekung atas/bawah, titik belok}`, 'Tabel tanda $f\'\'$.'],
      [R`\text{6. Gabungkan dalam tabel lalu gambar}`, 'Hubungkan titik dengan mulus sesuai arah dan kecekungan; jangan menyeberang asimtot tegak.'],
    ],
    contoh: [
      { judul: 'Polinom pangkat tiga (pemanasan)', soal: R`Analisis lengkap $f(x)=x^{3}-3x^{2}+2$: ekstrem, titik belok, dan sketsa.`,
        grafik: { xmin: -1.5, xmax: 3.5, ymin: -4, ymax: 5, curves: [{ f: (x) => x ** 3 - 3 * x * x + 2, label: 'f(x)' }], points: [{ x: 0, y: 2, label: 'maks (0, 2)' }, { x: 2, y: -2, label: 'min (2, −2)' }, { x: 1, y: 0, label: 'belok (1, 0)' }], caption: R`Naik, turun, lalu naik; cekung bawah di kiri titik belok dan cekung atas di kanannya.` },
        langkah: [
          [R`D_f=\mathbb R;\quad f(0)=2\ \Rightarrow\ \text{titik potong }y:\ (0,2)`, 'Polinom: tanpa asimtot.'],
          [R`f'(x)=3x^{2}-6x=3x(x-2)=0\Rightarrow x=0,\ x=2`, 'Titik kritis.'],
          [R`f'>0\text{ untuk }x<0\text{ dan }x>2;\quad f'<0\text{ untuk }0<x<2`, 'Naik, turun, naik: maksimum lokal di $x=0$, minimum lokal di $x=2$.'],
          [R`f(0)=2,\qquad f(2)=8-12+2=-2`, 'Nilai ekstremnya: $(0,2)$ maks, $(2,-2)$ min.'],
          [R`f''(x)=6x-6=0\Rightarrow x=1;\quad f(1)=0`, 'Titik belok $(1,0)$; $f\'\'<0$ untuk $x<1$ dan $f\'\'>0$ untuk $x>1$.'],
        ],
        hasil: R`Maks lokal $(0,2)$, min lokal $(2,-2)$, titik belok $(1,0)$; cekung bawah $(-\infty,1)$, cekung atas $(1,\infty)$.`,
        cek: () => { const f = (x) => x ** 3 - 3 * x * x + 2; return f(0) === 2 && f(2) === -2 && f(1) === 0; } },
      { judul: 'Fungsi rasional dengan asimtot miring', soal: R`Analisis lengkap $f(x)=\dfrac{x^{2}}{x-1}$.`,
        grafik: { xmin: -4, xmax: 6, ymin: -9, ymax: 11, curves: [{ f: (x) => (x === 1 ? NaN : (x * x) / (x - 1)), label: 'f(x)' }, { f: (x) => x + 1, label: 'asimtot miring y = x + 1' }], vlines: [{ x: 1, label: 'x = 1' }], points: [{ x: 0, y: 0, label: 'maks lokal (0, 0)' }, { x: 2, y: 4, label: 'min lokal (2, 4)' }], caption: R`Dua cabang kurva dipisahkan asimtot tegak $x=1$; kurva tidak boleh digambar melintasinya.` },
        langkah: [
          [R`D_f=\{x\neq1\};\quad f(0)=0`, 'Domain dulu; titik potong sumbu hanya $(0,0)$.'],
          [R`f(x)=x+1+\frac{1}{x-1}`, R`Bagi polinom: $\frac{x^2}{x-1}=x+1+\frac1{x-1}$. Asimtot tegak $x=1$ dan miring $y=x+1$.`],
          [R`f'(x)=1-\frac{1}{(x-1)^{2}}=\frac{x(x-2)}{(x-1)^{2}}`, 'Turunan; titik kritis $x=0$ dan $x=2$.'],
          [R`f'>0:\ x<0,\ x>2;\quad f'<0:\ 0<x<1,\ 1<x<2`, R`Tanda; $x=1$ bukan di domain, jadi selang dipecah di sana. Maks lokal $f(0)=0$, min lokal $f(2)=4$.`],
          [R`f''(x)=\frac{2}{(x-1)^{3}}`, 'Negatif untuk $x<1$ (cekung bawah), positif untuk $x>1$ (cekung atas).'],
          [R`\text{Tidak ada titik belok}`, R`$f''$ tidak pernah nol, dan $x=1$ bukan di domain.`],
        ],
        hasil: R`Asimtot tegak $x=1$ dan miring $y=x+1$; maks lokal $(0,0)$, min lokal $(2,4)$; tidak ada titik belok.`,
        cek: () => { const f = (x) => (x * x) / (x - 1); return near(nd(f, 0.0000001 + 0), 0, 1e-3) && near(nd(f, 2), 0, 1e-3) && f(2) === 4; } },
    ],
    jebakan: [
      [R`Menghubungkan dua cabang melintasi asimtot tegak`, R`Di $x=1$ fungsi tidak ada. Gambar tiap cabang terpisah, mendekati asimtot.`],
      [R`Menurunkan sebelum menentukan domain, sehingga selang naik/turun memuat titik yang tidak ada`, R`Tentukan domain lebih dulu dan pecah selang di titik yang tidak terdefinisi.`],
      [R`Membaca $f'(c)=0$ sebagai titik belok, atau $f''(c)=0$ sebagai ekstrem`, R`$f'=0$ untuk calon **ekstrem**, $f''=0$ untuk calon **titik belok**.`],
    ],
    pra: ['apl-ekstrem', 'apl-monoton', 'apl-belok', 'lim-asimtot'], lanjut: ['apl-optimasi', 'int-tfk'],
  });

  // ---------------------------------------------------------------- 9
  M('apl-linear', {
    intuisi: R`Di dekat satu titik, kurva yang mulus hampir lurus. Jadi untuk menghitung nilai fungsi di dekat titik yang mudah, kita boleh mengganti kurva dengan **garis singgungnya**. Selama kita tidak terlalu jauh dari titik itu, galatnya kecil. Ini seperti memperkirakan $\sqrt{4{,}1}$ dari $\sqrt4=2$: sedikit lebih besar dari 2, dan kemiringan akar di 4 memberi tahu seberapa besar tambahan itu. **Diferensial** $dy$ adalah perubahan sepanjang garis singgung, hampir sama dengan perubahan sebenarnya $\Delta y$.`,
    konteks: R`Dipakai untuk menghitung hampiran tanpa kalkulator ($\sqrt{4{,}1}$, $1{,}02^{5}$, $\sin 0{,}1$), dan untuk memperkirakan galat pengukuran (kesalahan kecil pada sisi, jari-jari, atau sudut).`,
    rumus: [
      [R`L(x)=f(a)+f'(a)\,(x-a)`, R`Linearisasi $f$ di $a$; $f(x)\approx L(x)$ untuk $x$ dekat $a$.`],
      [R`dy=f'(x)\,dx,\qquad \Delta y\approx dy`, R`Diferensial; $dx=\Delta x$ untuk variabel bebas.`],
      [R`\sqrt{a+h}\approx\sqrt a+\frac{h}{2\sqrt a},\quad (1+h)^{n}\approx1+nh`, R`Untuk $|h|$ kecil.`],
      [R`\sin h\approx h,\quad \cos h\approx1,\quad e^{h}\approx1+h,\quad \ln(1+h)\approx h`, R`Di dekat 0 ($h$ dalam radian).`],
      [R`\text{galat relatif}=\frac{dy}{y}\approx\frac{f'(x)}{f(x)}\,dx`, 'Untuk memperkirakan seberapa besar kesalahan hasil.'],
    ],
    contoh: [
      { judul: 'Hampiran akar (pemanasan)', soal: R`Hampiri $\sqrt{4{,}1}$ dengan linearisasi di $a=4$.`,
        grafik: TG(Math.sqrt, (x) => 1 / (2 * Math.sqrt(x)), 4, 3, 5, { ymin: 1.7, ymax: 2.3, pl: '(4, 2)', cap: R`Dekat $x=4$, kurva $\sqrt x$ dan garis singgungnya hampir berimpit.` }),
        langkah: [
          [R`f(x)=\sqrt x,\quad a=4,\quad f(4)=2`, 'Pilih titik terdekat yang akarnya mudah.'],
          [R`f'(x)=\frac{1}{2\sqrt x}\Rightarrow f'(4)=\frac14`, 'Kemiringan di $a=4$.'],
          [R`L(x)=2+\frac14(x-4)`, 'Linearisasi.'],
          [R`\sqrt{4{,}1}\approx L(4{,}1)=2+\frac14(0{,}1)=2{,}025`, 'Substitusi $x=4{,}1$.'],
          [R`\text{Nilai sebenarnya: }2{,}02485\ldots`, 'Galatnya hanya sekitar $0{,}00015$.'],
        ],
        hasil: R`$\sqrt{4{,}1}\approx2{,}025$.`,
        cek: () => near(2 + 0.25 * 0.1, 2.025) && Math.abs(Math.sqrt(4.1) - 2.025) < 2e-4 },
      { judul: 'Galat pengukuran', soal: R`Sisi sebuah kubus diukur $10$ cm dengan kemungkinan galat $\pm0{,}1$ cm. Perkirakan galat volumenya dengan diferensial, dan galat relatifnya.`,
        grafik: TG((x) => x ** 3, (x) => 3 * x * x, 10, 9, 11, { ymin: 650, ymax: 1400, pl: '(10, 1000)', cap: R`Pergeseran $dx=0{,}1$ sepanjang garis singgung menaikkan volume sekitar $30\ \text{cm}^{3}$.` }),
        langkah: [
          [R`V=x^{3}\Rightarrow dV=3x^{2}\,dx`, 'Diferensial volume.'],
          [R`dV=3(10)^{2}(0{,}1)=30\ \text{cm}^{3}`, 'Substitusi $x=10$, $dx=0{,}1$.'],
          [R`V=10^{3}=1000\ \text{cm}^{3}`, 'Volume yang diukur.'],
          [R`\frac{dV}{V}=\frac{30}{1000}=0{,}03=3\%`, 'Galat relatif volume.'],
          [R`\frac{dx}{x}=\frac{0{,}1}{10}=1\%\ \Rightarrow\ \frac{dV}{V}=3\cdot\frac{dx}{x}`, 'Pangkat 3 melipatkan galat relatif tiga kali.'],
        ],
        hasil: R`Galat volume $\approx\pm30\ \text{cm}^{3}$, galat relatif $\approx3\%$.`,
        cek: () => 3 * 100 * 0.1 === 30 && near(30 / 1000, 0.03) },
    ],
    jebakan: [
      [R`Memakai $a=4$ untuk menghampiri $\sqrt{40}$ (terlalu jauh)`, R`Hampiran hanya baik dekat $a$. Untuk $\sqrt{40}$ pakai $a=36$: $6+\frac{4}{12}\approx6{,}33$.`],
      [R`Memakai $\sin h\approx h$ dengan $h$ dalam derajat`, R`Pendekatan ini hanya benar dalam **radian**: $\sin(1^{\circ})\approx\frac{\pi}{180}$, bukan $1$.`],
      [R`Mengira galat relatif volume sama dengan galat relatif sisi (1%)`, R`$\dfrac{dV}{V}=3\dfrac{dx}{x}$, jadi 3%. Pangkat memperbesar galat relatif.`],
    ],
    pra: ['tur-singgung', 'tur-pangkat'], lanjut: ['apl-newton', 'der-taylor', 'der-galat'],
  });

  // ---------------------------------------------------------------- 10
  M('apl-ekonomi', {
    intuisi: R`Kalau pabrik sudah memproduksi 100 unit, **biaya marjinal** adalah tambahan biaya untuk membuat unit ke-101. Itu hampir sama dengan laju perubahan biaya total, yaitu turunannya. Hal yang sama berlaku untuk pendapatan marjinal. Laba paling besar tercapai saat tambahan pendapatan dari satu unit lagi **sama persis** dengan tambahan biaya unit itu: kalau pendapatan marjinal masih lebih besar, tambah produksi masih menguntungkan; kalau sudah lebih kecil, produksi sebaiknya dikurangi.`,
    konteks: R`Dipakai untuk soal produksi dan harga: menentukan jumlah produksi untuk laba maksimum, biaya rata-rata minimum, dan harga optimum dari fungsi permintaan.`,
    rumus: [
      [R`MC(x)=C'(x),\qquad MR(x)=R'(x)`, 'Biaya marjinal dan pendapatan marjinal.'],
      [R`R(x)=x\cdot p(x),\qquad P(x)=R(x)-C(x)`, R`Pendapatan = jumlah $\times$ harga (dari fungsi permintaan $p(x)$); laba = pendapatan $-$ biaya.`],
      [R`P'(x)=0\iff MR=MC`, R`Laba maksimum bila juga $P''(x)<0$.`],
      [R`AC(x)=\frac{C(x)}{x},\qquad AC'(x)=0\iff MC=AC`, 'Biaya rata-rata minimum terjadi saat biaya marjinal memotong biaya rata-rata.'],
      [R`\varepsilon=\frac{dQ}{dP}\cdot\frac{P}{Q}`, R`Elastisitas harga permintaan: $|\varepsilon|>1$ elastis, $<1$ inelastis.`],
    ],
    contoh: [
      { judul: 'Laba maksimum (pemanasan)', soal: R`Fungsi permintaan $p(x)=60-0{,}5x$ dan biaya total $C(x)=100+10x+0{,}5x^{2}$ (dalam ribuan rupiah, $x$ unit). Tentukan produksi yang memaksimumkan laba.`,
        grafik: { xmin: 0, xmax: 50, ymin: -150, ymax: 600, curves: [{ f: (x) => 50 * x - x * x - 100, label: 'Laba P(x)' }], points: [{ x: 25, y: 525, label: 'maks (25, 525)' }], caption: R`Laba mencapai puncak $525$ pada $x=25$ unit.` },
        langkah: [
          [R`R(x)=x\,p(x)=60x-0{,}5x^{2}`, 'Pendapatan = jumlah $\\times$ harga.'],
          [R`P(x)=R-C=60x-0{,}5x^{2}-100-10x-0{,}5x^{2}=50x-x^{2}-100`, 'Gabungkan suku sejenis: $60x-10x=50x$, $-0{,}5x^2-0{,}5x^2=-x^2$.'],
          [R`P'(x)=50-2x=0\Rightarrow x=25`, 'Titik kritis.'],
          [R`P''(x)=-2<0\Rightarrow\text{maksimum}`, 'Uji.'],
          [R`MR=60-x=35,\quad MC=10+x=35`, 'Cek: di $x=25$, $MR=MC$.'],
          [R`P(25)=1250-625-100=525,\qquad p(25)=60-12{,}5=47{,}5`, 'Laba maksimum 525 ribu rupiah dengan harga jual 47,5 ribu per unit.'],
        ],
        hasil: R`Produksi 25 unit, harga $47{,}5$ ribu, laba maksimum $525$ ribu rupiah.`,
        cek: () => 1250 - 625 - 100 === 525 && 60 - 25 === 10 + 25 },
      { judul: 'Biaya rata-rata minimum', soal: R`Biaya total $C(x)=0{,}5x^{2}+8x+200$. Tentukan $x$ yang meminimumkan biaya rata-rata per unit dan nilainya.`,
        grafik: { xmin: 5, xmax: 60, ymin: 20, ymax: 56, curves: [{ f: (x) => 0.5 * x + 8 + 200 / x, label: 'AC(x)' }, { f: (x) => x + 8, label: 'MC(x)' }], points: [{ x: 20, y: 28, label: 'AC min = MC = 28' }], caption: R`Kurva $MC$ memotong $AC$ tepat di titik terendah $AC$.` },
        langkah: [
          [R`AC(x)=\frac{C(x)}{x}=0{,}5x+8+\frac{200}{x}`, 'Bagi tiap suku dengan $x$.'],
          [R`AC'(x)=0{,}5-\frac{200}{x^{2}}=0\Rightarrow x^{2}=400`, 'Turunkan; $\\frac{200}{x}=200x^{-1}$ berturunan $-200x^{-2}$.'],
          [R`x=20\quad(x>0)`, 'Ambil akar positif.'],
          [R`AC(20)=10+8+10=28`, 'Nilai biaya rata-rata minimum.'],
          [R`MC(20)=C'(20)=x+8=28=AC(20)`, 'Cocok dengan sifat $MC=AC$ di titik minimum.'],
        ],
        hasil: R`$x=20$ unit; biaya rata-rata minimum $28$ per unit.`,
        cek: () => 0.5 * 20 + 8 + 200 / 20 === 28 && 20 + 8 === 28 },
    ],
    jebakan: [
      [R`Menyamakan $MR=MC$ lalu menganggap pasti maksimum tanpa uji`, R`$MR=MC$ hanya titik kritis. Periksa $P''<0$ (atau tanda perubahan $P'$).`],
      [R`Mencampur $MC=C'(x)$ dengan biaya rata-rata $\dfrac{C(x)}{x}$`, R`$MC$ adalah turunan (laju), $AC$ adalah hasil bagi (rata-rata). Keduanya sama hanya di titik minimum $AC$.`],
      [R`Memaksimumkan pendapatan $R(x)$ padahal soal meminta laba`, R`Laba $P=R-C$. Pendapatan maksimum belum tentu laba maksimum.`],
    ],
    pra: ['apl-ekstrem', 'tur-pangkat'], lanjut: ['apl-optimasi', 'apl-surplus'],
  });

  // ---------------------------------------------------------------- 11
  M('apl-jarak', {
    intuisi: R`Misalkan kamu berdiri di titik tertentu dan ingin mencapai jalan lengkung (kurva) dengan jarak sependek mungkin. Langkah terpendek selalu **tegak lurus** terhadap jalan di titik tujuan: kalau tidak tegak lurus, kamu masih bisa menggeser titik tujuan sedikit untuk memperpendek jarak. Secara aljabar, kita membuat fungsi jarak, memakai kuadratnya agar akar tidak merepotkan, lalu mencari titik minimumnya dengan turunan.`,
    konteks: R`Dipakai untuk soal "titik pada kurva yang paling dekat dengan titik tertentu" dan "jarak minimum", juga sebagai pintu masuk ke metode pengali Lagrange pada kalkulus multivariabel.`,
    rumus: [
      [R`d(x)^{2}=(x-p)^{2}+\bigl(f(x)-q\bigr)^{2}`, R`Kuadrat jarak dari $(p,q)$ ke titik $(x,f(x))$ pada kurva. Meminimumkan $d^2$ sama dengan meminimumkan $d$ karena $d\ge0$.`],
      [R`\frac{d}{dx}\bigl(d^{2}\bigr)=0\iff (x-p)+\bigl(f(x)-q\bigr)f'(x)=0`, 'Setara dengan: vektor dari titik ke kurva tegak lurus garis singgung (berada pada garis normal).'],
      [R`d=\frac{|Ax_0+By_0+C|}{\sqrt{A^{2}+B^{2}}}`, R`Jarak titik $(x_0,y_0)$ ke garis $Ax+By+C=0$.`],
      [R`\text{Kandidat: semua titik kritis, bandingkan nilai }d^{2}`, R`Titik kritis lebih dari satu: pilih yang $d^2$-nya terkecil.`],
      [R`\text{Jawab jarak }=\sqrt{d^{2}_{\min}}`, 'Jangan lupa mengakarkan di akhir.'],
    ],
    contoh: [
      { judul: 'Titik ke parabola (pemanasan)', soal: R`Tentukan titik pada parabola $y=x^{2}$ yang paling dekat dengan titik $(0,3)$, beserta jarak minimumnya.`,
        grafik: { xmin: -3, xmax: 3, ymin: -0.5, ymax: 5, curves: [{ f: (x) => x * x, label: 'y = x²' }, seg(0, 3, Math.sqrt(2.5), 2.5, 'jarak terpendek')], points: [{ x: 0, y: 3, label: '(0, 3)' }, { x: Math.sqrt(2.5), y: 2.5, label: '(√2,5; 2,5)' }], caption: R`Titik terdekat ada dua (simetris): $\left(\pm\sqrt{2{,}5},\,2{,}5\right)$. Titik $(0,0)$ adalah titik kritis tetapi bukan yang terdekat.` },
        langkah: [
          [R`D(x)=x^{2}+(x^{2}-3)^{2}`, R`Kuadrat jarak: $(x-0)^2+(y-3)^2$ dengan $y=x^2$.`],
          [R`D'(x)=2x+2(x^{2}-3)(2x)=2x\bigl(1+2x^{2}-6\bigr)=2x(2x^{2}-5)`, 'Aturan rantai pada suku kedua, lalu faktorkan $2x$.'],
          [R`D'(x)=0\Rightarrow x=0\ \text{atau}\ x^{2}=\tfrac52`, 'Tiga titik kritis: $x=0$, $x=\\pm\\sqrt{5/2}$.'],
          [R`D(0)=9,\qquad D(\pm\sqrt{5/2})=\tfrac52+\left(\tfrac52-3\right)^{2}=\tfrac52+\tfrac14=\tfrac{11}{4}`, R`Bandingkan: $\frac{11}{4}=2{,}75<9$.`],
          [R`d_{\min}=\sqrt{\tfrac{11}{4}}=\frac{\sqrt{11}}{2}\approx1{,}658`, 'Akarkan hasil akhir.'],
        ],
        hasil: R`Titik terdekat $\left(\pm\sqrt{\frac52},\frac52\right)$, jarak minimum $\dfrac{\sqrt{11}}{2}\approx1{,}66$.`,
        cek: () => { const D = (x) => x * x + (x * x - 3) ** 2; return near(D(Math.sqrt(2.5)), 2.75) && D(0) === 9 && near(nd(D, Math.sqrt(2.5)), 0, 1e-3); } },
      { judul: 'Titik ke kurva akar', soal: R`Tentukan jarak minimum titik $(4,0)$ ke kurva $y=\sqrt{x}$.`,
        grafik: { xmin: 0, xmax: 6, ymin: -0.5, ymax: 3, curves: [{ f: Math.sqrt, label: 'y = √x' }, seg(4, 0, 3.5, Math.sqrt(3.5), 'jarak terpendek')], points: [{ x: 4, y: 0, label: '(4, 0)' }, { x: 3.5, y: Math.sqrt(3.5), label: '(3,5; 1,87)' }], caption: R`Segmen terpendek tegak lurus pada garis singgung kurva di ujungnya.` },
        langkah: [
          [R`D(x)=(x-4)^{2}+(\sqrt x)^{2}=(x-4)^{2}+x,\quad x\ge0`, R`Kuadrat $\sqrt x$ adalah $x$, sehingga akar hilang.`],
          [R`D'(x)=2(x-4)+1=2x-7=0`, 'Turunkan dan samakan nol.'],
          [R`x=\tfrac72=3{,}5`, 'Satu-satunya titik kritis.'],
          [R`D''(x)=2>0\Rightarrow\text{minimum}`, R`Uji turunan kedua. Cek ujung: $D(0)=16>D(3{,}5)$.`],
          [R`D(3{,}5)=(-0{,}5)^{2}+3{,}5=3{,}75\Rightarrow d=\sqrt{3{,}75}\approx1{,}936`, 'Akarkan hasil akhir.'],
        ],
        hasil: R`Titik terdekat $\left(\frac72,\sqrt{\frac72}\right)$ dan jarak minimum $\sqrt{3{,}75}=\dfrac{\sqrt{15}}{2}\approx1{,}94$.`,
        cek: () => { const D = (x) => (x - 4) ** 2 + x; return D(3.5) === 3.75 && near(Math.sqrt(3.75), Math.sqrt(15) / 2); } },
    ],
    jebakan: [
      [R`Menjawab $D_{\min}=2{,}75$ sebagai jarak (lupa mengakarkan)`, R`$D=d^{2}$. Jarak $=\sqrt{D}=\dfrac{\sqrt{11}}{2}$.`],
      [R`Hanya mengambil satu titik kritis (mis. $x=0$) tanpa membandingkan semuanya`, R`Hitung $D$ di setiap titik kritis, lalu pilih yang terkecil. Titik kritis $x=0$ ternyata adalah **maksimum lokal** $D$.`],
      [R`Memakai jarak vertikal $|f(x)-q|$ sebagai jarak ke kurva`, R`Jarak Euclid: $\sqrt{(x-p)^{2}+(f(x)-q)^{2}}$, bukan hanya selisih tinggi.`],
    ],
    pra: ['apl-optimasi', 'tur-singgung'], lanjut: ['mul-lagrange'],
  });
})();

;
