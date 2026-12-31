/* jembatan.js: peta prasyarat, deteksi "macet", pemanasan singkat, lalu kembali ke soal semula. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, S, store, esc } = U;
  const JUMLAH = 3;

  // Topik kuliah -> fondasinya, dari yang paling dekat. Topik lain memakai materi.v2.pra.
  const ALJABAR = 'smp7-aljabar sd5-pecahan sd6-bulat';
  const PANGKAT = 'smp9-pangkat sd5-pecahan sd6-bulat';
  const PETA = {};
  const petakan = (topik, dasar) => topik.split(' ').forEach((t) => { PETA[t] = dasar.split(' '); });

  petakan('lim-substitusi', 'smp7-aljabar sd5-pecahan sd6-bulat sma10-fungsi');
  petakan('lim-faktor lim-akar', 'smp9-kuadrat smp7-aljabar sd5-pecahan sd4-faktor');
  petakan('lim-tak-hingga lim-asimtot lim-satu-sisi lim-kontinu lim-ivt', 'lim-substitusi ' + PANGKAT);
  petakan('lim-trig lim-apit', 'sma10-trigon lim-faktor sd5-pecahan');
  petakan('lim-e lim-lhopital', 'lim-substitusi sma10-eksplog ' + PANGKAT);

  petakan('tur-definisi', 'lim-faktor ' + ALJABAR);
  petakan('tur-pangkat', PANGKAT + ' smp7-aljabar');
  petakan('tur-hasilkali tur-hasilbagi tur-rantai tur-tingkat-tinggi tur-singgung', 'tur-pangkat ' + PANGKAT);
  petakan('tur-trig tur-arc tur-parametrik', 'tur-rantai sma10-trigon sd5-pecahan');
  petakan('tur-eksplog tur-logaritmik tur-hiperbolik', 'tur-rantai sma10-eksplog ' + PANGKAT);
  petakan('tur-implisit tur-invers', 'tur-rantai smp7-aljabar sd5-pecahan');

  petakan('apl-ekstrem apl-monoton apl-belok apl-optimasi apl-interval', 'tur-pangkat smp9-kuadrat smp7-aljabar');
  petakan('apl-laju apl-newton apl-mvt apl-linear apl-ekonomi apl-jarak', 'tur-pangkat smp8-garis smp7-aljabar sd5-pecahan');

  petakan('int-dasar', 'tur-pangkat ' + PANGKAT);
  petakan('int-tentu int-substitusi int-parsial int-riemann int-numerik int-rata-rata', 'int-dasar ' + PANGKAT);
  petakan('int-trig int-subst-trig int-arc', 'int-substitusi sma10-trigon sd5-pecahan');
  petakan('int-rasional', 'int-substitusi lim-faktor ' + ALJABAR);
  petakan('int-tak-wajar int-tfk int-simetri int-mutlak int-hiperbolik', 'int-tentu ' + PANGKAT);

  petakan('apl-luas apl-luas-y apl-gerak apl-kerja apl-tekanan apl-surplus', 'int-tentu smp9-fungsikuadrat ' + PANGKAT);
  petakan('apl-cakram apl-kulit apl-busur apl-penampang apl-permukaan apl-pusat-massa', 'apl-luas int-tentu smp9-lengkung sd5-pecahan');

  petakan('der-barisan der-geometri', 'sma11-barisan smp8-pola sd5-pecahan');
  petakan('der-teleskop der-uji der-rasio der-operasi', 'der-geometri sma11-barisan sd5-pecahan');
  petakan('der-taylor der-galat der-fourier', 'der-geometri tur-tingkat-tinggi ' + PANGKAT);

  petakan('mul-parsial mul-gradien mul-bidang mul-kritis mul-lagrange', 'tur-rantai tur-pangkat ' + ALJABAR);
  petakan('mul-lipat mul-triple mul-garis', 'int-tentu int-dasar ' + PANGKAT);
  petakan('mul-fungsi mul-vektor', 'tur-rantai tur-pangkat ' + ALJABAR);
  petakan('pd-euler pd-nonhomogen pd-substitusi pd-sistem', 'int-dasar smp9-kuadrat ' + ALJABAR);
  petakan('pd-dasar pd-terpisah pd-linear pd-model', 'int-dasar tur-eksplog ' + ALJABAR);
  petakan('pd-orde2 pd-laplace pd-eksak', 'int-dasar smp9-kuadrat ' + ALJABAR);

  petakan('trik-perkalian', 'sd2-kalibagi');
  petakan('trik-porogapit', 'sd2-kalibagi sd4-faktor');

  const prasyarat = (id) => {
    const t = KC.topicById[id]; if (!t) return [];
    const d = PETA[id] || (t.materi && t.materi.v2 && t.materi.v2.pra) || t.pra || [];
    return d.filter((x) => x !== id && KC.topicById[x]);
  };

  // hasil 10 jawaban terakhir per materi ('1' benar) sudah dicatat di store.akhir
  const riwayat = (id) => String((store.akhir || {})[id] || '');
  const kuat = (id) => { const w = riwayat(id); return w.length >= 5 && w.split('1').length - 1 >= 0.8 * w.length; };
  const macet = (id) => { const w = riwayat(id); return w.endsWith('00') || (w.length >= 3 && w.split('1').length - 1 < w.length / 2); };
  const pilihFondasi = (id) => { const d = prasyarat(id); return d.find((x) => !kuat(x)) || d[0] || null; };
  U.jembatan = { prasyarat, macet, pilihFondasi, PETA };

  let saran = null;   // { dari, kode: soal tempat saran ditampilkan, asal: kode soal yang salah }
  let panas = null;   // sesi pemanasan yang sedang berjalan

  const rekam = U.record;
  U.record = function (p, ok) {
    rekam(p, ok);
    if (ok) { if (saran && saran.dari === p.topic) saran = null; return; }
    // mode flashcard langsung pindah soal, jadi saran ditaruh di soal berikutnya
    if (macet(p.topic) && pilihFondasi(p.topic)) saran = { dari: p.topic, asal: p.code, kode: S.format === 'flash' ? null : p.code };
  };

  const simpanPrefs = U.savePrefs;
  // selama pemanasan, pilihan asli pengguna yang disimpan, bukan materi pemanasan
  U.savePrefs = () => {
    if (!panas) return simpanPrefs();
    const kini = { scope: S.scope, track: S.track, mode: S.mode, level: S.level };
    const a = panas.simpan; Object.assign(S, { scope: a.scope, track: a.track, mode: a.mode, level: a.level });
    simpanPrefs(); Object.assign(S, kini);
  };

  const KUNCI = ['cur', 'checked', 'picked', 'typed', 'hints', 'revealed', 'idea', 'scope', 'track', 'mode', 'level', 'session', 'salahMode'];
  function mulai(dari) {
    const id = pilihFondasi(dari); if (!id) return;
    const simpan = panas ? panas.simpan : KUNCI.reduce((o, k) => { o[k] = S[k]; return o; }, {});
    saran = null;
    Object.assign(S, { scope: { type: 'topic', id }, level: 1, salahMode: false, view: 'latihan', readTopic: null });
    U.startSession('latihan'); U.syncTrack(id);
    panas = { id, simpan, sesi: S.session };
    U.newProblem(); S.focusAns = false; U.render(); window.scrollTo(0, 0);
  }
  function kembali() {
    if (!panas) return;
    const a = panas.simpan; panas = null; saran = null;
    Object.assign(S, a, { view: 'latihan', focusAns: false });
    U.render(); window.scrollTo(0, 0);
  }

  const selesai = () => !!panas && panas.sesi.items.length >= JUMLAH;
  const kartuSaran = () => {
    const id = pilihFondasi(saran.dari);
    return '<div class="card sec jembatan" role="note"><p><b>Agak macet di langkah dasarnya?</b> Coba pemanasan ' + JUMLAH + ' soal cepat di: <b>' + esc(KC.topicById[id].title) + '</b></p>' +
      '<p class="cap">Fondasi untuk ' + esc(KC.topicById[saran.dari].title) + '. Soalmu yang sekarang disimpan.</p>' +
      '<div class="actions"><button type="button" class="btn primary" data-j="mulai" data-id="' + saran.dari + '">Mulai pemanasan</button><button type="button" class="btn ghost" data-j="nanti">Nanti saja</button></div></div>';
  };

  function hias() {
    // pengguna pindah materi, mode, atau sesi sendiri: pemanasan dianggap ditinggalkan
    if (panas && (S.session !== panas.sesi || S.scope.type !== 'topic' || S.scope.id !== panas.id || S.salahMode)) panas = null;
    if (S.view !== 'latihan' || !S.cur) return;
    const root = $('#view'), soal = root.querySelector('.prob'); if (!soal) return;
    if (panas) {
      const n = panas.sesi.items.length, beres = selesai();
      soal.insertAdjacentHTML('beforebegin', '<div class="card ingat pemanasan"><span><b>Pemanasan ' + Math.min(JUMLAH, n + (S.checked ? 0 : 1)) + ' dari ' + JUMLAH + '</b>: ' + esc(KC.topicById[panas.id].title) + '</span><button type="button" class="btn sm" data-j="kembali">Kembali ke soal sebelumnya</button></div>');
      if (beres) {
        const lanjut = $('#btnNext'); if (lanjut) lanjut.hidden = true;
        const benar = panas.sesi.items.filter((x) => x.ok).length;
        soal.insertAdjacentHTML('beforebegin', '<div class="card sec jembatan selesai" role="status"><p><b>Pemanasan selesai: ' + benar + ' dari ' + n + ' benar.</b></p><div class="actions"><button type="button" class="btn primary" data-j="kembali">Kembali ke soal sebelumnya</button></div></div>');
      }
    }
    if (saran) {
      if (saran.kode === null && S.cur.code !== saran.asal) saran.kode = S.cur.code;
      if (saran.kode !== null && saran.kode !== S.cur.code) saran = null;
      else if (saran.kode !== null && pilihFondasi(saran.dari)) {
        const banner = root.querySelector('.banner');
        (banner || soal).insertAdjacentHTML(banner ? 'afterend' : 'beforebegin', kartuSaran());
      }
    }
  }
  U.kait.jembatan = hias;

  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-j]'); if (!t) return;
    if (t.dataset.j === 'mulai') mulai(t.dataset.id);
    else if (t.dataset.j === 'kembali') kembali();
    else { saran = null; const k = t.closest('.jembatan'); if (k) k.remove(); }
  });
  // Enter sesudah soal terakhir pemanasan berarti kembali, bukan soal baru
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !selesai() || !S.checked || S.view !== 'latihan') return;
    const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'button' || tag === 'a' || tag === 'summary' || tag === 'textarea') return;
    e.preventDefault(); e.stopPropagation(); kembali();
  }, true);
})();
