/* baru.js: beri tahu bila versi baru aplikasi sudah siap (hanya versi web). */
(function () {
  'use strict';
  const KC = globalThis.KC;
  if (!KC.PAKET || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const sw = navigator.serviceWorker;
  let menunggu = null, diminta = false, banner = null;

  function tampil(pekerja) {
    menunggu = pekerja;
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'baru'; banner.className = 'card baru'; banner.setAttribute('role', 'status');
      banner.innerHTML = '<span><b>Versi baru tersedia</b></span><button type="button" class="btn primary sm" data-baru="muat">Muat ulang</button><button type="button" class="btn ghost sm" data-baru="nanti" aria-label="Nanti saja">✕</button>';
      banner.addEventListener('click', (e) => {
        const t = e.target.closest('[data-baru]'); if (!t) return;
        if (t.dataset.baru === 'nanti') { banner.hidden = true; return; }
        diminta = true; t.disabled = true;
        if (menunggu.state === 'installed') menunggu.postMessage({ tipe: 'aktifkan' }); else location.reload();
      });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
  }
  // muat ulang hanya bila diminta pengguna, supaya latihan tidak terputus tiba-tiba
  sw.addEventListener('controllerchange', () => { if (diminta) { diminta = false; location.reload(); } });

  const amati = (pekerja) => {
    if (!pekerja) return;
    const periksa = () => { if (pekerja.state === 'installed' && sw.controller) tampil(pekerja); };
    pekerja.addEventListener('statechange', periksa); periksa();
  };
  sw.ready.then((reg) => {
    amati(reg.waiting); amati(reg.installing);
    reg.addEventListener('updatefound', () => amati(reg.installing));
    // aplikasi terpasang sering dibiarkan terbuka: periksa lagi saat kembali dilihat
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
})();
