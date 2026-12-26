/* sd_fig2.js */
(function () {
  const KC = globalThis.KC, Fig = KC.Fig, W0 = 360;
  const r2 = (n) => { if (!Number.isFinite(n)) throw new Error('Fig: koordinat tidak hingga'); return Math.round(n * 100) / 100; };
  const must = (c, m) => { if (!c) throw new Error('Fig: ' + m); };
  const lab = Fig.lab;
  const mk = (h, items, o) => Object.assign({ fig: true, w: W0, h: r2(h), items, alt: 'Gambar pembantu pembahasan' }, o || {});

  // ---------- bidang koordinat ----------
  // o: {xmin,xmax,ymin,ymax, xstep,ystep, free (skala x,y bebas), quad:true, items:[...]}
  // item: {t:'pt',x,y,label,c:'dot|dot2|dot3',la:'start|end|middle'} {t:'seg',x1,y1,x2,y2,c,dash} {t:'line',m,b | x:k, c, label,lx}
  //       {t:'poly',pts:[[x,y]..],c:'a1|a2|a3',label} {t:'fn',f,c,x0,x1} {t:'text',x,y,s,la} {t:'h',y,c} {t:'v',x,c}
  Fig.plane = function (o) {
    const W = W0, ml = 32, mr = 18, mt = 16, mb = 28, { xmin, xmax, ymin, ymax } = o;
    must(xmax > xmin && ymax > ymin, 'plane: rentang tidak sah');
    const pw = W - ml - mr, ux = pw / (xmax - xmin), uy = o.free ? 210 / (ymax - ymin) : Math.min(ux, 250 / (ymax - ymin)), ph = (ymax - ymin) * uy, H = mt + ph + mb;
    const sx = (x) => ml + (x - xmin) * ux, sy = (y) => mt + (ymax - y) * uy, it = [];
    const xs = o.xstep || ((xmax - xmin) > 24 ? 5 : (xmax - xmin) > 12 ? 2 : 1), ys = o.ystep || ((ymax - ymin) > 24 ? 5 : (ymax - ymin) > 12 ? 2 : 1);
    const xAx = Math.min(Math.max(0, xmin), xmax), yAx = Math.min(Math.max(0, ymin), ymax);
    for (let x = Math.ceil(xmin / xs) * xs; x <= xmax + 1e-9; x += xs) it.push({ k: 'line', x1: sx(x), y1: mt, x2: sx(x), y2: mt + ph, c: 'gr' });
    for (let y = Math.ceil(ymin / ys) * ys; y <= ymax + 1e-9; y += ys) it.push({ k: 'line', x1: ml, y1: sy(y), x2: ml + pw, y2: sy(y), c: 'gr' });
    if (o.quad && xmin < 0 && xmax > 0 && ymin < 0 && ymax > 0) [['I', xmax / 2, ymax / 2], ['II', xmin / 2, ymax / 2], ['III', xmin / 2, ymin / 2], ['IV', xmax / 2, ymin / 2]].forEach(([s, x, y]) => it.push({ k: 'text', x: sx(x), y: sy(y) + 5, t: s, c: 'tx2' }));
    it.push({ k: 'line', x1: ml, y1: sy(yAx), x2: ml + pw, y2: sy(yAx), c: 'ax' }, { k: 'line', x1: sx(xAx), y1: mt, x2: sx(xAx), y2: mt + ph, c: 'ax' });
    for (let x = Math.ceil(xmin / xs) * xs; x <= xmax + 1e-9; x += xs) if (Math.abs(x) > 1e-9) it.push({ k: 'text', x: sx(x), y: sy(yAx) + (yAx === ymax ? -6 : 14), t: lab(x), c: 'tx2' });
    for (let y = Math.ceil(ymin / ys) * ys; y <= ymax + 1e-9; y += ys) if (Math.abs(y) > 1e-9) it.push({ k: 'text', x: sx(xAx) + (xAx === xmin ? -5 : -5), y: sy(y) + 4, t: lab(y), c: 'tx2', a: 'end' });
    it.push({ k: 'text', x: W - 6, y: Math.max(12, sy(yAx) - 6), t: 'x', c: 'txb', a: 'end' }, { k: 'text', x: Math.min(W - 14, sx(xAx) + 9), y: 12, t: 'y', c: 'txb', a: 'start' });
    const clipSeg = (x1, y1, x2, y2) => { // Liang-Barsky pada kotak data
      let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
      for (const [p, q] of [[-dx, x1 - xmin], [dx, xmax - x1], [-dy, y1 - ymin], [dy, ymax - y1]]) { if (Math.abs(p) < 1e-12) { if (q < -1e-9) return null; } else { const t = q / p; if (p < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; } } }
      return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
    };
    const lt = (x, y, s, a, dx, dy) => { const w = String(s).length * 6.6; a = a || 'start'; let X = x + (dx === undefined ? (a === 'start' ? 7 : a === 'end' ? -7 : 0) : dx), Y = y + (dy === undefined ? -7 : dy); const x0 = a === 'start' ? X : a === 'end' ? X - w : X - w / 2; if (x0 < 3) X += 3 - x0; if (x0 + w > W - 3) X -= x0 + w - (W - 3); Y = Math.min(Math.max(Y, 12), H - 4); it.push({ k: 'text', x: X, y: Y, t: String(s), c: 'txb', a }); };
    for (const m of o.items || []) {
      if (m.t === 'pt') { must(m.x >= xmin - 1e-9 && m.x <= xmax + 1e-9 && m.y >= ymin - 1e-9 && m.y <= ymax + 1e-9, 'plane: titik di luar bidang (' + m.x + ',' + m.y + ')'); it.push({ k: 'circle', x: sx(m.x), y: sy(m.y), r: 4.5, c: m.c || 'dot' }); if (m.label) lt(sx(m.x), sy(m.y), m.label, m.la, m.dx, m.dy); }
      else if (m.t === 'seg' || m.t === 'line' || m.t === 'h' || m.t === 'v') {
        let a;
        if (m.t === 'seg') a = [m.x1, m.y1, m.x2, m.y2]; else if (m.t === 'h') a = [xmin, m.y, xmax, m.y]; else if (m.t === 'v' || m.x !== undefined) a = [m.x, ymin, m.x, ymax]; else a = [xmin, m.m * xmin + m.b, xmax, m.m * xmax + m.b];
        const c = clipSeg(a[0], a[1], a[2], a[3]); if (!c) continue; it.push({ k: 'line', x1: sx(c[0]), y1: sy(c[1]), x2: sx(c[2]), y2: sy(c[3]), c: m.dash ? 'dash' : m.c || 'ln1' });
        if (m.label) { let x, y; if (m.t === 'line' && m.x === undefined) { x = m.lx !== undefined ? m.lx : xmax - (xmax - xmin) * 0.12; y = m.m * x + m.b; if (y > ymax || y < ymin) { y = Math.min(Math.max(y, ymin), ymax); x = (y - m.b) / m.m; } } else if (m.t === 'seg') { x = (m.x1 + m.x2) / 2; y = (m.y1 + m.y2) / 2; } else if (m.t === 'h') { x = xmax - (xmax - xmin) * 0.1; y = m.y; } else { x = m.x; y = ymax - (ymax - ymin) * 0.08; } lt(sx(x), sy(y), m.label, m.la, m.dx, m.dy); }
      } else if (m.t === 'poly') { m.pts.forEach(([x, y]) => must(x >= xmin - 1e-9 && x <= xmax + 1e-9 && y >= ymin - 1e-9 && y <= ymax + 1e-9, 'plane: titik poligon di luar bidang')); it.push({ k: 'poly', pts: m.pts.map(([x, y]) => [sx(x), sy(y)]), c: m.c || 'a1' }); if (m.label) { const cx = m.pts.reduce((s, p) => s + p[0], 0) / m.pts.length, cy = m.pts.reduce((s, p) => s + p[1], 0) / m.pts.length; lt(sx(cx), sy(cy), m.label, 'middle', 0, 4); } }
      else if (m.t === 'fn') {
        const x0 = m.x0 === undefined ? xmin : Math.max(xmin, m.x0), x1 = m.x1 === undefined ? xmax : Math.min(xmax, m.x1), N = 240; let d = '', pen = false;
        for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N, y = m.f(x); if (Number.isFinite(y) && y >= ymin - 1e-9 && y <= ymax + 1e-9) { d += (pen ? 'L' : 'M') + r2(sx(x)) + ' ' + r2(sy(y)) + ' '; pen = true; } else pen = false; }
        if (d) it.push({ k: 'path', d: d.trim(), c: m.c || 'ln1' }); if (m.label && m.lx !== undefined) { const y = m.f(m.lx); if (Number.isFinite(y)) lt(sx(m.lx), sy(Math.min(Math.max(y, ymin), ymax)), m.label, m.la, m.dx, m.dy); }
      } else if (m.t === 'text') lt(sx(m.x), sy(m.y), m.s, m.la || 'middle', m.dx === undefined ? 0 : m.dx, m.dy === undefined ? 0 : m.dy);
      else throw new Error('Fig.plane: item ' + m.t);
    }
    return mk(H, it, { alt: o.alt || 'Bidang koordinat', caption: o.caption });
  };

  // ---------- diagram Venn ----------
  // o: {n:2|3, names:['A','B','C'], shade:['A','AB',...] (kunci wilayah = huruf himpunan yang memuat, '' = di luar semua), counts:{'A':3,'AB':2,'':5}, caption}
  Fig.venn = function (o) {
    const n = o.n || 2; must(n === 2 || n === 3, 'venn: n harus 2 atau 3'); const nm = o.names || ['A', 'B', 'C'].slice(0, n), W = W0, H = n === 2 ? 190 : 238, ux0 = 12, uy0 = 8, ux1 = W - 12, uy1 = H - 8;
    const cs = n === 2 ? [{ x: W / 2 - 36, y: H / 2 + 6, r: 62 }, { x: W / 2 + 36, y: H / 2 + 6, r: 62 }] : [{ x: W / 2 - 36, y: 96, r: 56 }, { x: W / 2 + 36, y: 96, r: 56 }, { x: W / 2, y: 154, r: 56 }];
    const key = (x, y) => cs.map((c, i) => ((x - c.x) ** 2 + (y - c.y) ** 2 <= c.r * c.r ? nm[i] : '')).join('');
    const shade = new Set(o.shade || []), it = [{ k: 'rect', x: ux0, y: uy0, w: ux1 - ux0, h: uy1 - uy0, c: 'a0' }], cells = {};
    let d = ''; const step = 3;
    for (let y = uy0 + 1; y < uy1 - 1; y += step) { let run = null; for (let x = ux0 + 1; x <= ux1 - 1 + step; x += step) { const inside = x < ux1 - 1, k = inside ? key(x + 1.5, y + 1.5) : null, on = inside && shade.has(k); if (inside) { (cells[k] = cells[k] || []).push([x + 1.5, y + 1.5]); } if (on && run === null) run = x; if (!on && run !== null) { d += 'M' + run + ' ' + y + 'H' + Math.min(x, ux1 - 1) + 'V' + (y + step) + 'H' + run + 'Z'; run = null; } } }
    if (d) it.push({ k: 'path', d, c: 'sh' });
    cs.forEach((c, i) => it.push({ k: 'circle', x: c.x, y: c.y, r: c.r, c: 'k0' }));
    cs.forEach((c, i) => { const ang = n === 2 ? (i ? -0.9 : -2.24) : [-2.2, -0.94, Math.PI / 2][i]; it.push({ k: 'text', x: c.x + Math.cos(ang) * (c.r + 10), y: c.y + Math.sin(ang) * (c.r + 10) + (n === 3 && i === 2 ? 8 : 4), t: nm[i], c: 'txb' }); });
    it.push({ k: 'text', x: ux0 + 8, y: uy0 + 16, t: o.universe || 'S', c: 'tx2', a: 'start' });
    for (const [kk, val] of Object.entries(o.counts || {})) {
      const cl = cells[kk]; must(cl && cl.length, 'venn: wilayah "' + kk + '" kosong'); let tx, ty;
      if (kk === '') { const tgt = [ux1 - 26, uy1 - 14]; cl.sort((a, b) => Math.hypot(a[0] - tgt[0], a[1] - tgt[1]) - Math.hypot(b[0] - tgt[0], b[1] - tgt[1])); [tx, ty] = cl[0]; }
      else { const mx = cl.reduce((s, p) => s + p[0], 0) / cl.length, my = cl.reduce((s, p) => s + p[1], 0) / cl.length; cl.sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my)); [tx, ty] = cl[0]; }
      it.push({ k: 'text', x: tx, y: ty + 5, t: String(val), c: 'tx' });
    }
    return mk(H, it, { alt: o.alt || 'Diagram Venn', caption: o.caption });
  };
})();

;
