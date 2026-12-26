/* gen_zmateri1.js */
/* gen_zmateri1.js: materi lengkap (5 bagian) tahap 1a: bab Turunan, topik 1-8. Memakai KC.M (pembantu) yang didefinisikan di sini. */
(function () {
  const KC = globalThis.KC, R = String.raw;
  const nd = (f, x) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
  const near = (a, b, tol = 1e-4) => Math.abs(a - b) < tol * Math.max(1, Math.abs(b));
  KC.M = (id, d) => {
    const t = KC.topicById[id]; if (!t) throw new Error('materi lengkap: topik tak dikenal ' + id);
    t.materi.v2 = d;
  };
  KC.mnd = nd; KC.mnear = near;
  // grafik kurva + garis singgung di x0; fp (turunan yang diklaim) diperiksa numerik saat dimuat
  KC.TG = (f, fp, x0, xmin, xmax, o = {}) => {
    if (!near(nd(f, x0), fp(x0), 1e-4)) throw new Error('TG: turunan klaim tidak cocok di ' + x0);
    return { xmin, xmax, ymin: o.ymin, ymax: o.ymax, curves: [{ f, label: o.fl || 'kurva f' }, { f: (x) => f(x0) + fp(x0) * (x - x0), label: o.tl || 'garis singgung' }], points: [{ x: x0, y: f(x0), label: o.pl }], caption: o.cap };
  };
  const TG = KC.TG, M = KC.M;

  // ---------------------------------------------------------------- 1
  M('tur-pangkat', {
    intuisi: R`Turunan adalah **laju perubahan sesaat**, seperti angka di speedometer: bukan kecepatan rata-rata satu perjalanan, melainkan kecepatan tepat pada detik ini. Di grafik, turunan adalah **kemiringan garis singgung** di satu titik. Aturan pangkat adalah jalan pintas untuk fungsi seperti $x^2$ atau $x^5$: makin besar pangkatnya, kurva makin curam, jadi masuk akal kalau pangkat lama "turun" menjadi pengali kemiringan, sedangkan pangkatnya sendiri berkurang satu.`,
    konteks: R`Dipakai hampir di setiap soal turunan polinom, akar, dan pecahan sederhana. Jika soalnya berisi $\sqrt{x}$, $\frac1{x^3}$, atau $\sqrt[3]{x^2}$, ubah dulu ke bentuk pangkat $x^{n}$, baru turunkan. Aturan ini juga bahan dasar semua aturan turunan lain.`,
    rumus: [
      [R`\frac{d}{dx}\,c=0`, R`$c$ konstanta apa pun. Grafik datar tidak punya kemiringan.`],
      [R`\frac{d}{dx}\,x^{n}=n\,x^{\,n-1}`, R`$n$ bilangan real mana pun (positif, negatif, pecahan). Untuk $n<1$, turunan hanya ada di titik yang $x^{n-1}$ terdefinisi, misalnya $x>0$ untuk $\sqrt{x}$.`],
      [R`\frac{d}{dx}\bigl[c\,f(x)\bigr]=c\,f'(x)`, R`Konstanta pengali boleh "dikeluarkan".`],
      [R`\frac{d}{dx}\bigl[f(x)\pm g(x)\bigr]=f'(x)\pm g'(x)`, R`Turunan jumlah atau selisih = jumlah atau selisih turunan, suku demi suku.`],
      [R`\sqrt[m]{x^{k}}=x^{k/m},\qquad \frac1{x^{n}}=x^{-n}`, R`Ubah akar dan pecahan ke bentuk pangkat sebelum diturunkan.`],
      [R`\frac{d}{dx}\sqrt{x}=\frac{1}{2\sqrt{x}}\;(x>0),\qquad \frac{d}{dx}\frac1x=-\frac1{x^{2}}\;(x\neq0)`, R`Dua kasus yang paling sering muncul.`],
      [R`f'(x)=\frac{dy}{dx}=D_x f`, R`Tiga notasi yang artinya sama: notasi Lagrange, Leibniz, dan operator.`],
    ],
    contoh: [
      { judul: 'Polinom (pemanasan)', soal: R`Diketahui $f(x)=x^{3}-6x^{2}+5$. Tentukan $f'(x)$ dan kemiringan kurva di $x=2$.`,
        grafik: TG((x) => x ** 3 - 6 * x * x + 5, (x) => 3 * x * x - 12 * x, 2, -1, 5, { ymin: -22, ymax: 10, pl: '(2, −11)', cap: R`Di $x=2$ kurva sedang menurun dengan kemiringan $-12$.` }),
        langkah: [
          [R`f(x)=x^{3}-6x^{2}+5`, 'Diketahui fungsinya.'],
          [R`f'(x)=\frac{d}{dx}x^{3}-6\frac{d}{dx}x^{2}+\frac{d}{dx}5`, 'Turunkan suku demi suku; angka pengali (−6) dikeluarkan.'],
          [R`f'(x)=3x^{2}-6(2x)+0`, 'Pangkat turun jadi pengali: $x^3\\to3x^2$, $x^2\\to2x$. Konstanta 5 menjadi 0.'],
          [R`f'(x)=3x^{2}-12x`, 'Sederhanakan: $6\\times2=12$.'],
          [R`f'(2)=3(2)^{2}-12(2)=12-24=-12`, 'Substitusi $x=2$. Hati-hati: $(2)^2=4$, bukan 2.'],
        ],
        hasil: R`$f'(x)=3x^{2}-12x$ dan $f'(2)=-12$ (kurva menurun curam di titik itu).`,
        cek: () => near(nd((x) => x ** 3 - 6 * x * x + 5, 2), -12) },
      { judul: 'Akar dan pecahan (jebakan ujian)', soal: R`Tentukan $f'(1)$ untuk $f(x)=\dfrac{4}{\sqrt{x}}-\dfrac{3}{x^{2}}+2\sqrt[3]{x}$.`,
        grafik: TG((x) => 4 / Math.sqrt(x) - 3 / (x * x) + 2 * Math.cbrt(x), (x) => -2 * x ** -1.5 + 6 * x ** -3 + (2 / 3) * x ** (-2 / 3), 1, 0.4, 3, { ymin: -4, ymax: 8, pl: '(1, 3)', cap: R`Di $x=1$ kurva naik dengan kemiringan $\frac{14}{3}\approx4{,}67$.` }),
        langkah: [
          [R`f(x)=4x^{-1/2}-3x^{-2}+2x^{1/3}`, R`Ubah ke pangkat: $\frac1{\sqrt x}=x^{-1/2}$, $\frac1{x^2}=x^{-2}$, $\sqrt[3]{x}=x^{1/3}$.`],
          [R`f'(x)=4\left(-\tfrac12\right)x^{-3/2}-3(-2)x^{-3}+2\left(\tfrac13\right)x^{-2/3}`, R`Pangkat jadi pengali, lalu pangkat dikurangi 1: $-\tfrac12-1=-\tfrac32$, $-2-1=-3$, $\tfrac13-1=-\tfrac23$.`],
          [R`f'(x)=-2x^{-3/2}+6x^{-3}+\tfrac23x^{-2/3}`, R`Kalikan koefisien: $4\cdot(-\tfrac12)=-2$, $-3\cdot(-2)=+6$, $2\cdot\tfrac13=\tfrac23$.`],
          [R`f'(1)=-2(1)+6(1)+\tfrac23(1)`, R`Berapa pun pangkatnya, $1^{p}=1$, jadi substitusi $x=1$ sangat mudah.`],
          [R`f'(1)=4+\tfrac23=\tfrac{14}{3}`, R`Jumlahkan: $-2+6=4$, lalu $4+\tfrac23=\tfrac{12}{3}+\tfrac23$.`],
        ],
        hasil: R`$f'(1)=\dfrac{14}{3}$.`,
        cek: () => near(nd((x) => 4 / Math.sqrt(x) - 3 / (x * x) + 2 * Math.cbrt(x), 1), 14 / 3) },
    ],
    jebakan: [
      [R`$\dfrac{d}{dx}x^{3}=3x^{3}$ (pangkat lupa dikurangi)`, R`$\dfrac{d}{dx}x^{3}=3x^{2}$. Pangkat baru selalu $n-1$.`],
      [R`$\dfrac{d}{dx}\,5=5$ atau $\dfrac{d}{dx}\,\pi=1$`, R`Konstanta (termasuk $\pi$, $e$, $\sqrt2$) menghasilkan $0$.`],
      [R`$\dfrac{d}{dx}\dfrac{1}{x^{2}}=\dfrac1{2x}$`, R`Tulis $x^{-2}$, turunannya $-2x^{-3}=-\dfrac{2}{x^{3}}$.`],
    ],
    pra: ['lim-substitusi', 'tur-definisi'], lanjut: ['tur-hasilkali', 'tur-rantai', 'tur-singgung'],
  });

  // ---------------------------------------------------------------- 2
  M('tur-hasilkali', {
    intuisi: R`Bayangkan persegi panjang dengan panjang $u$ dan lebar $v$ yang sama-sama sedang membesar. Luas $uv$ bertambah dari **dua** strip tipis: satu karena panjang bertambah (lebar $\times$ pertambahan panjang), satu lagi karena lebar bertambah (panjang $\times$ pertambahan lebar). Itulah dua suku pada aturan hasil kali. Karena itu turunan $uv$ **bukan** sekadar $u'v'$.`,
    konteks: R`Dipakai ketika dua faktor sama-sama memuat $x$ dan belum bisa dikalikan habis dengan mudah, misalnya $x^{3}\ln x$, $x e^{x}$, atau $(x^{2}+1)\sin x$. Kalau faktornya polinom sederhana, kamu boleh juga mengalikannya dulu lalu memakai aturan pangkat.`,
    rumus: [
      [R`(u\,v)'=u'\,v+u\,v'`, R`$u(x)$ dan $v(x)$ keduanya terdiferensialkan di titik itu. "Turunan pertama kali kedua, ditambah pertama kali turunan kedua".`],
      [R`(u\,v\,w)'=u'vw+uv'w+uvw'`, 'Tiga faktor: turunkan satu faktor bergantian, faktor lain tetap.'],
      [R`(u^{2})'=2\,u\,u'`, R`Kasus khusus $u=v$. Sama dengan aturan rantai.`],
      [R`(c\,u)'=c\,u'`, R`Jika salah satu faktor konstanta, tidak perlu aturan hasil kali.`],
      [R`(uv)''=u''v+2u'v'+uv''`, 'Turunan kedua hasil kali (bentuk Leibniz untuk $n=2$).'],
    ],
    contoh: [
      { judul: 'Dua faktor polinom (pemanasan)', soal: R`Tentukan $f'(1)$ untuk $f(x)=x^{2}(3x+1)$.`,
        grafik: TG((x) => x * x * (3 * x + 1), (x) => 9 * x * x + 2 * x, 1, -1, 2, { ymin: -4, ymax: 14, pl: '(1, 4)', cap: R`Garis singgung di $x=1$ berkemiringan $11$.` }),
        langkah: [
          [R`u=x^{2},\quad v=3x+1`, 'Pilih dua faktor.'],
          [R`u'=2x,\quad v'=3`, 'Turunkan masing-masing.'],
          [R`f'(x)=u'v+uv'=2x(3x+1)+x^{2}\cdot3`, 'Pasang ke rumus.'],
          [R`f'(x)=6x^{2}+2x+3x^{2}=9x^{2}+2x`, 'Kalikan masuk ($2x\\cdot3x=6x^2$), lalu gabungkan suku sejenis $6x^2+3x^2$.'],
          [R`f'(1)=9+2=11`, 'Substitusi $x=1$.'],
          [R`\text{Cek: } f=3x^{3}+x^{2}\Rightarrow f'=9x^{2}+2x`, 'Kalau dikalikan dulu, hasilnya sama. Ini cara memeriksa jawabanmu.'],
        ],
        hasil: R`$f'(x)=9x^{2}+2x$ sehingga $f'(1)=11$.`,
        cek: () => near(nd((x) => x * x * (3 * x + 1), 1), 11) },
      { judul: 'Pangkat dikali logaritma', soal: R`Tentukan $f'(e)$ untuk $f(x)=x^{3}\ln x$ (untuk $x>0$).`,
        grafik: TG((x) => x ** 3 * Math.log(x), (x) => 3 * x * x * Math.log(x) + x * x, Math.E, 0.2, 3, { ymin: -3, ymax: 30, pl: '(e, e³)', cap: R`Di $x=e$ kemiringannya $4e^{2}\approx29{,}6$.` }),
        langkah: [
          [R`u=x^{3},\quad v=\ln x`, R`Faktor pertama pangkat, faktor kedua logaritma natural.`],
          [R`u'=3x^{2},\quad v'=\dfrac1x`, R`Rumus dasar: $(\ln x)'=\frac1x$.`],
          [R`f'(x)=3x^{2}\ln x+x^{3}\cdot\dfrac1x`, "Pasang ke $u'v+uv'$."],
          [R`f'(x)=3x^{2}\ln x+x^{2}`, R`Sederhanakan $x^{3}\cdot\frac1x=x^{2}$ (kurangi pangkat).`],
          [R`f'(e)=3e^{2}(1)+e^{2}=4e^{2}`, R`Di $x=e$ berlaku $\ln e=1$. Gabungkan: $3e^2+e^2=4e^2$.`],
        ],
        hasil: R`$f'(x)=3x^{2}\ln x+x^{2}$ dan $f'(e)=4e^{2}$.`,
        cek: () => near(nd((x) => x ** 3 * Math.log(x), Math.E), 4 * Math.E ** 2) },
    ],
    jebakan: [
      [R`$(uv)'=u'v'$ (menurunkan kedua faktor lalu mengalikan)`, R`$(uv)'=u'v+uv'$. Contoh: $(x\cdot x)'=2x$, bukan $1\cdot1=1$.`],
      [R`$(x^{2}\cdot x^{3})'=2x\cdot3x^{2}=6x^{3}$`, R`$(x^{2}\cdot x^{3})'=2x\cdot x^{3}+x^{2}\cdot3x^{2}=5x^{4}$. Cek: $x^{2}x^{3}=x^{5}$, turunannya $5x^{4}$.`],
      [R`Setelah dikali silang lupa menggabungkan suku sejenis, sehingga jawaban tampak berbeda dari kunci`, R`Selalu rapikan: kalikan masuk, gabungkan suku sejenis. Dua bentuk yang tampak berbeda sering sama.`],
    ],
    pra: ['tur-pangkat'], lanjut: ['tur-hasilbagi', 'tur-rantai', 'tur-implisit'],
  });

  // ---------------------------------------------------------------- 3
  M('tur-hasilbagi', {
    intuisi: R`Pecahan $\dfrac{u}{v}$ itu seperti kecepatan = jarak $\div$ waktu. Kalau pembilang $u$ naik, nilai pecahan ikut naik. Kalau penyebut $v$ naik, nilai pecahan justru turun. Karena itu rumusnya memuat **selisih** (bukan jumlah) dua efek yang berlawanan: efek pembilang $u'v$ dikurangi efek penyebut $uv'$, lalu semuanya dibagi $v^{2}$.`,
    konteks: R`Dipakai untuk fungsi rasional seperti $\dfrac{x}{x+1}$ atau $\dfrac{x^{2}-4}{x^{2}+1}$, dan untuk $\tan x=\dfrac{\sin x}{\cos x}$. Kalau penyebutnya hanya konstanta atau satu suku $x^{n}$, lebih cepat memecahnya jadi pangkat negatif.`,
    rumus: [
      [R`\left(\frac{u}{v}\right)'=\frac{u'v-u\,v'}{v^{2}}`, R`Syarat: $v(x)\neq0$. Hafalan: "turunan atas kali bawah, kurang atas kali turunan bawah, per bawah kuadrat". Urutan pengurangan tidak boleh tertukar.`],
      [R`\left(\frac{1}{v}\right)'=-\frac{v'}{v^{2}}`, R`Kasus khusus $u=1$ (karena $u'=0$).`],
      [R`\left(\frac{u}{c}\right)'=\frac{u'}{c}`, 'Penyebut konstanta: tidak perlu rumus hasil bagi.'],
      [R`\frac{d}{dx}\frac{a}{x^{n}}=-\frac{n\,a}{x^{n+1}}`, R`Jalan pintas dari $a x^{-n}$.`],
    ],
    contoh: [
      { judul: 'Pecahan sederhana (pemanasan)', soal: R`Tentukan $f'(1)$ untuk $f(x)=\dfrac{x}{x+1}$, lalu tuliskan garis singgungnya di $x=1$.`,
        grafik: TG((x) => x / (x + 1), (x) => 1 / ((x + 1) ** 2), 1, -0.6, 4, { ymin: -1.5, ymax: 1.5, pl: '(1, ½)', cap: R`Kurva memiliki asimtot tegak $x=-1$ dan asimtot datar $y=1$; kemiringan di $x=1$ adalah $\frac14$.` }),
        langkah: [
          [R`u=x,\; v=x+1,\; u'=1,\; v'=1`, 'Tentukan pembilang, penyebut, dan turunan keduanya.'],
          [R`f'(x)=\frac{u'v-uv'}{v^{2}}=\frac{1\cdot(x+1)-x\cdot1}{(x+1)^{2}}`, 'Pasang ke rumus. Perhatikan urutan: turunan atas dikali bawah dulu.'],
          [R`f'(x)=\frac{x+1-x}{(x+1)^{2}}=\frac{1}{(x+1)^{2}}`, 'Pembilang: $x+1-x=1$ (suku $x$ saling meniadakan).'],
          [R`f'(1)=\frac1{2^{2}}=\frac14,\qquad f(1)=\frac12`, 'Substitusi $x=1$ pada turunan dan pada fungsi.'],
          [R`y-\frac12=\frac14(x-1)\;\Rightarrow\; y=\frac14x+\frac14`, "Persamaan garis singgung $y-f(a)=f'(a)(x-a)$."],
        ],
        hasil: R`$f'(x)=\dfrac1{(x+1)^{2}}$, $f'(1)=\dfrac14$, garis singgung $y=\dfrac{x+1}{4}$.`,
        cek: () => near(nd((x) => x / (x + 1), 1), 0.25) },
      { judul: 'Pembilang dan penyebut kuadrat', soal: R`Tentukan $f'(2)$ untuk $f(x)=\dfrac{x^{2}-4}{x^{2}+1}$.`,
        grafik: TG((x) => (x * x - 4) / (x * x + 1), (x) => (10 * x) / (x * x + 1) ** 2, 2, -4, 4, { ymin: -5, ymax: 2, pl: '(2, 0)', cap: R`Kurva memotong sumbu-$x$ di $x=\pm2$ dan mendatar menuju $y=1$ untuk $|x|$ besar.` }),
        langkah: [
          [R`u=x^{2}-4,\; v=x^{2}+1,\; u'=2x,\; v'=2x`, 'Dua turunan sama-sama $2x$.'],
          [R`f'(x)=\frac{2x(x^{2}+1)-(x^{2}-4)(2x)}{(x^{2}+1)^{2}}`, 'Pasang ke rumus hasil bagi.'],
          [R`f'(x)=\frac{2x\left[(x^{2}+1)-(x^{2}-4)\right]}{(x^{2}+1)^{2}}`, 'Faktorkan $2x$ dari kedua suku pembilang agar lebih mudah disederhanakan.'],
          [R`f'(x)=\frac{2x\cdot5}{(x^{2}+1)^{2}}=\frac{10x}{(x^{2}+1)^{2}}`, 'Di dalam kurung: $x^2+1-x^2+4=5$ (tanda minus membagi ke $-4$ dan $x^2$).'],
          [R`f'(2)=\frac{20}{5^{2}}=\frac{20}{25}=\frac45`, 'Substitusi $x=2$: $x^2+1=5$, kuadratnya 25.'],
        ],
        hasil: R`$f'(2)=\dfrac45$.`,
        cek: () => near(nd((x) => (x * x - 4) / (x * x + 1), 2), 0.8) },
    ],
    jebakan: [
      [R`$\left(\dfrac{u}{v}\right)'=\dfrac{u'}{v'}$`, R`Tidak ada aturan seperti itu. Pakai $\dfrac{u'v-uv'}{v^{2}}$.`],
      [R`$\dfrac{uv'-u'v}{v^{2}}$ (urutan pengurangan terbalik, tanda jawaban jadi berlawanan)`, R`Pembilang selalu **turunan atas** $\times$ bawah, **dikurangi** atas $\times$ turunan bawah.`],
      [R`Lupa mengkuadratkan penyebut, atau mengkuadratkan hanya sebagian ($x^{2}+1^{2}$)`, R`Penyebut baru adalah seluruh $v$ dikuadratkan: $(x^{2}+1)^{2}$.`],
    ],
    pra: ['tur-hasilkali', 'tur-pangkat'], lanjut: ['tur-trig', 'apl-monoton', 'apl-ekstrem'],
  });

  // ---------------------------------------------------------------- 4
  M('tur-rantai', {
    intuisi: R`Bayangkan tiga roda gigi yang saling menggerakkan: A memutar B, B memutar C. Kecepatan C terhadap A adalah (kecepatan C terhadap B) $\times$ (kecepatan B terhadap A). Fungsi bersarang bekerja sama: $y$ bergantung pada $u$, dan $u$ bergantung pada $x$. Laju $y$ terhadap $x$ adalah perkalian kedua laju. Strategi praktis: **kerjakan kulit luar dulu, lalu kalikan dengan turunan isi di dalamnya**.`,
    konteks: R`Dipakai setiap kali ada fungsi di dalam fungsi: $(3x^2-1)^4$, $\sin(2x)$, $e^{x^2}$, $\ln(x^2+1)$, $\sqrt{1-x^2}$. Hampir semua soal turunan tingkat universitas memerlukannya, sering bersama aturan hasil kali atau hasil bagi.`,
    rumus: [
      [R`\frac{dy}{dx}=\frac{dy}{du}\cdot\frac{du}{dx}`, 'Bentuk Leibniz: $y=f(u)$, $u=g(x)$.'],
      [R`\bigl[f(g(x))\bigr]'=f'\bigl(g(x)\bigr)\cdot g'(x)`, 'Syarat: $g$ terdiferensialkan di $x$ dan $f$ terdiferensialkan di $g(x)$.'],
      [R`\bigl[u^{n}\bigr]'=n\,u^{\,n-1}\,u'`, 'Bentuk yang paling sering: pangkat dari suatu ekspresi.'],
      [R`\bigl[e^{u}\bigr]'=e^{u}u',\qquad \bigl[\ln u\bigr]'=\frac{u'}{u}\;(u>0)`, 'Eksponen dan logaritma natural.'],
      [R`\bigl[\sin u\bigr]'=u'\cos u,\qquad \bigl[\cos u\bigr]'=-u'\sin u`, 'Fungsi trigonometri dengan sudut berupa ekspresi.'],
      [R`\bigl[f(g(h(x)))\bigr]'=f'(g(h))\cdot g'(h)\cdot h'(x)`, 'Tiga lapis: tiga faktor, dari luar ke dalam.'],
    ],
    contoh: [
      { judul: 'Pangkat dari ekspresi (pemanasan)', soal: R`Tentukan $f'(2)$ untuk $f(x)=(x^{2}-3)^{3}$.`,
        grafik: TG((x) => (x * x - 3) ** 3, (x) => 6 * x * (x * x - 3) ** 2, 2, -2.5, 2.5, { ymin: -30, ymax: 25, pl: '(2, 1)', cap: R`Di $x=2$: $f=1$ dan kemiringan $12$.` }),
        langkah: [
          [R`u=x^{2}-3,\qquad y=u^{3}`, 'Pisahkan lapisan luar ($u^3$) dan lapisan dalam ($x^2-3$).'],
          [R`\frac{dy}{du}=3u^{2},\qquad \frac{du}{dx}=2x`, 'Turunkan masing-masing.'],
          [R`f'(x)=3u^{2}\cdot2x=6x\,(x^{2}-3)^{2}`, 'Kalikan, lalu kembalikan $u=x^2-3$.'],
          [R`f'(2)=6(2)\,(4-3)^{2}=12\cdot1=12`, 'Substitusi $x=2$: isi kurung $=1$, kuadratnya 1.'],
        ],
        hasil: R`$f'(x)=6x(x^{2}-3)^{2}$ sehingga $f'(2)=12$.`,
        cek: () => near(nd((x) => (x * x - 3) ** 3, 2), 12) },
      { judul: 'Tiga lapis (jebakan ujian)', soal: R`Tentukan $f'\!\left(\dfrac{\pi}{6}\right)$ untuk $f(x)=\sin^{3}(2x)$.`,
        grafik: TG((x) => Math.sin(2 * x) ** 3, (x) => 6 * Math.sin(2 * x) ** 2 * Math.cos(2 * x), Math.PI / 6, -0.2, 1.8, { ymin: -1.2, ymax: 1.2, pl: '(π/6, 0,65)', cap: R`Kemiringan di $x=\frac{\pi}{6}$ adalah $\frac94$.` }),
        langkah: [
          [R`f(x)=\bigl[\sin(2x)\bigr]^{3}`, R`$\sin^3(2x)$ berarti $(\sin 2x)^3$. Lapisan: pangkat 3, lalu $\sin$, lalu $2x$.`],
          [R`f'(x)=3\bigl[\sin 2x\bigr]^{2}\cdot\frac{d}{dx}\bigl[\sin 2x\bigr]`, 'Lapisan 1: turunkan pangkat 3, isi dibiarkan.'],
          [R`\frac{d}{dx}\sin 2x=\cos 2x\cdot\frac{d}{dx}(2x)=2\cos 2x`, 'Lapisan 2 dan 3: turunan $\\sin$ adalah $\\cos$, kalikan turunan sudutnya, yaitu 2.'],
          [R`f'(x)=6\sin^{2}(2x)\cos(2x)`, R`Gabungkan: $3\cdot2=6$.`],
          [R`x=\tfrac{\pi}{6}\Rightarrow 2x=\tfrac{\pi}{3},\;\sin\tfrac{\pi}{3}=\tfrac{\sqrt3}{2},\;\cos\tfrac{\pi}{3}=\tfrac12`, 'Nilai sudut istimewa.'],
          [R`f'\!\left(\tfrac{\pi}{6}\right)=6\cdot\tfrac34\cdot\tfrac12=\tfrac94`, R`$\left(\frac{\sqrt3}{2}\right)^2=\frac34$, lalu $6\cdot\frac34\cdot\frac12=\frac{18}{8}=\frac94$.`],
        ],
        hasil: R`$f'(x)=6\sin^{2}(2x)\cos(2x)$ dan $f'\!\left(\frac{\pi}{6}\right)=\dfrac94$.`,
        cek: () => near(nd((x) => Math.sin(2 * x) ** 3, Math.PI / 6), 9 / 4) },
    ],
    jebakan: [
      [R`$\dfrac{d}{dx}\sin 3x=\cos 3x$ (lupa turunan isi)`, R`$\dfrac{d}{dx}\sin 3x=3\cos 3x$.`],
      [R`$\dfrac{d}{dx}(x^{2}+1)^{5}=5(x^{2}+1)^{4}$`, R`Kalikan turunan isi: $5(x^{2}+1)^{4}\cdot2x=10x(x^{2}+1)^{4}$.`],
      [R`$\dfrac{d}{dx}e^{x^{2}}=e^{x^{2}}$ atau $2x\,e^{x^{2}-1}$`, R`$\dfrac{d}{dx}e^{x^{2}}=2x\,e^{x^{2}}$. Eksponen tidak berubah; yang muncul hanya faktor $u'$.`],
    ],
    pra: ['tur-pangkat', 'tur-hasilkali'], lanjut: ['tur-trig', 'tur-eksplog', 'tur-implisit', 'tur-invers'],
  });

  // ---------------------------------------------------------------- 5
  M('tur-trig', {
    intuisi: R`Titik yang berputar di lingkaran satuan punya posisi $(\cos x,\sin x)$. Saat $\sin x$ (tinggi titik) sedang bertambah paling cepat, titik itu ada di bagian paling kanan lingkaran, tempat $\cos x$ bernilai 1. Jadi laju perubahan $\sin x$ adalah $\cos x$. Sebaliknya tinggi $\cos x$ **berkurang** saat titik naik, sehingga turunan $\cos x$ adalah $-\sin x$ (ada tanda minus).`,
    konteks: R`Dipakai untuk gelombang, getaran, dan gerak melingkar, serta soal turunan yang memuat $\sin$, $\cos$, $\tan$, $\sec$. Selalu bekerja dalam **radian**; rumus ini tidak berlaku bila sudutnya dalam derajat.`,
    rumus: [
      [R`(\sin x)'=\cos x,\qquad (\cos x)'=-\sin x`, R`Berlaku untuk semua $x$ (dalam radian).`],
      [R`(\tan x)'=\sec^{2}x,\qquad (\cot x)'=-\csc^{2}x`, R`$\tan x$ tak terdefinisi di $x=\frac{\pi}{2}+k\pi$; $\cot x$ di $x=k\pi$.`],
      [R`(\sec x)'=\sec x\tan x,\qquad (\csc x)'=-\csc x\cot x`, 'Turunan kofungsi (yang berawalan "co") selalu memuat tanda minus.'],
      [R`\bigl[\sin(ax+b)\bigr]'=a\cos(ax+b)`, 'Dengan aturan rantai.'],
      [R`\sin^{2}x+\cos^{2}x=1,\quad 1+\tan^{2}x=\sec^{2}x`, 'Identitas yang sering membantu menyederhanakan hasil.'],
      [R`\sin 2x=2\sin x\cos x,\quad \cos 2x=\cos^{2}x-\sin^{2}x`, 'Rumus sudut ganda.'],
    ],
    contoh: [
      { judul: 'Kombinasi sin dan cos (pemanasan)', soal: R`Tentukan $f'\!\left(\dfrac{\pi}{2}\right)$ untuk $f(x)=3\sin x-2\cos x$.`,
        grafik: TG((x) => 3 * Math.sin(x) - 2 * Math.cos(x), (x) => 3 * Math.cos(x) + 2 * Math.sin(x), Math.PI / 2, 0, 6.3, { ymin: -4, ymax: 4, pl: '(π/2, 3)', cap: R`Di $x=\frac{\pi}{2}$ kurva naik dengan kemiringan 2.` }),
        langkah: [
          [R`f(x)=3\sin x-2\cos x`, 'Diketahui.'],
          [R`f'(x)=3(\cos x)-2(-\sin x)`, R`Turunkan tiap suku: $(\sin x)'=\cos x$ dan $(\cos x)'=-\sin x$.`],
          [R`f'(x)=3\cos x+2\sin x`, 'Minus kali minus menjadi plus.'],
          [R`f'\!\left(\tfrac{\pi}{2}\right)=3(0)+2(1)=2`, R`$\cos\frac{\pi}{2}=0$ dan $\sin\frac{\pi}{2}=1$.`],
        ],
        hasil: R`$f'(x)=3\cos x+2\sin x$, sehingga $f'\!\left(\frac{\pi}{2}\right)=2$.`,
        cek: () => near(nd((x) => 3 * Math.sin(x) - 2 * Math.cos(x), Math.PI / 2), 2) },
      { judul: 'Hasil kali dengan tangen', soal: R`Tentukan kemiringan kurva $f(x)=x\tan x$ di $x=\dfrac{\pi}{4}$.`,
        grafik: TG((x) => x * Math.tan(x), (x) => Math.tan(x) + x / Math.cos(x) ** 2, Math.PI / 4, -1, 1.3, { ymin: -1, ymax: 5, pl: '(π/4, π/4)', cap: R`Kurva naik tajam mendekati asimtot $x=\frac{\pi}{2}\approx1{,}57$.` }),
        langkah: [
          [R`u=x,\quad v=\tan x,\quad u'=1,\quad v'=\sec^{2}x`, 'Dua faktor, jadi aturan hasil kali.'],
          [R`f'(x)=u'v+uv'=\tan x+x\sec^{2}x`, 'Pasang ke rumus.'],
          [R`\tan\tfrac{\pi}{4}=1,\qquad \sec^{2}\tfrac{\pi}{4}=\frac{1}{\cos^{2}(\pi/4)}=\frac{1}{1/2}=2`, R`$\cos\frac{\pi}{4}=\frac{\sqrt2}{2}$, kuadratnya $\frac12$, kebalikannya 2.`],
          [R`f'\!\left(\tfrac{\pi}{4}\right)=1+\tfrac{\pi}{4}\cdot2=1+\tfrac{\pi}{2}`, R`Gabungkan: $\frac{\pi}{4}\cdot2=\frac{\pi}{2}$. Nilainya sekitar $2{,}57$.`],
        ],
        hasil: R`$f'\!\left(\frac{\pi}{4}\right)=1+\dfrac{\pi}{2}\approx2{,}57$.`,
        cek: () => near(nd((x) => x * Math.tan(x), Math.PI / 4), 1 + Math.PI / 2) },
    ],
    jebakan: [
      [R`$(\cos x)'=\sin x$`, R`$(\cos x)'=-\sin x$. Setiap fungsi "co" turunannya bertanda minus.`],
      [R`Memakai rumus untuk $\sin(x^{\circ})$ tanpa mengubah ke radian: $\dfrac{d}{dx}\sin x^{\circ}=\cos x^{\circ}$`, R`$\dfrac{d}{dx}\sin x^{\circ}=\dfrac{\pi}{180}\cos x^{\circ}$. Ubah dulu ke radian.`],
      [R`$(\sin^{2}x)'=2\sin x$ (lupa turunan $\sin$)`, R`$(\sin^{2}x)'=2\sin x\cos x=\sin 2x$.`],
    ],
    pra: ['tur-rantai', 'lim-trig'], lanjut: ['tur-arc', 'tur-hiperbolik', 'tur-parametrik'],
  });

  // ---------------------------------------------------------------- 6
  M('tur-eksplog', {
    intuisi: R`Fungsi $e^{x}$ adalah pertumbuhan yang laju tumbuhnya **sama dengan ukurannya sendiri**, seperti populasi bakteri: makin banyak, makin cepat bertambah. Itulah mengapa turunan $e^{x}$ adalah $e^{x}$ lagi. Lawannya, $\ln x$, tumbuh makin lambat; laju tumbuhnya $\frac1x$ mengecil saat $x$ membesar. Untuk basis lain $a^{x}$, laju tumbuhnya sebanding dengan ukurannya, dengan faktor $\ln a$.`,
    konteks: R`Dipakai pada pertumbuhan dan peluruhan (bunga majemuk, populasi, radioaktif), serta pada soal turunan yang memuat $e^{u}$, $a^{x}$, $\ln u$, atau $\log_a x$. Sering digabung dengan aturan rantai dan hasil kali.`,
    rumus: [
      [R`(e^{x})'=e^{x},\qquad (a^{x})'=a^{x}\ln a`, R`Syarat $a>0$, $a\neq1$. Jangan memakai aturan pangkat: variabelnya ada di eksponen.`],
      [R`(\ln x)'=\frac1x\;(x>0),\qquad (\ln|x|)'=\frac1x\;(x\neq0)`, R`Domain $\ln x$ hanya $x>0$.`],
      [R`(\log_a x)'=\frac{1}{x\ln a}`, R`Dari $\log_a x=\frac{\ln x}{\ln a}$.`],
      [R`\bigl(e^{u}\bigr)'=u'e^{u},\qquad \bigl(a^{u}\bigr)'=u'a^{u}\ln a`, 'Dengan aturan rantai.'],
      [R`\bigl(\ln u\bigr)'=\frac{u'}{u}\;(u>0)`, 'Turunan isi dibagi isinya.'],
      [R`\ln(ab)=\ln a+\ln b,\quad \ln\frac ab=\ln a-\ln b,\quad \ln a^{k}=k\ln a`, 'Sifat logaritma: sederhanakan dulu, baru turunkan.'],
    ],
    contoh: [
      { judul: 'Eksponen dikurang logaritma (pemanasan)', soal: R`Tentukan $f'(1)$ untuk $f(x)=e^{x}-\ln x$ dan garis singgung di $x=1$.`,
        grafik: TG((x) => Math.exp(x) - Math.log(x), (x) => Math.exp(x) - 1 / x, 1, 0.2, 3, { ymin: 0, ymax: 12, pl: '(1, e)', cap: R`Kemiringan di $x=1$ adalah $e-1\approx1{,}72$.` }),
        langkah: [
          [R`f'(x)=(e^{x})'-(\ln x)'`, 'Turunkan suku demi suku.'],
          [R`f'(x)=e^{x}-\frac1x`, R`$(e^x)'=e^x$ dan $(\ln x)'=\frac1x$.`],
          [R`f'(1)=e^{1}-\frac11=e-1`, 'Substitusi $x=1$.'],
          [R`f(1)=e^{1}-\ln 1=e-0=e`, R`Titik singgungnya $(1,e)$ karena $\ln1=0$.`],
          [R`y-e=(e-1)(x-1)`, 'Persamaan garis singgung.'],
        ],
        hasil: R`$f'(1)=e-1$; garis singgung $y-e=(e-1)(x-1)$.`,
        cek: () => near(nd((x) => Math.exp(x) - Math.log(x), 1), Math.E - 1) },
      { judul: 'Basis bukan e dan ln dari ekspresi', soal: R`Tentukan $f'(1)$ untuk $f(x)=\ln(x^{2}+1)+2^{x}$.`,
        grafik: TG((x) => Math.log(x * x + 1) + 2 ** x, (x) => (2 * x) / (x * x + 1) + 2 ** x * Math.LN2, 1, -2, 3, { ymin: 0, ymax: 11, pl: '(1, 2,69)', cap: R`Kemiringan $1+2\ln2\approx2{,}39$ di $x=1$.` }),
        langkah: [
          [R`\frac{d}{dx}\ln(x^{2}+1)=\frac{(x^{2}+1)'}{x^{2}+1}=\frac{2x}{x^{2}+1}`, R`Rantai untuk $\ln u$: $\frac{u'}{u}$ dengan $u=x^2+1$.`],
          [R`\frac{d}{dx}2^{x}=2^{x}\ln 2`, R`Basis $a=2$: $(a^x)'=a^x\ln a$.`],
          [R`f'(x)=\frac{2x}{x^{2}+1}+2^{x}\ln 2`, 'Jumlahkan kedua turunan.'],
          [R`f'(1)=\frac{2}{2}+2\ln 2=1+2\ln 2`, R`Substitusi $x=1$: $x^2+1=2$ dan $2^1=2$.`],
        ],
        hasil: R`$f'(1)=1+2\ln2\approx2{,}39$.`,
        cek: () => near(nd((x) => Math.log(x * x + 1) + 2 ** x, 1), 1 + 2 * Math.LN2) },
    ],
    jebakan: [
      [R`$(2^{x})'=x\,2^{x-1}$ (memakai aturan pangkat)`, R`$(2^{x})'=2^{x}\ln 2$. Aturan pangkat hanya untuk $x^{n}$ dengan $n$ konstan.`],
      [R`$(\ln 5x)'=\dfrac{1}{5x}$`, R`$(\ln 5x)'=\dfrac{5}{5x}=\dfrac1x$. Isi yang diturunkan adalah $5x$, turunannya 5.`],
      [R`$(\ln 3)'=\dfrac13$`, R`$\ln 3$ adalah konstanta, turunannya $0$.`],
    ],
    pra: ['tur-rantai', 'lim-e'], lanjut: ['tur-logaritmik', 'tur-hiperbolik', 'tur-invers'],
  });

  // ---------------------------------------------------------------- 7
  M('tur-singgung', {
    intuisi: R`Kalau kamu memperbesar (zoom in) sebuah kurva mulus di satu titik berkali-kali, lengkungannya makin tidak terlihat dan kurva tampak menjadi garis lurus. Garis itulah **garis singgung**, dan kemiringannya adalah turunan di titik tersebut. **Garis normal** adalah garis yang tegak lurus pada garis singgung di titik yang sama, seperti tiang yang berdiri tegak lurus pada permukaan lereng.`,
    konteks: R`Dipakai untuk menentukan persamaan garis di titik tertentu, mencari titik dengan kemiringan yang diminta, garis singgung dari titik di luar kurva, dan sudut perpotongan dua kurva. Menjadi dasar linearisasi dan metode Newton.`,
    rumus: [
      [R`m=f'(a)`, R`Kemiringan singgung di titik $(a,f(a))$. Syarat: $f$ terdiferensialkan di $a$.`],
      [R`y-f(a)=f'(a)\,(x-a)`, 'Persamaan garis singgung.'],
      [R`y-f(a)=-\frac{1}{f'(a)}(x-a)`, R`Garis normal, bila $f'(a)\neq0$. Kemiringan normal $=-\frac1m$ (hasil kali kemiringan $-1$).`],
      [R`f'(a)=0\Rightarrow \text{singgung } y=f(a),\ \text{normal } x=a`, 'Singgung mendatar; normalnya tegak lurus (vertikal).'],
      [R`\tan\theta=\left|\frac{m_{2}-m_{1}}{1+m_{1}m_{2}}\right|`, R`Sudut antara dua kurva di titik potong dengan kemiringan $m_1$ dan $m_2$.`],
      [R`f(a)+f'(a)(p-a)=q`, R`Syarat garis singgung di $x=a$ melalui titik luar $(p,q)$: selesaikan untuk $a$.`],
    ],
    contoh: [
      { judul: 'Singgung dan normal di satu titik', soal: R`Tentukan persamaan garis singgung dan garis normal pada $y=x^{2}-2x+3$ di titik dengan $x=3$.`,
        grafik: { xmin: -1, xmax: 5, ymin: -8, ymax: 20, curves: [{ f: (x) => x * x - 2 * x + 3, label: 'y = x² − 2x + 3' }, { f: (x) => 4 * x - 6, label: 'singgung' }, { f: (x) => -x / 4 + 27 / 4, label: 'normal' }], points: [{ x: 3, y: 6, label: '(3, 6)' }], caption: R`Kedua garis saling tegak lurus di titik $(3,6)$ (skala sumbu tidak sama, sehingga sudutnya tampak tidak siku).` },
        langkah: [
          [R`f(3)=9-6+3=6`, 'Cari koordinat $y$ titik singgung: titiknya $(3,6)$.'],
          [R`f'(x)=2x-2\;\Rightarrow\; f'(3)=4`, 'Kemiringan singgung.'],
          [R`y-6=4(x-3)\;\Rightarrow\;y=4x-6`, R`Garis singgung: $y-f(a)=f'(a)(x-a)$, lalu $4(x-3)=4x-12$ dan $-12+6=-6$.`],
          [R`m_{\text{normal}}=-\frac14`, 'Kemiringan normal: kebalikan negatif dari 4.'],
          [R`y-6=-\tfrac14(x-3)\;\Rightarrow\;y=-\tfrac14x+\tfrac{27}{4}`, R`Distribusi: $-\frac14x+\frac34+6=-\frac14x+\frac{27}{4}$.`],
        ],
        hasil: R`Singgung $y=4x-6$, normal $y=-\dfrac14x+\dfrac{27}{4}$.`,
        cek: () => near(nd((x) => x * x - 2 * x + 3, 3), 4) && near(4 * 3 - 6, 6) },
      { judul: 'Singgung dari titik di luar kurva (jebakan ujian)', soal: R`Tentukan persamaan garis singgung pada $y=x^{2}$ yang melalui titik $(1,-3)$.`,
        grafik: { xmin: -3, xmax: 5, ymin: -12, ymax: 20, curves: [{ f: (x) => x * x, label: 'y = x²' }, { f: (x) => 6 * x - 9, label: 'singgung a = 3' }, { f: (x) => -2 * x - 1, label: 'singgung a = −1' }], points: [{ x: 1, y: -3, label: '(1, −3)' }, { x: 3, y: 9 }, { x: -1, y: 1 }], caption: R`Dari satu titik di luar parabola ada dua garis singgung.` },
        langkah: [
          [R`\text{Titik singgung }(a,a^{2}),\quad m=2a`, 'Titik $(1,-3)$ tidak ada di kurva, jadi titik singgungnya belum diketahui: namai $a$.'],
          [R`y-a^{2}=2a\,(x-a)`, 'Tulis garis singgung di titik $x=a$.'],
          [R`-3-a^{2}=2a(1-a)`, 'Garis harus melalui $(1,-3)$: substitusi $x=1$, $y=-3$.'],
          [R`-3-a^{2}=2a-2a^{2}\;\Rightarrow\;a^{2}-2a-3=0`, 'Pindahkan semua ke satu ruas.'],
          [R`(a-3)(a+1)=0\;\Rightarrow\;a=3\ \text{atau}\ a=-1`, 'Faktorkan: dua titik singgung.'],
          [R`a=3:\ y=9+6(x-3)=6x-9;\qquad a=-1:\ y=1-2(x+1)=-2x-1`, 'Masukkan tiap $a$ ke persamaan garis. Cek: $6(1)-9=-3$ dan $-2(1)-1=-3$ ✓.'],
        ],
        hasil: R`Ada dua garis: $y=6x-9$ dan $y=-2x-1$.`,
        cek: () => 6 * 1 - 9 === -3 && -2 * 1 - 1 === -3 && 3 * 3 - 2 * 3 - 3 === 0 && 1 + 2 - 3 === 0 },
    ],
    jebakan: [
      [R`Memakai $f'(a)$ sebagai $y$-nya, mis. garis singgung $y=f'(a)\,x$`, R`$f'(a)$ hanya kemiringan. Gunakan $y-f(a)=f'(a)(x-a)$.`],
      [R`Kemiringan normal ditulis $-f'(a)$`, R`Kemiringan normal $=-\dfrac1{f'(a)}$ (kebalikan **dan** negatif).`],
      [R`Menganggap titik luar $(p,q)$ otomatis titik singgung dan langsung menghitung $f'(p)$`, R`Misalkan titik singgung $(a,f(a))$ dulu, lalu paksa garisnya melalui $(p,q)$ untuk mencari $a$.`],
    ],
    pra: ['tur-pangkat', 'tur-definisi'], lanjut: ['apl-linear', 'apl-newton', 'apl-mvt'],
  });

  // ---------------------------------------------------------------- 8
  M('tur-tingkat-tinggi', {
    intuisi: R`Turunan pertama menjawab "seberapa cepat berubah". Turunan **kedua** menjawab "seberapa cepat kecepatannya sendiri berubah". Dalam gerak: posisi $\to$ kecepatan $\to$ percepatan adalah turunan pertama dan kedua. Dalam grafik: turunan kedua memberi tahu apakah kurva melengkung ke atas (cekung atas, $f''>0$) atau ke bawah ($f''<0$). Turunan ketiga dan seterusnya cuma mengulang proses yang sama.`,
    konteks: R`Dipakai untuk percepatan, uji turunan kedua pada nilai ekstrem, kecekungan dan titik belok, serta deret Taylor. Pola turunan berulang ($\sin$, $e^{ax}$) sering ditanya sebagai turunan ke-$n$ yang besar.`,
    rumus: [
      [R`f''=\frac{d}{dx}\bigl(f'\bigr),\qquad f^{(n)}=\frac{d}{dx}\bigl(f^{(n-1)}\bigr)`, R`Notasi lain: $\frac{d^{2}y}{dx^{2}}$, $\frac{d^{n}y}{dx^{n}}$.`],
      [R`\frac{d^{n}}{dx^{n}}x^{m}=\frac{m!}{(m-n)!}\,x^{m-n}\quad(n\le m)`, R`Untuk polinom derajat $m$: turunan ke-$(m+1)$ dan seterusnya bernilai $0$.`],
      [R`\frac{d^{n}}{dx^{n}}e^{ax}=a^{n}e^{ax}`, 'Eksponen hanya mengeluarkan faktor $a$ tiap kali.'],
      [R`\sin x\to\cos x\to-\sin x\to-\cos x\to\sin x`, R`Siklus berulang tiap 4 turunan; untuk $\sin(ax)$ faktor $a$ ikut: hasilnya bergantung pada $n$ mod 4.`],
      [R`\frac{d^{n}}{dx^{n}}\ln x=(-1)^{n-1}\frac{(n-1)!}{x^{n}}`, R`Untuk $x>0$.`],
      [R`(uv)''=u''v+2u'v'+uv''`, 'Hasil kali: turunan kedua berpola 1-2-1.'],
    ],
    contoh: [
      { judul: 'Polinom: turunan 1, 2, 3 (pemanasan)', soal: R`Untuk $f(x)=x^{4}-3x^{3}+2x$, tentukan $f'$, $f''$, $f'''$, dan nilai $f''(1)$.`,
        grafik: { xmin: -1, xmax: 3, ymin: -12, ymax: 30, curves: [{ f: (x) => x ** 4 - 3 * x ** 3 + 2 * x, label: 'f(x)' }, { f: (x) => 4 * x ** 3 - 9 * x * x + 2, label: "f'(x)" }, { f: (x) => 12 * x * x - 18 * x, label: "f''(x)" }], points: [{ x: 1, y: -6, label: "f''(1) = −6" }], caption: R`Kurva $f''$ bernilai negatif di antara $x=0$ dan $x=\frac32$: di sana grafik $f$ cekung ke bawah.` },
        langkah: [
          [R`f'(x)=4x^{3}-9x^{2}+2`, 'Turunan pertama: pangkat turun, $2x\\to2$.'],
          [R`f''(x)=12x^{2}-18x`, 'Turunkan lagi: $4\\cdot3=12$, $9\\cdot2=18$, konstanta 2 menjadi 0.'],
          [R`f'''(x)=24x-18`, 'Turunkan sekali lagi.'],
          [R`f''(1)=12(1)^{2}-18(1)=-6`, 'Substitusi $x=1$ pada **turunan kedua**, bukan pada $f$.'],
        ],
        hasil: R`$f'=4x^{3}-9x^{2}+2$, $f''=12x^{2}-18x$, $f'''=24x-18$, dan $f''(1)=-6$ (cekung ke bawah di $x=1$).`,
        cek: () => near(nd((x) => 4 * x ** 3 - 9 * x * x + 2, 1), -6) },
      { judul: 'Turunan ke-n yang besar (pola siklus)', soal: R`Tentukan $f^{(10)}\!\left(\dfrac{\pi}{4}\right)$ untuk $f(x)=\sin 2x$.`,
        grafik: { xmin: 0, xmax: 3.2, ymin: -4.5, ymax: 4.5, curves: [{ f: (x) => Math.sin(2 * x), label: 'f = sin 2x' }, { f: (x) => 2 * Math.cos(2 * x), label: "f'" }, { f: (x) => -4 * Math.sin(2 * x), label: "f''" }], points: [{ x: Math.PI / 4, y: 1, label: '(π/4, 1)' }], caption: R`Tiap turunan menggandakan amplitudo dan menggeser fase seperempat putaran.` },
        langkah: [
          [R`f'=2\cos2x,\quad f''=-4\sin2x`, R`Tiap turunan menambah faktor 2 (aturan rantai).`],
          [R`f'''=-8\cos2x,\quad f^{(4)}=16\sin2x`, R`Setelah 4 turunan kembali ke $\sin 2x$, kali $2^{4}=16$.`],
          [R`f^{(n)}\ \text{kembali ke }\sin2x\ \text{tiap 4 langkah}`, R`Pola jenis: $\sin\to\cos\to-\sin\to-\cos$.`],
          [R`10=4\cdot2+2\;\Rightarrow\; f^{(10)}\ \text{sejenis dengan } f''`, 'Sisa pembagian 10 oleh 4 adalah 2.'],
          [R`f^{(10)}(x)=-2^{10}\sin 2x=-1024\sin 2x`, R`Seperti $f''=-4\sin2x=-2^{2}\sin2x$, tetapi faktornya $2^{10}$.`],
          [R`f^{(10)}\!\left(\tfrac{\pi}{4}\right)=-1024\sin\tfrac{\pi}{2}=-1024`, 'Substitusi $x=\\frac{\\pi}{4}$: $\\sin\\frac{\\pi}{2}=1$.'],
        ],
        hasil: R`$f^{(10)}\!\left(\frac{\pi}{4}\right)=-1024$.`,
        cek: () => near(-(2 ** 10) * Math.sin(Math.PI / 2), -1024) },
    ],
    jebakan: [
      [R`$f''(x)=\bigl(f'(x)\bigr)^{2}$ atau $f''=f'\cdot f'$`, R`$f''$ adalah **turunan** dari $f'$, bukan kuadratnya.`],
      [R`$\dfrac{d^{5}}{dx^{5}}x^{5}=5$`, R`Turunkan lima kali: $5\cdot4\cdot3\cdot2\cdot1=5!=120$.`],
      [R`$(e^{3x})''=e^{3x}$ (lupa faktor 3 tiap kali)`, R`$(e^{3x})''=9e^{3x}$ karena tiap turunan mengeluarkan faktor 3.`],
    ],
    pra: ['tur-pangkat', 'tur-rantai'], lanjut: ['apl-belok', 'apl-ekstrem', 'der-taylor'],
  });
})();

;
