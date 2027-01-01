/* siap.js: kartu "Siap UTS/UAS?" (hitung mundur, latihan campuran, rangkuman cetak) dan rangkuman per pertemuan. */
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
    const belum = ids.filter((id) => nilai(id) < KUAT).sort((a, b) => nilai(a) - nilai(b));
    return {
      nama: u.sampai > 8 ? 'UAS' : 'UTS', ids, rentang,
      persen: Math.round(100 * rata(rentang.map((p) => rata(ada(p).map(nilai))))),
      belum, lemah: belum.slice(0, 5),
    };
  }

  // ---------- tanggal ujian dan jatah harian ----------
  const objek = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const sahTanggal = (v) => typeof v === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
  const tanggal = (kunci, nama) => { const v = objek(objek(store.prefs.jadwal)[kunci])[nama]; return sahTanggal(v) ? v : ''; };
  function simpanTanggal(kunci, nama, v) {
    const j = (store.prefs.jadwal = objek(store.prefs.jadwal)), m = (j[kunci] = objek(j[kunci]));
    if (sahTanggal(v)) m[nama] = v; else delete m[nama];
    U.save();
  }
  const sisaHari = (tgl) => Math.round((Date.parse(tgl) - Date.parse(U.dayKey())) / 864e5);
  // materi belum kuat dibagi rata ke hari yang tersisa, paling banyak 5 sehari
  function jatah(belum, sisa) {
    const perlu = Math.ceil(belum.length / Math.max(1, sisa));
    return { ids: belum.slice(0, Math.min(5, perlu)), mepet: perlu > 5 };
  }

  // ---------- latihan campuran: pertemuan yang lemah mendapat soal lebih banyak ----------
  const SOAL_CAMPUR = 10;
  function campuran(rentang, n = SOAL_CAMPUR) {
    const per = rentang.map((p) => ada(p).slice().sort((a, b) => nilai(a) - nilai(b))).filter((a) => a.length);
    if (!per.length) return [];
    const bobot = per.map((a) => 1.15 - rata(a.map(nilai))), dapat = per.map(() => 0);
    for (let i = 0; i < n; i++) {
      let pilih = 0;
      for (let k = 1; k < per.length; k++) if (bobot[k] / (dapat[k] + 1) > bobot[pilih] / (dapat[pilih] + 1)) pilih = k;
      dapat[pilih]++;
    }
    const out = per.flatMap((a, k) => Array.from({ length: dapat[k] }, (_, i) => a[i % a.length]));
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  const bar = (persen) => '<i class="siap-bar" aria-hidden="true"><u style="width:' + persen + '%"></u></i>';
  function rencana(r, kunci) {
    const tgl = tanggal(kunci, r.nama), sisa = tgl ? sisaHari(tgl) : null;
    const isian = '<label class="siap-tgl">Tanggal ' + r.nama + ' <input type="date" data-siap-tgl="' + r.nama + '" value="' + tgl + '"></label>';
    const latih = (ids, teks) => '<button class="btn sm primary" data-u="mulai" data-ids="' + ids.join(' ') + '">' + teks + '</button>';
    const biasa = r.lemah.length ? latih(r.lemah, 'Latih ' + r.lemah.length + ' terlemah') : '';
    if (!tgl) return { isian, ket: '', tombol: biasa };
    if (sisa < 0) return { isian, ket: 'Tanggalnya sudah lewat. Ganti bila ada jadwal baru.', tombol: biasa };
    const depan = sisa === 0 ? 'Ujiannya hari ini.' : sisa + ' hari lagi.';
    if (!r.belum.length) return { isian, ket: depan + ' Semua materinya sudah kuat.', tombol: '', kalender: sisa > 0 ? '<button class="btn sm" data-siap="kalender" data-v="' + r.nama + '">Masukkan ke kalender</button>' : '' };
    if (sisa === 0) return { isian, ket: depan + ' Ulang yang paling lemah.', tombol: biasa };
    const j = jatah(r.belum, sisa);
    const kalender = '<button class="btn sm" data-siap="kalender" data-v="' + r.nama + '">Masukkan ke kalender</button>';
    return { kalender, isian, ket: depan + ' ' + r.belum.length + ' materi belum kuat, jadi ' + j.ids.length + ' materi sehari.' + (j.mepet ? ' Waktunya mepet, mulai dari yang terlemah.' : ''), tombol: latih(j.ids, 'Latih jatah hari ini (' + j.ids.length + ' materi)') };
  }
  function kartu(mk, kunci) {
    const blok = mk.pertemuan.filter((p) => p.ujian).map((u) => {
      const r = ringkas(mk, u), x = rencana(r, kunci);
      const aksi = (a, teks) => '<button class="btn sm" data-siap="' + a + '" data-v="' + r.nama + '">' + teks + '</button>';
      return '<div class="siap-blok"><div class="siap-judul"><b>' + r.nama + '</b><span class="siap-angka">' + r.persen + '%</span></div>' + bar(r.persen) +
        x.isian + (x.ket ? '<p class="siap-ket">' + x.ket + '</p>' : '') + (!x.ket && !r.belum.length ? '<p class="siap-ket">Semua materinya sudah kuat.</p>' : '') +
        '<div class="row">' + x.tombol + aksi('campur', 'Campuran ' + SOAL_CAMPUR + ' soal') + aksi('hafal', 'Hafalkan rumus') + aksi('cetak', 'Rangkuman cetak') + (x.kalender || '') + '</div></div>';
    }).join('');
    return '<div class="card sec siap"><h2>Siap ujian?</h2>' + blok +
      '<p class="cap">Dihitung dari 10 jawaban terakhirmu di tiap materi, minimal ' + MIN_SOAL + ' soal supaya bisa penuh. Materi yang belum dilatih dihitung 0%. Ini perkiraan, bukan ramalan nilai.</p></div>';
  }

  // rumus panjang harus turun baris (kertas tidak bisa digeser): pisah di \quad, teks jadi tulisan biasa
  function potong(tex) {
    const baris = [[]];
    let dalam = 0, awal = 0;
    const simpan = (sampai) => { const m = tex.slice(awal, sampai).replace(/^(\\[ ,;:]|\s|,)+|(\\[ ,;:]|\s|,)+$/g, ''); if (m) baris[baris.length - 1].push({ m }); };
    for (let i = 0; i < tex.length; i++) {
      const sisa = tex.slice(i);
      if (dalam === 0) {
        const jeda = /^\\q?quad(?![a-zA-Z])/.exec(sisa);
        if (jeda) { simpan(i); baris.push([]); i += jeda[0].length - 1; awal = i + 1; continue; }
        if (sisa.startsWith('\\text{')) {
          let j = i + 6, d = 1;
          for (; j < tex.length && d; j++) d += tex[j] === '{' ? 1 : tex[j] === '}' ? -1 : 0;
          const isi = tex.slice(i + 6, j - 1);
          if (!d && !/[\\$]/.test(isi)) { simpan(i); baris[baris.length - 1].push({ t: isi }); i = j - 1; awal = j; continue; }
        }
      }
      if (/^\\(begin|left)(?![a-zA-Z])/.test(sisa)) dalam++;
      else if (/^\\(end|right)(?![a-zA-Z])/.test(sisa)) dalam--;
      if (tex[i] === '\\') { i++; continue; }
      if (tex[i] === '{') dalam++; else if (tex[i] === '}') dalam--;
    }
    simpan(tex.length);
    return baris.filter((b) => b.length);
  }
  const bisaDirender = (m) => { try { katex.renderToString(m, { throwOnError: true, strict: 'ignore' }); return true; } catch (e) { return false; } };
  function rumusHTML(tex) {
    const baris = potong(String(tex));
    if (!baris.every((b) => b.every((x) => x.t !== undefined || bisaDirender(x.m)))) return '<div class="rk-baris">' + math(tex, true) + '</div>';
    return baris.map((b) => '<div class="rk-baris">' + b.map((x) => (x.t !== undefined ? '<span>' + esc(x.t) + '</span>' : math('\\displaystyle ' + x.m))).join(' ') + '</div>').join('');
  }
  // potongan yang tetap lebih lebar dari satu kolom kertas (320px) diperkecil
  function pas(wadah) {
    $$('.rk-baris', wadah).forEach((el) => {
      el.style.fontSize = '';
      const lebar = Math.max(0, ...$$('.base', el).map((b) => b.getBoundingClientRect().width)), muat = Math.min(el.clientWidth || 320, 320);
      if (lebar > muat) el.style.fontSize = Math.max(0.6, muat / lebar).toFixed(3) + 'em';
    });
  }

  function isiRangkuman(p, padat) {
    return ada(p).map((id) => {
      const t = KC.topicById[id], v = t.materi && t.materi.v2;
      if (!v) return '<h4>' + esc(t.title) + '</h4><p class="cap">Materinya belum bisa ditampilkan.</p>';
      const rumus = (v.rumus || []).map((r) => '<div class="rk-rumus">' + (r[2] ? '<b>' + rich(r[2]) + '</b>' : '') + '<div class="rk-tex">' + rumusHTML(r[0]) + '</div>' + (padat ? '' : '<p>' + rich(r[1] || '') + '</p>') + '</div>').join('');
      const jebakan = (padat ? [] : v.jebakan || []).map((j) => '<div class="rk-jebak"><p><b>Jebakan:</b> ' + rich(j[0]) + '</p><p><b>Yang benar:</b> ' + rich(j[1]) + '</p></div>').join('');
      return '<h4>' + esc(t.title) + '</h4>' + rumus + jebakan;
    }).join('');
  }
  const mkAktif = () => S.scope.type === 'all' && U.silabus.SILABUS[S.track];

  const materi = U.viewMateri;
  U.viewMateri = function () {
    materi();
    const mk = mkAktif(), daftar = $('#view .sil-daftar');
    if (!mk || !daftar) return;
    daftar.insertAdjacentHTML('beforebegin', kartu(mk, S.track));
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
      () => { isi.innerHTML = isiRangkuman(p); pas(isi); },
      () => { delete el.dataset.siap; isi.innerHTML = '<p class="cap">Rangkuman belum bisa dimuat. Sambungkan internet, lalu tutup dan buka lagi.</p>'; });
  }
  document.addEventListener('toggle', (e) => { const el = e.target; if (el.classList && el.classList.contains('sil-rk') && el.open) buka(el); }, true);

  const ujianAktif = (nama) => { const mk = mkAktif(), u = mk && mk.pertemuan.find((p) => p.ujian && (p.sampai > 8 ? 'UAS' : 'UTS') === nama); return u ? { mk, r: ringkas(mk, u), u } : null; };
  const muat = (ids) => Promise.all([...new Set(ids.map((id) => KC.paketTopik(KC.topicById[id])))].map(KC.muatPaket));

  // ---------- lembar rangkuman siap cetak ----------
  const tutupLembar = () => { const el = $('#cetak'); if (el) el.remove(); document.body.classList.remove('ada-cetak'); };
  function bukaLembar(mk, u, nama, padat) {
    tutupLembar();
    const isi = mk.pertemuan.slice(u.dari - 1, u.sampai).map((p, i) => '<section><h3>Pertemuan ' + (u.dari + i) + ': ' + esc(p.judul) + '</h3>' + isiRangkuman(p, padat) + '</section>').join('');
    document.body.insertAdjacentHTML('beforeend', '<div id="cetak"' + (padat ? ' class="padat"' : '') + ' data-nama="' + nama + '" role="dialog" aria-modal="true" aria-label="Rangkuman ' + nama + '"><div class="cetak-alat"><button class="btn primary" data-siap="print">Cetak / simpan PDF</button><button class="btn" data-siap="padat" aria-pressed="' + !!padat + '">Rumus saja</button><button class="btn" data-siap="tutup">Tutup</button></div>' +
      '<h2>Rangkuman ' + nama + ' ' + esc(mk.nama) + '</h2><p class="cap">Materi pertemuan ' + u.dari + ' sampai ' + u.sampai + '.</p><div class="lembar">' + isi + '</div></div>');
    document.body.classList.add('ada-cetak');
    pas($('#cetak'));
    $('#cetak [data-siap="tutup"]').focus();
  }

  // jadwal dibuat dari materi yang belum kuat; bila sudah kuat semua, seluruh cakupan diulang
  function keKalender(x, nama) {
    if (!U.kalender.bisaUnduh()) { U.toast('Di sini unduhan diblokir. Buka versi web MathKing untuk kalender.'); return; }
    const tgl = tanggal(S.track, nama), ids = x.r.belum.length ? x.r.belum : x.r.ids;
    const teks = U.kalender.buat({ kunci: S.track, ujian: nama, mk: x.mk.nama, mulai: U.dayKey(), tanggal: tgl, materi: ids.map((id) => KC.topicById[id].title) });
    if (!teks) { U.toast('Isi dulu tanggal ujian yang belum lewat.'); return; }
    U.kalender.unduh('jadwal-' + nama.toLowerCase() + '-' + (S.track === 'diskrit' ? 'matdis' : 'kalkulus') + '.ics', teks);
    U.toast('Berkas kalender diunduh. Buka berkasnya untuk menambahkan.');
  }

  function aksi(a, nama) {
    const x = ujianAktif(nama); if (!x) return;
    const gagal = () => U.toast('Materinya belum bisa dimuat. Cek internetmu.');
    if (a === 'kalender') muat(x.r.ids).then(() => keKalender(x, nama), gagal);
    else if (a === 'campur') U.latihCampur(campuran(x.r.rentang));
    else if (a === 'hafal') muat(x.r.ids).then(() => { U.hafalSilabus(nama + ' ' + x.mk.nama, x.r.ids); $('#tabs a[data-view="hafalan"]').click(); }, gagal);
    else if (a === 'cetak') muat(x.r.ids).then(() => bukaLembar(x.mk, x.u, nama), gagal);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-siap]'); if (!t) return;
    const a = t.dataset.siap;
    if (a === 'tutup') tutupLembar();
    else if (a === 'padat') {
      const el = $('#cetak'), x = el && ujianAktif(el.dataset.nama);
      if (x) { bukaLembar(x.mk, x.u, el.dataset.nama, !el.classList.contains('padat')); $('#cetak [data-siap="padat"]').focus(); }
    }
    else if (a === 'print') { try { window.print(); } catch (err) { U.toast('Perangkat ini tidak bisa mencetak dari sini.'); } }
    else aksi(a, t.dataset.v);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#cetak')) tutupLembar(); });
  window.addEventListener('hashchange', tutupLembar);
  document.addEventListener('change', (e) => {
    const t = e.target, nama = t && t.dataset && t.dataset.siapTgl, mk = mkAktif();
    if (!nama || !mk || (t.value && !sahTanggal(t.value))) return; // tahun yang masih diketik diabaikan
    simpanTanggal(S.track, nama, t.value);
    const lama = $('#view .siap'); if (lama) lama.outerHTML = kartu(mk, S.track);
  });

  U.siap = { potong, nilai, ringkas, persenPertemuan, jatah, campuran, sahTanggal };
})();
