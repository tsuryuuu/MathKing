/* sd_s0help.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, SM = (SD.SM = {});
  SM.term = (c, v, first) => { if (c === 0) return ''; const a = Math.abs(c), body = v ? (a === 1 ? '' : String(a)) + v : String(a); return (c < 0 ? '-' : first ? '' : '+') + body; };
  SM.poly = (terms) => { let s = '', first = true; for (const [c, v] of terms) { if (c === 0) continue; s += SM.term(c, v, first); first = false; } return s || '0'; };
  SM.lin = (a, b, v) => SM.poly([[a, v || 'x'], [b, '']]);
  SM.quad = (a, b, c, v) => SM.poly([[a, (v || 'x') + '^2'], [b, v || 'x'], [c, '']]);
  SM.ftn = (v) => (v < 0 ? '-' + SD.ft(-v, true) : SD.ft(v, true));
  SM.valid = (v) => Number.isFinite(v) && SD.den(Math.abs(v)) > 0;
  SM.sgn = (x) => (x < 0 ? '(' + SD.id(x) + ')' : SD.id(x));
  SM.tb = (head, rows, cap) => Fig.table({ head, rows, caption: cap, alt: 'Tabel ' + head.join(', ') });
  SM.gcd = (a, b) => (b ? SM.gcd(b, a % b) : Math.abs(a));
  // pilihan TeX: ok:{tex,why}; bad: [[tex, why], ...] (pasangan)
  SM.mcx = (r, o) => SD.mc(r, Object.assign({}, o, { ok: { tex: o.ok[0], why: o.ok[1] }, bad: o.bad.map(([t, w]) => ({ tex: t, why: w })), accept: null }));
  // satu langkah persamaan linear ax+b=c menghasilkan teks
  SM.eq = (a, b, c, v) => SM.lin(a, b, v) + '=' + c;
})();

;
