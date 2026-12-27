/* gen_zmateri6.js */
/* gen_zmateri6.js: materi lengkap tahap 2c: bab Aplikasi Integral (12 topik). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, AR = KC.AR, near = KC.mnear, simp = KC.msimp;
  // daerah di antara f (atas) dan g (bawah) dari a ke b
  const AB = (f, g, a, b, xmin, xmax, o = {}) => ({ xmin, xmax, ymin: o.ymin, ymax: o.ymax, curves: [{ f, label: o.fl || 'f(x)' }, { f: g, label: o.gl || 'g(x)' }].concat(o.extra || []), shade: { a, b, f, g }, points: o.points || [], vlines: o.vlines, caption: o.cap });

  // ---------------------------------------------------------------- 1
  M('apl-luas', {
    intuisi: R`Untuk luas daerah di antara dua kurva, **iris daerahnya tegak** menjadi strip tipis selebar $dx$. Tinggi tiap strip adalah jarak vertikal antara kurva atas dan kurva bawah, yaitu $f(x)-g(x)$. Integral adalah cara menjumlahkan semua strip tipis itu. Kalau kurva atas dan bawah bertukar tempat di tengah selang, kita harus **memecah** selangnya.`,
    konteks: R`Dipakai untuk luas daerah yang dibatasi dua atau lebih kurva, termasuk daerah di bawah kurva (jika $g=0$), dan sebagai dasar volume benda putar.`,
    rumus: [
      [R`A=\int_a^b\bigl[f(x)-g(x)\bigr]dx\qquad(f\ge g\text{ pada }[a,b])`, 'Kurva atas dikurangi kurva bawah.'],
      [R`A=\int_a^b\bigl|f(x)-g(x)\bigr|dx`, R`Bentuk umum bila kurva berpotongan di dalam selang: pecah di titik potong.`],
      [R`\text{Batas }a,b:\ f(x)=g(x)`, 'Titik potong kurva menjadi batas integrasi.'],
      [R`A=\int_a^b f\,dx\ \ (g=0,\ f\ge0)`, 'Luas di bawah kurva di atas sumbu-$x$.'],
      [R`A=\sum_k\int_{c_{k-1}}^{c_k}\bigl|f-g\bigr|dx`, 'Pecah di setiap titik potong.'],
    ],
    contoh: [
      { judul: 'Dua kurva (pemanasan)', soal: R`Hitung luas daerah yang dibatasi $y=x$ dan $y=x^{2}$.`,
        grafik: AB((x) => x, (x) => x * x, 0, 1, -0.3, 1.5, { ymin: -0.2, ymax: 1.6, fl: 'y = x', gl: 'y = x²', cap: R`Kedua kurva berpotongan di $(0,0)$ dan $(1,1)$; di antaranya $y=x$ berada di atas.` }),
        langkah: [
          [R`x=x^{2}\;\Rightarrow\;x(1-x)=0\;\Rightarrow\;x=0,\ 1`, 'Titik potong menjadi batas.'],
          [R`0<x<1:\ x>x^{2}`, R`Uji $x=\frac12$: $\frac12>\frac14$. Jadi $y=x$ di atas.`],
          [R`A=\int_0^{1}(x-x^{2})dx=\Bigl[\tfrac{x^{2}}{2}-\tfrac{x^{3}}{3}\Bigr]_0^{1}`, 'Atas dikurangi bawah.'],
          [R`=\tfrac12-\tfrac13=\tfrac16`, 'Hitung.'],
        ],
        hasil: R`$\dfrac16$.`,
        cek: () => near(simp((x) => x - x * x, 0, 1), 1 / 6) },
      { judul: 'Kurva bertukar posisi (jebakan ujian)', soal: R`Hitung luas daerah antara $y=x^{3}$ dan $y=x$ pada $-1\le x\le1$.`,
        grafik: AB((x) => x ** 3, (x) => x, -1, 1, -1.4, 1.4, { ymin: -1.4, ymax: 1.4, fl: 'y = x³', gl: 'y = x', cap: R`Kurva berpotongan di $x=-1,0,1$. Di kiri 0, $x^3$ di atas $x$; di kanan 0 sebaliknya.` }),
        langkah: [
          [R`x^{3}=x\Rightarrow x(x^{2}-1)=0\Rightarrow x=-1,\,0,\,1`, 'Tiga titik potong, jadi dua daerah.'],
          [R`-1<x<0:\ x^{3}>x;\qquad 0<x<1:\ x>x^{3}`, R`Uji $x=-\frac12$: $-\frac18>-\frac12$. Uji $x=\frac12$: $\frac12>\frac18$.`],
          [R`A=\int_{-1}^{0}(x^{3}-x)dx+\int_0^{1}(x-x^{3})dx`, 'Pecah; tiap bagian atas dikurangi bawah.'],
          [R`=\Bigl[\tfrac{x^{4}}{4}-\tfrac{x^{2}}{2}\Bigr]_{-1}^{0}+\Bigl[\tfrac{x^{2}}{2}-\tfrac{x^{4}}{4}\Bigr]_0^{1}=\tfrac14+\tfrac14`, R`Tiap bagian $=\frac14$ (simetri ganjil).`],
          [R`A=\tfrac12`, 'Jumlah.'],
        ],
        hasil: R`$\dfrac12$.`,
        cek: () => near(simp((x) => Math.abs(x ** 3 - x), -1, 1, 8000), 0.5, 1e-4) },
    ],
    jebakan: [
      [R`Menghitung $\int_{-1}^{1}(x^{3}-x)dx=0$ sebagai luas`, R`Kurva bertukar posisi, sehingga bagian-bagiannya saling meniadakan. Pecah di $x=0$ dan jumlahkan luas positif.`],
      [R`Mengurangi bawah dikurangi atas (hasil negatif) lalu menyalahkan angka`, R`Atas dikurangi bawah. Luas tidak pernah negatif.`],
      [R`Memakai batas dari soal padahal batas sebenarnya adalah titik potong`, R`Bila daerah "dibatasi oleh kurva-kurva", batasnya adalah titik potong, bukan angka dari soal.`],
    ],
    pra: ['int-tentu', 'int-mutlak'], lanjut: ['apl-luas-y', 'apl-cakram', 'apl-surplus'],
  });

  // ---------------------------------------------------------------- 2
  M('apl-luas-y', {
    intuisi: R`Kadang daerah lebih mudah diiris **mendatar** (strip setebal $dy$). Tiap strip membentang dari kurva kiri ke kurva kanan, jadi panjangnya adalah $x_{\text{kanan}}-x_{\text{kiri}}$ dan variabel integrasinya $y$. Ini berguna ketika kurva lebih natural ditulis sebagai $x=h(y)$ (parabola menyamping), atau ketika irisan tegak mengharuskan memecah selang menjadi beberapa bagian.`,
    konteks: R`Dipakai bila memecah menurut $x$ memerlukan dua atau tiga integral, tetapi menurut $y$ cukup satu. Kuncinya: gambar daerahnya lebih dulu.`,
    rumus: [
      [R`A=\int_{c}^{d}\bigl[x_{\text{kanan}}(y)-x_{\text{kiri}}(y)\bigr]dy`, R`Batas $c,d$ adalah nilai $y$ terendah dan tertinggi daerah.`],
      [R`y=f(x)\iff x=f^{-1}(y)`, R`Tulis ulang tiap kurva sebagai $x$ terhadap $y$.`],
      [R`\text{Titik potong: samakan }x_{\text{kanan}}=x_{\text{kiri}}\ \text{lalu selesaikan untuk }y`, 'Batas dalam $y$.'],
      [R`A_x=A_y`, 'Luas tidak bergantung pada cara mengiris. Gunakan sebagai pemeriksaan.'],
    ],
    contoh: [
      { judul: 'Parabola menyamping (pemanasan)', soal: R`Hitung luas daerah yang dibatasi $x=y^{2}$ dan $x=y+2$.`,
        grafik: { xmin: -0.5, xmax: 5.5, ymin: -1.6, ymax: 2.6, curves: [{ param: (t) => [t * t, t], t0: -1.5, t1: 2.2, label: 'x = y²' }, { f: (x) => x - 2, label: 'x = y + 2' }], points: [{ x: 1, y: -1, label: '(1, −1)' }, { x: 4, y: 2, label: '(4, 2)' }], caption: R`Iris mendatar: tiap strip dari parabola ($x=y^2$, kiri) ke garis ($x=y+2$, kanan).` },
        langkah: [
          [R`y^{2}=y+2\Rightarrow y^{2}-y-2=0\Rightarrow(y-2)(y+1)=0`, 'Batas dalam $y$: $y=-1$ dan $y=2$.'],
          [R`x_{\text{kanan}}=y+2,\qquad x_{\text{kiri}}=y^{2}`, R`Uji $y=0$: $x=2$ (garis) dan $x=0$ (parabola); garis di kanan.`],
          [R`A=\int_{-1}^{2}(y+2-y^{2})\,dy=\Bigl[\tfrac{y^{2}}{2}+2y-\tfrac{y^{3}}{3}\Bigr]_{-1}^{2}`, 'Antiturunan.'],
          [R`=\bigl(2+4-\tfrac83\bigr)-\bigl(\tfrac12-2+\tfrac13\bigr)=\tfrac{10}{3}+\tfrac76=\tfrac92`, R`$\frac{10}{3}=\frac{20}{6}$ dan $\frac76$; jumlah $\frac{27}{6}$.`],
        ],
        hasil: R`$\dfrac92$.`,
        cek: () => near(simp((y) => y + 2 - y * y, -1, 2), 4.5) },
      { judul: 'Satu integral lawan dua', soal: R`Hitung luas daerah yang dibatasi $y=\sqrt x$, $y=x-2$, dan sumbu-$x$.`,
        grafik: AB(Math.sqrt, (x) => Math.max(0, x - 2), 0, 4, -0.3, 4.6, { ymin: -0.3, ymax: 2.4, fl: 'y = √x', gl: 'y = x − 2', cap: R`Daerah ini terdiri dari dua bagian bila diiris tegak, tetapi satu bagian bila diiris mendatar.` }),
        langkah: [
          [R`x=y^{2}\ (\text{kiri}),\qquad x=y+2\ (\text{kanan}),\qquad 0\le y\le2`, 'Tulis tiap kurva sebagai $x$; titik potong $\\sqrt x=x-2$ di $(4,2)$.'],
          [R`A=\int_0^{2}(y+2-y^{2})\,dy`, 'Satu integral saja.'],
          [R`=\Bigl[\tfrac{y^{2}}{2}+2y-\tfrac{y^{3}}{3}\Bigr]_0^{2}=2+4-\tfrac83`, 'Antiturunan dan substitusi.'],
          [R`A=\tfrac{10}{3}`, R`$6-\frac83=\frac{10}{3}$.`],
          [R`\text{Cek dengan }dx:\ \int_0^{4}\sqrt x\,dx-\int_2^{4}(x-2)dx=\tfrac{16}{3}-2=\tfrac{10}{3}`, 'Cara lain, hasilnya sama.'],
        ],
        hasil: R`$\dfrac{10}{3}$.`,
        cek: () => near(simp((y) => y + 2 - y * y, 0, 2), 10 / 3) && near(16 / 3 - 2, 10 / 3) },
    ],
    jebakan: [
      [R`Memakai $y_{\text{atas}}-y_{\text{bawah}}$ bersama $dy$`, R`Dengan $dy$, selisihnya horizontal: $x_{\text{kanan}}-x_{\text{kiri}}$.`],
      [R`Menentukan kanan dan kiri tanpa menguji`, R`Ambil satu nilai $y$ di dalam selang dan bandingkan kedua $x$.`],
      [R`Memakai batas $x$ sebagai batas $y$`, R`Batas integrasi harus nilai $y$ di titik-titik potong.`],
    ],
    pra: ['apl-luas'], lanjut: ['apl-cakram', 'apl-kulit'],
  });

  // ---------------------------------------------------------------- 3
  M('apl-cakram', {
    intuisi: R`Putar sebuah daerah datar mengelilingi garis, dan terbentuk benda pejal. Iris benda itu **tegak lurus sumbu putar**: tiap irisan berupa cakram tipis (lingkaran penuh) atau cincin (cakram berlubang). Volume satu cakram adalah luas lingkaran $\pi r^{2}$ kali tebalnya, lalu semuanya dijumlahkan dengan integral.`,
    konteks: R`Dipakai untuk volume benda putar seperti kerucut, bola, vas, dan bejana, serta untuk menurunkan rumus geometri volume.`,
    rumus: [
      [R`V=\pi\int_a^b\bigl[f(x)\bigr]^{2}dx`, R`Cakram: putar $y=f(x)$ mengelilingi sumbu-$x$.`],
      [R`V=\pi\int_a^b\Bigl(\bigl[R(x)\bigr]^{2}-\bigl[r(x)\bigr]^{2}\Bigr)dx`, R`Cincin: $R$ jari-jari luar, $r$ jari-jari dalam. Kuadratkan **masing-masing**, bukan $(R-r)^2$.`],
      [R`V=\pi\int_c^{d}\bigl[g(y)\bigr]^{2}dy`, 'Putar mengelilingi sumbu-$y$ dengan irisan mendatar.'],
      [R`\text{Sumbu }y=k:\ R=|f-k|,\quad r=|g-k|`, 'Jari-jari dihitung dari sumbu putar.'],
    ],
    contoh: [
      { judul: 'Cakram penuh (pemanasan)', soal: R`Daerah di bawah $y=\sqrt x$ untuk $0\le x\le4$ diputar mengelilingi sumbu-$x$. Hitung volumenya.`,
        grafik: AB(Math.sqrt, () => 0, 0, 4, -0.4, 4.6, { ymin: -0.3, ymax: 2.4, fl: 'y = √x', gl: 'sumbu-x', cap: R`Tiap irisan tegak adalah cakram berjari-jari $\sqrt x$.` }),
        langkah: [
          [R`r(x)=\sqrt x`, 'Jari-jari cakram di $x$.'],
          [R`V=\pi\int_0^{4}(\sqrt x)^{2}dx=\pi\int_0^{4}x\,dx`, R`Kuadrat akar menghilangkan akar: $(\sqrt x)^2=x$.`],
          [R`=\pi\Bigl[\tfrac{x^{2}}{2}\Bigr]_0^{4}=8\pi`, R`$\frac{16}{2}=8$.`],
        ],
        hasil: R`$8\pi\approx25{,}13$.`,
        cek: () => near(Math.PI * simp((x) => x, 0, 4), 8 * Math.PI) },
      { judul: 'Cincin (washer)', soal: R`Daerah di antara $y=x$ dan $y=x^{2}$ diputar mengelilingi sumbu-$x$. Hitung volumenya.`,
        grafik: AB((x) => x, (x) => x * x, 0, 1, -0.2, 1.4, { ymin: -0.1, ymax: 1.3, fl: 'R = x (luar)', gl: 'r = x² (dalam)', cap: R`Irisan tegak berupa cincin: jari-jari luar $x$, jari-jari dalam $x^2$.` }),
        langkah: [
          [R`R=x\ (\text{luar}),\qquad r=x^{2}\ (\text{dalam}),\qquad 0\le x\le1`, 'Titik potong $x=0$ dan $x=1$.'],
          [R`V=\pi\int_0^{1}\bigl(x^{2}-x^{4}\bigr)dx`, R`$R^2-r^2=x^2-(x^2)^2$. Bukan $(x-x^2)^2$!`],
          [R`=\pi\Bigl[\tfrac{x^{3}}{3}-\tfrac{x^{5}}{5}\Bigr]_0^{1}=\pi\Bigl(\tfrac13-\tfrac15\Bigr)`, 'Antiturunan.'],
          [R`=\frac{2\pi}{15}`, R`$\frac13-\frac15=\frac{2}{15}$.`],
        ],
        hasil: R`$\dfrac{2\pi}{15}\approx0{,}419$.`,
        cek: () => near(Math.PI * simp((x) => x * x - x ** 4, 0, 1), (2 * Math.PI) / 15) },
    ],
    jebakan: [
      [R`$V=\pi\int\bigl(R-r\bigr)^{2}dx$ untuk cincin`, R`$V=\pi\int\bigl(R^{2}-r^{2}\bigr)dx$. Volume = volume luar $-$ volume lubang.`],
      [R`Lupa $\pi$, atau memakai $2\pi$`, R`Cakram memakai $\pi r^{2}$. Faktor $2\pi$ milik metode kulit tabung.`],
      [R`Salah jari-jari saat sumbu putar bukan sumbu koordinat`, R`Jari-jari = jarak ke sumbu putar. Untuk $y=-1$: $R=f(x)+1$.`],
    ],
    pra: ['apl-luas', 'int-tentu'], lanjut: ['apl-kulit', 'apl-penampang', 'apl-permukaan'],
  });

  // ---------------------------------------------------------------- 4
  M('apl-kulit', {
    intuisi: R`Daripada mengiris benda putar tegak lurus sumbu putar, iris **sejajar** sumbu putar: tiap irisan adalah "kulit tabung" tipis, seperti lapisan kertas yang digulung. Kulit dengan jari-jari $x$, tinggi $f(x)$, dan tebal $dx$ jika dibentangkan menjadi persegi panjang berukuran $2\pi x\times f(x)\times dx$. Metode ini sering lebih mudah ketika mengelilingi sumbu-$y$ untuk fungsi $y=f(x)$.`,
    konteks: R`Dipakai bila metode cakram memaksa kita menyelesaikan $x$ dalam $y$ yang sulit, atau mengelilingi garis tegak seperti $x=2$.`,
    rumus: [
      [R`V=2\pi\int_a^b x\,f(x)\,dx`, R`Putar daerah di bawah $y=f(x)$, $a\ge0$, mengelilingi sumbu-$y$.`],
      [R`V=2\pi\int_a^b(\text{jari-jari})\,(\text{tinggi})\,dx`, 'Bentuk umum: jari-jari = jarak ke sumbu putar.'],
      [R`\text{Sumbu }x=k:\ \text{jari-jari}=|x-k|`, 'Garis tegak selain sumbu-$y$.'],
      [R`\text{kulit}\ \leftrightarrow\ \text{iris sejajar sumbu putar};\quad\text{cakram}\ \leftrightarrow\ \text{iris tegak lurus}`, 'Kunci memilih metode.'],
    ],
    contoh: [
      { judul: 'Mengelilingi sumbu-y (pemanasan)', soal: R`Daerah di bawah $y=x^{2}$ pada $0\le x\le2$ diputar mengelilingi sumbu-$y$. Hitung volumenya dengan kulit tabung.`,
        grafik: AR((x) => x * x, 0, 2, -0.4, 2.6, { ymin: -0.4, ymax: 4.6, fl: 'y = x²', cap: R`Irisan tegak berjarak $x$ dari sumbu-$y$ dan tingginya $x^2$; diputar menjadi kulit tabung.` }),
        langkah: [
          [R`\text{jari-jari}=x,\qquad \text{tinggi}=x^{2},\qquad\text{tebal}=dx`, 'Satu kulit.'],
          [R`V=2\pi\int_0^{2}x\cdot x^{2}dx=2\pi\int_0^{2}x^{3}dx`, 'Pasang rumus.'],
          [R`=2\pi\Bigl[\tfrac{x^{4}}{4}\Bigr]_0^{2}=2\pi\cdot4=8\pi`, R`$\frac{16}{4}=4$.`],
        ],
        hasil: R`$8\pi\approx25{,}13$.`,
        cek: () => near(2 * Math.PI * simp((x) => x ** 3, 0, 2), 8 * Math.PI) },
      { judul: 'Sumbu putar $x=2$ (jebakan ujian)', soal: R`Daerah di antara $y=x-x^{2}$ dan sumbu-$x$ ($0\le x\le1$) diputar mengelilingi garis $x=2$. Hitung volumenya.`,
        grafik: AR((x) => x - x * x, 0, 1, -0.2, 2.4, { ymin: -0.1, ymax: 0.5, vlines: [{ x: 2, label: 'sumbu putar x = 2' }], fl: 'y = x − x²', cap: R`Jari-jari tiap kulit adalah jarak $2-x$ dari sumbu putar.` }),
        langkah: [
          [R`\text{jari-jari}=2-x,\qquad\text{tinggi}=x-x^{2}`, R`Daerah berada di kiri sumbu putar, jadi jarak $=2-x$ (bukan $x$).`],
          [R`V=2\pi\int_0^{1}(2-x)(x-x^{2})\,dx`, 'Pasang rumus.'],
          [R`(2-x)(x-x^{2})=2x-3x^{2}+x^{3}`, R`Jabarkan: $2x-2x^2-x^2+x^3$.`],
          [R`V=2\pi\Bigl[x^{2}-x^{3}+\tfrac{x^{4}}{4}\Bigr]_0^{1}=2\pi\cdot\tfrac14`, R`$1-1+\frac14=\frac14$.`],
          [R`V=\frac{\pi}{2}`, 'Hasil.'],
        ],
        hasil: R`$\dfrac{\pi}{2}\approx1{,}571$.`,
        cek: () => near(2 * Math.PI * simp((x) => (2 - x) * (x - x * x), 0, 1), Math.PI / 2) },
    ],
    jebakan: [
      [R`Memakai $V=2\pi\int f(x)\,dx$ (lupa jari-jari $x$)`, R`$V=2\pi\int x\,f(x)\,dx$. Faktor $x$ adalah jari-jari kulit.`],
      [R`Jari-jari ditulis $x$ untuk sumbu putar $x=2$`, R`Jari-jari = jarak ke sumbu putar, yaitu $2-x$ di sini.`],
      [R`Mencampur dengan cakram: $\pi$ dan $2\pi$ tertukar`, R`Cakram: $\pi\int R^{2}$. Kulit: $2\pi\int(\text{jari-jari})(\text{tinggi})$.`],
    ],
    pra: ['apl-cakram'], lanjut: ['apl-penampang', 'apl-pusat-massa'],
  });

  // ---------------------------------------------------------------- 5
  M('apl-penampang', {
    intuisi: R`Kalau kamu mengiris roti tawar, tiap irisan punya luas penampang tertentu. Volume seluruh roti adalah jumlah luas semua irisan dikali ketebalannya. Itulah ide **volume dengan penampang diketahui**: bila luas penampang pada posisi $x$ adalah $A(x)$, volume adalah $\int A(x)\,dx$. Bentuk penampang (persegi, setengah lingkaran, segitiga sama sisi) menentukan rumus $A(x)$ dari lebar alas pada $x$.`,
    konteks: R`Dipakai untuk benda yang alasnya daerah datar tetapi penampang tegaknya bentuk tertentu (bukan hasil putaran). Cakram adalah kasus khusus dengan penampang lingkaran.`,
    rumus: [
      [R`V=\int_a^b A(x)\,dx`, R`$A(x)$ = luas penampang yang tegak lurus sumbu-$x$ di posisi $x$.`],
      [R`s(x)=\text{lebar alas di }x=f(x)-g(x)`, 'Panjang sisi alas yang dipakai penampang.'],
      [R`A_{\square}=s^{2},\quad A_{\triangle}=\frac{\sqrt3}{4}s^{2},\quad A_{\text{setengah lingkaran}}=\frac{\pi}{8}s^{2}`, R`Penampang dengan $s$ sebagai sisi atau diameter.`],
      [R`A_{\text{lingkaran}}=\pi r^{2}\Rightarrow\text{cakram}`, 'Benda putar adalah kasus khusus.'],
    ],
    contoh: [
      { judul: 'Penampang persegi (pemanasan)', soal: R`Alas sebuah benda adalah cakram $x^{2}+y^{2}\le4$. Penampang tegak lurus sumbu-$x$ berbentuk persegi dengan sisi pada alas. Hitung volumenya.`,
        grafik: { xmin: -2.6, xmax: 2.6, ymin: -2.4, ymax: 2.4, curves: [{ param: (t) => [2 * Math.cos(t), 2 * Math.sin(t)], t0: 0, t1: 2 * Math.PI, label: 'alas x² + y² = 4' }, { param: (t) => [1, -Math.sqrt(3) + 2 * Math.sqrt(3) * t], t0: 0, t1: 1, label: 'sisi persegi di x = 1' }], caption: R`Di posisi $x$, sisi persegi membentang dari $y=-\sqrt{4-x^2}$ ke $y=\sqrt{4-x^2}$.` },
        langkah: [
          [R`s(x)=2\sqrt{4-x^{2}}`, 'Panjang sisi = lebar alas di $x$.'],
          [R`A(x)=s^{2}=4(4-x^{2})`, 'Luas persegi.'],
          [R`V=\int_{-2}^{2}4(4-x^{2})\,dx=2\cdot4\int_0^{2}(4-x^{2})dx`, 'Integran genap: kali dua dari selang $[0,2]$.'],
          [R`=8\Bigl[4x-\tfrac{x^{3}}{3}\Bigr]_0^{2}=8\Bigl(8-\tfrac83\Bigr)=\frac{128}{3}`, R`$8-\frac83=\frac{16}{3}$, lalu $8\cdot\frac{16}{3}$.`],
        ],
        hasil: R`$\dfrac{128}{3}\approx42{,}67$.`,
        cek: () => near(simp((x) => 4 * (4 - x * x), -2, 2), 128 / 3) },
      { judul: 'Penampang segitiga sama sisi', soal: R`Alas benda adalah daerah di bawah $y=\sqrt x$ untuk $0\le x\le4$ di atas sumbu-$x$. Penampang tegak lurus sumbu-$x$ berbentuk segitiga sama sisi dengan sisi pada alas. Hitung volumenya.`,
        grafik: AR(Math.sqrt, 0, 4, -0.4, 4.6, { ymin: -0.3, ymax: 2.4, fl: 'alas: y = √x', cap: R`Sisi segitiga di $x$ adalah $s=\sqrt x$ (dari sumbu-$x$ ke kurva).` }),
        langkah: [
          [R`s(x)=\sqrt x-0=\sqrt x`, 'Panjang sisi alas.'],
          [R`A(x)=\frac{\sqrt3}{4}s^{2}=\frac{\sqrt3}{4}x`, R`Luas segitiga sama sisi $\frac{\sqrt3}{4}s^2$ dan $s^2=x$.`],
          [R`V=\frac{\sqrt3}{4}\int_0^{4}x\,dx=\frac{\sqrt3}{4}\cdot8`, R`$\int_0^4x\,dx=8$.`],
          [R`V=2\sqrt3\approx3{,}464`, 'Hasil.'],
        ],
        hasil: R`$2\sqrt3\approx3{,}46$.`,
        cek: () => near((Math.sqrt(3) / 4) * simp((x) => x, 0, 4), 2 * Math.sqrt(3)) },
    ],
    jebakan: [
      [R`Memakai $A=s$ (panjang sisi) bukan luas`, R`$A(x)$ adalah **luas**: kuadratkan sisi untuk persegi, dan seterusnya.`],
      [R`Menganggap sisi $=f(x)$ padahal alas dibatasi dua kurva`, R`$s(x)=f(x)-g(x)$ atau lebar penuh di $x$ (untuk lingkaran, $2\sqrt{r^2-x^2}$).`],
      [R`Salah rumus luas segitiga atau setengah lingkaran`, R`Segitiga sama sisi $\frac{\sqrt3}{4}s^{2}$; setengah lingkaran berdiameter $s$: $\frac{\pi}{8}s^{2}$.`],
    ],
    pra: ['apl-cakram', 'apl-luas'], lanjut: ['mul-triple', 'apl-pusat-massa'],
  });

  // ---------------------------------------------------------------- 6
  M('apl-busur', {
    intuisi: R`Untuk mengukur panjang kurva, bayangkan kurva dipecah menjadi segmen-segmen kecil yang hampir lurus. Tiap segmen punya perubahan $dx$ mendatar dan $dy$ tegak, sehingga panjangnya (dari Pythagoras) adalah $\sqrt{dx^{2}+dy^{2}}=\sqrt{1+(dy/dx)^{2}}\,dx$. Integral menjumlahkan semua segmen itu. Makin curam kurva, makin panjang tiap segmen.`,
    konteks: R`Dipakai untuk panjang kabel, jalan, lintasan roket, serta kurva berbentuk lingkaran, parabola, katenari, dan kurva parametrik.`,
    rumus: [
      [R`L=\int_a^b\sqrt{1+\bigl[f'(x)\bigr]^{2}}\,dx`, R`Syarat: $f'$ kontinu pada $[a,b]$.`],
      [R`L=\int_c^{d}\sqrt{1+\bigl[g'(y)\bigr]^{2}}\,dy`, 'Bila kurva ditulis $x=g(y)$.'],
      [R`L=\int_{\alpha}^{\beta}\sqrt{\Bigl(\frac{dx}{dt}\Bigr)^{2}+\Bigl(\frac{dy}{dt}\Bigr)^{2}}\,dt`, 'Kurva parametrik.'],
      [R`ds=\sqrt{dx^{2}+dy^{2}}`, 'Elemen panjang busur.'],
      [R`\text{Trik: pilih }f\text{ agar }1+f'^{2}\text{ menjadi kuadrat sempurna}`, 'Soal ujian biasanya dirancang demikian.'],
    ],
    contoh: [
      { judul: 'Pangkat 3/2 (pemanasan)', soal: R`Hitung panjang kurva $y=\dfrac23x^{3/2}$ dari $x=0$ sampai $x=3$.`,
        grafik: { xmin: -0.3, xmax: 3.4, ymin: -0.3, ymax: 3.8, curves: [{ f: (x) => (2 / 3) * x ** 1.5, label: 'y = (2/3) x^{3/2}' }], points: [{ x: 0, y: 0, label: 'awal' }, { x: 3, y: 2 * Math.sqrt(3), label: 'akhir' }], caption: R`Panjang kurva dari awal sampai akhir adalah $\frac{14}{3}\approx4{,}667$ (sedikit lebih panjang dari garis lurus 4,36).` },
        langkah: [
          [R`f'(x)=\frac23\cdot\frac32x^{1/2}=\sqrt x`, 'Turunan.'],
          [R`1+\bigl[f'\bigr]^{2}=1+x`, R`Kuadratnya $x$.`],
          [R`L=\int_0^{3}\sqrt{1+x}\,dx=\Bigl[\tfrac23(1+x)^{3/2}\Bigr]_0^{3}`, 'Antiturunan (substitusi $u=1+x$).'],
          [R`=\tfrac23(8-1)=\tfrac{14}{3}`, R`$4^{3/2}=8$.`],
        ],
        hasil: R`$\dfrac{14}{3}\approx4{,}667$.`,
        cek: () => near(simp((x) => Math.sqrt(1 + x), 0, 3), 14 / 3) },
      { judul: 'Kabel gantung (katenari)', soal: R`Hitung panjang kurva $y=\cosh x$ dari $x=0$ sampai $x=1$.`,
        grafik: { xmin: -0.3, xmax: 1.4, ymin: 0.5, ymax: 2.4, curves: [{ f: Math.cosh, label: 'y = cosh x' }], points: [{ x: 0, y: 1, label: '(0, 1)' }, { x: 1, y: Math.cosh(1), label: '(1, cosh 1)' }], caption: R`Panjang busur $=\sinh1\approx1{,}175$.` },
        langkah: [
          [R`f'(x)=\sinh x`, R`$(\cosh x)'=\sinh x$.`],
          [R`1+\sinh^{2}x=\cosh^{2}x`, R`Identitas $\cosh^2-\sinh^2=1$.`],
          [R`L=\int_0^{1}\sqrt{\cosh^{2}x}\,dx=\int_0^{1}\cosh x\,dx`, R`$\cosh x>0$, sehingga akar kuadrat tidak butuh tanda mutlak.`],
          [R`=\bigl[\sinh x\bigr]_0^{1}=\sinh1\approx1{,}1752`, 'Evaluasi.'],
        ],
        hasil: R`$\sinh1\approx1{,}175$.`,
        cek: () => near(simp((x) => Math.sqrt(1 + Math.sinh(x) ** 2), 0, 1), Math.sinh(1)) },
    ],
    jebakan: [
      [R`$L=\int\sqrt{f'(x)}\,dx$ atau $\int\sqrt{1+f'(x)}\,dx$`, R`Kuadratkan turunannya: $\sqrt{1+[f'(x)]^{2}}$.`],
      [R`Memakai $\sqrt{1+f^{2}}$ (fungsi, bukan turunan)`, R`Yang masuk adalah $f'$ (kemiringan), bukan $f$ (tinggi).`],
      [R`Menyederhanakan $\sqrt{a^{2}+b^{2}}=a+b$`, R`Akar jumlah kuadrat tidak boleh dipecah. Cari bentuk kuadrat sempurna.`],
    ],
    pra: ['int-substitusi', 'tur-hiperbolik'], lanjut: ['apl-permukaan', 'mul-garis'],
  });

  // ---------------------------------------------------------------- 7
  M('apl-permukaan', {
    intuisi: R`Putar kurva mengelilingi sumbu, dan terbentuk permukaan seperti kulit bola atau kerucut. Iris kurvanya menjadi segmen kecil sepanjang $ds$; tiap segmen terputar menjadi **pita** berbentuk cincin dengan keliling $2\pi y$ dan lebar $ds$, sehingga luasnya $2\pi y\,ds$. Menjumlahkan semua pita memberi luas permukaan.`,
    konteks: R`Dipakai untuk luas kulit benda putar (tangki, kubah, kerucut, bola) dan menurunkan rumus geometri luas permukaan.`,
    rumus: [
      [R`S=2\pi\int_a^b f(x)\sqrt{1+\bigl[f'(x)\bigr]^{2}}\,dx`, R`Putar $y=f(x)\ge0$ mengelilingi sumbu-$x$.`],
      [R`S=2\pi\int_c^{d}g(y)\sqrt{1+\bigl[g'(y)\bigr]^{2}}\,dy`, 'Putar $x=g(y)$ mengelilingi sumbu-$y$.'],
      [R`S=2\pi\int(\text{jari-jari})\,ds,\qquad ds=\sqrt{1+f'^{2}}\,dx`, 'Bentuk umum, jari-jari dari sumbu putar.'],
      [R`S_{\text{kerucut}}=\pi r\ell,\qquad S_{\text{bola}}=4\pi r^{2}`, 'Pemeriksaan hasil dengan geometri.'],
    ],
    contoh: [
      { judul: 'Kerucut (pemanasan)', soal: R`Garis $y=x$ untuk $0\le x\le2$ diputar mengelilingi sumbu-$x$. Hitung luas permukaannya.`,
        grafik: AR((x) => x, 0, 2, -0.3, 2.6, { ymin: -0.2, ymax: 2.5, fl: 'y = x', cap: R`Hasil putaran adalah kulit kerucut berjari-jari alas 2, tinggi 2, dan panjang miring $2\sqrt2$.` }),
        langkah: [
          [R`f(x)=x,\quad f'(x)=1,\quad \sqrt{1+f'^{2}}=\sqrt2`, 'Turunan dan elemen panjang.'],
          [R`S=2\pi\int_0^{2}x\sqrt2\,dx=2\pi\sqrt2\Bigl[\tfrac{x^{2}}{2}\Bigr]_0^{2}`, 'Pasang rumus; $\\sqrt2$ konstan.'],
          [R`=2\pi\sqrt2\cdot2=4\sqrt2\,\pi`, R`$\frac{4}{2}=2$.`],
          [R`\text{Cek: }\pi r\ell=\pi\cdot2\cdot2\sqrt2=4\sqrt2\,\pi`, 'Cocok dengan rumus kerucut.'],
        ],
        hasil: R`$4\sqrt2\,\pi\approx17{,}77$.`,
        cek: () => near(2 * Math.PI * simp((x) => x * Math.SQRT2, 0, 2), 4 * Math.SQRT2 * Math.PI) },
      { judul: 'Parabola yang diputar', soal: R`Kurva $y=\sqrt x$ untuk $0\le x\le1$ diputar mengelilingi sumbu-$x$. Hitung luas permukaannya.`,
        grafik: AR(Math.sqrt, 0, 1, -0.15, 1.3, { ymin: -0.1, ymax: 1.2, fl: 'y = √x', cap: R`Luas permukaan paraboloid terbuka dari $x=0$ sampai $x=1$.` }),
        langkah: [
          [R`y=\sqrt x,\quad y'=\frac{1}{2\sqrt x}`, 'Turunan.'],
          [R`y\sqrt{1+y'^{2}}=\sqrt x\sqrt{1+\frac{1}{4x}}=\sqrt{x+\tfrac14}`, R`Gabungkan di dalam akar: $x\cdot\bigl(1+\frac{1}{4x}\bigr)=x+\frac14$.`],
          [R`S=2\pi\int_0^{1}\sqrt{x+\tfrac14}\,dx=2\pi\Bigl[\tfrac23\bigl(x+\tfrac14\bigr)^{3/2}\Bigr]_0^{1}`, 'Antiturunan.'],
          [R`=\frac{4\pi}{3}\Bigl[\Bigl(\tfrac54\Bigr)^{3/2}-\Bigl(\tfrac14\Bigr)^{3/2}\Bigr]=\frac{4\pi}{3}\cdot\frac{5\sqrt5-1}{8}`, R`$(\frac54)^{3/2}=\frac{5\sqrt5}{8}$ dan $(\frac14)^{3/2}=\frac18$.`],
          [R`S=\frac{\pi}{6}\bigl(5\sqrt5-1\bigr)\approx5{,}330`, R`$\frac{4}{3\cdot8}=\frac16$.`],
        ],
        hasil: R`$\dfrac{\pi}{6}\bigl(5\sqrt5-1\bigr)\approx5{,}33$.`,
        cek: () => near(2 * Math.PI * simp((x) => Math.sqrt(x + 0.25), 0, 1), (Math.PI / 6) * (5 * Math.sqrt(5) - 1)) },
    ],
    jebakan: [
      [R`Memakai $\pi$ bukan $2\pi$ (menyamakan dengan volume cakram)`, R`Luas selimut: keliling $2\pi y$ dikali panjang busur $ds$.`],
      [R`Lupa faktor $y$ (jari-jari)`, R`$S=2\pi\int y\,ds$; tanpa $y$ itu hanya panjang busur.`],
      [R`Mengganti $y$ dengan $x$ saat putaran mengelilingi sumbu-$x$`, R`Jari-jari adalah jarak ke sumbu putar: untuk sumbu-$x$ itu $y=f(x)$.`],
    ],
    pra: ['apl-busur', 'apl-cakram'], lanjut: ['mul-lipat'],
  });

  // ---------------------------------------------------------------- 8
  M('apl-gerak', {
    intuisi: R`Kalau kecepatan $v(t)$ digambar terhadap waktu, **luas bertanda** di bawah kurva adalah perubahan posisi (**perpindahan**): maju menambah, mundur mengurangi. Namun untuk **jarak tempuh** (angka di odometer) semua gerakan dihitung positif, baik maju maupun mundur. Sebaliknya, percepatan adalah turunan kecepatan, sehingga integralnya mengembalikan kecepatan.`,
    konteks: R`Dipakai untuk soal gerak lurus: mencari posisi dari kecepatan, kecepatan dari percepatan, serta membedakan perpindahan dan jarak tempuh.`,
    rumus: [
      [R`s(t)=s_0+\int_0^{t}v(u)\,du,\qquad v(t)=v_0+\int_0^{t}a(u)\,du`, R`Posisi dan kecepatan dari integral, dengan nilai awal.`],
      [R`\text{perpindahan}=\int_{t_1}^{t_2}v\,dt`, 'Luas bertanda.'],
      [R`\text{jarak tempuh}=\int_{t_1}^{t_2}|v|\,dt`, R`Pecah di saat $v=0$ (balik arah).`],
      [R`v=s',\quad a=v'=s''`, 'Hubungan turunan.'],
      [R`\text{kecepatan rata-rata}=\frac{\text{perpindahan}}{\Delta t},\quad\text{kelajuan rata-rata}=\frac{\text{jarak}}{\Delta t}`, 'Dua hal berbeda.'],
    ],
    contoh: [
      { judul: 'Perpindahan dan jarak (pemanasan)', soal: R`Sebuah partikel bergerak dengan $v(t)=t^{2}-4t+3$ m/s, $0\le t\le4$. Hitung perpindahan dan jarak tempuhnya.`,
        grafik: AR((t) => t * t - 4 * t + 3, 0, 4, -0.3, 4.4, { ymin: -1.5, ymax: 4, fl: 'v(t)', cap: R`Luas di atas sumbu (maju) $\frac43$ + $\frac43$, luas di bawah sumbu (mundur) $\frac43$.` }),
        langkah: [
          [R`v(t)=(t-1)(t-3)=0\Rightarrow t=1,\ 3`, 'Saat berbalik arah.'],
          [R`\text{perpindahan}=\Bigl[\tfrac{t^{3}}{3}-2t^{2}+3t\Bigr]_0^{4}=\tfrac{64}{3}-32+12=\tfrac43`, 'Integral bertanda dari 0 sampai 4.'],
          [R`\int_0^{1}v=\tfrac43,\quad \int_1^{3}v=-\tfrac43,\quad \int_3^{4}v=\tfrac43`, 'Hitung tiap bagian; $v>0$ di $(0,1)$ dan $(3,4)$, $v<0$ di $(1,3)$.'],
          [R`\text{jarak}=\tfrac43+\tfrac43+\tfrac43=4`, 'Jumlahkan nilai mutlak tiap bagian.'],
        ],
        hasil: R`Perpindahan $\dfrac43$ m, jarak tempuh $4$ m.`,
        cek: () => near(simp((t) => t * t - 4 * t + 3, 0, 4), 4 / 3) && near(simp((t) => Math.abs(t * t - 4 * t + 3), 0, 4, 8000), 4, 1e-4) },
      { judul: 'Dari percepatan ke posisi', soal: R`Sebuah benda memiliki $a(t)=6t-2$, $v(0)=2$, dan $s(0)=1$. Tentukan $s(t)$ dan $s(2)$.`,
        grafik: { xmin: -0.2, xmax: 2.6, ymin: -1, ymax: 16, curves: [{ f: (t) => 6 * t - 2, label: 'a(t)' }, { f: (t) => 3 * t * t - 2 * t + 2, label: 'v(t)' }, { f: (t) => t ** 3 - t * t + 2 * t + 1, label: 's(t)' }], points: [{ x: 2, y: 9, label: 's(2) = 9' }], caption: R`Setiap kurva adalah antiturunan kurva sebelumnya, dengan konstanta dari nilai awal.` },
        langkah: [
          [R`v(t)=\int(6t-2)dt=3t^{2}-2t+C_1`, 'Integralkan percepatan.'],
          [R`v(0)=2\Rightarrow C_1=2\Rightarrow v(t)=3t^{2}-2t+2`, 'Gunakan nilai awal kecepatan.'],
          [R`s(t)=\int(3t^{2}-2t+2)dt=t^{3}-t^{2}+2t+C_2`, 'Integralkan kecepatan.'],
          [R`s(0)=1\Rightarrow C_2=1\Rightarrow s(t)=t^{3}-t^{2}+2t+1`, 'Gunakan nilai awal posisi.'],
          [R`s(2)=8-4+4+1=9`, 'Substitusi $t=2$.'],
        ],
        hasil: R`$s(t)=t^{3}-t^{2}+2t+1$ dan $s(2)=9$.`,
        cek: () => { const s = (t) => t ** 3 - t * t + 2 * t + 1; return s(2) === 9 && s(0) === 1 && near(KC.mnd(s, 0), 2) && near(KC.mnd((t) => 3 * t * t - 2 * t + 2, 1.3), 6 * 1.3 - 2); } },
    ],
    jebakan: [
      [R`Menjawab jarak tempuh dengan $\int v\,dt$`, R`Itu perpindahan. Untuk jarak, integralkan $|v|$ dengan memecah di saat $v=0$.`],
      [R`Menambahkan $C$ tetapi tidak memakai nilai awal untuk menentukannya`, R`Setiap integrasi menghasilkan konstanta; tentukan dari $v(0)$ dan $s(0)$.`],
      [R`Memakai $s_0$ pada kecepatan atau sebaliknya`, R`$v_0$ untuk integral $a$; $s_0$ untuk integral $v$.`],
    ],
    pra: ['int-tentu', 'int-mutlak'], lanjut: ['apl-kerja', 'pd-model'],
  });

  // ---------------------------------------------------------------- 9
  M('apl-kerja', {
    intuisi: R`Kerja adalah gaya dikali jarak, tetapi hanya bila gayanya **konstan**. Untuk gaya yang berubah (pegas yang makin kuat saat ditarik, tali berat yang makin ringan saat terangkat), kita iris jaraknya menjadi bagian kecil $dx$ yang gayanya hampir konstan, hitung $F(x)\,dx$ tiap bagian, lalu jumlahkan dengan integral. Kerja sama dengan **luas di bawah grafik gaya**.`,
    konteks: R`Dipakai untuk meregangkan pegas, mengangkat tali atau rantai, memompa air keluar tangki, dan menarik beban dengan gaya yang bergantung posisi.`,
    rumus: [
      [R`W=\int_a^{b}F(x)\,dx`, R`Satuan: joule bila $F$ dalam newton dan $x$ dalam meter.`],
      [R`F=kx\ \ (\text{Hukum Hooke})\ \Rightarrow\ W=\int_{x_1}^{x_2}kx\,dx=\tfrac12k\bigl(x_2^{2}-x_1^{2}\bigr)`, R`$k$ ditentukan dari satu pasangan data $F=kx$.`],
      [R`W_{\text{tali}}=\int_0^{L}\rho\,(\text{jarak angkat})\,dy`, R`$\rho$ = berat per satuan panjang.`],
      [R`W_{\text{tangki}}=\int\rho g\,A(y)\,(\text{jarak ke atas})\,dy`, 'Memompa cairan: iris menurut ketinggian.'],
      [R`W=\Delta KE=\tfrac12mv_2^{2}-\tfrac12mv_1^{2}`, 'Teorema kerja-energi.'],
    ],
    contoh: [
      { judul: 'Pegas (pemanasan)', soal: R`Gaya 10 N meregangkan sebuah pegas 0,2 m dari panjang alaminya. Berapa kerja untuk meregangkannya dari 0 sampai 0,3 m?`,
        grafik: AR((x) => 50 * x, 0, 0.3, -0.05, 0.4, { ymin: -1, ymax: 21, fl: 'F = 50x', cap: R`Kerja = luas segitiga di bawah garis gaya: $\frac12\cdot0{,}3\cdot15=2{,}25$ J.` }),
        langkah: [
          [R`k=\frac{F}{x}=\frac{10}{0{,}2}=50\ \text{N/m}`, 'Hukum Hooke menentukan $k$.'],
          [R`W=\int_0^{0{,}3}50x\,dx=\Bigl[25x^{2}\Bigr]_0^{0{,}3}`, 'Gaya $F=50x$.'],
          [R`=25(0{,}09)=2{,}25\ \text{J}`, R`$(0{,}3)^2=0{,}09$.`],
        ],
        hasil: R`$2{,}25$ joule.`,
        cek: () => near(simp((x) => 50 * x, 0, 0.3), 2.25) },
      { judul: 'Mengangkat tali (jebakan ujian)', soal: R`Sebuah tali panjang 10 m, berat 4 N per meter, menggantung dari atap gedung. Berapa kerja untuk menarik seluruh tali sampai ke atap?`,
        grafik: AR((y) => 4 * y, 0, 10, -1, 11, { ymin: -2, ymax: 44, fl: 'kerja per meter = 4y', cap: R`Potongan tali pada kedalaman $y$ harus diangkat setinggi $y$; luas segitiga $=\frac12\cdot10\cdot40=200$ J.` }),
        langkah: [
          [R`\text{potongan setebal }dy\text{ di kedalaman }y:\ \text{berat}=4\,dy`, 'Iris tali menjadi potongan kecil.'],
          [R`\text{jarak angkat}=y`, 'Potongan di kedalaman $y$ naik sejauh $y$ ke atap.'],
          [R`dW=4\,dy\cdot y=4y\,dy`, 'Kerja potongan.'],
          [R`W=\int_0^{10}4y\,dy=\Bigl[2y^{2}\Bigr]_0^{10}=200\ \text{J}`, 'Jumlahkan.'],
          [R`\text{Cek: berat }40\text{ N, rata-rata diangkat }5\text{ m}\Rightarrow200\text{ J}`, 'Pusat massa tali berada 5 m dari atap.'],
        ],
        hasil: R`$200$ joule.`,
        cek: () => near(simp((y) => 4 * y, 0, 10), 200) },
    ],
    jebakan: [
      [R`$W=F\cdot d$ dengan $F$ maksimum`, R`Gaya berubah: pakai integral $\int F(x)\,dx$ (atau rata-rata untuk gaya linear).`],
      [R`Mengintegralkan dari panjang alami padahal soal meminta dari panjang tertentu`, R`Batas adalah **pertambahan panjang** dari posisi alami ($x$ terukur dari kondisi tanpa regangan).`],
      [R`Satuan campur (cm dengan N)`, R`Ubah ke meter sebelum menghitung agar hasil dalam joule.`],
    ],
    pra: ['int-tentu', 'apl-gerak'], lanjut: ['apl-tekanan', 'apl-pusat-massa'],
  });

  // ---------------------------------------------------------------- 10
  M('apl-tekanan', {
    intuisi: R`Tekanan air bertambah seiring kedalaman: di kedalaman $h$ besarnya $\rho g h$. Pada pelat tegak, bagian yang lebih dalam menerima gaya lebih besar. Jadi kita iris pelat menjadi **strip mendatar** setebal $dh$, anggap tekanan di strip itu konstan, kalikan dengan luasnya $w(h)\,dh$, lalu jumlahkan dari atas sampai bawah.`,
    konteks: R`Dipakai untuk gaya air pada bendungan, pintu air, kaca akuarium, dan dinding tangki.`,
    rumus: [
      [R`p=\rho g h`, R`Tekanan hidrostatis; air: $\rho=1000\ \text{kg/m}^{3}$, $g\approx9{,}8\ \text{m/s}^{2}$.`],
      [R`F=\int_{h_1}^{h_2}\rho g\,h\,w(h)\,dh`, R`$h$ = kedalaman dari permukaan (positif ke bawah), $w(h)$ = lebar pelat pada kedalaman $h$.`],
      [R`w(h)=\text{lebar pelat di kedalaman }h`, R`Persegi panjang: konstan; segitiga atau trapesium: fungsi linear $h$ (kesebangunan).`],
      [R`F=\rho g\,\bar h\,A`, R`Setara: gaya = tekanan di pusat massa $\times$ luas.`],
    ],
    contoh: [
      { judul: 'Pintu persegi panjang (pemanasan)', soal: R`Pintu air persegi panjang lebar 2 m dan tinggi 3 m berdiri tegak di dalam air; sisi atasnya berada 1 m di bawah permukaan. Hitung gaya air pada pintu ($\rho=1000$, $g=9{,}8$).`,
        grafik: AR((h) => 2 * h, 1, 4, 0, 4.6, { ymin: -0.3, ymax: 9, fl: 'h · w(h) = 2h', cap: R`Luas di bawah $h\,w(h)$ dari $h=1$ sampai $h=4$ adalah $15$.` }),
        langkah: [
          [R`w(h)=2,\qquad 1\le h\le4`, 'Lebar konstan; kedalaman dari 1 m sampai 4 m.'],
          [R`F=\rho g\int_1^{4}h\cdot2\,dh=\rho g\Bigl[h^{2}\Bigr]_1^{4}`, R`$\int2h\,dh=h^2$.`],
          [R`=\rho g\,(16-1)=15\rho g`, 'Evaluasi.'],
          [R`=15\cdot1000\cdot9{,}8=147\,000\ \text{N}`, 'Substitusi nilai numerik.'],
        ],
        hasil: R`$147\,000\ \text{N}$ ($=147$ kN).`,
        cek: () => near(1000 * 9.8 * simp((h) => 2 * h, 1, 4), 147000) },
      { judul: 'Pelat segitiga (lebar berubah)', soal: R`Pelat segitiga sama kaki dengan alas 4 m di permukaan air dan puncak 3 m di bawahnya, berdiri tegak. Hitung gaya air pada satu sisi ($\rho g=9800$).`,
        grafik: AR((h) => 4 * h * (1 - h / 3), 0, 3, -0.2, 3.4, { ymin: -0.2, ymax: 3.5, fl: 'h · w(h)', cap: R`Lebar $w(h)=4\bigl(1-\frac h3\bigr)$ mengecil dari 4 di permukaan menjadi 0 di puncak.` }),
        langkah: [
          [R`w(h)=4\Bigl(1-\frac h3\Bigr)`, R`Kesebangunan: lebar 4 di $h=0$ dan 0 di $h=3$.`],
          [R`F=\rho g\int_0^{3}h\cdot4\Bigl(1-\frac h3\Bigr)dh=4\rho g\int_0^{3}\Bigl(h-\frac{h^{2}}{3}\Bigr)dh`, 'Keluarkan konstanta 4.'],
          [R`=4\rho g\Bigl[\frac{h^{2}}{2}-\frac{h^{3}}{9}\Bigr]_0^{3}=4\rho g\Bigl(\frac92-3\Bigr)`, 'Antiturunan dan substitusi.'],
          [R`=4\rho g\cdot\frac32=6\rho g=6\cdot9800=58\,800\ \text{N}`, 'Hasil.'],
        ],
        hasil: R`$58\,800\ \text{N}$.`,
        cek: () => near(9800 * simp((h) => 4 * h * (1 - h / 3), 0, 3), 58800) },
    ],
    jebakan: [
      [R`Memakai tinggi pelat sebagai kedalaman (mulai dari 0)`, R`Kedalaman diukur dari **permukaan air**. Atas pelat di $h=1$ berarti batas bawah integral 1.`],
      [R`Lebar $w$ dianggap tetap pada pelat segitiga atau trapesium`, R`Nyatakan $w(h)$ dengan kesebangunan.`],
      [R`Lupa faktor $\rho g$ atau memakai massa jenis dalam satuan yang tidak cocok`, R`Air: $\rho g=9800\ \text{N/m}^3$ (satuan SI). Hasil dalam newton.`],
    ],
    pra: ['apl-kerja', 'apl-luas'], lanjut: ['apl-pusat-massa', 'mul-lipat'],
  });

  // ---------------------------------------------------------------- 11
  M('apl-pusat-massa', {
    intuisi: R`Pusat massa adalah **titik keseimbangan**: kalau kamu menopang benda di titik itu, benda tidak miring. Untuk beberapa massa titik, ini adalah rata-rata posisi yang dibobot massa. Untuk pelat tipis homogen, "massa" tiap strip sebanding dengan luasnya, sehingga posisi strip dibobot dengan luas lalu dijumlahkan dengan integral: itulah **centroid**.`,
    konteks: R`Dipakai untuk menentukan titik keseimbangan pelat, kestabilan struktur, dan sebagai bahan untuk teorema Pappus (volume putar dari luas dan jarak centroid).`,
    rumus: [
      [R`\bar x=\frac{\sum m_ix_i}{\sum m_i}`, 'Beberapa massa titik pada garis.'],
      [R`A=\int_a^b f\,dx,\quad \bar x=\frac{1}{A}\int_a^b x\,f(x)\,dx`, 'Centroid daerah di bawah $y=f(x)$: koordinat $x$.'],
      [R`\bar y=\frac{1}{A}\int_a^b\tfrac12\bigl[f(x)\bigr]^{2}dx`, R`Koordinat $y$: tiap strip dibobot dengan tinggi tengahnya $\frac f2$.`],
      [R`\bar y=\frac{1}{A}\int_a^b\tfrac12\bigl(f^{2}-g^{2}\bigr)dx`, 'Daerah di antara $f$ (atas) dan $g$ (bawah).'],
      [R`\text{Simetri: bila daerah simetris terhadap garis, centroid berada pada garis itu}`, R`Contoh: setengah lingkaran $\Rightarrow\bar x=0$.`],
    ],
    contoh: [
      { judul: 'Daerah di bawah parabola (pemanasan)', soal: R`Tentukan centroid daerah di bawah $y=x^{2}$ untuk $0\le x\le2$.`,
        grafik: AR((x) => x * x, 0, 2, -0.3, 2.6, { ymin: -0.3, ymax: 4.6, fl: 'y = x²', points: [{ x: 1.5, y: 1.2, label: 'centroid (1,5; 1,2)' }], cap: R`Centroid lebih ke kanan dan ke bawah dari pusat persegi panjang karena daerah lebih tebal di kanan.` }),
        langkah: [
          [R`A=\int_0^{2}x^{2}dx=\tfrac83`, 'Luas daerah.'],
          [R`\bar x=\frac{1}{A}\int_0^{2}x\cdot x^{2}dx=\frac{4}{8/3}=\frac32`, R`$\int_0^2x^3dx=4$; $\frac{4}{8/3}=4\cdot\frac38$.`],
          [R`\bar y=\frac{1}{A}\int_0^{2}\tfrac12x^{4}dx=\frac{\tfrac12\cdot\tfrac{32}{5}}{8/3}=\frac{16/5}{8/3}`, R`$\int_0^2x^4dx=\frac{32}{5}$.`],
          [R`\bar y=\frac{16}{5}\cdot\frac38=\frac65=1{,}2`, 'Hitung.'],
        ],
        hasil: R`Centroid $\left(\dfrac32,\dfrac65\right)=(1{,}5;\,1{,}2)$.`,
        cek: () => { const A = 8 / 3; return near(simp((x) => x ** 3, 0, 2) / A, 1.5) && near(simp((x) => 0.5 * x ** 4, 0, 2) / A, 1.2); } },
      { judul: 'Setengah lingkaran', soal: R`Tentukan centroid daerah setengah lingkaran $y=\sqrt{9-x^{2}}$, $-3\le x\le3$.`,
        grafik: AR((x) => Math.sqrt(Math.max(0, 9 - x * x)), -3, 3, -3.6, 3.6, { ymin: -0.4, ymax: 3.6, fl: 'y = √(9 − x²)', points: [{ x: 0, y: 4 / Math.PI, label: 'centroid (0; 4/π)' }], cap: R`Simetri terhadap sumbu-$y$ memberi $\bar x=0$; $\bar y=\frac{4a}{3\pi}$ untuk $a=3$.` }),
        langkah: [
          [R`\bar x=0`, 'Simetri terhadap sumbu-$y$.'],
          [R`A=\tfrac12\pi\cdot3^{2}=\tfrac{9\pi}{2}`, 'Luas setengah lingkaran.'],
          [R`\int_{-3}^{3}\tfrac12(9-x^{2})dx=\tfrac12\cdot2\Bigl[9x-\tfrac{x^{3}}{3}\Bigr]_0^{3}=18`, R`$\bar y$ membutuhkan $\int\frac12f^2dx$ dengan $f^2=9-x^2$.`],
          [R`\bar y=\frac{18}{9\pi/2}=\frac{4}{\pi}\approx1{,}273`, R`Cocok dengan rumus $\frac{4a}{3\pi}=\frac{12}{3\pi}$.`],
        ],
        hasil: R`Centroid $\left(0,\dfrac{4}{\pi}\right)\approx(0;\,1{,}273)$.`,
        cek: () => near(simp((x) => 0.5 * (9 - x * x), -3, 3) / (4.5 * Math.PI), 4 / Math.PI) },
    ],
    jebakan: [
      [R`$\bar y=\dfrac1A\int f\,dx$ (lupa $\frac12f^{2}$)`, R`Tinggi tengah strip adalah $\frac f2$ dan luasnya $f\,dx$, sehingga integrannya $\frac12f^{2}$.`],
      [R`Lupa membagi dengan luas $A$`, R`Pusat massa = momen $\div$ massa (atau luas).`],
      [R`Mengabaikan simetri dan menghitung semuanya`, R`Bila ada simetri, satu koordinat langsung diketahui (mis. $\bar x=0$).`],
    ],
    pra: ['apl-luas', 'apl-penampang'], lanjut: ['mul-lipat', 'mul-triple'],
  });

  // ---------------------------------------------------------------- 12
  M('apl-surplus', {
    intuisi: R`Kurva permintaan menunjukkan harga tertinggi yang rela dibayar konsumen untuk tiap unit. Kalau harga pasar lebih murah dari itu, konsumen "untung": selisihnya adalah **surplus konsumen**. Demikian pula produsen yang rela menjual dengan harga lebih rendah dari harga pasar mendapat **surplus produsen**. Keduanya adalah luas daerah di antara kurva dan garis harga.`,
    konteks: R`Dipakai untuk menilai manfaat pasar, efek pajak dan subsidi, serta kebijakan harga di ekonomi mikro.`,
    rumus: [
      [R`D(x_0)=S(x_0)=p_0`, R`Titik keseimbangan pasar: $x_0$ jumlah, $p_0$ harga.`],
      [R`CS=\int_0^{x_0}\bigl[D(x)-p_0\bigr]dx`, 'Surplus konsumen: di bawah permintaan, di atas harga.'],
      [R`PS=\int_0^{x_0}\bigl[p_0-S(x)\bigr]dx`, 'Surplus produsen: di bawah harga, di atas penawaran.'],
      [R`\text{Surplus total}=CS+PS=\int_0^{x_0}\bigl[D(x)-S(x)\bigr]dx`, 'Manfaat bersih pasar.'],
      [R`D\ \text{turun},\ S\ \text{naik}`, 'Bentuk umum kurva; harga keseimbangan $>0$.'],
    ],
    contoh: [
      { judul: 'Keseimbangan pasar (pemanasan)', soal: R`Permintaan $D(x)=20-0{,}5x$ dan penawaran $S(x)=5+0{,}25x$. Tentukan titik keseimbangan, surplus konsumen, dan surplus produsen.`,
        grafik: { xmin: 0, xmax: 40, ymin: 0, ymax: 22, curves: [{ f: (x) => 20 - 0.5 * x, label: 'D(x)' }, { f: (x) => 5 + 0.25 * x, label: 'S(x)' }, { f: () => 10, label: 'p₀ = 10' }], shade: { a: 0, b: 20, f: (x) => 20 - 0.5 * x, g: () => 10 }, points: [{ x: 20, y: 10, label: '(20, 10)' }], caption: R`Arsiran: surplus konsumen (di atas garis harga $p_0=10$ sampai kurva permintaan).` },
        langkah: [
          [R`20-0{,}5x=5+0{,}25x\Rightarrow15=0{,}75x\Rightarrow x_0=20`, 'Samakan $D=S$.'],
          [R`p_0=D(20)=20-10=10`, 'Harga keseimbangan.'],
          [R`CS=\int_0^{20}(20-0{,}5x-10)dx=\int_0^{20}(10-0{,}5x)dx=\bigl[10x-0{,}25x^{2}\bigr]_0^{20}=200-100=100`, 'Surplus konsumen.'],
          [R`PS=\int_0^{20}\bigl(10-5-0{,}25x\bigr)dx=\bigl[5x-0{,}125x^{2}\bigr]_0^{20}=100-50=50`, 'Surplus produsen.'],
        ],
        hasil: R`Keseimbangan $(20,\,10)$; $CS=100$ dan $PS=50$.`,
        cek: () => near(simp((x) => 10 - 0.5 * x, 0, 20), 100) && near(simp((x) => 5 - 0.25 * x, 0, 20), 50) },
      { judul: 'Permintaan kuadrat (jumlah ditetapkan)', soal: R`Permintaan $D(x)=64-x^{2}$. Jika terjual $x_0=6$ unit, hitung surplus konsumennya.`,
        grafik: { xmin: 0, xmax: 8.2, ymin: 0, ymax: 68, curves: [{ f: (x) => 64 - x * x, label: 'D(x)' }, { f: () => 28, label: 'p₀ = 28' }], shade: { a: 0, b: 6, f: (x) => 64 - x * x, g: () => 28 }, points: [{ x: 6, y: 28, label: '(6, 28)' }], caption: R`Surplus konsumen $=144$: luas daerah antara kurva permintaan dan garis harga $p_0=28$.` },
        langkah: [
          [R`p_0=D(6)=64-36=28`, 'Harga yang berlaku pada jumlah 6.'],
          [R`CS=\int_0^{6}\bigl[(64-x^{2})-28\bigr]dx=\int_0^{6}(36-x^{2})dx`, 'Pasang rumus.'],
          [R`=\Bigl[36x-\tfrac{x^{3}}{3}\Bigr]_0^{6}=216-72`, 'Antiturunan dan substitusi.'],
          [R`CS=144`, 'Hasil.'],
        ],
        hasil: R`$CS=144$.`,
        cek: () => near(simp((x) => 36 - x * x, 0, 6), 144) },
    ],
    jebakan: [
      [R`$CS=\int_0^{x_0}D(x)\,dx$ (lupa mengurangi $p_0$)`, R`Itu total kesediaan membayar. Surplus = total itu dikurangi pengeluaran nyata $p_0x_0$.`],
      [R`Membalik: $PS=\int[S(x)-p_0]dx$`, R`Surplus produsen: harga pasar dikurangi penawaran, $p_0-S(x)$.`],
      [R`Memakai batas atas $p_0$ (harga) sebagai batas $x$`, R`Batas integrasi adalah jumlah keseimbangan $x_0$.`],
    ],
    pra: ['apl-luas', 'apl-ekonomi'], lanjut: ['mul-lagrange'],
  });
})();

;
