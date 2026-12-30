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

  function jenis(spec, grup) {
    if (grup === 'limit') {
      const c = (spec.curves || [])[0], h = (spec.hlines || [])[0], p = (spec.points || [])[0];
      if (S.view !== 'latihan' || !c || !c.f || !h) return null;
      if (S.cur.topic === 'lim-tak-hingga') return 'jauh';
      return p && Math.abs(p.y - h.y) < 1e-9 && p.x > spec.xmin && p.x < spec.xmax ? 'dekat' : null; // titiknya harus benar-benar titik limit
    }
    if (spec.shade) return grup === 'integral' || grup === 'aplintegral' ? 'luas' : null;
    const c = (spec.curves || [])[0];
    return (grup === 'turunan' || grup === 'aplturunan') && c && c.f ? 'singgung' : null;
  }

  function gambar(kotak) {
    const g = kotak.geser, x = Number(kotak.input.value), { spec, sx, sy } = g;
    if (g.jenis === 'dekat') {
      const k = x / 100, h = g.h0 * Math.pow(1e-4 / g.h0, k), f = spec.curves[0].f;
      let titik = '';
      const baris = [['kiri', g.a - h, 'gs-titik'], ['kanan', g.a + h, 'pt']].map(([sisi, u, kelas]) => {
        const y = aman(f, u);
        if (Number.isFinite(y)) titik += '<circle class="' + kelas + '" cx="' + sx(u) + '" cy="' + sy(y) + '" r="5"/>';
        return sisi + ': x = ' + rinci(u) + ' → ' + nilaiF(y);
      });
      kotak.lapis.innerHTML = titik; kotak.hasil.textContent = baris.join('\n') + '\nlimitnya: ' + rinci(spec.hlines[0].y);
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
    if (j === 'dekat') {
      const a = g.spec.points[0].x;
      Object.assign(tambah, { a, h0: Math.min(a - g.xmin, g.xmax - a) * 0.8 });
      min = 0; max = 100; awal = 20; label = 'Geser untuk mendekatkan x ke titiknya';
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
  const render = U.render;
  U.render = function () { const hasil = render.apply(this, arguments); hias(); return hasil; };
  // slider dengan step="any" bergeser terlalu halus lewat keyboard, jadi panah diberi langkah 1/100
  document.addEventListener('keydown', (e) => {
    const el = e.target, k = el.closest && el.closest('.geser:not(.jl)'); if (!k) return;
    const arah = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; if (!arah) return;
    e.preventDefault(); el.value = Number(el.value) + (arah * (el.max - el.min)) / 100; gambar(k);
  });
  document.addEventListener('input', (e) => { const k = e.target.closest && e.target.closest('.geser:not(.jl)'); if (k) gambar(k); });
})();
