/* sd_w3.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const uq = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { if (!valid(p[0]) || seen.has(p[0])) continue; seen.add(p[0]); o.push(p); } return o; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const sgn = (n) => (n >= 0 ? '+' + n : '−' + Math.abs(n));

  // ======================================================= olB-amgm
  const AG = {
    minJumlah(r, lv) {
      const m = r.int(2, lv > 1 ? 9 : 6), k = m * m, a = lv > 2 ? r.pick([1, 2, 3]) : 1, ans = 2 * a * m, b = a * k;
      const f = (x) => a * x + b / (a * x) * a; // a x + b/x dengan b = a k  => a(x + k/x)
      const g = (x) => a * (x + k / x);
      return SD.num(r, { stem: 'Untuk $x>0$, nilai minimum $' + (a === 1 ? '' : a) + '\\left(x+\\frac{' + k + '}{x}\\right)$ adalah ….', ans, wrong: uq([[m, 'Itu nilai $x$ saat minimum, bukan nilai minimumnya; minimum $=2a\\sqrt k$.'], [a * k, 'Terlalu besar; AM-GM memberi $x+\\frac{' + k + '}x\\ge2\\sqrt{' + k + '}$.'], [a * m, 'Lupa mengalikan 2: $x+\\frac kx\\ge2\\sqrt k$, bukan $\\sqrt k$.'], [ans + 2 * a, 'Dekat, tetapi hasil AM-GM tepat $2\\sqrt k$ dikali konstanta.']], ans),
        okWhy: 'Benar. $x+\\frac{' + k + '}x\\ge2\\sqrt{' + k + '}=' + 2 * m + '$, kesamaan di $x=' + m + '$; dikali ' + a + ' menjadi ' + ans + '.', intuition: 'Dua bilangan positif yang hasil kalinya tetap ($x\\cdot\\frac kx=k$) berjumlah paling kecil bila keduanya sama besar. Itulah AM-GM: rata-rata aritmetika $\\ge$ rata-rata geometri.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kedua suku, $x$ dan $\\frac{' + k + '}{x}$, positif dan hasil kalinya selalu $' + k + '$.',
  'AM-GM: untuk dua bilangan positif, $u+v\\ge2\\sqrt{uv}$. Jumlahnya paling kecil saat keduanya sama.',
  'Akar hasil kalinya: $\\sqrt{' + k + '}=' + m + '$.',
  'Jadi $x+\\frac{' + k + '}{x}\\ge2\\times' + m + '=' + 2 * m + '$.',
  a > 1 ? 'Seluruh bentuk itu dikali ' + a + ': $' + a + '\\times' + 2 * m + '=' + ans + '$.' : 'Jadi nilai terkecilnya $' + ans + '$.',
  'Nilai itu benar-benar tercapai saat $x=' + m + '$.']; })(), hints: ['Hasil kali kedua suku tetap.', 'Kesamaan terjadi saat kedua suku sama.'],
        plot: tb(['x', 'nilai'], [m - 1, m, m + 1, m + 3].map((x) => [x, id(Math.round(g(x) * 1000) / 1000)]), 'Minimum di x = ' + m), check: () => { let mn = Infinity; for (let x = 0.05; x <= 60; x += 0.05) mn = Math.min(mn, g(x)); return mn >= g(m) - 1e-9 ? g(m) : NaN; } });
    },
    titikMin(r, lv) {
      const m = r.int(2, 9), ans = m;
      return SD.num(r, { stem: 'Fungsi $f(x)=x+\\frac{' + m * m + '}{x}$ untuk $x>0$ mencapai minimum saat $x=$ ….', ans, wrong: uq([[m * m, 'Itu konstanta pada pembilang; kesamaan terjadi saat $x=\\frac{' + m * m + '}{x}$.'], [2 * m, 'Itu nilai minimumnya, bukan titiknya.'], [m + 1, 'Kesamaan AM-GM tepat saat kedua suku sama, bukan di dekatnya.'], [m * m / 2, 'Selesaikan $x^2=' + m * m + '$ sehingga $x=' + m + '$.']], ans),
        okWhy: 'Benar. Kesamaan: $x=\\frac{' + m * m + '}x\\Rightarrow x^2=' + m * m + '\\Rightarrow x=' + m + '$ (positif).', intuition: 'AM-GM hanya "menyentuh" batas bawahnya saat kedua suku yang dijumlahkan **sama besar**. Samakan keduanya untuk menemukan titiknya.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Jumlah dua suku paling kecil terjadi saat kedua suku **sama besar**.',
  'Jadi tulis $x=\\frac{' + m * m + '}{x}$.',
  'Kalikan kedua ruas dengan $x$: $x^2=' + m * m + '$.',
  'Cari bilangan positif yang dikali dirinya menghasilkan ' + m * m + ': $' + m + '\\times' + m + '=' + m * m + '$.',
  'Jadi $x=' + m + '$.']; })(), hints: ['Kesamaan terjadi saat kedua suku sama.', 'Selesaikan $x^2$.'],
        plot: tb(['x', 'f(x)'], [m - 1, m, m + 1].map((x) => [x, id(Math.round((x + m * m / x) * 1000) / 1000)]), 'Nilai terkecil di x = ' + m), check: () => { let best = 0.05, mn = Infinity; for (let x = 0.05; x <= 60; x += 0.05) { const v = x + m * m / x; if (v < mn - 1e-12) { mn = v; best = x; } } return Math.round(best); } });
    },
    maksKali(r, lv) {
      const a = r.int(1, 3), b = r.int(1, 3), k = r.int(1, 4), S = 2 * a * b * k, ans = a * b * k * k;
      return SD.num(r, { stem: 'Bilangan positif $x,y$ memenuhi $' + (a === 1 ? '' : a) + 'x+' + (b === 1 ? '' : b) + 'y=' + S + '$. Nilai maksimum $xy$ adalah ….', ans, wrong: uq([[Math.round(S * S / 4), 'Itu $\\left(\\frac S2\\right)^2$ untuk $x+y=S$; di sini ada koefisien $' + a + '$ dan $' + b + '$.'], [Math.round(S / 2), 'Itu setengah jumlah, bukan hasil kali maksimum.'], [S * S / (a * b), 'Lupa faktor 4 pada $\\frac{S^2}{4ab}$.'], [ans + a * b, 'Dekat, tetapi periksa perhitungan $\\frac{S^2}{4ab}$.']], ans),
        okWhy: 'Benar. Dengan AM-GM pada $ax$ dan $by$: $ax\\cdot by\\le\\left(\\frac S2\\right)^2$, jadi $xy\\le\\frac{S^2}{4ab}=' + ans + '$.', intuition: 'Jumlah tetap, hasil kali ingin maksimum: nilai $ax$ dan $by$ harus **sama**, masing-masing separuh jumlah. Itu kebalikan dari soal minimum.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Anggap $u=' + a + 'x$ dan $v=' + b + 'y$. Keduanya positif dan $u+v=' + S + '$.',
  'Kalau jumlahnya tetap, hasil kali paling besar terjadi saat keduanya sama: masing-masing $' + S + ':2=' + S / 2 + '$.',
  'Jadi $u\\times v$ paling besar $' + S / 2 + '\\times' + S / 2 + '=' + S * S / 4 + '$.',
  'Padahal $u\\times v=' + a + 'x\\times' + b + 'y=' + a * b + 'xy$.',
  'Bagi dengan ' + a * b + ': $xy\\le\\frac{' + S * S / 4 + '}{' + a * b + '}=' + ans + '$.']; })(), hints: ['Samakan $ax$ dan $by$.', 'Bagi hasil kali dengan $ab$.'],
        plot: tb(['x', 'y', 'xy'], [1, 2, 3].map((t) => { const x = (S / 2) / a * (1 - 0.3 * (t - 2)); const y = (S - a * x) / b; return [id(Math.round(x * 100) / 100), id(Math.round(y * 100) / 100), id(Math.round(x * y * 100) / 100)]; }), 'xy terbesar saat ax = by'), check: () => { let mx = 0; for (let x = 0.01; x < S / a; x += 0.01) mx = Math.max(mx, x * (S - a * x) / b); return mx <= ans + 1e-6 && Math.abs((S / 2 / a) * (S / 2 / b) - ans) < 1e-9 ? ans : NaN; } });
    },
    cauchy(r, lv) {
      const T = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), rr = r.int(1, lv > 1 ? 4 : 2), ans = rr * T[2];
      return SD.num(r, { stem: 'Jika $x^2+y^2=' + rr * rr + '$, nilai maksimum $' + T[0] + 'x+' + T[1] + 'y$ adalah ….', ans, wrong: uq([[T[0] + T[1], 'Itu jumlah koefisien; Cauchy-Schwarz memakai $\\sqrt{p^2+q^2}$ dikali $\\sqrt{x^2+y^2}$.'], [T[2], 'Lupa mengalikan dengan $\\sqrt{x^2+y^2}=' + rr + '$.'], [rr * (T[0] + T[1]), 'Jumlah koefisien bukan $\\sqrt{p^2+q^2}$.'], [rr * rr * T[2], 'Terlalu besar: akar dari $x^2+y^2$ adalah $' + rr + '$, bukan $' + rr * rr + '$.']], ans),
        okWhy: 'Benar. $(' + T[0] + 'x+' + T[1] + 'y)^2\\le(' + T[0] * T[0] + '+' + T[1] * T[1] + ')(x^2+y^2)=' + T[2] * T[2] * rr * rr + '$, jadi maksimum $' + ans + '$.', intuition: 'Cauchy-Schwarz: $(px+qy)^2\\le(p^2+q^2)(x^2+y^2)$. Batas atasnya tercapai bila $(x,y)$ searah dengan $(p,q)$, seperti dua vektor yang sejajar.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Cauchy-Schwarz: $(px+qy)^2\\le(p^2+q^2)(x^2+y^2)$.',
  'Di sini $p=' + T[0] + '$ dan $q=' + T[1] + '$.',
  'Kuadratkan: $' + T[0] + '^2+' + T[1] + '^2=' + T[0] * T[0] + '+' + T[1] * T[1] + '=' + T[2] * T[2] + '$.',
  'Kalikan dengan $x^2+y^2=' + rr * rr + '$: $' + T[2] * T[2] + '\\times' + rr * rr + '=' + T[2] * T[2] * rr * rr + '$.',
  'Akarkan: $\\sqrt{' + T[2] * T[2] * rr * rr + '}=' + ans + '$. Itu nilai terbesarnya.']; })(), hints: ['Pakai $(p^2+q^2)(x^2+y^2)$.', 'Ambil akar.'],
        plot: tb(['Besaran', 'Nilai'], [['p²+q²', T[2] * T[2]], ['x²+y²', rr * rr], ['Maksimum', ans]], 'Batas Cauchy-Schwarz'), check: () => { let mx = -Infinity; for (let t = 0; t < 2 * Math.PI; t += 0.0005) mx = Math.max(mx, T[0] * rr * Math.cos(t) + T[1] * rr * Math.sin(t)); return Math.abs(mx - ans) < 1e-5 ? ans : NaN; } });
    },
  };
  SD.otopic({ id: 'olB-amgm', grp: 'B', title: 'Ketaksamaan AM-GM dan Cauchy-Schwarz', blurb: 'Nilai minimum dan maksimum aljabar dengan AM-GM serta Cauchy-Schwarz',
    gen: (r, lv) => AG[r.pick(lv === 1 ? ['minJumlah', 'titikMin', 'maksKali'] : ['minJumlah', 'titikMin', 'maksKali', 'cauchy'])](r, lv) });
  SD.materi('olB-amgm', {
    intuisi: R`Dua bilangan positif dengan **hasil kali tetap** berjumlah paling kecil ketika keduanya sama; dengan **jumlah tetap** hasil kalinya paling besar ketika keduanya sama. Itulah **AM-GM**: $\frac{a+b}2\ge\sqrt{ab}$. Cauchy-Schwarz memperluasnya ke dua pasangan: $(a^2+b^2)(c^2+d^2)\ge(ac+bd)^2$, dengan kesamaan saat $(a,b)$ sejajar $(c,d)$.`,
    konteks: R`Soal "tentukan nilai minimum atau maksimum" tanpa turunan: luas maksimum dengan keliling tetap, biaya minimum, dan pembuktian ketaksamaan olimpiade. Mudah salah bila lupa memeriksa **syarat positif** dan **apakah kesamaan benar-benar dapat dicapai**.`,
    rumus: [
      [R`\frac{a+b}2\ge\sqrt{ab}\quad(a,b>0)`, R`Kesamaan terjadi tepat saat $a=b$; wajib $a,b>0$.`],
      [R`x+\frac kx\ge2\sqrt k\quad(x>0,\ k>0)`, R`Minimum $2\sqrt k$ di $x=\sqrt k$.`],
      [R`(a^2+b^2)(c^2+d^2)\ge(ac+bd)^2`, R`Kesamaan saat $\frac ac=\frac bd$.`],
      [R`px+qy\le\sqrt{p^2+q^2}\sqrt{x^2+y^2}`, R`Bentuk yang dipakai untuk mencari maksimum pada lingkaran.`],
    ],
    contoh: [
      { judul: 'Minimum dengan AM-GM', soal: R`Tentukan minimum $f(x)=x+\frac{16}x$ untuk $x>0$.`,
        grafik: SD.fig(Fig.plane({ xmin: 0, xmax: 10, ymin: 0, ymax: 20, free: true, items: [{ t: 'fn', f: (x) => x + 16 / x, c: 'ln1' }, { t: 'pt', x: 4, y: 8, label: 'min (4, 8)', la: 'start' }] }), R`Kurva $x+\frac{16}x$ paling rendah di $(4,8)$.`),
        langkah: [[R`x>0,\ \frac{16}x>0`, 'Syarat AM-GM: kedua suku harus positif sebelum rumus dipakai.'], [R`x+\frac{16}x\ge2\sqrt{x\cdot\frac{16}x}=2\sqrt{16}=8`, 'Hasil kali kedua suku tetap 16, jadi batas bawah adalah 8.'], [R`x=\frac{16}x\Rightarrow x=4`, 'Kesamaan tercapai karena $x=4$ positif, jadi minimum benar-benar dicapai.']], hasil: R`Minimum $8$ di $x=4$.`, cek: () => { let mn = Infinity; for (let x = 0.1; x < 50; x += 0.1) mn = Math.min(mn, x + 16 / x); return Math.abs(4 + 16 / 4 - 8) < 1e-12 && mn >= 8 - 1e-9; } },
      { judul: 'Maksimum dengan Cauchy-Schwarz (jebakan: kesamaan)', soal: R`Jika $x^2+y^2=25$, tentukan maksimum $3x+4y$ dan titik tercapainya.`,
        grafik: SD.fig(Fig.plane({ xmin: -6, xmax: 8, ymin: -6, ymax: 8, items: [{ t: 'fn', f: (x) => Math.sqrt(25 - x * x), x0: -5, x1: 5, c: 'ln1' }, { t: 'fn', f: (x) => -Math.sqrt(25 - x * x), x0: -5, x1: 5, c: 'ln1' }, { t: 'line', m: -0.75, b: 6.25, c: 'ln2' }, { t: 'pt', x: 3, y: 4, label: '(3, 4)', la: 'start' }] }), R`Garis $3x+4y=25$ menyinggung lingkaran di $(3,4)$.`),
        langkah: [[R`(3x+4y)^2\le(3^2+4^2)(x^2+y^2)`, 'Pasang Cauchy-Schwarz dengan vektor koefisien $(3,4)$ dan variabel $(x,y)$.'], [R`\le25\cdot25=625\Rightarrow3x+4y\le25`, 'Masukkan $x^2+y^2=25$ lalu ambil akar positif.'], [R`\frac x3=\frac y4,\ x^2+y^2=25\Rightarrow(x,y)=(3,4)`, 'Kesamaan saat sejajar; titik $(3,4)$ memang ada pada lingkaran.']], hasil: R`Maksimum $25$ di $(3,4)$.`, cek: () => { let mx = -Infinity; for (let t = 0; t < 2 * Math.PI; t += 0.0005) mx = Math.max(mx, 15 * Math.cos(t) + 20 * Math.sin(t)); return Math.abs(mx - 25) < 1e-5 && 3 * 3 + 4 * 4 === 25 && 3 * 3 + 4 * 3 * 0 + 4 * 4 - 16 === 9; } },
    ],
    jebakan: [[R`$x+\frac4x\ge4$ juga berlaku untuk $x=-2$.`, R`AM-GM hanya untuk bilangan **positif**; $x=-2$ memberi $-4$.`], [R`Minimum $x+\frac{16}{x}$ adalah $x=4$.`, R`$4$ adalah titik; minimumnya nilai fungsinya, yaitu $8$.`], [R`Kesamaan AM-GM tidak perlu diperiksa.`, R`Periksa bahwa $a=b$ benar-benar bisa dicapai pada kendala soal.`], [R`$(a^2+b^2)(c^2+d^2)=(ac+bd)^2$.`, R`Hanya $\ge$; sama bila pasangan sejajar.`]],
    pra: ['sma10-fungsi', 'smp8-pythagoras'], lanjut: ['olB-fungsional', 'apl-ekstrem'],
  });

  // ======================================================= olB-fungsional
  const FU = {
    aditif(r, lv) {
      const c = r.int(2, 9), n = r.int(4, lv > 1 ? 15 : 9), ans = c * n;
      return SD.num(r, { stem: 'Fungsi $f$ memenuhi $f(x+y)=f(x)+f(y)$ untuk semua bilangan bulat dan $f(1)=' + c + '$. Nilai $f(' + n + ')$ adalah ….', ans, wrong: uq([[Math.pow(c, n % 4 + 1), 'Itu pemangkatan; sifat aditif memberi penjumlahan berulang: $f(n)=n\\cdot f(1)$.'], [c + n, 'Bukan $c+n$; tambahkan $f(1)$ sebanyak $n$ kali.'], [c * (n - 1), 'Hitung banyaknya suku: $f(n)=f(1)+\\cdots+f(1)$ ($n$ suku).'], [c * (n + 1), 'Terlalu banyak satu suku.']], ans),
        okWhy: 'Benar. $f(n)=f(1+1+\\cdots+1)=n\\,f(1)=' + n + '\\cdot' + c + '=' + ans + '$.', intuition: 'Fungsi aditif "mengubah penjumlahan menjadi penjumlahan". Pecah $n=1+1+\\cdots+1$ lalu terapkan sifat berulang-ulang.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Sifat $f(x+y)=f(x)+f(y)$ artinya fungsi dari jumlah boleh dipecah.',
  'Pecah ' + n + ' menjadi angka 1 sebanyak ' + n + ' kali.',
  'Maka $f(' + n + ')$ sama dengan $f(1)$ dijumlahkan ' + n + ' kali.',
  'Karena $f(1)=' + c + '$: $' + n + '\\times' + c + '=' + ans + '$.']; })(), hints: ['Pecah angka menjadi jumlah 1.', 'Terapkan sifat berulang.'],
        plot: tb(['n', 'f(n)'], [1, 2, 3, n].map((x) => [x, x * c]), 'f(n) = ' + c + 'n'), check: () => { const f = (m) => (m === 1 ? c : f(m - 1) + f(1)); return f(n); } });
    },
    geser(r, lv) {
      const c = r.int(1, 5), u = r.int(2, 9), n = r.int(3, lv > 1 ? 10 : 7), ans = n * (u + c) - c;
      return SD.num(r, { stem: 'Fungsi $f$ memenuhi $f(x+y)=f(x)+f(y)+' + c + '$ dan $f(1)=' + u + '$. Nilai $f(' + n + ')$ adalah ….', ans, wrong: uq([[n * u, 'Konstanta $+' + c + '$ ikut muncul setiap kali sifat dipakai; jangan diabaikan.'], [n * u + c * n, 'Hampir: sifat dipakai $n-1$ kali, jadi konstanta muncul $n-1$ kali.'], [n * (u + c), 'Kurangi $' + c + '$ pada akhir: $g=f+' + c + '$ aditif sehingga $f(n)=n(u+' + c + ')-' + c + '$.'], [n * u - c, 'Tanda konstanta terbalik.']], ans),
        okWhy: 'Benar. Misal $g(x)=f(x)+' + c + '$, maka $g(x+y)=g(x)+g(y)$ dan $f(n)=n(u+' + c + ')-' + c + '=' + ans + '$.', intuition: 'Konstanta tambahan mengganggu sifat aditif. Trik: geser fungsinya, $g=f+c$, sehingga $g$ aditif murni; hitung $g$ lalu geser balik.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Ada tambahan konstanta yang mengganggu. Buat fungsi baru $g(x)=f(x)+' + c + '$ supaya sifatnya rapi.',
  'Sekarang $g(x+y)=g(x)+g(y)$.',
  'Hitung $g(1)=f(1)+' + c + '=' + u + '+' + c + '=' + (u + c) + '$.',
  'Sama seperti memecah jadi angka 1: $g(' + n + ')=' + n + '\\times' + (u + c) + '=' + n * (u + c) + '$.',
  'Kembalikan ke $f$: $f(' + n + ')=' + n * (u + c) + '-' + c + '=' + ans + '$.']; })(), hints: ['Geser dengan $g=f+c$.', 'Geser balik di akhir.'],
        plot: tb(['n', 'f(n)'], [1, 2, 3, n].map((x) => [x, x * (u + c) - c]), 'Rumus f(n)'), check: () => { const f = (m) => (m === 1 ? u : f(m - 1) + f(1) + c); return f(n); } });
    },
    kuadrat(r, lv) {
      const m = r.int(1, 3), c = r.int(2, 7), n = r.int(3, lv > 1 ? 9 : 6), ans = m * n * n + (c - m) * n;
      return SD.num(r, { stem: 'Fungsi $f$ memenuhi $f(x+y)=f(x)+f(y)+' + 2 * m + 'xy$ dan $f(1)=' + c + '$. Nilai $f(' + n + ')$ adalah ….', ans, wrong: uq([[n * c, 'Suku $' + 2 * m + 'xy$ menambah sesuatu yang tumbuh seperti $n^2$.'], [m * n * n, 'Itu bagian kuadratnya saja; tambahkan bagian linear $(c-' + m + ')n$.'], [m * n * n + c * n, 'Bagian linearnya $(c-' + m + ')n$, bukan $cn$.'], [m * n * n - (c - m) * n, 'Tanda bagian linear terbalik.']], ans),
        okWhy: 'Benar. Dari $f(n+1)=f(n)+f(1)+' + 2 * m + 'n$ diperoleh $f(n)=' + m + 'n^2+' + (c - m) + 'n=' + ans + '$.', intuition: 'Ambil $y=1$: $f(x+1)=f(x)+f(1)+2mx$. Ini rumus rekursif sederhana; menjumlahkan selisih $2m\\cdot k$ memberi suku kuadrat.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const rows = []; let v = c;
  for (let x = 1; x < Math.min(n, 9); x++) { const t = v + c + 2 * m * x; rows.push('$x=' + x + '$: $f(' + (x + 1) + ')=f(' + x + ')+' + c + '+' + 2 * m + '\\times' + x + '=' + v + '+' + c + '+' + 2 * m * x + '=' + t + '$.'); v = t; }
  return ['Pilih $y=1$ supaya kita bisa maju satu langkah demi satu langkah.',
  'Didapat $f(x+1)=f(x)+f(1)+' + 2 * m + 'x$, dengan $f(1)=' + c + '$.',
  ...rows,
  'Jadi $f(' + n + ')=' + ans + '$.']; })(), hints: ['Pilih $y=1$.', 'Jumlahkan selisih yang naik.'],
        plot: tb(['n', 'f(n)'], [1, 2, 3, 4].map((x) => [x, m * x * x + (c - m) * x]), 'Nilai awal'), check: () => { const f = (k) => (k === 1 ? c : f(k - 1) + c + 2 * m * (k - 1)); return f(n); } });
    },
    simetri(r, lv) {
      const a = r.int(1, 6), b = r.pick([1, 2, 4, 5, 7, 8]), s = a + b; if (s % 3) return FU.simetri(r, lv);
      const ans = s / 3;
      return SD.num(r, { stem: 'Fungsi $f$ memenuhi $f(x)+2f\\left(\\frac1x\\right)=' + (a === 1 ? '' : a) + 'x+\\frac{' + b + '}{x}$ untuk $x\\ne0$. Nilai $f(1)$ adalah ….', ans, wrong: uq([[s, 'Itu ruas kanan di $x=1$; ruas kiri berisi $f(1)+2f(1)=3f(1)$.'], [s / 2, 'Ruas kiri $=3f(1)$, bukan $2f(1)$.'], [a, 'Hanya salah satu suku yang diambil; jumlahkan $a+b$ lalu bagi 3.'], [s * 3, 'Seharusnya dibagi 3, bukan dikali 3.']], ans),
        okWhy: 'Benar. Di $x=1$: $f(1)+2f(1)=' + a + '+' + b + '=' + s + '$ sehingga $f(1)=' + ans + '$.', intuition: 'Nilai khusus $x=1$ membuat $\\frac1x=x$, sehingga dua suku fungsi menyatu menjadi $3f(1)$. Banyak soal fungsional selesai dengan substitusi nilai khusus.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Pilih $x$ yang membuat $x$ dan $\\frac1x$ sama, yaitu $x=1$.',
  'Ruas kiri menjadi $f(1)+2f(1)$, yaitu $3f(1)$.',
  'Ruas kanan menjadi $' + a + '+' + b + '=' + s + '$.',
  'Jadi $3f(1)=' + s + '$.',
  'Bagi 3: $f(1)=\\frac{' + s + '}{3}=' + ans + '$.']; })(), hints: ['Pilih $x=1$.', 'Gabungkan $f(1)$.'],
        plot: tb(['Ruas', 'Nilai'], [['Kiri 3f(1)', s], ['Kanan', s], ['f(1)', ans]], 'x = 1'), check: () => s / 3 });
    },
    f2(r, lv) {
      const a = r.int(1, 6), b = r.pick([1, 2, 4, 5, 7, 8, 10]), den = 6, num = (2 * b - a) * 4 + (2 * a - b), ans = num / den; // f(2) = ((2b-a)*2 + (2a-b)/2)/3
      return SD.num(r, { stem: 'Fungsi $f$ memenuhi $f(x)+2f\\left(\\frac1x\\right)=' + (a === 1 ? '' : a) + 'x+\\frac{' + b + '}{x}$. Nilai $f(2)$ adalah ….', ans, typed: false, tex: ftn, wrong: uq([[(a * 2 + b / 2) / 3, 'Itu $g(2)/3$; padahal harus memakai pasangan $g(2)$ dan $g(\\tfrac12)$.'], [(2 * b - a) / 3, 'Hanya bagian pertama dari rumus $f(x)$.'], [(2 * (a / 2 + 2 * b) - (2 * a + b / 2)) / 3, 'Rumus benar: $f(x)=\\frac{2g(1/x)-g(x)}3$; periksa substitusi.'], [-ans, 'Tanda terbalik.']].map(([v, w]) => [Math.round(v * 1e10) / 1e10, w]), Math.round(ans * 1e10) / 1e10),
        okWhy: 'Benar. $f(x)=\\frac{2g(1/x)-g(x)}3$ dengan $g(x)=' + a + 'x+\\frac{' + b + '}x$ memberi $f(2)=' + SD.id(Math.round(ans * 1e4) / 1e4) + '$.', intuition: 'Ganti $x$ dengan $\\frac1x$ untuk mendapat persamaan kedua. Dua persamaan dengan dua "bilangan tak diketahui" $f(x),f(\\frac1x)$ bisa dieliminasi seperti SPLDV.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const g2 = 2 * a + b / 2, gh = a / 2 + 2 * b, c = (v) => String(v).replace('.', '{,}');
  return ['Masukkan $x=2$ ke persamaan: $f(2)+2f(\\frac12)=g(2)$, dengan $g$ adalah ruas kanan.',
  'Masukkan $x=\\frac12$: $f(\\frac12)+2f(2)=g(\\frac12)$.',
  'Hitung ruas kanan: $g(2)=' + c(g2) + '$ dan $g(\\frac12)=' + c(gh) + '$.',
  'Kalikan persamaan kedua dengan 2: $2f(\\frac12)+4f(2)=' + c(2 * gh) + '$.',
  'Kurangi dengan persamaan pertama, $f(\\frac12)$ hilang: $3f(2)=' + c(2 * gh) + '-' + c(g2) + '=' + c(2 * gh - g2) + '$.',
  'Bagi 3: $f(2)=' + ftn(ans) + '$.']; })(), hints: ['Ganti $x$ dengan $\\frac1x$.', 'Eliminasi seperti SPLDV.'],
        plot: tb(['Persamaan', 'Ruas kanan'], [['f(2)+2f(1/2)', id(2 * a + b / 2)], ['f(1/2)+2f(2)', id(a / 2 + 2 * b)]], 'Dua persamaan'), check: () => (2 * (a / 2 + 2 * b) - (2 * a + b / 2)) / 3 });
    },
  };
  SD.otopic({ id: 'olB-fungsional', grp: 'B', title: 'Persamaan fungsional dasar', blurb: 'Substitusi nilai khusus, fungsi aditif, dan menentukan bentuk f(x) dari persamaan relasi',
    gen: (r, lv) => FU[r.pick(lv === 1 ? ['aditif', 'geser', 'simetri'] : ['aditif', 'geser', 'kuadrat', 'simetri', 'f2'])](r, lv) });
  SD.materi('olB-fungsional', {
    intuisi: R`**Persamaan fungsional** memberi aturan antar nilai fungsi, bukan rumusnya. Strateginya seperti detektif: coba **nilai khusus** ($x=0$, $x=1$, $y=x$), ganti variabel dengan bentuk lain (mis. $x\to\frac1x$) untuk memperoleh persamaan baru, lalu **eliminasi**. Sifat $f(x+y)=f(x)+f(y)$ memaksa $f(n)=n\,f(1)$ pada bilangan bulat: pecah $n$ menjadi jumlah 1.`,
    konteks: R`Soal olimpiade bertipe "tentukan $f(x)$" atau "hitung $f(2026)$", juga dasar memahami fungsi linear dan eksponensial. Selalu **periksa kembali** hasil dengan memasukkannya ke persamaan awal agar tidak terjebak solusi palsu.`,
    rumus: [
      [R`f(x+y)=f(x)+f(y)\ \Rightarrow\ f(n)=n\,f(1)`, R`Berlaku untuk bilangan bulat $n$ (dan bilangan rasional bila $f$ terdefinisi di sana).`],
      [R`f(x+y)=f(x)+f(y)+c\ \Rightarrow\ g=f+c\ \text{aditif}`, R`Geser fungsi agar konstanta hilang.`],
      [R`f(x)+2f\!\left(\tfrac1x\right)=g(x)\ \Rightarrow\ f(x)=\frac{2g(1/x)-g(x)}3`, R`Eliminasi dua persamaan, $x\ne0$.`],
      [R`\text{Substitusi: } x=0,\ x=1,\ y=x,\ y=1`, R`Pilih nilai yang menyederhanakan ruas kiri atau kanan.`],
    ],
    contoh: [
      { judul: 'Fungsi aditif', soal: R`$f(x+y)=f(x)+f(y)$ dan $f(1)=3$. Tentukan $f(n)$ untuk $n=1,2,3,4$.`,
        grafik: SD.fig(Fig.plane({ xmin: 0, xmax: 5, ymin: 0, ymax: 15, free: true, items: [{ t: 'line', m: 3, b: 0, c: 'ln2' }, ...[1, 2, 3, 4].map((n) => ({ t: 'pt', x: n, y: 3 * n, label: n === 4 ? '(4, 12)' : undefined, la: 'end' }))] }), R`Titik-titik $(n,\ 3n)$ terletak pada garis lurus.`),
        langkah: [[R`f(2)=f(1+1)=f(1)+f(1)=6`, 'Pilih $x=y=1$ agar sifat dipakai pada pasangan yang sudah diketahui nilainya.'], [R`f(3)=f(2+1)=f(2)+f(1)=9`, 'Tambahkan satu langkah demi satu, tiap kali memakai hasil sebelumnya.'], [R`f(n)=3n`, 'Pola nyata: setiap tambahan 1 menambah 3, sehingga rumus umum linear.']], hasil: R`$f(n)=3n$, mis. $f(4)=12$.`, cek: () => { const f = (m) => (m === 1 ? 3 : f(m - 1) + f(1)); return f(2) === 6 && f(3) === 9 && f(4) === 12; } },
      { judul: 'Dua persamaan, satu fungsi', soal: R`$f(x)+2f\!\left(\frac1x\right)=3x$. Tentukan $f(x)$ dan periksa di $x=2$.`,
        grafik: SD.fig(Fig.plane({ xmin: 0, xmax: 4, ymin: -4, ymax: 6, free: true, items: [{ t: 'fn', f: (x) => 2 / x - x, c: 'ln1' }, { t: 'pt', x: 2, y: -1, label: 'f(2) = −1', la: 'start' }] }), R`Kurva $f(x)=\frac2x-x$ melewati $(2,-1)$.`),
        langkah: [[R`f\!\left(\tfrac1x\right)+2f(x)=\frac3x`, 'Ganti $x$ dengan $\\frac1x$ untuk mendapat persamaan kedua yang bersangkutan.'], [R`2\cdot(\text{pers. 2})-(\text{pers. 1}):\ 3f(x)=\frac6x-3x`, 'Kalikan persamaan kedua dengan 2 lalu kurangkan agar $f(\\tfrac1x)$ lenyap.'], [R`f(x)=\frac2x-x`, 'Bagi 3 untuk mendapat rumus $f(x)$ secara umum.'], [R`f(2)+2f(\tfrac12)=-1+2\cdot3{,}5=6=3\cdot2`, 'Periksa kembali ke persamaan awal agar tidak ada kesalahan hitung.']], hasil: R`$f(x)=\frac2x-x$.`, cek: () => { const f = (x) => 2 / x - x; return Math.abs(f(2) + 2 * f(0.5) - 6) < 1e-12 && Math.abs(f(5) + 2 * f(0.2) - 15) < 1e-9; } },
    ],
    jebakan: [[R`Dari $f(1)=3$ langsung $f(x)=3x$ untuk semua bilangan real.`, R`Pada bilangan bulat berlaku $f(n)=3n$; untuk real perlu syarat tambahan (mis. kontinu).`], [R`$f(x+y)=f(x)+f(y)+c$ tetap memberi $f(n)=nf(1)$.`, R`Konstanta muncul tiap langkah; geser dulu dengan $g=f+c$.`], [R`Selesai setelah menemukan rumus, tanpa memeriksa.`, R`Masukkan kembali ke persamaan awal untuk memastikan benar.`], [R`$f(\tfrac1x)=\dfrac1{f(x)}$.`, R`Itu bukan sifat umum; hanya tertulis bila diberikan dalam soal.`]],
    pra: ['sma10-fungsi', 'smp8-fungsi', 'olB-amgm'], lanjut: ['olA-diophantine', 'tur-pangkat'],
  });

  // ======================================================= olC-titik
  const HER = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [13, 14, 15], [9, 10, 17], [7, 15, 20], [6, 25, 29], [4, 13, 15]];
  const area = (a, b, c) => { const s = (a + b + c) / 2; return Math.round(Math.sqrt(s * (s - a) * (s - b) * (s - c))); };
  const TT = {
    berat(r, lv) {
      const xa = r.int(0, 3), ya = r.int(0, 3), xb = xa + r.int(3, 8), yb = ya + r.int(0, 2), cx = r.int(1, 8), cy = ya + r.int(4, 9), sx = xa + xb + cx, sy = ya + yb + cy; if (sx % 3 || sy % 3 || cx > 12) return TT.berat(r, lv);
      const ask = r.pick(['x', 'y']), ans = ask === 'x' ? sx / 3 : sy / 3;
      return SD.num(r, { stem: 'Segitiga $ABC$ dengan $A(' + xa + ',' + ya + ')$, $B(' + xb + ',' + yb + ')$, $C(' + cx + ',' + cy + ')$. ' + (ask === 'x' ? 'Absis' : 'Ordinat') + ' titik berat segitiga adalah ….', ans, wrong: uq([[ask === 'x' ? sx / 3 + 1 : sy / 3 + 1, 'Titik berat adalah rata-rata tiga koordinat, tidak bergeser.'], [ask === 'x' ? sx / 2 : sy / 2, 'Dibagi 3 (tiga titik sudut), bukan 2.'], [ask === 'x' ? sx : sy, 'Lupa dibagi 3.'], [ask === 'x' ? sy / 3 : sx / 3, 'Koordinat tertukar: absis memakai $x$, ordinat memakai $y$.']], ans),
        okWhy: 'Benar. $' + (ask === 'x' ? 'x_G=\\frac{' + xa + '+' + xb + '+' + cx + '}3' : 'y_G=\\frac{' + ya + '+' + yb + '+' + cy + '}3') + '=' + ans + '$.', intuition: 'Titik berat (titik tempat segitiga seimbang) adalah rata-rata ketiga titik sudut, dan membagi tiap garis berat dengan perbandingan $2:1$ dari titik sudut.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const v = ask === 'x' ? [xa, xb, cx] : [ya, yb, cy];
  return ['Titik berat adalah **rata-rata** ketiga titik sudut.',
  'Yang ditanya koordinat ' + ask + ', jadi cukup ambil angka ' + ask + ' tiap titik: ' + v.join(', ') + '.',
  'Jumlahkan: $' + v.join('+') + '=' + (ask === 'x' ? sx : sy) + '$.',
  'Bagi 3: $\\frac{' + (ask === 'x' ? sx : sy) + '}{3}=' + ans + '$.']; })(), hints: ['Rata-rata tiga koordinat.', 'Pisahkan absis dan ordinat.'],
        plot: Fig.plane({ xmin: 0, xmax: Math.max(xb, cx, 10) + 1, ymin: 0, ymax: Math.max(yb, cy) + 2, free: true, items: [{ t: 'poly', pts: [[xa, ya], [xb, yb], [cx, cy]], c: 'a1' }, { t: 'pt', x: sx / 3, y: sy / 3, label: 'G', la: 'start' }] }), check: () => (ask === 'x' ? (xa + xb + cx) / 3 : (ya + yb + cy) / 3) });
    },
    rasio(r, lv) {
      const k = r.int(2, 12), AD = 3 * k, ask = r.pick(['AG', 'GD', 'AD']), ans = ask === 'AG' ? 2 * k : ask === 'GD' ? k : AD;
      const given = ask === 'AD' ? ['AG', 2 * k] : ['AD', AD];
      return SD.num(r, { stem: 'Pada segitiga $ABC$, $AD$ adalah garis berat dan $G$ titik berat. ' + (ask === 'AD' ? 'Jika $AG=' + 2 * k + '$ cm, panjang $AD$ adalah … cm.' : 'Jika $AD=' + AD + '$ cm, panjang $' + ask + '$ adalah … cm.'), ans, wrong: uq([[ask === 'AG' ? k : 2 * k, 'Perbandingan $AG:GD=2:1$; bagian dekat titik sudut $A$ lebih panjang.'], [Math.round(AD / 2), 'Titik berat bukan di tengah; ia membagi $AD$ dengan $2:1$.'], [ask === 'AD' ? 4 * k : AD + k, 'Periksa: $AD=AG+GD=3\\times$ bagian terkecil.'], [ask === 'AD' ? k : AD, 'Ingat $AG:GD:AD=2:1:3$.']], ans),
        okWhy: 'Benar. $AG:GD:AD=2:1:3$, sehingga ' + (ask === 'AD' ? '$AD=\\frac32\\cdot' + 2 * k + '=' + AD : '$' + ask + '=' + ans) + '$.', intuition: 'Ketiga garis berat berpotongan di satu titik $G$ dan masing-masing terbagi $2:1$ (bagian ke titik sudut dua kali lebih panjang).',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Titik berat $G$ membagi garis berat $AD$ dengan $AG:GD=2:1$.',
  'Jadi $AD$ terdiri dari $2+1=3$ bagian sama panjang: $AG$ 2 bagian, $GD$ 1 bagian.',
  ask === 'AD' ? 'Diketahui $AG=' + 2 * k + '$, itu 2 bagian, jadi satu bagian $' + 2 * k + ':2=' + k + '$ cm.' : 'Diketahui $AD=' + AD + '$, itu 3 bagian, jadi satu bagian $' + AD + ':3=' + k + '$ cm.',
  ask === 'AD' ? '$AD$ ada 3 bagian: $3\\times' + k + '=' + ans + '$ cm.' : ask === 'AG' ? '$AG$ ada 2 bagian: $2\\times' + k + '=' + ans + '$ cm.' : '$GD$ ada 1 bagian: $' + ans + '$ cm.']; })(), hints: ['$AG:GD=2:1$.', 'Cari satu bagian.'],
        plot: tb(['Ruas', 'Bagian', 'Panjang'], [['AG', 2, 2 * k], ['GD', 1, k], ['AD', 3, AD]], 'Perbandingan 2 : 1'), check: () => (ask === 'AG' ? (2 / 3) * AD : ask === 'GD' ? AD / 3 : (3 / 2) * 2 * k) });
    },
    jariDalam(r, lv) {
      const T = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [13, 14, 15], [9, 10, 17], [7, 15, 20], [6, 25, 29]]), k = lv > 2 ? 2 : 1, [a, b, c] = T.map((x) => x * k), L = area(a, b, c), s = (a + b + c) / 2, ans = L / s;
      return SD.num(r, { stem: 'Segitiga dengan sisi $' + a + '$, $' + b + '$, dan $' + c + '$ memiliki luas $' + L + '$. Jari-jari lingkaran dalamnya adalah ….', ans, wrong: uq([[L / (a + b + c), 'Gunakan setengah keliling $s=\\frac{a+b+c}2$, bukan keliling penuh.'], [L / 2, 'Itu bukan rumus; $r=\\frac Ls$.'], [2 * L / s, 'Itu tinggi-gabungan; $r=\\frac Ls$ tanpa faktor 2.'], [s - c, 'Itu panjang garis singgung dari $C$, bukan jari-jari (kecuali segitiga siku-siku, di mana cocok dengan sisi miring $c$).']].map(([v, w]) => [Math.round(v * 1e10) / 1e10, w]), ans),
        okWhy: 'Benar. $s=' + s + '$, jadi $r=\\frac Ls=\\frac{' + L + '}{' + s + '}=' + ans + '$.', intuition: 'Hubungkan pusat lingkaran dalam ke ketiga sudut: segitiga terbagi tiga, masing-masing tinggi $r$. Luas total $L=\\frac12r(a+b+c)=r\\,s$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const siku = a * a + b * b === c * c;
  return ['Jari-jari lingkaran dalam memakai hubungan luas $=r\\times s$, dengan $s$ setengah keliling.',
  'Keliling: $' + a + '+' + b + '+' + c + '=' + (a + b + c) + '$, jadi $s=' + s + '$.',
  ...(siku ? ['Segitiga ini siku-siku ($' + a + '^2+' + b + '^2=' + c + '^2$), luasnya $\\frac{' + a + '\\times' + b + '}{2}=' + L + '$.']
    : ['Luas dicari dengan rumus Heron: $\\sqrt{s(s-a)(s-b)(s-c)}$.', 'Selisihnya: $s-a=' + (s - a) + '$, $s-b=' + (s - b) + '$, $s-c=' + (s - c) + '$.', 'Kalikan: $' + s + '\\times' + (s - a) + '\\times' + (s - b) + '\\times' + (s - c) + '=' + s * (s - a) * (s - b) * (s - c) + '$, akarnya $' + L + '$.']),
  'Bagi luas dengan $s$: $r=\\frac{' + L + '}{' + s + '}=' + ans + '$.']; })(), hints: ['Hitung $s$ dulu.', '$L=r\\cdot s$.'],
        plot: tb(['Besaran', 'Nilai'], [['Luas L', L], ['s', s], ['r = L/s', ans]], 'Jari-jari lingkaran dalam'), check: () => { const A = Math.sqrt(s * (s - a) * (s - b) * (s - c)); return A / s; } });
    },
    jariLuar(r, lv) {
      const T = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]), k = 2 * r.int(1, lv > 1 ? 3 : 2), [a, b, c] = T.map((x) => x * k), ans = c / 2;
      return SD.num(r, { stem: 'Segitiga siku-siku dengan sisi $' + a + '$, $' + b + '$, dan $' + c + '$ (sisi miring $' + c + '$). Jari-jari lingkaran luarnya adalah ….', ans, wrong: uq([[c, 'Itu diameter: sisi miring adalah garis tengah lingkaran luar.'], [a * b * c / 4 / area(a, b, c) * 2, 'Periksa rumus $R=\\frac{abc}{4L}$.'], [Math.round(a * b / (2 * c)), 'Itu bukan rumus; pusat lingkaran luar segitiga siku-siku ada di tengah sisi miring.'], [(a + b) / 2, 'Itu rata-rata sisi siku-siku, bukan jari-jari.']], ans),
        okWhy: 'Benar. $R=\\frac{abc}{4L}=\\frac{' + a * b * c + '}{' + 4 * area(a, b, c) + '}=' + ans + '$, sama dengan $\\frac c2$.', intuition: 'Sudut keliling yang menghadap diameter adalah $90^\\circ$ (Thales). Jadi pada segitiga siku-siku, pusat lingkaran luar berada di **tengah sisi miring**.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Cek dulu: $' + a + '^2+' + b + '^2=' + (a * a + b * b) + '=' + c + '^2$, jadi segitiganya siku-siku.',
  'Pada segitiga siku-siku, sisi miring menjadi diameter lingkaran luar.',
  'Sisi miringnya ' + c + '.',
  'Jari-jari = setengah diameter: $' + c + ':2=' + ans + '$.']; })(), hints: ['Thales.', 'Sisi miring adalah diameter.'],
        plot: tb(['Besaran', 'Nilai'], [['Sisi miring', c], ['R = c/2', ans], ['abc/4L', a * b * c / (4 * area(a, b, c))]], 'Dua cara'), check: () => a * b * c / (4 * area(a, b, c)) });
    },
    bagi(r, lv) {
      const b = r.int(3, 9), c = r.int(2, 9), a = r.int(Math.abs(b - c) + 1, b + c - 1), k = r.int(1, 3), BC = (b + c) * k, ans = c * k; if (b === c) return TT.bagi(r, lv);
      return SD.num(r, { stem: 'Pada segitiga $ABC$, $AB=' + c + '$ cm dan $AC=' + b + '$ cm. Garis bagi sudut $A$ memotong $BC$ di $D$ dan $BC=' + BC + '$ cm. Panjang $BD$ adalah … cm.', ans, wrong: uq([[b * k, 'Itu $DC$; $BD$ sebanding dengan $AB$, bukan $AC$.'], [BC / 2, 'Garis bagi tidak membagi $BC$ sama panjang kecuali $AB=AC$.'], [c, 'Lupa mengalikan dengan faktor $k=' + k + '$.'], [BC - c, 'Hitung ulang dengan perbandingan $BD:DC=AB:AC$.']], ans),
        okWhy: 'Benar. $BD:DC=AB:AC=' + c + ':' + b + '$, sehingga $BD=\\frac{' + c + '}{' + (b + c) + '}\\cdot' + BC + '=' + ans + '$.', intuition: 'Garis bagi sudut membagi sisi di hadapannya sebanding dengan dua sisi yang mengapit sudut itu.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Teorema garis bagi: $\\frac{BD}{DC}=\\frac{AB}{AC}=\\frac{' + c + '}{' + b + '}$.',
  'Jadi $BC$ terbagi menjadi $' + c + '+' + b + '=' + (c + b) + '$ bagian.',
  'Satu bagian: $' + BC + ':' + (c + b) + '=' + k + '$ cm.',
  '$BD$ mendapat ' + c + ' bagian: $' + c + '\\times' + k + '=' + ans + '$ cm.']; })(), hints: ['$BD:DC=AB:AC$.', 'Bagi $BC$ menurut perbandingan.'],
        plot: tb(['Ruas', 'Bagian', 'Panjang'], [['BD', c, ans], ['DC', b, b * k], ['BC', b + c, BC]], 'BD : DC = AB : AC'), check: () => (c * BC) / (b + c) });
    },
    tinggi(r, lv) {
      const T = r.pick([[13, 14, 15], [3, 4, 5], [5, 12, 13], [9, 10, 17], [7, 15, 20], [8, 15, 17]]), k = 1, [a, b, c] = T, L = area(a, b, c), sides = [a, b, c].filter((x) => (2 * L) % x === 0), sd = r.pick(sides), ans = (2 * L) / sd;
      return SD.num(r, { stem: 'Segitiga dengan sisi $' + a + '$, $' + b + '$, dan $' + c + '$ memiliki luas $' + L + '$. Panjang garis tinggi pada sisi $' + sd + '$ adalah ….', ans, wrong: uq([[L / sd, 'Lupa faktor 2: $L=\\frac12\\times\\text{alas}\\times t$, jadi $t=\\frac{2L}{\\text{alas}}$.'], [L, 'Itu luas, bukan tinggi.'], [sd, 'Itu alasnya.'], [(2 * L) / (a + b + c), 'Gunakan alas yang diminta, bukan keliling.']], ans),
        okWhy: 'Benar. $t=\\frac{2L}{' + sd + '}=\\frac{' + 2 * L + '}{' + sd + '}=' + ans + '$.', intuition: 'Luas dapat dihitung dari alas mana saja: $L=\\frac12 a\\,t_a=\\frac12 b\\,t_b$. Garis tinggi terpanjang jatuh pada sisi terpendek.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Luas segitiga $=\\frac12\\times$ alas $\\times$ tinggi.',
  'Sisinya ' + a + ', ' + b + ', ' + c + ' dan luasnya ' + L + ' (bisa dicek dengan rumus Heron).',
  'Kalikan luas dengan 2: $2\\times' + L + '=' + 2 * L + '$.',
  'Bagi dengan alas yang ditanya, yaitu ' + sd + ': $\\frac{' + 2 * L + '}{' + sd + '}=' + ans + '$.']; })(), hints: ['Tulis $L=\\frac12 at$.', 'Pindahkan $t$.'],
        plot: tb(['Alas', 'Tinggi'], sides.map((x) => [x, id(Math.round(((2 * L) / x) * 100) / 100)]), 'Tiap sisi punya tinggi'), check: () => (2 * L) / sd });
    },
    konsep(r, lv) {
      const Q = [['Titik potong tiga garis berat', 'titik berat', 'Titik berat adalah perpotongan garis berat dan membagi tiap garis berat $2:1$.'], ['Titik potong tiga garis bagi sudut', 'pusat lingkaran dalam', 'Garis bagi sudut berjarak sama dari dua sisi, jadi perpotongannya berjarak sama dari ketiga sisi.'], ['Titik potong tiga garis sumbu sisi', 'pusat lingkaran luar', 'Garis sumbu sisi berjarak sama dari dua titik sudut, jadi perpotongannya berjarak sama dari ketiga titik sudut.'], ['Titik potong tiga garis tinggi', 'ortosentrum', 'Perpotongan garis-garis tinggi disebut ortosentrum (titik tinggi).']], pick = r.pick(Q), names = Q.map((q) => q[1]);
      return SD.mc(r, { stem: pick[0] + ' pada segitiga disebut ….', ok: { text: pick[1], why: 'Benar. ' + pick[2] }, bad: names.filter((x) => x !== pick[1]).map((x) => ({ text: x, why: 'Itu nama titik lain: ' + Q.find((q) => q[1] === x)[0].toLowerCase() + '.' })), accept: null,
        intuition: 'Empat garis istimewa menghasilkan empat titik istimewa. Hafalkan dengan sifatnya: berat = keseimbangan ($2:1$), dalam = jarak sama ke sisi, luar = jarak sama ke titik sudut.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Ada empat garis istimewa, masing-masing bertemu di satu titik yang punya nama sendiri.',
  'Di soal ini yang bertemu: ' + pick[0].replace('Titik potong ', '') + '.',
  'Ingat sifatnya: ' + pick[2],
  'Jadi nama titiknya **' + pick[1] + '**.']; })(), hints: ['Ingat sifat tiap garis.', 'Dalam: ke sisi; luar: ke titik sudut.'], plot: tb(['Garis', 'Titik'], [['Berat', 'titik berat'], ['Bagi sudut', 'pusat dalam'], ['Sumbu sisi', 'pusat luar'], ['Tinggi', 'ortosentrum']], 'Empat pasangan'), check: () => true });
    },
  };
  SD.otopic({ id: 'olC-titik', grp: 'C', title: 'Garis dan titik istimewa segitiga', blurb: 'Garis berat, tinggi, bagi, sumbu; titik berat, pusat lingkaran dalam dan luar',
    gen: (r, lv) => TT[r.pick(lv === 1 ? ['berat', 'rasio', 'konsep', 'tinggi'] : ['berat', 'rasio', 'jariDalam', 'jariLuar', 'bagi', 'tinggi', 'konsep'])](r, lv) });
  SD.materi('olC-titik', {
    intuisi: R`Setiap segitiga menyimpan empat "titik istimewa". **Garis berat** (titik sudut ke tengah sisi seberang) bertemu di **titik berat** — pusat keseimbangan, membagi garis berat $2:1$. **Garis bagi sudut** bertemu di **pusat lingkaran dalam** (berjarak sama ke sisi). **Garis sumbu sisi** bertemu di **pusat lingkaran luar** (berjarak sama ke titik sudut). **Garis tinggi** bertemu di ortosentrum.`,
    konteks: R`Soal geometri olimpiade: luas, jari-jari lingkaran, perbandingan ruas, serta menentukan koordinat titik pusat. Untuk segitiga siku-siku ada pintasan: pusat lingkaran luar di tengah sisi miring.`,
    rumus: [
      [R`G=\left(\tfrac{x_A+x_B+x_C}3,\ \tfrac{y_A+y_B+y_C}3\right),\quad AG:GD=2:1`, R`$D$ titik tengah $BC$.`],
      [R`r=\frac Ls,\quad s=\frac{a+b+c}2`, R`$L$ luas segitiga; $r$ jari-jari lingkaran dalam.`],
      [R`R=\frac{abc}{4L}`, R`Segitiga siku-siku: $R=\frac c2$ ($c$ sisi miring).`],
      [R`\frac{BD}{DC}=\frac{AB}{AC},\qquad t_a=\frac{2L}a`, R`Teorema garis bagi; tinggi dari luas.`],
    ],
    contoh: [
      { judul: 'Titik berat dengan koordinat', soal: R`Segitiga $A(0,0)$, $B(9,0)$, $C(3,6)$. Tentukan titik berat $G$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 10, ymin: -1, ymax: 7, items: [{ t: 'poly', pts: [[0, 0], [9, 0], [3, 6]], c: 'a1' }, { t: 'seg', x1: 0, y1: 0, x2: 6, y2: 3, c: 'ln2' }, { t: 'seg', x1: 9, y1: 0, x2: 1.5, y2: 3, c: 'ln2' }, { t: 'seg', x1: 3, y1: 6, x2: 4.5, y2: 0, c: 'ln2' }, { t: 'pt', x: 4, y: 2, label: 'G (4, 2)', la: 'start' }] }), R`Tiga garis berat berpotongan di $G(4,2)$.`),
        langkah: [[R`x_G=\frac{0+9+3}3=4`, 'Rata-rata absis ketiga titik sudut memberi absis titik berat.'], [R`y_G=\frac{0+0+6}3=2`, 'Rata-rata ordinat memberi ordinat titik berat.'], [R`D=\left(\tfrac{9+3}2,\tfrac{0+6}2\right)=(6,3),\ \ AG:GD=2:1`, 'Periksa dengan titik tengah $BC$: $G$ terletak $\\frac23$ dari $A$ ke $D$.']], hasil: R`$G(4,2)$.`, cek: () => (0 + 9 + 3) / 3 === 4 && (0 + 0 + 6) / 3 === 2 && Math.abs(0 + (2 / 3) * 6 - 4) < 1e-12 && Math.abs((2 / 3) * 3 - 2) < 1e-12 },
      { judul: 'Lingkaran dalam dan luar segitiga siku-siku', soal: R`Segitiga $A(0,0)$, $B(8,0)$, $C(0,6)$ (sisi $6,8,10$). Tentukan $r$ dan $R$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 9, ymin: -2, ymax: 8, items: [{ t: 'poly', pts: [[0, 0], [8, 0], [0, 6]], c: 'a1' }, { t: 'fn', f: (x) => 2 + Math.sqrt(Math.max(0, 4 - (x - 2) * (x - 2))), x0: 0, x1: 4, c: 'ln2' }, { t: 'fn', f: (x) => 2 - Math.sqrt(Math.max(0, 4 - (x - 2) * (x - 2))), x0: 0, x1: 4, c: 'ln2' }, { t: 'fn', f: (x) => 3 + Math.sqrt(Math.max(0, 25 - (x - 4) * (x - 4))), x0: -1, x1: 9, c: 'ln1' }, { t: 'fn', f: (x) => 3 - Math.sqrt(Math.max(0, 25 - (x - 4) * (x - 4))), x0: -1, x1: 9, c: 'ln1' }, { t: 'pt', x: 2, y: 2, label: 'I (2, 2)', la: 'start' }, { t: 'pt', x: 4, y: 3, label: 'O (4, 3)', la: 'start' }] }), R`Lingkaran dalam berjari-jari 2 (pusat $I$); lingkaran luar berjari-jari 5 (pusat $O$ di tengah sisi miring).`),
        langkah: [[R`L=\tfrac12\cdot8\cdot6=24,\quad s=\tfrac{6+8+10}2=12`, 'Hitung luas dari dua sisi siku-siku dan setengah keliling dari ketiga sisi.'], [R`r=\frac Ls=\frac{24}{12}=2`, 'Pakai $L=r\\,s$ untuk mendapat jari-jari lingkaran dalam.'], [R`R=\frac{abc}{4L}=\frac{6\cdot8\cdot10}{96}=5`, 'Rumus umum jari-jari lingkaran luar, hasilnya sama dengan $\\frac c2$.'], [R`O=\left(\tfrac{8+0}2,\tfrac{0+6}2\right)=(4,3)`, 'Pusat luar ada di tengah sisi miring $BC$, sesuai teorema Thales.']], hasil: R`$r=2$, $R=5$.`, cek: () => 24 / 12 === 2 && (6 * 8 * 10) / (4 * 24) === 5 && Math.abs(Math.abs(6 * 2 + 8 * 2 - 48) / 10 - 2) < 1e-12 && Math.hypot(4, 3) === 5 && Math.hypot(4, 3 - 6) === 5 },
    ],
    jebakan: [[R`Titik berat membagi garis berat $1:1$.`, R`Perbandingannya $2:1$ dari titik sudut.`], [R`$r=\frac Ls$ memakai $s=$ keliling penuh.`, R`$s$ adalah **setengah** keliling.`], [R`Garis bagi membagi sisi seberang sama panjang.`, R`Sebanding dengan sisi yang mengapit: $BD:DC=AB:AC$.`], [R`Pusat lingkaran luar selalu di dalam segitiga.`, R`Pada segitiga tumpul ia berada di luar; pada siku-siku di tengah sisi miring.`]],
    pra: ['smp8-pythagoras', 'smp8-koordinat'], lanjut: ['olC-ceva', 'olC-koordinat'],
  });
})();

;
