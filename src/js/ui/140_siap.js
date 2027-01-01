/* siap.js: kartu "Siap UTS/UAS?" dan rangkuman per pertemuan di atas daftar silabus. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, esc, math, rich, S, store } = U;
  const MIN_SOAL = 5, KUAT = 0.8;

  // penguasaan 0..1 dari 10 jawaban terakhir; kurang dari 5 soal belum bisa penuh
  function nilai(id) {
    const w = (store.akhir || {})[id], t = (store.topics || {})[id];
    let n = 0, b = 0;
    if (w !== undefined) { const s = String(w).replace(/[^01]/g, '').slice(-10); n = s.length; b = s.split('1').length - 1; }
    else if (t && t.n > 0) { n = Math.min(10, t.n); b = Math.round((n * t.c) / t.n); }
    const x = b / Math.max(MIN_SOAL, n);
    return Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0;
  }
  const ada = (p) => (p.ids || []).filter((id) => KC.topicById[id]);
  const rata = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const persenPertemuan = (p) => Math.round(100 * rata(ada(p).map(nilai)));
  function ringkas(mk, u) {
    const rentang = mk.pertemuan.slice(u.dari - 1, u.sampai);
    const ids = [...new Set(rentang.flatMap(ada))];
    return {
      nama: u.sampai > 8 ? 'UAS' : 'UTS', ids,
      persen: Math.round(100 * rata(rentang.map((p) => rata(ada(p).map(nilai))))),
      lemah: ids.filter((id) => nilai(id) < KUAT).sort((a, b) => nilai(a) - nilai(b)).slice(0, 5),
    };
  }

  const bar = (persen) => '<i class="siap-bar" aria-hidden="true"><u style="width:' + persen + '%"></u></i>';
  function kartu(mk) {
    const blok = mk.pertemuan.filter((p) => p.ujian).map((u) => {
      const r = ringkas(mk, u);
      return '<div class="siap-blok"><div class="siap-judul"><b>' + r.nama + '</b><span class="siap-angka">' + r.persen + '%</span></div>' + bar(r.persen) +
        '<div class="row">' + (r.lemah.length ? '<button class="btn sm primary" data-u="mulai" data-ids="' + r.lemah.join(' ') + '">Latih ' + r.lemah.length + ' terlemah</button>' : '<span class="cap">Semua materinya sudah kuat.</span>') +
        '<button class="btn sm" data-siap="hafal" data-v="' + r.nama + '">Hafalkan rumusnya</button></div></div>';
    }).join('');
    return '<div class="card sec siap"><h2>Siap ujian?</h2>' + blok +
      '<p class="cap">Dihitung dari 10 jawaban terakhirmu di tiap materi, minimal ' + MIN_SOAL + ' soal supaya bisa penuh. Materi yang belum dilatih dihitung 0%. Ini perkiraan, bukan ramalan nilai.</p></div>';
  }

  function isiRangkuman(p) {
    return ada(p).map((id) => {
      const t = KC.topicById[id], v = t.materi && t.materi.v2;
      if (!v) return '<h4>' + esc(t.title) + '</h4><p class="cap">Materinya belum bisa ditampilkan.</p>';
      const rumus = (v.rumus || []).map((r) => '<div class="rk-rumus">' + (r[2] ? '<b>' + rich(r[2]) + '</b>' : '') + '<div class="rk-tex">' + math(r[0], true) + '</div><p>' + rich(r[1] || '') + '</p></div>').join('');
      const jebakan = (v.jebakan || []).map((j) => '<div class="rk-jebak"><p><b>Jebakan:</b> ' + rich(j[0]) + '</p><p><b>Yang benar:</b> ' + rich(j[1]) + '</p></div>').join('');
      return '<h4>' + esc(t.title) + '</h4>' + rumus + jebakan;
    }).join('');
  }
  const mkAktif = () => S.scope.type === 'all' && U.silabus.SILABUS[S.track];

  const materi = U.viewMateri;
  U.viewMateri = function () {
    materi();
    const mk = mkAktif(), daftar = $('#view .sil-daftar');
    if (!mk || !daftar) return;
    daftar.insertAdjacentHTML('beforebegin', kartu(mk));
    $$('ol > li', daftar).forEach((li, i) => {
      const p = mk.pertemuan[i];
      if (!p || p.ujian) return;
      const persen = persenPertemuan(p), isi = li.lastElementChild;
      isi.insertAdjacentHTML('beforeend', '<div class="siap-baris">' + bar(persen) + '<span class="siap-angka">' + persen + '%</span></div>' +
        '<details class="sil-rk" data-rk="' + i + '"><summary>Rangkuman pertemuan ' + (i + 1) + '</summary><div class="rk-isi"></div></details>');
    });
  };

  // isi rangkuman dibuat saat dibuka; paket materinya dimuat dulu bila perlu
  function buka(el) {
    const mk = mkAktif(), p = mk && mk.pertemuan[Number(el.dataset.rk)], isi = $('.rk-isi', el);
    if (!p || !isi || el.dataset.siap) return;
    el.dataset.siap = '1';
    isi.innerHTML = '<p class="loading" role="status">Memuat rangkuman…</p>';
    Promise.all([...new Set(ada(p).map((id) => KC.paketTopik(KC.topicById[id])))].map(KC.muatPaket)).then(
      () => { isi.innerHTML = isiRangkuman(p); },
      () => { delete el.dataset.siap; isi.innerHTML = '<p class="cap">Rangkuman belum bisa dimuat. Sambungkan internet, lalu tutup dan buka lagi.</p>'; });
  }
  document.addEventListener('toggle', (e) => { const el = e.target; if (el.classList && el.classList.contains('sil-rk') && el.open) buka(el); }, true);

  function hafalkan(nama) {
    const mk = mkAktif(), u = mk && mk.pertemuan.find((p) => p.ujian && (p.sampai > 8 ? 'UAS' : 'UTS') === nama);
    if (!u) return;
    const r = ringkas(mk, u);
    Promise.all([...new Set(r.ids.map((id) => KC.paketTopik(KC.topicById[id])))].map(KC.muatPaket)).then(
      () => { U.hafalSilabus(r.nama + ' ' + mk.nama, r.ids); $('#tabs a[data-view="hafalan"]').click(); },
      () => U.toast('Kartu belum bisa dimuat. Cek internetmu.'));
  }
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-siap="hafal"]'); if (t) hafalkan(t.dataset.v); });

  U.siap = { nilai, ringkas, persenPertemuan };
})();
