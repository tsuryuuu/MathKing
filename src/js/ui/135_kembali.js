/* kembali.js: tombol Back Android menutup lapisan yang terbuka (coretan, laci menu) sebelum meninggalkan halaman.
   Memakai CloseWatcher supaya riwayat peramban tidak diutak-atik; peramban yang belum mendukung berjalan seperti biasa. */
(function () {
  'use strict';
  const U = globalThis.KC.ui, { $ } = U;
  U.tahanKembali = (tutup) => {
    if (!window.CloseWatcher) return () => {};
    try { const w = new window.CloseWatcher(); w.onclose = tutup; return () => w.destroy(); } catch (e) { return () => {}; }
  };
  const laci = $('#side'); if (!laci) return;
  let lepas = null;
  // laci dibuka dan ditutup dari beberapa modul, jadi yang diamati kelasnya
  new MutationObserver(() => {
    const buka = laci.classList.contains('open');
    if (buka && !lepas) lepas = U.tahanKembali(() => { laci.classList.remove('open'); $('#scrim').hidden = true; });
    else if (!buka && lepas) { lepas(); lepas = null; }
  }).observe(laci, { attributes: true, attributeFilter: ['class'] });
})();
