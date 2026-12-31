// Fase 5: pilih jenjang, simpan offline, slider grafik, latihan tabel kebenaran, peta fondasi (375px).
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const DIST = path.resolve(__dirname, '../dist');
const KEY = 'kalkulus-tanpa-batas.v1';
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
    if (!f.startsWith(DIST + path.sep) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': JENIS[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await chromium.launch(); const galat = [];
  fs.mkdirSync(path.join(__dirname, 'keluaran'), { recursive: true });
  const potret = (p, n) => p.screenshot({ path: path.join(__dirname, 'keluaran/f5-' + n + '.png'), fullPage: true });
  const lebar = (p) => p.evaluate(() => document.documentElement.scrollWidth);
  const buka = async () => {
    const ctx = await b.newContext({ viewport: { width: 375, height: 780 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message));
    await p.goto(url); await p.waitForFunction(() => window.KC && KC.ui);
    return { p, ctx };
  };

  // ---------- pengguna baru ----------
  const { p, ctx } = await buka();
  const awal = await p.evaluate(() => ({ view: KC.ui.S.view, paket: Object.keys(KC.paketSelesai), pilihan: document.querySelectorAll('[data-so="pilih"]').length }));
  cek('pengguna baru melihat 4 pilihan jenjang tanpa mengunduh paket', awal.view === 'jenjang' && awal.pilihan === 4 && !awal.paket.length, JSON.stringify(awal));
  cek('layar jenjang muat di 375px', (await lebar(p)) <= 375);
  await potret(p, 'jenjang');
  await p.tap('[data-so="pilih"][data-v="sd"]');
  await p.waitForFunction(() => KC.ui.S.cur);
  const sd = await p.evaluate(() => ({ topik: KC.ui.S.cur.topic, paket: Object.keys(KC.paketSelesai) }));
  cek('pilih SD: hanya paket SD yang dimuat', sd.topik.startsWith('sd') && sd.paket.join() === 'sd', JSON.stringify(sd));
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui.S.cur);
  cek('dibuka lagi: tidak ditanya ulang, tetap SD', await p.evaluate(() => KC.ui.S.view === 'latihan' && KC.ui.S.cur.topic.startsWith('sd') && !KC.paketSelesai.kalkulus));
  await p.tap('#btnMenu'); await p.tap('[data-so="jenjang"]');
  await p.tap('[data-so="pilih"][data-v="smp"]'); await p.waitForFunction(() => KC.ui.S.cur && KC.ui.S.cur.topic.startsWith('smp'));
  cek('jenjang bisa diganti dari menu dan tersimpan', await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).prefs.jenjang === 'smp', KEY));

  // ---------- simpan semua materi offline ----------
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.tap('#btnMenu'); await p.tap('[data-so="unduh"]');
  const beres = await p.waitForFunction(() => /tersimpan/.test(document.querySelector('.atur-info').textContent), null, { timeout: 30000 }).then(() => true, () => false);
  const bar = await p.evaluate(() => { const x = document.querySelector('#atur progress'); return { hidden: x.hidden, value: x.value, max: x.max }; });
  cek('bilah progres penuh setelah mengunduh', beres && !bar.hidden && bar.value === bar.max && bar.max > 7, JSON.stringify(bar));
  cek('menu pengaturan muat di 375px', (await lebar(p)) <= 375);
  await ctx.setOffline(true);
  const offline = await p.reload().then(() => p.waitForFunction(() => window.KC && KC.ui.S.cur)).then(() => p.evaluate(() => KC.muatSemua().then(() => true))).catch((e) => e.message);
  cek('mode pesawat: semua paket bisa dibuka', offline === true, String(offline));
  await ctx.setOffline(false);
  await ctx.close();

  // ---------- data lama tidak ditanya dan tidak hilang ----------
  const lama = await b.newContext({ viewport: { width: 375, height: 780 } });
  await lama.addInitScript((k) => { localStorage.setItem(k, JSON.stringify({ total: { n: 7, c: 5 }, topics: { 'lim-substitusi': { n: 7, c: 5, lv: 2, run: 0 } } })); }, KEY);
  const l = await lama.newPage(); l.on('pageerror', (e) => galat.push(e.message));
  await l.goto(url); await l.waitForFunction(() => window.KC && KC.ui.S.cur);
  cek('pengguna lama langsung ke latihan dengan data utuh', await l.evaluate(() => KC.ui.S.view === 'latihan' && KC.ui.store.total.n === 7));

  // ---------- slider grafik ----------
  await l.evaluate(() => KC.muatSemua());
  const baca = (id) => l.evaluate((id) => { const U = KC.ui, S = U.S; S.view = 'materi'; S.readTopic = id; U.render(); return document.querySelectorAll('#view .geser').length; }, id);
  cek('materi turunan punya slider', (await baca('tur-pangkat')) > 0);
  const geser = () => l.evaluate(() => { const i = document.querySelector('#view .geser input'); const o = () => i.parentElement.querySelector('output').textContent; const a = o(); i.value = Number(i.min) + 0.8 * (i.max - i.min); i.dispatchEvent(new Event('input', { bubbles: true })); return [a, o(), !!i.parentElement.previousElementSibling.querySelector('.gs-garis, .gs-luas')]; });
  const s1 = await geser();
  cek('menggeser mengubah garis singgung', s1[0] !== s1[1] && /kemiringan/.test(s1[1]) && s1[2], s1.join(' / '));
  await potret(l, 'singgung');
  cek('materi integral punya slider luas', (await baca('int-tentu')) > 0);
  const s2 = await geser();
  cek('menggeser mengubah luas', s2[0] !== s2[1] && /Luas/.test(s2[1]) && s2[2], s2.join(' / '));
  await potret(l, 'luas');
  cek('halaman slider muat di 375px', (await lebar(l)) <= 375);
  const hitung = await l.evaluate(() => { const g = KC.ui.geser; return [g.singgung((x) => x * x, 3, 10).m, g.singgung(Math.abs, 0, 10).pesan || '', g.luas((x) => x * x, 0, 3), g.luas((x) => 1 / Math.sqrt(x), 0, 1)]; });
  cek('hitungan numerik: kemiringan, sudut, luas', Math.abs(hitung[0] - 6) < 1e-4 && /patah/.test(hitung[1]) && Math.abs(hitung[2] - 9) < 1e-6 && Number.isFinite(hitung[3]), hitung.join(' | '));
  const rusak = await l.evaluate(() => { const U = KC.ui, S = U.S, buruk = []; for (const t of KC.topics.filter((t) => ['turunan', 'aplturunan', 'integral', 'aplintegral'].includes(t.group))) { S.view = 'materi'; S.readTopic = t.id; U.render(); for (const i of document.querySelectorAll('#view .geser input')) for (const f of [0, 0.37, 1]) { i.value = Number(i.min) + f * (i.max - i.min); i.dispatchEvent(new Event('input', { bubbles: true })); const teks = i.parentElement.querySelector('output').textContent; if (!teks || /NaN|Infinity|undefined/.test(teks + i.parentElement.previousElementSibling.innerHTML)) buruk.push(t.id + ' ' + teks); } } return buruk.slice(0, 5); });
  cek('semua slider materi bebas NaN', !rusak.length, rusak.join(' | '));

  // ---------- tabel kebenaran ----------
  await l.evaluate(() => { const U = KC.ui, S = U.S; S.view = 'materi'; S.readTopic = 'dk-proposisi'; U.render(); });
  await l.click('[data-tk="mulai"]');
  await l.click('[data-tk="cek"][data-b_="0"]');
  cek('baris kosong diberi tahu', /kosong/.test(await l.innerText('.tk [role="status"]')));
  // kunci dihitung sendiri dari judul kolom, terpisah dari mesin aplikasi
  const kunci = () => l.evaluate(() => {
    const th = [...document.querySelectorAll('.tk th')].map((x) => x.textContent).slice(0, -1);
    return [...document.querySelectorAll('.tk tbody tr')].map((tr) => {
      const env = {}; [...tr.querySelectorAll('td.tetap')].forEach((td, i) => { env[th[i]] = td.textContent === 'B'; });
      return th.slice(tr.querySelectorAll('td.tetap').length).map((rumus) => {
        const js = rumus.replace(/¬/g, '!').replace(/∧/g, '&&').replace(/∨/g, '||').replace(/↔/g, '===').replace(/→/g, '<=');
        return Function(...Object.keys(env), 'return !!(' + js + ')')(...Object.values(env));
      });
    });
  });
  for (const level of [1, 2, 3]) {
    await l.click('[data-tk="level"][data-v="' + level + '"]');
    const k = await kunci();
    for (let i = 0; i < k.length; i++) {
      for (let j = 0; j < k[i].length; j++) { const s = '[data-tk="sel"][data-b_="' + i + '"][data-k="' + j + '"]'; await l.focus(s); await l.keyboard.press(k[i][j] ? 'b' : 's'); }
      await l.click('[data-tk="cek"][data-b_="' + i + '"]');
    }
    cek('tabel tingkat ' + level + ': jawaban benar diterima semua baris', /Semua baris benar/.test(await l.innerText('.tk')) && (await lebar(l)) <= 375);
  }
  const muat = await l.evaluate(() => { const g = document.querySelector('.tk-gulir'); return [g.scrollWidth, g.clientWidth]; });
  cek('tabel 3 variabel muat tanpa digeser', muat[0] <= muat[1], muat.join(' > '));
  await l.click('[data-tk="baru"]');
  const k = await kunci();
  for (let j = 0; j < k[0].length; j++) { const s = '[data-tk="sel"][data-b_="0"][data-k="' + j + '"]'; await l.click(s); if (k[0][j]) await l.click(s); }
  await l.click('[data-tk="cek"][data-b_="0"]');
  cek('jawaban keliru ditandai per sel', (await l.locator('.tk-sel.salah').count()) === k[0].length);
  await potret(l, 'tabel');
  await l.evaluate(() => { const U = KC.ui, S = U.S; S.view = 'latihan'; S.readTopic = null; S.format = 'mc'; S.scope = { type: 'topic', id: 'dk-proposisi' }; U.newProblem(); U.render(); });
  await l.focus('[data-tk="sel"]:not([disabled])'); await l.keyboard.press('b');
  cek('tombol B di tabel tidak memilih opsi soal', await l.evaluate(() => !KC.ui.S.picked));

  // ---------- rute dan peta fondasi ----------
  const w = await lama.newPage(); w.on('pageerror', (e) => galat.push(e.message));
  await w.goto(url + '#belajar'); await w.waitForSelector('[data-b="rute"]');
  await w.click('[data-b="rute"][data-v="diskrit"]');
  cek('rute Diskrit berisi 13 materi diskrit', (await w.locator('.pt[data-id^="dk-"]').count()) === 13);
  await w.click('[data-b="sub"][data-v="fondasi"]');
  await w.selectOption('#pfTujuan', 'int-tentu');
  const peta = await w.evaluate(() => ({ lapis: KC.ui.rantaiFondasi('int-tentu'), tampil: document.querySelectorAll('.pf li').length, paket: Object.keys(KC.paketSelesai) }));
  const semua = peta.lapis.flat();
  cek('peta integral sampai tingkat SD, tujuan paling bawah', peta.tampil === peta.lapis.length && peta.lapis.at(-1).join() === 'int-tentu' && semua.some((i) => i.startsWith('sd')) && new Set(semua).size === semua.length, JSON.stringify(peta.lapis));
  cek('peta tidak memuat paket tambahan', !peta.paket.includes('sd'), peta.paket.join());
  cek('status lemah/kuat mengikuti data latihan', await w.evaluate(() => { KC.ui.store.akhir = { 'sd5-pecahan': '1111111111', 'sd6-bulat': '00000' }; KC.ui.render(); return !!document.querySelector('.pf .pt.kuat[data-id="sd5-pecahan"]') && !!document.querySelector('.pf .pt.lemah[data-id="sd6-bulat"]'); }));
  const sempit = [];
  for (const id of await w.evaluate(() => [...document.querySelectorAll('#pfTujuan option')].map((o) => o.value))) {
    await w.selectOption('#pfTujuan', id); if ((await lebar(w)) > 375) sempit.push(id);
  }
  cek('semua peta muat di 375px', !sempit.length, sempit.slice(0, 5).join());
  await w.selectOption('#pfTujuan', 'dk-relasi'); await potret(w, 'fondasi');

  cek('tanpa galat halaman', !galat.length, galat.slice(0, 3).join(' | '));
  await b.close(); server.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
