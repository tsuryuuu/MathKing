// Memeriksa teks yang BENAR-BENAR tampil pada semua soal: rumus rusak, sisa markup, angka janggal.
const { chromium } = require('playwright');
const path = require('path');
const SEED = Number(process.env.SEED || 30);
(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const p = await b.newPage();
  await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua());
  const out = await p.evaluate((SEED) => {
    const hit = {}; let soal = 0;
    const lapor = (jenis, topik, info) => { const k = jenis + ' | ' + topik; const x = (hit[k] = hit[k] || [0, info]); x[0]++; };
    const periksa = (topik, s) => {
      if (s == null) return; s = String(s);
      if (/\bNaN\b|\bundefined\b|\[object|\bnull\b|\bInfinity\b/.test(s)) lapor('nilai-rusak', topik, s.slice(0, 160));
      const math = []; const tampil = s.replace(/-?\d*\\[dt]?frac\{[^{}]*\}\{[^{}]*\}(?![^$]*\$(?:[^$]*\$[^$]*\$)*[^$]*$)|\{\}\^\{\d+\}\\log \d+(?![^$]*\$(?:[^$]*\$[^$]*\$)*[^$]*$)/g, ' ');
      const luar = tampil.replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_, a, c) => { math.push(a || c); return ' '; });
      if (luar.includes('$') && !/Rp|\\\$/.test(luar)) lapor('dolar-ganjil', topik, s.slice(0, 160));
      if (/\\[a-zA-Z]{2,}|\{,\}|\^\{|_\{/.test(luar)) lapor('latex-di-luar-rumus', topik, s.slice(0, 160));
      if ((luar.match(/\*\*/g) || []).length % 2) lapor('tebal-ganjil', topik, s.slice(0, 160));
      for (const m of math) periksaTex(topik, m);
      if (/(\+|−)\s+(−|-)\s*\d/.test(luar) || /\+\s*-\s*\d/.test(luar)) lapor('tanda-ganda-teks', topik, s.slice(0, 160));
    };
    const periksaTex = (topik, asli) => {
      // \frac1n dan batas integral/sigma _a^{1} bukan koefisien/pangkat 1
      const m = asli.replace(/\\[dt]?frac\s*(\d|\\[a-z]+|[a-z])\s*(\d|[a-z])/g, ' F ').replace(/_(\{[^{}]*\}|\\?[a-z0-9]+)\^\{?-?[\w]+\}?/g, ' L ').replace(/\]_[^\s]+/g, ' ]');
      try { katex.renderToString(asli, { throwOnError: true, strict: 'ignore' }); } catch (e) { lapor('katex', topik, m.slice(0, 160)); }
      if (/\+\s*-|(?<![-\\])-\s*-(?!-)|−\s*-|\+\s*\(?−/.test(m)) lapor('tanda-ganda', topik, m.slice(0, 160));
      // pecahan campuran yang angkanya menempel: 13/5 padahal maksudnya 1 3/5
      if (/(?<![\^_{\d.])\d\s+\d+\/\d+/.test(m)) lapor('campuran-menempel', topik, m.slice(0, 160));
      if (/(?<![\^\\a-zA-Z{])\b1[a-wyz](?![a-z])/.test(m.replace(/\\[a-zA-Z]+/g, ' '))) lapor('koefisien-1', topik, m.slice(0, 160));
      if (/(?<![\d.,{])\b0\s*x\b|\^\{?1\}?(?![\d/])/.test(m)) lapor('nol-x-atau-pangkat-1', topik, m.slice(0, 160));
    };
    for (const t of KC.topics) for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < SEED; i++) {
      let q; try { q = KC.generate(t.id, lv, 1000 + i * 977); } catch (e) { lapor('gagal', t.id, e.message); continue; }
      soal++;
      [q.stem, q.intuition, q.answerTex && '$' + q.answerTex + '$', q.plot && q.plot.caption, ...q.steps, ...q.hints].forEach((s) => periksa(t.id, s));
      for (const o of q.options) { periksa(t.id, o.why); if (o.tex != null) periksaTex(t.id, o.tex); else periksa(t.id, o.text); }
    }
    return { soal, hit };
  }, SEED);
  console.log('soal', out.soal);
  const baris = Object.entries(out.hit).sort();
  for (const [k, [n, contoh]] of baris) console.log(n, k, '::', contoh.replace(/\n/g, ' '));
  require('fs').mkdirSync(path.join(__dirname, 'keluaran'), { recursive: true });
  require('fs').writeFileSync(path.join(__dirname, 'keluaran/teks.json'), JSON.stringify(out, null, 1));
  await b.close();
  // pangkat 1 di langkah penjelasan memang disengaja; temuan lain dianggap gagal
  const buruk = baris.filter(([k]) => !k.startsWith('nol-x-atau-pangkat-1'));
  console.log(buruk.length ? buruk.length + ' temuan: GAGAL' : 'SEMUA LULUS');
  process.exitCode = buruk.length ? 1 : 0;
})();
