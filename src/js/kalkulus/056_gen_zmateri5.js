/* gen_zmateri5.js */
/* gen_zmateri5.js: materi lengkap tahap 2b: bab Integral, topik 9-16 (integral tentu dan turunannya). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, AR = KC.AR, nd = KC.mnd, near = KC.mnear, simp = KC.msimp;
  // fungsi tangga (jumlah Riemann) dan poligon trapesium untuk grafik
  const stepR = (f, a, b, n, mode) => (x) => { if (x < a || x > b) return NaN; const h = (b - a) / n; let i = Math.min(n - 1, Math.floor((x - a) / h + 1e-12)); const xs = mode === 'kiri' ? a + i * h : mode === 'tengah' ? a + (i + 0.5) * h : a + (i + 1) * h; return f(xs); };
  const lin = (f, a, b, n) => (x) => { if (x < a || x > b) return NaN; const h = (b - a) / n; const i = Math.min(n - 1, Math.floor((x - a) / h + 1e-12)), x0 = a + i * h; return f(x0) + ((f(x0 + h) - f(x0)) / h) * (x - x0); };

  // ---------------------------------------------------------------- 9
  M('int-tentu', {
    intuisi: R`Integral tentu adalah **luas bertanda** di bawah kurva: bagian di atas sumbu-$x$ menambah, bagian di bawahnya mengurangi. Bagian "ajaib"-nya: untuk menghitungnya kita tidak perlu menjumlahkan strip tak berhingga, cukup cari satu antiturunan $F$ dan hitung **selisih nilainya di dua ujung**: seperti menghitung jarak tempuh dari selisih bacaan odometer.`,
    konteks: R`Dipakai untuk luas, perpindahan, total yang menumpuk dari laju (liter dari debit, rupiah dari laju pendapatan), dan semua aplikasi integral. Dasarnya adalah Teorema Dasar Kalkulus bagian 2.`,
    rumus: [
      [R`\int_a^b f(x)\,dx=F(b)-F(a)=\bigl[F(x)\bigr]_a^b`, R`Syarat: $f$ kontinu di $[a,b]$ dan $F'=f$. Konstanta $C$ tidak perlu.`],
      [R`\int_a^a f\,dx=0,\qquad \int_b^a f\,dx=-\int_a^b f\,dx`, 'Menukar batas mengubah tanda.'],
      [R`\int_a^b f+\int_b^c f=\int_a^c f`, R`Aditif terhadap selang; $b$ boleh di mana saja.`],
      [R`\int_a^b[\,kf\pm g\,]dx=k\int_a^b f\pm\int_a^b g`, 'Linearitas.'],
      [R`f\le g\ \text{pada }[a,b]\Rightarrow\int_a^b f\le\int_a^b g,\qquad \Bigl|\int_a^b f\Bigr|\le\int_a^b|f|`, 'Sifat perbandingan.'],
      [R`\text{Luas total}=\int_a^b|f(x)|\,dx\ \ne\ \int_a^b f(x)\,dx`, 'Luas bertanda berbeda dengan luas sebenarnya bila kurva memotong sumbu.'],
    ],
    contoh: [
      { judul: 'Polinom di atas sumbu (pemanasan)', soal: R`Hitung $\displaystyle\int_1^{3}(2x+1)\,dx$.`,
        grafik: AR((x) => 2 * x + 1, 1, 3, 0, 4, { ymin: -0.5, ymax: 9.5, fl: '2x + 1', cap: R`Daerah arsiran berbentuk trapesium: luasnya $\frac{(3+7)}{2}\cdot2=10$ (pemeriksaan geometri).` }),
        langkah: [
          [R`F(x)=x^{2}+x`, R`Antiturunan: $2x\to x^2$, $1\to x$.`],
          [R`\int_1^{3}(2x+1)dx=\bigl[x^{2}+x\bigr]_1^{3}`, 'Tulis dalam kurung siku dengan batas.'],
          [R`=(9+3)-(1+1)`, 'Substitusi batas atas lalu batas bawah.'],
          [R`=12-2=10`, 'Selisih.'],
        ],
        hasil: R`$10$.`,
        cek: () => near(simp((x) => 2 * x + 1, 1, 3), 10) },
      { judul: 'Kurva memotong sumbu: luas bertanda vs luas total', soal: R`Hitung $\displaystyle\int_0^{3}(x^{2}-2x)\,dx$ dan jelaskan artinya.`,
        grafik: AR((x) => x * x - 2 * x, 0, 3, -0.4, 3.4, { ymin: -1.5, ymax: 3.5, fl: 'x² − 2x', cap: R`Bagian di bawah sumbu ($0<x<2$) bernilai $-\frac43$, bagian di atas ($2<x<3$) bernilai $+\frac43$; hasil totalnya 0, tetapi luas sebenarnya $\frac83$.` }),
        langkah: [
          [R`F(x)=\frac{x^{3}}{3}-x^{2}`, 'Antiturunan.'],
          [R`\int_0^{3}=F(3)-F(0)=(9-9)-0=0`, 'Hasilnya nol: kontribusi negatif dan positif saling meniadakan.'],
          [R`\int_0^{2}=F(2)-F(0)=\tfrac83-4=-\tfrac43`, 'Bagian pertama (di bawah sumbu).'],
          [R`\int_2^{3}=F(3)-F(2)=0-\left(-\tfrac43\right)=\tfrac43`, 'Bagian kedua (di atas sumbu).'],
          [R`\text{Luas total}=\tfrac43+\tfrac43=\tfrac83`, 'Luas sebenarnya memakai harga mutlak tiap bagian.'],
        ],
        hasil: R`Integralnya $0$ (luas bertanda); luas daerah sebenarnya $\dfrac83$.`,
        cek: () => near(simp((x) => x * x - 2 * x, 0, 3), 0, 1e-6) && near(simp((x) => Math.abs(x * x - 2 * x), 0, 3, 6000), 8 / 3, 1e-4) },
    ],
    jebakan: [
      [R`Menjawab luas dengan integral bernilai nol atau negatif`, R`Integral tentu adalah luas **bertanda**. Untuk luas, pecah di titik potong sumbu dan jumlahkan nilai mutlak tiap bagian.`],
      [R`Menghitung $F(a)-F(b)$ (urutan batas terbalik)`, R`Selalu batas atas dikurangi batas bawah: $F(b)-F(a)$.`],
      [R`Menambahkan $+C$ lalu bingung karena hasil tidak tunggal`, R`Pada integral tentu $C$ saling meniadakan; tidak perlu ditulis.`],
    ],
    pra: ['int-dasar', 'int-substitusi'], lanjut: ['int-tfk', 'apl-luas', 'int-mutlak'],
  });

  // ---------------------------------------------------------------- 10
  M('int-tfk', {
    intuisi: R`Misalkan $F(x)$ adalah **luas yang menggelembung**: luas di bawah kurva dari titik tetap sampai $x$. Kalau $x$ bergeser sedikit ke kanan, luas bertambah sebesar strip tipis setinggi $f(x)$. Jadi laju membesarnya luas persis sama dengan tinggi kurva: $F'(x)=f(x)$. Inilah jantung kalkulus: **integral dan turunan saling membatalkan**.`,
    konteks: R`Dipakai untuk menurunkan integral yang batasnya variabel, membaca perilaku $F$ (naik, ekstrem, cekung) langsung dari grafik $f$, dan membenarkan cara menghitung integral tentu dengan antiturunan.`,
    rumus: [
      [R`\frac{d}{dx}\int_a^{x}f(t)\,dt=f(x)`, R`Bagian 1. Syarat: $f$ kontinu. Batas bawah konstanta, variabel integrasi $t$.`],
      [R`\frac{d}{dx}\int_a^{g(x)}f(t)\,dt=f\bigl(g(x)\bigr)\,g'(x)`, 'Dengan aturan rantai bila batas atas berupa fungsi $x$.'],
      [R`\frac{d}{dx}\int_{h(x)}^{g(x)}f(t)\,dt=f(g)\,g'-f(h)\,h'`, 'Kedua batas variabel.'],
      [R`\int_a^b f(x)\,dx=F(b)-F(a)\quad\text{dengan }F'=f`, 'Bagian 2: menghitung integral tentu.'],
      [R`F(x)=\int_a^{x}f(t)\,dt:\ F'=f,\ F''=f',\ F(a)=0`, R`$F$ naik di mana $f>0$; ekstrem di mana $f$ berganti tanda; cekung atas di mana $f$ naik.`],
    ],
    contoh: [
      { judul: 'Batas atas $x$ (pemanasan)', soal: R`Misalkan $F(x)=\displaystyle\int_1^{x}(t^{2}+1)\,dt$. Tentukan $F'(2)$ dan $F(2)$.`,
        grafik: { xmin: -1, xmax: 3.2, ymin: -3, ymax: 10, curves: [{ f: (x) => x * x + 1, label: "f = F' = x² + 1" }, { f: (x) => x ** 3 / 3 + x - 4 / 3, label: 'F(x) (luas dari 1)' }], points: [{ x: 2, y: 5, label: "F'(2) = 5" }, { x: 2, y: 2 ** 3 / 3 + 2 - 4 / 3, label: 'F(2)' }], caption: R`Tinggi kurva $f$ di $x=2$ adalah 5, sama dengan kemiringan kurva $F$ di sana.` },
        langkah: [
          [R`F'(x)=\frac{d}{dx}\int_1^{x}(t^{2}+1)dt=x^{2}+1`, 'TFK bagian 1: ganti $t$ dengan $x$ pada integran.'],
          [R`F'(2)=4+1=5`, 'Substitusi.'],
          [R`F(2)=\Bigl[\tfrac{t^{3}}{3}+t\Bigr]_1^{2}=\Bigl(\tfrac83+2\Bigr)-\Bigl(\tfrac13+1\Bigr)`, 'Untuk nilai $F(2)$ kita hitung integralnya (TFK bagian 2).'],
          [R`=\frac{14}{3}-\frac43=\frac{10}{3}`, R`$\frac83+2=\frac{14}{3}$ dan $\frac13+1=\frac43$.`],
        ],
        hasil: R`$F'(2)=5$ dan $F(2)=\dfrac{10}{3}$.`,
        cek: () => { const F = (x) => x ** 3 / 3 + x - 4 / 3; return near(F(2), 10 / 3) && near(nd(F, 2), 5) && near(simp((t) => t * t + 1, 1, 2), 10 / 3); } },
      { judul: 'Dua batas variabel (jebakan ujian)', soal: R`Tentukan $H'(x)$ untuk $H(x)=\displaystyle\int_{x}^{x^{2}}\frac{dt}{t}$ ($x>1$), lalu cek dengan mengintegralkan langsung.`,
        grafik: (() => { const g = KC.TG(Math.log, (x) => 1 / x, 2, 0.4, 5, { ymin: -1.2, ymax: 2, pl: '(2, ln 2)', fl: 'H(x) = ln x', tl: 'singgung (kemiringan ½)', cap: R`$H(x)=\ln x$, sehingga kemiringan di $x=2$ adalah $\frac12$.` }); return g; })(),
        langkah: [
          [R`H'(x)=\frac{1}{x^{2}}\cdot(x^{2})'-\frac{1}{x}\cdot(x)'`, R`Rumus dua batas: $f(g)g'-f(h)h'$ dengan $f(t)=\frac1t$, $g=x^2$, $h=x$.`],
          [R`=\frac{1}{x^{2}}\cdot2x-\frac1x\cdot1=\frac2x-\frac1x`, 'Sederhanakan tiap suku.'],
          [R`H'(x)=\frac1x`, 'Hasil.'],
          [R`\text{Cek: }H(x)=\ln x^{2}-\ln x=\ln x\;\Rightarrow\;H'(x)=\frac1x`, 'Integral langsung memberi hasil yang sama.'],
        ],
        hasil: R`$H'(x)=\dfrac1x$ (dan $H(x)=\ln x$).`,
        cek: () => { const H = (x) => simp((t) => 1 / t, x, x * x); return near(nd(H, 2), 0.5, 1e-3); } },
    ],
    jebakan: [
      [R`$\dfrac{d}{dx}\int_0^{x^{2}}\sin t\,dt=\sin(x^{2})$ (lupa turunan batas)`, R`$\sin(x^{2})\cdot2x$. Batas atas $x^2$ adalah fungsi dalam; kalikan turunannya.`],
      [R`Menurunkan integran dulu: $\dfrac{d}{dx}\int_a^{x}f(t)dt=f'(x)$`, R`Hasilnya $f(x)$, bukan $f'(x)$. Turunan membatalkan integral.`],
      [R`Mengabaikan batas bawah variabel (mengurangi suku kedua)`, R`Batas bawah variabel menyumbang $-f(h)\,h'$. Jangan dilewati.`],
    ],
    pra: ['int-tentu', 'tur-rantai'], lanjut: ['apl-mvt', 'apl-gerak', 'pd-terpisah'],
  });

  // ---------------------------------------------------------------- 11
  M('int-riemann', {
    intuisi: R`Untuk menghitung luas di bawah kurva, potong daerah menjadi banyak **persegi panjang tipis** dan jumlahkan luasnya. Semakin tipis (semakin banyak $n$), semakin pas dengan kurvanya. Integral tentu adalah angka yang didekati jumlah persegi panjang itu saat $n\to\infty$: itulah definisi dasarnya, jauh sebelum rumus antiturunan.`,
    konteks: R`Dipakai untuk menaksir luas dengan $n$ kecil, menghitung integral dari definisi limit, mengubah limit jumlah menjadi integral, dan memahami mengapa integral adalah "jumlah tak hingga".`,
    rumus: [
      [R`\Delta x=\frac{b-a}{n},\qquad x_i=a+i\,\Delta x`, 'Lebar tiap strip dan titik-titik pembagi.'],
      [R`R_n=\sum_{i=1}^{n}f(x_i)\,\Delta x,\qquad L_n=\sum_{i=0}^{n-1}f(x_i)\,\Delta x`, 'Jumlah kanan dan kiri.'],
      [R`M_n=\sum_{i=1}^{n}f\!\left(\tfrac{x_{i-1}+x_i}{2}\right)\Delta x`, 'Titik tengah, biasanya lebih akurat.'],
      [R`\int_a^b f(x)\,dx=\lim_{n\to\infty}R_n`, R`Berlaku bila $f$ kontinu (atau terintegralkan).`],
      [R`\sum_{i=1}^{n}i=\frac{n(n+1)}{2},\quad \sum i^{2}=\frac{n(n+1)(2n+1)}{6},\quad \sum i^{3}=\Bigl[\frac{n(n+1)}{2}\Bigr]^{2}`, 'Rumus jumlah untuk menghitung limit.'],
    ],
    contoh: [
      { judul: 'Jumlah kanan dengan n = 4 (pemanasan)', soal: R`Hampiri $\displaystyle\int_0^{2}x^{2}\,dx$ dengan jumlah Riemann kanan $n=4$.`,
        grafik: { xmin: -0.2, xmax: 2.3, ymin: -0.3, ymax: 4.6, curves: [{ f: (x) => x * x, label: 'f(x) = x²' }, { f: stepR((x) => x * x, 0, 2, 4, 'kanan'), label: 'persegi panjang (n = 4)' }], caption: R`Persegi panjang dengan tinggi di ujung kanan menaksir terlalu besar karena $x^2$ naik: $3{,}75$ lawan nilai sebenarnya $2{,}667$.` },
        langkah: [
          [R`\Delta x=\frac{2-0}{4}=0{,}5,\qquad x_i=0{,}5;\,1;\,1{,}5;\,2`, 'Lebar strip dan titik ujung kanan.'],
          [R`f(x_i)=0{,}25;\ 1;\ 2{,}25;\ 4`, 'Tinggi tiap persegi panjang.'],
          [R`R_4=0{,}5\,(0{,}25+1+2{,}25+4)`, R`Jumlah = $\sum f(x_i)\Delta x$.`],
          [R`=0{,}5\cdot7{,}5=3{,}75`, 'Hasil.'],
          [R`\text{Nilai sebenarnya }\int_0^2x^2dx=\tfrac83\approx2{,}667`, 'Selisih terjadi karena $n$ kecil.'],
        ],
        hasil: R`$R_4=3{,}75$ (taksiran terlalu besar; nilai sebenarnya $\frac83$).`,
        cek: () => near(0.5 * (0.25 + 1 + 2.25 + 4), 3.75) && near(simp((x) => x * x, 0, 2), 8 / 3) },
      { judul: 'Dari definisi limit (jebakan ujian)', soal: R`Hitung $\displaystyle\int_0^{1}x^{2}\,dx$ dari definisi: $\lim_{n\to\infty}R_n$.`,
        grafik: { xmin: -0.1, xmax: 1.15, ymin: -0.05, ymax: 1.15, curves: [{ f: (x) => x * x, label: 'f(x) = x²' }, { f: stepR((x) => x * x, 0, 1, 8, 'kanan'), label: 'n = 8' }], caption: R`Saat $n$ membesar, selisih antara persegi panjang dan kurva mengecil menuju 0; luas menuju $\frac13$.` },
        langkah: [
          [R`\Delta x=\frac1n,\qquad x_i=\frac in`, 'Selang $[0,1]$ dibagi $n$ bagian sama.'],
          [R`R_n=\sum_{i=1}^{n}\Bigl(\frac in\Bigr)^{2}\frac1n=\frac{1}{n^{3}}\sum_{i=1}^{n}i^{2}`, R`Keluarkan faktor yang tidak bergantung $i$: $\frac{1}{n^2}\cdot\frac1n$.`],
          [R`=\frac{1}{n^{3}}\cdot\frac{n(n+1)(2n+1)}{6}=\frac{(n+1)(2n+1)}{6n^{2}}`, 'Rumus $\\sum i^2$ lalu coret satu $n$.'],
          [R`=\frac{2n^{2}+3n+1}{6n^{2}}=\frac13+\frac{1}{2n}+\frac{1}{6n^{2}}`, 'Jabarkan lalu bagi tiap suku dengan $6n^2$.'],
          [R`\lim_{n\to\infty}R_n=\frac13`, R`Suku $\frac{1}{2n}$ dan $\frac{1}{6n^2}$ menuju 0.`],
        ],
        hasil: R`$\dfrac13$.`,
        cek: () => { const n = 1000, Rn = (n + 1) * (2 * n + 1) / (6 * n * n); let s = 0; for (let i = 1; i <= n; i++) s += (i / n) ** 2 / n; return near(s, Rn, 1e-9) && near(Rn, 1 / 3, 1e-3); } },
    ],
    jebakan: [
      [R`Memakai $x_i=i\,\Delta x$ untuk selang yang tidak dimulai di 0`, R`$x_i=a+i\,\Delta x$. Lupa $a$ menggeser semua titik.`],
      [R`Mengira jumlah kanan selalu lebih besar dari integral`, R`Bergantung fungsi: untuk fungsi naik, kanan terlalu besar; untuk fungsi turun, kanan terlalu kecil.`],
      [R`Membuat limit $\frac{n+1}{n}\to$ tak hingga atau lupa membagi $\Delta x$`, R`Ratakan suku demi suku: $\frac{n+1}{n}=1+\frac1n\to1$.`],
    ],
    pra: ['int-tentu', 'der-barisan'], lanjut: ['int-numerik', 'int-tentu'],
  });

  // ---------------------------------------------------------------- 12
  M('int-rata-rata', {
    intuisi: R`Rata-rata sekumpulan angka adalah "tinggi merata" yang menghasilkan jumlah sama. Untuk fungsi kontinu, tinggi merata itu adalah tinggi persegi panjang yang **luasnya sama** dengan luas di bawah kurva: kamu meratakan "bukit dan lembah" menjadi satu ketinggian. Suhu rata-rata seharian, kecepatan rata-rata perjalanan, dan tegangan efektif semuanya adalah nilai rata-rata fungsi.`,
    konteks: R`Dipakai untuk rata-rata suhu, kecepatan, biaya, atau tegangan AC (nilai RMS), dan soal "tentukan $c$" pada teorema nilai rata-rata untuk integral.`,
    rumus: [
      [R`f_{\text{rata}}=\frac{1}{b-a}\int_a^b f(x)\,dx`, R`Syarat: $f$ kontinu pada $[a,b]$, $a\neq b$.`],
      [R`\int_a^b f\,dx=f_{\text{rata}}\,(b-a)`, 'Bentuk setara: luas = tinggi rata-rata $\\times$ lebar.'],
      [R`\exists\,c\in[a,b]:\ f(c)=f_{\text{rata}}`, 'Teorema nilai rata-rata untuk integral (fungsi kontinu mencapai rata-ratanya).'],
      [R`f_{\text{RMS}}=\sqrt{\frac{1}{b-a}\int_a^b\bigl[f(x)\bigr]^{2}dx}`, 'Akar kuadrat rata-rata (nilai efektif).'],
      [R`\text{kecepatan rata-rata}=\frac{1}{T}\int_0^{T}v\,dt=\frac{\text{perpindahan}}{T}`, 'Kasus fisika.'],
    ],
    contoh: [
      { judul: 'Kuadrat (pemanasan)', soal: R`Tentukan nilai rata-rata $f(x)=x^{2}$ pada $[0,3]$ dan titik $c$ yang menyatakannya.`,
        grafik: AR((x) => x * x, 0, 3, -0.3, 3.4, { ymin: -0.5, ymax: 10, extra: [{ f: () => 3, label: 'rata-rata = 3' }], points: [{ x: Math.sqrt(3), y: 3, label: 'c = √3' }], fl: 'x²', cap: R`Persegi panjang setinggi 3 luasnya sama dengan daerah di bawah kurva ($3\times3=9$).` }),
        langkah: [
          [R`\int_0^{3}x^{2}dx=\Bigl[\tfrac{x^{3}}{3}\Bigr]_0^{3}=9`, 'Hitung luasnya.'],
          [R`f_{\text{rata}}=\frac{1}{3-0}\cdot9=3`, 'Bagi dengan panjang selang.'],
          [R`c^{2}=3\Rightarrow c=\sqrt3\approx1{,}732`, R`Cari $c$ dengan $f(c)=3$; ambil akar yang berada di $[0,3]$.`],
        ],
        hasil: R`Nilai rata-rata $3$, dicapai di $c=\sqrt3$.`,
        cek: () => near(simp((x) => x * x, 0, 3) / 3, 3) },
      { judul: 'Gelombang sinus', soal: R`Tentukan nilai rata-rata $f(x)=\sin x$ pada $[0,\pi]$ dan nilai $c$ yang mencapainya.`,
        grafik: AR(Math.sin, 0, Math.PI, -0.3, 3.5, { ymin: -0.1, ymax: 1.2, extra: [{ f: () => 2 / Math.PI, label: 'rata-rata ≈ 0,637' }], points: [{ x: Math.asin(2 / Math.PI), y: 2 / Math.PI, label: 'c₁' }, { x: Math.PI - Math.asin(2 / Math.PI), y: 2 / Math.PI, label: 'c₂' }], fl: 'sin x', cap: R`Garis rata-rata memotong kurva di dua titik, $c_1\approx0{,}690$ dan $c_2\approx2{,}452$.` }),
        langkah: [
          [R`\int_0^{\pi}\sin x\,dx=\bigl[-\cos x\bigr]_0^{\pi}=1-(-1)=2`, 'Luas satu busur sinus.'],
          [R`f_{\text{rata}}=\frac{2}{\pi-0}=\frac{2}{\pi}\approx0{,}637`, 'Bagi dengan lebar $\\pi$.'],
          [R`\sin c=\frac{2}{\pi}\;\Rightarrow\;c=\arcsin\frac2\pi\approx0{,}690\ \text{atau}\ \pi-0{,}690\approx2{,}452`, 'Ada dua titik yang mencapai rata-rata (sinus simetris).'],
        ],
        hasil: R`Nilai rata-rata $\dfrac{2}{\pi}\approx0{,}637$; dicapai di $c\approx0{,}690$ dan $c\approx2{,}452$.`,
        cek: () => near(simp(Math.sin, 0, Math.PI) / Math.PI, 2 / Math.PI) },
    ],
    jebakan: [
      [R`Lupa membagi dengan $(b-a)$ (menjawab luasnya)`, R`Nilai rata-rata $=\dfrac{\text{luas}}{\text{lebar}}$. Satuannya sama dengan $f$, bukan satuan luas.`],
      [R`Mengira rata-rata $=\dfrac{f(a)+f(b)}{2}$`, R`Hanya benar untuk fungsi linear. Untuk $\sin x$ pada $[0,\pi]$ cara ini memberi 0, padahal rata-ratanya $\frac2\pi$.`],
      [R`Menjawab nilai rata-rata ketika diminta titik $c$`, R`Nilai rata-rata adalah $f(c)$. Selesaikan $f(c)=f_{\text{rata}}$ untuk mendapat $c$.`],
    ],
    pra: ['int-tentu', 'apl-mvt'], lanjut: ['apl-gerak', 'der-fourier'],
  });

  // ---------------------------------------------------------------- 13
  M('int-simetri', {
    intuisi: R`Kalau grafiknya **cermin** terhadap sumbu-$y$ (fungsi genap), bagian kiri dan kanan punya luas sama: cukup hitung satu sisi lalu kali dua. Kalau grafiknya **putaran setengah** terhadap titik asal (fungsi ganjil), bagian kiri bernilai negatif dari bagian kanan, sehingga keduanya **saling meniadakan** dan jumlahnya 0 tanpa menghitung apa pun. Ada juga trik "membalik selang" yang membuat dua integral serupa dijumlahkan menjadi sederhana.`,
    konteks: R`Dipakai untuk integral pada selang simetris $[-a,a]$, integral berbentuk $\frac{f(x)}{f(x)+f(a-x)}$, dan integral trigonometri periodik pada satu periode penuh.`,
    rumus: [
      [R`f\ \text{genap: }f(-x)=f(x)\ \Rightarrow\ \int_{-a}^{a}f\,dx=2\int_0^{a}f\,dx`, 'Contoh genap: $x^2$, $\\cos x$, $|x|$.'],
      [R`f\ \text{ganjil: }f(-x)=-f(x)\ \Rightarrow\ \int_{-a}^{a}f\,dx=0`, 'Contoh ganjil: $x^3$, $\\sin x$, $\\tan x$.'],
      [R`\int_0^{a}f(x)\,dx=\int_0^{a}f(a-x)\,dx`, 'Sifat refleksi (substitusi $u=a-x$).'],
      [R`\int_0^{a}\frac{f(x)}{f(x)+f(a-x)}dx=\frac a2`, 'Hasilnya selalu setengah lebar, asal penyebut tidak nol.'],
      [R`f(x+T)=f(x)\ \Rightarrow\ \int_{a}^{a+T}f\,dx\ \text{sama untuk semua }a`, 'Integral satu periode penuh tidak bergantung pada awal selang.'],
    ],
    contoh: [
      { judul: 'Genap + ganjil (pemanasan)', soal: R`Hitung $\displaystyle\int_{-2}^{2}(x^{3}+3x^{2})\,dx$.`,
        grafik: AR((x) => x ** 3 + 3 * x * x, -2, 2, -2.8, 2.8, { ymin: -9, ymax: 22, fl: 'x³ + 3x²', extra: [{ f: (x) => 3 * x * x, label: 'bagian genap 3x²' }, { f: (x) => x ** 3, label: 'bagian ganjil x³' }], cap: R`Bagian ganjil $x^3$ saling meniadakan; yang tersisa adalah dua kali luas $3x^2$ untuk $x\ge0$.` }),
        langkah: [
          [R`\int_{-2}^{2}x^{3}dx=0`, R`$x^3$ ganjil pada selang simetris.`],
          [R`\int_{-2}^{2}3x^{2}dx=2\int_0^{2}3x^{2}dx`, R`$3x^2$ genap: kali 2 dari selang $[0,2]$.`],
          [R`=2\bigl[x^{3}\bigr]_0^{2}=2\cdot8=16`, 'Hitung.'],
          [R`\text{Jumlah}=0+16=16`, 'Gabungkan.'],
        ],
        hasil: R`$16$.`,
        cek: () => near(simp((x) => x ** 3 + 3 * x * x, -2, 2), 16) },
      { judul: 'Trik refleksi (jebakan ujian)', soal: R`Hitung $\displaystyle I=\int_0^{\pi/2}\frac{\sin x}{\sin x+\cos x}\,dx$.`,
        grafik: AR((x) => Math.sin(x) / (Math.sin(x) + Math.cos(x)), 0, Math.PI / 2, -0.2, 1.8, { ymin: -0.1, ymax: 1.1, fl: 'sin/(sin + cos)', extra: [{ f: (x) => Math.cos(x) / (Math.sin(x) + Math.cos(x)), label: 'cos/(sin + cos)' }], cap: R`Dua kurva saling mencerminkan terhadap $x=\frac{\pi}{4}$ dan jumlahnya selalu 1, jadi masing-masing berluas $\frac{\pi}{4}$.` }),
        langkah: [
          [R`I=\int_0^{\pi/2}\frac{\sin x}{\sin x+\cos x}dx`, 'Integral asal.'],
          [R`I=\int_0^{\pi/2}\frac{\sin(\frac\pi2-x)}{\sin(\frac\pi2-x)+\cos(\frac\pi2-x)}dx=\int_0^{\pi/2}\frac{\cos x}{\cos x+\sin x}dx`, R`Ganti $x$ dengan $\frac{\pi}{2}-x$: $\sin\to\cos$ dan sebaliknya; nilai integralnya tetap sama.`],
          [R`2I=\int_0^{\pi/2}\frac{\sin x+\cos x}{\sin x+\cos x}dx=\int_0^{\pi/2}1\,dx`, 'Jumlahkan kedua bentuk $I$.'],
          [R`2I=\frac{\pi}{2}\;\Rightarrow\;I=\frac{\pi}{4}`, 'Bagi 2.'],
        ],
        hasil: R`$\dfrac{\pi}{4}\approx0{,}785$.`,
        cek: () => near(simp((x) => Math.sin(x) / (Math.sin(x) + Math.cos(x)), 0, Math.PI / 2), Math.PI / 4) },
    ],
    jebakan: [
      [R`Memakai $\int_{-a}^{a}=0$ untuk fungsi genap (mis. $x^{2}$)`, R`Nol hanya untuk fungsi **ganjil**. Fungsi genap memberi $2\int_0^{a}$.`],
      [R`Memakai simetri pada selang yang tidak simetris (mis. $[-1,3]$)`, R`Syarat selang $[-a,a]$. Untuk $[-1,3]$ pecah menjadi $[-1,1]$ dan $[1,3]$.`],
      [R`Menyimpulkan $x^{3}+3x^{2}$ ganjil atau genap seluruhnya`, R`Fungsi gabungan boleh bukan keduanya. Pisahkan bagian genap dan ganjil, lalu terapkan sifat masing-masing.`],
    ],
    pra: ['int-tentu', 'int-substitusi'], lanjut: ['der-fourier', 'int-trig'],
  });

  // ---------------------------------------------------------------- 14
  M('int-mutlak', {
    intuisi: R`Tanda mutlak $|g|$ "melipat" bagian grafik yang berada di bawah sumbu ke atas. Jadi $\int|g|$ adalah **luas sebenarnya** (semua bagian dihitung positif), bukan luas bertanda. Karena $|g|$ berubah rumus di titik tempat $g=0$, kita harus **memecah selang** di titik itu, lalu memakai $+g$ di bagian positif dan $-g$ di bagian negatif.`,
    konteks: R`Dipakai untuk luas total, jarak tempuh dari kecepatan yang bisa berubah arah ($\int|v|dt$), dan integral dengan $|x-c|$.`,
    rumus: [
      [R`|g(x)|=\begin{cases}g(x),&g(x)\ge0\\-g(x),&g(x)<0\end{cases}`, 'Definisi sepotong-sepotong.'],
      [R`\int_a^b|g|\,dx=\int_a^{c}g\,dx-\int_c^{b}g\,dx\qquad(g\ge0\text{ di }[a,c],\ g\le0\text{ di }[c,b])`, R`$c$ adalah titik $g(c)=0$ yang tanda $g$-nya berganti.`],
      [R`\Bigl|\int_a^b g\,dx\Bigr|\le\int_a^b|g|\,dx`, 'Luas bertanda tidak mungkin melebihi luas total.'],
      [R`\int_a^b|x-c|\,dx=\tfrac12(c-a)^{2}+\tfrac12(b-c)^{2}\quad(a\le c\le b)`, 'Dua segitiga siku-siku.'],
      [R`\text{jarak tempuh}=\int_0^{T}|v(t)|\,dt\ \ne\ \text{perpindahan}=\int_0^{T}v(t)\,dt`, 'Arti fisika.'],
    ],
    contoh: [
      { judul: 'Mutlak linear (pemanasan)', soal: R`Hitung $\displaystyle\int_0^{4}|x-1|\,dx$.`,
        grafik: AR((x) => Math.abs(x - 1), 0, 4, -0.3, 4.4, { ymin: -0.2, ymax: 3.4, fl: '|x − 1|', cap: R`Dua segitiga: luas $\frac12\cdot1\cdot1=\frac12$ dan $\frac12\cdot3\cdot3=\frac92$.` }),
        langkah: [
          [R`|x-1|=\begin{cases}1-x,&x<1\\x-1,&x\ge1\end{cases}`, 'Titik pemecah $x=1$.'],
          [R`\int_0^{1}(1-x)dx=\Bigl[x-\tfrac{x^{2}}{2}\Bigr]_0^{1}=\tfrac12`, 'Bagian kiri.'],
          [R`\int_1^{4}(x-1)dx=\Bigl[\tfrac{x^{2}}{2}-x\Bigr]_1^{4}=(8-4)-\bigl(\tfrac12-1\bigr)=\tfrac92`, 'Bagian kanan.'],
          [R`\tfrac12+\tfrac92=5`, 'Jumlahkan.'],
        ],
        hasil: R`$5$.`,
        cek: () => near(simp((x) => Math.abs(x - 1), 0, 4, 8000), 5, 1e-4) },
      { judul: 'Mutlak kuadrat (bandingkan dengan luas bertanda)', soal: R`Hitung $\displaystyle\int_0^{3}|x^{2}-2x|\,dx$.`,
        grafik: AR((x) => Math.abs(x * x - 2 * x), 0, 3, -0.4, 3.4, { ymin: -0.2, ymax: 3.5, fl: '|x² − 2x|', cap: R`Tanpa tanda mutlak, integral yang sama bernilai 0 (lihat topik Integral tentu); dengan mutlak, luas totalnya $\frac83$.` }),
        langkah: [
          [R`x^{2}-2x=x(x-2)=0\Rightarrow x=0,\ 2`, 'Titik potong sumbu di dalam $[0,3]$: $x=2$.'],
          [R`0\le x\le2:\ x^{2}-2x\le0\Rightarrow|{\cdot}|=2x-x^{2}`, R`Uji $x=1$: $1-2=-1<0$.`],
          [R`2\le x\le3:\ x^{2}-2x\ge0\Rightarrow|{\cdot}|=x^{2}-2x`, R`Uji $x=3$: $9-6=3>0$.`],
          [R`\int_0^{2}(2x-x^{2})dx=\Bigl[x^{2}-\tfrac{x^{3}}{3}\Bigr]_0^{2}=4-\tfrac83=\tfrac43`, 'Bagian pertama.'],
          [R`\int_2^{3}(x^{2}-2x)dx=\Bigl[\tfrac{x^{3}}{3}-x^{2}\Bigr]_2^{3}=0-\bigl(\tfrac83-4\bigr)=\tfrac43`, 'Bagian kedua.'],
          [R`\tfrac43+\tfrac43=\tfrac83`, 'Total.'],
        ],
        hasil: R`$\dfrac83$.`,
        cek: () => near(simp((x) => Math.abs(x * x - 2 * x), 0, 3, 8000), 8 / 3, 1e-4) },
    ],
    jebakan: [
      [R`$\int_0^{4}|x-1|\,dx=\Bigl|\int_0^{4}(x-1)dx\Bigr|=4$`, R`Tanda mutlak harus ada **di dalam** integral dan selang dipecah di $x=1$. Hasilnya 5.`],
      [R`Memecah selang di tempat yang salah (bukan titik $g=0$)`, R`Pemecah adalah akar dari ekspresi di dalam mutlak yang berada **di dalam selang**.`],
      [R`Tidak menguji tanda tiap bagian sehingga $-g$ dipakai di tempat yang salah`, R`Ambil titik uji di tiap bagian: bila $g<0$ pakai $-g$, bila $g>0$ pakai $g$.`],
    ],
    pra: ['int-tentu', 'apl-luas'], lanjut: ['apl-luas', 'apl-gerak'],
  });

  // ---------------------------------------------------------------- 15
  M('int-tak-wajar', {
    intuisi: R`Daerah yang membentang tanpa batas, atau tingginya meledak di satu titik, **bisa saja luasnya berhingga**. Contohnya menumpuk potongan yang terus mengecil: $1+\frac12+\frac14+\cdots=2$. Integral tak wajar dihitung dengan menggantikan "tak hingga" dengan batas $t$ terbatas, menghitung seperti biasa, lalu melihat apakah hasilnya mendekati bilangan tertentu saat $t\to\infty$ (**konvergen**) atau tidak (**divergen**).`,
    konteks: R`Dipakai untuk peluruhan, peluang (distribusi normal dan eksponensial), transformasi Laplace, serta untuk membandingkan kecepatan "mengecilnya" fungsi (uji-$p$).`,
    rumus: [
      [R`\int_a^{\infty}f\,dx=\lim_{t\to\infty}\int_a^{t}f\,dx`, R`Konvergen bila limitnya berhingga. Serupa untuk $\int_{-\infty}^{b}$.`],
      [R`\int_{-\infty}^{\infty}f=\int_{-\infty}^{c}f+\int_{c}^{\infty}f`, R`Keduanya harus konvergen. Tidak boleh memakai $\lim_{t\to\infty}\int_{-t}^{t}$ (itu tidak sama).`],
      [R`f\ \text{tak terbatas di }c:\ \int_a^{c}f=\lim_{t\to c^{-}}\int_a^{t}f`, 'Titik masalah di dalam selang: pecah di titik itu.'],
      [R`\int_1^{\infty}\frac{dx}{x^{p}}\ \begin{cases}\text{konvergen }(=\tfrac{1}{p-1}),&p>1\\\text{divergen},&p\le1\end{cases}`, 'Uji-$p$ untuk ujung tak hingga.'],
      [R`\int_0^{1}\frac{dx}{x^{p}}\ \begin{cases}\text{konvergen }(=\tfrac{1}{1-p}),&p<1\\\text{divergen},&p\ge1\end{cases}`, R`Uji-$p$ untuk titik 0. Perhatikan syaratnya berlawanan dengan ujung tak hingga.`],
    ],
    contoh: [
      { judul: 'Batas atas tak hingga (pemanasan)', soal: R`Hitung $\displaystyle\int_1^{\infty}\frac{dx}{x^{2}}$.`,
        grafik: AR((x) => 1 / (x * x), 1, 8, 0, 8.4, { ymin: -0.1, ymax: 1.2, fl: '1/x²', cap: R`Daerahnya membentang tanpa batas ke kanan, tetapi luasnya berhingga: 1.` }),
        langkah: [
          [R`\int_1^{\infty}\frac{dx}{x^{2}}=\lim_{t\to\infty}\int_1^{t}x^{-2}dx`, 'Ganti $\\infty$ dengan $t$.'],
          [R`=\lim_{t\to\infty}\Bigl[-\frac1x\Bigr]_1^{t}=\lim_{t\to\infty}\Bigl(-\frac1t+1\Bigr)`, 'Antiturunan lalu substitusi batas.'],
          [R`=0+1=1`, R`$\frac1t\to0$ saat $t\to\infty$.`],
        ],
        hasil: R`Konvergen, bernilai $1$.`,
        cek: () => near(simp((x) => 1 / (x * x), 1, 4000, 400000), 1 - 1 / 4000, 1e-3) },
      { judul: 'Integran meledak di ujung', soal: R`Tentukan apakah $\displaystyle\int_0^{1}\frac{dx}{\sqrt x}$ konvergen, dan nilainya.`,
        grafik: AR((x) => 1 / Math.sqrt(x), 0.0025, 1, -0.1, 1.2, { ymin: -0.5, ymax: 9, fl: '1/√x', cap: R`Tingginya menuju tak hingga di $x=0$, tetapi luasnya hanya 2.` }),
        langkah: [
          [R`x\to0^{+}:\ \frac{1}{\sqrt x}\to\infty`, 'Titik bermasalah ada di batas bawah.'],
          [R`\int_0^{1}\frac{dx}{\sqrt x}=\lim_{t\to0^{+}}\int_t^{1}x^{-1/2}dx`, 'Ganti 0 dengan $t$ yang mendekat dari kanan.'],
          [R`=\lim_{t\to0^{+}}\bigl[2\sqrt x\bigr]_t^{1}=\lim_{t\to0^{+}}\bigl(2-2\sqrt t\bigr)`, R`$\int x^{-1/2}dx=2x^{1/2}$.`],
          [R`=2`, R`$\sqrt t\to0$.`],
        ],
        hasil: R`Konvergen, bernilai $2$ (sesuai uji-$p$ karena $p=\frac12<1$).`,
        cek: () => near(2 - 2 * Math.sqrt(1e-8), 2, 1e-3) },
    ],
    jebakan: [
      [R`$\int_{-1}^{1}\dfrac{dx}{x^{2}}=\Bigl[-\dfrac1x\Bigr]_{-1}^{1}=-2$`, R`Ada titik tak terdefinisi $x=0$ di dalam selang. Pecah di 0: kedua bagian divergen, jadi integralnya divergen.`],
      [R`$\int_1^{\infty}\dfrac{dx}{x}$ konvergen karena $\frac1x\to0$`, R`Fungsi menuju 0 belum cukup. $\int_1^{\infty}x^{-1}dx=\lim\ln t=\infty$: divergen ($p=1$).`],
      [R`Menyamakan syarat uji-$p$ di $\infty$ dengan di 0`, R`Di $\infty$: konvergen bila $p>1$. Di 0: konvergen bila $p<1$. Berlawanan.`],
    ],
    pra: ['int-tentu', 'lim-tak-hingga'], lanjut: ['pd-laplace', 'der-uji'],
  });

  // ---------------------------------------------------------------- 16
  M('int-numerik', {
    intuisi: R`Banyak integral penting, seperti $\int e^{-x^{2}}dx$, **tidak punya antiturunan** berbentuk rumus. Karena itu kita menghampiri luasnya: ganti kurva dengan bentuk sederhana. **Trapesium** mengganti tiap potongan kurva dengan garis lurus. **Simpson** mengganti dengan parabola, sehingga jauh lebih akurat untuk $n$ yang sama (galatnya turun seperti $n^{-4}$, bukan $n^{-2}$).`,
    konteks: R`Dipakai untuk integral tanpa antiturunan, data tabel hasil pengukuran, dan sebagai dasar kalkulasi oleh komputer dan kalkulator.`,
    rumus: [
      [R`T_n=\frac{\Delta x}{2}\Bigl[f_0+2f_1+2f_2+\cdots+2f_{n-1}+f_n\Bigr]`, R`$\Delta x=\frac{b-a}{n}$, $f_i=f(a+i\Delta x)$. Berlaku untuk sembarang $n$.`],
      [R`S_n=\frac{\Delta x}{3}\Bigl[f_0+4f_1+2f_2+4f_3+\cdots+4f_{n-1}+f_n\Bigr]`, R`Pola koefisien $1,4,2,4,\dots,4,1$. **$n$ harus genap**.`],
      [R`|E_T|\le\frac{K_2\,(b-a)^{3}}{12\,n^{2}},\qquad K_2\ge|f''|\ \text{di }[a,b]`, 'Batas galat trapesium.'],
      [R`|E_S|\le\frac{K_4\,(b-a)^{5}}{180\,n^{4}},\qquad K_4\ge|f^{(4)}|\ \text{di }[a,b]`, 'Batas galat Simpson (tepat untuk polinom derajat $\\le3$).'],
      [R`M_n=\Delta x\sum f(\text{titik tengah}),\quad |E_M|\le\frac{K_2(b-a)^{3}}{24n^{2}}`, 'Titik tengah: galat setengah trapesium.'],
    ],
    contoh: [
      { judul: 'Trapesium dengan n = 4 (pemanasan)', soal: R`Hampiri $\displaystyle\int_0^{2}x^{2}\,dx$ dengan aturan trapesium $n=4$, lalu hitung galatnya.`,
        grafik: { xmin: -0.2, xmax: 2.3, ymin: -0.3, ymax: 4.5, curves: [{ f: (x) => x * x, label: 'f(x) = x²' }, { f: lin((x) => x * x, 0, 2, 4), label: 'trapesium (n = 4)' }], caption: R`Garis lurus selalu berada di atas parabola cekung ke atas, jadi taksirannya terlalu besar.` },
        langkah: [
          [R`\Delta x=0{,}5;\quad f_0,\dots,f_4=0;\ 0{,}25;\ 1;\ 2{,}25;\ 4`, 'Titik pembagi $0;0{,}5;1;1{,}5;2$.'],
          [R`T_4=\frac{0{,}5}{2}\bigl[0+2(0{,}25+1+2{,}25)+4\bigr]`, 'Suku tengah dikali 2, ujung dikali 1.'],
          [R`=0{,}25\,[7+4]=0{,}25\cdot11=2{,}75`, R`$2\cdot3{,}5=7$.`],
          [R`\text{Galat}=2{,}75-\tfrac83\approx0{,}0833`, R`Nilai sebenarnya $\frac83$.`],
          [R`|E_T|\le\frac{2\cdot2^{3}}{12\cdot4^{2}}=\frac{16}{192}\approx0{,}0833`, R`Dengan $K_2=|f''|=2$. Untuk parabola batas ini tepat.`],
        ],
        hasil: R`$T_4=2{,}75$, galat $\approx0{,}083$ (nilai sebenarnya $\frac83\approx2{,}667$).`,
        cek: () => near(0.25 * (0 + 2 * (0.25 + 1 + 2.25) + 4), 2.75) && near(2.75 - 8 / 3, 2 * 8 / (12 * 16)) },
      { judul: 'Simpson mendekati $\\pi$ (jebakan ujian)', soal: R`Hampiri $\displaystyle\int_0^{1}\frac{4}{1+x^{2}}\,dx$ dengan Simpson $n=4$. (Nilai eksaknya $\pi$.)`,
        grafik: { xmin: -0.1, xmax: 1.1, ymin: 1.5, ymax: 4.3, curves: [{ f: (x) => 4 / (1 + x * x), label: '4/(1 + x²)' }], points: [0, 0.25, 0.5, 0.75, 1].map((x, i) => ({ x, y: 4 / (1 + x * x), label: 'f' + i })), caption: R`Lima titik simpul $x=0;0{,}25;\dots;1$. Simpson memasang parabola di tiap pasangan dua selang.` },
        langkah: [
          [R`\Delta x=0{,}25;\quad f_i=4;\ 3{,}7647;\ 3{,}2;\ 2{,}56;\ 2`, R`Hitung $f(x_i)=\frac{4}{1+x_i^2}$ di lima titik.`],
          [R`S_4=\frac{0{,}25}{3}\bigl[f_0+4f_1+2f_2+4f_3+f_4\bigr]`, 'Koefisien $1,4,2,4,1$.'],
          [R`=\frac{0{,}25}{3}\bigl[4+15{,}0588+6{,}4+10{,}24+2\bigr]`, R`$4\cdot3{,}7647=15{,}0588$, $2\cdot3{,}2=6{,}4$, $4\cdot2{,}56=10{,}24$.`],
          [R`=\frac{0{,}25}{3}\cdot37{,}6988\approx3{,}14157`, 'Jumlahkan lalu kalikan.'],
        ],
        hasil: R`$S_4\approx3{,}14157$ (selisih dengan $\pi=3{,}14159$ hanya sekitar $2\times10^{-5}$).`,
        cek: () => { const f = (x) => 4 / (1 + x * x), S = (0.25 / 3) * (f(0) + 4 * f(0.25) + 2 * f(0.5) + 4 * f(0.75) + f(1)); return near(S, 3.14157, 1e-5) && Math.abs(S - Math.PI) < 1e-4; } },
    ],
    jebakan: [
      [R`Memakai Simpson dengan $n$ ganjil`, R`Simpson memerlukan $n$ genap (parabola dipasang pada pasangan selang). Gunakan trapesium atau ganti $n$.`],
      [R`Koefisien Simpson dibuat $1,2,4,2,\dots$ atau lupa $\frac{\Delta x}{3}$`, R`Urutannya $1,4,2,4,\dots,4,1$ dengan faktor $\dfrac{\Delta x}{3}$ (trapesium memakai $\dfrac{\Delta x}{2}$).`],
      [R`Menganggap hasil trapesium selalu terlalu besar`, R`Untuk fungsi cekung ke atas ($f''>0$) taksirannya terlalu besar; untuk cekung ke bawah terlalu kecil.`],
    ],
    pra: ['int-riemann', 'tur-tingkat-tinggi'], lanjut: ['der-galat', 'apl-busur'],
  });
})();

;
