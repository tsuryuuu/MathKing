/* tex.js */
/* tex.js: pencetak LaTeX dari AST. Prioritas: 1 jumlah/negatif, 2 hasil kali/pecahan, 3 pangkat, 4 fungsi, 5 atom. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q;
  const VARTEX = { theta: '\\theta', th: '\\theta', alpha: '\\alpha', beta: '\\beta', lambda: '\\lambda', phi: '\\phi' };
  const FN = { sin: '\\sin', cos: '\\cos', tan: '\\tan', cot: '\\cot', sec: '\\sec', csc: '\\csc', asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan', ln: '\\ln', sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh' };

  const isNegCoef = (n) => (n.k === 'num' && n.q.sign() < 0) || (n.k === 'mul' && n.a[0].k === 'num' && n.a[0].q.sign() < 0);
  const negate = (n) => {
    if (n.k === 'num') return A.numQ(n.q.neg());
    const c = n.a[0].q.neg(), rest = n.a.slice(1);
    if (c.isOne()) return rest.length === 1 ? rest[0] : { k: 'mul', a: rest };
    return { k: 'mul', a: [A.numQ(c)].concat(rest) };
  };
  const paren = (s) => (/\\frac|\\int|\\sum|\\sqrt|\\left|\\lim/.test(s) ? '\\left(' + s + '\\right)' : '(' + s + ')');
  const bareArg = (a) => {
    if (a.k === 'var' || a.k === 'sym') return true;
    if (a.k === 'num') return a.q.isInt() && a.q.n >= 0;
    if (a.k === 'fn' && a.name === 'abs') return true;
    if (a.k === 'mul' && a.a.length === 2 && a.a[0].k === 'num' && a.a[0].q.isInt() && a.a[0].q.n > 0 && (a.a[1].k === 'var' || a.a[1].k === 'sym')) return true;
    return false;
  };

  function node(n) {
    switch (n.k) {
      case 'num': {
        const q = n.q;
        if (q.isInt()) return { s: String(q.n), p: q.n < 0 ? 1 : 5 };
        return { s: (q.n < 0 ? '-' : '') + '\\frac{' + Math.abs(q.n) + '}{' + q.d + '}', p: q.n < 0 ? 1 : 2 };
      }
      case 'sym': return { s: n.name === 'pi' ? '\\pi' : n.name === 'inf' ? '\\infty' : 'e', p: 5 };
      case 'var': return { s: VARTEX[n.name] || n.name, p: 5 };
      case 'add': {
        let s = '';
        n.a.forEach((t, i) => {
          if (i === 0) s += node(t).s;
          else if (isNegCoef(t)) s += ' - ' + wrap(negate(t), 2);
          else s += ' + ' + wrap(t, 2);
        });
        return { s, p: 1 };
      }
      case 'mul': return mulNode(n);
      case 'pow': return powNode(n);
      case 'fn': return fnNode(n);
    }
    throw new Error('tex: simpul ' + n.k);
  }
  function wrap(n, min) { const r = node(n); return r.p < min ? paren(r.s) : r.s; }
  const startsDigit = (s) => /^[0-9]/.test(s);

  function facStr(f) {
    // faktor dalam hasil kali: jumlah dibungkus kurung
    if (f.k === 'add') return { s: paren(node(f).s), kind: 'paren' };
    if (f.k === 'mul') return { s: paren(node(f).s), kind: 'paren' };
    const r = node(f);
    if (r.p < 2) return { s: paren(r.s), kind: 'paren' };
    return { s: r.s, kind: f.k === 'fn' && f.name !== 'exp' && f.name !== 'abs' && !r.s.endsWith(')') && !r.s.endsWith('\\right)') ? 'fnbare' : f.k };
  }
  function join(parts) {
    let out = '';
    parts.forEach((p, i) => {
      if (i > 0) {
        const prev = parts[i - 1];
        if (startsDigit(p.s)) out += ' \\cdot ';
        else if (prev.kind === 'fnbare') out += '\\,';
        else if (prev.kind === 'paren' && p.kind === 'paren') out += '';
      }
      if (/\\[A-Za-z]+$/.test(out) && /^[A-Za-z]/.test(p.s)) out += ' '; // \pi e^{..}: jangan sampai tercetak \pie
      out += p.s;
    });
    return out;
  }
  function mulNode(n) {
    let coef = new Q(1); const nu = [], de = [];
    for (const f of n.a) {
      if (f.k === 'num') { coef = coef.mul(f.q); continue; }
      if (f.k === 'pow' && f.e.k === 'num' && f.e.q.sign() < 0) { const pe = f.e.q.neg(); de.push(pe.isOne() ? f.b : { k: 'pow', b: f.b, e: A.numQ(pe) }); continue; }
      nu.push(f);
    }
    if (coef.isZero()) return { s: '0', p: 5 };
    const sign = coef.sign() < 0 ? '-' : '', ca = coef.abs();
    const numParts = nu.map(facStr); if (ca.n !== 1 || numParts.length === 0) numParts.unshift({ s: String(ca.n), kind: 'num' });
    let body;
    if (de.length === 0 && ca.d === 1) {
      if (numParts.length === 1 && numParts[0].kind === 'paren' && nu.length === 1 && sign === '') return { s: node(nu[0]).s, p: node(nu[0]).p };
      body = join(numParts);
      return { s: sign + body, p: sign ? 1 : 2 };
    }
    const denParts = de.map(facStr); if (ca.d !== 1) denParts.unshift({ s: String(ca.d), kind: 'num' });
    const numS = nu.length === 1 && ca.n === 1 ? node(nu[0]).s : join(numParts);
    const denS = de.length === 1 && ca.d === 1 ? node(de[0]).s : join(denParts);
    return { s: sign + '\\frac{' + numS + '}{' + denS + '}', p: sign ? 1 : 2 };
  }
  function expStr(e) {
    if (e.k === 'num' && !e.q.isInt()) return (e.q.n < 0 ? '-' : '') + Math.abs(e.q.n) + '/' + e.q.d;
    return node(e).s;
  }
  function powNode(n) {
    const b = n.b, e = n.e;
    if (e.k === 'num') {
      const q = e.q;
      if (q.n === 1 && q.d >= 2) return { s: q.d === 2 ? '\\sqrt{' + node(b).s + '}' : '\\sqrt[' + q.d + ']{' + node(b).s + '}', p: 5 };
      if (q.sign() < 0) {
        const pe = q.neg(); const den = pe.isOne() ? node(b).s : node({ k: 'pow', b, e: A.numQ(pe) }).s;
        return { s: '\\frac{1}{' + den + '}', p: 2 };
      }
      if (b.k === 'fn' && FN[b.name] && q.isInt() && q.n > 0) {
        const a = b.a; const as = bareArg(a) ? ' ' + node(a).s : paren(node(a).s);
        return { s: FN[b.name] + '^{' + q.n + '}' + as, p: 4 };
      }
    }
    const bn = node(b); const bs = bn.p < 5 ? paren(bn.s) : bn.s;
    return { s: bs + '^{' + expStr(e) + '}', p: 3 };
  }
  function fnNode(n) {
    const a = n.a;
    if (n.name === 'exp') return { s: 'e^{' + node(a).s + '}', p: 3 };
    if (n.name === 'abs') return { s: '\\left|' + node(a).s + '\\right|', p: 5 };
    const nm = n.name === 'log' ? '\\log_{' + n.base + '}' : FN[n.name];
    if (!nm) throw new Error('tex: fungsi ' + n.name);
    if (bareArg(a)) return { s: nm + ' ' + node(a).s, p: 4 };
    return { s: nm + paren(node(a).s), p: 4 };
  }

  A.tex = (n) => {
    if (typeof n === 'number') n = A.num(n); else if (n instanceof Q) n = A.numQ(n);
    return node(n).s;
  };
  A.texQ = (q) => A.tex(A.numQ(Q.c(q)));
  A.texNeg = negate;
  A.isNegCoef = isNegCoef;
})();

/* teks polos (dapat dibaca kembali oleh parser) untuk uji bolak-balik */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q;
  function plain(n) {
    switch (n.k) {
      case 'num': return n.q.isInt() ? String(n.q.n) : '(' + n.q.n + '/' + n.q.d + ')';
      case 'sym': return n.name;
      case 'var': return n.name;
      case 'add': return '(' + n.a.map(plain).join(' + ') + ')';
      case 'mul': return '(' + n.a.map((f) => '(' + plain(f) + ')').join('*') + ')';
      case 'pow': return '(' + plain(n.b) + ')^(' + plain(n.e) + ')';
      case 'fn': return n.name === 'log' ? '(ln(' + plain(n.a) + ')/ln(' + n.base + '))' : n.name + '(' + plain(n.a) + ')';
    }
  }
  A.plain = plain;
})();

;
