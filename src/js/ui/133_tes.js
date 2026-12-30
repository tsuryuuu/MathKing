/* tes.js: Tes Penempatan untuk pengguna baru. Naik jenjang selama fondasinya kuat, berhenti begitu goyah.
   Jawabannya tidak dicatat ke statistik maupun progres. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, esc, rich, math, S, store } = U;
  // tiap anak tangga: lulus bila benar 3, berhenti bila salah 2
  const TANGGA = [
    ['sd', 'SD', ['sd3-pecahan', 'sd4-faktor', 'sd5-persen', 'sd6-bulat']],
    ['smp', 'SMP', ['smp7-pltv', 'smp8-garis', 'smp8-spldv', 'smp9-kuadrat']],
    ['sma', 'SMA', ['sma10-eksplog', 'sma10-trigon', 'sma11-barisan', 'sma11-kalkulus']],
    ['univ', 'Universitas', ['lim-faktor', 'tur-pangkat', 'tur-rantai', 'int-dasar']],
  ];
  const LULUS = 3, BATAS_SALAH = 2;
  let t = null; // keadaan tes yang sedang berjalan (sengaja tidak disimpan)

  const buatSoal = (id) => {
    for (let i = 0; i < 8; i++) { try { return KC.generate(id, 1, KC.randomSeed()); } catch (e) { /* coba seed lain */ } }
    return null;
  };
  const mulai = () => { t = { tingkat: 0, ke: 0, benar: 0, salah: 0, nomor: 0, soal: null, keliru: [], lulus: [], selesai: null, galat: false }; S.view = 'tes'; siapkan(); window.scrollTo(0, 0); };
  async function siapkan() {
    const sesi = t, [jj, , topik] = TANGGA[sesi.tingkat];
    sesi.soal = null; sesi.galat = false; U.render();
    try {
      await KC.muatPaket(jj === 'univ' ? 'kalkulus' : jj);
      if (sesi !== t || sesi.soal) return;
      sesi.soal = buatSoal(topik[sesi.ke]);
      if (!sesi.soal) throw new Error('soal tidak bisa dibuat');
      sesi.nomor++;
    } catch (e) { sesi.galat = true; }
    if (sesi === t) U.render();
  }
  function jawab(i) {
    if (!t || !t.soal) return;
    const o = t.soal.options[i], ok = !!(o && o.ok), [jj, , topik] = TANGGA[t.tingkat];
    if (ok) t.benar++; else { t.salah++; t.keliru.push(topik[t.ke]); }
    t.ke++;
    if (t.salah >= BATAS_SALAH) return akhiri(jj, t.keliru[0]);
    if (t.benar >= LULUS) {
      t.lulus.push(jj);
      if (t.tingkat === TANGGA.length - 1) return akhiri(jj, null);
      Object.assign(t, { tingkat: t.tingkat + 1, ke: 0, benar: 0, salah: 0, keliru: [] });
    }
    siapkan(); window.scrollTo(0, 0);
  }
  function akhiri(jenjang, topik) {
    t.soal = null; t.selesai = { jenjang, topik };
    store.prefs.tes = { jenjang, topik, soal: t.nomor, waktu: Date.now() }; U.save();
    U.render(); window.scrollTo(0, 0);
  }

  const namaJJ = (v) => TANGGA.find((x) => x[0] === v)[1];
  const judul = (id) => (KC.topicById[id] || {}).title || id;
  const isi = (o) => (o.tex != null ? math(o.tex) : rich(o.text || ''));
  function layarSoal() {
    const p = t.soal;
    return '<article class="card prob tp"><div class="meta"><span class="chip">Soal ' + t.nomor + '</span><span class="cap">Tingkat ' + namaJJ(TANGGA[t.tingkat][0]) + '</span></div>' +
      '<div class="stem">' + rich(p.stem) + '</div><div class="opts">' +
      p.options.map((o, i) => '<button type="button" class="opt" data-tp="jawab" data-i="' + i + '"><span class="L">' + 'ABCDE'[i] + '</span><span class="T">' + isi(o) + '</span></button>').join('') +
      '</div><div class="actions"><button type="button" class="btn" data-tp="jawab" data-i="-1">Belum tahu</button><button type="button" class="btn ghost" data-tp="keluar">Berhenti tes</button></div></article>';
  }
  function layarHasil() {
    const { jenjang, topik } = t.selesai, semua = !topik && t.lulus.includes('univ');
    return '<div class="card tp"><h1>Mulai dari ' + namaJJ(jenjang) + '</h1><p>' +
      (semua ? 'Fondasimu sudah kuat sampai tingkat universitas. Kamu bisa langsung berlatih semua materi kalkulus.'
        : (t.lulus.length ? 'Yang sudah kuat: <b>' + t.lulus.map(namaJJ).join(', ') + '</b>. ' : '') + 'Mulai dari materi <b>' + esc(judul(topik)) + '</b>, di situ tadi mulai goyah.') +
      '</p><p class="cap">Ini perkiraan cepat dari ' + t.nomor + ' soal, bukan nilai. Progres dan statistikmu tidak berubah.</p>' +
      '<div class="actions"><button type="button" class="btn primary" data-tp="pakai">Mulai dari sini</button><button type="button" class="btn ghost" data-tp="keluar">Pilih jenjang sendiri</button></div></div>';
  }
  function layar() {
    $$('#tabs a').forEach((a) => a.removeAttribute('aria-current'));
    U.renderMenu();
    $('#view').innerHTML = t.selesai ? layarHasil() : t.galat
      ? '<div class="card tp"><p><b>Soal tes belum bisa dimuat.</b> Sambungkan internet, lalu coba lagi.</p><div class="actions"><button type="button" class="btn" data-tp="ulang">Coba lagi</button><button type="button" class="btn ghost" data-tp="keluar">Pilih jenjang sendiri</button></div></div>'
      : t.soal ? layarSoal() : '<p class="loading" role="status">Menyiapkan soal…</p>';
  }
  const render = U.render;
  U.render = function () { return S.view === 'tes' && t ? layar() : render.apply(this, arguments); };
  U.tes = { keadaan: () => t };

  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-tp]'); if (!el) return;
    const a = el.dataset.tp;
    if (a === 'mulai') { $('#side').classList.remove('open'); $('#scrim').hidden = true; return mulai(); }
    if (!t) return;
    if (a === 'jawab') jawab(Number(el.dataset.i));
    else if (a === 'ulang') siapkan();
    else if (a === 'keluar') { t = null; S.view = 'jenjang'; U.render(); window.scrollTo(0, 0); }
    else if (a === 'pakai') { const h = t.selesai; t = null; U.pilihJenjang(h.jenjang, h.topik); }
  });
})();
