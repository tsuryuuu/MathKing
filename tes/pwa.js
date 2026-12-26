// Versi web (dist/index.html): bisa di-install, tetap jalan saat offline; artifact (dist/app.html) tidak ikut PWA.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const DIST = path.resolve(__dirname, '../dist');
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/MathKing-\//, '');
    if (p === '' || p === '/') p = 'index.html';
    const f = path.join(DIST, p);
    if (!f.startsWith(DIST + path.sep) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': JENIS[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/MathKing-/'; // subfolder, seperti GitHub Pages
  const b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 375, height: 800 } });
    await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    const siap = () => p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur, null, { timeout: 20000 });
    await p.goto(url); await siap();
    const m = await p.evaluate(async () => {
      const l = document.querySelector('link[rel="manifest"]'); if (!l) return null;
      const j = await (await fetch(l.href)).json();
      const ikon = await Promise.all(j.icons.map(async (i) => (await fetch(new URL(i.src, l.href))).ok));
      return { nama: j.name, ikon: ikon.every(Boolean), display: j.display };
    });
    cek('manifest dan ikon termuat', !!m && m.nama === 'MathKing' && m.ikon && m.display === 'standalone', JSON.stringify(m));
    const aktif = await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 15000))]));
    cek('service worker aktif', aktif);
    if (aktif) {
      await ctx.setOffline(true);
      let ok = true; try { await p.reload(); await siap(); } catch (e) { ok = false; }
      cek('dibuka ulang saat offline tetap jalan', ok);
    }
    cek('tanpa galat halaman', !errs.length, errs.slice(0, 3).join(' | '));
    cek('artifact tidak memuat PWA', !/serviceWorker|rel="manifest"/.test(fs.readFileSync(path.join(DIST, 'app.html'), 'utf8')));
  } catch (e) { cek('tes PWA berjalan', false, e.message); }
  await b.close(); server.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
