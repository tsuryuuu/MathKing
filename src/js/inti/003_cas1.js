/* cas1.js */
/* cas1.js: pohon ekspresi (AST), penyederhana, turunan simbolik, evaluasi numerik, polinom. */
(function () {
  const KC = globalThis.KC; const Q = KC.Q;
  const A = (KC.A = {});

  // ---------- konstruktor ----------
  const isNode = (x) => x && typeof x === 'object' && typeof x.k === 'string';
  const numQ = (q) => ({ k: 'num', q });
  const C = (x) => (isNode(x) ? x : x instanceof Q ? numQ(x) : numQ(new Q(x)));
  const num = (n, d = 1) => numQ(new Q(n, d));
  const V = (name) => ({ k: 'var', name });
  const sym = (name) => ({ k: 'sym', name });
  const add = (...a) => ({ k: 'add', a: a.flat().map(C) });
  const mul = (...a) => ({ k: 'mul', a: a.flat().map(C) });
  const pow = (b, e) => ({ k: 'pow', b: C(b), e: C(e) });
  const neg = (a) => mul(-1, a);
  const sub = (a, b) => add(a, neg(b));
  const div = (a, b) => mul(a, pow(b, -1));
  const sqrt = (a) => pow(a, num(1, 2));
  const root = (a, n) => pow(a, num(1, n));
  const fn = (name, a) => ({ k: 'fn', name, a: C(a) });
  Object.assign(A, { isNode, numQ, C, num, V, sym, add, mul, pow, neg, sub, div, sqrt, root, fn });
  A.X = V('x'); A.Y = V('y'); A.Z = V('z'); A.T = V('t'); A.PI = sym('pi'); A.E = sym('e');
  ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'asin', 'acos', 'atan', 'ln', 'exp', 'abs', 'sinh', 'cosh', 'tanh'].forEach((nm) => (A[nm] = (a) => fn(nm, a)));
  A.log = (base, a) => ({ k: 'fn', name: 'log', base, a: C(a) });

  // ---------- kunci struktural ----------
  function key(n) {
    if (n._k) return n._k;
    let s;
    switch (n.k) {
      case 'num': s = '#' + n.q.toString(); break;
      case 'sym': s = '$' + n.name; break;
      case 'var': s = n.name; break;
      case 'add': s = '+(' + n.a.map(key).join(',') + ')'; break;
      case 'mul': s = '*(' + n.a.map(key).join(',') + ')'; break;
      case 'pow': s = '^(' + key(n.b) + ',' + key(n.e) + ')'; break;
      case 'fn': s = n.name + (n.base ? '_' + n.base : '') + '(' + key(n.a) + ')'; break;
    }
    Object.defineProperty(n, '_k', { value: s, enumerable: false });
    return s;
  }
  A.key = key;
  const isNum = (n) => n.k === 'num';
  const dep = (n, v) => {
    switch (n.k) {
      case 'var': return n.name === v;
      case 'add': case 'mul': return n.a.some((t) => dep(t, v));
      case 'pow': return dep(n.b, v) || dep(n.e, v);
      case 'fn': return dep(n.a, v);
      default: return false;
    }
  };
  const isConst = (n) => {
    switch (n.k) {
      case 'var': return false;
      case 'add': case 'mul': return n.a.every(isConst);
      case 'pow': return isConst(n.b) && isConst(n.e);
      case 'fn': return isConst(n.a);
      default: return true;
    }
  };
  A.dep = dep; A.isConst = isConst;
  const mapTree = (n, f) => {
    const r = f(n); if (r) return r;
    switch (n.k) {
      case 'add': case 'mul': return { k: n.k, a: n.a.map((t) => mapTree(t, f)) };
      case 'pow': return { k: 'pow', b: mapTree(n.b, f), e: mapTree(n.e, f) };
      case 'fn': return Object.assign({}, n, { a: mapTree(n.a, f) });
      default: return n;
    }
  };
  A.mapTree = mapTree;
  A.subst = (n, v, val) => S(mapTree(n, (t) => (t.k === 'var' && t.name === v ? C(val) : null)));

  // ---------- evaluasi numerik (closure terkompilasi) ----------
  function compileFn(n, vars = ['x']) {
    const rec = (n) => {
      switch (n.k) {
        case 'num': { const v = n.q.v; return () => v; }
        case 'sym': { const v = n.name === 'pi' ? Math.PI : n.name === 'inf' ? Infinity : Math.E; return () => v; }
        case 'var': {
          const i = vars.indexOf(n.name);
          if (i < 0) throw new Error('variabel tak dikenal: ' + n.name);
          return i === 0 ? (a) => a : i === 1 ? (a, b) => b : i === 2 ? (a, b, c) => c : (a, b, c, d) => d;
        }
        case 'add': { const cs = n.a.map(rec); return (a, b, c, d) => { let s = 0; for (let i = 0; i < cs.length; i++) s += cs[i](a, b, c, d); return s; }; }
        case 'mul': { const cs = n.a.map(rec); return (a, b, c, d) => { let s = 1; for (let i = 0; i < cs.length; i++) s *= cs[i](a, b, c, d); return s; }; }
        case 'pow': {
          const cb = rec(n.b);
          if (n.e.k === 'num') {
            const p = n.e.q.n, r = n.e.q.d, ev = n.e.q.v;
            if (r === 1) return (a, b, c, d) => Math.pow(cb(a, b, c, d), p);
            if (r % 2 === 1) return (a, b, c, d) => { const x = cb(a, b, c, d); return x < 0 ? (p % 2 !== 0 ? -1 : 1) * Math.pow(-x, ev) : Math.pow(x, ev); };
            return (a, b, c, d) => Math.pow(cb(a, b, c, d), ev);
          }
          const ce = rec(n.e);
          return (a, b, c, d) => Math.pow(cb(a, b, c, d), ce(a, b, c, d));
        }
        case 'fn': {
          const ca = rec(n.a);
          const F = {
            sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x), sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x),
            asin: Math.asin, acos: Math.acos, atan: Math.atan, ln: Math.log, exp: Math.exp, abs: Math.abs, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
          };
          if (n.name === 'log') { const lb = Math.log(n.base); return (a, b, c, d) => Math.log(ca(a, b, c, d)) / lb; }
          const f = F[n.name]; if (!f) throw new Error('fungsi tak dikenal: ' + n.name);
          return (a, b, c, d) => f(ca(a, b, c, d));
        }
      }
    };
    return rec(n);
  }
  A.compile = compileFn;
  A.evalAt = (n, env = {}) => { const vars = Object.keys(env); return compileFn(n, vars)(...vars.map((k) => env[k])); };
  A.constVal = (n) => compileFn(n, [])();

  // ---------- penyederhana ----------
  const primes = (n) => { const f = {}; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; } if (n > 1) f[n] = (f[n] || 0) + 1; return f; };
  // q^(e) untuk q, e rasional; hasil dirasionalkan otomatis: coef * radikand^(1/r)
  function numPow(q, e) {
    if (e.isInt()) return numQ(q.pow(e.n));
    if (q.isZero()) return num(0);
    const p = e.n, r = e.d;
    let sgn = 1;
    if (q.sign() < 0) { if (r % 2 === 0) return { k: 'pow', b: numQ(q), e: numQ(e) }; sgn = Math.abs(p) % 2 === 1 ? -1 : 1; q = q.abs(); }
    const fa = primes(q.n), fb = primes(q.d), ex = {};
    for (const k in fa) ex[k] = (ex[k] || 0) + fa[k] * p;
    for (const k in fb) ex[k] = (ex[k] || 0) - fb[k] * p;
    let coef = new Q(sgn), rad = 1;
    for (const k in ex) {
      const E = ex[k], w = Math.floor(E / r), rem = E - w * r;
      coef = coef.mul(new Q(Number(k)).pow(w)); rad *= Math.pow(Number(k), rem);
    }
    if (rad === 1) return numQ(coef);
    const radN = pow(num(rad), num(1, r));
    return coef.isOne() ? radN : { k: 'mul', a: [numQ(coef), radN] };
  }
  const piMultiple = (v) => { const t = v / Math.PI; for (const d of [1, 2, 3, 4, 6, 12]) { const m = Math.round(t * d); if (Math.abs(t * d - m) < 1e-10) return new Q(m, d); } return null; };
  const SQ = (k, d) => ({ k: 'mul', a: [num(1, d), pow(num(k), num(1, 2))] });
  const sinTab = { 0: num(0), 1: num(0), '1/2': num(1), '1/6': num(1, 2), '1/4': SQ(2, 2), '1/3': SQ(3, 2), '1/12': null };
  function trigExact(name, th) { // th = Q (kelipatan pi)
    let m = th.n % (2 * th.d); if (m < 0) m += 2 * th.d; const t = new Q(m, th.d); // 0 <= t < 2
    const sinOf = (u) => { // u in [0,2)
      let s = 1; if (u.cmp(1) >= 0) { s = -1; u = u.sub(1); }
      if (u.cmp(new Q(1, 2)) > 0) u = new Q(1).sub(u);
      const k = u.toString(); const base = k === '0' ? num(0) : k === '1/2' ? num(1) : k === '1/6' ? num(1, 2) : k === '1/4' ? SQ(2, 2) : k === '1/3' ? SQ(3, 2) : null;
      if (!base) return null; return s === 1 ? base : S(mul(-1, base));
    };
    if (name === 'sin') return sinOf(t);
    if (name === 'cos') return sinOf(t.add(new Q(1, 2)).sub(t.add(new Q(1, 2)).cmp(2) >= 0 ? 2 : 0));
    if (name === 'tan') { const s = sinOf(t), c = trigExact('cos', th); if (!s || !c || (c.k === 'num' && c.q.isZero())) return null; return S(mul(s, pow(c, -1))); }
    return null;
  }
  function invTrigExact(name, v) {
    const T = (m, d) => S(mul(num(m, d), sym('pi')));
    const near = (a, b) => Math.abs(a - b) < 1e-12;
    if (v < -1e-12) { // simetri: atan, asin ganjil; acos(-z) = pi - acos(z)
      const r = invTrigExact(name, -v);
      if (!r) return null;
      if (name === 'acos') return S(sub(sym('pi'), r));
      return S(neg(r));
    }
    if (name === 'atan') { if (near(v, 0)) return num(0); if (near(v, 1)) return T(1, 4); if (near(v, Math.sqrt(3))) return T(1, 3); if (near(v, 1 / Math.sqrt(3))) return T(1, 6); }
    if (name === 'asin') { if (near(v, 0)) return num(0); if (near(v, 1)) return T(1, 2); if (near(v, 0.5)) return T(1, 6); if (near(v, Math.SQRT1_2)) return T(1, 4); if (near(v, Math.sqrt(3) / 2)) return T(1, 3); }
    if (name === 'acos') { if (near(v, 1)) return num(0); if (near(v, 0)) return T(1, 2); if (near(v, 0.5)) return T(1, 3); if (near(v, Math.SQRT1_2)) return T(1, 4); if (near(v, Math.sqrt(3) / 2)) return T(1, 6); }
    return null;
  }
  const ODD = ['sin', 'tan', 'cot', 'csc', 'asin', 'atan', 'sinh', 'tanh'], EVEN = ['cos', 'sec', 'cosh', 'abs'];
  function Sfn(n) {
    const a = S(n.a), name = n.name;
    if (isConst(a)) {
      const v = A.constVal(a);
      if (Number.isFinite(v)) {
        if (name === 'ln' && Math.abs(v - 1) < 1e-14) return num(0);
        if (name === 'ln' && Math.abs(v - Math.E) < 1e-14 && a.k === 'sym') return num(1);
        if (name === 'exp' && v === 0) return num(1);
        if (name === 'exp' && v === 1) return sym('e');
        if (name === 'sinh' && v === 0) return num(0);
        if (name === 'cosh' && v === 0) return num(1);
        if (name === 'tanh' && v === 0) return num(0);
        if (name === 'abs' && a.k === 'num') return numQ(a.q.abs());
        if (name === 'abs') return v >= 0 ? a : S(neg(a));
        if (['sec', 'csc', 'cot'].includes(name)) {
          const th = v === 0 ? new Q(0) : piMultiple(v);
          if (th) {
            const zero = (z) => !z || (z.k === 'num' && z.q.isZero());
            if (name === 'cot') { const sn = trigExact('sin', th), cs = trigExact('cos', th); if (!zero(sn) && cs) return S(mul(cs, pow(sn, -1))); }
            else { const base = trigExact(name === 'sec' ? 'cos' : 'sin', th); if (!zero(base)) return S(pow(base, -1)); }
          }
        }
        if (['sin', 'cos', 'tan'].includes(name)) {
          const th = v === 0 ? new Q(0) : piMultiple(v);
          if (th) { const r = trigExact(name, th); if (r) return r; }
        }
        if (['asin', 'acos', 'atan'].includes(name)) { const r = invTrigExact(name, v); if (r) return r; }
      }
    }
    if (name === 'ln' && a.k === 'fn' && a.name === 'exp') return a.a;
    if (name === 'exp' && a.k === 'fn' && a.name === 'ln') return a.a;
    if (name === 'exp' && a.k === 'mul' && a.a.length === 2 && a.a[0].k === 'num' && a.a[1].k === 'fn' && a.a[1].name === 'ln' && a.a[0].q.isInt()) return S(pow(a.a[1].a, a.a[0].q));
    if (a.k === 'num' && a.q.sign() < 0) { // fungsi ganjil/genap dari bilangan negatif
      if (ODD.includes(name)) return S(mul(-1, fn(name, numQ(a.q.abs()))));
      if (EVEN.includes(name) && name !== 'abs') return fn(name, numQ(a.q.abs()));
    }
    if (a.k === 'mul' && a.a[0].k === 'num' && a.a[0].q.sign() < 0) {
      if (ODD.includes(name)) return S(mul(-1, fn(name, S(neg(a)))));
      if (EVEN.includes(name)) return fn(name, S(neg(a)));
    }
    if (a.k === 'num' && a.q.sign() < 0 && name === 'abs') return numQ(a.q.abs());
    return Object.assign({}, n, { a });
  }
  function Spow(n) {
    const b = S(n.b), e = S(n.e);
    if (e.k === 'num') { if (e.q.isZero()) return num(1); if (e.q.isOne()) return b; }
    if (b.k === 'num') {
      if (b.q.isOne()) return num(1);
      if (b.q.isZero() && e.k === 'num' && e.q.sign() > 0) return num(0);
      if (e.k === 'num') return numPow(b.q, e.q);
    }
    if (b.k === 'sym' && b.name === 'e') return Sfn(fn('exp', e));
    if (e.k === 'num' && e.q.isInt()) {
      if (b.k === 'pow') return Spow(pow(b.b, S(mul(b.e, e))));
      if (b.k === 'mul') return S(mul(...b.a.map((f) => pow(f, e))));
      if (b.k === 'fn' && b.name === 'exp') return Sfn(fn('exp', S(mul(b.a, e))));
    }
    if (e.k === 'num' && !e.q.isInt() && b.k === 'mul' && b.a[0].k === 'num' && b.a[0].q.sign() > 0) {
      return S(mul(numPow(b.a[0].q, e.q), pow(b.a.length === 2 ? b.a[1] : { k: 'mul', a: b.a.slice(1) }, e)));
    }
    return { k: 'pow', b, e };
  }
  const rankF = (f) => {
    if (f.k === 'sym') return 0;
    if (f.k === 'var') return 1;
    if (f.k === 'pow') { if (f.b.k === 'var') return 1; if (f.b.k === 'fn') return rankF(f.b); if (f.b.k === 'num' || f.b.k === 'sym') return 3; return 2; }
    if (f.k === 'fn') return f.name === 'exp' ? 3 : 4;
    return 2;
  };
  const FO = { exp: 0, ln: 1, sin: 2, cos: 3, tan: 4, cot: 5, sec: 6, csc: 7, asin: 8, acos: 9, atan: 10, sinh: 11, cosh: 12, tanh: 13, abs: 14, log: 15 };
  const fnOf = (f) => (f.k === 'fn' ? f.name : f.k === 'pow' && f.b.k === 'fn' ? f.b.name : null);
  const cmpFactor = (a, b) => {
    const ra = rankF(a), rb = rankF(b); if (ra !== rb) return ra - rb;
    const fa = fnOf(a), fb = fnOf(b);
    if (fa && fb && fa !== fb) return (FO[fa] ?? 50) - (FO[fb] ?? 50);
    const ka = key(a), kb = key(b); return ka < kb ? -1 : ka > kb ? 1 : 0;
  };
  function Smul(n) {
    const flat = [];
    (function walk(list) { for (const t of list) { const s = S(t); if (s.k === 'mul') walk(s.a); else flat.push(s); } })(n.a);
    let coef = new Q(1); const facs = [];
    for (const f of flat) { if (f.k === 'num') coef = coef.mul(f.q); else facs.push(f); }
    if (coef.isZero()) return num(0);
    const groups = new Map(), order = [];
    for (const f of facs) {
      let b = f, e = num(1);
      if (f.k === 'pow') { b = f.b; e = f.e; } else if (f.k === 'fn' && f.name === 'exp') { b = sym('e'); e = f.a; }
      const kk = key(b);
      if (!groups.has(kk)) { groups.set(kk, { b, es: [] }); order.push(kk); }
      groups.get(kk).es.push(e);
    }
    const out = [];
    for (const kk of order) {
      const g = groups.get(kk);
      const e = g.es.length === 1 ? g.es[0] : S(add(...g.es));
      const p = Spow({ k: 'pow', b: g.b, e });
      if (p.k === 'num') coef = coef.mul(p.q);
      else if (p.k === 'mul') { for (const q of p.a) { if (q.k === 'num') coef = coef.mul(q.q); else out.push(q); } }
      else out.push(p);
    }
    if (coef.isZero()) return num(0);
    out.sort(cmpFactor);
    const all = coef.isOne() ? out : [numQ(coef)].concat(out);
    if (all.length === 0) return num(1);
    return all.length === 1 ? all[0] : { k: 'mul', a: all };
  }
  // profil suku untuk pengurutan: polinom turun menurut derajat, lalu lainnya
  function termProfile(t) {
    let rest = t; if (t.k === 'mul' && t.a[0].k === 'num') rest = t.a.length === 2 ? t.a[1] : { k: 'mul', a: t.a.slice(1) };
    const fs = rest.k === 'mul' ? rest.a : [rest]; let deg = 0, poly = true;
    for (const f of fs) {
      if (f.k === 'var') deg += 1;
      else if (f.k === 'pow' && f.b.k === 'var' && f.e.k === 'num') deg += f.e.q.v;
      else if (f.k === 'sym') deg += 0;
      else poly = false;
    }
    return { poly, deg, rest };
  }
  const cmpTerm = (a, b) => {
    const pa = termProfile(a), pb = termProfile(b);
    if (pa.poly !== pb.poly) return pa.poly ? -1 : 1;
    if (pa.poly && pa.deg !== pb.deg) return pb.deg - pa.deg;
    const ka = key(pa.rest), kb = key(pb.rest); return ka < kb ? -1 : ka > kb ? 1 : 0;
  };
  function Sadd(n) {
    const flat = [];
    (function walk(list) { for (const t of list) { const s = S(t); if (s.k === 'add') walk(s.a); else flat.push(s); } })(n.a);
    let c = new Q(0); const terms = new Map(), order = [];
    for (const t of flat) {
      if (t.k === 'num') { c = c.add(t.q); continue; }
      let coef = new Q(1), rest = t;
      if (t.k === 'mul' && t.a[0].k === 'num') { coef = t.a[0].q; rest = t.a.length === 2 ? t.a[1] : { k: 'mul', a: t.a.slice(1) }; }
      const kk = key(rest);
      if (!terms.has(kk)) { terms.set(kk, { rest, coef: new Q(0) }); order.push(kk); }
      terms.get(kk).coef = terms.get(kk).coef.add(coef);
    }
    const out = [];
    for (const kk of order) {
      const t = terms.get(kk); if (t.coef.isZero()) continue;
      out.push(t.coef.isOne() ? t.rest : { k: 'mul', a: [numQ(t.coef)].concat(t.rest.k === 'mul' ? t.rest.a : [t.rest]) });
    }
    out.sort(cmpTerm);
    if (!c.isZero()) out.push(numQ(c));
    if (out.length === 0) return num(0);
    return out.length === 1 ? out[0] : { k: 'add', a: out };
  }
  function S(n) {
    switch (n.k) {
      case 'num': case 'sym': case 'var': return n;
      case 'fn': return Sfn(n);
      case 'pow': return Spow(n);
      case 'mul': return Smul(n);
      case 'add': return Sadd(n);
    }
    throw new Error('simpul tak dikenal: ' + n.k);
  }
  A.S = S;

  function expand(n) {
    n = S(n);
    switch (n.k) {
      case 'add': return S(add(...n.a.map(expand)));
      case 'mul': {
        let terms = [num(1)];
        for (const f of n.a.map(expand)) {
          const fs = f.k === 'add' ? f.a : [f]; const nt = [];
          for (const t of terms) for (const g of fs) nt.push(mul(t, g));
          terms = nt;
        }
        return S(add(...terms));
      }
      case 'pow': {
        if (n.e.k === 'num' && n.e.q.isInt() && n.e.q.n >= 2 && n.e.q.n <= 8 && n.b.k === 'add') {
          const r = expand(n.b); let acc = r;
          for (let i = 1; i < n.e.q.n; i++) acc = expand(mul(acc, r));
          return acc;
        }
        return S(pow(expand(n.b), n.e));
      }
      case 'fn': return isConst(n.a) ? S(fn(n.name, expand(n.a))) : n; // argumen konstan ikut dijabarkan: ln((2sqrt3-1)^2+...) -> ln 16
      default: return n;
    }
  }
  A.expand = expand;

  // ---------- turunan simbolik ----------
  function D(n, v) {
    switch (n.k) {
      case 'num': case 'sym': return num(0);
      case 'var': return num(n.name === v ? 1 : 0);
      case 'add': return S(add(...n.a.map((t) => D(t, v))));
      case 'mul': return S(add(...n.a.map((f, i) => mul(...n.a.map((g, j) => (i === j ? D(g, v) : g))))));
      case 'pow': {
        const { b, e } = n, hb = dep(b, v), he = dep(e, v);
        if (!he) return S(mul(e, pow(b, S(sub(e, 1))), D(b, v)));
        if (!hb) return S(mul(n, A.ln(b), D(e, v)));
        return S(mul(n, add(mul(D(e, v), A.ln(b)), mul(e, D(b, v), pow(b, -1)))));
      }
      case 'fn': {
        const u = n.a, du = D(u, v); let o;
        switch (n.name) {
          case 'sin': o = A.cos(u); break;
          case 'cos': o = neg(A.sin(u)); break;
          case 'tan': o = pow(A.sec(u), 2); break;
          case 'cot': o = neg(pow(A.csc(u), 2)); break;
          case 'sec': o = mul(A.sec(u), A.tan(u)); break;
          case 'csc': o = neg(mul(A.csc(u), A.cot(u))); break;
          case 'asin': o = pow(sub(1, pow(u, 2)), num(-1, 2)); break;
          case 'acos': o = neg(pow(sub(1, pow(u, 2)), num(-1, 2))); break;
          case 'atan': o = pow(add(1, pow(u, 2)), -1); break;
          case 'ln': o = pow(u, -1); break;
          case 'exp': o = n; break;
          case 'abs': o = mul(u, pow(A.abs(u), -1)); break;
          case 'sinh': o = A.cosh(u); break;
          case 'cosh': o = A.sinh(u); break;
          case 'tanh': o = pow(A.cosh(u), -2); break;
          case 'log': o = pow(mul(u, A.ln(n.base)), -1); break;
          default: throw new Error('turunan fn ' + n.name);
        }
        return S(mul(o, du));
      }
    }
  }
  A.D = (n, v = 'x') => D(S(n), v);
  A.DN = (n, v, k) => { let r = S(n); for (let i = 0; i < k; i++) r = D(r, v); return r; };

  // ---------- polinom (array Q, indeks = derajat) ----------
  const P = (KC.P = {});
  const trim = (a) => { a = a.slice(); while (a.length > 1 && a[a.length - 1].isZero()) a.pop(); return a; };
  P.of = (arr) => trim(arr.map(Q.c));
  P.add = (a, b) => { const n = Math.max(a.length, b.length), r = []; for (let i = 0; i < n; i++) r.push((a[i] || new Q(0)).add(b[i] || new Q(0))); return trim(r); };
  P.neg = (a) => a.map((c) => c.neg());
  P.sub = (a, b) => P.add(a, P.neg(b));
  P.mul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0).map(() => new Q(0)); a.forEach((x, i) => b.forEach((y, j) => (r[i + j] = r[i + j].add(x.mul(y))))); return trim(r); };
  P.scale = (a, c) => trim(a.map((x) => x.mul(c)));
  P.deriv = (a) => (a.length === 1 ? [new Q(0)] : trim(a.slice(1).map((c, i) => c.mul(i + 1))));
  P.integ = (a) => [new Q(0)].concat(a.map((c, i) => c.div(i + 1)));
  P.eval = (a, x) => { x = Q.c(x); let r = new Q(0); for (let i = a.length - 1; i >= 0; i--) r = r.mul(x).add(a[i]); return r; };
  P.evalN = (a, x) => { let r = 0; for (let i = a.length - 1; i >= 0; i--) r = r * x + a[i].v; return r; };
  P.deg = (a) => trim(a).length - 1;
  P.fromRoots = (roots, lead = 1) => roots.reduce((p, r) => P.mul(p, P.of([Q.c(r).neg(), 1])), P.of([lead]));
  P.pow = (a, k) => { let r = P.of([1]); for (let i = 0; i < k; i++) r = P.mul(r, a); return r; };
  P.compose = (a, b) => { let r = P.of([0]); for (let i = a.length - 1; i >= 0; i--) r = P.add(P.mul(r, b), P.of([a[i]])); return r; };
  P.toAst = (a, v = 'x') => S(add(...a.map((c, i) => mul(numQ(c), pow(V(v), i)))));
  P.fromAst = (n, v = 'x') => {
    n = expand(n); const terms = n.k === 'add' ? n.a : [n]; const co = {};
    for (const t of terms) {
      let c = new Q(1), k = 0; const fs = t.k === 'mul' ? t.a : [t];
      for (const f of fs) {
        if (f.k === 'num') c = c.mul(f.q);
        else if (f.k === 'var' && f.name === v) k += 1;
        else if (f.k === 'pow' && f.b.k === 'var' && f.b.name === v && f.e.k === 'num' && f.e.q.isInt() && f.e.q.n >= 0) k += f.e.q.n;
        else return null;
      }
      co[k] = (co[k] || new Q(0)).add(c);
    }
    const deg = Math.max(0, ...Object.keys(co).map(Number)); const r = [];
    for (let i = 0; i <= deg; i++) r.push(co[i] || new Q(0));
    return trim(r);
  };
})();

;
