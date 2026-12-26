/* gen_turunan1b.js */
/* gen_turunan1b.js: Turunan - aturan hasil bagi dan aturan rantai. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G, P = KC.P;
  const { X, num, add, mul, pow, sub, div, neg, sqrt, exp, ln, sin, cos, S } = A;
  const T = KC.T, D = G.D, Dd = (n) => S(D(n));
  const pa = (co) => P.toAst(P.of(co)); // polinom (koefisien menaik) -> AST rapi
  // pilih titik yang tidak membuat 'isi' bernilai nol (kalau nol, hampir semua kesalahan ikut bernilai 0)
  const ptOK = (r, pts, fn) => { const ok = pts.filter((p) => fn(p) !== 0); return r.pick(ok.length ? ok : pts); };

  // ================================================================= tur-hasilbagi
  const INTU_B = 'Pecahan $\\frac{u}{v}$ dipengaruhi dua hal yang berlawanan: kalau pembilang naik, pecahan ikut naik; kalau penyebut naik, pecahan justru turun. Karena itu turunannya berisi dua suku bertanda berlawanan: $u\'v$ (pembilang naik) dikurangi $u\\,v\'$ (penyebut naik). Bagi semuanya dengan $v^{2}$. Bisa dicek dengan menulis $\\frac{u}{v}=u\\cdot v^{-1}$ lalu memakai aturan hasil kali dan aturan rantai.';
  const HB = ['Sebut pembilang $u$ dan penyebut $v$, lalu cari $u\'$ dan $v\'$.', "Aturan hasil bagi: $\\left(\\frac{u}{v}\\right)'=\\frac{u'v-uv'}{v^{2}}$. Urutan pengurangan penting: turunan pembilang ditulis lebih dulu.", 'Sederhanakan pembilang; penyebut cukup dikuadratkan dan boleh dibiarkan dalam bentuk kuadrat.'];
  // lima kesalahan klasik, semuanya ditulis serapi jawaban benar (supaya tidak terbaca dari tampilannya)
  const mistHB = (u, v, Nc, Np, Nn) => {
    const Du = Dd(u), Dv = Dd(v), v2 = pow(v, 2);
    return [
      [div(Du, Dv), "Pembilang dan penyebut diturunkan sendiri-sendiri lalu dibagi ($u'/v'$). Itu bukan aturan hasil bagi."],
      [div(Nc, v), "Penyebut tidak dikuadratkan. Bentuk yang benar $\\frac{u'v-uv'}{v^{2}}$."],
      [div(Nn || neg(Nc), v2), "Urutan pengurangan terbalik ($uv'-u'v$), sehingga hasilnya berlawanan tanda. Turunan pembilang ditulis lebih dulu: $u'v-uv'$."],
      [div(Np, v2), 'Suku kedua ditambah. Itu pola aturan hasil kali; pada hasil bagi suku kedua dikurangi.'],
      [div(Du, v), "Penyebut dianggap konstanta, jadi hanya pembilang yang diturunkan. Padahal $v$ juga berubah terhadap $x$, sehingga ada suku $-uv'$."],
    ];
  };
  const stepsHB = (u, v) => (dT) => ['Misalkan $u=' + T(u) + '$ dan $v=' + T(v) + "$. Maka $u'=" + T(Dd(u)) + "$ dan $v'=" + T(Dd(v)) + '$.', "Aturan hasil bagi: $f'(x)=\\frac{u'v-uv'}{v^{2}}=\\frac{(" + T(Dd(u)) + ')(' + T(v) + ')-(' + T(u) + ')(' + T(Dd(v)) + ')}{(' + T(v) + ')^{2}}$.', "Sederhanakan pembilang: $f'(x)=" + dT + '$.'];
  // u, v: AST; Nc = u'v - uv' (rapi); Np = u'v + uv' (rapi)
  const hbGo = (r, u, v, Nc, Np, o, Nn) => G.deriv(r, Object.assign({ f: div(u, v), d: Nc ? div(Nc, pow(v, 2)) : undefined, mist: Nc ? mistHB(u, v, Nc, Np, Nn) : undefined, intuition: INTU_B, hints: HB, steps: stepsHB(u, v) }, o));
  // u, v polinom (koefisien menaik)
  const polyHB = (r, uc, vc, o) => {
    const U = P.of(uc), V = P.of(vc), dU = P.deriv(U), dV = P.deriv(V);
    const Nc = P.sub(P.mul(dU, V), P.mul(U, dV)), Np = P.add(P.mul(dU, V), P.mul(U, dV));
    return hbGo(r, P.toAst(U), P.toAst(V), P.toAst(Nc), P.toAst(Np), o, P.toAst(P.neg(Nc)));
  };
  const hbL1 = (r) => {
    let c, d, dom, pts;
    if (r.chance(0.35)) { const k = r.int(1, 3); c = 1; d = -k; dom = [k + 0.4, k + 2.4]; pts = [k + 1, k + 2]; } // penyebut x - k
    else { c = r.int(1, 3); d = r.int(1, 6); dom = [0.4, 2.4]; pts = [0, 1, 2, 3]; }
    let a, b; do { a = r.nz(-4, 4); b = r.nz(-6, 6); } while (a * d - b * c === 0);
    return polyHB(r, [b, a], [d, c], { pt: r.pick(pts), dom });
  };
  const hbL2 = (r) => {
    const a = r.int(1, 4), w = r.pick(['xx', 'ex', 'xq', 'lnx', 'x2q']);
    if (w === 'xx') return polyHB(r, [0, 0, 1], [a, 1], { pt: r.pick([1, 2, 3]) });
    if (w === 'xq') return polyHB(r, [0, 1], [a, 0, 1], { pt: r.pick([0, 1, 2]) });
    if (w === 'x2q') return polyHB(r, [0, 0, 1], [a, 0, 1], { pt: r.pick([1, 2]) });
    if (w === 'ex') {
      const b = r.int(2, 4), v = pa([b, 1]), e = exp(X);
      return hbGo(r, e, v, mul(e, pa([b - 1, 1])), mul(e, pa([b + 1, 1])), { pt: r.pick([0, 1]) });
    }
    const k = r.int(1, 2), l = ln(X), v = k === 1 ? X : pow(X, k);
    return hbGo(r, l, v, null, null, {
      d: div(sub(1, mul(k, l)), pow(X, k + 1)), pt: r.pick([1, A.E]),
      mist: [
        [div(1, mul(k, k === 1 ? X : pow(X, k))), "Pembilang dan penyebut diturunkan sendiri-sendiri lalu dibagi ($u'/v'$). Itu bukan aturan hasil bagi."],
        [div(sub(1, mul(k, l)), X), "Penyebut tidak dikuadratkan. Bentuk yang benar $\\frac{u'v-uv'}{v^{2}}$."],
        [div(sub(mul(k, l), 1), pow(X, k + 1)), "Urutan pengurangan terbalik ($uv'-u'v$), sehingga hasilnya berlawanan tanda."],
        [div(add(1, mul(k, l)), pow(X, k + 1)), 'Suku kedua ditambah. Itu pola aturan hasil kali; pada hasil bagi suku kedua dikurangi.'],
        [div(1, pow(X, k + 1)), 'Penyebut dianggap konstanta, jadi hanya pembilang yang diturunkan. Padahal $v=x^{' + k + '}$ juga berubah terhadap $x$.'],
      ],
    });
  };
  const hbL3 = (r) => {
    const w = r.int(1, 5), a = r.int(1, 4);
    if (w === 1) { // sin x / (x^2 + 1)
      const s = sin(X), c = cos(X), v = pa([1, 0, 1]);
      return hbGo(r, s, v, sub(mul(v, c), mul(2, X, s)), add(mul(v, c), mul(2, X, s)), { pt: r.pick([0, A.PI]), dom: [-2, 2] });
    }
    if (w === 2) { // (x^2 + p)/(x^2 - p), pembilang tersederhanakan
      const p = r.pick([1, 4]), s = Math.sqrt(p);
      return polyHB(r, [p, 0, 1], [-p, 0, 1], { pt: r.pick([s + 1, s + 2]), dom: [s + 0.3, s + 2.3] });
    }
    if (w === 3) { // e^x / (x^2 + 1)
      const e = exp(X), v = pa([1, 0, 1]);
      return hbGo(r, e, v, mul(e, pow(sub(X, 1), 2)), mul(e, pow(add(X, 1), 2)), { pt: r.pick([0, 1, -1]), dom: [-2, 2] });
    }
    if (w === 4) { // sqrt(x) / (x + a)
      const s = sqrt(X), v = add(X, a), c2 = mul(2, s);
      return hbGo(r, s, v, div(sub(a, X), c2), div(add(mul(3, X), a), c2), { pt: r.pick([1, 4, 9]) }, div(sub(X, a), c2));
    }
    // cos x / (1 + sin x) = -1/(1 + sin x): pembilang memakai identitas sin^2 + cos^2 = 1
    const v = add(1, sin(X)), s = sin(X), c = cos(X);
    return hbGo(r, c, v, null, null, {
      d: div(-1, v), pt: r.pick([0, A.div(A.PI, 6)]), dom: [0.1, 2.4],
      mist: [
        [neg(div(s, c)), "Pembilang dan penyebut diturunkan sendiri-sendiri lalu dibagi ($u'/v'$): $\\frac{-\\sin x}{\\cos x}$."],
        [num(-1), "Penyebut tidak dikuadratkan. Bentuk yang benar $\\frac{u'v-uv'}{v^{2}}$, sehingga $v^{2}=(1+\\sin x)^{2}$ muncul di penyebut."],
        [div(1, v), 'Urutan pengurangan terbalik ($uv\'-u\'v$), sehingga hasilnya berlawanan tanda.'],
        [neg(div(s, v)), 'Penyebut dianggap konstanta, jadi hanya pembilang yang diturunkan. Padahal $v=1+\\sin x$ juga berubah terhadap $x$.'],
      ],
      steps: () => ['Misalkan $u=\\cos x$ dan $v=1+\\sin x$. Maka $u\'=-\\sin x$ dan $v\'=\\cos x$.', "Aturan hasil bagi: $f'(x)=\\frac{(-\\sin x)(1+\\sin x)-\\cos x\\cdot\\cos x}{(1+\\sin x)^{2}}$.", 'Pembilang: $-\\sin x-\\sin^{2}x-\\cos^{2}x=-\\sin x-1=-(1+\\sin x)$ (identitas $\\sin^{2}x+\\cos^{2}x=1$).', "Coret satu faktor $(1+\\sin x)$: $f'(x)=-\\frac{1}{1+\\sin x}$."],
    });
  };
  KC.register({
    id: 'tur-hasilbagi', group: 'turunan', title: 'Aturan hasil bagi', blurb: "Turunan pecahan: $(u'v-uv')/v^{2}$",
    materi: {
      ringkas: 'Untuk pecahan $\\frac{u}{v}$, turunan memperhitungkan dua pengaruh yang berlawanan: pembilang naik membuat pecahan naik, penyebut naik membuat pecahan turun. Hasilnya dua suku bertanda berlawanan, dibagi kuadrat penyebut. Mulailah selalu dari turunan pembilang: $u\'v-uv\'$.',
      rumus: ["$\\left(\\dfrac{u}{v}\\right)'=\\dfrac{u'v-uv'}{v^{2}}$", "Kasus khusus: $\\left(\\dfrac{1}{v}\\right)'=-\\dfrac{v'}{v^{2}}$", "Contoh: $(\\tan x)'=\\left(\\dfrac{\\sin x}{\\cos x}\\right)'=\\dfrac{\\cos^{2}x+\\sin^{2}x}{\\cos^{2}x}=\\sec^{2}x$"],
      salah: ["Menurunkan pembilang dan penyebut masing-masing lalu dibagi ($u'/v'$).", 'Penyebut tidak dikuadratkan.', "Urutan pengurangan terbalik ($uv'-u'v$) sehingga tanda hasil salah.", 'Memakai tanda tambah pada suku kedua (itu pola aturan hasil kali).', "Menganggap penyebut konstanta sehingga suku $-uv'$ hilang."],
    },
    gen(r, level) { return level === 1 ? hbL1(r) : level === 2 ? hbL2(r) : hbL3(r); },
  });

  // ================================================================= tur-rantai
  const INTU_R = 'Bayangkan dua roda gigi yang saling terhubung. Kalau roda dalam berputar 3 kali lebih cepat daripada $x$, dan roda luar berputar 2 kali lebih cepat daripada roda dalam, maka roda luar berputar $2\\times3=6$ kali lebih cepat daripada $x$. Laju total adalah hasil kali laju tiap tahap. Itulah aturan rantai: $(f\\circ g)\'(x)=f\'(g(x))\\cdot g\'(x)$.';
  const HR = ['Cari fungsi luar dan fungsi dalam: apa yang terakhir dikerjakan terhadap $x$?', 'Turunkan fungsi luar sambil membiarkan isinya, lalu kalikan dengan turunan isi dalam.', 'Bila lapisannya lebih dari dua, kalikan turunan setiap lapisan dari luar ke dalam.'];
  const stepsRC = (outer, inner) => (dT) => ['Fungsi luar: ' + outer + '; fungsi dalam: $u=' + T(inner) + '$.', 'Aturan rantai: turunkan fungsi luar terhadap $u$, lalu kalikan dengan $u\'=' + T(Dd(inner)) + '$.', "Rapikan: $f'(x)=" + dT + '$.'];
  const rcGo = (r, f, outer, inner, o) => G.deriv(r, Object.assign({ f, intuition: INTU_R, hints: HR, steps: stepsRC(outer, inner) }, o));
  const NOIN = "Turunan fungsi dalam terlupa. Aturan rantai selalu mengalikan hasilnya dengan turunan isi, yaitu $u'$.";
  const NOEXP = "Aturan pangkat dipakai pada $e^{u}$. Padahal turunan $e^{u}$ adalah $e^{u}$ sendiri (eksponen tidak turun), dikali $u'$.";

  const rcL1 = (r) => {
    const w = r.int(1, 4);
    if (w === 1) {
      const n = r.int(2, 4), a = r.nz(-3, 3), b = r.nz(-4, 4), u = G.lin(a, b);
      return rcGo(r, pow(u, n), '$u^{' + n + '}$', u, { d: mul(n * a, pow(u, n - 1)), pt: ptOK(r, [-1, 0, 1, 2], (p) => a * p + b), dom: [-2, 2], mist: [[mul(n, pow(u, n - 1)), NOIN], [mul(a, pow(u, n - 1)), 'Pangkat lama tidak ikut menjadi pengali. Rumusnya $n\\,u^{n-1}u\'$.'], [mul(n * a, pow(u, n)), 'Pangkat tidak diturunkan: $u^{n}$ menjadi $n\\,u^{n-1}$, bukan $n\\,u^{n}$.'], [num(a), 'Hanya isi dalam yang diturunkan. Fungsi luar (pangkat) juga harus diturunkan.']] });
    }
    if (w === 2) {
      const m = r.int(1, 3), pt = r.pick([0, 1, 2]), a = r.int(1, 4), b = m * m - a * pt, u = G.lin(a, b), rt = sqrt(u);
      return rcGo(r, rt, '$\\sqrt{u}$', u, { d: div(a, mul(2, rt)), pt, dom: [pt + 0.05, pt + 1.5], mist: [[div(1, mul(2, rt)), NOIN], [div(a, rt), 'Faktor $\\frac12$ dari turunan $\\sqrt{u}$ terlupa: $\\frac{d}{du}\\sqrt{u}=\\frac{1}{2\\sqrt{u}}$.'], [div(a, mul(2, u)), 'Tanda akar hilang di penyebut. Turunan $\\sqrt{u}$ adalah $\\frac{1}{2\\sqrt{u}}$, bukan $\\frac{1}{2u}$.'], [mul(a, rt), 'Akar diturunkan seperti perkalian biasa. Pangkat $\\frac12$ turun menjadi $-\\frac12$, sehingga akar pindah ke penyebut.']] });
    }
    if (w === 3) {
      const a = r.nz(-3, 3), b = r.nz(-3, 3), u = G.lin(a, b), e = exp(u);
      return rcGo(r, e, '$e^{u}$', u, { d: mul(a, e), pt: r.pick([0, 1]), mist: [[e, NOIN], [mul(u, exp(sub(u, 1))), NOEXP], [mul(a, exp(sub(u, 1))), 'Eksponen dikurangi satu seperti pada aturan pangkat. Untuk $e^{u}$ eksponen tidak berubah.'], [mul(a, u, e), 'Isi dalam ikut dikalikan. Turunan $e^{u}$ adalah $e^{u}$ itu sendiri, dikali $u\'$.']] });
    }
    const n = r.int(1, 3), a = r.int(1, 3), b = r.int(1, 5), u = G.lin(a, b), f = div(1, n === 1 ? u : pow(u, n));
    return rcGo(r, f, '$u^{-' + n + '}$', u, { d: div(-n * a, pow(u, n + 1)), pt: r.pick([0, 1, 2]), mist: [[div(n * a, pow(u, n + 1)), 'Tanda minus dari pangkat negatif hilang: $\\frac{d}{du}u^{-n}=-n\\,u^{-n-1}$.'], [div(-n, pow(u, n + 1)), NOIN], [div(-n * a, pow(u, n - 1)), 'Pangkat penyebut turun, padahal pangkat negatif makin negatif: $u^{-n}\\to u^{-n-1}$.'], [div(-a, pow(u, n + 1)), 'Pangkat lama ($n$) tidak ikut jadi pengali.']] });
  };
  const rcL2 = (r) => {
    const w = r.int(1, 5), a = r.int(1, 3), u = add(pow(X, 2), a);
    if (w === 1) {
      const n = r.int(2, 4);
      return rcGo(r, pow(u, n), '$u^{' + n + '}$', u, { d: mul(2 * n, X, pow(u, n - 1)), pt: r.pick([1, -1, 2]), dom: [-2, 2], mist: [[mul(n, pow(u, n - 1)), NOIN], [mul(2, X, pow(u, n - 1)), 'Pangkat lama ($' + n + '$) tidak ikut menjadi pengali.'], [mul(2 * n, X, pow(u, n)), 'Pangkat tidak diturunkan: $u^{n}$ menjadi $n\\,u^{n-1}$.'], [mul(2, X), 'Hanya isi dalam yang diturunkan; fungsi luar ikut diturunkan juga.']] });
    }
    if (w === 2) {
      const pc = r.pick([[1, 3], [1, 8], [2, 5], [3, 7], [2, 12], [4, 9], [3, 16]]), pt = pc[0], uu = add(pow(X, 2), pc[1]), rt = sqrt(uu);
      return rcGo(r, rt, '$\\sqrt{u}$', uu, { d: div(X, rt), pt, dom: [0.2, 2.4], mist: [[div(1, mul(2, rt)), NOIN], [div(mul(2, X), rt), 'Faktor $\\frac12$ dari turunan $\\sqrt{u}$ terlupa, sehingga $2x$ tidak tercoret.'], [div(X, uu), 'Tanda akar hilang di penyebut. Turunan $\\sqrt{u}$ adalah $\\frac{1}{2\\sqrt{u}}$.'], [div(mul(2, X), mul(2, uu)), 'Akar dihilangkan di penyebut: $\\sqrt{u}$ tidak menjadi $u$.']] });
    }
    if (w === 3) {
      const e = exp(pow(X, 2));
      return rcGo(r, e, '$e^{u}$', pow(X, 2), { d: mul(2, X, e), pt: r.pick([1, -1]), dom: [-1.5, 1.5], mist: [[e, NOIN], [mul(pow(X, 2), exp(sub(pow(X, 2), 1))), NOEXP], [mul(2, X, exp(sub(pow(X, 2), 1))), 'Eksponen dikurangi satu. Pada $e^{u}$ eksponen tidak berubah.'], [mul(2, X), 'Fungsi luar $e^{u}$ hilang. Hasil harus tetap mengandung $e^{u}$.']] });
    }
    if (w === 4) {
      return rcGo(r, ln(u), '$\\ln u$', u, { d: div(mul(2, X), u), pt: r.pick([1, 2]), mist: [[div(1, u), NOIN], [mul(2, X, u), 'Dikalikan, bukan dibagi. Turunan $\\ln u$ adalah $\\frac{u\'}{u}$.'], [div(X, u), 'Faktor $2$ dari $u\'=2x$ terlupa.'], [div(mul(2, X), pow(u, 2)), 'Penyebut dikuadratkan seperti hasil bagi. Untuk $\\ln u$ penyebutnya cukup $u$.']] });
    }
    // sin(ax+b) atau cos(ax+b)
    const aa = r.int(2, 4), bb = r.int(1, 3), v = G.lin(aa, bb), isSin = r.chance(0.5);
    if (isSin) return rcGo(r, sin(v), '$\\sin u$', v, { d: mul(aa, cos(v)), dom: [-1, 2], mist: [[cos(v), NOIN], [mul(-aa, cos(v)), 'Tanda minus keliru: turunan $\\sin u$ adalah $+\\cos u$ (yang bertanda minus adalah turunan $\\cos u$).'], [cos(aa), 'Isi diturunkan lalu diletakkan di dalam fungsi: $\\cos(' + aa + ')$. Seharusnya $\\cos u$ tetap berisi $u$, lalu dikali $u\'$.'], [mul(aa, sin(v)), 'Turunan $\\sin u$ ditulis $\\sin u$ lagi. Seharusnya $\\cos u$.']] });
    return rcGo(r, cos(v), '$\\cos u$', v, { d: mul(-aa, sin(v)), dom: [-1, 2], mist: [[neg(sin(v)), NOIN], [mul(aa, sin(v)), 'Tanda minus hilang: turunan $\\cos u$ adalah $-\\sin u$.'], [mul(-aa, cos(v)), 'Turunan $\\cos u$ ditulis $-\\cos u$. Seharusnya $-\\sin u$.'], [neg(sin(aa)), 'Isi diturunkan lalu diletakkan di dalam fungsi. Seharusnya $-\\sin u$ tetap berisi $u$, lalu dikali $u\'$.']] });
  };
  // soal tabel: (f o g)'(x0) = f'(g(x0)) g'(x0)
  const rcTable = (r) => {
    let x0, g, f, y0, gp, fp; const ev = (co, x) => co[0] + co[1] * x + co[2] * x * x, dv = (co, x) => co[1] + 2 * co[2] * x;
    do { x0 = r.int(0, 2); g = [r.int(-1, 3), r.int(-2, 3), r.pick([-1, 0, 1])]; f = [r.int(-3, 3), r.int(-3, 3), r.pick([-2, -1, 1, 2])]; y0 = ev(g, x0); gp = dv(g, x0); fp = dv(f, y0); } while (y0 < 0 || y0 > 3 || gp === 0 || fp === 0 || dv(f, x0) === fp || dv(g, y0) === gp);
    const rows = [0, 1, 2, 3].map((x) => x + ' & ' + ev(f, x) + ' & ' + dv(f, x) + ' & ' + ev(g, x) + ' & ' + dv(g, x)).join(' \\\\ ');
    const par = (z) => (z < 0 ? '(' + z + ')' : '' + z);
    const ans = fp * gp, cands = [
      [dv(f, x0) * gp, "Turunan $f$ dievaluasi di $" + x0 + "$ (nilai $x$), padahal harus di $g(" + x0 + ")=" + y0 + '$.'],
      [fp + gp, 'Dua turunan dijumlahkan. Aturan rantai mengalikan: $f\'(g(x))\\cdot g\'(x)$.'],
      [fp * dv(g, y0), "Turunan $g$ dievaluasi di $" + y0 + "$ padahal harus di $x=" + x0 + '$ (isi dalam diturunkan di titik aslinya).'],
      [ev(f, y0) * gp, 'Nilai fungsi $f(' + y0 + ")$ dipakai, bukan turunannya $f'(" + y0 + ')$.'],
      [dv(f, x0) * dv(g, y0), 'Kedua turunan dievaluasi di titik yang salah: urutan komposisi terbalik.'],
    ].filter((c) => c[0] !== ans);
    const wrongs = KC.uniq(cands.map((c) => ({ q: new Q(c[0]), why: c[1] })), ['q' + new Q(ans).toString()]);
    return {
      stem: 'Diketahui nilai fungsi $f$ dan $g$ pada tabel berikut.\n$$\\begin{array}{c|cccc} x & f(x) & f\'(x) & g(x) & g\'(x)\\\\ \\hline ' + rows + ' \\end{array}$$\nHitung $(f\\circ g)\'(' + x0 + ')$.',
      options: [{ q: new Q(ans), ok: true, why: 'Benar. $g(' + x0 + ')=' + y0 + '$, lalu $f\'(' + y0 + ')\\cdot g\'(' + x0 + ')=' + fp + '\\cdot' + par(gp) + '=' + ans + '$.' }].concat(wrongs.slice(0, 4)),
      typed: { kind: 'number', value: ans }, intuition: INTU_R, hints: ["Aturan rantai: $(f\\circ g)'(x)=f'(g(x))\\cdot g'(x)$.", 'Mulailah dari $g(' + x0 + ')$ di tabel: hasilnya menentukan baris mana yang dipakai untuk $f\'$.', 'Hati-hati: $f\'$ dibaca di baris $x=g(' + x0 + ')$, sedangkan $g\'$ dibaca di baris $x=' + x0 + '$.'],
      steps: ["Aturan rantai: $(f\\circ g)'(" + x0 + ")=f'(g(" + x0 + "))\\cdot g'(" + x0 + ')$.', 'Dari tabel, $g(' + x0 + ')=' + y0 + "$ dan $g'(" + x0 + ')=' + gp + '$.', "Baca $f'(" + y0 + ')=' + fp + '$ pada baris $x=' + y0 + '$.', 'Kalikan: $' + fp + '\\cdot' + par(gp) + '=' + ans + '$.'],
      verify: () => { const ff = (x) => ev(f, x), gg = (x) => ev(g, x), nu = KC.num.diff((x) => ff(gg(x)), x0, 1e-3); return { ok: Math.abs(nu - ans) < 1e-5, detail: 'Mesin membentuk fungsi nyata yang cocok dengan tabel, lalu menurunkan komposisinya secara numerik di x = ' + x0 + ': hasilnya ' + KC.fmt(nu, 5) + (Math.abs(nu - ans) < 1e-5 ? ' ✓' : ' ✗') }; },
    };
  };
  const rcL3 = (r) => {
    const w = r.int(1, 8);
    if (w === 1) {
      const n = r.int(2, 4), a = r.nz(-3, 3), s = sqrt(X), u = add(s, a);
      return rcGo(r, pow(u, n), '$u^{' + n + '}$', u, { d: div(mul(n, pow(u, n - 1)), mul(2, s)), pt: ptOK(r, [1, 4], (p) => Math.sqrt(p) + a), mist: [[mul(n, pow(u, n - 1)), NOIN], [div(mul(n, pow(u, n - 1)), s), 'Turunan $\\sqrt{x}$ ditulis $\\frac{1}{\\sqrt{x}}$. Yang benar $\\frac{1}{2\\sqrt{x}}$.'], [div(mul(n, pow(u, n)), mul(2, s)), 'Pangkat tidak diturunkan: $u^{n}$ menjadi $n\\,u^{n-1}$.'], [mul(n, pow(u, n - 1), div(1, mul(2, pow(s, 3)))), 'Turunan $\\sqrt{x}$ dikeliru: pangkat $-\\frac12$ turun dua kali. Yang benar $\\frac{1}{2}x^{-1/2}$.']] });
    }
    if (w === 2) {
      const sq = r.pick([1, 2, 3]), m = r.pick([2, 3]), a = m * m - sq, s = sqrt(X), u = add(a, s), rt = sqrt(u);
      return rcGo(r, rt, '$\\sqrt{u}$ dengan $u=' + T(u) + '$ (isinya masih berlapis)', u, { d: div(1, mul(4, s, rt)), pt: sq * sq, mist: [[div(1, mul(2, rt)), 'Hanya lapisan luar yang diturunkan. Isi $u=' + T(u) + '$ juga mengandung $\\sqrt{x}$ yang harus diturunkan.'], [div(1, mul(2, s, rt)), 'Turunan $\\sqrt{x}$ ditulis $\\frac{1}{\\sqrt{x}}$ tanpa faktor $\\frac12$.'], [div(1, mul(4, rt)), 'Turunan lapisan terdalam $\\sqrt{x}$ terlupa penyebutnya, hanya $1$ yang dipakai.'], [div(1, mul(4, s)), 'Akar luar hilang dari penyebut.']] });
    }
    if (w === 3) {
      const n = r.int(2, 4), l = ln(X);
      return rcGo(r, pow(l, n), '$u^{' + n + '}$', l, { d: div(mul(n, pow(l, n - 1)), X), pt: A.E, dom: [0.4, 2.4], mist: [[mul(n, pow(l, n - 1)), NOIN], [div(pow(l, n - 1), X), 'Pangkat lama ($' + n + '$) tidak ikut menjadi pengali.'], [mul(n, pow(l, n - 1), X), 'Turunan $\\ln x$ ditulis $x$, padahal $\\frac{1}{x}$.'], [div(mul(n, pow(l, n)), X), 'Pangkat tidak diturunkan: $u^{n}$ menjadi $n\\,u^{n-1}$.']] });
    }
    if (w === 4) return rcTable(r);
    if (w === 5) {
      const s = sin(X), e = exp(s);
      return rcGo(r, e, '$e^{u}$', s, { d: mul(cos(X), e), pt: r.pick([0, A.PI]), dom: [-1, 3], mist: [[e, NOIN], [mul(-1, cos(X), e), 'Turunan $\\sin x$ ditulis $-\\cos x$ (tertukar dengan turunan $\\cos x$).'], [exp(cos(X)), 'Hanya isinya yang diturunkan ($\\sin x\\to\\cos x$), padahal fungsi luar $e^{u}$ tetap ada: hasilnya $\\cos x\\cdot e^{\\sin x}$.'], [mul(cos(X), exp(sub(s, 1))), 'Eksponen dikurangi satu seperti pada aturan pangkat. Pada $e^{u}$ eksponen tidak berubah.']] });
    }
    if (w === 6) { // ln(cos x) -> -tan x (hanya mode fungsi)
      const c = cos(X), s = sin(X);
      return rcGo(r, ln(c), '$\\ln u$', c, { d: neg(div(s, c)), dom: [0.1, 1.4], mist: [[div(1, c), NOIN], [div(s, c), 'Tanda minus hilang: turunan $\\cos x$ adalah $-\\sin x$, jadi $u\'=-\\sin x$.'], [neg(s), 'Fungsi luar $\\ln u$ ikut hilang: yang benar $\\frac{u\'}{u}$, bukan hanya $u\'$.'], [mul(s, c), 'Dikalikan, bukan dibagi. Turunan $\\ln u$ adalah $\\frac{u\'}{u}$.']] });
    }
    if (w === 7) { // sin^2 x
      const s = sin(X);
      return rcGo(r, pow(s, 2), '$u^{2}$', s, { d: mul(2, s, cos(X)), dom: [-1, 3], mist: [[mul(2, s), NOIN], [mul(2, cos(X)), 'Fungsi luar $u^{2}$ diturunkan menjadi $2u$, tetapi $u=\\sin x$ langsung diganti dengan turunannya. Seharusnya $u$ tetap, lalu dikali $u\'$.'], [pow(cos(X), 2), 'Hanya $\\sin x$ yang diturunkan menjadi $\\cos x$, sedangkan pangkat $2$ tidak ikut turun.'], [mul(-2, s, cos(X)), 'Tanda minus keliru: turunan $\\sin x$ adalah $+\\cos x$.']] });
    }
    const q = pow(X, 2); // sin(x^2)
    return rcGo(r, sin(q), '$\\sin u$', q, { d: mul(2, X, cos(q)), dom: [-1.5, 1.5], mist: [[cos(q), NOIN], [cos(mul(2, X)), 'Isi diturunkan lalu diletakkan di dalam fungsi: $\\cos(2x)$. Seharusnya $\\cos(x^{2})$ tetap, lalu dikali $2x$.'], [mul(2, X, cos(X)), 'Isi $x^{2}$ ikut diganti. Fungsi luar diturunkan sambil membiarkan isinya: $\\cos(x^{2})$.'], [mul(-2, X, cos(q)), 'Tanda minus keliru: turunan $\\sin u$ adalah $+\\cos u$.']] });
  };
  KC.register({
    id: 'tur-rantai', group: 'turunan', title: 'Aturan rantai', blurb: "Fungsi di dalam fungsi: $f'(g(x))\\cdot g'(x)$",
    materi: {
      ringkas: 'Aturan rantai dipakai ketika sebuah fungsi berada di dalam fungsi lain, misalnya $(3x+1)^{5}$ atau $\\sqrt{x^{2}+1}$. Turunkan fungsi luar dengan membiarkan isinya, lalu kalikan dengan turunan isi dalam. Untuk fungsi yang berlapis-lapis, kalikan turunan tiap lapisan dari luar ke dalam.',
      rumus: ["$\\dfrac{d}{dx}f\\big(g(x)\\big)=f'\\big(g(x)\\big)\\cdot g'(x)$", "$\\dfrac{d}{dx}\\big(g(x)\\big)^{n}=n\\,\\big(g(x)\\big)^{n-1}g'(x)$", "$\\dfrac{d}{dx}\\sqrt{g}=\\dfrac{g'}{2\\sqrt{g}}$, $\\ \\dfrac{d}{dx}e^{g}=g'\\,e^{g}$, $\\ \\dfrac{d}{dx}\\ln g=\\dfrac{g'}{g}$"],
      salah: ['Lupa mengalikan dengan turunan fungsi dalam.', "Pada soal tabel, mengevaluasi $f'$ di titik yang salah: seharusnya di $g(a)$, bukan di $a$.", 'Memakai aturan pangkat pada $e^{u}$ ($\\frac{d}{dx}e^{x}\\neq x\\,e^{x-1}$).', 'Mengira turunan $\\sqrt{u}$ adalah $\\frac{1}{\\sqrt{u}}$ (faktor $\\frac12$ hilang).', 'Meletakkan turunan isi di dalam fungsi luar, misalnya $\\sin(x^{2})\\to\\cos(2x)$.'],
    },
    gen(r, level) { return level === 1 ? rcL1(r) : level === 2 ? rcL2(r) : rcL3(r); },
  });
})();

;
