/* gen_zmateri8.js */
/* gen_zmateri8.js: materi lengkap tahap 3b: bab Deret (9 topik). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, near = KC.mnear, simp = KC.msimp;
  // titik (n, a_n) untuk n = n0..n1
  const SEQ = (a, n0, n1) => { const p = []; for (let n = n0; n <= n1; n++) p.push({ x: n, y: a(n) }); return p; };
  // titik jumlah parsial (n, S_n)
  const PSUM = (a, n0, n1) => { const p = []; let s = 0; for (let n = n0; n <= n1; n++) { s += a(n); p.push({ x: n, y: s }); } return p; };
  const sumTo = (a, n0, n1) => { let s = 0; for (let n = n0; n <= n1; n++) s += a(n); return s; };

  // ---------------------------------------------------------------- 1
  M('der-barisan', {
    intuisi: R`Barisan adalah **daftar bilangan berurutan** $a_1,a_2,a_3,\ldots$ seperti saldo tabungan tiap bulan. Pertanyaan utama kalkulus: **ke mana barisan itu menuju** bila $n$ makin besar? Kalau suku-sukunya makin lama makin dekat ke satu angka $L$, barisan **konvergen** ke $L$. Kalau melonjak tanpa batas atau bolak-balik di dua nilai, barisan **divergen**. Limit barisan dihitung dengan trik yang sama seperti limit di tak hingga untuk fungsi.`,
    konteks: R`Dipakai untuk memeriksa apakah proses berulang menjadi stabil (bunga, populasi, iterasi Newton), dan sebagai dasar deret: jumlah parsial deret adalah sebuah barisan.`,
    rumus: [
      [R`a_n=a+(n-1)b,\qquad S_n=\frac n2\bigl[2a+(n-1)b\bigr]`, R`Barisan dan deret aritmetika: beda tetap $b$.`],
      [R`a_n=a\,r^{\,n-1},\qquad S_n=\frac{a(1-r^{n})}{1-r}\ \ (r\neq1)`, R`Barisan dan deret geometri: rasio tetap $r$.`],
      [R`\lim_{n\to\infty}a_n=L\iff\text{untuk }n\text{ besar }a_n\text{ sedekat apa pun ke }L`, 'Definisi kekonvergenan secara intuitif.'],
      [R`\lim_{n\to\infty}\frac{1}{n^{p}}=0\ (p>0),\qquad\lim_{n\to\infty}r^{n}=0\ (|r|<1)`, 'Dua limit dasar barisan.'],
      [R`a_n=f(n)\ \text{dan}\ \lim_{x\to\infty}f(x)=L\Rightarrow\lim a_n=L`, R`Boleh memakai teknik limit fungsi (L'Hôpital, bagi pangkat tertinggi).`],
      [R`\text{konvergen}\Rightarrow\text{terbatas};\quad\text{naik dan terbatas atas}\Rightarrow\text{konvergen}`, 'Teorema barisan monoton.'],
    ],
    contoh: [
      { judul: 'Barisan pecahan (pemanasan)', soal: R`Selidiki kekonvergenan barisan $a_n=\dfrac{3n+1}{n+2}$.`,
        grafik: { xmin: 0, xmax: 16, ymin: 0, ymax: 3.4, curves: [{ f: (x) => (3 * x + 1) / (x + 2), label: 'perluasan kontinu' }], points: SEQ((n) => (3 * n + 1) / (n + 2), 1, 15), hlines: [{ y: 3, label: 'L = 3' }], caption: R`Titik-titik $a_n$ naik mendekati garis $y=3$ tetapi tidak pernah melewatinya.` },
        langkah: [
          [R`a_n=\frac{3n+1}{n+2}`, 'Pangkat tertinggi penyebut: $n$.'],
          [R`a_n=\frac{3+\frac1n}{1+\frac2n}`, 'Bagi pembilang dan penyebut dengan $n$.'],
          [R`\lim_{n\to\infty}a_n=\frac{3+0}{1+0}=3`, R`Karena $\frac1n\to0$ dan $\frac2n\to0$.`],
        ],
        hasil: R`Konvergen ke $3$.`,
        cek: () => near((3 * 1e8 + 1) / (1e8 + 2), 3) },
      { judul: 'Barisan berayun (jebakan ujian)', soal: R`Selidiki $a_n=(-1)^{n}\dfrac{n}{n+1}$.`,
        grafik: { xmin: 0, xmax: 22, ymin: -1.4, ymax: 1.4, curves: [{ f: (x) => x / (x + 1), label: 'n/(n+1)' }, { f: (x) => -x / (x + 1), label: '−n/(n+1)' }], points: SEQ((n) => (n % 2 ? -1 : 1) * n / (n + 1), 1, 20), caption: R`Suku genap menuju $1$, suku ganjil menuju $-1$: dua tujuan berbeda.` },
        langkah: [
          [R`\frac{n}{n+1}\to1`, 'Besar suku-sukunya mendekati 1.'],
          [R`n\ \text{genap}:\ a_n\to+1,\qquad n\ \text{ganjil}:\ a_n\to-1`, R`Tanda $(-1)^n$ bergantian.`],
          [R`1\neq-1\ \Rightarrow\ \lim a_n\ \text{tidak ada}`, 'Dua subbarisan menuju angka berbeda.'],
        ],
        hasil: R`Divergen (berosilasi di sekitar $\pm1$).`,
        cek: () => near(((-1) ** 100001) * 100001 / 100002, -1, 1e-3) && near(((-1) ** 100000) * 100000 / 100001, 1, 1e-3) },
    ],
    jebakan: [
      [R`$a_n\to0$ berarti $\sum a_n$ konvergen`, R`Itu salah (contoh: $a_n=\frac1n$). Barisan menuju 0 hanya syarat **perlu** deret konvergen.`],
      [R`$\lim(-1)^n\frac{n}{n+1}=0$ karena ada tanda negatif yang "mengimbangi"`, R`Tanda bergantian tidak membuat limit 0; besarnya menuju 1, sehingga limit tidak ada.`],
      [R`Mencampur $a_n$ (satu suku) dengan $S_n$ (jumlah $n$ suku)`, R`$a_n$ adalah suku ke-$n$; $S_n=a_1+\cdots+a_n$.`],
    ],
    pra: ['lim-tak-hingga'], lanjut: ['der-geometri', 'der-teleskop', 'der-uji'],
  });

  // ---------------------------------------------------------------- 2
  M('der-geometri', {
    intuisi: R`Berjalan setengah jalan ke dinding, lalu setengah dari sisa, lalu setengah lagi dan seterusnya. Langkah tak berhingga banyaknya, tetapi **total jarak berhingga**: kamu tiba tepat di dinding. Itu deret geometri: tiap suku $r$ kali suku sebelumnya. Kalau $|r|<1$, suku mengecil cukup cepat sehingga jumlah tak hingganya berhingga, yaitu $\frac{a}{1-r}$ (suku pertama dibagi satu dikurangi rasio).`,
    konteks: R`Dipakai untuk desimal berulang, bola pantul, pembayaran berkelanjutan, dan sebagai deret pembanding utama dalam uji konvergensi.`,
    rumus: [
      [R`\sum_{n=0}^{\infty}ar^{n}=\frac{a}{1-r}\ \ \text{bila }|r|<1`, 'Jumlah tak hingga; $a$ adalah suku pertama.'],
      [R`S_N=\frac{a(1-r^{N})}{1-r}`, R`Jumlah $N$ suku pertama (mulai dari $n=0$).`],
      [R`|r|\ge1\Rightarrow\text{deret divergen}`, R`Suku tidak menuju 0, jadi tak mungkin menjumlah ke angka tertentu.`],
      [R`r=\frac{a_{n+1}}{a_n}`, 'Rasio diperoleh dari dua suku berurutan.'],
      [R`0{,}\overline{d_1d_2\ldots d_k}=\frac{d_1d_2\ldots d_k}{10^{k}-1}`, R`Desimal berulang dengan $k$ angka berulang, mis. $0{,}\overline{36}=\frac{36}{99}$.`],
    ],
    contoh: [
      { judul: 'Jumlah tak hingga (pemanasan)', soal: R`Hitung $2+1+\tfrac12+\tfrac14+\cdots$.`,
        grafik: { xmin: 0, xmax: 12, ymin: 1.5, ymax: 4.4, curves: [{ f: (x) => 4 - 4 * 0.5 ** x, label: 'S_n (kontinu)' }], points: PSUM((n) => 2 * 0.5 ** (n - 1), 1, 11), hlines: [{ y: 4, label: 'jumlah = 4' }], caption: R`Jumlah parsial $2,3,3{,}5,3{,}75,\ldots$ merayap mendekati 4.` },
        langkah: [
          [R`a=2,\qquad r=\frac12`, R`Suku pertama 2; $\frac{1}{2}\div1=\frac12$.`],
          [R`|r|=\frac12<1`, 'Syarat konvergen terpenuhi.'],
          [R`S=\frac{a}{1-r}=\frac{2}{1-\frac12}=\frac{2}{1/2}`, 'Pasang rumus.'],
          [R`S=4`, 'Hasil.'],
        ],
        hasil: R`$4$.`,
        cek: () => near(sumTo((n) => 2 * 0.5 ** (n - 1), 1, 60), 4) },
      { judul: 'Desimal berulang jadi pecahan', soal: R`Ubah $0{,}363636\ldots=0{,}\overline{36}$ menjadi pecahan.`,
        grafik: { xmin: 0, xmax: 8, ymin: 0.3, ymax: 0.38, curves: [{ f: () => 4 / 11, label: '4/11 ≈ 0,3636' }], points: PSUM((n) => 0.36 * 0.01 ** (n - 1), 1, 7), caption: R`Jumlah parsial $0{,}36;\,0{,}3636;\,\ldots$ langsung menempel pada $\frac4{11}$.` },
        langkah: [
          [R`0{,}\overline{36}=0{,}36+0{,}0036+0{,}000036+\cdots`, 'Pisahkan tiap ulangan angka.'],
          [R`a=0{,}36,\qquad r=\frac{0{,}0036}{0{,}36}=0{,}01`, 'Tiap ulangan 100 kali lebih kecil.'],
          [R`S=\frac{0{,}36}{1-0{,}01}=\frac{0{,}36}{0{,}99}`, 'Pasang rumus.'],
          [R`=\frac{36}{99}=\frac{4}{11}`, R`Bagi 9: $36\div9=4$ dan $99\div9=11$.`],
        ],
        hasil: R`$\dfrac{4}{11}$.`,
        cek: () => near(sumTo((n) => 0.36 * 0.01 ** (n - 1), 1, 30), 4 / 11) },
    ],
    jebakan: [
      [R`$\sum_{n=0}^{\infty}ar^{n}=\dfrac{a}{1-r}$ untuk $r=2$`, R`Syaratnya $|r|<1$. Untuk $r=2$ suku makin besar, jadi deret divergen.`],
      [R`Memakai suku pertama yang salah bila indeks dimulai dari $n=1$`, R`Rumus $\frac{a}{1-r}$ memakai **suku pertama** apa pun indeksnya: untuk $\sum_{n=1}^{\infty}\frac{1}{3^{n}}$, $a=\frac13$ dan hasilnya $\frac12$.`],
      [R`Menyamakan $0{,}\overline{9}$ dengan "hampir 1"`, R`Deret $\frac{9}{10}\cdot\frac{1}{1-\frac1{10}}=1$; jadi $0{,}\overline9=1$ tepat.`],
    ],
    pra: ['der-barisan'], lanjut: ['der-teleskop', 'der-uji', 'der-operasi'],
  });

  // ---------------------------------------------------------------- 3
  M('der-teleskop', {
    intuisi: R`Teleskop lipat memendek karena ruas-ruasnya masuk satu ke dalam yang lain. Deret teleskop begitu: setelah suku-sukunya dipecah menjadi **selisih dua pecahan**, suku di tengah saling meniadakan, dan hanya suku-suku di ujung yang tersisa. Karena jumlah parsialnya sangat sederhana, kita bisa langsung melihat ke mana deret menuju.`,
    konteks: R`Dipakai untuk deret berbentuk $\frac{1}{n(n+1)}$, $\frac{1}{n(n+k)}$, atau $\ln\frac{n+1}{n}$, yang tidak geometri tetapi bisa dijumlah tepat.`,
    rumus: [
      [R`\sum_{n=1}^{N}\bigl(b_n-b_{n+1}\bigr)=b_1-b_{N+1}`, 'Dasar teleskop: yang tersisa hanya ujung-ujung.'],
      [R`\frac{1}{n(n+1)}=\frac1n-\frac{1}{n+1}`, 'Pecahan parsial paling dasar.'],
      [R`\frac{1}{n(n+k)}=\frac1k\Bigl(\frac1n-\frac{1}{n+k}\Bigr)`, 'Bentuk umum; $k$ suku di tengah bertahan.'],
      [R`\sum_{n=1}^{\infty}a_n=\lim_{N\to\infty}S_N`, 'Jumlah tak hingga adalah limit jumlah parsial.'],
      [R`\ln\frac{n+1}{n}=\ln(n+1)-\ln n`, 'Bentuk teleskop dengan logaritma.'],
    ],
    contoh: [
      { judul: 'Teleskop dasar (pemanasan)', soal: R`Hitung $\displaystyle\sum_{n=1}^{\infty}\frac{1}{n(n+1)}$.`,
        grafik: { xmin: 0, xmax: 16, ymin: 0, ymax: 1.1, curves: [{ f: (x) => 1 - 1 / (x + 1), label: 'S_N = 1 − 1/(N+1)' }], points: PSUM((n) => 1 / (n * (n + 1)), 1, 15), hlines: [{ y: 1, label: 'jumlah = 1' }], caption: R`Jumlah parsial $\frac12,\frac23,\frac34,\ldots$ mendekati 1.` },
        langkah: [
          [R`\frac{1}{n(n+1)}=\frac1n-\frac{1}{n+1}`, 'Pecahan parsial.'],
          [R`S_N=\Bigl(1-\tfrac12\Bigr)+\Bigl(\tfrac12-\tfrac13\Bigr)+\cdots+\Bigl(\tfrac1N-\tfrac1{N+1}\Bigr)`, R`Tulis beberapa suku pertama dan terakhir.`],
          [R`S_N=1-\frac{1}{N+1}`, 'Semua suku tengah saling meniadakan.'],
          [R`\lim_{N\to\infty}S_N=1-0=1`, R`Karena $\frac{1}{N+1}\to0$.`],
        ],
        hasil: R`$1$.`,
        cek: () => near(sumTo((n) => 1 / (n * (n + 1)), 1, 100000), 1, 1e-4) },
      { judul: 'Selisih dua suku (jebakan ujian)', soal: R`Hitung $\displaystyle\sum_{n=1}^{\infty}\frac{1}{n(n+2)}$.`,
        grafik: { xmin: 0, xmax: 16, ymin: 0, ymax: 0.85, curves: [{ f: (x) => 0.5 * (1.5 - 1 / (x + 1) - 1 / (x + 2)), label: 'S_N' }], points: PSUM((n) => 1 / (n * (n + 2)), 1, 15), hlines: [{ y: 0.75, label: 'jumlah = 3/4' }], caption: R`Jumlah parsial mendekati $\frac34$.` },
        langkah: [
          [R`\frac{1}{n(n+2)}=\frac12\Bigl(\frac1n-\frac{1}{n+2}\Bigr)`, R`Pecahan parsial dengan $k=2$.`],
          [R`S_N=\frac12\Bigl[\Bigl(1+\tfrac12\Bigr)-\Bigl(\tfrac1{N+1}+\tfrac1{N+2}\Bigr)\Bigr]`, R`Kini dua suku di awal ($1$ dan $\frac12$) dan dua di akhir bertahan, bukan satu.`],
          [R`\lim_{N\to\infty}S_N=\frac12\cdot\frac32=\frac34`, R`Dua suku akhir menuju 0.`],
        ],
        hasil: R`$\dfrac34$.`,
        cek: () => near(sumTo((n) => 1 / (n * (n + 2)), 1, 200000), 0.75, 1e-4) },
    ],
    jebakan: [
      [R`Menjumlahkan semua suku tanpa menulis $S_N$ dulu`, R`Tulis jumlah parsial $S_N$, sederhanakan, lalu ambil limit $N\to\infty$.`],
      [R`Mengabaikan pengali $\frac1k$ pada pecahan parsial`, R`$\frac{1}{n(n+2)}=\frac12\bigl(\frac1n-\frac1{n+2}\bigr)$; tanpa $\frac12$ hasilnya salah dua kali lipat.`],
      [R`Mengira hanya satu suku di awal yang bertahan untuk semua $k$`, R`Untuk selisih $k$ langkah, $k$ suku di awal dan $k$ suku di akhir bertahan.`],
    ],
    pra: ['der-geometri', 'int-rasional'], lanjut: ['der-uji'],
  });

  // ---------------------------------------------------------------- 4
  M('der-uji', {
    intuisi: R`Menjumlahkan tak hingga suku tidak selalu menghasilkan angka berhingga. Pertanyaannya: **apakah deret itu konvergen**, bukan berapa jumlahnya. Seperti dokter memilih tes: ada tes cepat (uji suku untuk membuktikan *divergen*), tes perbandingan dengan deret yang dikenal ($\sum\frac1{n^{p}}$, geometri), tes rasio (cocok untuk faktorial dan pangkat), dan tes khusus untuk deret bergantian. Mulai dari tes yang paling murah.`,
    konteks: R`Dipakai sebelum menjumlah apa pun, dan sebagai syarat tampilnya deret pangkat, deret Taylor, dan integral tak wajar (yang punya uji analog).`,
    rumus: [
      [R`\lim_{n\to\infty}a_n\neq0\ \Rightarrow\ \sum a_n\ \text{divergen}`, R`Uji suku. Kalau $a_n\to0$, ujinya **tidak** menyimpulkan apa pun.`],
      [R`\sum_{n=1}^{\infty}\frac{1}{n^{p}}\ \text{konvergen}\iff p>1`, R`Deret-$p$; $p=1$ adalah deret harmonik (divergen).`],
      [R`0\le a_n\le b_n,\ \sum b_n\ \text{konvergen}\Rightarrow\sum a_n\ \text{konvergen}`, 'Uji perbandingan langsung.'],
      [R`\rho=\lim\Bigl|\frac{a_{n+1}}{a_n}\Bigr|:\ \rho<1\ \text{konvergen},\ \rho>1\ \text{divergen}`, R`Uji rasio; $\rho=1$ tidak menyimpulkan.`],
      [R`\sum(-1)^{n}b_n,\ b_n\downarrow0\Rightarrow\text{konvergen}`, R`Uji deret bergantian (Leibniz).`],
    ],
    contoh: [
      { judul: 'Uji suku (pemanasan)', soal: R`Selidiki $\displaystyle\sum_{n=1}^{\infty}\frac{n}{2n+1}$.`,
        grafik: { xmin: 0, xmax: 16, ymin: 0, ymax: 0.62, curves: [{ f: (x) => x / (2 * x + 1), label: 'a_n' }], points: SEQ((n) => n / (2 * n + 1), 1, 15), hlines: [{ y: 0.5, label: 'a_n → 1/2' }], caption: R`Suku-sukunya menuju $\frac12$, bukan 0, sehingga jumlahnya terus membesar.` },
        langkah: [
          [R`a_n=\frac{n}{2n+1}`, 'Suku umum.'],
          [R`\lim_{n\to\infty}a_n=\lim\frac{1}{2+\frac1n}=\frac12`, 'Bagi dengan $n$.'],
          [R`\frac12\neq0\ \Rightarrow\ \text{deret divergen}`, 'Uji suku: menambah suku yang tidak mengecil ke 0 tak akan pernah stabil.'],
        ],
        hasil: R`Divergen.`,
        cek: () => near(1e9 / (2e9 + 1), 0.5) && sumTo((n) => n / (2 * n + 1), 1, 1000) > 400 },
      { judul: 'Uji perbandingan', soal: R`Selidiki $\displaystyle\sum_{n=1}^{\infty}\frac{1}{n^{2}+3}$.`,
        grafik: { xmin: 0, xmax: 16, ymin: 0, ymax: 1.8, curves: [{ f: (x) => Math.PI * Math.PI / 6, label: 'batas atas π²/6' }], points: PSUM((n) => 1 / (n * n + 3), 1, 15), hlines: [{ y: Math.PI * Math.PI / 6, label: 'Σ 1/n² = π²/6' }], caption: R`Jumlah parsial naik tetapi selalu di bawah $\frac{\pi^{2}}{6}\approx1{,}645$: terbatas dan naik, jadi konvergen.` },
        langkah: [
          [R`0<\frac{1}{n^{2}+3}<\frac{1}{n^{2}}`, 'Penyebut diperbesar, sehingga pecahan mengecil.'],
          [R`\sum\frac{1}{n^{2}}\ \text{konvergen (deret-}p,\ p=2>1)`, 'Deret pembanding yang dikenal.'],
          [R`\Rightarrow\ \sum\frac{1}{n^{2}+3}\ \text{konvergen}`, 'Uji perbandingan langsung.'],
        ],
        hasil: R`Konvergen.`,
        cek: () => { const s = sumTo((n) => 1 / (n * n + 3), 1, 100000); return s < Math.PI * Math.PI / 6 && s > 0.5; } },
    ],
    jebakan: [
      [R`$a_n\to0$ maka $\sum a_n$ konvergen`, R`Deret harmonik $\sum\frac1n$ divergen walaupun $\frac1n\to0$.`],
      [R`Membandingkan dengan deret yang justru lebih kecil`, R`Untuk membuktikan konvergen, deret pembanding harus lebih **besar** dan konvergen; untuk divergen, lebih **kecil** dan divergen.`],
      [R`Uji rasio dengan $\rho=1$ dianggap konvergen`, R`$\rho=1$ tidak menyimpulkan apa pun (deret-$p$ selalu $\rho=1$). Gunakan uji lain.`],
    ],
    pra: ['der-geometri', 'der-barisan'], lanjut: ['der-rasio', 'der-galat', 'int-tak-wajar'],
  });

  // ---------------------------------------------------------------- 5
  M('der-rasio', {
    intuisi: R`Deret pangkat $\sum c_nx^{n}$ seperti polinom yang tak berujung. Untuk tiap $x$ ia bisa konvergen atau tidak. Hasil yang indah: himpunan $x$ yang membuatnya konvergen selalu berupa **selang simetris di sekitar pusat**, dengan setengah lebar $R$ yang disebut **jari-jari kekonvergenan**. Uji rasio menemukan $R$; titik ujung diperiksa terpisah karena ujiannya sengaja gagal di sana ($\rho=1$).`,
    konteks: R`Dipakai untuk menentukan daerah di mana deret Taylor atau Maclaurin sah dipakai sebagai pengganti fungsi.`,
    rumus: [
      [R`\sum_{n=0}^{\infty}c_n(x-a)^{n}`, R`Deret pangkat berpusat di $x=a$.`],
      [R`\rho(x)=\lim_{n\to\infty}\Bigl|\frac{c_{n+1}(x-a)^{n+1}}{c_n(x-a)^{n}}\Bigr|=|x-a|\cdot L,\quad L=\lim\Bigl|\frac{c_{n+1}}{c_n}\Bigr|`, R`Uji rasio untuk setiap $x$.`],
      [R`R=\frac1L\ \ (\text{dengan }R=\infty\ \text{bila }L=0,\ R=0\ \text{bila }L=\infty)`, 'Jari-jari kekonvergenan.'],
      [R`|x-a|<R\ \text{konvergen mutlak};\quad|x-a|>R\ \text{divergen}`, 'Di dalam dan di luar selang.'],
      [R`x=a\pm R\ \text{harus diperiksa satu per satu}`, 'Bisa konvergen di dua, satu, atau tidak sama sekali.'],
    ],
    contoh: [
      { judul: 'Selang kekonvergenan (pemanasan)', soal: R`Tentukan selang kekonvergenan $\displaystyle\sum_{n=1}^{\infty}\frac{x^{n}}{n}$.`,
        grafik: { xmin: -1.6, xmax: 1.2, ymin: -3, ymax: 4, curves: [{ f: (x) => (x < 1 ? -Math.log(1 - x) : NaN), label: '−ln(1 − x)' }, { f: (x) => x + x ** 2 / 2 + x ** 3 / 3 + x ** 4 / 4 + x ** 5 / 5, label: 'S₅(x)' }], vlines: [{ x: 1, label: 'x = 1' }, { x: -1, label: 'x = −1' }], caption: R`Jumlah parsial $S_5$ hanya menempel pada $-\ln(1-x)$ di dalam $(-1,1)$.` },
        langkah: [
          [R`\Bigl|\frac{x^{n+1}/(n+1)}{x^{n}/n}\Bigr|=|x|\frac{n}{n+1}\to|x|`, 'Uji rasio.'],
          [R`|x|<1\Rightarrow R=1`, 'Konvergen di dalam $(-1,1)$.'],
          [R`x=1:\ \sum\frac1n\ \text{harmonik, divergen}`, 'Periksa titik ujung kanan.'],
          [R`x=-1:\ \sum\frac{(-1)^{n}}{n}\ \text{bergantian, konvergen}`, 'Uji deret bergantian di ujung kiri.'],
        ],
        hasil: R`Selang kekonvergenan $[-1,\,1)$ dengan $R=1$.`,
        cek: () => { const r = (x, n) => Math.abs(x) * n / (n + 1); return near(r(0.5, 1e6), 0.5, 1e-3) && sumTo((n) => 1 / n, 1, 1e5) > 11 && Math.abs(sumTo((n) => (-1) ** n / n, 1, 1e5) + Math.log(2)) < 1e-4; } },
      { judul: 'Pusat bukan nol (jebakan ujian)', soal: R`Tentukan selang kekonvergenan $\displaystyle\sum_{n=1}^{\infty}\frac{(x-2)^{n}}{n\,3^{n}}$.`,
        grafik: { xmin: -2, xmax: 6, ymin: -2, ymax: 4, curves: [{ f: (x) => (x < 5 ? -Math.log(1 - (x - 2) / 3) : NaN), label: 'jumlah deret' }, { f: (x) => { const u = (x - 2) / 3; return u + u ** 2 / 2 + u ** 3 / 3 + u ** 4 / 4; }, label: 'S₄(x)' }], vlines: [{ x: -1, label: 'x = −1' }, { x: 5, label: 'x = 5' }, { x: 2, label: 'pusat 2' }], caption: R`Selang berpusat di 2, lebarnya 3 ke kiri dan ke kanan.` },
        langkah: [
          [R`\Bigl|\frac{(x-2)^{n+1}}{(n+1)3^{n+1}}\cdot\frac{n\,3^{n}}{(x-2)^{n}}\Bigr|=\frac{|x-2|}{3}\cdot\frac{n}{n+1}\to\frac{|x-2|}{3}`, 'Uji rasio.'],
          [R`\frac{|x-2|}{3}<1\ \Rightarrow\ |x-2|<3\ \Rightarrow\ -1<x<5`, R`Pusat 2, $R=3$.`],
          [R`x=5:\ \sum\frac{3^{n}}{n\,3^{n}}=\sum\frac1n\ \text{divergen}`, 'Ujung kanan.'],
          [R`x=-1:\ \sum\frac{(-3)^{n}}{n\,3^{n}}=\sum\frac{(-1)^{n}}{n}\ \text{konvergen}`, 'Ujung kiri.'],
        ],
        hasil: R`Selang $[-1,\,5)$, pusat 2, $R=3$.`,
        cek: () => Math.abs(sumTo((n) => (-1) ** n / n, 1, 1e5) + Math.log(2)) < 1e-4 },
    ],
    jebakan: [
      [R`Menjawab hanya $|x-a|<R$ tanpa memeriksa ujung`, R`Ujung bisa ikut (kurung siku) atau tidak (kurung biasa); periksa tiap ujung.`],
      [R`Memakai $|x|<R$ untuk deret berpusat di $a\neq0$`, R`Pertidaksamaannya $|x-a|<R$, sehingga selangnya $(a-R,\ a+R)$.`],
      [R`Salah menghitung rasio karena lupa pangkat $n+1$ pada $3^{n+1}$`, R`$\frac{3^{n}}{3^{n+1}}=\frac13$; jaga tiap pangkat saat membagi.`],
    ],
    pra: ['der-uji'], lanjut: ['der-taylor', 'der-operasi', 'der-galat'],
  });

  // ---------------------------------------------------------------- 6
  M('der-taylor', {
    intuisi: R`Polinom mudah dihitung, tetapi fungsi seperti $e^{x}$ atau $\sin x$ tidak. Ide deret Taylor: **tiru fungsi di sekitar satu titik** dengan polinom yang cocok nilainya, kemiringannya, kelengkungannya, dan seterusnya di titik itu. Makin banyak suku, makin dekat tiruannya, dan dalam selang kekonvergenan deret itu **sama persis** dengan fungsinya. Untuk pusat 0 disebut deret Maclaurin.`,
    konteks: R`Dipakai untuk menghitung nilai fungsi, menyelesaikan limit rumit, mengintegralkan fungsi tanpa antiturunan elementer, dan menjumlah deret bilangan.`,
    rumus: [
      [R`f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(a)}{n!}(x-a)^{n}`, R`Deret Taylor di $a$; Maclaurin untuk $a=0$.`],
      [R`e^{x}=\sum_{n=0}^{\infty}\frac{x^{n}}{n!}`, R`Konvergen untuk semua $x$.`],
      [R`\sin x=\sum_{n=0}^{\infty}\frac{(-1)^{n}x^{2n+1}}{(2n+1)!},\quad\cos x=\sum_{n=0}^{\infty}\frac{(-1)^{n}x^{2n}}{(2n)!}`, R`Konvergen untuk semua $x$.`],
      [R`\frac{1}{1-x}=\sum_{n=0}^{\infty}x^{n}\ (|x|<1),\quad\ln(1+x)=\sum_{n=1}^{\infty}\frac{(-1)^{n+1}x^{n}}{n}\ (-1<x\le1)`, 'Dua deret baku lain.'],
      [R`\sum_{n=0}^{\infty}\frac{c^{n}}{n!}=e^{c}`, R`Menjumlah deret bilangan: kenali bentuk $e^{x}$ dengan $x=c$.`],
    ],
    contoh: [
      { judul: 'Menyusun deret Maclaurin (pemanasan)', soal: R`Susun deret Maclaurin $\sin x$ sampai $x^{5}$ dari turunannya di 0.`,
        grafik: { xmin: -4.5, xmax: 4.5, ymin: -2.5, ymax: 2.5, curves: [{ f: Math.sin, label: 'sin x' }, { f: (x) => x - x ** 3 / 6 + x ** 5 / 120, label: 'P₅(x)' }], caption: R`Polinom orde 5 hampir tidak bisa dibedakan dari $\sin x$ untuk $|x|<2$.` },
        langkah: [
          [R`f=\sin x,\ f'=\cos x,\ f''=-\sin x,\ f'''=-\cos x,\ f^{(4)}=\sin x`, 'Turunan berulang membentuk siklus empat.'],
          [R`f(0)=0,\ f'(0)=1,\ f''(0)=0,\ f'''(0)=-1,\ f^{(4)}(0)=0,\ f^{(5)}(0)=1`, 'Substitusi $x=0$.'],
          [R`\sin x\approx x-\frac{x^{3}}{3!}+\frac{x^{5}}{5!}`, R`Pakai $\frac{f^{(n)}(0)}{n!}x^n$: hanya pangkat ganjil yang muncul.`],
          [R`=x-\frac{x^{3}}{6}+\frac{x^{5}}{120}`, R`$3!=6$ dan $5!=120$.`],
        ],
        hasil: R`$\sin x\approx x-\dfrac{x^{3}}{6}+\dfrac{x^{5}}{120}$.`,
        cek: () => Math.abs(Math.sin(1) - (1 - 1 / 6 + 1 / 120)) < 3e-4 },
      { judul: 'Menjumlah deret bilangan (jebakan ujian)', soal: R`Hitung $\displaystyle\sum_{n=1}^{\infty}\frac{2^{n}}{n!}$.`,
        grafik: { xmin: 0, xmax: 12, ymin: 0, ymax: 7.5, curves: [{ f: () => Math.exp(2) - 1, label: 'e² − 1 ≈ 6,389' }], points: PSUM((n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return 2 ** n / f; }, 1, 11), caption: R`Jumlah parsial menuju $e^{2}-1$.` },
        langkah: [
          [R`e^{x}=\sum_{n=0}^{\infty}\frac{x^{n}}{n!}\ \Rightarrow\ e^{2}=\sum_{n=0}^{\infty}\frac{2^{n}}{n!}`, R`Kenali deret baku dengan $x=2$.`],
          [R`\sum_{n=1}^{\infty}\frac{2^{n}}{n!}=e^{2}-\frac{2^{0}}{0!}`, R`Deret kita mulai dari $n=1$, sehingga suku $n=0$ harus dibuang.`],
          [R`=e^{2}-1\approx6{,}389`, R`$\frac{2^0}{0!}=1$.`],
        ],
        hasil: R`$e^{2}-1\approx6{,}389$.`,
        cek: () => { let f = 1, s = 0; for (let n = 1; n <= 40; n++) { f *= n; s += 2 ** n / f; } return near(s, Math.exp(2) - 1); } },
    ],
    jebakan: [
      [R`Lupa $n!$ di penyebut (memakai $f^{(n)}(a)(x-a)^{n}$ saja)`, R`Koefisien Taylor adalah $\frac{f^{(n)}(a)}{n!}$.`],
      [R`Menggunakan deret $\ln(1+x)$ untuk $|x|>1$`, R`Selang kekonvergenannya $(-1,1]$; di luar itu deret divergen walaupun fungsinya ada.`],
      [R`Memulai penjumlahan dari indeks yang berbeda tanpa menyesuaikan`, R`Bila deret baku mulai dari $n=0$ dan soal dari $n=1$, kurangi suku $n=0$.`],
    ],
    pra: ['der-rasio', 'tur-tingkat-tinggi', 'tur-eksplog'], lanjut: ['der-galat', 'der-operasi', 'der-fourier'],
  });

  // ---------------------------------------------------------------- 7
  M('der-galat', {
    intuisi: R`Kita tidak bisa menjumlah tak hingga suku, jadi kita berhenti di suku ke-$N$ dan bertanya: **seberapa jauh jawabannya dari nilai sebenarnya?** Selisih itu disebut galat (sisa). Dua kasus yang paling berguna: untuk deret bergantian, galat lebih kecil dari **suku pertama yang dibuang**; untuk deret-$p$, galat dibatasi oleh **luas di bawah kurva** setelah titik $N$. Dengan itu kita bisa menghitung berapa suku yang cukup.`,
    konteks: R`Dipakai untuk menentukan jumlah suku yang dibutuhkan agar hampiran memenuhi ketelitian tertentu (kalkulator, komputer, ujian).`,
    rumus: [
      [R`R_N=S-S_N=\sum_{n>N}a_n`, 'Definisi galat (sisa) setelah $N$ suku.'],
      [R`\Bigl|S-S_N\Bigr|\le b_{N+1}`, R`Deret bergantian $\sum(-1)^{n+1}b_n$ dengan $b_n$ turun menuju 0.`],
      [R`0<R_N\le\int_{N}^{\infty}f(x)\,dx`, R`Deret suku positif $a_n=f(n)$ dengan $f$ positif dan turun (uji integral).`],
      [R`R_N\le\int_{N}^{\infty}\frac{dx}{x^{p}}=\frac{N^{1-p}}{p-1}`, R`Khusus deret-$p$ ($p>1$).`],
      [R`\text{cari }N\text{ terkecil dengan batas galat}\le\varepsilon`, 'Strategi umum.'],
    ],
    contoh: [
      { judul: 'Deret bergantian (pemanasan)', soal: R`Berapa suku yang dibutuhkan agar $\displaystyle S=\sum_{n=1}^{\infty}\frac{(-1)^{n+1}}{n^{2}}$ terhampiri dengan galat kurang dari $0{,}001$?`,
        grafik: { xmin: 0, xmax: 13, ymin: 0.6, ymax: 1.1, curves: [{ f: () => Math.PI * Math.PI / 12, label: 'S = π²/12 ≈ 0,8225' }], points: PSUM((n) => (n % 2 ? 1 : -1) / (n * n), 1, 12), caption: R`Jumlah parsial berayun mengitari nilai sebenarnya dengan simpangan makin kecil.` },
        langkah: [
          [R`b_n=\frac{1}{n^{2}}\ \text{turun menuju }0`, 'Syarat deret bergantian terpenuhi.'],
          [R`|S-S_N|\le b_{N+1}=\frac{1}{(N+1)^{2}}`, 'Galat paling besar sebesar suku pertama yang dibuang.'],
          [R`\frac{1}{(N+1)^{2}}<0{,}001\iff(N+1)^{2}>1000`, 'Balikkan pertidaksamaan.'],
          [R`N+1>31{,}6\Rightarrow N\ge31`, R`$31^2=961<1000$ sehingga $N+1=32$ ($32^2=1024$) cukup.`],
        ],
        hasil: R`Cukup $N=31$ suku.`,
        cek: () => { let s = 0; for (let n = 1; n <= 31; n++) s += (n % 2 ? 1 : -1) / (n * n); return Math.abs(s - Math.PI * Math.PI / 12) < 0.001 && 1 / (32 * 32) < 0.001 && 1 / (31 * 31) > 0.001; } },
      { judul: 'Sisa deret-p (jebakan ujian)', soal: R`Gunakan uji integral untuk membatasi galat $R_{N}$ dari $\sum\dfrac1{n^{2}}$. Berapa $N$ agar galat tidak melebihi $0{,}01$?`,
        grafik: { xmin: 0, xmax: 12, ymin: -0.1, ymax: 1.2, curves: [{ f: (x) => 1 / (x * x), label: 'y = 1/x²' }], shade: { a: 4, b: 12, f: (x) => 1 / (x * x), g: () => 0 }, points: SEQ((n) => 1 / (n * n), 5, 11), caption: R`Titik-titik $\frac1{n^2}$ untuk $n>N$ (di sini $N=4$) berada di bawah kurva; luas di kanan $x=N$ membatasi galat.` },
        langkah: [
          [R`R_N\le\int_{N}^{\infty}\frac{dx}{x^{2}}=\Bigl[-\frac1x\Bigr]_N^{\infty}=\frac1N`, 'Batas galat dari uji integral.'],
          [R`\frac1N\le0{,}01`, 'Syarat ketelitian.'],
          [R`N\ge100`, 'Jadi 100 suku sudah menjamin galat paling banyak 0,01.'],
        ],
        hasil: R`$N=100$ suku (jauh lebih banyak dibanding deret bergantian).`,
        cek: () => { const tail = Math.PI * Math.PI / 6 - sumTo((n) => 1 / (n * n), 1, 100); return tail > 0 && tail <= 1 / 100; } },
    ],
    jebakan: [
      [R`Memakai $b_N$ (suku terakhir yang dipakai) sebagai batas galat`, R`Batasnya $b_{N+1}$, yaitu suku **pertama yang dibuang**.`],
      [R`Menerapkan batas $b_{N+1}$ pada deret yang bukan bergantian`, R`Untuk deret suku positif, galat bisa jauh lebih besar dari satu suku; gunakan batas integral.`],
      [R`Membulatkan $N$ ke bawah`, R`Karena syaratnya "$<$ galat", selalu bulatkan **ke atas** ke bilangan bulat berikutnya.`],
    ],
    pra: ['der-uji', 'int-tak-wajar'], lanjut: ['der-taylor', 'int-numerik'],
  });

  // ---------------------------------------------------------------- 8
  M('der-fourier', {
    intuisi: R`Setiap bunyi, dari nada garpu tala sampai suara orang, bisa dibangun dari gelombang sinus dan cosinus murni dengan frekuensi kelipatan. **Deret Fourier** menguraikan fungsi periodik menjadi jumlah gelombang itu: $a_n$ dan $b_n$ mengatakan seberapa besar tiap frekuensi. Bahkan fungsi bersudut tajam atau berloncat (seperti gelombang persegi) bisa dibangun dari gelombang mulus, asalkan jumlah suku ditambah.`,
    konteks: R`Dipakai untuk pemrosesan sinyal, audio, kompresi, getaran, dan menyelesaikan persamaan panas dan gelombang.`,
    rumus: [
      [R`f(x)\sim\frac{a_0}{2}+\sum_{n=1}^{\infty}\bigl(a_n\cos nx+b_n\sin nx\bigr)`, R`Deret Fourier fungsi periodik periode $2\pi$.`],
      [R`a_n=\frac1\pi\int_{-\pi}^{\pi}f(x)\cos nx\,dx,\qquad b_n=\frac1\pi\int_{-\pi}^{\pi}f(x)\sin nx\,dx`, R`Koefisien; $a_0$ memakai $n=0$ dengan $\cos0=1$.`],
      [R`f\ \text{genap}\Rightarrow b_n=0;\qquad f\ \text{ganjil}\Rightarrow a_n=0`, 'Simetri memangkas pekerjaan separuh.'],
      [R`\text{di titik loncatan }x_0:\ S(x_0)=\tfrac12\bigl[f(x_0^{-})+f(x_0^{+})\bigr]`, 'Deret menuju rata-rata loncatan.'],
      [R`\int_{-\pi}^{\pi}\sin mx\sin nx\,dx=\begin{cases}\pi&m=n\\0&m\neq n\end{cases}`, 'Ortogonalitas: alasan rumus koefisien bekerja.'],
    ],
    contoh: [
      { judul: 'Fungsi $f(x)=x$ (pemanasan)', soal: R`Tentukan deret Fourier $f(x)=x$ pada $(-\pi,\pi)$ dan tiga suku pertamanya.`,
        grafik: { xmin: -3.14, xmax: 3.14, ymin: -3.6, ymax: 3.6, curves: [{ f: (x) => x, label: 'f(x) = x' }, { f: (x) => 2 * Math.sin(x) - Math.sin(2 * x) + (2 / 3) * Math.sin(3 * x), label: 'S₃(x)' }], caption: R`Tiga suku sinus sudah meniru garis $y=x$; makin banyak suku, makin dekat.` },
        langkah: [
          [R`f(x)=x\ \text{ganjil}\ \Rightarrow\ a_n=0\ (n\ge0)`, 'Simetri ganjil.'],
          [R`b_n=\frac1\pi\int_{-\pi}^{\pi}x\sin nx\,dx=\frac2\pi\int_{0}^{\pi}x\sin nx\,dx`, 'Integran genap: ganda dari $[0,\\pi]$.'],
          [R`=\frac2\pi\Bigl[-\frac{x\cos nx}{n}+\frac{\sin nx}{n^{2}}\Bigr]_0^{\pi}=\frac2\pi\cdot\Bigl(-\frac{\pi\cos n\pi}{n}\Bigr)`, 'Integral parsial; $\\sin n\\pi=0$.'],
          [R`b_n=\frac{2(-1)^{n+1}}{n}`, R`Karena $\cos n\pi=(-1)^n$.`],
          [R`x\sim2\sin x-\sin2x+\tfrac23\sin3x-\cdots`, 'Tiga suku pertama.'],
        ],
        hasil: R`$x\sim\displaystyle\sum_{n=1}^{\infty}\frac{2(-1)^{n+1}}{n}\sin nx$.`,
        cek: () => [1, 2, 3, 4].every((n) => near(simp((x) => (x * Math.sin(n * x)) / Math.PI, -Math.PI, Math.PI, 20000), (2 * (-1) ** (n + 1)) / n, 1e-3)) },
      { judul: 'Gelombang persegi dan loncatan (jebakan ujian)', soal: R`Fungsi $f(x)=-1$ untuk $-\pi<x<0$ dan $f(x)=1$ untuk $0<x<\pi$. Tentukan deret Fourier dan nilai deret di $x=0$.`,
        grafik: { xmin: -3.6, xmax: 3.6, ymin: -1.6, ymax: 1.6, curves: [{ f: (x) => (x < 0 ? -1 : 1), label: 'f(x)' }, { f: (x) => (4 / Math.PI) * (Math.sin(x) + Math.sin(3 * x) / 3 + Math.sin(5 * x) / 5), label: 'S₅(x)' }], points: [{ x: 0, y: 0, label: 'nilai deret di 0' }], caption: R`Gelombang berayun di sekitar 1 dan $-1$, dan tepat di loncatan nilai deretnya 0.` },
        langkah: [
          [R`f\ \text{ganjil}\ \Rightarrow\ a_n=0`, 'Simetri ganjil.'],
          [R`b_n=\frac2\pi\int_0^{\pi}\sin nx\,dx=\frac2\pi\cdot\frac{1-\cos n\pi}{n}`, R`Integral $\sin nx$ dari 0 ke $\pi$.`],
          [R`b_n=\begin{cases}\dfrac{4}{n\pi}&n\ \text{ganjil}\\[4pt]0&n\ \text{genap}\end{cases}`, R`$1-\cos n\pi=2$ untuk $n$ ganjil, dan $0$ untuk $n$ genap.`],
          [R`f(x)\sim\frac4\pi\Bigl(\sin x+\frac{\sin3x}{3}+\frac{\sin5x}{5}+\cdots\Bigr)`, 'Hanya harmonik ganjil.'],
          [R`S(0)=\tfrac12(-1+1)=0`, 'Di titik loncatan deret menuju rata-rata kedua sisi, bukan $f(0)$.'],
        ],
        hasil: R`$f\sim\dfrac4\pi\displaystyle\sum_{k=0}^{\infty}\frac{\sin(2k+1)x}{2k+1}$, dan nilai deret di $x=0$ adalah $0$.`,
        cek: () => [1, 2, 3, 4, 5].every((n) => near(simp((x) => ((x < 0 ? -1 : 1) * Math.sin(n * x)) / Math.PI, -Math.PI, Math.PI, 40000), n % 2 ? 4 / (n * Math.PI) : 0, 1e-2)) },
    ],
    jebakan: [
      [R`Menghitung $a_n$ dan $b_n$ penuh padahal fungsinya ganjil atau genap`, R`Fungsi ganjil memberi $a_n=0$, fungsi genap memberi $b_n=0$. Periksa simetri dulu.`],
      [R`Deret Fourier sama dengan $f$ di setiap titik`, R`Di titik loncatan, deret menuju rata-rata limit kiri dan kanan.`],
      [R`Lupa $\cos n\pi=(-1)^{n}$ dan $\sin n\pi=0$ untuk $n$ bulat`, R`Dua fakta ini menyederhanakan hampir semua koefisien.`],
    ],
    pra: ['der-taylor', 'int-parsial', 'int-simetri'], lanjut: ['pd-laplace'],
  });

  // ---------------------------------------------------------------- 9
  M('der-operasi', {
    intuisi: R`Deret pangkat memperlakukan $x^{n}$ seperti polinom biasa, jadi di dalam selang kekonvergenan kita boleh **menurunkan** dan **mengintegralkan** suku demi suku. Dengan itu kita bisa membuat deret baru dari deret yang sudah dikenal. Contoh khas: mulai dari deret geometri $\sum x^{n}=\frac{1}{1-x}$, turunkan ke kedua ruas dan diperoleh jumlah-jumlah yang sulit seperti $\sum\frac{n}{2^{n}}$.`,
    konteks: R`Dipakai untuk menjumlah deret berbentuk $\sum n\,r^{n}$, $\sum n^{2}r^{n}$, atau menurunkan deret $\ln$ dan $\arctan$ dari deret geometri.`,
    rumus: [
      [R`\frac{d}{dx}\sum c_nx^{n}=\sum nc_nx^{n-1},\qquad\int\sum c_nx^{n}\,dx=\sum\frac{c_n}{n+1}x^{n+1}`, R`Suku demi suku, dengan $R$ yang sama.`],
      [R`\sum_{n=0}^{\infty}x^{n}=\frac{1}{1-x}\ \Rightarrow\ \sum_{n=1}^{\infty}nx^{n-1}=\frac{1}{(1-x)^{2}}`, 'Turunan deret geometri.'],
      [R`\sum_{n=1}^{\infty}nx^{n}=\frac{x}{(1-x)^{2}},\qquad\sum_{n=1}^{\infty}n^{2}x^{n}=\frac{x(1+x)}{(1-x)^{3}}`, R`Untuk $|x|<1$; kalikan $x$ lalu turunkan lagi untuk $n^2$.`],
      [R`\int\frac{dx}{1-x}=-\ln(1-x)=\sum_{n=1}^{\infty}\frac{x^{n}}{n}`, 'Integral deret geometri memberi deret $\\ln$.'],
      [R`\arctan x=\sum_{n=0}^{\infty}\frac{(-1)^{n}x^{2n+1}}{2n+1}`, R`Integral dari $\frac{1}{1+x^{2}}=\sum(-1)^{n}x^{2n}$.`],
    ],
    contoh: [
      { judul: 'Jumlah $\\sum n/2^{n}$ (pemanasan)', soal: R`Hitung $\displaystyle\sum_{n=1}^{\infty}\frac{n}{2^{n}}$.`,
        grafik: { xmin: 0, xmax: 22, ymin: 0, ymax: 2.4, curves: [{ f: () => 2, label: 'jumlah = 2' }], points: PSUM((n) => n / 2 ** n, 1, 20), caption: R`Jumlah parsial $0{,}5;\ 1;\ 1{,}375;\ldots$ mendekati 2.` },
        langkah: [
          [R`\sum_{n=0}^{\infty}x^{n}=\frac{1}{1-x}\quad(|x|<1)`, 'Mulai dari deret geometri.'],
          [R`\sum_{n=1}^{\infty}nx^{n-1}=\frac{1}{(1-x)^{2}}`, 'Turunkan kedua ruas terhadap $x$.'],
          [R`\sum_{n=1}^{\infty}nx^{n}=\frac{x}{(1-x)^{2}}`, 'Kalikan kedua ruas dengan $x$ agar pangkat kembali $x^n$.'],
          [R`x=\frac12:\ \ \frac{1/2}{(1/2)^{2}}=\frac{1/2}{1/4}=2`, R`Masukkan $x=\frac12$ (dalam selang $|x|<1$).`],
        ],
        hasil: R`$2$.`,
        cek: () => near(sumTo((n) => n / 2 ** n, 1, 80), 2) },
      { judul: 'Jumlah $\\sum n^{2}/2^{n}$ (jebakan ujian)', soal: R`Hitung $\displaystyle\sum_{n=1}^{\infty}\frac{n^{2}}{2^{n}}$.`,
        grafik: { xmin: 0, xmax: 26, ymin: 0, ymax: 7, curves: [{ f: () => 6, label: 'jumlah = 6' }], points: PSUM((n) => (n * n) / 2 ** n, 1, 25), caption: R`Jumlah parsial naik cepat lalu mendatar di 6.` },
        langkah: [
          [R`\sum nx^{n}=\frac{x}{(1-x)^{2}}`, 'Hasil dari contoh sebelumnya.'],
          [R`\sum n^{2}x^{n}=x\frac{d}{dx}\Bigl[\frac{x}{(1-x)^{2}}\Bigr]`, R`Turunkan lalu kalikan $x$: itu memunculkan satu faktor $n$ lagi.`],
          [R`\frac{d}{dx}\frac{x}{(1-x)^{2}}=\frac{(1-x)^{2}+2x(1-x)}{(1-x)^{4}}=\frac{1+x}{(1-x)^{3}}`, 'Aturan hasil bagi, lalu coret satu $(1-x)$.'],
          [R`\sum n^{2}x^{n}=\frac{x(1+x)}{(1-x)^{3}}`, 'Hasil umum.'],
          [R`x=\frac12:\ \ \frac{\frac12\cdot\frac32}{\frac18}=\frac{3/4}{1/8}=6`, 'Substitusi.'],
        ],
        hasil: R`$6$.`,
        cek: () => near(sumTo((n) => (n * n) / 2 ** n, 1, 100), 6) },
    ],
    jebakan: [
      [R`Menurunkan deret tetapi lupa suku konstan hilang (indeks mulai dari $n=1$)`, R`Suku $n=0$ menjadi 0 setelah diturunkan, jadi indeks bergeser ke $n=1$.`],
      [R`Mengalikan $x$ untuk memperbaiki pangkat dilupakan`, R`$\sum nx^{n-1}$ belum sama dengan $\sum nx^{n}$; kalikan $x$ agar sesuai dengan soal.`],
      [R`Memakai hasil di luar $|x|<1$`, R`Rumus-rumus ini hanya sah di dalam selang kekonvergenan geometri; di luar itu deret divergen.`],
    ],
    pra: ['der-geometri', 'der-rasio'], lanjut: ['der-taylor'],
  });
})();

;
