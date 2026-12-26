/* gen_integral1.js */
/* gen_integral1.js: Integral - antiturunan dasar (tak tentu) dan integral tentu. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G, P = KC.P;
  const { X, num, add, mul, pow, sub, div, neg, sqrt, exp, ln, sin, cos, tan, sec, abs, S } = A;
  const T = KC.T, q = (n, d = 1) => new Q(n, d);
  const xp = (p) => (p === 1 ? X : pow(X, p));

  // ---------------------------------------------------------------- bank suku (f = integran, g = antiturunan, bad = kesalahan khas)
  const SUK = {
    pow(r, divisible, p0) { // c x^p
      const p = p0 || r.int(1, 4), k = r.nz(-4, 4), c = divisible ? k * (p + 1) : r.nz(-6, 6);
      return { f: mul(c, xp(p)), g: mul(q(c, p + 1), xp(p + 1)), rule: 'aturan pangkat $\\int x^{n}dx=\\frac{x^{n+1}}{n+1}$', bad: [
        [mul(c, xp(p + 1)), 'Pangkat sudah naik menjadi $x^{' + (p + 1) + '}$, tetapi lupa dibagi dengan pangkat baru ($' + (p + 1) + '$).'],
        [mul(q(c, p), xp(p + 1)), 'Pembagi yang dipakai adalah pangkat lama ($' + p + '$). Seharusnya pangkat baru ($' + (p + 1) + '$).'],
        [mul(c * p, p === 1 ? num(1) : xp(p - 1)), 'Yang dilakukan adalah menurunkan, bukan mengintegralkan. Integral menaikkan pangkat.'],
        [mul(q(c, p + 1), xp(p)), 'Pangkat lupa dinaikkan. Pada integral pangkat naik satu: $x^{' + p + '}\\to x^{' + (p + 1) + '}$.'],
      ] };
    },
    cst(r) { const c = r.nz(-9, 9); return { f: num(c), g: mul(c, X), rule: '$\\int c\\,dx=cx$', bad: [
      [num(c), 'Konstanta tidak boleh tetap konstanta: turunan $c$ adalah $0$, jadi antiturunan $c$ harus $cx$.'],
      [mul(q(c, 2), xp(2)), 'Pangkat dinaikkan dua kali. $c=cx^{0}$ hanya naik menjadi $cx^{1}$.'],
    ] }; },
    neg(r) { // c x^-n, n>=2
      const n = r.int(2, 4), k = r.nz(-3, 3), c = k * (n - 1);
      return { f: mul(c, pow(X, -n)), g: mul(-k, pow(X, 1 - n)), rule: 'aturan pangkat dengan pangkat negatif', bad: [
        [mul(c, pow(X, 1 - n)), 'Pangkat sudah naik menjadi $x^{' + (1 - n) + '}$, tetapi lupa dibagi dengan pangkat baru ($' + (1 - n) + '$).'],
        [mul(k, pow(X, 1 - n)), 'Pembagi $(' + (1 - n) + ')$ adalah negatif. Tanda minus ikut terbawa ke hasil.'],
        [mul(q(c, -(n + 1)), pow(X, -(n + 1))), 'Pangkat negatif malah diperbesar ($-' + n + '\\to-' + (n + 1) + '$). Pada integral pangkat naik satu: $-' + n + '\\to' + (1 - n) + '$.'],
      ] };
    },
    sqrt(r) { const k = r.nz(-3, 3), c = 3 * k; return { f: mul(c, sqrt(X)), g: mul(2 * k, pow(X, q(3, 2))), rule: '$\\sqrt{x}=x^{1/2}$ lalu aturan pangkat', bad: [
      [mul(c, pow(X, q(3, 2))), 'Pangkat sudah naik menjadi $x^{3/2}$, tetapi lupa dibagi dengan pangkat baru ($\\frac32$).'],
      [mul(2 * c, pow(X, q(3, 2))), 'Pembagi yang dipakai pangkat lama ($\\frac12$). Seharusnya pangkat baru ($\\frac32$).'],
      [mul(q(2 * c, 3), sqrt(X)), 'Pangkat lupa dinaikkan: $x^{1/2}$ harus menjadi $x^{3/2}$.'],
    ] }; },
    invsqrt(r) { const k = r.nz(-3, 3), c = k; return { f: div(c, sqrt(X)), g: mul(2 * k, sqrt(X)), rule: '$\\frac{1}{\\sqrt{x}}=x^{-1/2}$ lalu aturan pangkat', bad: [
      [mul(c, sqrt(X)), 'Sudah naik menjadi $x^{1/2}$, tetapi lupa dibagi dengan pangkat baru ($\\frac12$).'],
      [mul(-c, pow(X, q(-3, 2))), 'Pangkat malah diturunkan ($-\\frac12\\to-\\frac32$) seperti saat menurunkan.'],
    ] }; },
    inv(r) { const c = r.nz(-4, 4); return { f: div(c, X), g: mul(c, ln(abs(X))), rule: '$\\int\\frac{1}{x}dx=\\ln|x|$', bad: [
      [mul(-c, pow(X, -2)), 'Itu turunan dari $\\frac{c}{x}$, bukan antiturunannya.'],
      [ln(abs(X)), 'Koefisien terlupa: $\\int\\frac{c}{x}dx=c\\ln|x|$, konstanta $c$ tetap ikut.'],
      [mul(-c, ln(abs(X))), 'Tanda berbalik. $\\int\\frac{1}{x}dx=+\\ln|x|$ (turunan $\\ln|x|$ adalah $\\frac{1}{x}$).'],
    ] }; },
    exp(r) { const c = r.nz(-4, 4); return { f: mul(c, exp(X)), g: mul(c, exp(X)), rule: '$\\int e^{x}dx=e^{x}$', bad: [
      [div(mul(c, exp(add(X, 1))), add(X, 1)), 'Aturan pangkat dipakai pada $e^{x}$. Padahal $e^{x}$ bukan $x^{n}$: antiturunannya tetap $e^{x}$.'],
      [mul(c, X, exp(sub(X, 1))), 'Itu pola "turunan pangkat" yang dipakai pada $e^{x}$. Antiturunan $e^{x}$ adalah $e^{x}$ sendiri.'],
    ] }; },
    sin(r) { const c = r.nz(-4, 4); return { f: mul(c, sin(X)), g: mul(-c, cos(X)), rule: '$\\int\\sin x\\,dx=-\\cos x$', bad: [
      [mul(c, cos(X)), 'Tanda minus hilang: turunan $\\cos x$ adalah $-\\sin x$, jadi antiturunan $\\sin x$ adalah $-\\cos x$.'],
      [mul(-c, sin(X)), 'Hanya tanda yang diubah. Antiturunan $\\sin x$ harus fungsi yang turunannya $\\sin x$, yaitu $-\\cos x$.'],
    ] }; },
    cos(r) { const c = r.nz(-4, 4); return { f: mul(c, cos(X)), g: mul(c, sin(X)), rule: '$\\int\\cos x\\,dx=\\sin x$', bad: [
      [mul(-c, sin(X)), 'Tanda minus keliru: turunan $\\sin x$ adalah $+\\cos x$, jadi antiturunan $\\cos x$ adalah $+\\sin x$.'],
      [mul(-c, cos(X)), 'Antiturunan $\\cos x$ bukan $-\\cos x$ (itu antiturunan $\\sin x$).'],
    ] }; },
    sec2(r) { const c = r.nz(-4, 4); return { f: mul(c, pow(sec(X), 2)), g: mul(c, tan(X)), rule: '$\\int\\sec^{2}x\\,dx=\\tan x$', bad: [
      [mul(c, sec(X), tan(X)), 'Itu turunan dari $\\sec x$. Turunan $\\tan x$ adalah $\\sec^{2}x$.'],
      [div(mul(c, pow(sec(X), 3)), 3), 'Aturan pangkat dipakai dengan $\\sec x$ dianggap peubah. Itu tidak berlaku: $\\sec^{2}x$ adalah turunan $\\tan x$.'],
    ] }; },
    ax(r) { const a = r.pick([2, 3]), c = r.nz(-3, 3); return { f: mul(c, pow(a, X)), g: div(mul(c, pow(a, X)), ln(a)), rule: '$\\int a^{x}dx=\\frac{a^{x}}{\\ln a}$', bad: [
      [mul(c, pow(a, X), ln(a)), 'Itu turunan $a^{x}$ (dikali $\\ln a$). Antiturunannya justru dibagi dengan $\\ln a$.'],
      [mul(c, pow(a, X)), 'Lupa membagi dengan $\\ln ' + a + '$. Turunan $a^{x}$ adalah $a^{x}\\ln a$, jadi antiturunannya dibagi $\\ln a$.'],
      [div(mul(c, pow(a, add(X, 1))), add(X, 1)), 'Aturan pangkat dipakai pada $a^{x}$. Pangkatnya adalah peubah, aturan itu tidak berlaku.'],
    ] }; },
  };
  const sukuSteps = (terms) => (FT) => terms.map((t) => KC.rinciSuku ? KC.rinciSuku(t) : 'Suku $' + T(t.f) + '$: ' + t.rule + ' memberi $' + T(t.g) + '$.').concat(['Jumlahkan hasil tiap suku: $F(x)=' + FT + '$.']);
  const INTU_D = 'Integral tak tentu adalah turunan yang dimainkan mundur. Pertanyaannya sederhana: fungsi apa yang, bila diturunkan, menghasilkan integran ini? Karena turunan konstanta adalah nol, jawabannya bukan satu fungsi melainkan sekeluarga ($F+C$). Kamu selalu bisa memeriksa jawabanmu sendiri dengan menurunkannya kembali.';
  const HD = ['Kerjakan suku demi suku. Tanyakan pada tiap suku: fungsi apa yang turunannya adalah suku ini?', 'Aturan pangkat: $\\int x^{n}dx=\\frac{x^{n+1}}{n+1}+C$ untuk $n\\ne-1$. Naikkan pangkat satu, lalu bagi dengan pangkat yang baru.', 'Periksa hasilmu dengan menurunkannya. Hasil turunan harus sama dengan integran.'];
  const dasarGo = (r, terms, o = {}) => { const C = G.combine(terms); return G.anti(r, Object.assign({ F: C.g, f: C.f, mist: C.mist, mode: 'indef', intuition: INTU_D, hints: HD, steps: sukuSteps(terms), dom: [0.4, 2.4] }, o)); };
  const pickKeys = (r, keys, n) => r.sample(keys, n);
  const dL1 = (r) => {
    const terms = r.sample([1, 2, 3, 4], r.int(2, 3)).map((p) => SUK.pow(r, r.chance(0.7), p));
    if (r.chance(0.4)) terms.push(SUK.cst(r));
    return dasarGo(r, terms);
  };
  const dL2 = (r) => {
    const keys = ['neg', 'sqrt', 'invsqrt', 'inv', 'exp', 'sin', 'cos', 'sec2'];
    const spec = pickKeys(r, keys, r.int(2, 3)).map((k) => SUK[k](r));
    if (r.chance(0.6)) spec.push(SUK.pow(r, true));
    return dasarGo(r, spec);
  };
  // L3: integran harus dijabarkan lebih dulu
  const dL3 = (r) => {
    const w = r.int(1, 5);
    if (w === 1) { // (ax+b)^2
      const a = r.int(1, 3), b = r.nz(-3, 3), u = G.lin(a, b), F = add(mul(q(a * a, 3), xp(3)), mul(a * b, xp(2)), mul(b * b, X));
      return G.anti(r, { F, f: pow(u, 2), mode: 'indef', mist: [[add(mul(q(a * a, 3), xp(3)), mul(b * b, X)), 'Saat menjabarkan, suku tengah $2abx$ terlupa: $(ax+b)^{2}\\ne a^{2}x^{2}+b^{2}$.'], [div(pow(u, 3), 3), 'Aturan pangkat langsung pada $(' + T(u) + ')$ tanpa memperhitungkan turunan isinya ($' + a + '$): pembaginya seharusnya $3\\cdot' + a + '$, bukan $3$.'], [mul(2, u), 'Itu turunan dari $(' + T(u) + ')^{2}$ (tanpa faktor isi), bukan antiturunannya.']], intuition: INTU_D, hints: ['Jabarkan dulu $(' + T(u) + ')^{2}$ menjadi jumlah suku pangkat, baru integralkan suku demi suku.', 'Ingat $(p+q)^{2}=p^{2}+2pq+q^{2}$: ada suku tengah.', 'Periksa dengan menurunkan hasilmu.'], steps: (FT) => ['Jabarkan: $(' + T(u) + ')^{2}=' + T(S(P.toAst(P.pow(P.of([b, a]), 2)))) + '$.', 'Integralkan suku demi suku dengan aturan pangkat: $F(x)=' + FT + '$.'], dom: [0.4, 2.4] });
    }
    if (w === 2) { // (x+a)(x+b)
      const a = r.nz(-4, 4), b = r.nz(-4, 4), F = add(div(xp(3), 3), mul(q(a + b, 2), xp(2)), mul(a * b, X));
      return G.anti(r, { F, f: mul(add(X, a), add(X, b)), mode: 'indef', mist: [[mul(add(div(xp(2), 2), mul(a, X)), add(div(xp(2), 2), mul(b, X))), 'Integral hasil kali bukan hasil kali integral: $\\int (fg)\\,dx\\ne\\int f\\,dx\\cdot\\int g\\,dx$.'], [add(div(xp(3), 3), mul(a + b, xp(2)), mul(a * b, X)), 'Suku $' + T(mul(a + b, X)) + '$ diintegralkan tanpa dibagi pangkat baru ($2$).'], [add(div(xp(3), 3), mul(q(a + b, 2), xp(2))), 'Suku konstanta $' + (a * b) + '$ terlupa. Antiturunan konstanta $c$ adalah $cx$.']], intuition: INTU_D, hints: ['Hasil kali dua suku tidak bisa diintegralkan faktor demi faktor. Jabarkan dulu.', '$(x+a)(x+b)=x^{2}+(a+b)x+ab$.', 'Setelah dijabarkan, pakai aturan pangkat pada tiap suku.'], steps: (FT) => ['Jabarkan: $(x' + (a < 0 ? '' : '+') + a + ')(x' + (b < 0 ? '' : '+') + b + ')=' + T(P.toAst(P.mul(P.of([a, 1]), P.of([b, 1])))) + '$.', 'Integralkan tiap suku: $F(x)=' + FT + '$.'], dom: [0.4, 2.4] });
    }
    if (w === 3) { // (x^2 + a)/x^2
      const a = r.nz(-4, 4), F = sub(X, div(a, X));
      return G.anti(r, { F: add(X, div(-a, X)), f: div(add(xp(2), a), xp(2)), mode: 'indef', mist: [[div(add(div(xp(3), 3), mul(a, X)), div(xp(3), 3)), 'Integral hasil bagi bukan hasil bagi integral: pembilang dan penyebut tidak boleh diintegralkan sendiri-sendiri.'], [add(X, div(a, X)), 'Tanda minus hilang: $\\int\\frac{a}{x^{2}}dx=\\int a x^{-2}dx=-\\frac{a}{x}$.'], [add(X, mul(a, ln(abs(X)))), 'Suku $\\frac{a}{x^{2}}$ dianggap $\\frac{a}{x}$ sehingga memberi $\\ln$. Padahal pangkatnya $-2$, bukan $-1$.']], intuition: INTU_D, hints: ['Pisahkan pecahan: $\\frac{x^{2}+a}{x^{2}}=1+\\frac{a}{x^{2}}$.', 'Tulis $\\frac{a}{x^{2}}=a\\,x^{-2}$ lalu pakai aturan pangkat.', 'Periksa dengan menurunkan hasilmu.'], steps: (FT) => ['Pisahkan pecahan: $\\frac{x^{2}' + G.sgn(a) + '}{x^{2}}=1' + G.sgn(a) + 'x^{-2}$.', 'Integralkan: $F(x)=' + FT + '$.'], dom: [0.4, 2.4] });
    }
    if (w === 4) { // (sqrt x + 1)^2 = x + 2 sqrt x + 1  atau (sqrt x + a)^2
      const a = r.int(1, 3), F = add(div(xp(2), 2), mul(q(4 * a, 3), pow(X, q(3, 2))), mul(a * a, X));
      return G.anti(r, { F, f: pow(add(sqrt(X), a), 2), mode: 'indef', mist: [[add(div(xp(2), 2), mul(a * a, X)), 'Suku tengah $2a\\sqrt{x}$ terlupa saat menjabarkan: $(\\sqrt{x}+a)^{2}\\ne x+a^{2}$.'], [div(pow(add(sqrt(X), a), 3), 3), 'Aturan pangkat langsung pada $(\\sqrt{x}+' + a + ')$ tanpa memperhitungkan turunan isinya, $\\frac{1}{2\\sqrt{x}}$, yang bukan konstanta.'], [add(div(xp(2), 2), mul(2 * a, pow(X, q(3, 2))), mul(a * a, X)), 'Suku $' + (2 * a) + '\\sqrt{x}$ diintegralkan menjadi $' + (2 * a) + 'x^{3/2}$ tanpa dibagi pangkat baru ($\\frac32$).']], intuition: INTU_D, hints: ['Jabarkan kuadratnya: $(\\sqrt{x}+a)^{2}=x+2a\\sqrt{x}+a^{2}$.', 'Tulis $\\sqrt{x}=x^{1/2}$ lalu pakai aturan pangkat pada tiap suku.', 'Periksa dengan menurunkan hasilmu.'], steps: (FT) => ['Jabarkan: $(\\sqrt{x}+' + a + ')^{2}=x+' + (2 * a) + '\\sqrt{x}+' + (a * a) + '$.', 'Integralkan suku demi suku: $F(x)=' + FT + '$.'], dom: [0.4, 2.4] });
    }
    // (1 + 1/x)^2 = 1 + 2/x + 1/x^2
    const a = r.int(1, 3), F = sub(add(X, mul(2 * a, ln(abs(X)))), div(a * a, X));
    return G.anti(r, { F, f: pow(add(1, div(a, X)), 2), mode: 'indef', mist: [[add(X, mul(2 * a, ln(abs(X))), div(a * a, X)), 'Tanda minus hilang pada $\\int a^{2}x^{-2}dx=-a^{2}x^{-1}$.'], [add(X, mul(2 * a, ln(abs(X)))), 'Suku $\\frac{' + (a * a) + '}{x^{2}}$ terlupa.'], [add(X, mul(2 * a, ln(abs(X))), mul(a * a, ln(abs(X)))), 'Suku $\\frac{' + (a * a) + '}{x^{2}}$ dianggap $\\frac{' + (a * a) + '}{x}$ sehingga diberi $\\ln$.']], intuition: INTU_D, hints: ['Jabarkan kuadratnya dulu: $\\left(1+\\frac{a}{x}\\right)^{2}=1+\\frac{2a}{x}+\\frac{a^{2}}{x^{2}}$.', 'Suku $\\frac{1}{x}$ memberi $\\ln|x|$, suku $\\frac{1}{x^{2}}=x^{-2}$ memakai aturan pangkat.', 'Periksa dengan menurunkan hasilmu.'], steps: (FT) => ['Jabarkan: $\\left(1+\\frac{' + a + '}{x}\\right)^{2}=1+\\frac{' + (2 * a) + '}{x}+\\frac{' + (a * a) + '}{x^{2}}$.', 'Integralkan: $F(x)=' + FT + '$.'], dom: [0.4, 2.4] });
  };
  G.SUK = SUK; G.sukuSteps = sukuSteps;
  KC.register({
    id: 'int-dasar', group: 'integral', title: 'Antiturunan dan integral tak tentu', blurb: 'Aturan pangkat, fungsi dasar, dan konstanta $C$',
    materi: {
      ringkas: 'Antiturunan dari $f$ adalah fungsi $F$ dengan $F\'=f$. Karena konstanta hilang saat diturunkan, antiturunan tidak tunggal: semuanya berbentuk $F(x)+C$, dan itulah integral tak tentu $\\int f(x)\\,dx$. Integral bersifat linear, sehingga dikerjakan suku demi suku. Hasil kali dan hasil bagi harus dijabarkan lebih dulu; tidak ada aturan "integral hasil kali = hasil kali integral".',
      rumus: ['$\\int x^{n}dx=\\dfrac{x^{n+1}}{n+1}+C\\quad(n\\ne-1)$', '$\\int\\dfrac{1}{x}dx=\\ln|x|+C,\\quad\\int e^{x}dx=e^{x}+C,\\quad\\int a^{x}dx=\\dfrac{a^{x}}{\\ln a}+C$', '$\\int\\sin x\\,dx=-\\cos x+C,\\quad\\int\\cos x\\,dx=\\sin x+C,\\quad\\int\\sec^{2}x\\,dx=\\tan x+C$', '$\\int\\big(af(x)+bg(x)\\big)dx=a\\int f\\,dx+b\\int g\\,dx$'],
      salah: ['Menaikkan pangkat tetapi lupa membagi dengan pangkat baru.', 'Membagi dengan pangkat lama, bukan pangkat baru.', 'Menurunkan padahal diminta mengintegralkan.', 'Lupa tanda minus pada $\\int\\sin x\\,dx=-\\cos x$.', 'Memakai aturan pangkat pada $e^{x}$ atau pada $\\frac{1}{x}$ (yang memberi $\\ln|x|$).', 'Menganggap $\\int fg\\,dx=\\int f\\,dx\\cdot\\int g\\,dx$.', 'Lupa konstanta integrasi $+C$.'],
    },
    gen(r, level) { return level === 1 ? dL1(r) : level === 2 ? dL2(r) : dL3(r); },
  });
})();

;
