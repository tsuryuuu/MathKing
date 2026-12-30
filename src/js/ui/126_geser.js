/* geser.js: slider pada grafik pembahasan turunan (garis singgung) dan integral (luas daerah). */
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

  function jenis(spec, grup) {
    if (spec.shade) return grup === 'integral' || grup === 'aplintegral' ? 'luas' : null;
    const c = (spec.curves || [])[0];
    return (grup === 'turunan' || grup === 'aplturunan') && c && c.f ? 'singgung' : null;
  }

  function gambar(kotak) {
    const g = kotak.geser, x = Number(kotak.input.value), { spec, sx, sy } = g;
    if (g.jenis === 'singgung') {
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
    const id = 'gs' + svg.dataset.plot, sh = g.spec.shade;
    const min = j === 'luas' ? Math.min(sh.a, sh.b) : g.xmin, max = j === 'luas' ? Math.max(sh.a, sh.b) : g.xmax;
    if (!(max > min)) return;
    const awal = j === 'luas' ? sh.b : ((g.spec.points || []).find((p) => p.x >= min && p.x <= max) || { x: (min + max) / 2 }).x;
    const kotak = document.createElement('div'); kotak.className = 'geser';
    kotak.innerHTML = '<label for="' + id + '">' + (j === 'luas' ? 'Geser batas kanan x' : 'Geser titik x pada kurva') + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="any"><output></output>';
    svg.after(kotak);
    const lapis = document.createElementNS('http://www.w3.org/2000/svg', 'g'); lapis.setAttribute('clip-path', 'url(#' + g.klip + ')'); svg.appendChild(lapis);
    if (j === 'luas') { const asli = svg.querySelector('.sh'); if (asli) asli.classList.add('redup'); }
    Object.assign(kotak, { geser: Object.assign({ jenis: j }, g), lapis, input: kotak.querySelector('input'), hasil: kotak.querySelector('output') });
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
