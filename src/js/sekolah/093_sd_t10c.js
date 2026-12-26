/* sd_t10c.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const v2 = (x) => Math.round(x * 100) / 100, ok2 = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const vt = (v) => '\\begin{pmatrix}' + v.join('\\\\') + '\\end{pmatrix}', vb = (v) => '(' + v.join(',') + ')';
  const NR = [[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [4, 4, 7, 9], [3, 4, 12, 13], [1, 4, 8, 9], [6, 6, 7, 11], [2, 10, 11, 15]];
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), uniq = (arr, ok) => { const seen = new Set([ok]), out = []; for (const p of arr) { if (seen.has(p[0])) continue; seen.add(p[0]); out.push(p); } return out; };
  const sgnPerm = (r, t) => r.shuffle(t.slice(0, 3)).map((v) => v * r.pick([1, -1]));

  // ======================================================= sma10-vektor
  const VK = {
    panjang(r, lv) {
      const t = r.pick(NR), u = sgnPerm(r, t), L = t[3];
      return SD.num(r, { stem: 'Panjang vektor $\\vec u=' + vb(u) + '$ adalah ….', ans: L, wrong: [[Math.abs(u[0]) + Math.abs(u[1]) + Math.abs(u[2]), 'Panjang bukan jumlah komponen; gunakan $\\sqrt{x^2+y^2+z^2}$.'], [u[0] * u[0] + u[1] * u[1] + u[2] * u[2], 'Itu kuadrat panjangnya; masih harus diakarkan.'], [Math.round(Math.sqrt(u[0] * u[0] + u[1] * u[1])), 'Komponen ketiga ikut dihitung (vektor 3D).'], [L + 1, 'Hitungan meleset; jumlahkan kuadrat dengan teliti.'], [u[0] + u[1] + u[2], 'Jumlah komponen (bertanda) bukan panjang.']].filter((w) => w[0] !== L && Number.isFinite(w[0])), okWhy: 'Benar. $\\sqrt{' + u[0] ** 2 + '+' + u[1] ** 2 + '+' + u[2] ** 2 + '}=\\sqrt{' + L * L + '}=' + L + '$.', intuition: 'Panjang (norma) vektor adalah akar jumlah kuadrat komponen — **Pythagoras diperluas**: $|\\vec u|=\\sqrt{x^2+y^2+z^2}$. Tanda komponen tidak memengaruhi panjang karena dikuadratkan.', steps: ['Panjang vektor dihitung seperti Pythagoras: akar dari jumlah kuadrat komponennya.',
  'Kuadratkan satu per satu: ' + u.map((v) => '$(' + v + ')^2=' + v * v + '$').join(', ') + '.',
  'Jumlahkan: $' + u.map((v) => v * v).join('+') + '=' + L * L + '$.',
  'Akarkan: $\\sqrt{' + L * L + '}=' + L + '$.'], hints: ['Kuadratkan tiap komponen.', 'Akar jumlahnya.'], plot: tb(['Komponen', 'Kuadrat'], [['x', u[0] ** 2], ['y', u[1] ** 2], ['z', u[2] ** 2], ['jumlah', L * L]], 'Norma'), check: () => Math.hypot(u[0], u[1], u[2]) });
    },
    operasi(r, lv) {
      const a = [r.int(-5, 6), r.int(-5, 6), r.int(-5, 6)], b = [r.int(-5, 6), r.int(-5, 6), r.int(-5, 6)], p = r.int(2, 4), q = r.int(1, 3), idx = r.int(0, 2), comp = ['x', 'y', 'z'][idx];
      const w = a.map((v, i) => p * v - q * b[i]), ans = w[idx];
      return SD.num(r, { stem: 'Diketahui $\\vec a=' + vb(a) + '$ dan $\\vec b=' + vb(b) + '$. Komponen-$' + comp + '$ dari $' + p + '\\vec a-' + (q === 1 ? '' : q) + '\\vec b$ adalah ….', ans, allowNeg: true, wrong: [[p * a[idx] + q * b[idx], 'Tanda operasi pada $\\vec b$ adalah **minus**.'], [p * a[idx] - b[idx], 'Pengali $' + q + '$ juga mengalikan komponen $\\vec b$.'], [a[idx] - q * b[idx], 'Pengali $' + p + '$ mengalikan komponen $\\vec a$.'], [p * (a[idx] - q * b[idx]), 'Kali per vektor dulu, baru dikurangkan; bukan di luar kurung.'], [p * b[idx] - q * a[idx], 'Urutan vektor terbalik.']].filter((x) => x[0] !== ans), okWhy: 'Benar. Komponen-$' + comp + '$: $' + p + '(' + a[idx] + ')-' + q + '(' + b[idx] + ')=' + ans + '$.', intuition: 'Vektor dioperasikan **per komponen**: $k\\vec a=(ka_1,ka_2,ka_3)$ dan $\\vec a\\pm\\vec b=(a_1\\pm b_1,\\ldots)$. Secara geometri: penjumlahan = ujung ke pangkal, pengurangan = jumlah dengan lawan.', steps: ['Yang ditanya cuma komponen-$' + comp + '$, jadi ambil angka itu saja: dari $a$ yaitu $' + a[idx] + '$, dari $b$ yaitu $' + b[idx] + '$.',
  'Kalikan dengan pengali $a$: $' + p + '\\times(' + a[idx] + ')=' + p * a[idx] + '$.',
  'Kalikan dengan pengali $b$: $' + q + '\\times(' + b[idx] + ')=' + q * b[idx] + '$.',
  'Kurangkan: $' + p * a[idx] + '-(' + q * b[idx] + ')=' + ans + '$.'], hints: ['Per komponen.', 'Perhatikan tanda minus.'], plot: tb(['Vektor', 'Komponen'], [['a', vb(a)], ['b', vb(b)], ['p·a − q·b', vb(w)]], 'Hasil operasi'), check: () => (p * a[idx]) + (-q * b[idx]) });
    },
    dot(r, lv) {
      const a = [r.int(-4, 5), r.int(-4, 5), r.int(-4, 5)], b = [r.int(-4, 5), r.int(-4, 5), r.int(-4, 5)], two = lv === 1, A = two ? a.slice(0, 2) : a, B = two ? b.slice(0, 2) : b, ans = dot(A, B);
      return SD.num(r, { stem: 'Hasil kali titik (dot product) $\\vec a\\cdot\\vec b$ dengan $\\vec a=' + vb(A) + '$ dan $\\vec b=' + vb(B) + '$ adalah ….', ans, allowNeg: true, wrong: [[A.reduce((s, v, i) => s + Math.abs(v * B[i]), 0), 'Tanda tiap hasil kali dipertahankan; jangan memakai nilai mutlak.'], [A.map((v, i) => v * B[i]).join('') === '' ? 0 : A.reduce((s, v, i) => s + v + B[i], 0), 'Dot product mengalikan komponen sejenis lalu menjumlahkan, bukan menjumlahkan komponen.'], [-ans, 'Tanda terbalik; periksa tanda tiap perkalian.'], [A.reduce((s, v, i) => s * (v || 1), 1) * 0 + (ans + 2), 'Hitungan meleset.'], [Math.hypot(...A) * Math.hypot(...B), 'Itu hasil kali panjang ($|a||b|$); dot product $=|a||b|\\cos\\theta$.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. ' + A.map((v, i) => '$(' + v + ')(' + B[i] + ')$').join(' + ') + ' $=' + ans + '$.', intuition: 'Dot product mengubah dua vektor menjadi **satu bilangan**: $\\vec a\\cdot\\vec b=a_1b_1+a_2b_2+a_3b_3=|a||b|\\cos\\theta$. Nol berarti **tegak lurus**.', steps: ['Perkalian titik: kalikan komponen yang posisinya sama, lalu jumlahkan semua.',
  ...A.map((v, i) => 'Komponen ke-' + (i + 1) + ': $(' + v + ')\\times(' + B[i] + ')=' + v * B[i] + '$.'),
  'Jumlahkan: $' + A.map((v, i) => (v * B[i] < 0 ? '(' + v * B[i] + ')' : v * B[i])).join('+') + '=' + ans + '$.'], hints: ['Kali sejenis.', 'Jumlahkan.'], plot: tb(['Komponen', 'Hasil kali'], A.map((v, i) => [['x', 'y', 'z'][i], v * B[i]]).concat([['jumlah', ans]]), 'Dot product'), check: () => { let s = 0; for (let i = 0; i < A.length; i++) s += A[i] * B[i]; return s; } });
    },
    tegak(r, lv) {
      const b1 = r.pick([1, 2, 3]), b2 = r.nz(-4, 4), b3 = r.nz(-4, 4), a2 = r.nz(-4, 4), p = r.int(-4, 4), a3 = -(p * b1 + a2 * b2) / b3; if (!Number.isInteger(a3) || a3 === 0) return VK.tegak(r, lv);
      return SD.num(r, { stem: 'Vektor $\\vec a=(p,' + a2 + ',' + a3 + ')$ tegak lurus $\\vec b=(' + b1 + ',' + b2 + ',' + b3 + ')$. Nilai $p$ adalah ….', ans: p, allowNeg: true, wrong: [[-p, 'Tanda terbalik saat memindahkan ruas.'], [(a2 * b2 + a3 * b3) / b1, 'Dari $b_1p+a_2b_2+a_3b_3=0$: $p=-\\frac{a_2b_2+a_3b_3}{b_1}$ (ada minus).'], [-(a2 * b2 + a3 * b3), 'Setelah memindahkan, bagi dengan $b_1=' + b1 + '$.'], [0, 'Tegak lurus berarti dot product nol, bukan $p=0$.'], [p + 1, 'Hitungan meleset.']].filter((w) => w[0] !== p && Number.isFinite(w[0])), okWhy: 'Benar. $' + b1 + 'p+(' + a2 + ')(' + b2 + ')+(' + a3 + ')(' + b3 + ')=0$ → $p=' + p + '$.', intuition: 'Dua vektor tegak lurus ⇔ $\\cos\\theta=0$ ⇔ **dot product $=0$**. Tulis persamaan dot product dan selesaikan untuk yang tak diketahui.', steps: (() => { const u = a2 * b2, w = a3 * b3, s = u + w;
  return ['Dua vektor tegak lurus kalau perkalian titiknya nol: $\\vec a\\cdot\\vec b=0$.',
    'Kalikan komponen kedua: $(' + a2 + ')\\times(' + b2 + ')=' + u + '$.',
    'Kalikan komponen ketiga: $(' + a3 + ')\\times(' + b3 + ')=' + w + '$.',
    'Persamaannya: $' + (b1 === 1 ? '' : b1) + 'p' + SM.term(u, '') + SM.term(w, '') + '=0$.',
    ...(s !== 0 ? ['Gabungkan angkanya: $' + (b1 === 1 ? '' : b1) + 'p' + SM.term(s, '') + '=0$.', 'Pindahkan ke kanan: $' + (b1 === 1 ? '' : b1) + 'p=' + (-s) + '$.'] : ['Angka $' + u + '$ dan $' + w + '$ saling menghapus: $' + (b1 === 1 ? '' : b1) + 'p=0$.']),
    ...(b1 === 1 ? ['Jadi $p=' + p + '$.'] : ['Bagi ' + b1 + ': $p=\\frac{' + (-s) + '}{' + b1 + '}=' + p + '$.'])]; })(), hints: ['Dot product = 0.', 'Selesaikan persamaan linear.'], plot: tb(['Syarat', 'Rumus'], [['tegak lurus', 'a · b = 0'], ['sejajar', 'a = k b']], 'Hubungan vektor'), check: () => b1 * p + a2 * b2 + a3 * b3 === 0 ? p : NaN });
    },
    sudut(r, lv) {
      const cases = [[[1, 1], [1, 0], 45], [[1, 1], [-1, 1], 90], [[1, 1], [2, 2], 0], [[1, 1], [-2, -2], 180], [[3, 0], [0, 5], 90], [[1, 0], [-1, 1], 135], [[1, 1], [0, -1], 135], [[2, 2], [0, 3], 45]], [a, b, ang] = r.pick(cases), c = dot(a, b) / (Math.hypot(...a) * Math.hypot(...b));
      return SM.mcx(r, { stem: 'Sudut antara $\\vec a=' + vb(a) + '$ dan $\\vec b=' + vb(b) + '$ adalah ….', ok: [ang + '^\\circ', 'Benar. $\\cos\\theta=\\frac{\\vec a\\cdot\\vec b}{|\\vec a||\\vec b|}=' + (Math.abs(c) < 1e-9 ? '0' : Math.abs(c - 1) < 1e-9 ? '1' : Math.abs(c + 1) < 1e-9 ? '-1' : c > 0 ? '\\frac{\\sqrt2}{2}' : '-\\frac{\\sqrt2}{2}') + '$ → $\\theta=' + ang + '^\\circ$.'], bad: uniq([0, 45, 90, 135, 180].map((t) => [t + '^\\circ', t === 90 - 0 && ang !== 90 ? 'Dot product tidak nol, jadi bukan tegak lurus.' : 'Periksa $\\cos\\theta=\\frac{a\\cdot b}{|a||b|}$ dan tentukan sudutnya.']), ang + '^\\circ').slice(0, 4), intuition: 'Dari $\\vec a\\cdot\\vec b=|\\vec a||\\vec b|\\cos\\theta$: $\\cos\\theta=\\frac{\\vec a\\cdot\\vec b}{|\\vec a||\\vec b|}$. Positif → lancip, nol → siku, negatif → tumpul.', steps: (() => { const d = dot(a, b), m = dot(a, a), n = dot(b, b), C = { 0: '1', 45: '\\frac{\\sqrt{2}}{2}', 90: '0', 135: '-\\frac{\\sqrt{2}}{2}', 180: '-1' }[ang], kali = (x, y) => '(' + x + ')\\times(' + y + ')';
  return ['Sudut antar vektor dicari dengan $\\cos\\theta=\\dfrac{\\vec a\\cdot\\vec b}{|\\vec a|\\,|\\vec b|}$.',
    'Perkalian titik: $' + kali(a[0], b[0]) + '+' + kali(a[1], b[1]) + '=' + d + '$.',
    'Panjang $a$: $\\sqrt{(' + a[0] + ')^2+(' + a[1] + ')^2}=\\sqrt{' + m + '}$.',
    'Panjang $b$: $\\sqrt{(' + b[0] + ')^2+(' + b[1] + ')^2}=\\sqrt{' + n + '}$.',
    'Kalikan panjangnya: $\\sqrt{' + m + '}\\times\\sqrt{' + n + '}=\\sqrt{' + m * n + '}$.',
    'Masukkan: $\\cos\\theta=\\frac{' + d + '}{\\sqrt{' + m * n + '}}=' + C + '$.',
    'Sudut yang kosinusnya segitu adalah $\\theta=' + ang + '^\\circ$.']; })(), hints: ['Hitung dot product.', 'Bagi dengan hasil kali panjang.'], plot: Fig.plane({ xmin: -4, xmax: 6, ymin: -4, ymax: 6, items: [{ t: 'seg', x1: 0, y1: 0, x2: a[0], y2: a[1], c: 'ln1' }, { t: 'seg', x1: 0, y1: 0, x2: b[0], y2: b[1], c: 'ln3' }, { t: 'pt', x: a[0], y: a[1], label: 'a' }, { t: 'pt', x: b[0], y: b[1], label: 'b', c: 'dot2' }] }), check: () => Math.abs((Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI - ang) < 1e-6 });
    },
    proyeksi(r, lv) {
      const t = r.pick(NR.slice(0, 5)), b = sgnPerm(r, t), L = t[3], a = [r.int(-5, 6), r.int(-5, 6), r.int(-5, 6)], d = dot(a, b), kind = r.pick(['skalar', 'vektor']);
      if (kind === 'skalar') { const ans = d / L; if (!valid(ans)) return VK.proyeksi(r, lv); return SD.num(r, { stem: 'Panjang proyeksi skalar $\\vec a=' + vb(a) + '$ pada $\\vec b=' + vb(b) + '$ adalah ….', ans, tex: ftn, allowNeg: true, wrong: [[d / (L * L), 'Itu pengali untuk **vektor** proyeksi; proyeksi skalar $=\\frac{a\\cdot b}{|b|}$.'], [d, 'Dot product belum dibagi $|\\vec b|=' + L + '$.'], [-ans, 'Tanda terbalik; periksa dot product.'], [d / Math.hypot(...a), 'Pembaginya adalah panjang vektor **tujuan** $\\vec b$.'], [d * L, 'Dibagi, bukan dikalikan, dengan $|\\vec b|$.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-9), okWhy: 'Benar. $\\frac{\\vec a\\cdot\\vec b}{|\\vec b|}=\\frac{' + d + '}{' + L + '}=' + ftn(ans) + '$.', intuition: 'Proyeksi $\\vec a$ pada $\\vec b$ adalah "bayangan" $\\vec a$ pada garis arah $\\vec b$. Panjang bayangan (skalar) $=|a|\\cos\\theta=\\frac{\\vec a\\cdot\\vec b}{|\\vec b|}$ (bertanda: negatif bila berlawanan arah).', steps: (() => { const suku = a.map((v, i) => v * b[i]);
  return ['Proyeksi skalar = perkalian titik dibagi panjang vektor tempat memproyeksikan.',
    'Kalikan komponen sejenis: ' + a.map((v, i) => '$(' + v + ')\\times(' + b[i] + ')=' + suku[i] + '$').join(', ') + '.',
    'Jumlahkan: $' + suku.map((v) => '(' + v + ')').join('+') + '=' + d + '$.',
    'Panjang $\\vec b$: $\\sqrt{' + b.map((v) => v * v).join('+') + '}=\\sqrt{' + L * L + '}=' + L + '$.',
    'Bagi: $\\frac{' + d + '}{' + L + '}=' + ftn(ans) + '$.']; })(), hints: ['Hitung dot product.', 'Bagi dengan $|b|$.'], plot: tb(['Besaran', 'Nilai'], [['a·b', d], ['|b|', L], ['proyeksi', ftn(ans).replace(/\\frac\{(-?\d+)\}\{(\d+)\}/, '$1/$2')]], 'Proyeksi skalar'), check: () => dot(a, b) / Math.hypot(...b) }); }
      const idx = r.int(0, 2), ans = (d / (L * L)) * b[idx]; if (!valid(ans)) return VK.proyeksi(r, lv);
      return SD.num(r, { stem: 'Proyeksi vektor $\\vec a=' + vb(a) + '$ pada $\\vec b=' + vb(b) + '$ adalah vektor $\\vec c$. Komponen-$' + ['x', 'y', 'z'][idx] + '$ dari $\\vec c$ adalah ….', ans, tex: ftn, allowNeg: true, wrong: [[(d / L) * b[idx], 'Pengalinya $\\frac{a\\cdot b}{|b|^2}$ (kuadrat panjang), bukan $\\frac{a\\cdot b}{|b|}$.'], [(d / (L * L)) * a[idx], 'Vektor proyeksi searah $\\vec b$, jadi mengalikan komponen $\\vec b$.'], [d / (L * L), 'Itu pengalinya saja; kalikan dengan komponen $\\vec b$.'], [-ans, 'Tanda terbalik; periksa dot product.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-9), okWhy: 'Benar. $\\vec c=\\frac{\\vec a\\cdot\\vec b}{|\\vec b|^2}\\vec b=\\frac{' + d + '}{' + L * L + '}\\vec b$ → komponen ' + ftn(ans) + '.', intuition: 'Vektor proyeksi = (proyeksi skalar) × (vektor satuan $\\vec b$) $=\\frac{\\vec a\\cdot\\vec b}{|\\vec b|^2}\\vec b$.', steps: (() => { const suku = a.map((v, i) => v * b[i]);
  return ['Proyeksi vektor = (perkalian titik dibagi panjang $\\vec b$ kuadrat) dikali vektor $\\vec b$.',
    'Kalikan komponen sejenis: ' + a.map((v, i) => '$(' + v + ')\\times(' + b[i] + ')=' + suku[i] + '$').join(', ') + '.',
    'Jumlahkan: $' + suku.map((v) => '(' + v + ')').join('+') + '=' + d + '$.',
    'Panjang kuadrat $\\vec b$: $' + b.map((v) => v * v).join('+') + '=' + L * L + '$.',
    'Pengalinya $\\frac{' + d + '}{' + L * L + '}$.',
    'Yang ditanya komponen ke-' + (idx + 1) + ' dari $\\vec b$, yaitu $' + b[idx] + '$.',
    'Kalikan: $\\frac{' + d + '}{' + L * L + '}\\times(' + b[idx] + ')=' + ftn(ans) + '$.']; })(), hints: ['Pengali = dot / |b|².', 'Kalikan $\\vec b$.'], plot: tb(['Besaran', 'Nilai'], [['a·b', d], ['|b|²', L * L]], 'Bahan proyeksi'), check: () => (dot(a, b) / dot(b, b)) * b[idx] });
    },
  };
  SD.topic({ id: 'sma10-vektor', cls: 10, title: 'Vektor dasar (2D dan 3D)', blurb: 'Operasi vektor, panjang, dot product, sudut dua vektor, proyeksi',
    gen: (r, lv) => VK[r.pick(lv === 1 ? ['panjang', 'operasi', 'dot', 'sudut'] : lv === 2 ? ['panjang', 'operasi', 'dot', 'tegak', 'sudut'] : ['panjang', 'tegak', 'sudut', 'proyeksi', 'operasi'])](r, lv) });
  SD.materi('sma10-vektor', {
    intuisi: R`**Vektor** adalah besaran dengan **besar dan arah**, digambarkan sebagai anak panah; dalam koordinat ia cukup berupa daftar komponen $(x,y,z)$. Operasi dilakukan per komponen. **Panjang** vektor adalah Pythagoras. **Dot product** $\vec a\cdot\vec b=\sum a_ib_i=|a||b|\cos\theta$ mengukur "seberapa searah" dua vektor: nol bila tegak lurus. **Proyeksi** adalah bayangan satu vektor pada arah vektor lain.`,
    konteks: R`Dipakai pada fisika (gaya, kecepatan, kerja $W=\vec F\cdot\vec d$), grafika 3D, navigasi, dan machine learning (kesamaan kosinus). **Prasyarat kalkulus**: vektor gradien $\nabla f$, turunan arah, bidang singgung, integral garis, dan kurva parametrik di kalkulus multivariabel semuanya memakai dot product dan panjang vektor.`,
    rumus: [
      [R`\vec a\pm\vec b=(a_1\pm b_1,\ a_2\pm b_2,\ a_3\pm b_3),\qquad k\vec a=(ka_1,ka_2,ka_3)`, R`Operasi per komponen.`],
      [R`|\vec a|=\sqrt{a_1^2+a_2^2+a_3^2},\qquad \hat a=\frac{\vec a}{|\vec a|}`, R`Vektor satuan $\hat a$ memiliki panjang 1; $\vec a\ne\vec 0$.`],
      [R`\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3=|\vec a||\vec b|\cos\theta`, R`$\theta$ sudut antara kedua vektor ($0^\circ\le\theta\le180^\circ$).`],
      [R`\cos\theta=\frac{\vec a\cdot\vec b}{|\vec a||\vec b|},\qquad \vec a\perp\vec b\iff\vec a\cdot\vec b=0`, R`Tegak lurus bila dot product nol.`],
      [R`\text{proyeksi skalar}=\frac{\vec a\cdot\vec b}{|\vec b|},\qquad \text{proyeksi vektor}=\frac{\vec a\cdot\vec b}{|\vec b|^2}\vec b`, R`Proyeksi $\vec a$ pada $\vec b$; $\vec b\ne\vec0$.`],
    ],
    contoh: [
      { judul: 'Sudut dan tegak lurus (pemanasan)', soal: R`Diketahui $\vec a=(2,1,-2)$ dan $\vec b=(1,2,2)$. Tentukan $|\vec a|$, $\vec a\cdot\vec b$, dan nilai $\cos\theta$.`,
        grafik: SD.fig(tb(['Besaran', 'Nilai'], [['|a|', 3], ['|b|', 3], ['a·b', 0], ['θ', '90°']], 'Hasil'), R`Dot product nol: tegak lurus.`),
        langkah: [
          [R`|\vec a|=\sqrt{4+1+4}=3,\quad |\vec b|=\sqrt{1+4+4}=3`, 'Pythagoras tiga dimensi.'],
          [R`\vec a\cdot\vec b=2(1)+1(2)+(-2)(2)=0`, 'Kali komponen sejenis lalu jumlahkan.'],
          [R`\cos\theta=\frac{0}{3\cdot3}=0`, 'Dot product nol.'],
          [R`\theta=90^\circ`, 'Cek: kedua vektor saling tegak lurus.'],
        ], hasil: R`$|\vec a|=3$, $\vec a\cdot\vec b=0$, $\theta=90^\circ$.`, cek: () => 4 + 1 + 4 === 9 && 2 + 2 - 4 === 0 },
      { judul: 'Proyeksi dan kerja (jebakan ujian)', soal: R`Gaya $\vec F=(6,8)$ N memindahkan benda sejauh $\vec d=(3,0)$ m. Tentukan kerja $W=\vec F\cdot\vec d$ dan proyeksi $\vec F$ pada $\vec d$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 8, ymin: -1, ymax: 9, items: [{ t: 'seg', x1: 0, y1: 0, x2: 6, y2: 8, c: 'ln1' }, { t: 'seg', x1: 0, y1: 0, x2: 3, y2: 0, c: 'ln3' }, { t: 'seg', x1: 6, y1: 0, x2: 6, y2: 8, c: 'dash', dash: true }, { t: 'pt', x: 6, y: 8, label: 'F' }, { t: 'pt', x: 6, y: 0, label: 'proyeksi', c: 'dot2' }] }), R`Hanya komponen gaya searah perpindahan yang melakukan kerja.`),
        langkah: [
          [R`W=\vec F\cdot\vec d=6(3)+8(0)=18`, 'Kerja = dot product (joule).'],
          [R`\text{proy. skalar}=\frac{18}{|\vec d|}=\frac{18}3=6`, '$|\\vec d|=3$.'],
          [R`\text{proy. vektor}=\frac{18}{9}(3,0)=(6,0)`, 'Pengali $\\frac{a\\cdot b}{|b|^2}=2$.'],
          [R`W=6\times3=18`, 'Cek: kerja = komponen gaya searah × jarak.'],
        ], hasil: R`$W=18$ J; proyeksi vektor $(6,0)$.`, cek: () => 6 * 3 === 18 && (18 / 9) * 3 === 6 && 6 * 3 === 18 },
    ],
    jebakan: [
      [R`$|\vec a+\vec b|=|\vec a|+|\vec b|$.`, R`Hanya bila searah; umumnya $|\vec a+\vec b|\le|\vec a|+|\vec b|$.`],
      [R`$\vec a\cdot\vec b$ adalah vektor.`, R`Dot product menghasilkan **bilangan** (skalar).`],
      [R`Memakai $|\vec b|$ bukan $|\vec b|^2$ pada vektor proyeksi.`, R`Vektor proyeksi: $\frac{a\cdot b}{|b|^2}\vec b$ (karena $\vec b$ sendiri sudah bernorma $|b|$).`],
      [R`Sudut antara dua vektor dihitung dari $\cos\theta=\vec a\cdot\vec b$ saja.`, R`Bagi dengan $|\vec a||\vec b|$.`],
      [R`$\vec a\cdot\vec b=0$ berarti salah satu vektor nol.`, R`Bisa juga tegak lurus.`],
    ],
    pra: ['smp8-pythagoras', 'smp8-koordinat', 'sma10-trigon'], lanjut: ['sma11-matriks', 'sma12-ruang', 'mul-gradien'],
  });

  // ======================================================= sma10-statkel
  const mkData = (r) => {
    const p = 10, L0 = r.pick([31, 41, 51, 21]), k = r.pick([5, 5, 6]); const f = []; for (let i = 0; i < k; i++) f.push(r.int(2, 12));
    return { p, L0, k, f, n: f.reduce((s, v) => s + v, 0), cls: f.map((_, i) => [L0 + i * p, L0 + i * p + p - 1]) };
  };
  const dtext = (d) => d.cls.map((c, i) => c[0] + '–' + c[1] + ': ' + d.f[i]).join('; ');
  const histo = (d) => { const mx = Math.max(...d.f), step = mx > 10 ? 4 : 2, M = Math.ceil(mx / step) * step; return Fig.bars({ cats: d.cls.map((c) => c[0] + '-' + c[1]), series: [{ name: 'frekuensi', vals: d.f }], max: M, step }); };
  const SK = {
    rataan(r, lv) {
      const d = mkData(r), mid = d.cls.map((c) => (c[0] + c[1]) / 2), s = d.f.reduce((t, fi, i) => t + fi * mid[i], 0), ans = s / d.n; if (!ok2(ans)) return SK.rataan(r, lv);
      return SD.num(r, { stem: 'Data nilai (kelas: frekuensi): ' + dtext(d) + '. Rata-rata (mean) data tersebut adalah ….', ans: v2(ans), wrong: [[v2(mid.reduce((t, v) => t + v, 0) / d.k), 'Setiap titik tengah harus dikalikan frekuensinya; ini rata-rata titik tengah tanpa bobot.'], [v2(d.cls.reduce((t, c, i) => t + d.f[i] * c[0], 0) / d.n), 'Gunakan **titik tengah** kelas, bukan batas bawahnya.'], [v2(d.cls.reduce((t, c, i) => t + d.f[i] * c[1], 0) / d.n), 'Gunakan **titik tengah** kelas, bukan batas atasnya.'], [v2(s / d.k), 'Pembagi adalah jumlah frekuensi ($n=' + d.n + '$), bukan banyak kelas.'], [v2(s), 'Jumlah $\\sum f x$ masih harus dibagi $n$.'], [v2(ans + 0.5), 'Hitungan meleset; periksa titik tengah dan jumlahnya.']].filter((w) => Math.abs(w[0] - v2(ans)) > 1e-9), okWhy: 'Benar. $\\bar x=\\frac{\\sum f_ix_i}{\\sum f_i}=\\frac{' + s + '}{' + d.n + '}=' + id(v2(ans)) + '$.', intuition: 'Pada data berkelompok, nilai asli tak diketahui; tiap kelas diwakili **titik tengahnya** $x_i$. Mean = rata-rata **tertimbang**: $\\bar x=\\frac{\\sum f_ix_i}{\\sum f_i}$.', steps: (() => { const fx = d.f.map((v, i) => v * mid[i]);
  return ['Data berkelompok: tiap kelas diwakili titik tengahnya, yaitu (batas bawah + batas atas) dibagi 2.',
    'Titik tengah tiap kelas: ' + d.cls.map((c, i) => '$\\frac{' + c[0] + '+' + c[1] + '}{2}=' + id(mid[i]) + '$').join(', ') + '.',
    'Kalikan frekuensi dengan titik tengahnya: ' + d.f.map((v, i) => '$' + v + '\\times' + id(mid[i]) + '=' + id(fx[i]) + '$').join(', ') + '.',
    'Jumlahkan semua hasil kali: $' + fx.map((v) => id(v)).join('+') + '=' + id(s) + '$.',
    'Jumlahkan frekuensi (banyak data): $' + d.f.join('+') + '=' + d.n + '$.',
    'Mean = jumlah hasil kali dibagi banyak data: $\\frac{' + id(s) + '}{' + d.n + '}=' + id(v2(ans)) + '$.']; })(), hints: ['Titik tengah tiap kelas.', 'Kali frekuensi, jumlahkan, bagi $n$.'], plot: histo(d), check: () => { let a = 0, n = 0; for (let i = 0; i < d.k; i++) { a += d.f[i] * (d.cls[i][0] + d.cls[i][1]) / 2; n += d.f[i]; } return a / n; } });
    },
    median(r, lv) {
      const d = mkData(r), which = r.pick(['median', 'Q1', 'Q3']), frac = which === 'median' ? 0.5 : which === 'Q1' ? 0.25 : 0.75, pos = frac * d.n; let F = 0, i = 0; while (F + d.f[i] < pos) { F += d.f[i]; i++; }
      const Lb = d.cls[i][0] - 0.5, ans = Lb + ((pos - F) / d.f[i]) * d.p; if (!ok2(ans)) return SK.median(r, lv);
      const nm = { median: 'median', Q1: 'kuartil bawah ($Q_1$)', Q3: 'kuartil atas ($Q_3$)' }[which];
      return SD.num(r, { stem: 'Data nilai (kelas: frekuensi): ' + dtext(d) + '. ' + nm[0].toUpperCase() + nm.slice(1) + ' data tersebut adalah ….', ans: v2(ans), wrong: [[v2(d.cls[i][0] + ((pos - F) / d.f[i]) * d.p), 'Tepi bawah kelas $=$ batas bawah $-0{,}5$ (bukan batas bawah).'], [v2(Lb + ((d.n - F) / d.f[i]) * d.p), 'Yang dipakai ' + (which === 'median' ? '$\\frac n2$' : which === 'Q1' ? '$\\frac n4$' : '$\\frac{3n}{4}$') + ', bukan $n$.'], [v2(Lb + ((pos - F) / d.f[Math.max(0, i - 1)]) * d.p), 'Frekuensi yang dipakai adalah frekuensi **kelas ' + (which === 'median' ? 'median' : 'kuartil') + '**.'], [v2(Lb + ((pos - F - d.f[i]) / d.f[i]) * d.p), 'Frekuensi kumulatif sebelum kelas ($F$) dikurangkan, bukan sampai kelas itu.'], [v2(Lb + (d.f[i] / (pos - F)) * d.p), 'Rumus: $\\frac{\\frac n2-F}{f}\\times p$ — pembilang dan penyebut tertukar.'], [v2((d.cls[i][0] + d.cls[i][1]) / 2), 'Itu titik tengah kelas, bukan hasil interpolasi.']].filter((w) => Math.abs(w[0] - v2(ans)) > 1e-9), okWhy: 'Benar. Kelas ' + d.cls[i][0] + '–' + d.cls[i][1] + ', $L=' + Lb + '$, $F=' + F + '$, $f=' + d.f[i] + '$: $' + Lb + '+\\frac{' + pos + '-' + F + '}{' + d.f[i] + '}\\cdot' + d.p + '=' + id(v2(ans)) + '$.', intuition: 'Median membagi data menjadi dua bagian sama banyak. Pada data berkelompok: cari **kelas** yang memuat data ke-$\\frac n2$, lalu **interpolasi** di dalamnya: $Me=L+\\frac{\\frac n2-F}{f}\\,p$ ($L$ tepi bawah, $F$ frekuensi kumulatif sebelum kelas, $f$ frekuensi kelas, $p$ panjang kelas). Kuartil sama, dengan $\\frac n4$ atau $\\frac{3n}{4}$.', steps: (() => { const bag = which === 'median' ? '\\frac{1}{2}' : which === 'Q1' ? '\\frac{1}{4}' : '\\frac{3}{4}';
  return ['Banyak data: $' + d.f.join('+') + '=' + d.n + '$.',
    'Cari posisinya: $' + bag + '\\times' + d.n + '=' + id(pos) + '$. Artinya data ke-' + id(pos) + '.',
    'Jumlahkan frekuensi dari atas sampai mencapai posisi itu. Jatuhnya di kelas ' + d.cls[i][0] + '–' + d.cls[i][1] + '.',
    'Yang dibutuhkan: tepi bawah $L=' + d.cls[i][0] + '-0{,}5=' + id(Lb) + '$, frekuensi sebelum kelas itu $F=' + F + '$, frekuensi kelas $f=' + d.f[i] + '$, panjang kelas $p=' + d.p + '$.',
    'Rumusnya: $L+\\frac{posisi-F}{f}\\times p$.',
    'Kurangi dulu: $' + id(pos) + '-' + F + '=' + id(pos - F) + '$.',
    'Bagi dengan $f$ lalu kali $p$: $\\frac{' + id(pos - F) + '}{' + d.f[i] + '}\\times' + d.p + '=' + id(v2(ans - Lb)) + '$.',
    'Tambahkan tepi bawah: $' + id(Lb) + '+' + id(v2(ans - Lb)) + '=' + id(v2(ans)) + '$.']; })(), hints: ['Cari kelas yang memuat posisi.', 'Tepi bawah = batas bawah − 0,5.'], plot: histo(d), check: () => { let cum = 0; for (let j = 0; j < d.k; j++) { if (cum + d.f[j] >= pos) return d.cls[j][0] - 0.5 + ((pos - cum) / d.f[j]) * d.p; cum += d.f[j]; } return NaN; } });
    },
    modus(r, lv) {
      const d = mkData(r); let i = 0; for (let j = 1; j < d.k; j++) if (d.f[j] > d.f[i]) i = j; if (d.f.filter((v) => v === d.f[i]).length > 1) return SK.modus(r, lv);
      const d1 = d.f[i] - (i > 0 ? d.f[i - 1] : 0), d2 = d.f[i] - (i < d.k - 1 ? d.f[i + 1] : 0), Lb = d.cls[i][0] - 0.5, ans = Lb + (d1 / (d1 + d2)) * d.p; if (!ok2(ans)) return SK.modus(r, lv);
      return SD.num(r, { stem: 'Data nilai (kelas: frekuensi): ' + dtext(d) + '. Modus data tersebut adalah ….', ans: v2(ans), wrong: [[v2((d.cls[i][0] + d.cls[i][1]) / 2), 'Itu titik tengah kelas modus; gunakan rumus interpolasi.'], [v2(Lb + (d2 / (d1 + d2)) * d.p), '$d_1$ (selisih dengan kelas **sebelum**) ada di pembilang, bukan $d_2$.'], [v2(d.cls[i][0] + (d1 / (d1 + d2)) * d.p), 'Tepi bawah = batas bawah $-0{,}5$.'], [v2(Lb + (d1 / (d1 * 0 + d.f[i])) * d.p), 'Penyebutnya $d_1+d_2$, bukan frekuensi kelas.'], [v2(Lb + d.p), 'Itu batas atas kelas; modus ada di dalamnya, bergantung pada $d_1,d_2$.']].filter((w) => Math.abs(w[0] - v2(ans)) > 1e-9 && Number.isFinite(w[0])), okWhy: 'Benar. Kelas modus ' + d.cls[i][0] + '–' + d.cls[i][1] + ': $' + Lb + '+\\frac{' + d1 + '}{' + d1 + '+' + d2 + '}\\cdot' + d.p + '=' + id(v2(ans)) + '$.', intuition: 'Kelas modus adalah kelas dengan frekuensi terbesar. Letak modus dalam kelas **ditarik ke arah tetangga yang lebih ramai**: $Mo=L+\\frac{d_1}{d_1+d_2}p$, dengan $d_1=f-f_{\\text{sebelum}}$, $d_2=f-f_{\\text{sesudah}}$.', steps: (() => { const lalu = i > 0 ? d.f[i - 1] : 0, lanjut = i < d.k - 1 ? d.f[i + 1] : 0;
  return ['Kelas modus = kelas dengan frekuensi terbesar: ' + d.cls[i][0] + '–' + d.cls[i][1] + ' dengan $f=' + d.f[i] + '$.',
    'Tepi bawahnya: $L=' + d.cls[i][0] + '-0{,}5=' + id(Lb) + '$.',
    '$d_1$ = selisih dengan kelas sebelumnya: $' + d.f[i] + '-' + lalu + '=' + d1 + '$.',
    '$d_2$ = selisih dengan kelas sesudahnya: $' + d.f[i] + '-' + lanjut + '=' + d2 + '$.',
    'Rumus modus: $L+\\frac{d_1}{d_1+d_2}\\times p$, dengan panjang kelas $p=' + d.p + '$.',
    'Jumlahkan: $d_1+d_2=' + d1 + '+' + d2 + '=' + (d1 + d2) + '$.',
    'Hitung tambahan: $\\frac{' + d1 + '}{' + (d1 + d2) + '}\\times' + d.p + '=' + id(v2(ans - Lb)) + '$.',
    'Jadi modusnya $' + id(Lb) + '+' + id(v2(ans - Lb)) + '=' + id(v2(ans)) + '$.']; })(), hints: ['Frekuensi terbesar.', 'Tetangga kiri dan kanan.'], plot: histo(d), check: () => { const f = d.f, k = f.indexOf(Math.max(...f)), a = f[k] - (f[k - 1] || 0), b = f[k] - (f[k + 1] || 0); return d.cls[k][0] - 0.5 + (a / (a + b)) * d.p; } });
    },
    simpangan(r, lv) {
      const m = r.int(5, 20), n = r.pick([4, 5, 6, 8]); let dev; do { dev = []; for (let i = 0; i < n - 1; i++) dev.push(r.int(-4, 4)); dev.push(-dev.reduce((s, v) => s + v, 0)); } while (Math.abs(dev[n - 1]) > 6); const data = dev.map((v) => m + v), S = dev.reduce((s, v) => s + v * v, 0), varr = S / n, ask = r.pick(['var', 'sd']);
      if (ask === 'sd' && !Number.isInteger(Math.sqrt(varr))) return SK.simpangan(r, lv);
      const ans = ask === 'var' ? varr : Math.sqrt(varr); if (!ok2(ans)) return SK.simpangan(r, lv);
      return SD.num(r, { stem: 'Data: ' + data.join(', ') + '. ' + (ask === 'var' ? 'Varians (populasi) data tersebut adalah ….' : 'Simpangan baku (populasi) data tersebut adalah ….'), ans: v2(ans), wrong: ask === 'var' ? [[v2(Math.sqrt(varr)), 'Itu simpangan baku; varians adalah rata-rata kuadrat simpangan (tanpa akar).'], [v2(S / (n - 1)), 'Untuk **populasi** dibagi $n$ (bukan $n-1$, itu untuk sampel).'], [v2(S), 'Jumlah kuadrat simpangan masih harus dibagi $n=' + n + '$.'], [v2(dev.reduce((s, v) => s + Math.abs(v), 0) / n), 'Itu simpangan rata-rata; varians memakai kuadrat.'], [v2(dev.reduce((s, v) => s + v, 0) / n + varr + 1), 'Jumlah simpangan tak bertanda selalu 0; kuadratkan dulu.']].filter((w) => Math.abs(w[0] - v2(ans)) > 1e-9) : [[v2(varr), 'Itu varians; simpangan baku adalah akarnya.'], [v2(S / (n - 1) > 0 ? Math.sqrt(S / (n - 1)) : 0), 'Untuk populasi dibagi $n$, bukan $n-1$.'], [v2(Math.sqrt(S)), 'Bagi dengan $n$ sebelum diakarkan.'], [v2(dev.reduce((s, v) => s + Math.abs(v), 0) / n), 'Itu simpangan rata-rata, bukan simpangan baku.'], [v2(ans + 1), 'Hitungan meleset.']].filter((w) => Math.abs(w[0] - v2(ans)) > 1e-9), okWhy: 'Benar. Rata-rata ' + m + '; $\\sum(x-\\bar x)^2=' + S + '$; varians $\\frac{' + S + '}{' + n + '}=' + id(v2(varr)) + '$' + (ask === 'sd' ? ', simpangan baku $=' + id(v2(ans)) + '$.' : '.'), intuition: 'Varians mengukur **sebaran** data terhadap mean: rata-rata kuadrat selisih $\\sigma^2=\\frac{\\sum(x_i-\\bar x)^2}{n}$. Simpangan baku $\\sigma=\\sqrt{\\sigma^2}$ memiliki satuan yang sama dengan data. Selisih dikuadratkan agar yang negatif dan positif tidak saling menghapus.', steps: ['Cari mean dulu. Jumlahkan data: $' + data.join('+') + '=' + m * n + '$.',
  'Bagi banyak data: $\\frac{' + m * n + '}{' + n + '}=' + m + '$.',
  'Simpangan = data dikurangi mean: ' + data.map((v, i) => '$' + v + '-' + m + '=' + dev[i] + '$').join(', ') + '.',
  'Kuadratkan tiap simpangan supaya tidak ada yang negatif: ' + dev.map((v) => '$(' + v + ')^2=' + v * v + '$').join(', ') + '.',
  'Jumlahkan kuadratnya: $' + dev.map((v) => v * v).join('+') + '=' + S + '$.',
  'Varians = jumlah itu dibagi banyak data: $\\frac{' + S + '}{' + n + '}=' + id(v2(varr)) + '$.',
  ...(ask === 'var' ? [] : ['Simpangan baku = akar dari varians: $\\sqrt{' + id(varr) + '}=' + id(v2(ans)) + '$.'])], hints: ['Cari mean dulu.', 'Kuadratkan selisih.'], plot: tb(['x', 'x − mean', '(x − mean)²'], data.slice(0, 6).map((v, i) => [v, dev[i], dev[i] * dev[i]]), 'Simpangan'), check: () => { const mu = data.reduce((s, v) => s + v, 0) / n, vv = data.reduce((s, v) => s + (v - mu) * (v - mu), 0) / n; return ask === 'var' ? vv : Math.sqrt(vv); } });
    },
  };
  SD.topic({ id: 'sma10-statkel', cls: 10, title: 'Statistika data berkelompok', blurb: 'Histogram, mean, median, modus, kuartil, varians dan simpangan baku',
    gen: (r, lv) => SK[r.pick(lv === 1 ? ['rataan', 'modus', 'simpangan'] : ['rataan', 'median', 'modus', 'simpangan'])](r, lv) });
  SD.materi('sma10-statkel', {
    intuisi: R`Bila data sangat banyak, kita **mengelompokkan** ke dalam kelas (mis. 41–50, 51–60) dan hanya mencatat frekuensinya (**histogram**). Karena nilai asli hilang, tiap kelas diwakili **titik tengahnya**. **Mean** adalah rata-rata tertimbang titik tengah. **Median, kuartil, dan modus** diperoleh dengan **interpolasi** di dalam kelas yang relevan dengan tepi bawah $=$ batas bawah $-0{,}5$. **Varians** dan **simpangan baku** mengukur sebaran terhadap mean.`,
    konteks: R`Dipakai membaca hasil survei, nilai ujian, gaji, dan data sensor; dasar sains data. **Prasyarat kalkulus**: mean data kontinu adalah **integral** $\int xf(x)\,dx$, median adalah titik yang membagi luas kurva menjadi dua; varians dan distribusi normal dibangun di atas konsep ini (lihat Statistika Inferensial Kelas 12).`,
    rumus: [
      [R`\bar x=\frac{\sum f_ix_i}{\sum f_i},\qquad x_i=\frac{\text{batas bawah}+\text{batas atas}}2`, R`$x_i$ titik tengah kelas, $f_i$ frekuensi.`],
      [R`Me=L+\frac{\frac n2-F}{f}\,p`, R`$L$ tepi bawah kelas median, $F$ frekuensi kumulatif sebelum kelas, $f$ frekuensi kelas, $p$ panjang kelas.`],
      [R`Q_i=L+\frac{\frac{in}{4}-F}{f}\,p\quad(i=1,2,3)`, R`Kuartil dengan cara yang sama ($Q_2=Me$).`],
      [R`Mo=L+\frac{d_1}{d_1+d_2}\,p`, R`$d_1=f-f_{\text{sebelum}}$, $d_2=f-f_{\text{sesudah}}$ pada kelas dengan $f$ terbesar.`],
      [R`\sigma^2=\frac{\sum(x_i-\bar x)^2}{n}=\frac{\sum f_ix_i^2}{n}-\bar x^2,\qquad \sigma=\sqrt{\sigma^2}`, R`Varians dan simpangan baku (populasi); untuk sampel pembagi $n-1$.`],
    ],
    contoh: [
      { judul: 'Mean dan median data berkelompok (pemanasan)', soal: R`Frekuensi nilai: 41–50: 4; 51–60: 6; 61–70: 10; 71–80: 8; 81–90: 2. Hitung mean dan median.`,
        grafik: SD.fig(Fig.bars({ cats: ['41-50', '51-60', '61-70', '71-80', '81-90'], series: [{ name: 'frekuensi', vals: [4, 6, 10, 8, 2] }], max: 12, step: 2 }), R`Kelas 61–70 paling ramai.`),
        langkah: [
          [R`\sum f_ix_i=4(45{,}5)+6(55{,}5)+10(65{,}5)+8(75{,}5)+2(85{,}5)=182+333+655+604+171=1945`, 'Titik tengah 45,5; 55,5; 65,5; 75,5; 85,5.'],
          [R`\bar x=\frac{1945}{30}=64{,}83`, '$n=4+6+10+8+2=30$.'],
          [R`\tfrac n2=15,\quad F=4+6=10`, 'Kelas median 61–70 (kumulatif mencapai 20 ≥ 15).'],
          [R`Me=60{,}5+\frac{15-10}{10}\cdot10=65{,}5`, 'Tepi bawah $=61-0{,}5=60{,}5$.'],
        ], hasil: R`Mean $\approx64{,}83$; median $65{,}5$.`, cek: () => 4 * 45.5 + 6 * 55.5 + 10 * 65.5 + 8 * 75.5 + 2 * 85.5 === 1945 && Math.abs(1945 / 30 - 64.8333) < 1e-3 && 60.5 + (5 / 10) * 10 === 65.5 },
      { judul: 'Modus dan simpangan baku (jebakan ujian)', soal: R`Dari data pada contoh sebelumnya hitung modus. Lalu hitung simpangan baku data 4, 6, 8, 10, 12.`,
        grafik: SD.fig(tb(['Data', 'x − 8', '(x − 8)²'], [[4, -4, 16], [6, -2, 4], [8, 0, 0], [10, 2, 4], [12, 4, 16]], 'Mean 8'), R`Jumlah kuadrat simpangan 40.`),
        langkah: [
          [R`d_1=10-6=4,\quad d_2=10-8=2`, 'Kelas modus 61–70 ($f=10$).'],
          [R`Mo=60{,}5+\frac{4}{4+2}\cdot10=67{,}17`, 'Tetangga kanan (frekuensi 8) lebih ramai daripada tetangga kiri (6), sehingga modus bergeser ke kanan dari tengah kelas (65,5).'],
          [R`\bar x=8,\quad \sum(x-\bar x)^2=40`, 'Simpangan: −4, −2, 0, 2, 4.'],
          [R`\sigma=\sqrt{40/5}=\sqrt8\approx2{,}83`, 'Varians 8, akar 2,83.'],
        ], hasil: R`Modus $\approx67{,}17$; $\sigma\approx2{,}83$.`, cek: () => Math.abs(60.5 + (4 / 6) * 10 - 67.1667) < 1e-3 && 16 + 4 + 0 + 4 + 16 === 40 && Math.abs(Math.sqrt(8) - 2.8284) < 1e-3 },
    ],
    jebakan: [
      [R`Memakai batas bawah (bukan tepi bawah) pada rumus median/modus.`, R`Tepi bawah $=$ batas bawah $-0{,}5$ untuk data bulat.`],
      [R`Rata-rata dari titik tengah tanpa frekuensi.`, R`Kalikan dengan frekuensi lalu bagi $\sum f$.`],
      [R`Frekuensi kumulatif $F$ sampai (termasuk) kelas median.`, R`$F$ adalah kumulatif **sebelum** kelas median.`],
      [R`Varians sama dengan simpangan baku.`, R`Simpangan baku adalah akar varians.`],
      [R`Membagi varians dengan $n$ untuk sampel.`, R`Untuk sampel dibagi $n-1$; sebutkan jenis data.`],
    ],
    pra: ['sd6-pemusatan', 'smp8-statpeluang', 'sma10-eksplog'], lanjut: ['sma12-inferensial', 'sma12-peluang'],
  });
})();

;
