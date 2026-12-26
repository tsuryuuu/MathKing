/* gen_01lib.js */
/* gen_01lib.js: pembantu bersama untuk generator tahap lanjut (objek KC.L). Dimuat setelah gen_00util.js. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G, T = KC.T, C = A.C;
  const L = (KC.L = {});
  const qq = (n, d = 1) => new Q(n, d);
  L.q = qq;
  L.qc = (z) => (z instanceof Q ? z : qq(z, 1));

  // tanda kurung hanya bila perlu (ada + atau - di tingkat atas, atau diawali -)
  L.needP = (s) => { let d = 0; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === '{') d++; else if (ch === '}') d--; else if (d === 0 && (ch === '+' || ch === '-')) return true; } return false; };
  L.pr = (s) => (L.needP(s) ? '\\left(' + s + '\\right)' : s);
  L.eq2 = (a, b) => (a.replace(/\s+/g, '') === b.replace(/\s+/g, '') ? b : a + '=' + b);

  // polinom dengan koefisien menaik (Q atau bilangan): nilai di titik (Q), turunan, TeX
  L.pev = (c, x) => { const xx = L.qc(x); let s = qq(0); for (let i = c.length - 1; i >= 0; i--) s = s.mul(xx).add(L.qc(c[i])); return s; };
  L.pder = (c) => c.slice(1).map((z, i) => L.qc(z).mul(i + 1));
  L.ptex = (c) => T(G.poly(c));
  L.fnum = (c) => (x) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * x + L.qc(c[i]).v; return s; };
  L.qt = (z) => KC.qtex(L.qc(z));
  // faktor (x - a) untuk TeX: a=0 -> x
  L.fac = (a) => (a === 0 ? 'x' : '(x' + (a < 0 ? '+' : '-') + Math.abs(a) + ')');

  // soal bilangan: jawaban + pengecoh [[nilai, why]] (bilangan, Q, atau AST); disaring berbeda dari jawaban dan satu sama lain
  L.numSpec = function (r, o) {
    const ansAst = G.tidy(C(o.ans)), val = A.constVal(ansAst), out = [];
    for (const [m, why] of o.mist) {
      let w, v; try { w = G.tidy(C(m)); v = A.constVal(w); } catch (e) { continue; }
      if (!Number.isFinite(v) || KC.close(v, val, 1e-7, 1e-9) || out.some((z) => KC.close(A.constVal(z.ast), v, 1e-7, 1e-9))) continue;
      if (T(w).length > 46 && T(ansAst).length < 30) continue;
      out.push({ ast: w, why });
    }
    if (out.length < 3) throw new Error('pengecoh kurang');
    return { stem: o.stem, options: [{ ast: ansAst, ok: true, why: o.okWhy }].concat(r.shuffle(out).slice(0, 4)), typed: o.typed === undefined ? { kind: 'number', value: val } : o.typed, intuition: o.intuition, steps: o.steps, hints: o.hints, verify: o.verify, plot: o.plot };
  };

  // soal pilihan dengan isi TeX/teks: ok:{tex|text, why}, bad:[{tex|text, why}] (dibuang bila kembar isi)
  L.mcSpec = function (r, o) {
    const key = (z) => (z.tex != null ? 'T' + z.tex.replace(/\s+/g, '') : 'X' + z.text);
    const seen = new Set([key(o.ok)]), bad = [];
    for (const b of o.bad) { const k = key(b); if (seen.has(k)) continue; seen.add(k); bad.push(b); }
    if (bad.length < 3) throw new Error('pengecoh kurang');
    return { stem: o.stem, options: [Object.assign({}, o.ok, { ok: true })].concat(r.shuffle(bad).slice(0, 4).map((b) => Object.assign({}, b, { ok: false }))), typed: o.typed === undefined ? null : o.typed, intuition: o.intuition, steps: o.steps, hints: o.hints, verify: o.verify, plot: o.plot, vars: o.vars };
  };

  // selang dalam TeX dari daftar bagian [[lo,hi],...]; lo/hi: bilangan, Q, AST (konstan), atau -Infinity/Infinity
  L.ivTex = (parts) => parts.map(([lo, hi]) => {
    const f = (z, left) => (z === -Infinity ? '-\\infty' : z === Infinity ? '\\infty' : T(G.tidy(C(z))));
    return '(' + f(lo) + ',' + f(hi) + ')';
  }).join('\\cup ');
})();

;
