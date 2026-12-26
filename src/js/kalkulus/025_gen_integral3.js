/* gen_integral3.js */
/* gen_integral3.js: Integral substitusi (isi linear, pola g'(x)f(g(x)), batas diganti, penjabaran u). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G;
  const { X, num, add, mul, pow, sub, div, neg, sqrt, exp, ln, sin, cos, tan, sec, abs, S, subst } = A;
  const T = KC.T, q = (n, d = 1) => new Q(n, d), PI = A.PI, E = A.E, sg = G.sgn, qx = G.qx;
  const xp = (p) => (p === 1 ? X : pow(X, p));
  const co = (c, e) => (c === 1 ? e : mul(c, e));
  const pr = (c, ...fs) => (c === 1 ? mul(...fs) : mul(c, ...fs)); // hasil kali rata (tanpa kurung tambahan)
  const lead = (z) => { const s = qx(z); return s === '1' ? '' : s === '-1' ? '-' : s; };
  const jn = (L, rest) => { const ng = rest[0] === '-'; return L === '' ? rest : L === '-' ? (ng ? rest.slice(1) : '-' + rest) : L + '\\cdot ' + (ng ? '\\left(' + rest + '\\right)' : rest); };
  const sgc = (k) => (k < 0 ? '-' : '+') + (Math.abs(k) === 1 ? '' : Math.abs(k));
  const lin = (a, b) => (a > 0 || b < 0 ? G.lin(a, b) : sub(num(b), mul(-a, X)));
  const posSide = (a, b) => { const x0 = -b / a; return a > 0 ? [x0 + 0.4, x0 + 2.4] : [x0 - 2.4, x0 - 0.4]; };
  const SQ = (u) => pow(u, q(3, 2));
  const up = (n) => (n === 1 ? 'u' : 'u^{' + n + '}');
  const xTx = (p) => (p === 1 ? 'x' : 'x^{' + p + '}');
  const OUT = 'Faktor $x$ dibiarkan di luar seolah konstanta. Padahal $x$ bukan konstanta: ia dipakai membentuk $du$ lalu hilang dari integran.';
  const SEP = 'Pembilang dan penyebut diintegralkan sendiri-sendiri. Integral hasil bagi bukan hasil bagi integral.';
  const NODIV = (n) => 'Hasil $\\int u^{' + n + '}du$ tidak dibagi pangkat baru ($' + (n + 1) + '$).';
  const OLDP = (n) => 'Pembagi memakai pangkat lama ($' + n + '$), bukan pangkat baru ($' + (n + 1) + '$).';

  // ------------------------------------------------------------ tingkat 1: isi linear u = ax + b
  const lb = (a, uT, F) => [
    [mul(a, F), 'Faktor $' + qx(q(1, a)) + '$ dari isi $' + uT + '$ terlupa. Sesudah mengintegralkan terhadap $u$, hasilnya harus dibagi turunan isi, yaitu $' + a + '$.'],
    [mul(a * a, F), 'Turunan isi ($' + a + '$) malah dikalikan. Dari $u=' + uT + '$ diperoleh $dx=' + qx(q(1, a)) + '\\,du$, jadi hasilnya dibagi $' + a + '$, bukan dikali.'],
  ];
  const par = (r) => { const a = r.pick([2, 3, 4, 5, -2, -3]); return { a, b: a < 0 ? r.int(1, 6) : r.nz(-6, 6), c: r.pick([1, 1, 2, 3]) }; };
  const L1 = {
    pow(r) {
      const { a, b, c } = par(r), n = r.int(2, 5), u = lin(a, b), cc = c === 1 ? '' : c;
      return { a, u, f: co(c, pow(u, n)), F: mul(q(c, a * (n + 1)), pow(u, n + 1)), inU: cc + up(n), Gu: '\\frac{' + cc + up(n + 1) + '}{' + (n + 1) + '}', bad: [
        [mul(q(c, a * n), pow(u, n + 1)), OLDP(n)],
        [mul(q(c, a), pow(u, n + 1)), 'Pangkat sudah naik, tetapi lupa dibagi pangkat baru ($' + (n + 1) + '$).'],
        [mul(c * n * a, pow(u, n - 1)), 'Itu turunan dari integran, bukan antiturunannya. Integral menaikkan pangkat, bukan menurunkannya.']] };
    },
    exp(r) {
      const { a, b, c } = par(r), u = lin(a, b), cc = c === 1 ? '' : c;
      return { a, u, f: co(c, exp(u)), F: mul(q(c, a), exp(u)), inU: cc + 'e^{u}', Gu: cc + 'e^{u}', bad: [
        [div(co(c, exp(u)), u), 'Aturan pangkat dipakai pada $e^{u}$. Padahal peubahnya ada di pangkat: $\\int e^{u}du=e^{u}$, tanpa dibagi $u$.'],
        [mul(q(c, a), ln(abs(u))), 'Fungsi $\\ln$ adalah invers dari $e^{u}$, bukan antiturunannya. Antiturunan $e^{u}$ adalah $e^{u}$ sendiri.']] };
    },
    sin(r) {
      const { a, b, c } = par(r), u = lin(a, b), cc = c === 1 ? '' : c;
      return { a, u, f: co(c, sin(u)), F: mul(q(-c, a), cos(u)), inU: cc + '\\sin u', Gu: '-' + cc + '\\cos u', bad: [
        [mul(q(c, a), cos(u)), 'Tanda minus hilang: $\\int \\sin u\\,du=-\\cos u$, bukan $+\\cos u$.'],
        [mul(q(c, a), sin(u)), 'Antiturunan $\\sin$ bukan $\\sin$ lagi. Turunan $\\cos u$ adalah $-\\sin u$, jadi $\\int\\sin u\\,du=-\\cos u$.'],
        [mul(c * a, cos(u)), 'Itu turunan dari integran, bukan antiturunannya.']] };
    },
    cos(r) {
      const { a, b, c } = par(r), u = lin(a, b), cc = c === 1 ? '' : c;
      return { a, u, f: co(c, cos(u)), F: mul(q(c, a), sin(u)), inU: cc + '\\cos u', Gu: cc + '\\sin u', bad: [
        [mul(q(-c, a), sin(u)), 'Tanda minus tidak perlu: $\\int\\cos u\\,du=\\sin u$. Minus muncul pada turunan $\\cos$, bukan pada integralnya.'],
        [mul(q(c, a), cos(u)), 'Antiturunan $\\cos$ bukan $\\cos$ lagi. Turunan $\\sin u$ adalah $\\cos u$, jadi $\\int\\cos u\\,du=\\sin u$.'],
        [mul(-c * a, sin(u)), 'Itu turunan dari integran, bukan antiturunannya.']] };
    },
    inv(r) {
      const { a, b, c } = par(r), u = lin(a, b), cc = c === 1 ? '' : c;
      return { a, u, f: div(c, u), F: mul(q(c, a), ln(abs(u))), dom: posSide(a, b), inU: '\\frac{' + (c === 1 ? '1' : c) + '}{u}', Gu: cc + '\\ln|u|', bad: [
        [div(-c * a, pow(u, 2)), 'Itu turunan dari integran, bukan antiturunannya.'],
        [div(q(-c, 2 * a), pow(u, 2)), 'Aturan pangkat dipakai pada $u^{-1}$, padahal untuk $n=-1$ aturan itu tidak berlaku ($n+1=0$). Hasil $\\int\\frac{1}{u}du$ adalah $\\ln|u|$.']] };
    },
    sqrt(r) {
      const { a, b, c } = par(r), u = lin(a, b), cc = c === 1 ? '' : c;
      return { a, u, f: co(c, sqrt(u)), F: mul(q(2 * c, 3 * a), SQ(u)), dom: posSide(a, b), inU: cc + '\\sqrt{u}', Gu: '\\frac{' + (2 * c === 2 ? '2' : 2 * c) + '}{3}u^{3/2}', bad: [
        [mul(q(3 * c, 2 * a), SQ(u)), 'Pembagi $\\frac32$ ditulis sebagai pengali. $\\int u^{1/2}du=\\dfrac{u^{3/2}}{3/2}=\\frac23u^{3/2}$.'],
        [mul(q(c, a), SQ(u)), 'Pangkat naik menjadi $\\frac32$, tetapi lupa dibagi $\\frac32$.'],
        [div(c * a, mul(2, sqrt(u))), 'Itu turunan dari integran, bukan antiturunannya.']] };
    },
    invpow(r) {
      const { a, b, c } = par(r), n = r.int(2, 3), u = lin(a, b), cc = c === 1 ? '' : c, m = n - 1;
      return { a, u, f: div(c, pow(u, n)), F: div(q(-c, a * m), pow(u, m)), dom: posSide(a, b), inU: '\\frac{' + (c === 1 ? '1' : c) + '}{' + up(n) + '}', Gu: '-\\frac{' + (c === 1 ? '1' : c) + '}{' + (m === 1 ? '' : m) + up(m) + '}', bad: [
        [div(q(c, a * m), pow(u, m)), 'Tanda minus hilang. $\\int u^{-' + n + '}du=\\dfrac{u^{-' + m + '}}{-' + m + '}$: pembaginya negatif.'],
        [mul(q(c, a), ln(abs(u))), 'Hasil $\\ln|u|$ hanya berlaku untuk $\\frac1u$ (pangkat $-1$). Di sini pangkatnya $-' + n + '$, jadi pakai aturan pangkat.'],
        [div(q(-c, a * (n + 1)), pow(u, n + 1)), 'Pangkat negatif malah diperbesar ($-' + n + '\\to-' + (n + 1) + '$). Pada integral pangkat naik satu: $-' + n + '\\to-' + m + '$.']] };
    },
  };
  const fin1 = (s) => {
    const uT = T(s.u), L = lead(q(1, s.a)), inU = s.inU, Gu0 = s.Gu;
    return Object.assign(s, { u: uT, du: '\\frac{du}{dx}=' + s.a, rel: 'dx=' + qx(q(1, s.a)) + '\\,du', to: (lm) => L + '\\int' + lm + ' ' + inU + '\\,du', Gu: jn(L, Gu0), bad: s.bad.concat(lb(s.a, uT, s.F)) });
  };

  // ------------------------------------------------------------ tingkat 2: pola g'(x) f(g(x)); juga dipakai untuk soal tentu
  const L2 = {
    xpow(r) { // c x (x^2+k)^n
      const c = r.pick([1, 2, 3, 4, 6, -2, -3]), k = r.pick([1, 2, 3, 4, 5, -1, -2, -3]), n = r.int(2, 4), u = add(xp(2), k), L = lead(q(c, 2));
      return { f: pr(c, X, pow(u, n)), F: mul(q(c, 2 * (n + 1)), pow(u, n + 1)), u: 'x^{2}' + sg(k), du: '\\frac{du}{dx}=2x', rel: 'x\\,dx=\\frac{1}{2}\\,du',
        to: (lm) => L + '\\int' + lm + ' ' + up(n) + '\\,du', Gu: jn(L, '\\frac{' + up(n + 1) + '}{' + (n + 1) + '}'), Gx: mul(q(c, 2 * (n + 1)), pow(X, n + 1)), uf: (x) => add(pow(x, 2), k),
        defb: k > 0 && k <= 2 && n <= 3 ? [[0, 1], [0, 2], [1, 2]] : null, bad: [
          [mul(q(c, n + 1), pow(u, n + 1)), 'Faktor $\\frac12$ terlupa. Karena $du=2x\\,dx$, maka $x\\,dx$ hanya setengah dari $du$.'],
          [mul(q(c, n + 1), X, pow(u, n + 1)), OUT],
          [mul(q(c, 2 * n), pow(u, n + 1)), OLDP(n)],
          [mul(q(c, 2), pow(X, 2), pow(u, n + 1), q(1, n + 1)), 'Integral hasil kali dianggap hasil kali integral. Substitusi tidak bekerja seperti itu: $\\int fg\\,dx\\ne\\int f\\,dx\\cdot\\int g\\,dx$.']] };
    },
    xexp(r) { // c x^p e^{x^(p+1)}
      const p = r.int(1, 3), m = p + 1, c = r.pick([1, 2, 3, 4, -1, -2]), u = xp(m), L = lead(q(c, m)), xt = xTx(p);
      return { f: pr(c, xp(p), exp(u)), F: mul(q(c, m), exp(u)), u: 'x^{' + m + '}', du: '\\frac{du}{dx}=' + m + xt, rel: xt + '\\,dx=\\frac{1}{' + m + '}\\,du',
        to: (lm) => L + '\\int' + lm + ' e^{u}\\,du', Gu: jn(L, 'e^{u}'), Gx: mul(q(c, m), exp(X)), uf: (x) => pow(x, m), defb: p === 1 ? [[0, 1], [0, 2], [1, 2]] : p === 2 ? [[0, 1], [0, 2]] : [[0, 1]], bad: [
          [mul(c, exp(u)), 'Faktor $\\frac{1}{' + m + '}$ terlupa. Karena $du=' + m + xt + '\\,dx$, maka $' + xt + '\\,dx=\\frac{1}{' + m + '}du$.'],
          [mul(c * m, exp(u)), 'Faktor $' + m + '$ dikalikan, padahal harus dibagi: $' + xt + '\\,dx=\\frac{1}{' + m + '}du$.'],
          [mul(q(c, m), xp(m), exp(u)), 'Integral hasil kali dianggap hasil kali integral ($\\int ' + xt + '\\,dx\\cdot\\int e^{u}$). Substitusi tidak bekerja seperti itu.']] };
    },
    xinv(r) { // c x^p / (x^(p+1) + k)
      const p = r.int(1, 3), m = p + 1, c = r.pick([1, 2, 3, 4, 5, 6]), k = r.int(1, 5), u = add(xp(m), k), L = lead(q(c, m)), xt = xTx(p);
      return { f: div(co(c, xp(p)), u), F: mul(q(c, m), ln(u)), u: 'x^{' + m + '}+' + k, du: '\\frac{du}{dx}=' + m + xt, rel: xt + '\\,dx=\\frac{1}{' + m + '}\\,du',
        to: (lm) => L + '\\int' + lm + '\\frac{1}{u}\\,du', Gu: jn(L, '\\ln|u|'), Gx: mul(q(c, m), ln(abs(X))), uf: (x) => add(pow(x, m), k), defb: k === 1 ? (p === 1 ? [[0, 1], [0, 2], [0, 3]] : [[0, 1], [0, 2]]) : null, bad: [
          [mul(c, ln(u)), 'Faktor $\\frac{1}{' + m + '}$ terlupa: $' + xt + '\\,dx=\\frac{1}{' + m + '}du$.'],
          [mul(c * m, ln(u)), 'Faktor $' + m + '$ dikalikan, padahal harus dibagi: $' + xt + '\\,dx=\\frac{1}{' + m + '}du$.'],
          [div(mul(q(c, m), xp(m)), add(mul(q(1, m + 1), xp(m + 1)), mul(k, X))), SEP],
          [mul(q(c, m), ln(xp(m))), 'Hanya $x^{' + m + '}$ yang dimasukkan ke $\\ln$, konstanta $' + k + '$ di penyebut hilang. Yang menjadi $u$ harus seluruh penyebut: $x^{' + m + '}+' + k + '$.']] };
    },
    xsqrt(r) { // c x^p sqrt(x^(p+1) + k)
      const p = r.int(1, 2), m = p + 1, c = r.pick([1, 2, 3, 4, 6, -3]), k = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 16]), u = add(xp(m), k), L = lead(q(c, m)), xt = xTx(p);
      return { f: pr(c, xp(p), sqrt(u)), F: mul(q(2 * c, 3 * m), SQ(u)), u: 'x^{' + m + '}+' + k, du: '\\frac{du}{dx}=' + m + xt, rel: xt + '\\,dx=\\frac{1}{' + m + '}\\,du',
        to: (lm) => L + '\\int' + lm + '\\sqrt{u}\\,du', Gu: jn(L, '\\frac{2}{3}u^{3/2}'), Gx: mul(q(2 * c, 3 * m), pow(X, q(3, 2))), uf: (x) => add(pow(x, m), k), defb: p === 1 && k === 9 ? [[0, 4]] : p === 1 && k === 16 ? [[0, 3]] : null, bad: [
          [mul(q(2 * c, 3), SQ(u)), 'Faktor $\\frac{1}{' + m + '}$ terlupa: $' + xt + '\\,dx=\\frac{1}{' + m + '}du$.'],
          [mul(q(c, m), SQ(u)), 'Faktor $\\frac23$ terlupa. $\\int\\sqrt{u}\\,du=\\dfrac{u^{3/2}}{3/2}=\\frac23u^{3/2}$.'],
          [mul(q(3 * c, 2 * m), SQ(u)), 'Pembagi $\\frac32$ ditulis sebagai pengali. $\\int u^{1/2}du=\\dfrac{u^{3/2}}{3/2}=\\frac23u^{3/2}$.'],
          [mul(q(2 * c, 3), xp(p), SQ(u)), OUT.replace('$x$ dibiarkan', '$' + xt + '$ dibiarkan').replace('Padahal $x$ bukan', 'Padahal itu bukan')]] };
    },
    sinpow(r) { // c sin x cos^n x
      const c = r.pick([1, 2, 3, 4, -2]), n = r.int(2, 4), L = lead(q(-c, 1)), cx = cos(X);
      return { f: pr(c, sin(X), pow(cx, n)), F: mul(q(-c, n + 1), pow(cx, n + 1)), u: '\\cos x', du: '\\frac{du}{dx}=-\\sin x', rel: '\\sin x\\,dx=-du',
        to: (lm) => L + '\\int' + lm + ' ' + up(n) + '\\,du', Gu: jn(L, '\\frac{' + up(n + 1) + '}{' + (n + 1) + '}'), Gx: mul(q(-c, n + 1), pow(X, n + 1)), uf: (x) => cos(x), defb: [[0, mul(q(1, 2), PI)]], bad: [
          [mul(q(c, n + 1), pow(cx, n + 1)), 'Tanda minus terlupa. Dari $u=\\cos x$ diperoleh $du=-\\sin x\\,dx$, jadi $\\sin x\\,dx=-du$.'],
          [mul(-c, pow(cx, n + 1)), NODIV(n)],
          [mul(q(-c, n), pow(cx, n + 1)), OLDP(n)],
          [mul(q(c, n + 1), pow(sin(X), n + 1)), 'Pilihan $u$ keliru. Bagian "dalam" adalah $\\cos x$ (turunannya, $-\\sin x$, hadir sebagai faktor), bukan $\\sin x$.']] };
    },
    cospow(r) { // c cos x sin^n x
      const c = r.pick([1, 2, 3, 4, -2]), n = r.int(2, 4), L = lead(q(c, 1)), sx = sin(X);
      return { f: pr(c, cos(X), pow(sx, n)), F: mul(q(c, n + 1), pow(sx, n + 1)), u: '\\sin x', du: '\\frac{du}{dx}=\\cos x', rel: '\\cos x\\,dx=du',
        to: (lm) => L + '\\int' + lm + ' ' + up(n) + '\\,du', Gu: jn(L, '\\frac{' + up(n + 1) + '}{' + (n + 1) + '}'), Gx: mul(q(c, n + 1), pow(X, n + 1)), uf: (x) => sin(x), defb: [[0, mul(q(1, 2), PI)]], bad: [
          [mul(q(-c, n + 1), pow(sx, n + 1)), 'Tanda minus tidak perlu. Turunan $\\sin x$ adalah $+\\cos x$, jadi $\\cos x\\,dx=du$ (bukan $-du$).'],
          [mul(c, pow(sx, n + 1)), NODIV(n)],
          [mul(q(c, n), pow(sx, n + 1)), OLDP(n)],
          [mul(q(c, n + 1), pow(cos(X), n + 1)), 'Pilihan $u$ keliru. Bagian "dalam" adalah $\\sin x$ (turunannya, $\\cos x$, hadir sebagai faktor), bukan $\\cos x$.']] };
    },
    exinv(r) { // c e^x / (k + e^x)
      const c = r.pick([1, 2, 3, 4, -2]), k = r.pick([1, 1, 2, 3]), u = add(k, exp(X)), L = lead(q(c, 1));
      return { f: div(co(c, exp(X)), u), F: mul(c, ln(u)), dom: [-1, 1.5], u: k + '+e^{x}', du: '\\frac{du}{dx}=e^{x}', rel: 'e^{x}\\,dx=du',
        to: (lm) => L + '\\int' + lm + '\\frac{1}{u}\\,du', Gu: jn(L, '\\ln|u|'), Gx: mul(c, ln(abs(X))), uf: (x) => add(k, exp(x)), defb: k === 1 ? [[0, 1]] : null, bad: [
          [mul(c, exp(X), ln(u)), 'Faktor $e^{x}$ dibiarkan di luar. Padahal $e^{x}\\,dx$ adalah $du$ dan ikut hilang dari integran.'],
          [div(mul(c, exp(X)), add(mul(k, X), exp(X))), SEP],
          [mul(q(c, k), ln(u)), 'Hasil dibagi $' + k + '$ karena ada konstanta di penyebut. Turunan penyebut adalah $e^{x}$ (konstanta tidak ikut), jadi tidak ada yang perlu dibagi $' + k + '$.'],
          [mul(c, ln(add(k, X))), 'Saat mengembalikan $u$, $e^{x}$ ditulis sebagai $x$. $u$ harus diganti utuh: $u=' + k + '+e^{x}$.']] };
    },
    lnpow(r) { // c (ln x)^n / x
      const c = r.pick([1, 2, 3, 4, -2]), n = r.int(1, 3), L = lead(q(c, 1)), lx = ln(X);
      return { f: div(co(c, n === 1 ? lx : pow(lx, n)), X), F: mul(q(c, n + 1), pow(lx, n + 1)), u: '\\ln x', du: '\\frac{du}{dx}=\\frac{1}{x}', rel: '\\frac{1}{x}\\,dx=du',
        to: (lm) => L + '\\int' + lm + ' ' + up(n) + '\\,du', Gu: jn(L, '\\frac{' + up(n + 1) + '}{' + (n + 1) + '}'), Gx: mul(q(c, n + 1), pow(X, n + 1)), uf: (x) => ln(x), defb: [[1, E], [1, pow(E, 2)]], bad: [
          [mul(c, pow(lx, n + 1)), NODIV(n)],
          [div(mul(q(c, n + 1), pow(lx, n + 1)), X), 'Faktor $\\frac1x$ dibiarkan. Padahal $\\frac1x\\,dx=du$ sudah terpakai saat substitusi.'],
          [mul(q(c, n), pow(lx, n + 1)), OLDP(n)],
          [mul(q(c, n + 1), pow(lx, n)), 'Pangkat tidak dinaikkan. $\\int u^{' + n + '}du$ memberi $u^{' + (n + 1) + '}$, bukan $u^{' + n + '}$.']] };
    },
    xsqinv(r) { // c x / sqrt(x^2 + k)
      const c = r.pick([1, 2, 3, 4, 5, -2]), k = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 16]), u = add(xp(2), k), L = lead(q(c, 2));
      return { f: div(co(c, X), sqrt(u)), F: mul(c, sqrt(u)), u: 'x^{2}+' + k, du: '\\frac{du}{dx}=2x', rel: 'x\\,dx=\\frac{1}{2}\\,du',
        to: (lm) => L + '\\int' + lm + ' u^{-1/2}\\,du', Gu: jn(L, '2u^{1/2}'), Gx: mul(c, sqrt(X)), uf: (x) => add(pow(x, 2), k), defb: k === 9 ? [[0, 4]] : k === 16 ? [[0, 3]] : null, bad: [
          [mul(q(c, 2), sqrt(u)), 'Faktor $2$ dari $\\int u^{-1/2}du=2u^{1/2}$ terlupa.'],
          [mul(2 * c, sqrt(u)), 'Faktor $\\frac12$ terlupa. Karena $du=2x\\,dx$, maka $x\\,dx=\\frac12du$.'],
          [mul(c, X, sqrt(u)), OUT]] };
    },
  };

  // ------------------------------------------------------------ tingkat 3 (tak tentu): substitusi yang butuh langkah ekstra
  const L3 = {
    tan(r) {
      const c = r.pick([1, 2, 3, 4, -2, -3]), L = lead(q(-c, 1));
      return { f: co(c, tan(X)), F: mul(-c, ln(abs(cos(X)))), dom: [0.2, 1.3], pre: 'Tulis $\\tan x=\\frac{\\sin x}{\\cos x}$.', u: '\\cos x', du: '\\frac{du}{dx}=-\\sin x', rel: '\\sin x\\,dx=-du',
        to: () => L + '\\int\\frac{1}{u}\\,du', Gu: jn(L, '\\ln|u|'), bad: [
          [mul(c, ln(abs(cos(X)))), 'Tanda minus terlupa. Dari $u=\\cos x$ diperoleh $du=-\\sin x\\,dx$, jadi $\\sin x\\,dx=-du$.'],
          [mul(c, ln(abs(sin(X)))), 'Pilihan $u$ keliru: yang menjadi $u$ adalah penyebut $\\cos x$. $\\ln|\\sin x|$ adalah antiturunan $\\cot x$, bukan $\\tan x$.'],
          [mul(-c, ln(abs(sin(X)))), 'Itu mirip antiturunan $\\cot x$ dengan tanda terbalik. Untuk $\\tan x=\\frac{\\sin x}{\\cos x}$, penyebutnya, $\\cos x$, yang menjadi $u$.'],
          [mul(c, pow(sec(X), 2)), 'Itu turunan dari integran, bukan antiturunannya.']] };
    },
    xsq1m(r) {
      const c = r.pick([1, 2, 3, 4, -2]), u = sub(1, xp(2)), L = lead(q(-c, 2));
      return { f: div(co(c, X), sqrt(u)), F: mul(-c, sqrt(u)), dom: [-0.8, 0.8], u: '1-x^{2}', du: '\\frac{du}{dx}=-2x', rel: 'x\\,dx=-\\frac{1}{2}\\,du',
        to: () => L + '\\int u^{-1/2}\\,du', Gu: jn(L, '2u^{1/2}'), bad: [
          [mul(c, sqrt(u)), 'Tanda minus terlupa. Dari $u=1-x^{2}$ diperoleh $du=-2x\\,dx$, jadi $x\\,dx=-\\frac12du$.'],
          [mul(q(-c, 2), sqrt(u)), 'Faktor $2$ dari $\\int u^{-1/2}du=2u^{1/2}$ terlupa.'],
          [mul(2 * c, sqrt(u)), 'Faktor $-\\frac12$ dari $x\\,dx=-\\frac12du$ terlupa.'],
          [mul(c, X, sqrt(u)), OUT]] };
    },
    xlin(r) { // c x (x+a)^n
      const c = r.pick([1, 1, 2, 3, -1]), a = r.pick([1, 2, 3, 4, -1, -2, -3]), n = r.int(2, 4), v = add(X, a), L = lead(q(c, 1)), aa = Math.abs(a) === 1 ? '' : Math.abs(a);
      const t1 = div(pow(v, n + 2), n + 2), t2 = div(mul(a, pow(v, n + 1)), n + 1);
      return { f: pr(c, X, pow(v, n)), F: mul(c, sub(t1, t2)), pre: 'Karena $x$ bukan turunan isi, nyatakan $x$ dalam $u$.', u: 'x' + sg(a), du: '\\frac{du}{dx}=1', rel: 'x=u' + sg(-a) + ',\\ dx=du',
        to: () => L + '\\int (u' + sg(-a) + ')\\,' + up(n) + '\\,du', Gu: jn(L, '\\left(\\frac{' + up(n + 2) + '}{' + (n + 2) + '}' + (a > 0 ? '-' : '+') + '\\frac{' + aa + up(n + 1) + '}{' + (n + 1) + '}\\right)'), bad: [
          [mul(c, add(t1, t2)), 'Salah mengganti $x$: dari $u=x' + sg(a) + '$ diperoleh $x=u' + sg(-a) + '$, bukan $x=u' + sg(a) + '$.'],
          [mul(c, t1), 'Hanya satu suku yang diintegralkan. Mengganti $x=u' + sg(-a) + '$ menghasilkan dua suku, dan keduanya harus diintegralkan.'],
          [mul(q(c, n + 1), X, pow(v, n + 1)), 'Faktor $x$ dianggap konstanta dan dibiarkan di luar. Ia harus dinyatakan dalam $u$: $x=u' + sg(-a) + '$.'],
          [mul(q(c, 2), pow(X, 2), pow(v, n + 1), q(1, n + 1)), 'Integral hasil kali dianggap hasil kali integral: $\\int fg\\,dx\\ne\\int f\\,dx\\cdot\\int g\\,dx$.']] };
    },
    xsq(r) { // c x sqrt(x+a)
      const c = r.pick([1, 2, 3, -1]), a = r.pick([-3, -2, -1, 1, 2, 3, 4]), v = add(X, a), L = lead(q(c, 1)), t1 = mul(q(2, 5), pow(v, q(5, 2))), t2 = mul(q(2 * a, 3), SQ(v));
      return { f: pr(c, X, sqrt(v)), F: mul(c, sub(t1, t2)), dom: a > 0 ? [0.4, 2.4] : [-a + 0.4, -a + 2.4], pre: 'Karena $x$ bukan turunan isi, nyatakan $x$ dalam $u$.', u: 'x' + sg(a), du: '\\frac{du}{dx}=1', rel: 'x=u' + sg(-a) + ',\\ dx=du',
        to: () => L + '\\int \\big(u^{3/2}' + sgc(-a) + 'u^{1/2}\\big)\\,du', Gu: jn(L, '\\left(\\frac{2}{5}u^{5/2}' + (a > 0 ? '-' : '+') + '\\frac{' + 2 * Math.abs(a) + '}{3}u^{3/2}\\right)'), bad: [
          [mul(c, add(t1, t2)), 'Salah mengganti $x$: dari $u=x' + sg(a) + '$ diperoleh $x=u' + sg(-a) + '$, bukan $x=u' + sg(a) + '$.'],
          [mul(c, t1), 'Hanya satu suku yang diintegralkan. Mengganti $x=u' + sg(-a) + '$ menghasilkan dua suku, dan keduanya harus diintegralkan.'],
          [mul(q(2 * c, 3), X, SQ(v)), 'Faktor $x$ dianggap konstanta dan dibiarkan di luar. Ia harus dinyatakan dalam $u$: $x=u' + sg(-a) + '$.']] };
    },
    exsq(r) {
      const c = r.pick([1, 2, 3, -1, -2]), L = lead(q(2 * c, 1)), sx = sqrt(X);
      return { f: div(co(c, exp(sx)), sx), F: mul(2 * c, exp(sx)), u: '\\sqrt{x}', du: '\\frac{du}{dx}=\\frac{1}{2\\sqrt{x}}', rel: '\\frac{dx}{\\sqrt{x}}=2\\,du',
        to: () => L + '\\int e^{u}\\,du', Gu: jn(L, 'e^{u}'), bad: [
          [mul(c, exp(sx)), 'Faktor $2$ terlupa. Karena $du=\\frac{dx}{2\\sqrt{x}}$, maka $\\frac{dx}{\\sqrt{x}}=2\\,du$.'],
          [mul(q(c, 2), exp(sx)), 'Faktor $\\frac12$ dipakai, padahal $\\frac{dx}{\\sqrt{x}}=2\\,du$ (dikali $2$, bukan dibagi $2$).'],
          [mul(2 * c, div(exp(sx), sx)), 'Faktor $\\frac{1}{\\sqrt{x}}$ dibiarkan. Ia sudah terpakai membentuk $du$.']] };
    },
    lnln(r) {
      const c = r.pick([1, 2, 3, 4, -2]), L = lead(q(c, 1)), lx = ln(X);
      return { f: div(c, mul(X, lx)), F: mul(c, ln(abs(lx))), dom: [1.5, 3.5], pre: 'Tulis penyebutnya sebagai hasil kali, $x\\ln x$.', u: '\\ln x', du: '\\frac{du}{dx}=\\frac{1}{x}', rel: '\\frac{1}{x}\\,dx=du',
        to: () => L + '\\int\\frac{1}{u}\\,du', Gu: jn(L, '\\ln|u|'), bad: [
          [mul(c, ln(X)), 'Hanya faktor $\\frac{1}{x}$ yang diintegralkan, faktor $\\frac{1}{\\ln x}$ terlupa.'],
          [mul(c, ln(mul(X, lx))), 'Antiturunan $\\frac{1}{g(x)}$ dianggap $\\ln g(x)$. Itu hanya berlaku bila pembilangnya $g\'(x)$. Di sini pembilangnya $1$, bukan turunan dari $x\\ln x$.'],
          [neg(div(mul(c, add(lx, 1)), mul(pow(X, 2), pow(lx, 2)))), 'Itu turunan dari integran, bukan antiturunannya.']] };
    },
    cosinv(r) {
      const c = r.pick([1, 2, 3, 4, -2]), k = r.pick([2, 3, 4]), u = add(k, sin(X)), L = lead(q(c, 1));
      return { f: div(co(c, cos(X)), u), F: mul(c, ln(u)), u: k + '+\\sin x', du: '\\frac{du}{dx}=\\cos x', rel: '\\cos x\\,dx=du',
        to: () => L + '\\int\\frac{1}{u}\\,du', Gu: jn(L, '\\ln|u|'), bad: [
          [mul(c, ln(add(k, cos(X)))), 'Penyebut $' + k + '+\\sin x$ tertukar dengan $' + k + '+\\cos x$. $u$ harus penyebut aslinya: $u=' + k + '+\\sin x$.'],
          [div(mul(c, sin(X)), sub(mul(k, X), cos(X))), SEP],
          [mul(c, cos(X), ln(u)), 'Faktor $\\cos x$ dibiarkan di luar. Padahal $\\cos x\\,dx=du$ sudah terpakai saat substitusi.'],
          [mul(q(c, k), ln(u)), 'Hasil dibagi $' + k + '$ karena ada konstanta di penyebut. Turunan penyebut adalah $\\cos x$ (konstanta tidak ikut), jadi tidak ada yang dibagi $' + k + '$.']] };
    },
  };

  // ------------------------------------------------------------ perakit soal
  const INTU = 'Aturan rantai berkata: menurunkan fungsi di dalam fungsi menghasilkan "turunan luar dikali turunan dalam". Integral substitusi membaca kalimat itu dari belakang. Bila integran memuat sesuatu yang bergantung pada $g(x)$ dan di sampingnya ada faktor yang menyerupai $g\'(x)$, kamu boleh "mengganti nama" $g(x)$ menjadi $u$. Soalnya langsung menciut menjadi integral dasar dalam $u$. Faktor konstanta yang kurang atau lebih (misalnya $x\\,dx=\\frac12du$) cukup disesuaikan di depan integral. Setelah selesai, kembalikan $u$ ke bentuk $x$.';
  const INTU1 = 'Menurunkan fungsi di dalam fungsi memakai aturan rantai, dan itu menambahkan faktor turunan isi. Karena itu, bila isinya linear ($u=ax+b$), integral "membuang" faktor tersebut dengan cara dibagi $a$. Resminya: $du=a\\,dx$, jadi $dx=\\frac{du}{a}$, lalu soal menjadi integral dasar dalam $u$. Kamu bisa memeriksanya dengan menurunkan hasil memakai aturan rantai: faktor $a$ muncul lagi dan membatalkan pembagian tadi.';
  const INTU_DEF = 'Pada integral tentu ada satu jebakan: batas $a$ dan $b$ adalah batas untuk $x$. Begitu pindah ke $u$, batasnya harus ikut diganti ($x=a\\Rightarrow u=g(a)$). Atau, kembalikan dulu ke $x$ sebelum memasukkan batas.';
  const hints = (s) => ['Cari bagian "dalam" (isi kurung, penyebut, pangkat, atau argumen fungsi) yang turunannya tampak sebagai faktor lain di integran. Itulah calon $u$.', 'Coba $u=' + s.u + '$. Hitung $du$, lalu ganti seluruh bagian yang bergantung pada $x$, termasuk $dx$.', 'Integralkan dalam $u$ dengan aturan dasar, lalu kembalikan $u$ ke $x$. Periksa hasilmu dengan menurunkannya (aturan rantai).'];
  const head = (s) => (s.pre ? s.pre + ' ' : '') + 'Pilih $u=' + s.u + '$. Turunannya $' + s.du + '$, sehingga $' + s.rel + '$.';
  const indGo = (r, s, intu) => G.anti(r, { F: s.F, f: s.f, mist: s.bad, mode: 'indef', dom: s.dom || [0.4, 2.4], intuition: intu, hints: hints(s),
    steps: (FT, fT) => [head(s), 'Ganti ke $u$: $\\int ' + fT + '\\,dx=' + s.to('') + '$.', 'Integralkan terhadap $u$: $' + s.Gu + '$.', 'Kembalikan $u=' + s.u + '$: $F(x)=' + FT + '$.'] });
  const defGo = (r, s) => {
    const [a, b] = r.pick(s.defb), A_ = A.C(a), B_ = A.C(b), ua = G.tidy(s.uf(A_)), ub = G.tidy(s.uf(B_)), uaT = T(ua), ubT = T(ub), lm = '_{' + uaT + '}^{' + ubT + '}';
    const Gua = S(subst(s.Gx, 'x', ua)), Gub = S(subst(s.Gx, 'x', ub)), z = Math.abs(A.constVal(Gua)) < 1e-12, dv = G.tidy(sub(subst(s.F, 'x', B_), subst(s.F, 'x', A_)));
    const mist = s.bad.concat([[s.Gx, 'Batas lama ($x=' + T(A_) + '$ dan $x=' + T(B_) + '$) dimasukkan ke hasil dalam $u$ tanpa diganti. Setelah substitusi $u=' + s.u + '$, batas harus ikut berubah: $x=' + T(A_) + '\\Rightarrow u=' + uaT + '$ dan $x=' + T(B_) + '\\Rightarrow u=' + ubT + '$.']]);
    return G.anti(r, { F: s.F, f: s.f, mist, mode: 'def', bound: [a, b], noTail: true, dom: s.dom || [0.4, 2.4], intuition: INTU + ' ' + INTU_DEF, hints: hints(s),
      steps: (FT, fT) => [head(s), 'Ganti batas: saat $x=' + T(A_) + '$, $u=' + uaT + '$; saat $x=' + T(B_) + '$, $u=' + ubT + '$.',
        'Ganti seluruh integral ke $u$ beserta batas barunya: $\\int_{' + T(A_) + '}^{' + T(B_) + '}' + fT + '\\,dx=' + s.to(lm) + '$.',
        'Integralkan dan masukkan batas baru: $\\left[' + s.Gu + '\\right]' + lm + '=' + T(Gub) + (z ? '' : '-\\left(' + T(Gua) + '\\right)') + '=' + T(dv) + '$.'] });
  };

  KC.register({
    id: 'int-substitusi', group: 'integral', title: 'Integral substitusi', blurb: 'Aturan rantai dibaca terbalik: ganti bagian dalam dengan $u$',
    materi: {
      ringkas: 'Integral substitusi adalah aturan rantai yang dibaca terbalik. Bila integran berbentuk $f(g(x))\\cdot g\'(x)$, ganti $u=g(x)$ dan $du=g\'(x)\\,dx$ sehingga integralnya menjadi $\\int f(u)\\,du$, lalu kembalikan ke $x$. Faktor konstanta yang tidak pas disesuaikan di depan integral. Pada integral tentu, batas ikut diganti ke nilai $u$, atau kembalikan ke $x$ sebelum memasukkan batas.',
      rumus: ['$\\int f(g(x))\\,g\'(x)\\,dx=\\int f(u)\\,du,\\quad u=g(x)$', '$\\int f(ax+b)\\,dx=\\dfrac{1}{a}F(ax+b)+C$', '$\\int_a^b f(g(x))\\,g\'(x)\\,dx=\\int_{g(a)}^{g(b)}f(u)\\,du$', '$\\int\\dfrac{g\'(x)}{g(x)}\\,dx=\\ln|g(x)|+C$'],
      salah: ['Lupa membagi dengan turunan isi ($a$) pada isi linear.', 'Mengalikan dengan $a$ alih-alih membaginya.', 'Membiarkan faktor $x$ (atau $\\frac1x$, $e^{x}$) di luar integral seolah konstanta.', 'Lupa faktor konstanta, misalnya $x\\,dx=\\frac12du$.', 'Lupa mengembalikan $u$ ke $x$ di jawaban akhir.', 'Pada integral tentu: memasukkan batas $x$ ke hasil dalam $u$ tanpa mengganti batas.', 'Menganggap $\\int\\frac{1}{g(x)}dx=\\ln|g(x)|$ tanpa memeriksa bahwa pembilangnya $g\'(x)$.'],
    },
    gen(r, level) {
      if (level === 1) return indGo(r, fin1(L1[r.pick(Object.keys(L1))](r)), INTU1);
      if (level === 2) return indGo(r, L2[r.pick(Object.keys(L2))](r), INTU);
      if (r.chance(0.55)) for (let t = 0; t < 40; t++) { try { const s = L2[r.pick(Object.keys(L2))](r); if (s.defb) return defGo(r, s); } catch (e) { /* ulangi dengan parameter lain */ } }
      return indGo(r, L3[r.pick(Object.keys(L3))](r), INTU);
    },
  });
})();

;
