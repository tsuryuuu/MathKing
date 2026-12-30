/* jenjang.js: layar pilih jenjang untuk pengguna baru, dan pengaturan (ganti jenjang, simpan offline). */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, S, store } = U;
  const PILIHAN = [
    ['sd', 'SD', 'Kelas 1–6: berhitung, pecahan, bangun datar'],
    ['smp', 'SMP', 'Kelas 7–9: aljabar, garis, Pythagoras'],
    ['sma', 'SMA', 'Kelas 10–12: fungsi, trigonometri, peluang'],
    ['univ', 'Universitas', 'Kalkulus: limit, turunan, integral'],
  ];
  const nama = (v) => (PILIHAN.find((x) => x[0] === v) || [, ''])[1];
  const tutupMenu = () => { $('#side').classList.remove('open'); $('#scrim').hidden = true; };

  function layar() {
    const kini = store.prefs.jenjang;
    $$('#tabs a').forEach((a) => a.removeAttribute('aria-current'));
    U.renderMenu();
    $('#view').innerHTML = '<div class="card jj"><h1>Kamu belajar di jenjang mana?</h1><p>Latihan dimulai dari jenjang itu, jadi materi lain tidak perlu diunduh dulu. Bisa diubah kapan saja lewat menu, bagian Pengaturan.</p><div class="jj-grid">' +
      PILIHAN.map(([v, l, k]) => '<button type="button" class="tile" data-so="pilih" data-v="' + v + '"' + (kini === v ? ' aria-current="true"' : '') + '><b>' + l + '</b><span>' + k + '</span></button>').join('') + '</div>' +
      '<div class="jj-tes"><p class="cap">Belum yakin harus mulai dari mana?</p><button type="button" class="btn" data-tp="mulai">Ikut Tes Penempatan (sekitar 5 menit)</button></div>' +
      (U.penggunaBaru ? '' : '<button type="button" class="btn ghost" data-so="batal">Batal</button>') + '</div>';
  }
  function pilih(v, topik) {
    if (!nama(v)) return;
    store.prefs.jenjang = v; U.penggunaBaru = false; S.salahMode = false; S.readTopic = null; S.cur = null;
    S.track = v === 'univ' ? 'univ' : 'sekolah';
    S.scope = v === 'univ' ? { type: 'all' } : { type: 'level', id: v };
    if (topik && KC.topicById[topik]) { S.scope = { type: 'topic', id: topik }; U.syncTrack(topik); }
    U.savePrefs(); U.startSession(S.mode); S.view = 'latihan'; U.newProblem(); U.render(); window.scrollTo(0, 0);
    try { location.hash = 'latihan'; } catch (e) { /* abaikan */ }
  }

  U.pilihJenjang = pilih;

  // ---------- simpan semua materi offline (hanya versi web) ----------
  const bisaSimpan = () => 'serviceWorker' in navigator && 'caches' in window && location.protocol !== 'file:';
  const unduh = { jalan: false, n: 0, total: 0, pesan: '' };
  function tampilUnduh() {
    const bar = $('#atur progress'), info = $('#atur .atur-info'), tombol = $('#atur [data-so="unduh"]');
    if (!bar) return;
    bar.hidden = !unduh.total; bar.max = unduh.total || 1; bar.value = unduh.n;
    info.textContent = unduh.pesan; tombol.disabled = unduh.jalan;
  }
  const selesai = (pesan) => { unduh.jalan = false; unduh.pesan = pesan; tampilUnduh(); };
  async function simpanSemua() {
    if (unduh.jalan) return;
    if (!bisaSimpan()) return selesai('Simpan offline hanya bisa di versi web (alamat https).');
    Object.assign(unduh, { jalan: true, n: 0, total: 0, pesan: 'Menyiapkan…' }); tampilUnduh();
    let jaga;
    const macet = () => selesai('Unduhan tidak bergerak. Muat ulang aplikasi, lalu coba lagi.');
    const tunggu = () => { clearTimeout(jaga); jaga = setTimeout(macet, 30000); };
    try {
      tunggu();
      const reg = await navigator.serviceWorker.ready;
      const saluran = new MessageChannel();
      saluran.port1.onmessage = (e) => {
        const d = e.data || {};
        unduh.n = d.n; unduh.total = d.total; unduh.jalan = d.n < d.total;
        if (unduh.jalan) { tunggu(); unduh.pesan = 'Menyimpan ' + d.n + ' dari ' + d.total + ' berkas…'; return tampilUnduh(); }
        clearTimeout(jaga);
        if (d.gagal) return selesai(d.gagal + ' berkas gagal disimpan. Cek internet dan ruang penyimpanan, lalu tekan lagi.');
        store.prefs.offline = true; U.save();
        selesai('✓ Semua materi tersimpan. Aman dipakai di mode pesawat.');
      };
      reg.active.postMessage({ tipe: 'unduh' }, [saluran.port2]);
    } catch (e) { clearTimeout(jaga); selesai('Gagal menyimpan. Muat ulang aplikasi, lalu coba lagi.'); }
  }

  // ---------- blok pengaturan di bawah menu materi ----------
  function atur() {
    const el = $('#atur'); if (!el) return;
    const jj = nama(store.prefs.jenjang);
    if (!el.firstChild) el.innerHTML = '<div class="atur"><b>Pengaturan</b><p class="cap atur-jj"></p><button type="button" class="btn sm" data-so="jenjang">Ganti jenjang</button>' +
      '<button type="button" class="btn sm" data-tp="mulai">Tes Penempatan</button>' +
      (KC.PAKET ? '<button type="button" class="btn sm" data-so="unduh">⤓ Simpan semua materi offline</button><progress hidden></progress><p class="cap atur-info" role="status"></p>' : '') + '</div>';
    el.querySelector('.atur-jj').textContent = 'Jenjang awal: ' + (jj || 'belum dipilih');
    tampilUnduh();
  }
  const menu = U.renderMenu;
  U.renderMenu = function () { menu.apply(this, arguments); atur(); };
  const render = U.render;
  U.render = function () { return S.view === 'jenjang' ? layar() : render.apply(this, arguments); };

  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-so]'); if (!t) return;
    const a = t.dataset.so;
    if (a === 'pilih') pilih(t.dataset.v);
    else if (a === 'jenjang') { tutupMenu(); S.view = 'jenjang'; U.render(); window.scrollTo(0, 0); }
    else if (a === 'batal') $('#tabs a[data-view="latihan"]').click();
    else if (a === 'unduh') simpanSemua();
  });

  // pernah disimpan semua: lengkapi lagi setelah aplikasi diperbarui
  if (store.prefs.offline) {
    KC.simpanOffline(true);
    if (bisaSimpan()) navigator.serviceWorker.addEventListener('controllerchange', () => KC.simpanOffline(true));
  }
})();
