/* gen_integral4.js */
/* gen_integral4.js: Integral parsial (x e^ax, x sin/cos, x ln x, ln x, x^2 e^x, siklik, arctan). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G;
  const { X, add, mul, pow, sub, div, neg, exp, ln, sin, cos, atan } = A;
  const T = KC.T, q = (n, d = 1) => new Q(n, d), PI = A.PI, E = A.E, qx = G.qx;
  const xp = (p) => (p === 1 ? X : pow(X, p));
  const xt = (p) => (p === 1 ? 'x' : 'x^{' + p + '}');
  const pr = (c, ...fs) => (c === 1 ? mul(...fs) : mul(c, ...fs));
  const lead = (z) => { const s = qx(z); return s === '1' ? '' : s === '-1' ? '-' : s; };
  const aX = (a) => (a === 1 ? 'x' : a === -1 ? '-x' : a + 'x');
  const ax = (a) => (a === 1 ? X : mul(a, X));
  const pf = (s) => (/^-|\\frac/.test(s) ? '\\left(' + s + '\\right)' : s);
  const cs = (k, t) => (k === 1 ? '' : k) + t;
  const half = q(1, 2);
  const MISPROD = 'Integral hasil kali dianggap hasil kali integral. Parsial tidak bekerja begitu: rumusnya $\\int u\\,dv=uv-\\int v\\,du$.';
  const NOVDU = 'Suku $-\\int v\\,du$ terlupa: yang dihitung hanya $uv$.';
  const NOMINUS = 'Tanda minus pada $-\\int v\\,du$ hilang. Rumusnya $\\int u\\,dv=uv-\\int v\\,du$.';

  const P = {
    xexp(r, lv) { // c x e^{ax}
      const a = r.pick(lv === 1 ? [1, 1, 2, 3] : [1, 2, 3, -1, -2]), c = lv === 1 ? 1 : r.pick([1, 1, 2, 3]), e = exp(ax(a)), eT = 'e^{' + aX(a) + '}', la = lead(q(1, a)), la2 = lead(q(1, a * a)), v = la + eT;
      return { c, f: pr(c, X, e), F: mul(c, sub(div(mul(X, e), a), div(e, a * a))), base: 'xe^{' + aX(a) + '}', u: 'x', dv: eT + '\\,dx', du: 'dx', v, defb: [[0, 1], [0, 2]],
        first: 'x\\cdot ' + pf(v) + '-\\int ' + v + '\\,dx', rest: '\\int ' + v + '\\,dx=' + la2 + eT, h2: 'Coba $u=x$ (jadi $1$ bila diturunkan) dan $dv=' + eT + '\\,dx$.', bad: [
          [mul(c, div(mul(X, e), a)), NOVDU],
          [mul(c, add(div(mul(X, e), a), div(e, a * a))), NOMINUS],
          [mul(c, half, pow(X, 2), div(e, a)), MISPROD],
          [mul(c, sub(div(mul(X, e), a), div(e, a))), 'Integral sisa $\\int ' + v + '\\,dx$ hanya dibagi satu kali. Faktor dari $v$ dan faktor dari integral $' + eT + '$ keduanya muncul, sehingga hasilnya $' + la2 + eT + '$.'],
          [mul(c, sub(mul(X, e), e)), '$v$ ditulis $' + eT + '$, padahal $\\int ' + eT + '\\,dx=' + v + '$ (ada faktor dari aturan rantai).']] };
    },
    xtrig(r, lv) { // c x cos(ax) atau c x sin(ax)
      const a = r.pick(lv === 1 ? [1, 1, 2] : [1, 2, 3]), c = lv === 1 ? 1 : r.pick([1, 1, 2, 3]), isC = r.chance(0.5), s = sin(ax(a)), k = cos(ax(a)), la = lead(q(1, a)), la2 = lead(q(1, a * a)), sT = A.tex(s), kT = A.tex(k);
      const xs = mul(X, s), xk = mul(X, k);
      if (isC) {
        const v = la + sT;
        return { c, f: pr(c, X, k), F: mul(c, add(div(xs, a), div(k, a * a))), base: 'x' + kT, u: 'x', dv: kT + '\\,dx', du: 'dx', v, defb: [[0, mul(q(1, 2 * a), PI)], [0, mul(q(1, a), PI)]],
          first: 'x\\cdot ' + pf(v) + '-\\int ' + v + '\\,dx', rest: '\\int ' + v + '\\,dx=-' + la2 + kT, h2: 'Coba $u=x$ dan $dv=' + kT + '\\,dx$.', bad: [
            [mul(c, div(xs, a)), NOVDU],
            [mul(c, sub(div(xs, a), div(k, a * a))), 'Integral sisa $\\int ' + v + '\\,dx$ bernilai $-' + la2 + kT + '$ (ada tanda minus). Karena dikurangkan, suku akhirnya menjadi plus.'],
            [mul(c, add(div(xs, a), div(k, a))), 'Integral sisa hanya dibagi satu kali. $v$ dan integral $\\sin(ax)$ masing-masing membawa faktor $\\frac1a$: hasilnya $' + la2 + kT + '$.'],
            [mul(c, add(xs, k)), '$v$ ditulis $\\sin(ax)$ tanpa faktor $\\frac1a$. Padahal $\\int\\cos(ax)\\,dx=' + la + sT + '$.'],
            [mul(c, half, pow(X, 2), div(s, a)), MISPROD]] };
      }
      const v = '-' + la + kT;
      return { c, f: pr(c, X, s), F: mul(c, add(neg(div(xk, a)), div(s, a * a))), base: 'x' + sT, u: 'x', dv: sT + '\\,dx', du: 'dx', v, defb: [[0, mul(q(1, 2 * a), PI)], [0, mul(q(1, a), PI)]],
        first: 'x\\cdot ' + pf(v) + '-\\int ' + pf(v) + '\\,dx', rest: '\\int ' + pf(v) + '\\,dx=-' + la2 + sT, h2: 'Coba $u=x$ dan $dv=' + sT + '\\,dx$.', bad: [
          [mul(c, neg(div(xk, a))), NOVDU],
          [mul(c, sub(neg(div(xk, a)), div(s, a * a))), NOMINUS],
          [mul(c, add(div(xk, a), div(s, a * a))), 'Tanda minus pada $v$ terlupa: $\\int\\sin(ax)\\,dx=-' + la + kT + '$.'],
          [mul(c, add(neg(div(xk, a)), div(s, a))), 'Integral sisa hanya dibagi satu kali. $v$ dan integral $\\cos(ax)$ masing-masing membawa faktor $\\frac1a$: hasilnya $' + la2 + sT + '$.'],
          [mul(c, half, pow(X, 2), neg(div(k, a))), MISPROD]] };
    },
    xlnx(r, lv, ps) { // c x^p ln x
      const p = r.pick(ps || [1, 2]), c = lv === 1 ? 1 : r.pick([1, 1, 2, 3]), m = p + 1, lx = ln(X), pm = xp(m), mT = String(m);
      return { c, f: pr(c, xp(p), lx), F: mul(c, sub(div(mul(pm, lx), m), div(pm, m * m))), base: xt(p) + '\\ln x', u: '\\ln x', dv: xt(p) + '\\,dx', du: '\\frac{1}{x}\\,dx', v: '\\frac{' + xt(m) + '}{' + m + '}', defb: [[1, E]],
        first: '\\ln x\\cdot\\frac{' + xt(m) + '}{' + m + '}-\\int\\frac{' + xt(m) + '}{' + m + '}\\cdot\\frac{1}{x}\\,dx', rest: '\\int\\frac{' + xt(m) + '}{' + m + '}\\cdot\\frac{1}{x}\\,dx=\\int\\frac{' + xt(p) + '}{' + m + '}\\,dx=\\frac{' + xt(m) + '}{' + m * m + '}',
        h2: 'Coba $u=\\ln x$ (menjadi $\\frac1x$ bila diturunkan) dan $dv=' + xt(p) + '\\,dx$. Pada urutan LIATE, logaritma didahulukan sebagai $u$.', bad: [
          [mul(c, div(mul(pm, lx), m)), NOVDU],
          [mul(c, add(div(mul(pm, lx), m), div(pm, m * m))), NOMINUS],
          [mul(c, sub(div(mul(pm, lx), m), div(pm, m))), 'Integral sisa $\\int\\frac{' + xt(p) + '}{' + m + '}dx$ hanya dibagi pangkat baru ($' + m + '$) satu kali. Pembagi $' + m + '$ dari $v$ masih ikut, sehingga hasilnya $\\frac{' + xt(m) + '}{' + m * m + '}$.'],
          [mul(c, sub(div(mul(pm, lx), m), div(xp(p), m))), 'Pada integral sisa pangkat tidak dinaikkan. $\\int ' + xt(p) + '\\,dx=\\frac{' + xt(m) + '}{' + m + '}$.'],
          [mul(c, div(pm, m), sub(mul(X, lx), X)), MISPROD]] };
    },
    lnx(r) { // c ln x
      const c = r.pick([1, 1, 2, 3]), lx = ln(X);
      return { c, f: c === 1 ? lx : mul(c, lx), F: mul(c, sub(mul(X, lx), X)), base: '\\ln x', u: '\\ln x', dv: 'dx', du: '\\frac{1}{x}\\,dx', v: 'x', defb: [[1, E], [1, pow(E, 2)]],
        first: 'x\\ln x-\\int x\\cdot\\frac{1}{x}\\,dx', rest: '\\int x\\cdot\\frac{1}{x}\\,dx=\\int 1\\,dx=x', h2: 'Tulis $\\ln x=\\ln x\\cdot1$, lalu pilih $u=\\ln x$ dan $dv=dx$.', bad: [
          [mul(c, mul(X, lx)), NOVDU],
          [mul(c, add(mul(X, lx), X)), NOMINUS],
          [mul(c, sub(mul(X, lx), 1)), 'Integral sisa $\\int 1\\,dx$ bernilai $x$, bukan $1$. Antiturunan konstanta $1$ adalah $x$.'],
          [div(c, X), 'Itu turunan dari integran, bukan antiturunannya.']] };
    },
    x2ex(r) { // c x^2 e^x
      const c = r.pick([1, 1, 2, 3]), x2 = pow(X, 2), ex = exp(X);
      return { c, f: pr(c, x2, ex), F: mul(c, add(x2, mul(-2, X), 2), ex), defb: [[0, 1]], h2: 'Coba $u=x^{2}$ dan $dv=e^{x}\\,dx$. Parsial perlu dilakukan dua kali: pangkat $x$ turun satu tiap kali.',
        steps: (FT) => [(c === 1 ? '' : 'Konstanta $' + c + '$ dikeluarkan dulu. ') + 'Pilih $u=x^{2}$ dan $dv=e^{x}\\,dx$. Maka $du=2x\\,dx$ dan $v=e^{x}$.', 'Parsial pertama: $\\int x^{2}e^{x}dx=x^{2}e^{x}-2\\int xe^{x}\\,dx$.', 'Parsial kedua untuk $\\int xe^{x}dx$ (pilih $u=x$, $dv=e^{x}dx$): $xe^{x}-\\int e^{x}dx=xe^{x}-e^{x}$.', 'Gabungkan: $x^{2}e^{x}-2\\left(xe^{x}-e^{x}\\right)=\\left(x^{2}-2x+2\\right)e^{x}$' + (c === 1 ? '.' : ', lalu kalikan $' + c + '$.') + ' Jadi $F(x)=' + FT + '$.'], bad: [
          [mul(c, add(x2, mul(-1, X), 1), ex), 'Faktor $2$ dari $du=2x\\,dx$ terlupa pada parsial pertama: $\\int x^{2}e^{x}dx=x^{2}e^{x}-2\\int xe^{x}dx$.'],
          [mul(c, add(x2, mul(2, X), -2), ex), 'Tanda salah: parsial pertama memberi $-2\\int xe^{x}dx$, bukan $+2\\int xe^{x}dx$.'],
          [mul(c, add(x2, mul(-2, X)), ex), 'Parsial kedua tidak tuntas: $\\int xe^{x}dx=xe^{x}-e^{x}$ (suku $-e^{x}$ terlupa), sehingga konstanta $+2$ hilang.'],
          [mul(c, q(1, 3), pow(X, 3), ex), MISPROD]] };
    },
    x2trig(r) { // x^2 cos x atau x^2 sin x
      const x2 = pow(X, 2), isC = r.chance(0.5), s = sin(X), k = cos(X);
      if (isC) return { c: 1, f: mul(x2, k), F: add(mul(x2, s), mul(2, X, k), mul(-2, s)), defb: [[0, mul(half, PI)], [0, PI]], h2: 'Coba $u=x^{2}$ dan $dv=\\cos x\\,dx$. Parsial dua kali.',
        steps: (FT) => ['Pilih $u=x^{2}$ dan $dv=\\cos x\\,dx$. Maka $du=2x\\,dx$ dan $v=\\sin x$.', 'Parsial pertama: $\\int x^{2}\\cos x\\,dx=x^{2}\\sin x-2\\int x\\sin x\\,dx$.', 'Parsial kedua untuk $\\int x\\sin x\\,dx$ ($u=x$, $dv=\\sin x\\,dx$, $v=-\\cos x$): $-x\\cos x+\\int\\cos x\\,dx=-x\\cos x+\\sin x$.', 'Gabungkan: $x^{2}\\sin x-2\\left(-x\\cos x+\\sin x\\right)$. Jadi $F(x)=' + FT + '$.'], bad: [
          [add(mul(x2, s), mul(-2, X, k), mul(2, s)), 'Tanda $v$ pada parsial kedua keliru: $\\int\\sin x\\,dx=-\\cos x$, bukan $+\\cos x$.'],
          [add(mul(x2, s), mul(2, X, k)), 'Parsial kedua tidak tuntas: suku $-2\\sin x$ (dari $\\int\\cos x\\,dx$) terlupa.'],
          [add(mul(x2, s), mul(X, k), mul(-1, s)), 'Faktor $2$ dari $du=2x\\,dx$ terlupa pada parsial pertama.'],
          [add(mul(x2, s), mul(2, X, k), mul(2, s)), 'Tanda suku terakhir keliru: dari $-2\\left(-x\\cos x+\\sin x\\right)$ suku terakhirnya $-2\\sin x$.'],
          [mul(q(1, 3), pow(X, 3), s), MISPROD]] };
      return { c: 1, f: mul(x2, s), F: add(mul(-1, x2, k), mul(2, X, s), mul(2, k)), defb: [[0, mul(half, PI)], [0, PI]], h2: 'Coba $u=x^{2}$ dan $dv=\\sin x\\,dx$. Parsial dua kali.',
        steps: (FT) => ['Pilih $u=x^{2}$ dan $dv=\\sin x\\,dx$. Maka $du=2x\\,dx$ dan $v=-\\cos x$.', 'Parsial pertama: $\\int x^{2}\\sin x\\,dx=-x^{2}\\cos x+2\\int x\\cos x\\,dx$.', 'Parsial kedua untuk $\\int x\\cos x\\,dx$ ($u=x$, $dv=\\cos x\\,dx$, $v=\\sin x$): $x\\sin x-\\int\\sin x\\,dx=x\\sin x+\\cos x$.', 'Gabungkan: $-x^{2}\\cos x+2\\left(x\\sin x+\\cos x\\right)$. Jadi $F(x)=' + FT + '$.'], bad: [
          [add(mul(-1, x2, k), mul(2, X, s)), 'Parsial kedua tidak tuntas: suku $+2\\cos x$ (dari $\\int\\sin x\\,dx$ yang dikurangkan) terlupa.'],
          [add(mul(x2, k), mul(-2, X, s), mul(-2, k)), 'Tanda $v$ keliru: $\\int\\sin x\\,dx=-\\cos x$, bukan $+\\cos x$.'],
          [add(mul(-1, x2, k), mul(X, s), k), 'Faktor $2$ dari $du=2x\\,dx$ terlupa pada parsial pertama.'],
          [add(mul(-1, x2, k), mul(-2, X, s), mul(-2, k)), 'Tanda $+2\\int x\\cos x\\,dx$ terbalik menjadi minus.'],
          [mul(q(-1, 3), pow(X, 3), k), MISPROD]] };
    },
    exsin(r) { // e^{ax} sin(bx) atau e^{ax} cos(bx), siklik
      const [a, b] = r.pick([[1, 1], [1, 1], [1, 2], [2, 1], [2, 3], [3, 2]]), isS = r.chance(0.5), ex = exp(ax(a)), sb = sin(ax(b)), cb = cos(ax(b)), n = a * a + b * b, eT = 'e^{' + aX(a) + '}', sT = A.tex(sb), cT = A.tex(cb);
      const ia = lead(q(1, a)), bda = lead(q(b, a)), bda2 = lead(q(b, a * a)), bb = lead(q(b * b, a * a)), pa = cs(a, ''), pb = cs(b, '');
      const mix = isS ? sub(mul(a, sb), mul(b, cb)) : add(mul(a, cb), mul(b, sb)), mixT = isS ? cs(a, sT) + '-' + cs(b, cT) : cs(a, cT) + '+' + cs(b, sT);
      const wr = isS ? add(mul(a, sb), mul(b, cb)) : sub(mul(a, cb), mul(b, sb)), I = isS ? 'e^{' + aX(a) + '}' + sT : eT + cT;
      const mv = a === 1 ? '' : ' dan kalikan $' + a * a + '$';
      const bad = [[mul(ex, mix), 'Hasil belum dibagi. Setelah suku $I$ dipindahkan ke kiri, yang diperoleh barulah $' + n + 'I=\\dots$; untuk mendapatkan $I$ hasilnya masih harus dibagi $' + n + '$.'],
        [div(mul(ex, wr), n), 'Tanda salah satu suku di dalam kurung keliru. Waspadai pergantian tanda pada dua kali parsial: $(\\cos)\'=-\\sin$ dan $\\int\\sin=-\\cos$. Menurunkan hasilmu akan menunjukkan kesalahan ini.'],
        [div(mul(ex, isS ? sb : cb), a), 'Berhenti setelah satu kali parsial: integral sisa $\\int ' + eT + (isS ? cT : sT) + '\\,dx$ masih harus diselesaikan.']];
      if (a !== b) bad.push([div(mul(ex, mix), a * a - b * b), 'Suku $-' + bb + 'I$ di ruas kanan pindah ke kiri menjadi $+' + bb + 'I$ (ditambahkan, bukan dikurangkan). Maka pembaginya $' + a * a + '+' + b * b + '=' + n + '$, bukan $' + (a * a - b * b) + '$.']);
      return { c: 1, f: mul(ex, isS ? sb : cb), F: div(mul(ex, mix), n), defb: [[0, mul(q(1, b), PI)]], h2: 'Pilih $u$ trigonometri dan $dv=' + eT + '\\,dx$. Setelah dua kali parsial, integral yang sama muncul lagi.',
        steps: (FT) => ['Integral ini "berputar": setelah dua kali parsial, integral yang sama muncul lagi. Misalkan $I=\\int ' + I + '\\,dx$.',
          isS ? 'Parsial pertama ($u=' + sT + '$, $dv=' + eT + '\\,dx$): $I=' + ia + I + '-' + bda + '\\int ' + eT + cT + '\\,dx$.' : 'Parsial pertama ($u=' + cT + '$, $dv=' + eT + '\\,dx$): $I=' + ia + I + '+' + bda + '\\int ' + eT + sT + '\\,dx$.',
          isS ? 'Parsial kedua pada $\\int ' + eT + cT + '\\,dx$ ($u=' + cT + '$, $dv=' + eT + '\\,dx$): $' + ia + eT + cT + '+' + bda + 'I$.' : 'Parsial kedua pada $\\int ' + eT + sT + '\\,dx$ ($u=' + sT + '$, $dv=' + eT + '\\,dx$): $' + ia + eT + sT + '-' + bda + 'I$.',
          isS ? 'Masukkan ke langkah sebelumnya: $I=' + ia + eT + sT + '-' + bda2 + eT + cT + '-' + bb + 'I$. Pindahkan suku $I$ ke kiri' + mv + ': $' + n + 'I=' + eT + '\\left(' + mixT + '\\right)$.' : 'Masukkan ke langkah sebelumnya: $I=' + ia + eT + cT + '+' + bda2 + eT + sT + '-' + bb + 'I$. Pindahkan suku $I$ ke kiri' + mv + ': $' + n + 'I=' + eT + '\\left(' + mixT + '\\right)$.',
          'Bagi dengan $' + n + '$: $I=' + FT + '$.'], bad };
    },
    lnsq(r) {
      const lx = ln(X), l2 = pow(lx, 2);
      return { c: 1, f: l2, F: add(mul(X, l2), mul(-2, X, lx), mul(2, X)), defb: [[1, E]], h2: 'Coba $u=\\ln^{2}x$ dan $dv=dx$. Integral sisa memuat $\\ln x$, yang bisa diselesaikan dengan parsial lagi.',
        steps: (FT) => ['Pilih $u=\\ln^{2}x$ dan $dv=dx$. Maka $du=\\frac{2\\ln x}{x}dx$ dan $v=x$.', 'Parsial pertama: $\\int\\ln^{2}x\\,dx=x\\ln^{2}x-\\int x\\cdot\\frac{2\\ln x}{x}dx=x\\ln^{2}x-2\\int\\ln x\\,dx$.', 'Pakai $\\int\\ln x\\,dx=x\\ln x-x$ (parsial dengan $u=\\ln x$, $dv=dx$): $2\\int\\ln x\\,dx=2x\\ln x-2x$.', 'Gabungkan: $x\\ln^{2}x-2x\\ln x+2x$. Jadi $F(x)=' + FT + '$.'], bad: [
          [add(mul(X, l2), mul(-2, X, lx)), 'Suku terakhir hilang: $-2\\int\\ln x\\,dx=-2(x\\ln x-x)$ menghasilkan $-2x\\ln x+2x$.'],
          [add(mul(X, l2), mul(-1, X, lx), X), 'Faktor $2$ dari $du=\\frac{2\\ln x}{x}dx$ terlupa.'],
          [add(mul(X, l2), mul(2, X, lx), mul(2, X)), 'Tanda $-2\\int\\ln x\\,dx$ terbalik menjadi plus.'],
          [div(mul(2, lx), X), 'Itu turunan dari integran, bukan antiturunannya.']] };
    },
    atan(r) {
      const at = atan(X), L = ln(add(1, pow(X, 2)));
      return { c: 1, f: at, F: sub(mul(X, at), mul(half, L)), defb: [[0, 1]], h2: 'Tulis $\\arctan x=\\arctan x\\cdot1$. Pilih $u=\\arctan x$ (turunannya rasional) dan $dv=dx$.',
        steps: (FT) => ['Pilih $u=\\arctan x$ dan $dv=dx$. Maka $du=\\frac{1}{1+x^{2}}dx$ dan $v=x$.', 'Terapkan rumus: $\\int\\arctan x\\,dx=x\\arctan x-\\int\\frac{x}{1+x^{2}}\\,dx$.', 'Integral sisa memakai substitusi $w=1+x^{2}$ ($dw=2x\\,dx$): $\\int\\frac{x}{1+x^{2}}dx=\\frac{1}{2}\\ln(1+x^{2})$.', 'Gabungkan: $F(x)=' + FT + '$.'], bad: [
          [mul(X, at), NOVDU],
          [sub(mul(X, at), L), 'Faktor $\\frac12$ terlupa: $x\\,dx=\\frac12dw$, jadi $\\int\\frac{x}{1+x^{2}}dx=\\frac12\\ln(1+x^{2})$.'],
          [add(mul(X, at), mul(half, L)), NOMINUS],
          [sub(mul(X, at), at), 'Integral sisa $\\int\\frac{x}{1+x^{2}}dx$ dikira $\\arctan x$. Rumus $\\arctan$ hanya untuk $\\frac{1}{1+x^{2}}$ (pembilang konstanta); di sini pembilangnya $x$, jadi hasilnya $\\ln$.'],
          [div(1, add(1, pow(X, 2))), 'Itu turunan dari $\\arctan x$, bukan antiturunannya.']] };
    },
    xatan(r) {
      const at = atan(X), x2 = pow(X, 2);
      return { c: 1, f: mul(X, at), F: sub(mul(half, x2, at), mul(half, sub(X, at))), defb: [[0, 1]], h2: 'Coba $u=\\arctan x$ dan $dv=x\\,dx$. Integral sisa berupa pecahan rasional; bagilah dulu.',
        steps: (FT) => ['Pilih $u=\\arctan x$ dan $dv=x\\,dx$. Maka $du=\\frac{1}{1+x^{2}}dx$ dan $v=\\frac{x^{2}}{2}$.', 'Terapkan rumus: $\\int x\\arctan x\\,dx=\\frac{x^{2}}{2}\\arctan x-\\frac12\\int\\frac{x^{2}}{1+x^{2}}dx$.', 'Bagi dulu: $\\frac{x^{2}}{1+x^{2}}=1-\\frac{1}{1+x^{2}}$, sehingga $\\int\\frac{x^{2}}{1+x^{2}}dx=x-\\arctan x$.', 'Gabungkan: $\\frac{x^{2}}{2}\\arctan x-\\frac12\\left(x-\\arctan x\\right)$. Jadi $F(x)=' + FT + '$.'], bad: [
          [sub(mul(half, x2, at), mul(half, X)), 'Suku $+\\frac12\\arctan x$ terlupa: $\\int\\frac{1}{1+x^{2}}dx=\\arctan x$ ikut muncul setelah pembagian.'],
          [sub(mul(half, x2, at), mul(half, add(X, at))), 'Tanda $\\arctan x$ keliru: $\\frac{x^{2}}{1+x^{2}}=1-\\frac{1}{1+x^{2}}$, jadi integralnya $x-\\arctan x$.'],
          [mul(half, x2, at), NOVDU],
          [sub(mul(half, x2, at), mul(half, ln(add(1, x2)))), 'Integral sisa dikira $\\ln(1+x^{2})$. Itu hanya untuk pembilang $x$; di sini pembilangnya $x^{2}$, jadi bagi dulu.']] };
    },
  };

  const INTU = 'Aturan hasil kali untuk turunan berbunyi $(uv)\'=u\'v+uv\'$. Kalau kedua ruas diintegralkan lalu disusun ulang, jadilah $\\int u\\,dv=uv-\\int v\\,du$. Maknanya: integral yang sulit ditukar dengan integral lain yang (semoga) lebih mudah, dengan cara memindahkan "beban turunan" dari satu faktor ke faktor lainnya. Karena itu pilih $u$ sebagai faktor yang menjadi lebih sederhana bila diturunkan ($x\\to1$, $\\ln x\\to\\frac1x$), dan $dv$ sebagai faktor yang mudah diintegralkan. Urutan LIATE membantu: Logaritma, Invers trigonometri, Aljabar, Trigonometri, Eksponen; yang lebih awal dijadikan $u$.';
  const INTU_DEF = ' Untuk integral tentu, bagian $uv$ juga dievaluasi di batas: $\\int_a^b u\\,dv=\\big[uv\\big]_a^b-\\int_a^b v\\,du$.';
  const hints = (s) => ['Integran berupa hasil kali dua jenis fungsi dan substitusi tidak membantu. Pakai $\\int u\\,dv=uv-\\int v\\,du$. Pilih $u$ yang makin sederhana saat diturunkan, dan $dv$ yang mudah diintegralkan (LIATE).', s.h2, 'Hitung $uv-\\int v\\,du$, lalu selesaikan integral sisa yang kini lebih sederhana. Periksa hasilmu dengan menurunkannya.'];
  const stdSteps = (s) => (FT) => (s.steps ? s.steps(FT) : [].concat(s.c !== 1 ? ['Konstanta $' + s.c + '$ dikeluarkan dari integral dan dikalikan lagi di akhir. Kerjakan dulu $\\int ' + s.base + '\\,dx$.'] : [],
    ['Pilih $u=' + s.u + '$ dan $dv=' + s.dv + '$. Maka $du=' + s.du + '$ dan $v=' + s.v + '$.', 'Terapkan $\\int u\\,dv=uv-\\int v\\,du$: $\\int ' + s.base + '\\,dx=' + s.first + '$.', 'Selesaikan integral sisa: $' + s.rest + '$.', 'Gabungkan' + (s.c !== 1 ? ' lalu kalikan $' + s.c + '$' : '') + ': $F(x)=' + FT + '$.']));
  const go = (r, s, def) => G.anti(r, def ? { F: s.F, f: s.f, mist: s.bad, mode: 'def', bound: r.pick(s.defb), intuition: INTU + INTU_DEF, hints: hints(s), steps: stdSteps(s) } : { F: s.F, f: s.f, mist: s.bad, mode: 'indef', intuition: INTU, hints: hints(s), steps: stdSteps(s) });
  const defGo = (r, mk) => { for (let t = 0; t < 30; t++) { try { return go(r, mk(), true); } catch (e) { /* ulangi */ } } return go(r, mk(), false); };

  KC.register({
    id: 'int-parsial', group: 'integral', title: 'Integral parsial', blurb: 'Aturan hasil kali dibalik: $\\int u\\,dv=uv-\\int v\\,du$',
    materi: {
      ringkas: 'Integral parsial adalah aturan hasil kali turunan yang dibaca terbalik. Ia dipakai bila integran berupa hasil kali dua jenis fungsi yang tidak bisa disubstitusi (misalnya $x e^{x}$, $x\\sin x$, $\\ln x$). Pilih $u$ yang menyederhana bila diturunkan dan $dv$ yang mudah diintegralkan (urutan LIATE). Kadang parsial perlu dua kali, atau berputar kembali ke integral semula (misalnya $e^{x}\\sin x$) sehingga diselesaikan sebagai persamaan.',
      rumus: ['$\\int u\\,dv=uv-\\int v\\,du$', '$\\int_a^b u\\,dv=\\big[uv\\big]_a^b-\\int_a^b v\\,du$', '$\\int xe^{x}dx=(x-1)e^{x}+C,\\quad\\int\\ln x\\,dx=x\\ln x-x+C$', 'LIATE: Logaritma, Invers trigonometri, Aljabar, Trigonometri, Eksponen'],
      salah: ['Lupa suku $-\\int v\\,du$ (hanya menulis $uv$).', 'Tanda minus pada $-\\int v\\,du$ hilang.', 'Menganggap $\\int u\\,dv=\\int u\\,dx\\cdot\\int v\\,dx$.', 'Memilih $u$ dan $dv$ terbalik sehingga integral sisa lebih sulit.', 'Lupa faktor $\\frac1a$ dari aturan rantai saat mencari $v$ (mis. $v=\\frac1ae^{ax}$).', 'Pada parsial berulang: tanda atau faktor $2$ terlupa; pada integral siklik: lupa membagi dengan $a^{2}+b^{2}$ (atau dengan $2$).'],
    },
    gen(r, level) {
      if (level === 1) return go(r, r.chance(0.5) ? P.xexp(r, 1) : P.xtrig(r, 1), false);
      if (level === 2) {
        const mk = () => { const k = r.pick(['xexp', 'xtrig', 'xlnx', 'lnx', 'x2ex', 'xlnx']); return P[k](r, 2); };
        return r.chance(0.35) ? defGo(r, mk) : go(r, mk(), false);
      }
      const mk = () => { const k = r.pick(['exsin', 'x2trig', 'atan', 'xatan', 'lnsq', 'xlnx3', 'exsin']); return k === 'xlnx3' ? P.xlnx(r, 3, [2, 3]) : P[k](r, 3); };
      return r.chance(0.4) ? defGo(r, mk) : go(r, mk(), false);
    },
  });
})();

;
