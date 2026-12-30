// Versi web: tiap paket jenjang, dimuat sendirian, harus menghasilkan soal dan materi yang sama persis dengan artifact.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const DIST = 'file://' + path.resolve(__dirname, '../dist');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

const potret = (nama) => {
  const ids = KC.topics.filter((t) => !nama || KC.paketTopik(t) === nama).map((t) => t.id);
  const hasil = {};
  for (const id of ids) {
    const t = KC.topicById[id];
    let soal;
    try { soal = [1, 2, 3].map((l) => [7, 1234].map((s) => KC.generate(id, l, s))); } catch (e) { soal = 'GALAT ' + e.message; }
    hasil[id] = JSON.stringify([soal, t.materi, t.prereq, t.code3]);
  }
  return hasil;
};

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch());
  const buka = async (berkas, hash = '') => {
    const p = await (await b.newContext({ viewport: { width: 375, height: 800 } })).newPage();
    p.galat = []; p.on('pageerror', (e) => p.galat.push(e.message));
    await p.goto(DIST + '/' + berkas + hash);
    await p.waitForFunction(() => window.KC && KC.ui);
    return p;
  };
  // artifact host menambahkan charset sendiri; dari file:// kita tambahkan supaya adil
  fs.writeFileSync(path.resolve(__dirname, '../dist/uji-app.html'), '<meta charset="utf-8">' + fs.readFileSync(path.resolve(__dirname, '../dist/app.html'), 'utf8'));
  const a = await buka('uji-app.html');
  const w0 = await buka('index.html');
  await w0.waitForFunction(() => KC.ui.S.cur);
  const awal = await w0.evaluate(() => ({ paket: Object.keys(KC.paketSelesai), total: KC.topics.length, soal: !!KC.ui.S.cur }));
  cek('halaman awal hanya memuat paket kalkulus', awal.paket.join() === 'kalkulus' && awal.soal, JSON.stringify(awal));
  const urut = (p) => p.evaluate(() => KC.topics.map((t) => [t.id, t.code3, t.title, t.group].join()).join('|'));
  cek('daftar topik sama dengan artifact', (await urut(w0)) === (await urut(a)));

  const nama = await w0.evaluate(() => Object.keys(KC.PAKET));
  // paket 'hafal' tidak berisi topik; diuji di fase12.js
  for (const n of nama.filter((x) => x !== 'hafal')) {
    const p = await buka('index.html', '#statistik');
    await p.evaluate((x) => KC.muatPaket(x), n);
    // soal hanya bergantung pada seed, jadi hasilnya harus identik
    const web = await p.evaluate(potret, n);
    const asli = await a.evaluate(potret, n);
    const beda = Object.keys(asli).filter((id) => web[id] !== asli[id]);
    cek('paket ' + n + ' berdiri sendiri (' + Object.keys(asli).length + ' topik)', Object.keys(asli).length > 0 && !beda.length && !p.galat.length, beda.slice(0, 3).map((id) => id + ' ' + String(web[id]).slice(0, 120)).join(' | ') + p.galat.join());
    await p.context().close();
  }

  // memilih materi yang belum dimuat lewat kode soal dan lewat menu
  const kode = await a.evaluate(() => KC.generate('sd4-pecahan', 2, 99).code);
  const w = await buka('index.html');
  await w.evaluate((c) => { document.querySelector('#codein').value = c; document.querySelector('#codeform').requestSubmit(); }, kode);
  await w.waitForFunction((c) => KC.ui.S.cur && KC.ui.S.cur.code === c, kode, { timeout: 8000 }).then(() => cek('kode soal SD membuka soal yang sama', true), () => cek('kode soal SD membuka soal yang sama', false));

  const h = await buka('index.html', '#hafalan');
  await h.waitForFunction(() => Object.keys(KC.paketSelesai).length === Object.keys(KC.PAKET).length, null, { timeout: 8000 }).then(() => cek('hafalan memuat semua paket', true), () => cek('hafalan memuat semua paket', false));

  // gagal muat: pesan dan tombol coba lagi, lalu berhasil
  const g = await buka('index.html', '#statistik');
  const asliSmp = await g.evaluate(() => { const u = KC.PAKET.smp; KC.PAKET.smp = 'paket/tidak-ada.js'; return u; });
  await g.evaluate(() => { const U = KC.ui; U.S.scope = { type: 'topic', id: KC.topics.find((t) => t.group === 'smp7').id }; U.S.view = 'latihan'; U.newProblem(); U.render(); });
  const ada = await g.waitForSelector('[data-paket="ulang"]', { timeout: 8000 }).then(() => true, () => false);
  cek('paket gagal dimuat: muncul tombol coba lagi', ada);
  await g.evaluate((u) => { KC.PAKET.smp = u; }, asliSmp);
  if (ada) await g.click('[data-paket="ulang"]');
  await g.waitForFunction(() => KC.ui.S.cur && KC.ui.S.cur.topic.startsWith('smp'), null, { timeout: 8000 }).then(() => cek('coba lagi berhasil', true), () => cek('coba lagi berhasil', false));
  cek('tanpa galat halaman', ![w0, w, h, g].some((p) => p.galat.length), [w0, w, h, g].flatMap((p) => p.galat).slice(0, 3).join(' | '));

  // tombol pasang
  const i = await buka('index.html');
  cek('tombol pasang tersembunyi sebelum ada ajakan', await i.isHidden('#btnPasang'));
  await i.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.ditanya = (window.ditanya || 0) + 1; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); window.dispatchEvent(e); });
  cek('tombol pasang muncul', await i.isVisible('#btnPasang'));
  const lebar = await i.evaluate(() => document.documentElement.scrollWidth);
  cek('header tidak melebar di 375px', lebar <= 375, lebar);
  await i.screenshot({ path: path.resolve(__dirname, 'keluaran/pasang.png') });
  await i.click('#btnPasang');
  cek('klik tombol memanggil prompt sekali lalu hilang', await i.evaluate(() => window.ditanya === 1) && await i.isHidden('#btnPasang'));

  const ios = await (await b.newContext({ viewport: { width: 375, height: 800 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' })).newPage();
  await ios.goto(DIST + '/index.html');
  await ios.click('#btnPasang');
  cek('iOS mendapat petunjuk Safari', (await ios.innerText('#pasangInfo')).includes('Layar Utama'));
  await ios.click('#pasangTutup');
  cek('petunjuk bisa ditutup', await ios.isHidden('#pasangInfo'));

  const s = await b.newContext({ viewport: { width: 375, height: 800 }, userAgent: 'iPhone' });
  await s.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  const sp = await s.newPage(); await sp.goto(DIST + '/index.html'); await sp.waitForTimeout(300);
  cek('tersembunyi saat sudah terpasang', await sp.isHidden('#btnPasang'));
  cek('artifact tanpa tombol pasang', await a.isHidden('#btnPasang'));
  await b.close();
  fs.rmSync(path.resolve(__dirname, '../dist/uji-app.html'), { force: true }); // dist/ diunggah ke GitHub Pages
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
