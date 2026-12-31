// Fase 20: tanda silabus kuliah pada materi Matematika Diskrit.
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
  const lebar = () => p.evaluate(() => document.documentElement.scrollWidth);

  const d = await p.evaluate(() => {
    const mk = KC.ui.silabus.SILABUS.diskrit, ids = mk.pertemuan.flatMap((x) => x.ids || []);
    return { n: mk.pertemuan.length, hilang: ids.filter((id) => !KC.topicById[id]), kosong: mk.pertemuan.filter((x) => !x.ujian && !(x.ids || []).length && !x.kurang).length, kalk: Object.keys(KC.ui.silabus.peta).filter((id) => !id.startsWith('dk-')) };
  });
  cek('16 pertemuan, semua materi yang dirujuk ada', d.n === 16 && !d.hilang.length && !d.kosong, JSON.stringify(d));
  cek('kalkulus belum ditandai', !d.kalk.length, d.kalk.join(', '));

  await p.evaluate(() => { const U = KC.ui; U.S.track = 'diskrit'; U.S.scope = { type: 'all' }; U.S.readTopic = null; U.S.view = 'materi'; U.render(); });
  const h = await p.evaluate(() => ({ daftar: document.querySelectorAll('#view .sil-daftar li').length, tile: document.querySelectorAll('#view .tile .sil').length, harap: [...document.querySelectorAll('#view .tile')].filter((t) => KC.ui.silabus.peta[t.dataset.id]).length, menu: document.querySelectorAll('#menuList .scope.t .sil').length }));
  cek('halaman Diskrit: daftar 16 pertemuan dan tanda di ubin serta menu', h.daftar === 16 && h.harap > 8 && h.tile === h.harap && h.menu === h.harap, JSON.stringify(h));
  await p.click('#view .sil-daftar summary');
  cek('daftar silabus terbuka muat di 375px', (await lebar()) <= 375, String(await lebar()));
  await p.click('#view .sil-daftar li .btn >> nth=0');
  cek('tombol di daftar membuka materinya, bertanda pertemuan 1', await p.evaluate(() => { const a = document.querySelectorAll('#view article.card.mat .sil'); return a.length === 1 && a[0].textContent.includes('P1'); }));
  cek('materi dengan dua pertemuan menyebut keduanya', await p.evaluate(() => { const U = KC.ui; U.S.readTopic = 'dk-boolean'; U.render(); U.render(); const a = document.querySelectorAll('#view article.card.mat .sil'); return a.length === 1 && a[0].textContent.includes('P12, 13'); }));
  await p.fill('#q', 'boolean').catch(() => p.evaluate(() => { const q = document.querySelector('#q'); q.value = 'boolean'; q.dispatchEvent(new Event('input', { bubbles: true })); }));
  cek('tanda tetap ada saat mencari di menu', await p.evaluate(() => document.querySelectorAll('#menuList .scope.t[data-id="dk-boolean"] .sil').length === 1));
  cek('materi kalkulus tanpa tanda', await p.evaluate(() => { const U = KC.ui; U.S.readTopic = 'lim-faktor'; U.render(); return !document.querySelector('#view .sil'); }));
  cek('tanpa error halaman', !galat.length, galat.join(' | '));
  await b.close(); console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
