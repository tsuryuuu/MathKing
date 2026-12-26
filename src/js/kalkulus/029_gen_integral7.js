/* gen_integral7.js */
/* gen_integral7.js: int-rasional (integral fungsi rasional: pecahan parsial, pembagian polinom, faktor berulang dan kuadrat). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G;
  const { X, add, mul, pow, sub, div, ln, abs, atan, sqrt } = A;
  const q = (n, d = 1) => new Q(n, d);
  const x2 = () => pow(X, 2);
  const T = (e) => KC.T(G.tidy(e));
  const lf = (a) => (a === 0 ? X : add(X, -a)); // x - a
  const L = (a) => ln(abs(lf(a))); // ln|x - a|
  const lt = (a) => (a === 0 ? 'x' : a > 0 ? 'x-' + a : 'x+' + -a); // teks x - a
  const fac = (a) => (a === 0 ? 'x' : '(' + lt(a) + ')'); // teks faktor
  const ABC = ['A', 'B', 'C'];
  const pmul = (p, s) => { const o = Array(p.length + s.length - 1).fill(0); p.forEach((u, i) => s.forEach((v, j) => { o[i + j] += u * v; })); return o; };
  const padd = (p, s) => { const n = Math.max(p.length, s.length), o = Array(n).fill(0); for (let i = 0; i < n; i++) o[i] = (p[i] || 0) + (s[i] || 0); return o; };
  const pscale = (p, k) => p.map((v) => v * k);
  const peval = (p, x) => p.reduceRight((acc, c) => acc * x + c, 0);
  const pder = (p) => p.slice(1).map((c, i) => c * (i + 1));
  const pAST = (p) => G.tidy(add(...p.map((c, i) => mul(c, pow(X, i)))));
  const pT = (p) => KC.T(pAST(p));
  const lin = (a) => [-a, 1]; // polinom x - a
  const prodLin = (rts, skip) => rts.reduce((acc, a, j) => (j === skip ? acc : pmul(acc, lin(a))), [1]);
  const sgnT = (n) => (n < 0 ? '-' : '+') + (Math.abs(n) === 1 ? '' : Math.abs(n));
  const frT = (n, d) => (d === 1 ? String(n) : '\\frac{' + n + '}{' + d + '}');
  const pn = (v) => (v < 0 ? '(' + v + ')' : String(v)); // bilangan negatif diberi kurung
  const cf = (k) => (k === 1 ? '' : k === -1 ? '-' : String(k)); // koefisien di depan suku
  const cx = (k) => cf(k) + 'x';
  const hf = (z) => G.qx(q(z, 2)); // z/2 sebagai TeX
  const coefT = (nn, dd) => { const v = q(nn, dd); if (v.n === 1 && v.d === 1) return ''; if (v.n === -1 && v.d === 1) return '-'; return G.qx(v); }; // koefisien depan: 1 -> kosong, -1 -> minus
  const ax = (c) => (c === 1 ? 'x' : '\\frac{x}{' + c + '}'); // x/c
  const sq = (a) => fac(a) + '^{2}'; // kuadrat faktor: (x-2)^{2} atau x^{2}
  const hint3 = (a, b, c) => [a, b, c || 'Periksa hasilmu dengan menurunkannya: harus kembali ke integran.'];
  const sdiff = (a, b) => '(' + a + (b === 0 ? '' : b < 0 ? '+' + -b : '-' + b) + ')'; // nilai faktor (x - b) di x = a

  const INTU = 'Menjumlahkan pecahan menggabungkan penyebut: $\\frac{2}{x-1}+\\frac{3}{x+2}=\\frac{5x+1}{(x-1)(x+2)}$. Pecahan parsial membalik proses itu: satu pecahan yang rumit dipecah menjadi pecahan-pecahan sederhana, dan tiap suku $\\frac{A}{x-a}$ langsung diintegralkan menjadi $A\\ln|x-a|$. Faktor berulang $(x-a)^{2}$ memberi suku $-\\frac{B}{x-a}$, sedangkan faktor kuadrat yang tidak bisa difaktorkan memberi $\\ln$ dan $\\arctan$.';

  const bOver = (rts) => Math.max(1, Math.max(...rts) + 1); // batas bawah di kanan semua akar
  const defOver = (rts) => { const b = bOver(rts); return [[b, b + 1], [b, b + 2], [b + 1, b + 3], [b, b + 3]]; };
  const domOver = (rts) => { const m = Math.max(...rts); return [m + 0.4, m + 2.4]; };

  // ---- inti: jumlah pecahan parsial dengan faktor linear berbeda (+ bagian konstanta c0)
  function pf(r, o) {
    const pr = o.rts.map((a, i) => [a, o.cs[i]]).sort((u, v) => (u[0] === 0 ? -1e9 : u[0]) - (v[0] === 0 ? -1e9 : v[0]));
    const rts = pr.map((u) => u[0]), cs = pr.map((u) => u[1]), c0 = o.c0 || 0, n = rts.length;
    const Dp = prodLin(rts, -1);
    let R = [0]; rts.forEach((a, i) => { R = padd(R, pscale(prodLin(rts, i), cs[i])); });
    const Np = padd(R, pscale(Dp, c0));
    const Dn = mul(...rts.map(lf)), DT = KC.T(Dn);
    const f = mul(pAST(Np), pow(Dn, -1));
    const core = (cc) => add(...rts.map((a, i) => mul(cc[i], L(a))));
    const b0 = c0 ? mul(c0, X) : 0;
    const F = add(b0, core(cs));
    const mist = [];
    if (n === 2 && cs[0] !== cs[1]) mist.push([add(b0, core([cs[1], cs[0]])), 'Koefisien tertukar. $A$ dicari dengan menutup faktor $' + fac(rts[0]) + '$, sehingga $A$ adalah koefisien $\\ln|' + lt(rts[0]) + '|$ dan $B$ milik $\\ln|' + lt(rts[1]) + '|$.']);
    if (n === 3 && !(cs[0] === cs[1] && cs[1] === cs[2])) mist.push([add(b0, core([cs[1], cs[2], cs[0]])), 'Koefisien tertukar. Tiap koefisien dicari dengan menutup satu faktor, dan ia menempel pada faktor yang sama.']);
    if (cs.some((c) => Math.abs(c) !== 1)) mist.push([add(b0, core(cs.map(() => 1))), 'Koefisien $A,B$ terlupa. Suku $\\frac{A}{x-a}$ diintegralkan menjadi $A\\ln|x-a|$, bukan $\\ln|x-a|$.']);
    mist.push([add(b0, mul(Np.length === 1 ? Np[0] : 1, ln(abs(pAST(Dp))))), 'Penyebut utuh dijadikan argumen $\\ln$. Itu hanya benar bila pembilang adalah turunan penyebut ($D\'=' + pT(pder(Dp)) + '$). Di sini pembilangnya lain, jadi pecah dulu menjadi pecahan parsial.']);
    mist.push([add(b0, ...rts.map((a, i) => mul(-cs[i], pow(lf(a), -1)))), 'Itu antiturunan dari $\\frac{A}{(x-a)^{2}}$ (aturan pangkat). Untuk $\\frac{A}{x-a}$ hasilnya $A\\ln|x-a|$.']);
    if (n === 2) mist.push([add(b0, core(cs.map((c) => -c))), 'Tanda terbalik saat memakai cara tutup: nilai faktor lain di $x=a$ adalah $(a-b)$, bukan $(b-a)$.']);
    if (n === 2) mist.push([add(b0, core([cs[0], -cs[1]])), 'Tanda koefisien kedua keliru. Hitung ulang $B=\\frac{R(b)}{b-a}$ dengan hati-hati.']);
    const letters = ABC.slice(0, n);
    const terms = letters.map((s, i) => '\\frac{' + s + '}{' + lt(rts[i]) + '}').join('+');
    const RT = pT(R);
    return {
      f, F, mist, dom: domOver(rts), defb: o.noDef ? undefined : defOver(rts), intuition: INTU, rts, cs,
      hints: hint3(
        (c0 ? 'Pembilang dan penyebut sama-sama berderajat 2, jadi bagi dulu: $\\frac{N}{D}=' + c0 + '+\\frac{R}{D}$. ' : '') + 'Penyebut sudah terfaktor atas faktor-faktor linear yang berbeda, sehingga ' + (c0 ? 'sisanya' : 'pecahannya') + ' ditulis sebagai $' + terms + '$.',
        'Cara tutup: untuk $A$, substitusikan $x=' + rts[0] + '$ (akar faktor $' + fac(rts[0]) + '$) ke pembilang' + (c0 ? ' sisa' : '') + ', lalu bagi dengan nilai faktor-faktor lainnya di $x=' + rts[0] + '$.',
        'Tiap suku $\\frac{A}{x-a}$ diintegralkan menjadi $A\\ln|x-a|$' + (c0 ? ', dan konstanta $' + c0 + '$ menjadi $' + cx(c0) + '$.' : '.')),
      steps: (FT) => {
        const s = [];
        if (c0) s.push('Derajat pembilang sama dengan derajat penyebut, jadi bagi dulu: $\\frac{N}{D}=' + c0 + '+\\frac{R}{D}$ dengan sisa $R=N' + (c0 > 0 ? '-' : '+') + (Math.abs(c0) === 1 ? '' : Math.abs(c0)) + 'D=' + RT + '$.');
        s.push('Penyebut sudah terfaktor atas faktor linear yang berbeda. Tulis ' + (c0 ? 'sisanya' : 'pecahannya') + ': $\\frac{' + RT + '}{' + DT + '}=' + terms + '$.');
        rts.forEach((a, i) => {
          const others = rts.filter((_, j) => j !== i), den = others.map((b) => sdiff(a, b)).join(''), dv = others.reduce((acc, b) => acc * (a - b), 1);
          s.push('Cara tutup untuk $' + letters[i] + '$: tutup faktor $' + fac(a) + '$, substitusikan $x=' + a + '$ ke sisanya. $' + letters[i] + '=\\frac{' + peval(R, a) + '}{' + den + '}=\\frac{' + peval(R, a) + '}{' + dv + '}=' + cs[i] + '$.');
        });
        s.push('Integralkan tiap suku dengan $\\int\\frac{dx}{x-a}=\\ln|x-a|$' + (c0 ? ' dan $\\int ' + pn(c0) + '\\,dx=' + cx(c0) + '$' : '') + ': $F(x)=' + FT + '$.');
        return s;
      },
    };
  }

  const pickRoots = (r, k, lo, hi) => { const pool = []; for (let v = lo; v <= hi; v++) pool.push(v); return r.sample(pool, k); };
  const nzs = (r, m) => { let v = 0; while (v === 0) v = r.int(-m, m); return v; };

  const TT = {
    pf1(r) { // dua faktor linear berbeda, pecahan sejati
      for (let t = 0; t < 40; t++) {
        const rts = pickRoots(r, 2, -3, 3), cs = [nzs(r, 3), nzs(r, 3)];
        const s = pf(r, { rts, cs });
        const Np = (() => { let R = [0]; rts.forEach((a, i) => { R = padd(R, pscale(prodLin(rts, i), cs[i])); }); return R; })();
        if (Np.every((c) => Math.abs(c) <= 9)) return s;
      }
      return pf(r, { rts: [1, 2], cs: [1, 2] });
    },
    pf2(r) { // dua faktor linear, koefisien lebih besar
      for (let t = 0; t < 40; t++) {
        const rts = pickRoots(r, 2, -4, 4), cs = [nzs(r, 5), nzs(r, 5)];
        let R = [0]; rts.forEach((a, i) => { R = padd(R, pscale(prodLin(rts, i), cs[i])); });
        if (R.every((c) => Math.abs(c) <= 16)) return pf(r, { rts, cs });
      }
      return pf(r, { rts: [0, 2], cs: [3, -2] });
    },
    pf3(r) { // tiga faktor linear berbeda
      for (let t = 0; t < 60; t++) {
        const rts = pickRoots(r, 3, -3, 3), cs = [nzs(r, 3), nzs(r, 3), nzs(r, 3)];
        let R = [0]; rts.forEach((a, i) => { R = padd(R, pscale(prodLin(rts, i), cs[i])); });
        if (R.every((c) => Math.abs(c) <= 14)) return pf(r, { rts, cs });
      }
      return pf(r, { rts: [0, 1, 2], cs: [1, -2, 3] });
    },
    longpf(r) { // pecahan tak sejati: bagian konstanta + dua pecahan parsial
      for (let t = 0; t < 60; t++) {
        const rts = pickRoots(r, 2, -3, 3), cs = [nzs(r, 3), nzs(r, 3)], c0 = r.pick([1, 1, 2, -1]);
        const Dp = prodLin(rts, -1); let R = [0]; rts.forEach((a, i) => { R = padd(R, pscale(prodLin(rts, i), cs[i])); });
        const Np = padd(R, pscale(Dp, c0));
        if (Np.every((c) => Math.abs(c) <= 14)) return pf(r, { rts, cs, c0 });
      }
      return pf(r, { rts: [1, 2], cs: [1, 2], c0: 1 });
    },
    x2a2(r) { // c / (x^2 - a^2)
      const a = r.pick([1, 2, 3, 4]), c = r.pick([1, 1, 2, 3, 4]), den = sub(x2(), a * a);
      const sx = add(X, a), sm = lf(a), cc = q(c, 2 * a);
      const lg = (u, v) => ln(abs(div(u, v)));
      const mist = [
        [mul(q(c, a), lg(sm, sx)), 'Koefisiennya $\\frac{c}{2a}$ (bukan $\\frac{c}{a}$): dari $\\frac{1}{x^2-a^2}=\\frac{1}{2a}\\left(\\frac{1}{x-a}-\\frac{1}{x+a}\\right)$.'],
        [mul(cc, lg(sx, sm)), 'Pembilang dan penyebut di dalam $\\ln$ tertukar, sehingga tandanya terbalik: yang benar $\\ln\\left|\\frac{x-a}{x+a}\\right|$.'],
        [mul(cc, ln(abs(den))), 'Penyebut utuh dijadikan argumen $\\ln$. Itu hanya benar bila pembilang adalah $D\'=2x$. Di sini pembilangnya konstanta, jadi pecah dulu.'],
        [mul(q(c, a), atan(div(X, a))), 'Rumus $\\arctan$ hanya untuk $x^2+a^2$ (jumlah kuadrat). Di sini selisih kuadrat, jadi faktorkan dan pakai pecahan parsial.'],
        [mul(cc, add(L(a), L(-a))), 'Dua suku $\\ln$ dijumlahkan, padahal pecahan parsialnya $\\frac{1}{x-a}$ dikurangi $\\frac{1}{x+a}$.'],
      ];
      return {
        f: mul(c, pow(den, -1)), F: mul(cc, lg(sm, sx)), mist, dom: [a + 0.4, a + 2.4], defb: defOver([a]), intuition: INTU,
        hints: hint3('Faktorkan penyebut: $x^{2}-' + a * a + '=(x-' + a + ')(x+' + a + ')$, lalu tulis $\\frac{' + c + '}{(x-' + a + ')(x+' + a + ')}=\\frac{A}{x-' + a + '}+\\frac{B}{x+' + a + '}$.', 'Cara tutup: $A=\\frac{' + c + '}{' + a + '+' + a + '}=' + frT(c, 2 * a) + '$ dan $B=\\frac{' + c + '}{-' + a + '-' + a + '}=-' + frT(c, 2 * a) + '$.', 'Integralkan: $A\\ln|x-' + a + '|+B\\ln|x+' + a + '|$, lalu gabungkan dengan sifat $\\ln u-\\ln v=\\ln\\frac uv$.'),
        steps: (FT) => ['Faktorkan: $x^{2}-' + a * a + '=(x-' + a + ')(x+' + a + ')$. Pecahannya $\\frac{' + c + '}{(x-' + a + ')(x+' + a + ')}=\\frac{A}{x-' + a + '}+\\frac{B}{x+' + a + '}$.', 'Cara tutup: $A=\\frac{' + c + '}{(' + a + '+' + a + ')}=' + frT(c, 2 * a) + '$ dan $B=\\frac{' + c + '}{(-' + a + '-' + a + ')}=-' + frT(c, 2 * a) + '$.', 'Integralkan: $' + frT(c, 2 * a) + '\\ln|x-' + a + '|-' + frT(c, 2 * a) + '\\ln|x+' + a + '|$, gabungkan dengan $\\ln u-\\ln v=\\ln\\frac uv$: $F(x)=' + FT + '$.'],
      };
    },
    lnder(r) { // m(x+h)/(x^2+2hx+c0) -> (m/2) ln(x^2+2hx+c0)
      const h = r.pick([1, 2, 3]), m = r.pick([1, 2, 3, 4]), c0 = r.pick([h * h + 1, h * h + 4, h * h + 9, 2 * h * h + 1, 10, 13]);
      const den = add(x2(), mul(2 * h, X), c0), Dt = KC.T(den), dd = '2x+' + 2 * h;
      const num = G.tidy(mul(m, add(X, h))), NT = KC.T(num), nm = cf(m) + '(x+' + h + ')';
      const co = hf(m), co1 = m === 2 ? '' : co; // koefisien m/2 (bila bernilai 1 tidak ditulis)
      return {
        f: mul(num, pow(den, -1)), F: mul(q(m, 2), ln(den)), dom: [0.4, 2.4], intuition: INTU,
        mist: [
          [mul(m, ln(den)), 'Faktor $\\frac12$ terlupa: pembilang $' + nm + '=' + co1 + '(' + dd + ')$, jadi hasilnya $' + co1 + '\\ln D$, bukan $' + cf(m) + '\\ln D$.'],
          [mul(q(1, 2), ln(den)), 'Konstanta $' + m + '$ pada pembilang tidak boleh dihilangkan: koefisien yang benar adalah $' + co + '$.'],
          [mul(q(m, 2), ln(abs(add(X, h)))), 'Argumen $\\ln$ harus seluruh penyebut $D=' + Dt + '$, bukan hanya $x+' + h + '$.'],
          [mul(q(m, 4), ln(den)), 'Faktor $\\frac12$ dipakai dua kali. Koefisien yang benar adalah $' + co + '$.'],
          [mul(q(m, 2), pow(den, -1)), 'Itu bukan antiturunan. Pembilang adalah kelipatan turunan penyebut, jadi hasilnya $\\ln$ dari penyebut, bukan kebalikannya.'],
        ],
        hints: hint3('Turunkan penyebut: $D=' + Dt + '$ memberi $D\'=' + dd + '$.', m === 2 ? 'Pembilang $' + NT + '$ sama persis dengan $D\'$.' : 'Pembilang $' + NT + '$ sama dengan $' + co + '(' + dd + ')$, kelipatan dari $D\'$.', 'Bentuk $\\int\\frac{D\'}{D}dx=\\ln|D|$. Penyebut selalu positif untuk $x>0$.'),
        steps: (FT) => ['Turunan penyebut: $D=' + Dt + '$, $D\'=' + dd + '=2(x+' + h + ')$.', m === 2 ? 'Pembilang $' + NT + '$ sama persis dengan $D\'$, jadi integralnya berbentuk $\\int\\frac{D\'}{D}dx$.' : 'Pembilang $' + NT + '=' + co + '\\cdot D\'$, jadi integralnya berbentuk $' + co + '\\int\\frac{D\'}{D}dx$.', 'Karena $\\int\\frac{D\'}{D}dx=\\ln|D|$ dan $D>0$: $F(x)=' + FT + '$.'],
      };
    },
    quad(r) { // (px+q)/(x^2+c^2)
      const c = r.pick([1, 2, 3]), p = r.pick([1, 2, 3, 4]), qq = r.pick([1, 2, 3, 4, 5, 6]), den = add(x2(), c * c);
      const num = G.tidy(add(mul(p, X), qq)), NT = KC.T(num), Dt = KC.T(den), px = cf(p) + 'x';
      const ph = hf(p), ph1 = p === 2 ? '' : ph, kq = coefT(qq, c), arg = ax(c);
      const F = add(mul(q(p, 2), ln(den)), mul(q(qq, c), atan(div(X, c))));
      return {
        f: mul(num, pow(den, -1)), F, dom: [0.4, 2.4], intuition: INTU,
        defb: [[0, c], [-c, c], [0, mul(c, sqrt(3))]],
        mist: [
          [add(mul(p, ln(den)), mul(q(qq, c), atan(div(X, c)))), 'Faktor $\\frac12$ terlupa: $\\int\\frac{2x}{x^{2}+c^{2}}dx=\\ln(x^{2}+c^{2})$, jadi $\\int\\frac{px}{x^{2}+c^{2}}dx=\\frac p2\\ln(x^{2}+c^{2})$.'],
          [add(mul(q(p, 2), ln(den)), mul(qq, atan(div(X, c)))), 'Faktor $\\frac1c$ pada $\\arctan$ terlupa: $\\int\\frac{dx}{x^{2}+c^{2}}=\\frac1c\\arctan\\frac xc$.'],
          [add(mul(q(p, 2), ln(den)), mul(q(qq, c * c), atan(div(X, c)))), 'Faktor yang benar $\\frac1c$, bukan $\\frac1{c^{2}}$.'],
          [mul(q(p, 2), ln(den)), 'Suku $\\frac{q}{x^{2}+c^{2}}$ terlupa. Pisahkan pembilang: suku konstanta ini menghasilkan $\\arctan$.'],
          [mul(q(qq, c), atan(div(X, c))), 'Suku $\\frac{px}{x^{2}+c^{2}}$ terlupa. Suku ini menghasilkan $\\ln$.'],
          [add(mul(q(p, 2), ln(den)), mul(q(-qq, c), atan(div(X, c)))), 'Tanda suku $\\arctan$ keliru: $\\frac{d}{dx}\\arctan\\frac xc=\\frac{c}{x^{2}+c^{2}}$ bertanda positif.'],
          [add(mul(q(p, 2), ln(den)), mul(q(qq, 2 * c), ln(den))), 'Suku $\\frac{q}{x^{2}+c^{2}}$ bukan turunan penyebut (konstanta, bukan $2x$), jadi hasilnya $\\arctan$, bukan $\\ln$.'],
        ],
        hints: hint3('Pisahkan pembilang: $\\frac{' + NT + '}{' + Dt + '}=\\frac{' + px + '}{' + Dt + '}+\\frac{' + qq + '}{' + Dt + '}$.', 'Suku pertama: $2x$ adalah turunan penyebut, jadi $\\frac{' + px + '}{' + Dt + '}$ menghasilkan $' + ph1 + '\\ln(' + Dt + ')$.', 'Suku kedua memakai $\\int\\frac{dx}{x^{2}+c^{2}}=\\frac1c\\arctan\\frac xc$ dengan $c=' + c + '$.'),
        steps: (FT) => [
          'Pisahkan pembilang: $\\frac{' + NT + '}{' + Dt + '}=\\frac{' + px + '}{' + Dt + '}+\\frac{' + qq + '}{' + Dt + '}$.',
          'Suku pertama: ' + (p === 2 ? '' : '$' + px + '=' + ph1 + '(2x)$ dan ') + '$2x$ adalah turunan penyebut, jadi $\\int\\frac{' + px + '}{' + Dt + '}dx=' + ph1 + '\\ln(' + Dt + ')$ (penyebut selalu positif).',
          'Suku kedua: $\\int\\frac{' + qq + '}{' + Dt + '}dx=' + (c === 1 ? cf(qq) + '\\arctan x' : qq + '\\cdot\\frac{1}{' + c + '}\\arctan\\frac{x}{' + c + '}=' + kq + '\\arctan' + arg) + '$.',
          'Jumlahkan: $F(x)=' + FT + '$.'],
      };
    },
    long1(r) { // (px+q)/(x-a) -> p + (q+pa)/(x-a)
      for (let t = 0; t < 30; t++) {
        const a = nzs(r, 3), p = nzs(r, 4), qq = nzs(r, 6), rem = qq + p * a;
        if (rem === 0) continue;
        const num = G.tidy(add(mul(p, X), qq)), Dt = KC.T(lf(a));
        return {
          f: mul(num, pow(lf(a), -1)), F: add(mul(p, X), mul(rem, L(a))), dom: domOver([a]), defb: defOver([a]), intuition: INTU,
          mist: [
            [add(mul(p, X), mul(qq, L(a))), 'Sisa pembagian keliru: $\\frac{' + KC.T(num) + '}{' + Dt + '}=' + p + '+\\frac{' + rem + '}{' + Dt + '}$, sisanya $' + rem + '$ (bukan $' + qq + '$). Ingat menambah $' + pn(p) + '\\cdot' + pn(a) + '$.'],
            [add(mul(p, X), mul(qq - p * a, L(a))), 'Tanda perkalian $p\\cdot a$ keliru saat mencari sisa: sisanya $q+pa$, bukan $q-pa$.'],
            [mul(num, L(a)), 'Pembilang berisi $x$ sehingga tidak boleh dikeluarkan dari integral seperti konstanta.'],
            [mul(rem, L(a)), 'Bagian konstanta $' + p + '$ hasil pembagian terlupa: suku $' + p + '\\,dx$ menghasilkan $' + cx(p) + '$.'],
            [mul(p, L(a)), 'Pecahan tak sejati tidak langsung menjadi $\\ln$. Bagi dulu: ada suku konstanta dan sisa $\\frac{' + rem + '}{' + Dt + '}$.'],
          ],
          hints: hint3('Derajat pembilang sama dengan penyebut, jadi bagi dulu: tulis $' + KC.T(num) + '=' + cf(p) + '(' + lt(a) + ')+\\text{sisa}$.', 'Sisa $=' + qq + '+' + pn(a) + '\\cdot' + pn(p) + '=' + rem + '$, jadi $\\frac{' + KC.T(num) + '}{' + Dt + '}=' + p + '+\\frac{' + rem + '}{' + Dt + '}$.', 'Integralkan: $\\int ' + pn(p) + '\\,dx=' + cx(p) + '$ dan $\\int\\frac{' + rem + '}{' + Dt + '}dx=' + rem + '\\ln|' + lt(a) + '|$.'),
          steps: (FT) => ['Derajat pembilang sama dengan penyebut, jadi bagi dulu. $' + KC.T(num) + '=' + cf(p) + '(' + lt(a) + ')+' + pn(rem) + '$, sehingga $\\frac{' + KC.T(num) + '}{' + Dt + '}=' + p + '+\\frac{' + rem + '}{' + Dt + '}$.', 'Integralkan tiap suku: $\\int ' + pn(p) + '\\,dx=' + cx(p) + '$ dan $\\int\\frac{' + rem + '}{' + Dt + '}dx=' + rem + '\\ln|' + lt(a) + '|$.', 'Jadi $F(x)=' + FT + '$.'],
        };
      }
      return TT.pf1(r);
    },
    long2(r) { // (x^2+bx+c)/(x-a) -> x + (a+b) + (a^2+ab+c)/(x-a)
      for (let t = 0; t < 40; t++) {
        const a = nzs(r, 3), b = r.int(-3, 3), c = r.int(-4, 5), rem = a * a + a * b + c;
        if (rem === 0 || a + b === 0) continue;
        const num = G.tidy(add(x2(), mul(b, X), c)), Dt = KC.T(lf(a)), qc = a + b;
        return {
          f: mul(num, pow(lf(a), -1)), F: add(mul(q(1, 2), x2()), mul(qc, X), mul(rem, L(a))), dom: domOver([a]), defb: defOver([a]), intuition: INTU,
          mist: [
            [add(mul(qc, X), mul(rem, L(a))), 'Suku $x$ dari hasil bagi terlupa: hasil bagi $x' + sgnT(qc) + (Math.abs(qc) === 1 ? '1' : '') + '$ memberi $\\frac{x^{2}}{2}' + (qc < 0 ? '-' : '+') + cx(Math.abs(qc)) + '$.'],
            [add(mul(q(1, 2), x2()), mul(b - a, X), mul(rem, L(a))), 'Hasil bagi keliru: koefisien konstanta hasil bagi adalah $a+b=' + qc + '$, bukan $b-a$.'],
            [add(mul(q(1, 2), x2()), mul(qc, X), mul(c, L(a))), 'Sisa pembagian keliru: sisa $=a^{2}+ab+c=' + rem + '$, bukan $c$.'],
            [add(mul(q(1, 2), x2()), mul(qc, X)), 'Sisa $\\frac{' + rem + '}{' + Dt + '}$ terlupa; ia memberi suku $\\ln$.'],
            [add(mul(q(1, 2), x2()), mul(qc, X), mul(rem, L(-a))), 'Argumen $\\ln$ harus faktor penyebut $x-' + (a < 0 ? '(' + a + ')' : a) + '$, bukan $x+' + (a < 0 ? '(' + a + ')' : a) + '$.'],
          ],
          hints: hint3('Derajat pembilang (2) lebih besar dari penyebut (1): lakukan pembagian polinom.', '$' + KC.T(num) + '=(' + lt(a) + ')(x' + sgnT(qc) + (Math.abs(qc) === 1 ? '1' : '') + ')+' + (rem < 0 ? '(' + rem + ')' : rem) + '$, jadi hasil bagi $x' + sgnT(qc) + (Math.abs(qc) === 1 ? '1' : '') + '$ dan sisa $' + rem + '$.', 'Integralkan hasil bagi dengan aturan pangkat dan sisanya menjadi $' + rem + '\\ln|' + lt(a) + '|$.'),
          steps: (FT) => ['Lakukan pembagian polinom: $\\frac{' + KC.T(num) + '}{' + Dt + '}=x' + sgnT(qc) + (Math.abs(qc) === 1 ? '1' : '') + '+\\frac{' + rem + '}{' + Dt + '}$ (periksa sisa: $a^{2}+ab+c=' + rem + '$).', 'Integralkan hasil bagi: $\\int\\left(x' + sgnT(qc) + (Math.abs(qc) === 1 ? '1' : '') + '\\right)dx=\\frac{x^{2}}{2}' + (qc < 0 ? '-' : '+') + (Math.abs(qc) === 1 ? '' : Math.abs(qc)) + 'x$ dan sisanya menjadi $' + rem + '\\ln|' + lt(a) + '|$.', 'Jadi $F(x)=' + FT + '$.'],
        };
      }
      return TT.pf1(r);
    },
    rep2(r) { // (Ax + B - aA)/(x-a)^2 = A/(x-a) + B/(x-a)^2
      for (let t = 0; t < 40; t++) {
        const a = r.pick([0, 1, 2, 3, -1, -2, -3]), A1 = nzs(r, 3), B1 = nzs(r, 4);
        const Np = [B1 - a * A1, A1], num = pAST(Np), den = pow(lf(a), 2), Dt = KC.T(den);
        if (Np.every((c) => Math.abs(c) <= 14)) return {
          f: mul(num, pow(den, -1)), F: add(mul(A1, L(a)), mul(-B1, pow(lf(a), -1))), dom: domOver([a]), defb: defOver([a]), intuition: INTU,
          mist: [
            [mul(A1 + B1, L(a)), 'Suku $\\frac{B}{(x-a)^{2}}$ bukan $\\frac{B}{x-a}$: pangkat $-2$ memakai aturan pangkat, bukan $\\ln$.'],
            [add(mul(A1, L(a)), mul(B1, pow(lf(a), -1))), 'Tanda minus hilang: $\\int(x-a)^{-2}dx=-\\frac{1}{x-a}$.'],
            [add(mul(A1, L(a)), mul(-B1, pow(lf(a), -2))), 'Pangkat tidak dinaikkan. Aturan pangkat: $\\int u^{-2}du=\\frac{u^{-1}}{-1}$, bukan $u^{-2}$ lagi.'],
            [mul(-B1, pow(lf(a), -1)), 'Suku $\\frac{A}{x-a}$ terlupa; ia memberi $A\\ln|x-a|$.'],
            [add(mul(A1, L(a)), mul(-B1, pow(add(lf(a), 0), -1)), mul(B1, L(a))), 'Suku $\\frac{B}{(x-a)^{2}}$ diintegralkan dua kali (sebagai $\\ln$ dan sebagai pangkat). Cukup aturan pangkat.'],
          ],
          hints: hint3('Faktor $' + sq(a) + '$ berulang, jadi pecahan parsialnya punya dua suku: $\\frac{A}{' + lt(a) + '}+\\frac{B}{' + sq(a) + '}$.', 'Kalikan dengan $' + sq(a) + '$: $' + KC.T(num) + '=A' + fac(a) + '+B$. Substitusi $x=' + a + '$ memberi $B$; koefisien $x$ memberi $A$.', 'Integralkan: $\\int\\frac{A}{x-a}dx=A\\ln|x-a|$ dan $\\int\\frac{B}{(x-a)^{2}}dx=-\\frac{B}{x-a}$.'),
          steps: (FT) => ['Penyebut $' + sq(a) + '$ berulang, jadi $\\frac{' + KC.T(num) + '}{' + Dt + '}=\\frac{A}{' + lt(a) + '}+\\frac{B}{' + sq(a) + '}$.', 'Kalikan dengan penyebut: $' + KC.T(num) + '=A' + fac(a) + '+B$. Substitusi $x=' + a + '$: $B=' + peval(Np, a) + '$. Koefisien $x$: $A=' + A1 + '$.', 'Integralkan: $\\int\\frac{' + A1 + '}{' + lt(a) + '}dx=' + cf(A1) + '\\ln|' + lt(a) + '|$ dan $\\int\\frac{' + B1 + '}{' + sq(a) + '}dx=-\\frac{' + B1 + '}{' + lt(a) + '}$ (aturan pangkat).', 'Jadi $F(x)=' + FT + '$.'],
        };
      }
      return TT.pf1(r);
    },
    rep3(r) { // N/((x-a)^2 (x-b)) = A/(x-a) + B/(x-a)^2 + C/(x-b)
      for (let t = 0; t < 80; t++) {
        const [a, b] = pickRoots(r, 2, -3, 3), A1 = nzs(r, 3), B1 = nzs(r, 3), C1 = nzs(r, 3);
        const Np = padd(padd(pscale(pmul(lin(a), lin(b)), A1), pscale(lin(b), B1)), pscale(pmul(lin(a), lin(a)), C1));
        if (!Np.every((c) => Math.abs(c) <= 14)) continue;
        const den = mul(pow(lf(a), 2), lf(b)), Dt = KC.T(den), num = pAST(Np), ra = lt(a), rb = lt(b);
        const F = add(mul(A1, L(a)), mul(-B1, pow(lf(a), -1)), mul(C1, L(b)));
        return {
          f: mul(num, pow(den, -1)), F, dom: domOver([a, b]), defb: defOver([a, b]), intuition: INTU,
          mist: [
            [add(mul(A1 + B1, L(a)), mul(C1, L(b))), 'Suku $\\frac{B}{(x-a)^{2}}$ diintegralkan sebagai $\\ln$. Pangkat $-2$ memakai aturan pangkat: $-\\frac{B}{x-a}$.'],
            [add(mul(A1, L(a)), mul(B1, pow(lf(a), -1)), mul(C1, L(b))), 'Tanda minus hilang: $\\int(x-a)^{-2}dx=-\\frac{1}{x-a}$.'],
            [add(mul(A1, L(a)), mul(-B1, pow(lf(a), -1)), mul(-C1, L(b))), 'Tanda $C$ keliru. Hitung ulang $C=\\frac{N(' + b + ')}{' + sdiff(b, a) + '^{2}}$.'],
            [add(mul(A1, L(a)), mul(C1, L(b))), 'Suku $\\frac{B}{(x-a)^{2}}$ terlupa. Faktor berulang selalu memberi dua suku.'],
            [add(mul(-A1, L(a)), mul(-B1, pow(lf(a), -1)), mul(C1, L(b))), 'Tanda $A$ keliru. Cari $A$ dari koefisien $x^{2}$: $A+C$ sama dengan koefisien $x^{2}$ pembilang.'],
          ],
          hints: hint3('Faktor $' + sq(a) + '$ berulang dan $' + fac(b) + '$ tunggal: $\\frac{N}{D}=\\frac{A}{' + ra + '}+\\frac{B}{' + sq(a) + '}+\\frac{C}{' + rb + '}$.', 'Cara tutup: $B=\\frac{N(' + a + ')}{' + sdiff(a, b) + '}$ dan $C=\\frac{N(' + b + ')}{' + sdiff(b, a) + '^{2}}$. Lalu $A=$ koefisien $x^{2}$ pembilang dikurangi $C$.', 'Integralkan: $A\\ln|' + ra + '|-\\frac{B}{' + ra + '}+C\\ln|' + rb + '|$.'),
          steps: (FT) => ['Faktor $' + sq(a) + '$ berulang, faktor $' + fac(b) + '$ tunggal: $\\frac{' + KC.T(num) + '}{' + Dt + '}=\\frac{A}{' + ra + '}+\\frac{B}{' + sq(a) + '}+\\frac{C}{' + rb + '}$.', 'Cara tutup untuk $B$: tutup $' + sq(a) + '$, substitusi $x=' + a + '$: $B=\\frac{' + peval(Np, a) + '}{' + sdiff(a, b) + '}=' + B1 + '$.', 'Cara tutup untuk $C$: tutup $' + fac(b) + '$, substitusi $x=' + b + '$: $C=\\frac{' + peval(Np, b) + '}{' + sdiff(b, a) + '^{2}}=' + C1 + '$.', 'Koefisien $x^{2}$ pembilang adalah $A+C=' + Np[2] + '$, jadi $A=' + A1 + '$.', 'Integralkan: $\\int\\frac{A}{x-a}=A\\ln|x-a|$, $\\int\\frac{B}{(x-a)^{2}}=-\\frac{B}{x-a}$. Jadi $F(x)=' + FT + '$.'],
        };
      }
      return TT.pf3(r);
    },
    mixed(r) { // A/(x-a) + (Bx+C)/(x^2+c^2)
      for (let t = 0; t < 80; t++) {
        const a = r.pick([-2, -1, 0, 1, 2]), c = r.pick([1, 1, 2]), A1 = nzs(r, 3), B1 = nzs(r, 2), tt = nzs(r, 2), C1 = c * tt;
        const Np = padd(pscale([c * c, 0, 1], A1), pmul([C1, B1], lin(a)));
        if (!Np.every((z) => Math.abs(z) <= 14) || Np.every((z) => z === 0)) continue;
        const qd = add(x2(), c * c), Qt = KC.T(qd), den = mul(lf(a), qd), Dt = KC.T(den), num = pAST(Np), ra = lt(a);
        const F = add(mul(A1, L(a)), mul(q(B1, 2), ln(qd)), mul(tt, atan(div(X, c))));
        const out = {
          f: mul(num, pow(den, -1)), F, dom: [Math.max(a, 0) + 0.4, Math.max(a, 0) + 2.4], intuition: INTU,
          defb: a < 0 ? [[0, c], [0, mul(c, sqrt(3))]] : undefined,
          mist: [
            [add(mul(A1, L(a)), mul(B1, ln(qd)), mul(tt, atan(div(X, c)))), 'Faktor $\\frac12$ terlupa: $\\int\\frac{Bx}{x^{2}+c^{2}}dx=\\frac B2\\ln(x^{2}+c^{2})$.'],
            [add(mul(A1, L(a)), mul(q(B1, 2), ln(qd)), mul(C1, atan(div(X, c)))), 'Faktor $\\frac1c$ pada $\\arctan$ terlupa: $\\frac Cc\\arctan\\frac xc$.'],
            [add(mul(A1, L(a)), mul(tt, atan(div(X, c)))), 'Suku $\\frac{Bx}{x^{2}+c^{2}}$ terlupa. Bagian $\\frac{Bx+C}{x^{2}+c^{2}}$ memberi $\\ln$ dan $\\arctan$.'],
            [ln(abs(den)), 'Penyebut utuh dijadikan argumen $\\ln$. Pembilang bukan turunan penyebut, jadi pecah dulu menjadi pecahan parsial.'],
            [add(mul(A1, L(a)), mul(q(B1, 2), ln(qd)), mul(q(C1, c * c), atan(div(X, c)))), 'Faktor yang benar $\\frac1c$, bukan $\\frac1{c^{2}}$, pada suku $\\arctan$.'],
            [add(mul(-A1, L(a)), mul(q(B1, 2), ln(qd)), mul(tt, atan(div(X, c)))), 'Koefisien $A$ keliru: $A=\\frac{N(' + a + ')}{' + pn(a) + '^{2}+' + c * c + '}$.'],
          ],
          hints: hint3('Faktor $' + Qt + '$ tidak punya akar real, jadi pecahan parsialnya $\\frac{A}{' + ra + '}+\\frac{Bx+C}{' + Qt + '}$.', 'Kalikan dengan penyebut: $N=A(' + Qt + ')+(Bx+C)' + fac(a) + '$. Substitusi $x=' + a + '$ untuk $A$, lalu samakan koefisien $x^{2}$ dan konstanta untuk $B$ dan $C$.', 'Integralkan: $A\\ln|' + ra + '|+\\frac B2\\ln(' + Qt + ')+\\frac Cc\\arctan\\frac xc$ dengan $c=' + c + '$.'),
          steps: (FT) => ['Faktor $' + Qt + '$ tidak punya akar real. Bentuk pecahan parsial: $\\frac{' + KC.T(num) + '}{' + Dt + '}=\\frac{A}{' + ra + '}+\\frac{Bx+C}{' + Qt + '}$.', 'Kalikan dengan penyebut: $' + KC.T(num) + '=A(' + Qt + ')+(Bx+C)' + fac(a) + '$.', 'Substitusi $x=' + a + '$: $' + peval(Np, a) + '=A(' + (a * a + c * c) + ')$, jadi $A=' + A1 + '$.', 'Samakan koefisien $x^{2}$: $A+B=' + Np[2] + '$, jadi $B=' + B1 + '$. Samakan konstanta: $' + cf(c * c) + 'A' + (a === 0 ? '' : (a > 0 ? '-' : '+') + cf(Math.abs(a)) + 'C') + '=' + Np[0] + '$, jadi $C=' + C1 + '$.', 'Integralkan: $\\int\\frac{A}{x-a}=A\\ln|x-a|$ dan $\\int\\frac{Bx+C}{x^{2}+c^{2}}=\\frac B2\\ln(x^{2}+c^{2})+\\frac Cc\\arctan\\frac xc$. Jadi $F(x)=' + FT + '$.'],
        };
        return out;
      }
      return TT.pf3(r);
    },
    csq(r) { // (px+q)/(x^2+2mx+m^2+n^2): ln dan arctan setelah melengkapkan kuadrat
      for (let t = 0; t < 60; t++) {
        const n = r.pick([1, 2, 3]), m = r.pick([1, 2, 3, -1, -2, -3]), p = r.pick([1, 2, 3, 4]), k = nzs(r, 4), qq = k + p * m;
        if (Math.abs(qq) > 12) continue;
        const den = add(x2(), mul(2 * m, X), m * m + n * n), Dt = KC.T(den), num = pAST([qq, p]), NT = KC.T(num), u = add(X, m), lm = lt(-m);
        const F = add(mul(q(p, 2), ln(den)), mul(q(k, n), atan(div(u, n))));
        const dd = '2x' + (m > 0 ? '+' + 2 * m : String(2 * m));
        const ph = hf(p), ph1 = p === 2 ? '' : ph, kc = coefT(k, n), arg = n === 1 ? '(' + lm + ')' : '\\frac{' + lm + '}{' + n + '}';
        return {
          f: mul(num, pow(den, -1)), F, dom: [0.4, 2.4], intuition: INTU,
          defb: [[-m, add(-m, n)], [add(-m, -n), add(-m, n)], [-m, add(-m, mul(n, sqrt(3)))]],
          mist: [
            [add(mul(q(p, 2), ln(den)), mul(q(k, n), atan(div(X, n)))), 'Pergeseran $u=' + lm + '$ pada $\\arctan$ diabaikan. Setelah melengkapkan kuadrat, argumen $\\arctan$ adalah $' + arg + '$.'],
            [add(mul(p, ln(den)), mul(q(k, n), atan(div(u, n)))), 'Faktor $\\frac12$ terlupa: bagian $\\frac p2(' + dd + ')$ memberi $\\frac p2\\ln D$.'],
            [add(mul(q(p, 2), ln(den)), mul(k, atan(div(u, n)))), 'Faktor $\\frac1n=\\frac1{' + n + '}$ dari rumus $\\arctan$ terlupa.'],
            [add(mul(q(p, 2), ln(den)), mul(q(qq, n), atan(div(u, n)))), 'Sisa pembilang setelah memisahkan kelipatan turunan penyebut adalah $q-pm=' + k + '$ (bukan $q=' + qq + '$).'],
            [add(mul(q(p, 2), ln(den)), mul(q(k, n), atan(div(sub(X, m), n)))), 'Tanda pergeseran terbalik: $(' + lm + ')^{2}$ memberi $u=' + lm + '$.'],
            [add(mul(q(p, 2), ln(den)), mul(q(k, 2 * n), ln(den))), 'Sisa pembilang berupa konstanta, bukan turunan penyebut, jadi hasilnya $\\arctan$, bukan $\\ln$.'],
          ],
          hints: hint3('Lengkapkan kuadrat: $' + Dt + '=(' + lm + ')^{2}+' + n * n + '$. Turunan penyebut $D\'=' + dd + '$.', 'Tulis pembilang sebagai kelipatan $D\'$ ditambah sisa: $' + NT + '=' + ph1 + '(' + dd + ')+' + pn(k) + '$.', 'Bagian pertama menjadi $' + ph1 + '\\ln D$ dan bagian kedua $' + kc + '\\arctan' + arg + '$.'),
          steps: (FT) => ['Lengkapkan kuadrat: $D=' + Dt + '=(' + lm + ')^{2}+' + n * n + '$, dan $D\'=' + dd + '$.', 'Pisahkan pembilang: $' + NT + '=' + ph1 + '(' + dd + ')+' + pn(k) + '$ (periksa: sisa $=q-pm=' + qq + '-' + pn(p * m) + '=' + k + '$).', 'Bagian pertama: $' + ph1 + '\\int\\frac{D\'}{D}dx=' + ph1 + '\\ln(' + Dt + ')$ (penyebut selalu positif).', 'Bagian kedua memakai $\\int\\frac{du}{u^{2}+n^{2}}=\\frac1n\\arctan\\frac un$ dengan $u=' + lm + '$, $n=' + n + '$: $\\int\\frac{' + k + '}{(' + lm + ')^{2}+' + n * n + '}dx=' + kc + '\\arctan' + arg + '$.', 'Jumlahkan: $F(x)=' + FT + '$.'],
        };
      }
      return TT.quad(r);
    },
  };

  const go = (r, s, def) => G.anti(r, { F: s.F, f: s.f, mist: s.mist, mode: def ? 'def' : 'indef', lnNorm: true, bound: def ? r.pick(s.defb).map((b) => A.S(A.C(b))) : undefined, dom: s.dom, intuition: s.intuition, hints: s.hints, steps: s.steps });
  const pickGo = (r, ks, pDef) => {
    const s = TT[r.pick(ks)](r);
    if (s.defb && r.chance(pDef)) {
      for (let t = 0; t < 14; t++) { try { const p = go(r, s, true); if (Math.abs(p.typed.value) > 1e-9) return p; } catch (e) { /* coba batas lain */ } }
    }
    return go(r, s, false);
  };

  KC.register({
    id: 'int-rasional', group: 'integral', title: 'Integral fungsi rasional', blurb: 'Pecahan parsial: faktor linear, faktor berulang, faktor kuadrat, dan pembagian polinom',
    materi: {
      ringkas: 'Fungsi rasional adalah pecahan polinom $\\frac{N(x)}{D(x)}$. Bila derajat $N$ sama atau lebih besar dari derajat $D$, bagi dulu sampai sisanya berderajat lebih kecil. Lalu faktorkan penyebut dan pecah menjadi pecahan parsial: faktor linear $(x-a)$ memberi $\\frac{A}{x-a}$, faktor berulang $(x-a)^{2}$ memberi $\\frac{A}{x-a}+\\frac{B}{(x-a)^{2}}$, dan faktor kuadrat tanpa akar real memberi $\\frac{Bx+C}{x^{2}+c^{2}}$. Tiap pecahan parsial punya rumus integral sendiri: $\\ln$, pangkat negatif, atau campuran $\\ln$ dan $\\arctan$.',
      rumus: ['$\\int\\frac{dx}{x-a}=\\ln|x-a|+C,\\quad\\int\\frac{dx}{(x-a)^{2}}=-\\frac{1}{x-a}+C$', '$\\int\\frac{dx}{x^{2}-a^{2}}=\\frac{1}{2a}\\ln\\left|\\frac{x-a}{x+a}\\right|+C$', '$\\int\\frac{px+q}{x^{2}+c^{2}}dx=\\frac p2\\ln(x^{2}+c^{2})+\\frac qc\\arctan\\frac xc+C$', 'Cara tutup: untuk faktor tunggal $(x-a)$, $A=\\left.\\dfrac{N(x)}{D(x)/(x-a)}\\right|_{x=a}$', 'Sifat $\\ln$ untuk merapikan nilai tentu: $\\ln\\frac ab=\\ln a-\\ln b$, $\\ln a^{k}=k\\ln a$'],
      salah: ['Menjadikan seluruh penyebut argumen $\\ln$ padahal pembilang bukan turunan penyebut.', 'Menukar koefisien $A$ dan $B$; koefisien menempel pada faktor yang ditutup saat mencarinya.', 'Mengintegralkan $\\frac{1}{(x-a)^{2}}$ sebagai $\\ln|x-a|$; yang benar $-\\frac{1}{x-a}$.', 'Lupa membagi dulu pada pecahan tak sejati, sehingga suku polinomnya hilang.', 'Lupa $\\frac12$ pada $\\ln(x^{2}+c^{2})$ atau lupa $\\frac1c$ pada $\\arctan\\frac xc$.', 'Pada integral tentu: salah merapikan $\\ln$ (mis. $\\ln 4=2\\ln2$ dan $\\ln\\frac32=\\ln3-\\ln2$) atau lupa mengurangkan nilai di batas bawah.'],
    },
    gen(r, level) {
      if (level === 1) return pickGo(r, ['pf1', 'pf1', 'pf1', 'x2a2', 'lnder'], 0.3);
      if (level === 2) return pickGo(r, ['pf2', 'quad', 'quad', 'long1', 'long2', 'rep2'], 0.3);
      return pickGo(r, ['pf3', 'pf3', 'rep3', 'mixed', 'mixed', 'csq', 'csq', 'longpf', 'longpf'], 0.45);
    },
  });
})();

;
