// Fase 16 (v51): slider di grafik pembahasan soal latihan Limit.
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
  const siap = () => p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  await siap();

  // buka soal pertama topik itu yang cocok dengan syarat, lalu menyerah supaya grafiknya muncul
  const buka = async (id, syarat) => {
    await p.reload(); await siap();
    const code = await p.evaluate(([id, syarat]) => {
      const S = new Function('q', 'return ' + syarat);
      for (let l = 1; l <= 3; l++) for (let s = 1; s <= 80; s++) { let q; try { q = KC.generate(id, l, s); } catch (e) { continue; } if (S(q)) return q.code; }
      throw new Error('soal tidak ketemu: ' + id);
    }, [id, syarat]);
    await p.evaluate((c) => KC.ui.newProblem(c), code);
    await p.click('#view [data-act="giveup"]');
  };
  const geser = (v) => p.locator('#view .geser input').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const hasil = () => p.locator('#view .geser output').textContent();
  const angka = (t) => (t.match(/≈ −?[\d.]+(,\d+)?/g) || []).map((x) => Number(x.slice(2).replace('−', '-').replace(/\./g, '').replace(',', '.')));
  const limitnya = () => p.evaluate(() => { const g = [...KC.ui.grafik.values()].pop(); return g.spec.hlines[0].y; });

  for (const id of ['lim-akar', 'lim-trig', 'lim-e', 'lim-lhopital']) {
    await buka(id, 'q.plot && (q.plot.points || []).length > 0');
    const ada = await p.locator('#view .geser').count();
    if (ada !== 1) { cek(id + ': slider muncul', false, 'jumlah ' + ada); continue; }
    await geser(100);
    const L = await limitnya(), t = await hasil(), n = angka(t);
    cek(id + ': di ujung slider kedua sisi merapat ke limit', n.length >= 2 && n.slice(0, -1).every((v) => Math.abs(v - L) < 0.01 * Math.max(1, Math.abs(L))), L + ' | ' + t);
  }

  await buka('lim-tak-hingga', 'q.plot && (q.plot.hlines || []).length > 0');
  cek('lim-tak-hingga: slider muncul', (await p.locator('#view .geser').count()) === 1);
  await geser(0); const awal = await hasil(); await geser(100); const akhir = await hasil();
  const L = await limitnya(), n = angka(akhir);
  cek('lim-tak-hingga: x menjauh dan f(x) mendekati asimtot', awal !== akhir && n.length >= 1 && Math.abs(n[0] - L) < 0.01 * Math.max(1, Math.abs(L)), L + ' | ' + akhir);

  await geser(50); const sebelum = await hasil();
  await p.focus('#view .geser input'); await p.keyboard.press('ArrowRight');
  cek('tombol panah menggeser slider', (await hasil()) !== sebelum);
  cek('tidak ada luapan di layar 375px', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 375);

  await buka('lim-tak-hingga', 'q.plot && !(q.plot.hlines || []).length');
  cek('grafik tanpa garis limit tidak diberi slider', (await p.locator('#view .geser').count()) === 0);
  cek('tanpa galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
