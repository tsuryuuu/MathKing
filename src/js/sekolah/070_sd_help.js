/* sd_help.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig;
  SD.nl = (lo, hi, marks, jumps, extra) => {
    const span = hi - lo; let step = 1; for (const s of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]) { step = s; if (span / s <= 25) break; }
    const n = Math.round(span / step), every = step <= 2 ? 5 : n > 12 ? 2 : 1;
    return Fig.numberline(Object.assign({ min: lo, max: hi, step, labelEvery: every, marks, jumps }, extra || {}));
  };
  const digs = (n) => String(n).split('').map(Number);
  SD.pv = (n, cap) => {
    const d = digs(n), names = ['Satuan', 'Puluhan', 'Ratusan', 'Ribuan'], kinds = ['s', 'p', 'r', 'k'], cols = d.map((x, i) => ({ name: names[d.length - 1 - i], n: x, kind: kinds[d.length - 1 - i] }));
    return Fig.placeValue({ cols, total: n, caption: cap });
  };
  SD.win = (n, a, b, max) => [Math.max(0, Math.floor((n - a) / 10) * 10), Math.min(max || 100, Math.ceil((n + b) / 10) * 10)];
  SD.fig = (f, caption) => Object.assign(f, caption ? { caption } : {});
  SD.digits = digs;
  // pecahan dari nilai desimal: SD.ft(v) -> tex ("\\frac{3}{4}", "2", campuran bila mixed)
  SD.ft = (v, mixed) => { for (let d = 1; d <= 60; d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) { if (d === 1) return String(n); if (mixed && n > d) { const w = Math.floor(n / d), r = n - w * d; return r === 0 ? String(w) : SD.mix(w, r, d); } return SD.frac(n, d); } } return SD.id(v, 3); };
  SD.den = (v) => { for (let d = 1; d <= 60; d++) if (Math.abs(Math.round(v * d) / d - v) < 1e-9) return d; return 0; };
  SD.fb = (rows, cap) => Fig.fracbar({ rows, caption: cap });
})();

;
