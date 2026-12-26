/* gen_aplturunan5.js */
/* gen_aplturunan5.js: apl-interval (analisis kurva terpadu) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, L = KC.L, T = KC.T, G = KC.G;
  const { mul, add, sub, div, sqrt } = A;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const val = (x) => A.constVal(G.tidy(A.C(x)));
  const cmp = (got, ex) => KC.close(got, ex, 1e-4, 1e-5);
  const vNum = (got, ex, label) => () => { const ok = cmp(got, ex); return { ok, detail: 'Mesin memindai kurva untuk ' + label + ': ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const flips = (g, a, b, n = 40000) => { let c = 0, p = g(a); for (let i = 1; i <= n; i++) { const v = g(a + (b - a) * i / n); if (p !== 0 && v !== 0 && p * v < 0) c++; if (v !== 0) p = v; } return c; };
  const dd = (f, x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
  const d2 = (f, x) => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6;
  const scanMax = (f, a, b, mx = true, n = 200000) => { let m = mx ? -Infinity : Infinity; for (let i = 0; i <= n; i++) { const y = f(a + (b - a) * i / n); m = mx ? Math.max(m, y) : Math.min(m, y); } return m; };
  const INT = 'Bentuk kurva dibaca dari beberapa petunjuk sekaligus: tanda $f\'$ memberi tahu di mana kurva naik atau turun (dan ke mana ekstremnya), tanda $f\'\'$ memberi tahu cekung atas atau bawah (dan di mana titik beloknya), sedangkan asimtot dan batas domain memotong selang analisis. Titik di mana $f\'=0$ atau $f\'\'=0$ barulah kandidat: tanda harus benar-benar berganti di kiri dan kanan.';
  const H = ['Hitung $f\'$ dan $f\'\'$ lalu cari titik tempat keduanya nol.', 'Periksa apakah tanda berganti di kiri dan kanan titik itu.', 'Substitusikan titik yang lolos ke $f$ bila diminta nilainya.'];

  const T1 = [
    { tex: 'x^{3}-3a^{2}x+c', mk: (r) => { const a = r.int(1, 4), c = r.int(-6, 6); return { tex: 'x^{3}-' + (3 * a * a) + 'x' + (c ? (c > 0 ? '+' : '-') + Math.abs(c) : ''), f: (x) => x ** 3 - 3 * a * a * x + c, ext: 2, inf: 1, crit: 2, z2: 1, why: '$f\'=3x^{2}-' + 3 * a * a + '$ berganti tanda di $x=\\pm' + a + '$ (dua ekstrem) dan $f\'\'=6x$ berganti tanda di $x=0$ (satu titik belok).' }; } },
    { mk: (r) => { const a = r.int(1, 6); return { tex: 'x^{3}+' + a + 'x', f: (x) => x ** 3 + a * x, ext: 0, inf: 1, crit: 0, z2: 1, why: '$f\'=3x^{2}+' + a + '>0$ sehingga tidak ada ekstrem, dan $f\'\'=6x$ berganti tanda di $x=0$ (satu titik belok).' }; } },
    { mk: (r) => { const k = r.int(1, 3), c = r.int(-5, 5); return { tex: 'x^{4}-' + (2 * k * k) + 'x^{2}' + (c ? (c > 0 ? '+' : '-') + Math.abs(c) : ''), f: (x) => x ** 4 - 2 * k * k * x * x + c, ext: 3, inf: 2, crit: 3, z2: 2, why: '$f\'=4x(x^{2}-' + k * k + ')$ berganti tanda di $x=0,\\pm' + k + '$ (tiga ekstrem) dan $f\'\'=12x^{2}-' + 2 * k * k + '$ berganti tanda di dua titik (dua titik belok).' }; } },
    { mk: (r) => { const a = r.int(1, 6); return { tex: 'x^{4}+' + a + 'x^{2}', f: (x) => x ** 4 + a * x * x, ext: 1, inf: 0, crit: 1, z2: 0, why: '$f\'=2x(2x^{2}+' + a + ')$ hanya nol di $x=0$ (satu ekstrem), dan $f\'\'=12x^{2}+' + 2 * a + '>0$ tidak pernah berganti tanda (tidak ada titik belok).' }; } },
    { mk: (r) => { const c = r.int(-6, 6); return { tex: 'x^{4}' + (c ? (c > 0 ? '+' : '-') + Math.abs(c) : ''), f: (x) => x ** 4 + c, ext: 1, inf: 0, crit: 1, z2: 1, why: '$f\'=4x^{3}$ berganti tanda di $x=0$ (satu ekstrem). $f\'\'=12x^{2}$ memang nol di $x=0$, tetapi tidak berganti tanda, jadi bukan titik belok.' }; } },
    { mk: (r) => { const c = r.int(-6, 6); return { tex: 'x^{3}' + (c ? (c > 0 ? '+' : '-') + Math.abs(c) : ''), f: (x) => x ** 3 + c, ext: 0, inf: 1, crit: 1, z2: 1, why: '$f\'=3x^{2}$ nol di $x=0$ tetapi tidak berganti tanda (bukan ekstrem), sedangkan $f\'\'=6x$ berganti tanda di $x=0$ (satu titik belok).' }; } },
  ];
  const t1 = (r) => {
    const o = r.pick(T1).mk(r), ans = o.ext + o.inf;
    const mist = [[o.crit + o.z2, 'Kamu menghitung semua titik tempat $f\'=0$ dan $f\'\'=0$ tanpa memeriksa pergantian tanda; titik datar belum tentu ekstrem atau belok.'], [o.ext, 'Kamu hanya menghitung ekstrem lokal; titik belok belum ikut dihitung.'], [o.inf, 'Kamu hanya menghitung titik belok; ekstrem lokal belum ikut dihitung.'], [ans + 1, 'Ada satu titik yang kamu hitung berlebih (tanda tidak berganti di sana).'], [ans + 2, 'Terlalu banyak titik terhitung.'], [Math.max(ans - 1, 0), 'Ada satu titik yang terlewat.']].filter((m) => m[0] !== ans);
    return L.numSpec(r, { stem: 'Untuk $f(x)=' + o.tex + '$, berapa jumlah titik ekstrem lokal ditambah jumlah titik belok?', ans, okWhy: 'Benar. ' + o.why + ' Jumlahnya $' + o.ext + '+' + o.inf + '=' + ans + '$.', mist,
      intuition: INT, steps: ['Hitung $f\'(x)$ dan cari titik tempat $f\'=0$.', 'Periksa pergantian tanda $f\'$: ekstrem lokal ada bila tanda berganti.', 'Hitung $f\'\'(x)$: titik belok ada bila $f\'\'$ berganti tanda. ' + o.why, 'Jumlahkan: $' + o.ext + '+' + o.inf + '=' + ans + '$.'], hints: H,
      verify: () => { const e = flips((x) => dd(o.f, x), -8, 8), i = flips((x) => d2(o.f, x), -8, 8); const ok = e + i === ans; return { ok, detail: 'Mesin menghitung pergantian tanda $f\'$ (' + e + ') dan $f\'\'$ (' + i + ') secara numerik pada $[-8,8]$: jumlah ' + (e + i) + (ok ? ' ✓' : ' ✗') }; } });
  };

  const t2 = (r) => {
    const w = r.pick(['maks', 'min', 'asimtot']);
    if (w === 'maks') { const a = r.int(1, 8), b = r.int(1, 4), ans = q(a, 2 * b), f = (x) => a * x / (x * x + b * b);
      return L.numSpec(r, { stem: 'Fungsi $f(x)=\\dfrac{' + (a === 1 ? '' : a) + 'x}{x^{2}+' + b * b + '}$ mempunyai satu nilai maksimum lokal. Tentukan nilai maksimum itu.', ans,
        okWhy: 'Benar. $f\'(x)=\\frac{' + a + '(' + b * b + '-x^{2})}{(x^{2}+' + b * b + ')^{2}}=0$ di $x=' + b + '$ (turunan berganti dari positif ke negatif), sehingga $f(' + b + ')=\\frac{' + a * b + '}{' + 2 * b * b + '}=' + qt(ans) + '$.',
        mist: [[q(a, b), 'Penyebut $x^{2}+' + b * b + '$ di $x=' + b + '$ adalah $' + 2 * b * b + '$, bukan $' + b * b + '$.'], [q(a, 2 * b * b), 'Pembilang $' + a + 'x$ di $x=' + b + '$ adalah $' + a * b + '$, bukan $' + a + '$.'], [q(a * b, b * b), 'Penyebut $x^{2}+' + b * b + '$ salah dihitung sebagai $' + b * b + '$ (suku $x^{2}$ terlupa).'], [q(2 * a, b), 'Pecahan terbalik atau pembilang terlalu besar.'], [q(a * b, 2), 'Penyebut $' + 2 * b * b + '$ salah dihitung.'], [q(a * b * b, 2), 'Nilai $x=' + b + '$ dipakai sebagai kuadrat.']],
        intuition: INT + ' Di sini $f(0)=0$ dan $f(x)\\to0$ untuk $x\\to\\pm\\infty$ (asimtot datar $y=0$), jadi kurva harus naik lalu turun: ada satu maksimum di kanan dan satu minimum di kiri.',
        steps: ['$f\'(x)=\\frac{' + a + '(x^{2}+' + b * b + ')-' + a + 'x\\cdot2x}{(x^{2}+' + b * b + ')^{2}}=\\frac{' + a + '(' + b * b + '-x^{2})}{(x^{2}+' + b * b + ')^{2}}$.', '$f\'=0$ di $x=\\pm' + b + '$; di $x=' + b + '$ tanda $f\'$ berganti dari $+$ ke $-$: maksimum.', '$f(' + b + ')=\\frac{' + a * b + '}{' + 2 * b * b + '}=' + qt(ans) + '$.'], hints: H,
        verify: vNum(scanMax(f, -30, 30), ans.v, 'nilai maksimum') }); }
    if (w === 'min') { const k = r.int(2, 6), ans = q(2 * k), f = (x) => (x * x + k * k) / x;
      return L.numSpec(r, { stem: 'Untuk $x>0$, fungsi $f(x)=\\dfrac{x^{2}+' + k * k + '}{x}$ mempunyai nilai minimum. Tentukan nilai minimum tersebut.', ans,
        okWhy: 'Benar. $f(x)=x+\\frac{' + k * k + '}{x}$ sehingga $f\'(x)=1-\\frac{' + k * k + '}{x^{2}}=0$ di $x=' + k + '$ (berganti dari negatif ke positif), dan $f(' + k + ')=' + k + '+' + k + '=' + 2 * k + '$.',
        mist: [[q(k), 'Itu nilai $x$ tempat minimum terjadi, bukan nilai fungsinya.'], [q(k * k), 'Itu bukan nilai fungsi di $x=' + k + '$; $f(' + k + ')=\\frac{' + 2 * k * k + '}{' + k + '}$.'], [q(4 * k), 'Kamu menjumlahkan lagi suku yang sudah dihitung.'], [q(k * k + 1), 'Nilai $x=1$ dipakai, padahal titik kritisnya $x=' + k + '$.'], [q(k * k, 2), 'Kamu memakai $x=' + k * k + '$ sebagai titik kritis dan salah menghitung.']],
        intuition: INT + ' Karena $x>0$ dan $f(x)\\to\\infty$ di kedua ujung ($x\\to0^{+}$ dan $x\\to\\infty$), nilai terkecil pasti berada di satu titik kritis di tengah.',
        steps: ['Tulis $f(x)=x+\\frac{' + k * k + '}{x}$.', '$f\'(x)=1-\\frac{' + k * k + '}{x^{2}}=0\\Rightarrow x=' + k + '$ (karena $x>0$).', '$f(' + k + ')=' + k + '+\\frac{' + k * k + '}{' + k + '}=' + 2 * k + '$.'], hints: H,
        verify: vNum(scanMax(f, 1e-3, 200, false), 2 * k, 'nilai minimum') }); }
    const p = r.int(2, 9), s = r.int(1, 5), rr = r.pick([1, 2, 3, 4, 5].filter((z) => z !== p)), c = r.int(1, 7), ans = q(p, rr), f = (x) => (p * x * x + c * x) / (rr * x * x + s);
    return L.numSpec(r, { stem: 'Garis $y=L$ adalah asimtot datar kurva $f(x)=\\dfrac{' + p + 'x^{2}+' + (c === 1 ? '' : c) + 'x}{' + (rr === 1 ? '' : rr) + 'x^{2}+' + s + '}$ untuk $x\\to\\infty$. Tentukan $L$.', ans,
      okWhy: 'Benar. Bagi pembilang dan penyebut dengan $x^{2}$: $\\frac{' + p + '+' + c + '/x}{' + rr + '+' + s + '/x^{2}}\\to\\frac{' + p + '}{' + rr + '}=' + qt(ans) + '$.',
      mist: [[q(c, s), 'Kamu membandingkan suku berderajat rendah; yang menentukan limit adalah suku berderajat tertinggi.'], [q(p, s), 'Pembagi yang dipakai $s=' + s + '$ bukan koefisien $x^{2}$ di penyebut.'], [q(rr, p), 'Pecahan terbalik.'], [q(p * c, rr * s), 'Semua koefisien dikalikan, padahal hanya suku berderajat tertinggi yang dipakai.'], [q(0), 'Kamu mengira pembilang "kalah" dari penyebut; keduanya berderajat sama sehingga limitnya perbandingan koefisien utama.']],
      intuition: INT + ' Asimtot datar muncul dari perilaku $f(x)$ untuk $|x|$ sangat besar: hanya suku berderajat tertinggi yang berperan.', steps: ['Asimtot datar = nilai yang didekati saat $x$ sangat besar.', 'Derajat pembilang dan penyebut sama, yaitu $2$.', 'Bagi pembilang dan penyebut dengan $x^{2}$.', 'Suku $\\frac1x$ dan $\\frac1{x^{2}}$ menuju $0$.', 'Tersisa perbandingan koefisien: $L=\\frac{' + p + '}{' + rr + '}=' + qt(ans) + '$.'], hints: ['Bandingkan derajat pembilang dan penyebut.', 'Bagi dengan pangkat tertinggi $x$.', 'Ambil limit saat $x\\to\\infty$.'],
      verify: vNum(f(1e7), ans.v, 'nilai $f$ pada $x$ sangat besar') });
  };

  const t3 = (r) => {
    const w = r.pick(['eks', 'rasional', 'gauss']);
    if (w === 'eks') { const k = r.int(1, 3), ans = div(add(2, sqrt(2)), k), f = (x) => x * x * Math.exp(-k * x);
      return L.numSpec(r, { stem: 'Kurva $f(x)=x^{2}e^{-' + (k === 1 ? '' : k) + 'x}$ mempunyai dua titik belok. Tentukan absis titik belok yang lebih besar.', ans,
        okWhy: 'Benar. $f\'(x)=(2x-' + (k === 1 ? '' : k) + 'x^{2})e^{-' + (k === 1 ? '' : k) + 'x}$ dan $f\'\'(x)=(' + (k === 1 ? '' : k * k) + 'x^{2}-' + 4 * k + 'x+2)e^{-' + (k === 1 ? '' : k) + 'x}$. Akar $' + (k === 1 ? '' : k * k) + 'x^{2}-' + 4 * k + 'x+2=0$ adalah $x=\\frac{2\\pm\\sqrt2}{' + k + '}$; yang lebih besar $\\frac{2+\\sqrt2}{' + k + '}$.',
        mist: [[div(sub(2, sqrt(2)), k), 'Itu titik belok yang lebih kecil.'], [q(2, k), 'Itu absis titik maksimum ($f\'=0$), bukan titik belok.'], [div(4, k), 'Kamu memakai $-b/a$ saja (rata-rata akar), tidak memakai diskriminan.'], [div(add(1, sqrt(2)), k), 'Rumus kuadrat salah: suku $2\\pm\\sqrt2$ berasal dari $\\frac{4k\\pm\\sqrt{8k^{2}}}{2k^{2}}$.'], [add(2, sqrt(2)), 'Pembagi $' + k + '$ terlupa (faktor $k$ pada eksponen).'], [div(mul(2, add(2, sqrt(2))), k), 'Pembagi $2a$ pada rumus kuadrat terlupa sehingga hasilnya dua kali lipat.']],
        intuition: INT + ' Faktor $e^{-kx}$ selalu positif, jadi tanda $f\'\'$ ditentukan penuh oleh faktor polinomnya.', steps: ['Titik belok dicari dari $f\'\'(x)=0$, jadi turunkan dua kali dengan aturan hasil kali.', 'Turunan pertama: $f\'(x)=(2x-' + (k === 1 ? '' : k) + 'x^{2})e^{-' + (k === 1 ? '' : k) + 'x}$.', 'Turunan kedua: $f\'\'(x)=(' + (k === 1 ? '' : k * k) + 'x^{2}-' + 4 * k + 'x+2)e^{-' + (k === 1 ? '' : k) + 'x}$.', 'Faktor eksponen selalu positif, jadi cukup $' + (k === 1 ? '' : k * k) + 'x^{2}-' + 4 * k + 'x+2=0$.', 'Rumus kuadrat: $x=\\frac{2\\pm\\sqrt2}{' + k + '}$.', 'Ambil yang lebih besar (tanda plus).'], hints: H,
        verify: () => { const x = val(ans), a = d2(f, x - 1e-2), b = d2(f, x + 1e-2); const ok = a * b < 0; return { ok, detail: 'Mesin memeriksa tanda $f\'\'$ di kiri dan kanan $x\\approx' + fmt(x) + '$: ' + fmt(a) + ' dan ' + fmt(b) + (ok ? ' ✓ (berganti tanda)' : ' ✗') }; } }); }
    if (w === 'rasional') { const b = r.int(1, 5), ans = mul(b, sqrt(3)), f = (x) => x / (x * x + b * b);
      return L.numSpec(r, { stem: 'Kurva $f(x)=\\dfrac{x}{x^{2}+' + b * b + '}$ mempunyai tiga titik belok. Tentukan absis titik belok yang terbesar.', ans,
        okWhy: 'Benar. $f\'\'(x)=\\frac{2x(x^{2}-' + 3 * b * b + ')}{(x^{2}+' + b * b + ')^{3}}$ berganti tanda di $x=0,\\pm' + (b === 1 ? '' : b) + '\\sqrt3$; yang terbesar $' + (b === 1 ? '' : b) + '\\sqrt3$.',
        mist: [[q(b), 'Itu absis maksimum ($f\'=0$), bukan titik belok.'], [q(3 * b), 'Kamu menarik akar tidak dari $3b^{2}$: yang benar $\\sqrt{3b^{2}}=b\\sqrt3$.'], [div(b, sqrt(3)), 'Kamu membagi dengan $\\sqrt3$ padahal seharusnya mengalikan.'], [q(0), 'Itu titik belok di pusat, bukan yang terbesar.'], [mul(b * b, sqrt(3)), 'Faktor $b$ dikuadratkan: akar dari $3b^{2}$ adalah $b\\sqrt3$.']],
        intuition: INT + ' Kurva ganjil, jadi titik beloknya simetris terhadap titik asal; $x=0$ juga titik belok.', steps: ['Titik belok dicari dari $f\'\'(x)=0$.', 'Aturan hasil bagi: $f\'(x)=\\frac{' + b * b + '-x^{2}}{(x^{2}+' + b * b + ')^{2}}$.', 'Turunkan sekali lagi: $f\'\'(x)=\\frac{2x(x^{2}-' + 3 * b * b + ')}{(x^{2}+' + b * b + ')^{3}}$.', 'Penyebut selalu positif, jadi cukup pembilang yang nol.', 'Akarnya $x=0$ dan $x=\\pm' + (b === 1 ? '' : b) + '\\sqrt3$.', 'Yang terbesar: $' + (b === 1 ? '' : b) + '\\sqrt3$.'], hints: H,
        verify: () => { const x = val(ans), a = d2(f, x - 1e-2), c = d2(f, x + 1e-2); const ok = a * c < 0; return { ok, detail: 'Mesin memeriksa tanda $f\'\'$ di sekitar $x\\approx' + fmt(x) + '$: ' + fmt(a) + ' dan ' + fmt(c) + (ok ? ' ✓' : ' ✗') }; } }); }
    const k = r.int(1, 4), ans = div(1, mul(sqrt(2 * k), sqrt(A.E))), f = (x) => x * Math.exp(-k * x * x);
    return L.numSpec(r, { stem: 'Tentukan nilai maksimum lokal fungsi $f(x)=x\\,e^{-' + (k === 1 ? '' : k) + 'x^{2}}$ (maksimum terjadi pada $x>0$).', ans,
      okWhy: 'Benar. $f\'(x)=(1-' + 2 * k + 'x^{2})e^{-' + (k === 1 ? '' : k) + 'x^{2}}=0$ di $x=\\frac1{\\sqrt{' + 2 * k + '}}$, dan di sana $e^{-' + (k === 1 ? '' : k) + 'x^{2}}=e^{-1/2}$ sehingga $f=\\frac{1}{\\sqrt{' + 2 * k + '}\\,\\sqrt e}$.',
      mist: [[div(1, sqrt(2 * k)), 'Faktor $e^{-1/2}$ terlupa.'], [div(1, mul(sqrt(2 * k), A.E)), 'Eksponen salah: $kx^{2}=\\frac12$ sehingga faktornya $e^{-1/2}$, bukan $e^{-1}$.'], [mul(sqrt(2 * k), div(1, sqrt(A.E))), 'Nilai $x$ terbalik: $x=\\frac1{\\sqrt{' + 2 * k + '}}$.'], [div(1, sqrt(A.E)), 'Faktor $x$ terlupa.'], [div(1, mul(2 * k, sqrt(A.E))), 'Akar pada $x$ terlupa: $x=\\frac1{\\sqrt{2k}}$, bukan $\\frac1{2k}$.']],
      intuition: INT + ' Fungsi ganjil yang menuju $0$ di $\\pm\\infty$ (asimtot datar $y=0$) pasti punya satu maksimum di kanan dan satu minimum di kiri.', steps: ['Maksimum dicari dari $f\'(x)=0$.', 'Aturan hasil kali dan rantai: $f\'(x)=(1-' + 2 * k + 'x^{2})e^{-' + (k === 1 ? '' : k) + 'x^{2}}$.', 'Eksponen selalu positif, jadi $1-' + 2 * k + 'x^{2}=0$.', 'Ambil akar positif: $x=\\frac{1}{\\sqrt{' + 2 * k + '}}$.', 'Di kiri titik itu $f\'>0$, di kanannya $f\'<0$: memang maksimum.', 'Nilainya: $f=\\frac{1}{\\sqrt{' + 2 * k + '}}e^{-1/2}$.'], hints: H,
      verify: vNum(scanMax(f, 0, 6), val(ans), 'nilai maksimum') });
  };

  KC.register({
    id: 'apl-interval', group: 'aplturunan', title: 'Analisis kurva terpadu', blurb: 'Gabungkan $f\'$, $f\'\'$, dan asimtot untuk membaca bentuk kurva',
    materi: { ringkas: 'Menggambar atau menganalisis kurva berarti mengumpulkan petunjuk: domain dan asimtot, titik kritis dari $f\'=0$, titik belok dari $f\'\'=0$, lalu mengecek pergantian tanda. Titik datar belum tentu ekstrem dan $f\'\'=0$ belum tentu titik belok; tanda harus benar-benar berganti.', rumus: ['Ekstrem lokal: $f\'$ berganti tanda di $x=c$', 'Titik belok: $f\'\'$ berganti tanda di $x=c$', 'Asimtot datar: $y=\\lim_{x\\to\\pm\\infty}f(x)$'], salah: ['Menganggap $f\'\'(c)=0$ pasti titik belok (contoh $x^{4}$)', 'Menganggap $f\'(c)=0$ pasti ekstrem (contoh $x^{3}$)', 'Menghitung ekstrem di titik yang tidak ada di domain', 'Mencampur banyak titik kritis dengan banyak ekstrem'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
