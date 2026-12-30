// Fase 10 (v51): Tes Penempatan. Naik tingkat selama benar, berhenti begitu goyah, tidak mengotori statistik.
const { chromium } = require('playwright');
const path = require('path');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const KUNCI = 'kalkulus-tanpa-batas.v1';

(async () => {
  const b = await chromium.launch(); const galat = [];
  const url = 'file://' + path.resolve(__dirname, '../dist/index.html');
  const buka = async () => {
    const ctx = await b.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.KC && KC.ui);
    return p;
  };
  let lebar = 0;
  // jawab terus sampai tes selesai; pilih(nomor) menentukan benar atau tidak
  const jalani = async (p, pilih) => {
    let n = 0;
    await p.click('#view [data-tp="mulai"]');
    for (;;) {
      await p.waitForFunction(() => { const t = KC.ui.tes.keadaan(); return t && (t.selesai || (t.soal && document.querySelector('[data-tp="jawab"]'))); });
      lebar = Math.max(lebar, await p.evaluate(() => document.documentElement.scrollWidth));
      const i = await p.evaluate((benar) => { const t = KC.ui.tes.keadaan(); if (t.selesai) return null; return benar ? t.soal.options.findIndex((o) => o.ok) : -1; }, pilih(n));
      if (i === null) return n;
      await p.click('[data-tp="jawab"][data-i="' + i + '"]'); n++;
    }
  };
  const hasil = (p) => p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); return { tes: s.prefs.tes, jenjang: s.prefs.jenjang, total: s.total.n, scope: KC.ui.S.scope, view: KC.ui.S.view }; }, KUNCI);

  let p = await buka();
  let n = await jalani(p, () => false);
  cek('selalu belum tahu: berhenti setelah 2 soal', n === 2, n);
  let h = await hasil(p);
  cek('saran SD, materi pertama yang keliru, statistik tetap kosong', h.tes.jenjang === 'sd' && h.tes.topik === 'sd3-pecahan' && h.total === 0, JSON.stringify(h));
  await p.click('[data-tp="pakai"]'); await p.waitForFunction(() => KC.ui.S.view === 'latihan' && KC.ui.S.cur);
  h = await hasil(p);
  cek('mulai dari sini: jenjang SD, lingkup materi itu', h.jenjang === 'sd' && h.scope.type === 'topic' && h.scope.id === 'sd3-pecahan', JSON.stringify(h));

  p = await buka();
  n = await jalani(p, () => true);
  cek('selalu benar: 12 soal (3 per tingkat) sampai universitas', n === 12, n);
  h = await hasil(p);
  cek('saran universitas tanpa materi lemah', h.tes.jenjang === 'univ' && !h.tes.topik && h.total === 0, JSON.stringify(h.tes));
  await p.click('[data-tp="pakai"]'); await p.waitForFunction(() => KC.ui.S.view === 'latihan' && KC.ui.S.cur);
  h = await hasil(p);
  cek('universitas: lingkup semua materi', h.jenjang === 'univ' && h.scope.type === 'all', JSON.stringify(h));

  p = await buka();
  n = await jalani(p, (k) => k < 3);
  h = await hasil(p);
  cek('lulus SD lalu goyah di SMP: saran SMP', n === 5 && h.tes.jenjang === 'smp' && h.tes.topik === 'smp7-pltv', n + ' ' + JSON.stringify(h.tes));

  p = await buka();
  await p.click('#view [data-tp="mulai"]'); await p.waitForSelector('[data-tp="keluar"]'); await p.click('[data-tp="keluar"]');
  cek('berhenti tes kembali ke pilihan jenjang', !!(await p.$('[data-so="pilih"]')) && !(await p.evaluate((k) => (JSON.parse(localStorage.getItem(k) || '{}').prefs || {}).tes, KUNCI)));

  cek('layar 375px tidak meluber', lebar <= 376, lebar);
  cek('tidak ada galat halaman', !galat.length, galat.join(' | '));
  await b.close();
  console.log(gagal ? 'ADA ' + gagal + ' TES GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
