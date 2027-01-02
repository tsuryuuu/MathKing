/* gabung.js: menggabungkan simpanan dari beberapa tab (tiga arah: titik terakhir, tab ini, tab lain). */
(function () {
  'use strict';
  const KC = globalThis.KC;
  const obj = (v) => !!v && typeof v === 'object';
  const salin = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
  const sama = (a, b) => a === b || (obj(a) && obj(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && sama(a[k], b[k])));

  // angka yang bertambah dari dua tab harus dijumlahkan selisihnya, bukan diambil salah satu
  const JUMLAH = /^(total\.[nc]|topics\.[^.]+\.[nc]|days\.[^.]+|log\.[^.]+\.[nc]|log\.[^.]+\.g\.[^.]+\.\d|cards\.[^.]+\.(n|salah)|salah\.[^.]+\.salah)$/;
  const TERBESAR = /^(best\.[^.]+|salah\.[^.]+\.waktu|cadang\.n)$/;
  const UTUH = /^prefs\.[^.]+$/;

  // isi lama dengan hitungan dinolkan: pijakan bila tab lain sudah menghapus sesuatu yang di sini masih bertambah
  const nol = (v, jalur) => {
    if (!obj(v)) return JUMLAH.test(jalur) ? 0 : v;
    const h = Array.isArray(v) ? [] : {};
    for (const k of Object.keys(v)) h[k] = nol(v[k], jalur ? jalur + '.' + k : k);
    return h;
  };
  // riwayat benar/salah: tempelkan jawaban baru tab ini di belakang riwayat tab lain
  const riwayat = (dasar, kita, mereka) => {
    for (let k = 1; k < kita.length; k++) if ((dasar + kita.slice(-k)).slice(-10) === kita) return (mereka + kita.slice(-k)).slice(-10);
    return (mereka + kita).slice(-10);
  };

  function tiga(dasar, kita, mereka, jalur) {
    if (sama(kita, dasar)) return mereka;
    if (sama(mereka, dasar)) return kita;
    if (kita === undefined) return mereka;
    if (mereka === undefined) mereka = nol(dasar, jalur);
    if (jalur === 'prefs.tes') return ((mereka && mereka.waktu) || 0) > ((kita && kita.waktu) || 0) ? mereka : kita; // hasil tes terbaru menang
    if (jalur === 'mulaiTarget' && mereka) return kita < mereka ? kita : mereka;
    if (JUMLAH.test(jalur)) return Math.max(0, (mereka || 0) + kita - (dasar || 0));
    if (TERBESAR.test(jalur)) return Math.max(mereka || 0, kita);
    if (/^akhir\.[^.]+$/.test(jalur) && typeof mereka === 'string') return riwayat(dasar || '', kita, mereka);
    if (!obj(kita) || UTUH.test(jalur)) return kita;
    const h = Array.isArray(kita) ? [] : {};
    for (const k of new Set(Object.keys(kita).concat(Object.keys(obj(mereka) ? mereka : {})))) {
      const v = tiga(obj(dasar) ? dasar[k] : undefined, kita[k], obj(mereka) ? mereka[k] : undefined, jalur ? jalur + '.' + k : k);
      if (v !== undefined) h[k] = v;
    }
    return h;
  }

  // tulis hasil ke objek yang sudah ada, supaya rujukan yang sedang dipegang kode lain tetap berlaku
  function terapkan(tujuan, isi) {
    for (const k of Object.keys(tujuan)) if (!(k in isi)) delete tujuan[k];
    for (const k of Object.keys(isi)) {
      const a = tujuan[k], b = isi[k];
      if (obj(a) && obj(b) && Array.isArray(a) === Array.isArray(b)) { if (a !== b) terapkan(a, b); }
      else tujuan[k] = b;
    }
  }

  KC.gabung = { salin, tiga: (dasar, kita, mereka) => tiga(dasar, kita, mereka, ''), terapkan };
})();
