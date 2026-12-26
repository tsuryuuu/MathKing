/* gen_integral2.js */
/* gen_integral2.js: Integral tentu dan Teorema Dasar Kalkulus. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G, N = KC.num;
  const { X, num, add, mul, pow, sub, div, neg, sqrt, exp, ln, abs, S } = A;
  const T = KC.T, q = (n, d = 1) => new Q(n, d), SUK = G.SUK;
  const PI = A.PI, E = A.E, pi = (n, d = 1) => mul(q(n, d), PI);

  // selang "bagus" per kelas suku (supaya F(b) dan F(a) tetap bisa dihitung tangan)
  const BND = {
    poly: [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [-1, 1], [-1, 2], [-2, 2], [2, 4], [-2, 1]],
    sqrt: [[0, 1], [0, 4], [1, 4], [0, 9], [1, 9], [4, 9]],
    invsqrt: [[1, 4], [1, 9], [4, 9]],
    neg: [[1, 2], [1, 3], [2, 4], [1, 4]],
    inv: [[1, 2], [1, 4], [2, 4], [1, E], [E, pow(E, 2)]],
    exp: [[0, 1], [-1, 1], [0, 2], [-1, 0]],
    trig: [[0, pi(1, 2)], [0, PI], [pi(1, 2), PI], [0, pi(2)], [PI, pi(2)]],
    sec2: [[0, pi(1, 4)]],
    ax: [[0, 1], [0, 2], [1, 2]],
  };
  const CLS = { pow: 'poly', cst: null, neg: 'neg', sqrt: 'sqrt', invsqrt: 'invsqrt', inv: 'inv', exp: 'exp', sin: 'trig', cos: 'trig', sec2: 'sec2', ax: 'ax' };
  const key = (iv) => iv.map((z) => A.constVal(A.C(z)).toFixed(6)).join(',');
  const pickBound = (r, classes) => {
    const lists = classes.map((c) => BND[c]), first = lists[0] || BND.poly;
    const ok = first.filter((iv) => lists.every((l) => l.some((w) => key(w) === key(iv))));
    return ok.length ? r.pick(ok) : null;
  };
  const INTU_T = "Bayangkan $F$ sebagai odometer: turunannya $F'=f$ adalah kecepatan. Total pertambahan dari $a$ sampai $b$ adalah pembacaan akhir dikurangi pembacaan awal, yaitu $F(b)-F(a)$. Itulah Teorema Dasar Kalkulus: integral tentu (luas bertanda di bawah kurva) dihitung dari selisih antiturunan di kedua ujung selang. Bagian kurva di atas sumbu-$x$ menyumbang positif, bagian di bawah menyumbang negatif.";
  const HT = ['Cari dulu antiturunan $F(x)$. Konstanta $C$ tidak perlu ditulis, karena akan saling meniadakan saat dikurangkan.', 'Teorema Dasar Kalkulus: $\\int_a^b f(x)\\,dx=F(b)-F(a)$. Batas atas dikurangi batas bawah.', 'Hitung $F(b)$ dan $F(a)$ secara terpisah, beri kurung saat mengurangkan, lalu sederhanakan.'];
  const tentuGo = (r, terms, bound, o = {}) => { const C = G.combine(terms); return G.anti(r, Object.assign({ F: C.g, f: C.f, mist: C.mist, mode: 'def', bound, intuition: INTU_T, hints: HT, steps: G.sukuSteps(terms) }, o)); };

  const tL1 = (r) => {
    const terms = r.sample([1, 2, 3, 4], r.int(2, 3)).map((p) => SUK.pow(r, r.chance(0.6), p));
    if (r.chance(0.4)) terms.push(SUK.cst(r));
    return tentuGo(r, terms, pickBound(r, ['poly']));
  };
  const tL2 = (r) => {
    for (let t = 0; t < 20; t++) {
      const k = r.pick(['sqrt', 'invsqrt', 'neg', 'inv', 'exp', 'sin', 'cos', 'sec2', 'ax']), cl = CLS[k];
      const terms = [SUK[k](r)], flat = cl === 'trig' || cl === 'sec2';
      if (!flat) { const np = r.int(0, 2); r.sample([1, 2, 3], np).forEach((p) => terms.push(SUK.pow(r, true, p))); }
      else if (r.chance(0.6)) terms.push(SUK.cst(r));
      if (k === 'sin' || k === 'cos') terms.push(SUK[k === 'sin' ? 'cos' : 'sin'](r));
      if (terms.length < 2) terms.push(SUK.pow(r, true, r.int(1, 3)));
      const classes = [...new Set(terms.map((u, i) => (i === 0 ? cl : null)).filter(Boolean))];
      const bd = pickBound(r, classes.length ? classes : ['poly']); if (!bd) continue;
      return tentuGo(r, terms, bd);
    }
    throw new Error('tidak menemukan selang');
  };
  // ---- L3: kombinasi dua jenis suku, simetri, nilai mutlak, dan sifat-sifat integral tentu
  const PAIRS = [['sin', 'cos'], ['exp', 'sqrt'], ['exp', 'inv'], ['sqrt', 'inv'], ['sqrt', 'neg'], ['inv', 'neg'], ['exp', 'neg']];
  const symmetric = (r) => {
    const a = r.int(1, 3), o = r.pick([1, 3]), e = r.pick([0, 2, 4]);
    const c1 = r.nz(-3, 3) * (o + 1), c2 = r.nz(-3, 3) * (e + 1);
    const odd = SUK.pow(r, true, o), ev = e === 0 ? SUK.cst(r) : SUK.pow(r, true, e);
    const xq = (k) => (k === 0 ? num(1) : k === 1 ? X : pow(X, k));
    const f = S(add(mul(c1, xq(o)), mul(c2, xq(e)))), F = add(mul(c1 / (o + 1), xq(o + 1)), mul(c2 / (e + 1), xq(e + 1)));
    const evenInt = 2 * (c2 / (e + 1)) * Math.pow(a, e + 1);
    return G.anti(r, {
      F, f, mode: 'def', bound: [-a, a], intuition: INTU_T + ' Pada selang yang simetris terhadap $0$, suku ganjil (grafiknya "berputar" 180°) saling meniadakan, sedangkan suku genap menyumbang dua kali luas separuh selang.',
      hints: ['Perhatikan selangnya: $[-' + a + ',' + a + ']$ simetris terhadap $0$. Pisahkan suku ganjil dan suku genap.', 'Fungsi ganjil: $\\int_{-a}^{a}f\\,dx=0$. Fungsi genap: $\\int_{-a}^{a}f\\,dx=2\\int_0^{a}f\\,dx$.', 'Cukup hitung integral suku genap dari $0$ sampai $' + a + '$, lalu kalikan $2$. Boleh juga langsung memakai antiturunan.'],
      steps: () => ['Suku $' + T(S(mul(c1, xq(o)))) + '$ berpangkat ganjil: integralnya pada $[-' + a + ',' + a + ']$ bernilai $0$.', 'Suku ' + (e === 0 ? '$' + c2 + '$' : '$' + T(S(mul(c2, xq(e)))) + '$') + ' berpangkat genap: cukup hitung dari $0$ sampai $' + a + '$ lalu dikali $2$.', 'Antiturunan seluruhnya: $F(x)=' + T(S(F)) + '$.'],
      mist: [[add(mul(c1 / (o + 1), pow(X, o + 1))), 'Suku ganjil keliru dianggap membawa hasil.']],
      ext: [[num(0), 'Seluruh integran dianggap fungsi ganjil sehingga hasilnya $0$. Hanya suku berpangkat ganjil yang saling meniadakan; suku genap tetap menyumbang.'], [num(evenInt / 2), 'Suku genap dihitung hanya dari $0$ sampai $' + a + '$ (setengah selang) dan faktor $2$ terlupa.']],
    });
  };
  const absProblem = (r) => {
    const c = r.int(0, 2), a = c - r.int(1, 3), b = c + r.int(1, 3), L = (c - a) * (c - a), R = (b - c) * (b - c);
    const f = abs(sub(X, c)), F = mul(q(1, 2), sub(X, c), abs(sub(X, c)));
    const signed = (R - L) / 2, wrong2 = (b - a) * (b - a) / 2;
    return G.anti(r, {
      F, f, mode: 'def', bound: [a, b], breaks: [c], intuition: INTU_T + ' Nilai mutlak membuat grafik patah di $x=' + c + '$; pada selang yang melewati titik patah, integralnya harus dipecah.',
      hints: ['Nilai mutlak berubah rumus di $x=' + c + '$: $|x-' + c + '|=x-' + c + '$ untuk $x\\ge' + c + '$ dan $-(x-' + c + ')$ untuk $x<' + c + '$.', 'Pecah integral menjadi $\\int_{' + a + '}^{' + c + '}$ dan $\\int_{' + c + '}^{' + b + '}$, masing-masing dengan rumus tanpa nilai mutlak.', 'Kedua bagian adalah luas segitiga siku-siku, sehingga hasilnya selalu positif.'],
      steps: () => ['Pecah di titik patah $x=' + c + '$: $\\int_{' + a + '}^{' + b + '}|x-' + c + '|\\,dx=\\int_{' + a + '}^{' + c + '}-(x-' + c + ')\\,dx+\\int_{' + c + '}^{' + b + '}(x-' + c + ')\\,dx$.', 'Bagian kiri: $\\frac{(' + (c - a) + ')^{2}}{2}=' + (L / 2) + '$. Bagian kanan: $\\frac{(' + (b - c) + ')^{2}}{2}=' + (R / 2) + '$.', 'Jumlahkan kedua bagian (keduanya positif).'],
      mist: [[mul(q(1, 2), pow(sub(X, c), 2)), 'Tanda nilai mutlak diabaikan: $|x-' + c + '|$ diganti $x-' + c + '$ pada seluruh selang. Bagian kiri jadi bernilai negatif.']],
      ext: [[num(wrong2), 'Dianggap satu segitiga dengan alas seluruh selang: $\\frac{(' + (b - a) + ')^{2}}{2}$. Padahal ada dua segitiga dengan alas masing-masing $' + (c - a) + '$ dan $' + (b - c) + '$.'], [num(R / 2), 'Hanya bagian setelah titik patah yang dihitung.'], [num(L / 2), 'Hanya bagian sebelum titik patah yang dihitung.']],
    });
  };
  // soal sifat integral tentu dengan fungsi nyata f(x)=2x+k, g(x)=3x^2+m (nilai-nilainya bulat)
  const propProblem = (r) => {
    const k = r.int(-3, 4), m = r.int(-2, 3), a = r.int(0, 1), b = a + r.int(1, 2), c = b + r.int(1, 2);
    const Fi = (lo, hi) => hi * hi - lo * lo + k * (hi - lo), Gi = (lo, hi) => hi * hi * hi - lo * lo * lo + m * (hi - lo);
    const P1 = Fi(a, b), P2 = Fi(b, c), R = Gi(a, b), c2 = r.pick([2, 3, 4]), w = r.int(1, 5);
    const I = (lo, hi, fn) => '\\int_{' + lo + '}^{' + hi + '} ' + fn + '\\,dx';
    let stem, ans, wrongs, steps, hints, real;
    if (w === 1) {
      stem = 'Diketahui $' + I(a, b, 'f(x)') + '=' + P1 + '$ dan $' + I(b, c, 'f(x)') + '=' + P2 + '$. Hitung $' + I(a, c, 'f(x)') + '$.'; ans = P1 + P2; real = () => N.integrate((x) => 2 * x + k, a, c);
      wrongs = [[P1 - P2, 'Dua bagian selang dikurangkan. Sifat penjumlahan selang: $\\int_a^c=\\int_a^b+\\int_b^c$.'], [-(P1 + P2), 'Tanda berbalik, seolah batasnya ditukar. Batasnya sudah $' + a + '\\to' + c + '$.'], [P2 - P1, 'Urutan pengurangan keliru. Kedua bagian dijumlahkan.']];
      steps = ['Sifat penjumlahan selang: $\\int_{' + a + '}^{' + c + '}f=\\int_{' + a + '}^{' + b + '}f+\\int_{' + b + '}^{' + c + '}f$.', 'Jumlahkan: $' + P1 + '+(' + P2 + ')=' + ans + '$.']; hints = ['Selang $[' + a + ',' + c + ']$ bisa dipecah di titik $' + b + '$.', '$\\int_a^c f=\\int_a^b f+\\int_b^c f$.', 'Jumlahkan kedua nilai yang diketahui.'];
    } else if (w === 2) {
      stem = 'Diketahui $' + I(a, b, 'f(x)') + '=' + P1 + '$ dan $' + I(b, c, 'f(x)') + '=' + P2 + '$. Hitung $' + I(c, a, 'f(x)') + '$.'; ans = -(P1 + P2); real = () => N.integrate((x) => 2 * x + k, c, a);
      wrongs = [[P1 + P2, 'Batas ditukar tetapi tanda tidak berubah. $\\int_c^a f=-\\int_a^c f$.'], [P1 - P2, 'Dua bagian selang dikurangkan, padahal harus dijumlahkan dulu.'], [P2 - P1, 'Urutan pengurangan keliru; kedua bagian dijumlahkan, lalu tanda dibalik.']];
      steps = ['Jumlahkan selang: $\\int_{' + a + '}^{' + c + '}f=' + P1 + '+(' + P2 + ')=' + (P1 + P2) + '$.', 'Batas ditukar mengubah tanda: $\\int_{' + c + '}^{' + a + '}f=-\\int_{' + a + '}^{' + c + '}f=' + ans + '$.']; hints = ['Pertama cari $\\int_{' + a + '}^{' + c + '}f$ dengan sifat penjumlahan selang.', 'Menukar batas atas dan bawah membalik tanda integral.', 'Hasilnya negatif dari jumlah kedua nilai.'];
    } else if (w === 3) {
      const u = r.pick([2, 3, 4]), v = r.pick([2, 3]);
      stem = 'Diketahui $' + I(a, b, 'f(x)') + '=' + P1 + '$ dan $' + I(a, b, 'g(x)') + '=' + R + '$. Hitung $' + I(a, b, '\\big(' + u + 'f(x)-' + v + 'g(x)\\big)') + '$.'; ans = u * P1 - v * R; real = () => N.integrate((x) => u * (2 * x + k) - v * (3 * x * x + m), a, b);
      wrongs = [[u * P1 + v * R, 'Tanda minus pada $g$ diabaikan. Integral bersifat linear: $\\int(uf-vg)=u\\int f-v\\int g$.'], [P1 - R, 'Faktor pengali $' + u + '$ dan $' + v + '$ terlupa. Konstanta boleh dikeluarkan dari integral, tetapi tetap ikut dikalikan.'], [u * (P1 - R), 'Faktor $' + u + '$ dipakai untuk kedua bagian. Setiap fungsi memiliki pengalinya sendiri.'], [u * P1 - R, 'Faktor $' + v + '$ pada $g$ terlupa.']];
      steps = ['Linearitas: $\\int_{' + a + '}^{' + b + '}(' + u + 'f-' + v + 'g)=' + u + '\\int f-' + v + '\\int g$.', 'Substitusi nilai: $' + u + '\\cdot' + P1 + '-' + v + '\\cdot(' + R + ')=' + ans + '$.']; hints = ['Integral bersifat linear: konstanta pengali boleh dikeluarkan, dan penjumlahan dipecah.', '$\\int(uf-vg)=u\\int f-v\\int g$.', 'Masukkan dua nilai yang diketahui.'];
    } else if (w === 4) {
      stem = 'Diketahui $' + I(a, b, 'f(x)') + '=' + P1 + '$. Hitung $' + I(a, b, '\\big(f(x)+' + c2 + '\\big)') + '$.'; ans = P1 + c2 * (b - a); real = () => N.integrate((x) => 2 * x + k + c2, a, b);
      wrongs = [[P1 + c2, 'Konstanta $' + c2 + '$ hanya ditambahkan sekali. $\\int_a^b c\\,dx=c\\,(b-a)$, jadi harus dikali panjang selang $(' + (b - a) + ')$.'], [c2 * P1, 'Konstanta dikalikan ke hasil integral $f$. Padahal $' + c2 + '$ ditambahkan ke $f$, bukan mengalikannya.'], [P1 + c2 * b, 'Konstanta dikali batas atas saja. Seharusnya dikali $b-a$ (batas atas dikurangi bawah).']];
      steps = ['Pecah: $\\int_{' + a + '}^{' + b + '}(f+' + c2 + ')=\\int_{' + a + '}^{' + b + '}f+\\int_{' + a + '}^{' + b + '}' + c2 + '\\,dx$.', 'Suku kedua: $' + c2 + '(' + b + '-' + a + ')=' + (c2 * (b - a)) + '$.', 'Jumlahkan: $' + P1 + '+' + (c2 * (b - a)) + '=' + ans + '$.']; hints = ['Pecah integral menjadi dua: satu untuk $f$ dan satu untuk konstanta.', '$\\int_a^b c\\,dx=c(b-a)$: konstanta dikali panjang selang.', 'Jumlahkan kedua hasil.'];
    } else {
      stem = 'Diketahui $' + I(b, a, 'f(x)') + '=' + (-P1) + '$ dan $' + I(a, c, 'f(x)') + '=' + (P1 + P2) + '$. Hitung $' + I(b, c, 'f(x)') + '$.'; ans = P2; real = () => N.integrate((x) => 2 * x + k, b, c);
      wrongs = [[-P1 - (P1 + P2), 'Tanda $\\int_b^a$ dipakai apa adanya. Padahal $\\int_b^a f=-\\int_a^b f$, jadi $\\int_a^b f=' + P1 + '$.'], [-P1 + (P1 + P2) + 2 * P1, 'Penggunaan tanda yang berantai keliru.'], [-(P2), 'Tanda hasil terbalik.']];
      steps = ['Batas ditukar: $\\int_{' + a + '}^{' + b + '}f=-\\int_{' + b + '}^{' + a + '}f=' + P1 + '$.', 'Pecah selang: $\\int_{' + a + '}^{' + c + '}f=\\int_{' + a + '}^{' + b + '}f+\\int_{' + b + '}^{' + c + '}f$, sehingga $\\int_{' + b + '}^{' + c + '}f=' + (P1 + P2) + '-' + P1 + '=' + P2 + '$.']; hints = ['Ubah dulu $\\int_{' + b + '}^{' + a + '}$ menjadi $\\int_{' + a + '}^{' + b + '}$ (tanda berbalik).', 'Pakai $\\int_a^c=\\int_a^b+\\int_b^c$.', 'Selesaikan untuk $\\int_b^c$.'];
    }
    const wr = KC.uniq(wrongs.filter((x) => x[0] !== ans).map((x) => ({ q: q(x[0]), why: x[1] })), ['q' + q(ans).toString()]);
    return {
      stem, options: [{ q: q(ans), ok: true, why: 'Benar. ' + steps[steps.length - 1].replace(/^[^$]*/, '') }].concat(wr.slice(0, 4)),
      typed: { kind: 'number', value: ans }, intuition: INTU_T, hints, steps,
      verify: () => { const nu = real(), ok = Math.abs(nu - ans) < 1e-7; return { ok, detail: 'Mesin membentuk fungsi nyata yang cocok dengan data soal, lalu mengintegralkannya secara numerik: ' + KC.fmt(nu, 6) + ' dibandingkan ' + ans + (ok ? ' ✓' : ' ✗') }; },
    };
  };
  const tL3 = (r) => {
    const w = r.int(1, 6);
    if (w === 1) return symmetric(r);
    if (w === 2) return absProblem(r);
    if (w >= 5) return propProblem(r);
    for (let t = 0; t < 20; t++) {
      const [k1, k2] = r.pick(PAIRS), terms = [SUK[k1](r), SUK[k2](r)];
      if (r.chance(0.5)) terms.push(SUK.pow(r, true, r.int(1, 2)));
      const classes = [...new Set(terms.map((u, i) => (i < 2 ? CLS[i === 0 ? k1 : k2] : null)).filter(Boolean))];
      const bd = pickBound(r, classes); if (!bd) continue;
      return tentuGo(r, terms, bd);
    }
    throw new Error('tidak menemukan selang');
  };
  KC.register({
    id: 'int-tentu', group: 'integral', title: 'Integral tentu dan Teorema Dasar Kalkulus', blurb: 'Luas bertanda: $\\int_a^b f=F(b)-F(a)$',
    materi: {
      ringkas: 'Integral tentu $\\int_a^b f(x)\\,dx$ mengukur luas bertanda antara grafik $f$ dan sumbu-$x$ dari $x=a$ sampai $x=b$: bagian di atas sumbu bernilai positif, di bawah sumbu bernilai negatif. Teorema Dasar Kalkulus mengubah pekerjaan menjumlah jutaan potongan tipis menjadi sebuah selisih: bila $F\'=f$, maka $\\int_a^b f=F(b)-F(a)$.',
      rumus: ['$\\int_a^b f(x)\\,dx=F(b)-F(a)=\\Big[F(x)\\Big]_a^b$', '$\\int_a^a f=0,\\qquad\\int_b^a f=-\\int_a^b f,\\qquad\\int_a^c f=\\int_a^b f+\\int_b^c f$', '$\\int_a^b\\big(\\alpha f+\\beta g\\big)=\\alpha\\int_a^b f+\\beta\\int_a^b g,\\qquad\\int_a^b c\\,dx=c(b-a)$', 'Fungsi ganjil: $\\int_{-a}^{a}f=0$. Fungsi genap: $\\int_{-a}^{a}f=2\\int_0^{a}f$.'],
      salah: ['Batas atas dan bawah tertukar (hasil berbalik tanda).', 'Hanya memakai $F(b)$ dan melupakan $F(a)$.', 'Menjumlahkan $F(b)+F(a)$ padahal harus dikurangkan.', 'Mengira integral konstanta $c$ pada $[a,b]$ adalah $c$, padahal $c(b-a)$.', 'Mengabaikan nilai mutlak sehingga bagian yang negatif ikut mengurangi.', 'Menganggap seluruh integran ganjil (hasil $0$) padahal ada suku genap.'],
    },
    gen(r, level) { return level === 1 ? tL1(r) : level === 2 ? tL2(r) : tL3(r); },
  });
})();

;
