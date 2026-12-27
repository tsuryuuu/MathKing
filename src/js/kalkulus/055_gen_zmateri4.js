/* gen_zmateri4.js */
/* gen_zmateri4.js: materi lengkap tahap 2a: bab Integral, topik 1-8 (teknik pengintegralan). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, nd = KC.mnd, near = KC.mnear;
  const simp = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
  KC.msimp = simp;
  // grafik daerah di bawah kurva f dari a ke b (arsiran)
  KC.AR = (f, a, b, xmin, xmax, o = {}) => ({ xmin, xmax, ymin: o.ymin, ymax: o.ymax, curves: [{ f, label: o.fl || 'f(x)' }].concat(o.extra || []), shade: { a, b, f }, points: o.points || [], vlines: o.vlines, caption: o.cap });
  const AR = KC.AR;

  // ---------------------------------------------------------------- 1
  M('int-dasar', {
    intuisi: R`Integral tak tentu adalah **kebalikan dari menurunkan**. Kalau turunan membaca speedometer dari posisi, antiturunan merekonstruksi posisi dari catatan speedometer. Tetapi dari kecepatan saja kamu tidak tahu **posisi awal**, jadi jawabannya tidak tunggal: seluruh keluarga fungsi yang sama bentuk, hanya bergeser naik-turun. Pergeseran itu dicatat sebagai konstanta $+C$.`,
    konteks: R`Dasar semua teknik integral. Dipakai bila soal meminta "tentukan $\int f(x)\,dx$", atau mencari fungsi asal dari turunan dan satu syarat awal (masalah nilai awal).`,
    rumus: [
      [R`\int x^{n}\,dx=\frac{x^{n+1}}{n+1}+C\quad(n\neq-1)`, R`Pangkat naik satu, lalu bagi dengan pangkat baru. Untuk $n=-1$ lihat rumus berikutnya.`],
      [R`\int\frac1x\,dx=\ln|x|+C\quad(x\neq0)`, 'Tanda mutlak wajib, karena $\\ln$ hanya untuk positif.'],
      [R`\int e^{x}dx=e^{x}+C,\qquad \int a^{x}dx=\frac{a^{x}}{\ln a}+C`, R`Syarat $a>0$, $a\neq1$.`],
      [R`\int\sin x\,dx=-\cos x+C,\quad \int\cos x\,dx=\sin x+C,\quad \int\sec^{2}x\,dx=\tan x+C`, 'Perhatikan tanda minus pada integral sinus.'],
      [R`\int\bigl[a f(x)\pm b g(x)\bigr]dx=a\int f\,dx\pm b\int g\,dx`, 'Linearitas: pisahkan suku demi suku, konstanta dikeluarkan.'],
      [R`\frac{d}{dx}\Bigl[\int f(x)\,dx\Bigr]=f(x)`, 'Cara memeriksa jawaban: turunkan hasilnya, harus kembali ke integran.'],
    ],
    contoh: [
      { judul: 'Polinom (pemanasan)', soal: R`Tentukan $\displaystyle\int(6x^{2}-4x+5)\,dx$.`,
        grafik: { xmin: -2, xmax: 2, ymin: -14, ymax: 14, curves: [{ f: (x) => 2 * x ** 3 - 2 * x * x + 5 * x - 2, label: 'C = −2' }, { f: (x) => 2 * x ** 3 - 2 * x * x + 5 * x, label: 'C = 0' }, { f: (x) => 2 * x ** 3 - 2 * x * x + 5 * x + 2, label: 'C = 2' }], caption: R`Setiap nilai $C$ memberi satu kurva; semuanya hanya bergeser vertikal dan punya kemiringan yang sama di $x$ yang sama.` },
        langkah: [
          [R`\int6x^{2}dx-\int4x\,dx+\int5\,dx`, 'Pisahkan suku demi suku.'],
          [R`6\cdot\frac{x^{3}}{3}-4\cdot\frac{x^{2}}{2}+5x`, R`Aturan pangkat: $x^2\to\frac{x^3}{3}$, $x\to\frac{x^2}{2}$, konstanta 5 menjadi $5x$.`],
          [R`=2x^{3}-2x^{2}+5x+C`, 'Sederhanakan: $\\frac63=2$, $\\frac42=2$. Jangan lupa $+C$.'],
          [R`\text{Cek: }(2x^{3}-2x^{2}+5x)'=6x^{2}-4x+5`, 'Turunkan hasilnya; harus sama dengan integran.'],
        ],
        hasil: R`$2x^{3}-2x^{2}+5x+C$.`,
        cek: () => near(nd((x) => 2 * x ** 3 - 2 * x * x + 5 * x, 1.3), 6 * 1.69 - 5.2 + 5) },
      { judul: 'Akar, pecahan, dan syarat awal (jebakan ujian)', soal: R`Tentukan $F(x)$ untuk $x>0$ jika $F'(x)=\dfrac4x-\dfrac3{x^{2}}+2\sqrt x$ dan $F(1)=5$.`,
        grafik: (() => { const F = (x) => 4 * Math.log(x) + 3 / x + (4 / 3) * x ** 1.5 + 2 / 3; return { xmin: 0.3, xmax: 4, ymin: 0, ymax: 20, curves: [{ f: F, label: 'F(x)' }], points: [{ x: 1, y: 5, label: '(1, 5)' }], caption: R`Dari semua kurva dalam keluarga antiturunan, hanya satu yang melewati $(1,5)$.` }; })(),
        langkah: [
          [R`F'(x)=4x^{-1}-3x^{-2}+2x^{1/2}`, 'Tulis semua suku dalam bentuk pangkat.'],
          [R`F(x)=4\ln x-3\frac{x^{-1}}{-1}+2\frac{x^{3/2}}{3/2}+C`, R`$x^{-1}$ memakai rumus $\ln$; $x^{-2}\to\frac{x^{-1}}{-1}$; $x^{1/2}\to\frac{x^{3/2}}{3/2}$.`],
          [R`F(x)=4\ln x+\frac3x+\frac43x^{3/2}+C`, R`$-3\cdot(-1)=+3$ dan $2\cdot\frac23=\frac43$.`],
          [R`F(1)=0+3+\tfrac43+C=5\;\Rightarrow\;C=5-\tfrac{13}{3}=\tfrac23`, R`Substitusi $x=1$ ($\ln1=0$): $3+\frac43=\frac{13}{3}$.`],
        ],
        hasil: R`$F(x)=4\ln x+\dfrac3x+\dfrac43x^{3/2}+\dfrac23$.`,
        cek: () => { const F = (x) => 4 * Math.log(x) + 3 / x + (4 / 3) * x ** 1.5 + 2 / 3; return near(F(1), 5) && near(nd(F, 2), 4 / 2 - 3 / 4 + 2 * Math.sqrt(2)); } },
    ],
    jebakan: [
      [R`Lupa $+C$ pada integral tak tentu`, R`Tulis $+C$ di akhir. Untuk integral tentu, $C$ saling meniadakan sehingga tidak ditulis.`],
      [R`$\displaystyle\int x^{-1}dx=\frac{x^{0}}{0}$ (memakai aturan pangkat untuk $n=-1$)`, R`$\displaystyle\int\frac1x\,dx=\ln|x|+C$.`],
      [R`$\displaystyle\int\sin x\,dx=\cos x+C$`, R`$\displaystyle\int\sin x\,dx=-\cos x+C$. Cek dengan menurunkan: $(-\cos x)'=\sin x$.`],
    ],
    pra: ['tur-pangkat', 'tur-trig', 'tur-eksplog'], lanjut: ['int-substitusi', 'int-tentu', 'int-parsial'],
  });

  // ---------------------------------------------------------------- 2
  M('int-substitusi', {
    intuisi: R`Aturan rantai pada turunan menghasilkan "fungsi dalam $\times$ turunannya". Integral substitusi **membaca itu mundur**: kalau di dalam integral ada sebuah fungsi dan turunannya muncul menyertainya, ganti fungsi dalam dengan satu huruf baru $u$. Bentuk yang rumit mendadak menjadi integral dasar. Ini seperti mengganti satuan: hitung dalam satuan $u$, lalu kembalikan ke $x$.`,
    konteks: R`Dipakai bila integran berupa "sesuatu yang berpangkat, bersinus, atau berlogaritma" yang isinya punya turunan yang ikut muncul sebagai pengali. Teknik integral yang paling sering dipakai.`,
    rumus: [
      [R`\int f\bigl(g(x)\bigr)g'(x)\,dx=\int f(u)\,du,\qquad u=g(x),\ du=g'(x)\,dx`, 'Langkah: pilih $u$, hitung $du$, ganti semua $x$ dan $dx$.'],
      [R`\int_a^b f\bigl(g(x)\bigr)g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du`, R`Integral tentu: **ubah batas** ke nilai $u$, tidak perlu kembali ke $x$.`],
      [R`\int f(ax+b)\,dx=\frac1aF(ax+b)+C`, 'Kasus sering: isi linear.'],
      [R`\int\frac{g'(x)}{g(x)}dx=\ln|g(x)|+C`, 'Turunan penyebut ada di pembilang.'],
      [R`\int e^{g(x)}g'(x)\,dx=e^{g(x)}+C`, 'Pola eksponen.'],
    ],
    contoh: [
      { judul: 'Fungsi dalam dan turunannya (pemanasan)', soal: R`Tentukan $\displaystyle\int2x\,(x^{2}+1)^{3}\,dx$.`,
        grafik: { xmin: -1.5, xmax: 1.5, ymin: -12, ymax: 22, curves: [{ f: (x) => 2 * x * (x * x + 1) ** 3, label: 'integran 2x(x²+1)³' }, { f: (x) => (x * x + 1) ** 4 / 4, label: 'antiturunan (C = 0)' }], caption: R`Kemiringan kurva antiturunan di tiap $x$ sama dengan tinggi kurva integran.` },
        langkah: [
          [R`u=x^{2}+1\;\Rightarrow\;du=2x\,dx`, R`Fungsi dalam $x^2+1$ dipilih karena turunannya $2x$ sudah ada di integral.`],
          [R`\int u^{3}\,du`, 'Ganti: $2x\\,dx$ menjadi $du$, $(x^2+1)^3$ menjadi $u^3$.'],
          [R`=\frac{u^{4}}{4}+C`, 'Aturan pangkat.'],
          [R`=\frac{(x^{2}+1)^{4}}{4}+C`, 'Kembalikan $u=x^2+1$.'],
        ],
        hasil: R`$\dfrac{(x^{2}+1)^{4}}{4}+C$.`,
        cek: () => near(nd((x) => (x * x + 1) ** 4 / 4, 0.7), 2 * 0.7 * (0.49 + 1) ** 3) },
      { judul: 'Integral tentu: batas ikut berubah', soal: R`Hitung $\displaystyle\int_0^{2}\frac{x}{x^{2}+1}\,dx$.`,
        grafik: AR((x) => x / (x * x + 1), 0, 2, -0.3, 2.6, { ymin: -0.1, ymax: 0.6, fl: 'x/(x²+1)', cap: R`Luas daerah arsiran $=\frac12\ln5\approx0{,}805$.` }),
        langkah: [
          [R`u=x^{2}+1\;\Rightarrow\;du=2x\,dx\;\Rightarrow\;x\,dx=\tfrac12du`, R`Di integral hanya ada $x\,dx$ (bukan $2x\,dx$), jadi perlu faktor $\frac12$.`],
          [R`x=0\Rightarrow u=1;\qquad x=2\Rightarrow u=5`, 'Ubah batas ke $u$.'],
          [R`\int_1^{5}\frac{1}{u}\cdot\tfrac12\,du=\tfrac12\bigl[\ln u\bigr]_1^{5}`, 'Pasang batas baru; $u=x^2+1>0$ sehingga tanda mutlak tidak perlu.'],
          [R`=\tfrac12(\ln5-\ln1)=\tfrac12\ln5\approx0{,}805`, R`$\ln1=0$.`],
        ],
        hasil: R`$\dfrac12\ln5\approx0{,}805$.`,
        cek: () => near(simp((x) => x / (x * x + 1), 0, 2), 0.5 * Math.log(5)) },
    ],
    jebakan: [
      [R`Mengganti sebagian ($x$ diganti $u$ tetapi $dx$ dibiarkan) sehingga integral campuran $x$ dan $u$`, R`Semuanya harus diganti: $x$, $dx$, dan batas. Bila tersisa $x$, pilihan $u$ kurang tepat.`],
      [R`Integral tentu: mengganti ke $u$ tetapi tetap memakai batas $x$ ($0$ sampai $2$)`, R`Ubah batas ke nilai $u$ (1 sampai 5), atau kembalikan ke $x$ sebelum memasukkan batas.`],
      [R`Lupa faktor konstanta: $\int x\,e^{x^{2}}dx=e^{x^{2}}+C$`, R`$du=2x\,dx$ sehingga hasilnya $\dfrac12e^{x^{2}}+C$. Cek dengan menurunkan.`],
    ],
    pra: ['int-dasar', 'tur-rantai'], lanjut: ['int-parsial', 'int-trig', 'int-subst-trig'],
  });

  // ---------------------------------------------------------------- 3
  M('int-parsial', {
    intuisi: R`Aturan hasil kali pada turunan, $(uv)'=u'v+uv'$, kalau diintegralkan dan disusun ulang memberi cara memecah integral hasil kali. Idenya: **pindahkan beban turunan** dari satu faktor yang sulit ke faktor lain yang jadi lebih sederhana. Kita memilih $u$ yang makin sederhana setelah diturunkan (misalnya $x$ menjadi 1) dan $dv$ yang mudah diintegralkan.`,
    konteks: R`Dipakai untuk hasil kali fungsi berbeda jenis: $x e^{x}$, $x\sin x$, $x\ln x$, $\ln x$ sendirian, $e^{x}\cos x$, dan $\arctan x$. Kalau substitusi tidak berhasil, coba parsial.`,
    rumus: [
      [R`\int u\,dv=u\,v-\int v\,du`, R`Pilih $u$ dan $dv$; hitung $du=u'dx$ dan $v=\int dv$.`],
      [R`\int_a^b u\,dv=\bigl[uv\bigr]_a^b-\int_a^b v\,du`, 'Bentuk integral tentu: suku $uv$ langsung dievaluasi di batas.'],
      [R`\text{LIATE: }\underbrace{\text{L}}_{\ln}>\underbrace{\text{I}}_{\text{invers}}>\underbrace{\text{A}}_{\text{aljabar}}>\underbrace{\text{T}}_{\text{trig}}>\underbrace{\text{E}}_{\exp}`, R`Aturan praktis: pilih $u$ dari jenis yang paling kiri.`],
      [R`\int\ln x\,dx=x\ln x-x+C,\qquad \int xe^{x}dx=(x-1)e^{x}+C`, 'Dua hasil yang layak dihafal.'],
      [R`\text{Parsial berulang (mis. }x^{2}e^{x}\text{) dan parsial siklik (}e^{x}\sin x\text{)}`, 'Pada yang siklik, integral asal muncul lagi; pindahkan ke ruas kiri dan selesaikan.'],
    ],
    contoh: [
      { judul: 'Aljabar kali eksponen (pemanasan)', soal: R`Tentukan $\displaystyle\int x\,e^{2x}\,dx$.`,
        grafik: { xmin: -2, xmax: 1.2, ymin: -1.2, ymax: 8, curves: [{ f: (x) => x * Math.exp(2 * x), label: 'integran x e^{2x}' }, { f: (x) => (x / 2 - 1 / 4) * Math.exp(2 * x), label: 'antiturunan (C = 0)' }], caption: R`Antiturunan turun saat integran negatif ($x<0$) dan naik saat integran positif.` },
        langkah: [
          [R`u=x,\quad dv=e^{2x}dx`, 'LIATE: aljabar ($x$) lebih kiri daripada eksponen, jadi $u=x$.'],
          [R`du=dx,\quad v=\tfrac12e^{2x}`, 'Turunkan $u$, integralkan $dv$.'],
          [R`\int xe^{2x}dx=\tfrac12xe^{2x}-\int\tfrac12e^{2x}dx`, 'Rumus $uv-\\int v\\,du$.'],
          [R`=\tfrac12xe^{2x}-\tfrac14e^{2x}+C`, R`$\int\frac12e^{2x}dx=\frac14e^{2x}$.`],
          [R`=\tfrac14e^{2x}(2x-1)+C`, 'Faktorkan agar rapi.'],
        ],
        hasil: R`$\dfrac14e^{2x}(2x-1)+C$.`,
        cek: () => near(nd((x) => (x / 2 - 1 / 4) * Math.exp(2 * x), 0.4), 0.4 * Math.exp(0.8)) },
      { judul: 'Logaritma sendirian (integral tentu)', soal: R`Hitung $\displaystyle\int_1^{e}\ln x\,dx$.`,
        grafik: AR(Math.log, 1, Math.E, 0.2, 3.2, { ymin: -1.2, ymax: 1.4, fl: 'ln x', cap: R`Luas daerah arsiran tepat $1$.` }),
        langkah: [
          [R`u=\ln x,\quad dv=dx`, R`Trik: tulis $\ln x=\ln x\cdot1$ dan pilih $dv=dx$.`],
          [R`du=\frac1x\,dx,\quad v=x`, 'Turunkan dan integralkan.'],
          [R`\int_1^{e}\ln x\,dx=\bigl[x\ln x\bigr]_1^{e}-\int_1^{e}x\cdot\frac1x\,dx`, 'Parsial bentuk tentu.'],
          [R`=\bigl[x\ln x-x\bigr]_1^{e}`, R`$x\cdot\frac1x=1$, integralnya $x$.`],
          [R`=(e-e)-(0-1)=1`, R`Di $x=e$: $e\ln e-e=0$. Di $x=1$: $1\cdot0-1=-1$.`],
        ],
        hasil: R`$1$.`,
        cek: () => near(simp(Math.log, 1, Math.E), 1) },
    ],
    jebakan: [
      [R`Memilih $u$ yang makin rumit (mis. $u=e^{2x}$, $dv=x\,dx$)`, R`Gunakan LIATE: $u=x$ yang turunannya menyederhanakan. Bila integral baru lebih sulit, tukar pilihan.`],
      [R`Salah tanda pada $-\int v\,du$ atau lupa kurung saat bagian kedua bersuku banyak`, R`Beri tanda kurung: $uv-\bigl[\int v\,du\bigr]$, baru selesaikan di dalamnya.`],
      [R`$\int\ln x\,dx=\dfrac1x+C$ (menyamakan dengan turunan $\ln$)`, R`$\int\ln x\,dx=x\ln x-x+C$. Turunan $\ln x$ bukan sama dengan integralnya.`],
    ],
    pra: ['int-substitusi', 'tur-hasilkali'], lanjut: ['int-trig', 'int-rasional', 'int-tak-wajar'],
  });

  // ---------------------------------------------------------------- 4
  M('int-trig', {
    intuisi: R`Mengintegralkan $\sin^{2}x$ atau $\cos^{3}x$ sulit selama pangkatnya bertumpuk. Kuncinya adalah **mengganti pangkat dengan identitas** sehingga tinggal fungsi sederhana: pangkat genap diturunkan dengan rumus sudut ganda, pangkat ganjil dipecah satu faktor untuk dijadikan $du$ (substitusi).`,
    konteks: R`Dipakai untuk integral hasil pangkat $\sin$, $\cos$, $\tan$, $\sec$, dan hasil kali sudut berbeda ($\sin 3x\cos 2x$). Menjadi bahan baku untuk substitusi trigonometri dan deret Fourier.`,
    rumus: [
      [R`\sin^{2}x=\frac{1-\cos2x}{2},\qquad \cos^{2}x=\frac{1+\cos2x}{2}`, 'Untuk pangkat genap.'],
      [R`\sin^{n}x\cos^{m}x\ \ (n\text{ ganjil}):\ \text{simpan }\sin x\,dx,\ \sin^{2}=1-\cos^{2},\ u=\cos x`, 'Pangkat ganjil: pecah satu faktor lalu substitusi.'],
      [R`\int\tan x\,dx=\ln|\sec x|+C,\qquad \int\sec x\,dx=\ln|\sec x+\tan x|+C`, 'Dua integral dasar yang tidak tampak dari turunan.'],
      [R`\sin A\cos B=\tfrac12\bigl[\sin(A+B)+\sin(A-B)\bigr]`, 'Rumus hasil kali ke jumlah (juga untuk $\\sin\\sin$ dan $\\cos\\cos$).'],
      [R`\tan^{2}x=\sec^{2}x-1`, R`Dipakai untuk $\int\tan^2x\,dx=\tan x-x+C$.`],
    ],
    contoh: [
      { judul: 'Pangkat genap (pemanasan)', soal: R`Hitung $\displaystyle\int_0^{\pi}\sin^{2}x\,dx$.`,
        grafik: AR((x) => Math.sin(x) ** 2, 0, Math.PI, -0.3, 3.5, { ymin: -0.1, ymax: 1.2, fl: 'sin²x', cap: R`Luas arsiran $=\frac{\pi}{2}$: tepat setengah dari persegi panjang $\pi\times1$.` }),
        langkah: [
          [R`\sin^{2}x=\frac{1-\cos2x}{2}`, 'Turunkan pangkat dengan rumus sudut ganda.'],
          [R`\int_0^{\pi}\frac{1-\cos2x}{2}dx=\tfrac12\Bigl[x-\tfrac12\sin2x\Bigr]_0^{\pi}`, R`$\int\cos2x\,dx=\frac12\sin2x$ (faktor $\frac12$ dari isi $2x$).`],
          [R`=\tfrac12\bigl[(\pi-0)-(0-0)\bigr]`, R`$\sin2\pi=0$ dan $\sin0=0$.`],
          [R`=\frac{\pi}{2}`, 'Hasil akhir.'],
        ],
        hasil: R`$\dfrac{\pi}{2}$.`,
        cek: () => near(simp((x) => Math.sin(x) ** 2, 0, Math.PI), Math.PI / 2) },
      { judul: 'Pangkat ganjil (jebakan ujian)', soal: R`Hitung $\displaystyle\int_0^{\pi}\sin^{3}x\,dx$.`,
        grafik: AR((x) => Math.sin(x) ** 3, 0, Math.PI, -0.3, 3.5, { ymin: -0.1, ymax: 1.2, fl: 'sin³x', cap: R`Luas arsiran $=\frac43\approx1{,}333$.` }),
        langkah: [
          [R`\sin^{3}x=\sin^{2}x\cdot\sin x=(1-\cos^{2}x)\sin x`, 'Pecah satu $\\sin x$ untuk menjadi $du$.'],
          [R`u=\cos x\;\Rightarrow\;du=-\sin x\,dx`, 'Perhatikan tanda minus.'],
          [R`x=0\Rightarrow u=1;\qquad x=\pi\Rightarrow u=-1`, 'Ubah batas.'],
          [R`\int_{1}^{-1}(1-u^{2})(-du)=\int_{-1}^{1}(1-u^{2})\,du`, R`Tanda minus dipakai untuk menukar batas.`],
          [R`=\Bigl[u-\tfrac{u^{3}}{3}\Bigr]_{-1}^{1}=\Bigl(1-\tfrac13\Bigr)-\Bigl(-1+\tfrac13\Bigr)=\tfrac43`, 'Evaluasi.'],
        ],
        hasil: R`$\dfrac43$.`,
        cek: () => near(simp((x) => Math.sin(x) ** 3, 0, Math.PI), 4 / 3) },
    ],
    jebakan: [
      [R`$\sin^{2}x=\sin(x^{2})$ atau $\sin^{2}x=\dfrac{\sin 2x}{2}$`, R`$\sin^{2}x=\dfrac{1-\cos2x}{2}$. $\sin^2x$ berarti $(\sin x)^2$.`],
      [R`$\int\cos2x\,dx=\sin2x+C$ (lupa faktor $\frac12$)`, R`$\int\cos2x\,dx=\tfrac12\sin2x+C$. Hasil substitusi $u=2x$ memberi $\frac12$.`],
      [R`Pada pangkat ganjil memakai identitas sudut ganda (rumit) padahal cukup simpan satu faktor`, R`Pangkat ganjil: simpan satu faktor, sisanya diubah dengan $\sin^2+\cos^2=1$, lalu substitusi.`],
    ],
    pra: ['int-substitusi', 'tur-trig'], lanjut: ['int-subst-trig', 'int-arc'],
  });

  // ---------------------------------------------------------------- 5
  M('int-subst-trig', {
    intuisi: R`Bentuk akar seperti $\sqrt{a^{2}-x^{2}}$ mengingatkan pada segitiga siku-siku dengan sisi miring $a$ dan salah satu sisi $x$: sisi lainnya persis $\sqrt{a^{2}-x^{2}}$. Kalau kita mengganti $x$ dengan $a\sin\theta$, akarnya "lenyap" dan berganti menjadi $a\cos\theta$. Setelah integral dalam $\theta$ selesai, **gambar segitiganya** untuk menerjemahkan $\theta$ kembali ke $x$.`,
    konteks: R`Dipakai untuk integral berisi $\sqrt{a^2-x^2}$, $\sqrt{a^2+x^2}$, $\sqrt{x^2-a^2}$ atau pangkatnya, yang tidak bisa diselesaikan substitusi biasa. Juga cara menurunkan luas lingkaran dan elips.`,
    rumus: [
      [R`\sqrt{a^{2}-x^{2}}:\quad x=a\sin\theta,\ dx=a\cos\theta\,d\theta,\ \sqrt{\ }=a\cos\theta`, R`$-\frac{\pi}{2}\le\theta\le\frac{\pi}{2}$.`],
      [R`\sqrt{a^{2}+x^{2}}:\quad x=a\tan\theta,\ dx=a\sec^{2}\theta\,d\theta,\ \sqrt{\ }=a\sec\theta`, R`$-\frac{\pi}{2}<\theta<\frac{\pi}{2}$.`],
      [R`\sqrt{x^{2}-a^{2}}:\quad x=a\sec\theta,\ dx=a\sec\theta\tan\theta\,d\theta,\ \sqrt{\ }=a\tan\theta`, R`Untuk $x>a$.`],
      [R`\text{Segitiga siku-siku: }\sin\theta=\tfrac xa\Rightarrow\cos\theta=\tfrac{\sqrt{a^{2}-x^{2}}}{a}`, 'Gambar segitiga untuk mengganti kembali ke $x$.'],
      [R`\int_{-a}^{a}\sqrt{a^{2}-x^{2}}\,dx=\frac{\pi a^{2}}{2}`, 'Luas setengah lingkaran: pemeriksaan hasil.'],
    ],
    contoh: [
      { judul: 'Seperempat lingkaran (pemanasan)', soal: R`Hitung $\displaystyle\int_0^{1}\sqrt{1-x^{2}}\,dx$.`,
        grafik: AR((x) => Math.sqrt(Math.max(0, 1 - x * x)), 0, 1, -0.2, 1.4, { ymin: -0.1, ymax: 1.2, fl: '√(1 − x²)', cap: R`Daerah arsiran adalah seperempat lingkaran satuan; luasnya $\frac{\pi}{4}$.` }),
        langkah: [
          [R`x=\sin\theta,\quad dx=\cos\theta\,d\theta,\quad \sqrt{1-x^{2}}=\cos\theta`, R`Karena $1-\sin^2\theta=\cos^2\theta$ dan $\cos\theta\ge0$ pada selang itu.`],
          [R`x=0\Rightarrow\theta=0;\qquad x=1\Rightarrow\theta=\tfrac{\pi}{2}`, 'Ubah batas.'],
          [R`\int_0^{\pi/2}\cos\theta\cdot\cos\theta\,d\theta=\int_0^{\pi/2}\cos^{2}\theta\,d\theta`, 'Gabungkan.'],
          [R`=\int_0^{\pi/2}\frac{1+\cos2\theta}{2}d\theta=\Bigl[\frac\theta2+\frac{\sin2\theta}{4}\Bigr]_0^{\pi/2}`, 'Sudut ganda untuk $\\cos^2$.'],
          [R`=\frac{\pi}{4}+0-0=\frac{\pi}{4}`, R`$\sin\pi=0$.`],
        ],
        hasil: R`$\dfrac{\pi}{4}$.`,
        cek: () => near(simp((x) => Math.sqrt(Math.max(0, 1 - x * x)), 0, 1, 20000), Math.PI / 4, 1e-4) },
      { judul: 'Bentuk a² + x² (kembali ke x lewat segitiga)', soal: R`Tentukan $\displaystyle\int\frac{dx}{x^{2}\sqrt{x^{2}+4}}$ untuk $x>0$.`,
        grafik: { xmin: 0.4, xmax: 4, ymin: -2.5, ymax: 3.2, curves: [{ f: (x) => 1 / (x * x * Math.sqrt(x * x + 4)), label: 'integran' }, { f: (x) => -Math.sqrt(x * x + 4) / (4 * x), label: 'antiturunan (C = 0)' }], caption: R`Antiturunan selalu naik karena integran positif; menuju $-\frac14$ untuk $x$ besar.` },
        langkah: [
          [R`x=2\tan\theta,\quad dx=2\sec^{2}\theta\,d\theta,\quad \sqrt{x^{2}+4}=2\sec\theta`, R`Dari $4\tan^2\theta+4=4\sec^2\theta$.`],
          [R`\int\frac{2\sec^{2}\theta\,d\theta}{4\tan^{2}\theta\cdot2\sec\theta}=\frac14\int\frac{\sec\theta}{\tan^{2}\theta}d\theta`, 'Sederhanakan: $\\frac{2}{4\\cdot2}=\\frac14$ dan $\\sec^2/\\sec=\\sec$.'],
          [R`\frac{\sec\theta}{\tan^{2}\theta}=\frac{\cos\theta}{\sin^{2}\theta}\;\Rightarrow\;\frac14\int\frac{\cos\theta}{\sin^{2}\theta}d\theta`, R`Tulis dalam $\sin$, $\cos$: $\frac{1/\cos}{\sin^2/\cos^2}=\frac{\cos}{\sin^2}$.`],
          [R`w=\sin\theta:\quad \frac14\int w^{-2}dw=-\frac{1}{4\sin\theta}+C`, 'Substitusi $w=\\sin\\theta$.'],
          [R`\sin\theta=\frac{x}{\sqrt{x^{2}+4}}\;\Rightarrow\;-\frac{\sqrt{x^{2}+4}}{4x}+C`, R`Segitiga: sisi depan $x$, sisi samping 2, miring $\sqrt{x^2+4}$.`],
        ],
        hasil: R`$-\dfrac{\sqrt{x^{2}+4}}{4x}+C$.`,
        cek: () => near(nd((x) => -Math.sqrt(x * x + 4) / (4 * x), 1.7), 1 / (1.7 * 1.7 * Math.sqrt(1.7 * 1.7 + 4))) },
    ],
    jebakan: [
      [R`Memakai $\sqrt{\cos^{2}\theta}=\cos\theta$ tanpa melihat selang $\theta$`, R`$\sqrt{\cos^{2}\theta}=|\cos\theta|$. Pada pilihan standar $\theta\in[-\frac{\pi}{2},\frac{\pi}{2}]$, $\cos\theta\ge0$ sehingga aman.`],
      [R`Lupa mengganti $dx$ (hanya akarnya)`, R`$dx=a\cos\theta\,d\theta$ (untuk sinus) harus ikut diganti; itu yang sering membuat hasilnya tidak benar.`],
      [R`Meninggalkan jawaban dalam $\theta$`, R`Integral tak tentu harus kembali ke $x$: gambar segitiga dan baca nilai $\sin\theta$, $\tan\theta$, dan seterusnya.`],
    ],
    pra: ['int-trig', 'int-substitusi'], lanjut: ['int-arc', 'apl-busur', 'int-rasional'],
  });

  // ---------------------------------------------------------------- 6
  M('int-arc', {
    intuisi: R`Dua pola integral menghasilkan **sudut**, bukan $\ln$ atau pangkat: $\frac{1}{a^{2}+x^{2}}$ menghasilkan $\arctan$ dan $\frac{1}{\sqrt{a^{2}-x^{2}}}$ menghasilkan $\arcsin$. Ini langsung dari turunan fungsi invers trigonometri yang dibaca terbalik. Kalau di penyebut ada kuadrat umum seperti $x^{2}+2x+5$, **lengkapi kuadrat** dulu agar bentuknya cocok dengan pola.`,
    konteks: R`Dipakai untuk integral rasional dengan penyebut kuadrat tak terfaktorkan, atau akar dari bentuk kuadrat negatif. Sering muncul pada PD dan integral tak wajar bernilai $\pi$.`,
    rumus: [
      [R`\int\frac{dx}{a^{2}+x^{2}}=\frac1a\arctan\frac xa+C`, R`$a>0$. Perhatikan faktor $\frac1a$.`],
      [R`\int\frac{dx}{\sqrt{a^{2}-x^{2}}}=\arcsin\frac xa+C`, R`Berlaku untuk $|x|<a$.`],
      [R`\int\frac{dx}{x\sqrt{x^{2}-a^{2}}}=\frac1a\operatorname{arcsec}\frac{|x|}{a}+C`, R`Untuk $|x|>a$.`],
      [R`x^{2}+bx+c=\left(x+\tfrac b2\right)^{2}+\left(c-\tfrac{b^{2}}{4}\right)`, 'Melengkapi kuadrat sempurna.'],
      [R`\int\frac{du}{a^{2}+u^{2}}\ \text{dengan }u=px+q\Rightarrow\frac{1}{p}\cdot\frac1a\arctan\frac ua+C`, R`Isi linear: bagi dengan $p$.`],
    ],
    contoh: [
      { judul: 'Pola arctan (pemanasan)', soal: R`Hitung $\displaystyle\int_0^{2}\frac{dx}{4+x^{2}}$.`,
        grafik: AR((x) => 1 / (4 + x * x), 0, 2, -3, 3, { ymin: -0.02, ymax: 0.3, fl: '1/(4 + x²)', cap: R`Luas arsiran $=\frac{\pi}{8}\approx0{,}393$.` }),
        langkah: [
          [R`a^{2}=4\Rightarrow a=2`, 'Kenali pola $\\frac{1}{a^2+x^2}$.'],
          [R`\int\frac{dx}{4+x^{2}}=\frac12\arctan\frac x2+C`, R`Faktor $\frac1a=\frac12$.`],
          [R`\Bigl[\tfrac12\arctan\tfrac x2\Bigr]_0^{2}=\tfrac12\arctan1-\tfrac12\arctan0`, 'Substitusi batas.'],
          [R`=\tfrac12\cdot\tfrac{\pi}{4}-0=\frac{\pi}{8}`, R`$\arctan1=\frac{\pi}{4}$.`],
        ],
        hasil: R`$\dfrac{\pi}{8}$.`,
        cek: () => near(simp((x) => 1 / (4 + x * x), 0, 2), Math.PI / 8) },
      { judul: 'Lengkapi kuadrat di bawah akar', soal: R`Hitung $\displaystyle\int_{-2}^{1}\frac{dx}{\sqrt{5-4x-x^{2}}}$.`,
        grafik: AR((x) => 1 / Math.sqrt(Math.max(1e-9, 5 - 4 * x - x * x)), -2, 1, -4.5, 2, { ymin: 0, ymax: 1.6, fl: '1/√(5 − 4x − x²)', cap: R`Kurva memiliki asimtot tegak di $x=-5$ dan $x=1$; luas arsiran tetap berhingga: $\frac{\pi}{2}$.` }),
        langkah: [
          [R`5-4x-x^{2}=-(x^{2}+4x)+5=-\bigl[(x+2)^{2}-4\bigr]+5=9-(x+2)^{2}`, 'Lengkapi kuadrat: $x^2+4x=(x+2)^2-4$. Hati-hati tanda minus di depan kurung.'],
          [R`\int\frac{dx}{\sqrt{9-(x+2)^{2}}}=\arcsin\frac{x+2}{3}+C`, R`Pola dengan $a=3$ dan $u=x+2$ ($du=dx$).`],
          [R`\Bigl[\arcsin\tfrac{x+2}{3}\Bigr]_{-2}^{1}=\arcsin1-\arcsin0`, 'Batas: $x=1\\Rightarrow u/3=1$; $x=-2\\Rightarrow0$.'],
          [R`=\frac{\pi}{2}-0=\frac{\pi}{2}`, 'Hasil.'],
        ],
        hasil: R`$\dfrac{\pi}{2}$.`,
        cek: () => { const F = (x) => Math.asin((x + 2) / 3); return near(F(1) - F(-2), Math.PI / 2) && near(nd(F, 0.3), 1 / Math.sqrt(5 - 1.2 - 0.09)); } },
    ],
    jebakan: [
      [R`$\int\dfrac{dx}{4+x^{2}}=\arctan\dfrac x2+C$ (lupa faktor $\frac1a$)`, R`$\dfrac12\arctan\dfrac x2+C$. Cek: turunan $\arctan\frac x2$ adalah $\frac{2}{4+x^2}$, bukan $\frac{1}{4+x^2}$.`],
      [R`$\int\dfrac{dx}{x^{2}+1}=\ln(x^{2}+1)+C$`, R`Pembilangnya bukan turunan penyebut. Hasilnya $\arctan x+C$.`],
      [R`Salah tanda saat melengkapi kuadrat negatif ($5-4x-x^{2}$ menjadi $(x+2)^{2}+1$)`, R`Keluarkan minus dulu: $9-(x+2)^{2}$. Uji dengan menjabarkan kembali.`],
    ],
    pra: ['int-subst-trig', 'tur-arc'], lanjut: ['int-rasional', 'int-tak-wajar'],
  });

  // ---------------------------------------------------------------- 7
  M('int-rasional', {
    intuisi: R`Pecahan besar seperti $\frac{3x+5}{(x+1)(x+2)}$ sulit diintegralkan sekaligus, tetapi bisa **dibongkar** menjadi jumlah pecahan kecil dengan penyebut satu faktor, yang masing-masing menghasilkan $\ln$. Ini sama seperti menjumlahkan pecahan $\frac12+\frac13=\frac56$ tetapi dibalik: dari $\frac56$ kita cari dua pecahan asalnya.`,
    konteks: R`Dipakai untuk integral hasil bagi polinom, juga untuk invers transformasi Laplace, deret teleskop, dan solusi PD logistik.`,
    rumus: [
      [R`\frac{P(x)}{(x-a)(x-b)}=\frac{A}{x-a}+\frac{B}{x-b}`, R`Faktor linear berbeda. Cari $A$ dengan menutup faktor lalu substitusi $x=a$.`],
      [R`\frac{P}{(x-a)^{2}}\to\frac{A}{x-a}+\frac{B}{(x-a)^{2}}`, 'Faktor berulang: satu suku untuk tiap pangkat.'],
      [R`\frac{P}{(x^{2}+bx+c)}\to\frac{Ax+B}{x^{2}+bx+c}`, 'Faktor kuadrat tak tereduksi: pembilangnya linear.'],
      [R`\deg P\ge\deg Q\ \Rightarrow\ \text{lakukan pembagian polinom dahulu}`, 'Sisa baru dipecah menjadi pecahan parsial.'],
      [R`\int\frac{dx}{x-a}=\ln|x-a|+C,\qquad \int\frac{dx}{(x-a)^{2}}=-\frac{1}{x-a}+C`, 'Integral pecahan hasil pemecahan.'],
    ],
    contoh: [
      { judul: 'Dua faktor linear (pemanasan)', soal: R`Hitung $\displaystyle\int_0^{1}\frac{3x+5}{(x+1)(x+2)}\,dx$.`,
        grafik: AR((x) => (3 * x + 5) / ((x + 1) * (x + 2)), 0, 1, -0.5, 2, { ymin: 0, ymax: 3, fl: '(3x+5)/((x+1)(x+2))', cap: R`Luas arsiran $=\ln6\approx1{,}792$.` }),
        langkah: [
          [R`\frac{3x+5}{(x+1)(x+2)}=\frac{A}{x+1}+\frac{B}{x+2}`, 'Bentuk pecahan parsial.'],
          [R`3x+5=A(x+2)+B(x+1)`, 'Kalikan kedua ruas dengan penyebut.'],
          [R`x=-1:\ 2=A\cdot1\Rightarrow A=2;\qquad x=-2:\ -1=B\cdot(-1)\Rightarrow B=1`, 'Substitusi akar tiap faktor agar satu suku lenyap.'],
          [R`\int_0^{1}\Bigl(\frac{2}{x+1}+\frac{1}{x+2}\Bigr)dx=\Bigl[2\ln(x+1)+\ln(x+2)\Bigr]_0^{1}`, 'Integralkan tiap suku.'],
          [R`=(2\ln2+\ln3)-(0+\ln2)=\ln2+\ln3=\ln6`, R`$\ln1=0$.`],
        ],
        hasil: R`$\ln6\approx1{,}792$.`,
        cek: () => near(simp((x) => (3 * x + 5) / ((x + 1) * (x + 2)), 0, 1), Math.log(6)) },
      { judul: 'Pembilang berderajat sama (pembagian polinom)', soal: R`Hitung $\displaystyle\int_2^{3}\frac{x^{2}}{x^{2}-1}\,dx$.`,
        grafik: AR((x) => (x * x) / (x * x - 1), 2, 3, 1.4, 3.6, { ymin: 0, ymax: 3, fl: 'x²/(x² − 1)', cap: R`Luas arsiran $=1+\frac12\ln\frac32\approx1{,}203$.` }),
        langkah: [
          [R`\frac{x^{2}}{x^{2}-1}=1+\frac{1}{x^{2}-1}`, R`Derajat pembilang = penyebut: bagi dahulu ($x^2=(x^2-1)+1$).`],
          [R`\frac{1}{x^{2}-1}=\frac{1}{(x-1)(x+1)}=\frac12\Bigl(\frac{1}{x-1}-\frac{1}{x+1}\Bigr)`, 'Pecahan parsial: $A=\\frac12$, $B=-\\frac12$.'],
          [R`\int\Bigl[1+\tfrac12\Bigl(\tfrac{1}{x-1}-\tfrac{1}{x+1}\Bigr)\Bigr]dx=x+\tfrac12\ln\Bigl|\tfrac{x-1}{x+1}\Bigr|+C`, 'Integralkan tiap suku (konstanta 1 menjadi $x$).'],
          [R`\Bigl[x+\tfrac12\ln\tfrac{x-1}{x+1}\Bigr]_2^{3}=\Bigl(3+\tfrac12\ln\tfrac12\Bigr)-\Bigl(2+\tfrac12\ln\tfrac13\Bigr)`, 'Substitusi batas: $\\frac{3-1}{3+1}=\\frac12$, $\\frac{2-1}{2+1}=\\frac13$.'],
          [R`=1+\tfrac12\bigl(\ln\tfrac12-\ln\tfrac13\bigr)=1+\tfrac12\ln\tfrac32`, 'Selisih $\\ln$ menjadi $\\ln$ hasil bagi.'],
        ],
        hasil: R`$1+\dfrac12\ln\dfrac32\approx1{,}203$.`,
        cek: () => near(simp((x) => (x * x) / (x * x - 1), 2, 3), 1 + 0.5 * Math.log(1.5)) },
    ],
    jebakan: [
      [R`Langsung memecah pecahan "tidak sejati" ($\deg P\ge\deg Q$) tanpa membagi`, R`Lakukan pembagian polinom dulu. Pecahan parsial hanya untuk sisa yang derajat pembilangnya lebih kecil.`],
      [R`$\int\dfrac{dx}{(x-a)^{2}}=\ln|x-a|^{2}$ atau $\dfrac{1}{x-a}$ (tanda dan bentuk salah)`, R`$\int(x-a)^{-2}dx=-\dfrac{1}{x-a}+C$.`],
      [R`Salah mencari konstanta $A,B$ (substitusi bukan akar faktor)`, R`Substitusikan akar penyebut ($x=-1$, $x=-2$) agar satu suku lenyap, atau samakan koefisien.`],
    ],
    pra: ['int-substitusi', 'int-arc', 'lim-faktor'], lanjut: ['pd-laplace', 'pd-terpisah', 'der-teleskop'],
  });

  // ---------------------------------------------------------------- 8
  M('int-hiperbolik', {
    intuisi: R`Fungsi hiperbolik tersusun dari $e^{x}$ dan $e^{-x}$, sehingga integralnya mudah: $\sinh$ dan $\cosh$ saling "bertukar" tanpa tanda minus. Seperti pada trigonometri, pangkat dua diturunkan dengan rumus sudut ganda, hanya saja identitasnya memakai tanda berbeda ($\cosh^{2}-\sinh^{2}=1$).`,
    konteks: R`Dipakai untuk kabel gantung (panjang busur katenari), integral dengan $\sqrt{x^{2}\pm a^{2}}$ yang bisa dikerjakan tanpa substitusi trigonometri, dan pada PD gerak dengan hambatan.`,
    rumus: [
      [R`\int\sinh x\,dx=\cosh x+C,\qquad \int\cosh x\,dx=\sinh x+C`, 'Tanpa tanda minus (beda dengan sin dan cos).'],
      [R`\int\operatorname{sech}^{2}x\,dx=\tanh x+C,\qquad \int\tanh x\,dx=\ln\cosh x+C`, R`$\cosh x>0$ sehingga tanpa mutlak.`],
      [R`\sinh^{2}x=\frac{\cosh2x-1}{2},\qquad \cosh^{2}x=\frac{\cosh2x+1}{2}`, 'Untuk pangkat dua.'],
      [R`\int\frac{dx}{\sqrt{x^{2}+a^{2}}}=\operatorname{arsinh}\frac xa+C=\ln\!\bigl(x+\sqrt{x^{2}+a^{2}}\bigr)+C`, 'Bentuk logaritmik setara.'],
      [R`\int\frac{dx}{\sqrt{x^{2}-a^{2}}}=\operatorname{arcosh}\frac xa+C\quad(x>a)`, 'Untuk $x>a$.'],
    ],
    contoh: [
      { judul: 'Rantai sederhana (pemanasan)', soal: R`Hitung $\displaystyle\int_0^{1}\cosh2x\,dx$.`,
        grafik: AR((x) => Math.cosh(2 * x), 0, 1, -0.5, 1.5, { ymin: 0, ymax: 10, fl: 'cosh 2x', cap: R`Luas arsiran $=\frac12\sinh2\approx1{,}813$.` }),
        langkah: [
          [R`\int\cosh2x\,dx=\tfrac12\sinh2x+C`, R`Substitusi $u=2x$ memberi faktor $\frac12$.`],
          [R`\Bigl[\tfrac12\sinh2x\Bigr]_0^{1}=\tfrac12\sinh2-\tfrac12\sinh0`, 'Substitusi batas.'],
          [R`=\tfrac12\sinh2=\tfrac12\cdot\frac{e^{2}-e^{-2}}{2}\approx1{,}813`, R`$\sinh0=0$; $\sinh2\approx3{,}627$.`],
        ],
        hasil: R`$\dfrac12\sinh2\approx1{,}813$.`,
        cek: () => near(simp((x) => Math.cosh(2 * x), 0, 1), 0.5 * Math.sinh(2)) },
      { judul: 'Kuadrat sinh (rumus sudut ganda)', soal: R`Hitung $\displaystyle\int_0^{1}\sinh^{2}x\,dx$.`,
        grafik: AR((x) => Math.sinh(x) ** 2, 0, 1, -0.3, 1.5, { ymin: -0.1, ymax: 2, fl: 'sinh²x', cap: R`Luas arsiran $\approx0{,}407$.` }),
        langkah: [
          [R`\sinh^{2}x=\frac{\cosh2x-1}{2}`, 'Identitas sudut ganda hiperbolik.'],
          [R`\int\sinh^{2}x\,dx=\tfrac12\Bigl[\tfrac12\sinh2x-x\Bigr]+C=\frac{\sinh2x}{4}-\frac x2+C`, 'Integralkan tiap suku.'],
          [R`\Bigl[\frac{\sinh2x}{4}-\frac x2\Bigr]_0^{1}=\frac{\sinh2}{4}-\frac12`, 'Di $x=0$ keduanya nol.'],
          [R`\approx\frac{3{,}6269}{4}-0{,}5=0{,}4067`, 'Hitung numerik.'],
        ],
        hasil: R`$\dfrac{\sinh2}{4}-\dfrac12\approx0{,}407$.`,
        cek: () => near(simp((x) => Math.sinh(x) ** 2, 0, 1), Math.sinh(2) / 4 - 0.5) },
    ],
    jebakan: [
      [R`$\int\cosh x\,dx=-\sinh x+C$ (menyamakan dengan sinus)`, R`$\int\cosh x\,dx=\sinh x+C$. Tidak ada tanda minus di integral hiperbolik dasar.`],
      [R`$\sinh^{2}x=\dfrac{1-\cosh2x}{2}$`, R`$\sinh^{2}x=\dfrac{\cosh2x-1}{2}$. Tandanya kebalikan dari trigonometri.`],
      [R`$\int\tanh x\,dx=\ln|\sinh x|$`, R`$\int\tanh x\,dx=\ln\cosh x+C$ ($\cosh x$ di penyebut $\tanh x$).`],
    ],
    pra: ['tur-hiperbolik', 'int-substitusi'], lanjut: ['apl-busur', 'int-subst-trig'],
  });
})();

;
