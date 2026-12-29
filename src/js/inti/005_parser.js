/* parser.js */
/* parser.js: membaca jawaban ketikan pengguna (mode isian) menjadi AST + pemeriksa kesetaraan numerik. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q;
  const FUNCS = { sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc', asin: 'asin', acos: 'acos', atan: 'atan', arcsin: 'asin', arccos: 'acos', arctan: 'atan', ln: 'ln', log: 'log10', exp: 'exp', sqrt: 'sqrt', abs: 'abs', sinh: 'sinh', cosh: 'cosh', tanh: 'tanh' };
  const WORDS = Object.keys(FUNCS).concat(['pi', 'inf']).sort((a, b) => b.length - a.length);

  function tokenize(src, vars, plusC) {
    let s = src.replace(/[−–—]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/π/g, ' pi ').replace(/√/g, ' sqrt ').replace(/∞/g, ' inf ')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/\{/g, '(').replace(/\}/g, ')').replace(/\[/g, '(').replace(/\]/g, ')');
    const toks = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++;
        if (s[j] === '.' ) { j++; while (j < s.length && /[0-9]/.test(s[j])) j++; }
        const t = s.slice(i, j); if (t === '.') throw new Error("Titik desimal harus diikuti angka");
        toks.push({ t: 'num', v: t }); i = j; continue;
      }
      if (/[a-zA-Z]/.test(c)) {
        let matched = null; const low = s.slice(i).toLowerCase();
        for (const w of WORDS) if (low.startsWith(w)) { matched = w; break; }
        if (matched) { toks.push({ t: FUNCS[matched] ? 'fn' : 'const', v: matched }); i += matched.length; continue; }
        const lc = c.toLowerCase();
        if (lc === 'e') { toks.push({ t: 'const', v: 'e' }); i++; continue; }
        if (plusC && lc === 'c' && !vars.includes(c) && !vars.includes(lc)) { toks.push({ t: 'czero' }); i++; continue; } // konstanta integrasi C -> 0 (beda konstanta dianggap setara)
        if (vars.includes(c) || vars.includes(lc)) { toks.push({ t: 'var', v: vars.includes(c) ? c : lc }); i++; continue; }
        throw new Error(vars.length ? "Huruf '" + c + "' belum dikenal. Gunakan variabel " + vars.join(', ') + ' atau fungsi seperti sin, cos, ln.' : "Jawaban ini berupa bilangan, jadi huruf '" + c + "' tidak dipakai. Gunakan angka, pi, e, sqrt(...), ln(...).");
      }
      if ('+-*/^(),=|'.includes(c)) { toks.push({ t: 'op', v: c }); i++; continue; }
      throw new Error("Simbol '" + c + "' tidak dikenali.");
    }
    return toks;
  }

  KC.parse = function (src, opts = {}) {
    const vars = opts.vars || ['x'];
    let s = String(src == null ? '' : src);
    if (opts.decimalComma !== false) s = s.replace(/(\d),(\d)/g, '$1.$2');
    if (opts.stripY !== false) s = s.replace(/^\s*(y|f\s*\(\s*x\s*\)|f)\s*=\s*/i, '');
    const toks = tokenize(s, vars, opts.plusC); let p = 0;
    if (!toks.length) throw new Error('Jawabanmu masih kosong.');
    const peek = () => toks[p], isOp = (v) => toks[p] && toks[p].t === 'op' && toks[p].v === v;
    const startsAtom = () => { const t = toks[p]; return t && (t.t === 'num' || t.t === 'var' || t.t === 'const' || t.t === 'czero' || t.t === 'fn' || (t.t === 'op' && t.v === '(')); };
    function sum() {
      let left = term();
      while (isOp('+') || isOp('-')) { const op = toks[p++].v; const r = term(); left = op === '+' ? A.add(left, r) : A.sub(left, r); }
      return left;
    }
    function term() {
      let left = unary();
      for (;;) {
        if (isOp('*')) { p++; left = A.mul(left, unary()); }
        else if (isOp('/')) { p++; left = A.div(left, unary()); }
        else if (startsAtom()) left = A.mul(left, power());
        else break;
      }
      return left;
    }
    function unary() {
      if (isOp('-')) { p++; return A.neg(unary()); }
      if (isOp('+')) { p++; return unary(); }
      return power();
    }
    function power() {
      const base = atom();
      if (isOp('^')) { p++; const e = isOp('-') ? (p++, A.neg(powerExp())) : isOp('+') ? (p++, powerExp()) : powerExp(); return A.pow(base, e); }
      return base;
    }
    const powerExp = () => power();
    function bareArg() {
      let arg = noFuncPower();
      while (startsAtom() && peek().t !== 'fn') arg = A.mul(arg, noFuncPower());
      return arg;
    }
    function noFuncPower() {
      const base = atom(true);
      if (isOp('^')) { p++; const e = isOp('-') ? (p++, A.neg(power())) : power(); return A.pow(base, e); }
      return base;
    }
    function atom(noFn) {
      const t = toks[p];
      if (!t) throw new Error('Ekspresi belum lengkap: setelah operator harus ada angka, variabel, atau kurung.');
      if (t.t === 'num') {
        p++; const parts = t.v.split('.'); let frac = parts[1] || ''; if (parts[0].length + frac.length > 15) frac = frac.slice(0, Math.max(0, 15 - parts[0].length));
        return A.numQ(new Q(Number(parts[0] + frac), Math.pow(10, frac.length)));
      }
      if (t.t === 'var') { p++; return A.V(t.v); }
      if (t.t === 'czero') { p++; return A.num(0); }
      if (t.t === 'const') { p++; return t.v === 'pi' ? A.PI : t.v === 'inf' ? A.sym('inf') : A.E; }
      if (t.t === 'fn') {
        if (noFn) throw new Error('Fungsi ' + t.v + ' perlu tanda kurung, misalnya ' + t.v + '(x).');
        p++; let ex = null;
        if (isOp('^')) { p++; ex = isOp('-') ? (p++, A.neg(noFuncPower())) : atom(true); }
        let arg;
        if (isOp('(')) { p++; arg = sum(); if (!isOp(')')) throw new Error('Kurung belum ditutup.'); p++; }
        else if (startsAtom()) arg = bareArg();
        else throw new Error('Fungsi ' + t.v + ' belum punya isi, misalnya ' + t.v + '(x).');
        const f = FUNCS[t.v]; let node;
        if (f === 'sqrt') node = A.sqrt(arg); else if (f === 'log10') node = A.log(10, arg); else node = A.fn(f, arg);
        return ex ? A.pow(node, ex) : node;
      }
      if (t.t === 'op' && t.v === '(') { p++; const e = sum(); if (!isOp(')')) throw new Error('Kurung belum ditutup.'); p++; return e; }
      if (t.t === 'op' && t.v === '|') { p++; const e = sum(); if (!isOp('|')) throw new Error('Tanda |…| belum ditutup.'); p++; return A.abs(e); }
      if (t.t === 'op' && t.v === ')') throw new Error('Ada kurung tutup yang tidak berpasangan.');
      throw new Error("Simbol '" + t.v + "' tidak bisa ditempatkan di sini.");
    }
    const e = sum();
    if (p < toks.length) { const t = toks[p]; throw new Error(t.t === 'op' && t.v === ')' ? 'Ada kurung tutup yang tidak berpasangan.' : "Bagian '" + t.v + "' tidak bisa dibaca."); }
    return e;
  };

  // "(1, -2)" -> [ast, ast]
  KC.parseTuple = function (src, opts = {}) {
    let s = String(src).trim().replace(/[−–—]/g, '-');
    if (opts.decimalComma !== false && !/\(/.test(s)) s = s.replace(/(\d),(\d)/g, '$1.$2');
    if (/^[(\[]/.test(s) && /[)\]]$/.test(s)) s = s.slice(1, -1);
    const parts = []; let depth = 0, cur = '';
    for (const c of s) { if (c === '(') depth++; if (c === ')') depth--; if ((c === ',' || c === ';') && depth === 0) { parts.push(cur); cur = ''; } else cur += c; }
    parts.push(cur);
    return parts.map((q) => KC.parse(q, Object.assign({}, opts, { decimalComma: false })));
  };

  // ---------- pemeriksaan jawaban ----------
  const near = (a, b, rel = 1e-6, abs = 1e-8) => (a === b) || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= Math.max(abs, rel * Math.max(Math.abs(a), Math.abs(b))));
  const hasVar = (n) => { try { return !A.isConst(n); } catch (e) { return true; } };

  function samplePoints(vars, domain, rng, n = 12) {
    const wins = domain ? [domain] : [[-2.5, 2.5], [0.1, 3], [-0.95, 0.95]];
    const pts = [];
    for (let w = 0; w < wins.length; w++) for (let i = 0; i < n; i++) pts.push(vars.map(() => wins[w][0] + (wins[w][1] - wins[w][0]) * rng.next()));
    return pts;
  }
  // kata untuk jawaban isian bilangan yang boleh berupa "divergen" (typed.div terdefinisi): 'div' = divergen, 'inf' = tak hingga
  KC.divWord = (s) => {
    const w = String(s).toLowerCase().replace(/[^a-z]+/g, '');
    if (/^(divergen|divergent|diverge|diverges|tidakkonvergen|takkonvergen)$/.test(w)) return 'div';
    if (/^(takhingga|takterhingga|tidakterhingga|infinity|infinite)$/.test(w)) return 'inf';
    return null;
  };
  // typed = {kind:'number'|'expr'|'tuple'|'text', ...}; kembalikan {ok, note?, msg?}
  // "1.050" bisa berarti seribu lima puluh (pemisah ribuan) atau 1,05: coba apa adanya dulu, lalu cara Indonesia
  const RIBUAN = /(?<![\d.,])[1-9]\d{0,2}(?:\.\d{3})+(?![\d.])/g;
  KC.tanpaRibuan = (s) => String(s).replace(RIBUAN, (m) => m.replace(/\./g, ''));
  KC.kelompokRibuan = (s) => String(s).match(RIBUAN) || [];
  KC.checkTyped = function (typed, text) {
    const hasil = periksa(typed, text);
    if (hasil.ok || (typed.kind !== 'number' && typed.kind !== 'tuple')) return hasil;
    const lain = KC.tanpaRibuan(text);
    if (lain === String(text)) return hasil;
    const h2 = periksa(typed, lain);
    return h2.ok ? Object.assign(h2, { dibaca: lain }) : hasil;
  };
  function periksa(typed, text) {
    const vars = typed.vars || ['x'];
    try {
      if (typed.kind === 'text') {
        const norm = (z) => String(z).toLowerCase().replace(/[^a-z0-9]+/g, '');
        const u = norm(text); if (!u) return { ok: false, msg: 'Jawabanmu masih kosong.' };
        return { ok: typed.accept.map(norm).includes(u) };
      }
      if (typed.kind === 'number') {
        let raw = String(text).trim();
        if (typed.div !== undefined) { const w = KC.divWord(raw); if (w === 'div') return { ok: !!typed.div }; if (w === 'inf') raw = 'inf'; }
        const ast = KC.parse(raw, { vars: [] });
        const v = A.constVal(ast); const target = typed.value;
        if (target === Infinity || target === -Infinity) return { ok: v === target };
        if (Number.isNaN(target)) return { ok: false };
        if (!Number.isFinite(v)) return { ok: false };
        if (near(v, target, typed.rel || 1e-6, 1e-9)) return { ok: true };
        const m = raw.replace(',', '.').match(/^[+\-−]?\d+\.(\d+)$/);
        if (m && m[1].length >= 2) { const k = m[1].length; if (Math.abs(v - target) <= 0.5 * Math.pow(10, -k) + 1e-12) return { ok: true, note: 'Jawabanmu adalah pembulatan dari nilai eksak.' }; }
        return { ok: false };
      }
      if (typed.kind === 'tuple') {
        const asts = KC.parseTuple(text, { vars: [] });
        if (asts.length !== typed.values.length) return { ok: false, msg: 'Jawaban harus berupa ' + typed.values.length + ' bilangan, dipisah koma.' };
        return { ok: asts.every((a, i) => near(A.constVal(a), typed.values[i], 1e-6, 1e-9)) };
      }
      if (typed.kind === 'expr') {
        const ua = KC.parse(text, { vars, stripY: typed.stripY !== false, plusC: !!typed.plusC });
        const ca = typed.ast; const uf = A.compile(ua, vars), cf = A.compile(ca, vars);
        const rng = new KC.RNG(12345); const pts = samplePoints(vars, typed.domain, rng);
        const diffs = []; let valid = 0, bad = 0;
        for (const pt of pts) {
          const cv = cf(...pt); if (!Number.isFinite(cv) || Math.abs(cv) > 1e7) continue;
          const uv = uf(...pt); valid++;
          if (!Number.isFinite(uv)) { bad++; continue; }
          if (typed.plusC) diffs.push(uv - cv); else if (!near(uv, cv, 1e-6, 1e-7)) bad++;
          if (valid >= 10) break;
        }
        if (valid < 3) return { ok: false, msg: 'Ekspresimu tidak bisa dievaluasi di daerah yang wajar.' };
        if (typed.plusC) { if (!diffs.length) return { ok: false }; const d0 = diffs[0]; const ok = diffs.every((d) => near(d, d0, 1e-6, 1e-7)) && !bad; return ok ? { ok: true, note: /(^|[^a-z0-9])c($|[^a-z0-9])/i.test(String(text)) ? undefined : 'Catatan: pada integral tak tentu, tulis juga konstanta integrasi (+ C).' } : { ok: false }; }
        return { ok: bad === 0 };
      }
    } catch (err) { return { ok: false, msg: err.message, parseError: true }; }
    return { ok: false };
  }
})();

;
