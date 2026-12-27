/* gen_zmateri7.js */
/* gen_zmateri7.js: materi lengkap tahap 3a: bab Limit (12 topik). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, near = KC.mnear;
  const hole = (f, c) => (x) => (Math.abs(x - c) < 1e-9 ? NaN : f(x));

  // ---------------------------------------------------------------- 1
  M('lim-substitusi', {
    intuisi: R`Limit menjawab pertanyaan: **"kalau $x$ makin dekat ke $c$, fungsinya makin dekat ke angka berapa?"** Untuk fungsi yang mulus (polinom, akar di daerah positif, sin, cos, eksponen), tidak ada lubang atau loncatan, jadi angka yang didekati sama dengan nilai fungsi di titik itu. Karena itu cukup **substitusi langsung**. Perhatikan: limit adalah soal *mendekati*, bukan soal *nilai di titik*; keduanya bisa berbeda kalau fungsinya sengaja dirusak di satu titik.`,
    konteks: R`Selalu coba substitusi langsung lebih dulu. Kalau hasilnya angka biasa, selesai. Kalau muncul $\frac00$, $\frac{\infty}{\infty}$, atau pembagian dengan nol, baru pakai teknik lain.`,
    rumus: [
      [R`\lim_{x\to c}f(x)=f(c)`, R`Berlaku bila $f$ kontinu di $c$ (polinom, rasional dengan penyebut $\neq0$, akar, trigonometri, eksponen di daerah asalnya).`],
      [R`\lim_{x\to c}\bigl[f\pm g\bigr]=\lim f\pm\lim g,\qquad\lim\,(kf)=k\lim f`, 'Limit jumlah, selisih, dan kelipatan.'],
      [R`\lim_{x\to c}\bigl[f\,g\bigr]=\lim f\cdot\lim g,\qquad\lim\frac fg=\frac{\lim f}{\lim g}\ \ (\lim g\neq0)`, 'Limit hasil kali dan hasil bagi.'],
      [R`\lim_{x\to c}\bigl[f(x)\bigr]^{n}=\Bigl[\lim_{x\to c}f(x)\Bigr]^{n}`, 'Pangkat dan akar (dengan syarat hasilnya terdefinisi).'],
      [R`\lim_{x\to c}f(x)\ \text{tidak peduli pada nilai }f(c)`, R`Limit hanya melihat nilai di sekitar $c$, bukan di $c$ sendiri.`],
    ],
    contoh: [
      { judul: 'Substitusi langsung (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to2}\frac{x^{2}+3x-1}{x+1}$.`,
        grafik: { xmin: -0.5, xmax: 4, ymin: -1, ymax: 8, curves: [{ f: (x) => (x * x + 3 * x - 1) / (x + 1), label: 'f(x)' }], points: [{ x: 2, y: 3, label: '(2, 3)' }], caption: R`Kurva mulus di sekitar $x=2$, sehingga limitnya adalah tinggi kurva di sana.` },
        langkah: [
          [R`\text{penyebut di }x=2:\ 2+1=3\neq0`, 'Cek dulu penyebutnya tidak nol, sehingga substitusi aman.'],
          [R`\lim_{x\to2}\frac{x^{2}+3x-1}{x+1}=\frac{2^{2}+3(2)-1}{2+1}`, 'Ganti semua $x$ dengan 2.'],
          [R`=\frac{4+6-1}{3}=\frac93=3`, 'Hitung pembilang lalu bagi.'],
        ],
        hasil: R`$3$.`,
        cek: () => near((4 + 6 - 1) / 3, 3) && near(((2 + 1e-7) ** 2 + 3 * (2 + 1e-7) - 1) / (3 + 1e-7), 3) },
      { judul: 'Limit tidak sama dengan nilai fungsi (jebakan ujian)', soal: R`Diketahui $g(x)=x^{2}$ untuk $x\neq1$ dan $g(1)=5$. Tentukan $\lim_{x\to1}g(x)$ dan $g(1)$.`,
        grafik: { xmin: -1, xmax: 2.5, ymin: -0.5, ymax: 6, curves: [{ f: hole((x) => x * x, 1), label: 'g(x)' }], points: [{ x: 1, y: 1, label: 'limit = 1' }, { x: 1, y: 5, label: 'g(1) = 5' }], caption: R`Kurva mendekati tinggi 1 dari kedua sisi, tetapi nilai di titiknya sengaja 5.` },
        langkah: [
          [R`x\neq1\ \Rightarrow\ g(x)=x^{2}`, 'Limit hanya melihat $x$ di sekitar 1 (bukan tepat 1), sehingga rumus yang berlaku adalah $x^2$.'],
          [R`\lim_{x\to1}g(x)=\lim_{x\to1}x^{2}=1^{2}=1`, 'Substitusi pada rumus $x^2$.'],
          [R`g(1)=5`, 'Nilai fungsi di titik itu diberikan terpisah.'],
        ],
        hasil: R`$\lim_{x\to1}g(x)=1$, sedangkan $g(1)=5$: keduanya berbeda.`,
        cek: () => near(1.0000001 ** 2, 1) && near(0.9999999 ** 2, 1) },
    ],
    jebakan: [
      [R`$\lim_{x\to1}g(x)=g(1)=5$ untuk fungsi yang dirusak di satu titik`, R`Limit memakai rumus di sekitar titik: $\lim g=1$. Nilai $g(1)$ tidak ikut menentukan limit.`],
      [R`$\lim_{x\to c}\dfrac{f(x)}{g(x)}=\dfrac{\lim f}{\lim g}$ walaupun $\lim g=0$`, R`Aturan hasil bagi mensyaratkan $\lim g\neq0$. Bila penyebut menuju 0, gunakan faktorisasi, sekawan, atau L'Hôpital.`],
      [R`Menulis $\lim_{x\to2}x^{2}=x^{2}$`, R`Hasil limit adalah **angka** (4), bukan masih memuat $x$.`],
    ],
    pra: ['tur-definisi'], lanjut: ['lim-faktor', 'lim-kontinu', 'lim-satu-sisi'],
  });

  // ---------------------------------------------------------------- 2
  M('lim-faktor', {
    intuisi: R`Kalau substitusi menghasilkan $\frac00$, artinya pembilang dan penyebut sama-sama nol di titik itu, sehingga ada **faktor $(x-c)$ yang sama-sama bersembunyi** di keduanya. Faktor itu yang membuat nol. Karena limit hanya melihat $x\neq c$, faktor tersebut boleh dicoret, dan yang tersisa biasanya bisa disubstitusi. Bentuk $\frac00$ bukan "tidak terdefinisi": itu hanya tanda bahwa kita harus menyederhanakan dulu.`,
    konteks: R`Dipakai untuk pecahan polinom yang menghasilkan $\frac00$, dan hampir selalu merupakan soal pertama pada bab limit.`,
    rumus: [
      [R`a^{2}-b^{2}=(a-b)(a+b)`, 'Selisih kuadrat.'],
      [R`a^{3}-b^{3}=(a-b)(a^{2}+ab+b^{2})`, 'Selisih kubik.'],
      [R`x^{2}+px+q=(x-r_1)(x-r_2)`, R`Faktorkan trinomial dengan $r_1+r_2=-p$ dan $r_1r_2=q$.`],
      [R`\frac{f(x)}{g(x)}=\frac{(x-c)\,u(x)}{(x-c)\,v(x)}=\frac{u(x)}{v(x)}\ \ (x\neq c)`, R`Coret faktor yang sama, lalu substitusi $x=c$.`],
      [R`\frac{0}{0}\ \text{(bentuk tak tentu)}\ \neq\ 0\ \text{atau}\ 1`, 'Hasilnya belum diketahui; harus disederhanakan.'],
    ],
    contoh: [
      { judul: 'Selisih kuadrat (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to3}\frac{x^{2}-9}{x-3}$.`,
        grafik: { xmin: -1, xmax: 6, ymin: -1, ymax: 10, curves: [{ f: hole((x) => (x * x - 9) / (x - 3), 3), label: 'f(x)' }], points: [{ x: 3, y: 6, label: 'lubang di (3, 6)' }], caption: R`Grafiknya sama dengan garis $y=x+3$ kecuali satu titik berlubang di $x=3$.` },
        langkah: [
          [R`\frac{3^{2}-9}{3-3}=\frac00`, 'Substitusi langsung gagal: bentuk tak tentu.'],
          [R`x^{2}-9=(x-3)(x+3)`, 'Faktorkan pembilang.'],
          [R`\frac{(x-3)(x+3)}{x-3}=x+3\ \ (x\neq3)`, 'Coret faktor sama; boleh karena $x\\neq3$ pada limit.'],
          [R`\lim_{x\to3}(x+3)=6`, 'Substitusi.'],
        ],
        hasil: R`$6$.`,
        cek: () => near(((3 + 1e-7) ** 2 - 9) / 1e-7, 6, 1e-3) },
      { judul: 'Selisih kubik (jebakan ujian)', soal: R`Hitung $\displaystyle\lim_{x\to2}\frac{x^{3}-8}{x^{2}-4}$.`,
        grafik: { xmin: -1, xmax: 5, ymin: -2, ymax: 8, curves: [{ f: hole((x) => (x ** 3 - 8) / (x * x - 4), 2), label: 'f(x)' }], points: [{ x: 2, y: 3, label: 'lubang di (2, 3)' }], caption: R`Di $x=-2$ penyebut juga nol, tetapi pembilangnya tidak, jadi itu asimtot tegak, bukan lubang.` },
        langkah: [
          [R`x^{3}-8=(x-2)(x^{2}+2x+4)`, R`Selisih kubik: $x^3-2^3$.`],
          [R`x^{2}-4=(x-2)(x+2)`, 'Selisih kuadrat.'],
          [R`\frac{(x-2)(x^{2}+2x+4)}{(x-2)(x+2)}=\frac{x^{2}+2x+4}{x+2}`, 'Coret $(x-2)$.'],
          [R`\lim_{x\to2}\frac{x^{2}+2x+4}{x+2}=\frac{4+4+4}{4}=3`, 'Substitusi $x=2$.'],
        ],
        hasil: R`$3$.`,
        cek: () => near(((2 + 1e-7) ** 3 - 8) / ((2 + 1e-7) ** 2 - 4), 3, 1e-3) },
    ],
    jebakan: [
      [R`$\dfrac00=0$ atau $\dfrac00=1$`, R`Bentuk $\frac00$ tak tentu. Sederhanakan dulu dengan faktorisasi, baru substitusi.`],
      [R`Mencoret suku, bukan faktor: $\dfrac{x^{2}-9}{x-3}=\dfrac{x^{2}-9}{x-3}\to x^{2}-3$`, R`Hanya **faktor** (bentuk perkalian) yang boleh dicoret. Faktorkan dulu: $\frac{(x-3)(x+3)}{x-3}$.`],
      [R`$\lim\dfrac{x^{2}-9}{x-3}$ "tidak ada" karena penyebut 0`, R`Penyebut 0 bukan akhir cerita; setelah faktor dicoret limitnya ada.`],
    ],
    pra: ['lim-substitusi'], lanjut: ['lim-akar', 'lim-lhopital', 'lim-asimtot'],
  });

  // ---------------------------------------------------------------- 3
  M('lim-tak-hingga', {
    intuisi: R`Saat $x$ menjadi sangat besar, suku-suku berpangkat rendah menjadi "debu" dibanding suku berpangkat tertinggi: pada $x=1000$, $x^2$ bernilai sejuta tetapi $x$ hanya seribu. Jadi perilaku pecahan di tak hingga ditentukan oleh **suku berpangkat tertinggi** di pembilang dan penyebut. Cara praktis: bagi semua suku dengan pangkat tertinggi penyebut, lalu gunakan $\frac1x\to0$.`,
    konteks: R`Dipakai untuk menemukan asimtot datar, memeriksa kestabilan model (nilai jangka panjang), dan membandingkan laju pertumbuhan fungsi.`,
    rumus: [
      [R`\lim_{x\to\pm\infty}\frac{1}{x^{p}}=0\ \ (p>0)`, 'Dasar semua perhitungan di tak hingga.'],
      [R`\lim_{x\to\infty}\frac{a_nx^{n}+\cdots}{b_mx^{m}+\cdots}=\begin{cases}0&n<m\\[2pt] \dfrac{a_n}{b_m}&n=m\\[4pt] \pm\infty&n>m\end{cases}`, 'Bandingkan derajat pembilang ($n$) dan penyebut ($m$).'],
      [R`\sqrt{x^{2}}=|x|`, R`Untuk $x\to-\infty$, $|x|=-x$. Inilah sumber salah tanda yang paling sering.`],
      [R`y=L\ \text{asimtot datar bila}\ \lim_{x\to\pm\infty}f(x)=L`, 'Hubungan dengan grafik.'],
      [R`\lim_{x\to\infty}\Bigl(1+\frac1x\Bigr)^{x}=e`, 'Pertumbuhan majemuk (dibahas di Limit bilangan e).'],
    ],
    contoh: [
      { judul: 'Pecahan polinom (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to\infty}\frac{3x^{2}-2x+1}{5x^{2}+4}$.`,
        grafik: { xmin: -10, xmax: 10, ymin: -0.5, ymax: 2, curves: [{ f: (x) => (3 * x * x - 2 * x + 1) / (5 * x * x + 4), label: 'f(x)' }], hlines: [{ y: 0.6, label: 'y = 3/5' }], caption: R`Untuk $|x|$ besar, kurva mendatar mendekati $y=\frac35$.` },
        langkah: [
          [R`\text{pangkat tertinggi penyebut: }x^{2}`, 'Bagi semua suku dengan $x^2$.'],
          [R`\frac{3-\frac2x+\frac1{x^{2}}}{5+\frac4{x^{2}}}`, R`$\frac{3x^2}{x^2}=3$, $\frac{2x}{x^2}=\frac2x$, dan seterusnya.`],
          [R`\to\frac{3-0+0}{5+0}=\frac35`, R`Karena $\frac1x\to0$ dan $\frac1{x^2}\to0$.`],
        ],
        hasil: R`$\dfrac35$.`,
        cek: () => near((3e12 - 2e6 + 1) / (5e12 + 4), 0.6) },
      { judul: 'Akar dan tanda (jebakan ujian)', soal: R`Hitung $\displaystyle\lim_{x\to\infty}\frac{2x+1}{\sqrt{x^{2}+3}}$ dan $\displaystyle\lim_{x\to-\infty}\frac{2x+1}{\sqrt{x^{2}+3}}$.`,
        grafik: { xmin: -12, xmax: 12, ymin: -3, ymax: 3, curves: [{ f: (x) => (2 * x + 1) / Math.sqrt(x * x + 3), label: 'f(x)' }], hlines: [{ y: 2, label: 'y = 2' }, { y: -2, label: 'y = −2' }], caption: R`Dua asimtot datar berbeda: $y=2$ di kanan dan $y=-2$ di kiri.` },
        langkah: [
          [R`\sqrt{x^{2}+3}\approx\sqrt{x^{2}}=|x|`, 'Untuk $|x|$ besar suku 3 diabaikan.'],
          [R`x\to+\infty:\ |x|=x\ \Rightarrow\ \frac{2x+1}{x}\to2`, R`Bagi dengan $x$: $2+\frac1x\to2$.`],
          [R`x\to-\infty:\ |x|=-x\ \Rightarrow\ \frac{2x+1}{-x}=-2-\frac1x\to-2`, R`Tanda berubah karena $\sqrt{x^2}=-x$ untuk $x$ negatif.`],
        ],
        hasil: R`Ke $+\infty$: $2$. Ke $-\infty$: $-2$.`,
        cek: () => { const f = (x) => (2 * x + 1) / Math.sqrt(x * x + 3); return near(f(1e7), 2) && near(f(-1e7), -2); } },
    ],
    jebakan: [
      [R`$\sqrt{x^{2}}=x$ untuk semua $x$`, R`$\sqrt{x^{2}}=|x|$. Untuk $x\to-\infty$ hasilnya $-x$, sehingga tandanya berbalik.`],
      [R`$\dfrac{\infty}{\infty}=1$`, R`$\frac\infty\infty$ tak tentu. Bagi dengan pangkat tertinggi untuk melihat hasil sebenarnya.`],
      [R`Hanya melihat koefisien terbesar, bukan pangkat tertinggi`, R`Pangkat yang menentukan. $0{,}001x^{3}$ akhirnya mengalahkan $1000x^{2}$.`],
    ],
    pra: ['lim-substitusi'], lanjut: ['lim-asimtot', 'lim-e', 'der-barisan'],
  });

  // ---------------------------------------------------------------- 4
  M('lim-akar', {
    intuisi: R`Bentuk akar yang menghasilkan $\frac00$ atau $\infty-\infty$ tidak bisa difaktorkan langsung. Triknya: kalikan dengan **sekawan** (tanda dibalik), karena $(a-b)(a+b)=a^{2}-b^{2}$ **membuang akarnya**. Setelah akar hilang, faktor yang bersembunyi muncul dan bisa dicoret, atau suku-suku besar saling meniadakan sehingga selisihnya terlihat jelas.`,
    konteks: R`Dipakai untuk limit dengan $\sqrt{\ }$ di pembilang atau penyebut, dan untuk selisih dua akar di tak hingga.`,
    rumus: [
      [R`(\sqrt a-\sqrt b)(\sqrt a+\sqrt b)=a-b`, 'Perkalian sekawan membuang akar.'],
      [R`\sqrt a-\sqrt b=\frac{a-b}{\sqrt a+\sqrt b}`, 'Bentuk setara yang sering dipakai.'],
      [R`\lim_{x\to\infty}\Bigl(\sqrt{x^{2}+px}-x\Bigr)=\frac p2`, R`Hasil umum; $x^2+px$ bisa diganti $x^2+px+q$.`],
      [R`\lim_{x\to\infty}\Bigl(\sqrt{ax^{2}+bx+c}-\sqrt{ax^{2}+px+q}\Bigr)=\frac{b-p}{2\sqrt a}`, R`Selisih dua akar dengan $a$ sama.`],
      [R`\infty-\infty\ \text{(tak tentu)}`, 'Kalikan sekawan sebelum menyimpulkan.'],
    ],
    contoh: [
      { judul: 'Akar di pembilang (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to0}\frac{\sqrt{x+4}-2}{x}$.`,
        grafik: { xmin: -3, xmax: 5, ymin: 0, ymax: 0.8, curves: [{ f: hole((x) => (Math.sqrt(x + 4) - 2) / x, 0), label: 'f(x)' }], points: [{ x: 0, y: 0.25, label: 'lubang di (0; 0,25)' }], caption: R`Fungsi mendekati $\frac14$ dari kedua sisi.` },
        langkah: [
          [R`\frac{\sqrt{0+4}-2}{0}=\frac00`, 'Substitusi gagal.'],
          [R`\frac{\sqrt{x+4}-2}{x}\cdot\frac{\sqrt{x+4}+2}{\sqrt{x+4}+2}`, 'Kalikan dengan sekawan (bentuk $1$, nilainya tidak berubah).'],
          [R`=\frac{(x+4)-4}{x\bigl(\sqrt{x+4}+2\bigr)}=\frac{x}{x\bigl(\sqrt{x+4}+2\bigr)}=\frac{1}{\sqrt{x+4}+2}`, 'Akar hilang dan $x$ tercoret.'],
          [R`\lim_{x\to0}\frac{1}{\sqrt{x+4}+2}=\frac{1}{2+2}=\frac14`, 'Substitusi.'],
        ],
        hasil: R`$\dfrac14$.`,
        cek: () => near((Math.sqrt(1e-6 + 4) - 2) / 1e-6, 0.25, 1e-3) },
      { judul: 'Selisih akar di tak hingga (jebakan ujian)', soal: R`Hitung $\displaystyle\lim_{x\to\infty}\Bigl(\sqrt{x^{2}+x}-x\Bigr)$.`,
        grafik: { xmin: 0, xmax: 30, ymin: 0, ymax: 0.7, curves: [{ f: (x) => Math.sqrt(x * x + x) - x, label: 'f(x)' }], hlines: [{ y: 0.5, label: 'y = 1/2' }], caption: R`Selisih tidak menuju 0 atau $\infty$, melainkan mendekati $\frac12$.` },
        langkah: [
          [R`\infty-\infty`, 'Bentuk tak tentu: tidak boleh langsung dianggap 0.'],
          [R`\bigl(\sqrt{x^{2}+x}-x\bigr)\frac{\sqrt{x^{2}+x}+x}{\sqrt{x^{2}+x}+x}=\frac{x^{2}+x-x^{2}}{\sqrt{x^{2}+x}+x}`, 'Kalikan sekawan; $x^2$ saling meniadakan.'],
          [R`=\frac{x}{\sqrt{x^{2}+x}+x}=\frac{1}{\sqrt{1+\frac1x}+1}`, R`Bagi pembilang dan penyebut dengan $x$ (untuk $x>0$, $\sqrt{x^2}=x$).`],
          [R`\to\frac{1}{1+1}=\frac12`, R`Karena $\frac1x\to0$.`],
        ],
        hasil: R`$\dfrac12$.`,
        cek: () => near(Math.sqrt(1e10 + 1e5) - 1e5, 0.5, 1e-3) },
    ],
    jebakan: [
      [R`$\sqrt{x^{2}+x}-x\to x-x=0$ (dengan membuang suku kecil terlalu dini)`, R`Suku $x$ di dalam akar menyumbang $\frac12$. Selalu kalikan sekawan agar tidak ada bagian yang hilang.`],
      [R`Sekawan hanya dikalikan ke pembilang`, R`Kalikan **pembilang dan penyebut** dengan bentuk yang sama agar nilainya tetap.`],
      [R`$\sqrt{a+b}=\sqrt a+\sqrt b$`, R`Akar tidak membagi jumlah. $\sqrt{9+16}=5$, bukan $3+4$.`],
    ],
    pra: ['lim-faktor', 'lim-tak-hingga'], lanjut: ['lim-lhopital', 'lim-e'],
  });

  // ---------------------------------------------------------------- 5
  M('lim-trig', {
    intuisi: R`Untuk sudut $x$ (dalam radian) yang sangat kecil, busur lingkaran dan tinggi garis tegaknya hampir sama panjang, sehingga $\sin x\approx x$. Itu sebabnya $\frac{\sin x}{x}\to1$. Dari situ lahir semua limit trigonometri: ubah soal menjadi bentuk $\frac{\sin(\ldots)}{(\ldots)}$ dengan bagian dalam dan penyebut **sama**, lalu pakai angka 1. Untuk cosinus, $1-\cos x\approx\frac{x^2}{2}$: cosinus hanya turun sedikit dari 1.`,
    konteks: R`Dipakai untuk limit yang memuat $\sin$, $\tan$, $\cos$ saat $x\to0$, dan sebagai dasar menurunkan $(\sin x)'=\cos x$.`,
    rumus: [
      [R`\lim_{x\to0}\frac{\sin x}{x}=1,\qquad\lim_{x\to0}\frac{\tan x}{x}=1`, 'Dua limit dasar (hanya untuk sudut dalam radian).'],
      [R`\lim_{x\to0}\frac{\sin ax}{bx}=\frac ab,\qquad\lim_{x\to0}\frac{\tan ax}{bx}=\frac ab`, 'Bentuk dengan koefisien.'],
      [R`\lim_{x\to0}\frac{1-\cos x}{x^{2}}=\frac12,\qquad\lim_{x\to0}\frac{1-\cos x}{x}=0`, 'Limit cosinus.'],
      [R`1-\cos x=2\sin^{2}\tfrac x2`, 'Identitas yang mengubah cosinus menjadi sinus.'],
      [R`\lim_{x\to0}\frac{\sin ax}{\sin bx}=\frac ab`, 'Sinus lawan sinus.'],
    ],
    contoh: [
      { judul: 'Koefisien berbeda (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to0}\frac{\sin3x}{5x}$.`,
        grafik: { xmin: -6, xmax: 6, ymin: -0.3, ymax: 0.8, curves: [{ f: hole((x) => Math.sin(3 * x) / (5 * x), 0), label: 'sin 3x / 5x' }], points: [{ x: 0, y: 0.6, label: 'lubang di (0; 0,6)' }], caption: R`Puncak kurva di sumbu-$y$ ada pada tinggi $\frac35$.` },
        langkah: [
          [R`\frac{\sin3x}{5x}=\frac{\sin3x}{3x}\cdot\frac35`, R`Buat penyebut sama dengan bagian dalam sinus: kalikan dan bagi 3.`],
          [R`\lim_{x\to0}\frac{\sin3x}{3x}=1`, R`Sebab $3x\to0$ juga: bentuknya $\frac{\sin u}{u}$.`],
          [R`\lim=1\cdot\frac35=\frac35`, 'Kalikan.'],
        ],
        hasil: R`$\dfrac35$.`,
        cek: () => near(Math.sin(3e-6) / 5e-6, 0.6) },
      { judul: 'Bentuk cosinus (jebakan ujian)', soal: R`Hitung $\displaystyle\lim_{x\to0}\frac{1-\cos x}{x^{2}}$.`,
        grafik: { xmin: -7, xmax: 7, ymin: -0.1, ymax: 0.7, curves: [{ f: hole((x) => (1 - Math.cos(x)) / (x * x), 0), label: '(1 − cos x) / x²' }], points: [{ x: 0, y: 0.5, label: 'lubang di (0; 0,5)' }], caption: R`Fungsi genap dengan nilai mendekati $\frac12$ di sekitar nol.` },
        langkah: [
          [R`1-\cos x=2\sin^{2}\tfrac x2`, 'Identitas sudut ganda.'],
          [R`\frac{2\sin^{2}(x/2)}{x^{2}}=\frac12\cdot\Bigl(\frac{\sin(x/2)}{x/2}\Bigr)^{2}`, R`$\frac{2}{x^2}=\frac{2}{4(x/2)^2}=\frac12\cdot\frac{1}{(x/2)^2}$.`],
          [R`\lim=\frac12\cdot1^{2}=\frac12`, R`Karena $\frac{\sin u}{u}\to1$ dengan $u=\frac x2$.`],
        ],
        hasil: R`$\dfrac12$.`,
        cek: () => near((1 - Math.cos(1e-3)) / 1e-6, 0.5, 1e-3) },
    ],
    jebakan: [
      [R`$\lim_{x\to0}\dfrac{\sin x}{x}=0$ karena $\sin0=0$`, R`Pembilang dan penyebut sama-sama menuju 0 dengan laju sama; limitnya 1.`],
      [R`Memakai derajat: $\lim\dfrac{\sin x°}{x}=1$`, R`Hasil 1 hanya berlaku untuk **radian**. Dalam derajat ada faktor $\frac{\pi}{180}$.`],
      [R`$\dfrac{\sin3x}{5x}\to1$ (lupa menyamakan penyebut)`, R`Ratakan: $\frac{\sin3x}{3x}\cdot\frac35$. Pembilang dan penyebut harus serasi.`],
    ],
    pra: ['lim-faktor'], lanjut: ['lim-lhopital', 'lim-apit', 'tur-trig'],
  });

  // ---------------------------------------------------------------- 6
  M('lim-e', {
    intuisi: R`Bayangkan uang Rp1 dibungakan 100% per tahun. Kalau bunga dihitung sekali, jadi 2. Kalau dihitung tiap bulan, $(1+\frac1{12})^{12}\approx2{,}613$. Makin sering dihitung, makin besar, tetapi **tidak meledak**: batasnya adalah $e\approx2{,}71828$. Itulah bentuk $1^{\infty}$: dasar sedikit di atas 1 dipangkatkan bilangan sangat besar. Dari sini muncul juga $\frac{e^x-1}{x}\to1$ dan $\frac{\ln(1+x)}{x}\to1$: kemiringan $e^x$ di 0 adalah 1.`,
    konteks: R`Dipakai untuk pertumbuhan majemuk, peluruhan, dan semua limit berbentuk $(1+\text{kecil})^{\text{besar}}$.`,
    rumus: [
      [R`\lim_{x\to\infty}\Bigl(1+\frac1x\Bigr)^{x}=e,\qquad\lim_{x\to0}(1+x)^{1/x}=e`, 'Dua bentuk definisi $e$.'],
      [R`\lim_{x\to\infty}\Bigl(1+\frac ax\Bigr)^{x}=e^{a},\qquad\lim_{x\to\infty}\Bigl(1+\frac ax\Bigr)^{bx}=e^{ab}`, 'Bentuk umum dengan konstanta.'],
      [R`\lim_{x\to0}\frac{e^{x}-1}{x}=1,\qquad\lim_{x\to0}\frac{e^{ax}-1}{bx}=\frac ab`, 'Limit eksponen.'],
      [R`\lim_{x\to0}\frac{\ln(1+x)}{x}=1`, 'Limit logaritma.'],
      [R`1^{\infty}\ \text{(tak tentu)}`, R`Bukan 1! Ubah ke bentuk $\bigl(1+\tfrac1u\bigr)^u$.`],
    ],
    contoh: [
      { judul: 'Bentuk $1^{\\infty}$ (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to\infty}\Bigl(1+\frac3x\Bigr)^{x}$.`,
        grafik: { xmin: 0.5, xmax: 40, ymin: 0, ymax: 24, curves: [{ f: (x) => (1 + 3 / x) ** x, label: '(1 + 3/x)^x' }], hlines: [{ y: Math.exp(3), label: 'y = e³ ≈ 20,09' }], caption: R`Kurva naik terus tetapi mendekati $e^{3}$ dari bawah.` },
        langkah: [
          [R`u=\frac x3\ \Rightarrow\ x=3u,\quad u\to\infty`, R`Buat bentuk $\bigl(1+\frac1u\bigr)^u$.`],
          [R`\Bigl(1+\frac1u\Bigr)^{3u}=\Bigl[\Bigl(1+\frac1u\Bigr)^{u}\Bigr]^{3}`, 'Sifat pangkat.'],
          [R`\to e^{3}`, R`Karena $\bigl(1+\frac1u\bigr)^u\to e$.`],
        ],
        hasil: R`$e^{3}\approx20{,}09$.`,
        cek: () => near((1 + 3 / 1e7) ** 1e7, Math.exp(3), 1e-3) },
      { judul: 'Limit eksponen', soal: R`Hitung $\displaystyle\lim_{x\to0}\frac{e^{2x}-1}{3x}$.`,
        grafik: { xmin: -2, xmax: 2, ymin: 0, ymax: 3, curves: [{ f: hole((x) => (Math.exp(2 * x) - 1) / (3 * x), 0), label: '(e^{2x} − 1) / 3x' }], points: [{ x: 0, y: 2 / 3, label: 'lubang di (0; 2/3)' }], caption: R`Fungsi naik mulus dan mendekati $\frac23$ di sumbu-$y$.` },
        langkah: [
          [R`\frac{e^{2x}-1}{3x}=\frac{e^{2x}-1}{2x}\cdot\frac23`, R`Samakan penyebut dengan eksponen: kalikan dan bagi 2.`],
          [R`\lim_{x\to0}\frac{e^{2x}-1}{2x}=1`, R`Karena $u=2x\to0$ dan $\frac{e^u-1}{u}\to1$.`],
          [R`\lim=1\cdot\frac23=\frac23`, 'Kalikan.'],
        ],
        hasil: R`$\dfrac23$.`,
        cek: () => near((Math.exp(2e-7) - 1) / 3e-7, 2 / 3, 1e-3) },
    ],
    jebakan: [
      [R`$\bigl(1+\tfrac3x\bigr)^{x}\to1^{\infty}=1$`, R`$1^{\infty}$ tak tentu. Hasil sebenarnya $e^{3}$; dasar yang "hampir 1" dipangkatkan bilangan besar tetap tumbuh.`],
      [R`$\lim\bigl(1+\tfrac1x\bigr)^{x}=1+\tfrac1\infty=1$`, R`Mengganti dasar dan pangkat secara terpisah itu terlarang; kedua-duanya bergerak bersamaan.`],
      [R`$\dfrac{e^{2x}-1}{3x}\to1$`, R`Samakan dulu eksponen dan penyebut: hasilnya $\frac23$.`],
    ],
    pra: ['lim-tak-hingga', 'lim-trig'], lanjut: ['lim-lhopital', 'tur-eksplog', 'der-taylor'],
  });

  // ---------------------------------------------------------------- 7
  M('lim-lhopital', {
    intuisi: R`Dekat titik $c$, fungsi yang mulus hampir berupa garis lurus: $f(x)\approx f'(c)(x-c)$ bila $f(c)=0$. Jika pembilang dan penyebut sama-sama nol di $c$, perbandingan keduanya menjadi perbandingan **kemiringan**: $\frac{f'(c)(x-c)}{g'(c)(x-c)}=\frac{f'(c)}{g'(c)}$. Itulah aturan L'Hôpital: untuk $\frac00$ atau $\frac\infty\infty$, turunkan pembilang dan penyebut **sendiri-sendiri**, bukan sebagai pecahan.`,
    konteks: R`Dipakai untuk $\frac00$ dan $\frac\infty\infty$ yang sulit difaktorkan, serta (setelah diubah bentuknya) untuk $0\cdot\infty$, $\infty-\infty$, $1^{\infty}$, $0^{0}$, dan $\infty^{0}$.`,
    rumus: [
      [R`\lim\frac{f(x)}{g(x)}=\lim\frac{f'(x)}{g'(x)}`, R`Syarat: bentuk $\frac00$ atau $\frac{\pm\infty}{\pm\infty}$, dan limit di kanan ada (atau $\pm\infty$).`],
      [R`0\cdot\infty:\ \ f\,g=\frac{f}{1/g}`, R`Ubah menjadi $\frac00$ atau $\frac\infty\infty$.`],
      [R`1^{\infty},\,0^{0},\,\infty^{0}:\ \ y=f^{g}\Rightarrow\ln y=g\ln f`, R`Ambil $\ln$, selesaikan, lalu $y=e^{\text{hasil}}$.`],
      [R`\infty-\infty:\ \ \text{samakan penyebut atau kalikan sekawan}`, 'Ubah menjadi satu pecahan lebih dulu.'],
      [R`\lim_{x\to\infty}\frac{x^{n}}{e^{x}}=0,\qquad\lim_{x\to\infty}\frac{\ln x}{x^{n}}=0`, R`Urutan laju: logaritma $\ll$ pangkat $\ll$ eksponen.`],
    ],
    contoh: [
      { judul: 'Dua kali L\'Hôpital (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to0}\frac{e^{x}-1-x}{x^{2}}$.`,
        grafik: { xmin: -3, xmax: 3, ymin: 0, ymax: 3, curves: [{ f: hole((x) => (Math.exp(x) - 1 - x) / (x * x), 0), label: '(e^x − 1 − x) / x²' }], points: [{ x: 0, y: 0.5, label: 'lubang di (0; 0,5)' }], caption: R`Nilai mendekati $\frac12$ di sumbu-$y$.` },
        langkah: [
          [R`\frac{e^{0}-1-0}{0}=\frac00`, 'Bentuk $\\frac00$: aturan L\'Hôpital boleh dipakai.'],
          [R`\lim\frac{e^{x}-1}{2x}`, R`Turunkan pembilang: $e^x-1$; penyebut: $2x$. Masih $\frac00$.`],
          [R`\lim\frac{e^{x}}{2}=\frac12`, 'Turunkan sekali lagi; kini penyebut 2 bukan nol.'],
        ],
        hasil: R`$\dfrac12$.`,
        cek: () => near((Math.exp(1e-3) - 1 - 1e-3) / 1e-6, 0.5, 1e-2) },
      { judul: 'Bentuk $0\\cdot\\infty$ (jebakan ujian)', soal: R`Hitung $\displaystyle\lim_{x\to0^{+}}x\ln x$.`,
        grafik: { xmin: 0, xmax: 1.6, ymin: -0.6, ymax: 0.8, curves: [{ f: (x) => (x > 0 ? x * Math.log(x) : NaN), label: 'x ln x' }], hlines: [{ y: 0, label: 'y = 0' }], caption: R`Kurva turun sampai minimum $-\frac1e$ di $x=\frac1e$, lalu kembali ke 0 di $x\to0^{+}$.` },
        langkah: [
          [R`x\to0^{+},\ \ln x\to-\infty\ \Rightarrow\ 0\cdot(-\infty)`, 'Bentuk tak tentu.'],
          [R`x\ln x=\frac{\ln x}{1/x}`, R`Ubah menjadi $\frac{-\infty}{\infty}$.`],
          [R`\lim\frac{1/x}{-1/x^{2}}=\lim(-x)`, 'Turunkan pembilang dan penyebut.'],
          [R`=0`, R`Karena $x\to0^{+}$.`],
        ],
        hasil: R`$0$.`,
        cek: () => Math.abs(1e-9 * Math.log(1e-9)) < 1e-6 },
    ],
    jebakan: [
      [R`Menurunkan pecahan sebagai satu fungsi (aturan hasil bagi) padahal ini L'Hôpital`, R`Turunkan **pembilang** dan **penyebut** secara terpisah: $\frac{f'}{g'}$, bukan $\bigl(\frac fg\bigr)'$.`],
      [R`Memakai L'Hôpital untuk bentuk yang bukan $\frac00$ atau $\frac\infty\infty$`, R`Periksa bentuk dulu. $\frac{1}{0}$ atau $\frac{2}{3}$ langsung dihitung, tidak boleh diturunkan.`],
      [R`Berhenti ketika masih $\frac00$ setelah satu kali turun`, R`Ulangi selama bentuknya masih $\frac00$ atau $\frac\infty\infty$.`],
    ],
    pra: ['lim-faktor', 'tur-pangkat'], lanjut: ['int-tak-wajar', 'der-taylor', 'apl-newton'],
  });

  // ---------------------------------------------------------------- 8
  M('lim-kontinu', {
    intuisi: R`Fungsi **kontinu** adalah fungsi yang grafiknya bisa digambar tanpa mengangkat pensil: tidak ada lubang, loncatan, atau asimtot. Secara tepat ada tiga syarat di $x=c$: (1) $f(c)$ ada, (2) $\lim_{x\to c}f(x)$ ada, dan (3) keduanya **sama**. Kalau salah satu gagal, grafik putus di sana. Kekontinuan itulah yang membuat substitusi langsung bekerja dan yang menjamin teorema nilai antara.`,
    konteks: R`Dipakai untuk menentukan nilai parameter agar fungsi sepotong-sepotong kontinu, menemukan titik diskontinu, dan sebagai syarat teorema-teorema besar (nilai antara, nilai ekstrem, nilai rata-rata).`,
    rumus: [
      [R`f\ \text{kontinu di }c\iff\lim_{x\to c}f(x)=f(c)`, 'Tiga syarat dalam satu persamaan.'],
      [R`\lim_{x\to c^{-}}f=\lim_{x\to c^{+}}f=f(c)`, 'Untuk fungsi sepotong-sepotong: tiga nilai harus sama.'],
      [R`\text{lubang}\ (\text{removable}):\ \lim\ \text{ada},\ f(c)\ \text{tidak cocok}`, 'Bisa ditambal dengan mendefinisikan ulang $f(c)$.'],
      [R`\text{loncatan}:\ \lim_{c^{-}}\neq\lim_{c^{+}};\qquad\text{asimtot}:\ \lim=\pm\infty`, 'Dua jenis diskontinu yang tidak bisa ditambal.'],
      [R`\text{kontinu}\Leftarrow\text{terdiferensialkan}`, 'Terdiferensialkan pasti kontinu, tetapi tidak sebaliknya ($|x|$ di 0).'],
    ],
    contoh: [
      { judul: 'Menambal lubang (pemanasan)', soal: R`Tentukan $k$ agar $f(x)=\dfrac{x^{2}-4}{x-2}$ untuk $x\neq2$, $f(2)=k$, kontinu di $x=2$.`,
        grafik: { xmin: -1, xmax: 5, ymin: 0, ymax: 8, curves: [{ f: hole((x) => (x * x - 4) / (x - 2), 2), label: 'f(x)' }], points: [{ x: 2, y: 4, label: 'k = 4 menambal lubang' }], caption: R`Garis $y=x+2$ dengan satu lubang di $x=2$; $k=4$ menutupnya.` },
        langkah: [
          [R`\lim_{x\to2}\frac{x^{2}-4}{x-2}=\lim_{x\to2}(x+2)=4`, 'Faktorkan $(x-2)(x+2)$ lalu coret.'],
          [R`\text{syarat kontinu: }f(2)=\lim_{x\to2}f(x)`, 'Nilai di titik harus sama dengan limit.'],
          [R`k=4`, 'Hasil.'],
        ],
        hasil: R`$k=4$.`,
        cek: () => near(((2 + 1e-7) ** 2 - 4) / 1e-7, 4, 1e-3) },
      { judul: 'Fungsi sepotong-sepotong (jebakan ujian)', soal: R`Tentukan $a$ agar $f(x)=\begin{cases}2x+a,&x<1\\ x^{2}+3,&x\ge1\end{cases}$ kontinu di $x=1$.`,
        grafik: { xmin: -2, xmax: 3, ymin: 0, ymax: 14, curves: [{ f: (x) => (x < 1 ? 2 * x + 2 : NaN), label: '2x + 2 (x < 1)' }, { f: (x) => (x >= 1 ? x * x + 3 : NaN), label: 'x² + 3 (x ≥ 1)' }], points: [{ x: 1, y: 4, label: 'sambung di (1, 4)' }], caption: R`Dengan $a=2$ kedua potongan bertemu di titik $(1,4)$.` },
        langkah: [
          [R`\lim_{x\to1^{-}}f(x)=2(1)+a=2+a`, R`Dari kiri berlaku $2x+a$.`],
          [R`\lim_{x\to1^{+}}f(x)=f(1)=1^{2}+3=4`, R`Dari kanan (dan di titik) berlaku $x^2+3$.`],
          [R`2+a=4`, 'Samakan limit kiri dan kanan agar kontinu.'],
          [R`a=2`, 'Selesaikan.'],
        ],
        hasil: R`$a=2$.`,
        cek: () => 2 + 2 === 4 },
    ],
    jebakan: [
      [R`Menganggap fungsi kontinu hanya karena $f(c)$ ada`, R`Harus juga limitnya ada dan sama dengan $f(c)$.`],
      [R`Hanya menyamakan nilai di titik, tanpa memeriksa limit kiri dan kanan`, R`Untuk sepotong-sepotong, samakan **limit kiri**, **limit kanan**, dan **nilai fungsi**.`],
      [R`Kontinu berarti halus (terdiferensialkan)`, R`$|x|$ kontinu di 0 tetapi punya sudut, sehingga tidak terdiferensialkan.`],
    ],
    pra: ['lim-substitusi', 'lim-satu-sisi'], lanjut: ['lim-ivt', 'tur-definisi', 'apl-mvt'],
  });

  // ---------------------------------------------------------------- 9
  M('lim-satu-sisi', {
    intuisi: R`Kamu bisa mendekati titik $c$ dari **kiri** ($x<c$, ditulis $x\to c^{-}$) atau dari **kanan** ($x>c$, ditulis $x\to c^{+}$). Kalau kedua arah menuju angka yang sama, limit dua sisinya ada. Kalau berbeda (loncatan), limit biasa **tidak ada**, meskipun masing-masing limit sepihak ada. Ini seperti dua pendaki yang naik dari dua sisi gunung: kalau mereka bertemu di puncak yang sama, ada satu tinggi; kalau tidak, tidak ada.`,
    konteks: R`Dipakai untuk fungsi sepotong-sepotong, nilai mutlak, fungsi bilangan bulat terbesar, dan titik di ujung daerah asal (akar, logaritma).`,
    rumus: [
      [R`\lim_{x\to c}f(x)=L\iff\lim_{x\to c^{-}}f(x)=\lim_{x\to c^{+}}f(x)=L`, 'Syarat ada-tidaknya limit.'],
      [R`\lim_{x\to c^{-}}f\neq\lim_{x\to c^{+}}f\ \Rightarrow\ \lim_{x\to c}f\ \text{tidak ada}`, 'Loncatan.'],
      [R`\frac{|x-c|}{x-c}=\begin{cases}1&x>c\\-1&x<c\end{cases}`, 'Tanda nilai mutlak.'],
      [R`\lim_{x\to c^{\pm}}\frac{1}{(x-c)}=\pm\infty`, 'Asimtot tegak bisa berbeda tanda di dua sisi.'],
      [R`\lfloor x\rfloor:\ \lim_{x\to n^{-}}=n-1,\ \lim_{x\to n^{+}}=n`, R`Fungsi tangga: loncat di setiap bilangan bulat $n$.`],
    ],
    contoh: [
      { judul: 'Limit ada, nilai berbeda (pemanasan)', soal: R`Diberikan $f(x)=x+1$ untuk $x<2$, $f(2)=1$, dan $f(x)=(x-2)^{2}+3$ untuk $x>2$. Hitung limit kiri, limit kanan, dan $\lim_{x\to2}f(x)$.`,
        grafik: { xmin: -1, xmax: 5, ymin: 0, ymax: 8, curves: [{ f: (x) => (x < 2 ? x + 1 : NaN), label: 'x + 1' }, { f: (x) => (x > 2 ? (x - 2) ** 2 + 3 : NaN), label: '(x − 2)² + 3' }], points: [{ x: 2, y: 3, label: 'limit = 3' }, { x: 2, y: 1, label: 'f(2) = 1' }], caption: R`Kedua potongan menuju tinggi 3, tetapi nilai fungsi di titik itu 1.`},
        langkah: [
          [R`\lim_{x\to2^{-}}f=\lim(x+1)=3`, 'Dari kiri berlaku potongan pertama.'],
          [R`\lim_{x\to2^{+}}f=\lim\bigl[(x-2)^{2}+3\bigr]=0+3=3`, 'Dari kanan berlaku potongan kedua.'],
          [R`3=3\ \Rightarrow\ \lim_{x\to2}f(x)=3`, 'Limit kiri sama dengan limit kanan, sehingga limit dua sisi ada.'],
          [R`f(2)=1\neq3`, 'Nilai di titik berbeda: fungsi tidak kontinu di sana, tetapi limitnya ada.'],
        ],
        hasil: R`Kiri $3$, kanan $3$, limit $=3$ (padahal $f(2)=1$).`,
        cek: () => near(2 - 1e-7 + 1, 3) && near((1e-7) ** 2 + 3, 3) },
      { judul: 'Nilai mutlak dan loncatan', soal: R`Tentukan $\displaystyle\lim_{x\to2}\frac{|x-2|}{x-2}$.`,
        grafik: { xmin: -1, xmax: 5, ymin: -2, ymax: 2, curves: [{ f: hole((x) => Math.abs(x - 2) / (x - 2), 2), label: '|x − 2| / (x − 2)' }], points: [{ x: 2, y: 1, label: 'kanan = 1' }, { x: 2, y: -1, label: 'kiri = −1' }], caption: R`Dua tingkat datar: $-1$ di kiri dan $1$ di kanan; tidak ada satu angka yang didekati.` },
        langkah: [
          [R`x\to2^{+}:\ x-2>0\Rightarrow\frac{|x-2|}{x-2}=1`, 'Dari kanan penyebut positif, mutlak tidak mengubah.'],
          [R`x\to2^{-}:\ x-2<0\Rightarrow\frac{|x-2|}{x-2}=\frac{-(x-2)}{x-2}=-1`, 'Dari kiri mutlak membalik tanda.'],
          [R`1\neq-1`, 'Limit kiri dan kanan berbeda.'],
        ],
        hasil: R`Limit **tidak ada** (kiri $=-1$, kanan $=1$).`,
        cek: () => Math.abs(2.0000001 - 2) / (2.0000001 - 2) > 0 && Math.abs(1.9999999 - 2) / (1.9999999 - 2) < 0 },
    ],
    jebakan: [
      [R`Limit tidak ada karena $f(c)$ tidak ada`, R`Limit hanya bergantung pada kiri dan kanan. Pada contoh pertama $f(2)$ ada tetapi berbeda, dan limitnya tetap ada.`],
      [R`Memilih salah satu sisi saja`, R`Periksa **kedua** sisi; satu sisi tidak cukup.`],
      [R`$\lim\dfrac{|x|}{x}=1$`, R`Dari kanan $1$, dari kiri $-1$. Limit tidak ada.`],
    ],
    pra: ['lim-substitusi'], lanjut: ['lim-kontinu', 'int-mutlak'],
  });

  // ---------------------------------------------------------------- 10
  M('lim-apit', {
    intuisi: R`Kalau fungsimu terjepit di antara dua fungsi lain yang menuju angka yang sama, fungsimu tidak punya pilihan lain selain menuju angka itu juga, seperti orang yang berjalan di lorong sempit yang ujungnya mengecil. Teorema apit dipakai ketika fungsinya sendiri terlalu liar (misalnya bergoyang tak berhingga cepat), tetapi **besar goyangannya** bisa dibatasi.`,
    konteks: R`Dipakai untuk limit yang memuat $\sin\frac1x$, $\cos\frac1x$, atau $\sin x$ di tak hingga, di mana substitusi dan L'Hôpital tidak berguna.`,
    rumus: [
      [R`g(x)\le f(x)\le h(x)\ \ \text{dan}\ \ \lim g=\lim h=L\ \Rightarrow\ \lim f=L`, 'Teorema apit.'],
      [R`-1\le\sin\theta\le1,\qquad-1\le\cos\theta\le1`, 'Batas paling sering dipakai.'],
      [R`|f(x)|\le h(x),\ h\to0\ \Rightarrow\ f\to0`, 'Bentuk nilai mutlak.'],
      [R`\lim_{x\to0}x^{p}\sin\frac1x=0\ \ (p>0)`, R`Faktor kecil mengalahkan goyangan terbatas.`],
      [R`\lim_{x\to\infty}\frac{\sin x}{x}=0`, 'Pembilang terbatas, penyebut membesar.'],
    ],
    contoh: [
      { judul: 'Goyangan di dekat nol (pemanasan)', soal: R`Hitung $\displaystyle\lim_{x\to0}x^{2}\sin\frac1x$.`,
        grafik: { xmin: -0.6, xmax: 0.6, ymin: -0.4, ymax: 0.4, curves: [{ f: hole((x) => x * x * Math.sin(1 / x), 0), label: 'x² sin(1/x)' }, { f: (x) => x * x, label: 'x²' }, { f: (x) => -x * x, label: '−x²' }], caption: R`Kurva bergoyang tetapi terjepit di antara $-x^2$ dan $x^2$, yang keduanya menuju 0.` },
        langkah: [
          [R`-1\le\sin\frac1x\le1`, R`Sinus selalu di antara $-1$ dan 1 (untuk $x\neq0$).`],
          [R`-x^{2}\le x^{2}\sin\frac1x\le x^{2}`, R`Kalikan semua sisi dengan $x^2\ge0$; arah pertidaksamaan tidak berubah.`],
          [R`\lim_{x\to0}(-x^{2})=0=\lim_{x\to0}x^{2}`, 'Kedua penjepit menuju 0.'],
          [R`\lim_{x\to0}x^{2}\sin\frac1x=0`, 'Teorema apit.'],
        ],
        hasil: R`$0$.`,
        cek: () => { let ok = true; for (const x of [1e-2, 1e-3, 1e-4, 3.3e-4]) ok = ok && Math.abs(x * x * Math.sin(1 / x)) <= x * x + 1e-15; return ok; } },
      { judul: 'Di tak hingga', soal: R`Hitung $\displaystyle\lim_{x\to\infty}\frac{\sin x}{x}$.`,
        grafik: { xmin: 1, xmax: 40, ymin: -1, ymax: 1, curves: [{ f: (x) => Math.sin(x) / x, label: 'sin x / x' }, { f: (x) => 1 / x, label: '1/x' }, { f: (x) => -1 / x, label: '−1/x' }], caption: R`Gelombang mengecil di dalam selubung $\pm\frac1x$.` },
        langkah: [
          [R`-1\le\sin x\le1`, 'Batas sinus.'],
          [R`-\frac1x\le\frac{\sin x}{x}\le\frac1x\ \ (x>0)`, R`Bagi semua sisi dengan $x>0$.`],
          [R`\lim_{x\to\infty}\Bigl(-\frac1x\Bigr)=0=\lim_{x\to\infty}\frac1x`, 'Kedua penjepit menuju 0.'],
          [R`\lim_{x\to\infty}\frac{\sin x}{x}=0`, 'Teorema apit.'],
        ],
        hasil: R`$0$.`,
        cek: () => Math.abs(Math.sin(1e6) / 1e6) < 1e-5 },
    ],
    jebakan: [
      [R`$\lim_{x\to\infty}\dfrac{\sin x}{x}=1$ (menyamakan dengan $\frac{\sin x}{x}$ di nol)`, R`Limit dasar $\frac{\sin x}{x}\to1$ hanya untuk $x\to0$. Di tak hingga hasilnya 0.`],
      [R`$\sin\frac1x\to\sin\infty$, jadi "tidak ada" untuk seluruh ekspresi`, R`Yang tidak ada hanya $\sin\frac1x$ sendiri. Bila dikalikan faktor yang menuju 0, hasilnya 0.`],
      [R`Lupa membalik pertidaksamaan saat mengalikan bilangan negatif`, R`Kalikan dengan faktor positif ($x^2$), atau balik arahnya bila negatif.`],
    ],
    pra: ['lim-trig', 'lim-tak-hingga'], lanjut: ['der-uji', 'int-tak-wajar'],
  });

  // ---------------------------------------------------------------- 11
  M('lim-asimtot', {
    intuisi: R`Asimtot adalah garis yang **didekati terus** oleh kurva tetapi (umumnya) tidak disentuh, seperti rel yang diikuti kereta dari kejauhan. Ada tiga jenis: **tegak** ($x=a$, kurva meledak ke $\pm\infty$ mendekati $x=a$), **datar** ($y=L$, kurva mendatar untuk $x$ sangat besar), dan **miring** ($y=mx+b$, bila derajat pembilang lebih tinggi satu dari penyebut). Semuanya ditemukan dengan limit.`,
    konteks: R`Dipakai untuk membuat sketsa grafik fungsi rasional, memeriksa perilaku di ujung, dan memahami model yang jenuh.`,
    rumus: [
      [R`x=a\ \text{asimtot tegak bila}\ \lim_{x\to a^{\pm}}f(x)=\pm\infty`, R`Biasanya pada akar penyebut yang **bukan** akar pembilang.`],
      [R`y=L\ \text{asimtot datar bila}\ \lim_{x\to\pm\infty}f(x)=L`, 'Bisa ada dua (kiri dan kanan berbeda).'],
      [R`m=\lim_{x\to\infty}\frac{f(x)}{x},\qquad b=\lim_{x\to\infty}\bigl[f(x)-mx\bigr]`, R`Asimtot miring $y=mx+b$ (dengan $m\neq0$ dan keduanya berhingga).`],
      [R`f=\frac{P}{Q},\ \deg P=\deg Q+1\Rightarrow\text{pembagian polinom memberi asimtot miring}`, R`Hasil bagi (tanpa sisa) adalah persamaan asimtot.`],
      [R`\text{akar sama di }P\text{ dan }Q\Rightarrow\text{lubang, bukan asimtot}`, 'Faktor yang bisa dicoret.'],
    ],
    contoh: [
      { judul: 'Asimtot tegak dan datar (pemanasan)', soal: R`Tentukan semua asimtot $f(x)=\dfrac{2x^{2}+3x-2}{x^{2}-x-2}$.`,
        grafik: { xmin: -7, xmax: 8, ymin: -10, ymax: 12, curves: [{ f: (x) => (2 * x * x + 3 * x - 2) / (x * x - x - 2), label: 'f(x)' }], hlines: [{ y: 2, label: 'y = 2' }], vlines: [{ x: 2, label: 'x = 2' }, { x: -1, label: 'x = −1' }], caption: R`Dua asimtot tegak dan satu asimtot datar.` },
        langkah: [
          [R`f(x)=\frac{(2x-1)(x+2)}{(x-2)(x+1)}`, 'Faktorkan pembilang dan penyebut untuk melihat faktor sama.'],
          [R`\text{tidak ada faktor sama}\ \Rightarrow\ x=2\ \text{dan}\ x=-1\ \text{asimtot tegak}`, 'Penyebut nol, pembilang tidak nol.'],
          [R`\lim_{x\to\pm\infty}\frac{2x^{2}+\cdots}{x^{2}+\cdots}=2`, 'Derajat sama: rasio koefisien utama.'],
          [R`y=2\ \text{asimtot datar}`, 'Kesimpulan.'],
        ],
        hasil: R`Asimtot tegak $x=2$ dan $x=-1$; asimtot datar $y=2$.`,
        cek: () => { const f = (x) => (2 * x * x + 3 * x - 2) / (x * x - x - 2); return near(f(1e7), 2) && Math.abs(f(2.0001)) > 1e3 && Math.abs(f(-1.0001)) > 1e3; } },
      { judul: 'Asimtot miring (jebakan ujian)', soal: R`Tentukan semua asimtot $f(x)=\dfrac{x^{2}+1}{x-1}$.`,
        grafik: { xmin: -6, xmax: 8, ymin: -10, ymax: 12, curves: [{ f: (x) => (x * x + 1) / (x - 1), label: 'f(x)' }, { f: (x) => x + 1, label: 'y = x + 1' }], vlines: [{ x: 1, label: 'x = 1' }], caption: R`Kurva menempel pada garis miring $y=x+1$ di ujung-ujungnya.` },
        langkah: [
          [R`x=1\ \text{membuat penyebut nol, pembilang }2\neq0`, R`Asimtot tegak $x=1$.`],
          [R`\deg P=2=\deg Q+1\ \Rightarrow\ \text{tidak ada asimtot datar, ada miring}`, 'Derajat pembilang lebih tinggi satu.'],
          [R`\frac{x^{2}+1}{x-1}=x+1+\frac{2}{x-1}`, R`Bagi polinom: $x^2+1=(x-1)(x+1)+2$.`],
          [R`\frac{2}{x-1}\to0\ \Rightarrow\ y=x+1`, 'Sisa menghilang di tak hingga, jadi hasil bagi adalah asimtot miring.'],
        ],
        hasil: R`Asimtot tegak $x=1$; asimtot miring $y=x+1$; tidak ada asimtot datar.`,
        cek: () => { const f = (x) => (x * x + 1) / (x - 1); return near(f(1e7) - (1e7 + 1), 0, 1e-3) && near(f(-1e7) - (-1e7 + 1), 0, 1e-3); } },
    ],
    jebakan: [
      [R`Setiap akar penyebut adalah asimtot tegak`, R`Bila faktornya juga ada di pembilang (dan tercoret), hasilnya hanya lubang.`],
      [R`Asimtot tidak boleh dipotong kurva`, R`Kurva boleh memotong asimtot datar atau miring di tengah; yang dijaga adalah perilaku di ujung.`],
      [R`Lupa memeriksa pembagian polinom untuk asimtot miring`, R`Hasil bagi $x+1$ (bukan hanya koefisien utama) adalah persamaan garisnya.`],
    ],
    pra: ['lim-tak-hingga', 'lim-faktor'], lanjut: ['apl-belok', 'apl-ekstrem'],
  });

  // ---------------------------------------------------------------- 12
  M('lim-ivt', {
    intuisi: R`Kalau pagi hari suhumu $15^\circ$ dan sore $30^\circ$, suhu tidak melompat: pada suatu saat suhu tepat $20^\circ$. Itulah **Teorema Nilai Antara**: fungsi kontinu pada $[a,b]$ menyentuh *setiap* nilai di antara $f(a)$ dan $f(b)$. Akibat yang paling berguna: kalau $f(a)$ dan $f(b)$ **berlawanan tanda**, pasti ada akar di antaranya (grafik harus melintasi sumbu-$x$). Teorema ini menjamin akarnya ada; **mencarinya** bisa dengan membelah dua selang berulang kali.`,
    konteks: R`Dipakai untuk membuktikan adanya akar persamaan yang tak bisa diselesaikan aljabar, dan sebagai dasar metode bagi-dua serta metode Newton.`,
    rumus: [
      [R`f\ \text{kontinu pada }[a,b],\ N\ \text{di antara }f(a)\text{ dan }f(b)\Rightarrow\exists c\in(a,b):\ f(c)=N`, 'Teorema Nilai Antara.'],
      [R`f(a)\,f(b)<0\ \Rightarrow\ \exists c\in(a,b):\ f(c)=0`, 'Akibat: teorema akar.'],
      [R`m=\frac{a+b}{2}:\ \text{pilih setengah selang dengan tanda berlawanan}`, R`Metode bagi-dua; tiap langkah mengecilkan selang separuh.`],
      [R`\text{persamaan }g(x)=h(x)\iff f(x)=g(x)-h(x)=0`, 'Ubah persamaan menjadi pencarian akar.'],
      [R`\text{wajib kontinu}`, R`Fungsi seperti $\frac1x$ berganti tanda dari $-1$ ke $1$ tanpa akar, karena putus di 0.`],
    ],
    contoh: [
      { judul: 'Membuktikan akar ada (pemanasan)', soal: R`Buktikan $x^{3}+x-1=0$ memiliki akar di $(0,1)$, lalu persempit selangnya satu langkah.`,
        grafik: { xmin: -0.5, xmax: 1.5, ymin: -2, ymax: 3, curves: [{ f: (x) => x ** 3 + x - 1, label: 'f(x)' }], points: [{ x: 0, y: -1, label: 'f(0) = −1' }, { x: 1, y: 1, label: 'f(1) = 1' }, { x: 0.6823, y: 0, label: 'akar ≈ 0,682' }], hlines: [{ y: 0, label: 'y = 0' }], caption: R`Kurva melintasi sumbu-$x$ di antara $x=0$ dan $x=1$.` },
        langkah: [
          [R`f(x)=x^{3}+x-1\ \text{polinom, jadi kontinu di }[0,1]`, 'Syarat teorema terpenuhi.'],
          [R`f(0)=-1<0,\qquad f(1)=1+1-1=1>0`, 'Tanda berlawanan di ujung selang.'],
          [R`\exists c\in(0,1):\ f(c)=0`, 'Teorema Nilai Antara menjamin akar.'],
          [R`f(0{,}5)=0{,}125+0{,}5-1=-0{,}375<0`, R`Titik tengah negatif, sama tanda dengan $f(0)$.`],
          [R`c\in(0{,}5;\,1)`, 'Akar berada di setengah selang kanan.'],
        ],
        hasil: R`Akar ada di $(0,1)$, dan lebih tepatnya di $(0{,}5;\,1)$.`,
        cek: () => { const f = (x) => x ** 3 + x - 1; let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return f(0) * f(1) < 0 && f(0.5) < 0 && near(a, 0.6823278, 1e-5); } },
      { judul: 'Persamaan dua fungsi', soal: R`Tunjukkan bahwa $\cos x=x$ mempunyai penyelesaian di $[0,1]$.`,
        grafik: { xmin: -0.3, xmax: 1.5, ymin: -0.5, ymax: 1.4, curves: [{ f: Math.cos, label: 'y = cos x' }, { f: (x) => x, label: 'y = x' }], points: [{ x: 0.7391, y: 0.7391, label: 'perpotongan ≈ 0,739' }], caption: R`Kedua kurva berpotongan sekali di $[0,1]$.` },
        langkah: [
          [R`g(x)=\cos x-x`, 'Pindahkan semuanya ke satu ruas; kini mencari $g(x)=0$.'],
          [R`g\ \text{kontinu (selisih dua fungsi kontinu)}`, 'Syarat teorema.'],
          [R`g(0)=\cos0-0=1>0,\qquad g(1)=\cos1-1\approx-0{,}460<0`, 'Gunakan radian: $\\cos1\\approx0{,}540$.'],
          [R`\exists c\in(0,1):\ g(c)=0\iff\cos c=c`, 'Berlawanan tanda, jadi akar ada.'],
        ],
        hasil: R`Ada penyelesaian $c\in(0,1)$ (numerik: $c\approx0{,}739$).`,
        cek: () => { const g = (x) => Math.cos(x) - x; let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; } return g(0) > 0 && g(1) < 0 && near(a, 0.7390851, 1e-5); } },
    ],
    jebakan: [
      [R`Memakai teorema tanpa memeriksa kontinuitas`, R`$f(x)=\frac1x$ bernilai $-1$ di $x=-1$ dan $1$ di $x=1$, tetapi tidak ada akar. Fungsi putus di 0.`],
      [R`Tanda sama berarti tidak ada akar`, R`Tanda sama tidak menjamin apa pun: bisa ada dua akar (kurva masuk lalu keluar), atau tidak ada.`],
      [R`Teorema memberi nilai akarnya`, R`Teorema hanya menjamin keberadaan. Nilainya dicari dengan bagi-dua atau Newton.`],
    ],
    pra: ['lim-kontinu'], lanjut: ['apl-newton', 'apl-mvt'],
  });
})();

;
