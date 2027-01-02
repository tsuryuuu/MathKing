// Fase 27: tanda silabus materi pelengkap dan pesan untuk browser yang terlalu lama.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua());

  // materi pelengkap yang jelas masuk silabus kuliah
  const tanda = (id, track) => p.evaluate(([id, track]) => { const U = KC.ui; U.S.track = track; U.S.scope = { type: 'all' }; U.S.readTopic = id; U.S.view = 'materi'; U.render(); U.render(); const a = document.querySelector('#view article.card.mat .sil'); return a ? a.textContent : ''; }, [id, track]);
  cek('Teori Poset bertanda pertemuan 5 (relasi)', /P5\b/.test(await tanda('dk-poset', 'diskrit')));
  cek('Pewarnaan graf bertanda pertemuan 15 (teori graf II)', /P15\b/.test(await tanda('dk-warna', 'diskrit')));
  // yang tidak ada di judul pertemuan tidak diberi tanda asal-asalan
  for (const [id, track] of [['dk-automata', 'diskrit'], ['dk-peluang', 'diskrit'], ['mul-ruang', 'univ'], ['mul-kurva', 'univ'], ['mul-koordinat', 'univ']]) cek('tanpa tanda silabus: ' + id, (await tanda(id, track)) === '');
  cek('semua materi yang dirujuk silabus ada', await p.evaluate(() => Object.values(KC.ui.silabus.SILABUS).flatMap((m) => m.pertemuan.flatMap((x) => x.ids || [])).every((id) => KC.topicById[id])));
  cek('daftar silabus Diskrit memuat dua materi baru sebagai tombol', await p.evaluate(() => { const U = KC.ui; U.S.track = 'diskrit'; U.S.readTopic = null; U.S.silBuka = true; U.render(); return ['dk-poset', 'dk-warna'].every((id) => document.querySelector('#view .sil-daftar [data-id="' + id + '"]')); }));

  // browser tanpa regex lookbehind (Safari/iOS di bawah 16.4): skrip utama gagal dibaca, pengguna harus diberi tahu
  const lama = await b.newContext({ viewport: { width: 375, height: 667 } }), q = await lama.newPage();
  await q.addInitScript(() => { const Asli = window.RegExp; window.RegExp = function (pola, f) { if (String(pola).includes('(?<')) throw new SyntaxError('Invalid regular expression: invalid group specifier name'); return new Asli(pola, f); }; window.RegExp.prototype = Asli.prototype; });
  await q.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await q.waitForSelector('#browser-lama', { timeout: 5000 }).catch(() => {});
  const pesan = await q.$eval('#browser-lama', (e) => e.textContent).catch(() => '');
  cek('browser lama: pesan perbarui iOS/Safari 16.4 muncul', /16\.4/.test(pesan), pesan);
  const baik = await p.evaluate(() => !document.querySelector('#browser-lama'));
  cek('browser modern: pesan tidak muncul', baik);

  cek('tidak ada galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? 'ADA YANG GAGAL: ' + gagal : 'SEMUA LULUS');
  process.exit(gagal ? 1 : 0);
})();
