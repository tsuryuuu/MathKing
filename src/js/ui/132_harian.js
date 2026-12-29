/* harian.js: kartu "Hari Ini Ngapain?", target harian, dan pengingat cadangan data. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc, S, store } = U;
  const BATAS_CADANG = 25;

  // tiga topik dengan akurasi terendah dari 10 jawaban terakhirnya
  const lemah = () => KC.topics.map((t) => ({ t, st: U.statusTopik(t.id) }))
    .filter((x) => x.st.n >= 3 && x.st.a < 80)
    .sort((a, b) => a.st.a - b.st.a || b.st.n - a.st.n).slice(0, 3);
  const hariIni = () => store.days[U.dayKey()] || 0;
  const perluCadang = () => store.total.n > 0 && (!store.cadang || store.total.n - store.cadang.n >= BATAS_CADANG);
  const tombol = (aksi, label, utama) => '<button class="btn sm' + (utama ? ' primary' : '') + '" data-h="' + aksi + '">' + label + '</button>';

  function progres() {
    const n = hariIni(), target = U.target(), capai = U.hariSah(U.dayKey());
    const pesan = capai ? 'Target tercapai, streak hari ini aman.' : 'Kurang ' + (target - n) + ' soal lagi supaya hari ini masuk streak.';
    return '<p class="hr-angka"><b>' + n + ' / ' + target + '</b> soal hari ini</p>' +
      '<div class="hr-bar' + (capai ? ' penuh' : '') + '" role="progressbar" aria-label="Target harian" aria-valuemin="0" aria-valuemax="' + target + '" aria-valuenow="' + Math.min(n, target) + '"><u style="width:' + (capai ? 100 : Math.min(100, Math.round((100 * n) / target))) + '%"></u></div>' +
      '<p class="cap">' + pesan + '</p>';
  }

  function kartuHTML() {
    const list = lemah(), kartu = U.dueCount();
    return '<div class="card sec harian"><h2>Hari Ini Ngapain?</h2>' + progres() +
      '<h3>Topik paling lemah</h3>' + (list.length
        ? '<ul class="hr-lemah">' + list.map((x) => '<li><span>' + esc(x.t.title) + '</span><em>' + x.st.a + '%</em></li>').join('') + '</ul>' + tombol('lemah', 'Latih Kelemahan Sekarang', true)
        : '<p class="cap">Belum ada topik yang lemah. Topik dengan akurasi di bawah 80% (minimal 3 soal) akan muncul di sini.</p>' + tombol('biasa', 'Mulai latihan', true)) +
      '<h3>Kartu hafalan</h3>' + (kartu ? '<p><b>' + kartu + ' kartu</b> jatuh tempo hari ini.</p>' + tombol('kartu', 'Ulang Kartu Hafalan') : '<p class="cap">Tidak ada kartu yang jatuh tempo hari ini.</p>') +
      '<div class="hr-atur"><label for="target">Pengaturan target harian</label><select id="target">' + U.PILIHAN_TARGET.map((v) => '<option value="' + v + '"' + (v === U.target() ? ' selected' : '') + '>' + v + ' soal</option>').join('') + '</select></div></div>';
  }

  function ringkasHTML() {
    const list = lemah(), kartu = U.dueCount();
    return '<div class="card sec harian-ringkas"><h2>Hari Ini Ngapain?</h2>' + progres() +
      '<p class="cap">' + (list.length ? list.length + ' topik lemah' : 'Belum ada topik lemah') + ', ' + (kartu ? kartu + ' kartu jatuh tempo' : 'tidak ada kartu jatuh tempo') + '.</p><div class="row">' +
      (list.length ? tombol('lemah', 'Latih Kelemahan Sekarang', true) : tombol('biasa', 'Mulai latihan', true)) + (kartu ? tombol('kartu', 'Ulang Kartu Hafalan') : '') + tombol('detail', 'Lihat detail') + '</div></div>';
  }

  const ingatHTML = () => '<div class="card ingat cadang-ingat"><span>' + (store.cadang ? 'Sudah ' + (store.total.n - store.cadang.n) + ' soal sejak cadangan terakhir.' : 'Progresmu belum pernah dicadangkan.') + ' Data hanya ada di browser ini.</span>' + tombol('cadang', 'Salin Cadangan Sekarang', true) + '</div>';

  const statLama = U.viewStats;
  U.viewStats = function () {
    statLama();
    $('#view').insertAdjacentHTML('afterbegin', (perluCadang() ? ingatHTML() : '') + kartuHTML());
  };
  const belajarLama = U.viewBelajar;
  U.viewBelajar = function () {
    belajarLama();
    const judul = $('#view h1');
    if (judul && (S.belajar || 'rute') === 'rute') judul.insertAdjacentHTML('afterend', ringkasHTML());
  };

  const keTab = (v) => $('#tabs a[data-view="' + v + '"]').click();
  function latih(ids) {
    if (ids) { U.syncTrack(ids[0]); S.scope = { type: 'lemah', ids }; }
    Object.assign(S, { salahMode: false, readTopic: null, cur: null });
    U.startSession('latihan'); U.savePrefs(); U.newProblem(); keTab('latihan');
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-h]'); if (!t) return;
    const a = t.dataset.h;
    if (a === 'lemah') { const ids = lemah().map((x) => x.t.id); if (ids.length) latih(ids); }
    else if (a === 'biasa') latih(null);
    else if (a === 'kartu') { U.bukaTempo(); keTab('hafalan'); }
    else if (a === 'detail') keTab('statistik');
    else if (a === 'cadang') U.salinCadangan();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'target') return;
    store.prefs.target = Number(e.target.value); U.savePrefs(); U.render();
    const el = $('#target'); if (el) el.focus();
  });
})();
