/* urut.js: menaruh sub-materi yang ditambahkan belakangan pada urutan belajar yang wajar. Hanya urutan tampil; kode soal tidak berubah. */
(function () {
  const KC = globalThis.KC;
  // [materi, 'sebelum' | 'sesudah', patokan]
  const PINDAH = [
    ['lim-formal', 'sebelum', 'lim-kontinu'],
    ['apl-polar', 'sesudah', 'apl-busur'],
    ['mul-fungsi', 'sebelum', 'mul-parsial'],
    ['pd-euler', 'sesudah', 'pd-dasar'],
    ['pd-substitusi', 'sesudah', 'pd-linear'],
    ['pd-eksak', 'sesudah', 'pd-substitusi'],
    ['pd-nonhomogen', 'sesudah', 'pd-orde2'],
    ['pd-laplace', 'sesudah', 'pd-nonhomogen'],
    ['pd-sistem', 'sesudah', 'pd-laplace'],
    ['int-sigma', 'sebelum', 'int-riemann'],
    ['sma10-pertidaksamaan', 'sebelum', 'sma10-mutlak'],
    ['dk-inferensi', 'sesudah', 'dk-kuantor'],
    ['dk-bukti', 'sesudah', 'dk-inferensi'],
    ['dk-floor', 'sesudah', 'dk-fungsi'],
    ['dk-fpb', 'sebelum', 'dk-modulo'],
    ['dk-kripto', 'sesudah', 'dk-modulo'],
    ['dk-gerbang', 'sesudah', 'dk-boolean'],
    ['dk-matriksgraf', 'sesudah', 'dk-graf'],
    ['dk-lintasan', 'sesudah', 'dk-matriksgraf'],
  ];
  for (const [id, posisi, patokan] of PINDAH) {
    const t = KC.topicById[id], p = KC.topicById[patokan];
    if (!t || !p) continue;
    KC.topics.splice(KC.topics.indexOf(t), 1);
    KC.topics.splice(KC.topics.indexOf(p) + (posisi === 'sesudah' ? 1 : 0), 0, t);
  }
})();
