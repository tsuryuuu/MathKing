/* gen_zmateri2.js */
/* gen_zmateri2.js: materi lengkap tahap 1b: bab Turunan, topik 9-15. */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, TG = KC.TG, nd = KC.mnd, near = KC.mnear;

  // ---------------------------------------------------------------- 9
  M('tur-implisit', {
    intuisi: R`Lingkaran $x^{2}+y^{2}=25$ bukan fungsi $y=f(x)$ (satu $x$ punya dua $y$), tetapi di setiap titiknya tetap ada kemiringan yang jelas. Caranya: anggap $y$ sebagai fungsi tersembunyi dari $x$, turunkan **kedua ruas** terhadap $x$, dan setiap kali menemui $y$ ingat bahwa $y$ ikut berubah saat $x$ berubah, sehingga muncul faktor $\frac{dy}{dx}$ (aturan rantai). Terakhir, selesaikan persamaan aljabar untuk $\frac{dy}{dx}$.`,
    konteks: R`Dipakai bila $y$ sulit atau mustahil dibuat jadi $y=f(x)$: lingkaran, elips, kurva folium, $x^3+y^3=6xy$, $\sin(xy)=x$. Juga dasar laju yang berkaitan dan turunan fungsi invers.`,
    rumus: [
      [R`\frac{d}{dx}\bigl[g(y)\bigr]=g'(y)\,\frac{dy}{dx}`, R`Aturan rantai: tiap suku berisi $y$ mendapat faktor $\frac{dy}{dx}$ ($y'$).`],
      [R`\frac{d}{dx}(y^{2})=2y\,y',\qquad \frac{d}{dx}(xy)=y+x\,y'`, 'Dua pola yang paling sering muncul.'],
      [R`F(x,y)=0\;\Rightarrow\;\frac{dy}{dx}=-\frac{F_x}{F_y}`, R`Syarat $F_y\neq0$. $F_x$ dan $F_y$ turunan parsial (tiap variabel diperlakukan seolah variabel lain konstanta).`],
      [R`F_y=0,\ F_x\neq0\;\Rightarrow\;\text{singgung vertikal}`, 'Penyebut nol menandai titik dengan garis singgung tegak.'],
      [R`\frac{d^{2}y}{dx^{2}}:\ \text{turunkan }y'\text{ sekali lagi, lalu substitusi }y'`, R`Hasil akhirnya biasanya ditulis dalam $x$ dan $y$ saja.`],
    ],
    contoh: [
      { judul: 'Lingkaran (pemanasan)', soal: R`Tentukan kemiringan dan garis singgung lingkaran $x^{2}+y^{2}=25$ di titik $(3,4)$.`,
        grafik: { xmin: -7, xmax: 7, ymin: -6.5, ymax: 6.5, curves: [{ param: (t) => [5 * Math.cos(t), 5 * Math.sin(t)], t0: 0, t1: 2 * Math.PI, label: 'x² + y² = 25' }, { f: (x) => -0.75 * x + 6.25, label: 'garis singgung' }], points: [{ x: 3, y: 4, label: '(3, 4)' }], caption: R`Kemiringan $-\frac34$: tegak lurus jari-jari dari pusat ke $(3,4)$ yang berkemiringan $\frac43$.` },
        langkah: [
          [R`\frac{d}{dx}\bigl(x^{2}+y^{2}\bigr)=\frac{d}{dx}(25)`, 'Turunkan kedua ruas terhadap $x$.'],
          [R`2x+2y\,\frac{dy}{dx}=0`, R`$y^2$ menghasilkan $2y\,y'$ (aturan rantai). Ruas kanan konstanta, jadi 0.`],
          [R`\frac{dy}{dx}=-\frac{x}{y}`, 'Pindahkan $2x$ ke kanan, lalu bagi $2y$.'],
          [R`\left.\frac{dy}{dx}\right|_{(3,4)}=-\frac34`, 'Substitusi $x=3$, $y=4$.'],
          [R`y-4=-\tfrac34(x-3)\;\Rightarrow\;y=-\tfrac34x+\tfrac{25}{4}`, R`Garis singgung: $-\frac34x+\frac94+4=-\frac34x+\frac{25}{4}$.`],
        ],
        hasil: R`$\dfrac{dy}{dx}=-\dfrac{x}{y}$, di $(3,4)$ bernilai $-\dfrac34$; garis singgung $y=-\dfrac34x+\dfrac{25}{4}$.`,
        cek: () => near(-(2 * 3) / (2 * 4), -0.75) && 3 * 3 + 4 * 4 === 25 && near(-0.75 * 3 + 6.25, 4) },
      { judul: 'Folium dengan hasil kali xy (jebakan ujian)', soal: R`Tentukan $\dfrac{dy}{dx}$ pada kurva $x^{3}+y^{3}=6xy$, lalu hitung di titik $(3,3)$.`,
        grafik: { xmin: -2, xmax: 6, ymin: -2, ymax: 6, curves: [{ param: (t) => [(6 * t) / (1 + t ** 3), (6 * t * t) / (1 + t ** 3)], t0: 0, t1: 90, label: 'x³ + y³ = 6xy (daun)' }, { f: (x) => 6 - x, label: 'singgung di (3, 3)' }], points: [{ x: 3, y: 3, label: '(3, 3)' }], caption: R`Bagian "daun" dari folium. Garis singgung di $(3,3)$ berkemiringan $-1$.` },
        langkah: [
          [R`3x^{2}+3y^{2}y'=6y+6x\,y'`, R`Turunkan tiap suku. Ruas kanan memakai aturan hasil kali: $(xy)'=y+xy'$, lalu dikali 6.`],
          [R`3y^{2}y'-6x\,y'=6y-3x^{2}`, R`Kumpulkan semua suku yang memuat $y'$ di kiri, sisanya ke kanan.`],
          [R`y'\,(3y^{2}-6x)=6y-3x^{2}`, R`Faktorkan $y'$.`],
          [R`y'=\frac{6y-3x^{2}}{3y^{2}-6x}=\frac{2y-x^{2}}{y^{2}-2x}`, R`Bagi dengan $(3y^2-6x)$ lalu sederhanakan dengan membagi 3.`],
          [R`y'\Big|_{(3,3)}=\frac{6-9}{9-6}=\frac{-3}{3}=-1`, R`Substitusi $x=3$, $y=3$. Cek titik: $27+27=54=6\cdot9$ ✓.`],
        ],
        hasil: R`$\dfrac{dy}{dx}=\dfrac{2y-x^{2}}{y^{2}-2x}$, dan di $(3,3)$ nilainya $-1$.`,
        cek: () => near((2 * 3 - 9) / (9 - 6), -1) && 27 + 27 === 6 * 3 * 3 && near((6 * 1) / (1 + 1), 3) },
    ],
    jebakan: [
      [R`$\dfrac{d}{dx}\,y^{2}=2y$ (lupa $y'$)`, R`$\dfrac{d}{dx}\,y^{2}=2y\,\dfrac{dy}{dx}$. Tiap $y$ ikut berubah saat $x$ berubah.`],
      [R`$\dfrac{d}{dx}(xy)=y$ atau $x\,y'$`, R`$\dfrac{d}{dx}(xy)=y+x\,y'$. Ada dua faktor yang bergantung pada $x$.`],
      [R`Mensubstitusi titik sebelum mengumpulkan suku $y'$, sehingga $y'$ tersisa di dua tempat`, R`Kumpulkan suku $y'$, faktorkan, bagi, **baru** substitusi $(x,y)$.`],
    ],
    pra: ['tur-rantai', 'tur-hasilkali'], lanjut: ['apl-laju', 'tur-invers', 'mul-parsial'],
  });

  // ---------------------------------------------------------------- 10
  M('tur-logaritmik', {
    intuisi: R`Logaritma punya dua kekuatan: ia mengubah **perkalian menjadi penjumlahan** dan **pangkat menjadi perkalian**. Fungsi yang berisi banyak faktor, pecahan bersusun, atau variabel di dalam pangkat (seperti $x^{x}$) sulit diturunkan langsung, tetapi mudah setelah diambil $\ln$-nya. Jadi tahapannya: ambil $\ln$ kedua ruas, jabarkan dengan sifat logaritma, turunkan secara implisit, lalu kalikan kembali dengan $y$.`,
    konteks: R`Dipakai untuk $x^{x}$, $x^{\sin x}$, $(x^2+1)^{x}$, serta hasil kali dan hasil bagi dengan banyak faktor. Memudahkan lebih dari aturan hasil kali bertingkat.`,
    rumus: [
      [R`y=f(x)\;\Rightarrow\;\ln y=\ln f(x)\;\Rightarrow\;\frac{y'}{y}=\bigl(\ln f(x)\bigr)'`, R`Lalu $y'=y\cdot\bigl(\ln f(x)\bigr)'$. Syarat: $f(x)>0$ (untuk $f<0$ pakai $\ln|f|$, turunannya sama).`],
      [R`\bigl(u^{v}\bigr)'=u^{v}\left(v'\ln u+\frac{v\,u'}{u}\right)\quad(u>0)`, R`Rumus umum untuk basis dan pangkat sama-sama berisi $x$.`],
      [R`\bigl(x^{x}\bigr)'=x^{x}\,(\ln x+1)\quad(x>0)`, 'Kasus klasik.'],
      [R`\ln(ab)=\ln a+\ln b,\quad \ln\tfrac ab=\ln a-\ln b,\quad \ln a^{k}=k\ln a`, 'Sifat yang dipakai untuk menjabarkan.'],
      [R`(a^{x})'=a^{x}\ln a,\qquad (x^{n})'=n\,x^{n-1}`, 'Perbedaan: variabel di eksponen vs di basis. Jika keduanya, perlu cara ini.'],
    ],
    contoh: [
      { judul: 'Variabel di basis dan pangkat (pemanasan)', soal: R`Tentukan $y'$ dan nilainya di $x=1$ untuk $y=x^{x}$, $x>0$.`,
        grafik: TG((x) => x ** x, (x) => x ** x * (Math.log(x) + 1), 1, 0.2, 2.5, { ymin: 0, ymax: 6, pl: '(1, 1)', cap: R`Nilai terkecil $x^x$ ada di $x=\frac1e$; di $x=1$ kurva naik dengan kemiringan 1.` }),
        langkah: [
          [R`\ln y=\ln\bigl(x^{x}\bigr)=x\ln x`, R`Ambil $\ln$ kedua ruas; sifat $\ln a^{k}=k\ln a$ memindahkan pangkat $x$ ke depan.`],
          [R`\frac{y'}{y}=1\cdot\ln x+x\cdot\frac1x`, R`Turunkan kedua ruas: kiri aturan rantai $(\ln y)'=\frac{y'}{y}$, kanan aturan hasil kali.`],
          [R`\frac{y'}{y}=\ln x+1`, R`Sederhanakan $x\cdot\frac1x=1$.`],
          [R`y'=y\,(\ln x+1)=x^{x}(\ln x+1)`, 'Kalikan kedua ruas dengan $y$, lalu ganti $y=x^x$.'],
          [R`y'(1)=1^{1}(\ln1+1)=1\cdot(0+1)=1`, R`Substitusi $x=1$: $\ln1=0$.`],
        ],
        hasil: R`$y'=x^{x}(\ln x+1)$ dan $y'(1)=1$.`,
        cek: () => near(nd((x) => x ** x, 1), 1) },
      { judul: 'Banyak faktor dan pecahan', soal: R`Tentukan $y'(2)$ untuk $y=\dfrac{x^{2}\sqrt{x+1}}{(x-1)^{3}}$.`,
        grafik: TG((x) => (x * x * Math.sqrt(x + 1)) / (x - 1) ** 3, (x) => ((x * x * Math.sqrt(x + 1)) / (x - 1) ** 3) * (2 / x + 1 / (2 * (x + 1)) - 3 / (x - 1)), 2, 1.3, 4, { ymin: -5, ymax: 30, pl: '(2, 4√3)', cap: R`Asimtot tegak di $x=1$; di $x=2$ kurva menurun curam (kemiringan $\approx-12{,}7$).` }),
        langkah: [
          [R`\ln y=2\ln x+\tfrac12\ln(x+1)-3\ln(x-1)`, R`Ambil $\ln$ lalu jabarkan: hasil kali jadi jumlah, bagi jadi kurang, akar jadi pangkat $\frac12$.`],
          [R`\frac{y'}{y}=\frac2x+\frac{1}{2(x+1)}-\frac{3}{x-1}`, R`Turunkan tiap suku: $(\ln u)'=\frac{u'}{u}$.`],
          [R`x=2:\quad y=\frac{4\sqrt3}{1^{3}}=4\sqrt3`, 'Hitung nilai $y$ di $x=2$.'],
          [R`\frac{y'}{y}\Big|_{x=2}=1+\frac16-3=-\frac{11}{6}`, R`$\frac22=1$, $\frac{1}{2\cdot3}=\frac16$, $\frac{3}{1}=3$; jumlah: $\frac66+\frac16-\frac{18}{6}=-\frac{11}{6}$.`],
          [R`y'(2)=4\sqrt3\cdot\left(-\tfrac{11}{6}\right)=-\frac{22\sqrt3}{3}`, R`$4\cdot\frac{11}{6}=\frac{22}{3}$. Nilainya sekitar $-12{,}70$.`],
        ],
        hasil: R`$y'(2)=-\dfrac{22\sqrt3}{3}\approx-12{,}70$.`,
        cek: () => near(nd((x) => (x * x * Math.sqrt(x + 1)) / (x - 1) ** 3, 2), (-22 * Math.sqrt(3)) / 3) },
    ],
    jebakan: [
      [R`$(x^{x})'=x\cdot x^{x-1}$ atau $x^{x}\ln x$ (hanya salah satu bagian)`, R`$(x^{x})'=x^{x}(\ln x+1)$: gabungan efek basis (suku $+1$) dan efek pangkat (suku $\ln x$).`],
      [R`Berhenti di $\dfrac{y'}{y}=\dots$ dan menganggap itu $y'$`, R`Kalikan kembali dengan $y$: $y'=y\cdot(\ln y)'$.`],
      [R`Mengambil $\ln$ tanpa memperhatikan syarat nilai positif`, R`$\ln$ hanya untuk bilangan positif. Bila $f<0$ pakai $\ln|f|$; turunannya sama, $\dfrac{f'}{f}$.`],
    ],
    pra: ['tur-eksplog', 'tur-implisit'], lanjut: ['tur-invers', 'apl-ekstrem'],
  });

  // ---------------------------------------------------------------- 11
  M('tur-invers', {
    intuisi: R`Fungsi invers "mengurungkan" fungsi asli, sehingga grafiknya adalah cermin dari grafik asli terhadap garis $y=x$. Cermin juga membalik kemiringan: kalau $f$ menaikkan $y$ sebesar 4 untuk tiap 1 langkah $x$, maka inversnya hanya naik $\frac14$ untuk tiap 1 langkah. Karena itu kemiringan invers di titik yang bersesuaian adalah **kebalikan** kemiringan fungsi aslinya.`,
    konteks: R`Dipakai untuk mencari turunan fungsi invers tanpa menemukan rumus inversnya (yang sering mustahil secara aljabar), juga untuk menurunkan $(\ln x)'$ dan turunan arcsin, arctan.`,
    rumus: [
      [R`\bigl(f^{-1}\bigr)'(b)=\frac{1}{f'(a)}\quad\text{dengan } f(a)=b`, R`Syarat: $f$ satu-satu dan terdiferensialkan di dekat $a$, serta $f'(a)\neq0$.`],
      [R`\bigl(f^{-1}\bigr)'(x)=\frac{1}{f'\bigl(f^{-1}(x)\bigr)}`, 'Bentuk fungsi.'],
      [R`\frac{dx}{dy}=\frac{1}{\,dy/dx\,}`, 'Bentuk Leibniz.'],
      [R`f'(a)=0\;\Rightarrow\;f^{-1}\text{ punya singgung vertikal di }b=f(a)`, 'Kemiringan tak hingga.'],
      [R`f^{-1}(x)\neq\frac{1}{f(x)}`, 'Pangkat $-1$ pada $f^{-1}$ berarti invers, bukan kebalikan.'],
    ],
    contoh: [
      { judul: 'Invers dari polinom (pemanasan)', soal: R`Misalkan $f(x)=x^{3}+x+1$. Hitung $\bigl(f^{-1}\bigr)'(3)$.`,
        grafik: { xmin: -2, xmax: 5, ymin: -2, ymax: 5, curves: [{ f: (x) => x ** 3 + x + 1, label: 'f(x)' }, { param: (t) => [t ** 3 + t + 1, t], t0: -1.6, t1: 1.9, label: 'f⁻¹ (cermin)' }, { f: (x) => x, label: 'y = x' }], points: [{ x: 1, y: 3, label: '(1, 3)' }, { x: 3, y: 1, label: '(3, 1)' }], caption: R`Titik $(1,3)$ pada $f$ bercermin menjadi $(3,1)$ pada $f^{-1}$. Kemiringannya $4$ dan $\frac14$.` },
        langkah: [
          [R`f(a)=3\;\Rightarrow\;a^{3}+a+1=3`, R`Cari $a$ yang dikirim $f$ ke 3 (bukan memakai $x=3$!).`],
          [R`a=1:\ 1+1+1=3\ \checkmark`, 'Tebakan bilangan bulat kecil berhasil. $f$ selalu naik, jadi $a$ hanya satu.'],
          [R`f'(x)=3x^{2}+1\;\Rightarrow\;f'(1)=4`, 'Turunan $f$ di $a=1$.'],
          [R`\bigl(f^{-1}\bigr)'(3)=\frac{1}{f'(1)}=\frac14`, 'Kebalikan kemiringan.'],
        ],
        hasil: R`$\bigl(f^{-1}\bigr)'(3)=\dfrac14$.`,
        cek: () => 1 + 1 + 1 === 3 && near(nd((x) => x ** 3 + x + 1, 1), 4) },
      { judul: 'Invers sinus (jembatan ke arcsin)', soal: R`Dengan $f(x)=\sin x$ pada $\left[-\frac{\pi}{2},\frac{\pi}{2}\right]$, hitung $\bigl(f^{-1}\bigr)'\!\left(\tfrac12\right)$.`,
        grafik: { xmin: -1.8, xmax: 1.8, ymin: -1.8, ymax: 1.8, curves: [{ f: (x) => (Math.abs(x) <= Math.PI / 2 ? Math.sin(x) : NaN), label: 'sin x' }, { param: (t) => [Math.sin(t), t], t0: -Math.PI / 2, t1: Math.PI / 2, label: 'arcsin (cermin)' }, { f: (x) => x, label: 'y = x' }], points: [{ x: Math.PI / 6, y: 0.5, label: '(π/6, ½)' }, { x: 0.5, y: Math.PI / 6, label: '(½, π/6)' }], caption: R`Kemiringan $\sin$ di $\frac{\pi}{6}$ adalah $\frac{\sqrt3}{2}$; kemiringan arcsin di $\frac12$ adalah kebalikannya.` },
        langkah: [
          [R`\sin a=\tfrac12\;\Rightarrow\;a=\tfrac{\pi}{6}`, R`Di selang $[-\frac{\pi}{2},\frac{\pi}{2}]$ hanya satu sudut yang sinusnya $\frac12$.`],
          [R`f'(x)=\cos x\;\Rightarrow\;f'\!\left(\tfrac{\pi}{6}\right)=\tfrac{\sqrt3}{2}`, R`Turunan sinus adalah kosinus; $\cos\frac{\pi}{6}=\frac{\sqrt3}{2}$.`],
          [R`\bigl(f^{-1}\bigr)'\!\left(\tfrac12\right)=\frac{1}{\sqrt3/2}=\frac{2}{\sqrt3}`, R`Kebalikan dari $\frac{\sqrt3}{2}$.`],
          [R`\text{Cek: }\frac{1}{\sqrt{1-x^{2}}}\Big|_{x=1/2}=\frac{1}{\sqrt{3/4}}=\frac{2}{\sqrt3}`, 'Cocok dengan rumus $(\arcsin x)\'=\\frac{1}{\\sqrt{1-x^2}}$ (lihat topik turunan invers trigonometri).'],
        ],
        hasil: R`$\bigl(f^{-1}\bigr)'\!\left(\frac12\right)=\dfrac{2}{\sqrt3}\approx1{,}155$.`,
        cek: () => near(1 / Math.cos(Math.PI / 6), 2 / Math.sqrt(3)) && near(1 / Math.sqrt(1 - 0.25), 2 / Math.sqrt(3)) },
    ],
    jebakan: [
      [R`$\bigl(f^{-1}\bigr)'(b)=\dfrac{1}{f'(b)}$ (memakai titik yang sama)`, R`Pakai titik yang bersesuaian: $\dfrac{1}{f'(a)}$ dengan $a=f^{-1}(b)$, yaitu $f(a)=b$.`],
      [R`$f^{-1}(x)=\dfrac{1}{f(x)}$`, R`$f^{-1}$ adalah invers (cermin terhadap $y=x$), sedangkan $\dfrac1f$ adalah kebalikan nilai.`],
      [R`Mengabaikan syarat $f'(a)\neq0$`, R`Bila $f'(a)=0$, rumus tidak berlaku: inversnya punya garis singgung vertikal di titik itu.`],
    ],
    pra: ['tur-implisit', 'tur-eksplog', 'tur-rantai'], lanjut: ['tur-arc', 'tur-hiperbolik', 'int-arc'],
  });

  // ---------------------------------------------------------------- 12
  M('tur-hiperbolik', {
    intuisi: R`Fungsi hiperbolik dibangun dari $e^{x}$ dan $e^{-x}$. $\cosh x$ adalah rata-rata keduanya, $\sinh x$ adalah setengah selisihnya. Kabel listrik yang menggantung bebas di antara dua tiang membentuk kurva $y=a\cosh(x/a)$ (disebut katenari). Nama dan rumusnya mirip trigonometri biasa, tetapi titiknya bergerak di sepanjang **hiperbola** $x^{2}-y^{2}=1$ sebagai ganti lingkaran, sehingga ada perbedaan tanda yang harus dihafal.`,
    konteks: R`Muncul pada kabel gantung, gelombang laut dalam, relativitas, dan sebagai hasil integral seperti $\int\frac{dx}{\sqrt{x^2+1}}$. Soal turunan sering menanyakannya karena banyak jebakan tanda.`,
    rumus: [
      [R`\sinh x=\frac{e^{x}-e^{-x}}{2},\quad \cosh x=\frac{e^{x}+e^{-x}}{2},\quad \tanh x=\frac{\sinh x}{\cosh x}`, 'Definisi, berlaku untuk semua bilangan real.'],
      [R`(\sinh x)'=\cosh x,\qquad (\cosh x)'=\sinh x`, R`Perhatikan: turunan $\cosh$ **tidak** bertanda minus (beda dengan $\cos$).`],
      [R`(\tanh x)'=\operatorname{sech}^{2}x=1-\tanh^{2}x`, R`$\operatorname{sech}x=\frac{1}{\cosh x}$.`],
      [R`(\operatorname{sech}x)'=-\operatorname{sech}x\tanh x,\quad (\operatorname{csch}x)'=-\operatorname{csch}x\coth x`, R`Turunan kebalikan $\cosh$ dan $\sinh$ memuat tanda minus.`],
      [R`\cosh^{2}x-\sinh^{2}x=1`, R`Identitas dasar (ingat tanda **minus**, beda dengan $\cos^2+\sin^2=1$).`],
      [R`(\operatorname{arsinh}x)'=\frac{1}{\sqrt{x^{2}+1}},\quad (\operatorname{arcosh}x)'=\frac{1}{\sqrt{x^{2}-1}}\;(x>1),\quad (\operatorname{artanh}x)'=\frac{1}{1-x^{2}}\;(|x|<1)`, 'Turunan fungsi hiperbolik invers.'],
    ],
    contoh: [
      { judul: 'Rantai dengan cosh (pemanasan)', soal: R`Tentukan $f'(0{,}5)$ untuk $f(x)=\cosh(2x)$.`,
        grafik: TG((x) => Math.cosh(2 * x), (x) => 2 * Math.sinh(2 * x), 0.5, -1.5, 1.5, { ymin: 0, ymax: 6, pl: '(0,5; cosh 1)', cap: R`Kurva berbentuk "kabel gantung"; di $x=0{,}5$ kemiringannya $2\sinh1\approx2{,}35$.` }),
        langkah: [
          [R`u=2x,\qquad f=\cosh u`, 'Aturan rantai: lapisan luar $\\cosh$, lapisan dalam $2x$.'],
          [R`f'(x)=\sinh(2x)\cdot2=2\sinh(2x)`, R`$(\cosh u)'=\sinh u\cdot u'$ (tanpa minus).`],
          [R`f'(0{,}5)=2\sinh 1`, R`Substitusi $x=0{,}5$ sehingga $2x=1$.`],
          [R`\sinh 1=\frac{e-e^{-1}}{2}\approx1{,}1752\;\Rightarrow\;f'(0{,}5)\approx2{,}3504`, 'Hitung numerik dengan definisi $\\sinh$.'],
        ],
        hasil: R`$f'(x)=2\sinh 2x$ sehingga $f'(0{,}5)=2\sinh1\approx2{,}35$.`,
        cek: () => near(nd((x) => Math.cosh(2 * x), 0.5), 2 * Math.sinh(1)) },
      { judul: 'Hasil kali dengan tanh', soal: R`Tentukan $f'(1)$ untuk $f(x)=x\tanh x$.`,
        grafik: TG((x) => x * Math.tanh(x), (x) => Math.tanh(x) + x / Math.cosh(x) ** 2, 1, -3, 3, { ymin: -0.5, ymax: 3, pl: '(1, tanh 1)', cap: R`Untuk $|x|$ besar $\tanh x\to\pm1$ sehingga kurva mendekati $y=|x|$.` }),
        langkah: [
          [R`u=x,\quad v=\tanh x,\quad v'=\operatorname{sech}^{2}x`, 'Hasil kali dua faktor.'],
          [R`f'(x)=\tanh x+x\operatorname{sech}^{2}x`, R`Pasang $u'v+uv'$ dengan $u'=1$.`],
          [R`f'(1)=\tanh1+\operatorname{sech}^{2}1`, 'Substitusi $x=1$.'],
          [R`\tanh1\approx0{,}7616,\quad \operatorname{sech}^{2}1=1-\tanh^{2}1\approx0{,}4200`, R`Pakai identitas $\operatorname{sech}^2=1-\tanh^2$ agar cukup satu nilai.`],
          [R`f'(1)\approx0{,}7616+0{,}4200=1{,}1816`, 'Jumlahkan.'],
        ],
        hasil: R`$f'(1)=\tanh1+\operatorname{sech}^{2}1\approx1{,}18$.`,
        cek: () => near(nd((x) => x * Math.tanh(x), 1), Math.tanh(1) + 1 / Math.cosh(1) ** 2) && near(1 - Math.tanh(1) ** 2, 1 / Math.cosh(1) ** 2) },
    ],
    jebakan: [
      [R`$(\cosh x)'=-\sinh x$ (menyamakan dengan $\cos$)`, R`$(\cosh x)'=\sinh x$. Tidak ada tanda minus.`],
      [R`$\cosh^{2}x+\sinh^{2}x=1$`, R`$\cosh^{2}x-\sinh^{2}x=1$.`],
      [R`$(\tanh x)'=\sec^{2}x$`, R`$(\tanh x)'=\operatorname{sech}^{2}x=\dfrac{1}{\cosh^{2}x}$. Hiperbolik memakai $\operatorname{sech}$, bukan $\sec$.`],
    ],
    pra: ['tur-eksplog', 'tur-trig'], lanjut: ['tur-invers', 'int-hiperbolik'],
  });

  // ---------------------------------------------------------------- 13
  M('tur-definisi', {
    intuisi: R`Pilih dua titik pada kurva dan tarik garis lurus melalui keduanya (garis **potong**). Kemiringannya adalah laju perubahan rata-rata. Sekarang dekatkan titik kedua ke titik pertama terus-menerus: garis potong makin mendekati satu garis tertentu, yaitu garis singgung. Kemiringan garis singgung itu adalah **limit** kemiringan garis potong, dan itulah definisi turunan.`,
    konteks: R`Dipakai saat soal menyebut "dengan definisi turunan" atau "menggunakan limit", untuk membuktikan rumus turunan, dan untuk menguji apakah fungsi terdiferensialkan di titik tajam seperti $|x|$ atau di titik gabungan fungsi bagian.`,
    rumus: [
      [R`f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}`, R`Selisih hasil bagi ("selisih nilai per selisih $x$"). Syarat: limitnya ada dan berhingga.`],
      [R`f'(a)=\lim_{x\to a}\frac{f(x)-f(a)}{x-a}`, 'Bentuk setara, memakai $x$ yang mendekati $a$.'],
      [R`f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}`, 'Fungsi turunan untuk sembarang $x$.'],
      [R`f'(a)\text{ ada}\iff f'_{-}(a)=f'_{+}(a)`, 'Turunan kiri dan kanan harus sama.'],
      [R`\text{terdiferensialkan di }a\Rightarrow\text{kontinu di }a`, R`Kebalikannya tidak benar: $|x|$ kontinu di 0 tetapi tidak terdiferensialkan.`],
      [R`(x+h)^{2}=x^{2}+2xh+h^{2},\quad (x+h)^{3}=x^{3}+3x^{2}h+3xh^{2}+h^{3}`, 'Ekspansi yang dipakai berulang dalam pembuktian.'],
    ],
    contoh: [
      { judul: 'Kuadrat (pemanasan)', soal: R`Dengan definisi limit, tentukan $f'(3)$ untuk $f(x)=x^{2}$.`,
        grafik: { xmin: 0, xmax: 5, ymin: -2, ymax: 25, curves: [{ f: (x) => x * x, label: 'f(x) = x²' }, { f: (x) => 9 + 7 * (x - 3), label: 'garis potong (h = 1)' }, { f: (x) => 9 + 6 * (x - 3), label: 'garis singgung' }], points: [{ x: 3, y: 9, label: '(3, 9)' }, { x: 4, y: 16 }], caption: R`Garis potong ke $x=4$ berkemiringan 7; saat titik kedua mendekat, kemiringannya mendekati 6.` },
        langkah: [
          [R`f'(3)=\lim_{h\to0}\frac{(3+h)^{2}-3^{2}}{h}`, 'Pasang $a=3$ ke definisi.'],
          [R`=\lim_{h\to0}\frac{9+6h+h^{2}-9}{h}`, R`Ekspansi $(3+h)^2=9+6h+h^2$. Jangan tulis $9+h^2$!`],
          [R`=\lim_{h\to0}\frac{6h+h^{2}}{h}`, 'Suku 9 saling meniadakan.'],
          [R`=\lim_{h\to0}(6+h)`, 'Bagi pembilang dan penyebut dengan $h$ (boleh karena $h\\neq0$ selama limit).'],
          [R`=6`, 'Sekarang substitusi $h=0$ aman.'],
        ],
        hasil: R`$f'(3)=6$.`,
        cek: () => near(nd((x) => x * x, 3), 6) },
      { judul: 'Fungsi akar (kalikan sekawan)', soal: R`Dengan definisi limit, tentukan $f'(4)$ untuk $f(x)=\sqrt{x}$.`,
        grafik: { xmin: 0, xmax: 9, ymin: -0.5, ymax: 4, curves: [{ f: (x) => Math.sqrt(x), label: 'f(x) = √x' }, { f: (x) => 2 + 0.2 * (x - 4), label: 'garis potong (h = 5)' }, { f: (x) => 2 + 0.25 * (x - 4), label: 'garis singgung' }], points: [{ x: 4, y: 2, label: '(4, 2)' }, { x: 9, y: 3 }], caption: R`Garis potong ke $x=9$ berkemiringan $0{,}2$; garis singgung berkemiringan $0{,}25$.` },
        langkah: [
          [R`f'(4)=\lim_{h\to0}\frac{\sqrt{4+h}-2}{h}`, 'Substitusi langsung memberi $\\frac00$ (tak tentu), jadi perlu disederhanakan.'],
          [R`=\lim_{h\to0}\frac{\sqrt{4+h}-2}{h}\cdot\frac{\sqrt{4+h}+2}{\sqrt{4+h}+2}`, 'Kalikan dengan sekawan, yaitu penjumlahan bentuk akar tadi.'],
          [R`=\lim_{h\to0}\frac{(4+h)-4}{h\left(\sqrt{4+h}+2\right)}`, R`Pembilang memakai $(a-b)(a+b)=a^2-b^2$.`],
          [R`=\lim_{h\to0}\frac{h}{h\left(\sqrt{4+h}+2\right)}=\lim_{h\to0}\frac{1}{\sqrt{4+h}+2}`, R`Coret $h$.`],
          [R`=\frac{1}{2+2}=\frac14`, 'Substitusi $h=0$.'],
        ],
        hasil: R`$f'(4)=\dfrac14$.`,
        cek: () => near(nd(Math.sqrt, 4), 0.25) },
    ],
    jebakan: [
      [R`Langsung mensubstitusi $h=0$ dan menulis jawaban "$\frac00$" atau 0`, R`$\frac00$ artinya belum selesai. Ekspansi, faktorkan, atau kalikan sekawan sampai $h$ bisa dicoret.`],
      [R`$(x+h)^{2}=x^{2}+h^{2}$`, R`$(x+h)^{2}=x^{2}+2xh+h^{2}$. Suku tengah $2xh$ inilah yang menjadi turunan.`],
      [R`"$f(x)=|x|$ kontinu di 0, jadi pasti terdiferensialkan di 0"`, R`Limit kiri $-1$, limit kanan $+1$, tidak sama. Ada "sudut", jadi tidak terdiferensialkan.`],
    ],
    pra: ['lim-faktor', 'lim-akar', 'lim-kontinu'], lanjut: ['tur-pangkat', 'tur-singgung'],
  });

  // ---------------------------------------------------------------- 14
  M('tur-parametrik', {
    intuisi: R`Bola yang dilempar punya posisi horizontal $x(t)$ dan vertikal $y(t)$ yang sama-sama bergantung pada waktu $t$. Kemiringan lintasannya di suatu saat adalah "seberapa cepat naik" dibagi "seberapa cepat maju": $\frac{dy/dt}{dx/dt}$. Jadi tidak perlu menghilangkan parameter $t$ dulu; cukup turunkan $x$ dan $y$ masing-masing terhadap $t$ lalu bagi.`,
    konteks: R`Dipakai untuk lintasan gerak, kurva sikloid dan lingkaran dalam bentuk $x=r\cos t$, $y=r\sin t$, serta kurva yang tidak bisa ditulis sebagai $y=f(x)$. Juga dasar panjang busur dan luas permukaan kurva parametrik.`,
    rumus: [
      [R`\frac{dy}{dx}=\frac{dy/dt}{dx/dt}\qquad(dx/dt\neq0)`, 'Kemiringan garis singgung kurva parametrik.'],
      [R`\frac{d^{2}y}{dx^{2}}=\frac{\dfrac{d}{dt}\!\left(\dfrac{dy}{dx}\right)}{dx/dt}`, R`Turunkan $\frac{dy}{dx}$ terhadap $t$ **lalu** bagi $\frac{dx}{dt}$. Bukan $\frac{y''}{x''}$.`],
      [R`\frac{dy}{dt}=0,\ \frac{dx}{dt}\neq0\;\Rightarrow\;\text{singgung mendatar}`, 'Titik puncak dan lembah lintasan.'],
      [R`\frac{dx}{dt}=0,\ \frac{dy}{dt}\neq0\;\Rightarrow\;\text{singgung vertikal}`, 'Titik paling kiri atau kanan.'],
      [R`v=\sqrt{\left(\frac{dx}{dt}\right)^{2}+\left(\frac{dy}{dt}\right)^{2}}`, 'Kelajuan benda di sepanjang lintasan.'],
    ],
    contoh: [
      { judul: 'Parameter polinom (pemanasan)', soal: R`Kurva $x=t^{2}$, $y=t^{3}-3t$. Tentukan kemiringan di $t=2$ dan persamaan garis singgungnya.`,
        grafik: { xmin: -0.5, xmax: 6, ymin: -4.5, ymax: 5.5, curves: [{ param: (t) => [t * t, t ** 3 - 3 * t], t0: -2.2, t1: 2.2, label: 'kurva parametrik' }, { f: (x) => 2 + 2.25 * (x - 4), label: 'garis singgung di t = 2' }], points: [{ x: 4, y: 2, label: '(4, 2)' }, { x: 3, y: 0, label: 't=√3' }], caption: R`Kurva berbentuk simpul; titik $(4,2)$ diperoleh pada $t=2$.` },
        langkah: [
          [R`\frac{dx}{dt}=2t,\qquad \frac{dy}{dt}=3t^{2}-3`, 'Turunkan $x$ dan $y$ terhadap $t$.'],
          [R`\frac{dy}{dx}=\frac{3t^{2}-3}{2t}`, 'Bagi kedua turunan.'],
          [R`t=2:\quad \frac{dy}{dx}=\frac{12-3}{4}=\frac94`, 'Substitusi $t=2$.'],
          [R`(x,y)=(2^{2},\,2^{3}-6)=(4,2)`, 'Cari titik singgungnya dari parameternya.'],
          [R`y-2=\tfrac94(x-4)`, 'Garis singgung.'],
        ],
        hasil: R`Kemiringan $\dfrac94$; garis singgung $y-2=\dfrac94(x-4)$.`,
        cek: () => near((3 * 4 - 3) / 4, 9 / 4) && 8 - 6 === 2 },
      { judul: 'Sikloid dan turunan kedua (jebakan ujian)', soal: R`Sikloid $x=t-\sin t$, $y=1-\cos t$. Hitung $\dfrac{dy}{dx}$ dan $\dfrac{d^{2}y}{dx^{2}}$ di $t=\dfrac{\pi}{2}$.`,
        grafik: { xmin: -0.5, xmax: 13, ymin: -0.4, ymax: 2.6, curves: [{ param: (t) => [t - Math.sin(t), 1 - Math.cos(t)], t0: 0, t1: 4 * Math.PI, label: 'sikloid' }, { f: (x) => 1 + (x - (Math.PI / 2 - 1)), label: 'singgung di t = π/2' }], points: [{ x: Math.PI / 2 - 1, y: 1, label: 't = π/2' }], caption: R`Lintasan titik di tepi roda yang menggelinding. Di $t=\frac{\pi}{2}$ kemiringan 1 dan kurva cekung ke bawah.` },
        langkah: [
          [R`\frac{dx}{dt}=1-\cos t,\qquad \frac{dy}{dt}=\sin t`, 'Turunkan terhadap $t$.'],
          [R`\frac{dy}{dx}=\frac{\sin t}{1-\cos t}=\cot\frac t2`, 'Bagi, lalu pakai rumus sudut setengah: $\\sin t=2\\sin\\frac t2\\cos\\frac t2$ dan $1-\\cos t=2\\sin^2\\frac t2$.'],
          [R`t=\tfrac{\pi}{2}:\quad \frac{dy}{dx}=\cot\tfrac{\pi}{4}=1`, 'Substitusi.'],
          [R`\frac{d}{dt}\cot\frac t2=-\tfrac12\csc^{2}\frac t2`, 'Langkah turunan kedua: turunkan $\\frac{dy}{dx}$ terhadap $t$ (aturan rantai).'],
          [R`\frac{d^{2}y}{dx^{2}}=\frac{-\tfrac12\csc^{2}(t/2)}{1-\cos t}=\frac{-\tfrac12\csc^{2}(t/2)}{2\sin^{2}(t/2)}=-\frac{1}{4\sin^{4}(t/2)}`, R`Bagi dengan $\frac{dx}{dt}=1-\cos t=2\sin^2\frac t2$.`],
          [R`t=\tfrac{\pi}{2}:\ \sin\tfrac{\pi}{4}=\tfrac{\sqrt2}{2},\ \sin^{4}\tfrac{\pi}{4}=\tfrac14\ \Rightarrow\ \frac{d^{2}y}{dx^{2}}=-\frac{1}{4\cdot\frac14}=-1`, 'Nilai negatif: cekung ke bawah.'],
        ],
        hasil: R`$\dfrac{dy}{dx}=1$ dan $\dfrac{d^{2}y}{dx^{2}}=-1$ di $t=\dfrac{\pi}{2}$.`,
        cek: () => { const x = (t) => t - Math.sin(t), g = (t) => Math.sin(t) / (1 - Math.cos(t)), t = Math.PI / 2, h = 1e-5; return near(g(t), 1) && near((g(t + h) - g(t - h)) / (x(t + h) - x(t - h)), -1, 1e-3); } },
    ],
    jebakan: [
      [R`$\dfrac{d^{2}y}{dx^{2}}=\dfrac{d^{2}y/dt^{2}}{d^{2}x/dt^{2}}$`, R`Turunkan $\dfrac{dy}{dx}$ terhadap $t$, lalu bagi $\dfrac{dx}{dt}$ (bukan bagi turunan kedua).`],
      [R`$\dfrac{dy}{dx}=\dfrac{dx/dt}{dy/dt}$ (terbalik)`, R`Yang ada di atas adalah $\dfrac{dy}{dt}$ (perubahan $y$), di bawah $\dfrac{dx}{dt}$.`],
      [R`Mencari kemiringan di titik $(x,y)$ tanpa menentukan nilai $t$-nya`, R`Cari $t$ dari $x(t)$ dan $y(t)$. Satu titik bisa dilewati beberapa kali, dengan kemiringan berbeda.`],
    ],
    pra: ['tur-rantai', 'tur-trig'], lanjut: ['apl-busur', 'mul-garis'],
  });

  // ---------------------------------------------------------------- 15
  M('tur-arc', {
    intuisi: R`$\arcsin x$ adalah **sudut** yang sinusnya $x$. Gambar segitiga siku-siku dengan sudut $\theta=\arcsin x$: sisi tegak $x$, sisi miring 1, sisi datar $\sqrt{1-x^{2}}$. Saat $x$ mendekati 1 sudut itu naik makin cepat sebab segitiganya hampir "rebah", sehingga turunannya $\frac{1}{\sqrt{1-x^{2}}}$ membesar tak terhingga di $x=\pm1$. Sebaliknya $\arctan x$ naik makin lambat untuk $|x|$ besar karena sudutnya mendekati batas $\pm\frac{\pi}{2}$.`,
    konteks: R`Dipakai untuk turunan yang memuat arcsin, arccos, arctan, serta untuk mengenali hasil integral seperti $\int\frac{dx}{1+x^{2}}$. Muncul pada sudut elevasi, sudut pandang kamera, dan geometri.`,
    rumus: [
      [R`(\arcsin x)'=\frac{1}{\sqrt{1-x^{2}}},\quad (\arccos x)'=-\frac{1}{\sqrt{1-x^{2}}}\qquad(|x|<1)`, R`Di $x=\pm1$ turunannya tidak ada (singgung vertikal).`],
      [R`(\arctan x)'=\frac{1}{1+x^{2}},\quad (\operatorname{arccot}x)'=-\frac{1}{1+x^{2}}`, 'Berlaku untuk semua bilangan real.'],
      [R`(\operatorname{arcsec}x)'=\frac{1}{|x|\sqrt{x^{2}-1}},\quad (\operatorname{arccsc}x)'=-\frac{1}{|x|\sqrt{x^{2}-1}}\quad(|x|>1)`, R`Perhatikan tanda mutlak $|x|$.`],
      [R`(\arcsin u)'=\frac{u'}{\sqrt{1-u^{2}}},\qquad (\arctan u)'=\frac{u'}{1+u^{2}}`, 'Bentuk dengan aturan rantai.'],
      [R`\arcsin x+\arccos x=\frac{\pi}{2}`, 'Itu sebabnya turunan arcsin dan arccos berlawanan tanda.'],
      [R`\arcsin x\neq\frac1{\sin x},\qquad \arctan x\neq\frac1{\tan x}`, R`Pangkat $-1$ pada arc berarti invers (sudut), bukan kebalikan ($\csc x$).`],
    ],
    contoh: [
      { judul: 'Arctan dengan rantai (pemanasan)', soal: R`Tentukan $f'\!\left(\tfrac12\right)$ untuk $f(x)=\arctan(2x)$.`,
        grafik: TG((x) => Math.atan(2 * x), (x) => 2 / (1 + 4 * x * x), 0.5, -2, 2, { ymin: -1.7, ymax: 1.7, pl: '(½, π/4)', cap: R`Kurva mendatar menuju $\pm\frac{\pi}{2}$; di $x=\frac12$ kemiringannya 1.` }),
        langkah: [
          [R`u=2x,\qquad f=\arctan u`, 'Lapisan luar $\\arctan$, lapisan dalam $2x$.'],
          [R`f'(x)=\frac{1}{1+u^{2}}\cdot u'=\frac{2}{1+4x^{2}}`, R`$(\arctan u)'=\frac{u'}{1+u^2}$, dengan $u'=2$ dan $u^2=4x^2$.`],
          [R`f'\!\left(\tfrac12\right)=\frac{2}{1+4\cdot\frac14}=\frac{2}{2}=1`, R`Substitusi $x=\frac12$: $4x^2=1$.`],
        ],
        hasil: R`$f'(x)=\dfrac{2}{1+4x^{2}}$, $f'\!\left(\frac12\right)=1$.`,
        cek: () => near(nd((x) => Math.atan(2 * x), 0.5), 1) },
      { judul: 'Arcsin dengan hasil kali', soal: R`Tentukan $f'\!\left(\tfrac12\right)$ untuk $f(x)=x\arcsin x$.`,
        grafik: TG((x) => x * Math.asin(x), (x) => Math.asin(x) + x / Math.sqrt(1 - x * x), 0.5, -1, 1, { ymin: -0.5, ymax: 2, pl: '(½, π/12)', cap: R`Di ujung selang ($x=\pm1$) kurva menjadi curam tak hingga.` }),
        langkah: [
          [R`u=x,\quad v=\arcsin x,\quad v'=\frac{1}{\sqrt{1-x^{2}}}`, 'Hasil kali dua faktor.'],
          [R`f'(x)=\arcsin x+\frac{x}{\sqrt{1-x^{2}}}`, R`$u'v+uv'$ dengan $u'=1$.`],
          [R`\arcsin\tfrac12=\tfrac{\pi}{6},\qquad \sqrt{1-\tfrac14}=\tfrac{\sqrt3}{2}`, 'Nilai istimewa di $x=\\frac12$.'],
          [R`f'\!\left(\tfrac12\right)=\tfrac{\pi}{6}+\frac{1/2}{\sqrt3/2}=\tfrac{\pi}{6}+\frac{1}{\sqrt3}`, R`$\frac{1/2}{\sqrt3/2}=\frac1{\sqrt3}$. Nilainya $\approx0{,}524+0{,}577=1{,}101$.`],
        ],
        hasil: R`$f'\!\left(\frac12\right)=\dfrac{\pi}{6}+\dfrac{1}{\sqrt3}\approx1{,}10$.`,
        cek: () => near(nd((x) => x * Math.asin(x), 0.5), Math.PI / 6 + 1 / Math.sqrt(3)) },
    ],
    jebakan: [
      [R`$(\arcsin x)'=\dfrac{1}{\sqrt{1+x^{2}}}$`, R`Tanda di bawah akar adalah **minus**: $\dfrac{1}{\sqrt{1-x^{2}}}$. (Bentuk dengan plus milik $\operatorname{arsinh}$.)`],
      [R`$(\arctan 2x)'=\dfrac{1}{1+4x^{2}}$ (lupa $u'$)`, R`$(\arctan 2x)'=\dfrac{2}{1+4x^{2}}$.`],
      [R`Menganggap $\arcsin x=\dfrac{1}{\sin x}$ lalu menurunkan sebagai $\csc x$`, R`$\arcsin x$ adalah fungsi invers (sudut), bukan $\csc x$. Turunannya $\dfrac{1}{\sqrt{1-x^{2}}}$.`],
    ],
    pra: ['tur-invers', 'tur-trig'], lanjut: ['int-arc', 'int-subst-trig'],
  });
})();

;
