/* tampilan.js: ringkasan bento, lencana streak di bilah atas, transisi antar soal, dan warna bilah browser. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, S, store } = U;

  const API = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3 0-6 2-9.5z"/></svg>';

  // tujuh hari terakhir, paling kanan hari ini
  function pekan() {
    const d = new Date(), titik = [];
    for (let i = 0; i < 7; i++) { titik.unshift(!!store.days[U.dayKey(d)]); d.setDate(d.getDate() - 1); }
    return titik;
  }
  function peta() {
    const daftar = KC.topics.filter((t) => (KC.groupById[t.group] || {}).track === S.track), hit = { kuat: 0, proses: 0, lemah: 0, belum: 0 };
    daftar.forEach((t) => hit[U.statusTopik(t.id).s]++);
    return { total: daftar.length, hit };
  }
  U.bento = function () {
    const tot = store.total, aku = tot.n ? Math.min(100, Math.round((100 * tot.c) / tot.n)) : 0;
    const titik = pekan(), m = peta(), lebar = (n) => (m.total ? (100 * n) / m.total : 0);
    return '<div class="bento">' +
      '<div class="bn bn-aku"><h2>Akurasi</h2><div class="cincin"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="dasar" cx="50" cy="50" r="44"/>' +
      (aku ? '<circle class="isi" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="' + aku + ' 100"/>' : '') + '</svg><b>' + (tot.n ? aku + '%' : '–') + '</b></div><small>' + tot.c + ' benar dari ' + tot.n + '</small></div>' +
      '<div class="bn bn-run"><h2>Hari beruntun</h2><span class="angka">' + U.dayStreak() + '</span><div class="pekan" role="img" aria-label="' + titik.filter(Boolean).length + ' dari 7 hari terakhir ada latihan">' + titik.map((on) => '<i class="' + (on ? 'on' : '') + '"></i>').join('') + '</div></div>' +
      '<div class="bn bn-soal"><h2>Soal dikerjakan</h2><span class="angka">' + tot.n + '</span><small>hari ini ' + (store.days[U.dayKey()] || 0) + '</small></div>' +
      '<div class="bn bn-peta"><div class="row"><h2>Peta fondasi</h2><button type="button" class="btn sm" data-bn="fondasi">Buka</button></div>' +
      '<div class="susun" aria-hidden="true">' + ['kuat', 'proses', 'lemah'].map((k) => '<i class="' + k + '" style="width:' + lebar(m.hit[k]) + '%"></i>').join('') + '</div>' +
      '<small>' + m.hit.kuat + ' kuat, ' + m.hit.proses + ' dilatih, ' + m.hit.lemah + ' lemah, dari ' + m.total + ' materi</small></div></div>';
  };

  function lencana() {
    const el = $('#btnRuntun'); if (!el) return;
    const n = U.dayStreak();
    el.innerHTML = API + '<span>' + n + '</span>';
    el.classList.toggle('nyala', n > 0);
    el.setAttribute('aria-label', n + ' hari beruntun, buka statistik');
  }

  // transisi hanya saat isinya benar-benar berganti, bukan tiap kali layar digambar ulang (mis. memilih opsi)
  let lama = {};
  function transisi() {
    const kini = { halaman: [S.view, S.readTopic, S.belajar].join('|'), soal: S.view === 'latihan' && S.cur ? S.cur.code : '', jawab: !!(S.checked || S.revealed) };
    const muncul = (sel) => U.$$(sel).forEach((e) => e.classList.add('masuk'));
    if (lama.halaman !== undefined) {
      if (kini.halaman !== lama.halaman) muncul('#view');
      else if (kini.soal !== lama.soal) muncul('#view .prob');
      else if (kini.jawab && !lama.jawab) { muncul('#view .banner, #view .explain'); const o = $('#view .opts'); if (o) o.classList.add('umpan'); }
    }
    // #view dipakai ulang, jadi kelasnya dilepas supaya animasi bisa diputar lagi
    if (kini.halaman === lama.halaman) $('#view').classList.remove('masuk');
    lama = kini;
  }

  function warnaBilah() {
    const meta = $('meta[name="theme-color"]'), warna = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    if (meta && warna) meta.content = warna;
  }

  const render = U.render;
  U.render = function () { const hasil = render.apply(this, arguments); lencana(); transisi(); return hasil; };

  const buka = (view) => { const a = $('#tabs a[data-view="' + view + '"]'); if (a) a.click(); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-bn]');
    if (t) { if (t.dataset.bn === 'fondasi') { S.belajar = 'fondasi'; if (S.view === 'belajar') U.render(); else buka('belajar'); } else buka('statistik'); }
    else if (e.target.closest && e.target.closest('#btnTheme')) warnaBilah();
  });
  const gelap = window.matchMedia('(prefers-color-scheme: dark)');
  if (gelap.addEventListener) gelap.addEventListener('change', warnaBilah);
  setTimeout(warnaBilah, 0);
})();
