// Fase 13 (v51): coretan bertahan setelah muat ulang, dan tombol Back menutup coretan/laci dulu.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const URL_APP = 'file://' + path.resolve(__dirname, '../dist/index.html');

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const buka = async (palsu) => {
    const ctx = await b.newContext({ viewport: { width: 375, height: 667 } });
    // Back di Android = permintaan tutup pada CloseWatcher; di sini diganti tiruan supaya bisa dipicu
    if (palsu) await ctx.addInitScript(() => { window.penjaga = []; window.CloseWatcher = class { constructor() { window.penjaga.push(this); } destroy() { window.penjaga = window.penjaga.filter((x) => x !== this); } }; window.back = () => { const w = window.penjaga.pop(); if (w) w.onclose(); return !!w; }; });
    const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message));
    await p.goto(URL_APP); await siap(p); return p;
  };
  const siap = (p) => p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  const kode = (p) => p.evaluate(() => KC.ui.S.cur.code);
  const coret = async (p) => {
    await p.click('[data-act="coret"]');
    const r = await p.locator('#coret canvas').boundingBox();
    await p.mouse.move(r.x + 20, r.y + 20); await p.mouse.down(); await p.mouse.move(r.x + 120, r.y + 90, { steps: 8 }); await p.mouse.up();
  };
  const tinta = (p) => p.evaluate(() => { const c = document.querySelector('#coret canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
  const muatUlang = async (p) => { await p.reload(); await siap(p); };

  const p = await buka();
  const lingkup = await p.evaluate(() => KC.ui.S.scope.type);
  await coret(p); const soal = await kode(p);
  await muatUlang(p);
  cek('muat ulang: soal yang dicoret kembali', (await kode(p)) === soal, soal + ' vs ' + (await kode(p)));
  cek('lingkup latihan tidak berubah', (await p.evaluate(() => KC.ui.S.scope.type)) === lingkup);
  await p.click('[data-act="coret"]');
  cek('coretannya masih ada', (await tinta(p)) > 100);
  await p.click('[data-alat="kosong"]'); await p.click('[data-alat="tutup"]'); await muatUlang(p);
  cek('coretan dihapus: soal tidak dipaksa kembali', (await kode(p)) !== soal);
  await coret(p); const lewat = await kode(p); await p.click('[data-alat="tutup"]');
  await p.click('[data-act="skip"]'); await muatUlang(p);
  cek('soal dilewati: tidak dipulihkan', (await kode(p)) !== lewat);
  await coret(p); const dijawab = await kode(p); await p.click('[data-alat="tutup"]');
  await p.click('[data-act="giveup"]'); await muatUlang(p);
  cek('soal sudah dijawab: tidak dipulihkan (tidak terhitung dua kali)', (await kode(p)) !== dijawab);
  await p.evaluate(() => localStorage.setItem('mathking.coret', '{rusak'));
  await muatUlang(p);
  cek('simpanan coretan rusak diabaikan', !!(await kode(p)));

  // soal dari paket yang belum dimuat saat aplikasi dibuka
  await p.evaluate(() => KC.muatPaket('sd').then(() => { const U = KC.ui; U.S.scope = { type: 'group', id: KC.topicById['sd4-pecahan'].group }; U.syncTrack('sd4-pecahan'); U.savePrefs(); U.newProblem(); U.render(); }));
  await coret(p); const sd = await kode(p), grup = await p.evaluate(() => KC.ui.S.scope.type);
  await muatUlang(p);
  cek('soal dari paket malas juga kembali, lingkup tetap', (await kode(p)) === sd && (await p.evaluate(() => KC.ui.S.scope.type)) === grup, sd + ' ' + (await kode(p)) + ' ' + (await p.evaluate(() => KC.ui.S.scope.type)));

  const a = await buka(true);
  await coret(a);
  const kembali = await a.evaluate(() => window.back());
  cek('Back menutup coretan', kembali && (await a.isHidden('#coret')));
  await a.click('#btnMenu');
  const k2 = await a.evaluate(() => window.back());
  cek('Back menutup laci menu', k2 && !(await a.evaluate(() => document.querySelector('#side').classList.contains('open') || !document.querySelector('#scrim').hidden)));
  await a.click('#btnMenu'); await a.click('#scrim', { position: { x: 360, y: 300 } });
  await coret(a); await a.click('[data-alat="tutup"]');
  cek('ditutup biasa: Back tidak tertahan', (await a.evaluate(() => window.penjaga.length)) === 0);
  cek('tanpa galat halaman', !galat.length, galat.join(' | '));
  await b.close(); console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
