/* gen_zmateri10.js */
/* gen_zmateri10.js: materi lengkap tahap 4b: bab Persamaan Diferensial (7 topik). */
(function () {
  const KC = globalThis.KC, R = String.raw, M = KC.lampirMateri, near = KC.mnear, nd = KC.mnd;
  const dpos = (f, x) => nd(f, x);

  // ---------------------------------------------------------------- 1
  M('pd-dasar', {
    intuisi: R`Persamaan aljabar mencari **angka** yang memenuhi persamaan. Persamaan diferensial (PD) mencari **fungsi** yang memenuhi hubungan antara fungsi itu dan turunannya, misalnya "laju pertumbuhan sebanding dengan jumlah saat ini": $y'=ky$. Jawabannya bukan satu fungsi melainkan **keluarga fungsi** (dengan konstanta $C$), dan syarat awal memilih satu anggota keluarga itu. Memeriksa apakah suatu fungsi adalah solusi cukup dengan **menurunkan dan substitusi**.`,
    konteks: R`Dipakai sebagai pintu masuk semua PD: mengenali orde, linear atau tidak, dan memeriksa solusi sebelum belajar teknik penyelesaiannya.`,
    rumus: [
      [R`\text{orde}=\text{turunan tertinggi yang muncul}`, R`$y'''+y=0$ berorde 3; $(y')^{2}+y=0$ berorde 1.`],
      [R`\text{linear: }a_n(x)y^{(n)}+\cdots+a_1(x)y'+a_0(x)y=g(x)`, R`$y$ dan turunannya tidak dipangkatkan atau dikalikan satu sama lain.`],
      [R`\text{solusi umum memuat }n\text{ konstanta bebas untuk PD orde }n`, 'Satu konstanta untuk orde 1, dua untuk orde 2.'],
      [R`\text{masalah nilai awal: }y'=f(x,y),\ y(x_0)=y_0`, 'Syarat awal menentukan $C$.'],
      [R`\text{periksa solusi: turunkan, substitusi ke PD, dan periksa kedua ruas sama}`, 'Prosedur verifikasi.'],
    ],
    contoh: [
      { judul: 'Memeriksa solusi (pemanasan)', soal: R`Tunjukkan $y=2e^{-x}+x-1$ adalah solusi $y'+y=x$.`,
        grafik: { xmin: -1.5, xmax: 3, ymin: -3, ymax: 6, curves: [{ f: (x) => 2 * Math.exp(-x) + x - 1, label: 'y = 2e^(−x) + x − 1' }, { f: (x) => x - 1, label: 'y = x − 1 (menjadi dominan)' }], caption: R`Suku $2e^{-x}$ meluruh, sehingga solusi mendekati $y=x-1$ untuk $x$ besar.` },
        langkah: [
          [R`y=2e^{-x}+x-1`, 'Fungsi yang akan diperiksa.'],
          [R`y'=-2e^{-x}+1`, 'Turunkan.'],
          [R`y'+y=\bigl(-2e^{-x}+1\bigr)+\bigl(2e^{-x}+x-1\bigr)`, 'Substitusi ke ruas kiri PD.'],
          [R`=x`, R`Suku $e^{-x}$ saling meniadakan, dan $1-1=0$. Sama dengan ruas kanan.`],
        ],
        hasil: R`Terbukti: $y'+y=x$, jadi fungsi itu solusi.`,
        cek: () => { const y = (x) => 2 * Math.exp(-x) + x - 1; return [-1, 0.3, 2].every((x) => near(dpos(y, x) + y(x), x, 1e-4)); } },
      { judul: 'Syarat awal memilih satu solusi', soal: R`Solusi umum $y'=2y$ adalah $y=Ce^{2x}$. Tentukan solusi yang memenuhi $y(0)=3$.`,
        grafik: { xmin: -1, xmax: 1.2, ymin: -1, ymax: 20, curves: [{ f: (x) => Math.exp(2 * x), label: 'C = 1' }, { f: (x) => 3 * Math.exp(2 * x), label: 'C = 3 (yang dipilih)' }, { f: (x) => 6 * Math.exp(2 * x), label: 'C = 6' }], points: [{ x: 0, y: 3, label: 'y(0) = 3' }], caption: R`Keluarga solusi; hanya satu kurva melewati titik awal $(0,3)$.`},
        langkah: [
          [R`y=Ce^{2x}`, 'Solusi umum (satu konstanta karena orde 1).'],
          [R`y(0)=Ce^{0}=C`, R`$e^0=1$.`],
          [R`C=3`, 'Samakan dengan syarat awal.'],
          [R`y=3e^{2x}`, 'Solusi khusus.'],
        ],
        hasil: R`$y=3e^{2x}$.`,
        cek: () => near(dpos((x) => 3 * Math.exp(2 * x), 0.4), 2 * 3 * Math.exp(0.8), 1e-4) },
    ],
    jebakan: [
      [R`$y''+(y')^{2}=0$ berorde 2 dan linear`, R`Orde 2 (turunan tertinggi $y''$) tetapi **tidak linear** karena $(y')^{2}$ memangkatkan turunan.`],
      [R`Solusi umum orde 2 hanya punya satu konstanta`, R`PD orde $n$ butuh $n$ konstanta; orde 2 butuh dua syarat awal.`],
      [R`Memeriksa solusi dengan hanya mencocokkan satu titik`, R`Harus berlaku untuk semua $x$: turunkan dan substitusi secara simbolik.`],
    ],
    pra: ['tur-eksplog', 'tur-rantai'], lanjut: ['pd-terpisah', 'pd-linear', 'pd-orde2'],
  });

  // ---------------------------------------------------------------- 2
  M('pd-terpisah', {
    intuisi: R`Kalau PD berbentuk $\frac{dy}{dx}=g(x)\,h(y)$, semua $y$ bisa dikumpulkan di satu sisi dan semua $x$ di sisi lain, seperti memisahkan cucian putih dan berwarna. Setelah itu tiap sisi diintegralkan sendiri. Kuncinya: perlakukan $dy$ dan $dx$ sebagai tempat integrasi, sehingga hasilnya hubungan $y$ dan $x$ dengan satu konstanta $C$ yang kemudian ditentukan dari syarat awal.`,
    konteks: R`Dipakai untuk pertumbuhan dan peluruhan, populasi dengan daya dukung (logistik), dan banyak model fisika dasar.`,
    rumus: [
      [R`\frac{dy}{dx}=g(x)\,h(y)\ \Rightarrow\ \frac{dy}{h(y)}=g(x)\,dx`, 'Pisahkan peubah.'],
      [R`\int\frac{dy}{h(y)}=\int g(x)\,dx+C`, 'Integralkan kedua ruas.'],
      [R`\frac{dy}{dx}=ky\Rightarrow y=Ce^{kx}`, 'Pertumbuhan atau peluruhan eksponensial.'],
      [R`h(y_0)=0\Rightarrow y=y_0\ \text{solusi konstan (solusi kesetimbangan)}`, R`Jangan hilangkan saat membagi dengan $h(y)$.`],
      [R`\int\frac{dy}{y}=\ln|y|`, 'Pakai nilai mutlak.'],
    ],
    contoh: [
      { judul: 'Peubah terpisah (pemanasan)', soal: R`Selesaikan $\dfrac{dy}{dx}=\dfrac{x}{y}$ dengan $y(0)=2$.`,
        grafik: { xmin: -4, xmax: 4, ymin: 0, ymax: 5, curves: [{ f: (x) => Math.sqrt(x * x + 4), label: 'y = √(x² + 4)' }, { f: (x) => Math.sqrt(x * x + 1), label: 'C berbeda' }], points: [{ x: 0, y: 2, label: '(0, 2)' }], caption: R`Keluarga hiperbola $y^2-x^2=C$; yang melewati $(0,2)$ adalah $y^2-x^2=4$.` },
        langkah: [
          [R`y\,dy=x\,dx`, R`Kalikan kedua ruas dengan $y\,dx$.`],
          [R`\frac{y^{2}}{2}=\frac{x^{2}}{2}+C_1\ \Rightarrow\ y^{2}=x^{2}+C`, R`Integralkan; $C=2C_1$.`],
          [R`y(0)=2\ \Rightarrow\ 4=0+C\ \Rightarrow\ C=4`, 'Syarat awal.'],
          [R`y=\sqrt{x^{2}+4}`, R`Ambil akar positif karena $y(0)=2>0$.`],
        ],
        hasil: R`$y=\sqrt{x^{2}+4}$.`,
        cek: () => { const y = (x) => Math.sqrt(x * x + 4); return [-2, 0.7, 3].every((x) => near(dpos(y, x), x / y(x), 1e-4)) && y(0) === 2; } },
      { judul: 'Pertumbuhan logistik (jebakan ujian)', soal: R`Selesaikan $\dfrac{dy}{dx}=y(1-y)$ dengan $y(0)=\dfrac12$.`,
        grafik: { xmin: -6, xmax: 6, ymin: -0.2, ymax: 1.3, curves: [{ f: (x) => 1 / (1 + Math.exp(-x)), label: 'y(0) = 1/2' }, { f: (x) => 1 / (1 + 4 * Math.exp(-x)), label: 'y(0) = 1/5' }], hlines: [{ y: 1, label: 'y = 1' }, { y: 0, label: 'y = 0' }], caption: R`Kurva-S: tumbuh pelan, cepat, lalu jenuh di $y=1$. Garis $y=0$ dan $y=1$ adalah solusi kesetimbangan.` },
        langkah: [
          [R`\frac{dy}{y(1-y)}=dx`, R`Pisahkan ($y\neq0,1$; keduanya solusi konstan).`],
          [R`\frac{1}{y(1-y)}=\frac1y+\frac{1}{1-y}`, 'Pecahan parsial.'],
          [R`\ln|y|-\ln|1-y|=x+C\ \Rightarrow\ \frac{y}{1-y}=Ke^{x}`, R`Integralkan; $K=\pm e^{C}$.`],
          [R`y(0)=\tfrac12\Rightarrow\frac{1/2}{1/2}=1=K`, 'Syarat awal.'],
          [R`y=\frac{e^{x}}{1+e^{x}}=\frac{1}{1+e^{-x}}`, R`Selesaikan: $y=K e^x(1-y)\Rightarrow y(1+Ke^x)=Ke^x$.`],
        ],
        hasil: R`$y=\dfrac{1}{1+e^{-x}}$.`,
        cek: () => { const y = (x) => 1 / (1 + Math.exp(-x)); return [-3, 0, 2].every((x) => near(dpos(y, x), y(x) * (1 - y(x)), 1e-4)) && near(y(0), 0.5); } },
    ],
    jebakan: [
      [R`Membagi dengan $h(y)$ lalu melupakan $y=y_0$ yang membuat $h(y_0)=0$`, R`Solusi konstan itu hilang saat pembagian; tuliskan terpisah.`],
      [R`Mengintegralkan hanya satu sisi dan lupa $C$`, R`Selalu tambahkan $C$ dan tentukan dari syarat awal.`],
      [R`$\int\dfrac{dy}{y}=\ln y$ tanpa mutlak`, R`Pakai $\ln|y|$; baru bila $y>0$ tanda mutlak boleh dibuang.`],
    ],
    pra: ['pd-dasar', 'int-rasional'], lanjut: ['pd-model', 'pd-eksak'],
  });

  // ---------------------------------------------------------------- 3
  M('pd-linear', {
    intuisi: R`PD linear orde 1 $y'+P(x)y=Q(x)$ punya trik: kalikan seluruh persamaan dengan **faktor integrasi** $\mu=e^{\int P\,dx}$ agar ruas kiri menjadi turunan satu hasil kali, $(\mu y)'$. Itu memang sengaja dirancang dari aturan hasil kali. Setelah itu tinggal mengintegralkan kedua ruas, seperti membungkus sesuatu menjadi satu kemasan yang mudah dibuka.`,
    konteks: R`Dipakai untuk rangkaian listrik RL, pencampuran, pendinginan dengan suhu lingkungan berubah, dan model pertumbuhan dengan masukan eksternal.`,
    rumus: [
      [R`y'+P(x)\,y=Q(x)`, R`Bentuk baku: koefisien $y'$ harus 1 (bagi dulu bila perlu).`],
      [R`\mu(x)=e^{\int P(x)\,dx}`, R`Faktor integrasi ($C$ tidak perlu ditulis).`],
      [R`\bigl(\mu y\bigr)'=\mu\,Q\ \Rightarrow\ y=\frac{1}{\mu}\Bigl(\int\mu Q\,dx+C\Bigr)`, 'Solusi umum.'],
      [R`y=y_h+y_p`, R`Solusi umum = solusi homogen ($Q=0$) + satu solusi khusus.`],
      [R`y'+ky=0\Rightarrow y=Ce^{-kx}`, 'Kasus homogen koefisien konstan.'],
    ],
    contoh: [
      { judul: 'Koefisien konstan (pemanasan)', soal: R`Selesaikan $y'+2y=e^{-x}$ dengan $y(0)=2$.`,
        grafik: { xmin: -0.3, xmax: 4, ymin: 0, ymax: 2.4, curves: [{ f: (x) => Math.exp(-x) + Math.exp(-2 * x), label: 'y = e^(−x) + e^(−2x)' }, { f: (x) => Math.exp(-x), label: 'e^(−x)' }], points: [{ x: 0, y: 2, label: '(0, 2)' }], caption: R`Solusi menyusut ke $e^{-x}$ karena suku $e^{-2x}$ meluruh lebih cepat.` },
        langkah: [
          [R`P=2\ \Rightarrow\ \mu=e^{\int2\,dx}=e^{2x}`, 'Faktor integrasi.'],
          [R`\bigl(e^{2x}y\bigr)'=e^{2x}e^{-x}=e^{x}`, R`Kalikan PD dengan $\mu$; ruas kiri jadi turunan hasil kali.`],
          [R`e^{2x}y=e^{x}+C\ \Rightarrow\ y=e^{-x}+Ce^{-2x}`, 'Integralkan lalu bagi $e^{2x}$.'],
          [R`y(0)=1+C=2\ \Rightarrow\ C=1`, 'Syarat awal.'],
        ],
        hasil: R`$y=e^{-x}+e^{-2x}$.`,
        cek: () => { const y = (x) => Math.exp(-x) + Math.exp(-2 * x); return [0, 0.8, 2].every((x) => near(dpos(y, x) + 2 * y(x), Math.exp(-x), 1e-4)) && near(y(0), 2); } },
      { judul: 'Koefisien berubah (jebakan ujian)', soal: R`Selesaikan $x\,y'+y=x^{2}$ untuk $x>0$ dengan $y(1)=1$.`,
        grafik: { xmin: 0.2, xmax: 4, ymin: 0, ymax: 6, curves: [{ f: (x) => x * x / 3 + 2 / (3 * x), label: 'y = x²/3 + 2/(3x)' }, { f: (x) => x * x / 3, label: 'y = x²/3' }], points: [{ x: 1, y: 1, label: '(1, 1)' }], caption: R`Untuk $x$ besar, solusi menempel pada $\frac{x^2}{3}$.` },
        langkah: [
          [R`y'+\frac1x\,y=x`, R`Bagi dengan $x$ agar koefisien $y'$ menjadi 1: $P=\frac1x$, $Q=x$.`],
          [R`\mu=e^{\int\frac{dx}{x}}=e^{\ln x}=x`, 'Faktor integrasi ($x>0$).'],
          [R`\bigl(xy\bigr)'=x\cdot x=x^{2}`, R`Kalikan dengan $\mu=x$.`],
          [R`xy=\frac{x^{3}}{3}+C\ \Rightarrow\ y=\frac{x^{2}}{3}+\frac Cx`, 'Integralkan dan bagi $x$.'],
          [R`y(1)=\frac13+C=1\ \Rightarrow\ C=\frac23`, 'Syarat awal.'],
        ],
        hasil: R`$y=\dfrac{x^{2}}{3}+\dfrac{2}{3x}$.`,
        cek: () => { const y = (x) => (x * x) / 3 + 2 / (3 * x); return [0.5, 1, 3].every((x) => near(x * dpos(y, x) + y(x), x * x, 1e-4)) && near(y(1), 1); } },
    ],
    jebakan: [
      [R`Membuat faktor integrasi tanpa membagi koefisien $y'$ menjadi 1`, R`Dari $xy'+y=x^{2}$, $P=\frac1x$ (bukan $1$). Bagi dengan $x$ dahulu.`],
      [R`Mengalikan ruas kiri dengan $\mu$ tetapi lupa ruas kanan`, R`Kalikan **kedua** ruas dengan $\mu$.`],
      [R`Lupa membagi $C$ dengan $\mu$ di akhir`, R`$y=\frac{1}{\mu}\bigl(\int\mu Q+C\bigr)$: konstanta ikut dibagi.`],
    ],
    pra: ['pd-dasar', 'int-dasar', 'tur-hasilkali'], lanjut: ['pd-model', 'pd-orde2', 'pd-laplace'],
  });

  // ---------------------------------------------------------------- 4
  M('pd-model', {
    intuisi: R`Banyak peristiwa nyata mengikuti satu pola kalimat: **laju perubahan sebanding dengan sesuatu**. Populasi bakteri bertambah sebanding dengan jumlahnya, zat radioaktif meluruh sebanding dengan jumlahnya, dan kopi mendingin sebanding dengan **selisih suhunya dengan ruangan**. Kalimat itu langsung diterjemahkan menjadi $y'=ky$ atau $T'=-k(T-T_s)$, yang diselesaikan dengan teknik terpisah.`,
    konteks: R`Dipakai untuk waktu paruh, waktu ganda, hukum pendinginan Newton, penentuan waktu kematian (forensik), dan tangki berisi larutan.`,
    rumus: [
      [R`\frac{dN}{dt}=kN\ \Rightarrow\ N(t)=N_0e^{kt}`, R`$k>0$ tumbuh, $k<0$ meluruh.`],
      [R`t_{1/2}=\frac{\ln2}{|k|}`, 'Waktu paruh (atau waktu ganda untuk $k>0$).'],
      [R`\frac{dT}{dt}=-k\bigl(T-T_s\bigr)\ \Rightarrow\ T=T_s+(T_0-T_s)e^{-kt}`, R`Hukum pendinginan Newton; $T_s$ suhu sekitar.`],
      [R`\frac{dA}{dt}=\text{laju masuk}-\text{laju keluar}`, 'Model pencampuran (tangki larutan).'],
      [R`N(t)=N_0\Bigl(\tfrac12\Bigr)^{t/t_{1/2}}`, 'Bentuk setara dengan waktu paruh.'],
    ],
    contoh: [
      { judul: 'Waktu paruh (pemanasan)', soal: R`Suatu zat radioaktif berwaktu paruh 5 tahun. Berapa persen yang tersisa setelah 15 tahun?`,
        grafik: { xmin: 0, xmax: 22, ymin: 0, ymax: 105, curves: [{ f: (t) => 100 * 0.5 ** (t / 5), label: 'N(t) (%)' }], points: [{ x: 5, y: 50, label: '50%' }, { x: 10, y: 25, label: '25%' }, { x: 15, y: 12.5, label: '12,5%' }], caption: R`Tiap 5 tahun jumlah zat tinggal separuhnya.` },
        langkah: [
          [R`N=N_0e^{-kt},\qquad k=\frac{\ln2}{5}`, R`Dari $t_{1/2}=\frac{\ln2}{k}=5$.`],
          [R`N(15)=N_0e^{-3\ln2}=N_0\cdot2^{-3}`, R`$kt=\frac{\ln2}{5}\cdot15=3\ln2$.`],
          [R`=\frac{N_0}{8}=12{,}5\%\ N_0`, 'Tiga kali paruh.'],
        ],
        hasil: R`$12{,}5\%$.`,
        cek: () => near(100 * Math.exp(-(Math.log(2) / 5) * 15), 12.5) },
      { judul: 'Pendinginan Newton (jebakan ujian)', soal: R`Secangkir kopi bersuhu $90^\circ$C di ruangan $20^\circ$C. Setelah 5 menit suhunya $60^\circ$C. Berapa suhunya setelah 10 menit?`,
        grafik: { xmin: 0, xmax: 30, ymin: 15, ymax: 95, curves: [{ f: (t) => 20 + 70 * Math.exp((Math.log(4 / 7) / 5) * t), label: 'T(t)' }], hlines: [{ y: 20, label: 'suhu ruangan 20°' }], points: [{ x: 5, y: 60, label: '60° pada 5 menit' }, { x: 10, y: 20 + 70 * (4 / 7) ** 2, label: '≈ 42,9° pada 10 menit' }], caption: R`Suhu meluruh mendekati suhu ruangan, bukan ke 0.` },
        langkah: [
          [R`T(t)=20+70e^{-kt}`, R`$T_s=20$ dan $T_0-T_s=90-20=70$.`],
          [R`T(5)=60\ \Rightarrow\ 70e^{-5k}=40\ \Rightarrow\ e^{-5k}=\frac47`, R`Gunakan data kedua untuk mencari $k$.`],
          [R`e^{-10k}=\Bigl(e^{-5k}\Bigr)^{2}=\frac{16}{49}`, 'Tidak perlu mencari $k$ secara desimal.'],
          [R`T(10)=20+70\cdot\frac{16}{49}=20+\frac{160}{7}\approx42{,}9`, R`$70\cdot\frac{16}{49}=\frac{160}{7}\approx22{,}86$.`],
        ],
        hasil: R`$\approx42{,}9^\circ$C.`,
        cek: () => { const k = -Math.log(4 / 7) / 5; return near(20 + 70 * Math.exp(-k * 10), 20 + 160 / 7); } },
    ],
    jebakan: [
      [R`Memakai $T=T_0e^{-kt}$ untuk pendinginan`, R`Yang meluruh adalah **selisih** $T-T_s$, bukan $T$. Hasil akhirnya $T_s$, bukan 0.`],
      [R`Waktu paruh dipakai sebagai $k$`, R`$k=\frac{\ln2}{t_{1/2}}$; keduanya berbeda.`],
      [R`Tanda $k$ tertukar (peluruhan memakai $k>0$ pada $e^{kt}$)`, R`Peluruhan: $N_0e^{-kt}$ dengan $k>0$ atau $e^{kt}$ dengan $k<0$; pilih satu dan konsisten.`],
    ],
    pra: ['pd-terpisah', 'pd-linear'], lanjut: ['pd-orde2', 'apl-ekonomi'],
  });

  // ---------------------------------------------------------------- 5
  M('pd-orde2', {
    intuisi: R`Untuk $ay''+by'+cy=0$ dengan koefisien konstan, kita **menebak** solusi berbentuk $e^{rx}$, karena turunannya adalah kelipatan dirinya sendiri. Substitusi menghasilkan persamaan kuadrat biasa untuk $r$ (persamaan karakteristik). Bentuk akar-akarnya menentukan perilaku: dua akar real berarti **peluruhan atau pertumbuhan** murni, akar kembar sama tetapi dengan faktor $x$, dan akar kompleks berarti **getaran** (seperti pegas).`,
    konteks: R`Dipakai untuk pegas dan massa, rangkaian RLC, getaran teredam, dan ayunan.`,
    rumus: [
      [R`ay''+by'+cy=0\ \Rightarrow\ ar^{2}+br+c=0`, 'Persamaan karakteristik.'],
      [R`r_1\neq r_2\ \text{real}:\ y=C_1e^{r_1x}+C_2e^{r_2x}`, 'Dua akar real berbeda.'],
      [R`r_1=r_2=r:\ y=(C_1+C_2x)\,e^{rx}`, 'Akar kembar.'],
      [R`r=\alpha\pm\beta i:\ y=e^{\alpha x}\bigl(C_1\cos\beta x+C_2\sin\beta x\bigr)`, 'Akar kompleks: getaran dengan faktor $e^{\\alpha x}$.'],
      [R`\Delta=b^{2}-4ac`, R`$\Delta>0$ real berbeda, $\Delta=0$ kembar, $\Delta<0$ kompleks.`],
    ],
    contoh: [
      { judul: 'Akar real berbeda (pemanasan)', soal: R`Selesaikan $y''-5y'+6y=0$ dengan $y(0)=1$, $y'(0)=0$.`,
        grafik: { xmin: -0.5, xmax: 1.5, ymin: -25, ymax: 10, curves: [{ f: (x) => 3 * Math.exp(2 * x) - 2 * Math.exp(3 * x), label: 'y = 3e^(2x) − 2e^(3x)' }], points: [{ x: 0, y: 1, label: '(0, 1), landai' }], caption: R`Mulai di 1 dengan kemiringan 0, lalu $e^{3x}$ yang lebih cepat mendominasi dan kurva turun.` },
        langkah: [
          [R`r^{2}-5r+6=0\ \Rightarrow\ (r-2)(r-3)=0`, 'Persamaan karakteristik.'],
          [R`r=2,\ 3\ \Rightarrow\ y=C_1e^{2x}+C_2e^{3x}`, 'Dua akar real berbeda.'],
          [R`y(0)=C_1+C_2=1`, 'Syarat awal pertama.'],
          [R`y'(0)=2C_1+3C_2=0`, R`Syarat awal kedua: $y'=2C_1e^{2x}+3C_2e^{3x}$.`],
          [R`C_2=-2,\ C_1=3`, R`Dari $C_1=1-C_2$: $2-2C_2+3C_2=0\Rightarrow C_2=-2$.`],
        ],
        hasil: R`$y=3e^{2x}-2e^{3x}$.`,
        cek: () => { const y = (x) => 3 * Math.exp(2 * x) - 2 * Math.exp(3 * x); const d2 = (x) => nd((u) => dpos(y, u), x); return [0, 0.4].every((x) => Math.abs(d2(x) - 5 * dpos(y, x) + 6 * y(x)) < 1e-2 * (1 + Math.abs(y(x)))) && near(y(0), 1) && Math.abs(dpos(y, 0)) < 1e-4; } },
      { judul: 'Akar kompleks (getaran)', soal: R`Selesaikan $y''+4y=0$ dengan $y(0)=1$, $y'(0)=2$.`,
        grafik: { xmin: -0.5, xmax: 7, ymin: -1.8, ymax: 1.8, curves: [{ f: (x) => Math.cos(2 * x) + Math.sin(2 * x), label: 'y = cos 2x + sin 2x' }], points: [{ x: 0, y: 1, label: '(0, 1)' }], caption: R`Getaran harmonik dengan periode $\pi$ dan amplitudo $\sqrt2$.` },
        langkah: [
          [R`r^{2}+4=0\ \Rightarrow\ r=\pm2i`, R`Akar kompleks dengan $\alpha=0$, $\beta=2$.`],
          [R`y=C_1\cos2x+C_2\sin2x`, 'Bentuk solusi.'],
          [R`y(0)=C_1=1`, 'Syarat awal pertama.'],
          [R`y'=-2C_1\sin2x+2C_2\cos2x\ \Rightarrow\ y'(0)=2C_2=2\ \Rightarrow\ C_2=1`, 'Syarat awal kedua.'],
        ],
        hasil: R`$y=\cos2x+\sin2x$.`,
        cek: () => { const y = (x) => Math.cos(2 * x) + Math.sin(2 * x); const d2 = (x) => nd((u) => dpos(y, u), x); return [0.2, 1.1].every((x) => Math.abs(d2(x) + 4 * y(x)) < 1e-2) && near(y(0), 1) && near(dpos(y, 0), 2, 1e-3); } },
    ],
    jebakan: [
      [R`Akar kembar: $y=C_1e^{rx}+C_2e^{rx}$`, R`Dua suku itu sama sehingga hanya satu konstanta efektif. Yang benar $(C_1+C_2x)e^{rx}$.`],
      [R`Akar kompleks ditulis tetap $e^{\pm i\beta x}$ padahal diminta bentuk real`, R`Gunakan $\cos\beta x$ dan $\sin\beta x$ dengan faktor $e^{\alpha x}$.`],
      [R`Menentukan $C_1$, $C_2$ tanpa turunan solusi untuk syarat $y'(0)$`, R`Turunkan solusi dahulu, baru masukkan $x=0$.`],
    ],
    pra: ['pd-dasar', 'pd-linear'], lanjut: ['pd-laplace', 'der-fourier'],
  });

  // ---------------------------------------------------------------- 6
  M('pd-eksak', {
    intuisi: R`Kalau $M\,dx+N\,dy=0$ adalah **turunan total dari satu fungsi** $\psi(x,y)$, yaitu $d\psi=\psi_x\,dx+\psi_y\,dy$, maka solusinya adalah kurva-kurva ketinggian $\psi(x,y)=C$, persis seperti kontur peta. Persamaan seperti itu disebut **eksak**. Ujinya sederhana: turunan silang harus sama, $M_y=N_x$. Kalau tidak sama, kadang bisa dibuat eksak dengan mengalikan **faktor integrasi**.`,
    konteks: R`Dipakai untuk PD yang tidak terpisah dan tidak linear, dan menghubungkan PD dengan medan konservatif di kalkulus multivariabel.`,
    rumus: [
      [R`M(x,y)\,dx+N(x,y)\,dy=0\ \ \text{eksak}\iff M_y=N_x`, 'Uji kesilangan.'],
      [R`\psi_x=M\ \Rightarrow\ \psi=\int M\,dx+g(y)`, R`Integralkan $M$ terhadap $x$; $g(y)$ menggantikan konstanta.`],
      [R`\psi_y=N\ \Rightarrow\ g'(y)=N-\frac{\partial}{\partial y}\int M\,dx`, R`Tentukan $g$ dengan mencocokkan $\psi_y=N$.`],
      [R`\psi(x,y)=C`, 'Solusi implisit.'],
      [R`\mu(x,y)\ \text{membuat}\ \mu M\,dx+\mu N\,dy=0\ \text{eksak}`, R`Faktor integrasi bila tidak eksak (mis. $\mu(y)$ bila $\frac{N_x-M_y}{M}$ hanya bergantung $y$).`],
    ],
    contoh: [
      { judul: 'PD eksak (pemanasan)', soal: R`Selesaikan $(2xy+3)\,dx+(x^{2}+4y)\,dy=0$ dengan $y(1)=1$.`,
        grafik: { xmin: -1, xmax: 4, ymin: -4, ymax: 3, curves: [{ f: (x) => (-x * x + Math.sqrt(x ** 4 - 8 * (3 * x - 6))) / 4, label: 'x²y + 3x + 2y² = 6' }], points: [{ x: 1, y: 1, label: '(1, 1)' }], caption: R`Kurva ketinggian $\psi=6$ yang melewati $(1,1)$ (cabang atas).` },
        langkah: [
          [R`M=2xy+3,\quad N=x^{2}+4y`, 'Identifikasi.'],
          [R`M_y=2x=N_x`, 'Uji: sama, jadi eksak.'],
          [R`\psi=\int(2xy+3)\,dx=x^{2}y+3x+g(y)`, R`Integralkan $M$ terhadap $x$.`],
          [R`\psi_y=x^{2}+g'(y)=x^{2}+4y\ \Rightarrow\ g'(y)=4y,\ g=2y^{2}`, R`Cocokkan dengan $N$.`],
          [R`x^{2}y+3x+2y^{2}=C,\qquad C=1+3+2=6`, R`Syarat awal $y(1)=1$.`],
        ],
        hasil: R`$x^{2}y+3x+2y^{2}=6$.`,
        cek: () => { const y = (x) => (-x * x + Math.sqrt(x ** 4 - 8 * (3 * x - 6))) / 4; return near(y(1), 1) && [0.5, 1, 2].every((x) => near(dpos(y, x), -(2 * x * y(x) + 3) / (x * x + 4 * y(x)), 1e-3)); } },
      { judul: 'Faktor integrasi (jebakan ujian)', soal: R`Selesaikan $y\,dx+2x\,dy=0$ dengan mencari faktor integrasi $\mu(y)$.`,
        grafik: { xmin: 0.1, xmax: 4, ymin: 0, ymax: 4, curves: [{ f: (x) => Math.sqrt(1 / x), label: 'xy² = 1' }, { f: (x) => Math.sqrt(4 / x), label: 'xy² = 4' }], caption: R`Keluarga kurva $xy^{2}=C$; lereng tiap kurva memenuhi $y\,dx+2x\,dy=0$.` },
        langkah: [
          [R`M=y,\ N=2x\ \Rightarrow\ M_y=1\neq2=N_x`, 'Tidak eksak.'],
          [R`\frac{N_x-M_y}{M}=\frac{2-1}{y}=\frac1y`, R`Hanya bergantung $y$, jadi ada $\mu(y)$ dengan $\frac{\mu'}{\mu}=\frac1y$.`],
          [R`\mu=y`, 'Faktor integrasi.'],
          [R`y^{2}\,dx+2xy\,dy=0:\quad M_y=2y=N_x`, 'Kini eksak.'],
          [R`\psi=\int y^{2}dx=xy^{2}+g(y),\ \psi_y=2xy+g'=2xy\Rightarrow g'=0`, 'Cocokkan dengan $N$.'],
        ],
        hasil: R`$xy^{2}=C$.`,
        cek: () => { const y = (x) => Math.sqrt(4 / x); return [0.5, 1, 3].every((x) => near(y(x) + 2 * x * dpos(y, x), 0, 1e-3)); } },
    ],
    jebakan: [
      [R`Menyimpulkan eksak tanpa uji $M_y=N_x$`, R`Selalu uji dulu. Bila tidak sama, cari faktor integrasi.`],
      [R`Lupa $g(y)$ setelah mengintegralkan $M$ terhadap $x$`, R`Konstanta integrasi terhadap $x$ boleh bergantung $y$: tulis $g(y)$.`],
      [R`Salah menuliskan $\psi=C$ dengan $C$ dari hasil integral`, R`$C$ ditentukan dari syarat awal (atau dibiarkan sebagai konstanta umum).`],
    ],
    pra: ['pd-terpisah', 'mul-parsial', 'mul-garis'], lanjut: ['pd-laplace'],
  });

  // ---------------------------------------------------------------- 7
  M('pd-laplace', {
    intuisi: R`Transformasi Laplace adalah **mesin penerjemah**: ia mengubah PD (kalkulus) menjadi persamaan aljabar biasa. Turunan $y'$ diterjemahkan menjadi perkalian dengan $s$, sehingga PD dengan syarat awal menjadi persamaan untuk $Y(s)$ yang tinggal diselesaikan. Setelah itu hasilnya dipecah dengan pecahan parsial dan diterjemahkan **kembali** memakai tabel. Syarat awal sudah ikut terpasang secara otomatis.`,
    konteks: R`Dipakai untuk PD dengan fungsi masukan loncat atau impuls, rangkaian listrik, sistem kendali, dan getaran yang dipaksa.`,
    rumus: [
      [R`\mathcal L\{f\}=F(s)=\int_0^{\infty}e^{-st}f(t)\,dt`, 'Definisi.'],
      [R`\mathcal L\{1\}=\frac1s,\quad\mathcal L\{e^{at}\}=\frac{1}{s-a},\quad\mathcal L\{t^{n}\}=\frac{n!}{s^{n+1}}`, 'Tabel dasar.'],
      [R`\mathcal L\{\sin\omega t\}=\frac{\omega}{s^{2}+\omega^{2}},\quad\mathcal L\{\cos\omega t\}=\frac{s}{s^{2}+\omega^{2}}`, 'Tabel trigonometri.'],
      [R`\mathcal L\{y'\}=sY-y(0),\qquad\mathcal L\{y''\}=s^{2}Y-s\,y(0)-y'(0)`, 'Aturan turunan.'],
      [R`\mathcal L\{e^{at}f\}=F(s-a)`, 'Pergeseran-$s$.'],
    ],
    contoh: [
      { judul: 'Orde 1 (pemanasan)', soal: R`Selesaikan $y'+3y=6$ dengan $y(0)=0$ memakai transformasi Laplace.`,
        grafik: { xmin: -0.3, xmax: 3, ymin: -0.2, ymax: 2.4, curves: [{ f: (t) => 2 - 2 * Math.exp(-3 * t), label: 'y = 2 − 2e^(−3t)' }], hlines: [{ y: 2, label: 'y = 2 (keadaan tunak)' }], caption: R`Mulai di 0 lalu menuju nilai tunak 2.` },
        langkah: [
          [R`sY-y(0)+3Y=\frac6s`, 'Transformasi kedua ruas.'],
          [R`(s+3)Y=\frac6s\ \Rightarrow\ Y=\frac{6}{s(s+3)}`, R`Masukkan $y(0)=0$ dan selesaikan $Y$.`],
          [R`\frac{6}{s(s+3)}=\frac2s-\frac{2}{s+3}`, 'Pecahan parsial.'],
          [R`y(t)=2-2e^{-3t}`, 'Invers per suku dari tabel.'],
        ],
        hasil: R`$y=2-2e^{-3t}$.`,
        cek: () => { const y = (t) => 2 - 2 * Math.exp(-3 * t); return [0.1, 0.8, 2].every((t) => near(dpos(y, t) + 3 * y(t), 6, 1e-3)) && Math.abs(y(0)) < 1e-12; } },
      { judul: 'Orde 2 (jebakan ujian)', soal: R`Selesaikan $y''-3y'+2y=0$ dengan $y(0)=1$ dan $y'(0)=0$.`,
        grafik: { xmin: -0.3, xmax: 1.6, ymin: -8, ymax: 4, curves: [{ f: (t) => 2 * Math.exp(t) - Math.exp(2 * t), label: 'y = 2e^t − e^(2t)' }], points: [{ x: 0, y: 1, label: '(0, 1)' }], caption: R`Naik sedikit lalu turun tajam ketika $e^{2t}$ mendominasi.` },
        langkah: [
          [R`s^{2}Y-s-3\bigl(sY-1\bigr)+2Y=0`, R`Pakai $\mathcal L\{y''\}=s^2Y-s\cdot1-0$ dan $\mathcal L\{y'\}=sY-1$.`],
          [R`\bigl(s^{2}-3s+2\bigr)Y=s-3`, R`Kumpulkan suku $Y$; $-s+3$ pindah ke kanan.`],
          [R`Y=\frac{s-3}{(s-1)(s-2)}=\frac{2}{s-1}-\frac{1}{s-2}`, R`Pecahan parsial: $A=\frac{1-3}{1-2}=2$, $B=\frac{2-3}{2-1}=-1$.`],
          [R`y(t)=2e^{t}-e^{2t}`, 'Invers per suku.'],
        ],
        hasil: R`$y=2e^{t}-e^{2t}$.`,
        cek: () => { const y = (t) => 2 * Math.exp(t) - Math.exp(2 * t); const d2 = (t) => nd((u) => dpos(y, u), t); return [0.1, 0.5].every((t) => Math.abs(d2(t) - 3 * dpos(y, t) + 2 * y(t)) < 1e-2) && near(y(0), 1) && Math.abs(dpos(y, 0)) < 1e-4; } },
    ],
    jebakan: [
      [R`Melupakan syarat awal pada $\mathcal L\{y'\}$`, R`Aturannya $sY-y(0)$; tanpa $-y(0)$ hasilnya salah.`],
      [R`Pecahan parsial dilewati lalu langsung "diinvers"`, R`Tabel hanya berlaku untuk bentuk dasar; pecah dulu ke penyebut linear atau kuadrat sederhana.`],
      [R`Mencampur $\mathcal L\{\sin\}$ dan $\mathcal L\{\cos\}$ (pembilang $\omega$ atau $s$)`, R`Sinus pembilangnya $\omega$, cosinus pembilangnya $s$.`],
    ],
    pra: ['pd-linear', 'pd-orde2', 'int-rasional'], lanjut: ['der-fourier'],
  });
})();

;
