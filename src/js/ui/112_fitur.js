/* fitur.js: pengingat harian, idemu dulu, cadangan statistik, rekap mingguan. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc, S, store } = U;
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  const rekamLama = U.record;
  U.record = function (p, ok) {
    rekamLama(p, ok);
    const log = (store.log = store.log || {}), d = (log[iso(new Date())] = log[iso(new Date())] || { n: 0, c: 0, g: {} });
    const g = (KC.topicById[p.topic] || {}).group, x = (d.g[g] = d.g[g] || [0, 0]);
    d.n++; x[0]++; if (ok) { d.c++; x[1]++; }
    const per = (d.t = d.t || {}), y = (per[p.topic] = per[p.topic] || [0, 0]); y[0]++; if (ok) y[1]++;
    U.save();
  };
  const resetLama = U.resetStats;
  U.resetStats = () => { store.log = {}; resetLama(); };

  // ---------- pengingat ----------
  const latihanLama = U.viewPractice;
  U.viewPractice = function () {
    latihanLama();
    const n = U.dueCount();
    if (n) $('#view').insertAdjacentHTML('afterbegin', '<div class="card ingat"><span><b>' + n + ' kartu hafalan</b> perlu diulang hari ini.</span><button class="btn sm primary" data-f="tempo">Ulang sekarang</button></div>');
  };

  // ---------- rekap mingguan ----------
  function minggu(mundur) {
    const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * mundur);
    const r = { awal: new Date(d), n: 0, ln: 0, c: 0, g: {}, t: {} };
    for (let i = 0; i < 7; i++) {
      const k = iso(d), l = (store.log || {})[k]; r.n += (store.days || {})[k] || 0;
      if (l) { r.ln += l.n; r.c += l.c; for (const id in l.g) { const x = (r.g[id] = r.g[id] || [0, 0]); x[0] += l.g[id][0]; x[1] += l.g[id][1]; }
        for (const id in obj(l.t)) { const a = l.t[id]; if (!Array.isArray(a) || !(a[0] > 0)) continue; const x = (r.t[id] = r.t[id] || [0, 0]); x[0] += angka(a[0]); x[1] += angka(a[1]); } }
      d.setDate(d.getDate() + 1);
    }
    return r;
  }
  // per topik: minimal 3 jawaban supaya persennya tidak menipu
  const CUKUP = 3, LEMAH = 60;
  function topikHTML(ini, lalu) {
    const pct = (x) => Math.round((100 * x[1]) / x[0]);
    const data = Object.keys(ini.t).filter((id) => KC.topicById[id] && ini.t[id][0] >= CUKUP).map((id) => {
      const a = pct(ini.t[id]), dulu = lalu.t[id];
      return { id, a, beda: dulu && dulu[0] >= CUKUP ? a - pct(dulu) : null };
    });
    if (!data.length) return '';
    const nama = (x) => esc(KC.topicById[x.id].title);
    const naik = data.filter((x) => x.beda > 0).sort((p, q) => q.beda - p.beda).slice(0, 3);
    const turun = data.filter((x) => x.beda < 0).sort((p, q) => p.beda - q.beda).slice(0, 3);
    const ulang = data.filter((x) => x.a < LEMAH || x.beda <= -20).sort((p, q) => p.a - q.a).slice(0, 4);
    const baris = (list, kata, kelas) => list.map((x) => '<li class="' + kelas + '"><span>' + nama(x) + '</span><em>' + x.a + '% ' + kata + ' ' + Math.abs(x.beda) + '</em></li>').join('');
    let h = '<div class="rk-topik"><h3>Topik minggu ini</h3>';
    if (naik.length || turun.length) h += '<ul>' + baris(naik, '▲ naik', 'naik') + baris(turun, '▼ turun', 'turun') + '</ul>';
    h += ulang.length ? '<p class="cap">Perlu diulang (ketuk untuk latihan):</p><div class="rk-ulang">' + ulang.map((x) => '<button class="btn sm" data-act="practice-topic" data-id="' + x.id + '">' + nama(x) + ' · ' + x.a + '%</button>').join('') + '</div><button class="btn primary rk-semua" data-u="mulai" data-ids="' + ulang.map((x) => x.id).join(' ') + '">Latih semua (' + 3 * ulang.length + ' soal)</button>' : '<p class="cap">Tidak ada topik yang perlu diulang minggu ini. 👍</p>';
    return h + '</div>';
  }
  function rekapHTML() {
    const w = [7, 6, 5, 4, 3, 2, 1, 0].map(minggu), max = Math.max(1, ...w.map((x) => x.n)), pct = (x) => Math.round((100 * x[1]) / x[0]);
    let h = '<div class="card sec"><h2 style="font-size:17px;margin-bottom:8px">Rekap mingguan</h2><div class="wk">' +
      w.map((x, i) => '<div><b>' + x.n + '</b><i style="height:' + Math.round((90 * x.n) / max) + 'px"></i>' + (i === 7 ? 'ini' : x.awal.getDate() + '/' + (x.awal.getMonth() + 1)) + '<div>' + (x.ln ? Math.round((100 * x.c) / x.ln) + '%' : '–') + '</div></div>').join('') +
      '</div><p class="cap">Angka atas: jumlah soal per minggu (mulai Senin). Angka bawah: akurasi.</p>';
    const ini = w[7], lalu = w[6], baris = Object.keys(ini.g).filter((id) => KC.groupById[id]).map((id) => {
      const a = pct(ini.g[id]), b = lalu.g[id] ? pct(lalu.g[id]) : null;
      return '<div class="bar"><span>' + esc(KC.groupById[id].title) + '</span><i><u style="width:' + a + '%"></u></i><em>' + a + '% ' + (b === null ? '(baru)' : a > b ? '▲ naik ' + (a - b) : a < b ? '▼ turun ' + (b - a) : '= tetap') + '</em></div>';
    });
    return h + (baris.length ? '<h3 style="font-size:14px">Bab minggu ini dibanding minggu lalu</h3>' + baris.join('') : '<p class="cap">Belum ada soal per bab minggu ini. Akurasi mingguan dicatat mulai versi ini.</p>') + topikHTML(ini, lalu) + '</div>';
  }

  // ---------- cadangan ----------
  const angka = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const tgl = /^\d{4}-\d{2}-\d{2}$/;
  const isi = (v, f, cocok) => { const out = {}; for (const k of Object.keys(obj(v))) if (k !== '__proto__' && (!cocok || cocok.test(k))) out[k] = f(v[k]); return out; };
  // hasil Tes Penempatan: jenjang dikenal, topik bisa kosong (fondasi kuat sampai universitas), waktu = kapan tes selesai
  const sahTes = (v) => {
    const r = obj(v);
    if (!/^(sd|smp|sma|univ)$/.test(r.jenjang) || !Number.isFinite(r.soal) || !Number.isFinite(r.waktu) || r.waktu <= 0) return null;
    return { jenjang: r.jenjang, topik: typeof r.topik === 'string' && KC.topicById[r.topik] ? r.topik : null, soal: angka(r.soal), waktu: r.waktu };
  };
  // ---------- pemeriksaan ketat ----------
  // Cadangan yang lolos periksa() dijamin utuh dan bentuknya benar. Yang rusak ditolak seluruhnya, tidak pernah dipulihkan separuh.
  const BATAS_BERKAS = 3 * 1024 * 1024, BATAS_ISI = 5000;
  const polos = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const bulat = (v, maks = 1e9) => Number.isInteger(v) && v >= 0 && v <= maks;
  const kunciSah = /^[\w.|:-]{1,80}$/;
  const tglNyata = (s) => {
    if (typeof s !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  };
  // sidik 53-bit untuk mendeteksi berkas yang berubah atau rusak (bukan pengaman dari orang yang sengaja mengubahnya)
  function sidik(s) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  const BAGIAN = ['topics', 'total', 'best', 'days', 'cards', 'log', 'akhir', 'capai', 'ujian', 'salah', 'mulaiTarget', 'target', 'jadwal', 'tes'];
  function periksa(teks) {
    const gagal = (...alasan) => ({ ok: false, alasan });
    if (typeof teks !== 'string' || !teks.trim()) return gagal('Tidak ada isi untuk diperiksa.');
    if (teks.length > BATAS_BERKAS) return gagal('Ukurannya melebihi 3 MB. Cadangan MathKing jauh lebih kecil dari itu.');
    let x; try { x = JSON.parse(teks); } catch (e) { return gagal('Isinya bukan JSON yang utuh. Kemungkinan berkas terpotong atau rusak.'); }
    if (!polos(x) || x.app !== 'kalkulus-tanpa-batas') return gagal('Ini bukan cadangan MathKing.');
    if (x.versi !== 1) return gagal(Number.isFinite(x.versi) && x.versi > 1 ? 'Cadangan ini dibuat oleh versi MathKing yang lebih baru. Perbarui aplikasinya dulu.' : 'Versi cadangan tidak dikenal.');
    if (!polos(x.data)) return gagal('Bagian data tidak ada atau bentuknya salah.');
    if (x.cek !== undefined && x.cek !== sidik(JSON.stringify(x.data))) return gagal('Sidik pemeriksa tidak cocok: isi berkas berubah atau rusak sejak dibuat.');
    const d = x.data, masalah = [], cat = { kurang: 0, asing: 0, bagian: 0, ujian: 0, waktu: 0 };
    // waktu pembuatan hanya keterangan: yang tidak wajar diabaikan, bukan alasan menolak
    const dibuat = Number.isFinite(x.dibuat) && x.dibuat > 1.5e12 && x.dibuat < Date.now() + 2 * 864e5 ? x.dibuat : null;
    if (x.dibuat !== undefined && dibuat === null) cat.waktu = 1;
    let banyak = 0;
    const salah = (jalur, apa) => { banyak++; if (masalah.length < 4) masalah.push(jalur + ': ' + apa); };
    const peta = (nama, wajib, cek) => {
      const v = d[nama];
      if (v === undefined) { if (wajib) salah(nama, 'tidak ada'); return; }
      if (!polos(v)) return salah(nama, 'bukan objek');
      const ks = Object.keys(v);
      if (ks.length > BATAS_ISI) return salah(nama, 'terlalu banyak isi');
      for (const k of ks) { if (k === '__proto__') salah(nama, 'memuat kunci terlarang'); else cek(k, v[k], nama + '.' + k); }
    };
    const pasangan = (v) => Array.isArray(v) && v.length === 2 && bulat(v[0]) && bulat(v[1]);
    peta('topics', true, (k, v, j) => {
      if (!kunciSah.test(k)) return salah(j, 'nama topik tidak sah');
      if (!polos(v) || !bulat(v.n) || !bulat(v.c)) return salah(j, 'jumlah soal tidak sah');
      if (v.c > v.n) cat.kurang++;
      if (v.lv !== undefined && ![1, 2, 3].includes(v.lv)) salah(j, 'level tidak sah');
      if (v.run !== undefined && !(Number.isInteger(v.run) && Math.abs(v.run) <= 1e6)) salah(j, 'deret tidak sah');
    });
    const t = d.total;
    if (!polos(t) || !bulat(t.n) || !bulat(t.c)) salah('total', 'jumlah soal tidak sah'); else if (t.c > t.n) cat.kurang++;
    if (d.best !== undefined && (!polos(d.best) || [d.best.streak, d.best.marathon].some((v) => v !== undefined && !bulat(v)))) salah('best', 'rekor tidak sah');
    peta('days', false, (k, v, j) => { if (!tglNyata(k) || !bulat(v, 1e5)) salah(j, 'tanggal atau jumlah tidak sah'); });
    peta('cards', false, (k, v, j) => {
      if (!kunciSah.test(k) || !polos(v)) return salah(j, 'kartu tidak sah');
      if ([v.n, v.box, v.salah].some((a) => a !== undefined && !bulat(a, 1e6)) || (v.due !== undefined && !tglNyata(v.due))) salah(j, 'isi kartu tidak sah');
    });
    peta('log', false, (k, v, j) => {
      if (!tglNyata(k) || !polos(v) || !bulat(v.n) || !bulat(v.c)) return salah(j, 'catatan harian tidak sah');
      for (const f of ['g', 't']) if (v[f] !== undefined && (!polos(v[f]) || !Object.values(v[f]).every(pasangan))) salah(j + '.' + f, 'rincian tidak sah');
    });
    peta('akhir', false, (k, v, j) => { if (!kunciSah.test(k) || typeof v !== 'string' || v.length > 64) salah(j, 'riwayat tidak sah'); });
    peta('capai', false, (k, v, j) => { if (!tglNyata(k) || v !== 1) salah(j, 'tanda capaian tidak sah'); });
    peta('ujian', false, (k, v, j) => {
      if (!/^\d{1,16}$/.test(k) || !polos(v) || typeof v.b !== 'string' || typeof v.j !== 'string' || !bulat(v.n) || v.n < 1 || !bulat(v.ok) || v.ok > v.n || (v.t !== undefined && !(Number.isFinite(v.t) && v.t >= 0))) salah(j, 'riwayat ujian tidak sah');
    });
    if (d.ujian && polos(d.ujian) && Object.keys(d.ujian).length > 60) cat.ujian = Object.keys(d.ujian).length - 60;
    peta('salah', false, (k, v, j) => {
      if (!polos(v) || typeof v.t !== 'string' || ![1, 2, 3].includes(v.l)) return salah(j, 'catatan salah tidak sah');
      if (!KC.topicById[v.t]) { cat.asing++; return; }
      if ([v.salah, v.benar].some((a) => a !== undefined && !bulat(a, 1e6)) || (v.waktu !== undefined && !(Number.isFinite(v.waktu) && v.waktu >= 0))) return salah(j, 'hitungan tidak sah');
      for (const [f, maks] of [['b', 200], ['s', 600], ['k', 600]]) if (v[f] !== undefined && (typeof v[f] !== 'string' || v[f].length > maks)) salah(j + '.' + f, 'teks tidak sah');
    });
    if (d.mulaiTarget !== undefined && !tglNyata(d.mulaiTarget)) salah('mulaiTarget', 'tanggal tidak sah');
    if (d.target !== undefined && !U.PILIHAN_TARGET.includes(d.target)) salah('target', 'pilihan tidak dikenal');
    if (d.jadwal !== undefined) {
      if (!polos(d.jadwal)) salah('jadwal', 'bukan objek');
      else for (const [mk, m] of Object.entries(d.jadwal)) {
        if (!/^(univ|diskrit)$/.test(mk)) { cat.asing++; continue; }
        if (!polos(m)) { salah('jadwal.' + mk, 'bukan objek'); continue; }
        for (const [nama, tg] of Object.entries(m)) { if (!/^(UTS|UAS)$/.test(nama)) cat.asing++; else if (!tglNyata(tg)) salah('jadwal.' + mk + '.' + nama, 'tanggal tidak sah'); }
      }
    }
    if (d.tes !== undefined && d.tes !== null && !sahTes(d.tes)) salah('tes', 'hasil tes tidak sah');
    cat.bagian = Object.keys(d).filter((k) => !BAGIAN.includes(k)).length;
    if (banyak) return gagal(...masalah, banyak > masalah.length ? '(dan ' + (banyak - masalah.length) + ' masalah lain)' : null);
    const catatan = [];
    if (cat.kurang) catatan.push(cat.kurang + ' hitungan benar yang melebihi jumlah dikerjakan disamakan');
    if (cat.asing) catatan.push(cat.asing + ' isian yang tidak dikenal dilewati');
    if (cat.bagian) catatan.push(cat.bagian + ' bagian asing diabaikan');
    if (cat.waktu) catatan.push('waktu pembuatan berkas tidak wajar, diabaikan');
    if (cat.ujian) catatan.push('hanya 60 riwayat ujian terbaru yang dipakai');
    const h = bersihkan(d);
    return { ok: true, h, ringkas: ringkas(h), catatan, bersidik: x.cek !== undefined, dibuat };
  }
  // bentuk akhir yang akan disimpan; murni, tidak menyentuh store
  function bersihkan(d) {
    const t = obj(d.total), b = obj(d.best), h = {};
    h.topics = isi(d.topics, (v) => ({ n: angka(obj(v).n), c: Math.min(angka(obj(v).n), angka(obj(v).c)), lv: [1, 2, 3].includes(obj(v).lv) ? v.lv : 1, run: Number.isFinite(obj(v).run) ? v.run : 0 }));
    h.total = { n: angka(t.n), c: Math.min(angka(t.n), angka(t.c)) };
    h.best = { streak: angka(b.streak), marathon: angka(b.marathon) };
    h.days = isi(d.days, angka, tgl);
    h.cards = isi(d.cards, (v) => { const r = obj(v), o = { ok: r.ok ? 1 : 0, n: angka(r.n) }; if (tgl.test(r.due)) { o.due = r.due; o.box = Math.min(5, angka(r.box)); } if (r.salah) o.salah = angka(r.salah); return o; });
    h.log = isi(d.log, (v) => ({ n: angka(obj(v).n), c: angka(obj(v).c), g: isi(obj(v).g, (a) => [angka(Array.isArray(a) && a[0]), angka(Array.isArray(a) && a[1])]), t: isi(obj(v).t, (a) => [angka(Array.isArray(a) && a[0]), angka(Array.isArray(a) && a[1])]) }), tgl);
    h.akhir = isi(d.akhir, (v) => String(v).replace(/[^01]/g, '').slice(-10));
    h.capai = isi(d.capai, () => 1, tgl);
    h.ujian = {};
    for (const [k, v] of Object.entries(obj(d.ujian)).slice(-60)) { const r = obj(v); if (/^\d+$/.test(k) && typeof r.b === 'string' && typeof r.j === 'string' && r.n > 0 && angka(r.ok) === r.ok && r.ok <= r.n) h.ujian[k] = { b: r.b.slice(0, 80), j: r.j.slice(0, 120), n: r.n, ok: r.ok, t: angka(r.t) }; }
    h.mulaiTarget = tgl.test(d.mulaiTarget) ? d.mulaiTarget : null;
    h.target = U.PILIHAN_TARGET.includes(d.target) ? d.target : null;
    h.tes = sahTes(d.tes); // cadangan tanpa tes tidak menghapus yang ada
    // jadwal kosong di cadangan berarti "tidak ada jadwal yang dicatat", bukan perintah menghapus jadwal yang ada
    const jd = isi(d.jadwal, (m) => isi(m, String, /^(UTS|UAS)$/), /^(univ|diskrit)$/);
    h.jadwal = Object.values(jd).some((m) => Object.keys(m).length) ? jd : null;
    h.salah = {};
    for (const v of Object.values(obj(d.salah))) {
      const r = obj(v); if (!KC.topicById[r.t] || ![1, 2, 3].includes(r.l)) continue;
      const e = { t: r.t, l: r.l, salah: angka(r.salah), benar: Math.min(1, angka(r.benar)), waktu: angka(r.waktu) };
      for (const [k, maks] of [['b', 200], ['s', 600], ['k', 600]]) if (typeof r[k] === 'string' && r[k].length <= maks) e[k] = r[k];
      h.salah[r.t + '|' + r.l] = e;
    }
    return h;
  }
  const NAMA_MK = { univ: 'Kalkulus', diskrit: 'Matematika Diskrit' };
  // angka-angka yang ditampilkan di pratinjau impor; h bentuknya sama dengan hasil bersihkan()
  function ringkas(h) {
    const jadwal = [];
    for (const mk of Object.keys(NAMA_MK)) for (const nama of ['UTS', 'UAS']) { const v = obj(obj(h.jadwal)[mk])[nama]; if (tglNyata(v)) jadwal.push({ mk: NAMA_MK[mk], nama, tgl: v }); }
    const hari = Object.keys(h.days).filter((k) => h.days[k] > 0).sort();
    return { terakhir: hari.length ? hari[hari.length - 1] : null, soal: h.total.n, benar: h.total.c, topik: Object.values(h.topics).filter((v) => v.n > 0).length, hari: Object.values(h.days).filter((v) => v > 0).length, streak: h.best.streak, kartu: Object.keys(h.cards || {}).length, salah: Object.keys(h.salah || {}).length, ujian: Object.keys(h.ujian || {}).length, jadwal, tes: h.tes || null };
  }
  const sekarang = () => ringkas({ topics: store.topics, total: store.total, best: store.best, days: store.days, cards: store.cards, salah: store.salah, ujian: store.ujian, jadwal: store.prefs.jadwal, tes: store.prefs.tes });
  // terapkan dengan jaminan semua-atau-tidak-sama-sekali: kalau ada yang gagal, isi lama dikembalikan
  function terapkan(h) {
    const foto = JSON.stringify(store);
    try {
      store.topics = h.topics; store.total = h.total; store.best = h.best; store.days = h.days; store.cards = h.cards; store.log = h.log;
      store.akhir = h.akhir; store.capai = h.capai; store.ujian = h.ujian; store.salah = h.salah;
      store.mulaiTarget = h.mulaiTarget || U.dayKey();
      if (h.target) store.prefs.target = h.target;
      if (h.tes) store.prefs.tes = h.tes;
      if (h.jadwal) store.prefs.jadwal = h.jadwal;
      store.cadang = { n: store.total.n }; // isinya sedang dipegang pengguna
      U.save(true); return true;
    } catch (e) {
      for (const k of Object.keys(store)) delete store[k];
      Object.assign(store, JSON.parse(foto));
      try { U.save(true); } catch (e2) { /* abaikan */ }
      return false;
    }
  }
  const cadangan = () => {
    const data = { topics: store.topics, total: store.total, best: store.best, days: store.days, cards: store.cards || {}, log: store.log || {}, salah: store.salah || {}, akhir: store.akhir || {}, ujian: store.ujian || {}, capai: store.capai || {}, mulaiTarget: store.mulaiTarget, target: U.target(), jadwal: store.prefs.jadwal || {}, tes: store.prefs.tes || null };
    return JSON.stringify({ app: 'kalkulus-tanpa-batas', versi: 1, cek: sidik(JSON.stringify(data)), dibuat: Date.now(), data });
  };
  // dicatat hanya bila teksnya benar-benar masuk papan klip
  function tandaiCadang(n) {
    store.cadang = { n }; U.save();
    const x = $('#view .cadang-ingat'); if (x) x.remove();
  }
  U.salinCadangan = () => {
    const el = $('#cad'), n = store.total.n; el.value = cadangan(); el.select();
    const gagal = () => { el.scrollIntoView({ block: 'center' }); U.toast('Teks sudah dipilih. Salin secara manual.'); };
    try { navigator.clipboard.writeText(el.value).then(() => { tandaiCadang(n); U.toast('Cadangan disalin'); }, gagal); } catch (err) { gagal(); }
  };
  document.addEventListener('copy', (e) => {
    const el = e.target;
    if (el && el.id === 'cad' && el.selectionStart === 0 && el.selectionEnd === el.value.length && el.value.startsWith('{"app":"kalkulus-tanpa-batas"')) tandaiCadang(store.total.n);
  });
  U.cad = { buat: cadangan, periksa, terapkan, ringkas, sekarang, tandai: tandaiCadang };
  const statLama = U.viewStats;
  U.viewStats = function () {
    statLama();
    const root = $('#view'), pertama = root.querySelector('.sec');
    if (pertama) pertama.insertAdjacentHTML('beforebegin', rekapHTML());
    root.insertAdjacentHTML('beforeend', '<div class="card sec"><h2 style="font-size:17px;margin-bottom:6px">Cadangan data</h2><p class="cap">Unduh berkas .json atau salin teksnya, lalu simpan di tempat aman. Di perangkat lain, impor berkas itu atau tempel teksnya di kotak ini. Sebelum data diganti, kamu akan melihat isinya dulu.</p><textarea id="cad" class="idea" rows="3" aria-label="Teks cadangan" placeholder="Atau tempel teks cadangan di sini"></textarea><div class="actions"><button class="btn sm primary" data-f="unduh">Unduh .json</button><button class="btn sm" data-f="impor">Impor .json</button><button class="btn sm" data-f="salin">Salin teks</button><button class="btn sm" data-f="pulih">Pulihkan dari teks</button><input type="file" id="cadFile" accept=".json,application/json" hidden aria-label="Berkas cadangan .json"></div></div></div>');
  };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-f]'); if (!t) return;
    const a = t.dataset.f;
    if (a === 'tempo') { U.bukaTempo(); const tab = $('#tabs a[data-view="hafalan"]'); tab.click(); }
    else if (a === 'salin') U.salinCadangan();
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'idea') S.idea = e.target.value; });
})();

;
/* ---------- "Aku belum paham langkah ini": penjelasan setara SD per baris ---------- */
(function () {
  const KC = globalThis.KC, U = KC.ui;
  const rb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const kr = (n) => n < 0 ? '(' + n + ')' : String(n);

  // ---- hitungan angka bulat yang ada di baris itu, diuraikan dengan cara SD ----
  function kali(a, b) {
    const x = Math.abs(a), y = Math.abs(b), c = x * y;
    let t = '**Kali** $' + kr(a) + '\\times' + kr(b) + '$: ';
    if (x === 0 || y === 0) return t + 'apa pun dikali 0 hasilnya 0.';
    const kecil = Math.min(x, y), besar = Math.max(x, y);
    if (kecil === 1) t += 'dikali 1 artinya tetap, jadi angkanya $' + besar + '$.';
    else if (kecil <= 6 && besar <= 100) t += 'artinya ' + besar + ' dijumlahkan ' + kecil + ' kali: $' + Array(kecil).fill(besar).join('+') + '=' + c + '$.';
    else if (besar > 9 && kecil > 1) { const s = besar % 10, p = besar - s; t += s ? 'pecah ' + besar + ' jadi $' + p + '+' + s + '$. Lalu $' + p + '\\times' + kecil + '=' + p * kecil + '$ dan $' + s + '\\times' + kecil + '=' + s * kecil + '$, dijumlahkan $' + c + '$.' : 'hitung $' + besar / 10 + '\\times' + kecil + '=' + (besar / 10) * kecil + '$, lalu tempel satu nol: $' + c + '$.'; }
    else t += 'ingat tabel perkalian: $' + x + '\\times' + y + '=' + c + '$.';
    if (a < 0 && b < 0) t += ' Minus dikali minus jadi **plus**: $' + c + '$.';
    else if (a < 0 || b < 0) t += ' Salah satunya minus, jadi hasilnya **minus**: $-' + c + '$.';
    return t;
  }
  function tambah(a, op, b) {
    const d = op === '-' ? -b : b, c = a + d;
    const t = '**' + (op === '-' ? 'Kurang' : 'Tambah') + '** $' + a + op + kr(b) + '$: ';
    if (d === 0) return t + 'ditambah atau dikurangi 0, angkanya tetap.';
    if (a >= 0 && d > 0) return t + 'punya ' + a + ' kelereng, dapat ' + d + ' lagi, jadi $' + c + '$.';
    if (a >= 0 && c >= 0) return t + 'punya ' + a + ' kelereng, diambil ' + -d + ', sisa $' + c + '$.';
    return t + 'bayangkan garis bilangan. Mulai di $' + a + '$, lalu melangkah ' + Math.abs(d) + ' kali ke ' + (d > 0 ? '**kanan**' : '**kiri**') + '. Kamu berhenti di $' + c + '$.' + (op === '-' && b < 0 ? ' (Mengurangi bilangan minus sama dengan menambah.)' : '');
  }
  function bagi(a, b) {
    if (!b) return null;
    const x = Math.abs(a), y = Math.abs(b), neg = (a < 0) !== (b < 0) && a !== 0;
    let t = '**Bagi** $' + a + ':' + kr(b) + '$: ';
    if (x % y === 0) t += 'cari angka yang kalau dikali ' + y + ' hasilnya ' + x + '. Jawabnya $' + x / y + '$, karena $' + y + '\\times' + x / y + '=' + x + '$.';
    else { let g = x, h = y; while (h) [g, h] = [h, g % h]; t += 'tidak habis, jadi dibiarkan sebagai pecahan' + (g > 1 ? '. Atas dan bawah sama-sama bisa dibagi ' + g + ': $\\frac{' + x / g + '}{' + y / g + '}$.' : ' $\\frac{' + x + '}{' + y + '}$.'); }
    return neg ? t + ' Tandanya minus karena cuma satu yang minus.' : t;
  }
  function pangkat(a, n) {
    if (n < 2 || n > 6 || Math.abs(a) > 100) return null;
    return '**Pangkat** $' + kr(a) + '^{' + n + '}$: angka ' + a + ' dikalikan dirinya sebanyak ' + n + ' kali (bukan ' + a + ' kali ' + n + '): $' + Array(n).fill(kr(a)).join('\\times') + '=' + rb(Math.pow(a, n)) + '$.';
  }
  function akar(n) {
    const s = Math.sqrt(n);
    return Number.isInteger(s) ? '**Akar** $\\sqrt{' + n + '}$: cari angka yang dikali dirinya sendiri jadi ' + n + '. Jawabnya $' + s + '$, karena $' + s + '\\times' + s + '=' + n + '$.'
      : '**Akar** $\\sqrt{' + n + '}$: tidak ada bilangan bulat yang dikali dirinya pas ' + n + '. Nilainya di antara ' + Math.floor(s) + ' dan ' + Math.ceil(s) + ', jadi ditulis tetap sebagai akar.';
  }

  const ANGKA = '(?:\\((-\\d{1,5})\\)|(-?\\d{1,5}))';
  const batasKiri = '(^|[=$(\\[{,:;+\\-]\\s*|\\s)', batasKanan = '(?=\\s*(?:$|[=$)\\]};:+\\-<>]|\\.(?!\\d)|,(?!\\d)|\\\\(?:approx|quad|Rightarrow|le|ge)|\\s[a-z]))';
  function hitungan(tex) {
    const s = String(tex).replace(/(determinan|matriks|ordo)(\s*)\$\d\\times\d\$/gi, '$1').replace(/\\left|\\right|\\displaystyle|\\[,;!]/g, '').replace(/\\cdot/g, '\\times'), out = [];
    const tambahkan = (v) => { if (v && !out.includes(v) && out.length < 3) out.push(v); };
    let m;
    const rk = new RegExp('(^|[^\\d.^}\\\\a-z])' + ANGKA + '\\s*\\\\times\\s*' + ANGKA + '(?![\\d^!a-z(]|\\{,\\}|\\.\\d)', 'g');
    while ((m = rk.exec(s))) tambahkan(kali(+(m[2] || m[3]), +(m[4] || m[5])));
    const rf = /\\[dt]?frac\{(-?\d{1,6})\}\{(-?\d{1,5})\}/g;
    while ((m = rf.exec(s))) tambahkan(bagi(+m[1], +m[2]));
    const rp = /(^|[^\d.a-z}\\])(?:\((-\d{1,3})\)|(\d{1,3}))\^\{?(\d)\}?(?!\d)/g;
    while ((m = rp.exec(s))) tambahkan(pangkat(+(m[2] || m[3]), +m[4]));
    const ra = /\\sqrt\{(\d{1,6})\}/g;
    while ((m = ra.exec(s))) tambahkan(akar(+m[1]));
    const rt = new RegExp('(^|[=$({\\[,:;]\\s*)(-?\\d{1,6})\\s*([+\\-])\\s*' + ANGKA + batasKanan, 'g');
    while ((m = rt.exec(s))) tambahkan(tambah(+m[2], m[3], +(m[4] || m[5])));
    return out;
  }

  // ---- arti istilah dan konsep, dengan perumpamaan ----
  const KONSEP = [
    [/ruas|pindahkan|timbangan/, '**Ruas** itu sisi kiri dan kanan tanda $=$. Anggap timbangan: supaya tetap seimbang, apa pun yang kamu lakukan di kiri harus dilakukan juga di kanan.'],
    [/samakan penyebut|penyebutnya/, '**Penyebut** (angka bawah pecahan) menunjukkan satu kue dipotong jadi berapa. Potongan baru bisa dijumlahkan kalau ukurannya sama, makanya penyebutnya disamakan.'],
    [/faktorkan|difaktorkan|pemfaktoran/, '**Memfaktorkan** = menulis ulang sebagai perkalian, seperti $12=3\\times4$. Gunanya supaya bagian yang sama bisa dicoret.'],
    [/coret|sederhanakan/, '**Mencoret / menyederhanakan** = membagi atas dan bawah dengan angka yang sama. Nilainya tidak berubah, contohnya $\\frac{2}{4}=\\frac{1}{2}$ (setengah kue tetap setengah kue).'],
    [/\bfpb\b|\\text\{fpb\}/, '**FPB** = angka terbesar yang bisa membagi habis dua bilangan. Contoh: FPB 12 dan 18 adalah 6.'],
    [/\bkpk\b|\\text\{kpk\}/, '**KPK** = kelipatan terkecil yang dimiliki bersama. Contoh: kelipatan 4 (4, 8, 12) dan 6 (6, 12), KPK-nya 12.'],
    [/\\bmod|sisa bagi|bersisa|sisanya/, '**Sisa bagi** itu seperti jam: 14 dibagi 12 bersisa 2, jadi pukul 14 sama dengan pukul 2. Yang dicatat cuma sisanya.'],
    [/\\log/, '**Logaritma** bertanya "pangkat berapa?". $\\log_2 8=3$ karena 2 dipangkatkan 3 menghasilkan 8.'],
    [/turunan|diturunkan|f'|y'/, '**Turunan** mengukur secepat apa sesuatu berubah, seperti jarum speedometer. Aturan paling dasar: $x^3$ menjadi $3x^2$ (pangkat turun ke depan, pangkat berkurang 1).'],
    [/\\int|integral/, '**Integral** kebalikan turunan, dan bisa dibayangkan menghitung luas di bawah kurva. $x^2$ menjadi $\\frac{x^3}{3}$ (pangkat naik 1, lalu dibagi pangkat baru).'],
    [/\\lim|limit|mendekati/, '**Limit** bertanya: kalau $x$ makin dekat ke suatu angka (tanpa harus sampai), hasilnya makin dekat ke mana?'],
    [/\\sin|\\cos|\\tan|trigono/, '**sin, cos, tan** adalah perbandingan sisi segitiga siku-siku. sin = depan/miring, cos = samping/miring, tan = depan/samping.'],
    [/pmatrix|determinan|matriks/, '**Matriks** itu tabel angka. Dibaca per **baris** (mendatar) dan **kolom** (tegak).'],
    [/\\vec|vektor/, '**Vektor** itu panah: punya panjang dan arah. Angkanya berarti berapa langkah ke samping lalu berapa langkah ke atas.'],
    [/\\binom|kombinasi|urutan tidak penting/, '**Kombinasi** = memilih tanpa peduli urutan. Memilih Ani lalu Budi sama saja dengan Budi lalu Ani.'],
    [/\d!|n!|faktorial|\)!/, '**Tanda seru** (faktorial) artinya kalikan turun sampai 1: $4!=4\\times3\\times2\\times1=24$.'],
    [/peluang|p\(a|p\(m/, '**Peluang** = banyak kejadian yang diinginkan dibagi banyak semua kejadian. Nilainya selalu dari 0 sampai 1.'],
    [/i\^2|i\^\{2\}|imajiner|kompleks/, '**Bilangan $i$** adalah angka khusus yang kalau dikali dirinya hasilnya $-1$. Jadi setiap ketemu $i^2$, ganti dengan $-1$.'],
    [/\\lfloor/, '$\\lfloor\\ \\rfloor$ artinya **bulatkan ke bawah**: $\\lfloor 7{,}8\\rfloor=7$.'],
    [/\\sum/, '$\\sum$ artinya **jumlahkan semuanya**, dari angka di bawah sampai angka di atas.'],
    [/\|[^|$]{1,30}\||mutlak/, '**Nilai mutlak** $|a|$ = jarak ke nol, jadi tidak pernah minus: $|-3|=3$.'],
    [/\\%|persen|\d%/, '**Persen** artinya "per seratus": $25\\%=\\frac{25}{100}$.'],
    [/rata-rata|mean/, '**Rata-rata** = semua dijumlahkan lalu dibagi banyaknya. Seperti membagi adil.'],
    [/\\sqrt|akarkan/, '**Akar kuadrat** kebalikan dari pangkat 2: $\\sqrt{9}=3$ karena $3\\times3=9$.'],
    [/\^|pangkat|kuadrat/, '**Pangkat** adalah perkalian berulang: $2^3=2\\times2\\times2=8$.'],
    [/\\[dt]?frac|pecahan/, '**Pecahan** $\\frac{a}{b}$ sama artinya dengan $a$ dibagi $b$. Angka atas = berapa potong diambil, angka bawah = dipotong jadi berapa.'],
    [/f\(|fungsi/, '**Fungsi** $f(x)$ itu mesin: masukkan angka $x$, keluar hasil. $f(2)$ artinya ganti semua $x$ dengan 2.'],
    [/(^|[^a-z\\])[0-9]+[xyn](?![a-z])|\$[abxyn]\$|=\s*[xyn]\b|\b[xyn]\s*=/, '**Huruf** seperti $x$ atau $n$ cuma kotak kosong untuk angka yang belum atau bisa berganti. $3x$ artinya $3\\times x$.'],
  ];
  const LAMBANG = [
    [/\\Rightarrow|\\Longrightarrow/, '$\\Rightarrow$ = "maka"'], [/\\approx/, '$\\approx$ = "kira-kira sama dengan"'], [/\\pm/, '$\\pm$ = "plus atau minus" (ada dua jawaban)'],
    [/\\ge(?![a-z])/, '$\\ge$ = "lebih dari atau sama dengan"'], [/\\le(?![a-z])/, '$\\le$ = "kurang dari atau sama dengan"'], [/\\cdot/, '$\\cdot$ = tanda kali'],
    [/\\infty/, '$\\infty$ = "tak hingga" (makin besar terus)'], [/\\pi(?![a-z])/, '$\\pi$ = kira-kira 3,14'], [/\\circ/, '$^\\circ$ = derajat (satuan sudut)'],
    [/\\alpha|\\theta|\\beta|\\varphi/, 'huruf Yunani ($\\alpha,\\theta,\\beta$) = nama sebuah sudut'], [/\\cup/, '$\\cup$ = "atau" (digabung)'], [/\\cap/, '$\\cap$ = "dan" (yang dimiliki keduanya)'],
    [/\\Delta/, '$\\Delta$ = "selisih / perubahan"'],
  ];

  function isi(catatan, tex) {
    const semua = String(catatan || '') + ' ' + (tex ? '$' + tex + '$' : ''), kecil = semua.toLowerCase();
    const bagian = [];
    const hit = hitungan(semua);
    if (hit.length) bagian.push(['Hitungannya pelan-pelan', hit]);
    const kon = []; for (const [re, t] of KONSEP) { if (re.test(kecil)) { kon.push(t); if (kon.length === 2) break; } }
    if (kon.length) bagian.push(['Istilahnya', kon]);
    const lam = LAMBANG.filter(([re]) => re.test(semua)).map((x) => x[1]).slice(0, 4);
    if (lam.length) bagian.push(['Arti lambang', lam]);
    bagian.push(['Cara membacanya', [tex ? 'Bandingkan dengan baris di atasnya. Cari **satu** bagian yang berubah; bagian lain cuma disalin. Tanda $=$ artinya nilainya tetap sama, hanya ditulis lebih sederhana.' : 'Baca satu kalimat dulu, lalu tunjuk angkanya di soal. Langkah ini belum selalu berisi hitungan; bisa juga cuma rencana untuk baris-baris di bawahnya.']]);
    return bagian;
  }

  // isi baru dirender saat dibuka, supaya halaman tetap ringan
  U.paham = function (catatan, tex) {
    return '<details class="bp" data-c="' + encodeURIComponent(catatan || '') + '" data-t="' + encodeURIComponent(tex || '') + '"><summary>Aku belum paham langkah ini</summary><div class="bpi"></div></details>';
  };
  U.paham._isi = isi;
  if (typeof document !== 'undefined') document.addEventListener('toggle', (e) => {
    const d = e.target; if (!d || !d.classList || !d.classList.contains('bp') || !d.open) return;
    const kotak = d.querySelector('.bpi'); if (!kotak || kotak.childElementCount) return;
    let html;
    try {
      html = isi(decodeURIComponent(d.dataset.c), decodeURIComponent(d.dataset.t)).map(([judul, baris]) => '<div class="bph">' + judul + '</div><ul>' + baris.map((b) => '<li>' + U.rich(b) + '</li>').join('') + '</ul>').join('');
    } catch (err) { html = '<p>Penjelasan tambahannya gagal dimuat. Coba baca lagi baris di atasnya, ya.</p>'; }
    kotak.innerHTML = html;
  }, true);
})();
/* ---------- tabel pengerjaan bertingkat ---------- */
(function () {
  const KC = globalThis.KC, U = KC.ui, { esc, math, rich } = U;

  // --- hitungan angka murni, satu operasi per baris ---
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const red = (n, d) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
  const num = (n, d = 1n) => ({ t: 'n', n, d });
  function lex(s) {
    s = String(s).replace(/\\left|\\right|\\displaystyle|\\[,;!]|~/g, ' ').replace(/\\[dt]frac/g, '\\frac').replace(/\{,\}/g, ',').replace(/−/g, '-');
    const re = /\s+|\d+(?:[.,]\d+)?|\\frac|\\cdot|\\times|\\div|×|÷|[+\-(){}^:]|./g, out = [];
    let m; while ((m = re.exec(s))) { let k = m[0]; if (/^\s+$/.test(k)) continue; if (k === '\\cdot' || k === '\\times' || k === '×') k = '*'; if (k === '\\div' || k === '÷' || k === ':') k = '/';
      if (!/^(\d+([.,]\d+)?|\\frac|[*\/+\-(){}^])$/.test(k)) return null; out.push(k); }
    return out;
  }
  function parse(s) {
    if (/\d\.\d{3}(?!\d)/.test(s)) return null; // titik pemisah ribuan
    const k = lex(s); if (!k || !k.length || k.length > 40) return null;
    let i = 0; const fail = () => { throw new Error('x'); }, eat = (c) => { if (k[i++] !== c) fail(); };
    const expr = () => { let a = term(); while (k[i] === '+' || k[i] === '-') { const op = k[i++]; a = { t: op, a, b: term() }; } return a; };
    const term = () => { let a = unary(); for (;;) { if (k[i] === '*' || k[i] === '/') { const op = k[i++]; a = { t: op, a, b: unary() }; } else if (k[i] === '(') a = { t: '*', a, b: unary() }; else return a; } };
    const unary = () => { if (k[i] === '-') { i++; const x = unary(); return x.t === 'n' ? num(-x.n, x.d) : { t: 'neg', a: x }; } if (k[i] === '+') { i++; return unary(); } return pw(); };
    const group = () => { if (k[i] !== '{') { const c = k[i++] || ''; if (!/^\d$/.test(c)) fail(); return num(BigInt(c)); } eat('{'); const a = expr(); eat('}'); return a; };
    const pw = () => { let a = atom(); if (k[i] === '^') { i++; a = { t: '^', a, b: group() }; } return a; };
    const atom = () => {
      const c = k[i++];
      if (c === '(') { const a = expr(); eat(')'); return a; }
      if (c === '{') { const a = expr(); eat('}'); return a; }
      if (c === '\\frac') { const a = group(), b = group(); if (a.t === 'n' && b.t === 'n' && a.d === 1n && b.d === 1n && b.n > 0n) return num(a.n, b.n); return { t: 'f', a, b }; }
      if (c && /^\d/.test(c)) { const [p, q = ''] = c.split(/[.,]/); if (p.length + q.length > 12) fail(); const x = num(BigInt(p + q), 10n ** BigInt(q.length)); if (q) x.dec = c.replace(/[.,]/, '{,}'); return x; }
      return fail();
    };
    try { const e = expr(); return i === k.length ? e : null; } catch (e) { return null; }
  }
  function val(x) {
    if (x.t === 'n') return x.d ? red(x.n, x.d) : null;
    const a = val(x.a); if (!a) return null; if (x.t === 'neg') return [-a[0], a[1]];
    const b = val(x.b); if (!b) return null;
    if (x.t === '+') return red(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
    if (x.t === '-') return red(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
    if (x.t === '*') return red(a[0] * b[0], a[1] * b[1]);
    if (x.t === '/' || x.t === 'f') return b[0] ? red(a[0] * b[1], a[1] * b[0]) : null;
    if (x.t === '^') { if (b[1] !== 1n || b[0] < -12n || b[0] > 12n) return null; const n = b[0] < 0n ? -b[0] : b[0]; const r = red(a[0] ** n, a[1] ** n); return b[0] < 0n ? (r[0] ? red(r[1], r[0]) : null) : r; }
    return null;
  }
  const fr = (n, d) => d === 1n ? String(n) : (n < 0n ? '-' : '') + '\\frac{' + (n < 0n ? -n : n) + '}{' + d + '}';
  const PR = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 2, '^': 3 };
  function tex(x, need = 0, right = false) {
    if (x.t === 'n') { const s = x.dec ? (x.n < 0n ? '-' : '') + x.dec : fr(x.n, x.d); return x.n < 0n && (right || need >= 2) ? '(' + s + ')' : s; }
    if (x.t === 'f') return '\\frac{' + tex(x.a) + '}{' + tex(x.b) + '}';
    const p = PR[x.t]; let s;
    if (x.t === 'neg') s = '-' + tex(x.a, 3);
    else if (x.t === '^') s = tex(x.a, 4) + '^{' + tex(x.b) + '}';
    else s = tex(x.a, p) + ' ' + ({ '+': '+', '-': '-', '*': '\\times', '/': '\\div' })[x.t] + ' ' + tex(x.b, p + 1, true);
    return p < need ? '(' + s + ')' : s;
  }
  // satu pengerjaan: kembalikan {node, note, mid[]}
  function one(x) {
    if (x.t === 'n') return null;
    for (const key of ['a', 'b']) if (x[key] && x[key].t !== 'n') { const r = one(x[key]); if (!r) return null; const wrap = (n) => Object.assign({}, x, { [key]: n }); return { node: wrap(r.node), note: r.note, mid: r.mid.map((m) => [tex(wrap(m[2])), m[1], wrap(m[2])]) }; }
    const a = x.a, b = x.b, v = val(x); if (!v) return null;
    const node = num(v[0], v[1]), mid = [], step = (raw, note) => mid.push([raw, note, { t: 'raw', raw }]);
    let note;
    const raw = (s) => ({ t: 'raw', raw: s });
    if (x.t === 'neg') note = 'Tanda minus di depan membalik tanda bilangan';
    else if (x.t === '^') note = 'Hitung pangkat: ' + (b.n > 0n && b.n <= 5n ? '$' + Array(Number(b.n)).fill(tex(a, 2)).join('\\times ') + '$' : 'kalikan basisnya berulang');
    else if (x.t === '*') {
      const sign = a.n < 0n && b.n < 0n ? 'Minus kali minus menjadi plus. ' : a.n < 0n || b.n < 0n ? 'Plus bertemu minus hasilnya minus. ' : '';
      note = sign + (a.d === 1n && b.d === 1n ? 'Kalikan kedua bilangan' : 'Kalikan pembilang dengan pembilang, penyebut dengan penyebut');
      if (a.d !== 1n || b.d !== 1n) { const n = a.n * b.n, d = a.d * b.d; if (gcd(n, d) > 1n) { mid.push([fr(n, d) , sign + 'Kalikan pembilang dengan pembilang, penyebut dengan penyebut', num(n, d)]); note = 'Coret faktor yang sama: bagi atas dan bawah dengan $' + gcd(n, d) + '$'; } }
    } else if (x.t === '/' || x.t === 'f') {
      if (!b.n) return null;
      if (a.d === 1n && b.d === 1n) { const g = gcd(a.n, b.n); note = a.n % b.n === 0n ? 'Lakukan pembagian' : g > 1n ? 'Coret faktor yang sama: bagi atas dan bawah dengan $' + g + '$' : 'Tulis sebagai pecahan'; }
      else { const inv = num(b.n < 0n ? -b.d : b.d, b.n < 0n ? -b.n : b.n); mid.push([tex(a, 2) + '\\times ' + tex(inv, 2), 'Membagi sama dengan mengalikan dengan kebalikannya', { t: '*', a, b: inv }]); return { node: { t: '*', a, b: inv }, note: 'Membagi sama dengan mengalikan dengan kebalikannya', mid: [] }; }
    } else {
      const minus = x.t === '-';
      if (minus && b.n < 0n) return { node: { t: '+', a, b: num(-b.n, b.d) }, note: 'Minus bertemu minus menjadi plus', mid: [] };
      if (!minus && b.n < 0n) return { node: { t: '-', a, b: num(-b.n, b.d) }, note: 'Plus bertemu minus menjadi minus', mid: [] };
      if (a.d !== b.d) { const L = a.d / gcd(a.d, b.d) * b.d; const A2 = num(a.n * (L / a.d), L), B2 = num(b.n * (L / b.d), L);
        const keep = (q) => { const o = raw(''); o.raw = '\\frac{' + q.n + '}{' + L + '}'; return o; };
        return { node: { t: 'same', a: A2, b: B2, op: x.t }, note: 'Samakan penyebutnya menjadi $' + L + '$', mid: [] }; }
      note = a.d === 1n ? (minus ? 'Kurangkan' : 'Jumlahkan') : 'Penyebut sudah sama, cukup ' + (minus ? 'kurangkan' : 'jumlahkan') + ' pembilangnya';
    }
    return { node, note, mid };
  }
  // penyebut yang sudah disamakan tidak boleh disederhanakan lagi oleh val()
  function reduceAll(x) {
    const rows = [];
    for (let k = 0; k < 14 && x.t !== 'n'; k++) {
      const r = sameStep(x) || one(x); if (!r) return null;
      r.mid.forEach((m) => rows.push([m[0], m[1]])); x = r.node; rows.push([show(x), r.note]);
    }
    return x.t === 'n' ? rows : null;
  }
  const hasSame = (x) => x && (x.t === 'same' || hasSame(x.a) || hasSame(x.b));
  function sameStep(x) {
    if (x.t === 'same') { const n = x.op === '+' ? x.a.n + x.b.n : x.a.n - x.b.n, d = x.a.d, g = gcd(n, d);
      const mid = g > 1n ? [['\\frac{' + n + '}{' + d + '}', 'Penyebut sudah sama, cukup ' + (x.op === '+' ? 'jumlahkan' : 'kurangkan') + ' pembilangnya']] : [];
      const v = red(n, d); return { node: num(v[0], v[1]), note: g > 1n ? 'Coret faktor yang sama: bagi atas dan bawah dengan $' + g + '$' : 'Penyebut sudah sama, cukup ' + (x.op === '+' ? 'jumlahkan' : 'kurangkan') + ' pembilangnya', mid }; }
    if (!hasSame(x)) return null;
    for (const key of ['a', 'b']) if (hasSame(x[key])) { const r = sameStep(x[key]); if (!r) return null; return { node: Object.assign({}, x, { [key]: r.node }), note: r.note, mid: [] }; }
    return null;
  }
  function show(x) {
    if (x.t === 'same') { const f = (q) => '\\frac{' + q.n + '}{' + q.d + '}'; return f(x.a) + ' ' + x.op + ' ' + f(x.b); }
    if (!hasSame(x)) return tex(x);
    if (x.t === 'f') return '\\frac{' + show(x.a) + '}{' + show(x.b) + '}';
    const op = ({ '+': '+', '-': '-', '*': '\\times', '/': '\\div', '^': '^' })[x.t] || '';
    return '\\left(' + show(x.a) + '\\right) ' + op + ' ' + (x.b ? show(x.b) : '');
  }
  const same = (p, q) => p && q && p[0] === q[0] && p[1] === q[1];
  const norm = (s) => s.replace(/\\left|\\right|\\displaystyle|\s|\\,/g, '').replace(/\\[dt]frac/g, '\\frac');
  const hasDec = (x) => x && (x.dec !== undefined || hasDec(x.a) || hasDec(x.b));
  const plain = (x) => x.t === 'n' ? num(x.n, x.d) : Object.assign({}, x, { a: plain(x.a) }, x.b ? { b: plain(x.b) } : {});
  // baris-baris rinci dari ekspresi angka a menuju b (hanya bila nilainya sama persis)
  function detail(a, b) {
    const x = parse(a), y = b == null ? null : parse(b); if (!x || x.t === 'n') return null;
    const vx = val(x); if (!vx || (b != null && !(y && same(vx, val(y))))) return null;
    const rows = reduceAll(x); if (!rows || !rows.length) return null;
    if (hasDec(x)) rows.unshift([tex(plain(x)), 'Ubah angka desimal menjadi pecahan biasa']);
    if (b != null && norm(rows[rows.length - 1][0]) !== norm(b)) rows.push([b, 'Tulis dalam bentuk akhirnya']);
    return rows;
  }

  // --- memecah langkah menjadi rantai "=" ---
  function split(s, rels) {
    let depth = 0, last = 0; const parts = [], ops = [];
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '{' || c === '(' || c === '[') depth++; else if (c === '}' || c === ')' || c === ']') depth--;
      if (depth <= 0) { const r = rels.find((q) => s.startsWith(q, i) && !(q[0] === '\\' && /[a-z]/i.test(s[i + q.length] || ''))); if (r) { parts.push(s.slice(last, i)); ops.push(r); i += r.length - 1; last = i + 1; } }
    }
    parts.push(s.slice(last)); return { parts: parts.map((p) => p.trim()), ops };
  }
  function chains(t) {
    if (/\\begin|\\text\{[^}]*=|\\\\/.test(t)) return null;
    const out = [];
    for (const piece of split(t, ['\\Longrightarrow', '\\Rightarrow', '\\quad', '\\qquad']).parts) {
      const e = split(piece.replace(/[.,;]\s*$/, ''), ['=', '\\approx']);
      if (!e.ops.length) continue;
      if (e.parts.some((p) => !p || split(p.replace(/\{,\}|\\[,;!:]/g, ''), [',', ';']).ops.length)) return null;
      out.push(e);
    }
    return out.length ? out : null;
  }
  const segs = (s) => (String(s).match(/\$\$?[^$]+\$\$?/g) || []).map((m) => m.replace(/^\$+|\$+$/g, ''));
  const plainEq = (s) => { const m = /^(?:[^:=]*:)?\s*([\d\s()+\-−×÷]*[×÷+\-−][\d\s()+\-−×÷]*)=\s*([-−]?\d+)\.?$/.exec(s); return m ? [m[1].trim() + '=' + m[2]].map((q) => q.replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/−/g, '-')) : []; };
  function label(prev, cur) {
    if (/\\int/.test(prev) && !/\\int/.test(cur)) return 'Integralkan, lalu pakai batasnya bila ada';
    if (/\\lim/.test(prev) && !/\\lim/.test(cur)) return 'Hitung limitnya';
    if (/\\frac\{d|'\(/.test(prev) && !/\\frac\{d|'/.test(cur)) return 'Terapkan aturan turunan';
    if (/\\sum/.test(prev) && !/\\sum/.test(cur)) return 'Jumlahkan semua suku';
    return 'Sederhanakan bentuk sebelumnya';
  }
  const M = (t) => math('\\displaystyle ' + t);
  const row = (sign, expr, note, cls, tanya) => '<div class="kr' + (cls ? ' ' + cls : '') + '"><span class="ks">' + sign + '</span><div class="km">' + (expr ? '<div class="kx">' + expr + '</div>' : '') + (note ? '<div class="kk">' + note + '</div>' : '') + (tanya ? U.paham(tanya[0], tanya[1]) : '') + '</div></div>';
  const sg = (o) => o === '\\approx' ? '≈' : '=';

  U.tabel = function (p, ansHTML) {
    let h = row('', rich(p.stem), 'Soal ditulis ulang di baris paling atas', 'soal');
    // bila soalnya hitungan angka, rinci dulu satu operasi per baris
    const good = p.options.find((o) => o.ok), ms = segs(p.stem), blank = '(?:…|\\\\[lc]?dots|\\.{3,}|\\?)';
    let st = null;
    if (ms.length === 1) st = ms[0].replace(new RegExp('\\s*=\\s*' + blank + '?[.\\s]*$'), '');
    else if (!ms.length) { const m = new RegExp('([\\d(\\-−][\\d\\s.,()+\\-−×÷:]*[\\d)])\\s*=\\s*' + blank).exec(p.stem); if (m) st = m[1]; }
    const x = st && good && typeof good.v === 'number' ? parse(st) : null, v = x && val(x);
    const auto = v && Math.abs(Number(v[0]) / Number(v[1]) - good.v) < 1e-9 ? detail(st, null) : null;
    if (auto) { h += row('', M(st), 'Bagian yang dihitung', 'mulai') + auto.map((r) => row('=', M(r[0]), rich(r[1]), '', [r[1], r[0]])).join(''); h += row('', '', '<b>Cara topik ini, ringkasnya:</b>', 'ket'); }
    let prev = null; // ekspresi terakhir pada rantai
    p.steps.forEach((step, n) => {
      const s = String(step), note = '<b>Langkah ' + (n + 1) + '.</b> ' + rich(s);
      let found = []; segs(s).concat(segs(s).length ? [] : plainEq(s)).forEach((t) => { const c = chains(t); if (c) found = found.concat(c); });
      // bab turunan: kalimat penjelasan aturan tampil utuh, hanya baris hitungan yang dipecah jadi rantai "="
      if (/^(Idenya|Caranya):/.test(s)) found = [];
      if (/^(tur|int|lim|apl|deret|multi|pd)-/.test(p.topic || '') && /^(Idenya|Yang|Keduanya|Baru|Gambarkan|Misal|Dari|Segitiga|Volume|Jarak|Pada|Newton|Teorema|Biaya|Keuntungan|Puncak|Meminimumkan|Titik|Maksimum|Galat|Linearisasi|Diferensial|Perubahan|Luas|Kalau|Saat|Basis|Rumus dasar|Faktor|Fungsi|Asimtot|Kontinu|Limit |Bentuk|Derajat|Akar|Untuk|Pasangan|Tanda|Banyak|Coba|Cek jawaban|Antiturunan|Suku|Batas (atas|bawah)|Pilih|Ganti|Identitas|Pakai|Cocokkan|Keluarkan|Lebar|Titik|Masukkan|Grafik|Cari tempat|Di |Selang|Sebut|Integral|Fungsi|Yang|Potongan|Banyak|Nilai eksak|Pecah|Pangkat|Trapesium|Susun|Ubah|Bentuknya|Cari dulu|Rumus|Aturan|Turunkan|Lapisan|Ini |Jadi \$[uv]|Isinya|Pangkatnya|Ambil|Dasar|Variabelnya|Angka pengali|Asal|Ruas|Di sini|Turunan|Turunkan|Bentuk|Garis|Gradien|Fungsinya|Siklus|Polanya|Cari posisi)/.test(s)) found = [];
      if (!found.length) {
        const r = /^Hasil(?:nya| akhir)?\s*:?\s*\$([^$=]+)\$\.?$/.exec(s);
        if (r && prev) { h += row('=', M(r[1]), note, '', [s, r[1]]); prev = r[1]; } else h += row('<i>↓</i>', '', note, 'ket', [s, '']);
        return;
      }
      let said = false;
      found.forEach((c) => {
        const L = c.parts[0];
        const baru = !prev || norm(L) !== norm(prev);
        if (baru) h += row('', M(L), '', 'mulai');
        for (let i = 1; i < c.parts.length; i++) {
          const a = c.parts[i - 1], b = c.parts[i], d = c.ops[i - 1] === '=' ? detail(a, b) : null, head = said ? '' : note;
          if (d && d.length > 1) d.forEach((r, k) => { h += row('=', M(r[0]), rich(r[1]) + (k === d.length - 1 && head ? '<br>' + head : ''), '', [r[1] + (k === d.length - 1 && head ? ' ' + s : ''), (k ? d[k - 1][0] : a) + ' = ' + r[0]]); });
          else h += row(sg(c.ops[i - 1]), M(b), head || (d ? rich(d[0][1]) : baru && i === 1 ? '' : esc(label(a, b))), '', [head ? s : d ? d[0][1] : '', a + ' = ' + b]);
          said = true; prev = b;
        }
      });
    });
    h += row('∴', ansHTML, '<b>Jadi, itulah jawabannya.</b>', 'akhir');
    return '<h3>Tabel pengerjaan</h3><div class="kerja">' + h + '</div>';
  };
  U.tabel._detail = detail;
})();
/* ---------- Latihan bertahap: isi hasil tiap baris sendiri, dicek satu-satu ---------- */
(function () {
  const KC = globalThis.KC, U = KC.ui;
  const NUM = '(-?(?:\\d+\\s*)?\\\\[dt]?frac\\{-?\\d+\\}\\{-?\\d+\\}|-?\\d{1,3}(?:\\.\\d{3})+(?:\\{,\\}\\d+|,\\d+)?|-?\\d+(?:\\{,\\}\\d+|[.,]\\d+)?)';
  const AKHIR = new RegExp('=\\s*' + NUM + '(\\s*(?:\\^\\{?\\\\circ\\}?|\\\\%|\\\\text\\{[^}]*\\})?\\s*\\.?\\s*)$');
  const ADA_HITUNG = /[+*^:]|\d\s*-|-\s*\(|\\times|\\cdot|\\[dt]?frac|\\sqrt|\\int|\\binom|!/;

  // "1.605" = seribu enam ratus lima, "1,5" atau "1{,}5" = satu setengah
  function angka(s) {
    s = String(s).trim().replace(/−/g, '-').replace(/\{,\}/g, ',').replace(/\\[dt]frac/g, '\\frac').replace(/\s*(°|%)$/, '');
    let m = /^(-?)\s*(?:(\d+)\s*)?\\frac\{(-?\d+)\}\{(-?\d+)\}$/.exec(s) || /^(-?)\s*(?:(\d+)\s+)?(-?\d+)\s*\/\s*(-?\d+)$/.exec(s);
    if (m) { const v = (Number(m[2] || 0) + Number(m[3]) / Number(m[4])) * (m[1] ? -1 : 1); return Number.isFinite(v) ? v : null; }
    s = s.replace(/\s/g, '');
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    return /^-?(\d+(\.\d+)?|\.\d+)$/.test(s) ? Number(s) : null;
  }
  const sama = (a, b) => a !== null && Math.abs(a - b) <= (Number.isInteger(b) ? 1e-9 : 0.0051);

  // cari hasil terakhir pada satu langkah, lalu kosongkan
  function lubangi(step) {
    const s = String(step), re = /\$\$?([^$]+)\$\$?/g; let m, pilih = null;
    while ((m = re.exec(s))) {
      const t = m[1], h = AKHIR.exec(t); if (!h) continue;
      const kiri = t.slice(0, h.index);
      // hanya hitungan angka murni: persamaan berhuruf (misalnya 2(x+3)=0) bukan untuk diisi
      const ruas = kiri.split('=').pop(), huruf = ruas.replace(/\\text\{[^}]*\}|\\[a-zA-Z]+/g, '');
      if (!ADA_HITUNG.test(ruas) || /[a-zA-Z]/.test(huruf)) continue;
      const v = angka(h[1]); if (v === null) continue;
      pilih = { mulai: m.index, akhir: re.lastIndex, kiri, ekor: h[2], v, tex: h[1] };
    }
    if (!pilih) return null;
    // hasil yang sama di sisa kalimat ikut disembunyikan supaya tidak bocor
    const polos = pilih.tex.replace(/\{,\}/g, ',');
    let sisa = s.slice(pilih.akhir);
    if (/^-?[\d.,]+$/.test(polos)) sisa = sisa.replace(new RegExp('(^|[^\\d.,])' + polos.replace(/[.\-]/g, '\\$&') + '(?![\\d]|[.,]\\d)', 'g'), '$1…');
    return { soal: s.slice(0, pilih.mulai) + '$' + pilih.kiri + '=\\boxed{?}' + pilih.ekor + '$' + sisa, asli: s, v: pilih.v, tex: pilih.tex };
  }
  function susun(p) {
    const baris = (p.steps || []).map((s) => lubangi(s) || { asli: String(s) });
    if (!baris.some((b) => b.v !== undefined)) return null;
    const good = (p.options || []).find((o) => o.ok);
    if (good && typeof good.v === 'number' && Number.isFinite(good.v)) baris.push({ soal: '**Jawaban akhir** soal ini adalah …', asli: '', v: good.v, tex: null, akhir: true });
    return baris;
  }

  let kini = null; // soal yang sedang tampil

  function badan(p) {
    const st = p._latih, baris = st.baris; let h = '<ol class="lt">';
    for (let i = 0; i < baris.length && i <= st.i; i++) {
      const b = baris[i];
      if (b.v === undefined) { h += '<li>' + U.rich(b.asli) + '</li>'; continue; }
      if (i < st.i) {
        const hasil = b.akhir ? U.rich('**Jawaban akhir:** $' + String(Math.round(b.v * 10000) / 10000).replace('.', '{,}') + '$') : U.rich(b.asli);
        h += '<li class="' + (st.lihat[i] ? 'lihat' : 'ok') + '">' + hasil + '<span class="lt-tg">' + (st.lihat[i] ? 'Dibukakan' : 'Benar') + '</span></li>';
        continue;
      }
      h += '<li class="kini">' + U.rich(b.soal) + '<div class="lt-isi"><input class="lt-in" type="text" inputmode="' + (U.keypad && U.keypad.pakaiMini() ? 'none' : 'text') + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Isi kotak kosong pada baris ini" placeholder="isi di sini" value="' + U.esc(st.ketik) + '"><button type="button" class="btn lt-cek">Cek</button><button type="button" class="btn ghost lt-buka">Lihat jawabannya</button></div>' + (U.keypad ? U.keypad.mini() : '') + '<p class="lt-pesan" role="status">' + U.esc(st.pesan) + '</p>' + (st.salah >= 2 && b.asli ? U.paham(b.asli, '') : '') + '</li>';
    }
    h += '</ol>';
    const lubang = baris.filter((b) => b.v !== undefined).length;
    if (st.i >= baris.length) {
      const sendiri = lubang - Object.keys(st.lihat).length;
      h += '<p class="lt-selesai">Selesai! Kamu mengisi ' + sendiri + ' dari ' + lubang + ' kotak sendiri.</p><button type="button" class="btn ghost lt-ulang">Ulangi dari awal</button>';
    }
    return h;
  }

  // maju melewati baris yang tidak perlu diisi
  function lompat(st) { while (st.i < st.baris.length && st.baris[st.i].v === undefined) st.i++; }
  function mulai(p) {
    const st = p._latih; st.i = 0; st.lihat = {}; st.salah = 0; st.ketik = ''; st.pesan = ''; lompat(st);
  }
  function gambar(fokus) {
    const d = document.querySelector('details.latih'); if (!d || !kini || !kini._latih) return;
    const kotak = d.querySelector('.ltb'); kotak.innerHTML = badan(kini);
    if (fokus) { const el = kotak.querySelector('.lt-in') || kotak.querySelector('.lt-ulang'); if (el) el.focus(); }
  }
  function maju(dibuka) {
    const st = kini._latih; if (dibuka) st.lihat[st.i] = true;
    st.i++; st.salah = 0; st.ketik = ''; st.pesan = ''; lompat(st); gambar(true);
  }
  function cek() {
    const st = kini._latih, b = st.baris[st.i]; if (!b) return;
    const el = document.querySelector('details.latih .lt-in'); st.ketik = el ? el.value : '';
    const v = angka(st.ketik);
    if (v === null) { st.pesan = st.ketik.trim() ? 'Itu belum terbaca sebagai angka. Contoh yang bisa: 12, -3, 1,5 atau 3/4.' : 'Kotaknya masih kosong.'; gambar(true); return; }
    if (sama(v, b.v)) { maju(false); return; }
    st.salah++;
    st.pesan = sama(-v, b.v) ? 'Angkanya sudah pas, tapi tandanya (plus atau minus) terbalik.' : st.salah >= 2 ? 'Belum pas. Buka penjelasan di bawah, atau lihat jawabannya.' : 'Belum pas, coba hitung lagi pelan-pelan.';
    gambar(true);
  }

  U.latih = function (p) {
    if (!p) return '';
    if (p._latih === undefined) { const baris = susun(p); p._latih = baris ? { baris, buka: false } : null; if (p._latih) mulai(p); }
    kini = p;
    if (!p._latih) return '';
    return '<details class="latih"' + (p._latih.buka ? ' open' : '') + '><summary>Latihan bertahap: isi tiap baris sendiri</summary><div class="ltb">' + (p._latih.buka ? badan(p) : '') + '</div></details>';
  };
  U.latih._lubangi = lubangi; U.latih._angka = angka; U.latih._susun = susun;

  if (typeof document === 'undefined') return;
  document.addEventListener('toggle', (e) => {
    const d = e.target; if (!d || !d.classList || !d.classList.contains('latih') || !kini || !kini._latih) return;
    kini._latih.buka = d.open; if (d.open && !d.querySelector('.ltb').childElementCount) gambar(false);
  }, true);
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('.lt-cek,.lt-buka,.lt-ulang'); if (!t || !kini || !kini._latih) return;
    if (t.classList.contains('lt-cek')) cek(); else if (t.classList.contains('lt-buka')) maju(true); else { mulai(kini); gambar(true); }
  });
  // ketikan di kotak latihan tidak boleh memicu pintasan keyboard aplikasi
  window.addEventListener('keydown', (e) => {
    const t = e.target; if (!t || !t.classList || !t.classList.contains('lt-in')) return;
    e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); cek(); }
  }, true);
  window.addEventListener('input', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('lt-in') && kini && kini._latih) kini._latih.ketik = t.value; }, true);
})();
/* jejak materi: Jenjang › Kelas/Bab › Materi */
(function () {
  const U = KC.ui;
  U.jejak = function (id) {
    const t = KC.topicById[id]; if (!t) return '';
    const g = KC.groups.find((x) => x.id === t.group); if (!g) return '';
    let a;
    if (g.track === 'sekolah') a = [g.level.toUpperCase(), 'Kelas ' + g.id.replace(/^\D+/, '')];
    else if (g.track === 'olim') a = ['Olimpiade', g.title.replace(/^.*·\s*/, '')];
    else if (g.track === 'trik') a = ['Trik Hitung'];
    else if (g.track === 'diskrit') a = ['Matematika Diskrit', g.title.replace(/^.*·\s*/, '')];
    else a = ['Universitas', g.title];
    a.push(t.title);
    return '<nav class="jejak" aria-label="Materi yang dikerjakan">' + a.map((s, i) => (i === a.length - 1 ? '<b>' : '<span>') + U.esc(s) + (i === a.length - 1 ? '</b>' : '</span>')).join('<i aria-hidden="true">›</i>') + '</nav>';
  };
})();
