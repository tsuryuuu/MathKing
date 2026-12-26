/* core.js */
/* core.js: PRNG berbenih, bilangan rasional, alat numerik independen. */
(function () {
  const KC = (globalThis.KC = globalThis.KC || {});

  // ---------- PRNG ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  class RNG {
    constructor(seed) { this.seed = seed >>> 0; this.f = mulberry32(this.seed); for (let i = 0; i < 4; i++) this.f(); }
    next() { return this.f(); }
    int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }
    nz(a, b) { let v; do { v = this.int(a, b); } while (v === 0); return v; }
    pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
    chance(p) { return this.next() < p; }
    sign() { return this.next() < 0.5 ? -1 : 1; }
    shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    sample(arr, k) { return this.shuffle(arr).slice(0, k); }
  }
  KC.RNG = RNG;

  // ---------- Rasional ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  class Q {
    constructor(n, d = 1) {
      if (d === 0) throw new Error('Q: pembagi nol');
      if (!Number.isFinite(n) || !Number.isFinite(d)) throw new Error('Q: bukan bilangan hingga');
      if (d < 0) { n = -n; d = -d; }
      const g = gcd(n, d) || 1;
      this.n = n / g; this.d = d / g;
      if (Math.abs(this.n) > 9007199254740991 || this.d > 9007199254740991) throw new Error('Q: overflow');
    }
    static c(x) { return x instanceof Q ? x : new Q(x); }
    add(o) { o = Q.c(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = Q.c(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = Q.c(o); return new Q(this.n * o.n, this.d * o.d); }
    div(o) { o = Q.c(o); return new Q(this.n * o.d, this.d * o.n); }
    neg() { return new Q(-this.n, this.d); }
    inv() { return new Q(this.d, this.n); }
    abs() { return new Q(Math.abs(this.n), this.d); }
    pow(k) { let r = new Q(1); const b = k < 0 ? this.inv() : this; for (let i = 0; i < Math.abs(k); i++) r = r.mul(b); return r; }
    eq(o) { o = Q.c(o); return this.n === o.n && this.d === o.d; }
    cmp(o) { o = Q.c(o); const l = this.n * o.d, r = o.n * this.d; return l < r ? -1 : l > r ? 1 : 0; }
    get v() { return this.n / this.d; }
    isInt() { return this.d === 1; }
    isZero() { return this.n === 0; }
    isOne() { return this.n === 1 && this.d === 1; }
    sign() { return Math.sign(this.n); }
    tex() {
      if (this.d === 1) return String(this.n);
      return (this.n < 0 ? '-' : '') + '\\frac{' + Math.abs(this.n) + '}{' + this.d + '}';
    }
    toString() { return this.d === 1 ? String(this.n) : this.n + '/' + this.d; }
  }
  KC.Q = Q;
  KC.gcd = gcd;
  KC.q = (n, d = 1) => new Q(n, d);
  KC.lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

  // ---------- Perbandingan ----------
  KC.close = (a, b, rel = 1e-6, abs = 1e-9) => {
    if (a === b) return true;
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    return Math.abs(a - b) <= Math.max(abs, rel * Math.max(Math.abs(a), Math.abs(b)));
  };

  // ---------- Alat numerik (independen dari mesin simbolik) ----------
  const N = (KC.num = {});

  // turunan: stensil 5 titik
  N.diff = (f, x, h = 1e-3) => (-f(x + 2 * h) + 8 * f(x + h) - 8 * f(x - h) + f(x - 2 * h)) / (12 * h);
  N.diff2 = (f, x, h = 1e-2) => (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h);
  N.diffN = (f, x, n, h) => {
    if (n === 0) return f(x);
    if (n === 1) return N.diff(f, x, h);
    const hh = h || 0.05;
    return (N.diffN(f, x + hh, n - 1, hh * 2) - N.diffN(f, x - hh, n - 1, hh * 2)) / (2 * hh);
  };
  N.partial = (f, point, i, h = 1e-3) => {
    const p1 = point.slice(), p2 = point.slice(), p3 = point.slice(), p4 = point.slice();
    p1[i] += 2 * h; p2[i] += h; p3[i] -= h; p4[i] -= 2 * h;
    return (-f(...p1) + 8 * f(...p2) - 8 * f(...p3) + f(...p4)) / (12 * h);
  };

  // integral: tanh-sinh (tahan singularitas ujung) + pemecahan di titik patah
  function tsFinite(f, a, b) {
    const m = (a + b) / 2, r = (b - a) / 2, h = 1 / 32, T = 3.4;
    let s = 0;
    for (let t = -T; t <= T + 1e-12; t += h) {
      const u = (Math.PI / 2) * Math.sinh(t);
      const ch = Math.cosh(u);
      const w = (Math.PI / 2) * Math.cosh(t) / (ch * ch);
      let x; // jarak ke ujung dihitung stabil: 1+tanh(u)=e^u/cosh u, 1-tanh(u)=e^-u/cosh u
      if (t < 0) x = a + (r * Math.exp(u)) / ch; else if (t > 0) x = b - (r * Math.exp(-u)) / ch; else x = m;
      if (!(x > a && x < b) && t !== 0) continue;
      const fx = f(x);
      if (!Number.isFinite(fx)) continue;
      s += fx * w;
    }
    return s * r * h;
  }
  N.integrate = (f, a, b, breaks) => {
    if (a === b) return 0;
    if (a > b) return -N.integrate(f, b, a, breaks);
    if (a === -Infinity && b === Infinity) return N.integrate(f, -Infinity, 0, breaks) + N.integrate(f, 0, Infinity, breaks);
    if (b === Infinity) return tsFinite((t) => { const x = a + t / (1 - t); return f(x) / ((1 - t) * (1 - t)); }, 0, 1);
    if (a === -Infinity) return tsFinite((t) => { const x = b - t / (1 - t); return f(x) / ((1 - t) * (1 - t)); }, 0, 1);
    const pts = [a].concat((breaks || []).filter((p) => p > a && p < b).sort((p, q) => p - q), [b]);
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) tot += tsFinite(f, pts[i], pts[i + 1]);
    return tot;
  };
  // integral lipat dua pada persegi panjang / daerah tipe I: y dari g1(x) ke g2(x)
  N.integrate2 = (f, a, b, g1, g2) => N.integrate((x) => N.integrate((y) => f(x, y), g1(x), g2(x)), a, b);
  N.integrate3 = (f, a, b, g1, g2, h1, h2) =>
    N.integrate((x) => N.integrate((y) => N.integrate((z) => f(x, y, z), h1(x, y), h2(x, y)), g1(x), g2(x)), a, b);

  // limit numerik: kembalikan {v, err}
  N.limit = (f, x0, dir = 0) => {
    const hs = [1e-2, 1e-3, 1e-4];
    const val = (h) => {
      if (dir === 0) { const l = f(x0 - h), r = f(x0 + h); return { l, r }; }
      const v = f(x0 + dir * h); return { l: v, r: v };
    };
    const a = val(hs[1]), b = val(hs[2]);
    const lv = b.l, rv = b.r;
    return { left: lv, right: rv, errL: Math.abs(a.l - b.l), errR: Math.abs(a.r - b.r), v: dir === 0 ? (Math.abs(lv - rv) < 1e-3 * Math.max(1, Math.abs(lv)) ? (lv + rv) / 2 : NaN) : lv };
  };
  N.limitInf = (f, sgn = 1) => {
    const xs = [1e3, 1e4, 1e5, 1e6].map((x) => sgn * x);
    const v = xs.map(f);
    return { values: v, v: v[3], err: Math.abs(v[3] - v[2]) };
  };

  // RK4 untuk sistem; fn(t, y[]) -> dy[]
  N.rk4 = (fn, t0, y0, t1, steps = 4000) => {
    let y = Array.isArray(y0) ? y0.slice() : [y0];
    const h = (t1 - t0) / steps; let t = t0;
    const add = (a, b, c) => a.map((v, i) => v + c * b[i]);
    for (let i = 0; i < steps; i++) {
      const k1 = fn(t, y), k2 = fn(t + h / 2, add(y, k1, h / 2)), k3 = fn(t + h / 2, add(y, k2, h / 2)), k4 = fn(t + h, add(y, k3, h));
      y = y.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      t += h;
    }
    return y;
  };

  N.bisect = (f, a, b, it = 200) => {
    let fa = f(a);
    for (let i = 0; i < it; i++) { const m = (a + b) / 2, fm = f(m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; }
    return (a + b) / 2;
  };
  // pindai ekstrem pada [a,b]
  N.scan = (f, a, b, n = 40001) => {
    let mn = Infinity, mx = -Infinity, xmn = a, xmx = a;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n, v = f(x);
      if (!Number.isFinite(v)) continue;
      if (v < mn) { mn = v; xmn = x; }
      if (v > mx) { mx = v; xmx = x; }
    }
    return { min: mn, max: mx, xmin: xmn, xmax: xmx };
  };
  // akar-akar f'(x)=0 dengan pindai perubahan tanda
  N.roots = (f, a, b, n = 4000) => {
    const out = []; let px = a, pv = f(a);
    for (let i = 1; i <= n; i++) {
      const x = a + ((b - a) * i) / n, v = f(x);
      if (Number.isFinite(pv) && Number.isFinite(v) && (pv === 0 || (pv < 0) !== (v < 0))) {
        if (pv === 0) out.push(px); else out.push(N.bisect(f, px, x));
      }
      px = x; pv = v;
    }
    return out;
  };
  N.sumSeries = (term, n0, n1) => { let s = 0; for (let n = n0; n <= n1; n++) s += term(n); return s; };
  N.fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };

  KC.fmt = (x, d = 6) => {
    if (x === Infinity) return '∞'; if (x === -Infinity) return '−∞';
    if (!Number.isFinite(x)) return 'tak terdefinisi';
    const s = Number(x.toFixed(d)).toString();
    return s.replace('-', '−');
  };
})();

;
