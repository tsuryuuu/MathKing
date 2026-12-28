/* isian.js: di HP, mode Isian menggulir ke kolom jawaban; sinkron tampilan setelah tab lain menyimpan. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, S } = U;
  const ponsel = window.matchMedia('(max-width:900px)');
  const halus = () => (window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth');

  // gulir secukupnya saja, supaya soalnya tetap sebanyak mungkin kelihatan
  function keJawaban() {
    const kotak = $('#view .typed'), baris = $('#view .actions.lengket');
    if (!ponsel.matches || !kotak || !baris) return;
    const nav = $('#tabs'), batas = (getComputedStyle(nav).display === 'none' ? innerHeight : nav.getBoundingClientRect().top) - baris.offsetHeight;
    const r = kotak.getBoundingClientRect(), geser = r.top < 8 ? r.top - 8 : Math.min(r.bottom - batas, r.top - 8);
    if (r.top < 8 || geser > 0) window.scrollBy({ top: geser, behavior: halus() });
  }
  // ditunda sebentar: alur "soal berikutnya" menggulir ke atas sesaat setelah kolomnya difokuskan
  let tunda = 0;
  const jadwalkan = () => { clearTimeout(tunda); tunda = setTimeout(keJawaban, 60); };

  document.addEventListener('focusin', (e) => { if (e.target.id === 'ans') jadwalkan(); });
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-act="format"][data-v="typed"]')) jadwalkan(); });

  // tab lain menyimpan: segarkan angka yang tampil tanpa mengganggu yang sedang diketik
  U.tersinkron = () => {
    const a = document.activeElement;
    if ((S.view === 'statistik' || S.view === 'belajar') && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) U.render();
  };
})();
