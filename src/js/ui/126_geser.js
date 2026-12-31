/* geser.js: slider pada grafik pembahasan turunan (garis singgung), integral (luas daerah), dan limit (x mendekat / menjauh). */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $$, S } = U;
  const fmt = (v) => String(Number(v.toFixed(3)) || 0).replace('.', ',').replace('-', '−');
  const aman = (f, x) => { try { const y = f(x); return Number.isFinite(y) ? y : NaN; } catch (e) { return NaN; } };

  // {x, y, m} atau {pesan} bila garis singgung tidak ada di titik itu
  function singgung(f, x, lebar) {
    const h = lebar * 1e-5, y = aman(f, x), kiri = (y - aman(f, x - h)) / h, kanan = (aman(f, x + h) - y) / h;
    if (!Number.isFinite(y) || !Number.isFinite(kiri) || !Number.isFinite(kanan)) return { pesan: 'fungsi tidak terdefinisi di sekitar titik ini' };
    if (Math.abs(kiri - kanan) > 0.01 * Math.max(1, Math.abs(kiri), Math.abs(kanan))) return { y, pesan: 'grafiknya patah di sini, jadi tidak ada satu garis singgung' };
    const m = (kiri + kanan) / 2;
    return Math.abs(m) > 1e4 ? { y, pesan: 'garis singgungnya (hampir) tegak' } : { x, y, m };
  }
  // Simpson; ujung yang tak terdefinisi digeser sedikit ke dalam
  function luas(g, a, b) {
    if (a === b) return 0;
    const n = 400, h = (b - a) / n; let s = 0;
    for (let i = 0; i <= n; i++) {
      let y = aman(g, a + i * h);
      if (Number.isNaN(y) && (i === 0 || i === n)) y = aman(g, i ? b - h * 1e-3 : a + h * 1e-3);
      if (Number.isNaN(y)) return NaN;
      s += y * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
    }
    return (s * h) / 3;
  }
  U.geser = { singgung, luas };

  // angka untuk limit: 5 desimal, ribuan pakai titik
  const rinci = (v) => (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('id-ID') : String(Number(v.toFixed(5)) || 0).replace('.', ',')).replace('-', '−');
  const nilaiF = (v) => (Number.isFinite(v) ? 'f(x) ≈ ' + rinci(v) : 'f(x) tidak terdefinisi');

  // soal limit di titik berhingga: {a, sisi}; null bila x menuju tak hingga atau tidak menanyakan limit
  function tujuan() {
    const m = /\\to\s*\{?(-?\d+)(\^\{?([+-])\}?)?\}/.exec(S.cur.stem || '');
    return m ? { a: Number(m[1]), sisi: m[3] === '+' ? ['kanan'] : m[3] === '-' ? ['kiri'] : ['kiri', 'kanan'] } : null;
  }

  // titik-titik kurva F(x,y)=0 di sekitar (x0,y0): melangkah searah garis singgung lalu ditarik kembali ke kurva
  function jejak(F, x0, y0, spec) {
    const h = (spec.xmax - spec.xmin) * 1e-6, langkah = (spec.xmax - spec.xmin) / 240;
    const grad = (x, y) => [(F(x + h, y) - F(x - h, y)) / (2 * h), (F(x, y + h) - F(x, y - h)) / (2 * h)];
    const jalan = (arah) => {
      const out = []; let x = x0, y = y0, dulu = null;
      for (let i = 0; i < 900; i++) {
        const [fx, fy] = grad(x, y), n = Math.hypot(fx, fy); if (!(n > 1e-9)) break;
        let tx = (-fy / n) * arah, ty = (fx / n) * arah;
        if (dulu && tx * dulu[0] + ty * dulu[1] < 0) { tx = -tx; ty = -ty; }
        let u = x + tx * langkah, v = y + ty * langkah;
        for (let k = 0; k < 4; k++) { const [a, b] = grad(u, v), q = a * a + b * b, z = F(u, v); if (!(q > 1e-12)) break; u -= (z * a) / q; v -= (z * b) / q; }
        if (!Number.isFinite(u + v) || Math.hypot(u - x, v - y) > 3 * langkah || u < spec.xmin || u > spec.xmax || v < spec.ymin || v > spec.ymax) break;
        dulu = [tx, ty]; x = u; y = v; out.push([x, y]);
        if (i > 8 && Math.hypot(x - x0, y - y0) < langkah) return { out, tutup: true };
      }
      return { out, tutup: false };
    };
    const maju = jalan(1), mundur = maju.tutup ? [] : jalan(-1).out.reverse();
    return { titik: mundur.concat([[x0, y0]], maju.out), awal: mundur.length };
  }
  // gradien di suatu titik jejak; null bila garis singgungnya tegak atau tidak ada
  function arahDi(spec, v) {
    let dx, dy, x, y, t;
    if (spec.implisit) {
      const F = spec.implisit, h = (spec.xmax - spec.xmin) * 1e-6; [x, y] = v;
      dx = -(F(x, y + h) - F(x, y - h)); dy = F(x + h, y) - F(x - h, y);
    } else {
      const c = spec.curves[0], h = 1e-5; t = v; [x, y] = c.param(t);
      const a = c.param(t - h), b = c.param(t + h); dx = b[0] - a[0]; dy = b[1] - a[1];
    }
    const n = Math.hypot(dx, dy);
    return { x, y, t, m: n > 1e-12 && Math.abs(dx) > n * 1e-3 ? dy / dx : null, diam: !(n > 1e-12) };
  }
  U.geser.jejak = jejak; U.geser.arahDi = arahDi;

  function jenis(spec, grup) {
    if ((spec.implisit || spec.t0titik !== undefined) && grup === 'turunan') return 'jejak';
    if (grup === 'limit') {
      const c = (spec.curves || [])[0], h = (spec.hlines || [])[0], p = (spec.points || [])[0];
      if (S.view !== 'latihan' || !c || !c.f || !h) return null;
      if (S.cur.topic === 'lim-tak-hingga') return tujuan() ? 'dekat' : 'jauh';
      return p && Math.abs(p.y - h.y) < 1e-9 && p.x > spec.xmin && p.x < spec.xmax ? 'dekat' : null; // titiknya harus benar-benar titik limit
    }
    if (spec.shade) return grup === 'integral' || grup === 'aplintegral' ? 'luas' : null;
    const c = (spec.curves || [])[0];
    return (grup === 'turunan' || grup === 'aplturunan') && c && c.f ? 'singgung' : null;
  }

  function gambar(kotak) {
    const g = kotak.geser, x = Number(kotak.input.value), { spec, sx, sy } = g;
    if (g.jenis === 'jejak') {
      const r = arahDi(spec, g.titik ? g.titik[Math.max(0, Math.min(g.titik.length - 1, Math.round(x)))] : x);
      let garis = '';
      if (!r.diam) {
        const L = (g.xmax - g.xmin) * 3, ux = r.m === null ? 0 : 1, uy = r.m === null ? 1 : r.m, n = Math.hypot(ux, uy);
        const ujung = (s) => sx(r.x + (s * L * ux) / n) + ' ' + sy(r.y + (s * L * uy) / n);
        garis = '<path class="gs-garis gs-jalan" d="M' + ujung(-1) + 'L' + ujung(1) + '"/>';
      }
      kotak.lapis.innerHTML = garis + '<circle class="gs-titik gs-jalan" cx="' + sx(r.x) + '" cy="' + sy(r.y) + '" r="5.5"/>';
      kotak.hasil.textContent = (r.t === undefined ? '' : 't = ' + fmt(r.t) + ' · ') + 'titik (' + fmt(r.x) + ' ; ' + fmt(r.y) + ')\n' +
        (r.diam ? 'di sini titiknya berhenti sesaat, gradiennya tidak terbaca' : r.m === null ? 'garis singgungnya tegak, gradien tidak terdefinisi' : 'gradien ≈ ' + fmt(r.m) + (Math.abs(r.m) < 0.005 ? ' (mendatar)' : r.m > 0 ? ' (naik)' : ' (turun)'));
    } else if (g.jenis === 'dekat') {
      const k = x / 100, h = g.h0 * Math.pow(1e-4 / g.h0, k), f = spec.curves[0].f;
      let titik = '';
      const baris = g.sisi.map((sisi) => {
        const u = sisi === 'kiri' ? g.a - h : g.a + h, y = aman(f, u), Y = Number.isFinite(y) ? sy(y) : NaN;
        // titik yang melesat keluar grafik ditahan di tepi atas atau bawah
        const tepi = spec.ymin == null ? Y : Math.max(sy(spec.ymax), Math.min(sy(spec.ymin), Y));
        if (Number.isFinite(tepi)) titik += '<circle class="' + (sisi === 'kiri' ? 'gs-titik' : 'pt') + '" cx="' + sx(u) + '" cy="' + tepi + '" r="5"/>';
        return sisi + ': x = ' + rinci(u) + ' → ' + nilaiF(y);
      });
      if (g.L !== undefined) baris.push('limitnya: ' + rinci(g.L));
      kotak.lapis.innerHTML = titik; kotak.hasil.textContent = baris.join('\n');
    } else if (g.jenis === 'jauh') {
      // skala log supaya x bisa sampai sangat jauh; titiknya ditahan di tepi grafik bila sudah keluar
      const u = g.arah * g.x0 * Math.pow(g.xjauh / g.x0, x / 100), y = aman(spec.curves[0].f, u), tepi = Math.max(g.xmin, Math.min(g.xmax, u));
      kotak.lapis.innerHTML = Number.isFinite(y) ? '<circle class="gs-titik" cx="' + sx(tepi) + '" cy="' + sy(y) + '" r="5"/>' : '';
      kotak.hasil.textContent = 'x = ' + rinci(u) + (tepi !== u ? ' (di luar grafik, titik ditahan di tepi)' : '') + '\n' + nilaiF(y) + '\nasimtot datar: y = ' + rinci(spec.hlines[0].y);
    } else if (g.jenis === 'singgung') {
      const r = singgung(spec.curves[0].f, x, g.xmax - g.xmin);
      const titik = Number.isFinite(r.y) ? '<circle class="gs-titik" cx="' + sx(x) + '" cy="' + sy(r.y) + '" r="5"/>' : '';
      if (r.pesan) { kotak.lapis.innerHTML = titik; kotak.hasil.textContent = 'x = ' + fmt(x) + ': ' + r.pesan + '.'; return; }
      const ujung = (u) => sx(u) + ' ' + sy(r.y + r.m * (u - x));
      kotak.lapis.innerHTML = '<path class="gs-garis" d="M' + ujung(g.xmin) + 'L' + ujung(g.xmax) + '"/>' + titik;
      kotak.hasil.textContent = 'x = ' + fmt(x) + ' · y = ' + fmt(r.y) + ' · kemiringan singgung ≈ ' + fmt(r.m);
    } else {
      const sh = spec.shade, atas = (u) => aman(sh.f, u), bawah = (u) => (sh.g ? aman(sh.g, u) : 0), p = [], q = [];
      for (let i = 0; i <= 120; i++) {
        const u = sh.a + ((x - sh.a) * i) / 120, y1 = atas(u), y0 = bawah(u);
        if (Number.isFinite(y1) && Number.isFinite(y0)) { p.push(sx(u) + ',' + sy(y1)); q.unshift(sx(u) + ',' + sy(y0)); }
      }
      kotak.lapis.innerHTML = '<polygon class="gs-luas" points="' + p.concat(q).join(' ') + '"/>';
      const L = luas((u) => atas(u) - bawah(u), sh.a, x);
      kotak.hasil.textContent = 'Luas bertanda (x dari ' + fmt(sh.a) + ' sampai ' + fmt(x) + ')' + (Number.isNaN(L) ? ' tidak bisa dihitung di sini.' : ' ≈ ' + fmt(L));
    }
  }

  function pasang(svg, grup) {
    const g = U.grafik.get(Number(svg.dataset.plot)); if (!g) return;
    const j = jenis(g.spec, grup); if (!j) return;
    const id = 'gs' + svg.dataset.plot, sh = g.spec.shade, tambah = {};
    let min = g.xmin, max = g.xmax, awal, label;
    if (j === 'jejak') {
      const p = g.spec.points[0];
      if (g.spec.implisit) {
        const jalur = jejak(g.spec.implisit, p.x, p.y, g.spec); if (jalur.titik.length < 3) return;
        tambah.titik = jalur.titik; min = 0; max = jalur.titik.length - 1; awal = jalur.awal; label = 'Geser titiknya menyusuri kurva';
      } else { min = g.spec.curves[0].t0; max = g.spec.curves[0].t1; awal = g.spec.t0titik; label = 'Geser nilai t'; }
    } else if (j === 'dekat') {
      const t = S.cur.topic === 'lim-tak-hingga' ? tujuan() : null, a = t ? t.a : g.spec.points[0].x;
      // jangan sampai melompati asimtot tegak lain
      const lain = (g.spec.vlines || []).map((v) => Math.abs(v.x - a)).filter((d) => d > 1e-9);
      Object.assign(tambah, { a, sisi: t ? t.sisi : ['kiri', 'kanan'], L: t ? undefined : g.spec.hlines[0].y, h0: Math.min(a - g.xmin, g.xmax - a, ...lain) * 0.8 });
      if (!(tambah.h0 > 0)) return;
      min = 0; max = 100; awal = 20; label = 'Geser untuk mendekatkan x ke ' + (t ? rinci(a) + (t.sisi.length === 1 ? ' dari ' + t.sisi[0] : '') : 'titiknya');
    } else if (j === 'jauh') {
      const arah = /\\to\s*-\s*\\infty/.test(S.cur.stem || '') ? -1 : 1; // soal x → −∞ digeser ke kiri
      // mulai setelah asimtot tegak terluar supaya tidak melompati daerah yang meledak
      const x0 = Math.max(0, ...(g.spec.vlines || []).map((v) => arah * v.x)) + 1;
      Object.assign(tambah, { arah, x0, xjauh: x0 * 1e4 });
      min = 0; max = 100; awal = 15; label = 'Geser x makin jauh ke ' + (arah > 0 ? 'kanan' : 'kiri');
    } else if (j === 'luas') {
      min = Math.min(sh.a, sh.b); max = Math.max(sh.a, sh.b); awal = sh.b; label = 'Geser batas kanan x';
    } else {
      awal = ((g.spec.points || []).find((p) => p.x >= min && p.x <= max) || { x: (min + max) / 2 }).x; label = 'Geser titik x pada kurva';
    }
    if (!(max > min)) return;
    const kotak = document.createElement('div'); kotak.className = 'geser';
    kotak.innerHTML = '<label for="' + id + '">' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="any"><output></output>';
    svg.after(kotak);
    const lapis = document.createElementNS('http://www.w3.org/2000/svg', 'g'); lapis.setAttribute('clip-path', 'url(#' + g.klip + ')'); svg.appendChild(lapis);
    if (j === 'luas') { const asli = svg.querySelector('.sh'); if (asli) asli.classList.add('redup'); }
    Object.assign(kotak, { geser: Object.assign({ jenis: j }, g, tambah), lapis, input: kotak.querySelector('input'), hasil: kotak.querySelector('output') });
    kotak.input.value = awal; gambar(kotak);
  }

  function hias() {
    const id = S.view === 'materi' ? S.readTopic || (S.scope.type === 'topic' ? S.scope.id : '') : S.view === 'latihan' && S.cur ? S.cur.topic : '';
    const t = KC.topicById[id]; if (!t) return;
    $$('#view svg.plot[data-plot]').forEach((svg) => { if (!svg.nextElementSibling || !svg.nextElementSibling.classList.contains('geser')) pasang(svg, t.group); });
  }
  U.kait.geser = hias;
  // slider dengan step="any" bergeser terlalu halus lewat keyboard, jadi panah diberi langkah 1/100
  document.addEventListener('keydown', (e) => {
    const el = e.target, k = el.closest && el.closest('.geser:not(.jl)'); if (!k) return;
    const arah = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; if (!arah) return;
    e.preventDefault(); el.value = Number(el.value) + (arah * (el.max - el.min)) / 100; gambar(k);
  });
  document.addEventListener('input', (e) => { const k = e.target.closest && e.target.closest('.geser:not(.jl)'); if (k) gambar(k); });
})();
