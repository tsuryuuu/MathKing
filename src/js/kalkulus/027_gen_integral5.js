/* gen_integral5.js */
/* gen_integral5.js: int-trig (integral fungsi trigonometri). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G;
  const { X, add, mul, pow, sub, div, neg, ln, sin, cos, tan, cot, sec, abs } = A;
  const q = (n, d = 1) => new Q(n, d), PI = A.PI;
  const K = (c, e) => G.tidy(c === 1 ? e : mul(c, e)); // c * e, dirapikan
  const P = (c, e) => (c === 1 ? e : mul(c, e)); // c * e, apa adanya
  const ar = (a) => (a === 1 ? X : mul(a, X));
  const tr = (nm, k) => '\\' + nm + ' ' + (k === 1 ? 'x' : k + 'x');
  const lc = (nm, k) => '\\' + nm + (k === 1 ? ' x' : '(' + k + 'x)');
  const ex = (nm, n, a) => '\\' + nm + '^{' + n + '}' + (a === 1 ? ' x' : '(' + a + 'x)');
  const cn = (c, what) => (c === 1 ? [] : ['Konstanta $' + c + '$ dikeluarkan dulu dan dikalikan lagi di akhir. Kerjakan $' + what + '$.']);
  const JD = (c) => (c === 1 ? 'Jadi' : 'Setelah dikalikan $' + c + '$,');
  const KL = (c) => (c === 1 ? '' : ' lalu kalikan dengan $' + c + '$');
  const PW = 'Aturan pangkat $\\int x^n dx=\\frac{x^{n+1}}{n+1}$ berlaku untuk $x$, bukan untuk pangkat dari sebuah fungsi: turunan $\\frac{g^{n+1}}{n+1}$ adalah $g^{n}\\cdot g\'$, sehingga selalu muncul faktor ekstra $g\'$.';

  const IN_EVEN = 'Pangkat dua dari $\\sin$ atau $\\cos$ tidak punya antiturunan langsung, sebab turunan $\\sin^3x$ selalu membawa faktor $\\cos x$. Jalan keluarnya: ubah pangkat dua menjadi bentuk sudut ganda, $\\sin^2x=\\frac{1-\\cos2x}{2}$ dan $\\cos^2x=\\frac{1+\\cos2x}{2}$. Rumus itu sebenarnya $\\cos2x=1-2\\sin^2x=2\\cos^2x-1$ yang dibaca ulang, dan hasilnya hanya berisi $\\cos 2x$ yang mudah diintegralkan. Bagian $\\frac{x}{2}$ lahir dari "rata-rata" $\\frac12$ yang tersisa setelah osilasi saling meniadakan.';
  const IN_ODD = 'Bila salah satu pangkatnya ganjil, sisihkan satu faktor $\\sin x$ (atau $\\cos x$). Faktor yang disisihkan itulah $du$ untuk substitusi, dan pangkat genap yang tersisa diubah menjadi fungsi lawannya lewat $\\sin^2x+\\cos^2x=1$. Contoh: $\\sin^3x=\\sin x\\,(1-\\cos^2x)$, lalu $u=\\cos x$ memberi $du=-\\sin x\\,dx$. Karena itu pangkat ganjil selalu bisa dituntaskan dengan satu substitusi.';
  const IN_TAN = 'Fakta dasarnya: $\\frac{d}{dx}\\tan x=\\sec^2x$ dan $\\frac{d}{dx}\\sec x=\\sec x\\tan x$. Untuk $\\tan^2x$ gunakan identitas $\\tan^2x=\\sec^2x-1$ supaya kembali ke fakta tadi; untuk $\\tan x=\\frac{\\sin x}{\\cos x}$ pembilangnya adalah (negatif) turunan penyebut, sehingga hasilnya $-\\ln|\\cos x|$. Pangkat yang lebih tinggi dipecah dengan cara yang sama: sisihkan $\\sec^2x$ lalu substitusi $u=\\tan x$.';
  const IN_PROD = 'Hasil kali dua gelombang dengan frekuensi berbeda bisa diurai menjadi jumlah gelombang tunggal, dengan rumus hasil kali ke jumlah: $\\sin A\\cos B=\\frac12[\\sin(A+B)+\\sin(A-B)]$. Bentuk jumlah itu tinggal diintegralkan suku demi suku. Integral hasil kali bukan hasil kali integral; faktor $\\frac12$ dan pembagi $(a\\pm b)$ dari aturan rantai harus ikut.';

  const hint3 = (a, b) => [a, b, 'Integralkan hasilnya suku demi suku. Periksa dengan menurunkan jawabanmu: harus kembali ke integran.'];

  const T = {
    sq(r, lv) { // c sin^2 x atau c cos^2 x
      const c = r.pick(lv === 1 ? [1, 1, 2, 4] : [1, 2, 3, 4]), isS = r.chance(0.5), s2 = sin(mul(2, X)), nm = isS ? 'sin' : 'cos', fn = isS ? sin : cos;
      const idn = isS ? '\\sin^{2}x=\\frac{1-\\cos 2x}{2}' : '\\cos^{2}x=\\frac{1+\\cos 2x}{2}';
      return { f: P(c, pow(fn(X), 2)), F: K(c, isS ? sub(div(X, 2), div(s2, 4)) : add(div(X, 2), div(s2, 4))), defb: [[0, div(PI, 2)], [0, PI], [0, div(PI, 4)]], intuition: IN_EVEN,
        hints: hint3('Pangkat dua pada $\\sin$ atau $\\cos$ tidak bisa diintegralkan langsung. Ubah ke sudut ganda.', 'Pakai ' + (isS ? '$\\sin^{2}x=\\frac{1-\\cos 2x}{2}$' : '$\\cos^{2}x=\\frac{1+\\cos 2x}{2}$') + '. Jangan lupa $\\int\\cos 2x\\,dx=\\frac12\\sin 2x$.'),
        steps: (FT) => cn(c, '\\int\\' + nm + '^{2}x\\,dx').concat(['Turunkan pangkatnya dengan identitas sudut ganda: $' + idn + '$.', 'Integralkan: $\\int\\frac{1' + (isS ? '-' : '+') + '\\cos 2x}{2}dx=\\frac{x}{2}' + (isS ? '-' : '+') + '\\frac{\\sin 2x}{4}$ (karena $\\int\\cos 2x\\,dx=\\frac12\\sin 2x$).', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(c, div(pow(fn(X), 3), 3)), PW + ' Turunan $\\frac{\\' + nm + '^{3}x}{3}$ adalah $\\' + nm + '^{2}x\\cdot' + (isS ? '\\cos x' : '(-\\sin x)') + '$, bukan $\\' + nm + '^{2}x$.'],
          [K(c, isS ? add(div(X, 2), div(s2, 4)) : sub(div(X, 2), div(s2, 4))), 'Tanda identitas terbalik. ' + (isS ? '$\\sin^{2}x=\\frac{1-\\cos 2x}{2}$ memakai minus; yang memakai plus adalah $\\cos^{2}x$.' : '$\\cos^{2}x=\\frac{1+\\cos 2x}{2}$ memakai plus; yang memakai minus adalah $\\sin^{2}x$.')],
          [K(c, isS ? sub(div(X, 2), div(s2, 2)) : add(div(X, 2), div(s2, 2))), 'Faktor $\\frac12$ dari $\\int\\cos 2x\\,dx=\\frac12\\sin 2x$ terlupa. Aturan rantai: integral $\\cos(2x)$ dibagi $2$.'],
          [K(c, isS ? sub(X, div(s2, 2)) : add(X, div(s2, 2))), 'Faktor $\\frac12$ pada identitas $' + idn + '$ terlupa.'],
          [K(c, isS ? s2 : neg(s2)), 'Itu turunan dari $\\' + nm + '^{2}x$ (yaitu $' + (isS ? '' : '-') + '\\sin 2x$), bukan antiturunannya.']] };
    },
    tan1(r) { // c tan x
      const c = r.pick([1, 1, 2, 3]), L = ln(abs(cos(X)));
      return { f: P(c, tan(X)), F: K(c, neg(L)), dom: [0.2, 1.3], defb: [[0, div(PI, 3)]], lnNorm: true, intuition: IN_TAN,
        hints: hint3('Tulis $\\tan x=\\frac{\\sin x}{\\cos x}$. Pembilangnya berkaitan dengan turunan penyebutnya.', 'Substitusi $u=\\cos x$, sehingga $du=-\\sin x\\,dx$.'),
        steps: (FT) => cn(c, '\\int\\tan x\\,dx').concat(['Tulis $\\tan x=\\frac{\\sin x}{\\cos x}$ dan pilih $u=\\cos x$, sehingga $du=-\\sin x\\,dx$.', '$\\int\\frac{\\sin x}{\\cos x}dx=-\\int\\frac{du}{u}=-\\ln|u|=-\\ln|\\cos x|$.', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(c, L), 'Tanda minus hilang. Dengan $u=\\cos x$, $du=-\\sin x\\,dx$, sehingga $\\int\\tan x\\,dx=-\\ln|\\cos x|$ (setara dengan $\\ln|\\sec x|$).'],
          [K(c, div(pow(tan(X), 2), 2)), PW + ' Turunan $\\frac{\\tan^{2}x}{2}$ adalah $\\tan x\\sec^{2}x$, bukan $\\tan x$.'],
          [K(c, ln(abs(sin(X)))), '$\\ln|\\sin x|$ adalah antiturunan $\\cot x$ (turunannya $\\frac{\\cos x}{\\sin x}$), bukan $\\tan x$.'],
          [P(c, pow(sec(X), 2)), 'Itu turunan dari $\\tan x$, bukan antiturunannya.']] };
    },
    sec2(r, lv) { // c sec^2(ax)
      const a = r.pick(lv === 1 ? [1, 1, 2, 3] : [2, 3, 4]), c = lv === 1 ? 1 : r.pick([1, 2, 3]), ax = ar(a), tn = tan(ax);
      return { f: P(c, pow(sec(ax), 2)), F: G.tidy(mul(q(c, a), tn)), dom: [0.05, 1.3 / a], defb: [[0, div(PI, 4 * a)], [0, div(PI, 3 * a)]], intuition: IN_TAN,
        hints: hint3('Ingat turunan $\\tan$: $\\frac{d}{dx}\\tan x=\\sec^{2}x$.', a === 1 ? 'Jadi antiturunan $\\sec^{2}x$ adalah $\\tan x$.' : 'Karena argumennya $' + a + 'x$, bagi hasilnya dengan $' + a + '$ (kebalikan aturan rantai).'),
        steps: (FT) => cn(c, '\\int\\sec^{2}' + (a === 1 ? 'x' : '(' + a + 'x)') + '\\,dx').concat(['Karena $\\frac{d}{dx}\\tan x=\\sec^{2}x$, maka $\\int\\sec^{2}x\\,dx=\\tan x$.'], a === 1 ? [] : ['Argumennya $' + a + 'x$, sehingga hasilnya dibagi $' + a + '$: $\\int\\sec^{2}(' + a + 'x)\\,dx=\\frac{1}{' + a + '}\\tan(' + a + 'x)$.'], [JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [G.tidy(mul(c, tn)), 'Faktor $\\frac1a$ dari aturan rantai terlupa: $\\frac{d}{dx}\\tan(' + a + 'x)=' + a + '\\sec^{2}(' + a + 'x)$, jadi hasilnya harus dibagi $' + a + '$.'],
          [G.tidy(mul(c * a, tn)), 'Dikalikan $' + a + '$, padahal kebalikan aturan rantai berarti dibagi $' + a + '$.'],
          [G.tidy(mul(q(-c, a), cot(ax))), '$-\\cot$ adalah antiturunan $\\csc^{2}$, bukan $\\sec^{2}$.'],
          [G.tidy(mul(q(c, 3 * a), pow(sec(ax), 3))), PW + ' Turunan $\\frac{\\sec^{3}x}{3}$ adalah $\\sec^{3}x\\tan x$, bukan $\\sec^{2}x$.'],
          [G.tidy(mul(q(c, a), sec(ax), tan(ax))), 'Itu bentuk turunan dari $\\sec$, bukan antiturunan $\\sec^{2}$.'],
          [G.tidy(mul(q(c, 2 * a), pow(tn, 2))), PW + ' Turunan $\\frac{\\tan^{2}x}{2}$ adalah $\\tan x\\sec^{2}x$, bukan $\\sec^{2}x$.']] };
    },
    sectan(r, lv) { // c sec(ax) tan(ax)
      const a = r.pick(lv === 1 ? [1, 2] : [1, 2, 3]), c = lv === 1 ? 1 : r.pick([1, 2, 3]), ax = ar(a);
      return { f: c === 1 ? mul(sec(ax), tan(ax)) : mul(c, sec(ax), tan(ax)), F: G.tidy(mul(q(c, a), sec(ax))), dom: [0.05, 1.3 / a], defb: [[0, div(PI, 3 * a)], [0, div(PI, 4 * a)]], intuition: IN_TAN,
        hints: hint3('Ingat $\\frac{d}{dx}\\sec x=\\sec x\\tan x$.', a === 1 ? 'Jadi antiturunan $\\sec x\\tan x$ adalah $\\sec x$.' : 'Argumennya $' + a + 'x$, jadi hasilnya dibagi $' + a + '$.'),
        steps: (FT) => cn(c, a === 1 ? '\\int\\sec x\\tan x\\,dx' : '\\int\\sec(' + a + 'x)\\tan(' + a + 'x)\\,dx').concat(['Karena $\\frac{d}{dx}\\sec x=\\sec x\\tan x$, maka $\\int\\sec x\\tan x\\,dx=\\sec x$.'], a === 1 ? [] : ['Argumennya $' + a + 'x$, sehingga hasilnya dibagi $' + a + '$.'], [JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [G.tidy(mul(q(c, 2 * a), pow(sec(ax), 2))), PW + ' Turunan $\\frac{\\sec^{2}x}{2}$ adalah $\\sec^{2}x\\tan x$, bukan $\\sec x\\tan x$.'],
          [G.tidy(mul(q(-c, a), sec(ax))), 'Tanda keliru: $\\frac{d}{dx}\\sec x=+\\sec x\\tan x$. (Tanda minus milik turunan $\\csc$ dan $\\cos$.)'],
          [G.tidy(mul(c, sec(ax))), 'Faktor $\\frac1a$ dari aturan rantai terlupa.'],
          [G.tidy(mul(q(c, a), tan(ax))), '$\\tan$ adalah antiturunan $\\sec^{2}$, bukan $\\sec\\tan$.'],
          [G.tidy(mul(q(c, a), ln(abs(add(sec(ax), tan(ax)))))), 'Itu antiturunan $\\sec x$ (tanpa $\\tan x$), bukan $\\sec x\\tan x$.']] };
    },
    odd(r) { // c sin^3 x atau c cos^3 x
      const c = r.pick([1, 1, 2, 3]), isS = r.chance(0.5), sn = sin(X), cs = cos(X);
      const Fs = add(neg(cs), div(pow(cs, 3), 3)), Fc = sub(sn, div(pow(sn, 3), 3));
      return { f: P(c, isS ? pow(sn, 3) : pow(cs, 3)), F: K(c, isS ? Fs : Fc), defb: [[0, div(PI, 2)], [0, PI]], intuition: IN_ODD,
        hints: hint3('Pangkatnya ganjil: sisihkan satu faktor $' + (isS ? '\\sin x' : '\\cos x') + '$.', 'Ubah sisanya dengan $\\sin^{2}x+\\cos^{2}x=1$, lalu substitusi $u=' + (isS ? '\\cos x' : '\\sin x') + '$.'),
        steps: (FT) => cn(c, '\\int\\' + (isS ? 'sin' : 'cos') + '^{3}x\\,dx').concat(isS
          ? ['Pangkat tiga (ganjil): sisihkan satu $\\sin x$ dan ubah sisanya: $\\sin^{3}x=\\sin x\\,(1-\\cos^{2}x)$.', 'Substitusi $u=\\cos x$, $du=-\\sin x\\,dx$: $\\int(1-u^{2})(-du)=-u+\\frac{u^{3}}{3}$.', 'Kembalikan $u=\\cos x$' + KL(c) + ': $F(x)=' + FT + '$.']
          : ['Pangkat tiga (ganjil): sisihkan satu $\\cos x$ dan ubah sisanya: $\\cos^{3}x=\\cos x\\,(1-\\sin^{2}x)$.', 'Substitusi $u=\\sin x$, $du=\\cos x\\,dx$: $\\int(1-u^{2})\\,du=u-\\frac{u^{3}}{3}$.', 'Kembalikan $u=\\sin x$' + KL(c) + ': $F(x)=' + FT + '$.']),
        bad: isS ? [
          [K(c, div(pow(sn, 4), 4)), PW + ' Turunan $\\frac{\\sin^{4}x}{4}$ adalah $\\sin^{3}x\\cos x$, bukan $\\sin^{3}x$.'],
          [K(c, sub(neg(cs), div(pow(cs, 3), 3))), 'Tanda suku kedua keliru: $\\int(1-u^{2})(-du)=-u+\\frac{u^{3}}{3}$, bukan $-u-\\frac{u^{3}}{3}$.'],
          [K(c, add(neg(cs), pow(cs, 3))), 'Faktor $\\frac13$ pada $\\int u^{2}du=\\frac{u^{3}}{3}$ terlupa.'],
          [K(c, sub(cs, div(pow(cs, 3), 3))), 'Tanda dari $du=-\\sin x\\,dx$ terlupa: seluruh hasilnya seharusnya berlawanan tanda.'],
          [K(c, neg(cs)), 'Suku $\\cos^{2}x\\sin x$ dari $\\sin x\\,(1-\\cos^{2}x)$ tidak diintegralkan; hanya suku pertama yang dihitung.']]
          : [
          [K(c, div(pow(cs, 4), 4)), PW + ' Turunan $\\frac{\\cos^{4}x}{4}$ adalah $-\\cos^{3}x\\sin x$, bukan $\\cos^{3}x$.'],
          [K(c, add(sn, div(pow(sn, 3), 3))), 'Tanda suku kedua keliru: $\\int(1-u^{2})\\,du=u-\\frac{u^{3}}{3}$, bukan $u+\\frac{u^{3}}{3}$.'],
          [K(c, sub(sn, pow(sn, 3))), 'Faktor $\\frac13$ pada $\\int u^{2}du=\\frac{u^{3}}{3}$ terlupa.'],
          [K(c, add(neg(sn), div(pow(sn, 3), 3))), 'Tanda keseluruhan terbalik: tidak ada tanda minus dari $du$ pada substitusi $u=\\sin x$ ($du=+\\cos x\\,dx$).'],
          [K(c, sn), 'Suku $\\sin^{2}x\\cos x$ dari $\\cos x\\,(1-\\sin^{2}x)$ tidak diintegralkan; hanya suku pertama yang dihitung.']] };
    },
    pw(r) { // sin^n(ax) cos(ax) atau cos^n(ax) sin(ax)
      const n = r.pick([2, 3, 4]), a = r.pick([1, 1, 2, 3]), isS = r.chance(0.5), ax = ar(a), sn = sin(ax), cs = cos(ax), m = n + 1;
      const base = isS ? sn : cs, nm = isS ? 'sin' : 'cos', sgn = isS ? 1 : -1, fq = (z) => G.tidy(mul(q(sgn * z.n, z.d), pow(base, m)));
      return { f: mul(pow(base, n), isS ? cs : sn), F: G.tidy(mul(q(sgn, a * m), pow(base, m))), defb: [[0, div(PI, 2 * a)], [0, div(PI, 4 * a)]], intuition: IN_ODD,
        hints: hint3('Salah satu faktor adalah turunan faktor lainnya (sampai konstanta). Pakai substitusi $u=' + lc(nm, a) + '$.', 'Dengan $u=' + lc(nm, a) + '$: $du=' + (isS ? '' : '-') + (a === 1 ? '' : a) + '\\' + (isS ? 'cos' : 'sin') + (a === 1 ? ' x' : '(' + a + 'x)') + '\\,dx$.'),
        steps: (FT) => ['Pilih $u=' + lc(nm, a) + '$. Maka $du=' + (isS ? '' : '-') + (a === 1 ? '' : a) + '\\' + (isS ? 'cos' : 'sin') + (a === 1 ? ' x' : '(' + a + 'x)') + '\\,dx$, sehingga $\\' + (isS ? 'cos' : 'sin') + (a === 1 ? ' x' : '(' + a + 'x)') + '\\,dx=' + (isS ? '' : '-') + (a === 1 ? '' : '\\frac{1}{' + a + '}') + 'du$' + (a === 1 && isS ? '' : '') + '.', 'Integral menjadi $' + (isS ? '' : '-') + (a === 1 ? '' : '\\frac{1}{' + a + '}') + '\\int u^{' + n + '}du=' + (isS ? '' : '-') + '\\frac{u^{' + m + '}}{' + (a === 1 ? m : a * m) + '}$.', 'Kembalikan $u=' + lc(nm, a) + '$: $F(x)=' + FT + '$.'],
        bad: [
          [a === 1 ? null : G.tidy(mul(q(sgn, m), pow(base, m))), 'Faktor $\\frac1a$ dari $du$ terlupa: $d(' + lc(nm, a) + ')=' + (isS ? '' : '-') + a + '\\' + (isS ? 'cos' : 'sin') + '(' + a + 'x)\\,dx$.'],
          [G.tidy(mul(q(sgn, a * n), pow(base, m))), 'Pembagi harus pangkat baru $n+1=' + m + '$, bukan pangkat lama $' + n + '$.'],
          [G.tidy(mul(q(-sgn, a * m), pow(base, m))), isS ? 'Tanda keliru: $\\int u^{n}du$ dengan $du=+\\cos x\\,dx$ tidak membawa tanda minus.' : 'Tanda minus terlupa: $du=-\\sin x\\,dx$, sehingga hasilnya bertanda minus.'],
          [G.tidy(mul(q(sgn, a), pow(base, n))), 'Pangkat tidak dinaikkan: $\\int u^{n}du=\\frac{u^{n+1}}{n+1}$.'],
          [G.tidy(mul(q(sgn * m, a), pow(base, m))), 'Dikalikan $' + m + '$, padahal pangkat baru menjadi pembagi: $\\frac{u^{' + m + '}}{' + m + '}$.']].filter((z) => z[0]) };
    },
    tan2(r) { // c tan^2 x atau c cot^2 x
      const c = r.pick([1, 1, 2, 3]), isT = r.chance(0.6);
      if (isT) return { f: P(c, pow(tan(X), 2)), F: K(c, sub(tan(X), X)), dom: [0.2, 1.3], defb: [[0, div(PI, 4)]], intuition: IN_TAN,
        hints: hint3('$\\tan^{2}x$ tidak bisa diintegralkan langsung. Pakai $\\tan^{2}x=\\sec^{2}x-1$.', 'Sekarang $\\int\\sec^{2}x\\,dx=\\tan x$ dan $\\int 1\\,dx=x$.'),
        steps: (FT) => cn(c, '\\int\\tan^{2}x\\,dx').concat(['Ubah dengan identitas $\\tan^{2}x=\\sec^{2}x-1$.', '$\\int(\\sec^{2}x-1)\\,dx=\\tan x-x$.', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(c, div(pow(tan(X), 3), 3)), PW + ' Turunan $\\frac{\\tan^{3}x}{3}$ adalah $\\tan^{2}x\\sec^{2}x$, bukan $\\tan^{2}x$.'],
          [K(c, add(tan(X), X)), 'Tanda keliru: $\\tan^{2}x=\\sec^{2}x-1$, jadi suku $x$ bertanda minus.'],
          [K(c, tan(X)), 'Suku $-1$ dari $\\sec^{2}x-1$ tidak diintegralkan (hasilnya kurang $-x$).'],
          [K(c, sub(X, tan(X))), 'Urutan terbalik: $\\int\\sec^{2}x\\,dx=\\tan x$ bertanda plus, dan $\\int(-1)\\,dx=-x$.'],
          [P(c, mul(2, tan(X), pow(sec(X), 2))), 'Itu turunan dari $\\tan^{2}x$, bukan antiturunannya.']] };
      return { f: P(c, pow(cot(X), 2)), F: K(c, sub(neg(cot(X)), X)), dom: [0.3, 1.3], defb: [[div(PI, 4), div(PI, 2)]], intuition: IN_TAN,
        hints: hint3('Pakai $\\cot^{2}x=\\csc^{2}x-1$.', 'Ingat $\\int\\csc^{2}x\\,dx=-\\cot x$ (turunan $\\cot x$ adalah $-\\csc^{2}x$).'),
        steps: (FT) => cn(c, '\\int\\cot^{2}x\\,dx').concat(['Ubah dengan identitas $\\cot^{2}x=\\csc^{2}x-1$.', '$\\int(\\csc^{2}x-1)\\,dx=-\\cot x-x$ (karena $\\frac{d}{dx}\\cot x=-\\csc^{2}x$).', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(c, neg(div(pow(cot(X), 3), 3))), PW + ' Turunan $-\\frac{\\cot^{3}x}{3}$ adalah $\\cot^{2}x\\csc^{2}x$, bukan $\\cot^{2}x$.'],
          [K(c, sub(cot(X), X)), 'Tanda $\\cot x$ keliru: $\\frac{d}{dx}\\cot x=-\\csc^{2}x$, jadi $\\int\\csc^{2}x\\,dx=-\\cot x$.'],
          [K(c, add(neg(cot(X)), X)), 'Tanda suku $x$ keliru: $\\cot^{2}x=\\csc^{2}x-1$, jadi $-x$.'],
          [K(c, neg(cot(X))), 'Suku $-1$ dari $\\csc^{2}x-1$ tidak diintegralkan (hasilnya kurang $-x$).']] };
    },
    prod(r) { // sin ax cos bx, cos ax cos bx, sin ax sin bx
      const [a, b] = r.pick([[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [5, 3], [5, 1], [4, 3]]), kind = r.pick(['sc', 'sc', 'cc', 'ss']), s = a + b, d = a - b, As = ar(a), Bs = ar(b), Ss = ar(s), Ds = ar(d);
      const f = kind === 'sc' ? mul(sin(As), cos(Bs)) : kind === 'cc' ? mul(cos(As), cos(Bs)) : mul(sin(As), sin(Bs));
      const hs = (z, k) => G.tidy(mul(q(1, 2 * k), z)); // z / (2k)
      const t1 = hs(kind === 'sc' ? neg(cos(Ss)) : sin(Ss), s), t2 = hs(kind === 'sc' ? neg(cos(Ds)) : sin(Ds), d);
      const F = kind === 'ss' ? G.tidy(sub(t2, t1)) : G.tidy(add(t1, t2));
      const rule = kind === 'sc' ? '\\sin A\\cos B=\\frac12\\left[\\sin(A+B)+\\sin(A-B)\\right]' : kind === 'cc' ? '\\cos A\\cos B=\\frac12\\left[\\cos(A-B)+\\cos(A+B)\\right]' : '\\sin A\\sin B=\\frac12\\left[\\cos(A-B)-\\cos(A+B)\\right]';
      const nmA = kind === 'cc' ? 'cos' : 'sin', nmB = kind === 'ss' ? 'sin' : 'cos';
      const sum = kind === 'sc' ? '\\frac12\\left[' + tr('sin', s) + '+' + tr('sin', d) + '\\right]' : kind === 'cc' ? '\\frac12\\left[' + tr('cos', d) + '+' + tr('cos', s) + '\\right]' : '\\frac12\\left[' + tr('cos', d) + '-' + tr('cos', s) + '\\right]';
      const fr = (nm, k) => (k === 1 ? '\\' + nm + ' x' : '\\frac{\\' + nm + ' ' + k + 'x}{' + k + '}');
      const integ = kind === 'sc' ? '\\frac12\\left[-' + fr('cos', s) + '-' + fr('cos', d) + '\\right]' : kind === 'cc' ? '\\frac12\\left[' + fr('sin', d) + '+' + fr('sin', s) + '\\right]' : '\\frac12\\left[' + fr('sin', d) + '-' + fr('sin', s) + '\\right]';
      const nof = (z1, z2) => (kind === 'ss' ? G.tidy(sub(z2, z1)) : G.tidy(add(z1, z2))); // jumlah dengan tanda sesuai jenis
      const raw1 = kind === 'sc' ? neg(cos(Ss)) : sin(Ss), raw2 = kind === 'sc' ? neg(cos(Ds)) : sin(Ds);
      const bad = [
        [kind === 'sc' ? G.tidy(mul(div(neg(cos(As)), a), div(sin(Bs), b))) : kind === 'cc' ? G.tidy(mul(div(sin(As), a), div(sin(Bs), b))) : G.tidy(mul(div(neg(cos(As)), a), div(neg(cos(Bs)), b))), 'Integral hasil kali tidak sama dengan hasil kali integral. Ubah dulu menjadi jumlah dengan $' + rule + '$.'],
        [nof(G.tidy(mul(q(1, s), raw1)), G.tidy(mul(q(1, d), raw2))), 'Faktor $\\frac12$ dari rumus hasil kali menjadi jumlah terlupa, sehingga hasilnya dua kali lipat.'],
        [nof(G.tidy(mul(q(1, 2), raw1)), G.tidy(mul(q(1, 2), raw2))), (d === 1 ? 'Faktor $\\frac1{' + s + '}$ dari aturan rantai pada suku dengan $' + (s) + 'x$ terlupa' : 'Faktor $\\frac1{' + s + '}$ dan $\\frac1{' + d + '}$ dari aturan rantai terlupa') + ': $\\int\\' + (kind === 'sc' ? 'sin' : 'cos') + '(kx)\\,dx$ dibagi $k$.'],
        [kind === 'sc' ? G.tidy(add(t1, neg(t2))) : kind === 'cc' ? G.tidy(sub(t2, t1)) : G.tidy(add(t2, t1)), kind === 'sc' ? 'Tanda suku kedua keliru: $\\int\\sin(' + (d === 1 ? 'x' : d + 'x') + ')\\,dx=-\\frac{\\cos ' + (d === 1 ? 'x' : d + 'x') + '}{' + d + '}$.' : kind === 'cc' ? 'Tanda $\\cos(A+B)$ keliru: itu rumus untuk $\\sin A\\sin B$. Untuk $\\cos A\\cos B$ kedua suku bertanda plus.' : 'Tanda $\\cos(A+B)$ keliru: untuk $\\sin A\\sin B$ suku $\\cos(A+B)$ bertanda minus.'],
        [t1, 'Suku $' + (kind === 'sc' ? '\\sin(A-B)' : '\\cos(A-B)') + '$ terlupa; yang diintegralkan hanya satu dari dua suku.']];
      return { f, F, defb: [[0, div(PI, 2)], [0, div(PI, 4)], [0, PI]], intuition: IN_PROD,
        hints: hint3('Hasil kali dua fungsi trigonometri dengan sudut berbeda. Ubah menjadi jumlah dengan rumus hasil kali ke jumlah.', 'Pakai $' + rule + '$ dengan $A=' + (a === 1 ? 'x' : a + 'x') + '$ dan $B=' + (b === 1 ? 'x' : b + 'x') + '$.'),
        steps: (FT) => ['Ubah hasil kali menjadi jumlah: $' + rule + '$.', 'Dengan $A=' + (a === 1 ? 'x' : a + 'x') + '$ dan $B=' + (b === 1 ? 'x' : b + 'x') + '$: $\\' + nmA + ' ' + (a === 1 ? 'x' : a + 'x') + '\\' + nmB + ' ' + (b === 1 ? 'x' : b + 'x') + '=' + sum + '$.', 'Integralkan suku demi suku (bagi dengan koefisien $x$ pada tiap suku): $' + integ + '$.', 'Jadi $F(x)=' + FT + '$.'], bad };
    },
    s2c2(r) { // sin^2 x cos^2 x
      const sn = sin(X), cs = cos(X);
      return { f: mul(pow(sn, 2), pow(cs, 2)), F: G.tidy(sub(div(X, 8), div(sin(mul(4, X)), 32))), defb: [[0, div(PI, 2)], [0, PI], [0, div(PI, 4)]], intuition: IN_EVEN,
        hints: hint3('Gabungkan dulu: $\\sin x\\cos x=\\frac12\\sin 2x$.', 'Maka $\\sin^{2}x\\cos^{2}x=\\frac14\\sin^{2}2x$. Turunkan pangkat dengan $\\sin^{2}u=\\frac{1-\\cos 2u}{2}$.'),
        steps: (FT) => ['Pakai $\\sin x\\cos x=\\frac12\\sin 2x$: $\\sin^{2}x\\cos^{2}x=\\frac14\\sin^{2}2x$.', 'Turunkan pangkat: $\\sin^{2}2x=\\frac{1-\\cos 4x}{2}$, sehingga integran menjadi $\\frac{1-\\cos 4x}{8}$.', 'Integralkan: $\\frac{x}{8}-\\frac{1}{8}\\cdot\\frac{\\sin 4x}{4}$.', 'Jadi $F(x)=' + FT + '$.'],
        bad: [
          [G.tidy(sub(div(X, 8), div(sin(mul(4, X)), 8))), 'Faktor $\\frac14$ dari $\\int\\cos 4x\\,dx=\\frac14\\sin 4x$ terlupa (aturan rantai).'],
          [G.tidy(sub(div(X, 4), div(sin(mul(4, X)), 16))), 'Faktor $\\frac12$ pada $\\sin x\\cos x=\\frac12\\sin 2x$ tidak dikuadratkan: seharusnya $\\left(\\frac12\\right)^{2}=\\frac14$.'],
          [G.tidy(add(div(X, 8), div(sin(mul(4, X)), 32))), 'Tanda keliru: $\\sin^{2}2x=\\frac{1-\\cos 4x}{2}$ memakai minus.'],
          [G.tidy(mul(q(1, 9), pow(sn, 3), pow(cs, 3))), 'Aturan pangkat dipakai pada tiap faktor lalu dikalikan. Integral hasil kali tidak sama dengan hasil kali integral.'],
          [G.tidy(sub(div(X, 8), div(sin(mul(2, X)), 16))), 'Sudut tidak digandakan lagi: $\\sin^{2}2x$ diturunkan pangkatnya menjadi $\\cos 4x$, bukan $\\cos 2x$.']] };
    },
    p4(r) { // sin^4 x atau cos^4 x
      const isS = r.chance(0.5), sn = sin(X), cs = cos(X), s2 = sin(mul(2, X)), s4 = sin(mul(4, X)), t = div(mul(3, X), 8);
      const F = isS ? G.tidy(add(t, neg(div(s2, 4)), div(s4, 32))) : G.tidy(add(t, div(s2, 4), div(s4, 32)));
      const nm = isS ? 'sin' : 'cos', fn = isS ? sn : cs;
      return { f: pow(fn, 4), F, defb: [[0, div(PI, 2)], [0, PI], [0, div(PI, 4)]], intuition: IN_EVEN,
        hints: hint3('Pangkat empat: tulis $\\' + nm + '^{4}x=\\left(\\' + nm + '^{2}x\\right)^{2}$ dan turunkan pangkat dua kali.', 'Mulai dari $\\' + nm + '^{2}x=\\frac{1' + (isS ? '-' : '+') + '\\cos 2x}{2}$, kuadratkan, lalu $\\cos^{2}2x=\\frac{1+\\cos 4x}{2}$.'),
        steps: (FT) => ['Tulis $\\' + nm + '^{4}x=\\left(\\frac{1' + (isS ? '-' : '+') + '\\cos 2x}{2}\\right)^{2}=\\frac{1' + (isS ? '-' : '+') + '2\\cos 2x+\\cos^{2}2x}{4}$.', 'Turunkan lagi: $\\cos^{2}2x=\\frac{1+\\cos 4x}{2}$. Hasilnya $\\' + nm + '^{4}x=\\frac38' + (isS ? '-' : '+') + '\\frac12\\cos 2x+\\frac18\\cos 4x$.', 'Integralkan suku demi suku (bagi dengan koefisien $x$): $\\frac{3x}{8}' + (isS ? '-' : '+') + '\\frac{\\sin 2x}{4}+\\frac{\\sin 4x}{32}$.', 'Jadi $F(x)=' + FT + '$.'],
        bad: [
          [G.tidy(div(pow(fn, 5), 5)), PW + ' Turunan $\\frac{\\' + nm + '^{5}x}{5}$ memuat faktor ekstra $' + (isS ? '\\cos x' : '-\\sin x') + '$.'],
          [isS ? G.tidy(add(t, div(s2, 4), div(s4, 32))) : G.tidy(add(t, neg(div(s2, 4)), div(s4, 32))), 'Tanda suku $\\sin 2x$ terbalik: itu hasil untuk ' + (isS ? '$\\cos^{4}x$' : '$\\sin^{4}x$') + ', bukan untuk $\\' + nm + '^{4}x$.'],
          [G.tidy(add(t, mul(isS ? -1 : 1, div(s2, 2)), div(s4, 32))), 'Faktor $\\frac12$ dari $\\int\\cos 2x\\,dx=\\frac12\\sin 2x$ terlupa pada suku $\\frac12\\cos 2x$.'],
          [G.tidy(add(t, mul(isS ? -1 : 1, div(s2, 4)))), 'Suku $\\frac18\\cos 4x$ hilang: $\\cos^{2}2x$ masih harus diturunkan pangkatnya (menjadi $\\frac{1+\\cos 4x}{2}$).'],
          [G.tidy(add(t, mul(isS ? -1 : 1, div(s2, 4)), neg(div(s4, 32)))), 'Tanda suku $\\sin 4x$ keliru: $\\cos^{2}2x=\\frac{1+\\cos 4x}{2}$ memakai plus.']] };
    },
    odd5(r) { // sin^3 cos^2 atau sin^2 cos^3
      const isA = r.chance(0.5), sn = sin(X), cs = cos(X);
      if (isA) return { f: mul(pow(sn, 3), pow(cs, 2)), F: G.tidy(add(neg(div(pow(cs, 3), 3)), div(pow(cs, 5), 5))), defb: [[0, div(PI, 2)], [0, PI]], intuition: IN_ODD,
        hints: hint3('Pangkat $\\sin$ ganjil: sisihkan satu $\\sin x$ dan ubah $\\sin^{2}x=1-\\cos^{2}x$.', 'Substitusi $u=\\cos x$, $du=-\\sin x\\,dx$.'),
        steps: (FT) => ['Sisihkan satu $\\sin x$: $\\sin^{3}x\\cos^{2}x=\\sin x\\,(1-\\cos^{2}x)\\cos^{2}x$.', 'Substitusi $u=\\cos x$, $du=-\\sin x\\,dx$: $\\int(1-u^{2})u^{2}(-du)=-\\frac{u^{3}}{3}+\\frac{u^{5}}{5}$.', 'Kembalikan $u=\\cos x$: $F(x)=' + FT + '$.'],
        bad: [
          [G.tidy(sub(neg(div(pow(cs, 3), 3)), div(pow(cs, 5), 5))), 'Tanda suku kedua keliru: $-\\int u^{2}(1-u^{2})\\,du=-\\frac{u^{3}}{3}+\\frac{u^{5}}{5}$.'],
          [G.tidy(sub(div(pow(cs, 3), 3), div(pow(cs, 5), 5))), 'Tanda dari $du=-\\sin x\\,dx$ terlupa: seluruh hasil seharusnya berlawanan tanda.'],
          [G.tidy(add(neg(pow(cs, 3)), pow(cs, 5))), 'Pembagi $3$ dan $5$ dari $\\int u^{n}du$ terlupa.'],
          [G.tidy(neg(div(pow(cs, 3), 3))), 'Suku $-\\cos^{2}x$ dari $(1-\\cos^{2}x)$ terlupa, sehingga suku $\\frac{\\cos^{5}x}{5}$ hilang.'],
          [G.tidy(mul(q(1, 12), pow(sn, 4), pow(cs, 3))), 'Aturan pangkat dipakai pada tiap faktor lalu dikalikan. Integral hasil kali tidak sama dengan hasil kali integral.']] };
      return { f: mul(pow(sn, 2), pow(cs, 3)), F: G.tidy(sub(div(pow(sn, 3), 3), div(pow(sn, 5), 5))), defb: [[0, div(PI, 2)], [0, div(PI, 4)]], intuition: IN_ODD,
        hints: hint3('Pangkat $\\cos$ ganjil: sisihkan satu $\\cos x$ dan ubah $\\cos^{2}x=1-\\sin^{2}x$.', 'Substitusi $u=\\sin x$, $du=\\cos x\\,dx$.'),
        steps: (FT) => ['Sisihkan satu $\\cos x$: $\\sin^{2}x\\cos^{3}x=\\sin^{2}x\\,(1-\\sin^{2}x)\\cos x$.', 'Substitusi $u=\\sin x$, $du=\\cos x\\,dx$: $\\int u^{2}(1-u^{2})\\,du=\\frac{u^{3}}{3}-\\frac{u^{5}}{5}$.', 'Kembalikan $u=\\sin x$: $F(x)=' + FT + '$.'],
        bad: [
          [G.tidy(add(div(pow(sn, 3), 3), div(pow(sn, 5), 5))), 'Tanda suku kedua keliru: $\\int u^{2}(1-u^{2})\\,du=\\frac{u^{3}}{3}-\\frac{u^{5}}{5}$.'],
          [G.tidy(sub(div(pow(sn, 3), 3), pow(sn, 5))), 'Pembagi $5$ pada $\\int u^{4}du=\\frac{u^{5}}{5}$ terlupa.'],
          [G.tidy(div(pow(sn, 3), 3)), 'Suku $-\\sin^{2}x$ dari $(1-\\sin^{2}x)$ terlupa, sehingga suku $\\frac{\\sin^{5}x}{5}$ hilang.'],
          [G.tidy(add(neg(div(pow(sn, 3), 3)), div(pow(sn, 5), 5))), 'Tanda keseluruhan terbalik: substitusi $u=\\sin x$ memberi $du=+\\cos x\\,dx$, tidak ada tanda minus.'],
          [G.tidy(mul(q(1, 12), pow(sn, 3), pow(cs, 4))), 'Aturan pangkat dipakai pada tiap faktor lalu dikalikan. Integral hasil kali tidak sama dengan hasil kali integral.']] };
    },
    tan3(r) { // tan^3 x
      const t = tan(X);
      return { f: pow(t, 3), F: G.tidy(add(div(pow(t, 2), 2), ln(abs(cos(X))))), dom: [0.2, 1.3], defb: [[0, div(PI, 3)]], lnNorm: true, intuition: IN_TAN,
        hints: hint3('Sisihkan $\\tan^{2}x$ dan ubah: $\\tan^{3}x=\\tan x\\,(\\sec^{2}x-1)$.', 'Pisahkan menjadi $\\tan x\\sec^{2}x-\\tan x$. Suku pertama: substitusi $u=\\tan x$. Suku kedua: $\\int\\tan x\\,dx=-\\ln|\\cos x|$.'),
        steps: (FT) => ['Tulis $\\tan^{3}x=\\tan x\\,(\\sec^{2}x-1)=\\tan x\\sec^{2}x-\\tan x$.', 'Suku pertama: $u=\\tan x$, $du=\\sec^{2}x\\,dx$, jadi $\\int\\tan x\\sec^{2}x\\,dx=\\frac{\\tan^{2}x}{2}$.', 'Suku kedua: $-\\int\\tan x\\,dx=-(-\\ln|\\cos x|)=\\ln|\\cos x|$.', 'Jadi $F(x)=' + FT + '$.'],
        bad: [
          [G.tidy(div(pow(t, 4), 4)), PW + ' Turunan $\\frac{\\tan^{4}x}{4}$ adalah $\\tan^{3}x\\sec^{2}x$, bukan $\\tan^{3}x$.'],
          [G.tidy(sub(div(pow(t, 2), 2), ln(abs(cos(X))))), 'Tanda suku logaritma keliru: $-\\int\\tan x\\,dx=+\\ln|\\cos x|$ karena $\\int\\tan x\\,dx=-\\ln|\\cos x|$.'],
          [G.tidy(div(pow(t, 2), 2)), 'Suku $-\\tan x$ dari $\\tan x(\\sec^{2}x-1)$ tidak diintegralkan.'],
          [G.tidy(add(div(pow(t, 2), 2), ln(abs(sin(X))))), '$\\ln|\\sin x|$ adalah antiturunan $\\cot x$. Untuk $\\tan x$ yang muncul adalah $\\ln|\\cos x|$.'],
          [G.tidy(add(div(pow(t, 2), 2), neg(t))), '$\\int\\tan x\\,dx$ tidak sama dengan $\\tan x$; hasilnya logaritma, bukan $\\tan x$ itu sendiri.']] };
    },
    sec4(r) { // sec^4 x
      const t = tan(X);
      return { f: pow(sec(X), 4), F: G.tidy(add(t, div(pow(t, 3), 3))), dom: [0.2, 1.3], defb: [[0, div(PI, 4)]], intuition: IN_TAN,
        hints: hint3('Pisahkan $\\sec^{4}x=\\sec^{2}x\\cdot\\sec^{2}x$ dan ubah satu faktor: $\\sec^{2}x=1+\\tan^{2}x$.', 'Substitusi $u=\\tan x$, $du=\\sec^{2}x\\,dx$.'),
        steps: (FT) => ['Pisahkan $\\sec^{4}x=\\sec^{2}x\\cdot\\sec^{2}x=\\sec^{2}x\\,(1+\\tan^{2}x)$.', 'Substitusi $u=\\tan x$, $du=\\sec^{2}x\\,dx$: $\\int(1+u^{2})\\,du=u+\\frac{u^{3}}{3}$.', 'Kembalikan $u=\\tan x$: $F(x)=' + FT + '$.'],
        bad: [
          [G.tidy(div(pow(sec(X), 5), 5)), PW + ' Turunan $\\frac{\\sec^{5}x}{5}$ adalah $\\sec^{5}x\\tan x$, bukan $\\sec^{4}x$.'],
          [G.tidy(add(t, pow(t, 3))), 'Pembagi $3$ pada $\\int u^{2}du=\\frac{u^{3}}{3}$ terlupa.'],
          [G.tidy(sub(t, div(pow(t, 3), 3))), 'Tanda keliru: $\\sec^{2}x=1+\\tan^{2}x$ (plus), bukan $1-\\tan^{2}x$.'],
          [G.tidy(div(pow(t, 3), 3)), 'Suku $1$ dari $(1+\\tan^{2}x)$ tidak diintegralkan, sehingga suku $\\tan x$ hilang.'],
          [G.tidy(mul(q(1, 3), pow(sec(X), 3), t)), 'Itu bentuk turunan dari $\\sec^{3}x$ dikali konstanta, bukan antiturunan $\\sec^{4}x$.']] };
    },
  };

  const go = (r, s, def) => G.anti(r, { F: s.F, f: s.f, mist: s.bad, mode: def ? 'def' : 'indef', bound: def ? r.pick(s.defb) : undefined, dom: s.dom, intuition: s.intuition, hints: s.hints, steps: s.steps, lnNorm: !!s.lnNorm });
  // soal tentu: ulangi bila batas tidak cocok atau hasilnya nol (kurang menarik)
  const pickGo = (r, ks, lv, pDef) => {
    const k = r.pick(ks), s = T[k](r, lv);
    if (s.defb && r.chance(pDef)) {
      for (let t = 0; t < 12; t++) { try { const p = go(r, s, true); if (Math.abs(p.typed.value) > 1e-9) return p; } catch (e) { /* ulangi dengan batas lain */ } }
    }
    return go(r, s, false);
  };

  KC.register({
    id: 'int-trig', group: 'integral', title: 'Integral fungsi trigonometri', blurb: 'Identitas sudut ganda, pangkat ganjil, dan hasil kali sudut berbeda',
    materi: {
      ringkas: 'Integral fungsi trigonometri bertumpu pada identitas. Pangkat genap ($\\sin^2x$, $\\cos^2x$, $\\sin^4x$) diturunkan pangkatnya dengan identitas sudut ganda. Bila ada pangkat ganjil, sisihkan satu faktor, ubah sisanya dengan $\\sin^2x+\\cos^2x=1$, lalu substitusi. Hasil kali sudut berbeda ($\\sin ax\\cos bx$) diubah menjadi jumlah. Untuk $\\tan$ dan $\\sec$ pakai $\\tan^2x=\\sec^2x-1$ dan fakta $\\frac{d}{dx}\\tan x=\\sec^2x$.',
      rumus: ['$\\sin^2x=\\frac{1-\\cos2x}{2},\\quad\\cos^2x=\\frac{1+\\cos2x}{2}$', '$\\sin A\\cos B=\\tfrac12\\left[\\sin(A+B)+\\sin(A-B)\\right]$', '$\\int\\tan x\\,dx=-\\ln|\\cos x|+C,\\quad\\int\\sec^2x\\,dx=\\tan x+C,\\quad\\int\\sec x\\tan x\\,dx=\\sec x+C$', '$\\int\\tan^2x\\,dx=\\tan x-x+C$ (dari $\\tan^2x=\\sec^2x-1$)'],
      salah: ['Memakai aturan pangkat pada trigonometri: $\\int\\sin^2x\\,dx\\neq\\frac{\\sin^3x}{3}$.', 'Lupa faktor $\\frac12$ dari identitas sudut ganda atau faktor $\\frac1a$ dari aturan rantai.', 'Salah tanda: $\\int\\sin x\\,dx=-\\cos x$ dan $\\int\\tan x\\,dx=-\\ln|\\cos x|$.', 'Menulis $\\int\\tan^2x\\,dx=\\frac{\\tan^3x}{3}$; seharusnya ubah dulu ke $\\sec^2x-1$.', 'Menganggap integral hasil kali sama dengan hasil kali integral.', 'Pada pangkat ganjil: lupa tanda minus dari $du=-\\sin x\\,dx$.'],
    },
    gen(r, level) {
      if (level === 1) return pickGo(r, ['sq', 'sq', 'tan1', 'sec2', 'sec2'], 1, 0.3);
      if (level === 2) return pickGo(r, ['odd', 'odd', 'pw', 'pw', 'tan2', 'sectan', 'sec2'], 2, 0.3);
      return pickGo(r, ['prod', 'prod', 's2c2', 'p4', 'p4', 'odd5', 'odd5', 'tan3', 'sec4'], 3, 0.45);
    },
  });
})();

;
