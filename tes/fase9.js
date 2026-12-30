// Fase 9 (v51): 15 generator kalkulus yang dulu soalnya itu-itu saja harus cukup bervariasi.
const { chromium } = require('playwright');
const path = require('path');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const TOPIK = ['apl-pusat-massa', 'der-teleskop', 'der-operasi', 'mul-garis', 'tur-arc', 'mul-kritis', 'pd-eksak', 'apl-luas', 'apl-mvt', 'pd-terpisah', 'tur-hiperbolik', 'apl-cakram', 'apl-kulit', 'apl-busur', 'int-hiperbolik'];
// tahap dua: hanya level yang ditambah ragamnya
const TAHAP2 = { 'lim-akar': [3], 'mul-lipat': [3], 'int-parsial': [1], 'int-numerik': [1, 2], 'tur-trig': [2], 'tur-eksplog': [2, 3], 'tur-invers': [3], 'apl-newton': [3], 'tur-logaritmik': [3], 'der-taylor': [3], 'der-fourier': [2] };

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const galat = [];
  const p = await b.newPage(); p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/app.html')); await p.waitForFunction(() => window.KC && KC.ui.S.cur);
  for (const id of TOPIK.concat(Object.keys(TAHAP2))) {
    const hasil = await p.evaluate(([id, levels]) => levels.map((lv) => {
      const unik = new Set(); const rusak = [];
      for (let seed = 1; seed <= 120; seed++) {
        try {
          const s = KC.generate(id, lv, seed), benar = s.options.find((o) => o.ok), teks = JSON.stringify([s.stem, s.options, s.steps, s.okWhy]);
          if (/undefined|NaN|Infinity|\[object/.test(teks)) rusak.push(seed + ': teks rusak');
          if (!s.steps || s.steps.length < 3 || !s.hints || s.hints.length < 3) rusak.push(seed + ': langkah/petunjuk kurang');
          unik.add(s.stem + '|' + (benar.tex || benar.text));
        } catch (e) { rusak.push(seed + ': ' + e.message); }
      }
      return { lv, unik: unik.size, rusak: rusak.slice(0, 2) };
    }), [id, TAHAP2[id] || [1, 2, 3]]);
    const kurang = hasil.filter((h) => h.unik < 30), rusak = hasil.filter((h) => h.rusak.length);
    cek(id + ': minimal 30 soal unik per level', !kurang.length, hasil.map((h) => 'L' + h.lv + '=' + h.unik).join(' '));
    cek(id + ': semua seed menghasilkan soal utuh', !rusak.length, JSON.stringify(rusak));
  }
  cek('tidak ada galat halaman', !galat.length, galat.join(' | '));
  await b.close();
  console.log(gagal ? 'ADA ' + gagal + ' TES GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
