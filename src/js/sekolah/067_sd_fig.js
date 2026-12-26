/* sd_fig.js */
(function () {
  const KC = globalThis.KC;
  const Fig = (KC.Fig = {});
  const W0 = 360;
  const r2 = (n) => { if (!Number.isFinite(n)) throw new Error('Fig: koordinat tidak hingga'); return Math.round(n * 100) / 100; };
  const escp = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lab = (n) => String(Number.isInteger(n) ? n : Number(n.toFixed(3))).replace('.', ',').replace('-', '−');
  Fig.lab = lab;
  const must = (c, m) => { if (!c) throw new Error('Fig: ' + m); };

  // ---------- penggambar ----------
  // item: {k:'rect',x,y,w,h,c,rx} {k:'poly',pts,c} {k:'circle',x,y,r,c} {k:'ell',x,y,rx,ry,c} {k:'line',x1,y1,x2,y2,c}
  //       {k:'text',x,y,t,c,a} {k:'path',d,c} {k:'arrow',x1,y1,x2,y2,c}
  // kelas warna: a1 biru, a2 oranye, a3 hijau, a4 kuning, k garis tebal, ln garis tipis, dash putus-putus, dot, dot2, open
  function item(it) {
    const c = it.c ? ' class="' + it.c + '"' : '';
    switch (it.k) {
      case 'rect': return '<rect' + c + ' x="' + r2(it.x) + '" y="' + r2(it.y) + '" width="' + r2(it.w) + '" height="' + r2(it.h) + '"' + (it.rx ? ' rx="' + it.rx + '"' : '') + '/>';
      case 'poly': return '<polygon' + c + ' points="' + it.pts.map((p) => r2(p[0]) + ',' + r2(p[1])).join(' ') + '"/>';
      case 'circle': return '<circle' + c + ' cx="' + r2(it.x) + '" cy="' + r2(it.y) + '" r="' + r2(it.r) + '"/>';
      case 'ell': return '<ellipse' + c + ' cx="' + r2(it.x) + '" cy="' + r2(it.y) + '" rx="' + r2(it.rx) + '" ry="' + r2(it.ry) + '"/>';
      case 'line': return '<line' + c + ' x1="' + r2(it.x1) + '" y1="' + r2(it.y1) + '" x2="' + r2(it.x2) + '" y2="' + r2(it.y2) + '"/>';
      case 'path': return '<path' + c + ' d="' + it.d + '"/>';
      case 'text': return '<text' + c + ' x="' + r2(it.x) + '" y="' + r2(it.y) + '" text-anchor="' + (it.a || 'middle') + '">' + escp(it.t) + '</text>';
      case 'arrow': {
        const dx = it.x2 - it.x1, dy = it.y2 - it.y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = 7;
        const bx = it.x2 - ux * s, by = it.y2 - uy * s, px = -uy * s * 0.5, py = ux * s * 0.5;
        return '<line' + c + ' x1="' + r2(it.x1) + '" y1="' + r2(it.y1) + '" x2="' + r2(bx) + '" y2="' + r2(by) + '"/><polygon class="ah" points="' + r2(it.x2) + ',' + r2(it.y2) + ' ' + r2(bx + px) + ',' + r2(by + py) + ' ' + r2(bx - px) + ',' + r2(by - py) + '"/>';
      }
      default: throw new Error('Fig: item tidak dikenal ' + it.k);
    }
  }
  KC.figSVG = function (spec) {
    const W = spec.w || W0; must(spec.h > 0 && Array.isArray(spec.items), 'spesifikasi gambar tidak lengkap');
    return '<svg class="plot fig" viewBox="0 0 ' + W + ' ' + r2(spec.h) + '" role="img" aria-label="' + escp(spec.alt || 'Gambar pembantu') + '">' + spec.items.map(item).join('') + '</svg>';
  };
  const mk = (h, items, o) => Object.assign({ fig: true, w: W0, h: r2(h), items, alt: 'Gambar pembantu pembahasan' }, o || {});
  Fig.scene = (w, h, items, o) => Object.assign(mk(h, items, o), { w });

  // pemeriksa: kembalikan daftar masalah (kosong = lolos)
  Fig.audit = function (spec) {
    const pr = []; if (!spec || !spec.fig) return ['bukan gambar']; const W = spec.w || W0, H = spec.h;
    let svg; try { svg = KC.figSVG(spec); } catch (e) { return [e.message]; }
    if (/NaN|undefined|Infinity/.test(svg)) pr.push('ada NaN/undefined di SVG');
    const inb = (x, y, m, t) => { if (!(x >= -1 && x <= W + 1 && y >= -1 && y <= H + 1)) pr.push(t + ' di luar kanvas: ' + m + ' (' + r2(x) + ',' + r2(y) + ')'); };
    for (const it of spec.items) {
      if (it.k === 'rect') { inb(it.x, it.y, it.k, 'rect'); inb(it.x + it.w, it.y + it.h, it.k, 'rect'); }
      else if (it.k === 'circle') { inb(it.x - it.r, it.y - it.r, it.k, 'circle'); inb(it.x + it.r, it.y + it.r, it.k, 'circle'); }
      else if (it.k === 'ell') { inb(it.x - it.rx, it.y - it.ry, it.k, 'ell'); inb(it.x + it.rx, it.y + it.ry, it.k, 'ell'); }
      else if (it.k === 'line' || it.k === 'arrow') { inb(it.x1, it.y1, it.k, 'garis'); inb(it.x2, it.y2, it.k, 'garis'); }
      else if (it.k === 'poly') it.pts.forEach((p) => inb(p[0], p[1], 'poly', 'poligon'));
      else if (it.k === 'text') {
        const w = String(it.t).length * 6.6, a = it.a || 'middle'; const x0 = a === 'start' ? it.x : a === 'end' ? it.x - w : it.x - w / 2, x1 = x0 + w;
        if (x0 < -2 || x1 > W + 2 || it.y < 4 || it.y > H + 2) pr.push('teks terpotong/di luar: "' + it.t + '" (' + r2(it.x) + ',' + r2(it.y) + ')');
      }
    }
    return pr;
  };

  // ---------- garis bilangan ----------
  // {min,max,step,labelEvery,marks:[{v,t,open}],jumps:[{a,b,t}],range:{a,b},ptsLabel}
  Fig.numberline = function (o) {
    const min = o.min, max = o.max, step = o.step || 1, pad = 24, W = W0; must(max > min && step > 0, 'garis bilangan: rentang tidak sah');
    const n = Math.round((max - min) / step); must(n >= 1 && n <= 60, 'garis bilangan: terlalu banyak tanda (' + n + ')');
    const sx = (v) => pad + ((v - min) / (max - min)) * (W - 2 * pad), hasJ = (o.jumps || []).length, y0 = hasJ ? 84 : 62, H = hasJ ? 118 : 100;
    const every = o.labelEvery || (n > 20 ? Math.ceil(n / 10) : 1), it = [];
    if (o.range) { must(o.range.a >= min && o.range.b <= max, 'garis bilangan: rentang di luar garis'); it.push({ k: 'line', x1: sx(o.range.a), y1: y0, x2: sx(o.range.b), y2: y0, c: 'bold1' }); }
    it.push({ k: 'arrow', x1: pad - 14, y1: y0, x2: W - pad + 14, y2: y0, c: 'ln' }, { k: 'line', x1: pad - 14, y1: y0, x2: pad - 8, y2: y0, c: 'ln' });
    for (let i = 0; i <= n; i++) {
      const v = min + i * step, x = sx(v); it.push({ k: 'line', x1: x, y1: y0 - (i % every === 0 ? 7 : 4), x2: x, y2: y0 + (i % every === 0 ? 7 : 4), c: 'ln' });
      if (i % every === 0) it.push({ k: 'text', x, y: y0 + 24, t: lab(Math.round(v * 1e6) / 1e6), c: 'tx2' });
    }
    for (const j of o.jumps || []) {
      must(j.a >= min && j.a <= max && j.b >= min && j.b <= max, 'garis bilangan: loncatan di luar garis');
      const x1 = sx(j.a), x2 = sx(j.b), xm = (x1 + x2) / 2, h = Math.min(34, 12 + Math.abs(x2 - x1) * 0.25);
      it.push({ k: 'path', d: 'M' + r2(x1) + ' ' + y0 + ' Q' + r2(xm) + ' ' + r2(y0 - h * 1.6) + ' ' + r2(x2) + ' ' + y0, c: 'arc' });
      it.push({ k: 'poly', pts: [[x2, y0], [x2 - Math.sign(x2 - x1) * 7 - 1, y0 - 7], [x2 - Math.sign(x2 - x1) * 7 + 3, y0 - 3]], c: 'ah' });
      if (j.t) it.push({ k: 'text', x: xm, y: y0 - h * 0.8 - 6, t: j.t, c: 'txb' });
    }
    for (const m of o.marks || []) {
      must(m.v >= min - 1e-9 && m.v <= max + 1e-9, 'garis bilangan: titik ' + m.v + ' di luar garis'); const x = sx(m.v);
      it.push({ k: 'circle', x, y: y0, r: 5.5, c: m.open ? 'open' : m.c === 2 ? 'dot2' : 'dot' });
      if (m.t) it.push({ k: 'text', x, y: y0 - 14 - (hasJ ? 22 : 0), t: m.t, c: 'txb' });
    }
    return mk(H, it, { alt: o.alt || 'Garis bilangan dari ' + lab(min) + ' sampai ' + lab(max), caption: o.caption });
  };

  // ---------- diagram batang ----------
  // {cats,series:[{name,vals}],max,step,ytitle}
  Fig.bars = function (o) {
    const cats = o.cats, S = o.series, ns = S.length, W = W0, H = 250, ml = 38, mr = 10, mt = 26, mb = 44, max = o.max, step = o.step || 1;
    must(ns >= 1 && ns <= 2 && cats.length >= 1 && cats.length <= 8, 'batang: jumlah kategori/seri tidak sah');
    S.forEach((s) => { must(s.vals.length === cats.length, 'batang: panjang data tidak sama'); s.vals.forEach((v) => must(v >= 0 && v <= max, 'batang: nilai ' + v + ' di luar 0..' + max)); });
    const sy = (v) => mt + (1 - v / max) * (H - mt - mb), slot = (W - ml - mr) / cats.length, it = [];
    for (let v = 0; v <= max + 1e-9; v += step) { it.push({ k: 'line', x1: ml, y1: sy(v), x2: W - mr, y2: sy(v), c: 'gr' }, { k: 'text', x: ml - 6, y: sy(v) + 4, t: lab(v), c: 'tx2', a: 'end' }); }
    if (o.ytitle) it.push({ k: 'text', x: ml, y: 14, t: o.ytitle, c: 'tx2', a: 'start' });
    cats.forEach((c, i) => {
      const bw = Math.min(40, (slot * 0.7) / ns), x0 = ml + slot * i + (slot - bw * ns) / 2;
      S.forEach((s, j) => { const x = x0 + bw * j; it.push({ k: 'rect', x, y: sy(s.vals[i]), w: bw, h: sy(0) - sy(s.vals[i]), c: j === 0 ? 'a1' : 'a2' }, { k: 'text', x: x + bw / 2, y: sy(s.vals[i]) - 4, t: lab(s.vals[i]), c: 'tx' }); });
      it.push({ k: 'text', x: ml + slot * i + slot / 2, y: H - mb + 17, t: c, c: 'tx' });
    });
    it.push({ k: 'line', x1: ml, y1: sy(0), x2: W - mr, y2: sy(0), c: 'ln' }, { k: 'line', x1: ml, y1: mt, x2: ml, y2: sy(0), c: 'ln' });
    if (ns === 2) { it.push({ k: 'rect', x: ml + 60, y: H - 14, w: 10, h: 10, c: 'a1' }, { k: 'text', x: ml + 74, y: H - 5, t: S[0].name, c: 'tx2', a: 'start' }, { k: 'rect', x: ml + 170, y: H - 14, w: 10, h: 10, c: 'a2' }, { k: 'text', x: ml + 184, y: H - 5, t: S[1].name, c: 'tx2', a: 'start' }); }
    return mk(H, it, { alt: o.alt || 'Diagram batang', caption: o.caption });
  };

  // ---------- diagram garis ----------
  Fig.linechart = function (o) {
    const cats = o.cats, vals = o.vals, W = W0, H = 240, ml = 38, mr = 14, mt = 26, mb = 36, max = o.max, step = o.step || 1;
    must(cats.length === vals.length && cats.length >= 2 && cats.length <= 10, 'garis: data tidak sah'); vals.forEach((v) => must(v >= 0 && v <= max, 'garis: nilai di luar rentang'));
    const sy = (v) => mt + (1 - v / max) * (H - mt - mb), slot = (W - ml - mr) / cats.length, sx = (i) => ml + slot * i + slot / 2, it = [];
    for (let v = 0; v <= max + 1e-9; v += step) it.push({ k: 'line', x1: ml, y1: sy(v), x2: W - mr, y2: sy(v), c: 'gr' }, { k: 'text', x: ml - 6, y: sy(v) + 4, t: lab(v), c: 'tx2', a: 'end' });
    if (o.ytitle) it.push({ k: 'text', x: ml, y: 14, t: o.ytitle, c: 'tx2', a: 'start' });
    it.push({ k: 'path', d: vals.map((v, i) => (i ? 'L' : 'M') + r2(sx(i)) + ' ' + r2(sy(v))).join(' '), c: 'ln1' });
    vals.forEach((v, i) => { it.push({ k: 'circle', x: sx(i), y: sy(v), r: 4.5, c: 'dot' }, { k: 'text', x: sx(i), y: sy(v) - 9, t: lab(v), c: 'tx' }, { k: 'text', x: sx(i), y: H - mb + 17, t: cats[i], c: 'tx' }); });
    it.push({ k: 'line', x1: ml, y1: sy(0), x2: W - mr, y2: sy(0), c: 'ln' }, { k: 'line', x1: ml, y1: mt, x2: ml, y2: sy(0), c: 'ln' });
    return mk(H, it, { alt: o.alt || 'Diagram garis', caption: o.caption });
  };

  // ---------- piktogram ----------
  // {rows:[{label,n}],per:2,unit:'buku'}  n kelipatan per/2 (setengah ikon bila ganjil)
  Fig.picto = function (o) {
    const per = o.per || 1, rows = o.rows, ml = 92, it = [], rh = 30; must(rows.length >= 1 && rows.length <= 7, 'piktogram: jumlah baris tidak sah');
    rows.forEach((r, i) => {
      const y = 16 + i * rh, full = Math.floor(r.n / per + 1e-9), half = Math.abs(r.n / per - full - 0.5) < 1e-9; must(full + (half ? 1 : 0) <= 10, 'piktogram: terlalu banyak ikon');
      it.push({ k: 'text', x: 6, y: y + 5, t: r.label, c: 'tx', a: 'start' });
      for (let j = 0; j < full; j++) it.push({ k: 'circle', x: ml + 12 + j * 25, y, r: 9, c: 'a1' });
      if (half) it.push({ k: 'path', d: 'M' + r2(ml + 12 + full * 25) + ' ' + (y - 9) + ' A9 9 0 0 0 ' + r2(ml + 12 + full * 25) + ' ' + (y + 9) + ' Z', c: 'a1' });
      if (!Number.isInteger(r.n / per * 2) && Math.abs(r.n / per - Math.round(r.n / per * 2) / 2) > 1e-9) throw new Error('Fig: piktogram n bukan kelipatan setengah ikon');
    });
    const H = 16 + rows.length * rh + 18; it.push({ k: 'circle', x: 16, y: H - 12, r: 7, c: 'a1' }, { k: 'text', x: 30, y: H - 8, t: '= ' + per + (o.unit ? ' ' + o.unit : ''), c: 'tx2', a: 'start' });
    return mk(H, it, { alt: o.alt || 'Piktogram', caption: o.caption });
  };

  // ---------- persegi panjang / persegi ----------
  // {w,h,unit,cells,center,wLabel,hLabel}
  Fig.rect = function (o) {
    const W = W0, pad = 40, maxH = 190; const sc = Math.min((W - 2 * pad - 30) / o.w, (maxH - 30) / o.h), rw = o.w * sc, rh = o.h * sc, x0 = (W - rw) / 2 + 14, y0 = 14, it = [];
    it.push({ k: 'rect', x: x0, y: y0, w: rw, h: rh, c: 'a1' });
    const cells = o.cells === undefined ? o.w <= 12 && o.h <= 12 : o.cells;
    if (cells) { for (let i = 1; i < o.w; i++) it.push({ k: 'line', x1: x0 + i * sc, y1: y0, x2: x0 + i * sc, y2: y0 + rh, c: 'cell' }); for (let j = 1; j < o.h; j++) it.push({ k: 'line', x1: x0, y1: y0 + j * sc, x2: x0 + rw, y2: y0 + j * sc, c: 'cell' }); }
    it.push({ k: 'rect', x: x0, y: y0, w: rw, h: rh, c: 'k0' });
    const u = o.unit ? ' ' + o.unit : '';
    it.push({ k: 'text', x: x0 + rw / 2, y: y0 + rh + 20, t: o.wLabel || lab(o.w) + u, c: 'txb' }, { k: 'text', x: x0 - 8, y: y0 + rh / 2 + 4, t: o.hLabel || lab(o.h) + u, c: 'txb', a: 'end' });
    if (o.center) it.push({ k: 'text', x: x0 + rw / 2, y: y0 + rh / 2 + 4, t: o.center, c: 'tx' });
    return mk(y0 + rh + 30, it, { alt: o.alt || 'Persegi panjang ' + lab(o.w) + ' kali ' + lab(o.h), caption: o.caption });
  };

  // ---------- segitiga ----------
  // {a: alas, t: tinggi, unit, right:true|false, sides:[teks,teks,teks] opsional}
  Fig.triangle = function (o) {
    const W = W0, sc = Math.min(220 / o.a, 140 / o.t), rw = o.a * sc, rh = o.t * sc, x0 = (W - rw) / 2, y0 = 14, yb = y0 + rh, it = [], u = o.unit ? ' ' + o.unit : '';
    const ax = o.right ? x0 : x0 + rw * (o.apex === undefined ? 0.35 : o.apex), A = [x0, yb], B = [x0 + rw, yb], C = [ax, y0];
    it.push({ k: 'poly', pts: [A, B, C], c: 'a1' });
    it.push({ k: 'line', x1: ax, y1: y0, x2: ax, y2: yb, c: o.right ? 'k0' : 'dash' });
    const s = 9; it.push({ k: 'path', d: 'M' + r2(ax + (o.right ? 0 : -s * 0)) + ' ' + r2(yb - s) + ' L' + r2(ax + s) + ' ' + r2(yb - s) + ' L' + r2(ax + s) + ' ' + r2(yb), c: 'ln' });
    it.push({ k: 'poly', pts: [A, B, C], c: 'k0f' });
    it.push({ k: 'text', x: x0 + rw / 2, y: yb + 20, t: (o.aLabel || lab(o.a) + u), c: 'txb' }, { k: 'text', x: ax - 8, y: y0 + rh / 2 + 4, t: o.tLabel || lab(o.t) + u, c: 'txb', a: 'end' });
    if (o.center) it.push({ k: 'text', x: (ax + x0 + rw) / 2 - (o.right ? 0 : 0), y: yb - 10, t: o.center, c: 'tx' });
    return mk(yb + 30, it, { alt: o.alt || 'Segitiga alas ' + lab(o.a) + ' tinggi ' + lab(o.t), caption: o.caption });
  };

  // ---------- lingkaran ----------
  // {r (angka), unit, radius,diameter,chord,sector:{from,to} (derajat dari sumbu x, berlawanan jarum jam), labels:{r,d,...}}
  Fig.circle = function (o) {
    const W = W0, R = 80, cx = W / 2, cy = 96, it = [], u = o.unit ? ' ' + o.unit : '', rad = (d) => (d * Math.PI) / 180, pt = (d, rr = R) => [cx + rr * Math.cos(rad(d)), cy - rr * Math.sin(rad(d))];
    if (o.sector) { const [a, b] = [o.sector.from, o.sector.to]; must(b > a && b - a < 360, 'lingkaran: juring tidak sah'); const p1 = pt(a), p2 = pt(b); it.push({ k: 'path', d: 'M' + cx + ' ' + cy + ' L' + r2(p1[0]) + ' ' + r2(p1[1]) + ' A' + R + ' ' + R + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 0 ' + r2(p2[0]) + ' ' + r2(p2[1]) + ' Z', c: 'a2' }); }
    it.push({ k: 'circle', x: cx, y: cy, r: R, c: o.sector ? 'k0' : 'a1' });
    if (o.diameter) { it.push({ k: 'line', x1: cx - R, y1: cy, x2: cx + R, y2: cy, c: 'ln2' }, { k: 'text', x: cx, y: cy + 16, t: (o.labels && o.labels.d) || 'd' + (o.r !== undefined ? ' = ' + lab(2 * o.r) + u : ''), c: 'txb' }); }
    if (o.radius) { const p = pt(o.radiusAngle === undefined ? 40 : o.radiusAngle); it.push({ k: 'line', x1: cx, y1: cy, x2: p[0], y2: p[1], c: 'ln1' }, { k: 'text', x: (cx + p[0]) / 2 + 6, y: (cy + p[1]) / 2 - 6, t: (o.labels && o.labels.r) || 'r' + (o.r !== undefined ? ' = ' + lab(o.r) + u : ''), c: 'txb', a: 'start' }); }
    if (o.chord) { const p1 = pt(205), p2 = pt(335); it.push({ k: 'line', x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], c: 'ln2' }, { k: 'text', x: cx, y: p1[1] + 16, t: (o.labels && o.labels.chord) || 'tali busur', c: 'tx' }); }
    it.push({ k: 'circle', x: cx, y: cy, r: 3.5, c: 'dot' }, { k: 'text', x: cx - 8, y: cy - 8, t: 'O', c: 'tx', a: 'end' });
    return mk(cy + R + 16, it, { alt: o.alt || 'Lingkaran', caption: o.caption });
  };

  // ---------- jam analog ----------
  Fig.clock = function (o) {
    const h = o.h, m = o.m; must(Number.isInteger(h) && h >= 1 && h <= 12 && Number.isInteger(m) && m >= 0 && m <= 59, 'jam: waktu tidak sah');
    const R = 74, cx = W0 / 2, cy = 88, it = [], hourDeg = (h % 12) * 30 + m * 0.5, minDeg = m * 6, pt = (deg, L) => [cx + L * Math.sin((deg * Math.PI) / 180), cy - L * Math.cos((deg * Math.PI) / 180)];
    it.push({ k: 'circle', x: cx, y: cy, r: R, c: 'a1' }, { k: 'circle', x: cx, y: cy, r: R, c: 'k0f' });
    for (let i = 0; i < 60; i++) { const a = pt(i * 6, R), b = pt(i * 6, R - (i % 5 === 0 ? 8 : 4)); it.push({ k: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], c: 'ln' }); }
    for (let i = 1; i <= 12; i++) { const p = pt(i * 30, R - 20); it.push({ k: 'text', x: p[0], y: p[1] + 5, t: String(i), c: 'txb' }); }
    const ph = pt(hourDeg, R * 0.5), pm = pt(minDeg, R * 0.76);
    it.push({ k: 'line', x1: cx, y1: cy, x2: ph[0], y2: ph[1], c: 'hand1' }, { k: 'line', x1: cx, y1: cy, x2: pm[0], y2: pm[1], c: 'hand2' }, { k: 'circle', x: cx, y: cy, r: 4, c: 'dot' });
    return mk(cy + R + 12, it, { alt: o.alt || 'Jam analog menunjukkan pukul ' + h + ':' + String(m).padStart(2, '0'), caption: o.caption, meta: { hourDeg, minDeg } });
  };

  // ---------- pecahan ----------
  // batang pecahan: rows:[{n,d,label}] ; n boleh > d (beberapa batang)
  Fig.fracbar = function (o) {
    const W = W0, bw = 300, x0 = 30, it = []; let y = 10;
    for (const r of o.rows) {
      must(Number.isInteger(r.n) && Number.isInteger(r.d) && r.d >= 1 && r.d <= 12 && r.n >= 0 && r.n <= r.d * 3, 'pecahan: n/d tidak sah');
      if (r.label) { it.push({ k: 'text', x: x0, y: y + 12, t: r.label, c: 'txb', a: 'start' }); y += 18; }
      const nb = Math.max(1, Math.ceil(r.n / r.d)); let left = r.n;
      for (let b = 0; b < nb; b++) { const cw = bw / r.d; for (let i = 0; i < r.d; i++) { it.push({ k: 'rect', x: x0 + i * cw, y, w: cw, h: 26, c: left > 0 ? 'a1' : 'a0' }); left--; } y += 32; }
      y += 6;
    }
    return mk(y + 4, it, { alt: o.alt || 'Batang pecahan', caption: o.caption });
  };
  Fig.pie = function (o) {
    must(Number.isInteger(o.n) && Number.isInteger(o.d) && o.d >= 1 && o.d <= 12 && o.n >= 0 && o.n <= o.d, 'pie: n/d tidak sah'); const R = 72, cx = W0 / 2, cy = 88, it = [], ang = (i) => (i * 2 * Math.PI) / o.d - Math.PI / 2;
    for (let i = 0; i < o.d; i++) { const p1 = [cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))], p2 = [cx + R * Math.cos(ang(i + 1)), cy + R * Math.sin(ang(i + 1))]; it.push({ k: 'path', d: 'M' + cx + ' ' + cy + ' L' + r2(p1[0]) + ' ' + r2(p1[1]) + ' A' + R + ' ' + R + ' 0 0 1 ' + r2(p2[0]) + ' ' + r2(p2[1]) + ' Z', c: i < o.n ? 'a1' : 'a0' }); }
    if (o.d === 1) it.push({ k: 'circle', x: cx, y: cy, r: R, c: o.n ? 'a1' : 'a0' });
    return mk(cy + R + 12, it, { alt: o.alt || 'Lingkaran pecahan ' + o.n + '/' + o.d, caption: o.caption });
  };

  // ---------- nilai tempat ----------
  // cols:[{name,n,kind:'k'|'r'|'p'|'s'}] (k ribuan, r ratusan, p puluhan, s satuan), n 0..9
  Fig.placeValue = function (o) {
    const cols = o.cols, W = W0, cw = W / cols.length, it = []; must(cols.length >= 1 && cols.length <= 4, 'nilai tempat: 1..4 kolom'); let H = 40;
    cols.forEach((c, i) => {
      must(c.n >= 0 && c.n <= 9 && Number.isInteger(c.n), 'nilai tempat: n harus 0..9'); const cx = i * cw + cw / 2; it.push({ k: 'text', x: cx, y: 16, t: c.name, c: 'txb' });
      const size = c.kind === 'k' ? 34 : c.kind === 'r' ? 28 : 0;
      if (size) { const per = Math.floor((cw - 8) / (size + 4)) || 1; for (let j = 0; j < c.n; j++) { const rx = i * cw + 6 + (j % per) * (size + 4), ry = 28 + Math.floor(j / per) * (size + 4); it.push({ k: 'rect', x: rx, y: ry, w: size, h: size, c: c.kind === 'k' ? 'a2' : 'a1' }); H = Math.max(H, ry + size + 10); } }
      else if (c.kind === 'p') { for (let j = 0; j < c.n; j++) { const bx = i * cw + 8 + (j % 5) * 12, by = 28 + Math.floor(j / 5) * 52; it.push({ k: 'rect', x: bx, y: by, w: 9, h: 46, c: 'a3' }); H = Math.max(H, by + 56); } }
      else { for (let j = 0; j < c.n; j++) { const dx = i * cw + 10 + (j % 5) * 16, dy = 34 + Math.floor(j / 5) * 16; it.push({ k: 'circle', x: dx + 5, y: dy, r: 5.5, c: 'dot2' }); H = Math.max(H, dy + 16); } }
    });
    if (o.total !== undefined) it.push({ k: 'text', x: W / 2, y: H + 4, t: String(o.total), c: 'txb' });
    return mk(H + 12, it, { alt: o.alt || 'Balok nilai tempat', caption: o.caption });
  };
  // titik-titik hitung: n benda dalam baris 10 (untuk membilang sampai 100)
  Fig.dots = function (o) {
    const n = o.n; must(Number.isInteger(n) && n >= 0 && n <= 100, 'titik: n 0..100'); const rows = Math.max(1, Math.ceil(n / 10)), it = [], sp = 24;
    for (let i = 0; i < n; i++) { const x = 38 + (i % 10) * sp + (i % 10 >= 5 ? 8 : 0), y = 16 + Math.floor(i / 10) * sp; it.push({ k: 'circle', x, y, r: 8, c: o.c === 2 ? 'a2' : 'a1' }); }
    return mk(rows * sp + 16, it, { alt: o.alt || n + ' titik', caption: o.caption });
  };

  // ---------- sudut ----------
  Fig.angle = function (o) {
    const d = o.deg; must(d > 0 && d < 360, 'sudut: besar tidak sah'); const L = 120, rad = (x) => (x * Math.PI) / 180, it = [], R = 34, cs = Math.cos(rad(d)), sn = Math.sin(rad(d));
    const minx = Math.min(0, L * cs), maxx = Math.max(L, L * cs), vx = W0 / 2 - (minx + maxx) / 2, up = Math.max(0, L * sn), down = Math.max(0, -L * sn), vy = Math.max(24 + up, R + 32), H = vy + down + 30;
    const p2 = [vx + L * cs, vy - L * sn];
    it.push({ k: 'line', x1: vx, y1: vy, x2: vx + L, y2: vy, c: 'ln1' }, { k: 'line', x1: vx, y1: vy, x2: p2[0], y2: p2[1], c: 'ln1' });
    if (d === 90) it.push({ k: 'path', d: 'M' + (vx + 16) + ' ' + vy + ' L' + (vx + 16) + ' ' + (vy - 16) + ' L' + vx + ' ' + (vy - 16), c: 'ln2' });
    else { const a1 = [vx + R, vy], a2 = [vx + R * cs, vy - R * sn]; it.push({ k: 'path', d: 'M' + r2(a1[0]) + ' ' + a1[1] + ' A' + R + ' ' + R + ' 0 ' + (d > 180 ? 1 : 0) + ' 0 ' + r2(a2[0]) + ' ' + r2(a2[1]), c: 'ln2' }); }
    const tp = [vx + (R + 20) * Math.cos(rad(d / 2)), vy - (R + 20) * Math.sin(rad(d / 2))]; it.push({ k: 'text', x: Math.max(tp[0], vx + 24), y: tp[1] + 4, t: o.label === undefined ? d + '°' : o.label, c: 'txb' }, { k: 'circle', x: vx, y: vy, r: 3.5, c: 'dot' });
    return mk(H, it, { alt: o.alt || 'Sudut ' + d + ' derajat', caption: o.caption });
  };

  // ---------- balok / kubus (proyeksi miring) ----------
  // {p,l,t,unit,labels:{p,l,t}}
  Fig.cuboid = function (o) {
    const W = W0, sc = Math.min(150 / o.p, 110 / o.t), fw = o.p * sc, fh = o.t * sc, dep = Math.min(80, Math.max(26, o.l * sc * 0.6)), dx = dep * 0.8, dy = dep * 0.55, x0 = (W - fw - dx) / 2, y0 = 14 + dy, it = [], u = o.unit ? ' ' + o.unit : '', L = o.labels || {};
    it.push({ k: 'poly', pts: [[x0, y0], [x0 + dx, y0 - dy], [x0 + fw + dx, y0 - dy], [x0 + fw, y0]], c: 'a3' }, { k: 'poly', pts: [[x0 + fw, y0], [x0 + fw + dx, y0 - dy], [x0 + fw + dx, y0 - dy + fh], [x0 + fw, y0 + fh]], c: 'a2' }, { k: 'rect', x: x0, y: y0, w: fw, h: fh, c: 'a1' });
    it.push({ k: 'poly', pts: [[x0, y0], [x0 + dx, y0 - dy], [x0 + fw + dx, y0 - dy], [x0 + fw + dx, y0 - dy + fh], [x0 + fw, y0 + fh], [x0, y0 + fh]], c: 'k0f' }, { k: 'line', x1: x0, y1: y0, x2: x0 + fw, y2: y0, c: 'k0' }, { k: 'line', x1: x0 + fw, y1: y0, x2: x0 + fw, y2: y0 + fh, c: 'k0' });
    it.push({ k: 'text', x: x0 + fw / 2, y: y0 + fh + 18, t: L.p || lab(o.p) + u, c: 'txb' }, { k: 'text', x: x0 - 8, y: y0 + fh / 2 + 4, t: L.t || lab(o.t) + u, c: 'txb', a: 'end' }, { k: 'text', x: x0 + fw + dx / 2 + 6, y: y0 - dy / 2 - 6 + 0, t: L.l || lab(o.l) + u, c: 'txb', a: 'start' });
    return mk(y0 + fh + 28, it, { alt: o.alt || 'Balok ' + lab(o.p) + ' kali ' + lab(o.l) + ' kali ' + lab(o.t), caption: o.caption });
  };

  // ---------- bangun ruang sisi lengkung & limas/prisma (sketsa berlabel) ----------
  // {type:'tabung'|'kerucut'|'bola'|'limas'|'prisma', labels:{r,t,s,a}}
  Fig.solid = function (o) {
    const W = W0, cx = W / 2, it = [], L = o.labels || {}; let H = 170;
    if (o.type === 'tabung') { const rx = 52, ry = 16, top = 30, bot = 130; it.push({ k: 'rect', x: cx - rx, y: top, w: 2 * rx, h: bot - top, c: 'a1' }, { k: 'ell', x: cx, y: bot, rx, ry, c: 'a1' }, { k: 'ell', x: cx, y: top, rx, ry, c: 'a3' }, { k: 'line', x1: cx, y1: top, x2: cx + rx, y2: top, c: 'ln1' }, { k: 'text', x: cx + rx / 2, y: top - 4, t: L.r || 'r', c: 'txb' }, { k: 'line', x1: cx + rx + 14, y1: top, x2: cx + rx + 14, y2: bot, c: 'ln2' }, { k: 'text', x: cx + rx + 20, y: (top + bot) / 2 + 4, t: L.t || 't', c: 'txb', a: 'start' }); H = bot + ry + 14; }
    else if (o.type === 'kerucut') { const rx = 56, ry = 16, apex = 20, bot = 128; it.push({ k: 'poly', pts: [[cx - rx, bot], [cx + rx, bot], [cx, apex]], c: 'a1' }, { k: 'ell', x: cx, y: bot, rx, ry, c: 'a1' }, { k: 'line', x1: cx, y1: apex, x2: cx, y2: bot, c: 'dash' }, { k: 'line', x1: cx, y1: bot, x2: cx + rx, y2: bot, c: 'ln1' }, { k: 'text', x: cx + rx / 2, y: bot + 14, t: L.r || 'r', c: 'txb' }, { k: 'text', x: cx + 6, y: (apex + bot) / 2, t: L.t || 't', c: 'txb', a: 'start' }, { k: 'text', x: cx + rx / 2 + 14, y: (apex + bot) / 2 - 6, t: L.s || 's', c: 'txb', a: 'start' }); H = bot + ry + 16; }
    else if (o.type === 'bola') { const R = 62, cy = 86; it.push({ k: 'circle', x: cx, y: cy, r: R, c: 'a1' }, { k: 'ell', x: cx, y: cy, rx: R, ry: 18, c: 'dash0' }, { k: 'line', x1: cx, y1: cy, x2: cx + R, y2: cy, c: 'ln1' }, { k: 'circle', x: cx, y: cy, r: 3, c: 'dot' }, { k: 'text', x: cx + R / 2, y: cy - 6, t: L.r || 'r', c: 'txb' }); H = cy + R + 14; }
    else if (o.type === 'limas') { const bw = 120, dx = 36, dy = 24, y1 = 128, x0 = cx - bw / 2 - dx / 2; const A = [x0, y1], B = [x0 + bw, y1], Cc = [x0 + bw + dx, y1 - dy], D = [x0 + dx, y1 - dy], T = [cx + 4, 20]; it.push({ k: 'poly', pts: [A, B, Cc, D], c: 'a0' }, { k: 'poly', pts: [A, B, T], c: 'a1' }, { k: 'poly', pts: [B, Cc, T], c: 'a2' }, { k: 'line', x1: D[0], y1: D[1], x2: T[0], y2: T[1], c: 'dash' }, { k: 'line', x1: A[0], y1: A[1], x2: D[0], y2: D[1], c: 'dash' }, { k: 'line', x1: D[0], y1: D[1], x2: Cc[0], y2: Cc[1], c: 'dash' }, { k: 'text', x: (A[0] + B[0]) / 2, y: y1 + 16, t: L.a || 'sisi alas', c: 'txb' }, { k: 'text', x: T[0] + 8, y: 70, t: L.t || 't', c: 'txb', a: 'start' }); H = y1 + 26; }
    else if (o.type === 'prisma') { const bw = 96, bh = 78, len = 90, dx = len * 0.6, dy = len * 0.4, x0 = (W - bw - dx) / 2, y0 = 40 + dy; const A = [x0, y0 + bh], B = [x0 + bw, y0 + bh], Cc = [x0 + bw / 2, y0]; it.push({ k: 'poly', pts: [A, B, [B[0] + dx, B[1] - dy], [A[0] + dx, A[1] - dy]], c: 'a3' }, { k: 'poly', pts: [B, Cc, [Cc[0] + dx, Cc[1] - dy], [B[0] + dx, B[1] - dy]], c: 'a2' }, { k: 'poly', pts: [A, B, Cc], c: 'a1' }, { k: 'text', x: (A[0] + B[0]) / 2, y: A[1] + 16, t: L.a || 'alas', c: 'txb' }, { k: 'text', x: B[0] + dx / 2 + 8, y: B[1] - dy / 2 + 12, t: L.t || 'tinggi prisma', c: 'txb', a: 'start' }); H = A[1] + 26; }
    else throw new Error('Fig.solid: jenis tidak dikenal ' + o.type);
    return mk(H, it, { alt: o.alt || 'Sketsa ' + o.type, caption: o.caption });
  };

  // ---------- tabel ----------
  Fig.table = function (o) {
    const head = o.head, rows = o.rows, nc = head.length, W = W0, cw = (W - 20) / nc, rh = 28, it = []; must(rows.length <= 8 && rows.every((r) => r.length === nc), 'tabel: baris tidak sah');
    it.push({ k: 'rect', x: 10, y: 6, w: W - 20, h: rh, c: 'a1' });
    head.forEach((h, i) => it.push({ k: 'text', x: 10 + cw * i + cw / 2, y: 6 + 19, t: h, c: 'txb' }));
    rows.forEach((r, j) => { const y = 6 + rh * (j + 1); it.push({ k: 'line', x1: 10, y1: y, x2: W - 10, y2: y, c: 'gr' }); r.forEach((v, i) => it.push({ k: 'text', x: 10 + cw * i + cw / 2, y: y + 19, t: String(v), c: 'tx' })); });
    for (let i = 0; i <= nc; i++) it.push({ k: 'line', x1: 10 + cw * i, y1: 6, x2: 10 + cw * i, y2: 6 + rh * (rows.length + 1), c: 'gr' });
    it.push({ k: 'line', x1: 10, y1: 6 + rh * (rows.length + 1), x2: W - 10, y2: 6 + rh * (rows.length + 1), c: 'gr' });
    return mk(6 + rh * (rows.length + 1) + 8, it, { alt: o.alt || 'Tabel', caption: o.caption });
  };

  // ---------- segi banyak beraturan ----------
  Fig.polygon = function (o) {
    const n = o.n; must(Number.isInteger(n) && n >= 3 && n <= 12, 'segi banyak: 3..12 sisi'); const R = 74, cx = W0 / 2, cy = 88, pts = [];
    for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n - Math.PI / 2; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
    return mk(cy + R + 12, [{ k: 'poly', pts, c: 'a1' }, { k: 'poly', pts, c: 'k0f' }, { k: 'text', x: cx, y: cy + 5, t: o.label === undefined ? n + ' sisi' : o.label, c: 'txb' }], { alt: o.alt || 'Segi-' + n, caption: o.caption });
  };

  // ---------- hubungan dua garis ----------
  Fig.lines = function (o) {
    const it = [], W = W0, t = o.type; let H = 120;
    if (t === 'sejajar') it.push({ k: 'line', x1: 40, y1: 40, x2: 320, y2: 40, c: 'ln1' }, { k: 'line', x1: 40, y1: 90, x2: 320, y2: 90, c: 'ln2' }, { k: 'text', x: W / 2, y: 112, t: 'sejajar: tidak pernah bertemu', c: 'tx' });
    else if (t === 'tegak') it.push({ k: 'line', x1: 50, y1: 100, x2: 310, y2: 100, c: 'ln1' }, { k: 'line', x1: 140, y1: 20, x2: 140, y2: 100, c: 'ln2' }, { k: 'path', d: 'M140 86 L154 86 L154 100', c: 'ln' }, { k: 'text', x: 250, y: 60, t: 'tegak lurus: sudut 90°', c: 'tx' });
    else if (t === 'berpotongan') it.push({ k: 'line', x1: 60, y1: 100, x2: 300, y2: 30, c: 'ln1' }, { k: 'line', x1: 80, y1: 30, x2: 280, y2: 105, c: 'ln2' }, { k: 'circle', x: 177, y: 66, r: 4, c: 'dot' }, { k: 'text', x: W / 2, y: 120, t: 'berpotongan di satu titik', c: 'tx' });
    else throw new Error('Fig.lines: jenis ' + t); H = 134;
    return mk(H, it, { alt: o.alt || 'Dua garis ' + t, caption: o.caption });
  };

  // ---------- peta kecepatan (garis jarak-waktu sederhana) ----------
  // {points:[{x,y}], xmax,ymax,xstep,ystep,xt,yt}
  Fig.coord = function (o) {
    const W = W0, H = 230, ml = 42, mr = 14, mt = 18, mb = 38, sx = (v) => ml + (v / o.xmax) * (W - ml - mr), sy = (v) => mt + (1 - v / o.ymax) * (H - mt - mb), it = [];
    for (let v = 0; v <= o.xmax + 1e-9; v += o.xstep) it.push({ k: 'line', x1: sx(v), y1: mt, x2: sx(v), y2: H - mb, c: 'gr' }, { k: 'text', x: sx(v), y: H - mb + 15, t: lab(v), c: 'tx2' });
    for (let v = 0; v <= o.ymax + 1e-9; v += o.ystep) it.push({ k: 'line', x1: ml, y1: sy(v), x2: W - mr, y2: sy(v), c: 'gr' }, { k: 'text', x: ml - 6, y: sy(v) + 4, t: lab(v), c: 'tx2', a: 'end' });
    o.points.forEach((p) => must(p.x >= 0 && p.x <= o.xmax && p.y >= 0 && p.y <= o.ymax, 'koordinat: titik di luar bidang'));
    it.push({ k: 'line', x1: ml, y1: H - mb, x2: W - mr, y2: H - mb, c: 'ln' }, { k: 'line', x1: ml, y1: mt, x2: ml, y2: H - mb, c: 'ln' });
    it.push({ k: 'path', d: o.points.map((p, i) => (i ? 'L' : 'M') + r2(sx(p.x)) + ' ' + r2(sy(p.y))).join(' '), c: 'ln1' });
    o.points.forEach((p) => it.push({ k: 'circle', x: sx(p.x), y: sy(p.y), r: 4.5, c: 'dot' }));
    if (o.xt) it.push({ k: 'text', x: W - mr, y: H - 6, t: o.xt, c: 'tx2', a: 'end' }); if (o.yt) it.push({ k: 'text', x: ml, y: 11, t: o.yt, c: 'tx2', a: 'start' });
    return mk(H, it, { alt: o.alt || 'Grafik', caption: o.caption });
  };
})();

;
