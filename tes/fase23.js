// Fase 23: hitung mundur ujian, latihan campuran, dan rangkuman siap cetak.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 700 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  const keSilabus = async () => {
    await p.evaluate(() => { const U = KC.ui; U.syncTrack('dk-proposisi'); U.S.scope = { type: 'all' }; document.querySelector('#tabs a[data-view="materi"]').click(); U.render(); });
    await p.waitForSelector('#view .siap');
  };
  const lebar = () => p.evaluate(() => document.documentElement.scrollWidth);
  const hariDepan = (n) => p.evaluate((n) => { const d = new Date(); d.setDate(d.getDate() + n); return KC.ui.dayKey(d); }, n);
  const blok = () => p.textContent('#view .siap-blok >> nth=0');
  await keSilabus();

  const j = await p.evaluate(() => { const s = KC.ui.siap, a = (n) => Array.from({ length: n }, (_, i) => 'x' + i); return [s.jatah(a(12), 12).ids.length, s.jatah(a(12), 5).ids.length, s.jatah(a(12), 1).ids.length, s.jatah(a(12), 1).mepet, s.jatah(a(2), 30).ids.length, s.sahTanggal('0002-01-01'), s.sahTanggal('2027-13-40'), s.sahTanggal(null)]; });
  cek('jatah harian dibagi rata, paling banyak 5, dan tanggal rusak ditolak', j.join() === '1,3,5,true,1,false,false,false', j.join());

  await p.fill('#view [data-siap-tgl="UTS"]', await hariDepan(30));
  cek('tanggal ujian menampilkan hitung mundur dan jatah hari ini', /30 hari lagi/.test(await blok()) && /Latih jatah hari ini \(1 materi\)/.test(await blok()), await blok());
  cek('kartu dengan tanggal muat di 375px', (await lebar()) <= 375, String(await lebar()));
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.view); await p.waitForSelector('#view > *'); await keSilabus();
  cek('tanggal ujian bertahan setelah muat ulang', /30 hari lagi/.test(await blok()));
  await p.fill('#view [data-siap-tgl="UTS"]', await hariDepan(-2));
  cek('tanggal lewat diberi tahu', /sudah lewat/.test(await blok()), await blok());
  await p.evaluate(() => { KC.ui.store.prefs.jadwal = { diskrit: 'rusak' }; KC.ui.render(); });
  cek('jadwal rusak diabaikan', /Latih 5 terlemah/.test(await blok()) && !/hari lagi/.test(await blok()));

  const c = await p.evaluate(() => {
    const U = KC.ui, mk = U.silabus.SILABUS.diskrit, r = U.siap.ringkas(mk, mk.pertemuan[7]);
    U.store.akhir = {}; r.ids.forEach((id) => { U.store.akhir[id] = '11111'; });
    const lemah = mk.pertemuan[3].ids[0]; U.store.akhir[lemah] = '00000';
    const s = U.siap.campuran(r.rentang);
    return { n: s.length, lemah: s.filter((x) => x === lemah).length, luar: s.filter((x) => !r.ids.includes(x)).length };
  });
  cek('campuran 10 soal dari cakupan UTS, pertemuan lemah paling banyak', c.n === 10 && c.lemah >= 3 && c.luar === 0, JSON.stringify(c));

  await p.click('#view [data-siap="campur"][data-v="UTS"]');
  await p.waitForFunction(() => KC.ui.S.view === 'latihan' && KC.ui.S.cur && KC.ui.S.session.type === 'ulas');
  const s = await p.evaluate(() => ({ n: KC.ui.S.session.n, campur: KC.ui.S.session.campur, judul: document.querySelector('#view .ulas-kepala').textContent }));
  cek('sesi campuran berjalan 10 soal', s.n === 10 && s.campur && /Latihan campuran/.test(s.judul), JSON.stringify(s));
  await p.click('[data-u="keluar"]'); await p.waitForSelector('#cad', { state: 'attached' }); await keSilabus();

  await p.click('#view [data-siap="cetak"][data-v="UTS"]');
  await p.waitForSelector('#cetak .rk-rumus .katex');
  const l = await p.evaluate(() => ({ bagian: document.querySelectorAll('#cetak section').length, isi: document.querySelector('#cetak').scrollWidth, halaman: document.documentElement.scrollWidth }));
  cek('rangkuman cetak memuat 7 pertemuan dan muat di 375px', l.bagian === 7 && l.isi <= 375 && l.halaman <= 375, JSON.stringify(l));
  await p.screenshot({ path: '/tmp/cetak.png' });
  await p.emulateMedia({ media: 'print' });
  const cetak = await p.evaluate(() => ({ lain: [...document.body.children].filter((x) => x.id !== 'cetak' && getComputedStyle(x).display !== 'none').length, alat: getComputedStyle(document.querySelector('#cetak .cetak-alat')).display }));
  cek('saat dicetak hanya lembar rangkuman yang tampil', cetak.lain === 0 && cetak.alat === 'none', JSON.stringify(cetak));
  await p.pdf({ path: '/tmp/cetak.pdf', format: 'A4', margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' } });
  await p.emulateMedia({ media: 'screen' });
  await p.keyboard.press('Escape');
  cek('Escape menutup lembar', await p.evaluate(() => !document.querySelector('#cetak') && !document.body.classList.contains('ada-cetak')));

  cek('tidak ada galat halaman', !galat.length, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS');
  process.exit(gagal ? 1 : 0);
})();
