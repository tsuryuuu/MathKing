/* ulas.js: sesi "Latih semua" dari rekap mingguan: 3 soal per topik lemah, bergiliran, lalu ringkasan. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc, S } = U;
  const PER = 3;
  const aktif = () => !!S.session && S.session.type === 'ulas';
  const benar = () => S.session.items.filter((i) => i.ok).length;
  const keTab = (v) => $('#tabs a[data-view="' + v + '"]').click();

  // lingkup latihan sebelum sesi dikembalikan begitu sesi selesai atau ditinggalkan
  function pulang() { const s = S.session; if (s && s.asal) { S.scope = s.asal.scope; S.track = s.asal.track; s.asal = null; } }

  // campur = tiap isi ids satu soal (boleh berulang); selain itu 3 soal per topik
  function mulai(ids, campur) {
    ids = ids.filter((id) => KC.topicById[id]);
    if (!ids.length) return;
    const asal = aktif() && S.session.asal ? S.session.asal : { scope: S.scope, track: S.track };
    U.startSession('latihan');
    Object.assign(S.session, { type: 'ulas', ids, campur: !!campur, n: (campur ? 1 : PER) * ids.length, asal });
    Object.assign(S, { salahMode: false, readTopic: null, cur: null });
    if (U.newProblem()) { keTab('latihan'); window.scrollTo(0, 0); }
  }

  const buat = U.newProblem;
  U.newProblem = (kode, tetap) => {
    if (kode || !aktif()) return buat(kode, tetap);
    const s = S.session;
    if (s.items.length >= s.n) { pulang(); S.cur = null; S.view = 'ringkasan'; return false; }
    const id = s.ids[s.items.length % s.ids.length];
    U.syncTrack(id); S.scope = { type: 'topic', id };
    return buat(kode, tetap);
  };

  const latihan = U.viewPractice;
  U.viewPractice = function () {
    latihan();
    if (!aktif() || S.session.items.length > S.session.n) return;
    const s = S.session, ke = Math.min(s.n, s.items.length + (S.checked ? 0 : 1));
    $('#view').insertAdjacentHTML('afterbegin', '<div class="card ingat ulas"><div class="ulas-kepala"><span><b>' + (s.campur ? 'Latihan campuran' : 'Latih semua') + '</b> · soal ' + ke + ' dari ' + s.n + ' · benar ' + benar() + '</span><button class="btn sm" data-u="keluar">Selesai</button></div><i><u style="width:' + Math.round((100 * s.items.length) / s.n) + '%"></u></i></div>');
  };

  const ringkasan = U.viewSummary;
  U.viewSummary = function () {
    if (!aktif()) return ringkasan();
    const s = S.session;
    const baris = [...new Set(s.ids)].map((id) => {
      const t = KC.topicById[id], milik = s.items.filter((i) => i.title === t.title), ok = milik.filter((i) => i.ok).length;
      return milik.length ? '<div class="bar"><span>' + esc(t.title) + '</span><i><u style="width:' + Math.round((100 * ok) / milik.length) + '%"></u></i><em>' + ok + '/' + milik.length + '</em></div>' : '';
    }).join('');
    $('#view').innerHTML = '<h1 class="hf-title">Sesi selesai</h1><div class="stats"><div class="stat"><b>' + benar() + ' / ' + s.items.length + '</b><span>jawaban benar</span></div></div><div class="card sec">' + baris +
      '</div><div class="actions"><button class="btn primary" data-u="mulai" data-ids="' + s.ids.join(' ') + (s.campur ? '" data-campur="1' : '') + '">Ulangi sesi ini</button><button class="btn" data-u="statistik">Kembali ke Statistik</button></div>';
  };

  U.latihCampur = (ids) => mulai(ids, true);

  // memilih hal lain mengakhiri sesi (fase capture: jalan sebelum pengendali utama)
  const akhiri = () => { if (aktif()) { pulang(); S.cur = null; U.startSession(S.mode); } };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-act="scope"],[data-act="track"],[data-act="mode"],[data-act="practice-topic"],[data-act="restart"],[data-b="ulang"],[data-h="lemah"]')) akhiri(); }, true);
  document.addEventListener('submit', (e) => { if (e.target.id === 'codeform') akhiri(); }, true);
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-u]'); if (!t) return;
    const a = t.dataset.u;
    if (a === 'mulai') mulai((t.dataset.ids || '').split(' '), t.dataset.campur === '1');
    else if (a === 'keluar') { akhiri(); keTab('statistik'); }
    else if (a === 'statistik') { akhiri(); keTab('statistik'); }
  });
})();
