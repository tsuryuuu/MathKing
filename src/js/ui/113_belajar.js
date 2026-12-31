/* belajar.js: tab Belajar = Buku Salah, Rute Belajar, Peta Progres. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc, S, store } = U;
  const LVL = ['', 'Mudah', 'Sedang', 'Sulit'], LULUS = 2;
  const salah = () => (store.salah = store.salah || {});
  const daftar = () => Object.entries(salah()).filter(([, x]) => x && KC.topicById[x.t]);

  // "bentuk" soal: kalimatnya tanpa angka + lambang khas rumusnya; angkanya boleh beda
  const HIASAN = /^\\(d?frac|tfrac|left|right|,|;|!|quad)$/;
  function bentuk(stem) {
    const bagian = String(stem || '').split(/\$+/);
    const kalimat = bagian.filter((_, i) => i % 2 === 0).join(' ').toLowerCase().replace(/\d+/g, '#').replace(/[^a-z#\u00c0-\u024f]+/g, ' ').trim();
    const rumus = bagian.filter((_, i) => i % 2 === 1).join(' ');
    const lambang = (rumus.match(/\\[a-zA-Z]+/g) || []).filter((c) => !HIASAN.test(c));
    const aksen = (rumus.match(/'+/g) || []).map((a) => a.length);
    return (kalimat + '|' + [...new Set(lambang)].sort().join('') + '|' + Math.max(0, ...aksen)).slice(0, 200);
  }
  U.bentukSoal = bentuk;

  // ---------- catat setiap jawaban ----------
  const rekam = U.record;
  U.record = function (p, ok) {
    const akhir = (store.akhir = store.akhir || {});
    if (akhir[p.topic] === undefined) { // isi awal dari statistik lama supaya riwayat tidak hilang
      const t = store.topics[p.topic], k = t && t.n ? Math.min(10, t.n) : 0, b = k ? Math.round((k * t.c) / t.n) : 0;
      akhir[p.topic] = '0'.repeat(k - b) + '1'.repeat(b);
    }
    rekam(p, ok);
    akhir[p.topic] = (akhir[p.topic] + (ok ? '1' : '0')).slice(-10);
    const key = p.topic + '|' + p.level, x = salah()[key];
    if (!ok) {
      const e = (salah()[key] = { t: p.topic, l: p.level, salah: ((x && x.salah) || 0) + 1, benar: 0, waktu: Date.now(), b: bentuk(p.stem) });
      // penjelasan milik pilihan yang dipilih, supaya Buku Salah bisa menunjukkan letak kelirunya
      const c = S.cur === p && S.checked, o = c && !c.gaveUp ? (c.via === 'mc' ? p.options.find((v) => v.letter === c.letter) : c.guess) : null;
      if (String(p.stem).length <= 600) e.s = String(p.stem);
      if (o && !o.ok && typeof o.why === 'string' && o.why.length <= 600) e.k = o.why;
    }
    else if (x && ++x.benar >= LULUS) { delete salah()[key]; U.toast('Keluar dari Buku Salah 🎉'); }
    U.save();
  };
  const reset = U.resetStats;
  U.resetStats = () => { store.salah = {}; store.akhir = {}; S.salahMode = false; reset(); };

  // ---------- status materi (dipakai Rute dan Peta) ----------
  function status(id) {
    const w = (store.akhir || {})[id], t = store.topics[id];
    let n = 0, b = 0;
    if (w !== undefined) { n = w.length; b = w.split('1').length - 1; } else if (t) { n = t.n; b = t.c; }
    const a = n ? Math.round((100 * b) / n) : 0;
    const s = !n ? 'belum' : n >= 5 && a >= 80 ? 'kuat' : n >= 3 && a < 60 ? 'lemah' : 'proses';
    return { s, n, a };
  }
  U.statusTopik = status;
  const TANDA = { belum: '○', proses: '◐', lemah: '✕', kuat: '●' };
  const NAMA_S = { belum: 'belum dicoba', proses: 'sedang dilatih', lemah: 'masih lemah', kuat: 'sudah kuat' };
  const ubin = (id) => {
    const t = KC.topicById[id], st = status(id);
    return '<button class="pt ' + st.s + '" data-act="practice-topic" data-id="' + id + '" aria-label="' + esc(t.title + ', ' + NAMA_S[st.s]) + '"><i aria-hidden="true">' + TANDA[st.s] + '</i><span>' + esc(t.title) + '</span>' + (st.n ? '<small>' + st.a + '% · ' + st.n + ' soal</small>' : '') + '</button>';
  };
  const legenda = () => '<p class="pt-ket">' + Object.keys(TANDA).map((k) => '<span class="' + k + '"><i>' + TANDA[k] + '</i> ' + NAMA_S[k] + '</span>').join('') + '</p>';

  // ---------- rute nol ke kalkulus ----------
  const RUTE = [
    ['Hitungan dasar & pecahan', 'Semua materi sesudahnya memakai operasi ini.', 'trik-negatif sd4-pecahan sd5-pecahan sd5-persen'],
    ['Bilangan bulat, pangkat, akar', 'Aturan pangkat nanti jadi dasar turunan.', 'smp7-bilangan smp9-pangkat sma10-eksplog'],
    ['Aljabar dasar', 'Belajar memindah dan memfaktorkan huruf, kunci untuk limit.', 'smp7-aljabar smp7-pltv smp8-spldv smp9-kuadrat'],
    ['Fungsi & grafik', 'Kalkulus membahas perubahan pada fungsi.', 'smp8-fungsi smp8-garis smp9-fungsikuadrat sma10-fungsi'],
    ['Trigonometri', 'Muncul terus di limit, turunan, dan integral.', 'sma10-trigon sma11-trigan'],
    ['Limit', 'Cara mendekati suatu nilai, pintu masuk kalkulus.', 'lim-substitusi lim-faktor lim-akar lim-tak-hingga lim-trig'],
    ['Turunan', 'Mengukur seberapa cepat sesuatu berubah.', 'tur-pangkat tur-hasilkali tur-hasilbagi tur-rantai tur-trig'],
    ['Integral', 'Kebalikan turunan: menjumlahkan potongan kecil.', 'int-dasar int-tentu int-substitusi'],
  ].map(([judul, kenapa, ids]) => ({ judul, kenapa, ids: ids.split(' ').filter((i) => KC.topicById[i]) }));
  U.rute = RUTE;
  const RUTE_DK = [
    ['Bekal dari sekolah', 'Himpunan, aljabar, dan logika kalimat yang dipakai terus di Diskrit.', 'smp7-himpunan smp7-aljabar sma11-logika'],
    ['Logika', 'Bahasa dasar pembuktian dan syarat di dalam program.', 'dk-proposisi dk-ekuivalen dk-kuantor dk-boolean'],
    ['Himpunan, relasi, fungsi', 'Cara mengelompokkan data dan menghubungkannya.', 'dk-himpunan dk-relasi dk-fungsi dk-kombinatorika'],
    ['Bilangan, graf, pohon', 'Dipakai di kriptografi, jaringan, dan struktur data.', 'dk-modulo dk-graf dk-pohon'],
    ['Rekursi & algoritma', 'Cara menilai seberapa cepat sebuah program.', 'dk-rekurens dk-kompleksitas'],
  ].map(([judul, kenapa, ids]) => ({ judul, kenapa, ids: ids.split(' ').filter((i) => KC.topicById[i]) }));
  U.ruteDiskrit = RUTE_DK;
  const PILIH_RUTE = [['kalkulus', 'Menuju Kalkulus'], ['diskrit', 'Diskrit & Logika']];
  function ruteHTML() {
    const jalur = S.ruteJalur || (S.ruteJalur = S.track === 'diskrit' ? 'diskrit' : 'kalkulus');
    const RUTE = jalur === 'diskrit' ? RUTE_DK : U.rute;
    const pilih = '<div class="seg" role="group" aria-label="Rute">' + PILIH_RUTE.map(([v, l]) => '<button data-b="rute" data-v="' + v + '" aria-pressed="' + (v === jalur) + '">' + l + '</button>').join('') + '</div>';
    const kuat = RUTE.map((r) => r.ids.filter((i) => status(i).s === 'kuat').length);
    const kini = RUTE.findIndex((r, i) => kuat[i] < r.ids.length);
    let h = '<p class="cap">Satu materi lulus kalau akurasi 10 jawaban terakhirnya minimal 80% (paling sedikit 5 soal). Semua tahap tetap boleh dibuka.</p>';
    if (kini >= 0) { const id = RUTE[kini].ids.find((i) => status(i).s !== 'kuat'); h += '<div class="card ingat"><span>Lanjutkan tahap ' + (kini + 1) + ': <b>' + esc(KC.topicById[id].title) + '</b></span><button class="btn sm primary" data-act="practice-topic" data-id="' + id + '">Latih sekarang</button></div>'; }
    else h += '<div class="card ingat"><span>🎉 Semua tahap sudah lulus.</span></div>';
    return pilih + h + legenda() + RUTE.map((r, i) => '<div class="card sec' + (i === kini ? ' kini' : '') + '"><h2 class="bj-h">' + (i + 1) + '. ' + esc(r.judul) + ' <span class="cap">' + (kuat[i] === r.ids.length ? '✓ lulus' : kuat[i] + '/' + r.ids.length) + '</span></h2><p class="cap">' + esc(r.kenapa) + '</p><div class="pt-grid">' + r.ids.map(ubin).join('') + '</div></div>').join('');
  }

  // ---------- peta fondasi: rantai prasyarat sampai tingkat SD ----------
  const JENJANG = { sd: 'SD', smp: 'SMP', sma: 'SMA', kalkulus: 'Universitas', diskrit: 'Diskrit', olim: 'Olimpiade', trik: 'Trik' };
  const pra = (id) => U.jembatan.prasyarat(id);
  // kedalaman = jalur prasyarat terpanjang dari tujuan, jadi fondasi selalu berada di atas pemakainya
  function rantai(tujuan) {
    const dalam = {}, jalur = new Set();
    (function telusuri(id, d) {
      if (d <= (dalam[id] === undefined ? -1 : dalam[id]) || d > 12 || jalur.has(id)) return;
      dalam[id] = d; jalur.add(id); pra(id).forEach((x) => telusuri(x, d + 1)); jalur.delete(id);
    })(tujuan, 0);
    const lapis = [];
    Object.keys(dalam).forEach((id) => { (lapis[dalam[id]] = lapis[dalam[id]] || []).push(id); });
    return lapis.filter(Boolean).reverse(); // paling dasar dulu
  }
  U.rantaiFondasi = rantai;
  // ---------- cari materi tujuan ----------
  const punyaPeta = () => KC.topics.filter((t) => pra(t.id).length);
  const cocokTujuan = (q) => {
    const kata = String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!kata.length) return [];
    return punyaPeta().filter((t) => { const teks = (t.title + ' ' + ((KC.groupById[t.group] || {}).title || '')).toLowerCase(); return kata.every((k) => teks.includes(k)); })
      .sort((a, b) => kata.every((k) => b.title.toLowerCase().includes(k)) - kata.every((k) => a.title.toLowerCase().includes(k))).slice(0, 8); // cocok di judul didahulukan
  };
  const hasilTujuan = () => {
    if (!(S.pfCari || '').trim()) return '';
    const hit = cocokTujuan(S.pfCari);
    return hit.length ? hit.map((t) => '<button class="btn ghost sm" data-b="tujuan" data-v="' + t.id + '"><span>' + esc(t.title) + '</span><small>' + esc((KC.groupById[t.group] || {}).title || '') + '</small></button>').join('')
      : '<p class="cap">Tidak ada materi yang cocok.</p>';
  };
  function pilihTujuan(id) { S.fondasi = id; S.pfCari = ''; U.render(); }
  document.addEventListener('input', (e) => { if (e.target.id === 'pfCari') { S.pfCari = e.target.value; $('#pfHasil').innerHTML = hasilTujuan(); } });
  document.addEventListener('keydown', (e) => { if (e.target.id !== 'pfCari' || e.key !== 'Enter') return; e.preventDefault(); const hit = cocokTujuan(S.pfCari); if (hit.length) pilihTujuan(hit[0].id); });
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-b="tujuan"]'); if (t) pilihTujuan(t.dataset.v); });

  function fondasiHTML() {
    const punya = punyaPeta();
    const bisa = (id) => !!id && punya.some((t) => t.id === id);
    if (!bisa(S.fondasi)) S.fondasi = [S.scope.type === 'topic' ? S.scope.id : '', S.track === 'diskrit' ? 'dk-proposisi' : 'tur-pangkat'].find(bisa) || (punya[0] || {}).id;
    if (!S.fondasi) return '<p class="cap">Belum ada peta prasyarat.</p>';
    const opsi = JALUR.map(([v, l]) => { const ts = punya.filter((t) => KC.groupById[t.group] && KC.groupById[t.group].track === v); return ts.length ? '<optgroup label="' + l + '">' + ts.map((t) => '<option value="' + t.id + '"' + (t.id === S.fondasi ? ' selected' : '') + '>' + esc(t.title) + '</option>').join('') + '</optgroup>' : ''; }).join('');
    const lapis = rantai(S.fondasi), semua = [].concat(...lapis), dasar = semua.filter((id) => id !== S.fondasi);
    const kuat = dasar.filter((i) => status(i).s === 'kuat').length, lemah = dasar.filter((i) => status(i).s === 'lemah');
    const mulai = lemah[0] || semua.find((i) => status(i).s !== 'kuat');
    const pakai = (id) => semua.filter((x) => pra(x).includes(id)).map((x) => KC.topicById[x].title);
    const simpul = (id) => { const p = pakai(id); return '<div class="pf-simpul">' + ubin(id) + '<small><b>' + (JENJANG[KC.paketTopik(KC.topicById[id])] || '') + '</b>' + (p.length ? ' · fondasi untuk ' + esc(p.slice(0, 2).join(', ')) + (p.length > 2 ? ' +' + (p.length - 2) : '') : '') + '</small></div>'; };
    return '<input id="pfCari" class="side-search" type="search" placeholder="🔍 Cari materi tujuan…" aria-label="Cari materi tujuan" autocomplete="off" value="' + esc(S.pfCari || '') + '"><div id="pfHasil" class="pf-hasil">' + hasilTujuan() + '</div><label class="cap" for="pfTujuan">Materi tujuan</label><select id="pfTujuan" class="pf-pilih">' + opsi + '</select>' +
      '<p><b>' + kuat + ' dari ' + dasar.length + ' fondasi sudah kuat</b> · ' + lemah.length + ' masih lemah. Baca dari atas (paling dasar) ke bawah.</p>' +
      (mulai ? '<div class="card ingat"><span>Mulai dari: <b>' + esc(KC.topicById[mulai].title) + '</b>' + (lemah.includes(mulai) ? ' (masih lemah)' : '') + '</span><button class="btn sm primary" data-act="practice-topic" data-id="' + mulai + '">Latih sekarang</button></div>' : '<div class="card ingat"><span>🎉 Seluruh rantai sudah kuat.</span></div>') +
      legenda() + '<ol class="pf">' + lapis.map((ids, i) => '<li class="card sec"><h2 class="bj-h">' + (i === lapis.length - 1 ? 'Tujuan' : 'Langkah ' + (i + 1)) + '</h2><div class="pt-grid">' + ids.map(simpul).join('') + '</div></li>').join('') + '</ol>';
  }
  document.addEventListener('change', (e) => { if (e.target.id === 'pfTujuan') { S.fondasi = e.target.value; U.render(); const el = $('#pfTujuan'); if (el) el.focus(); } });

  // ---------- peta progres ----------
  const JALUR = [['sekolah', 'Sekolah'], ['univ', 'Universitas'], ['diskrit', 'Diskrit'], ['olim', 'Olimpiade'], ['trik', 'Trik Hitung']];
  function petaHTML() {
    const pilih = S.petaJalur || (S.petaJalur = S.track);
    const grup = KC.groups.filter((g) => g.track === pilih);
    const urut = pilih === 'sekolah' ? grup.slice().sort((a, b) => parseInt(a.id.replace(/^\D+/, ''), 10) - parseInt(b.id.replace(/^\D+/, ''), 10)) : grup;
    const semua = KC.topics.filter((t) => grup.some((g) => g.id === t.group)), hit = { belum: 0, proses: 0, lemah: 0, kuat: 0 };
    semua.forEach((t) => hit[status(t.id).s]++);
    return '<div class="seg" role="group" aria-label="Jalur">' + JALUR.map(([v, l]) => '<button data-b="jalur" data-v="' + v + '" aria-pressed="' + (v === pilih) + '">' + l + '</button>').join('') + '</div>' +
      '<p><b>' + hit.kuat + ' dari ' + semua.length + ' materi sudah kuat</b> · ' + hit.lemah + ' lemah · ' + hit.proses + ' sedang dilatih</p>' + legenda() +
      urut.map((g) => '<div class="card sec"><h2 class="bj-h">' + esc(g.title) + '</h2><div class="pt-grid">' + KC.topics.filter((t) => t.group === g.id).map((t) => ubin(t.id)).join('') + '</div></div>').join('');
  }

  // ---------- buku salah ----------
  function salahHTML() {
    const list = daftar().sort((a, b) => b[1].waktu - a[1].waktu);
    if (!list.length) return '<div class="card sec"><h2 class="bj-h">Buku Salah masih kosong</h2><p>Soal yang kamu jawab salah otomatis masuk ke sini. Setelah dijawab benar ' + LULUS + ' kali berturut-turut, soalnya keluar lagi.</p><button class="btn primary" data-b="latihan">Mulai latihan</button></div>';
    return '<div class="card ingat"><span><b>' + list.length + ' jenis soal</b> perlu diulang. Soal baru dengan bentuk yang sama dibuat untukmu, jadi yang dilatih caranya, bukan hafalan jawabannya.</span><button class="btn primary" data-b="ulang">Ulangi sekarang</button></div>' +
      list.map(([k, x]) => '<div class="card sec bs">' + U.jejak(x.t) + (typeof x.s === 'string' ? '<div class="bs-soal">' + U.rich(x.s) + '</div>' : '') + (typeof x.k === 'string' ? '<div class="bs-keliru"><b>Letak kelirumu terakhir</b><p>' + U.rich(x.k) + '</p></div>' : '') + '<div class="row"><span class="chip">' + LVL[x.l] + '</span><span class="chip">salah ' + x.salah + '×</span><span class="chip">benar ' + x.benar + '/' + LULUS + '</span><button class="btn ghost sm" data-b="hapus" data-v="' + k + '">Hapus</button></div></div>').join('');
  }

  // soal baru yang bentuknya sama dengan yang salah; kalau tidak ketemu, pakai yang sejenis
  function cariSebentuk(x, daftarCocok) {
    let cadangan = null;
    for (let i = 0; i < 60; i++) {
      try {
        const q = KC.generate(x.t, x.l, KC.randomSeed());
        if (daftarCocok && U.needsList(q.stem)) { cadangan = cadangan || q; continue; }
        if (typeof x.b !== 'string' || bentuk(q.stem) === x.b) return q;
        cadangan = cadangan || q;
        if (i >= 39) break;
      } catch (e) { if (globalThis.console) console.warn('gagal membuat soal:', e.message); }
    }
    return cadangan;
  }
  function soalUlang() {
    const list = daftar();
    if (!list.length) return false;
    const lain = list.filter(([k]) => k !== S.salahLast), pool = lain.length ? lain : list;
    for (let i = 0; i < 4; i++) {
      const [k, x] = pool[Math.floor(Math.random() * pool.length)], cur = cariSebentuk(x, S.format === 'flash');
      if (!cur) continue;
      Object.assign(S, { salahLast: k, cur, picked: null, typed: '', checked: null, hints: 0, revealed: false, idea: '', readTopic: null });
      return true;
    }
    return false;
  }
  const baru = U.newProblem;
  U.newProblem = (code, tetap) => {
    if (S.salahMode && !code) {
      if (soalUlang()) return true;
      S.salahMode = false; S.cur = null; S.view = 'belajar'; S.belajar = 'salah'; U.toast('Buku Salah sudah bersih 🎉');
      return false;
    }
    return baru(code, tetap);
  };
  const latihan = U.viewPractice;
  U.viewPractice = function () {
    if (!S.cur && !S.salahMode) baru();
    latihan();
    if (S.salahMode) $('#view').insertAdjacentHTML('afterbegin', '<div class="card ingat"><span><b>Mengulang Buku Salah</b> · tersisa ' + daftar().length + '</span><button class="btn sm" data-b="keluar">Selesai mengulang</button></div>');
  };

  U.viewBelajar = function () {
    const sub = S.belajar || (S.belajar = 'rute');
    const tabs = [['rute', 'Rute'], ['fondasi', 'Fondasi'], ['peta', 'Peta Progres'], ['salah', 'Buku Salah (' + daftar().length + ')']];
    $('#view').innerHTML = '<h1 class="hf-title">Belajar</h1>' + (sub === 'rute' ? U.bento() : '') + '<div class="seg sec" role="group" aria-label="Bagian">' + tabs.map(([v, l]) => '<button data-b="sub" data-v="' + v + '" aria-pressed="' + (v === sub) + '">' + l + '</button>').join('') + '</div><div class="bj">' + (sub === 'rute' ? ruteHTML() : sub === 'fondasi' ? fondasiHTML() : sub === 'peta' ? petaHTML() : salahHTML()) + '</div>';
  };

  // memilih hal lain mengakhiri mode mengulang (fase capture: jalan sebelum pengendali utama)
  const selesai = () => { if (S.salahMode) { S.salahMode = false; S.cur = null; } };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-act="scope"],[data-act="track"],[data-act="mode"],[data-act="level"],[data-act="practice-topic"],[data-act="restart"]')) selesai(); }, true);
  document.addEventListener('submit', (e) => { if (e.target.id === 'codeform') selesai(); }, true);
  const keLatihan = () => { $('#tabs a[data-view="latihan"]').click(); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-b]'); if (!t) return;
    const a = t.dataset.b, v = t.dataset.v;
    if (a === 'sub') { S.belajar = v; U.render(); }
    else if (a === 'rute') { S.ruteJalur = v; U.render(); }
    else if (a === 'jalur') { S.petaJalur = v; U.render(); }
    else if (a === 'hapus') { delete salah()[v]; U.save(); U.render(); }
    else if (a === 'latihan') keLatihan();
    else if (a === 'ulang') { U.startSession('latihan'); S.salahMode = true; S.salahLast = null; if (U.newProblem()) { keLatihan(); window.scrollTo(0, 0); } }
    else if (a === 'keluar') { S.salahMode = false; S.cur = null; S.belajar = 'salah'; $('#tabs a[data-view="belajar"]').click(); }
  });
})();
/* ---------- langkah turunan rinci: tiap aturan, tiap turunan bagian, tiap perkalian ---------- */
(function () {
  const KC = globalThis.KC, A = KC.A, P = KC.P, S = A.S, D = KC.G.D, T = (n) => KC.T(n);
  const Dx = (n) => S(D(n));
  const isX = (n) => n.k === 'var' && n.name === 'x';
  const par = (n) => (n.k === 'add' || (n.k === 'num' && n.q.sign() < 0) || /^-/.test(T(n)) ? '\\left(' + T(n) + '\\right)' : T(n));
  const prod = (a, b) => S(A.mul(a, b));
  const F = {
    sin: ['\\cos u', 'kemiringan grafik sinus di tiap titik persis mengikuti nilai kosinus'],
    cos: ['-\\sin u', 'saat sudut naik dari 0, kosinus justru turun, sehingga ada tanda minus'],
    tan: ['\\sec^{2}u', 'tan = sin/cos, dan aturan hasil bagi menghasilkan 1/cos²'],
    ln: ['\\dfrac{1}{u}', 'ln adalah kebalikan dari e pangkat, sehingga kemiringannya 1 dibagi isinya'],
    exp: ['e^{u}', 'e adalah bilangan khusus yang laju tumbuhnya sama dengan nilainya sendiri'],
    sinh: ['\\cosh u', 'sinh dan cosh saling menurunkan satu sama lain'],
    cosh: ['\\sinh u', 'berbeda dari kosinus biasa, turunan cosh tidak memakai tanda minus'],
    asin: ['\\dfrac{1}{\\sqrt{1-u^{2}}}', 'ini kebalikan dari turunan sinus'],
    acos: ['-\\dfrac{1}{\\sqrt{1-u^{2}}}', 'ini kebalikan dari turunan kosinus, jadi bertanda minus'],
    atan: ['\\dfrac{1}{1+u^{2}}', 'ini kebalikan dari turunan tan, yaitu 1 + tan²'],
  };
  const outerD = (name, u) => {
    const a = A[name](u);
    return name === 'ln' ? S(A.pow(u, -1)) : Dx(A[name](A.X)) && S(A.subst(Dx(A[name](A.X)), 'x', u));
  };
  const nama = (name) => (name === 'exp' ? 'e^{u}' : name === 'asin' ? '\\arcsin u' : name === 'acos' ? '\\arccos u' : name === 'atan' ? '\\arctan u' : '\\' + name + '\\,u');

  const polyOf = (n) => { try { const p = P.fromAst(n); return p && p.length ? p : null; } catch (e) { return null; } };
  // hasil kali dua ekspresi; bila keduanya polinom, tampilkan penjabarannya
  function kali(label, a, b, L) {
    const pa = polyOf(a), pb = polyOf(b);
    if (pa && pb) {
      const res = P.toAst(P.mul(pa, pb));
      const ta = a.k === 'add' ? a.a : [a], tb = b.k === 'add' ? b.a : [b];
      let mid = '';
      if (ta.length * tb.length > 1 && ta.length * tb.length <= 8) { const bag = []; ta.forEach((x) => tb.forEach((y) => bag.push(prod(x, y)))); mid = bag.map((t, i) => (i && !/^-/.test(T(t)) ? '+' : '') + T(t)).join(' ') + '='; }
      if (mid.replace(/[\s=]/g, '') === T(res).replace(/\s/g, '')) mid = '';
      L.push((mid ? 'Kalikan suku satu per satu, lalu gabungkan yang sejenis' : 'Kalikan') + ': $' + label + '=' + par(a) + par(b) + '=' + mid + T(res) + '$.');
      return res;
    }
    const res = prod(a, b);
    L.push('Kalikan: $' + label + '=' + par(a) + '\\cdot ' + par(b) + '=' + T(res) + '$.');
    return res;
  }

  function jalan(n, L, ctx) {
    const nm = ctx.nm, once = (key, text) => { if (!ctx.seen[key]) { ctx.seen[key] = 1; return text; } return ''; };
    if (ctx.budget-- < 0) throw new Error('terlalu dalam');
    if (A.isConst(n)) { const z = A.num(0); L.push('$' + T(n) + '$ adalah angka tetap (tidak berubah saat $x$ berubah), jadi turunannya $0$.'); return z; }
    if (isX(n)) return A.num(1);
    if (n.k === 'add') {
      L.push(once('jumlah', 'Turunan penjumlahan boleh dikerjakan suku demi suku, karena laju perubahan total = jumlah laju tiap bagian. ') + 'Sukunya: ' + n.a.map((t) => '$' + T(t) + '$').join(', ') + '.');
      const ds = n.a.map((t) => jalanSuku(t, L, ctx));
      const res = S(A.add(...ds));
      L.push('Jumlahkan turunan semua suku: $' + ds.map((t, i) => (i && !/^-/.test(T(t)) ? '+' : '') + T(t)).join(' ') + '=' + T(res) + '$.');
      return res;
    }
    if (n.k === 'mul') {
      const c = n.a.filter(A.isConst), v = n.a.filter((t) => !A.isConst(t));
      if (c.length) {
        const k = S(A.mul(...c)), g = v.length === 1 ? v[0] : S(A.mul(...v));
        if (k.k === 'num' && k.q.isOne()) return jalan(g, L, ctx);
        L.push(once('konstanta', 'Angka pengali hanya memperbesar fungsi, jadi ia tetap menempel saat diturunkan. ') + 'Simpan $' + T(k) + '$, turunkan $' + T(g) + '$ dulu.');
        const dg = jalan(g, L, ctx), res = prod(k, dg);
        L.push('Kalikan lagi dengan angka tadi: $' + par(k) + '\\cdot ' + par(dg) + '=' + T(res) + '$.');
        return res;
      }
      const isDen = (t) => t.k === 'pow' && t.e.k === 'num' && t.e.q.sign() < 0;
      const den = v.filter(isDen), top = v.filter((t) => !isDen(t));
      if (den.length && top.length) {
        const u = S(A.mul(...top)), w = S(A.mul(...den.map((t) => A.pow(t.b, A.numQ(t.e.q.neg())))));
        const i = ++ctx.pair, U = 'u' + (i > 1 ? '_{' + i + '}' : ''), V = 'v' + (i > 1 ? '_{' + i + '}' : '');
        L.push('Bentuknya pecahan. Beri nama pembilang $' + U + '=' + T(u) + '$ dan penyebut $' + V + '=' + T(w) + '$.');
        const du = sub(u, U, L, ctx), dv = sub(w, V, L, ctx);
        L.push(once('bagi', 'Aturan hasil bagi: $\\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^{2}}$. Kenapa dikurangi? Kalau pembilang naik, pecahan naik; kalau penyebut naik, pecahan justru turun.') || 'Pakai lagi aturan hasil bagi.');
        const p1 = kali(U + '\'' + V, du, w, L), p2 = kali(U + V + '\'', u, dv, L);
        const num = S(A.expand(A.sub(p1, p2)));
        L.push('Pembilang: $' + U + '\'' + V + '-' + U + V + '\'=' + par(p1) + '-' + par(p2) + '=' + T(num) + '$.');
        L.push('Bagi dengan kuadrat penyebut: $\\dfrac{' + T(num) + '}{\\left(' + T(w) + '\\right)^{2}}$.');
        return S(A.mul(num, A.pow(w, -2)));
      }
      if (!top.length && den.length === 1) return jalan(den[0], L, ctx);
      if (!top.length) return jalan(S(A.pow(S(A.mul(...den.map((t) => A.pow(t.b, A.numQ(t.e.q.neg()))))), -1)), L, ctx);
      const u = v[0], w = v.length === 2 ? v[1] : S(A.mul(...v.slice(1)));
      const i = ++ctx.pair, U = 'u' + (i > 1 ? '_{' + i + '}' : ''), V = 'v' + (i > 1 ? '_{' + i + '}' : '');
      L.push('Bentuknya dua fungsi yang dikalikan. Beri nama $' + U + '=' + T(u) + '$ dan $' + V + '=' + T(w) + '$.');
      const du = sub(u, U, L, ctx), dv = sub(w, V, L, ctx);
      L.push(once('kali', 'Aturan hasil kali: $(uv)\'=u\'v+uv\'$. Bayangkan luas persegi panjang: luas bertambah karena sisi $u$ memanjang dan juga karena sisi $v$ memanjang.') || 'Pakai lagi aturan hasil kali.');
      const p1 = kali(U + '\'' + V, du, w, L), p2 = kali(U + V + '\'', u, dv, L);
      const res = S(A.add(p1, p2));
      L.push('Jumlahkan: $' + U + '\'' + V + '+' + U + V + '\'=' + par(p1) + '+' + par(p2) + '=' + T(res) + '$.');
      return res;
    }
    if (n.k === 'pow') {
      if (A.isConst(n.e)) {
        const e = n.e, e1 = S(A.sub(e, 1)), b = n.b, res1 = prod(e, A.pow(b, e1));
        const why = once('pangkat', 'Aturan pangkat: pangkat lama turun menjadi pengali, lalu pangkatnya dikurangi $1$. (Contoh: luas $x^{2}$ bertambah lewat dua sisi, jadi turunannya $2x$.) ');
        if (e.k === 'num' && e.q.sign() < 0) L.push('$' + T(n) + '$ sama dengan $\\left(' + T(b) + '\\right)^{' + T(e) + '}$: penyebut boleh ditulis sebagai pangkat negatif.');
        else if (e.k === 'num' && !e.q.isInt()) L.push('Bentuk akar ditulis sebagai pangkat pecahan: $' + T(n) + '=\\left(' + T(b) + '\\right)^{' + T(e) + '}$.');
        if (isX(b)) { L.push(why + 'Pengali $=' + T(e) + '$, pangkat baru $=' + T(e) + '-1=' + T(e1) + '$, sehingga $\\frac{d}{dx}' + T(n) + '=' + T(res1) + '$.'); return res1; }
        L.push(once('rantai', 'Ini fungsi di dalam fungsi, jadi pakai aturan rantai: turunkan lapisan luar, lalu kalikan turunan lapisan dalam. Seperti dua roda gigi: kecepatan total = hasil kali keduanya. ') + 'Lapisan luar $u^{' + T(e) + '}$, lapisan dalam $u=' + T(b) + '$.');
        L.push(why + 'Turunan luar: $' + T(e) + '\\,u^{' + T(e1) + '}=' + T(res1) + '$.');
        const du = sub(b, 'u', L, ctx), res = prod(res1, du);
        L.push('Kalikan luar dengan dalam: $' + par(res1) + '\\cdot ' + par(du) + '=' + T(res) + '$.');
        return res;
      }
      if (A.isConst(n.b)) {
        const u = n.e, ln = A.ln(n.b), du = (L.push('Variabelnya ada di pangkat: $' + T(n.b) + '^{u}$ dengan $u=' + T(u) + '$. Aturannya $\\left(a^{u}\\right)\'=a^{u}\\ln a\\cdot u\'$; faktor $\\ln a$ muncul karena basisnya bukan $e$.'), sub(u, 'u', L, ctx));
        const res = S(A.mul(n, ln, du)); L.push('Susun: $' + T(n) + '\\cdot\\ln ' + T(n.b) + '\\cdot ' + par(du) + '=' + T(res) + '$.'); return res;
      }
      throw new Error('pangkat variabel');
    }
    if (n.k === 'fn') {
      const u = n.a;
      if (n.name === 'log') { L.push('Ubah basis ke logaritma natural: $' + T(n) + '=\\dfrac{\\ln u}{\\ln ' + n.base + '}$ dengan $u=' + T(u) + '$.'); const du = sub(u, 'u', L, ctx), res = S(A.mul(du, A.pow(S(A.mul(u, A.ln(A.num(n.base)))), -1))); L.push('Hasilnya $\\dfrac{u\'}{u\\ln ' + n.base + '}=' + T(res) + '$.'); return res; }
      const f = F[n.name]; if (!f) throw new Error('fungsi ' + n.name);
      const out = outerD(n.name, u);
      const rule = once('fn' + n.name, 'Rumus: $\\dfrac{d}{du}' + nama(n.name) + '=' + f[0] + '$, karena ' + f[1] + '. ');
      if (isX(u)) { L.push(rule + 'Jadi $\\frac{d}{dx}' + T(n) + '=' + T(out) + '$.'); return out; }
      L.push(once('rantai', 'Ini fungsi di dalam fungsi, jadi pakai aturan rantai: turunkan lapisan luar, lalu kalikan turunan lapisan dalam. Seperti dua roda gigi: kecepatan total = hasil kali keduanya. ') + 'Lapisan luar $' + nama(n.name) + '$, lapisan dalam $u=' + T(u) + '$.');
      L.push(rule + 'Turunan luar (isinya dibiarkan): $' + T(out) + '$.');
      const du = sub(u, 'u', L, ctx), res = prod(out, du);
      L.push('Kalikan luar dengan dalam: $' + par(out) + '\\cdot ' + par(du) + '=' + T(res) + '$.');
      return res;
    }
    throw new Error('bentuk tak dikenal');
  }
  // turunan satu suku di dalam penjumlahan
  function jalanSuku(t, L, ctx) {
    const s = shortD(t);
    if (s) { L.push(s.text); return s.d; }
    return jalan(t, L, ctx);
  }
  // bentuk pendek untuk angka, x, x^n, c·x^n
  function shortD(t) {
    if (A.isConst(t)) return { d: A.num(0), text: 'Suku $' + T(t) + '$ hanya angka tetap, turunannya $0$.' };
    let c = A.num(1), g = t;
    if (t.k === 'mul' && t.a.length === 2 && t.a[0].k === 'num') { c = t.a[0]; g = t.a[1]; }
    if (isX(g)) return { d: c, text: 'Suku $' + T(t) + '$: tiap $x$ naik $1$, suku ini naik $' + T(c) + '$, jadi turunannya $' + T(c) + '$.' };
    if (g.k === 'pow' && isX(g.b) && g.e.k === 'num') {
      const e = g.e, e1 = S(A.sub(e, 1)), k = prod(c, e), d = prod(k, A.pow(A.X, e1));
      return { d, text: 'Suku $' + T(t) + '$: pangkat $' + T(e) + '$ turun jadi pengali ($' + par(c) + '\\cdot ' + par(e) + '=' + T(k) + '$), pangkat baru $' + T(e) + '-1=' + T(e1) + '$, hasilnya $' + T(d) + '$.' };
    }
    return null;
  }
  function sub(n, name, L, ctx) {
    const s = shortD(n);
    if (s) { L.push('Turunkan $' + name + '$: $' + name + '\'=' + T(s.d) + '$' + (A.isConst(n) ? ' (angka tetap).' : isX(n) ? '.' : n.k === 'pow' ? ' (pangkat turun jadi pengali, lalu dikurangi $1$).' : ' (tiap $x$ naik $1$, nilainya naik sebesar angka pengalinya).')); return s.d; }
    const p = polyOf(n);
    if (p) {
      const d = P.toAst(P.deriv(p));
      const terms = n.k === 'add' ? n.a : [n];
      L.push('Turunkan $' + name + '$ suku demi suku: ' + terms.map((t) => '$' + T(t) + '\\to ' + T(Dx(t)) + '$').join(', ') + '. Jadi $' + name + '\'=' + T(d) + '$.');
      return d;
    }
    L.push('Cari dulu $' + name + '\'$, yaitu turunan dari $' + T(n) + '$:');
    const d = jalan(n, L, ctx);
    L.push('Jadi $' + name + '\'=' + T(d) + '$.');
    return d;
  }

  // lines untuk f; null bila bentuknya tidak bisa dijelaskan
  KC.langkahTurunan = function (f, akhir) {
    try {
      const L = [], ctx = { seen: {}, pair: 0, budget: 14 };
      const d = jalan(f, L, ctx);
      if (!L.length) return null;
      const dom = [0.33, 0.71, 1.13];
      const fa = A.compile(d, ['x']), fb = A.compile(akhir, ['x']);
      for (const x of dom) { const p = fa(x), q = fb(x); if (Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) > 1e-6 * (1 + Math.abs(q))) return null; }
      const last = T(d) === T(akhir) ? 'Jadi $f\'(x)=' + T(akhir) + '$.' : 'Terakhir rapikan (faktorkan atau gabungkan): $f\'(x)=' + T(d) + '=' + T(akhir) + '$.';
      return L.concat([last]);
    } catch (e) { return null; }
  };
})();
/* ---------- bantuan untuk soal polinom ---------- */
(function () {
  const KC = globalThis.KC, Q = KC.Q, qx = (z) => KC.qtex(Q.c(z));
  const br = (z) => (Q.c(z).sign() < 0 ? '(' + qx(z) + ')' : qx(z));
  const mono = (k, p) => { const a = Array(p + 1).fill(0); a[p] = k; return KC.L.ptex(a); };
  // turunan tiap suku: "3x^2 -> 3·2 x^1 = 6x"
  KC.tlTurun = (c) => {
    const out = [];
    for (let p = c.length - 1; p >= 0; p--) {
      const k = Q.c(c[p]); if (k.isZero()) continue;
      if (p === 0) out.push('angka $' + qx(k) + '$ menjadi $0$');
      else if (p === 1) out.push('$' + mono(c[p], 1) + '$ menjadi $' + qx(k) + '$');
      else out.push('$' + mono(c[p], p) + '$ menjadi $' + br(k) + '\\times ' + p + '\\,x^{' + (p - 1) + '}=' + mono(k.mul(p), p - 1) + '$');
    }
    return out.join('; ');
  };
  // substitusi x = a: "4(2) - 3 = 8 - 3 = 5"
  KC.tlIsi = (c, a) => {
    const A = Q.c(a), t = [], v = []; let sum = new Q(0);
    for (let p = c.length - 1; p >= 0; p--) {
      const k = Q.c(c[p]); if (k.isZero()) continue;
      const isi = p === 0 ? qx(k.abs()) : (k.abs().isOne() ? '' : qx(k.abs())) + '(' + qx(A) + ')' + (p > 1 ? '^{' + p + '}' : '');
      let val = k; for (let i = 0; i < p; i++) val = val.mul(A);
      sum = sum.add(val);
      t.push((t.length ? (k.sign() < 0 ? ' - ' : ' + ') : k.sign() < 0 ? '-' : '') + isi);
      v.push((v.length ? (val.sign() < 0 ? ' - ' : ' + ') : val.sign() < 0 ? '-' : '') + qx(val.abs()));
    }
    if (!t.length) return '0';
    const a1 = t.join(''), a2 = v.join(''), z = qx(sum);
    return [a1, a2, z].filter((s, i, arr) => arr.indexOf(s) === i).join('=');
  };
})();
/* ---------- bab integral: alasan metode, rincian pangkat, batas per suku, cek balik ---------- */
(function () {
  const KC = globalThis.KC, A = KC.A, G = KC.G, S = A.S, T = (n) => KC.T(n), Q = KC.Q;
  const KENAPA = {
    'int-dasar': 'Integral adalah kebalikan turunan: kita mencari fungsi yang kalau diturunkan menghasilkan isi integral.',
    'int-tentu': 'Integral tentu mengukur luas bertanda di bawah kurva. Caranya: cari antiturunan $F$, lalu hitung $F(\\text{atas})-F(\\text{bawah})$.',
    'int-substitusi': 'Substitusi adalah aturan rantai yang dibalik: bagian yang rumit diberi nama $u$, dan turunannya harus ikut tersedia untuk mengganti $dx$.',
    'int-parsial': 'Parsial adalah aturan hasil kali yang dibalik: dari $(uv)\'=u\'v+uv\'$ diperoleh $\\int u\\,dv=uv-\\int v\\,du$. Pilih $u$ yang makin sederhana kalau diturunkan.',
    'int-trig': 'Fungsi trigonometri diubah dulu dengan identitas sampai bentuknya cocok dengan rumus dasar.',
    'int-arc': 'Bentuk seperti $\\frac{1}{1+x^{2}}$ dan $\\frac{1}{\\sqrt{1-x^{2}}}$ adalah turunan $\\arctan$ dan $\\arcsin$, jadi integralnya kembali ke sana.',
    'int-rasional': 'Pecahan yang rumit lebih mudah diintegralkan kalau dipecah menjadi beberapa pecahan sederhana yang masing-masing menghasilkan $\\ln$.',
    'int-subst-trig': 'Akar seperti $\\sqrt{a^{2}-x^{2}}$ hilang kalau $x$ diganti fungsi trigonometri, karena identitas $1-\\sin^{2}\\theta=\\cos^{2}\\theta$ mengubah isinya menjadi kuadrat sempurna.',
    'int-riemann': 'Luas di bawah kurva dihampiri dengan persegi panjang tipis: tiap luas = tinggi $f(x_i)$ kali lebar $\\Delta x$, lalu dijumlahkan.',
    'int-simetri': 'Fungsi ganjil punya luas kiri dan kanan yang saling meniadakan; fungsi genap luasnya kembar, cukup hitung separuh lalu dikali dua.',
    'int-mutlak': 'Nilai mutlak membalik bagian grafik yang negatif ke atas, jadi integralnya harus dipecah di titik tempat isinya berganti tanda.',
    'int-numerik': 'Kalau antiturunan sulit, luas dihampiri memakai nilai fungsi di beberapa titik: trapesium memakai garis lurus, Simpson memakai lengkung parabola.',
    'int-hiperbolik': '$\\sinh$ dan $\\cosh$ dibangun dari $e^{x}$: $\\sinh x=\\frac{e^{x}-e^{-x}}{2}$ dan $\\cosh x=\\frac{e^{x}+e^{-x}}{2}$.',
  };
  const gen0 = KC.generate;
  KC.generate = function (id) {
    const q = gen0.apply(this, arguments);
    if (q && q.group !== null && /^int-/.test(id)) q.steps = q.steps.map((s) => s.replace(/=(-?\\frac\{[^{}$]*\}\{[^{}$]*\}|-?\d+)=\1\$/g, '=$1$').replace(/\\frac\{(\\pi|\d+)\}\{1\}/g, '$1').replace(/-\\frac\{1\}\{1\}/g, '-').replace(/-1(?=\\cos|\\sin|\()/g, '-'));
    if (q && KENAPA[id] && q.steps && q.steps[0].indexOf('Idenya: ') !== 0) q.steps = ['Idenya: ' + KENAPA[id]].concat(q.steps);
    return q;
  };

  const tidy = (n) => (G.tidy ? G.tidy(n) : S(n));
  const join = (a) => a.map((s, i) => (i && !/^-/.test(s) ? '+' : '') + s).join(' ');
  const par = (s) => (/^-/.test(s) ? '\\left(' + s + '\\right)' : s);
  const terms = (n) => (n.k === 'add' ? n.a : [n]);
  function batas(F, x, nama, L) {
    const xv = A.C(x), ts = terms(S(F));
    const vals = ts.map((t) => tidy(A.subst(t, 'x', xv))), total = tidy(A.subst(S(F), 'x', xv));
    if (ts.length > 1) {
      L.push('Batas ' + nama + ' $x=' + T(xv) + '$, masukkan ke tiap suku: ' + ts.map((t, i) => '$' + T(t) + '\\to ' + T(vals[i]) + '$').join('; ') + '.');
      const urai = join(vals.map(T)), rapi = T(total);
      L.push('Jumlahkan: $F(' + T(xv) + ')=' + (urai.replace(/\s/g, '') === rapi.replace(/\s/g, '') ? rapi : urai + '=' + rapi) + '$.');
    } else L.push('Batas ' + nama + ' $x=' + T(xv) + '$: $F(' + T(xv) + ')=' + T(total) + '$.');
    return total;
  }
  const tanpaAbs = (n) => {
    if (Array.isArray(n)) return n.map(tanpaAbs);
    if (!n || typeof n !== 'object' || !n.k) return n;
    if (n.k === 'fn' && n.name === 'ln' && n.a.k === 'fn' && n.a.name === 'abs') return Object.assign({}, n, { a: tanpaAbs(n.a.a) });
    const o = {}; for (const key in n) o[key] = key === 'q' ? n[key] : tanpaAbs(n[key]); return o;
  };
  const turun = (t) => S(G.D(S(tanpaAbs(t))));
  const anti0 = G.anti;
  G.anti = function (r, o) {
    const q = anti0.apply(this, arguments);
    try {
      const F = S(o.F), f = o.f || S(G.D(F)), dom = o.dom || [0.4, 2.4];
      if (q.typed.kind === 'number') {
        const last = q.steps[q.steps.length - 1];
        if (!/^Terapkan batas/.test(last)) return q;
        const L = ['Antiturunannya sudah ada: $F(x)=' + T(F) + '$. Untuk integral tentu, $+C$ tidak perlu karena saling habis.'];
        const Fb = batas(F, o.bound[1], 'atas', L), Fa = batas(F, o.bound[0], 'bawah', L);
        const dv = tidy(A.sub(Fb, Fa));
        if (Math.abs(A.constVal(dv) - q.typed.value) > 1e-6 * (1 + Math.abs(q.typed.value))) return q;
        L.push('Kurangkan atas dengan bawah: $F(b)-F(a)=' + par(T(Fb)) + '-' + par(T(Fa)) + '=' + T(dv) + '$.');
        q.steps = q.steps.slice(0, -1).concat(L);
      } else {
        const d = S(G.D(F));
        if (!G.numEq(d, f, dom)) return q;
        const ts = terms(F);
        q.steps = q.steps.concat([ts.length > 1
          ? 'Cek jawaban: turunkan $F(x)$ suku demi suku: ' + ts.map((t) => '$' + T(t) + '\\to ' + T(turun(t)) + '$').join('; ') + '. Kalau digabung hasilnya $' + T(f) + '$, sama dengan soal.'
          : 'Cek jawaban: turunkan $F(x)=' + T(F) + '$, hasilnya kembali $' + T(f) + '$, sama dengan soal.']);
      }
    } catch (e) { /* biarkan langkah asli */ }
    return q;
  };

  // rincian aturan pangkat untuk satu suku c·x^p
  KC.rinciSuku = function (t) {
    const n = S(t.f);
    let c = new Q(1), g = n;
    if (n.k === 'num') { c = n.q; g = null; } else if (n.k === 'mul' && n.a.length === 2 && n.a[0].k === 'num') { c = n.a[0].q; g = n.a[1]; }
    let p = null;
    if (g === null) p = new Q(0); else if (g.k === 'var') p = new Q(1); else if (g.k === 'pow' && g.b.k === 'var' && g.e.k === 'num') p = g.e.q;
    if (p === null || p.isZero() || (p.n === -p.d)) return 'Suku $' + T(t.f) + '$: ' + t.rule + ' memberi $' + T(t.g) + '$.';
    const p1 = p.add(1), k = c.div(p1), br = (z) => (z.sign() < 0 ? '\\left(' + KC.qtex(z) + '\\right)' : KC.qtex(z));
    return 'Suku $' + T(t.f) + '$: pangkat $' + KC.qtex(p) + '$ dinaikkan satu jadi $' + KC.qtex(p1) + '$, lalu koefisien dibagi pangkat baru: $' + br(c) + '\\div ' + br(p1) + '=' + KC.qtex(k) + '$. Hasilnya $' + T(t.g) + '$.';
  };
})();
/* ---------- ide dasar tiap materi, ditaruh di langkah pertama ---------- */
(function () {
  const KC = globalThis.KC;
  const K = {
    'lim-substitusi': 'Limit bertanya: fungsi mendekati nilai berapa? Kalau grafiknya tidak putus di titik itu, jawabannya sama dengan nilai fungsinya.',
    'lim-faktor': 'Bentuk $\\frac00$ berarti atas dan bawah punya faktor penyebab nol yang sama. Setelah dicoret, nilai yang didekati kelihatan.',
    'lim-tak-hingga': 'Saat $x$ sangat besar, suku berpangkat tertinggi jauh mengalahkan yang lain, jadi dialah yang menentukan hasil.',
    'lim-akar': 'Akar disingkirkan dengan sekawan, karena $(p-q)(p+q)=p^{2}-q^{2}$ menghilangkan tanda akar.',
    'lim-trig': 'Untuk sudut sangat kecil, $\\sin u$ hampir sama dengan $u$. Itu sebabnya $\\frac{\\sin u}{u}\\to1$.',
    'lim-e': 'Bilangan $e$ muncul saat sesuatu yang sedikit lebih dari $1$ dipangkatkan bilangan yang sangat besar.',
    'lim-lhopital': 'Di dekat titik $\\frac00$, tiap fungsi mirip garis lurus. Perbandingannya sama dengan perbandingan kemiringan, yaitu turunan.',
    'lim-kontinu': 'Kontinu berarti grafik bisa digambar tanpa mengangkat pena: nilai yang didekati sama dengan nilai di titiknya.',
    'lim-satu-sisi': 'Limit bisa didekati dari kiri atau dari kanan. Pada fungsi sepotong-sepotong, tiap sisi bisa memakai rumus berbeda.',
    'lim-apit': 'Kalau sebuah fungsi terjepit di antara dua fungsi yang menuju nilai sama, ia tidak punya pilihan selain menuju nilai itu juga.',
    'lim-asimtot': 'Asimtot adalah garis yang makin didekati grafik tanpa harus disentuh, dan dicari lewat limit.',
    'lim-ivt': 'Grafik yang tidak putus dan pindah dari bawah sumbu ke atas sumbu pasti memotong sumbu di suatu titik.',
    'apl-ekstrem': 'Di puncak dan lembah grafik, garis singgungnya datar. Jadi kandidatnya adalah titik dengan $f\'(x)=0$, ditambah ujung selang.',
    'apl-monoton': 'Turunan adalah kemiringan: positif berarti grafik naik, negatif berarti turun.',
    'apl-belok': 'Turunan kedua mengukur lengkungan. Titik belok adalah tempat lengkungan berganti arah.',
    'apl-optimasi': 'Ubah cerita menjadi satu fungsi satu variabel, lalu cari puncak atau lembahnya lewat turunan.',
    'apl-laju': 'Tulis hubungan antar besaran, lalu turunkan terhadap waktu. Angka dimasukkan setelah diturunkan, bukan sebelumnya.',
    'apl-newton': 'Metode Newton mengikuti garis singgung dari tebakan sekarang untuk mendapat tebakan yang lebih dekat ke akar.',
    'apl-mvt': 'Kalau rata-rata kecepatanmu 60, pasti ada saat spidometer tepat 60. Itulah Teorema Nilai Rata-rata.',
    'apl-interval': 'Gabungan beberapa alat turunan: cari titik nol turunan, cek tandanya, lalu hitung nilai yang diminta.',
    'apl-linear': 'Dilihat sangat dekat, kurva tampak seperti garis lurus. Garis singgung itu dipakai untuk menghampiri.',
    'apl-ekonomi': 'Istilah "marjinal" berarti turunan, dan untung terbesar atau biaya terkecil dicari saat turunannya nol.',
    'apl-jarak': 'Jarak terdekat tercapai di titik yang sama dengan kuadrat jarak terkecil, jadi akar tidak perlu diturunkan.',
    'apl-luas': 'Luas daerah = jumlah persegi panjang tipis setinggi (atas $-$ bawah).',
    'apl-cakram': 'Benda putar diiris menjadi cakram atau cincin tipis, lalu volumenya dijumlahkan.',
    'apl-kulit': 'Benda putar dipandang sebagai tabung-tabung tipis yang berlapis seperti bawang.',
    'apl-busur': 'Kurva dipotong menjadi ruas lurus sangat pendek; panjang tiap ruas dihitung dengan Pythagoras.',
    'apl-gerak': 'Percepatan diintegralkan menjadi kecepatan, kecepatan diintegralkan menjadi posisi.',
    'apl-luas-y': 'Kadang irisan mendatar lebih mudah, sehingga integral dikerjakan terhadap $y$.',
    'apl-kerja': 'Gaya yang berubah-ubah dijumlahkan sedikit demi sedikit sepanjang lintasan.',
    'apl-penampang': 'Kalau bentuk irisan diketahui, volume tinggal jumlah luas semua irisan.',
    'apl-permukaan': 'Permukaan putar tersusun dari pita-pita tipis: keliling dikali lebar pita.',
    'apl-pusat-massa': 'Titik seimbang adalah rata-rata posisi yang dibobot massa.',
    'apl-tekanan': 'Makin dalam air, makin besar tekanannya, jadi gaya dihitung per lapisan.',
    'apl-surplus': 'Surplus adalah luas antara kurva dan garis harga pasar.',
    'der-barisan': 'Barisan adalah daftar angka berpola; limitnya adalah angka yang didekati suku-sukunya.',
    'der-geometri': 'Deret geometri mengalikan rasio yang sama terus. Kalau $|r|<1$, tambahannya makin kecil sehingga jumlahnya terhingga.',
    'der-teleskop': 'Seperti teropong lipat: suku di tengah saling menutup dan hanya ujung-ujungnya yang tersisa.',
    'der-uji': 'Pertanyaannya hanya satu: jumlah tak hingga ini berhenti di suatu angka atau tidak.',
    'der-rasio': 'Deret pangkat konvergen di sekitar pusatnya; jari-jari menyatakan seberapa jauh boleh menjauh.',
    'der-taylor': 'Fungsi yang mulus bisa ditiru polinom panjang tak hingga, dengan koefisien dari turunannya.',
    'der-galat': 'Kita berhenti di suku tertentu, lalu memastikan sisa yang dibuang cukup kecil.',
    'der-fourier': 'Fungsi periodik bisa disusun dari gelombang-gelombang sederhana.',
    'der-operasi': 'Deret yang sudah dikenal bisa diturunkan, diintegralkan, atau digeser untuk menghasilkan deret baru.',
    'mul-parsial': 'Di fungsi dua variabel, kita tanya perubahan ke satu arah sambil menahan arah lainnya.',
    'mul-gradien': 'Bayangkan berdiri di bukit: gradien menunjuk arah paling menanjak.',
    'mul-bidang': 'Dilihat sangat dekat, permukaan tampak datar; bidang datar itu dipakai untuk menghampiri.',
    'mul-kritis': 'Puncak, lembah, dan pelana semuanya punya kemiringan nol ke segala arah.',
    'mul-lipat': 'Volume di bawah permukaan dihitung dengan menumpuk irisan, satu arah demi satu arah.',
    'mul-lagrange': 'Mencari nilai terbaik sambil wajib berada di garis kendala.',
    'mul-garis': 'Menjumlahkan sesuatu di sepanjang lintasan, seperti kerja saat berjalan melawan angin.',
    'mul-triple': 'Sama seperti integral lipat dua, ditambah satu arah lagi.',
    'pd-laplace': 'Laplace mengubah persoalan turunan menjadi persoalan aljabar.',
    'pd-dasar': 'Jawaban PD adalah fungsi yang, bila dimasukkan, membuat persamaannya benar.',
    'pd-terpisah': 'Kalau $x$ dan $y$ bisa dipisah ke ruas berbeda, cukup integralkan masing-masing.',
    'pd-linear': 'Faktor integrasi membuat ruas kiri menjadi turunan sebuah hasil kali.',
    'pd-model': 'Terjemahkan "laju perubahan" dalam cerita menjadi turunan.',
    'pd-orde2': 'Tebakan eksponen mengubah PD orde dua menjadi persamaan kuadrat.',
    'lim-formal': 'Tantang-jawab: diberi toleransi hasil $\\varepsilon$, kita balas dengan toleransi masukan $\\delta$.',
    'mul-fungsi': 'Bayangkan peta ketinggian: tiap titik $(x,y)$ punya satu nilai.',
    'mul-vektor': 'Divergensi bertanya apakah aliran memancar; curl bertanya apakah ia berputar.',
    'pd-euler': 'Ikuti arah yang ditunjuk PD sedikit demi sedikit.',
    'pd-nonhomogen': 'Gerak alami sistem ditambah gerak yang dipaksakan ruas kanan.',
    'pd-substitusi': 'Ganti peubah supaya bentuknya menjadi PD yang sudah dikenal.',
    'pd-sistem': 'Cari arah khusus tempat kedua besaran berubah serempak.',
    'apl-polar': 'Luas disapu juring-juring tipis, bukan persegi panjang.',
    'pd-eksak': 'PD eksak berasal dari turunan total satu fungsi $\\psi(x,y)$; tugas kita menemukannya kembali.',
    "int-tak-wajar": "Integral tak wajar punya batas tak hingga atau fungsi yang meledak, sehingga dihitung sebagai limit dari integral biasa.",
    "int-tfk": "Integral dan turunan saling membalik: menurunkan luas yang terkumpul menghasilkan tinggi kurva di tepinya.",
    "int-rata-rata": "Nilai rata-rata adalah tinggi persegi panjang yang luasnya sama dengan luas di bawah kurva.",
    "tur-pangkat": "Turunan adalah kemiringan sesaat. Untuk $x^{n}$, pangkat turun menjadi pengali lalu pangkatnya berkurang satu.",
    "tur-hasilkali": "Saat dua besaran dikali dan keduanya berubah, tiap perubahan menyumbang bagiannya: $(uv)'=u'v+uv'$.",
    "tur-hasilbagi": "Pecahan berubah karena pembilang (menaikkan) dan penyebut (menurunkan), sehingga muncul tanda minus.",
    "tur-rantai": "Fungsi di dalam fungsi seperti roda gigi: laju total adalah hasil kali laju tiap lapisan.",
    "tur-trig": "Kemiringan grafik sinus di tiap titik tepat sama dengan nilai kosinus di titik itu.",
    "tur-eksplog": "$e^{x}$ istimewa karena laju tumbuhnya sama dengan nilainya sendiri, dan $\\ln x$ adalah kebalikannya.",
    "tur-singgung": "Garis singgung adalah garis yang searah dengan kurva di satu titik; kemiringannya adalah turunan.",
    "tur-tingkat-tinggi": "Turunan kedua adalah perubahan dari perubahan, seperti percepatan terhadap kecepatan.",
    "tur-implisit": "Kalau $y$ tidak bisa dipisah, turunkan saja kedua ruas dan ingat $y$ bergantung pada $x$.",
    "tur-logaritmik": "Logaritma mengubah perkalian dan pangkat menjadi jumlah dan perkalian, sehingga turunannya lebih mudah.",
    "tur-invers": "Grafik invers adalah cerminan, jadi kemiringannya adalah kebalikan dari kemiringan fungsi asal.",
    "tur-hiperbolik": "$\\sinh$ dan $\\cosh$ tersusun dari $e^{x}$, sehingga turunannya saling bergantian.",
    "tur-definisi": "Turunan adalah limit kemiringan garis yang memotong dua titik saat kedua titik makin berdekatan.",
    "tur-parametrik": "$x$ dan $y$ sama-sama bergerak terhadap $t$, jadi kemiringan $y$ terhadap $x$ adalah perbandingan kedua lajunya.",
    "tur-arc": "Fungsi arkus adalah kebalikan trigonometri, sehingga turunannya didapat dari turunan fungsi inversnya.",
  };
  const gen0 = KC.generate;
  KC.generate = function (id) {
    const q = gen0.apply(this, arguments);
    if (q && K[id] && q.steps && q.steps[0].indexOf('Idenya: ') !== 0) q.steps = ['Idenya: ' + K[id]].concat(q.steps);
    return q;
  };
})();
/* selipkan alasan sebelum tiap langkah hitung */
(function () {
  globalThis.KC.sisip = function (s, w) {
    const out = [];
    for (let i = 0; i < Math.max(s.length, w.length); i++) { if (w[i]) out.push(w[i]); if (s[i] !== undefined) out.push(s[i]); }
    return out;
  };
})();
/* ide dasar + cara untuk materi sekolah, olimpiade, trik */
(function () {
  const KC = globalThis.KC, K = {"smp7-data": ["Diagram adalah data yang digambar; tiap bentuk menonjolkan hal yang berbeda.", "Baca nilai tiap kategori dulu, baru jumlahkan, bandingkan, atau jadikan persen."], "smp8-ruang": ["Prisma adalah tumpukan alas yang sama, limas mengerucut ke satu puncak.", "Kenali bentuk alasnya, hitung luas alas, lalu pakai rumus volume atau jaring-jaringnya."], "sma11-regresi": ["Regresi mencari garis terbaik lewat sebaran titik; korelasi mengukur kerapatannya.", "Hitung jumlah dan rata-rata data, lalu masukkan ke rumus kemiringan atau r."], "sma11-transmat": ["Transformasi memindahkan titik, dan matriks adalah resep pemindahannya.", "Tentukan matriks atau geserannya, lalu kerjakan sesuai urutan."], "sma11-kompleks": ["Bilangan kompleks punya bagian real dan imajiner, dengan i² = −1.", "Operasikan seperti aljabar, lalu ganti setiap i² dengan −1."], "sma12-transfungsi": ["Perubahan di luar fungsi menggerakkan grafik tegak, di dalam kurung mendatar dengan arah terbalik.", "Ikuti satu titik penting (puncak atau titik pada grafik) melalui tiap transformasi."], "sd1-cacah": ["Bilangan puluhan dibaca dari tempatnya: angka kiri bernilai puluhan, angka kanan satuan.", "Bandingkan puluhan dulu; kalau sama, baru bandingkan satuan."], "sd1-hitung": ["Menjumlah berarti menggabungkan, mengurang berarti mengambil. Keduanya saling membalik.", "Tentukan apa yang dicari (gabungan atau bagian), hitung, lalu cek dengan operasi kebalikannya."], "sd1-ukur": ["Mengukur berarti membandingkan dengan satuan yang disepakati, sedangkan bentuk dikenali dari sisi dan sudutnya.", "Amati apa yang ditanyakan (waktu, panjang, atau bentuk), lalu baca petunjuknya satu per satu."], "sd1-pola": ["Pola adalah aturan yang berulang. Kalau aturannya ketemu, suku berikutnya bisa ditebak dengan pasti.", "Lihat selisih atau urutan yang berulang, lalu teruskan aturan itu."], "sd2-cacah": ["Nilai sebuah angka bergantung pada tempatnya: satuan, puluhan, atau ratusan.", "Uraikan bilangan menurut nilai tempat, lalu jawab yang diminta."], "sd2-bersusun": ["Bersusun memudahkan karena tiap nilai tempat dihitung sendiri; sepuluh satuan bisa ditukar menjadi satu puluhan.", "Luruskan satuan dengan satuan, kerjakan dari kanan, catat simpanan atau pinjaman."], "sd2-kalibagi": ["Perkalian adalah penjumlahan berulang, dan pembagian adalah kebalikannya.", "Untuk membagi, cari bilangan yang bila dikali pembagi menghasilkan bilangan yang dibagi."], "sd2-ukur": ["Satuan besar tersusun dari satuan kecil, misalnya 1 jam = 60 menit dan 1 m = 100 cm.", "Samakan satuannya dulu, hitung, lalu tukar kembali bila sudah cukup satu satuan besar."], "sd3-hitung": ["Soal cerita adalah gabungan beberapa operasi sederhana yang dikerjakan berurutan.", "Hitung tiap bagian cerita, lalu gabungkan. Kali dan bagi didahulukan."], "sd3-pecahan": ["Penyebut menyatakan satu benda dibagi berapa, pembilang menyatakan berapa bagian yang diambil.", "Kalau penyebut sama, cukup olah pembilangnya."], "sd3-geometri": ["Keliling mengukur panjang tepi, luas mengukur banyaknya petak yang menutupi permukaan.", "Tentukan yang diminta (keliling, luas, atau sudut), pilih rumusnya, lalu masukkan angka."], "sd3-data": ["Data disajikan supaya mudah dibaca: tiap batang atau baris mewakili satu kelompok.", "Baca semua nilai dengan teliti, lalu jumlahkan atau bandingkan sesuai pertanyaan."], "sd4-faktor": ["Faktor adalah bilangan yang membagi habis; kelipatan adalah hasil kali berurutan.", "Daftar faktor atau kelipatannya secara urut agar tidak ada yang terlewat."], "sd4-prima": ["Membulatkan berarti mencari bilangan bulat terdekat yang mudah dihitung.", "Lihat angka di kanan tempat pembulatan: 5 atau lebih naik, kurang dari 5 tetap."], "sd4-pecahan": ["Pecahan hanya bisa dibandingkan atau dijumlahkan kalau potongannya sama besar.", "Cari KPK penyebut, ubah semua pecahan, lalu olah pembilangnya."], "sd4-geometri": ["Keliling adalah jumlah semua sisi, dan sudut diukur dari besar putarannya.", "Gambar bangunnya, tandai yang diketahui, lalu pakai rumus yang cocok."], "sd5-pecahan": ["Membagi dengan pecahan sama dengan bertanya muat berapa kali, sehingga sama dengan mengalikan kebalikannya.", "Ubah ke pecahan biasa, balik pembagi bila membagi, sederhanakan."], "sd5-persen": ["Persen artinya per seratus, sehingga semua perbandingan punya patokan yang sama.", "Tulis sebagai pecahan bagian per keseluruhan, lalu kalikan 100%."], "sd5-kecepatan": ["Kecepatan adalah jarak tiap satu satuan waktu; debit adalah volume tiap satu satuan waktu.", "Tulis yang diketahui, samakan satuan, lalu pakai segitiga jarak, kecepatan, waktu."], "sd5-ruang": ["Volume adalah banyaknya kubus satuan yang mengisi bangun.", "Kenali bangunnya, pakai rumus volume atau luas permukaan, perhatikan satuan pangkatnya."], "sd5-statistika": ["Grafik menunjukkan perubahan; selisih antar data menunjukkan seberapa besar perubahannya.", "Baca nilai tiap titik, hitung yang diminta, lalu cocokkan dengan labelnya."], "sd6-bulat": ["Bilangan negatif berada di kiri nol; tandanya menyatakan arah.", "Tentukan tanda hasil dulu, lalu hitung angkanya."], "sd6-lingkaran": ["Keliling selalu sekitar 3,14 kali diameter, berapa pun besar lingkarannya. Itulah π.", "Tentukan jari-jari, pilih π yang pas (22/7 bila kelipatan 7), lalu masukkan rumus."], "sd6-ruang": ["Prisma dan tabung: luas alas kali tinggi. Limas dan kerucut hanya sepertiganya.", "Cari luas alas, kalikan tinggi, bagi 3 bila ujungnya lancip."], "sd6-pemusatan": ["Mean adalah rata bagi, median nilai tengah, modus nilai yang paling sering muncul.", "Urutkan data dulu, lalu pakai ukuran yang diminta."], "sd6-koordinat": ["Titik koordinat dibaca ke kanan dulu (x), lalu ke atas (y).", "Catat koordinat tiap titik; panjang sisi mendatar dari selisih x, sisi tegak dari selisih y."], "smp7-bilangan": ["Bilangan rasional bisa ditulis sebagai pecahan; notasi ilmiah meringkas bilangan sangat besar atau kecil.", "Tentukan bentuk yang diminta, ubah bertahap, dan jaga tandanya."], "smp7-himpunan": ["Himpunan adalah kumpulan dengan anggota yang jelas; operasinya bertanya anggota mana yang ikut.", "Daftar anggota tiap himpunan, lalu terapkan gabungan, irisan, atau selisih."], "smp7-aljabar": ["Huruf mewakili bilangan yang belum diketahui, sehingga aturan hitungnya sama dengan angka.", "Kelompokkan suku sejenis; untuk faktorisasi cari dua bilangan dari hasil kali dan jumlahnya."], "smp7-pltv": ["Persamaan seperti timbangan: apa pun yang dilakukan di satu sisi harus dilakukan di sisi lain.", "Kumpulkan variabel di satu ruas dan angka di ruas lain. Saat dikali negatif, tanda pertidaksamaan dibalik."], "smp7-sosial": ["Untung, rugi, diskon, dan tara semuanya perbandingan terhadap suatu patokan.", "Tentukan patokannya (harga beli atau bruto), lalu hitung bagian yang diminta."], "smp7-segiempat": ["Sudut pelurus berjumlah 180°, dan sifat bangun segi empat mengikuti sisi sejajarnya.", "Gambar bangunnya, tandai sudut atau sisi yang sama, lalu susun persamaan."], "smp8-pola": ["Barisan aritmetika bertambah tetap, barisan geometri berlipat tetap.", "Cari beda atau rasio, lalu pakai rumus suku atau jumlah."], "smp8-koordinat": ["Tiap titik punya alamat (x, y); garis mendatar punya y tetap, garis tegak punya x tetap.", "Plot titik atau garisnya, lalu baca jarak dan arahnya."], "smp8-fungsi": ["Fungsi memasangkan tiap anggota daerah asal tepat ke satu anggota kawan.", "Cek aturan pasangannya, lalu hitung atau cacah sesuai pertanyaan."], "smp8-garis": ["Gradien adalah kemiringan: berapa naik untuk tiap satu langkah ke kanan.", "Cari gradien, lalu pakai y − y₁ = m(x − x₁)."], "smp8-spldv": ["Dua persamaan berarti dua garis; penyelesaiannya adalah titik potongnya.", "Hilangkan satu variabel dengan eliminasi atau substitusi, lalu cari yang lain."], "smp8-pythagoras": ["Pada segitiga siku-siku, luas persegi di sisi miring sama dengan jumlah luas dua persegi lainnya.", "Tentukan sisi miring (di depan sudut siku-siku), lalu susun a² + b² = c²."], "smp8-statpeluang": ["Peluang adalah banyak kejadian yang diinginkan dibagi banyak semua kemungkinan.", "Cacah ruang sampelnya, cacah kejadiannya, lalu bagi."], "smp9-pangkat": ["Pangkat adalah perkalian berulang; akar adalah kebalikannya.", "Samakan basis, pakai sifat pangkat, dan rasionalkan penyebut dengan sekawan."], "smp9-kuadrat": ["Hasil kali nol hanya terjadi bila salah satu faktornya nol, sehingga faktorisasi memberi akar.", "Jadikan ruas kanan nol, faktorkan atau pakai rumus abc, lalu cek akar yang masuk akal."], "smp9-fungsikuadrat": ["Grafik fungsi kuadrat berbentuk parabola yang simetris; puncaknya di x = −b/2a.", "Baca a, b, c, lalu cari sumbu simetri, puncak, atau titik potong sesuai pertanyaan."], "smp9-transformasi": ["Transformasi memindahkan bangun; kesebangunan berarti bentuk sama dengan perbandingan sisi tetap.", "Tentukan aturan geser atau faktor skalanya, lalu terapkan pada titik atau sisi."], "smp9-lengkung": ["Tabung, kerucut, dan bola berasal dari memutar bangun datar.", "Tentukan r, t, dan garis pelukis, lalu pakai rumus volume atau luas."], "sma10-real": ["Bilangan desimal berulang tetap rasional karena ekornya bisa dihilangkan dengan pengurangan.", "Misalkan x, kalikan pangkat 10 sesuai panjang ulangan, kurangkan, lalu selesaikan."], "sma10-eksplog": ["Logaritma bertanya pangkat berapa. Ia kebalikan dari eksponen.", "Samakan basis, bandingkan pangkatnya, balik tanda bila basis antara 0 dan 1."], "sma10-mutlak": ["Nilai mutlak adalah jarak dari nol, jadi tidak pernah negatif.", "Cari titik nol tiap mutlak, bagi garis bilangan, lalu kerjakan per daerah."], "sma10-spltv": ["Tiga variabel butuh tiga persamaan; eliminasi menguranginya satu per satu.", "Modelkan, eliminasi satu variabel dua kali, selesaikan sistem dua variabel, substitusi balik."], "sma10-fungsi": ["Komposisi menjalankan dua mesin berurutan; invers menjalankan mesin mundur.", "Kerjakan dari fungsi paling dalam; untuk invers tukar x dan y lalu selesaikan."], "sma10-trigon": ["Sudut yang sama selalu memberi perbandingan sisi yang sama, berapa pun ukuran segitiganya.", "Tandai sisi terhadap sudut, pilih perbandingan atau aturan sinus/kosinus."], "sma10-vektor": ["Vektor punya besar dan arah, dan dihitung komponen demi komponen.", "Tulis komponennya, operasikan sejajar, lalu cari panjang atau hasil kali titik bila diminta."], "sma10-statkel": ["Data berkelompok diwakili kelasnya, sehingga nilainya diperkirakan lewat posisi di dalam kelas.", "Buat frekuensi kumulatif, tentukan kelasnya, lalu pakai rumus dengan tepi bawah."], "sma11-logika": ["Penarikan kesimpulan sah bila bentuknya menjamin benar, apa pun isi kalimatnya.", "Ubah kalimat menjadi simbol, cocokkan dengan modus ponens, tollens, atau silogisme."], "sma11-induksi": ["Seperti domino: yang pertama jatuh, dan tiap domino menjatuhkan berikutnya.", "Buktikan basis, asumsikan benar untuk k, lalu tunjukkan untuk k+1."], "sma11-proglin": ["Nilai terbaik fungsi linear selalu ada di titik pojok daerah layak.", "Tulis kendala, gambar daerahnya, cari titik pojok, uji semuanya."], "sma11-matriks": ["Matriks menyimpan banyak persamaan sekaligus; determinan menentukan apakah bisa dibalik.", "Cek ukuran, lalu jalankan operasi baris kali kolom atau rumus determinan dan invers."], "sma11-barisan": ["Deret geometri dengan rasio kurang dari 1 jumlahnya terhingga.", "Tentukan a dan r, pilih rumus suku, jumlah, atau jumlah tak hingga."], "sma11-bunga": ["Bunga tunggal bertambah tetap; bunga majemuk berbunga lagi sehingga berlipat.", "Tentukan modal, suku bunga per periode, dan banyak periode, lalu pilih rumusnya."], "sma11-trigan": ["Sudut istimewa bisa digabung untuk mendapat nilai sudut lain lewat rumus jumlah.", "Pecah sudut menjadi sudut istimewa, terapkan rumus, sederhanakan."], "sma11-polinom": ["Teorema sisa: sisa pembagian oleh (x − k) sama dengan nilai P(k).", "Coba nilai kandidat atau lakukan cara Horner."], "sma11-lingkaran": ["Lingkaran adalah semua titik berjarak sama dari pusat; persamaannya adalah Pythagoras.", "Lengkapi kuadrat untuk menemukan pusat dan jari-jari."], "sma11-kerucut": ["Parabola, elips, dan hiperbola adalah irisan kerucut yang dibedakan oleh jarak ke titik fokus.", "Ubah ke bentuk baku, lalu baca pusat, fokus, atau sumbunya."], "sma11-kalkulus": ["Turunan mengukur seberapa cepat fungsi berubah di suatu titik.", "Turunkan suku demi suku dengan aturan pangkat, lalu substitusi."], "sma12-ruang": ["Jarak dalam ruang dicari dengan Pythagoras dua kali.", "Gambar, cari segitiga siku-siku yang memuat ruas yang ditanya, lalu hitung."], "sma12-pencacahan": ["Permutasi memperhatikan urutan, kombinasi tidak.", "Tanyakan dulu apakah urutan penting, lalu pakai aturan kali atau rumus yang cocok."], "sma12-peluang": ["Peluang bersyarat mempersempit ruang sampel pada kejadian yang sudah terjadi.", "Perbarui isi ruang sampel setelah tiap kejadian, lalu kalikan atau jumlahkan."], "sma12-inferensial": ["Data yang menyebar normal mengikuti pola 68-95-99,7 di sekitar rata-rata.", "Hitung jarak dari rata-rata dalam simpangan baku, lalu pakai persentasenya."], "sma12-bayes": ["Bayes membalik arah: dari peluang hasil bila penyebabnya diketahui, menjadi peluang penyebab bila hasilnya terlihat.", "Hitung peluang tiap jalur, jumlahkan, lalu bagi jalur yang ditanya dengan totalnya."], "sma12-kalkulus": ["Turunan trigonometri dan turunan kedua membaca perubahan serta lengkungan grafik.", "Turunkan dengan aturan rantai, lalu samakan nol atau substitusi sesuai pertanyaan."], "sma12-integral": ["Integral tentu menjumlahkan irisan tipis menjadi luas.", "Cari titik potong, tentukan kurva atas, integralkan selisihnya."], "olA-euclid": ["FPB tidak berubah bila bilangan besar diganti sisanya terhadap bilangan kecil.", "Bagi berulang sampai sisa nol; sisa terakhir yang tidak nol adalah FPB."], "olA-modulo": ["Dalam modulo hanya sisa yang penting, sehingga bilangan besar boleh diganti sisanya.", "Reduksi tiap bilangan, hitung, lalu reduksi lagi."], "olA-diophantine": ["Yang dicari hanya solusi bulat, dan solusi ada bila FPB koefisien membagi konstanta.", "Cek syarat FPB, cari satu solusi, lalu saring yang memenuhi syarat."], "olB-identitas": ["Identitas aljabar mengubah hitungan berat menjadi hitungan ringan.", "Kenali polanya (selisih kuadrat, kuadrat sempurna), ganti, lalu hitung."], "olB-amgm": ["Rata-rata aritmetika tidak pernah lebih kecil dari rata-rata geometri, dan sama saat semua suku sama.", "Pilih ketaksamaan yang cocok, hitung batasnya, cek kapan kesamaan terjadi."], "olB-fungsional": ["Fungsi tidak diketahui ditemukan dengan memasukkan nilai khusus.", "Coba x atau y bernilai 0 atau 1, temukan pola, lalu buktikan cocok."], "olC-titik": ["Garis berat, tinggi, dan bagi bertemu di satu titik dengan perbandingan tetap.", "Gambar segitiganya, kenali garisnya, lalu pakai perbandingannya."], "olC-ceva": ["Ceva menguji tiga garis bertemu di satu titik; Menelaus menguji tiga titik segaris.", "Kalikan tiga perbandingan sisi berurutan; hasilnya harus 1."], "olC-koordinat": ["Dengan koordinat, masalah gambar berubah menjadi hitungan aljabar.", "Tulis koordinat tiap titik, lalu pakai rumus jarak, transformasi, atau tali sepatu."], "olD-merpati": ["Kalau benda lebih banyak dari kotak, pasti ada kotak berisi lebih dari satu.", "Tentukan apa kotaknya dan apa bendanya, lalu bandingkan banyaknya."], "olD-inklusi": ["Menjumlah himpunan yang beririsan membuat sebagian terhitung dua kali.", "Jumlahkan tunggal, kurangi pasangan, tambahkan tripel."], "olD-rekurensi": ["Soal besar disusun dari jawaban soal yang lebih kecil.", "Hitung kasus kecil, temukan hubungan antar suku, lalu lanjutkan."], "olE-kompleks": ["Bilangan i memenuhi i² = −1; bagian nyata dan imajiner diolah terpisah.", "Operasikan seperti aljabar; untuk membagi, kalikan dengan sekawan."], "olE-polar": ["Dalam bentuk polar, perkalian berarti panjang dikali dan sudut dijumlahkan.", "Cari modulus dan argumen, pakai De Moivre, lalu ubah kembali bila diminta."], "trik-porogapit": ["Porogapit membagi sedikit demi sedikit dari nilai tempat terbesar.", "Bagi, kali balik, kurangi, turunkan angka berikutnya."], "trik-perkalian": ["Perkalian besar dipecah menurut nilai tempat, lalu hasilnya dijumlahkan.", "Kalikan per angka, catat simpanan, geser sesuai nilai tempat."], "trik-negatif": ["Tanda negatif berarti berbalik arah; dua kali berbalik kembali ke semula.", "Tentukan tanda dulu, lalu hitung angkanya."], "trik-desimal": ["Desimal adalah pecahan persepuluh, sehingga koma bisa diatur di akhir.", "Hitung tanpa koma, lalu letakkan koma sesuai banyak angka di belakang koma."], "trik-mental": ["Bilangan sulit bisa diganti bilangan bulat terdekat lalu dikoreksi.", "Bulatkan, hitung, kemudian betulkan selisihnya."], "trik-faktorial": ["Faktorial besar memuat faktorial kecil, sehingga bisa saling coret.", "Uraikan yang besar sampai sama, coret, lalu selesaikan."], "trik-pecahan-akar": ["Menyederhanakan berarti menulis nilai yang sama dengan angka sekecil mungkin.", "Cari faktor bersama atau faktor kuadrat, keluarkan berulang sampai tidak bisa lagi."]};
  const gen0 = KC.generate;
  KC.generate = function (id) {
    const q = gen0.apply(this, arguments);
    if (q && q.steps && /^sd\d/.test(id)) { if (String(q.steps[0]).indexOf('Idenya: ') !== 0) q.steps = ['Idenya: ' + q.steps[0]].concat(q.steps.slice(1)); }
    else if (q && K[id] && q.steps && String(q.steps[0]).indexOf('Idenya: ') !== 0) q.steps = ['Idenya: ' + K[id][0], 'Caranya: ' + K[id][1]].concat(q.steps);
    return q;
  };
})();
/* pembahasan limit yang berhenti di bentuk antara (mis. 6/2) ditutup dengan hasilnya */
(function () {
  const KC = globalThis.KC, asal = KC.generate;
  const rapi = (s) => String(s).replace(/\\left|\\right|\\[,;!: ]|[\s$]/g, '').replace(/[.]+$/, '');
  KC.generate = function (id) {
    const q = asal.apply(this, arguments);
    const o = q && /^lim-/.test(id) && q.options.find((x) => x.ok);
    if (o && o.tex != null && o.why) {
      const a = rapi(o.tex), disebut = (o.why.match(/\$[^$]+\$/g) || []).map(rapi).some((m) => m === a || ['=', '\\to', '\\approx'].some((t) => m.endsWith(t + a)));
      if (!disebut) o.why += ' Jadi hasilnya $' + o.tex + '$.';
    }
    return q;
  };
})();
/* teks "Idenya/Caranya" berlaku per topik; jenis soal yang berbeda di dalam topik itu diberi teksnya sendiri */
(function () {
  const KC = globalThis.KC, asal = KC.generate;
  const LAIN = {
    'smp8-pythagoras': [[/sudut (keliling|pusat)|\\angle|busur|juring/i, 'Sudut, busur, dan juring lingkaran saling sebanding: semuanya ditentukan oleh besar sudut pusatnya.', 'Kenali hubungan sudutnya atau hitung bagian lingkarannya (sudut pusat dibagi 360°).']],
    'smp8-statpeluang': [[/Jangkauan|Kuartil|Median/, 'Statistik sebaran menunjukkan seberapa menyebar data dan di mana bagian-bagiannya berada.', 'Urutkan data dulu, lalu cari nilai terkecil, terbesar, atau median tiap kelompok.']],
    'sma10-statkel': [[/Varians|Simpangan baku/, 'Varians dan simpangan baku mengukur seberapa jauh data menyebar dari rata-ratanya.', 'Hitung rata-rata, kuadratkan tiap selisih terhadapnya, rata-ratakan, lalu akarkan bila diminta simpangan baku.']],
    'sma10-fungsi': [[/Domain|Daerah hasil/, 'Domain adalah masukan yang boleh dipakai; daerah hasil adalah semua keluaran yang mungkin.', 'Buang masukan yang membuat penyebut nol atau isi akar negatif; untuk daerah hasil cari nilai terkecil dan terbesarnya.']],
    'sma10-real': [
      [/irasional|bilangan bulat yang terletak/i, 'Bilangan irasional tidak bisa ditulis sebagai pecahan, misalnya akar dari bilangan yang bukan kuadrat sempurna.', 'Sederhanakan akarnya atau apit di antara dua bilangan kuadrat.'],
      [/menunjukkan sifat/i, 'Sifat operasi (komutatif, asosiatif, distributif, dan lainnya) dikenali dari apa yang berubah antara kedua ruas.', 'Bandingkan ruas kiri dan kanan: urutan, pengelompokan, atau penyebaran perkalian.'],
    ],
    'sma11-barisan': [
      [/aritmetika|disisipkan/i, 'Barisan aritmetika punya beda (selisih) yang tetap antar suku.', 'Tentukan suku pertama dan bedanya, lalu pakai rumus suku atau jumlah.'],
      [/majemuk/i, 'Bunga majemuk adalah barisan geometri: tiap tahun modal dikali faktor yang sama.', 'Kalikan modal dengan (1 + bunga) sebanyak jumlah tahunnya.'],
    ],
    'sma11-logika': [[/Ingkaran|Konvers|Invers|Kontraposisi|tabel kebenaran/i, 'Pernyataan logika dinilai dari nilai kebenaran; implikasi punya bentuk turunan yang berbeda-beda.', 'Tulis simbolnya, lalu terapkan aturan ingkaran, pembalikan implikasi, atau tabel kebenaran.']],
    'sma11-kalkulus': [[/\\lim/, 'Limit menanyakan nilai yang didekati fungsi, meski di titik itu sendiri bisa tak terdefinisi.', 'Substitusi dulu; kalau 0/0, faktorkan atau sederhanakan lalu substitusi lagi.']],
    'sma12-kalkulus': [[/\\lim/, 'Limit trigonometri bertumpu pada satu fakta: sin u / u mendekati 1 saat u mendekati 0.', 'Bentuk pembilang dan penyebut agar muncul sin u / u, lalu ambil limitnya.']],
    'sma12-bayes': [[/Tipe I|sampel|signifikansi/i, 'Uji hipotesis menilai dugaan tentang populasi lewat data sampel, dengan risiko salah yang dibatasi.', 'Kenali hipotesis, populasi, sampel, dan jenis galat yang mungkin sebelum memutuskan.']],
    'sma12-inferensial': [[/H_0|Hasil uji|nilai kritis/, 'Uji hipotesis menanyakan: seandainya H0 benar, apakah hasil sampel ini terlalu aneh?', 'Hitung statistik ujinya, bandingkan dengan nilai kritis (satu atau dua arah), lalu putuskan.']],
    'olD-rekurensi': [[/graf|turnamen|berderajat/i, 'Setiap sisi graf (atau pertandingan) dihitung dua kali bila derajat semua titik dijumlahkan.', 'Jumlahkan derajat atau pasangan, lalu bagi dua untuk mendapat banyak sisi.']],
  };
  KC.generate = function (id) {
    const q = asal.apply(this, arguments);
    const aturan = q && LAIN[id] && LAIN[id].find((x) => x[0].test(q.stem));
    if (aturan && q.steps) q.steps = ['Idenya: ' + aturan[1], 'Caranya: ' + aturan[2]].concat(q.steps.filter((x) => !/^(Idenya|Caranya): /.test(x)));
    return q;
  };
})();
/* rumus TeX yang tercecer di kalimat biasa dibungkus $...$ agar tampil rapi */
(function () {
  const KC = globalThis.KC, asal = KC.generate;
  const TEX = /-?[\dx=]*\\(?:frac(?:\{(?:[^{}]|\{[^{}]*\})*\}){1,2}\d*|[lg]e\s?-?(?:\d*\\frac(?:\{[^{}]*\}){2}|\d+)|(?:sin|cos|tan)\d?\\alpha|cdot\d*)/g;
  KC.generate = function () {
    const q = asal.apply(this, arguments);
    if (q && q.steps) q.steps = q.steps.map((s) => String(s).split(/(\$\$?[^$]*\$\$?)/).map((b) => (b.charAt(0) === '$' ? b : b.replace(TEX, (m) => '$' + m + '$'))).join(''));
    return q;
  };
})();
