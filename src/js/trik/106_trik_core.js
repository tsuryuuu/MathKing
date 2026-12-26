/* trik_core.js: kelompok spesial "Trik Hitung Cepat & Pondasi Berhitung" (jalurnya sendiri, tampil di semua jalur). */
(function () {
  const KC = globalThis.KC, SD = KC.SD;
  const g = { id: 'trik', title: '⚡ Trik Hitung Cepat & Pondasi Berhitung', short: 'Trik Hitung', track: 'trik' };
  KC.groups.push(g); KC.groupById.trik = g;
  KC.trikTopic = (id, title, blurb, gen) => { KC.register({ id, group: 'trik', title, blurb, prereq: false, materi: { ringkas: blurb, rumus: [], salah: [] }, gen }); };
})();

;
