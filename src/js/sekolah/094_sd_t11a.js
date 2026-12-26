/* sd_t11a.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const v2 = (x) => Math.round(x * 100) / 100, ok2 = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const uniqP = (arr, ok) => { const seen = new Set([ok]), out = []; for (const p of arr) { if (seen.has(p[0])) continue; seen.add(p[0]); out.push(p); } return out; };
  const fs = (v) => ftn(v).replace(/(\d)(?=\\frac)/g, '$1 ').replace(/\\frac\{(-?\d+)\}\{(\d+)\}/, '$1/$2');

  // ======================================================= sma11-induksi (induksi + program linear)
  const IN = {
    formula(r, lv) {
      const kind = r.pick(['ganjil', 'kuadrat', 'genap']), n = r.int(6, 15), T = { ganjil: ['1+3+5+\\cdots+(2n-1)', n * n, 'n^2', 'Jumlah $n$ bilangan ganjil pertama $=n^2$.', [[n * (n + 1), 'Itu rumus jumlah bilangan genap ($n(n+1)$).'], [(n * (n + 1)) / 2, 'Itu rumus $1+2+\\cdots+n$.'], [2 * n - 1, 'Itu suku terakhir, bukan jumlah seluruhnya.']]], kuadrat: ['1^2+2^2+\\cdots+n^2', (n * (n + 1) * (2 * n + 1)) / 6, '\\frac{n(n+1)(2n+1)}6', 'Rumus $\\sum k^2=\\frac{n(n+1)(2n+1)}6$.', [[(n * (n + 1)) / 2, 'Itu jumlah $1+\\cdots+n$ (tanpa kuadrat).'], [((n * (n + 1)) / 2) ** 2, 'Itu jumlah **kubik** $\\sum k^3$.'], [(n * (n + 1) * (2 * n + 1)) / 3, 'Pembagi rumus adalah 6, bukan 3.']]], genap: ['2+4+6+\\cdots+2n', n * (n + 1), 'n(n+1)', 'Jumlah $n$ bilangan genap pertama $=n(n+1)$.', [[n * n, 'Itu jumlah bilangan ganjil.'], [(n * (n + 1)) / 2, 'Itu jumlah $1+\\cdots+n$; genap dua kali lipatnya.'], [2 * n, 'Itu suku terakhir.']]] }[kind];
      return SD.num(r, { stem: 'Dengan rumus yang dapat dibuktikan lewat induksi matematika, nilai $' + T[0] + '$ untuk $n=' + n + '$ adalah ….', ans: T[1], wrong: T[4].concat([[T[1] + n, 'Hitungan meleset; substitusi $n=' + n + '$ ke rumus $' + T[2] + '$.'], [T[1] - n, 'Hitungan meleset.']]).filter((w) => w[0] !== T[1]), okWhy: 'Benar. $' + T[2] + '$ di $n=' + n + '$ → ' + T[1] + '. ' + T[3], intuition: '**Induksi matematika** membuktikan pernyataan $P(n)$ untuk **semua** bilangan asli seperti efek domino: (1) **dasar**: $P(1)$ benar; (2) **langkah**: jika $P(k)$ benar maka $P(k+1)$ benar. Dengan keduanya, $P(n)$ benar untuk setiap $n$ — jadi rumus ini dapat dipakai langsung.', steps: (() => { const h = kind === 'ganjil' ? ['Kuadratkan: $' + n + '^2=' + n + '\\times' + n + '=' + n * n + '$.']
    : kind === 'genap' ? ['Hitung isi kurung: $' + n + '+1=' + (n + 1) + '$.', 'Kalikan: $' + n + '\\times' + (n + 1) + '=' + n * (n + 1) + '$.']
    : ['Hitung tiap faktor: $n=' + n + '$, $n+1=' + (n + 1) + '$, $2n+1=' + (2 * n + 1) + '$.', 'Kalikan ketiganya: $' + n + '\\times' + (n + 1) + '\\times' + (2 * n + 1) + '=' + n * (n + 1) * (2 * n + 1) + '$.', 'Bagi 6: $\\frac{' + n * (n + 1) * (2 * n + 1) + '}{6}=' + T[1] + '$.'];
  return ['Rumus yang sudah terbukti dengan induksi: $' + T[0] + '=' + T[2] + '$.', 'Yang ditanya sampai $n=' + n + '$, jadi ganti semua $n$ dengan $' + n + '$.', ...h, 'Jadi jumlahnya $' + T[1] + '$.']; })(), hints: ['Gunakan rumus yang sudah terbukti.', 'Substitusi nilai $n$.'], plot: tb(['n', 'Jumlah'], [1, 2, 3, 4].map((m) => [m, kind === 'ganjil' ? m * m : kind === 'genap' ? m * (m + 1) : (m * (m + 1) * (2 * m + 1)) / 6]), 'Pola awal'), check: () => { let s = 0; for (let k = 1; k <= n; k++) s += kind === 'ganjil' ? 2 * k - 1 : kind === 'genap' ? 2 * k : k * k; return s; } });
    },
    dasar(r, lv) {
      const kind = r.pick(['ganjil', 'genap', 'tiga']), form = { ganjil: ['1+3+5+\\cdots+(2n-1)=n^2', ['1', '1^2'], '1=1^2', '1+3+\\cdots+(2k-1)+(2k+1)=(k+1)^2'], genap: ['2+4+6+\\cdots+2n=n(n+1)', ['2', '1\\cdot2'], '2=1\\cdot2', '2+4+\\cdots+2k+2(k+1)=(k+1)(k+2)'], tiga: ['1+2+3+\\cdots+n=\\frac{n(n+1)}2', ['1', '\\frac{1\\cdot2}{2}'], '1=\\frac{1\\cdot2}2', '1+2+\\cdots+k+(k+1)=\\frac{(k+1)(k+2)}2'] }[kind], ask = r.pick(['dasar', 'langkah']);
      if (ask === 'dasar') return SM.mcx(r, { stem: 'Untuk membuktikan $P(n):\\ ' + form[0] + '$ dengan induksi, **langkah dasar** adalah menunjukkan bahwa ….', ok: [form[2], 'Benar. Langkah dasar memeriksa $P(1)$: ruas kiri dan kanan sama untuk $n=1$.'], bad: [['P(k)\\text{ benar untuk suatu }k', 'Itu **asumsi** langkah induksi, bukan langkah dasar.'], [form[3], 'Itu pernyataan $P(k+1)$ yang harus dibuktikan di **langkah induksi**.'], ['P(0)\\text{ benar}', 'Bilangan asli dimulai dari 1; dasar memeriksa $P(1)$.'], ['P(n)\\text{ benar untuk }n=100', 'Memeriksa satu nilai besar tidak membuktikan untuk semua $n$.']], intuition: 'Induksi bagaikan domino: **dasar** = domino pertama jatuh ($P(1)$ benar); **langkah** = jika domino ke-$k$ jatuh, ke-$k+1$ ikut jatuh. Keduanya wajib; tanpa dasar, domino tak pernah mulai jatuh.', steps: ['Induksi selalu mulai dari **langkah dasar**: cek pernyataannya untuk $n=1$.',
  'Ruas kiri untuk $n=1$ hanya suku pertama: $' + form[1][0] + '$.',
  'Ruas kanan: ganti $n$ dengan 1, menjadi $' + form[1][1] + '$.',
  'Kedua ruas sama, jadi yang ditunjukkan adalah $' + form[2] + '$.'], hints: ['Domino pertama.', 'Bukan asumsi.'], plot: tb(['Langkah', 'Isi'], [['dasar', 'P(1) benar'], ['asumsi', 'P(k) benar'], ['langkah', 'P(k+1) benar']], 'Kerangka induksi'), check: () => true });
      return SM.mcx(r, { stem: 'Pada langkah induksi untuk $P(n):\\ ' + form[0] + '$, dengan asumsi $P(k)$ benar, yang harus dibuktikan adalah ….', ok: [form[3], 'Benar. Ganti $n$ dengan $k+1$ pada kedua ruas (ruas kiri bertambah satu suku).'], bad: [[form[2], 'Itu langkah dasar $P(1)$.'], [form[0].replace(/n/g, 'k'), 'Itu asumsi $P(k)$ (hipotesis induksi), bukan yang dibuktikan.'], [form[3].replace(/k\+1/g, 'k+2'), 'Yang dibuktikan adalah $P(k+1)$, bukan $P(k+2)$.'], ['P(k)\\Rightarrow P(k-1)', 'Arah induksi maju: dari $k$ ke $k+1$.']], intuition: 'Langkah induksi: **anggap** $P(k)$ benar (hipotesis), lalu **buktikan** $P(k+1)$ dengan memakai hipotesis itu — biasanya dengan mengganti jumlah $k$ suku pertama dengan ruas kanan $P(k)$ dan menambahkan suku ke-$(k+1)$.', steps: (() => { const K = { ganjil: ['k^2', '2k+1', 'k^2+2k+1', '(k+1)^2'], genap: ['k(k+1)', '2(k+1)', '(k+1)(k+2)', '(k+1)(k+2)'], tiga: ['\\frac{k(k+1)}{2}', '(k+1)', '\\frac{k(k+1)+2(k+1)}{2}', '\\frac{(k+1)(k+2)}{2}'] }[kind];
  return ['**Langkah induksi**: anggap rumusnya benar untuk $n=k$ (ini disebut hipotesis).',
    'Lalu buktikan benar juga untuk $n=k+1$, artinya ruas kiri ditambah satu suku lagi: $' + K[1] + '$.',
    'Bagian lama boleh diganti memakai hipotesis: $' + K[0] + '+' + K[1] + '$.',
    'Gabungkan: hasilnya $' + K[2] + '$.',
    'Ubah bentuknya menjadi $' + K[3] + '$, yaitu ruas kanan dengan $n=k+1$.',
    'Jadi yang harus ditunjukkan: $' + form[3] + '$.']; })(), hints: ['Naik satu langkah.', 'Ganti $n$ dengan $k+1$.'], plot: tb(['Langkah', 'Isi'], [['dasar', 'P(1)'], ['hipotesis', 'P(k)'], ['dibuktikan', 'P(k+1)']], 'Kerangka induksi'), check: () => true });
    },
    linear(r, lv) {
      const a = r.int(6, 12), b = r.int(a + 1, 2 * a - 2), p = r.int(1, 5), q = r.int(1, 5), ex = 2 * a - b, ey = b - a; if (ex <= 0 || ey <= 0) return IN.linear(r, lv);
      const vs = [[0, 0], [Math.min(a, b), 0], [ex, ey], [0, b / 2]].filter((v) => Number.isInteger(v[0]) && Number.isInteger(v[1])); const feas = (x, y) => x >= 0 && y >= 0 && x + y <= a && x + 2 * y <= b;
      const vals = vs.map(([x, y]) => p * x + q * y), maxV = Math.max(...vals); const best = vs[vals.indexOf(maxV)];
      return SD.num(r, { stem: 'Nilai maksimum $z=' + SM.poly([[p, 'x'], [q, 'y']]) + '$ dengan kendala $x+y\\le' + a + '$, $x+2y\\le' + b + '$, $x\\ge0$, $y\\ge0$ adalah ….', ans: maxV, wrong: [[p * ex + q * ey + (p + q), 'Titik pojok $(' + ex + ',' + ey + ')$ adalah perpotongan kedua garis; hitung $z$ di sana dengan teliti.'], [Math.min(...vals.filter((v) => v > 0)), 'Itu nilai di sebuah titik pojok, tetapi bukan yang **terbesar**.'], [p * a + q * (b / 2), 'Titik $(' + a + ',' + b / 2 + ')$ bukan titik pojok daerah layak (melanggar salah satu kendala).'], [vals.reduce((s, v) => s + v, 0), 'Nilai optimum adalah **satu** nilai terbesar, bukan jumlah seluruh titik pojok.'], [maxV + p, 'Hitungan meleset; periksa tiap titik pojok.']].filter((w) => Number.isFinite(w[0]) && w[0] !== maxV), okWhy: 'Benar. Titik pojok: ' + vs.map((v, i) => '$(' + v[0] + ',' + v[1] + ')\\to' + vals[i] + '$').join(', ') + '; maksimum ' + maxV + ' di $(' + best[0] + ',' + best[1] + ')$.', intuition: '**Program linear**: nilai optimum fungsi linear pada daerah layak (poligon cembung) selalu terjadi di **titik pojok**. Langkah: gambar daerah, cari semua titik pojok (perpotongan garis kendala), hitung $z$ di tiap titik, pilih terbesar/terkecil.', steps: ['Gambar daerah layak dari semua syarat. Nilai terbesar selalu ada di **titik pojok**.',
  'Titik pojoknya: ' + vs.map((v) => '$(' + v[0] + ',' + v[1] + ')$').join(', ') + '.',
  ...vs.map(([x, y]) => 'Di titik $(' + x + ',' + y + ')$: $' + p + '\\times' + x + '+' + q + '\\times' + y + '=' + p * x + '+' + q * y + '=' + (p * x + q * y) + '$.'),
  'Bandingkan semua hasilnya. Yang terbesar $' + maxV + '$, di titik $(' + best[0] + ',' + best[1] + ')$.'], hints: ['Cari titik pojok.', 'Uji $z$ di tiap titik.'], plot: Fig.plane({ xmin: -1, xmax: a + 2, ymin: -1, ymax: Math.max(a, b / 2) + 2, free: true, items: [{ t: 'line', m: -1, b: a, c: 'ln1' }, { t: 'line', m: -0.5, b: b / 2, c: 'ln3' }].concat(vs.map(([x, y]) => ({ t: 'pt', x, y, c: x === best[0] && y === best[1] ? 'dot2' : 'dot' }))) }), check: () => { let m = -Infinity; for (let x = 0; x <= a + 1; x++) for (let y = 0; y <= a + 1; y++) if (feas(x, y)) m = Math.max(m, p * x + q * y); return m; } });
    },
  };
  // ---- tambahan Tahap A: keterbagian, ketidaksamaan, program linear (min, uji titik)
  IN.bagi = function (r, lv) {
    const a = r.pick([3, 4, 5, 6, 7]), n = r.int(3, 6), val = Math.pow(a, n) - 1, ans = val / (a - 1);
    return SD.num(r, { stem: 'Dengan induksi terbukti $a^n-1$ habis dibagi $a-1$ untuk semua $n\\ge1$. Untuk $a=' + a + '$ dan $n=' + n + '$, hasil bagi $\\frac{a^n-1}{a-1}$ adalah ….', ans, wrong: SM.valid(ans) ? [[val, 'Itu nilai $a^n-1$ sebelum dibagi $a-1$.'], [Math.pow(a, n - 1), 'Itu $a^{n-1}$; hasil bagi adalah jumlah $1+a+\\cdots+a^{n-1}$.'], [ans + 1, 'Hitungan meleset; hitung $a^n-1$ dulu lalu bagi dengan $a-1$.'], [Math.pow(a, n), 'Itu $a^n$ sebelum dikurangi 1 dan dibagi.']].filter((w) => w[0] !== ans) : [], okWhy: 'Benar. $' + a + '^{' + n + '}-1=' + val + '$, dibagi $' + (a - 1) + '$ → ' + ans + '.', intuition: 'Bukti keterbagian: **dasar** $n=1$: $a-1$ habis dibagi $a-1$. **Langkah**: $a^{k+1}-1=a(a^k-1)+(a-1)$. Suku pertama habis dibagi $a-1$ (hipotesis), suku kedua jelas habis dibagi $a-1$, jadi jumlahnya habis dibagi. Hasil baginya $1+a+\\cdots+a^{n-1}$.', steps: ['Hitung pangkatnya dulu: $' + a + '^{' + n + '}=' + (val + 1) + '$.',
  'Kurangi 1: $' + (val + 1) + '-1=' + val + '$.',
  'Hitung pembaginya: $' + a + '-1=' + (a - 1) + '$.',
  'Bagi: $\\frac{' + val + '}{' + (a - 1) + '}=' + ans + '$.',
  'Hasilnya bulat (tidak bersisa), sesuai dengan yang dibuktikan induksi.'], hints: ['Hitung pangkatnya dulu.', 'Hasil bagi = $1+a+\\cdots+a^{n-1}$.'], plot: tb(['n', 'a^n − 1', 'hasil bagi'], [1, 2, 3].map((m) => [m, Math.pow(a, m) - 1, (Math.pow(a, m) - 1) / (a - 1)]), 'Keterbagian'), check: () => { let s = 0; for (let k = 0; k < n; k++) s += Math.pow(a, k); return s; } });
  };
  IN.ketidak = function (r, lv) {
    const F = [['2^n>n^2', (n) => Math.pow(2, n) > n * n, 'Bandingkan nilai untuk $n=1,2,3,4,5$.'], ['2^n>n^3', (n) => Math.pow(2, n) > n * n * n, 'Bandingkan nilai untuk $n$ sampai 10.'], ['3^n>n^3', (n) => Math.pow(3, n) > n * n * n, 'Bandingkan untuk $n=1,\\dots,5$.'], ['2^n>2n+1', (n) => Math.pow(2, n) > 2 * n + 1, 'Bandingkan untuk $n=1,2,3,4$.'], ['n!>2^n', (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f > Math.pow(2, n); }, 'Bandingkan untuk $n=1,\\dots,5$.']], [tx, fn, hint] = r.pick(F);
    let n0 = 1; for (let n = 40; n >= 1; n--) { if (!fn(n)) { n0 = n + 1; break; } }
    return SD.num(r, { stem: 'Ketidaksamaan $' + tx + '$ benar untuk semua bilangan asli $n\\ge N$. Nilai $N$ **terkecil** yang membuat pernyataan itu benar untuk semua $n\\ge N$ (dan dipakai sebagai langkah dasar induksi) adalah ….', ans: n0, wrong: [[n0 - 1, 'Pada $n=' + (n0 - 1) + '$ ketidaksamaan **tidak** terpenuhi (periksa langsung).'], [n0 + 1, 'Itu juga benar, tetapi ada nilai lebih kecil yang sudah benar untuk seterusnya.'], [1, 'Pada $n=1$ mungkin benar, tetapi tidak untuk semua $n\\ge1$ (ada nilai yang gagal sesudahnya).'], [n0 + 2, 'Terlalu besar; N terkecil yang berlaku seterusnya lebih kecil.']].filter((w) => w[0] !== n0 && w[0] > 0), okWhy: 'Benar. ' + hint + ' Mulai $n=' + n0 + '$, pernyataan benar seterusnya.', intuition: 'Pada **ketidaksamaan**, langkah dasar tidak selalu $n=1$: induksi bisa dimulai dari $n=N$ pertama yang benar. Langkah induksi lalu menunjukkan $P(k)\\Rightarrow P(k+1)$ untuk $k\\ge N$. Cari $N$ dengan mencoba nilai kecil satu per satu.', steps: ['Kita cari mulai dari $n$ berapa pernyataannya **selalu** benar. Caranya dicoba satu per satu.',
  hint,
  ...Array.from({ length: Math.min(n0 + 1, 12) }, (_, i) => i + 1).map((m) => 'Coba $n=' + m + '$: pernyataannya **' + (fn(m) ? 'benar' : 'salah') + '**.'),
  (n0 > 1 ? 'Terakhir kali salah di $n=' + (n0 - 1) + '$. Setelah itu benar terus.' : 'Tidak pernah salah.'),
  'Jadi $N=' + n0 + '$.'], hints: ['Coba $n=1,2,3,\\dots$.', 'Yang dicari: benar sampai seterusnya.'], plot: tb(['n', 'Benar?'], [1, 2, 3, 4, 5, 6].map((m) => [m, fn(m) ? 'ya' : 'tidak']), tx), check: () => { for (let n = 1; n <= 40; n++) { let ok = true; for (let m = n; m <= 40; m++) if (!fn(m)) { ok = false; break; } if (ok) return n; } return NaN; } });
  };
  IN.minimum = function (r, lv) {
    const a = r.int(6, 12), p = r.int(1, 4), q = r.int(1, 4), b = a + r.int(2, 6), vs = [[a, 0], [0, a], [0, b], [b, 0]].filter((v) => v[0] >= 0), c1 = (x, y) => x + y >= a, c2 = (x, y) => 2 * x + y >= b;
    // kendala x+y>=a, 2x+y>=b? gunakan titik pojok: (0,max(a,b)), (a,0) atau (b/2,0), dan perpotongan
    const ix = b - a, iy = 2 * a - b, corners = []; if (ix >= 0 && iy >= 0) corners.push([ix, iy]); corners.push([0, Math.max(a, b)]); corners.push([Math.max(a, b / 2), 0]); if (Number.isInteger(Math.max(a, b / 2)) === false) return IN.minimum(r, lv);
    const vals = corners.map(([x, y]) => p * x + q * y), ans = Math.min(...vals);
    return SD.num(r, { stem: 'Nilai **minimum** $z=' + p + 'x+' + q + 'y$ dengan kendala $x+y\\ge' + a + '$, $2x+y\\ge' + b + '$, $x\\ge0$, $y\\ge0$ adalah ….', ans, wrong: [[Math.max(...vals), 'Itu nilai terbesar di titik pojok; yang dicari minimum.'], [p * a + q * a, 'Titik $(' + a + ',' + a + ')$ bukan titik pojok.'], [vals.reduce((u, v) => u + v, 0), 'Nilai optimum adalah satu titik pojok, bukan jumlah seluruhnya.'], [ans + p, 'Hitungan meleset; periksa tiap titik pojok daerah layak.']].filter((w) => w[0] !== ans), okWhy: 'Benar. Titik pojok daerah layak (tak terbatas ke atas): ' + corners.map((c, i) => '$(' + c[0] + ',' + c[1] + ')\\to' + vals[i] + '$').join(', ') + '; minimum ' + ans + '.', intuition: 'Daerah dengan kendala "$\\ge$" biasanya **tak terbatas** ke arah kanan atas; ia punya **minimum** di titik pojok tetapi tidak punya maksimum. Hitung $z$ di semua titik pojok dan ambil yang terkecil.', steps: ['Nilai terkecil dicari di **titik pojok** daerah layak.',
  'Titik pojoknya: ' + corners.map((c) => '$(' + c[0] + ',' + c[1] + ')$').join(', ') + '.',
  ...corners.map(([x, y]) => 'Di titik $(' + x + ',' + y + ')$: $' + p + '\\times' + x + '+' + q + '\\times' + y + '=' + (p * x + q * y) + '$.'),
  'Pilih yang paling kecil: $' + ans + '$.'], hints: ['Cari titik pojok.', 'Ambil yang terkecil.'], plot: tb(['Titik pojok', 'z'], corners.map((c, i) => ['(' + c[0] + ',' + c[1] + ')', vals[i]]), 'Uji titik pojok'), check: () => { let m = Infinity; for (let x = 0; x <= 30; x++) for (let y = 0; y <= 30; y++) if (c1(x, y) && c2(x, y)) m = Math.min(m, p * x + q * y); return m; } });
  };
  IN.titik = function (r, lv) {
    const a = r.int(4, 9), b = r.int(a + 1, 14), test = [[1, 1], [2, 2], [a - 1, 1], [a, b - a], [0, 0], [b, b], [a, 1], [2, a]], ok = (x, y) => x + y <= a && x + 2 * y <= b && x >= 0 && y >= 0; const good = test.filter((t) => ok(t[0], t[1])), bad = test.filter((t) => !ok(t[0], t[1])); if (good.length < 1 || bad.length < 3) return IN.titik(r, lv); const g = r.pick(good), bs = r.shuffle(bad).slice(0, 3).map((t) => ({ t, why: !(t[0] + t[1] <= a) ? 'Melanggar $x+y\\le' + a + '$: ' + (t[0] + t[1]) + ' > ' + a + '.' : 'Melanggar $x+2y\\le' + b + '$: ' + (t[0] + 2 * t[1]) + ' > ' + b + '.' })); const key = (t) => '(' + t[0] + ', ' + t[1] + ')'; if (bs.some((x) => key(x.t) === key(g))) return IN.titik(r, lv);
    return SM.mcx(r, { stem: 'Titik yang berada di dalam daerah penyelesaian sistem $x+y\\le' + a + '$, $x+2y\\le' + b + '$, $x\\ge0$, $y\\ge0$ adalah ….', ok: ['(' + g[0] + ',\\ ' + g[1] + ')', 'Benar. Uji: $' + g[0] + '+' + g[1] + '=' + (g[0] + g[1]) + '\\le' + a + '$ dan $' + g[0] + '+' + 2 * g[1] + '=' + (g[0] + 2 * g[1]) + '\\le' + b + '$.'], bad: bs.map((x) => ['(' + x.t[0] + ',\\ ' + x.t[1] + ')', x.why]), intuition: '**Uji titik**: substitusikan koordinat titik ke **semua** pertidaksamaan. Titik berada di daerah penyelesaian hanya jika semua terpenuhi. Titik $(0,0)$ sering dipakai untuk menentukan sisi garis yang diarsir.', steps: ['Titik yang layak harus memenuhi **semua** syarat. Cek titik $(' + g[0] + ',' + g[1] + ')$.',
  'Syarat $x\\ge0,\\ y\\ge0$: kedua angkanya tidak negatif, lolos.',
  'Syarat pertama: $' + g[0] + '+' + g[1] + '=' + (g[0] + g[1]) + '$, tidak lebih dari ' + a + ', lolos.',
  'Syarat kedua: $' + g[0] + '+2\\times' + g[1] + '=' + (g[0] + 2 * g[1]) + '$, tidak lebih dari ' + b + ', lolos.',
  'Jadi titik layaknya $(' + g[0] + ',' + g[1] + ')$.'], hints: ['Uji semua kendala.', 'Satu pelanggaran sudah cukup untuk menolak.'], plot: tb(['Titik', 'x+y', 'x+2y'], [g].concat(bs.map((x) => x.t)).map((t) => [key(t), t[0] + t[1], t[0] + 2 * t[1]]), 'Uji kendala'), check: () => ok(g[0], g[1]) && bs.every((x) => !ok(x.t[0], x.t[1])) });
  };
  SD.topic({ id: 'sma11-induksi', cls: 11, title: 'Induksi matematika', blurb: 'Pembuktian rumus deret, keterbagian, dan ketidaksamaan dengan induksi', prereq: true,
    gen: (r, lv) => IN[r.pick(lv === 1 ? ['formula', 'dasar', 'bagi'] : ['formula', 'dasar', 'bagi', 'ketidak', 'ketidak'])](r, lv) });
  SD.materi('sma11-induksi', {
    intuisi: R`**Induksi matematika** membuktikan pernyataan $P(n)$ untuk **semua** bilangan asli dengan dua langkah, seperti domino: (1) **dasar** — domino pertama jatuh ($P(1)$ benar); (2) **langkah** — jika domino ke-$k$ jatuh maka domino ke-$(k+1)$ jatuh ($P(k)\Rightarrow P(k+1)$). Dengan keduanya, seluruh barisan domino jatuh. Metode ini dipakai untuk **rumus deret**, **keterbagian** (mis. $6\mid n^3-n$), dan **ketidaksamaan** (mis. $2^n>n^2$ untuk $n\ge5$, yang langkah dasarnya bukan $n=1$).`,
    konteks: R`Dipakai membuktikan kebenaran algoritma rekursif, rumus kombinatorik, dan sifat bilangan. **Prasyarat kalkulus**: rumus seperti $\sum k^2=\frac{n(n+1)(2n+1)}6$ dibuktikan dengan induksi dan dipakai pada **jumlah Riemann**; induksi juga membuktikan $\frac d{dx}x^n=nx^{n-1}$ untuk semua $n$ lewat aturan hasil kali.`,
    rumus: [
      [R`P(1)\ \text{benar},\quad P(k)\Rightarrow P(k+1)\ \Longrightarrow\ P(n)\ \forall n\in\mathbb N`, R`Keduanya wajib; pada langkah, $P(k)$ adalah hipotesis induksi.`],
      [R`\sum_{i=1}^n i=\frac{n(n+1)}2,\quad \sum_{i=1}^n i^2=\frac{n(n+1)(2n+1)}6,\quad \sum_{i=1}^n i^3=\left[\frac{n(n+1)}2\right]^2`, R`Rumus deret yang lazim dibuktikan dengan induksi.`],
      [R`1+3+\cdots+(2n-1)=n^2,\qquad 2+4+\cdots+2n=n(n+1)`, R`Jumlah bilangan ganjil dan genap pertama.`],
      [R`a^{k+1}-1=a(a^k-1)+(a-1)`, R`Kunci bukti $(a-1)\mid(a^n-1)$: suku pertama habis dibagi oleh hipotesis.`],
      [R`P(N)\ \text{benar},\ P(k)\Rightarrow P(k+1)\ (k\ge N)\Rightarrow P(n)\ \forall n\ge N`, R`Dasar tidak harus $n=1$; untuk ketidaksamaan biasanya mulai dari $N$ pertama yang benar.`],
    ],
    contoh: [
      { judul: 'Bukti induksi satu rumus (pemanasan)', soal: R`Buktikan $1+3+5+\cdots+(2n-1)=n^2$.`,
        grafik: SD.fig(tb(['n', 'Jumlah', 'n²'], [[1, 1, 1], [2, 4, 4], [3, 9, 9], [4, 16, 16]], 'Pola awal'), R`Jumlah ganjil berurutan menghasilkan kuadrat sempurna.`),
        langkah: [
          [R`n=1:\ 1=1^2`, '**Dasar**: $P(1)$ benar.'],
          [R`\text{Asumsikan }1+3+\cdots+(2k-1)=k^2`, '**Hipotesis**: $P(k)$ benar untuk suatu $k$.'],
          [R`1+3+\cdots+(2k-1)+(2k+1)=k^2+(2k+1)`, 'Tambahkan suku ke-$(k+1)$ pada kedua ruas, memakai hipotesis.'],
          [R`=k^2+2k+1=(k+1)^2`, 'Ini tepat $P(k+1)$.'],
          [R`\therefore P(n)\ \text{benar untuk semua }n`, 'Dasar + langkah → terbukti. Cek numerik: $n=4$: $1+3+5+7=16=4^2$.'],
        ], hasil: R`Terbukti untuk semua bilangan asli $n$.`, cek: () => { for (let n = 1; n <= 30; n++) { let s = 0; for (let k = 1; k <= n; k++) s += 2 * k - 1; if (s !== n * n) return false; } return true; } },
      { judul: 'Keterbagian dan ketidaksamaan (jebakan ujian)', soal: R`Buktikan $3\mid4^n-1$ dan tunjukkan $2^n>n^2$ berlaku untuk $n\ge5$.`,
        grafik: SD.fig(tb(['n', '2^n', 'n²', '2^n > n²?'], [[1, 2, 1, 'ya'], [2, 4, 4, 'tidak'], [3, 8, 9, 'tidak'], [4, 16, 16, 'tidak'], [5, 32, 25, 'ya']], 'Mulai benar di n = 5'), R`Langkah dasar ketidaksamaan di $n=5$, bukan $n=1$.`),
        langkah: [
          [R`4^{k+1}-1=4(4^k-1)+3`, 'Keterbagian: $4(4^k-1)$ habis dibagi 3 oleh hipotesis; $3$ jelas habis dibagi 3.'],
          [R`\therefore 3\mid4^n-1\ \forall n\ge1`, 'Dasar: $4-1=3$ habis dibagi 3.'],
          [R`n=5:\ 32>25`, 'Dasar untuk ketidaksamaan di $N=5$.'],
          [R`2^{k+1}=2\cdot2^k>2k^2\ge(k+1)^2\ (k\ge5)`, 'Memakai hipotesis $2^k>k^2$ dan $k^2\\ge2k+1$ untuk $k\\ge3$.'],
          [R`\therefore 2^n>n^2\ \forall n\ge5`, 'Cek: $n=6$: $64>36$ ✓; $n=10$: $1.024>100$ ✓.'],
        ], hasil: R`Terbukti: $3\mid4^n-1$ untuk semua $n$; $2^n>n^2$ untuk $n\ge5$.`, cek: () => { for (let n = 1; n <= 20; n++) if ((Math.pow(4, n) - 1) % 3 !== 0) return false; for (let n = 5; n <= 40; n++) if (!(Math.pow(2, n) > n * n)) return false; return Math.pow(2, 4) === 16; } },
    ],
    jebakan: [
      [R`Menganggap cukup memeriksa beberapa nilai $n$ untuk membuktikan $P(n)$.`, R`Contoh tidak membuktikan; perlu dasar **dan** langkah induksi.`],
      [R`Melewatkan langkah dasar.`, R`Tanpa $P(1)$ benar, rantai domino tidak pernah dimulai.`],
      [R`Memakai $P(k+1)$ sebagai asumsi.`, R`Yang diasumsikan $P(k)$; $P(k+1)$ yang dibuktikan.`],
      [R`Langkah dasar ketidaksamaan selalu $n=1$.`, R`Mulai dari $N$ pertama yang benar (mis. $2^n>n^2$ mulai $n=5$).`],
    ],
    pra: ['sma10-real', 'smp8-pola', 'sma11-logika'], lanjut: ['sma11-barisan', 'sma11-proglin', 'int-riemann'],
  });

  // ======================================================= sma11-proglin (Program Linear)
  SD.topic({ id: 'sma11-proglin', cls: 11, title: 'Program linear', blurb: 'Model matematika, daerah pertidaksamaan, uji titik pojok, nilai maksimum dan minimum',
    gen: (r, lv) => IN[r.pick(lv === 1 ? ['linear', 'titik'] : ['linear', 'titik', 'minimum'])](r, lv) });
  SD.materi('sma11-proglin', {
    intuisi: R`**Program linear** memaksimalkan atau meminimalkan fungsi tujuan linear $z=px+qy$ pada **daerah layak** yang dibatasi pertidaksamaan linear (kendala). Langkah: (1) **terjemahkan cerita** menjadi model ($x,y$ sebagai jumlah barang, kendala sebagai batas bahan/waktu); (2) **gambar** daerah dengan menguji titik $(0,0)$ untuk sisi arsiran; (3) cari **titik pojok**; (4) hitung $z$ di tiap titik pojok. Karena $z$ linear, optimum selalu terjadi di **titik pojok**. **Garis selidik** $px+qy=k$ digeser sejajar; titik terakhir yang disentuh daerah adalah titik optimum.`,
    konteks: R`Dipakai pada produksi (campuran bahan), logistik, diet, dan investasi (Operations Research). **Prasyarat kalkulus**: optimasi dengan turunan pada fungsi satu variabel; **pengali Lagrange** pada fungsi dua variabel dengan kendala (nilai ekstrem pada batas daerah); "optimum di titik kritis atau di batas" adalah ide yang sama.`,
    rumus: [
      [R`z=px+qy\ \text{optimum di titik pojok daerah layak}`, R`Daerah layak harus cembung; untuk daerah tak terbatas, hanya salah satu (maks atau min) yang ada.`],
      [R`\text{uji titik }(0,0)\ \text{pada }ax+by\le c`, R`Bila benar, arsir sisi yang memuat $(0,0)$; jika garis tidak melalui $(0,0)$.`],
      [R`px+qy=k\ \parallel\ px+qy=k'`, R`Garis selidik: gradien $-\frac pq$ sama, hanya $k$ yang berubah.`],
      [R`\text{titik pojok}=\text{perpotongan dua garis kendala}\ \cap\ \text{memenuhi kendala lain}`, R`Selesaikan SPLDV, lalu **uji** terhadap semua kendala.`],
    ],
    contoh: [
      { judul: 'Maksimum di titik pojok (pemanasan)', soal: R`Maksimumkan $z=3x+2y$ dengan $x+y\le8$, $x+2y\le12$, $x,y\ge0$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 10, ymin: -1, ymax: 9, free: true, items: [{ t: 'line', m: -1, b: 8, c: 'ln1' }, { t: 'line', m: -0.5, b: 6, c: 'ln3' }, { t: 'pt', x: 0, y: 0 }, { t: 'pt', x: 8, y: 0 }, { t: 'pt', x: 4, y: 4, c: 'dot2', label: '(4,4)' }, { t: 'pt', x: 0, y: 6 }] }), R`Titik pojok daerah layak: $(0,0),(8,0),(4,4),(0,6)$.`),
        langkah: [
          [R`x+y=8,\ x+2y=12\Rightarrow y=4,\ x=4`, 'Perpotongan kedua garis kendala.'],
          [R`(0,0):0,\ (8,0):24,\ (4,4):20,\ (0,6):12`, 'Hitung $z=3x+2y$ di tiap titik pojok.'],
          [R`z_{\max}=24\ \text{di}\ (8,0)`, 'Maksimum bukan di perpotongan, melainkan di titik pojok yang paling menguntungkan.'],
          [R`(5,3)\ \text{layak?}\ 5+3=8,\ 5+6=11\le12\Rightarrow z=21<24`, 'Cek titik layak lain: nilainya tidak melampaui 24.'],
        ], hasil: R`Nilai maksimum $24$ di $(8,0)$.`, cek: () => { let m = -1; for (let x = 0; x <= 12; x++) for (let y = 0; y <= 12; y++) if (x + y <= 8 && x + 2 * y <= 12) m = Math.max(m, 3 * x + 2 * y); return m === 24; } },
      { judul: 'Soal cerita: minimum biaya (jebakan ujian)', soal: R`Campuran pakan minimal butuh $x+y\ge6$ dan $2x+y\ge8$ ($x,y\ge0$). Biaya $z=2x+3y$. Berapa biaya minimum?`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 9, ymin: -1, ymax: 9, free: true, items: [{ t: 'line', m: -1, b: 6, c: 'ln1' }, { t: 'line', m: -2, b: 8, c: 'ln3' }, { t: 'pt', x: 0, y: 8 }, { t: 'pt', x: 2, y: 4, c: 'dot2', label: '(2,4)' }, { t: 'pt', x: 6, y: 0 }] }), R`Daerah di sebelah kanan-atas kedua garis (tak terbatas).`),
        langkah: [
          [R`x+y=6,\ 2x+y=8\Rightarrow x=2,\ y=4`, 'Perpotongan kedua garis kendala.'],
          [R`(0,8)\to24,\ (2,4)\to16,\ (6,0)\to12`, 'Titik pojok: sumbu-$y$ di $(0,8)$, sumbu-$x$ di $(6,0)$, dan perpotongan.'],
          [R`z_{\min}=12\ \text{di}\ (6,0)`, 'Daerah tak terbatas ke atas, jadi **maksimum tidak ada**, tetapi minimum ada.'],
          [R`\text{cek titik layak }(3,3):6\ge6,\ 9\ge8,\ z=15>12`, 'Titik layak lain tidak memberi nilai lebih kecil.'],
        ], hasil: R`Biaya minimum $12$ di $(6,0)$.`, cek: () => { let m = Infinity; for (let x = 0; x <= 30; x++) for (let y = 0; y <= 30; y++) if (x + y >= 6 && 2 * x + y >= 8) m = Math.min(m, 2 * x + 3 * y); return m === 12; } },
    ],
    jebakan: [
      [R`Nilai optimum selalu di perpotongan dua kendala.`, R`Optimum di titik pojok **terbaik**, bisa pada sumbu.`],
      [R`Titik pojok dihitung tanpa memeriksa semua kendala.`, R`Titik harus memenuhi **semua** pertidaksamaan (layak).`],
      [R`Daerah tak terbatas selalu punya maksimum dan minimum.`, R`Untuk kendala "$\ge$" biasanya hanya minimum yang ada.`],
      [R`Mengarsir sisi tanpa menguji titik.`, R`Uji $(0,0)$ (atau titik lain) pada pertidaksamaan untuk menentukan sisi.`],
    ],
    pra: ['sma10-spltv', 'smp8-spldv', 'smp8-garis'], lanjut: ['apl-ekstrem', 'mul-lagrange', 'sma11-matriks'],
  });

  // ======================================================= sma11-matriks
  const mx = (A) => '\\begin{pmatrix}' + A.map((row) => row.join('&')).join('\\\\') + '\\end{pmatrix}';
  const d2 = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
  const d3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const rm = (r, n, m, lo, hi) => Array.from({ length: n }, () => Array.from({ length: m }, () => r.int(lo, hi)));
  const MA = {
    kali(r, lv) {
      const A = rm(r, 2, 2, -3, 4), B = rm(r, 2, 2, -3, 4), C = [0, 1].map((i) => [0, 1].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j])), i = r.int(0, 1), j = r.int(0, 1), ans = C[i][j];
      return SD.num(r, { stem: 'Diketahui $A=' + mx(A) + '$ dan $B=' + mx(B) + '$. Elemen baris ke-' + (i + 1) + ' kolom ke-' + (j + 1) + ' dari $AB$ adalah ….', ans, allowNeg: true, wrong: [[A[i][j] * B[i][j], 'Perkalian matriks bukan perkalian elemen seletak (itu *Hadamard*); gunakan baris × kolom.'], [B[i][0] * A[0][j] + B[i][1] * A[1][j], 'Itu elemen $BA$ — urutan terbalik; $AB\\neq BA$.'], [A[i][0] * B[0][j] - A[i][1] * B[1][j], 'Hasil kali-hasil kali dijumlahkan, tidak dikurangkan.'], [A[i][0] + B[0][j] + A[i][1] + B[1][j], 'Jumlahkan hasil **kali** pasangan, bukan jumlah elemen.'], [ans + 1, 'Hitungan meleset; kalikan baris dengan kolom.']].filter((w) => w[0] !== ans), okWhy: 'Benar. $(' + A[i][0] + ')(' + B[0][j] + ')+(' + A[i][1] + ')(' + B[1][j] + ')=' + ans + '$.', intuition: 'Elemen $(i,j)$ dari $AB$ adalah **baris ke-$i$ dari $A$ dot kolom ke-$j$ dari $B$**: kalikan pasangan berurutan lalu jumlahkan. Jumlah kolom $A$ harus sama dengan jumlah baris $B$, dan urutan penting.', steps: ['Elemen baris ' + (i + 1) + ' kolom ' + (j + 1) + ' didapat dari **baris** ' + (i + 1) + ' matriks $A$ dikali **kolom** ' + (j + 1) + ' matriks $B$.',
  'Baris ' + (i + 1) + ' dari $A$: (' + A[i].join(', ') + '). Kolom ' + (j + 1) + ' dari $B$: (' + [B[0][j], B[1][j]].join(', ') + ').',
  'Pasangan pertama: $(' + A[i][0] + ')\\times(' + B[0][j] + ')=' + A[i][0] * B[0][j] + '$.',
  'Pasangan kedua: $(' + A[i][1] + ')\\times(' + B[1][j] + ')=' + A[i][1] * B[1][j] + '$.',
  'Jumlahkan: $' + A[i][0] * B[0][j] + '+(' + A[i][1] * B[1][j] + ')=' + ans + '$.'], hints: ['Baris × kolom.', 'Kalikan lalu jumlahkan.'], plot: tb(['', 'kol 1', 'kol 2'], C.map((row, k) => ['baris ' + (k + 1), row[0], row[1]]), 'Hasil AB'), check: () => { const P = A.map((row) => [0, 1].map((jj) => row.reduce((s, v, k) => s + v * B[k][jj], 0))); return P[i][j]; } });
    },
    det(r, lv) {
      if (lv === 1 || r.chance(0.5)) { const A = rm(r, 2, 2, -5, 6), ans = d2(A); return SD.num(r, { stem: 'Determinan matriks $' + mx(A) + '$ adalah ….', ans, allowNeg: true, wrong: [[A[0][0] * A[1][1] + A[0][1] * A[1][0], 'Determinan $ad-bc$ (dikurangi), bukan $ad+bc$.'], [A[0][1] * A[1][0] - A[0][0] * A[1][1], 'Tanda terbalik: $ad-bc$, bukan $bc-ad$.'], [A[0][0] * A[1][1], 'Suku $bc$ juga dikurangkan.'], [A[0][0] + A[1][1] - A[0][1] - A[1][0], 'Determinan memakai perkalian diagonal, bukan penjumlahan.']].filter((w) => w[0] !== ans), okWhy: 'Benar. $ad-bc=(' + A[0][0] + ')(' + A[1][1] + ')-(' + A[0][1] + ')(' + A[1][0] + ')=' + ans + '$.', intuition: 'Determinan 2×2 adalah **luas bertanda** jajar genjang yang dibentuk kedua vektor kolom. Nol → kolom sejajar → matriks tak punya invers (singular).', steps: ['Determinan $2\\times2$: diagonal utama dikali, dikurangi diagonal satunya dikali ($ad-bc$).',
  'Diagonal utama: $(' + A[0][0] + ')\\times(' + A[1][1] + ')=' + A[0][0] * A[1][1] + '$.',
  'Diagonal satunya: $(' + A[0][1] + ')\\times(' + A[1][0] + ')=' + A[0][1] * A[1][0] + '$.',
  'Kurangkan: $' + A[0][0] * A[1][1] + '-(' + A[0][1] * A[1][0] + ')=' + ans + '$.'], hints: ['Diagonal utama dikurangi diagonal samping.', 'Tanda hati-hati.'], plot: tb(['Diagonal', 'Hasil kali'], [['utama (ad)', A[0][0] * A[1][1]], ['samping (bc)', A[0][1] * A[1][0]]], 'Determinan 2x2'), check: () => A[0][0] * A[1][1] - A[1][0] * A[0][1] }); }
      const M = rm(r, 3, 3, -3, 4), ans = d3(M);
      return SD.num(r, { stem: 'Determinan matriks $' + mx(M) + '$ adalah ….', ans, allowNeg: true, wrong: [[M[0][0] * M[1][1] * M[2][2], 'Itu hanya hasil kali diagonal utama; aturan Sarrus/ekspansi memuat enam suku.'], [M[0][0] * M[1][1] * M[2][2] + M[0][1] * M[1][2] * M[2][0] + M[0][2] * M[1][0] * M[2][1] + M[0][2] * M[1][1] * M[2][0] + M[0][1] * M[1][0] * M[2][2] + M[0][0] * M[1][2] * M[2][1], 'Tiga suku diagonal samping **dikurangkan**, bukan dijumlahkan.'], [-ans, 'Tanda terbalik: diagonal utama positif, diagonal samping negatif.'], [ans + 1, 'Hitungan meleset; hitung keenam suku dengan teliti.']].filter((w) => w[0] !== ans), okWhy: 'Benar. Dengan ekspansi baris pertama (atau Sarrus) diperoleh ' + ans + '.', intuition: 'Determinan 3×3 = **volume bertanda** balok miring (paralelepipedum) dari ketiga vektor baris. Hitung dengan **Sarrus** (3 diagonal ke kanan dikurangi 3 diagonal ke kiri) atau **ekspansi kofaktor** sepanjang satu baris.', steps: (() => { const minor = (k) => { const c = [0, 1, 2].filter((v) => v !== k); return [[M[1][c[0]], M[1][c[1]]], [M[2][c[0]], M[2][c[1]]]]; }, D = [0, 1, 2].map((k) => d2(minor(k))), T = D.map((v, k) => M[0][k] * v);
  return ['Determinan $3\\times3$ dipecah memakai angka di baris pertama.',
    ...[0, 1, 2].map((k) => { const m = minor(k); return 'Untuk angka $' + M[0][k] + '$: tutup barisnya dan kolom ke-' + (k + 1) + ', sisa $' + mx(m) + '$, determinannya $(' + m[0][0] + ')(' + m[1][1] + ')-(' + m[0][1] + ')(' + m[1][0] + ')=' + D[k] + '$.'; }),
    'Kalikan tiap angka baris pertama dengan determinan kecilnya: ' + [0, 1, 2].map((k) => '$(' + M[0][k] + ')\\times(' + D[k] + ')=' + T[k] + '$').join(', ') + '.',
    'Gabungkan dengan pola tanda tambah, kurang, tambah: $(' + T[0] + ')-(' + T[1] + ')+(' + T[2] + ')=' + ans + '$.']; })(), hints: ['Sarrus: 3 plus, 3 minus.', 'Atau ekspansi kofaktor.'], plot: tb(['Elemen baris 1', 'Kofaktor'], M[0].map((v, k) => [v, ['+', '−', '+'][k] + ' minor']), 'Ekspansi'), check: () => { let s = 0; for (let c = 0; c < 3; c++) { const cols = [0, 1, 2].filter((x) => x !== c), minor = M[1][cols[0]] * M[2][cols[1]] - M[1][cols[1]] * M[2][cols[0]]; s += (c % 2 ? -1 : 1) * M[0][c] * minor; } return s; } });
    },
    invers(r, lv) {
      let A, d; do { A = rm(r, 2, 2, -4, 5); d = d2(A); } while (d === 0 || Math.abs(d) > 9); const pick = r.pick([[0, 0], [0, 1], [1, 0], [1, 1]]), Inv = [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]], ans = Inv[pick[0]][pick[1]];
      return SD.num(r, { stem: 'Diketahui $A=' + mx(A) + '$. Elemen baris ke-' + (pick[0] + 1) + ' kolom ke-' + (pick[1] + 1) + ' dari $A^{-1}$ adalah ….', ans, tex: ftn, allowNeg: true, wrong: [[A[pick[0]][pick[1]] / d, 'Invers tidak sekadar membagi elemen yang sama dengan $\\det$: elemen ditukar/diubah tanda.'], [-ans, 'Tanda: $A^{-1}=\\frac1{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$.'], [[[A[0][0], A[0][1]], [A[1][0], A[1][1]]][pick[0]][pick[1]] * d, 'Faktor $\\frac1{\\det}$ membagi, bukan mengalikan.'], [Inv[1 - pick[0]][1 - pick[1]], 'Posisi elemen: $a$ dan $d$ saling bertukar, $b$ dan $c$ tetap di tempat (berganti tanda).'], [A[1 - pick[0]][1 - pick[1]] / d, 'Elemen invers: tukar $a\\leftrightarrow d$, ubah tanda $b,c$.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. $\\det A=' + d + '$; $A^{-1}=\\frac1{' + d + '}\\begin{pmatrix}' + A[1][1] + '&' + -A[0][1] + '\\\\' + -A[1][0] + '&' + A[0][0] + '\\end{pmatrix}$.', intuition: 'Invers 2×2: **tukar** elemen diagonal utama, **ganti tanda** diagonal samping, bagi dengan determinan: $A^{-1}=\\frac1{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$. Syarat: $\\det A\\ne0$. Perkalian $AA^{-1}=I$ sebagai cek.', steps: (() => { const adj = [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], e = adj[pick[0]][pick[1]];
  return ['Hitung determinannya dulu: $(' + A[0][0] + ')(' + A[1][1] + ')-(' + A[0][1] + ')(' + A[1][0] + ')=' + d + '$.',
    'Buat adjugat: tukar posisi $a$ dan $d$, lalu ubah tanda $b$ dan $c$: $' + mx(adj) + '$.',
    'Invers = adjugat dibagi determinan.',
    'Elemen yang ditanya (baris ' + (pick[0] + 1) + ', kolom ' + (pick[1] + 1) + ') pada adjugat adalah $' + e + '$.',
    'Bagi dengan determinan: $\\frac{' + e + '}{' + d + '}=' + ftn(ans) + '$.']; })(), hints: ['Hitung determinan dulu.', 'Tukar dan ubah tanda.'], plot: tb(['', 'kol 1', 'kol 2'], Inv.map((row, k) => ['baris ' + (k + 1), fs(row[0]), fs(row[1])]), 'Invers A'), check: () => { const P = [[0, 1].map((j) => A[0][0] * Inv[0][j] + A[0][1] * Inv[1][j]), [0, 1].map((j) => A[1][0] * Inv[0][j] + A[1][1] * Inv[1][j])]; return Math.abs(P[0][0] - 1) < 1e-9 && Math.abs(P[1][1] - 1) < 1e-9 && Math.abs(P[0][1]) < 1e-9 && Math.abs(P[1][0]) < 1e-9 ? ans : NaN; } });
    },
    spl(r, lv) {
      let A, d; do { A = rm(r, 2, 2, -4, 5); d = d2(A); } while (d === 0 || Math.abs(d) > 9); const x = r.int(-4, 5), y = r.int(-4, 5), b = [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y], ask = r.pick(['x', 'y']), ans = ask === 'x' ? x : y;
      return SD.num(r, { stem: 'Sistem $' + SM.lin(A[0][0], 0, 'x').replace(/^0$/, '') + SM.term(A[0][1], 'y') + '=' + b[0] + '$ dan $' + SM.poly([[A[1][0], 'x'], [A[1][1], 'y']]) + '=' + b[1] + '$ diselesaikan dengan matriks $X=A^{-1}B$. Nilai $' + ask + '$ adalah ….', ans, allowNeg: true, wrong: [[ask === 'x' ? y : x, 'Itu nilai variabel lain; urutan $X=\\begin{pmatrix}x\\\\y\\end{pmatrix}$.'], [-ans, 'Tanda terbalik; periksa $A^{-1}B$.'], [b[ask === 'x' ? 0 : 1] / d, 'Invers dikalikan **vektor ruas kanan** $B$ dengan rumus adjugat, bukan membagi satu elemen.'], [(ask === 'x' ? b[0] * A[1][1] + b[1] * A[0][1] : b[1] * A[0][0] + b[0] * A[1][0]) / d, 'Tanda pada adjugat: $\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$.']].filter((w) => valid(w[0]) && w[0] !== ans), okWhy: 'Benar. $\\det A=' + d + '$; $X=A^{-1}B$ memberi $x=' + x + ',\\ y=' + y + '$.', intuition: 'Sistem linear $AX=B$ bisa ditulis dengan matriks. Bila $\\det A\\ne0$, kalikan kedua ruas dari kiri dengan $A^{-1}$: $X=A^{-1}B$. (Atau **aturan Cramer**: $x=\\frac{D_x}{D}$, $y=\\frac{D_y}{D}$.)', steps: (() => { const adj = [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], k = ask === 'x' ? 0 : 1, atas = adj[k][0] * b[0] + adj[k][1] * b[1];
  return ['Tulis sebagai $AX=B$ dengan $A=' + mx(A) + '$ dan $B=' + mx([[b[0]], [b[1]]]) + '$.',
    'Determinan: $(' + A[0][0] + ')(' + A[1][1] + ')-(' + A[0][1] + ')(' + A[1][0] + ')=' + d + '$.',
    'Adjugat $A$: $' + mx(adj) + '$.',
    'Rumusnya $X=\\frac{1}{' + d + '}\\mathrm{adj}(A)B$. Untuk $' + ask + '$ cukup pakai baris ke-' + (k + 1) + '.',
    'Kalikan baris itu dengan $B$: $(' + adj[k][0] + ')(' + b[0] + ')+(' + adj[k][1] + ')(' + b[1] + ')=' + atas + '$.',
    'Bagi dengan determinan: $' + ask + '=\\frac{' + atas + '}{' + d + '}=' + ans + '$.']; })(), hints: ['Tulis $AX=B$.', 'Kalikan dengan $A^{-1}$ dari kiri.'], plot: tb(['Variabel', 'Nilai'], [['x', x], ['y', y]], 'Penyelesaian'), check: () => { const Dx = b[0] * A[1][1] - A[0][1] * b[1], Dy = A[0][0] * b[1] - b[0] * A[1][0]; return ask === 'x' ? Dx / d : Dy / d; } });
    },
  };
  SD.topic({ id: 'sma11-matriks', cls: 11, title: 'Matriks', blurb: 'Operasi matriks, determinan 2×2 dan 3×3, invers, penyelesaian SPL dengan matriks',
    gen: (r, lv) => MA[r.pick(lv === 1 ? ['kali', 'det', 'invers'] : ['kali', 'det', 'invers', 'spl'])](r, lv) });
  SD.materi('sma11-matriks', {
    intuisi: R`**Matriks** adalah tabel bilangan yang bekerja sebagai satu kesatuan. Penjumlahan dilakukan per elemen; **perkalian** $AB$ memakai "baris × kolom" karena matriks mewakili **transformasi linear** dan $AB$ adalah transformasi $B$ lalu $A$ (maka umumnya $AB\ne BA$). **Determinan** adalah faktor skala luas/volume transformasi itu; bila 0, transformasi meratakan ruang dan **tak bisa dibalik**. Karena itu invers hanya ada bila $\det\ne0$, dan sistem $AX=B$ diselesaikan dengan $X=A^{-1}B$.`,
    konteks: R`Dipakai pada grafika komputer (rotasi, skala), jaringan listrik, ekonomi (input-output Leontief), dan machine learning (hampir semuanya perkalian matriks). **Prasyarat kalkulus**: **matriks Jacobi** dan determinan Jacobi pada perubahan variabel integral lipat; **matriks Hessian** pada uji ekstrem fungsi dua variabel; **nilai eigen** pada persamaan diferensial sistem.`,
    rumus: [
      [R`(AB)_{ij}=\sum_k A_{ik}B_{kj}`, R`Syarat: kolom $A$ = baris $B$. Umumnya $AB\ne BA$; $(AB)C=A(BC)$.`],
      [R`\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc`, R`Matriks persegi 2×2.`],
      [R`\det A=\sum_{j}(-1)^{1+j}a_{1j}M_{1j}`, R`Ekspansi kofaktor baris pertama (3×3); atau aturan Sarrus.`],
      [R`A^{-1}=\frac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}`, R`Syarat $ad-bc\ne0$; $AA^{-1}=A^{-1}A=I$.`],
      [R`AX=B\Rightarrow X=A^{-1}B,\qquad x=\frac{D_x}{D},\ y=\frac{D_y}{D}`, R`$D=\det A\ne0$ (aturan Cramer).`],
      [R`\det(AB)=\det A\det B,\quad \det(kA)=k^n\det A\ (n\times n)`, R`Sifat determinan.`],
    ],
    contoh: [
      { judul: 'Invers dan SPL (pemanasan)', soal: R`Selesaikan $2x+y=7$, $x+3y=11$ memakai matriks.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 8, ymin: -1, ymax: 9, free: true, items: [{ t: 'line', m: -2, b: 7, c: 'ln1' }, { t: 'line', m: -1 / 3, b: 11 / 3, c: 'ln3' }, { t: 'pt', x: 2, y: 3, label: '(2,3)', c: 'dot2' }] }), R`Kedua garis berpotongan di $(2,3)$.`),
        langkah: [
          [R`A=\begin{pmatrix}2&1\\1&3\end{pmatrix},\ \det A=6-1=5`, 'Determinan tak nol, invers ada.'],
          [R`A^{-1}=\frac15\begin{pmatrix}3&-1\\-1&2\end{pmatrix}`, 'Tukar diagonal utama, ubah tanda diagonal samping.'],
          [R`X=\frac15\begin{pmatrix}3\cdot7-11\\-7+2\cdot11\end{pmatrix}=\frac15\begin{pmatrix}10\\15\end{pmatrix}`, 'Kalikan dengan $B=(7,11)^T$.'],
          [R`x=2,\quad y=3`, 'Cek: $2(2)+3=7$ dan $2+3(3)=11$ ✓.'],
        ], hasil: R`$x=2,\ y=3$.`, cek: () => 2 * 2 + 3 === 7 && 2 + 9 === 11 && 6 - 1 === 5 && (3 * 7 - 11) / 5 === 2 && (-7 + 22) / 5 === 3 },
      { judul: 'Determinan 3×3 dan sifat (jebakan ujian)', soal: R`Hitung $\det\begin{pmatrix}1&2&3\\0&4&5\\1&0&6\end{pmatrix}$ dan $\det(2A)$ untuk $A$ ini.`,
        grafik: SD.fig(tb(['Suku', 'Nilai'], [['1·(24−0)', 24], ['−2·(0−5)', 10], ['3·(0−4)', -12], ['jumlah', 22]], 'Ekspansi baris 1'), R`Tiga suku kofaktor.`),
        langkah: [
          [R`1\cdot\begin{vmatrix}4&5\\0&6\end{vmatrix}=24`, 'Minor $M_{11}=4\\cdot6-5\\cdot0=24$.'],
          [R`-2\cdot\begin{vmatrix}0&5\\1&6\end{vmatrix}=-2(0-5)=10`, 'Tanda minus pada suku kedua ekspansi.'],
          [R`3\cdot\begin{vmatrix}0&4\\1&0\end{vmatrix}=3(0-4)=-12`, 'Suku ketiga bertanda plus.'],
          [R`\det A=24+10-12=22`, 'Jumlahkan ketiga suku itu.'],
          [R`\det(2A)=2^3\cdot22=176`, 'Setiap baris dikalikan 2, jadi faktor $2^3$ untuk matriks 3×3 (bukan $2\\cdot22$).'],
        ], hasil: R`$\det A=22$; $\det(2A)=176$.`, cek: () => { const m = [[1, 2, 3], [0, 4, 5], [1, 0, 6]], dd = d3(m); const m2 = m.map((row) => row.map((v) => 2 * v)); return dd === 22 && d3(m2) === 176; } },
    ],
    jebakan: [
      [R`$AB=BA$.`, R`Umumnya tidak: perkalian matriks tidak komutatif.`],
      [R`$\det(A+B)=\det A+\det B$.`, R`Determinan tidak aditif; yang berlaku $\det(AB)=\det A\det B$.`],
      [R`$\det(kA)=k\det A$ untuk matriks 3×3.`, R`$\det(kA)=k^3\det A$ (faktor $k$ pada tiap baris).`],
      [R`Mencari invers saat $\det=0$.`, R`Tidak ada; matriks singular.`],
      [R`$X=BA^{-1}$ untuk $AX=B$.`, R`Kalikan dari **kiri**: $X=A^{-1}B$.`],
    ],
    pra: ['sma10-spltv', 'sma10-vektor', 'smp8-spldv'], lanjut: ['sma12-ruang', 'mul-lipat', 'mul-kritis'],
  });

  // ======================================================= sma11-barisan
  const BR = {
    sn(r, lv) {
      const a = r.int(-6, 12), b = r.nz(-5, 7), n = r.int(8, 30), p = r.int(2, 6), q = r.int(p + 3, 12), Up = a + (p - 1) * b, Uq = a + (q - 1) * b, ans = (n * (2 * a + (n - 1) * b)) / 2;
      return SD.num(r, { stem: 'Pada deret aritmetika, suku ke-' + p + ' adalah ' + Up + ' dan suku ke-' + q + ' adalah ' + Uq + '. Jumlah ' + n + ' suku pertamanya adalah ….', ans, allowNeg: true, wrong: [[(n * (a + b * (n - 1))) , 'Rumus: $S_n=\\frac n2(2a+(n-1)b)$; faktor $\\frac12$ terlupa.'], [(n * (a + a + n * b)) / 2, 'Beda dikalikan $(n-1)$, bukan $n$.'], [(n * (Up + Uq)) / 2, 'Jumlah memakai suku pertama dan terakhir, bukan sembarang dua suku.'], [(n * (2 * (a + b) + (n - 1) * b)) / 2, 'Suku pertama $a=U_1$; periksa dengan $U_p=a+(p-1)b$.'], [ans + n, 'Hitungan meleset.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. $b=\\frac{U_q-U_p}{q-p}=' + b + '$, $a=' + a + '$; $S_{' + n + '}=\\frac{' + n + '}2(2\\cdot' + a + '+' + (n - 1) + '\\cdot' + b + ')=' + ans + '$.', intuition: 'Deret aritmetika: $S_n=\\frac n2(a+U_n)=\\frac n2(2a+(n-1)b)$ — cara Gauss: pasangkan suku pertama dan terakhir; tiap pasangan berjumlah sama. Cari $b$ dan $a$ dari dua suku yang diketahui.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Rumus deret aritmetika butuh suku pertama $a$ dan beda $b$.',
  'Dari suku ke-' + p + ' ke suku ke-' + q + ' ada $' + q + '-' + p + '=' + (q - p) + '$ langkah beda.',
  'Selisih nilainya: $' + Uq + '-' + kr(Up) + '=' + (Uq - Up) + '$.',
  'Bedanya: $b=\\frac{' + (Uq - Up) + '}{' + (q - p) + '}=' + b + '$.',
  'Suku pertama: mundur ' + (p - 1) + ' langkah dari suku ke-' + p + ', jadi $a=' + Up + '-' + (p - 1) + '\\times' + kr(b) + '=' + a + '$.',
  'Rumus jumlah: $S_n=\\frac{n}{2}(2a+(n-1)b)$, dengan $n=' + n + '$.',
  'Hitung $2a=' + 2 * a + '$ dan $(n-1)b=' + (n - 1) + '\\times' + kr(b) + '=' + (n - 1) * b + '$.',
  'Jumlahkan: $' + 2 * a + '+' + kr((n - 1) * b) + '=' + (2 * a + (n - 1) * b) + '$.',
  'Kalikan dengan $n$ lalu bagi 2: $\\frac{' + n + '\\times' + kr(2 * a + (n - 1) * b) + '}{2}=' + ans + '$.']; })(), hints: ['Cari $b$ dari selisih dua suku.', 'Lalu $a$.'], plot: tb(['Besaran', 'Nilai'], [['a', a], ['b', b], ['n', n], ['S_n', ans]], 'Deret aritmetika'), check: () => { let s = 0; for (let k = 0; k < n; k++) s += a + k * b; return s; } });
    },
    geo(r, lv) {
      const a = r.pick([2, 3, 5, -3, 4, 1]), rr = r.pick([2, 3, -2, 0.5, 1 / 3]), n = r.int(4, 7), kind = r.pick(['un', 'sn']);
      if (kind === 'un') { const ans = a * Math.pow(rr, n - 1); if (!valid(ans)) return BR.geo(r, lv); return SD.num(r, { stem: 'Barisan geometri dengan suku pertama ' + a + ' dan rasio ' + ftn(rr) + '. Suku ke-' + n + ' adalah ….', ans, tex: ftn, allowNeg: true, wrong: [[a * Math.pow(rr, n), 'Pangkatnya $n-1$ (suku pertama tanpa pangkat), bukan $n$.'], [a + (n - 1) * rr, 'Itu rumus aritmetika; geometri memakai **perkalian**: $ar^{n-1}$.'], [Math.pow(a * rr, n - 1), 'Hanya $r$ yang dipangkatkan, $a$ tidak.'], [a * rr * (n - 1), 'Rasio dipangkatkan, bukan dikalikan dengan $(n-1)$.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. $U_n=ar^{n-1}=' + a + '\\cdot(' + ftn(rr) + ')^{' + (n - 1) + '}=' + ftn(ans) + '$.', intuition: 'Barisan geometri: tiap suku **dikali rasio $r$** yang sama. Setelah $n-1$ kali dikali: $U_n=ar^{n-1}$. Rasio negatif membuat tanda berselang-seling.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Suku ke-$n$ barisan geometri: $U_n=ar^{n-1}$. Artinya $a$ dikali $r$ sebanyak $n-1$ kali.',
  'Di sini pangkatnya $' + n + '-1=' + (n - 1) + '$.',
  'Kalikan $r=' + ftn(rr) + '$ sebanyak ' + (n - 1) + ' kali: $r^{' + (n - 1) + '}=' + ftn(Math.pow(rr, n - 1)) + '$.',
  'Kalikan dengan $a$: $' + kr(a) + '\\times(' + ftn(Math.pow(rr, n - 1)) + ')=' + ftn(ans) + '$.']; })(), hints: ['Berapa kali dikali rasio?', 'Pangkat $n-1$.'], plot: tb(['Suku', 'Nilai'], [1, 2, 3].map((k) => ['U' + k, fs(a * Math.pow(rr, k - 1))]), 'Tiga suku awal'), check: () => { let u = a; for (let k = 1; k < n; k++) u *= rr; return u; } }); }
      const a2 = r.pick([2, 3, 5, 1]), r2 = r.pick([2, 3]), n2 = r.int(4, 8), ans = (a2 * (Math.pow(r2, n2) - 1)) / (r2 - 1);
      return SD.num(r, { stem: 'Jumlah ' + n2 + ' suku pertama deret geometri $' + a2 + '+' + a2 * r2 + '+' + a2 * r2 * r2 + '+\\cdots$ adalah ….', ans, wrong: [[a2 * Math.pow(r2, n2 - 1), 'Itu suku ke-$n$, bukan jumlahnya.'], [(a2 * (Math.pow(r2, n2) - 1)) / r2, 'Penyebut rumus adalah $r-1$, bukan $r$.'], [(a2 * (Math.pow(r2, n2 - 1) - 1)) / (r2 - 1), 'Pangkat $r^n$ (bukan $r^{n-1}$) pada $S_n=\\frac{a(r^n-1)}{r-1}$.'], [a2 * n2 * r2, 'Itu bukan jumlah deret geometri; hitung dengan rumus $S_n$.'], [ans + a2, 'Hitungan meleset.']].filter((w) => w[0] !== ans), okWhy: 'Benar. $S_n=\\frac{a(r^n-1)}{r-1}=\\frac{' + a2 + '(' + Math.pow(r2, n2) + '-1)}{' + (r2 - 1) + '}=' + ans + '$.', intuition: 'Deret geometri: $S_n=a\\frac{r^n-1}{r-1}$ ($r\\ne1$). Alasannya: $S_n-rS_n=a-ar^n$ (hampir semua suku saling menghapus). Untuk $r>1$ pakai $\\frac{r^n-1}{r-1}$, untuk $r<1$ pakai $\\frac{1-r^n}{1-r}$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Suku pertama $a=' + a2 + '$. Rasio = suku kedua dibagi suku pertama: $\\frac{' + a2 * r2 + '}{' + a2 + '}=' + r2 + '$.',
  'Rumus jumlah: $S_n=\\frac{a(r^n-1)}{r-1}$, dengan $n=' + n2 + '$.',
  'Hitung pangkatnya: $' + r2 + '^{' + n2 + '}=' + Math.pow(r2, n2) + '$.',
  'Kurangi 1: $' + Math.pow(r2, n2) + '-1=' + (Math.pow(r2, n2) - 1) + '$.',
  'Kalikan $a$: $' + a2 + '\\times' + (Math.pow(r2, n2) - 1) + '=' + a2 * (Math.pow(r2, n2) - 1) + '$.',
  'Bagi $r-1=' + (r2 - 1) + '$: $\\frac{' + a2 * (Math.pow(r2, n2) - 1) + '}{' + (r2 - 1) + '}=' + ans + '$.']; })(), hints: ['$S_n=\\frac{a(r^n-1)}{r-1}$.', 'Rasio?'], plot: tb(['n', 'S_n'], [1, 2, 3].map((k) => [k, (a2 * (Math.pow(r2, k) - 1)) / (r2 - 1)]), 'Jumlah parsial'), check: () => { let s = 0, u = a2; for (let k = 0; k < n2; k++) { s += u; u *= r2; } return s; } });
    },
    takhingga(r, lv) {
      const kind = r.pick(['deret', 'pantul']);
      if (kind === 'deret') { const a = r.int(2, 12), num = r.pick([1, 2, 3]), den = r.pick([3, 4, 5, 6]), sg = r.pick([1, -1]); if (num >= den) return BR.takhingga(r, lv); const rr = sg * (num / den), ans = a / (1 - rr); if (!valid(ans)) return BR.takhingga(r, lv); return SD.num(r, { stem: 'Jumlah deret geometri tak hingga $' + a + '+' + ftn(a * rr) + '+' + ftn(a * rr * rr) + '+\\cdots$ adalah ….', ans, tex: ftn, wrong: [[a / (1 + rr), 'Penyebutnya $1-r$ (dengan tanda $r$ apa adanya), bukan $1+r$.'], [a * (1 - rr), 'Itu bukan rumus: $S_\\infty=\\frac{a}{1-r}$.'], [a / rr, 'Penyebutnya $1-r$, bukan $r$.'], [a * rr / (1 - rr), 'Pembilang adalah suku pertama $a$, bukan $ar$.'], [a, 'Itu suku pertama saja.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. $r=' + ftn(rr) + '$, $|r|<1$; $S_\\infty=\\frac{' + a + '}{1-(' + ftn(rr) + ')}=' + ftn(ans) + '$.', intuition: 'Jika $|r|<1$, suku makin kecil dan jumlah "mendekati" nilai tetap: $S_\\infty=\\frac a{1-r}$. Ini **limit** jumlah parsial $S_n=a\\frac{1-r^n}{1-r}$ saat $r^n\\to0$. Bila $|r|\\ge1$ deret **divergen**.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Rasio = suku kedua dibagi suku pertama: $r=' + ftn(rr) + '$.',
  'Ukuran rasionya kurang dari 1, jadi sukunya makin kecil dan jumlah tak hingganya ada.',
  'Rumusnya: $S_\\infty=\\frac{a}{1-r}$ dengan $a=' + a + '$.',
  'Hitung penyebut: $1-(' + ftn(rr) + ')=' + ftn(1 - rr) + '$.',
  'Bagi (kalikan dengan kebalikannya): $' + a + ':' + ftn(1 - rr) + '=' + ftn(ans) + '$.']; })(), hints: ['Cek $|r|<1$.', '$\\frac{a}{1-r}$.'], plot: tb(['n', 'S_n (≈)'], [1, 2, 3, 5, 10].map((k) => [k, v2((a * (1 - Math.pow(rr, k))) / (1 - rr))]), 'Menuju ' + fs(ans)), check: () => { let s = 0, u = a; for (let k = 0; k < 200; k++) { s += u; u *= rr; } return s; } }); }
      const H = r.pick([8, 10, 12, 20, 16]), p = r.pick([[1, 2], [2, 3], [3, 4], [3, 5]]), q = p[0] / p[1], ans = H * (1 + q) / (1 - q); if (!valid(ans)) return BR.takhingga(r, lv);
      return SD.num(r, { stem: 'Sebuah bola dijatuhkan dari ketinggian ' + H + ' m dan memantul kembali setinggi $\\frac{' + p[0] + '}{' + p[1] + '}$ dari tinggi sebelumnya, terus-menerus. Panjang seluruh lintasan bola sampai berhenti adalah … m.', ans, unit: 'm', wrong: [[H / (1 - q), 'Itu hanya menghitung turun; pantulan naik-turun menambah lintasan dua kali.'], [H * q / (1 - q), 'Itu jumlah tinggi pantulan saja.'], [H * (1 + 2 * q) / (1 - q), 'Rumus: $H+2\\cdot\\frac{Hq}{1-q}=H\\frac{1+q}{1-q}$.'], [H + 2 * H * q, 'Pantulan berlanjut tak hingga; jumlahkan deret geometri.'], [2 * H / (1 - q), 'Lintasan awal $H$ hanya turun satu kali (tidak naik).']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. $H+2\\cdot\\frac{Hq}{1-q}=' + H + '\\cdot\\frac{1+' + ftn(q) + '}{1-' + ftn(q) + '}=' + ftn(ans) + '$.', intuition: 'Soal pantulan: lintasan = jatuh pertama $H$ + (naik dan turun) untuk setiap pantulan. Pantulan membentuk deret geometri tak hingga dengan suku pertama $Hq$ dan rasio $q$; tiap pantulan dihitung **dua kali** (naik + turun).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const t1 = H * q, J = t1 / (1 - q);
  return ['Jatuh pertama hanya turun sekali: ' + H + ' m.',
  'Setiap pantulan **naik lalu turun**, jadi tingginya dihitung dua kali.',
  'Tinggi pantulan pertama: $' + H + '\\times\\frac{' + p[0] + '}{' + p[1] + '}=' + ftn(t1) + '$.',
  'Semua pantulan membentuk deret tak hingga dengan rasio $\\frac{' + p[0] + '}{' + p[1] + '}$: jumlahnya $\\frac{a}{1-r}$.',
  'Penyebutnya: $1-\\frac{' + p[0] + '}{' + p[1] + '}=' + ftn(1 - q) + '$.',
  'Jumlah tinggi pantulan: $' + ftn(t1) + ':' + ftn(1 - q) + '=' + ftn(J) + '$.',
  'Naik dan turun: $2\\times' + ftn(J) + '=' + ftn(2 * J) + '$.',
  'Tambah jatuh pertama: $' + H + '+' + ftn(2 * J) + '=' + ftn(ans) + '$.']; })(), hints: ['Setiap pantulan naik lalu turun.', 'Deret tak hingga.'], plot: tb(['Pantulan', 'Tinggi'], [1, 2, 3].map((k) => [k, fs(H * Math.pow(q, k))]), 'Tinggi pantulan'), check: () => { let s = H, h = H * q; for (let k = 0; k < 400; k++) { s += 2 * h; h *= q; } return s; } });
    },
    majemuk(r, lv) {
      const P = r.pick([1000000, 2000000, 5000000, 10000000, 4000000]), i = r.pick([10, 20, 5, 25]), n = r.int(2, 4), ans = P * Math.pow(1 + i / 100, n), simple = P * (1 + (i * n) / 100); if (!Number.isInteger(Math.round(ans * 100) / 100) && !ok2(ans)) return BR.majemuk(r, lv);
      return SD.num(r, { stem: 'Modal Rp' + id(P) + ' dibungakan majemuk ' + i + '% per tahun. Setelah ' + n + ' tahun, nilai modal menjadi Rp ….', ans: v2(ans), unit: 'Rp', wrong: [[v2(simple), 'Itu bunga **tunggal**; bunga majemuk berbunga lagi pada bunga sebelumnya: $P(1+i)^n$.'], [v2(P * Math.pow(i / 100, n)), 'Faktor pertumbuhan adalah $1+i$, bukan $i$.'], [v2(P * (1 + i / 100) * n), 'Dikali berulang (dipangkatkan), bukan dikali $n$.'], [v2(P * Math.pow(1 + i / 100, n - 1)), 'Pangkatnya $n$ (jumlah tahun), bukan $n-1$.'], [v2(P * Math.pow(1 + i / 100, n + 1)), 'Pangkatnya $n$ (jumlah tahun), bukan $n+1$.']].filter((w) => Math.abs(w[0] - v2(ans)) > 1e-9 && ok2(w[0])), okWhy: 'Benar. $M=P(1+i)^n=' + id(P) + '\\times(' + (1 + i / 100) + ')^{' + n + '}=' + id(v2(ans)) + '$.', intuition: 'Bunga majemuk = **barisan geometri**: tiap tahun modal dikali $(1+i)$. Setelah $n$ tahun: $M_n=P(1+i)^n$. Bandingkan dengan bunga tunggal yang aritmetika: $P(1+ni)$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const rows = []; let M = P;
  for (let t = 1; t <= n; t++) { const bg = M * i / 100; rows.push('Tahun ke-' + t + ': bunga $' + i + '\\%\\times' + id(v2(M)) + '=' + id(v2(bg)) + '$, modal jadi $' + id(v2(M)) + '+' + id(v2(bg)) + '=' + id(v2(M + bg)) + '$.'); M += bg; }
  return ['Bunga majemuk: tiap tahun bunga dihitung dari modal **terbaru**, bukan modal awal.', ...rows, 'Jadi modal akhirnya Rp' + id(v2(ans)) + '.']; })(), hints: ['Dikali $(1+i)$ tiap tahun.', 'Pangkat jumlah tahun.'], plot: tb(['Tahun', 'Modal'], [0, 1, 2].map((k) => [k, id(v2(P * Math.pow(1 + i / 100, k)))]), 'Pertumbuhan'), check: () => { let m = P; for (let k = 0; k < n; k++) m *= 1 + i / 100; return m; } });
    },
    sisip(r, lv) {
      const a = r.int(2, 10), b0 = r.int(2, 6), k = r.int(2, 5), c = a + (k + 1) * b0, ask = r.pick(['beda', 'jumlah']);
      const bnew = b0, newSum = ((k + 2) * (a + c)) / 2;
      return SD.num(r, { stem: 'Di antara bilangan ' + a + ' dan ' + c + ' disisipkan ' + k + ' bilangan sehingga membentuk barisan aritmetika. ' + (ask === 'beda' ? 'Beda barisan baru adalah ….' : 'Jumlah seluruh suku barisan baru adalah ….'), ans: ask === 'beda' ? bnew : newSum, wrong: ask === 'beda' ? [[(c - a) / k, 'Banyak selisih antar suku adalah $k+1$ (bukan $k$): $b=\\frac{c-a}{k+1}$.'], [(c - a) / (k + 2), 'Setelah sisipan ada $k+2$ suku tetapi hanya $k+1$ selisih.'], [c - a, 'Itu selisih ujung; bagi dengan banyak selisih.'], [(c + a) / (k + 1), 'Beda adalah selisih, bukan jumlah.']].filter((w) => w[0] !== bnew) : [[((k + 1) * (a + c)) / 2, 'Banyak suku baru adalah $k+2$ (dua ujung + $k$ sisipan).'], [((k + 3) * (a + c)) / 2, 'Banyak suku baru adalah $k+2$.'], [(k * (a + c)) / 2, 'Dua bilangan ujung juga dihitung.'], [c * (k + 2), 'Gunakan $S=\\frac n2(a+U_n)$.']].filter((w) => w[0] !== newSum), okWhy: ask === 'beda' ? 'Benar. $b=\\frac{' + c + '-' + a + '}{' + k + '+1}=' + bnew + '$.' : 'Benar. $n=' + (k + 2) + '$; $S=\\frac{' + (k + 2) + '}2(' + a + '+' + c + ')=' + newSum + '$.', intuition: 'Menyisipkan $k$ suku di antara $a$ dan $c$ membuat ada $k+1$ **selisih** yang sama: $b=\\frac{c-a}{k+1}$. Banyak suku baru: $k+2$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Menyisipkan ' + k + ' bilangan di antara dua bilangan membuat ada $' + k + '+1=' + (k + 1) + '$ lompatan.',
  'Total kenaikannya: $' + c + '-' + a + '=' + (c - a) + '$.',
  'Beda baru: $\\frac{' + (c - a) + '}{' + (k + 1) + '}=' + bnew + '$.',
  ...(ask === 'beda' ? [] : ['Banyak suku sekarang: 2 bilangan asli ditambah ' + k + ' sisipan, yaitu ' + (k + 2) + '.',
    'Rumus jumlah: $\\frac{n}{2}(\\text{suku awal}+\\text{suku akhir})$.',
    'Jumlahkan ujungnya: $' + a + '+' + c + '=' + (a + c) + '$.',
    'Hitung: $\\frac{' + (k + 2) + '\\times' + (a + c) + '}{2}=' + newSum + '$.'])]; })(), hints: ['Hitung banyak selisih.', 'Banyak suku baru $k+2$.'], plot: tb(['Besaran', 'Nilai'], [['suku awal', a], ['suku akhir', c], ['sisipan', k], ['beda', bnew]], 'Sisipan'), check: () => { let s = 0; for (let j = 0; j < k + 2; j++) s += a + j * ((c - a) / (k + 1)); return ask === 'beda' ? (c - a) / (k + 1) : s; } });
    },
  };
  SD.topic({ id: 'sma11-barisan', cls: 11, title: 'Barisan dan deret lanjutan', blurb: 'Deret aritmetika dan geometri, deret geometri tak hingga, sisipan, bunga majemuk', prereq: true,
    gen: (r, lv) => BR[r.pick(lv === 1 ? ['sn', 'geo', 'majemuk', 'sisip'] : ['sn', 'geo', 'takhingga', 'majemuk', 'sisip', 'takhingga'])](r, lv) });
  SD.materi('sma11-barisan', {
    intuisi: R`**Barisan** adalah daftar bilangan berurutan; **deret** adalah jumlahnya. Dua pola utama: **aritmetika** (ditambah beda $b$ yang tetap) dan **geometri** (dikali rasio $r$ yang tetap). Jumlah aritmetika memakai trik Gauss (pasangkan ujung-ujung). Jumlah geometri $S_n=a\frac{r^n-1}{r-1}$. Bila $|r|<1$, suku-suku mengecil dan jumlah tak hingga **konvergen** ke $\frac a{1-r}$ — inilah perkenalan pertama pada **limit** dan **kekonvergenan**.`,
    konteks: R`Dipakai pada tabungan dan cicilan (bunga majemuk), peluruhan dan pertumbuhan populasi, fraktal, dan analisis algoritma. **Prasyarat kalkulus**: **barisan dan deret tak hingga** (uji konvergensi, deret geometri sebagai contoh dasar), deret Taylor $e^x=\sum\frac{x^n}{n!}$, jumlah Riemann sebagai deret, dan limit $\left(1+\frac1n\right)^n\to e$ dari bunga majemuk kontinu.`,
    rumus: [
      [R`U_n=a+(n-1)b,\quad S_n=\frac n2(2a+(n-1)b)=\frac n2(a+U_n)`, R`Aritmetika; $b$ beda, $a=U_1$.`],
      [R`U_n=ar^{n-1},\quad S_n=\frac{a(r^n-1)}{r-1}=\frac{a(1-r^n)}{1-r}`, R`Geometri; $r\ne1$.`],
      [R`S_\infty=\frac{a}{1-r},\qquad |r|<1`, R`Jika $|r|\ge1$ deret divergen.`],
      [R`b'=\frac{c-a}{k+1}`, R`Sisipan $k$ suku di antara $a$ dan $c$ (aritmetika).`],
      [R`M_n=P(1+i)^n\ (\text{majemuk}),\qquad M_n=P(1+ni)\ (\text{tunggal})`, R`$i$ suku bunga per periode, $n$ banyak periode.`],
      [R`U_n=S_n-S_{n-1}\ (n\ge2),\qquad U_1=S_1`, R`Hubungan suku dan jumlah.`],
    ],
    contoh: [
      { judul: 'Aritmetika dan geometri (pemanasan)', soal: R`Deret aritmetika: $U_3=11$, $U_7=27$. Hitung $S_{10}$. Lalu hitung $S_\infty$ untuk $12+6+3+\cdots$.`,
        grafik: SD.fig(tb(['n', 'Un', 'Sn'], [[1, 3, 3], [2, 7, 10], [3, 11, 21], [4, 15, 36]], 'Awal deret aritmetika'), R`Beda 4, suku pertama 3.`),
        langkah: [
          [R`b=\frac{27-11}{7-3}=4`, 'Selisih dua suku dibagi selisih nomor suku.'],
          [R`a=U_3-2b=11-8=3`, 'Dari rumus suku ke-3: $U_3=a+2b$.'],
          [R`S_{10}=\tfrac{10}2(2\cdot3+9\cdot4)=5\cdot42=210`, 'Rumus jumlah aritmetika.'],
          [R`r=\tfrac12,\quad S_\infty=\frac{12}{1-\frac12}=24`, 'Deret geometri dengan $|r|<1$.'],
          [R`12+6+3+1{,}5+0{,}75+\cdots\to24`, 'Cek: jumlah parsial 12, 18, 21, 22,5, 23,25 … mendekati 24.'],
        ], hasil: R`$S_{10}=210$; $S_\infty=24$.`, cek: () => { let s = 0; for (let k = 0; k < 10; k++) s += 3 + 4 * k; let g = 0, u = 12; for (let k = 0; k < 100; k++) { g += u; u /= 2; } return s === 210 && Math.abs(g - 24) < 1e-9; } },
      { judul: 'Bunga majemuk dan bola memantul (jebakan ujian)', soal: R`Modal Rp2.000.000 dibungakan 10% majemuk per tahun selama 3 tahun. Bandingkan dengan bunga tunggal. Lalu: bola jatuh dari 10 m, memantul $\frac34$ tinggi sebelumnya; berapa total lintasan?`,
        grafik: SD.fig(tb(['Tahun', 'Majemuk', 'Tunggal'], [[1, '2.200.000', '2.200.000'], [2, '2.420.000', '2.400.000'], [3, '2.662.000', '2.600.000']], 'Perbandingan'), R`Majemuk makin menjauh dari tunggal.`),
        langkah: [
          [R`M_3=2.000.000\times1{,}1^3=2.662.000`, 'Dikalikan $1{,}1$ tiga kali.'],
          [R`M_3^{\text{tunggal}}=2.000.000(1+3\cdot0{,}1)=2.600.000`, 'Bunga tunggal hanya pada modal awal.'],
          [R`\text{selisih}=62.000`, 'Itu bunga atas bunga.'],
          [R`10+2\cdot\frac{10\cdot\frac34}{1-\frac34}=10+2\cdot30=70`, 'Jatuh pertama 10; tiap pantulan naik-turun (dua kali) dengan deret tak hingga rasio $\\frac34$.'],
        ], hasil: R`Majemuk Rp2.662.000 (tunggal Rp2.600.000); lintasan 70 m.`, cek: () => Math.abs(2000000 * 1.1 ** 3 - 2662000) < 1e-6 && 2000000 * 1.3 === 2600000 && Math.abs(10 + 2 * (7.5 / 0.25) - 70) < 1e-9 },
    ],
    jebakan: [
      [R`Memakai $r^{n}$ pada suku ke-$n$.`, R`$U_n=ar^{n-1}$ (suku pertama tanpa pangkat).`],
      [R`$S_\infty$ ada untuk setiap deret geometri.`, R`Hanya bila $|r|<1$.`],
      [R`Menyisipkan $k$ suku → beda $\frac{c-a}{k}$.`, R`Ada $k+1$ selisih: $\frac{c-a}{k+1}$.`],
      [R`Bunga majemuk dihitung seperti tunggal.`, R`Majemuk berbunga pada bunga: pangkat, bukan kali.`],
      [R`Lintasan bola pantul hanya menjumlahkan tinggi pantulan.`, R`Tiap pantulan naik **dan** turun; jatuh pertama dihitung sekali.`],
    ],
    pra: ['smp8-pola', 'sma10-eksplog', 'sma11-induksi'], lanjut: ['der-barisan', 'der-geometri', 'der-rasio'],
  });

  // ======================================================= sma11-trigan
  const SQ = [[(Math.sqrt(6) + Math.sqrt(2)) / 4, '\\frac{\\sqrt6+\\sqrt2}{4}'], [(Math.sqrt(6) - Math.sqrt(2)) / 4, '\\frac{\\sqrt6-\\sqrt2}{4}'], [2 + Math.sqrt(3), '2+\\sqrt3'], [2 - Math.sqrt(3), '2-\\sqrt3']];
  const sqTex = (v) => { for (const [x, t] of SQ) { if (Math.abs(Math.abs(v) - x) < 1e-9) return (v < -1e-12 ? '-' : '') + t; } return null; };
  const TA = {
    jumlah(r, lv) {
      const cases = [['\\sin75^\\circ', Math.sin((75 * Math.PI) / 180), '\\sin(45^\\circ+30^\\circ)'], ['\\cos75^\\circ', Math.cos((75 * Math.PI) / 180), '\\cos(45^\\circ+30^\\circ)'], ['\\sin15^\\circ', Math.sin((15 * Math.PI) / 180), '\\sin(45^\\circ-30^\\circ)'], ['\\cos15^\\circ', Math.cos((15 * Math.PI) / 180), '\\cos(45^\\circ-30^\\circ)'], ['\\tan75^\\circ', Math.tan((75 * Math.PI) / 180), '\\tan(45^\\circ+30^\\circ)'], ['\\tan15^\\circ', Math.tan((15 * Math.PI) / 180), '\\tan(45^\\circ-30^\\circ)'], ['\\sin105^\\circ', Math.sin((105 * Math.PI) / 180), '\\sin(60^\\circ+45^\\circ)'], ['\\cos105^\\circ', Math.cos((105 * Math.PI) / 180), '\\cos(60^\\circ+45^\\circ)']], [nm, v, form] = r.pick(cases), ok = sqTex(v); if (!ok) return TA.jumlah(r, lv);
      const bad = uniqP(r.shuffle(SQ.flatMap(([x, t]) => [[t, 'Nilai ini milik fungsi/sudut lain; ikuti rumus $' + form + '$ langkah demi langkah.'], ['-' + t, 'Periksa kuadran dan rumus: tanda hasil dihitung dari rumus jumlah/selisih.']])), ok).slice(0, 4);
      return SM.mcx(r, { stem: 'Nilai $' + nm + '$ adalah ….', ok: [ok, 'Benar. Gunakan $' + form + '$ dengan rumus jumlah/selisih sudut → $' + ok + '$.'], bad, intuition: 'Rumus jumlah dan selisih sudut: $\\sin(A\\pm B)=\\sin A\\cos B\\pm\\cos A\\sin B$, $\\cos(A\\pm B)=\\cos A\\cos B\\mp\\sin A\\sin B$, $\\tan(A\\pm B)=\\frac{\\tan A\\pm\\tan B}{1\\mp\\tan A\\tan B}$. Pecah sudut yang tak istimewa menjadi jumlah/selisih sudut istimewa. **Catatan tanda $\\mp$ pada cos!**', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const m = form.match(/\\(sin|cos|tan)\((\d+)\^\\circ([+-])(\d+)/), f = m[1], A = +m[2], sg = m[3], B = +m[4];
  const V = { sin: { 30: '\\frac12', 45: '\\frac{\\sqrt2}2', 60: '\\frac{\\sqrt3}2' }, cos: { 30: '\\frac{\\sqrt3}2', 45: '\\frac{\\sqrt2}2', 60: '\\frac12' }, tan: { 30: '\\frac{\\sqrt3}3', 45: '1', 60: '\\sqrt3' } };
  const lw = sg === '+' ? '-' : '+', sa = V.sin[A], ca = V.cos[A], sb = V.sin[B], cb = V.cos[B];
  const head = 'Sudut ' + (sg === '+' ? (A + B) : (A - B)) + '° bukan sudut istimewa, tapi bisa dipecah: $' + form + '$.';
  if (f === 'tan') return [head,
    'Rumusnya: $\\tan(A' + sg + 'B)=\\frac{\\tan A' + sg + '\\tan B}{1' + lw + '\\tan A\\tan B}$.',
    'Nilai istimewa: $\\tan' + A + '^\\circ=' + V.tan[A] + '$ dan $\\tan' + B + '^\\circ=' + V.tan[B] + '$.',
    'Masukkan: $\\frac{' + V.tan[A] + sg + V.tan[B] + '}{1' + lw + V.tan[A] + '\\times' + V.tan[B] + '}$.',
    'Kalikan atas dan bawah dengan 3: $\\frac{3' + sg + '\\sqrt3}{3' + lw + '\\sqrt3}$.',
    'Hilangkan akar di penyebut (kali sekawannya): hasilnya $' + ok + '$.'];
  const R2 = f === 'sin' ? [[sa, cb, ca, sb], 'sin A\\cos B' + sg + '\\cos A\\sin B', sg] : [[ca, cb, sa, sb], 'cos A\\cos B' + lw + '\\sin A\\sin B', lw];
  const [t, rum, op] = R2;
  return [head,
    'Rumusnya: $\\' + f + '(A' + sg + 'B)=\\' + rum + '$.',
    'Nilai istimewa untuk $A=' + A + '^\\circ$: $\\sin=' + sa + '$, $\\cos=' + ca + '$.',
    'Untuk $B=' + B + '^\\circ$: $\\sin=' + sb + '$, $\\cos=' + cb + '$.',
    'Masukkan: $' + t[0] + '\\times' + t[1] + op + t[2] + '\\times' + t[3] + '$.',
    'Kalikan pecahannya (atas kali atas, bawah kali bawah) lalu satukan dengan penyebut 4: hasilnya $' + ok + '$.']; })(), hints: ['Pecah ke 30°, 45°, 60°.', 'Rumus cos berlawanan tanda.'], plot: tb(['Rumus', 'Bentuk'], [['sin(A±B)', 'sinA cosB ± cosA sinB'], ['cos(A±B)', 'cosA cosB ∓ sinA sinB']], 'Jumlah/selisih'), check: () => Math.abs(sqTex(v) === ok ? 0 : 1) < 1e-9 });
    },
    rangkap(r, lv) {
      const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), given = r.pick(['sin', 'cos']), ask = r.pick(['sin2', 'cos2', 'tan2']), s = p / h, c = q / h, sa = given === 'sin' ? p / h : q / h, ca = given === 'sin' ? q / h : p / h, S = given === 'sin' ? sa : ca;
      const sinA = given === 'sin' ? sa : Math.sqrt(1 - sa * sa), cosA = given === 'cos' ? sa : Math.sqrt(1 - sa * sa), ans = ask === 'sin2' ? 2 * sinA * cosA : ask === 'cos2' ? cosA * cosA - sinA * sinA : (2 * sinA * cosA) / (cosA * cosA - sinA * sinA); if (!valid(ans)) return TA.rangkap(r, lv);
      const nm = { sin2: '\\sin2\\alpha', cos2: '\\cos2\\alpha', tan2: '\\tan2\\alpha' }[ask];
      return SD.num(r, { stem: 'Sudut $\\alpha$ lancip dengan $\\' + given + '\\alpha=' + ftn(given === 'sin' ? sinA : cosA) + '$. Nilai $' + nm + '$ adalah ….', ans, tex: ftn, allowNeg: true, wrong: [[ask === 'sin2' ? 2 * sinA : ask === 'cos2' ? 2 * cosA : 2 * sinA / cosA, 'Sudut rangkap bukan mengalikan hasil dengan 2: $\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha$ dst.'], [ask === 'cos2' ? cosA * cosA + sinA * sinA : sinA * sinA - cosA * cosA, ask === 'cos2' ? '$\\cos2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha$ (dikurangi), bukan dijumlah (itu 1).' : 'Urutan pengurangan terbalik pada $\\cos^2-\\sin^2$.'], [ask === 'sin2' ? sinA * cosA : ask === 'cos2' ? 1 - sinA * sinA : sinA * cosA / (cosA * cosA - sinA * sinA), 'Faktor 2 pada $2\\sin\\alpha\\cos\\alpha$ terlupa atau rumus tertukar.'], [-ans, 'Tanda terbalik; $\\alpha$ lancip memberi $\\sin2\\alpha>0$.'], [ask === 'tan2' ? 2 * (sinA / cosA) : ans + 0.1, 'Rumus $\\tan2\\alpha=\\frac{2\\tan\\alpha}{1-\\tan^2\\alpha}$ (ada penyebut).']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-9), okWhy: 'Benar. $\\sin\\alpha=' + ftn(sinA) + ',\\ \\cos\\alpha=' + ftn(cosA) + '$ → ' + (ask === 'sin2' ? '$2\\sin\\alpha\\cos\\alpha$' : ask === 'cos2' ? '$\\cos^2\\alpha-\\sin^2\\alpha$' : '$\\frac{\\sin2\\alpha}{\\cos2\\alpha}$') + ' $=' + ftn(ans) + '$.', intuition: 'Sudut rangkap dari rumus jumlah dengan $A=B=\\alpha$: $\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha$; $\\cos2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha=2\\cos^2\\alpha-1=1-2\\sin^2\\alpha$; $\\tan2\\alpha=\\frac{2\\tan\\alpha}{1-\\tan^2\\alpha}$. Cari dulu $\\sin\\alpha$ dan $\\cos\\alpha$ dari segitiga.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const s = ftn(sinA), c = ftn(cosA), known = given === 'sin' ? sinA : cosA, oth = given === 'sin' ? cosA : sinA, nmo = given === 'sin' ? 'cos' : 'sin';
  const awal = ['Cari dulu $\\' + nmo + '\\alpha$ memakai $\\sin^2\\alpha+\\cos^2\\alpha=1$.',
    '$\\' + nmo + '^2\\alpha=1-(' + ftn(known) + ')^2=' + ftn(1 - known * known) + '$.',
    'Akarkan (sudut lancip, jadi positif): $\\' + nmo + '\\alpha=' + ftn(oth) + '$.'];
  if (ask === 'sin2') return [...awal, 'Rumus sudut rangkap: $\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha$.', 'Kalikan dulu: $' + s + '\\times' + c + '=' + ftn(sinA * cosA) + '$.', 'Kali 2: $2\\times' + ftn(sinA * cosA) + '=' + ftn(ans) + '$.'];
  const kd = ['Kuadratkan: $\\cos^2\\alpha=' + ftn(cosA * cosA) + '$ dan $\\sin^2\\alpha=' + ftn(sinA * sinA) + '$.'];
  if (ask === 'cos2') return [...awal, 'Rumus sudut rangkap: $\\cos2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha$.', ...kd, 'Kurangkan: $' + ftn(cosA * cosA) + '-' + ftn(sinA * sinA) + '=' + ftn(ans) + '$.'];
  return [...awal, '$\\tan2\\alpha$ sama dengan $\\sin2\\alpha$ dibagi $\\cos2\\alpha$.', '$\\sin2\\alpha=2\\times' + s + '\\times' + c + '=' + ftn(2 * sinA * cosA) + '$.', ...kd, '$\\cos2\\alpha=' + ftn(cosA * cosA) + '-' + ftn(sinA * sinA) + '=' + ftn(cosA * cosA - sinA * sinA) + '$.', 'Bagi: $' + ftn(2 * sinA * cosA) + ':(' + ftn(cosA * cosA - sinA * sinA) + ')=' + ftn(ans) + '$.']; })(), hints: ['Lengkapi sin dan cos.', 'Rumus sudut rangkap.'], plot: tb(['Rumus', 'Bentuk'], [['sin 2α', '2 sinα cosα'], ['cos 2α', 'cos²α − sin²α'], ['tan 2α', '2tanα/(1−tan²α)']], 'Sudut rangkap'), check: () => { const al = Math.asin(sinA); return ask === 'sin2' ? Math.sin(2 * al) : ask === 'cos2' ? Math.cos(2 * al) : Math.tan(2 * al); } });
    },
    persamaan(r, lv) {
      const fn = r.pick(['sin', 'cos', 'tan']), f = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[fn], vals = { sin: [[0.5, '\\frac12'], [Math.SQRT2 / 2, '\\frac{\\sqrt2}2'], [Math.sqrt(3) / 2, '\\frac{\\sqrt3}2'], [-0.5, '-\\frac12']], cos: [[0.5, '\\frac12'], [-0.5, '-\\frac12'], [Math.SQRT2 / 2, '\\frac{\\sqrt2}2'], [-Math.sqrt(3) / 2, '-\\frac{\\sqrt3}2']], tan: [[1, '1'], [-1, '-1'], [Math.sqrt(3), '\\sqrt3'], [Math.sqrt(3) / 3, '\\frac{\\sqrt3}3']] }[fn], [v, vt] = r.pick(vals), mult = lv === 1 ? 1 : r.pick([1, 1, 2]);
      const sols = []; for (let x = 0; x < 360; x += 0.5) { const arg = mult * x, y = f((arg * Math.PI) / 180); if (Math.abs(Math.cos((arg * Math.PI) / 180)) < 1e-9 && fn === 'tan') continue; if (Math.abs(y - v) < 1e-9) sols.push(x); } const ans = sols.reduce((s, t) => s + t, 0); if (!sols.length) return TA.persamaan(r, lv);
      const argT = mult === 1 ? 'x' : '2x';
      return SD.num(r, { stem: 'Jumlah semua penyelesaian $\\' + fn + '\\,' + argT + '=' + vt + '$ pada interval $0^\\circ\\le x<360^\\circ$ adalah …°.', ans, unit: '°', wrong: [[sols[0], 'Itu hanya satu penyelesaian; persamaan trigonometri biasanya punya beberapa penyelesaian pada satu putaran.'], [sols.length > 1 ? ans - sols[sols.length - 1] : ans + 180, 'Ada penyelesaian lain yang terlewat (kuadran lain).'], [ans + 360, 'Hanya penyelesaian pada $0\\le x<360$ yang dijumlahkan.'], [sols.length * 180, 'Itu bukan jumlah penyelesaian; jumlahkan nilai $x$-nya.'], [sols.length > 1 ? ans - 180 : ans + 90, 'Hitungan meleset; daftarkan semua penyelesaian per kuadran.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. Penyelesaian: ' + sols.join('°, ') + '° ; jumlahnya ' + ans + '°.', intuition: 'Selesaikan dengan sudut acuan: cari kuadran tempat nilai itu muncul (sin: I & II; cos: I & IV; tan: I & III, untuk nilai positif; kuadran lain untuk negatif). Untuk argumen $2x$, cari $2x$ pada $0^\\circ\\le2x<720^\\circ$ (dua putaran) lalu bagi 2.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const per = fn === 'tan' ? 180 : 360, inv = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[fn], al = Math.round(inv(Math.abs(v)) * 180 / Math.PI), base = [...new Set(sols.map((x) => (mult * x) % 360))].sort((x, y) => x - y);
  const Q = { sin: v > 0 ? 'I dan II' : 'III dan IV', cos: v > 0 ? 'I dan IV' : 'II dan III', tan: v > 0 ? 'I dan III' : 'II dan IV' }[fn];
  return ['Sudut acuan (abaikan tanda): $\\' + fn + al + '^\\circ=' + vt.replace('-', '') + '$.',
    'Nilainya ' + (v > 0 ? '**positif**' : '**negatif**') + ', dan $\\' + fn + '$ bernilai begitu di kuadran ' + Q + '.',
    'Jadi dalam satu putaran, $' + argT + '$ bisa bernilai: ' + base.map((x) => x + '°').join(', ') + '.',
    ...(mult === 2 ? ['Karena $x$ dari 0° sampai kurang dari 360°, maka $2x$ sampai kurang dari 720°. Jadi ada putaran kedua: ' + base.map((x) => '$' + x + '+360=' + (x + 360) + '$').join(', ') + '.',
      'Bagi semuanya dengan 2 supaya dapat $x$.'] : []),
    'Semua penyelesaian: ' + sols.map((x) => x + '°').join(', ') + '.',
    'Jumlahkan: $' + sols.join('+') + '=' + ans + '$.']; })(), hints: ['Kuadran mana?', 'Argumen $2x$: dua putaran.'], plot: tb(['Fungsi', 'Kuadran positif'], [['sin', 'I, II'], ['cos', 'I, IV'], ['tan', 'I, III']], 'Kuadran'), check: () => { let s = 0; for (let x = 0; x < 360; x += 0.5) { const arg = (mult * x * Math.PI) / 180; if (fn === 'tan' && Math.abs(Math.cos(arg)) < 1e-9) continue; if (Math.abs(f(arg) - v) < 1e-9) s += x; } return s; } });
    },
  };
  SD.topic({ id: 'sma11-trigan', cls: 11, title: 'Trigonometri analitik', blurb: 'Rumus jumlah dan selisih sudut, sudut rangkap, persamaan trigonometri', prereq: true,
    gen: (r, lv) => TA[r.pick(lv === 1 ? ['jumlah', 'rangkap', 'persamaan'] : ['jumlah', 'rangkap', 'persamaan', 'persamaan'])](r, lv) });
  SD.materi('sma11-trigan', {
    intuisi: R`Trigonometri tidak **linear**: $\sin(A+B)\ne\sin A+\sin B$. Rumus yang benar muncul dari **rotasi**: memutar titik $(\cos B,\sin B)$ sebesar $A$ menghasilkan $(\cos(A+B),\sin(A+B))$, sehingga $\sin(A+B)=\sin A\cos B+\cos A\sin B$ dan $\cos(A+B)=\cos A\cos B-\sin A\sin B$. Dari sini sudut rangkap ($A=B$), sudut pertengahan, dan penyelesaian persamaan (dengan sudut acuan dan kuadran) mengikuti.`,
    konteks: R`Dipakai pada analisis gelombang dan sinyal (superposisi), teknik rotasi pada grafika, serta fisika osilasi. **Prasyarat kalkulus**: **turunan $\sin x$** dibuktikan dari rumus $\sin(x+h)$; identitas $\cos2x=1-2\sin^2x$ dipakai pada integral $\int\sin^2x\,dx$ dan substitusi trigonometri; limit $\lim\frac{\sin x}x=1$ dan integral Fourier bersandar pada bab ini.`,
    rumus: [
      [R`\sin(A\pm B)=\sin A\cos B\pm\cos A\sin B`, R`Tanda sama dengan operasi.`],
      [R`\cos(A\pm B)=\cos A\cos B\mp\sin A\sin B`, R`Tanda **berlawanan** dengan operasi.`],
      [R`\tan(A\pm B)=\frac{\tan A\pm\tan B}{1\mp\tan A\tan B}`, R`Syarat penyebut $\ne0$ dan $\tan$ terdefinisi.`],
      [R`\sin2\alpha=2\sin\alpha\cos\alpha,\ \ \cos2\alpha=\cos^2\alpha-\sin^2\alpha=2\cos^2\alpha-1=1-2\sin^2\alpha`, R`Sudut rangkap.`],
      [R`\sin^2\tfrac\alpha2=\frac{1-\cos\alpha}2,\quad \cos^2\tfrac\alpha2=\frac{1+\cos\alpha}2`, R`Sudut pertengahan (tanda akar sesuai kuadran $\frac\alpha2$).`],
      [R`\sin x=\sin\alpha\Rightarrow x=\alpha+360^\circ k\ \text{atau}\ 180^\circ-\alpha+360^\circ k`, R`$\cos x=\cos\alpha\Rightarrow x=\pm\alpha+360^\circ k$; $\tan x=\tan\alpha\Rightarrow x=\alpha+180^\circ k$.`],
    ],
    contoh: [
      { judul: 'Sudut jumlah dan rangkap (pemanasan)', soal: R`Hitung $\sin75^\circ$ dan, jika $\sin\alpha=\frac35$ ($\alpha$ lancip), tentukan $\sin2\alpha$ dan $\cos2\alpha$.`,
        grafik: SD.fig(tb(['Sudut', 'sin', 'cos'], [['30°', '1/2', '√3/2'], ['45°', '√2/2', '√2/2']], 'Bahan sudut istimewa'), R`$75^\circ=45^\circ+30^\circ$.`),
        langkah: [
          [R`\sin75^\circ=\sin45^\circ\cos30^\circ+\cos45^\circ\sin30^\circ`, 'Pecah $75^\\circ=45^\\circ+30^\\circ$.'],
          [R`=\frac{\sqrt2}2\cdot\frac{\sqrt3}2+\frac{\sqrt2}2\cdot\frac12=\frac{\sqrt6+\sqrt2}4`, 'Substitusi nilai istimewa.'],
          [R`\cos\alpha=\tfrac45,\quad \sin2\alpha=2\cdot\tfrac35\cdot\tfrac45=\tfrac{24}{25}`, 'Dari segitiga 3-4-5.'],
          [R`\cos2\alpha=\tfrac{16}{25}-\tfrac9{25}=\tfrac7{25}`, 'Cek: $\\left(\\frac{24}{25}\\right)^2+\\left(\\frac7{25}\\right)^2=1$ ✓.'],
        ], hasil: R`$\frac{\sqrt6+\sqrt2}4$; $\sin2\alpha=\frac{24}{25}$; $\cos2\alpha=\frac7{25}$.`, cek: () => Math.abs(Math.sin((75 * Math.PI) / 180) - (Math.sqrt(6) + Math.sqrt(2)) / 4) < 1e-12 && Math.abs((24 / 25) ** 2 + (7 / 25) ** 2 - 1) < 1e-12 },
      { judul: 'Persamaan trigonometri (jebakan ujian)', soal: R`Selesaikan $2\sin x=1$ dan $\cos2x=\frac12$ untuk $0^\circ\le x<360^\circ$.`,
        grafik: SD.fig(Fig.plane({ xmin: 0, xmax: 360, ymin: -1.5, ymax: 1.5, free: true, xstep: 90, ystep: 0.5, items: [{ t: 'fn', f: (x) => Math.sin((x * Math.PI) / 180), c: 'ln1' }, { t: 'h', y: 0.5, c: 'dash', dash: true }, { t: 'pt', x: 30, y: 0.5 }, { t: 'pt', x: 150, y: 0.5 }] }), R`$\sin x=\frac12$ di $x=30^\circ$ dan $150^\circ$.`),
        langkah: [
          [R`\sin x=\tfrac12\Rightarrow x=30^\circ\ \text{atau}\ x=180^\circ-30^\circ=150^\circ`, 'Sin positif di kuadran I dan II.'],
          [R`2x=60^\circ+360^\circ k\ \text{atau}\ 2x=-60^\circ+360^\circ k`, 'Cos: $\\pm$ sudut acuan; argumen $2x$.'],
          [R`x=30^\circ,\ 210^\circ\ \text{atau}\ x=150^\circ,\ 330^\circ`, 'Ambil $k=0,1$ agar $0\\le x<360$.'],
          [R`\cos(60^\circ)=\cos(420^\circ)=\cos(300^\circ)=\cos(660^\circ)=\tfrac12`, 'Cek: $2x=60,420,300,660$ semuanya cos $\\frac12$ ✓. Total ada **empat** penyelesaian.'],
        ], hasil: R`$x=30^\circ,150^\circ$; dan $x=30^\circ,150^\circ,210^\circ,330^\circ$.`, cek: () => { const c = (d) => Math.cos((d * Math.PI) / 180); return [60, 420, 300, 660].every((d) => Math.abs(c(d) - 0.5) < 1e-12); } },
    ],
    jebakan: [
      [R`$\sin(A+B)=\sin A+\sin B$.`, R`$\sin(A+B)=\sin A\cos B+\cos A\sin B$.`],
      [R`$\cos(A+B)=\cos A\cos B+\sin A\sin B$.`, R`Tanda cos berlawanan: $\cos A\cos B-\sin A\sin B$.`],
      [R`$\sin2\alpha=2\sin\alpha$.`, R`$\sin2\alpha=2\sin\alpha\cos\alpha$.`],
      [R`Menyelesaikan $\cos2x=\frac12$ hanya satu putaran untuk $2x$.`, R`Karena $0\le x<360$, $2x$ menempuh dua putaran.`],
      [R`Hanya satu penyelesaian untuk $\sin x=\frac12$.`, R`Ada dua per putaran: $30^\circ$ dan $150^\circ$.`],
    ],
    pra: ['sma10-trigon', 'smp9-transformasi', 'sma10-fungsi'], lanjut: ['sma12-kalkulus', 'lim-trig', 'tur-trig'],
  });
})();

;
