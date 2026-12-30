/* paket.js: versi web memuat materi per jenjang saat dibutuhkan. Di artifact (KC.PAKET kosong) semuanya lewat. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, S, store } = U;
  const ALAMAT = KC.PAKET || {}, janji = {};
  const selesai = (KC.paketSelesai = KC.paketSelesai || {});
  const paketTopik = (t) => (t.group === 'trik' ? 'trik' : t.track === 'diskrit' ? 'diskrit' : t.track === 'olim' ? 'olim' : t.track === 'sekolah' ? (t.cls <= 6 ? 'sd' : t.cls <= 9 ? 'smp' : 'sma') : 'kalkulus');
  KC.paketTopik = paketTopik;
  const belum = (topik) => [...new Set(topik.filter(Boolean).map(paketTopik))].filter((n) => ALAMAT[n] && !selesai[n]);

  // simpan untuk offline lewat service worker (tidak ada efek di artifact)
  KC.simpanOffline = (semua) => {
    if (!KC.PAKET || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.ready.then((r) => r.active && r.active.postMessage({ tipe: 'simpan', semua: !!semua, daftar: Object.keys(selesai).map((n) => ALAMAT[n]) })).catch(() => {});
  };

  KC.muatPaket = (nama) => {
    if (!ALAMAT[nama] || selesai[nama]) return Promise.resolve();
    if (!janji[nama]) {
      janji[nama] = new Promise((ok, gagal) => {
        const s = document.createElement('script');
        const batal = () => { s.remove(); delete janji[nama]; gagal(new Error('gagal memuat paket ' + nama)); };
        s.src = ALAMAT[nama]; s.onerror = batal;
        s.onload = () => { if (!selesai[nama]) return batal(); KC.sambung(); KC.simpanOffline(false); ok(); };
        document.head.appendChild(s);
      });
    }
    return janji[nama];
  };
  KC.muatSemua = () => Promise.all(Object.keys(ALAMAT).map(KC.muatPaket));
  if (!KC.PAKET) return;

  const salah = () => Object.values(store.salah || {}).map((x) => x && KC.topicById[x.t]);
  const perluSoal = (kode) => {
    if (kode) { const c = KC.parseCode(kode); return c ? [KC.topicById[c.topic]] : []; }
    return S.salahMode ? salah() : U.scopeTopics();
  };
  const perluTampil = () => {
    if (S.view === 'hafalan') return KC.topics;
    if (S.view === 'materi') return [KC.topicById[S.readTopic || (S.scope.type === 'topic' ? S.scope.id : '')]];
    if (S.view === 'latihan') return (S.cur ? [KC.topicById[S.cur.topic]] : []).concat(perluSoal());
    return [];
  };

  const buatSoal = U.newProblem, gambar = U.render;
  let tunda = null; // soal yang menunggu paketnya
  U.newProblem = (kode, tetap) => {
    if (!belum(perluSoal(kode)).length) { tunda = null; return buatSoal(kode, tetap); }
    const c = kode && KC.parseCode(kode);
    if (c && !tetap) { S.scope = { type: 'topic', id: c.topic }; U.syncTrack(c.topic); }
    tunda = { kode, tetap }; S.cur = null;
    return true;
  };

  const layarTunggu = (html) => {
    $$('#tabs a').forEach((a) => { if (a.dataset.view === (S.view === 'ringkasan' ? 'latihan' : S.view)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    U.renderMenu();
    $('#view').innerHTML = html;
  };
  U.render = () => {
    const menunggu = tunda && S.view === 'latihan';
    // menu Hafalan juga butuh paket berisi nama kartunya
    const hafal = () => (S.view === 'hafalan' && ALAMAT.hafal && !selesai.hafal ? ['hafal'] : []);
    const kurang = belum(menunggu ? perluSoal(tunda.kode) : perluTampil()).concat(hafal());
    if (!kurang.length) {
      if (menunggu) { const { kode, tetap } = tunda; tunda = null; buatSoal(kode, tetap); }
      return gambar();
    }
    layarTunggu('<p class="loading" role="status">Memuat materi…</p>');
    Promise.all(kurang.map(KC.muatPaket)).then(() => U.render(), () => {
      if (!belum(menunggu && tunda ? perluSoal(tunda.kode) : perluTampil()).concat(hafal()).length) return U.render();
      layarTunggu('<div class="card"><p><b>Materi ini belum bisa dimuat.</b> Sambungkan internet, lalu coba lagi.</p><div class="row"><button class="btn" data-paket="ulang">Coba lagi</button><button class="btn ghost" data-paket="segarkan">Muat ulang aplikasi</button></div></div>');
    });
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-paket]'); if (!t) return;
    if (t.dataset.paket === 'segarkan') location.reload(); else U.render();
  });
})();
