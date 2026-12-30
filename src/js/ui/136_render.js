/* render.js: satu-satunya tempat yang menentukan urutan lapisan U.render. U.render saat ini = tampilan dasar + gerbang paket. */
(function () {
  'use strict';
  const U = globalThis.KC.ui, dasar = U.render, k = U.kait;
  U.render = function () {
    // layar tes penempatan dan pilih jenjang menggantikan tampilan biasa beserta hiasannya
    if (!k.tes()) {
      if (!k.jenjang()) { dasar(); k.coret(); k.jembatan(); k.geser(); k.tabel(); }
      k.tampilan();
    }
    k.jelajah();
  };
})();
