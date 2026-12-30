// Fase 12 (v51): kunjungan pertama tidak mengunduh dua kali, dan nama kartu hafalan baru dimuat saat dipakai.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const DIST = path.resolve(__dirname, '../dist');
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const penuh = []; // alamat yang badan berkasnya benar-benar dikirim
  const server = http.createServer((req, res) => {
    let p = req.url.split('?')[0].slice(1);
    if (p === '') p = 'index.html';
    const f = path.join(DIST, p);
    if (!f.startsWith(DIST + path.sep) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    const isi = fs.readFileSync(f), etag = '"' + crypto.createHash('sha1').update(isi).digest('hex') + '"';
    // tajuk seperti GitHub Pages
    const tajuk = { 'content-type': JENIS[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600', etag };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, tajuk); return res.end(); }
    penuh.push(p); res.writeHead(200, tajuk); res.end(isi);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), galat = [];
  const ctx = await b.newContext({ viewport: { width: 375, height: 667 } });
  const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('http://127.0.0.1:' + server.address().port + '/');
  await p.waitForFunction(() => window.KC && KC.ui);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(1500);
  const dobel = [...new Set(penuh.filter((x, i) => penuh.indexOf(x) !== i))];
  cek('kunjungan pertama: tiap berkas dikirim utuh sekali saja', !dobel.length, dobel.join(', '));
  cek('nama kartu hafalan tidak ikut muatan awal', !(await p.evaluate(() => !!KC.NAMA_HAFAL)) && !fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').includes('Definisi titik kritis'));
  await p.evaluate(() => { KC.ui.S.view = 'hafalan'; KC.ui.render(); });
  await p.waitForSelector('#view .hf-title', { timeout: 15000 });
  const ada = await p.evaluate(() => Object.keys(KC.NAMA_HAFAL || {}).length);
  cek('membuka Hafalan memuat nama kartunya', ada > 100, ada);
  await p.click('[data-h="mode"][data-v="tabel"]');
  await p.click('[data-h="scope"][data-v="topik"]');
  await p.selectOption('#hfPick', 'apl-ekstrem');
  cek('kartu rumus memakai nama yang benar', (await p.innerText('#view')).includes('Definisi titik kritis'));
  cek('tanpa galat halaman', !galat.length, galat.join(' | '));
  await b.close(); server.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
