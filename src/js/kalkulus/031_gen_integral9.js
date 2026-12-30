/* gen_integral9.js */
/* gen_integral9.js: int-tfk (Teorema Dasar Kalkulus bagian 1: turunan dari integral). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, N = KC.num, G = KC.G;
  const { X, S, subst } = A, Tv = A.T, T = KC.T;
  const { add, mul, pow, neg, sub, div, sqrt } = A;
  const q = (n, d = 1) => new Q(n, d), C = A.C, E = (a) => A.exp(a);
  const D = (n) => A.D(n, 'x'), ev = (n) => A.compile(n, ['x']);
  const inT = (fx) => subst(fx, 'x', Tv);                 // integran sebagai fungsi t
  const at = (fx, g) => S(subst(fx, 'x', g));             // f(g)
  const paren = (n) => (n.k === 'add' ? '(' + T(n) + ')' : T(n));
  const wrap = (s) => (/^-|\+|-/.test(s) ? '\\left(' + s + '\\right)' : s);
  const fmt = (x, d = 6) => KC.fmt(x, d);
  const PI = A.PI;

  // ---- kumpulan integran. A: antiturunan elementer ada. B: tidak ada (jawabannya tetap rapi lewat TDK).
  // cs: titik uji "rapi" untuk soal bernilai di satu titik (null = tanpa soal titik); trig: argumen bukan bilangan bulat
  const poolA = (r) => r.pick([
    () => { const a = r.pick([1, 2, 3]), b = r.int(-4, 4), c = r.int(-3, 5); return { fx: G.poly([c, b, a]), anti: G.poly([0, c, q(b, 2), q(a, 3)]), cs: [1, 2, 3] }; },
    () => { const a = r.pick([1, 2, 3]); return { fx: A.sin(mul(a, X)), anti: mul(q(-1, a), A.cos(mul(a, X))), cs: [div(PI, 2 * a), div(PI, 6 * a)], trig: true }; },
    () => { const a = r.pick([1, 2, 3]); return { fx: A.cos(mul(a, X)), anti: mul(q(1, a), A.sin(mul(a, X))), cs: [div(PI, 3 * a), div(PI, 6 * a)], trig: true }; },
    () => { const a = r.pick([1, 2, 3, -1, -2]); return { fx: E(mul(a, X)), anti: mul(q(1, a), E(mul(a, X))), cs: [1, 2] }; },
    () => ({ fx: mul(X, E(pow(X, 2))), anti: mul(q(1, 2), E(pow(X, 2))), cs: [1, 2] }),
    () => ({ fx: div(1, add(1, pow(X, 2))), anti: A.atan(X), cs: [1, 2, 3] }),
    () => ({ fx: sqrt(X), anti: mul(q(2, 3), pow(X, q(3, 2))), pos: true, cs: [1, 4, 9] }),
    () => ({ fx: div(1, X), anti: A.ln(X), pos: true, cs: [1, 2, 3] }),
  ])();
  const poolB = (r) => r.pick([
    () => ({ fx: sqrt(add(1, pow(X, 2))), cs: [1, 2] }),
    () => ({ fx: E(pow(X, 2)), cs: [1, 2] }),
    () => ({ fx: A.sin(pow(X, 2)), cs: null }),
    () => ({ fx: A.cos(pow(X, 2)), cs: null }),
    () => ({ fx: A.ln(add(1, pow(X, 2))), cs: [1, 2] }),
    () => ({ fx: div(1, sqrt(add(1, pow(X, 4)))), cs: [1] }),
    () => ({ fx: sqrt(add(1, pow(X, 3))), pos: true, cs: [1, 2] }),
    () => ({ fx: E(neg(pow(X, 2))), cs: [1, 2] }),
    () => ({ fx: div(1, add(1, pow(X, 4))), cs: [1, 2] }),
    () => ({ fx: div(X, add(1, pow(X, 3))), pos: true, cs: [1, 2] }),
    () => ({ fx: A.atan(pow(X, 2)), cs: [1] }),
    () => ({ fx: sqrt(add(2, A.sin(X))), cs: null }),
  ])();
  const poolAny = (r) => (r.chance(0.5) ? poolA(r) : poolB(r));
  const loConst = (r, fo) => (fo.pos ? r.pick([1, 2]) : r.pick([-1, 0, 1, 2]));
  // batas variabel g(x): cs = titik uji rapi (null = tanpa soal titik), dom = daerah x
  const GL = [
    { g: mul(2, X), cs: [1, 2] }, { g: mul(3, X), cs: [1] }, { g: pow(X, 2), cs: [1, 2] }, { g: pow(X, 3), cs: [1] },
    { g: sqrt(X), cs: [1, 4] }, { g: div(1, X), cs: [1, 2] }, { g: E(X), cs: null }, { g: A.sin(X), cs: null, dom: [0.3, 1.2] },
  ];

  // verifikasi independen: bangun F(x) numerik (tanh-sinh), turunkan numerik, bandingkan dengan jawaban eksak
  const vFTC = (fx, lo, hi, ans, dom, pts) => {
    const ff = ev(fx), lf = ev(C(lo)), hf = ev(C(hi)), af = ev(ans);
    const F = (x) => N.integrate(ff, lf(x), hf(x));
    let worst = 0, n = 0, last = null;
    for (const x of (pts || []).concat(G.pts(dom, 4))) {
      const nu = N.diff(F, x, 1e-3), got = af(x);
      if (!Number.isFinite(nu) || !Number.isFinite(got)) continue;
      n++; const e = Math.abs(nu - got) / Math.max(1, Math.abs(got)); if (e > worst) worst = e; last = [x, nu, got];
    }
    if (!last) return { ok: false, detail: 'tidak ada titik uji yang valid' };
    const ok = n >= 3 && worst < 1e-5;
    return { ok, detail: 'Mesin menghitung $F(x)$ secara numerik (kuadratur tanh-sinh) lalu menurunkannya dengan beda hingga: di $x=' + fmt(last[0], 3) + '$ hasilnya ' + fmt(last[1], 5) + ' dan rumus eksak memberi ' + fmt(last[2], 5) + '; selisih relatif terbesar ' + worst.toExponential(1) + (ok ? ' ✓' : ' ✗') };
  };

  // ---------------------------------------------------------------- pembangun soal turunan dari integral
  // o: {fx, lo, hi, anti?, dom?, mode:'fx'|'pt', c?, style:'F'|'d', intuition, hints:[3]}
  function tfkBuild(r, o) {
    const fx = o.fx, lo = C(o.lo), hi = C(o.hi), dom = o.dom || [0.4, 2.4];
    const f = (g) => at(fx, g), fp = (g) => at(D(fx), g);
    const lop = S(D(lo)), hip = S(D(hi)), vHi = A.dep(hi, 'x'), vLo = A.dep(lo, 'x');
    const simple = hi.k === 'var' && hi.name === 'x' && !vLo;
    const ans = S(add(mul(f(hi), hip), neg(mul(f(lo), lop))));
    if (/\\sqrt\{[^{}]*\}\\sqrt\{/.test(T(ans))) throw new Error('bentuk akar ganda kurang rapi');
    const gh = T(hi), gl = T(lo), dh = T(hip), dl = T(lop);
    const M = [];
    if (vHi && !vLo) {
      M.push([f(hi), 'Aturan rantainya terlupa. Batas atasnya $' + gh + '$, bukan $x$, jadi $f(' + gh + ')$ masih harus dikali turunan batas atas, $' + dh + '$.']);
      M.push([mul(f(X), hip), 'Integran dievaluasi di $x$, padahal batas atasnya $' + gh + '$. Ganti $t$ dengan batas atas itu: $f(' + gh + ')$, bukan $f(x)$.']);
      M.push([mul(fp(hi), hip), 'Yang kamu turunkan adalah integrannya. Teorema Dasar Kalkulus justru berkata: turunan sebuah integral adalah integrannya sendiri (dievaluasi di batas atas), tanpa menurunkan apa pun.']);
      M.push([sub(f(hi), f(lo)), 'Kamu mengurangkan $f$ di batas bawah, seolah memakai $F(b)-F(a)$ pada $f$. Yang diminta turunan dari integral, dan batas bawah konstan tidak menyumbang apa-apa.']);
      M.push([f(lo), 'Kamu mensubstitusi batas bawah $t=' + gl + '$. Yang menentukan laju perubahan adalah tepi yang bergerak, yaitu batas atas.']);
      const wd = T(S(sub(hi, lo)));
      M.push([mul(f(hi), sub(hi, lo)), 'Kamu memperlakukan luas sebagai tinggi kali lebar, $f(' + gh + ')\\cdot ' + (/[+-]/.test(wd.replace(/^-/, '')) ? '(' + wd + ')' : wd) + '$. Laju pertambahan luas tidak sama dengan tinggi kali lebar; ia sama dengan tinggi di tepi yang bergerak' + (simple ? '.' : ', dikali laju tepi itu bergeser.')]);
      if (o.anti) M.push([sub(at(o.anti, hi), at(o.anti, lo)), 'Itu rumus $F(x)$ sendiri (hasil mengintegralkan), bukan turunannya. Soal meminta $F\'(x)$, dan untuk itu kamu tidak perlu mengintegralkan sama sekali.']);
    } else if (vLo && !vHi) {
      M.push([mul(f(lo), lop), 'Tanda minus terlupa. Batas bawah yang memuat $x$ berarti $\\int_{' + gl + '}^{' + gh + '}=-\\int_{' + gh + '}^{' + gl + '}$, sehingga turunannya diberi tanda minus.']);
      M.push([neg(f(lo)), 'Aturan rantainya terlupa. Batas bawahnya $' + gl + '$, jadi $-f(' + gl + ')$ masih harus dikali turunan batas bawah, $' + dl + '$.']);
      M.push([mul(neg(f(X)), lop), 'Integran dievaluasi di $x$, padahal batas bawahnya $' + gl + '$. Ganti $t$ dengan batas bawah itu: $f(' + gl + ')$, bukan $f(x)$.']);
      M.push([mul(neg(fp(lo)), lop), 'Yang kamu turunkan adalah integrannya. Teorema Dasar Kalkulus berkata turunan integral adalah integrannya sendiri (dievaluasi di batas yang bergerak).']);
      M.push([sub(f(hi), f(lo)), 'Kamu menghitung $f(' + gh + ')-f(' + gl + ')$ seolah memakai $F(b)-F(a)$ pada $f$. Batas atas konstan tidak menyumbang, dan tanda serta aturan rantai batas bawah terlupa.']);
      M.push([f(hi), 'Kamu mensubstitusi batas atas konstan $t=' + gh + '$. Yang menentukan laju perubahan adalah tepi yang bergerak, yaitu batas bawah (berlawanan arah, jadi bertanda minus).']);
      if (o.anti) M.push([sub(at(o.anti, hi), at(o.anti, lo)), 'Itu rumus $F(x)$ sendiri (hasil mengintegralkan), bukan turunannya. Soal meminta $F\'(x)$, dan untuk itu kamu tidak perlu mengintegralkan sama sekali.']);
    } else {
      M.push([add(mul(f(hi), hip), mul(f(lo), lop)), 'Tanda batas bawah keliru. Batas bawah selalu mengurangi: $\\frac{d}{dx}\\int_{g}^{h}f=f(h)h\'-f(g)g\'$, bukan ditambah.']);
      M.push([sub(f(hi), f(lo)), 'Aturan rantai terlupa di kedua batas. Tiap batas bergerak dengan lajunya sendiri: $h\'(x)=' + dh + '$ dan $g\'(x)=' + dl + '$.']);
      M.push([mul(f(hi), hip), 'Hanya batas atas yang dihitung. Batas bawah $' + gl + '$ juga memuat $x$, jadi masih ada suku $-f(' + gl + ')\\cdot g\'(x)$.']);
      M.push([sub(mul(f(lo), lop), mul(f(hi), hip)), 'Urutannya terbalik: yang benar atas dikurangi bawah, $f(h)h\'-f(g)g\'$.']);
      M.push([sub(mul(f(hi), hip), f(lo)), 'Aturan rantai terlupa di batas bawah: $f(' + gl + ')$ masih harus dikali $g\'(x)=' + dl + '$.']);
      M.push([sub(f(hi), mul(f(lo), lop)), 'Aturan rantai terlupa di batas atas: $f(' + gh + ')$ masih harus dikali $h\'(x)=' + dh + '$.']);
    }
    const same = (a, b) => G.numEq(a, b, dom);
    const make = (asPt, c) => {
      const cA = asPt ? C(c) : null;
      const dv = asPt ? S(subst(ans, 'x', cA)) : null, val = asPt ? A.constVal(dv) : null;
      if (asPt && (!Number.isFinite(val) || T(dv).length > 28 || Math.abs(val) > 600)) throw new Error('nilai di titik terlalu rumit');
      const out = [];
      for (const [ast, why] of M) {
        let w; try { w = S(asPt ? subst(ast, 'x', cA) : ast); if (asPt && !Number.isFinite(A.constVal(w))) continue; } catch (e) { continue; }
        if (asPt && T(w).length > 40) continue;
        const bad = asPt ? KC.close(A.constVal(w), val, 1e-7, 1e-9) : same(w, ans);
        const dup = out.some((z) => (asPt ? KC.close(A.constVal(z.ast), A.constVal(w), 1e-7, 1e-9) : same(z.ast, w)));
        if (!bad && !dup) out.push({ ast: w, why });
      }
      const lenA = T(asPt ? dv : ans).length, short = out.filter((w) => T(w.ast).length <= Math.max(60, 2.2 * lenA));
      return { out: short.length >= 3 ? short : out, dv, val, cA };
    };
    let usePt = o.mode === 'pt' && o.c !== undefined, B = null;
    if (usePt) { try { B = make(true, o.c); } catch (e) { B = null; } if (!B || B.out.length < 3) { usePt = false; B = null; } }
    if (!usePt) B = make(false);
    if (B.out.length < 3) throw new Error('pengecoh kurang');
    const fxT = T(ans), integ = '\\int_{' + gl + '}^{' + gh + '} ' + paren(inT(fx)) + '\\,dt';
    const cT = usePt ? T(B.cA) : '';
    const stem = usePt
      ? (o.style === 'F' ? 'Diketahui $F(x)=' + integ + '$. Hitung $F\'(' + cT + ')$.' : 'Hitung $\\left.\\dfrac{d}{dx}' + integ + '\\right|_{x=' + cT + '}$.')
      : (o.style === 'F' ? 'Diketahui $F(x)=' + integ + '$. Tentukan $F\'(x)$.' : 'Tentukan $\\dfrac{d}{dx}' + integ + '$.');
    const shape = vHi && vLo ? 'Kedua batas memuat $x$: batas bawah $g(x)=' + gl + '$ dan batas atas $h(x)=' + gh + '$.'
      : vHi ? (simple ? 'Batas atasnya $x$ sendiri dan batas bawahnya konstanta $' + gl + '$.' : 'Batas atasnya fungsi $g(x)=' + gh + '$ dan batas bawahnya konstanta $' + gl + '$.')
        : (lo.k === 'var' ? 'Batas bawahnya $x$ sendiri dan batas atasnya konstanta $' + gh + '$.' : 'Batas bawahnya fungsi $g(x)=' + gl + '$ dan batas atasnya konstanta $' + gh + '$.');
    const rule = simple ? 'Teorema Dasar Kalkulus bagian 1: $\\frac{d}{dx}\\int_{a}^{x}f(t)\\,dt=f(x)$.'
      : vHi && !vLo ? 'Teorema Dasar Kalkulus plus aturan rantai: $\\frac{d}{dx}\\int_{a}^{g(x)}f(t)\\,dt=f(g(x))\\cdot g\'(x)$.'
        : !vHi ? 'Tukar dulu batas-batasnya (memberi tanda minus): $\\int_{g(x)}^{b}f\\,dt=-\\int_{b}^{g(x)}f\\,dt$. Lalu pakai aturan rantai: $F\'(x)=-f(g(x))\\cdot g\'(x)$.'
          : 'Pecah di titik tetap $c$: $\\int_{g}^{h}f\\,dt=\\int_{c}^{h}f\\,dt-\\int_{c}^{g}f\\,dt$. Tiap bagian diturunkan dengan aturan rantai: $F\'(x)=f(h(x))\\,h\'(x)-f(g(x))\\,g\'(x)$.';
    const piece = simple ? 'Integrannya $f(t)=' + paren(inT(fx)) + '$, jadi cukup ganti $t$ dengan $x$: $f(x)=' + T(ans) + '$.'
      : vHi && vLo ? 'Hitung bagian-bagiannya: $f(h(x))=' + T(f(hi)) + '$ dan $h\'(x)=' + dh + '$; $f(g(x))=' + T(f(lo)) + '$ dan $g\'(x)=' + dl + '$.'
        : vHi ? 'Hitung bagian-bagiannya: $f(g(x))=' + T(f(hi)) + '$ dan $g\'(x)=' + dh + '$.'
          : 'Hitung bagian-bagiannya: $f(g(x))=' + T(f(lo)) + '$ dan $g\'(x)=' + dl + '$.';
    const steps = ['Kenali bentuknya. ' + shape + ' Integrannya $f(t)=' + paren(inT(fx)) + '$.', rule, piece];
    if (!simple) steps.push('Gabungkan: $F\'(x)=' + T(ans) + '$.');
    const okFx = { ast: ans, ok: true, why: 'Benar. ' + rule + ' Hasilnya $F\'(x)=' + T(ans) + '$.' };
    let options, typed, v0 = [];
    if (usePt) {
      steps.push('Substitusikan $x=' + cT + '$ ke $F\'(x)=' + fxT + '$: $F\'(' + cT + ')=' + T(B.dv) + '$.');
      options = [{ ast: B.dv, ok: true, why: 'Benar. $F\'(x)=' + fxT + '$ (' + (simple ? 'Teorema Dasar Kalkulus' : 'Teorema Dasar Kalkulus dan aturan rantai') + '), lalu $x=' + cT + '$ memberi $' + T(B.dv) + '$.' }].concat(r.shuffle(B.out).slice(0, 4));
      typed = { kind: 'number', value: B.val }; v0 = [A.constVal(B.cA)];
    } else {
      options = [okFx].concat(r.shuffle(B.out).slice(0, 4));
      typed = { kind: 'expr', ast: ans, vars: ['x'], domain: dom };
    }
    return { stem, vars: ['x'], options, typed, intuition: o.intuition, steps, hints: o.hints, verify: () => vFTC(fx, lo, hi, ans, dom, v0) };
  }

  const IN1 = 'Bayangkan $F(x)$ sebagai luas daerah di bawah kurva $f$ dari titik tetap $a$ sampai tepi kanan yang bergerak di $x$. Geser tepi kanan sedikit saja, sejauh $dx$: luas bertambah sekitar (tinggi di tepi itu) $\\times\\, dx$, yaitu $f(x)\\,dx$. Jadi laju bertambahnya luas, $F\'(x)$, tepat sama dengan tinggi kurva di tepi kanan, $f(x)$. Mengintegralkan lalu menurunkan saling menghapus.';
  const IN2 = 'Sama seperti luas yang menggelembung, tetapi sekarang tepi kanannya bergerak dengan kecepatannya sendiri. Laju pertambahan luas = (tinggi di tepi kanan) $\\times$ (laju tepi itu bergeser). Itulah aturan rantai: $f(g(x))\\cdot g\'(x)$. Tepi kiri yang bergerak mengurangi luas, makanya membawa tanda minus.';
  const mkHints = (r, fo, kind) => kind === 'simple'
    ? ['Kamu tidak perlu mengintegralkan. Ingat apa yang dikatakan Teorema Dasar Kalkulus tentang turunan dari $\\int_{a}^{x}f(t)\\,dt$.', 'Turunan itu sama dengan integrannya, tetapi dengan $t$ diganti oleh batas atas.', 'Batas bawah (konstanta) tidak berpengaruh pada turunan.']
    : ['Ini turunan dari sebuah integral, jadi pikirkan Teorema Dasar Kalkulus lebih dulu, bukan mengintegralkan.', 'Ganti $t$ di integran dengan batas yang memuat $x$, lalu ingat: batas itu bergerak, jadi ada faktor lain dari aturan rantai.', 'Periksa juga posisi batas: batas atas diberi tanda $+$, batas bawah yang memuat $x$ diberi tanda $-$.'];

  const TT = {
    tfk1(r) {
      const fo = r.chance(0.6) ? poolA(r) : poolB(r), a = loConst(r, fo), usePt = fo.cs && r.chance(0.5);
      return tfkBuild(r, { fx: fo.fx, anti: fo.anti, lo: a, hi: X, c: fo.cs ? r.pick(fo.cs) : undefined, mode: usePt ? 'pt' : 'fx', style: r.chance(0.5) ? 'F' : 'd', intuition: IN1, hints: mkHints(r, fo, 'simple') });
    },
    tfk2up(r) {
      const fo = poolAny(r), gg = r.pick(GL), a = loConst(r, fo), usePt = gg.cs && fo.cs && !fo.trig && r.chance(0.4);
      return tfkBuild(r, { fx: fo.fx, anti: fo.anti, lo: a, hi: gg.g, dom: gg.dom, c: gg.cs ? r.pick(gg.cs) : undefined, mode: usePt ? 'pt' : 'fx', style: r.chance(0.5) ? 'F' : 'd', intuition: IN2, hints: mkHints(r, fo, 'chain') });
    },
    tfk2lo(r) {
      const fo = poolAny(r), same = r.chance(0.3), gg = same ? { g: X, cs: [1, 2] } : r.pick(GL), b = loConst(r, fo), usePt = gg.cs && fo.cs && !fo.trig && r.chance(0.4);
      return tfkBuild(r, { fx: fo.fx, anti: fo.anti, lo: gg.g, hi: b, dom: gg.dom, c: gg.cs ? r.pick(gg.cs) : undefined, mode: usePt ? 'pt' : 'fx', style: r.chance(0.5) ? 'F' : 'd', intuition: IN2, hints: mkHints(r, fo, 'chain') });
    },
    tfk3both(r) {
      const fo = poolAny(r), pr = r.pick([[X, pow(X, 2)], [neg(X), X], [X, mul(2, X)], [pow(X, 2), pow(X, 3)], [X, add(X, 1)], [sqrt(X), X], [mul(2, X), mul(3, X)], [neg(X), pow(X, 2)]]);
      const neg0 = pr[0].k === 'mul' && pr[0].a[0].k === 'num' && pr[0].a[0].q.n < 0;
      if (neg0 && fo.pos) throw new Error('integran tidak terdefinisi di bilangan negatif');
      return tfkBuild(r, { fx: fo.fx, anti: fo.anti, lo: pr[0], hi: pr[1], c: undefined, mode: 'fx', style: r.chance(0.5) ? 'F' : 'd', intuition: IN2, hints: mkHints(r, fo, 'chain') });
    },
    // ---- soal konsep (pilihan ganda saja)
    tfk1konsep(r) {
      const v = r.pick(['u', 'u', 's']), a = r.pick(['a', 'a', 'c']), V = r.int(1, 4);
      const I = (lo, hi) => '\\int_{' + lo + '}^{' + hi + '}f(' + v + ')\\,d' + v;
      const dd = (lo, hi) => '\\dfrac{d}{dx}' + I(lo, hi);
      let stem, ok, wr, why, steps;
      const mk = (tex, w, good) => ({ tex, ok: !!good, why: w });
      if (V === 1) {
        stem = 'Misalkan $f$ fungsi kontinu dan $' + a + '$ sebuah konstanta. Berapakah $' + dd(a, 'x') + '$?';
        ok = mk('f(x)', 'Benar. Ini Teorema Dasar Kalkulus bagian 1: turunan dari $\\int_{' + a + '}^{x}f$ terhadap batas atasnya adalah integrannya, $f(x)$.', true);
        wr = [mk('f(x)-f(' + a + ')', 'Itu bentuk yang muncul bila $f$ adalah turunan dari fungsi lain (Teorema Dasar bagian 2: $\\int_{a}^{b}F\'=F(b)-F(a)$). Di sini yang ditanya turunan dari integral, hasilnya cukup $f(x)$; konstanta $f(' + a + ')$ tidak ikut.'),
          mk('f\'(x)', 'Menurunkan dua kali dari yang seharusnya. Turunan dari integral $f$ adalah $f$ sendiri, bukan $f\'$.'),
          mk('0', 'Integral tentu dengan batas konstan memang bernilai bilangan (turunannya $0$). Tetapi batas atasnya $x$, jadi hasil integralnya berubah mengikuti $x$.'),
          mk(I(a, 'x'), 'Itu integralnya sendiri, belum diturunkan. Menurunkan integral membatalkan integralnya dan menyisakan integrannya.')];
        steps = ['Batas atas integral adalah $x$ dan batas bawah konstanta $' + a + '$.', 'Teorema Dasar Kalkulus bagian 1: $\\frac{d}{dx}\\int_{' + a + '}^{x}f(' + v + ')\\,d' + v + '=f(x)$.', 'Jadi hasilnya $f(x)$ (konstanta batas bawah tidak berpengaruh).'];
      } else if (V === 2) {
        stem = 'Misalkan $f$ fungsi kontinu dan $' + a + '$ sebuah konstanta. Berapakah $' + dd('x', a) + '$?';
        ok = mk('-f(x)', 'Benar. Menukar batas membalik tanda: $\\int_{x}^{' + a + '}f=-\\int_{' + a + '}^{x}f$, jadi turunannya $-f(x)$.', true);
        wr = [mk('f(x)', 'Tanda minus terlupa. Di sini $x$ ada di batas bawah, dan batas yang naik mengurangi luas: $\\int_{x}^{' + a + '}f=-\\int_{' + a + '}^{x}f$.'),
          mk('f(' + a + ')-f(x)', 'Itu pola $F(b)-F(a)$ dari bagian 2. Untuk turunan dari integral yang diperlukan hanya integrannya di batas yang memuat $x$, dengan tanda minus.'),
          mk('-f\'(x)', 'Tanda minusnya benar, tetapi integrannya tidak perlu diturunkan lagi: turunan dari integral $f$ adalah $f$ itu sendiri.'),
          mk('0', 'Integral dengan batas konstan bernilai bilangan (turunannya $0$), tetapi di sini salah satu batasnya $x$, jadi nilainya berubah.')];
        steps = ['Batas bawah integral memuat $x$, batas atas konstanta $' + a + '$.', 'Tukar batas: $\\int_{x}^{' + a + '}f(' + v + ')\\,d' + v + '=-\\int_{' + a + '}^{x}f(' + v + ')\\,d' + v + '$.', 'Turunkan dengan Teorema Dasar Kalkulus: $-f(x)$.'];
      } else {
        const b = a === 'a' ? 'b' : 'd';
        stem = 'Misalkan $f$ fungsi kontinu, sedangkan $' + a + '$ dan $' + b + '$ konstanta. Berapakah $' + dd(a, b) + '$?';
        ok = mk('0', 'Benar. Dengan kedua batas konstan, $\\int_{' + a + '}^{' + b + '}f$ hanyalah sebuah bilangan, dan turunan bilangan terhadap $x$ adalah $0$.', true);
        wr = [mk('f(' + b + ')-f(' + a + ')', 'Itu pola $F(b)-F(a)$ dari bagian 2 (dengan $f$ sebagai antiturunan). Soal ini menurunkan integralnya terhadap $x$, padahal $x$ tidak muncul di mana pun.'),
          mk('f(' + b + ')', 'Kamu mengevaluasi integran di batas atas, seperti pada turunan dengan batas atas $x$. Di sini batas atasnya konstanta, jadi tidak ada yang bergerak.'),
          mk('f(x)', 'Itu jawaban bila batas atasnya $x$. Di sini batas atasnya konstanta $' + b + '$.'),
          mk(I(a, b), 'Itu integralnya sendiri, belum diturunkan. Integral tentu dengan batas konstan adalah bilangan, jadi turunannya $0$.')];
        steps = ['Kedua batas, $' + a + '$ dan $' + b + '$, konstanta.', 'Maka $\\int_{' + a + '}^{' + b + '}f(' + v + ')\\,d' + v + '$ adalah satu bilangan tertentu (tidak bergantung pada $x$).', 'Turunan sebuah konstanta adalah $0$.'];
      }
      return { stem, options: [ok].concat(r.shuffle(wr)), typed: null, intuition: IN1, steps, hints: ['Lihat dulu batas-batas integralnya: batas mana yang memuat $x$, dan mana yang konstanta?', 'Ingat gambaran luas yang menggelembung: hanya tepi yang bergerak yang mengubah luas.', 'Kalau tepinya tidak bergerak, luas tidak berubah.'], verify: () => ({ ok: true, konsep: true, detail: 'Soal konsep: jawabannya dipastikan dengan Teorema Dasar Kalkulus bagian 1 (rumus baku di bagian Materi).' }) };
    },

    // ---- fungsi diberikan lewat tabel nilai (f kontinu; di antara titik data dianggap lurus)
    tfk1tabel(r) { return tabel(r, false); },
    tfk2tabel(r) { return tabel(r, true); },

    // ---- analisis F lewat F'=f dan F''=f'
    tfk3anal(r) {
      const a = r.int(-3, 2), b = a + r.int(2, Math.min(5, 5 - a)), s = r.pick([0, 0, 1, -1, 2]), kind = r.pick(['min', 'min', 'max', 'max', 'infl', 'turun']);
      const fx = G.poly([a * b, -(a + b), 1]), mid = q(a + b, 2), tx = (n) => T(C(n)), fT = T(inT(fx)), xT = T(fx);
      const facT = [a, b].map((z) => (z === 0 ? 'x' : '(' + T(S(sub(X, z))) + ')')).join('');
      const integ = '\\int_{' + s + '}^{x}(' + fT + ')\\,dt', ff = ev(fx), F = (x) => N.integrate(ff, s, x), dF = (x) => N.diff(F, x, 1e-3), d2F = (x) => N.diff2(F, x, 1e-2);
      const steps = ['Turunkan $F$ dengan Teorema Dasar Kalkulus: $F\'(x)=f(x)=' + xT + '=' + facT + '$.'];
      const hints = ['Mulailah dari $F\'(x)$: Teorema Dasar Kalkulus memberikannya tanpa perlu mengintegralkan.', 'Titik kritis $F$ adalah akar-akar $F\'(x)=0$. Faktorkan $f$.', 'Periksa tanda $F\'$ di kiri dan di kanan tiap akar (atau periksa tanda $F\'\'=f\'$).'];
      const pre = 'Misalkan $F(x)=' + integ + '$. ';
      const nr = (arr) => arr.map(([m, why]) => [m, why]);
      const det = (ok, msg) => ({ ok, detail: 'Mesin menghitung $F$ secara numerik lalu memeriksa perilakunya: ' + msg + (ok ? ' ✓' : ' ✗') });
      if (kind === 'turun') {
        const o = [{ tex: tx(a) + '<x<' + tx(b), ok: true, why: 'Benar. $F\'(x)=f(x)<0$ tepat di antara kedua akar, jadi $F$ turun pada $' + tx(a) + '<x<' + tx(b) + '$.' },
          { tex: 'x<' + tx(a) + '\\text{ atau }x>' + tx(b), why: 'Itu selang di mana $f>0$, sehingga $F$ justru naik di sana.' },
          { tex: 'x<' + T(C(mid)), why: 'Itu selang di mana $f$ (parabola) sedang turun. Yang ditanya kapan $F$ turun, yaitu ketika $F\'=f$ bernilai negatif, bukan ketika $f\'<0$.' },
          { tex: 'x>' + T(C(mid)), why: 'Itu selang di mana $f$ sedang naik. $F$ turun ketika nilai $f$ negatif, bukan ketika $f$ naik.' },
          { tex: 'x<' + tx(b), why: 'Kamu hanya memakai satu akar. $f$ negatif hanya di antara kedua akar, bukan di semua $x$ di kiri $' + tx(b) + '$.' }];
        steps.push('$F$ turun di mana $F\'(x)<0$. Parabola $f$ terbuka ke atas, jadi $f<0$ hanya di antara kedua akarnya: $' + tx(a) + '<x<' + tx(b) + '$.');
        return { stem: pre + 'Pada selang manakah $F$ turun?', options: [o[0]].concat(r.shuffle(o.slice(1))), typed: null, intuition: IN3, steps, hints, verify: () => { const ins = [a + 0.3, (a + b) / 2, b - 0.3].every((x) => dF(x) < 0), out = [a - 1, b + 1, a - 0.3, b + 0.3].every((x) => dF(x) > 0); return det(ins && out, 'turunan numerik $F\'$ negatif di dalam $(' + a + ',' + b + ')$ dan positif di luarnya'); } };
      }
      if (kind === 'infl') {
        steps.push('Titik belok: $F\'\'(x)=f\'(x)=' + T(D(fx)) + '$ bernilai $0$ di $x=' + T(C(mid)) + '$, dan tanda $F\'\'$ berganti di sana (negatif di kiri, positif di kanan).');
        return numSpec(r, { stem: pre + 'Di titik $x$ berapakah grafik $F$ berubah kecekungan (titik belok)?', ans: mid, okWhy: 'Benar. $F\'\'=f\'=' + T(D(fx)) + '$ berganti tanda di $x=' + T(C(mid)) + '$, jadi di situ $F$ berubah dari cekung ke bawah menjadi cekung ke atas.',
          mist: nr([[a, 'Di $x=' + a + '$ berlaku $F\'=f=0$: titik stasioner (ekstrem), bukan titik belok. Titik belok mensyaratkan $F\'\'=f\'=0$ dengan tanda yang berganti.'], [b, 'Di $x=' + b + '$ berlaku $F\'=f=0$: titik stasioner (ekstrem), bukan titik belok. Titik belok mensyaratkan $F\'\'=f\'=0$.'],
            [s, 'Itu batas bawah integral ($F(' + s + ')=0$). Letak titik belok ditentukan oleh $f\'=0$, bukan oleh batas bawah.'], [a + b, 'Itu jumlah kedua akar. Titik belok ada di $f\'=0$, yaitu tepat di tengah kedua akar (setengah dari jumlahnya).'], [a * b, 'Itu hasil kali kedua akar (suku konstanta $f$). Titik belok ada di $f\'=0$, yaitu tepat di tengah kedua akar.']]),
          intuition: IN3, steps, hints: hints.slice(0, 2).concat(['Titik belok $F$ ada di mana $F\'\'=f\'$ nol dan berganti tanda.']), verify: () => det(Math.abs(d2F(Number(mid.v))) < 1e-5 && d2F(mid.v - 0.3) * d2F(mid.v + 0.3) < 0, 'kecekungan $F\'\'$ berganti tanda di $x=' + fmt(mid.v, 3) + '$') });
      }
      const isMin = kind === 'min', t = isMin ? b : a, o2 = isMin ? a : b, fmin = q(-(b - a) * (b - a), 4), word = isMin ? 'minimum' : 'maksimum', other = isMin ? 'maksimum' : 'minimum';
      steps.push('Titik kritis: $F\'(x)=0$ di $x=' + a + '$ dan $x=' + b + '$. $f$ positif untuk $x<' + a + '$ dan $x>' + b + '$, negatif di antaranya.');
      steps.push(isMin ? 'Di $x=' + b + '$ tanda $F\'$ berganti dari negatif ke positif ($F$ turun lalu naik): minimum lokal. (Di $x=' + a + '$ sebaliknya: maksimum lokal.)' : 'Di $x=' + a + '$ tanda $F\'$ berganti dari positif ke negatif ($F$ naik lalu turun): maksimum lokal. (Di $x=' + b + '$ sebaliknya: minimum lokal.)');
      const sg = isMin ? 1 : -1;
      return numSpec(r, { stem: pre + 'Pada nilai $x$ berapakah $F$ mencapai ' + word + ' lokal?', ans: t, okWhy: 'Benar. Di $x=' + t + '$ berlaku $F\'=f=0$ dan tanda $F\'$ berganti dari ' + (isMin ? 'negatif ke positif' : 'positif ke negatif') + ', jadi di situ $F$ mencapai ' + word + ' lokal.',
        mist: nr([[o2, 'Di $x=' + o2 + '$ memang $F\'=0$, tetapi tanda $F\'$ berganti ke arah sebaliknya: itu ' + other + ' lokal, bukan ' + word + '.'], [mid, 'Itu titik terendah grafik $f$ (di sana $f\'=0$), yang bagi $F$ adalah titik belok. Ekstrem $F$ dicari dari $F\'=f=0$, bukan dari $f\'=0$.'],
          [s, 'Itu batas bawah integral: $F(' + s + ')=0$. Nilai nol tidak otomatis berarti ' + word + '; yang menentukan adalah tanda $F\'=f$ di sekitarnya.'], [a + b, 'Jumlah kedua akar tidak memberi letak ekstrem. Cari akar $f(x)=0$, lalu periksa pergantian tandanya.'], [fmin, 'Itu nilai minimum fungsi $f$, bukan letak ekstrem $F$.']]),
        intuition: IN3, steps, hints, verify: () => { const d = 0.2, good = Math.abs(dF(t)) < 1e-6 && sg * (F(t + d) - F(t)) > 0 && sg * (F(t - d) - F(t)) > 0 && Math.abs(dF(o2)) < 1e-6 && sg * (F(o2 + d) - F(o2)) < 0 && sg * (F(o2 - d) - F(o2)) < 0; return det(good, '$F$ memiliki ' + word + ' lokal di $x=' + t + '$ dan ' + other + ' lokal di $x=' + o2 + '$ (nilai $F$ di sekitarnya dibandingkan langsung)'); } });
    },
    // ---- F''(c) = f'(c)
    tfk3d2(r) {
      const FD = [
        () => { const a = r.int(1, 2), b = r.int(-3, 3), c0 = r.int(-3, 3), d0 = r.int(-2, 4); return { fx: G.poly([d0, c0, b, a]), cs: [1, 2, 3], ss: [0, 1, -1, 2] }; },
        () => ({ fx: E(mul(r.pick([2, 3]), X)), cs: [0, 1], ss: [0, 1, 2] }),
        () => ({ fx: mul(X, A.ln(X)), cs: [1, A.E], ss: [1, 2] }),
        () => ({ fx: A.sin(mul(2, X)), cs: [div(PI, 6), div(PI, 3)], ss: [0, 1] }),
        () => ({ fx: mul(X, E(X)), cs: [0, 1], ss: [0, 1, -1] }),
        () => ({ fx: A.ln(add(1, pow(X, 2))), cs: [1, 2, 3], ss: [0, 1] }),
        () => ({ fx: A.atan(X), cs: [1, 2], ss: [0, 1] }),
      ];
      const e = r.pick(FD)(), fx = e.fx, c = r.pick(e.cs), s = r.pick(e.ss), f1 = S(D(fx)), f2 = S(D(f1)), ans = at(f1, c), cT = T(C(c));
      const ff = ev(fx), F = (x) => N.integrate(ff, s, x), cv = A.constVal(C(c));
      const integ = '\\int_{' + s + '}^{x} ' + paren(inT(fx)) + '\\,dt';
      return numSpec(r, {
        stem: 'Diketahui $F(x)=' + integ + '$. Hitung $F\'\'(' + cT + ')$.', ans, okWhy: 'Benar. $F\'(x)=f(x)$ dan $F\'\'(x)=f\'(x)=' + T(f1) + '$, sehingga $F\'\'(' + cT + ')=' + T(ans) + '$.',
        mist: [[at(fx, c), 'Itu $F\'(' + cT + ')=f(' + cT + ')$, turunan pertama. $F\'\'$ memerlukan satu turunan lagi: $F\'\'=f\'$.'], [at(f2, c), 'Itu $F\'\'\'(' + cT + ')$. Karena $F\'=f$, maka $F\'\'=f\'$, bukan $f\'\'$.'],
          [at(f1, s), 'Kamu mensubstitusi batas bawah $x=' + s + '$. Batas bawah konstan tidak muncul pada turunan.'], [sub(ans, at(f1, s)), 'Kamu mengurangkan nilai di batas bawah seperti pada integral tentu. Turunan justru menghapus pengaruh batas bawah yang konstan.']],
        intuition: IN3, steps: ['Turunan pertama langsung dari Teorema Dasar Kalkulus: $F\'(x)=f(x)=' + T(fx) + '$.', 'Turunkan sekali lagi: $F\'\'(x)=f\'(x)=' + T(f1) + '$.', 'Substitusikan $x=' + cT + '$: $F\'\'(' + cT + ')=' + T(ans) + '$.'],
        hints: ['Tulis $F\'(x)$ dulu dengan Teorema Dasar Kalkulus, tanpa mengintegralkan.', 'Turunan kedua $F$ berarti menurunkan hasil tadi sekali lagi.', 'Substitusikan titiknya di akhir.'],
        verify: () => { const nu = N.diff2(F, cv, 5e-3), val = A.constVal(ans), ok = KC.close(nu, val, 1e-5, 1e-6); return { ok, detail: 'Mesin menghitung $F$ secara numerik lalu menurunkannya dua kali (beda hingga) di $x=' + fmt(cv, 4) + '$: ' + fmt(nu, 6) + ' dibandingkan ' + fmt(val, 6) + (ok ? ' ✓' : ' ✗') }; },
      });
    },

    // ---- limit bentuk 0/0 yang memuat integral (TDK + L'Hopital)
    tfk3lim(r) {
      const typ = r.pick(['avg', 'pow', 'pow', 'pow']);
      if (typ === 'avg') {
        const AV = [
          () => { const m = r.int(2, 4), a = r.pick([2, 3]); return { fx: add(mul(m, E(mul(a, X))), A.cos(X)), f0: m + 1 }; },
          () => { const k = r.int(2, 5), a = r.pick([2, 3, 4]); return { fx: add(A.cos(mul(a, X)), k), f0: 1 + k }; },
          () => { const k = r.pick([4, 9, 16]), m = r.pick([1, 2, 3]); return { fx: sqrt(add(k, mul(m, X))), f0: Math.sqrt(k) }; },
          () => { const k = r.int(1, 4); return { fx: add(pow(add(X, 1), 3), k), f0: 1 + k }; },
          () => { const k = r.int(2, 5); return { fx: mul(k, E(mul(r.pick([1, 2]), X))), f0: k }; },
        ];
        const e = r.pick(AV)(), fx = e.fx, f0 = e.f0, ffp = at(D(fx), 0), ff = ev(fx);
        const h = (x) => N.integrate(ff, 0, x) / x;
        return numSpec(r, {
          stem: 'Hitung $\\displaystyle\\lim_{x\\to0}\\frac{1}{x}\\int_{0}^{x}' + paren(inT(fx)) + '\\,dt$.', ans: f0,
          okWhy: 'Benar. Bentuknya $\\frac00$. Dengan L\'Hôpital dan Teorema Dasar Kalkulus, limitnya $\\lim_{x\\to0}f(x)=f(0)=' + f0 + '$.',
          mist: [[0, 'Integral dari $0$ ke $0$ memang $0$, tetapi pembilang dan penyebut sama-sama menuju $0$. Bentuk $\\frac00$ itu tak tentu, bukan otomatis $0$.'], [ffp, 'Kamu menurunkan integrannya. L\'Hôpital menurunkan pembilang $\\int_{0}^{x}f\\,dt$, dan menurut Teorema Dasar Kalkulus hasilnya $f(x)$ (bukan $f\'(x)$).'],
            [1, 'Kamu menganggap $\\int_{0}^{x}f\\,dt\\approx x$, seolah $f\\approx1$. Padahal untuk $x$ kecil integralnya $\\approx f(0)\\cdot x$.'], [f0 / 2, 'Kamu menaksir integralnya sebagai $\\frac12f(0)\\,x$. Faktor $\\frac12$ hanya muncul bila integrannya naik linear dari $0$; di sini integrannya dekat $f(0)$ sejak awal.'], [2 * f0, 'Kamu menggandakan nilainya. Dengan $\\int_{0}^{x}f\\,dt\\approx f(0)\\,x$, hasil bagi dengan $x$ adalah $f(0)$, bukan dua kalinya.']],
          intuition: 'Bagi $x$: $\\frac1x\\int_{0}^{x}f$ adalah nilai rata-rata $f$ pada selang $[0,x]$. Saat selang menyempit ke satu titik $0$, rata-ratanya mendekati nilai $f$ di titik itu, yaitu $f(0)$ (untuk $f$ kontinu).',
          steps: ['Substitusi langsung memberi $\\frac{\\int_{0}^{0}f\\,dt}{0}=\\frac00$: bentuk tak tentu, jadi pakai L\'Hôpital.', 'Turunkan pembilang dengan Teorema Dasar Kalkulus ($\\frac{d}{dx}\\int_{0}^{x}f\\,dt=f(x)$) dan penyebut ($\\frac{d}{dx}x=1$): limitnya $\\lim_{x\\to0}f(x)$.', '$f(0)=' + T(at(fx, 0)) + '=' + f0 + '$.'],
          hints: ['Substitusikan $x=0$ dulu: bentuk apa yang muncul?', 'Bentuk $\\frac00$: gunakan L\'Hôpital. Turunan pembilang adalah turunan dari sebuah integral.', 'Teorema Dasar Kalkulus memberi turunan pembilang tanpa mengintegralkan.'],
          verify: () => { const nu = 2 * h(0.01) - h(0.02), ok = KC.close(nu, f0, 3e-3, 1e-4); return { ok, detail: 'Mesin menghitung hasil bagi secara numerik untuk $x=0{,}01$ dan $x=0{,}02$ lalu mengekstrapolasi ke $x\\to0$: ' + fmt(nu, 5) + ' dibandingkan ' + f0 + (ok ? ' ✓' : ' ✗') }; },
        });
      }
      const PW = [
        () => { const a = r.int(2, 5); return { fx: A.sin(mul(a, X)), n: 2, c: q(a), note: '$\\lim_{x\\to0}\\frac{\\sin(' + a + 'x)}{x}=' + a + '$' }; },
        () => { const a = r.int(2, 5); return { fx: sub(E(mul(a, X)), 1), n: 2, c: q(a), note: '$\\lim_{x\\to0}\\frac{e^{' + a + 'x}-1}{x}=' + a + '$' }; },
        () => { const a = r.int(2, 5); return { fx: A.ln(add(1, mul(a, X))), n: 2, c: q(a), note: '$\\lim_{x\\to0}\\frac{\\ln(1+' + a + 'x)}{x}=' + a + '$' }; },
        () => { const a = r.int(2, 5); return { fx: A.tan(mul(a, X)), n: 2, c: q(a), note: '$\\lim_{x\\to0}\\frac{\\tan(' + a + 'x)}{x}=' + a + '$' }; },
        () => { const a = r.int(2, 4); return { fx: A.sin(mul(a, pow(X, 2))), n: 3, c: q(a), note: '$\\lim_{x\\to0}\\frac{\\sin(' + a + 'x^{2})}{x^{2}}=' + a + '$' }; },
        () => { const a = r.int(2, 4); return { fx: sub(1, A.cos(mul(a, X))), n: 3, c: q(a * a, 2), note: '$\\lim_{x\\to0}\\frac{1-\\cos(' + a + 'x)}{x^{2}}=\\frac{' + a * a + '}{2}$' }; },
        () => ({ fx: mul(pow(X, 2), E(X)), n: 3, c: q(1), note: '$e^{x}\\to1$' }),
        () => ({ fx: mul(X, A.cos(X)), n: 2, c: q(1), note: '$\\cos x\\to1$' }),
        () => ({ fx: sub(sqrt(add(1, X)), 1), n: 2, c: q(1, 2), note: '$\\lim_{x\\to0}\\frac{\\sqrt{1+x}-1}{x}=\\frac12$' }),
      ];
      const e = r.pick(PW)(), fx = e.fx, n = e.n, c = e.c, ans = c.div(n), ff = ev(fx), h = (x) => N.integrate(ff, 0, x) / Math.pow(x, n);
      const den = n === 2 ? '2x' : '3x^{2}', xn = n === 2 ? 'x^{2}' : 'x^{3}';
      const mon = (cq, v, pw) => (cq.isOne() ? '' : KC.qtex(cq)) + v + (pw === 1 ? '' : '^{' + pw + '}');
      return numSpec(r, {
        stem: 'Hitung $\\displaystyle\\lim_{x\\to0}\\frac{1}{' + xn + '}\\int_{0}^{x}' + paren(inT(fx)) + '\\,dt$.', ans,
        okWhy: 'Benar. Bentuk $\\frac00$; L\'Hôpital dan Teorema Dasar Kalkulus memberi $\\lim_{x\\to0}\\frac{' + T(fx) + '}{' + den + '}=' + KC.qtex(ans) + '$.',
        mist: [[c, 'Kamu lupa membagi dengan $' + n + '$: turunan penyebut $' + xn + '$ adalah $' + den + '$, bukan sekadar $' + (n === 2 ? 'x' : 'x^{2}') + '$.'], [c.mul(n), 'Kamu mengalikan dengan $' + n + '$ padahal harus membagi: turunan penyebut $' + xn + '$ adalah $' + den + '$ dan ia berada di penyebut.'],
          [0, 'Pembilang dan penyebut sama-sama menuju $0$. Bentuk $\\frac00$ itu tak tentu: hasilnya ditentukan oleh seberapa cepat masing-masing mendekati $0$, bukan otomatis $0$.'], [c.div(n + 1), 'Kamu menaksir $f(t)$ berorde $t^{' + n + '}$ (terlalu tinggi). Padahal $f(t)\\approx ' + mon(c, 't', n - 1) + '$ untuk $t$ kecil, sehingga integralnya $\\approx ' + mon(ans, 'x', n) + '$.'], [q(1), 'Kamu menyederhanakan hasil bagi sampai $1$ tanpa memperhatikan koefisien yang muncul dari $f$ dan dari turunan penyebut.']],
        intuition: 'Integral dari $0$ ke $x$ dari $f$ adalah luas daerah di bawah $f$ pada selang yang sangat pendek. Pembilang dan penyebut sama-sama mengecil ke $0$, jadi yang dihitung adalah perbandingan laju mengecilnya. L\'Hôpital membandingkan turunan keduanya, dan turunan pembilang (sebuah integral) langsung diberikan Teorema Dasar Kalkulus.',
        steps: ['Substitusi $x=0$: pembilang $\\int_{0}^{0}f\\,dt=0$ dan penyebut $0$: bentuk $\\frac00$.', 'L\'Hôpital: turunkan pembilang dengan Teorema Dasar Kalkulus ($f(x)$) dan penyebut ($' + den + '$): $\\lim_{x\\to0}\\frac{' + T(fx) + '}{' + den + '}$.', 'Gunakan ' + e.note + ': hasilnya $' + KC.qtex(ans) + '$.'],
        hints: ['Substitusikan $x=0$ dulu: bentuk apa yang muncul?', 'Bentuk $\\frac00$: gunakan L\'Hôpital. Turunan pembilang adalah turunan dari sebuah integral, jadi Teorema Dasar Kalkulus langsung memberinya.', 'Setelah diturunkan, sisa limit dasar yang biasa (mis. $\\frac{\\sin ax}{x}\\to a$).'],
        verify: () => { const v = ans.v, nu = 2 * h(0.01) - h(0.02), ok = KC.close(nu, v, 5e-3, 1e-4); return { ok, detail: 'Mesin menghitung hasil bagi secara numerik untuk $x=0{,}01$ dan $x=0{,}02$ lalu mengekstrapolasi ke $x\\to0$: ' + fmt(nu, 5) + ' dibandingkan ' + fmt(v, 5) + (ok ? ' ✓' : ' ✗') }; },
      });
    },
  };

  const IN3 = 'Teorema Dasar Kalkulus memberi $F\'(x)=f(x)$, jadi seluruh perilaku $F$ bisa dibaca dari $f$: $F$ naik di mana $f>0$ dan turun di mana $f<0$; ekstrem $F$ ada di mana $f$ berganti tanda; $F\'\'=f\'$, jadi kecekungan $F$ dibaca dari kemiringan $f$. Semua itu tanpa mengintegralkan sama sekali.';

  // soal bilangan: jawab + pengecoh [[nilai, why]] (nilai: bilangan, Q, atau AST), disaring: berbeda dari jawaban dan satu sama lain
  function numSpec(r, o) {
    const ansAst = G.tidy(C(o.ans)), val = A.constVal(ansAst), out = [];
    for (const [m, why] of o.mist) {
      let w, v; try { w = G.tidy(C(m)); v = A.constVal(w); } catch (e) { continue; }
      if (!Number.isFinite(v) || KC.close(v, val, 1e-7, 1e-9) || out.some((z) => KC.close(A.constVal(z.ast), v, 1e-7, 1e-9))) continue;
      out.push({ ast: w, why });
    }
    if (out.length < 3) throw new Error('pengecoh kurang');
    return { stem: o.stem, options: [{ ast: ansAst, ok: true, why: o.okWhy }].concat(r.shuffle(out).slice(0, 4)), typed: { kind: 'number', value: val }, intuition: o.intuition, steps: o.steps, hints: o.hints, verify: o.verify };
  }

  // f lewat tabel (kontinu; di antara titik data dianggap lurus). chain=false: F'(c)=f(c); chain=true: F(x)=int_0^{g(x)} f, F'(c)=f(g(c))g'(c)
  function tabel(r, chain) {
    const vals = []; for (let i = 0; i <= 4; i++) vals.push(r.int(-3, 8));
    const tbl = '\\begin{array}{c|ccccc} t & 0 & 1 & 2 & 3 & 4 \\\\ \\hline f(t) & ' + vals.join(' & ') + ' \\end{array}';
    const interp = (t) => { const i = Math.max(0, Math.min(3, Math.floor(t))); return vals[i] + (vals[i + 1] - vals[i]) * (t - i); };
    let c, ans, gfun = (x) => x, hi = 'x', mist, steps, why0, note;
    if (!chain) {
      c = r.pick([1, 2, 3]); ans = vals[c];
      let sum = 0; for (let i = 1; i <= c; i++) sum += vals[i];
      mist = [[vals[0], 'Kamu membaca nilai di batas bawah ($t=0$). Turunan $F$ di $x=' + c + '$ memakai tinggi $f$ di tepi atas, $t=' + c + '$.'], [vals[c] - vals[0], 'Kamu mengurangkan $f(0)$, seperti pada $F(b)-F(a)$. Turunan dari integral hanya $f(' + c + ')$.'],
        [sum, 'Kamu menjumlahkan nilai tabel dari $t=1$ sampai $t=' + c + '$ (itu semacam hampiran untuk $F(' + c + ')$). Soal menanyakan turunan $F\'(' + c + ')$, yaitu tinggi $f(' + c + ')$.'], [vals[c + 1], 'Kolom tabel keliru: $F\'(' + c + ')=f(' + c + ')$ memakai kolom $t=' + c + '$, bukan $t=' + (c + 1) + '$.'],
        [vals[c - 1], 'Kolom tabel keliru: $F\'(' + c + ')=f(' + c + ')$ memakai kolom $t=' + c + '$, bukan $t=' + (c - 1) + '$.'], [c * vals[c], 'Kamu mengalikan dengan lebar $' + c + '$ (tinggi kali lebar). Turunan hanya tinggi di tepi, $f(' + c + ')$.']];
      steps = ['Teorema Dasar Kalkulus: $F\'(x)=f(x)$.', 'Jadi $F\'(' + c + ')=f(' + c + ')$, dibaca dari kolom $t=' + c + '$ pada tabel: $' + ans + '$.'];
      why0 = 'Benar. $F\'(x)=f(x)$, jadi $F\'(' + c + ')=f(' + c + ')=' + ans + '$.';
    } else {
      const kind = r.pick(['2x', 'x2']); c = r.pick([1, 2]);
      const gv = kind === '2x' ? 2 * c : c * c, gpv = kind === '2x' ? 2 : 2 * c, gpAt = kind === '2x' ? 2 : 2 * gv, gT = kind === '2x' ? '2x' : 'x^{2}', gpT = kind === '2x' ? '2' : '2x';
      ans = vals[gv] * gpv; hi = gT; gfun = kind === '2x' ? (x) => 2 * x : (x) => x * x;
      mist = [[vals[gv], 'Aturan rantainya terlupa: $f(g(' + c + '))=f(' + gv + ')$ masih harus dikali $g\'(' + c + ')=' + gpv + '$.'], [vals[c] * gpv, 'Integran dievaluasi di $t=' + c + '$ padahal batas atasnya $g(' + c + ')=' + gv + '$. Yang dibaca dari tabel adalah $f(' + gv + ')$.'],
        [vals[gv] + gpv, 'Kamu menjumlahkan $f(g(' + c + '))$ dengan $g\'(' + c + ')$. Aturan rantai mengalikannya.'], [vals[gv] * gv, 'Faktor pengalinya salah: yang dipakai $g(' + c + ')=' + gv + '$, padahal seharusnya turunannya $g\'(' + c + ')=' + gpv + '$.'],
        [vals[gv] * gpAt, 'Turunan batas atas dievaluasi di tempat yang salah ($g\'(' + gv + ')$). Yang diminta $g\'(x)$ di $x=' + c + '$, yaitu $' + gpv + '$.'], [vals[0] * gpv, 'Kamu membaca nilai di batas bawah $t=0$. Yang dipakai nilai di batas atas $g(' + c + ')=' + gv + '$.']];
      steps = ['Batas atasnya $g(x)=' + gT + '$, jadi $F\'(x)=f(g(x))\\cdot g\'(x)=f(' + gT + ')\\cdot ' + gpT + '$ (Teorema Dasar Kalkulus dan aturan rantai).', 'Di $x=' + c + '$: $g(' + c + ')=' + gv + '$ dan $g\'(' + c + ')=' + gpv + '$.', 'Dari tabel $f(' + gv + ')=' + vals[gv] + '$, sehingga $F\'(' + c + ')=' + vals[gv] + '\\cdot ' + gpv + '=' + ans + '$.'];
      why0 = 'Benar. $F\'(x)=f(' + gT + ')\\cdot ' + gpT + '$, jadi $F\'(' + c + ')=f(' + gv + ')\\cdot ' + gpv + '=' + vals[gv] + '\\cdot ' + gpv + '=' + ans + '$.';
    }
    if (ans === 0) throw new Error('jawaban nol kurang menarik');
    const F = (x) => N.integrate(interp, 0, gfun(x), [1, 2, 3]);
    const stem = 'Fungsi kontinu $f$ memiliki nilai berikut (di antara titik-titik data grafiknya berupa garis lurus): $' + tbl + '$ Jika $F(x)=\\int_{0}^{' + hi + '}f(t)\\,dt$, hitung $F\'(' + c + ')$.';
    return Object.assign(numSpec(r, {
      stem, ans, okWhy: why0, mist: mist.map(([m, w]) => [m, w]), intuition: chain ? IN2 : IN1, steps,
      hints: chain ? ['Ini turunan dari integral dengan batas atas yang memuat $x$: gunakan Teorema Dasar Kalkulus dan aturan rantai.', 'Di $x=' + c + '$, berapa batas atasnya? Baca $f$ di nilai itu pada tabel.', 'Jangan lupa mengalikan dengan turunan batas atas.'] : ['Kamu tidak perlu menghitung $F$ sama sekali. Ingat apa kata Teorema Dasar Kalkulus tentang $F\'$.', 'Turunan $F$ di $x=c$ sama dengan nilai $f$ di $t=c$.', 'Baca nilainya di tabel.'],
      verify: () => { const h = 1e-5, nu = (F(c + h) - F(c - h)) / (2 * h), ok = Math.abs(nu - ans) < 2e-2; return { ok, detail: 'Mesin menyambung titik-titik tabel dengan garis lurus, menghitung $F$ secara numerik, lalu menurunkannya di $x=' + c + '$: ' + fmt(nu, 4) + ' dibandingkan ' + ans + (ok ? ' ✓' : ' ✗') }; },
    }), { stem });
  }

  KC.register({
    id: 'int-tfk', group: 'integral', title: 'Teorema Dasar Kalkulus', blurb: 'Turunan dari sebuah integral: luas yang menggelembung, aturan rantai, dan membaca perilaku F dari f.',
    materi: {
      ringkas: 'Teorema Dasar Kalkulus bagian 1 menyatakan bahwa mengintegralkan lalu menurunkan mengembalikan fungsi semula: jika $F(x)=\\int_{a}^{x}f(t)\\,dt$ maka $F\'(x)=f(x)$. Bayangkan $F$ sebagai luas yang menggelembung ke kanan; lajunya sama dengan tinggi kurva di tepi kanan. Bila batas atasnya fungsi $g(x)$, tambahkan aturan rantai; bila batas bawahnya yang memuat $x$, hasilnya diberi tanda minus.',
      rumus: ['$\\frac{d}{dx}\\int_{a}^{x}f(t)\\,dt=f(x)$ (batas bawah konstan tidak berpengaruh)', '$\\frac{d}{dx}\\int_{a}^{g(x)}f(t)\\,dt=f(g(x))\\cdot g\'(x)$ (aturan rantai)', '$\\frac{d}{dx}\\int_{g(x)}^{b}f(t)\\,dt=-f(g(x))\\cdot g\'(x)$ (tukar batas lalu beri tanda minus)', '$\\frac{d}{dx}\\int_{g(x)}^{h(x)}f(t)\\,dt=f(h(x))\\,h\'(x)-f(g(x))\\,g\'(x)$', '$F\'\'(x)=f\'(x)$: ekstrem $F$ di tempat $f$ berganti tanda, titik belok $F$ di tempat $f\'$ berganti tanda'],
      salah: ['Mengintegralkan integrannya padahal yang diminta turunan dari integral', 'Mengganti $t$ dengan $x$ padahal batas atasnya $g(x)$ (lupa aturan rantai dan faktor $g\'(x)$)', 'Lupa tanda minus bila yang memuat $x$ adalah batas bawah', 'Menganggap turunan integral adalah $f(x)-f(a)$ (mencampur dengan bagian 2)', 'Menganggap integral tentu berbatas konstan memuat $x$ (turunannya $0$)', 'Mencari ekstrem $F$ dari $f\'=0$ padahal yang benar $F\'=f=0$'],
    },
    gen(r, level) {
      const pk = (names) => TT[r.pick(names)](r);
      if (level === 1) return pk(['tfk1', 'tfk1', 'tfk1', 'tfk1konsep', 'tfk1tabel']);
      if (level === 2) return pk(['tfk2up', 'tfk2up', 'tfk2lo', 'tfk2lo', 'tfk2tabel']);
      return pk(['tfk3both', 'tfk3both', 'tfk3anal', 'tfk3anal', 'tfk3d2', 'tfk3lim', 'tfk3lim']);
    },
  });
})();

;
