// Membuat ulang gambar layar untuk README: npm run gambar (rakit dulu dengan python3 build.py).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { penggunaLama } = require('../tes/awal');
const TUJUAN = path.resolve(__dirname, '../docs/gambar');

(async () => {
  fs.mkdirSync(TUJUAN, { recursive: true });
  const b = penggunaLama(await chromium.launch());
  const p = await (await b.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, reducedMotion: 'reduce', locale: 'id-ID' })).newPage();
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  await p.evaluate(() => KC.muatSemua());
  const foto = async (nama) => { await p.waitForTimeout(400); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: path.join(TUJUAN, nama + '.jpg'), type: 'jpeg', quality: 82 }); };
  const buka = (v) => p.click('#tabs a[data-view="' + v + '"]');

  await p.evaluate(() => { const U = KC.ui; U.syncTrack('tur-pangkat'); U.S.scope = { type: 'topic', id: 'tur-pangkat' }; U.startSession(U.S.mode); U.newProblem(); U.S.view = 'latihan'; U.render(); });
  await p.click('#view [data-act="pick"] >> nth=0').catch(() => {});
  await foto('latihan');
  await p.evaluate(() => { const U = KC.ui; U.store.akhir = { 'dk-proposisi': '1111111', 'dk-gerbang': '11011', 'dk-ekuivalen': '11111', 'dk-himpunan': '110' }; U.syncTrack('dk-proposisi'); U.S.scope = { type: 'all' }; });
  await buka('materi'); await foto('materi');
  await buka('belajar'); await foto('belajar');
  await p.evaluate(() => { KC.ui.hafalSilabus('UTS Matematika Diskrit', ['dk-proposisi', 'dk-ekuivalen']); }); await buka('hafalan');
  await p.click('#view [data-h="flip"]').catch(() => {}); await foto('hafalan');
  console.log(await p.evaluate(() => JSON.stringify({ topik: KC.topics.length, jalur: KC.tracks.map((t) => t.label) })));
  await b.close();
})();
