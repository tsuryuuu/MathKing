/* mulai.js: dijalankan paling akhir, setelah semua pembungkus terpasang. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { S, store } = U;
  const h0 = location.hash.slice(1); if (['latihan', 'materi', 'statistik', 'hafalan', 'belajar'].includes(h0)) S.view = h0;
  if (store.prefs.theme) document.documentElement.dataset.theme = store.prefs.theme;
  U.startSession(S.mode);
  // pengguna baru memilih jenjang dulu, supaya paket materi lain tidak ikut diunduh
  if (U.penggunaBaru && S.view === 'latihan') S.view = 'jenjang'; else U.newProblem();
  U.render();
  KC.simpanOffline(false);
})();
