// Fase 3: keypad di latihan per langkah, coretan setengah layar, dan jembatan fondasi (layar HP 375px).
const { chromium } = require('playwright');
const path = require('path');
const URL_ = 'file://' + path.resolve(__dirname, '../dist/index.html');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const galat = [];
  const buka = async () => {
    const p = await (await b.newContext({ viewport: { width: 375, height: 780 }, hasTouch: true, isMobile: true })).newPage();
    p.on('pageerror', (e) => galat.push(e.message));
    await p.goto(URL_); await p.waitForFunction(() => window.KC && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua());
    return p;
  };
  const latih = (p, id, format = 'mc') => p.evaluate(([id, format]) => { const U = KC.ui; U.S.format = format; U.S.view = 'latihan'; U.S.salahMode = false; U.S.level = 'auto'; U.S.scope = { type: 'topic', id }; U.startSession('latihan'); U.syncTrack(id); U.newProblem(); U.render(); }, [id, format]);
  const jawab = async (p, benar) => {
    const huruf = await p.evaluate((benar) => KC.ui.S.cur.options.find((o) => !!o.ok === benar).letter, benar);
    await p.tap('[data-act="pick"][data-letter="' + huruf + '"]'); await p.tap('#btnCheck');
  };
  const lebar = (p) => p.evaluate(() => document.documentElement.scrollWidth <= 375);

  // ---------- peta prasyarat ----------
  const p = await buka();
  const peta = await p.evaluate(() => {
    const J = KC.ui.jembatan, hilang = [], tanpa = [], buntu = [], siklus = [];
    for (const [k, v] of Object.entries(J.PETA)) for (const x of [k, ...v]) if (!KC.topicById[x]) hilang.push(x);
    const sampaiSD = (id, jalan) => { if (/^sd/.test(id)) return true; if (jalan.has(id)) return false; jalan.add(id); const ok = J.prasyarat(id).some((x) => sampaiSD(x, jalan)); jalan.delete(id); return ok; };
    const warna = {}; const dfs = (id) => { if (warna[id] === 2) return; if (warna[id] === 1) { siklus.push(id); return; } warna[id] = 1; J.prasyarat(id).forEach(dfs); warna[id] = 2; };
    for (const t of KC.topics) { if (!J.prasyarat(t.id).length) tanpa.push(t.id); else if (!sampaiSD(t.id, new Set())) buntu.push(t.id); dfs(t.id); }
    return { hilang, tanpa, buntu, siklus };
  });
  cek('semua id di peta ada', !peta.hilang.length, peta.hilang.join());
  cek('hanya materi paling dasar yang tanpa prasyarat', peta.tanpa.every((x) => /^sd1-/.test(x)), peta.tanpa.join());
  cek('setiap materi bisa ditelusuri sampai tingkat SD', !peta.buntu.length, peta.buntu.join());
  cek('peta tidak berputar', !peta.siklus.length, peta.siklus.slice(0, 5).join());

  // ---------- deteksi dan pemanasan ----------
  await latih(p, 'tur-pangkat');
  await jawab(p, false); cek('sekali salah belum ada saran', !(await p.isVisible('.jembatan')));
  await p.tap('#btnNext'); await jawab(p, false);
  cek('dua kali salah berturut: saran muncul', await p.isVisible('.jembatan') && (await p.innerText('.jembatan')).includes('Coba pemanasan 3 soal cepat di'));
  cek('saran tidak melebar di 375px', await lebar(p));
  const sebelum = await p.evaluate(() => ({ kode: KC.ui.S.cur.code, sesi: KC.ui.S.session.items.length }));
  await p.screenshot({ path: path.resolve(__dirname, 'keluaran/saran.png') });
  await p.tap('[data-j="mulai"]');
  const panas = await p.evaluate(() => ({ t: KC.ui.S.cur.topic, l: KC.ui.S.cur.level }));
  cek('pemanasan membuka materi fondasi tingkat mudah', panas.t === 'smp9-pangkat' && panas.l === 1, JSON.stringify(panas));
  await p.evaluate(() => KC.ui.savePrefs());
  const tersimpan = await p.evaluate(() => JSON.parse(localStorage.getItem('kalkulus-tanpa-batas.v1')).prefs.scope);
  cek('yang tersimpan tetap materi asli, bukan materi pemanasan', !!tersimpan && tersimpan.id === 'tur-pangkat', JSON.stringify(tersimpan));
  await jawab(p, true); await p.tap('#btnNext'); await jawab(p, true); await p.tap('#btnNext'); await jawab(p, true);
  cek('setelah 3 soal: tawaran kembali', await p.isVisible('.jembatan.selesai') && !(await p.isVisible('#btnNext')));
  await p.tap('.jembatan.selesai [data-j="kembali"]');
  const sesudah = await p.evaluate(() => ({ kode: KC.ui.S.cur.code, sesi: KC.ui.S.session.items.length, scope: KC.ui.S.scope.id, checked: !!KC.ui.S.checked }));
  cek('kembali ke soal dan sesi semula', sesudah.kode === sebelum.kode && sesudah.sesi === sebelum.sesi && sesudah.scope === 'tur-pangkat' && sesudah.checked, JSON.stringify(sesudah));
  cek('pembahasan soal semula tampil', await p.isVisible('.banner') && !(await p.isVisible('.pemanasan')));

  // turun lagi satu tingkat, tombol kembali tetap ke soal awal
  const q = await buka();
  await latih(q, 'tur-pangkat'); await jawab(q, false); await q.tap('#btnNext'); await jawab(q, false);
  const awal = await q.evaluate(() => KC.ui.S.cur.code);
  await q.tap('[data-j="mulai"]'); await jawab(q, false); await q.tap('#btnNext'); await jawab(q, false);
  await q.tap('[data-j="mulai"]');
  cek('macet di pemanasan: turun ke fondasi berikutnya', await q.evaluate(() => KC.ui.S.cur.topic !== 'smp9-pangkat' && /^(sd|smp)/.test(KC.ui.S.cur.topic)));
  await q.tap('.pemanasan [data-j="kembali"]');
  cek('tetap kembali ke soal paling awal', (await q.evaluate(() => KC.ui.S.cur.code)) === awal);

  // akurasi di bawah 50% tanpa dua salah beruntun; mode flashcard
  const r = await buka();
  await latih(r, 'int-dasar'); await jawab(r, false); await r.tap('#btnNext'); await jawab(r, true); await r.tap('#btnNext'); await jawab(r, false);
  cek('akurasi di bawah 50%: saran muncul', await r.isVisible('.jembatan'));
  await r.tap('[data-j="nanti"]'); cek('bisa ditutup', !(await r.isVisible('.jembatan')));
  await latih(r, 'lim-faktor', 'flash');
  for (let i = 0; i < 2; i++) { await r.tap('[data-act="reveal"]'); await r.tap('[data-act="selfeval"][data-v="0"]'); }
  cek('mode flashcard juga mendapat saran', await r.isVisible('.jembatan'));
  await r.evaluate(() => { KC.ui.newProblem(); KC.ui.render(); });
  cek('saran tidak menempel terus', !(await r.isVisible('.jembatan')));

  // ---------- keypad di latihan per langkah ----------
  const k = await buka();
  const ada = await k.evaluate(() => {
    const U = KC.ui; U.S.format = 'mc'; U.S.view = 'latihan';
    for (const t of KC.topics) for (let s = 1; s <= 3; s++) { U.S.scope = { type: 'topic', id: t.id }; U.startSession('latihan'); U.newProblem(); U.render(); const d = document.querySelector('details.latih'); if (d) { d.querySelector('summary').click(); return t.id; } }
    return null;
  });
  await k.waitForSelector('.lt-in');
  cek('keypad angka muncul di latihan per langkah (' + ada + ')', await k.isVisible('details.latih .kp') && (await k.getAttribute('.lt-in', 'inputmode')) === 'none');
  for (const x of ['−', '1', '2', '/', '4']) await k.tap('details.latih .kp [data-kp="' + x + '"]');
  cek('ketukan masuk ke kotak isian', (await k.inputValue('.lt-in')) === '−12/4', await k.inputValue('.lt-in'));
  await k.tap('.lt-cek');
  cek('isian dari keypad terbaca sebagai angka', !(await k.innerText('details.latih')).includes('belum terbaca sebagai angka'));
  await k.tap('details.latih .kp-ganti');
  cek('bisa pindah ke keyboard HP', (await k.getAttribute('.lt-in', 'inputmode')) === 'text' && !(await k.isVisible('details.latih .kp')));
  cek('latihan per langkah tidak melebar', await lebar(k));

  // ---------- coretan setengah layar ----------
  const c = await buka(); await latih(c, 'tur-pangkat');
  await c.tap('[data-act="coret"]'); await c.tap('#coret [data-alat="ukuran"]');
  const kotak = () => c.$eval('#coret', (e) => { const r = e.getBoundingClientRect(); return { atas: r.top, bawah: r.bottom, tinggi: r.height }; });
  let m = await kotak();
  cek('setengah layar di bagian bawah', m.tinggi <= 780 * 0.55 && Math.round(m.bawah) === 780, JSON.stringify(m));
  cek('tombol coretan muat di 375px', await c.$$eval('#coret button', (x) => x.filter((e) => e.offsetParent).every((e) => { const r = e.getBoundingClientRect(); return r.right <= 375 && r.height >= 40 && r.width >= 40; })));
  cek('tinggi kanvas cukup', (await c.$eval('#coret canvas', (e) => e.getBoundingClientRect().height)) >= 220);
  await c.evaluate(() => document.querySelector('.opt').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await c.evaluate(() => window.scrollBy(0, -90));
  const huruf = await c.evaluate(() => KC.ui.S.cur.options[0].letter);
  await c.tap('[data-act="pick"][data-letter="' + huruf + '"]');
  cek('pilihan ganda tetap bisa dipilih sambil mencoret', (await c.evaluate(() => KC.ui.S.picked)) === huruf && await c.isVisible('#coret'));
  await c.screenshot({ path: path.resolve(__dirname, 'keluaran/coretan-setengah.png') });
  await c.tap('#coret [data-alat="posisi"]'); m = await kotak();
  cek('bisa dipindah ke atas', Math.round(m.atas) === 0 && m.tinggi <= 780 * 0.55, JSON.stringify(m));
  await c.tap('#coret [data-alat="ukuran"]'); m = await kotak();
  cek('kembali ke ukuran penuh', m.tinggi >= 779);
  await c.tap('#coret [data-alat="tutup"]');
  cek('ruang gulir tambahan dilepas saat ditutup', await c.evaluate(() => !document.documentElement.className.includes('coret')));
  cek('tanpa galat halaman', !galat.length, galat.slice(0, 3).join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
