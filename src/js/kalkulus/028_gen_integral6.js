/* gen_integral6.js */
/* gen_integral6.js: int-arc (integral bentuk invers trigonometri: arctan dan arcsin). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G;
  const { X, add, mul, pow, sub, div, neg, ln, sin, cos, exp, atan, asin, acos, sqrt } = A;
  const q = (n, d = 1) => new Q(n, d), PI = A.PI, E = A.E;
  const x2 = () => pow(X, 2);
  const K = (z, e) => G.tidy(mul(z, e)); // z * e, dirapikan (z bilangan atau Q)
  const P = (c, e) => (c === 1 ? e : mul(c, e));
  const cn = (c, what) => (c === 1 ? [] : ['Konstanta $' + c + '$ dikeluarkan dulu dan dikalikan lagi di akhir. Kerjakan $' + what + '$.']);
  const JD = (c) => (c === 1 ? 'Jadi' : 'Setelah dikalikan $' + c + '$,');
  const lin = (p) => (p === 0 ? 'x' : p > 0 ? 'x+' + p : 'x-' + -p); // x + p
  const fr = (n, d) => (d === 1 ? String(n) : '\\frac{' + n + '}{' + d + '}');
  const IN_AT = 'Dua turunan fungsi invers trigonometri dibaca terbalik menjadi dua rumus integral: $\\frac{d}{dx}\\arctan x=\\frac{1}{1+x^2}$ dan $\\frac{d}{dx}\\arcsin x=\\frac{1}{\\sqrt{1-x^2}}$. Penyebut berupa jumlah kuadrat ($a^2+x^2$) mengarah ke $\\arctan$; akar dari selisih kuadrat ($\\sqrt{a^2-x^2}$) mengarah ke $\\arcsin$. Skala $a$ muncul dari aturan rantai: $\\frac{d}{dx}\\arctan\\frac xa=\\frac{a}{a^2+x^2}$, sehingga $\\arctan\\frac xa$ harus dikali $\\frac1a$; sebaliknya $\\frac{d}{dx}\\arcsin\\frac xa=\\frac{1}{\\sqrt{a^2-x^2}}$ tanpa faktor tambahan. Bentuk $\\ln$ hanya muncul bila pembilang adalah turunan penyebut.';
  const IN_SUB = 'Bila pembilang adalah turunan dari fungsi di dalam penyebut ($g\'(x)$ dan penyebut $1+g(x)^2$, atau $\\sqrt{1-g(x)^2}$), substitusi $u=g(x)$ mengembalikan soal ke rumus dasar $\\int\\frac{du}{1+u^2}=\\arctan u$ atau $\\int\\frac{du}{\\sqrt{1-u^2}}=\\arcsin u$. Kuncinya: kenali $u$ dengan melihat bentuk "$1+(\\ldots)^2$" atau "$1-(\\ldots)^2$" di penyebut, lalu cek apakah turunannya ikut ada di pembilang (sampai konstanta).';
  const IN_CS = 'Bila penyebut berupa kuadrat umum ($x^2+bx+c$), lengkapkan kuadrat dahulu: $x^2+bx+c=\\left(x+\\frac b2\\right)^2+\\left(c-\\frac{b^2}{4}\\right)$. Setelah itu bentuknya menjadi $u^2+a^2$ dengan $u=x+\\frac b2$, dan rumus $\\arctan$ langsung berlaku. Untuk akar dari kuadrat dengan koefisien $x^2$ negatif, lengkapkan kuadrat menjadi $a^2-u^2$ lalu pakai $\\arcsin$.';
  const hint3 = (a, b) => [a, b, 'Periksa hasilmu dengan menurunkannya: harus kembali ke integran (ingat faktor dari aturan rantai).'];
  const CHK = 'Itu turunan dari integran (atau bentuk yang mirip), bukan antiturunannya.';

  const T = {
    at1(r, lv) { // c / (a^2 + x^2)
      const a = r.pick(lv === 1 ? [1, 1, 2, 3, 4] : [2, 3, 4, 5]), c = lv === 1 ? r.pick([1, 1, 1, 2, 3]) : r.pick([1, 2, 3, 5]), den = add(x2(), a * a);
      return { f: mul(c, pow(den, -1)), F: K(q(c, a), atan(div(X, a))), defb: [[0, a], [-a, a], [0, mul(a, sqrt(3))]], intuition: IN_AT,
        hints: hint3('Penyebut berbentuk $a^{2}+x^{2}$ dengan $a=' + a + '$ dan tidak ada akar. Itu ciri $\\arctan$.', 'Rumus: $\\int\\frac{dx}{a^{2}+x^{2}}=\\frac1a\\arctan\\frac xa$.'),
        steps: (FT) => cn(c, '\\int\\frac{dx}{x^{2}+' + a * a + '}').concat(['Penyebut $x^{2}+' + a * a + '=x^{2}+' + a + '^{2}$ berbentuk $a^{2}+x^{2}$ dengan $a=' + a + '$.', 'Pakai $\\int\\frac{dx}{a^{2}+x^{2}}=\\frac1a\\arctan\\frac xa$: ' + (a === 1 ? '$\\int\\frac{dx}{x^{2}+1}=\\arctan x$.' : '$\\int\\frac{dx}{x^{2}+' + a * a + '}=\\frac{1}{' + a + '}\\arctan\\frac{x}{' + a + '}$.'), JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [a === 1 ? null : K(c, atan(div(X, a))), 'Faktor $\\frac1a$ terlupa: $\\frac{d}{dx}\\arctan\\frac{x}{' + a + '}=\\frac{' + a + '}{x^{2}+' + a * a + '}$, jadi hasilnya harus dikali $\\frac1{' + a + '}$.'],
          [a === 1 ? null : K(q(c, a * a), atan(div(X, a))), 'Pembagi $a^{2}=' + a * a + '$ keliru; faktor yang benar $\\frac1a=\\frac1{' + a + '}$.'],
          [a === 1 ? null : K(q(c, a), atan(mul(a, X))), 'Argumen keliru: $\\arctan\\frac{x}{a}$ (dibagi $a$), bukan $\\arctan(ax)$.'],
          [a === 1 ? null : K(q(c, a), atan(X)), 'Argumen tidak dibagi $a$: seharusnya $\\arctan\\frac{x}{' + a + '}$.'],
          [K(q(c, 2), ln(den)), 'Bentuk $\\ln$ muncul bila pembilang adalah turunan penyebut ($2x$). Di sini pembilangnya konstanta, jadi hasilnya $\\arctan$.'],
          [K(c, ln(den)), 'Bentuk $\\ln$ tidak berlaku di sini: pembilang konstanta, bukan turunan penyebut. Hasilnya $\\arctan$.'],
          [G.tidy(mul(c, -2, X, pow(den, -2))), CHK]].filter((z) => z[0]) };
    },
    as1(r, lv) { // c / sqrt(a^2 - x^2)
      const a = r.pick(lv === 1 ? [1, 1, 2, 3, 4] : [2, 3, 4, 5]), c = lv === 1 ? r.pick([1, 1, 1, 2, 3]) : r.pick([1, 2, 3, 5]), rt = pow(sub(a * a, x2()), q(-1, 2));
      return { f: mul(c, rt), F: K(c, asin(div(X, a))), dom: [0.1 * a, 0.9 * a], defb: [[0, div(a, 2)], [div(a, -2), div(a, 2)], [0, mul(a, div(sqrt(3), 2))]], intuition: IN_AT,
        hints: hint3('Penyebut berupa akar dari $a^{2}-x^{2}$ dengan $a=' + a + '$. Itu ciri $\\arcsin$.', 'Rumus: $\\int\\frac{dx}{\\sqrt{a^{2}-x^{2}}}=\\arcsin\\frac xa$ (tanpa faktor $\\frac1a$).'),
        steps: (FT) => cn(c, '\\int\\frac{dx}{\\sqrt{' + a * a + '-x^{2}}}').concat(['Bentuk $\\sqrt{' + a * a + '-x^{2}}=\\sqrt{' + a + '^{2}-x^{2}}$ adalah $\\sqrt{a^{2}-x^{2}}$ dengan $a=' + a + '$.', 'Pakai $\\int\\frac{dx}{\\sqrt{a^{2}-x^{2}}}=\\arcsin\\frac xa$: ' + (a === 1 ? '$\\int\\frac{dx}{\\sqrt{1-x^{2}}}=\\arcsin x$.' : '$\\arcsin\\frac{x}{' + a + '}$.'), JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [a === 1 ? null : K(q(c, a), asin(div(X, a))), 'Faktor $\\frac1a$ keliru ditambahkan. Faktor itu hanya milik $\\arctan$; untuk $\\arcsin\\frac xa$ turunannya sudah tepat $\\frac{1}{\\sqrt{a^{2}-x^{2}}}$.'],
          [K(c, atan(div(X, a))), 'Penyebut berupa akar, jadi hasilnya $\\arcsin$. $\\arctan$ hanya untuk penyebut $a^{2}+x^{2}$ tanpa akar.'],
          [K(c, acos(div(X, a))), 'Turunan $\\arccos\\frac xa$ adalah $-\\frac{1}{\\sqrt{a^{2}-x^{2}}}$ (bertanda minus), jadi $\\arccos$ tanpa tanda minus bukan antiturunannya.'],
          [a === 1 ? null : K(c, asin(X)), 'Argumen tidak dibagi $a$: seharusnya $\\arcsin\\frac{x}{' + a + '}$.'],
          [K(neg(c), sqrt(sub(a * a, x2()))), 'Itu antiturunan dari $\\frac{x}{\\sqrt{a^{2}-x^{2}}}$ (pembilang $x$), bukan pembilang konstanta.'],
          [G.tidy(mul(c, X, pow(sub(a * a, x2()), q(-3, 2)))), CHK]].filter((z) => z[0]) };
    },
    at2(r, lv) { // c / (a^2 + b^2 x^2)
      const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [3, 2], [1, 4], [2, 5]]), c = r.pick([1, 1, 2, 3]), den = add(a * a, mul(b * b, x2()));
      const pf = (z) => (z.n === 1 && z.d === 1 ? '' : fr(z.n, z.d));
      return { f: mul(c, pow(den, -1)), F: K(q(c, a * b), atan(div(mul(b, X), a))), defb: [[0, div(a, b)], [div(-a, b), div(a, b)]], intuition: IN_AT,
        hints: hint3('Samakan dengan $a^{2}+u^{2}$: tulis $' + a * a + '+' + b * b + 'x^{2}=' + a + '^{2}+(' + b + 'x)^{2}$, jadi $u=' + b + 'x$.', 'Substitusi $u=' + b + 'x$, $dx=\\frac{du}{' + b + '}$, lalu pakai rumus $\\arctan$.'),
        steps: (FT) => cn(c, '\\int\\frac{dx}{' + a * a + '+' + b * b + 'x^{2}}').concat(['Tulis penyebut sebagai $' + a * a + '+' + b * b + 'x^{2}=' + a + '^{2}+(' + b + 'x)^{2}$, sehingga $u=' + b + 'x$ dan $dx=\\frac{du}{' + b + '}$.', '$\\int\\frac{dx}{' + a + '^{2}+(' + b + 'x)^{2}}=\\frac{1}{' + b + '}\\int\\frac{du}{' + a + '^{2}+u^{2}}=\\frac{1}{' + b + '}' + (a === 1 ? '' : '\\cdot\\frac{1}{' + a + '}') + '\\arctan' + (a === 1 ? ' u' : '\\frac{u}{' + a + '}') + '$.', 'Kembalikan $u=' + b + 'x$: $\\frac{1}{' + a * b + '}\\arctan' + (a === 1 ? '(' + b + 'x)' : '\\frac{' + b + 'x}{' + a + '}') + '$.', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(q(c, a), atan(div(mul(b, X), a))), 'Faktor $\\frac1b$ dari $dx=\\frac{du}{' + b + '}$ terlupa. Jawabannya harus dibagi $a\\cdot b=' + a * b + '$, bukan hanya $a$.'],
          [a === 1 ? null : K(q(c, b), atan(div(mul(b, X), a))), 'Faktor $\\frac1a$ dari rumus $\\frac1a\\arctan\\frac ua$ terlupa. Jawabannya harus dibagi $a\\cdot b=' + a * b + '$.'],
          [K(q(c, a * b), atan(div(X, a))), 'Argumen $\\arctan$ harus memuat $b$: $\\frac{u}{a}=\\frac{' + b + 'x}{' + a + '}$.'],
          [a === 1 ? null : K(q(c, a * b), atan(mul(b, X))), 'Argumen $\\arctan$ juga dibagi $a$: $\\arctan\\frac{' + b + 'x}{' + a + '}$.'],
          [K(q(c, 2 * b * b), ln(den)), 'Bentuk $\\ln$ muncul bila pembilang turunan penyebut ($2b^{2}x$). Di sini pembilangnya konstanta: hasilnya $\\arctan$.'],
          [K(q(c, a * a * b), atan(div(mul(b, X), a))), 'Pembagi $a^{2}b$ keliru; yang benar $a\\cdot b=' + a * b + '$.']].filter((z) => z[0]) };
    },
    as2(r, lv) { // c / sqrt(a^2 - b^2 x^2)
      const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [3, 2], [2, 5], [3, 4]]), c = r.pick([1, 1, 2, 3]), rt = pow(sub(a * a, mul(b * b, x2())), q(-1, 2));
      return { f: mul(c, rt), F: K(q(c, b), asin(div(mul(b, X), a))), dom: [0.1 * a / b, 0.9 * a / b], defb: [[0, div(a, mul(2, b))], [div(-a, mul(2, b)), div(a, mul(2, b))]], intuition: IN_AT,
        hints: hint3('Samakan dengan $a^{2}-u^{2}$: tulis $' + a * a + '-' + b * b + 'x^{2}=' + a + '^{2}-(' + b + 'x)^{2}$, jadi $u=' + b + 'x$.', 'Substitusi $u=' + b + 'x$, $dx=\\frac{du}{' + b + '}$, lalu pakai rumus $\\arcsin$.'),
        steps: (FT) => cn(c, '\\int\\frac{dx}{\\sqrt{' + a * a + '-' + b * b + 'x^{2}}}').concat(['Tulis $' + a * a + '-' + b * b + 'x^{2}=' + a + '^{2}-(' + b + 'x)^{2}$, sehingga $u=' + b + 'x$ dan $dx=\\frac{du}{' + b + '}$.', '$\\int\\frac{dx}{\\sqrt{' + a + '^{2}-(' + b + 'x)^{2}}}=\\frac{1}{' + b + '}\\int\\frac{du}{\\sqrt{' + a + '^{2}-u^{2}}}=\\frac{1}{' + b + '}\\arcsin' + (a === 1 ? ' u' : '\\frac{u}{' + a + '}') + '$.', 'Kembalikan $u=' + b + 'x$: $\\frac{1}{' + b + '}\\arcsin' + (a === 1 ? '(' + b + 'x)' : '\\frac{' + b + 'x}{' + a + '}') + '$.', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(c, asin(div(mul(b, X), a))), 'Faktor $\\frac1b$ dari $dx=\\frac{du}{' + b + '}$ terlupa.'],
          [a === 1 ? null : K(q(c, a * b), asin(div(mul(b, X), a))), 'Faktor $\\frac1a$ keliru ditambahkan; itu milik rumus $\\arctan$, bukan $\\arcsin$.'],
          [K(q(c, b), asin(div(X, a))), 'Argumen $\\arcsin$ harus memuat $b$: $\\frac{u}{a}=\\frac{' + b + 'x}{' + a + '}$.'],
          [K(q(c, b), atan(div(mul(b, X), a))), 'Penyebut berupa akar, jadi hasilnya $\\arcsin$ (bukan $\\arctan$).'],
          [K(q(c, b), acos(div(mul(b, X), a))), 'Turunan $\\arccos u$ bertanda minus, sehingga $\\arccos$ tanpa tanda minus bukan antiturunannya.'],
          [K(c * b, asin(div(mul(b, X), a))), 'Dikalikan $b$, padahal $dx=\\frac{du}{b}$ berarti dibagi $b$.']].filter((z) => z[0]) };
    },
    cs(r, lv) { // 1/((x+p)^2 + a^2) -> (1/a) arctan((x+p)/a)  (penyebut diberikan dalam bentuk x^2 + bx + c)
      const a = r.pick([1, 2, 3]), p = r.pick([1, 2, 3, -1, -2, -3]), c = lv === 3 ? r.pick([1, 1, 2]) : 1, b2 = 2 * p, c0 = p * p + a * a;
      const den = add(x2(), mul(b2, X), c0), u = add(X, p), dn = 'x^{2}' + (b2 > 0 ? '+' + b2 : b2) + 'x+' + c0;
      return { f: mul(c, pow(den, -1)), F: K(q(c, a), atan(div(u, a))), defb: [[-p, a - p], [-p - a, a - p], [-p, add(-p, mul(a, sqrt(3)))]], intuition: IN_CS,
        hints: hint3('Penyebut $' + dn + '$ tidak punya akar real dan bukan $a^{2}+x^{2}$. Lengkapkan kuadrat.', '$x^{2}' + G.sgn(b2) + 'x+' + c0 + '=(' + lin(p) + ')^{2}+' + a * a + '$. Lalu pakai $\\int\\frac{du}{u^{2}+a^{2}}=\\frac1a\\arctan\\frac ua$ dengan $u=' + lin(p) + '$.'),
        steps: (FT) => cn(c, '\\int\\frac{dx}{' + dn + '}').concat(['Lengkapkan kuadrat: $' + dn + '=(' + lin(p) + ')^{2}+' + a * a + '$ (periksa: $(' + lin(p) + ')^{2}=x^{2}' + (b2 > 0 ? '+' + b2 : b2) + 'x+' + p * p + '$, ditambah $' + a * a + '$ memberi $' + c0 + '$).', 'Misalkan $u=' + lin(p) + '$, $du=dx$: $\\int\\frac{du}{u^{2}+' + a + '^{2}}=' + (a === 1 ? '' : '\\frac{1}{' + a + '}') + '\\arctan' + (a === 1 ? ' u' : '\\frac{u}{' + a + '}') + '$.', 'Kembalikan $u=' + lin(p) + '$: $' + (a === 1 ? '' : '\\frac{1}{' + a + '}') + '\\arctan' + (a === 1 ? '(' + lin(p) + ')' : '\\frac{' + lin(p) + '}{' + a + '}') + '$.', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(q(c, a), atan(div(X, a))), 'Pergeseran $' + (p > 0 ? '+' : '') + p + '$ pada $u=' + lin(p) + '$ diabaikan. Tanpa melengkapkan kuadrat, argumen $\\arctan$ tidak bisa langsung $\\frac xa$.'],
          [K(q(c, 2), ln(den)), 'Bentuk $\\ln$ muncul bila pembilang adalah turunan penyebut ($2x' + (b2 > 0 ? '+' : '') + b2 + '$). Pembilangnya konstanta, jadi hasilnya $\\arctan$.'],
          [a === 1 ? null : K(c, atan(div(u, a))), 'Faktor $\\frac1a=\\frac1{' + a + '}$ dari rumus $\\arctan$ terlupa.'],
          [K(q(c, a * a), atan(div(u, a))), 'Pembagi $a^{2}=' + a * a + '$ keliru; yang benar $a=' + a + '$.'],
          [a === 1 ? null : K(q(c, a), atan(u)), 'Argumen tidak dibagi $a$: seharusnya $\\arctan\\frac{' + lin(p) + '}{' + a + '}$.'],
          [K(q(c, a), atan(div(add(X, -p), a))), 'Tanda pergeseran terbalik: $(' + lin(p) + ')^{2}$ memberi $u=' + lin(p) + '$ (bukan $' + lin(-p) + '$).']].filter((z) => z[0]) };
    },
    csArc(r) { // 1/sqrt(a^2 - (x-p)^2) dengan penyebut dalam bentuk -x^2 + bx + c
      const a = r.pick([2, 3, 4]), p = r.pick(a === 2 ? [1, -1] : [1, 2, -1, -2]), c = r.pick([1, 1, 2]), b1 = 2 * p, c0 = a * a - p * p;
      const poly = add(neg(x2()), mul(b1, X), c0), u = sub(X, p), pT = '-x^{2}' + (b1 > 0 ? '+' + b1 : b1) + 'x' + (c0 >= 0 ? '+' : '') + c0;
      return { f: mul(c, pow(poly, q(-1, 2))), F: K(c, asin(div(u, a))), dom: [p - 0.8 * a, p + 0.8 * a], defb: [[p, q(2 * p + a, 2)], [q(2 * p - a, 2), q(2 * p + a, 2)]], intuition: IN_CS,
        hints: hint3('Koefisien $x^{2}$ negatif di dalam akar. Lengkapkan kuadrat menjadi $a^{2}-u^{2}$.', '$' + pT + '=' + a * a + '-(' + lin(-p) + ')^{2}$. Pakai $u=' + lin(-p) + '$ dan $\\int\\frac{du}{\\sqrt{a^{2}-u^{2}}}=\\arcsin\\frac ua$.'),
        steps: (FT) => cn(c, '\\int\\frac{dx}{\\sqrt{' + pT + '}}').concat(['Lengkapkan kuadrat: $' + pT + '=' + a * a + '-(' + lin(-p) + ')^{2}$ (periksa: $(' + lin(-p) + ')^{2}=x^{2}' + (-b1 > 0 ? '+' + -b1 : -b1) + 'x+' + p * p + '$, sehingga $' + a * a + '-(' + lin(-p) + ')^{2}=' + pT + '$).', 'Misalkan $u=' + lin(-p) + '$, $du=dx$: $\\int\\frac{du}{\\sqrt{' + a + '^{2}-u^{2}}}=\\arcsin\\frac{u}{' + a + '}$.', 'Kembalikan $u=' + lin(-p) + '$: $\\arcsin\\frac{' + lin(-p) + '}{' + a + '}$.', JD(c) + ' $F(x)=' + FT + '$.']),
        bad: [
          [K(c, asin(div(X, a))), 'Pergeseran pada $u=' + lin(-p) + '$ diabaikan; kuadrat belum dilengkapkan.'],
          [K(q(c, a), asin(div(u, a))), 'Faktor $\\frac1a$ keliru ditambahkan; itu milik $\\arctan$, bukan $\\arcsin$.'],
          [K(c, atan(div(u, a))), 'Penyebut berupa akar, jadi hasilnya $\\arcsin$, bukan $\\arctan$.'],
          [K(c, asin(u)), 'Argumen tidak dibagi $a$: seharusnya $\\arcsin\\frac{' + lin(-p) + '}{' + a + '}$.'],
          [K(c, asin(div(add(X, p), a))), 'Tanda pergeseran terbalik: $u=' + lin(-p) + '$, bukan $' + lin(p) + '$.'],
          [K(c, acos(div(u, a))), 'Turunan $\\arccos u$ bertanda minus, sehingga $\\arccos$ tanpa tanda minus bukan antiturunannya.']] };
    },
  };

  // ---- bentuk substitusi: pembilang = turunan fungsi di dalam 1+g^2 atau sqrt(1-g^2) ----
  const SUB = [
    () => ({ f: mul(exp(X), pow(add(1, exp(mul(2, X))), -1)), F: atan(exp(X)), kind: 'atan', g: 'e^{x}', gp: 'e^{x}\\,dx', why: 'Karena $e^{2x}=(e^{x})^{2}$, penyebut berbentuk $1+u^{2}$ dengan $u=e^{x}$ dan $du=e^{x}dx$ ada di pembilang.',
      bad: [[div(ln(add(1, exp(mul(2, X)))), 2), 'Bentuk $\\ln$ muncul bila pembilang adalah turunan penyebut ($2e^{2x}$). Pembilangnya $e^{x}$, jadi hasilnya $\\arctan$.'], [div(atan(exp(mul(2, X))), 2), 'Substitusi yang benar $u=e^{x}$ (bukan $e^{2x}$): penyebut $1+(e^{x})^{2}$.'], [mul(exp(X), atan(exp(X))), 'Faktor $e^{x}$ sudah dipakai sebagai $du$; tidak boleh dikalikan lagi pada hasil.'], [atan(X), 'Fungsi di dalam $\\arctan$ harus $u=e^{x}$, bukan $x$.']] }),
    () => ({ f: mul(cos(X), pow(add(1, pow(sin(X), 2)), -1)), F: atan(sin(X)), kind: 'atan', g: '\\sin x', gp: '\\cos x\\,dx', defb: [[0, div(PI, 2)], [div(PI, -2), div(PI, 2)]], why: 'Penyebut berbentuk $1+u^{2}$ dengan $u=\\sin x$, dan $du=\\cos x\\,dx$ ada di pembilang.',
      bad: [[div(ln(add(1, pow(sin(X), 2))), 2), 'Bentuk $\\ln$ muncul bila pembilang turunan penyebut ($2\\sin x\\cos x$). Pembilangnya $\\cos x$, jadi $\\arctan$.'], [atan(cos(X)), 'Substitusi yang benar $u=\\sin x$ (turunannya $\\cos x$ ada di pembilang), bukan $\\cos x$.'], [mul(sin(X), atan(sin(X))), 'Bagian $\\cos x\\,dx$ sudah dipakai sebagai $du$; hasilnya tidak dikali $\\sin x$.'], [neg(atan(sin(X))), 'Tanda minus tidak ada: $\\frac{d}{dx}\\arctan(\\sin x)=\\frac{\\cos x}{1+\\sin^{2}x}$.']] }),
    () => ({ f: mul(X, pow(add(1, pow(X, 4)), -1)), F: div(atan(pow(X, 2)), 2), kind: 'atan', g: 'x^{2}', gp: '2x\\,dx', defb: [[0, 1]], why: 'Penyebut $1+x^{4}=1+(x^{2})^{2}$ berbentuk $1+u^{2}$ dengan $u=x^{2}$; $du=2x\\,dx$, jadi pembilang $x\\,dx=\\frac12du$.',
      bad: [[atan(pow(X, 2)), 'Faktor $\\frac12$ terlupa: $x\\,dx=\\frac12du$ karena $du=2x\\,dx$.'], [div(ln(add(1, pow(X, 4))), 4), 'Bentuk $\\ln$ muncul bila pembilang turunan penyebut ($4x^{3}$). Pembilangnya $x$, jadi $\\arctan$.'], [div(atan(X), 2), 'Fungsi di dalam $\\arctan$ harus $u=x^{2}$, bukan $x$.'], [div(atan(pow(X, 2)), 4), 'Faktor $\\frac14$ keliru; $du=2x\\,dx$ memberi faktor $\\frac12$.']] }),
    () => ({ f: pow(mul(X, add(1, pow(ln(X), 2))), -1), F: atan(ln(X)), kind: 'atan', g: '\\ln x', gp: '\\frac{dx}{x}', defb: [[1, E]], why: 'Penyebut $x(1+\\ln^{2}x)$: dengan $u=\\ln x$ dan $du=\\frac{dx}{x}$, soal menjadi $\\int\\frac{du}{1+u^{2}}$.',
      bad: [[div(ln(add(1, pow(ln(X), 2))), 2), 'Bentuk $\\ln$ muncul bila pembilang turunan penyebut ($\\frac{2\\ln x}{x}$). Pembilangnya konstanta $1$ bersama $\\frac1x$ dari penyebut, hasilnya $\\arctan$.'], [atan(X), 'Fungsi di dalam $\\arctan$ harus $u=\\ln x$, bukan $x$.'], [div(atan(ln(X)), X), 'Faktor $\\frac1x$ sudah dipakai sebagai $du$; tidak muncul lagi pada hasil.'], [ln(abs(X)), 'Bagian $\\frac{1}{1+u^{2}}$ diabaikan: yang tersisa setelah substitusi bukan $\\frac{du}{u}$.']] }),
    () => ({ f: mul(pow(X, 2), pow(add(1, pow(X, 6)), -1)), F: div(atan(pow(X, 3)), 3), kind: 'atan', g: 'x^{3}', gp: '3x^{2}\\,dx', defb: [[0, 1]], why: 'Penyebut $1+x^{6}=1+(x^{3})^{2}$ berbentuk $1+u^{2}$ dengan $u=x^{3}$; $du=3x^{2}dx$, jadi $x^{2}dx=\\frac13du$.',
      bad: [[atan(pow(X, 3)), 'Faktor $\\frac13$ terlupa: $x^{2}dx=\\frac13du$ karena $du=3x^{2}dx$.'], [div(ln(add(1, pow(X, 6))), 6), 'Bentuk $\\ln$ muncul bila pembilang turunan penyebut ($6x^{5}$). Pembilangnya $x^{2}$, jadi $\\arctan$.'], [div(atan(pow(X, 3)), 6), 'Faktor $\\frac16$ keliru; $du=3x^{2}dx$ memberi faktor $\\frac13$.'], [div(atan(pow(X, 2)), 3), 'Fungsi di dalam $\\arctan$ harus $u=x^{3}$, bukan $x^{2}$.']] }),
    () => ({ f: mul(exp(X), pow(sub(1, exp(mul(2, X))), q(-1, 2))), F: asin(exp(X)), kind: 'asin', g: 'e^{x}', gp: 'e^{x}\\,dx', dom: [-2.5, -0.3], why: 'Karena $e^{2x}=(e^{x})^{2}$, akarnya berbentuk $\\sqrt{1-u^{2}}$ dengan $u=e^{x}$ dan $du=e^{x}dx$ di pembilang.',
      bad: [[div(asin(exp(mul(2, X))), 2), 'Substitusi yang benar $u=e^{x}$ (bukan $e^{2x}$): akar $\\sqrt{1-(e^{x})^{2}}$.'], [neg(sqrt(sub(1, exp(mul(2, X))))), 'Itu antiturunan dari $\\frac{e^{2x}}{\\sqrt{1-e^{2x}}}$ (pembilang $e^{2x}$), bukan $e^{x}$.'], [atan(exp(X)), 'Penyebut berupa akar, jadi hasilnya $\\arcsin$, bukan $\\arctan$.'], [mul(exp(X), asin(exp(X))), 'Faktor $e^{x}$ sudah dipakai sebagai $du$; tidak dikalikan lagi pada hasil.']] }),
    () => ({ f: mul(X, pow(sub(1, pow(X, 4)), q(-1, 2))), F: div(asin(pow(X, 2)), 2), kind: 'asin', g: 'x^{2}', gp: '2x\\,dx', dom: [0.1, 0.95], defb: [[0, sqrt(div(1, 2))]], why: 'Akar $\\sqrt{1-x^{4}}=\\sqrt{1-(x^{2})^{2}}$ berbentuk $\\sqrt{1-u^{2}}$ dengan $u=x^{2}$; $du=2x\\,dx$, jadi pembilang $x\\,dx=\\frac12du$.',
      bad: [[asin(pow(X, 2)), 'Faktor $\\frac12$ terlupa: $x\\,dx=\\frac12du$ karena $du=2x\\,dx$.'], [div(asin(X), 2), 'Fungsi di dalam $\\arcsin$ harus $u=x^{2}$, bukan $x$.'], [neg(div(sqrt(sub(1, pow(X, 4))), 2)), 'Itu antiturunan dari $\\frac{x^{3}}{\\sqrt{1-x^{4}}}$ (pembilang $x^{3}$), bukan $x$.'], [div(atan(pow(X, 2)), 2), 'Penyebut berupa akar, jadi hasilnya $\\arcsin$, bukan $\\arctan$.']] }),
    () => ({ f: pow(mul(X, sqrt(sub(1, pow(ln(X), 2)))), -1), F: asin(ln(X)), kind: 'asin', g: '\\ln x', gp: '\\frac{dx}{x}', dom: [0.5, 2.3], defb: [[1, sqrt(E)]], why: 'Penyebut $x\\sqrt{1-\\ln^{2}x}$: dengan $u=\\ln x$ dan $du=\\frac{dx}{x}$, soal menjadi $\\int\\frac{du}{\\sqrt{1-u^{2}}}$.',
      bad: [[asin(X), 'Fungsi di dalam $\\arcsin$ harus $u=\\ln x$, bukan $x$.'], [atan(ln(X)), 'Penyebut berupa akar, jadi hasilnya $\\arcsin$, bukan $\\arctan$.'], [div(asin(ln(X)), X), 'Faktor $\\frac1x$ sudah dipakai sebagai $du$; tidak muncul lagi pada hasil.'], [neg(sqrt(sub(1, pow(ln(X), 2)))), 'Itu antiturunan dari $\\frac{\\ln x}{x\\sqrt{1-\\ln^{2}x}}$ (ada $\\ln x$ di pembilang), bukan $\\frac1x$ saja.']] }),
  ];
  T.sub = (r, lv) => {
    const s = r.pick(lv === 2 ? [SUB[0], SUB[1], SUB[2], SUB[5], SUB[6]] : SUB)();
    const isA = s.kind === 'atan';
    return { f: s.f, F: G.tidy(s.F), dom: s.dom, defb: s.defb, intuition: IN_SUB,
      hints: hint3('Cari fungsi $u=g(x)$ sehingga penyebut berbentuk ' + (isA ? '$1+u^{2}$' : '$\\sqrt{1-u^{2}}$') + ' dan turunan $g\'(x)$ ikut ada di pembilang.', 'Di sini $u=' + s.g + '$, dengan $du=' + s.gp + '$ (sampai konstanta).'),
      steps: (FT) => [s.why, 'Substitusi $u=' + s.g + '$, $du=' + s.gp + '$. Integral menjadi $' + (isA ? '\\int\\frac{du}{1+u^{2}}=\\arctan u' : '\\int\\frac{du}{\\sqrt{1-u^{2}}}=\\arcsin u') + '$' + (/frac12|frac13/.test(s.why) ? ' (dikali faktor konstanta dari $du$).' : '.'), 'Kembalikan $u=' + s.g + '$: $F(x)=' + FT + '$.'],
      bad: s.bad.map((b) => [G.tidy(b[0]), b[1]]) };
  };

  const go = (r, s, def) => G.anti(r, { F: s.F, f: s.f, mist: s.bad, mode: def ? 'def' : 'indef', lnNorm: true, bound: def ? r.pick(s.defb).map((b) => A.S(A.C(b))) : undefined, dom: s.dom, intuition: s.intuition, hints: s.hints, steps: s.steps });
  const pickGo = (r, ks, lv, pDef) => {
    const k = r.pick(ks), s = T[k](r, lv);
    if (s.defb && r.chance(pDef)) {
      for (let t = 0; t < 12; t++) { try { const p = go(r, s, true); if (Math.abs(p.typed.value) > 1e-9) return p; } catch (e) { /* coba batas lain */ } }
    }
    return go(r, s, false);
  };

  KC.register({
    id: 'int-arc', group: 'integral', title: 'Integral bentuk invers trigonometri', blurb: 'Hasilnya arctan dan arcsin: $\\frac{1}{a^2+x^2}$ dan $\\frac{1}{\\sqrt{a^2-x^2}}$',
    materi: {
      ringkas: 'Dua turunan fungsi invers trigonometri, $\\frac{d}{dx}\\arctan x=\\frac{1}{1+x^2}$ dan $\\frac{d}{dx}\\arcsin x=\\frac{1}{\\sqrt{1-x^2}}$, dibaca terbalik menjadi rumus integral. Penyebut berupa jumlah kuadrat mengarah ke $\\arctan$, akar dari selisih kuadrat mengarah ke $\\arcsin$. Bila kuadratnya digeser, lengkapkan kuadrat dulu; bila pembilang memuat turunan fungsi dalam, gunakan substitusi.',
      rumus: ['$\\int\\frac{dx}{a^2+x^2}=\\frac1a\\arctan\\frac xa+C$', '$\\int\\frac{dx}{\\sqrt{a^2-x^2}}=\\arcsin\\frac xa+C$', '$\\int\\frac{dx}{a^2+b^2x^2}=\\frac{1}{ab}\\arctan\\frac{bx}{a}+C,\\quad\\int\\frac{dx}{\\sqrt{a^2-b^2x^2}}=\\frac1b\\arcsin\\frac{bx}{a}+C$', 'Lengkapkan kuadrat: $x^2+bx+c=\\left(x+\\frac b2\\right)^2+\\left(c-\\frac{b^2}{4}\\right)$'],
      salah: ['Menulis $\\ln$ untuk $\\frac{1}{a^2+x^2}$; bentuk $\\ln$ hanya muncul bila pembilang adalah turunan penyebut.', 'Lupa faktor $\\frac1a$ pada $\\arctan\\frac xa$, atau sebaliknya menambahkan faktor $\\frac1a$ pada $\\arcsin\\frac xa$.', 'Menulis pembagi $a^2$ alih-alih $a$.', 'Pada $\\frac{1}{a^2+b^2x^2}$: lupa faktor $\\frac1b$ dari substitusi $u=bx$.', 'Lupa melengkapkan kuadrat sehingga memakai rumus pada penyebut $x^2+bx+c$ langsung.', 'Pada bentuk substitusi: lupa faktor konstanta dari $du$ (mis. $x\\,dx=\\frac12du$).'],
    },
    gen(r, level) {
      if (level === 1) return pickGo(r, ['at1', 'as1'], 1, 0.3);
      if (level === 2) return pickGo(r, ['at2', 'as2', 'sub', 'sub'], 2, 0.3);
      return pickGo(r, ['cs', 'cs', 'csArc', 'csArc', 'sub', 'at2', 'as2'], 3, 0.45);
    },
  });
})();

;
