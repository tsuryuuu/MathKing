// Fase 11 (v51): kartu "Coba geser" untuk semua materi Limit dan Deret.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await b.newPage({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.topicById['lim-faktor']);
  const ids = await p.evaluate(() => KC.topics.filter((t) => t.group === 'limit' || t.group === 'deret').map((t) => t.id).concat('apl-polar', 'pd-euler', 'mul-vektor'));
  const tanpa = [], salah = [], lebar = [], diam = [];
  for (const id of ids) {
    const r = await p.evaluate((id) => {
      const U = KC.ui; U.S.view = 'materi'; U.S.readTopic = id; U.render(); U.render();
      const k = document.querySelectorAll('#view .jelajah');
      if (k.length !== 1) return { n: k.length };
      const s = k[0].querySelector('input'), o = k[0].querySelector('output');
      const set = (v) => { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); return o.textContent + k[0].querySelector('.jl-lapis').innerHTML; };
      const awal = set(s.min), akhir = set(s.max);
      return { n: 1, beda: awal !== akhir, teks: awal + akhir, lebar: document.documentElement.scrollWidth, svg: !!k[0].querySelector('svg.plot') };
    }, id);
    if (r.n !== 1 || !r.svg) { tanpa.push(id + ':' + r.n); continue; }
    if (!r.beda) diam.push(id);
    if (/NaN|undefined|Infinity/.test(r.teks)) salah.push(id);
    if (r.lebar > 375) lebar.push(id + ':' + r.lebar);
  }
  cek(ids.length + ' materi punya tepat satu kartu bergrafik', ids.length === 25 && !tanpa.length, ids.length + ' ' + tanpa.join(', '));
  cek('menggeser slider mengubah gambar/angka', !diam.length, diam.join(', '));
  cek('tidak ada NaN, undefined, atau Infinity', !salah.length, salah.join(', '));
  cek('375px tanpa geser samping', !lebar.length, lebar.join(', '));
  // angka limit/jumlah yang ditulis di kartu harus cocok dengan hitungan numeriknya
  const meleset = await p.evaluate(() => Object.entries(KC.ui.jelajah.DATA).filter(([, d]) => {
    const dekat = (u, v, tol) => Math.abs(u - v) <= tol * Math.max(1, Math.abs(v));
    if (d.jenis === 'dekat') { if (d.kiri === undefined) return false; return !dekat(d.f(d.a - 1e-4), d.kiri, 2e-3) || !dekat(d.f(d.a + 1e-4), d.kanan, 2e-3); }
    if (d.jenis === 'euler') return !dekat(Math.pow(1 + 2 / 1e6, 1e6), d.f(2), 1e-4);
    if (d.jenis === 'jauh') return !dekat(d.f(1e6), d.L, 1e-4);
    if (d.jenis === 'barisan') return d.L !== undefined && !dekat(KC.ui.jelajah.nilai(d, 20000).pop(), d.L, 1e-3);
    if (d.jenis === 'hampir') return !dekat(d.g(d.coba, d.nMax), d.f(d.coba), d.tol);
    return false;
  }).map(([id]) => id));
  cek('nilai limit dan jumlah deret cocok secara numerik', !meleset.length, meleset.join(', '));
  // keyboard dan kembali ke materi turunan: slider lama tetap ada
  await p.evaluate(() => { const U = KC.ui; U.S.readTopic = 'lim-faktor'; U.render(); });
  const s = p.locator('#view .jelajah input'); await s.focus(); const v0 = await s.inputValue(); await p.keyboard.press('ArrowRight');
  cek('bisa digeser lewat keyboard', (await s.inputValue()) !== v0);
  const lama = await p.evaluate(() => { const U = KC.ui; const t = KC.topics.find((t) => t.group === 'turunan' && t.materi.v2 && t.materi.v2.contoh.some((c) => c.grafik && c.grafik.curves && c.grafik.curves[0].f)); U.S.readTopic = t.id; U.render(); return { geser: document.querySelectorAll('#view .geser:not(.jl)').length, jl: document.querySelectorAll('#view .jelajah').length }; });
  cek('slider turunan lama tetap jalan, kartu baru hanya di Limit/Deret', lama.geser > 0 && lama.jl === 0, JSON.stringify(lama));
  cek('tanpa error halaman', !galat.length, galat.join(' | '));
  await b.close(); console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
