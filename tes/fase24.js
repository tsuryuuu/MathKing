// Fase 24: materi pelengkap dari perbandingan kurikulum luar.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const BARU = ['sd4-romawi', 'smp7-basis', 'sma11-binomial', 'sma12-normal', 'mul-ruang', 'mul-kurva', 'mul-koordinat', 'dk-poset', 'dk-warna', 'dk-automata', 'dk-peluang', 'olA-cina', 'olA-fermat', 'olB-vieta', 'olC-lingkaran'];

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua());
  const d = await p.evaluate((BARU) => {
    const cacat = [], tipis = [], materi = [];
    for (const id of BARU) {
      const t = KC.topicById[id]; if (!t || t.stub) { cacat.push('tidak ada ' + id); continue; }
      const m = t.materi.v2 || {}; if (!m.intuisi || !m.contoh || m.contoh.length < 2) materi.push(id);
      for (const x of (m.pra || []).concat(m.lanjut || [])) if (!KC.topicById[x]) materi.push(id + ' > ' + x);
      for (let lv = 1; lv <= 3; lv++) {
        const beda = new Set();
        for (let s = 0; s < 120; s++) {
          try {
            const q = KC.generate(id, lv, 700 + s * 89), teks = q.options.map((o) => o.tex || o.text);
            beda.add(q.stem + teks.slice().sort().join());
            if (!q.verified.ok || teks.length < 4 || new Set(teks).size !== teks.length || q.options.filter((o) => o.ok).length !== 1 || q.options.some((o) => !o.why) || /NaN|undefined|Infinity/.test(q.stem + teks.join() + q.steps.join())) { cacat.push(id + ' L' + lv + ' s' + s + ' ' + q.stem + ' ' + teks.join('|')); break; }
          } catch (e) { cacat.push(id + ' L' + lv + ' s' + s + ' ' + e.message); break; }
        }
        if (beda.size < 30) tipis.push(id + ' L' + lv + ' ' + beda.size);
      }
    }
    return { cacat, tipis, materi, total: KC.topics.length };
  }, BARU);
  cek('15 materi baru: kunci terverifikasi dan pilihan unik', !d.cacat.length, d.cacat.join('\n'));
  cek('tiap level minimal 30 ragam soal', !d.tipis.length, d.tipis.join(' | '));
  cek('materi lengkap dan prasyaratnya ada', !d.materi.length, d.materi.join(' | '));
  cek('jumlah materi 237', d.total === 237, d.total);
  const lebar = [];
  for (const id of BARU) {
    const ok = await p.evaluate((id) => { const U = KC.ui; U.syncTrack(id); U.S.view = 'materi'; U.S.scope = { type: 'topic', id }; U.S.readTopic = id; U.render(); return document.documentElement.scrollWidth <= 376 && !!document.querySelector('#view article.card.mat') && !document.querySelector('#view .katex-error'); }, id);
    if (!ok) lebar.push(id);
  }
  cek('halaman materi rapi di layar 375px', !lebar.length, lebar.join(' | '));
  cek('tidak ada galat halaman', !galat.length, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS');
  process.exit(gagal ? 1 : 0);
})();
