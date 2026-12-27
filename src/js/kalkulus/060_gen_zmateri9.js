/* gen_zmateri9.js */
/* gen_zmateri9.js: materi lengkap tahap 4a: bab Kalkulus Multivariabel (8 topik). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, near = KC.mnear, simp = KC.msimp, TG = KC.TG, nd = KC.mnd;
  const circle = (cx, cy, r, label) => ({ param: (t) => [cx + r * Math.cos(t), cy + r * Math.sin(t)], t0: 0, t1: 2 * Math.PI, label });
  const seg = (x0, y0, x1, y1, label) => ({ param: (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], t0: 0, t1: 1, label });
  const pdx = (f, x, y) => nd((u) => f(u, y), x), pdy = (f, x, y) => nd((v) => f(x, v), y);

  // ---------------------------------------------------------------- 1
  M('mul-parsial', {
    intuisi: R`Fungsi dua peubah $f(x,y)$ seperti permukaan bukit: tingginya bergantung pada posisi $(x,y)$. Kalau kamu berjalan **tegak lurus ke arah timur** (hanya $x$ berubah, $y$ dikunci), kemiringan jalanmu adalah **turunan parsial terhadap $x$**. Berjalan ke utara memberi turunan parsial terhadap $y$. Jadi caranya sederhana: turunkan terhadap satu peubah dan perlakukan peubah lain **seolah-olah angka biasa**.`,
    konteks: R`Dipakai di fisika (suhu terhadap posisi), ekonomi (produk marjinal), dan sebagai bahan dasar gradien, bidang singgung, serta optimasi dua peubah.`,
    rumus: [
      [R`f_x=\frac{\partial f}{\partial x}=\lim_{h\to0}\frac{f(x+h,y)-f(x,y)}{h}`, R`$y$ dianggap konstanta.`],
      [R`f_y=\frac{\partial f}{\partial y}=\lim_{h\to0}\frac{f(x,y+h)-f(x,y)}{h}`, R`$x$ dianggap konstanta.`],
      [R`f_{xy}=(f_x)_y=\frac{\partial^{2}f}{\partial y\,\partial x},\qquad f_{xx},\ f_{yy}`, 'Turunan kedua dan campuran.'],
      [R`f_{xy}=f_{yx}\ \ \text{bila }f_{xy},f_{yx}\text{ kontinu}`, R`Teorema Clairaut: urutan turunan campuran boleh ditukar.`],
      [R`\text{aturan rantai: }\frac{dz}{dt}=f_x\frac{dx}{dt}+f_y\frac{dy}{dt}`, R`Untuk $z=f(x(t),y(t))$.`],
    ],
    contoh: [
      { judul: 'Turunan parsial dasar (pemanasan)', soal: R`Untuk $f(x,y)=x^{2}y+3y^{2}$, hitung $f_x$, $f_y$, dan nilainya di $(1,2)$.`,
        grafik: TG((x) => 2 * x * x + 12, (x) => 4 * x, 1, -1, 3, { ymin: 8, ymax: 34, pl: '(1, 14)', fl: 'f(x, 2) = 2x² + 12', tl: 'kemiringan = fx(1,2) = 4', cap: R`Irisan permukaan di bidang $y=2$: kemiringan irisan di $x=1$ adalah $f_x=4$.` }),
        langkah: [
          [R`f_x=\frac{\partial}{\partial x}\bigl(x^{2}y+3y^{2}\bigr)=2xy`, R`$y$ dianggap konstanta: $y$ menjadi pengali, $3y^2$ menjadi 0.`],
          [R`f_y=\frac{\partial}{\partial y}\bigl(x^{2}y+3y^{2}\bigr)=x^{2}+6y`, R`$x^2$ konstanta pengali $y$; $3y^2\to6y$.`],
          [R`f_x(1,2)=2(1)(2)=4`, 'Substitusi $x=1,\\ y=2$.'],
          [R`f_y(1,2)=1^{2}+6(2)=13`, 'Substitusi.'],
        ],
        hasil: R`$f_x=2xy$, $f_y=x^{2}+6y$; $f_x(1,2)=4$, $f_y(1,2)=13$.`,
        cek: () => { const f = (x, y) => x * x * y + 3 * y * y; return near(pdx(f, 1, 2), 4) && near(pdy(f, 1, 2), 13); } },
      { judul: 'Turunan campuran (jebakan ujian)', soal: R`Untuk $f(x,y)=x^{3}y^{2}-2xy+y^{4}$, hitung $f_{xy}$ dan $f_{yx}$ di $(1,1)$.`,
        grafik: TG((x) => x ** 3 - 2 * x + 1, (x) => 3 * x * x - 2, 1, -1.5, 2, { ymin: -2, ymax: 6, pl: '(1, 0)', fl: 'f(x, 1) = x³ − 2x + 1', tl: 'kemiringan = fx(1,1) = 1', cap: R`Irisan $y=1$. Setelah itu $f_x$ diturunkan terhadap $y$ untuk mendapat $f_{xy}$.` }),
        langkah: [
          [R`f_x=3x^{2}y^{2}-2y`, R`Turunkan terhadap $x$; $y^4$ menjadi 0.`],
          [R`f_{xy}=\frac{\partial}{\partial y}f_x=6x^{2}y-2`, R`Turunkan $f_x$ terhadap $y$.`],
          [R`f_y=2x^{3}y-2x+4y^{3}`, 'Cara lain: turunkan terhadap $y$ dulu.'],
          [R`f_{yx}=\frac{\partial}{\partial x}f_y=6x^{2}y-2`, R`Sama dengan $f_{xy}$ (Clairaut).`],
          [R`f_{xy}(1,1)=f_{yx}(1,1)=6-2=4`, 'Substitusi.'],
        ],
        hasil: R`$f_{xy}=f_{yx}=6x^{2}y-2$, bernilai $4$ di $(1,1)$.`,
        cek: () => { const f = (x, y) => x ** 3 * y * y - 2 * x * y + y ** 4; const fx = (x, y) => pdx(f, x, y); const fy = (x, y) => pdy(f, x, y); return near(nd((v) => fx(1, v), 1), 4, 1e-3) && near(nd((u) => fy(u, 1), 1), 4, 1e-3); } },
    ],
    jebakan: [
      [R`$\dfrac{\partial}{\partial x}\bigl(x^{2}y\bigr)=2x$ (menghilangkan $y$)`, R`$y$ konstanta pengali: hasilnya $2xy$. Konstanta hanya menjadi 0 bila berdiri sendiri sebagai suku.`],
      [R`Menurunkan suku yang hanya memuat $y$ terhadap $x$ sebagai $\dfrac{d}{dx}y=1$`, R`Pada turunan parsial terhadap $x$, $y$ konstan, sehingga $\frac{\partial}{\partial x}y=0$.`],
      [R`$f_{xy}$ dan $f_{yx}$ pasti berbeda`, R`Untuk fungsi mulus keduanya sama; berbeda hanya pada fungsi aneh dengan turunan campuran tidak kontinu.`],
    ],
    pra: ['tur-pangkat', 'tur-rantai'], lanjut: ['mul-gradien', 'mul-bidang', 'mul-kritis'],
  });

  // ---------------------------------------------------------------- 2
  M('mul-gradien', {
    intuisi: R`Bayangkan berdiri di lereng bukit. Ada satu arah di mana tanah **paling curam menanjak**; arah itulah **gradien** $\nabla f$, vektor yang tersusun dari kemiringan ke timur ($f_x$) dan ke utara ($f_y$). Kalau kamu berjalan ke arah lain, tanjakannya adalah proyeksi gradien pada arah jalanmu: $\nabla f\cdot\mathbf u$. Karena proyeksi terbesar terjadi saat searah, gradien menunjuk ke arah naik tercepat, dan besarnya ($\|\nabla f\|$) adalah laju tanjakan tertinggi itu.`,
    konteks: R`Dipakai untuk menentukan arah pendakian tercepat, aliran panas (berlawanan arah gradien suhu), dan dasar algoritma gradient descent.`,
    rumus: [
      [R`\nabla f=\bigl(f_x,\,f_y\bigr)=f_x\,\mathbf i+f_y\,\mathbf j`, 'Vektor gradien.'],
      [R`D_{\mathbf u}f=\nabla f\cdot\mathbf u=f_xu_1+f_yu_2`, R`Turunan berarah; $\mathbf u$ harus vektor **satuan**: $\mathbf u=\frac{\mathbf v}{\|\mathbf v\|}$.`],
      [R`\max D_{\mathbf u}f=\|\nabla f\|\ \ (\text{arah }\nabla f),\qquad\min D_{\mathbf u}f=-\|\nabla f\|`, 'Naik tercepat dan turun tercepat.'],
      [R`\nabla f\perp\text{kurva ketinggian }f=c`, 'Gradien tegak lurus garis kontur.'],
      [R`D_{\mathbf u}f=\|\nabla f\|\cos\theta`, R`$\theta$ adalah sudut antara $\mathbf u$ dan $\nabla f$.`],
    ],
    contoh: [
      { judul: 'Turunan berarah (pemanasan)', soal: R`Untuk $f(x,y)=x^{2}+y^{2}$ di titik $(1,2)$, hitung $D_{\mathbf u}f$ ke arah $\mathbf v=(3,4)$ dan laju kenaikan tercepat.`,
        grafik: { xmin: -3.5, xmax: 3.5, ymin: -3.5, ymax: 3.5, curves: [circle(0, 0, Math.sqrt(5), 'kontur f = 5'), seg(1, 2, 2, 4, '∇f = (2, 4)'), seg(1, 2, 1.6, 2.8, 'arah u')], points: [{ x: 1, y: 2, label: 'P(1, 2)' }], caption: R`Gradien tegak lurus kontur (lingkaran) dan menunjuk keluar, ke arah $f$ naik tercepat.` },
        langkah: [
          [R`\nabla f=(2x,\,2y)\ \Rightarrow\ \nabla f(1,2)=(2,\,4)`, 'Hitung gradien lalu substitusi titik.'],
          [R`\|\mathbf v\|=\sqrt{9+16}=5,\qquad\mathbf u=\Bigl(\frac35,\frac45\Bigr)`, 'Jadikan vektor satuan lebih dulu.'],
          [R`D_{\mathbf u}f=2\cdot\frac35+4\cdot\frac45=\frac{6+16}{5}=\frac{22}{5}`, 'Hasil kali titik.'],
          [R`\max=\|\nabla f\|=\sqrt{4+16}=\sqrt{20}=2\sqrt5\approx4{,}47`, 'Laju tanjakan tertinggi.'],
        ],
        hasil: R`$D_{\mathbf u}f=\dfrac{22}{5}=4{,}4$; laju tercepat $2\sqrt5\approx4{,}47$.`,
        cek: () => { const f = (x, y) => x * x + y * y; const h = 1e-6; return near((f(1 + 0.6 * h, 2 + 0.8 * h) - f(1 - 0.6 * h, 2 - 0.8 * h)) / (2 * h), 4.4, 1e-4) && 4.4 < Math.sqrt(20); } },
      { judul: 'Arah dari titik ke titik (jebakan ujian)', soal: R`Untuk $f(x,y)=xy$, hitung turunan berarah di $P(2,1)$ menuju $Q(5,5)$.`,
        grafik: { xmin: -0.5, xmax: 6.5, ymin: -0.5, ymax: 6, curves: [{ f: (x) => (x > 0 ? 2 / x : NaN), label: 'kontur xy = 2' }, seg(2, 1, 5, 5, 'arah ke Q')], points: [{ x: 2, y: 1, label: 'P(2, 1)' }, { x: 5, y: 5, label: 'Q(5, 5)' }], caption: R`Vektor $\overrightarrow{PQ}=(3,4)$ harus dijadikan satuan sebelum dipakai.` },
        langkah: [
          [R`\mathbf v=\overrightarrow{PQ}=(5-2,\,5-1)=(3,4),\quad\|\mathbf v\|=5`, 'Arah dari $P$ ke $Q$.'],
          [R`\mathbf u=\Bigl(\frac35,\frac45\Bigr)`, 'Normalisasi.'],
          [R`\nabla f=(y,\,x)\ \Rightarrow\ \nabla f(2,1)=(1,\,2)`, 'Gradien di $P$.'],
          [R`D_{\mathbf u}f=1\cdot\frac35+2\cdot\frac45=\frac{11}{5}=2{,}2`, 'Hasil kali titik.'],
        ],
        hasil: R`$D_{\mathbf u}f=\dfrac{11}{5}=2{,}2$.`,
        cek: () => { const f = (x, y) => x * y; const h = 1e-6; return near((f(2 + 0.6 * h, 1 + 0.8 * h) - f(2 - 0.6 * h, 1 - 0.8 * h)) / (2 * h), 2.2, 1e-4); } },
    ],
    jebakan: [
      [R`Memakai $\mathbf v=(3,4)$ langsung tanpa dibagi panjangnya`, R`$\mathbf u$ harus satuan. Memakai $(3,4)$ langsung membuat hasil 5 kali terlalu besar.`],
      [R`Arah $\overrightarrow{QP}$ bukan $\overrightarrow{PQ}$`, R`Arah dari $P$ **ke** $Q$ adalah $Q-P$. Terbalik mengubah tanda hasil.`],
      [R`Gradien adalah bilangan (skalar)`, R`$\nabla f$ adalah **vektor**; turunan berarah $D_{\mathbf u}f$ yang berupa bilangan.`],
    ],
    pra: ['mul-parsial'], lanjut: ['mul-bidang', 'mul-lagrange', 'mul-kritis'],
  });

  // ---------------------------------------------------------------- 3
  M('mul-bidang', {
    intuisi: R`Kalau kamu memperbesar permukaan mulus di sekitar satu titik, permukaan itu tampak **datar**, seperti bumi terlihat rata di halaman rumah. Bidang datar yang menempel itulah **bidang singgung**; ia versi dua peubah dari garis singgung. Karena bidang itu mudah dihitung, kita memakainya untuk **menaksir** nilai fungsi di titik dekat, yang disebut hampiran linear.`,
    konteks: R`Dipakai untuk menaksir nilai tanpa kalkulator, menghitung galat pengukuran, dan sebagai dasar diferensial total.`,
    rumus: [
      [R`z=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)`, R`Persamaan bidang singgung di $(a,b,f(a,b))$.`],
      [R`L(x,y)=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)`, R`Linearisasi; $f(x,y)\approx L(x,y)$ dekat $(a,b)$.`],
      [R`dz=f_x\,dx+f_y\,dy`, 'Diferensial total: perubahan kira-kira.'],
      [R`\Delta f\approx f_x\Delta x+f_y\Delta y`, 'Galat atau perubahan kecil.'],
      [R`\text{vektor normal: }\bigl(f_x,\,f_y,\,-1\bigr)`, 'Tegak lurus bidang singgung.'],
    ],
    contoh: [
      { judul: 'Hampiran linear (pemanasan)', soal: R`Untuk $f(x,y)=x^{2}y$, tentukan linearisasi di $(2,1)$ dan taksir $f(2{,}1;\,0{,}9)$.`,
        grafik: TG((x) => x * x, (x) => 2 * x, 2, 0.5, 3.5, { ymin: -1, ymax: 10, pl: '(2, 4)', fl: 'f(x, 1) = x²', tl: 'hampiran linear', cap: R`Irisan $y=1$ dengan garis singgungnya; bidang singgung adalah gabungan dua garis singgung irisan seperti ini.` }),
        langkah: [
          [R`f(2,1)=4,\quad f_x=2xy\Rightarrow f_x(2,1)=4,\quad f_y=x^{2}\Rightarrow f_y(2,1)=4`, 'Nilai fungsi dan kedua turunan di titik.'],
          [R`L(x,y)=4+4(x-2)+4(y-1)`, 'Linearisasi.'],
          [R`f(2{,}1;\,0{,}9)\approx4+4(0{,}1)+4(-0{,}1)=4`, R`$x-2=0{,}1$ dan $y-1=-0{,}1$.`],
          [R`\text{nilai sebenarnya}=(2{,}1)^{2}(0{,}9)=3{,}969`, 'Taksiran 4 dekat dengan 3,969.'],
        ],
        hasil: R`$L(x,y)=4+4(x-2)+4(y-1)$; taksiran $f(2{,}1;0{,}9)\approx4$ (sebenarnya $3{,}969$).`,
        cek: () => near(2.1 ** 2 * 0.9, 3.969) && Math.abs(2.1 ** 2 * 0.9 - 4) < 0.05 },
      { judul: 'Akar jumlah kuadrat', soal: R`Taksir $\sqrt{(3{,}03)^{2}+(3{,}96)^{2}}$ memakai $f(x,y)=\sqrt{x^{2}+y^{2}}$ di $(3,4)$.`,
        grafik: TG((y) => Math.sqrt(9 + y * y), (y) => y / Math.sqrt(9 + y * y), 4, 1, 7, { ymin: 2, ymax: 8, pl: '(4, 5)', fl: 'f(3, y)', tl: 'hampiran linear', cap: R`Irisan $x=3$: kemiringan $f_y=\frac45$ di $y=4$.` }),
        langkah: [
          [R`f(3,4)=5`, 'Titik yang mudah.'],
          [R`f_x=\frac{x}{\sqrt{x^{2}+y^{2}}}=\frac35,\qquad f_y=\frac{y}{\sqrt{x^{2}+y^{2}}}=\frac45`, 'Turunan parsial di $(3,4)$.'],
          [R`\Delta x=0{,}03,\qquad\Delta y=-0{,}04`, R`$3{,}03-3$ dan $3{,}96-4$.`],
          [R`f\approx5+\frac35(0{,}03)+\frac45(-0{,}04)=5+0{,}018-0{,}032=4{,}986`, 'Pasang linearisasi.'],
        ],
        hasil: R`$\approx4{,}986$ (nilai sebenarnya $4{,}98598\ldots$).`,
        cek: () => near(Math.sqrt(3.03 ** 2 + 3.96 ** 2), 4.98598, 1e-4) && Math.abs(5 + 0.018 - 0.032 - Math.sqrt(3.03 ** 2 + 3.96 ** 2)) < 1e-3 },
    ],
    jebakan: [
      [R`Memakai titik yang jauh dari $(a,b)$`, R`Hampiran hanya baik dekat titik singgung; makin jauh makin meleset.`],
      [R`Lupa suku $f(a,b)$ di depan`, R`Bidang singgung harus lewat titik $(a,b,f(a,b))$, sehingga suku konstan itu wajib.`],
      [R`Mengganti $\Delta x$ dengan $x$ penuh`, R`Pakai selisih dari titik acuan: $x-a$ dan $y-b$.`],
    ],
    pra: ['mul-parsial', 'apl-linear'], lanjut: ['mul-kritis'],
  });

  // ---------------------------------------------------------------- 4
  M('mul-kritis', {
    intuisi: R`Di puncak bukit atau dasar lembah, tanah **datar ke segala arah**, jadi kedua turunan parsial nol: $f_x=f_y=0$ (titik kritis). Tetapi datar belum tentu puncak: pelana kuda juga datar di tengahnya, naik di satu arah dan turun di arah lain. Untuk membedakannya, lihat **lengkungan**: kalau lengkungan searah ke semua arah itu puncak atau lembah, kalau berlawanan itu pelana. Pengujinya adalah diskriminan $D=f_{xx}f_{yy}-f_{xy}^{2}$.`,
    konteks: R`Dipakai untuk mencari biaya terendah atau laba tertinggi dua variabel, meminimumkan galat (kuadrat terkecil), dan memodelkan bentuk permukaan.`,
    rumus: [
      [R`f_x=0,\quad f_y=0`, 'Syarat titik kritis.'],
      [R`D=f_{xx}f_{yy}-\bigl(f_{xy}\bigr)^{2}`, 'Diskriminan (determinan Hessian).'],
      [R`D>0,\ f_{xx}>0\ \Rightarrow\ \text{minimum lokal}`, 'Lembah.'],
      [R`D>0,\ f_{xx}<0\ \Rightarrow\ \text{maksimum lokal}`, 'Puncak.'],
      [R`D<0\Rightarrow\text{titik pelana};\qquad D=0\Rightarrow\text{uji gagal}`, 'Dua kasus lain.'],
    ],
    contoh: [
      { judul: 'Satu titik kritis (pemanasan)', soal: R`Klasifikasikan titik kritis $f(x,y)=x^{2}+xy+y^{2}-3x$.`,
        grafik: { xmin: -1, xmax: 5, ymin: -4, ymax: 6, curves: [{ f: (x) => x * x - 4 * x + 1, label: 'irisan f(x, −1)' }], points: [{ x: 2, y: -3, label: 'minimum f = −3' }], caption: R`Irisan di bidang $y=-1$: parabola dengan dasar $-3$ di $x=2$.` },
        langkah: [
          [R`f_x=2x+y-3=0,\qquad f_y=x+2y=0`, 'Kedua turunan parsial sama dengan nol.'],
          [R`x=-2y\ \Rightarrow\ -4y+y-3=0\ \Rightarrow\ y=-1,\ x=2`, R`Substitusi $x=-2y$ ke persamaan pertama.`],
          [R`f_{xx}=2,\quad f_{yy}=2,\quad f_{xy}=1`, 'Turunan kedua.'],
          [R`D=2\cdot2-1^{2}=3>0,\quad f_{xx}=2>0`, 'Minimum lokal.'],
          [R`f(2,-1)=4-2+1-6=-3`, 'Nilai minimum.'],
        ],
        hasil: R`Titik kritis $(2,-1)$: minimum lokal dengan $f=-3$.`,
        cek: () => { const f = (x, y) => x * x + x * y + y * y - 3 * x; return near(pdx(f, 2, -1), 0, 1e-3) && near(pdy(f, 2, -1), 0, 1e-3) && f(2, -1) === -3 && 2 * 2 - 1 > 0; } },
      { judul: 'Titik pelana (jebakan ujian)', soal: R`Tentukan sifat titik kritis $f(x,y)=x^{2}-y^{2}$ di $(0,0)$.`,
        grafik: { xmin: -2, xmax: 2, ymin: -4, ymax: 4, curves: [{ f: (x) => x * x, label: 'f(x, 0) = x²' }, { f: (y) => -y * y, label: 'f(0, y) = −y²' }], points: [{ x: 0, y: 0, label: 'pelana (0, 0)' }], caption: R`Di sepanjang sumbu-$x$ titik itu minimum, di sepanjang sumbu-$y$ maksimum: ciri pelana.` },
        langkah: [
          [R`f_x=2x=0,\qquad f_y=-2y=0\ \Rightarrow\ (0,0)`, 'Titik kritis tunggal.'],
          [R`f_{xx}=2,\quad f_{yy}=-2,\quad f_{xy}=0`, 'Turunan kedua.'],
          [R`D=2(-2)-0^{2}=-4<0`, R`$D$ negatif: lengkungan berlawanan arah.`],
        ],
        hasil: R`Titik pelana (bukan maksimum atau minimum).`,
        cek: () => 2 * -2 - 0 < 0 },
    ],
    jebakan: [
      [R`Titik kritis selalu maksimum atau minimum`, R`Bisa titik pelana ($D<0$). Selalu uji dengan $D$.`],
      [R`Memakai hanya $f_{xx}>0$ untuk menyimpulkan minimum`, R`Syarat minimum adalah $D>0$ **dan** $f_{xx}>0$. Tanpa $D>0$, $f_{xx}>0$ tidak cukup.`],
      [R`Lupa kuadrat pada $f_{xy}$ di rumus $D$`, R`$D=f_{xx}f_{yy}-\bigl(f_{xy}\bigr)^{2}$, bukan $f_{xx}f_{yy}-f_{xy}$.`],
    ],
    pra: ['mul-parsial', 'apl-ekstrem'], lanjut: ['mul-lagrange', 'apl-optimasi'],
  });

  // ---------------------------------------------------------------- 5
  M('mul-lipat', {
    intuisi: R`Integral tunggal menjumlahkan luas strip tipis. **Integral lipat dua** menjumlahkan volume tiang-tiang kecil dengan alas $dA=dx\,dy$ dan tinggi $f(x,y)$: hasilnya volume di bawah permukaan di atas suatu daerah. Cara menghitungnya: **integral berulang**. Integralkan satu peubah dulu (dari dalam ke luar) sambil memperlakukan peubah lain sebagai konstanta, lalu integralkan hasilnya. Gambar daerahnya dulu, karena batas-batasnya dibaca dari gambar.`,
    konteks: R`Dipakai untuk volume, massa pelat dengan kerapatan tidak seragam, pusat massa, dan nilai rata-rata fungsi di suatu daerah.`,
    rumus: [
      [R`\iint_D f\,dA=\int_a^{b}\int_{g_1(x)}^{g_2(x)}f(x,y)\,dy\,dx`, R`Daerah tipe I: $x$ konstan di luar, $y$ dari kurva bawah ke atas.`],
      [R`\iint_D f\,dA=\int_c^{d}\int_{h_1(y)}^{h_2(y)}f(x,y)\,dx\,dy`, 'Daerah tipe II: urutan sebaliknya.'],
      [R`\iint_D 1\,dA=\text{luas }D`, R`Dengan $f=1$ hasilnya luas.`],
      [R`dA=r\,dr\,d\theta,\quad x=r\cos\theta,\ y=r\sin\theta`, R`Koordinat kutub: ingat faktor $r$ (Jacobian).`],
      [R`\text{rata-rata}=\frac{1}{\text{luas}(D)}\iint_D f\,dA`, 'Nilai rata-rata fungsi di daerah.'],
    ],
    contoh: [
      { judul: 'Daerah di antara dua kurva (pemanasan)', soal: R`Hitung $\displaystyle\iint_D xy\,dA$ dengan $D$ dibatasi $y=x^{2}$ dan $y=x$.`,
        grafik: { xmin: -0.3, xmax: 1.4, ymin: -0.2, ymax: 1.4, curves: [{ f: (x) => x, label: 'y = x' }, { f: (x) => x * x, label: 'y = x²' }], shade: { a: 0, b: 1, f: (x) => x, g: (x) => x * x }, caption: R`Untuk tiap $x$ di $[0,1]$, $y$ berjalan dari $x^2$ (bawah) ke $x$ (atas).` },
        langkah: [
          [R`x^{2}\le y\le x,\qquad0\le x\le1`, 'Batas dari gambar: titik potong $x=0$ dan $x=1$.'],
          [R`\int_0^{1}\int_{x^{2}}^{x}xy\,dy\,dx=\int_0^{1}x\Bigl[\frac{y^{2}}{2}\Bigr]_{x^{2}}^{x}dx`, R`Integral dalam terhadap $y$; $x$ konstan.`],
          [R`=\int_0^{1}x\cdot\frac{x^{2}-x^{4}}{2}\,dx=\frac12\int_0^{1}\bigl(x^{3}-x^{5}\bigr)dx`, R`$\frac{x^{2}-x^{4}}{2}$ lalu kalikan $x$.`],
          [R`=\frac12\Bigl(\frac14-\frac16\Bigr)=\frac12\cdot\frac1{12}=\frac1{24}`, 'Hitung.'],
        ],
        hasil: R`$\dfrac{1}{24}$.`,
        cek: () => near(simp((x) => (x * (x * x - x ** 4)) / 2, 0, 1), 1 / 24) },
      { judul: 'Tukar urutan integrasi (jebakan ujian)', soal: R`Hitung $\displaystyle\int_0^{1}\int_{x}^{1}e^{y^{2}}\,dy\,dx$.`,
        grafik: { xmin: -0.2, xmax: 1.3, ymin: -0.1, ymax: 1.3, curves: [{ f: (x) => x, label: 'y = x' }, { f: () => 1, label: 'y = 1' }], shade: { a: 0, b: 1, f: () => 1, g: (x) => x }, caption: R`Daerah segitiga: $0\le x\le y\le1$. Dengan $dx$ di dalam, $x$ berjalan dari 0 ke $y$.` },
        langkah: [
          [R`e^{y^{2}}\ \text{tak punya antiturunan elementer}`, R`Integral dalam terhadap $y$ buntu, jadi tukar urutan.`],
          [R`\text{daerah: }0\le x\le y,\ \ 0\le y\le1`, 'Baca ulang daerah dari gambar.'],
          [R`\int_0^{1}\int_0^{y}e^{y^{2}}\,dx\,dy=\int_0^{1}y\,e^{y^{2}}\,dy`, R`Integral dalam: $e^{y^2}$ konstan terhadap $x$, hasil $y\,e^{y^2}$.`],
          [R`=\Bigl[\tfrac12e^{y^{2}}\Bigr]_0^{1}=\frac{e-1}{2}`, R`Substitusi $u=y^2$.`],
        ],
        hasil: R`$\dfrac{e-1}{2}\approx0{,}859$.`,
        cek: () => near(simp((y) => y * Math.exp(y * y), 0, 1), (Math.E - 1) / 2) },
    ],
    jebakan: [
      [R`Membaca batas tanpa menggambar daerah`, R`Gambar daerah dulu; batas dalam boleh memuat peubah luar, tetapi batas luar harus konstan.`],
      [R`Setelah menukar urutan, batas tetap dipakai apa adanya`, R`Batas harus ditulis ulang dari gambar daerah.`],
      [R`Lupa faktor $r$ pada koordinat kutub`, R`$dA=r\,dr\,d\theta$, bukan $dr\,d\theta$.`],
    ],
    pra: ['mul-parsial', 'int-tentu', 'apl-luas'], lanjut: ['mul-triple', 'mul-garis', 'apl-pusat-massa'],
  });

  // ---------------------------------------------------------------- 6
  M('mul-lagrange', {
    intuisi: R`Kamu ingin mendaki setinggi mungkin, tetapi harus tetap di jalan setapak (kendala). Selama jalan itu **memotong** kontur ketinggian, kamu masih bisa naik dengan mengikuti jalan. Kamu berhenti naik ketika jalan **menyinggung** sebuah kontur. Di titik singgung itu, gradien tinggi dan gradien jalan **sejajar**: $\nabla f=\lambda\nabla g$. Itulah pengali Lagrange: ubah masalah dengan kendala menjadi sistem persamaan.`,
    konteks: R`Dipakai untuk memaksimumkan luas dengan keliling tetap, meminimumkan biaya dengan anggaran tetap, dan masalah ekonomi serta fisika bersyarat lainnya.`,
    rumus: [
      [R`\nabla f=\lambda\,\nabla g,\qquad g(x,y)=k`, 'Dua peubah ditambah satu pengali: tiga persamaan.'],
      [R`f_x=\lambda g_x,\quad f_y=\lambda g_y,\quad g=k`, 'Bentuk komponen.'],
      [R`\mathcal L(x,y,\lambda)=f-\lambda\,(g-k)`, R`Fungsi Lagrange; $\nabla\mathcal L=0$ memberi sistem yang sama.`],
      [R`\lambda=\frac{df^{*}}{dk}`, 'Arti $\\lambda$: laju perubahan nilai optimum bila kendala dilonggarkan.'],
      [R`\text{bandingkan nilai }f\text{ di semua titik kandidat}`, 'Yang terbesar adalah maksimum, yang terkecil adalah minimum.'],
    ],
    contoh: [
      { judul: 'Hasil kali maksimum (pemanasan)', soal: R`Maksimumkan $f(x,y)=xy$ dengan kendala $x+y=10$, $x,y>0$.`,
        grafik: { xmin: 0, xmax: 11, ymin: 0, ymax: 11, curves: [{ f: (x) => 10 - x, label: 'kendala x + y = 10' }, { f: (x) => (x > 0 ? 25 / x : NaN), label: 'kontur xy = 25' }, { f: (x) => (x > 0 ? 12 / x : NaN), label: 'kontur xy = 12' }], points: [{ x: 5, y: 5, label: 'maks (5, 5)' }], caption: R`Kontur $xy=25$ hanya menyinggung garis kendala di $(5,5)$; kontur lebih tinggi tidak menyentuhnya.` },
        langkah: [
          [R`\nabla f=(y,\,x),\qquad\nabla g=(1,\,1)`, R`Dengan $g=x+y$.`],
          [R`y=\lambda,\qquad x=\lambda`, R`Samakan komponen $\nabla f=\lambda\nabla g$.`],
          [R`x=y\ \Rightarrow\ x+y=10\Rightarrow x=y=5`, 'Masukkan ke kendala.'],
          [R`f(5,5)=25`, 'Nilai maksimum.'],
        ],
        hasil: R`Maksimum $25$ di $(5,5)$.`,
        cek: () => { let m = 0, bx = 0; for (let x = 0.01; x < 10; x += 0.01) { const v = x * (10 - x); if (v > m) { m = v; bx = x; } } return near(m, 25, 1e-3) && near(bx, 5, 1e-2); } },
      { judul: 'Jarak terdekat ke garis (jebakan ujian)', soal: R`Minimumkan $f(x,y)=x^{2}+y^{2}$ dengan kendala $x+2y=5$.`,
        grafik: { xmin: -1, xmax: 5, ymin: -1, ymax: 4, curves: [{ f: (x) => (5 - x) / 2, label: 'kendala x + 2y = 5' }, circle(0, 0, Math.sqrt(5), 'kontur f = 5')], points: [{ x: 1, y: 2, label: 'min (1, 2)' }], caption: R`Lingkaran terkecil yang menyentuh garis menyinggungnya di $(1,2)$.` },
        langkah: [
          [R`\nabla f=(2x,\,2y),\qquad\nabla g=(1,\,2)`, 'Gradien fungsi dan kendala.'],
          [R`2x=\lambda,\qquad2y=2\lambda`, 'Samakan komponen.'],
          [R`y=\lambda=2x`, R`Dari kedua persamaan: $y=\lambda$ dan $\lambda=2x$.`],
          [R`x+2(2x)=5\ \Rightarrow\ 5x=5\ \Rightarrow\ x=1,\ y=2`, 'Masukkan ke kendala.'],
          [R`f(1,2)=1+4=5`, 'Nilai minimum.'],
        ],
        hasil: R`Minimum $5$ di $(1,2)$ (jarak terdekat $\sqrt5$).`,
        cek: () => { let m = 1e9; for (let x = -10; x < 10; x += 0.001) { const y = (5 - x) / 2; m = Math.min(m, x * x + y * y); } return near(m, 5, 1e-3); } },
    ],
    jebakan: [
      [R`Menyelesaikan $\nabla f=\lambda\nabla g$ saja tanpa memakai kendala`, R`Tiga persamaan (dua gradien dan $g=k$) harus dipakai bersama.`],
      [R`Menganggap titik kritis Lagrange pasti maksimum`, R`Bandingkan nilai $f$ di semua kandidat, atau periksa batas dan bentuk geometri masalahnya.`],
      [R`Mencoret $\lambda$ yang sama dengan nol`, R`Bila $\lambda=0$ berarti $\nabla f=0$: kandidat ini juga harus diuji.`],
    ],
    pra: ['mul-gradien', 'mul-kritis'], lanjut: ['apl-optimasi', 'apl-surplus'],
  });

  // ---------------------------------------------------------------- 7
  M('mul-garis', {
    intuisi: R`Integral garis menjumlahkan sesuatu **sepanjang lintasan**. Untuk medan gaya $\mathbf F$, $\int_C\mathbf F\cdot d\mathbf r$ adalah **kerja** yang dilakukan gaya saat benda bergerak sepanjang kurva $C$: hanya komponen gaya yang searah lintasan yang berkontribusi. Bila medannya **konservatif** (gradien suatu fungsi $f$), kerja tidak bergantung pada bentuk lintasan, hanya pada titik awal dan akhir, seperti perubahan ketinggian saat mendaki gunung. Teorema Green mengubah integral keliling menjadi integral luas.`,
    konteks: R`Dipakai untuk kerja oleh gaya, sirkulasi cairan, fluks, dan sebagai dasar teorema Stokes dan divergensi.`,
    rumus: [
      [R`\int_C\mathbf F\cdot d\mathbf r=\int_a^{b}\mathbf F(\mathbf r(t))\cdot\mathbf r'(t)\,dt`, R`Parameterisasi $\mathbf r(t)$, $a\le t\le b$.`],
      [R`\mathbf F=\nabla f\Rightarrow\int_C\mathbf F\cdot d\mathbf r=f(B)-f(A)`, 'Teorema dasar integral garis.'],
      [R`\mathbf F=(P,Q)\ \text{konservatif}\iff\frac{\partial P}{\partial y}=\frac{\partial Q}{\partial x}`, R`Uji kekonservatifan pada daerah tanpa lubang.`],
      [R`\oint_C P\,dx+Q\,dy=\iint_D\Bigl(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Bigr)dA`, R`Teorema Green ($C$ berlawanan arah jarum jam).`],
      [R`\text{luas}(D)=\frac12\oint_C(x\,dy-y\,dx)`, 'Luas dari integral keliling.'],
    ],
    contoh: [
      { judul: 'Medan konservatif (pemanasan)', soal: R`Hitung $\int_C\mathbf F\cdot d\mathbf r$ untuk $\mathbf F=(y,\,x)$ sepanjang $C:\ \mathbf r(t)=(t,\,t^{2})$, $0\le t\le1$. Apakah hasilnya bergantung pada lintasan?`,
        grafik: { xmin: -0.2, xmax: 1.4, ymin: -0.2, ymax: 1.4, curves: [{ f: (x) => x * x, label: 'C: y = x²' }, { f: (x) => x, label: 'lintasan lurus y = x' }], points: [{ x: 0, y: 0, label: 'A(0, 0)' }, { x: 1, y: 1, label: 'B(1, 1)' }], caption: R`Dua lintasan berbeda dari $A$ ke $B$ menghasilkan nilai yang sama karena medannya konservatif.` },
        langkah: [
          [R`\mathbf r'(t)=(1,\,2t),\qquad\mathbf F(\mathbf r(t))=(t^{2},\,t)`, R`Masukkan $x=t,\ y=t^2$ ke $\mathbf F=(y,x)$.`],
          [R`\mathbf F\cdot\mathbf r'=t^{2}\cdot1+t\cdot2t=3t^{2}`, 'Hasil kali titik.'],
          [R`\int_0^{1}3t^{2}\,dt=\Bigl[t^{3}\Bigr]_0^{1}=1`, 'Integral.'],
          [R`\mathbf F=\nabla(xy)\ \Rightarrow\ f(B)-f(A)=1\cdot1-0=1`, R`Cek: medan konservatif dengan $f=xy$; $P_y=1=Q_x$.`],
        ],
        hasil: R`$1$, dan tidak bergantung lintasan.`,
        cek: () => near(simp((t) => 3 * t * t, 0, 1), 1) },
      { judul: 'Teorema Green (jebakan ujian)', soal: R`Hitung $\displaystyle\oint_C(-y\,dx+x\,dy)$ untuk lingkaran $x^{2}+y^{2}=4$ berlawanan arah jarum jam.`,
        grafik: { xmin: -3, xmax: 3, ymin: -3, ymax: 3, curves: [circle(0, 0, 2, 'C: x² + y² = 4')], points: [{ x: 0, y: 0, label: 'D: luas 4π' }], caption: R`Integral keliling sama dengan $2\times$ luas daerah di dalamnya.` },
        langkah: [
          [R`P=-y,\ \ Q=x\ \Rightarrow\ \frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}=1-(-1)=2`, 'Pasang pada Green.'],
          [R`\oint=\iint_D2\,dA=2\cdot\text{luas}(D)`, 'Integral konstanta 2 atas daerah.'],
          [R`=2\cdot\pi(2)^{2}=8\pi`, 'Luas lingkaran jari-jari 2 adalah $4\\pi$.'],
          [R`\text{Cek langsung: }x=2\cos t,\,y=2\sin t\Rightarrow\int_0^{2\pi}(4\sin^{2}t+4\cos^{2}t)\,dt=8\pi`, 'Lewat parameterisasi hasilnya sama.'],
        ],
        hasil: R`$8\pi\approx25{,}13$.`,
        cek: () => near(simp(() => 4, 0, 2 * Math.PI), 8 * Math.PI) },
    ],
    jebakan: [
      [R`Memakai $\int P\,dx$ biasa tanpa parameterisasi`, R`Ganti $x,y$ dan $dx,dy$ dengan fungsi $t$ dan $x'(t)\,dt$, $y'(t)\,dt$ terlebih dahulu.`],
      [R`Green dipakai untuk kurva searah jarum jam`, R`Green berlaku untuk arah **berlawanan** jarum jam; searah jarum jam memberi tanda negatif.`],
      [R`Mengira semua medan konservatif`, R`Medan $(-y,x)$ tidak konservatif ($P_y=-1\neq Q_x=1$); kerjanya bergantung lintasan (nol hanya bila daerahnya bebas rotasi).`],
    ],
    pra: ['mul-lipat', 'mul-gradien', 'apl-busur'], lanjut: ['pd-eksak'],
  });

  // ---------------------------------------------------------------- 8
  M('mul-triple', {
    intuisi: R`Integral lipat tiga adalah naik satu dimensi dari lipat dua: kita menjumlahkan $f(x,y,z)$ pada kotak-kotak kecil bervolume $dV=dx\,dy\,dz$ di dalam benda padat. Dengan $f=1$ hasilnya **volume**; dengan $f=$ kerapatan hasilnya **massa**. Cara menghitungnya sama: integral berulang dari dalam ke luar. Untuk benda bulat seperti tabung, **koordinat silinder** ($r,\theta,z$) memangkas pekerjaan, asalkan faktor $r$ tidak lupa.`,
    konteks: R`Dipakai untuk volume benda tiga dimensi, massa dan pusat massa benda dengan kerapatan variabel, serta momen inersia.`,
    rumus: [
      [R`\iiint_E f\,dV=\int\!\!\int\!\!\int f(x,y,z)\,dz\,dy\,dx`, R`Batas dalam boleh memuat peubah luar.`],
      [R`\iiint_E 1\,dV=\text{volume}(E)`, 'Volume sebagai integral.'],
      [R`dV=r\,dz\,dr\,d\theta,\quad x=r\cos\theta,\ y=r\sin\theta`, 'Koordinat silinder (faktor $r$).'],
      [R`dV=\rho^{2}\sin\phi\,d\rho\,d\phi\,d\theta`, 'Koordinat bola.'],
      [R`\text{massa}=\iiint_E\delta\,dV`, R`$\delta(x,y,z)$ adalah kerapatan.`],
    ],
    contoh: [
      { judul: 'Balok (pemanasan)', soal: R`Hitung $\displaystyle\iiint_E xyz\,dV$ untuk $E=[0,1]\times[0,2]\times[0,3]$.`,
        grafik: { xmin: -0.3, xmax: 1.4, ymin: -0.3, ymax: 2.4, curves: [{ f: () => 2, label: 'y = 2' }, { f: () => 0, label: 'y = 0' }], shade: { a: 0, b: 1, f: () => 2, g: () => 0 }, caption: R`Alas balok di bidang-$xy$: persegi panjang $1\times2$; tinggi balok 3 ke arah $z$.` },
        langkah: [
          [R`\int_0^{3}xyz\,dz=xy\Bigl[\frac{z^{2}}{2}\Bigr]_0^{3}=\frac92xy`, 'Integral dalam terhadap $z$.'],
          [R`\int_0^{2}\frac92xy\,dy=\frac92x\Bigl[\frac{y^{2}}{2}\Bigr]_0^{2}=9x`, 'Integral terhadap $y$.'],
          [R`\int_0^{1}9x\,dx=\frac92`, 'Integral terhadap $x$.'],
        ],
        hasil: R`$\dfrac92$.`,
        cek: () => near(simp((x) => x, 0, 1) * simp((y) => y, 0, 2) * simp((z) => z, 0, 3), 4.5) },
      { judul: 'Koordinat silinder (jebakan ujian)', soal: R`Hitung $\displaystyle\iiint_E z\,dV$ dengan $E$ tabung $x^{2}+y^{2}\le4$, $0\le z\le3$.`,
        grafik: { xmin: -3, xmax: 3, ymin: -3, ymax: 3, curves: [circle(0, 0, 2, 'alas: r = 2')], points: [{ x: 0, y: 0, label: 'sumbu tabung' }], caption: R`Alas tabung berupa lingkaran jari-jari 2; tinggi 3.` },
        langkah: [
          [R`0\le r\le2,\quad0\le\theta\le2\pi,\quad0\le z\le3`, 'Batas koordinat silinder.'],
          [R`\iiint z\,dV=\int_0^{2\pi}\int_0^{2}\int_0^{3}z\cdot r\,dz\,dr\,d\theta`, R`Ingat faktor $r$ dari $dV$.`],
          [R`\int_0^{3}z\,dz=\frac92,\qquad\int_0^{2}r\,dr=2,\qquad\int_0^{2\pi}d\theta=2\pi`, 'Integral terpisah karena batasnya konstan.'],
          [R`\frac92\cdot2\cdot2\pi=18\pi`, 'Kalikan ketiganya.'],
        ],
        hasil: R`$18\pi\approx56{,}55$.`,
        cek: () => near(simp((z) => z, 0, 3) * simp((r) => r, 0, 2) * 2 * Math.PI, 18 * Math.PI) },
    ],
    jebakan: [
      [R`Menghapus faktor $r$ pada koordinat silinder`, R`$dV=r\,dz\,dr\,d\theta$. Tanpa $r$ hasilnya salah.`],
      [R`Urutan integral dibalik tanpa menyesuaikan batas`, R`Bila ada batas yang memuat peubah lain, urutannya menentukan: peubah luar harus punya batas konstan.`],
      [R`Mengintegralkan terhadap $r$ tetapi memakai $x,y$ di integran`, R`Ganti $x^2+y^2$ dengan $r^2$ dan seterusnya.`],
    ],
    pra: ['mul-lipat'], lanjut: ['apl-pusat-massa'],
  });
})();

;
