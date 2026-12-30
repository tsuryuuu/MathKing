/* gen_00util.js */
/* gen_00util.js: pembantu bersama untuk generator soal (tidak mendaftarkan materi). Dimuat pertama karena namanya. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, N = KC.num;
  const { X, S, subst } = A;
  const G = (KC.G = {});
  const D = (f, v = 'x') => A.D(f, v);
  Object.assign(G, { D });
  const qx = (z) => KC.qtex(Q.c(z));
  G.qx = qx;

  // titik uji merata dalam domain
  // ln bilangan rasional dipecah ke ln bilangan prima: ln(9)-ln(3) -> ln 3, ln(1/2) -> -ln 2 (aktif bila G.lnMode)
  const primeLn = (n) => { const out = []; for (let p = 2, m = n; m > 1; p++) { if (p * p > m) { out.push([m, 1]); break; } let e = 0; while (m % p === 0) { m /= p; e++; } if (e) out.push([p, e]); } return out; };
  const lnNorm = (n) => {
    if (!n || typeof n !== 'object') return n;
    switch (n.k) {
      case 'add': case 'mul': return { k: n.k, a: n.a.map(lnNorm) };
      case 'pow': return { k: 'pow', b: lnNorm(n.b), e: lnNorm(n.e) };
      case 'fn': {
        const a = lnNorm(n.a);
        if (n.name === 'ln' && a.k === 'num' && a.q.n > 0 && Number.isInteger(a.q.n) && Number.isInteger(a.q.d) && a.q.n < 1e7 && a.q.d < 1e7) {
          const terms = []; primeLn(a.q.n).forEach(([p, e]) => terms.push(A.mul(e, A.ln(p)))); primeLn(a.q.d).forEach(([p, e]) => terms.push(A.mul(-e, A.ln(p))));
          return terms.length ? A.add(...terms) : A.num(0);
        }
        return Object.assign({}, n, { a });
      }
      default: return n;
    }
  };
  G.lnMode = false; G.lnNorm = lnNorm;
  G.tidy = (n) => { const e = S(A.expand(n)); return G.lnMode ? S(A.expand(lnNorm(e))) : e; }; // bentuk eksak rapi: kurung dibuka, suku sejenis digabung (ln bilangan dipecah bila lnMode)
  G.sgn = (n) => (n < 0 ? '-' : '+') + Math.abs(n); // bilangan bertanda untuk teks: +3 / -3
  G.pts = (dom, n = 6) => { const o = []; for (let i = 0; i < n; i++) o.push(dom[0] + ((dom[1] - dom[0]) * (i + 0.5)) / n); return o; };

  // dua AST setara secara numerik?
  G.numEq = (a, b, dom = [0.4, 2.4], vars = ['x']) => {
    let f, g; try { f = A.compile(a, vars); g = A.compile(b, vars); } catch (e) { return false; }
    let n = 0;
    for (const x of G.pts(dom, 8)) {
      const p = vars.map((_, j) => x + 0.13 * j), u = f(...p), w = g(...p);
      if (!Number.isFinite(u) || !Number.isFinite(w)) continue; n++;
      if (Math.abs(u - w) > 1e-8 * Math.max(1, Math.abs(u))) return false;
    }
    return n >= 3;
  };

  // verifikasi independen: d(x) harus sama dengan turunan numerik f(x) (beda hingga 5 titik)
  G.vDeriv = (f, d, dom = [0.4, 2.4], at) => {
    const ff = A.compile(f, ['x']), dd = A.compile(d, ['x']); let worst = 0, n = 0, last = null;
    const xs = (at !== undefined ? [at] : []).concat(G.pts(dom, 5));
    for (const x of xs) {
      const nu = N.diff(ff, x, 1e-3), got = dd(x); if (!Number.isFinite(nu) || !Number.isFinite(got)) continue;
      n++; const e = Math.abs(nu - got) / Math.max(1, Math.abs(got)); if (e > worst) worst = e; last = [x, nu, got];
    }
    const ok = n >= 3 && worst < 1e-5;
    return { ok, detail: n ? 'Mesin membandingkan rumus dengan turunan numerik (beda hingga): di x = ' + KC.fmt(last[0], 3) + ' hasilnya ' + KC.fmt(last[1], 5) + ' dan ' + KC.fmt(last[2], 5) + '; selisih relatif terbesar ' + worst.toExponential(1) + (ok ? ' ✓' : ' ✗') : 'tidak ada titik uji yang valid' };
  };

  // verifikasi antiturunan: F'(x) harus sama dengan f(x)
  G.vAnti = (F, f, dom = [0.4, 2.4]) => {
    const ff = A.compile(f, ['x']), FF = A.compile(F, ['x']); let worst = 0, n = 0, last = null;
    for (const x of G.pts(dom, 6)) {
      const nu = N.diff(FF, x, 1e-3), want = ff(x); if (!Number.isFinite(nu) || !Number.isFinite(want)) continue;
      n++; const e = Math.abs(nu - want) / Math.max(1, Math.abs(want)); if (e > worst) worst = e; last = [x, nu, want];
    }
    const ok = n >= 3 && worst < 1e-5;
    return { ok, detail: n ? 'Mesin menurunkan hasil secara numerik: di x = ' + KC.fmt(last[0], 3) + ' turunannya ' + KC.fmt(last[1], 5) + ' dan integrannya ' + KC.fmt(last[2], 5) + '; selisih relatif terbesar ' + worst.toExponential(1) + (ok ? ' ✓' : ' ✗') : 'tidak ada titik uji yang valid' };
  };

  // suku c x^p -> LaTeX magnitudo dan jumlah suku
  G.pwTex = (c, p) => { c = Q.c(c); p = Q.c(p); const m = c.abs(); const co = m.isOne() && !p.isZero() ? '' : qx(m); const xs = p.isZero() ? '' : p.isOne() ? 'x' : 'x^{' + qx(p) + '}'; return co + xs; };
  G.sumTex = (terms) => terms.map((t, i) => { const c = Q.c(t.c); return (i === 0 ? (c.sign() < 0 ? '-' : '') : c.sign() < 0 ? ' - ' : ' + ') + G.pwTex(c, t.p); }).join('');
  G.tm = (c, p) => A.mul(Q.c(c), A.pow(X, Q.c(p)));                       // c x^p sebagai AST
  G.tmD = (c, p) => A.mul(Q.c(c).mul(p), A.pow(X, Q.c(p).sub(1)));         // turunan eksaknya
  G.sum = (arr) => S(A.add(...arr));
  G.lin = (a, b) => KC.P.toAst(KC.P.of([b, a]));                           // a x + b
  G.poly = (co) => KC.P.toAst(KC.P.of(co));

  // ---------------------------------------------------------------- pembangun soal turunan
  // o: {f, d?, mist:[[ast, why],...], pt?, mode?:'fx'|'pt', dom?, okWhy?, intuition, steps?:(dTex)=>[], hints:[3], plot?}
  // grafik pembahasan turunan: f(x) di sekitar domain uji, plus titik soal bila ada (slider garis singgung menempel di sini)
  // F: fungsi JS biasa
  const grafikTurunan = G.grafikTurunan = (F, dom, x0) => {
    const ada = Number.isFinite(x0), y0 = ada ? F(x0) : NaN;
    return { curves: [{ f: F, label: 'f(x)' }], xmin: ada ? Math.min(dom[0], x0 - 0.5) : dom[0], xmax: ada ? Math.max(dom[1], x0 + 0.5) : dom[1], points: Number.isFinite(y0) ? [{ x: x0, y: y0 }] : [] };
  };
  G.deriv = function (r, o) {
    const f = o.f, dom = o.dom || [0.4, 2.4], d = S(o.d || D(f));
    let usePt = o.pt !== undefined && (o.mode ? o.mode === 'pt' : r.chance(0.5));
    const fT = KC.T(f);
    // satu mode soal: 'fx' (turunan sebagai fungsi) atau 'pt' (nilai di satu titik)
    const build = (pt) => {
      let okOpt, wrongs, typed, dv = null, a = null, aT = '';
      if (!pt) {
        okOpt = { ast: d, ok: true, why: 'Benar. ' + (o.okWhy || "Turunannya adalah $f'(x)=" + KC.T(d) + '$.') };
        wrongs = o.mist.filter((m) => !G.numEq(m[0], d, dom)).map((m) => ({ ast: S(m[0]), why: m[1] }));
        typed = { kind: 'expr', ast: d, vars: ['x'], domain: dom };
      } else {
        a = A.C(o.pt); aT = KC.T(a);
        dv = S(subst(d, 'x', a)); const val = A.constVal(dv);
        if (dv.k === 'num' && (Math.abs(dv.q.n) > 3000 || dv.q.d > 300)) throw new Error('angka terlalu rumit untuk dihitung manual');
        okOpt = { ast: dv, ok: true, why: 'Benar. Substitusi $x=' + aT + "$ ke $f'(x)=" + KC.T(d) + '$ memberi $' + KC.T(dv) + '$.' };
        wrongs = o.mist.map((m) => ({ ast: S(subst(m[0], 'x', a)), why: m[1] })).filter((w) => { try { const v = A.constVal(w.ast); return Number.isFinite(v) && !KC.close(v, val, 1e-5, 1e-9); } catch (e) { return false; } });
        typed = { kind: 'number', value: val };
      }
      return { okOpt, wrongs: KC.uniq(wrongs, [A.key(S(okOpt.ast))]), typed, dv, a, aT };
    };
    let B = build(usePt);
    // di satu titik, kesalahan sering "kebetulan" bernilai sama dengan jawaban benar (mis. x = 0): pindah ke mode fungsi bila lebih informatif
    if (usePt && B.wrongs.length < 3 && o.mode !== 'pt') { const alt = build(false); if (alt.wrongs.length >= 3) { B = alt; usePt = false; } }
    const { okOpt, typed, dv, aT } = B; let { wrongs } = B;
    if (usePt && wrongs.length < 3) {
      const near = [A.add(dv, 1), A.sub(dv, 1), A.neg(dv), A.mul(2, dv)].map((z) => ({ ast: S(z), why: "Angka ini berdekatan dengan jawaban yang benar tetapi bukan hasil substitusi yang tepat. Hitung ulang $f'(x)$ dengan teliti, lalu substitusi $x=" + aT + '$.' }));
      wrongs = KC.uniq(wrongs.concat(near), [A.key(S(okOpt.ast))]);
    }
    const a = usePt ? A.C(o.pt) : null;
    const lama = o.steps ? o.steps(KC.T(d)) : ["Turunkan $f(x)$: $f'(x)=" + KC.T(d) + '$.'];
    let rinci = null;
    if (KC.langkahTurunan && !/^(Jabarkan|Pecah|Tulis ulang|Turunkan setiap)/.test(lama[0])) rinci = KC.langkahTurunan(f, d);
    if (rinci) { const ekstra = lama.filter((s) => /identitas|Coret/.test(s)); if (ekstra.length) rinci = rinci.slice(0, -1).concat(ekstra, rinci.slice(-1)); }
    const steps = (rinci || lama).concat(usePt ? ['Substitusi $x=' + aT + "$: $f'(" + aT + ')=' + KC.T(dv) + '$.'] : []);
    return {
      stem: usePt ? 'Hitung $f\'(' + aT + ')$ jika $f(x)=' + fT + '$.' : "Tentukan $f'(x)$ jika $f(x)=" + fT + '$.',
      vars: ['x'], options: [okOpt].concat(r.shuffle(wrongs).slice(0, 4)), typed, intuition: o.intuition, steps, hints: o.hints,
      verify: () => G.vDeriv(f, d, dom, usePt ? A.constVal(a) : undefined), plot: o.plot || grafikTurunan(A.compile(f, ['x']), dom, usePt ? A.constVal(a) : NaN),
    };
  };
  // ---------------------------------------------------------------- gabungan suku (dipakai turunan & integral)
  // terms: [{f, g, bad:[[g_salah, why],...], rule?}] -> {f: jumlah f, g: jumlah g, mist: [[jumlah dengan satu suku salah, why]], steps}
  G.combine = (terms) => {
    const f = S(A.add(...terms.map((t) => t.f))), g = S(A.add(...terms.map((t) => t.g))), mist = [];
    terms.forEach((t, j) => (t.bad || []).forEach(([b, why]) => mist.push([A.add(...terms.map((u, i) => (i === j ? b : u.g))), (terms.length > 1 ? 'Pada suku $' + KC.T(t.f) + '$: ' : '') + why])));
    return { f, g, mist, terms };
  };

  // ---------------------------------------------------------------- pembangun soal integral
  // o: {F, f?, mist:[[Fsalah,why],...], ext?:[[nilai,why]] (mode tentu), bound?:[a,b], mode?:'indef'|'def', dom?, okWhy?, intuition, steps?:(FT,fT)=>[], hints, plot?:false, breaks?}
  const antiCore = function (r, o) {
    const F = S(o.F), f = o.f || S(D(F)), dom = o.dom || [0.4, 2.4];
    const def = !!o.bound && (o.mode ? o.mode === 'def' : r.chance(0.5));
    const FT = KC.T(F), fT = KC.T(f), fB = f.k === 'add' ? '(' + fT + ')' : fT;
    const isAnti = (M) => { try { return G.numEq(S(D(M)), f, dom); } catch (e) { return true; } };
    const base = o.steps ? o.steps(FT, fT) : ['Cari antiturunan: $F(x)=' + FT + '$.'];
    if (!def) {
      const okOpt = { ast: F, ok: true, why: 'Benar. ' + (o.okWhy || 'Antiturunannya $F(x)=' + FT + '+C$. Menurunkannya kembali memberi $' + fT + '$, sama dengan integran.') };
      const wrongs = KC.uniq(o.mist.filter((m) => !isAnti(m[0])).map((m) => ({ ast: S(m[0]), why: m[1] })).filter((w) => !(w.ast.k === 'num' && w.ast.q.n === 0)), [A.key(F)]);
      return {
        stem: 'Tentukan $\\int ' + fB + '\\,dx$.', vars: ['x'], plusC: true, options: [okOpt].concat(r.shuffle(wrongs).slice(0, 4)),
        typed: { kind: 'expr', ast: F, vars: ['x'], domain: dom, plusC: true }, intuition: o.intuition, steps: base.concat(['Tambahkan konstanta integrasi: $' + FT + '+C$.']), hints: o.hints,
        verify: () => G.vAnti(F, f, dom),
      };
    }
    const a = A.C(o.bound[0]), b = A.C(o.bound[1]), aT = KC.T(a), bT = KC.T(b), a0 = A.constVal(a), b0 = A.constVal(b);
    const nz = (z) => (G.lnMode ? G.tidy(z) : z), Fa = nz(S(subst(F, 'x', a))), Fb = nz(S(subst(F, 'x', b))), dv = G.tidy(A.sub(Fb, Fa)), val = A.constVal(dv);
    if (!Number.isFinite(val)) throw new Error('nilai tidak hingga');
    if (dv.k === 'num' && (Math.abs(dv.q.n) > 3000 || dv.q.d > 300)) throw new Error('angka terlalu rumit untuk dihitung manual');
    const valOf = (M) => G.tidy(A.sub(subst(M, 'x', b), subst(M, 'x', a)));
    const fa = Math.abs(A.constVal(Fa)) > 1e-12;
    const auto = [[A.neg(dv), 'Batas atas dan batas bawah tertukar. Teorema Dasar Kalkulus: $\\int_a^b f\\,dx=F(b)-F(a)$ (atas dikurangi bawah).']];
    if (fa) auto.push([Fb, 'Hanya nilai $F$ di batas atas yang dipakai. Nilai di batas bawah harus dihitung juga lalu dikurangkan: $F(b)-F(a)$.'], [A.add(Fb, Fa), 'Nilai $F(b)$ dan $F(a)$ dijumlahkan. Seharusnya dikurangkan: $F(b)-F(a)$.']);
    const cand = o.mist.filter((m) => !isAnti(m[0])).map((m) => { try { return { ast: valOf(m[0]), why: m[1] }; } catch (e) { return null; } }).concat((o.ext || []).concat(auto).map((m) => ({ ast: G.tidy(m[0]), why: m[1] }))).filter(Boolean)
      .filter((w) => { try { const v = A.constVal(w.ast); return Number.isFinite(v) && !KC.close(v, val, 1e-6, 1e-9); } catch (e) { return false; } });
    const wrongs0 = KC.uniq(cand, [A.key(dv)]);
    const wrongsShort = wrongs0.filter((w) => KC.T(w.ast).length <= 60); // buang pengecoh yang tampilannya terlalu panjang bila masih cukup
    const wrongs = wrongsShort.length >= 3 ? wrongsShort : wrongs0;
    const ff = A.compile(f, ['x']);
    const mid = (m) => { const fin = KC.T(dv); return m.replace(/\s/g, '') === fin.replace(/\s/g, '') ? fin : m + '=' + fin; }; // jangan ulang ekspresi yang sama
    const wp = (s, l, r2) => (/[+-]/.test(s) ? l + s + r2 : s); // tanda kurung hanya bila perlu
    const plot = o.plot === false ? undefined : { xmin: a0 - 0.15 * Math.abs(b0 - a0) - 0.2, xmax: b0 + 0.15 * Math.abs(b0 - a0) + 0.2, curves: [{ f: (x) => ff(x), label: 'f(x)' }], shade: { a: a0, b: b0, f: (x) => ff(x) } };
    return {
      stem: 'Hitung $\\int_{' + aT + '}^{' + bT + '} ' + fB + '\\,dx$.', vars: ['x'],
      options: [{ ast: dv, ok: true, why: 'Benar. $F(' + bT + ')-F(' + aT + ')=' + mid(fa ? KC.T(Fb) + '-' + wp(KC.T(Fa), '(', ')') : KC.T(Fb)) + '$.' }].concat(r.shuffle(wrongs).slice(0, 4)),
      typed: { kind: 'number', value: val }, intuition: o.intuition, hints: o.hints, plot,
      steps: o.noTail ? base : base.concat(['Terapkan batas (Teorema Dasar Kalkulus): $\\left[' + FT + '\\right]_{' + aT + '}^{' + bT + '}=F(' + bT + ')-F(' + aT + ')=' + mid(KC.T(Fb) + '-' + wp(KC.T(Fa), '\\left(', '\\right)')) + '$.']),
      verify: () => {
        const nu = N.integrate(ff, a0, b0, o.breaks), ok = Number.isFinite(nu) && KC.close(nu, val, 1e-7, 1e-9);
        return { ok, detail: 'Mesin mengintegralkan integran secara numerik (kuadratur tanh-sinh) pada [' + KC.fmt(a0, 4) + ', ' + KC.fmt(b0, 4) + ']: ' + KC.fmt(nu, 7) + ' dibandingkan nilai eksak ' + KC.fmt(val, 7) + (ok ? ' ✓' : ' ✗') };
      },
    };
  };
  G.anti = function (r, o) { const prev = G.lnMode; G.lnMode = !!o.lnNorm; try { return antiCore(r, o); } finally { G.lnMode = prev; } }; // o.lnNorm: rapikan ln bilangan bulat/pecahan
})();

;
