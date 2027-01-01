// Gambar pratinjau repo (1280x640) untuk Settings > Social preview: node alat/banner.js
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const AKAR = path.resolve(__dirname, '..');
const data = (f, jenis) => 'data:' + jenis + ';base64,' + fs.readFileSync(path.join(AKAR, f)).toString('base64');
const font = (nama, f, w) => "@font-face{font-family:'" + nama + "';src:url(" + data('aset/font/' + f, 'font/woff2') + ");font-weight:" + w + '}';

const html = '<!doctype html><style>' +
  font('SG', 'space-grotesk-latin-700.woff2', 700) + font('IN', 'inter-latin-500.woff2', 500) +
  'body{margin:0;width:1280px;height:640px;overflow:hidden;background:#FAF9F6;color:#0F172A;font:500 30px/1.45 IN,sans-serif;position:relative}' +
  '.teks{position:absolute;left:84px;top:132px;width:560px} img.ikon{width:92px;height:92px;display:block}' +
  'h1{font:700 96px/1 SG,sans-serif;margin:28px 0 18px} p{margin:0;color:#526077} .alamat{margin-top:34px;color:#1E40AF;font-size:26px}' +
  '.hp{position:absolute;width:280px;border:1px solid #CBD5E1;border-radius:28px;display:block}' +
  '</style><div class="teks"><img class="ikon" src="' + data('pwa/ikon-192.png', 'image/png') + '"><h1>MathKing</h1><p>Latihan matematika dari SD sampai kuliah. Soal tanpa habis, pembahasan tiap pilihan.</p><p class="alamat">tsuryuuu.github.io/MathKing</p></div>' +
  '<img class="hp" style="left:690px;top:96px" src="' + data('docs/gambar/latihan.jpg', 'image/jpeg') + '">' +
  '<img class="hp" style="left:990px;top:48px" src="' + data('docs/gambar/materi.jpg', 'image/jpeg') + '">';

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 640 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(AKAR, 'docs/gambar/pratinjau.png') });
  await b.close();
})();
