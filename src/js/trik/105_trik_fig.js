/* trik_fig.js: diagram susun (porogapit, perkalian, tambah/kurang, pencoretan) untuk bab Trik Hitung Cepat. Semua warna dari token tema. */
(function () {
  const KC = globalThis.KC, Fig = KC.Fig, TF = (KC.TF = {});
  const CW = 20, RH = 25;
  const tx = (x, y, t, c, a) => ({ k: 'text', x, y, t: String(t), c: c || 'dg', a: a || 'middle' });
  const ln = (x1, y1, x2, y2, c) => ({ k: 'line', x1, y1, x2, y2, c: c || 'k0' });
  const scene = (h, it, alt, caption) => Fig.scene(360, h, it, { alt, caption });
  const com = (s) => String(s).replace('.', ',');

  // ---------- porogapit ----------
  // hitungan murni: dipakai diagram, penjelasan, dan generator
  TF.divide = (n, d, maxDec) => {
    const ds = String(n).split('').map(Number), L = ds.length, steps = [], q = []; let rem = 0, started = false, dec = 0;
    for (let i = 0; i < L + (maxDec || 0); i++) {
      if (i >= L) { if (rem === 0) break; dec++; }
      const cur = rem * 10 + (i < L ? ds[i] : 0), qd = Math.floor(cur / d);
      if (!started && qd === 0 && i < L - 1) { rem = cur; continue; }
      started = true; rem = cur - qd * d; q.push({ i, d: qd }); steps.push({ i, cur, q: qd, p: qd * d, r: rem });
    }
    let s = q.map((x) => x.d).join(''); if (dec) s = s.slice(0, s.length - dec) + ',' + s.slice(s.length - dec);
    return { steps, q, rem, dec, text: s, L, ds };
  };
  TF.porogapit = (n, d, o) => {
    o = o || {}; const R = TF.divide(n, d, o.dec || 0), L = R.L, total = L + R.dec, it = [], x0 = 66, cx = (i) => x0 + i * CW + CW / 2 + (i >= L ? 10 : 0);
    const put = (str, end, y, c) => { const s = String(str); for (let k = 0; k < s.length; k++) { const i = end - (s.length - 1 - k); it.push(tx(cx(i), y, s[k], c)); } };
    let y = 22;
    R.q.forEach((x) => it.push(tx(cx(x.i), y, x.d, 'dg ok')));
    if (R.dec) it.push(tx(cx(L - 1) + 13, y, ',', 'dg ok'));
    const top = y + 8; y += 32;
    it.push(tx(x0 - 14, y, d, 'dg', 'end'), ln(x0 - 6, top, x0 - 6, y + 8), ln(x0 - 6, top, cx(total - 1) + 14, top));
    for (let i = 0; i < total; i++) it.push(tx(cx(i), y, i < L ? R.ds[i] : 0, i < L ? 'dg' : 'dg hi'));
    if (R.dec) it.push(tx(cx(L - 1) + 13, y, ',', 'dg hi'));
    R.steps.forEach((s, k) => {
      y += RH; put(s.p, s.i, y, 'dg'); const w = String(s.p).length;
      it.push(tx(cx(s.i - w + 1) - 15, y, '−', 'dg hi'), tx(352, y, s.cur + ' ÷ ' + d + ' = ' + s.q, 'tx2', 'end'));
      y += 7; const lo = Math.min(s.i - String(s.cur).length + 1, s.i - w + 1); it.push(ln(cx(lo) - 9, y, cx(s.i) + 9, y, 'ln'));
      y += RH - 6; const nx = R.steps[k + 1];
      if (nx) { put(s.r, s.i, y, 'dg'); it.push(tx(cx(nx.i), y, nx.i < L ? R.ds[nx.i] : 0, 'dg hi')); y -= 3; }
      else { put(s.r, s.i, y, 'dg ok'); it.push(tx(352, y, R.rem ? 'sisa ' + R.rem : 'habis, sisa 0', 'tx2', 'end')); }
    });
    return scene(y + 14, it, 'Porogapit ' + n + ' dibagi ' + d + ', hasil ' + R.text + (R.rem ? ' sisa ' + R.rem : ''), o.cap);
  };

  // ---------- perkalian bersusun ----------
  TF.mulParts = (a, b) => String(b).split('').reverse().map((ch, j) => {
    const m = Number(ch), ds = String(a).split('').reverse().map(Number), carries = []; let c = 0, out = '';
    const cols = ds.map((x, i) => { const v = x * m + c, r = { x, m, cin: c, v, write: v % 10, cout: Math.floor(v / 10) }; if (c) carries.push({ col: i + j, c }); c = r.cout; out = (v % 10) + out; return r; });
    if (c) { carries.push({ col: ds.length + j, c }); out = c + out; }
    return { m, j, cols, carries, row: m === 0 ? '0' : out, value: a * m * Math.pow(10, j) };
  });
  TF.kali = (a, b, o) => {
    o = o || {}; const P = TF.mulParts(a, b), res = a * b, it = [], right = 196, cx = (col) => right - col * CW;
    const row = (s, y, shift, c) => { s = String(s); for (let k = 0; k < s.length; k++) it.push(tx(cx(shift + s.length - 1 - k), y, s[k], c)); };
    const width = Math.max(String(res).length, String(a).length, String(b).length + 1);
    let y = 22; row(a, y, 0, 'dg'); y += RH; row(b, y, 0, 'dg'); it.push(tx(cx(width), y, '×', 'dg hi'));
    y += 8; it.push(ln(cx(width) - 10, y, right + 11, y)); y += 6;
    P.forEach((p) => {
      if (p.carries.length) { y += 11; p.carries.forEach((c) => it.push(tx(cx(c.col), y, c.c, 'sm'))); y += 2; }
      y += 18;
      if (p.m === 0) row('0'.repeat(String(a).length), y, p.j, 'dg'); else row(p.row, y, p.j, P.length === 1 ? 'dg ok' : 'dg');
      for (let z = 0; z < p.j; z++) it.push(tx(cx(z), y, 0, 'dg mut'));
      it.push(tx(352, y, a + ' × ' + p.m * Math.pow(10, p.j), 'tx2', 'end')); y += 4;
    });
    if (P.length > 1) {
      const vals = P.map((p) => String(p.value)); let c = 0; const carr = [];
      for (let col = 0; col < String(res).length; col++) { let s = c; vals.forEach((v) => { s += Number(v[v.length - 1 - col] || 0); }); if (c) carr.push({ col, c }); c = Math.floor(s / 10); }
      y += 6; it.push(ln(cx(width) - 10, y, right + 11, y), tx(cx(width), y - 9, '+', 'dg hi')); y += 4;
      if (carr.length) { y += 11; carr.forEach((x) => it.push(tx(cx(x.col), y, x.c, 'sm'))); y += 2; }
      y += 19; row(res, y, 0, 'dg ok'); it.push(tx(352, y, 'jumlahkan', 'tx2', 'end'));
    }
    return scene(y + 14, it, 'Perkalian bersusun ' + a + ' kali ' + b + ' sama dengan ' + res, o.cap);
  };

  // ---------- tambah / kurang bersusun (boleh desimal) ----------
  // nums: array string berkoma titik, mis. ['12.5','3.475']; op '+' atau '-'
  TF.susun = (nums, op, o) => {
    o = o || {}; const dp = Math.max(...nums.map((s) => (s.split('.')[1] || '').length));
    const ints = nums.map((s) => { const [i, f = ''] = s.split('.'); return Number(i + f.padEnd(dp, '0')); });
    const res = ints.reduce((a, b, i) => (i === 0 ? b : op === '+' ? a + b : a - b), 0);
    if (res < 0) throw new Error('susun: hasil negatif');
    const str = (v) => String(v).padStart(dp + 1, '0'), W = Math.max(str(res).length, ...ints.map((v) => str(v).length));
    const it = [], right = 220, cx = (col) => right - col * CW - (dp && col >= dp ? 10 : 0), comma = (y, c) => { if (dp) it.push(tx(cx(dp) + 13, y, ',', c)); };
    let y = 22; const marks = [];
    if (op === '-') {
      const orig = str(ints[0]).padStart(W, '0').split('').reverse().map(Number), cur = orig.slice(), sub = str(ints[1]).padStart(W, '0').split('').reverse().map(Number);
      for (let i = 0; i < W; i++) if (cur[i] < sub[i]) { let k = i + 1; while (cur[k] === 0) k++; cur[k] -= 1; for (let j = k - 1; j > i; j--) cur[j] += 9; cur[i] += 10; }
      y += 14; const len = str(ints[0]).length;
      for (let i = 0; i < len; i++) if (cur[i] !== orig[i]) marks.push({ i, v: cur[i] });
      marks.forEach((m) => it.push(tx(cx(m.i), y - 22, m.v, 'sm')));
    } else {
      let c = 0; const car = [];
      for (let i = 0; i < W; i++) { let s = c; ints.forEach((v) => { s += Number(str(v)[str(v).length - 1 - i] || 0); }); if (c) car.push({ i, v: c }); c = Math.floor(s / 10); }
      if (car.length) { car.forEach((m) => it.push(tx(cx(m.i), y - 6, m.v, 'sm'))); y += 14; }
    }
    ints.forEach((v, r) => {
      const s = str(v), given = (nums[r].split('.')[1] || '').length;
      for (let i = 0; i < s.length; i++) { const col = s.length - 1 - i; it.push(tx(cx(col), y, s[i], col < dp - given ? 'dg mut' : 'dg')); }
      comma(y, 'dg hi');
      if (r === 0) marks.forEach((m) => it.push(ln(cx(m.i) - 6, y + 1, cx(m.i) + 6, y - 13, 'ln2')));
      if (r === ints.length - 1) it.push(tx(cx(W) - 4, y, op === '+' ? '+' : '−', 'dg hi'));
      y += RH;
    });
    y -= 16; it.push(ln(cx(W) - 14, y, right + 11, y)); y += 22;
    const s = str(res); for (let i = 0; i < s.length; i++) it.push(tx(cx(s.length - 1 - i), y, s[i], 'dg ok')); comma(y, 'dg ok');
    return scene(y + 14, it, (op === '+' ? 'Penjumlahan ' : 'Pengurangan ') + 'bersusun ' + nums.map(com).join(op === '+' ? ' tambah ' : ' kurang '), o.cap);
  };

  // ---------- pencoretan faktor pada pecahan ----------
  // top/bot: array faktor (angka atau teks); cut: banyak faktor yang saling coret (dicocokkan berdasarkan isi)
  TF.coret = (top, bot, result, o) => {
    o = o || {}; const it = [], n = Math.max(top.length, bot.length), cw = Math.min(76, 290 / n), usedB = bot.map(() => false), usedT = top.map(() => false);
    top.forEach((v, i) => { const j = bot.findIndex((w, k) => !usedB[k] && String(w) === String(v)); if (j >= 0) { usedB[j] = true; usedT[i] = true; } });
    const row = (arr, used, y) => { const x0 = 180 - (arr.length * cw) / 2; arr.forEach((v, i) => { const x = x0 + i * cw + cw / 2, w = Math.min(cw - 8, String(v).length * 10 + 6); it.push(tx(x, y, v, used[i] ? 'dg mut' : 'dg')); if (used[i]) it.push(ln(x - w / 2, y + 3, x + w / 2, y - 16, 'ln2')); if (i) it.push(tx(x - cw / 2, y, '×', 'tx2')); }); };
    row(top, usedT, 30); it.push(ln(180 - (n * cw) / 2 - 4, 42, 180 + (n * cw) / 2 + 4, 42)); row(bot, usedB, 66);
    it.push(tx(180, 98, '= ' + result, 'dg ok'));
    return scene(112, it, 'Pencoretan faktor yang sama, hasil ' + result, o.cap);
  };

  // ---------- alur kotak (langkah berurutan) ----------
  // rows: [teks, catatan?]
  TF.alur = (rows, o) => {
    o = o || {}; const it = []; let y = 8;
    rows.forEach((r, i) => {
      const [t, note] = Array.isArray(r) ? r : [r]; const last = i === rows.length - 1;
      if (i) { it.push({ k: 'arrow', x1: 180, y1: y, x2: 180, y2: y + 20, c: 'ln' }); if (note) it.push(tx(192, y + 14, note, 'tx2', 'start')); y += 24; }
      const w = Math.min(330, Math.max(130, String(t).length * 10.5 + 26));
      it.push({ k: 'rect', x: 180 - w / 2, y, w, h: 30, rx: 8, c: last ? 'a3' : 'a1' }, tx(180, y + 21, t, last ? 'dg ok' : 'dg')); y += 34;
    });
    return scene(y + 6, it, 'Alur langkah: ' + rows.map((r) => (Array.isArray(r) ? r[0] : r)).join(', lalu '), o.cap);
  };

  // ---------- model luas untuk sifat distributif: (p1 + p2 + ...) x k ----------
  TF.luas = (parts, k, o) => {
    o = o || {}; const it = [], total = parts.reduce((a, b) => a + b, 0), minW = 92, free = 300 - minW * parts.length; let x = 40;
    parts.forEach((p, i) => { const w = minW + (free * p) / total; it.push({ k: 'rect', x, y: 26, w, h: 70, c: ['a1', 'a2', 'a3'][i % 3] }, tx(x + w / 2, 18, p, 'dg'), tx(x + w / 2, 58, p + ' × ' + k, 'tx2'), tx(x + w / 2, 80, p * k, 'dg')); x += w; });
    it.push(tx(30, 66, k, 'dg', 'end'), tx(190, 122, parts.map((p) => p * k).join(' + ') + ' = ' + total * k, 'dg ok'));
    return scene(134, it, 'Model luas ' + total + ' kali ' + k, o.cap);
  };

  // ---------- geser koma ----------
  TF.geser = (value, places, o) => {
    o = o || {}; const [i, f = ''] = String(value).split('.'), frac = f.padEnd(places, '0'), chars = (i + frac).split(''), it = [], x0 = 180 - (chars.length * 30) / 2, cx = (k) => x0 + k * 30 + 15, y = 62;
    chars.forEach((c, k) => it.push(tx(cx(k), y, c, k >= i.length + f.length ? 'dg hi' : 'dg')));
    for (let s = 0; s < places; s++) { const a = cx(i.length + s) - 15, b = a + 30; it.push({ k: 'path', d: 'M' + a + ' ' + (y - 20) + ' Q' + (a + 15) + ' ' + (y - 46) + ' ' + b + ' ' + (y - 20), c: 'arc' }, tx(a + 15, y - 40, s + 1, 'sm')); }
    it.push(tx(cx(i.length) - 15, y + 4, ',', 'dg mut'));
    const end = i.length + places; if (end < chars.length) it.push(tx(cx(end) - 15, y + 4, ',', 'dg ok'));
    const out = (chars.slice(0, end).join('').replace(/^0+(?=\d)/, '')) + (end < chars.length ? ',' + chars.slice(end).join('') : '');
    it.push(tx(180, y + 34, com(value) + '  →  ' + out, 'dg ok'));
    return scene(y + 48, it, 'Koma ' + com(value) + ' digeser ' + places + ' tempat ke kanan menjadi ' + out, o.cap);
  };
})();
