/* ui1.js */
/* ui1.js: pembantu tampilan, penyimpanan lokal, menu materi, halaman materi dan statistik. */
(function () {
  'use strict';
  const KC = globalThis.KC;
  const U = (KC.ui = {});
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function math(tex, display) {
    try { return katex.renderToString(tex, { throwOnError: false, displayMode: !!display, strict: 'ignore' }); } catch (e) { return esc(tex); }
  }
  const plain = (t) => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  function rich(str) {
    // rumus disimpan dulu sebagai penanda, supaya **tebal** yang melintasi rumus tetap utuh
    const rumus = [], simpan = (html) => '\u0001' + (rumus.push(html) - 1) + '\u0001';
    const teks = String(str == null ? '' : str)
      .replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_, blok, sebaris) => simpan(blok !== undefined ? math(blok, true) : math(sebaris)))
      // pecahan/logaritma TeX yang ditulis pembuat soal tanpa $...$
      .replace(/-?\d*\\[dt]?frac\{[^{}]*\}\{[^{}]*\}|\{\}\^\{\d+\}\\log \d+/g, (tex) => simpan(math(tex)));
    return plain(teks).replace(/\u0001(\d+)\u0001/g, (_, i) => rumus[i]);
  }
  Object.assign(U, { $, $$, esc, math, rich });

  // ---------- penyimpanan lokal (hanya di perangkat ini) ----------
  const KEY = 'kalkulus-tanpa-batas.v1';
  const store = { topics: {}, total: { n: 0, c: 0 }, best: { streak: 0, marathon: 0 }, days: {}, prefs: {} };
  // pengguna baru = penyimpanan bisa dibaca tetapi masih kosong
  try { const raw = localStorage.getItem(KEY); U.penggunaBaru = raw === null; if (raw) Object.assign(store, JSON.parse(raw)); } catch (e) { /* tanpa penyimpanan: tetap jalan */ }
  // data simpanan yang bentuknya rusak dibuang per bagian, supaya aplikasi tetap bisa dibuka
  function sehatkan(store) {
    const obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), angka = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
    const peta = (k, sah) => { const m = obj(store[k]) ? store[k] : (store[k] = {}); for (const id of Object.keys(m)) if (!sah(m[id])) delete m[id]; };
    peta('topics', (v) => obj(v) && Number.isFinite(v.n) && Number.isFinite(v.c));
    peta('days', Number.isFinite); peta('cards', obj); peta('salah', obj); peta('akhir', (v) => typeof v === 'string');
    peta('log', (v) => obj(v) && obj(v.g));
    peta('prefs', () => true); peta('capai', (v) => v === 1);
    peta('ujian', (v) => obj(v) && typeof v.b === 'string' && typeof v.j === 'string' && v.n > 0 && angka(v.ok) === v.ok && v.ok <= v.n);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(store.mulaiTarget)) delete store.mulaiTarget;
    if (!obj(store.cadang) || !Number.isFinite(store.cadang.n)) delete store.cadang;
    const t = obj(store.total) ? store.total : {}, b = obj(store.best) ? store.best : {};
    store.total = { n: angka(t.n), c: angka(t.c) };
    store.best = { streak: angka(b.streak), marathon: angka(b.marathon) };
    return store;
  }
  sehatkan(store);
  U.store = store;

  // beberapa tab berbagi satu simpanan: baca ulang dan gabungkan dulu, baru tulis
  let dasar = KC.gabung.salin(store); // isi simpanan yang terakhir diketahui tab ini
  function bacaSimpanan() {
    try {
      const x = JSON.parse(localStorage.getItem(KEY));
      return x && typeof x === 'object' && !Array.isArray(x) ? sehatkan(x) : null;
    } catch (e) { return null; }
  }
  function serap() {
    const mereka = bacaSimpanan(); if (!mereka) return false;
    KC.gabung.terapkan(store, KC.gabung.salin(KC.gabung.tiga(dasar, store, mereka))); // salinan: titik pijak tidak boleh ikut berubah
    dasar = mereka;
    return true;
  }
  // ganti = true untuk hapus statistik dan pulihkan cadangan: isi tab ini sengaja menimpa
  U.save = (ganti) => {
    if (ganti !== true) serap();
    // hari yang pernah memenuhi target tetap sah, walau targetnya kemudian dinaikkan
    if (store.days[dayKey()] >= U.target()) (store.capai = store.capai || {})[dayKey()] = 1;
    try { localStorage.setItem(KEY, JSON.stringify(store)); dasar = KC.gabung.salin(store); } catch (e) { /* abaikan */ }
  };
  window.addEventListener('storage', (e) => {
    if ((e.key !== KEY && e.key !== null) || !serap()) return;
    if (U.tersinkron) U.tersinkron();
  });

  const S = (U.S = { view: 'latihan', track: 'univ', scope: { type: 'all' }, mode: 'latihan', level: 'auto', format: 'mc', cur: null, picked: null, typed: '', checked: null, hints: 0, session: null, openGroups: {}, query: '', confirmReset: false });
  const P = store.prefs || {};
  if (['latihan', 'kuis', 'maraton'].includes(P.mode)) S.mode = P.mode;
  if (['auto', 1, 2, 3].includes(P.level)) S.level = P.level;
  if (['mc', 'flash', 'typed'].includes(P.format)) S.format = P.format;
  if (['sekolah', 'olim', 'univ', 'diskrit'].includes(P.track)) S.track = P.track;
  if (P.scope && (P.scope.type === 'all' || (P.scope.type === 'level' && KC.schoolLevels.some((l) => l.id === P.scope.id)) || (P.scope.type === 'group' && KC.groups.some((g) => g.id === P.scope.id)) || (P.scope.type === 'topic' && KC.topicById[P.scope.id]))) S.scope = P.scope;
  // digabung ke prefs yang ada, bukan disusun ulang: kunci lain (jadwal ujian, hasil tes, tema, dst.) tidak boleh ikut terhapus
  U.savePrefs = () => { Object.assign(store.prefs, { mode: S.mode, level: S.level, format: S.format, scope: S.scope, track: S.track }); U.save(); };

  U.toast = (msg) => { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(U._tt); U._tt = setTimeout(() => { t.hidden = true; }, 2200); };

  // ---------- statistik ----------
  const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  U.record = function (p, ok) {
    const t = (store.topics[p.topic] = store.topics[p.topic] || { n: 0, c: 0, lv: 1, run: 0 });
    t.n++; store.total.n++; if (ok) { t.c++; store.total.c++; }
    if (ok) { t.run = Math.max(t.run, 0) + 1; if (t.run >= 2 && t.lv < 3) { t.lv++; t.run = 0; } }
    else { t.run = Math.min(t.run, 0) - 1; if (t.run <= -2 && t.lv > 1) { t.lv--; t.run = 0; } }
    const d = dayKey(); store.days[d] = (store.days[d] || 0) + 1; U.save();
  };
  U.dayKey = dayKey; U.dayStreak = () => dayStreak();
  U.PILIHAN_TARGET = [5, 10, 15, 20, 30, 50];
  U.target = () => (U.PILIHAN_TARGET.includes(store.prefs.target) ? store.prefs.target : 10);
  // sah untuk streak: target tercapai; hari sebelum fitur target ada cukup pernah berlatih
  U.hariSah = (k) => !!(store.capai || {})[k] || (k < store.mulaiTarget && store.days[k] > 0);
  if (!store.mulaiTarget) { store.mulaiTarget = dayKey(); if (!U.penggunaBaru) U.save(); } // pengguna baru belum ditulis: layar pilih jenjang harus tetap muncul
  U.autoLevel = (tid) => (store.topics[tid] && store.topics[tid].lv) || 1;
  const accOf = (tid) => { const t = store.topics[tid]; return t && t.n ? Math.round((100 * t.c) / t.n) : null; };
  function dayStreak() {
    let n = 0; const d = new Date();
    if (!U.hariSah(dayKey(d))) d.setDate(d.getDate() - 1);
    while (U.hariSah(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // jalur kurikulum: topik/kelompok milik satu jalur; sinkronkan jalur dengan ruang lingkup yang dipilih
  U.syncTrack = (tid) => { const t = KC.topicById[tid], g = t && KC.groupById[t.group]; if (g && g.track !== 'trik') S.track = g.track; };
  (function () { const sc = S.scope; if (sc.type === 'topic') U.syncTrack(sc.id); else if (sc.type === 'group' && KC.groupById[sc.id] && sc.id !== 'trik') S.track = KC.groupById[sc.id].track; else if (sc.type === 'level') S.track = 'sekolah'; })();
  const TR = (id) => KC.tracks.find((x) => x.id === id) || {};
  const trackOf = (t) => (KC.groupById[t.group] || {}).track;
  U.scopeTopics = () => {
    const sc = S.scope;
    if (sc.type === 'topic') return [KC.topicById[sc.id]].filter(Boolean);
    if (sc.type === 'lemah') return sc.ids.map((id) => KC.topicById[id]).filter(Boolean);
    if (sc.type === 'group') return KC.topics.filter((t) => t.group === sc.id);
    if (sc.type === 'level') return KC.topics.filter((t) => (KC.groupById[t.group] || {}).level === sc.id);
    return KC.topics.filter((t) => trackOf(t) === S.track);
  };
  U.scopeTitle = () => {
    const sc = S.scope;
    if (sc.type === 'topic') return KC.topicById[sc.id].title;
    if (sc.type === 'lemah') return 'Latihan kelemahan (' + sc.ids.length + ' topik)';
    if (sc.type === 'group') return 'Campuran: ' + KC.groups.find((g) => g.id === sc.id).title;
    if (sc.type === 'level') return 'Campuran: ' + KC.schoolLevels.find((l) => l.id === sc.id).title;
    return S.track === 'sekolah' ? 'Semua materi sekolah (campuran)' : S.track === 'olim' ? 'Semua materi olimpiade (campuran)' : S.track === 'diskrit' ? 'Semua materi diskrit (campuran)' : 'Semua materi (campuran)';
  };

  // ---------- menu materi ----------
  const starBadge = '<span class="pre-badge">★ Prasyarat Kalkulus</span>';
  U.renderMenu = function () {
    if (!$('#q')) $('#menu').innerHTML = '<div id="trk" class="trk" role="group" aria-label="Pilih jalur kurikulum"></div><input id="q" class="side-search" type="search" placeholder="Cari materi…" autocomplete="off" aria-label="Cari materi"><div id="menuList"></div><div id="trikBox"></div>';
    $('#trk').innerHTML = KC.tracks.map((tr) => '<button data-act="track" data-v="' + tr.id + '" aria-pressed="' + (S.track === tr.id) + '">' + (esc(tr.label) + '<small>' + esc(tr.sub) + '</small>') + '</button>').join('');
    const q = S.query.trim().toLowerCase(), sc = S.scope, curTopic = sc.type === 'topic' ? KC.topicById[sc.id] : null;
    const match = (t) => !q || (t.title + ' ' + t.blurb + (t.prereq ? ' prasyarat kalkulus' : '')).toLowerCase().includes(q);
    const topicBtn = (t) => { const a = accOf(t.id); return '<button class="scope t' + (t.prereq ? ' has-badge' : '') + '" data-act="scope" data-type="topic" data-id="' + t.id + '"' + (sc.type === 'topic' && sc.id === t.id ? ' aria-current="true"' : '') + '><span class="ttl">' + esc(t.title) + '</span><span class="acc">' + (a == null ? '' : a + '%') + '</span>' + (t.prereq ? starBadge : '') + '</button>'; };
    const grpHTML = (g, ts) => {
      const open = q || S.openGroups[g.id] || (g.id !== 'trik' && ((sc.type === 'group' && sc.id === g.id) || (curTopic && curTopic.group === g.id)));
      return '<details class="grp" data-g="' + g.id + '"' + (open ? ' open' : '') + '><summary>' + esc(g.title) + '<span class="acc">' + ts.length + '</span></summary><button class="scope mix" data-act="scope" data-type="group" data-id="' + g.id + '"' + (sc.type === 'group' && sc.id === g.id ? ' aria-current="true"' : '') + '><span>Campuran ' + (g.track === 'sekolah' ? 'kelas' : g.track === 'olim' ? 'kelompok' : 'bab') + ' ini</span></button>' + ts.map(topicBtn).join('') + '</details>';
    };
    const tracks = q ? KC.tracks.map((x) => x.id) : [S.track]; let h = '';
    { const g = KC.groupById.trik, ts = KC.topics.filter((t) => t.group === 'trik' && match(t)); $('#trikBox').innerHTML = ts.length ? grpHTML(g, ts) : ''; $('#trikBox').hidden = !ts.length; }
    for (const tid of tracks) {
      const gs = KC.groups.filter((g) => g.track === tid); let part = '';
      if (tid === 'olim') {
        const total = KC.topics.filter((t) => trackOf(t) === 'olim').length;
        if (!q) part += '<button class="scope all" data-act="scope" data-type="all"' + (sc.type === 'all' && S.track === 'olim' ? ' aria-current="true"' : '') + '><span>Semua materi olimpiade (campuran)</span><span class="acc">' + total + '</span></button>';
        for (const g of gs) { const ts = KC.topics.filter((t) => t.group === g.id && match(t)); if (ts.length) part += grpHTML(g, ts); }
      } else if (tid === 'diskrit') {
        const total = KC.topics.filter((t) => trackOf(t) === 'diskrit').length;
        if (!q) part += '<button class="scope all" data-act="scope" data-type="all"' + (sc.type === 'all' && S.track === 'diskrit' ? ' aria-current="true"' : '') + '><span>Semua materi diskrit (campuran)</span><span class="acc">' + total + '</span></button>';
        for (const g of gs) { const ts = KC.topics.filter((t) => t.group === g.id && match(t)); if (ts.length) part += grpHTML(g, ts); }
      } else if (tid === 'univ') {
        const total = KC.topics.filter((t) => trackOf(t) === 'univ').length;
        if (!q) part += '<button class="scope all" data-act="scope" data-type="all"' + (sc.type === 'all' && S.track === 'univ' ? ' aria-current="true"' : '') + '><span>Semua materi (campuran)</span><span class="acc">' + total + '</span></button>';
        for (const g of gs) { const ts = KC.topics.filter((t) => t.group === g.id && match(t)); if (ts.length) part += grpHTML(g, ts); }
      } else {
        const total = KC.topics.filter((t) => trackOf(t) === 'sekolah').length;
        if (!q) part += '<button class="scope all" data-act="scope" data-type="all"' + (sc.type === 'all' && S.track === 'sekolah' ? ' aria-current="true"' : '') + '><span>Semua materi sekolah (campuran)</span><span class="acc">' + total + '</span></button>';
        for (const lv of KC.schoolLevels) {
          const lgs = gs.filter((g) => g.level === lv.id), cnt = KC.topics.filter((t) => (KC.groupById[t.group] || {}).level === lv.id && match(t)).length;
          if (q && !cnt) continue;
          const openL = q || S.openGroups['lvl-' + lv.id] !== undefined ? q || S.openGroups['lvl-' + lv.id] : lv.id === 'sd' || (curTopic && (KC.groupById[curTopic.group] || {}).level === lv.id);
          let inner = '';
          if (lv.soon) inner = '<span class="soon">Segera hadir (' + lv.soon + ').</span>';
          else { inner = '<button class="scope mix" data-act="scope" data-type="level" data-id="' + lv.id + '"' + (sc.type === 'level' && sc.id === lv.id ? ' aria-current="true"' : '') + '><span>Campuran ' + esc(lv.id.toUpperCase()) + ' (semua kelas)</span></button>'; for (const g of lgs) { const ts = KC.topics.filter((t) => t.group === g.id && match(t)); if (ts.length) inner += grpHTML(g, ts); } }
          part += '<details class="grp lvl" data-g="lvl-' + lv.id + '"' + (openL ? ' open' : '') + '><summary>' + esc(lv.title) + '<span class="acc">' + (lv.soon ? '–' : cnt) + '</span></summary>' + inner + '</details>';
        }
      }
      if (q && part) h += '<div class="soon" style="padding:10px 10px 2px;font-weight:600">' + esc(KC.tracks.find((x) => x.id === tid).short) + '</div>';
      h += part;
    }
    $('#menuList').innerHTML = h || ($('#trikBox').hidden ? '<p class="cap">Tidak ada materi yang cocok.</p>' : '');
  };

  // ---------- halaman materi ----------
  U.viewMateri = function () {
    const root = $('#view'), sc = S.readTopic ? { type: 'topic', id: S.readTopic } : S.scope;
    if (sc.type !== 'topic') {
      const groups = sc.type === 'group' ? KC.groups.filter((g) => g.id === sc.id) : sc.type === 'level' ? KC.groups.filter((g) => g.level === sc.id) : KC.groups.filter((g) => g.track === 'trik' || g.track === S.track);
      groups.sort((a, b) => (b.id === 'trik') - (a.id === 'trik'));
      root.innerHTML = '<div class="card"><h1 style="font-size:22px;margin-bottom:4px">' + (S.track === 'sekolah' ? 'Materi matematika sekolah' : S.track === 'olim' ? 'Pengayaan &amp; Olimpiade Matematika' : S.track === 'diskrit' ? 'Matematika Diskrit &amp; Logika' : 'Materi kalkulus') + '</h1><p class="cap" style="margin:0 0 12px">Pilih topik untuk membaca ringkasan konsep, rumus, dan kesalahan yang sering terjadi.</p>' +
        groups.map((g) => '<h3 style="margin:16px 0 8px;font-size:14px;color:var(--ink2);text-transform:uppercase;letter-spacing:.06em">' + esc(g.title) + '</h3><div class="grid">' +
          KC.topics.filter((t) => t.group === g.id).map((t) => '<button class="tile" data-act="open-topic" data-id="' + t.id + '"><b>' + esc(t.title) + '</b>' + (t.prereq ? '<i class="pre-badge">★ Prasyarat Kalkulus</i>' : '') + '<span>' + rich(t.blurb) + '</span></button>').join('') + '</div>').join('') + '</div>';
      return;
    }
    const t = KC.topicById[sc.id], m = t.materi || {}, g = KC.groups.find((x) => x.id === t.group);
    if (m.v2) { root.innerHTML = U.materiV2(t, g, m.v2); return; }
    root.innerHTML = '<article class="card mat">' + U.jejak(t.id) + '<h1>' + esc(t.title) + '</h1><p class="lead">' + rich(t.blurb) + '</p>' +
      '<h3>Intinya</h3><p>' + rich(m.ringkas || '') + '</p><h3 style="margin-top:14px">Rumus penting</h3>' +
      (m.rumus || []).map((r) => '<div class="formula">' + rich(r) + '</div>').join('') +
      (m.salah && m.salah.length ? '<h3 style="margin-top:14px">Kesalahan yang sering terjadi</h3><ul>' + m.salah.map((s) => '<li>' + rich(s) + '</li>').join('') + '</ul>' : '') +
      '<div class="actions"><button class="btn primary" data-act="practice-topic" data-id="' + t.id + '">Latihan soal topik ini</button></div></article>';
  };

  // ---------- materi lengkap (5 bagian) ----------
  U.materiV2 = function (t, g, v) {
    const link = (id) => { const x = KC.topicById[id], gx = x && KC.groupById[x.group]; return x ? '<button class="btn ghost sm" data-act="read-topic" data-id="' + id + '">' + (gx && gx.track !== 'univ' && gx.track !== 'trik' ? '<small style="opacity:.7">' + esc(gx.short) + ' · </small>' : '') + esc(x.title) + (x.prereq ? ' ★' : '') + '</button>' : ''; };
    let h = '<article class="card mat v2">' + U.jejak(t.id) + (t.prereq ? '<div class="row"><span class="chip star">★ Prasyarat Kalkulus</span></div>' : '') + '<h1>' + esc(t.title) + '</h1><p class="lead">' + rich(t.blurb) + '</p>';
    h += '<h2 class="sec-h"><span>A</span>Intuisi sehari-hari</h2><p>' + rich(v.intuisi) + '</p><div class="note"><b>Kapan dipakai?</b> ' + rich(v.konteks) + '</div>';
    h += '<h2 class="sec-h"><span>B</span>Rumus lengkap dan syarat berlakunya</h2>' + v.rumus.map((r) => '<div class="fx"><div class="formula">' + math(r[0], true) + '</div><p class="cap">' + rich(r[1]) + '</p></div>').join('');
    h += '<h2 class="sec-h"><span>C</span>Contoh soal langkah demi langkah</h2>' + v.contoh.map((c, i) =>
      '<div class="ex"><h3>Contoh ' + (i + 1) + ' · ' + rich(c.judul) + '</h3><p class="q">' + rich(c.soal) + '</p>' +
      (c.grafik ? '<div class="plotbox">' + U.plotSVG(c.grafik) + (c.grafik.caption ? '<p class="cap">' + rich(c.grafik.caption) + '</p>' : '') + '</div>' : '') +
      '<ol class="steps">' + c.langkah.map((l) => '<li><div class="sl">' + math(l[0], true) + '</div><div class="sk">' + rich(l[1]) + KC.ui.paham(l[1], l[0]) + '</div></li>').join('') + '</ol>' +
      '<p class="ans"><b>Jawaban:</b> ' + rich(c.hasil) + '</p></div>').join('');
    h += '<h2 class="sec-h"><span>D</span>Peta kesalahan umum</h2>' + v.jebakan.map((j) => '<div class="pit"><div class="bad"><b>Jebakan</b>' + rich(j[0]) + '</div><div class="good"><b>Yang benar</b>' + rich(j[1]) + '</div></div>').join('');
    h += '<h2 class="sec-h"><span>E</span>Peta belajar</h2><div class="path"><div><b>Pelajari dulu</b>' + (v.pra.map(link).join('') || '<span class="cap">Tidak ada prasyarat khusus.</span>') + '</div><div><b>Lanjut ke</b>' + (v.lanjut.map(link).join('') || '<span class="cap">Topik ini penutup bab.</span>') + '</div></div>';
    return h + '<div class="actions"><button class="btn primary" data-act="practice-topic" data-id="' + t.id + '">Latihan soal topik ini</button></div></article>';
  };

  // ---------- halaman statistik ----------
  U.viewStats = function () {
    const root = $('#view');
    let h = U.bento() + '<div class="stats sec"><div class="stat"><b>' + store.best.streak + '</b><span>rekor benar beruntun</span></div><div class="stat"><b>' + store.best.marathon + '</b><span>rekor maraton</span></div></div>';
    h += '<div class="card sec"><h2 style="font-size:17px;margin-bottom:8px">Akurasi per bab</h2>';
    for (const g of [KC.groupById.trik].concat(KC.groups.filter((x) => x.track === S.track))) {
      let n = 0, c = 0; KC.topics.filter((t) => t.group === g.id).forEach((t) => { const s = store.topics[t.id]; if (s) { n += s.n; c += s.c; } });
      h += '<div class="bar"><span>' + esc(g.title) + '</span><i><u style="width:' + (n ? Math.round((100 * c) / n) : 0) + '%"></u></i><em>' + (n ? Math.round((100 * c) / n) + '% · ' + n : 'belum ada') + '</em></div>';
    }
    h += '</div>';
    const weak = KC.topics.filter((t) => store.topics[t.id] && store.topics[t.id].n >= 3).map((t) => ({ t, a: accOf(t.id) })).sort((x, y) => x.a - y.a).slice(0, 3).filter((x) => x.a < 80);
    h += '<div class="card sec"><h2 style="font-size:17px;margin-bottom:8px">Layak diulang</h2>' + (weak.length ? '<div class="grid">' + weak.map((x) => '<button class="tile" data-act="practice-topic" data-id="' + x.t.id + '"><b>' + esc(x.t.title) + '</b><span>akurasi ' + x.a + '% dari ' + store.topics[x.t.id].n + ' soal</span></button>').join('') + '</div>' : '<p class="cap" style="margin:0">Belum ada materi yang perlu diulang. Kerjakan beberapa soal dulu, nanti materi yang paling sering salah muncul di sini.</p>') + '</div>';
    h += '<div class="card sec"><p class="cap" style="margin:0 0 10px">Statistik tersimpan di browser perangkat ini saja.</p>' + (S.confirmReset
      ? '<span style="margin-right:8px">Hapus semua statistik?</span><button class="btn sm" data-act="reset-yes">Ya, hapus</button> <button class="btn sm ghost" data-act="reset-no">Batal</button>'
      : '<button class="btn sm ghost" data-act="reset-ask">Hapus statistik</button>') + '</div>';
    root.innerHTML = h;
  };
  U.resetStats = () => { store.topics = {}; store.total = { n: 0, c: 0 }; store.best = { streak: 0, marathon: 0 }; store.days = {}; store.cards = {}; store.capai = {}; store.ujian = {}; delete store.cadang; U.save(true); };
})();

;
