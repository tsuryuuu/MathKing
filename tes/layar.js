// Membuka semua halaman (materi tiap topik, pembahasan, hafalan, statistik, belajar) lalu memeriksa teks yang tampil.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const p = await b.newPage({ viewport: { width: 375, height: 800 } });
  await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua());
  const out = await p.evaluate(async () => {
    const U = KC.ui, S = U.S, hit = {};
    const catat = (jenis, di, teks) => { const k = jenis + ' | ' + di; const x = (hit[k] = hit[k] || [0, teks]); x[0]++; };
    const pindai = (di) => {
      const root = document.querySelector('#view').cloneNode(true);
      root.querySelectorAll('.katex-error').forEach((e) => catat('katex-error', di, e.textContent.slice(0, 120)));
      root.querySelectorAll('.katex, textarea, script, .code, code').forEach((e) => e.replaceWith(' '));
      root.querySelectorAll('*').forEach((e) => e.append(' '));
      const t = root.textContent;
      for (const [jenis, re] of [['tex-mentah', /\\[a-zA-Z]{2,}|\{,\}|\^\{/], ['dolar', /(?<!Rp)\$/], ['bintang', /\*\*/], ['rusak', /\bNaN\b|\bundefined\b|\[object|\bInfinity\b|\bnull\b/]]) {
        const m = t.match(re); if (m) catat(jenis, di, t.slice(Math.max(0, m.index - 70), m.index + 60).replace(/\s+/g, ' '));
      }
      if (document.documentElement.scrollWidth > window.innerWidth) catat('melebar', di, String(document.documentElement.scrollWidth));
    };
    let n = 0;
    for (const t of KC.topics) {
      S.view = 'materi'; S.scope = { type: 'topic', id: t.id }; U.syncTrack(t.id); S.readTopic = t.id;
      try { U.render(); document.querySelectorAll('#view details').forEach((d) => (d.open = true)); pindai('materi ' + t.id); n++; } catch (e) { catat('galat', 'materi ' + t.id, e.message); }
      for (let lv = 1; lv <= 3; lv++) {
        try { S.view = 'latihan'; S.cur = KC.generate(t.id, lv, 4242 + lv); S.checked = { ok: false, gaveUp: true, via: 'mc', hints: 0 }; S.hints = 3; U.render(); document.querySelectorAll('#view details').forEach((d) => { d.open = true; d.dispatchEvent(new Event('toggle')); }); await new Promise((r) => setTimeout(r, 0)); pindai('soal ' + t.id); n++; } catch (e) { catat('galat', 'soal ' + t.id, e.message); }
      }
    }
    for (const v of ['statistik', 'belajar', 'hafalan']) { document.querySelector('#tabs a[data-view="' + v + '"]').click(); await new Promise((r) => setTimeout(r, 300)); pindai(v); n++; }
    return { n, hit };
  });
  console.log('layar', out.n);
  for (const [k, [n, c]] of Object.entries(out.hit).sort()) console.log(n, k, '::', c);
  console.log('galat halaman', errs.length, errs.slice(0, 5));
  require('fs').mkdirSync(path.join(__dirname, 'keluaran'), { recursive: true });
  require('fs').writeFileSync(path.join(__dirname, 'keluaran/layar.json'), JSON.stringify(out, null, 1));
  await b.close();
  const buruk = Object.keys(out.hit).length + errs.length;
  console.log(buruk ? 'GAGAL' : 'SEMUA LULUS');
  process.exitCode = buruk ? 1 : 0;
})();
