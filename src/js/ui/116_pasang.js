/* pasang.js: tombol "Install Aplikasi". Hanya aktif di versi web (ada manifest), tidak di artifact. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $ } = U;
  const tombol = $('#btnPasang'), info = $('#pasangInfo');
  if (!tombol || !info || !document.querySelector('link[rel="manifest"]')) return;
  const layarPenuh = window.matchMedia('(display-mode: standalone)');
  const terpasang = () => layarPenuh.matches || navigator.standalone === true;
  const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let ajakan = null;
  const perbarui = () => { tombol.hidden = terpasang() || !(ajakan || iOS); if (tombol.hidden) info.hidden = true; };

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ajakan = e; perbarui(); });
  window.addEventListener('appinstalled', () => { ajakan = null; tombol.hidden = true; info.hidden = true; KC.simpanOffline(true); U.toast('MathKing terpasang 🎉'); });
  if (layarPenuh.addEventListener) layarPenuh.addEventListener('change', perbarui);

  tombol.addEventListener('click', async () => {
    if (ajakan) {
      const e = ajakan; ajakan = null; // prompt() hanya boleh sekali per ajakan
      try { await e.prompt(); await e.userChoice; } catch (err) { U.toast('Buka menu browser lalu pilih "Install aplikasi"'); }
      return perbarui();
    }
    info.innerHTML = '<b>Pasang di iPhone / iPad</b><ol><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.</li></ol><button class="btn sm" type="button" id="pasangTutup">Mengerti</button>';
    info.hidden = !info.hidden;
  });
  info.addEventListener('click', (e) => { if (e.target.id === 'pasangTutup') info.hidden = true; });
  perbarui();
  // aplikasi terpasang menyimpan semua materi supaya lengkap saat offline
  if (terpasang()) {
    KC.simpanOffline(true);
    // versi baru mengambil alih: cache lama dibuang, jadi simpan ulang ke cache yang baru
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', () => KC.simpanOffline(true));
  }
})();
