/* sd_links.js */
(function () {
  const KC = globalThis.KC;
  // bisa dipanggil ulang (tidak menambah dobel); versi web memanggilnya tiap paket selesai dimuat
  KC.sambung = function () {
    const add = (id, pra) => { const t = KC.topicById[id]; if (!t || !t.materi || !t.materi.v2) return; const v = t.materi.v2; v.pra = Array.isArray(v.pra) ? v.pra : []; pra.forEach((p) => { if (KC.topicById[p] && v.pra.indexOf(p) < 0) v.pra.push(p); }); };
    add('lim-substitusi', ['sd5-pecahan', 'sd6-bulat']);
    add('lim-faktor', ['sd4-faktor', 'sd4-pecahan', 'sd6-bulat']);
    add('tur-pangkat', ['sd5-pecahan', 'sd6-bulat']);
    add('lim-substitusi', ['smp9-pangkat']);
    add('lim-faktor', ['smp7-aljabar', 'smp9-kuadrat']);
    add('tur-pangkat', ['smp9-pangkat']);
    add('tur-singgung', ['smp8-garis']);
    add('apl-ekstrem', ['smp9-fungsikuadrat']);
    add('apl-linear', ['smp8-fungsi']);
    add('lim-substitusi', ['sma10-eksplog', 'sma10-fungsi']);
    add('tur-pangkat', ['sma10-eksplog', 'sma11-kalkulus']);
    add('lim-faktor', ['sma11-polinom']);
    add('lim-kontinu', ['sma10-mutlak', 'sma10-fungsi']);
    add('lim-trig', ['sma10-trigon', 'sma11-trigan', 'sma12-kalkulus']);
    add('tur-trig', ['sma10-trigon', 'sma11-trigan']);
    add('tur-singgung', ['sma11-kalkulus']);
    add('apl-ekstrem', ['sma11-kalkulus']);
    add('der-geometri', ['sma11-barisan']);
    add('der-barisan', ['sma11-barisan']);
    add('int-substitusi', ['sma12-integral']);
    add('int-tentu', ['sma11-kalkulus', 'sma12-integral', 'sma12-inferensial']);
    add('apl-luas', ['sma12-integral', 'sma11-kerucut']);
    add('apl-linear', ['sma11-proglin']);
    add('lim-tak-hingga', ['sma12-kalkulus', 'sma10-real']);
    add('mul-lagrange', ['sma11-lingkaran', 'sma11-kerucut', 'sma11-matriks']);
  };
  KC.sambung();
})();

;
