/* gen_turunan1a.js */
/* gen_turunan1a.js: Turunan - aturan pangkat dan aturan hasil kali. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G, P = KC.P;
  const { X, num, add, mul, pow, sub, div, sqrt, exp, ln, sin, cos, S } = A;
  const T = KC.T, D = G.D, qx = G.qx;
  const Dd = (n) => S(D(n));

  // ================================================================= tur-pangkat
  const INTU_P = 'Turunan mengukur seberapa cepat nilai berubah ketika $x$ bergerak sedikit. Bayangkan persegi bersisi $x$: saat sisinya bertambah sedikit, luasnya $x^{2}$ bertambah kira-kira $2x$ kali tambahan itu (dua strip tipis selebar $x$). Pola yang sama berlaku untuk $x^{n}$: laju perubahannya $n\\,x^{n-1}$. Pangkat lama menjadi pengali, lalu pangkat turun satu. Konstanta tidak berubah, jadi laju perubahannya nol.';
  const pc = (t) => Q.c(t.p);
  const sgn = (n) => (n < 0 ? '-' : '+') + Math.abs(n);
  const mistPow = (Tm) => {
    const dT = Tm.filter((t) => !pc(t).isZero()), c0 = Tm.find((t) => pc(t).isZero()), L = [];
    const mk = (fn) => G.sum(dT.map(fn));
    L.push([mk((t) => mul(Q.c(t.c).mul(t.p), pow(X, t.p))), 'Pangkat tidak diturunkan: setelah dikali pangkat lama, pangkat baru harus dikurangi satu, jadi $x^{p}$ menjadi $x^{p-1}$.']);
    L.push([mk((t) => G.tm(t.c, pc(t).sub(1))), 'Pangkat lama lupa dijadikan pengali. Rumusnya $\\frac{d}{dx}(c\\,x^{p})=c\\cdot p\\cdot x^{p-1}$, bukan $c\\,x^{p-1}$.']);
    L.push([mk((t) => G.tm(Q.c(t.c).mul(t.p), pc(t).add(1))), 'Pangkat justru dinaikkan satu. Pada turunan, pangkat harus turun satu.']);
    if (!dT.some((t) => pc(t).eq(-1))) L.push([mk((t) => G.tm(Q.c(t.c).div(pc(t).add(1)), pc(t).add(1))), 'Ini rumus integral (pangkat naik satu lalu dibagi pangkat baru), bukan turunan. Turunan bekerja ke arah sebaliknya.']);
    if (c0) L.push([G.sum(dT.map((t) => G.tmD(t.c, t.p)).concat([A.numQ(Q.c(c0.c))])), 'Konstanta $' + qx(c0.c) + '$ ikut terbawa ke hasil. Turunan konstanta adalah $0$ karena nilainya tidak berubah.']);
    if (dT.some((t) => pc(t).sign() < 0)) L.push([mk((t) => (pc(t).sign() < 0 ? G.tm(Q.c(t.c).mul(pc(t).abs()), pc(t).sub(1)) : G.tmD(t.c, t.p))), 'Tanda minus dari pangkat negatif hilang. Untuk $x^{-k}$ turunannya adalah $-k\\,x^{-k-1}$.']);
    L.push([mk((t) => G.tm(t.p, pc(t).sub(1))), 'Koefisien $c$ tertinggal. Koefisien tetap ikut mengalikan hasil turunan.']);
    return L;
  };
  const stepsPow = (Tm, intro) => () => [intro, 'Aturan pangkat: untuk $c\\,x^{p}$, pangkat lama $p$ turun menjadi pengali lalu pangkatnya dikurangi $1$. Turunan penjumlahan dikerjakan suku demi suku.'].concat(Tm.map((t, i) => { const c = Q.c(t.c), p = pc(t); if (p.isZero()) return 'Suku ke-' + (i + 1) + ', $' + G.sumTex([t]) + '$: angka tetap, turunannya $0$.'; const k = c.mul(p), p1 = p.sub(1), br = (z) => (z.sign() < 0 ? '(' + G.qx(z) + ')' : G.qx(z)); return 'Suku ke-' + (i + 1) + ', $' + G.sumTex([t]) + '$: pengali $' + br(c) + '\\times ' + br(p) + '=' + G.qx(k) + '$, pangkat baru $' + G.qx(p) + '-1=' + G.qx(p1) + '$, hasilnya $' + G.sumTex([{ c: k, p: p1 }]) + '$.'; }), ["Jumlahkan semua hasil suku menjadi $f'(x)$."]);
  const ptRoot = (r, Tm) => { const ds = Tm.map((t) => pc(t).d); return ds.includes(2) && ds.includes(3) ? 1 : ds.includes(2) ? r.pick([1, 4, 9]) : ds.includes(3) ? r.pick([1, 8]) : Tm.some((t) => pc(t).sign() < 0) ? r.pick([-2, -1, 1, 2, 3]) : r.pick([-2, -1, 0, 1, 2, 3]); };
  const HP1 = ['Turunkan suku demi suku. Pangkat berapa yang akan menjadi pengali?', 'Untuk $c\\,x^{n}$: kalikan $c$ dengan $n$, lalu turunkan pangkatnya menjadi $n-1$.', 'Suku konstanta (tanpa $x$) turunannya $0$.'];
  const HP2 = ['Tulis ulang setiap suku sebagai $c\\,x^{p}$: akar menjadi pangkat pecahan, pecahan menjadi pangkat negatif.', 'Pakai $\\frac{d}{dx}(c\\,x^{p})=c\\,p\\,x^{p-1}$ pada tiap suku. Hati-hati dengan tanda untuk pangkat negatif.', 'Rapikan hasilnya: pangkat pecahan boleh ditulis kembali sebagai akar.'];
  const withTerms = (r, Tm, f, o) => G.deriv(r, Object.assign({ f, mist: mistPow(Tm), intuition: INTU_P, hints: HP2, dom: [0.4, 2.4], pt: ptRoot(r, Tm), steps: stepsPow(Tm, 'Tulis ulang sebagai jumlah suku pangkat: $f(x)=' + G.sumTex(Tm) + '$.') }, o || {}));

  const pwL1 = (r) => {
    const n = r.int(2, 5), m = r.int(1, n - 1), c0 = r.chance(0.7) ? r.nz(-9, 9) : 0;
    const Tm = [{ c: r.nz(-6, 6), p: n }, { c: r.nz(-7, 7), p: m }].concat(c0 ? [{ c: c0, p: 0 }] : []);
    return withTerms(r, Tm, G.sum(Tm.map((t) => G.tm(t.c, t.p))), { hints: HP1, steps: stepsPow(Tm, 'Turunkan setiap suku secara terpisah.'), dom: [-2, 2] });
  };
  const POOL2 = [[1, 2], [3, 2], [-1, 1], [-2, 1], [-1, 2], [1, 3], [2, 3], [3, 1], [4, 1], [5, 2], [-3, 1]];
  const pwL2 = (r) => {
    let ps; do { ps = r.sample(POOL2, 3).map(([n, d]) => new Q(n, d)); } while (!ps.some((p) => p.d !== 1) || !ps.some((p) => p.sign() < 0));
    const Tm = ps.map((p) => ({ c: p.d * r.nz(-3, 3), p })).sort((a, b) => b.p.cmp(a.p));
    return withTerms(r, Tm, G.sum(Tm.map((t) => G.tm(t.c, t.p))));
  };
  const pwL3a = (r) => { // (c1 x^m + c2)/x^s: pecah dulu
    const s = r.int(1, 3), m = s + r.int(1, 2), c1 = r.nz(-4, 4), c2 = r.nz(-6, 6), Tm = [{ c: c1, p: m - s }, { c: c2, p: -s }];
    const nu = G.sum([G.tm(c1, m), num(c2)]), de = pow(X, s);
    const extra = [[div(D(nu), D(de)), 'Pembilang dan penyebut diturunkan sendiri-sendiri lalu dibagi. Itu bukan aturan untuk pecahan; di sini cukup bagi setiap suku pembilang dengan $x^{' + s + '}$ lebih dulu.'], [div(D(nu), de), 'Hanya pembilang yang diturunkan dan penyebut dibiarkan. Setelah pecahan dipecah menjadi suku-suku pangkat, semua suku harus diturunkan.']];
    const mi = mistPow(Tm); mi.splice(0, 0, ...extra);
    return G.deriv(r, { f: div(nu, de), mist: mi, intuition: INTU_P, hints: ['Jangan buru-buru menurunkan pecahan. Bagi dulu setiap suku pembilang dengan penyebutnya.', 'Hasil pembagian berupa suku-suku $c\\,x^{p}$ (pangkat boleh negatif).', 'Turunkan tiap suku dengan aturan pangkat.'], pt: r.pick([-2, -1, 1, 2, 3]), dom: [0.4, 2.4], steps: stepsPow(Tm, 'Pecah pembilang: $f(x)=' + G.sumTex(Tm) + '$.') });
  };
  const pwL3b = (r) => { // (sqrt x + b)^2: jabarkan dulu
    const b = r.nz(-4, 4), s = sqrt(X), f = pow(add(s, b), 2), d = add(1, div(b, s)), e2 = 2 * b, ex = 'x' + sgn(e2) + '\\sqrt{x}' + sgn(b * b);
    const mist = [[mul(2, add(s, b)), 'Kuadrat diturunkan langsung menjadi $2(\\sqrt{x}' + sgn(b) + ')$ tanpa menurunkan bagian dalamnya. Cara aman: jabarkan dulu menjadi $' + ex + '$, lalu turunkan suku demi suku.'], [num(1), 'Suku silang $' + e2 + '\\sqrt{x}$ terlewat saat menjabarkan. $(\\sqrt{x}' + sgn(b) + ')^{2}$ bukan hanya $x' + sgn(b * b) + '$.'], [add(1, div(b, mul(2, s))), 'Turunan $' + e2 + '\\sqrt{x}$ ditulis $\\frac{' + b + '}{2\\sqrt{x}}$. Padahal $' + e2 + '\\cdot\\frac{1}{2\\sqrt{x}}=\\frac{' + b + '}{\\sqrt{x}}$.'], [add(1, div(e2, s)), 'Faktor $\\frac12$ dari pangkat $x^{1/2}$ tertinggal: $' + e2 + '\\cdot\\frac{1}{2}x^{-1/2}$ adalah $' + b + 'x^{-1/2}$, bukan $' + e2 + 'x^{-1/2}$.']];
    const Tm = [{ c: 1, p: 1 }, { c: e2, p: new Q(1, 2) }, { c: b * b, p: 0 }];
    return G.deriv(r, { f, d, mist, intuition: INTU_P, hints: ['Jabarkan kuadratnya terlebih dulu: $(\\sqrt{x}+b)^{2}=x+2b\\sqrt{x}+b^{2}$.', 'Tulis $\\sqrt{x}=x^{1/2}$ lalu turunkan suku demi suku.', 'Suku $b^{2}$ konstanta, turunannya $0$.'], pt: r.pick([1, 4, 9]), dom: [0.4, 2.4], steps: stepsPow(Tm, 'Jabarkan: $f(x)=' + ex + '$.') });
  };
  const pwL3c = (r) => { // x^k (sqrt x + a): jabarkan dulu
    const k = r.int(1, 3), a = r.nz(-5, 5), Tm = [{ c: 1, p: new Q(2 * k + 1, 2) }, { c: a, p: k }], s = sqrt(X);
    const mi = mistPow(Tm); mi.splice(0, 0, [mul(D(pow(X, k)), D(add(s, a))), 'Kedua faktor diturunkan lalu dikalikan. Turunan hasil kali bukan hasil kali turunan. Di sini jabarkan saja lalu pakai aturan pangkat.']);
    return G.deriv(r, { f: mul(pow(X, k), add(s, a)), mist: mi, intuition: INTU_P, hints: ['Kalikan masuk dulu: $x^{' + k + '}(\\sqrt{x}' + sgn(a) + ')$ menjadi dua suku pangkat.', 'Ingat $x^{' + k + '}\\cdot x^{1/2}=x^{' + qx(new Q(2 * k + 1, 2)) + '}$.', 'Turunkan tiap suku dengan aturan pangkat.'], pt: r.pick([1, 4, 9]), dom: [0.4, 2.4], steps: stepsPow(Tm, 'Jabarkan: $f(x)=' + G.sumTex(Tm) + '$.') });
  };
  KC.register({
    id: 'tur-pangkat', group: 'turunan', title: 'Aturan pangkat dan jumlah', blurb: 'Turunkan suku demi suku: pangkat jadi pengali, pangkat turun satu',
    materi: {
      ringkas: 'Turunan mengukur seberapa cepat $f(x)$ berubah saat $x$ bergerak sedikit; secara geometri itu kemiringan garis singgung. Untuk fungsi pangkat polanya sederhana: pangkat lama menjadi pengali, lalu pangkat turun satu. Akar dan pecahan tidak butuh aturan baru, cukup ditulis ulang sebagai pangkat dulu ($\\sqrt{x}=x^{1/2}$, $\\frac{1}{x^{2}}=x^{-2}$).',
      rumus: ['$\\dfrac{d}{dx}\\big(c\\,x^{n}\\big)=c\\,n\\,x^{n-1}$ untuk $n$ bulat, pecahan, atau negatif', "$\\dfrac{d}{dx}(c)=0$ dan $(f\\pm g)'=f'\\pm g'$", '$\\sqrt{x}=x^{1/2}$, $\\ \\dfrac{1}{x^{n}}=x^{-n}$, $\\ \\sqrt[3]{x}=x^{1/3}$ (tulis ulang sebelum menurunkan)'],
      salah: ['Pangkat tidak diturunkan, atau malah dinaikkan satu.', 'Pangkat lama lupa dijadikan pengali.', 'Pada pangkat negatif tanda minus hilang: $\\frac{d}{dx}x^{-2}=-2x^{-3}$, bukan $2x^{-3}$.', 'Konstanta ikut terbawa ke hasil padahal turunannya $0$.', 'Menurunkan pecahan atau kuadrat tanpa menjabarkan lebih dulu, padahal bisa disederhanakan menjadi jumlah suku pangkat.'],
    },
    gen(r, level) { return level === 1 ? pwL1(r) : level === 2 ? pwL2(r) : r.pick([pwL3a, pwL3b, pwL3c])(r); },
  });

  // ================================================================= tur-hasilkali
  const INTU_K = 'Bayangkan persegi panjang dengan sisi $u$ dan $v$ yang sama-sama sedang tumbuh. Luasnya $u\\,v$ bertambah lewat dua jalur: sisi $u$ memanjang (menambah strip seluas $u\'\\,v$) dan sisi $v$ memanjang (menambah strip seluas $u\\,v\'$). Pojok kecil di ujung bisa diabaikan. Jadi $(uv)\'=u\'v+u\\,v\'$: dua suku yang dijumlahkan, bukan $u\'v\'$.';
  const HK = ['Sebut kedua faktor $u$ dan $v$. Cari $u\'$ dan $v\'$ lebih dulu.', "Aturan hasil kali: $(uv)'=u'v+uv'$. Dua suku, keduanya dijumlahkan.", 'Setelah menyusun dua suku, sederhanakan atau faktorkan faktor persekutuan.'];
  const prodMist = (u, v, Du, Dv) => [
    [mul(Du, Dv), "Kedua faktor diturunkan lalu dikalikan ($u'\\,v'$). Itu bukan aturan hasil kali; yang benar $(uv)'=u'v+uv'$."],
    [mul(Du, v), "Hanya faktor pertama yang diturunkan. Aturan hasil kali punya dua suku: $u'v$ dan $uv'$."],
    [mul(u, Dv), "Hanya faktor kedua yang diturunkan. Aturan hasil kali punya dua suku: $u'v$ dan $uv'$."],
    [sub(mul(Du, v), mul(u, Dv)), "Suku kedua malah dikurangi. Itu pola aturan hasil bagi ($u'v-uv'$); pada hasil kali kedua suku dijumlahkan."],
  ];
  const prodSteps = (u, v) => (dT) => ['Misalkan $u=' + T(u) + '$ dan $v=' + T(v) + "$. Maka $u'=" + T(Dd(u)) + "$ dan $v'=" + T(Dd(v)) + '$.', "Aturan hasil kali: $f'(x)=u'v+uv'=(" + T(Dd(u)) + ')(' + T(v) + ')+(' + T(u) + ')(' + T(Dd(v)) + ')$.', "Rapikan: $f'(x)=" + dT + '$.'];
  const prodGo = (r, u, v, extra) => G.deriv(r, Object.assign({ f: mul(u, v), mist: prodMist(u, v, D(u), D(v)).concat(extra.mist || []), intuition: INTU_K, hints: HK, steps: prodSteps(u, v) }, extra));
  const hkL1 = (r) => {
    let a, b, c, d; do { a = r.nz(-4, 4); b = r.nz(-6, 6); c = r.nz(-4, 4); d = r.nz(-6, 6); } while (a * d + b * c === 0);
    const pu = P.of([b, a]), pv = P.of([d, c]);
    return prodGo(r, G.lin(a, b), G.lin(c, d), { d: G.poly(P.deriv(P.mul(pu, pv))), pt: r.pick([-2, -1, 0, 1, 2]), dom: [-2, 2] });
  };
  const hkL2 = (r) => {
    const k = r.int(1, 3), kind = r.pick(['exp', 'expa', 'sin', 'cos', 'ln', 'rt']), u = pow(X, k), xk = pow(X, k - 1);
    if (kind === 'exp') return prodGo(r, u, exp(X), { d: mul(xk, exp(X), add(k, X)), pt: r.pick([0, 1, -1]), dom: [-2, 2] });
    if (kind === 'expa') { const a = r.pick([2, 3, -1, -2]), v = exp(mul(a, X)); return prodGo(r, u, v, { d: mul(xk, v, add(k, mul(a, X))), mist: [[mul(xk, v, add(k, X)), 'Turunan $e^{' + (a === 1 ? '' : a === -1 ? '-' : a) + 'x}$ ditulis tanpa faktor $' + a + '$ dari aturan rantai: seharusnya $' + a + '\\,e^{' + (a === -1 ? '-' : a) + 'x}$.']], pt: r.pick([0, 1, -1]), dom: [-2, 2] }); }
    if (kind === 'sin') return prodGo(r, u, sin(X), { d: mul(xk, add(mul(k, sin(X)), mul(X, cos(X)))), mist: [[mul(xk, sub(mul(k, sin(X)), mul(X, cos(X)))), 'Turunan $\\sin x$ ditulis $-\\cos x$. Yang benar $\\frac{d}{dx}\\sin x=\\cos x$; tanda minus milik turunan $\\cos x$.']], pt: r.pick([A.div(A.PI, 2), A.PI]), dom: [-2, 2] });
    if (kind === 'cos') return prodGo(r, u, cos(X), { d: mul(xk, sub(mul(k, cos(X)), mul(X, sin(X)))), mist: [[mul(xk, add(mul(k, cos(X)), mul(X, sin(X)))), 'Turunan $\\cos x$ ditulis $+\\sin x$. Yang benar $\\frac{d}{dx}\\cos x=-\\sin x$.']], pt: r.pick([A.div(A.PI, 2), A.PI]), dom: [-2, 2] });
    if (kind === 'ln') return prodGo(r, u, ln(X), { d: mul(xk, add(mul(k, ln(X)), 1)), pt: A.E, dom: [0.4, 2.4] });
    return prodGo(r, sqrt(X), exp(X), { d: div(mul(exp(X), add(1, mul(2, X))), mul(2, sqrt(X))), pt: r.pick([1, 4]), dom: [0.4, 2.4] });
  };
  const hkL3 = (r) => {
    const w = r.int(1, 3);
    if (w === 1) { // tiga faktor linear
      const [a, b, c] = r.sample([-4, -3, -2, -1, 1, 2, 3, 4, 5], 3), l = (z) => G.lin(1, z), f = mul(l(a), l(b), l(c));
      const t1 = mul(l(b), l(c)), t2 = mul(l(a), l(c)), t3 = mul(l(a), l(b));
      const mist = [[num(1), "Ketiga turunan (masing-masing $1$) dikalikan. Aturan untuk tiga faktor menjumlahkan tiga suku; pada tiap suku hanya satu faktor yang diturunkan."], [t1, 'Hanya faktor pertama yang diturunkan, jadi hanya satu dari tiga suku yang muncul.'], [add(t1, t2), 'Dua dari tiga suku saja: faktor ketiga juga harus mendapat gilirannya diturunkan.'], [sub(add(t1, t2), t3), 'Tanda suku ketiga terbalik. Pada hasil kali semua suku dijumlahkan.']];
      return G.deriv(r, { f, d: G.poly(P.deriv(P.mul(P.mul(P.of([a, 1]), P.of([b, 1])), P.of([c, 1])))), mist, intuition: INTU_K, hints: ["Untuk tiga faktor: $(uvw)'=u'vw+uv'w+uvw'$. Tiga suku.", 'Setiap faktor $(x+c)$ turunannya $1$, jadi tiap suku adalah hasil kali dua faktor lainnya.', 'Jumlahkan, lalu jabarkan dan sederhanakan.'], pt: r.pick([-2, -1, 0, 1, 2]), dom: [-2, 2], steps: () => ["Aturan hasil kali tiga faktor: $f'(x)=u'vw+uv'w+uvw'$ dengan $u=" + T(l(a)) + '$, $v=' + T(l(b)) + '$, $w=' + T(l(c)) + '$.', 'Karena tiap turunan faktor bernilai $1$: $f\'(x)=(' + T(l(b)) + ')(' + T(l(c)) + ')+(' + T(l(a)) + ')(' + T(l(c)) + ')+(' + T(l(a)) + ')(' + T(l(b)) + ')$.', 'Jabarkan dan jumlahkan suku sejenis.'] });
    }
    if (w === 2) { // dua polinom berderajat lebih tinggi
      const p = [r.nz(-4, 4), r.nz(-3, 3), 1], q2 = [r.nz(-5, 5), r.nz(-3, 3), r.nz(-2, 2), 1], pp = P.of(p), pq = P.of(q2);
      const u = G.poly(p), v = G.poly(q2);
      return prodGo(r, u, v, { d: G.poly(P.deriv(P.mul(pp, pq))), pt: r.pick([-2, -1, 0, 1, 2]), dom: [-2, 2] });
    }
    const k = r.int(2, 4); // x^k ln x di titik e (hasil eksak)
    return prodGo(r, pow(X, k), ln(X), { d: mul(pow(X, k - 1), add(mul(k, ln(X)), 1)), pt: A.E, mist: [[mul(pow(X, k - 1), sub(mul(k, ln(X)), 1)), "Suku $u\\,v'$ memakai tanda minus; padahal $\\frac{d}{dx}\\ln x=\\frac1x$ dan kedua suku dijumlahkan."]], dom: [0.4, 2.4] });
  };
  KC.register({
    id: 'tur-hasilkali', group: 'turunan', title: 'Aturan hasil kali', blurb: 'Turunan dua faktor: $u\'v+uv\'$, bukan $u\'v\'$',
    materi: {
      ringkas: 'Kalau fungsi berbentuk perkalian dua fungsi yang sama-sama bergantung pada $x$, turunannya bukan perkalian turunan. Pikirkan luas persegi panjang yang kedua sisinya tumbuh: tambahan luas datang dari sisi pertama yang memanjang dan dari sisi kedua yang memanjang, lalu dijumlahkan.',
      rumus: ["$(u\\,v)'=u'\\,v+u\\,v'$", "Tiga faktor: $(u\\,v\\,w)'=u'vw+uv'w+uvw'$", "Turunan dasar yang sering muncul: $(e^{x})'=e^{x}$, $(\\sin x)'=\\cos x$, $(\\cos x)'=-\\sin x$, $(\\ln x)'=\\frac{1}{x}$"],
      salah: ["Mengalikan turunan kedua faktor ($u'v'$).", 'Hanya satu suku yang ditulis; dua suku wajib muncul (tiga suku untuk tiga faktor).', 'Tanda minus pada suku kedua (itu milik aturan hasil bagi).', 'Salah menurunkan satu faktor, misalnya $(\\sin x)\'=-\\cos x$ atau $(\\cos x)\'=\\sin x$.'],
    },
    gen(r, level) { return level === 1 ? hkL1(r) : level === 2 ? hkL2(r) : hkL3(r); },
  });
})();

;
