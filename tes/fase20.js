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
    const mk = KC.ui.silabus.SILABUS.diskrit, kl = KC.ui.silabus.SILABUS.univ, semua = [mk, kl].flatMap((m) => m.pertemuan.flatMap((x) => x.ids || [])), ids = mk.pertemuan.flatMap((x) => x.ids || []);
    return { n: mk.pertemuan.length, hilang: semua.filter((id) => !KC.topicById[id]), kl: kl.pertemuan.length, kosong: mk.pertemuan.filter((x) => !x.ujian && !(x.ids || []).length && !x.kurang).length };
  });
  cek('16 pertemuan, semua materi yang dirujuk ada', d.n === 16 && d.kl === 16 && !d.hilang.length && !d.kosong, JSON.stringify(d));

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
  cek('materi di luar silabus tanpa tanda', await p.evaluate(() => { const U = KC.ui; U.S.readTopic = 'der-fourier'; U.render(); return !document.querySelector('#view .sil'); }));
  // ---- kalkulus: daftar, tanda, dan simulasi UTS/UAS
  await p.evaluate(() => { const U = KC.ui; U.S.track = 'univ'; U.S.scope = { type: 'all' }; U.S.readTopic = null; U.S.view = 'materi'; U.S.query = ''; U.S.silBuka = true; U.render(); });
  cek('halaman Kalkulus: 16 pertemuan, ubin bertanda, muat di 375px', await p.evaluate(() => document.querySelectorAll('#view .sil-daftar li').length === 16 && document.querySelectorAll('#view .tile .sil').length > 25 && document.querySelectorAll('#view [data-uj="mulai-sil"]').length === 2 && document.documentElement.scrollWidth <= 375));
  for (const [nama, ke, dari, sampai] of [['UTS', 0, 1, 7], ['UAS', 1, 9, 15]]) {
    // pindah lewat tab seperti pengguna: alamat ikut berubah, jadi hashchange yang telat tidak mengembalikan layar lama
    await p.evaluate(() => { const U = KC.ui; U.S.track = 'univ'; U.S.scope = { type: 'all' }; U.S.silBuka = true; document.querySelector('#tabs a[data-view="materi"]').click(); U.render(); });
    await p.click('#view [data-uj="mulai-sil"] >> nth=' + ke); await p.waitForSelector('#ujWaktu');
    const u = await p.evaluate(([dari, sampai]) => { const U = KC.ui, x = U.ujian.data(), per = U.silabus.SILABUS.univ.pertemuan.slice(dari - 1, sampai).map((m) => m.ids || []); return { n: x.soal.length, luar: x.soal.filter((q) => !per.flat().includes(q.topic)).length, kosong: per.filter((ids) => !x.soal.some((q) => ids.includes(q.topic))).length, judul: document.querySelector('#view .uj-kepala').textContent }; }, [dari, sampai]);
    cek('simulasi ' + nama + ': 20 soal, semua pertemuan ' + dari + '-' + sampai + ' kebagian', u.n === 20 && !u.luar && !u.kosong && u.judul.includes(nama + ' Kalkulus'), JSON.stringify(u));
    if (ke === 0) {
      const soal = await p.textContent('#view .prob .stem');
      await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.ujian && KC.ui.ujian.aktif()); await p.click('#tabs a[data-view="latihan"]');
      cek('simulasi UTS bertahan setelah muat ulang', (await p.textContent('#view .prob .stem')) === soal);
    }
    await p.click('[data-uj="kumpul"]'); await p.click('[data-uj="kumpul-ya"]');
    cek('rapor ' + nama + ' tampil', (await p.textContent('#view h1')).includes(nama + ' Kalkulus'));
    await p.click('[data-uj="selesai"]');
  }
  cek('tanpa error halaman', !galat.length, galat.join(' | '));
  await b.close(); console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
