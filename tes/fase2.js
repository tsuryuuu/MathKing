// Fase 2: keypad matematika, kertas coretan, dan banner versi baru (layar HP 375px).
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const DIST = path.resolve(__dirname, '../dist');
const URL_ = 'file://' + DIST + '/index.html';
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const HP = { viewport: { width: 375, height: 780 }, hasTouch: true, isMobile: true };

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch());
  const galat = [];
  const buka = async (opsi, url = URL_) => {
    const ctx = await b.newContext(opsi); const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message));
    await p.goto(url); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
    return p;
  };
  const isian = (p, id) => p.evaluate(async (id) => { await KC.muatSemua(); const U = KC.ui; U.S.format = 'typed'; U.S.view = 'latihan'; U.S.scope = { type: 'topic', id }; U.startSession('latihan'); for (let i = 0; i < 60; i++) { U.newProblem(); if (U.S.cur.typed) break; } U.S.focusAns = true; U.render(); return U.S.cur.typed.kind; }, id);
  const tombol = (p, k) => p.tap('.kp [data-kp="' + k + '"]');
  const nilai = (p) => p.inputValue('#ans');
  const tidakLebar = (p) => p.evaluate(() => document.documentElement.scrollWidth <= 375);

  // ---------- keypad ----------
  const p = await buka(HP);
  await isian(p, 'lim-substitusi');
  cek('keypad muncul di HP', await p.isVisible('.kp'));
  cek('keyboard HP dicegah (inputmode none)', (await p.getAttribute('#ans', 'inputmode')) === 'none');
  const ada = await p.$$eval('.kp [data-kp]', (x) => x.map((e) => e.dataset.kp));
  const wajib = [...'0123456789', '+', '−', '×', '÷', '^', '√(', '/', '(', ')', 'x', 'y', 'pi', 'e', 'ln(', 'sin(', 'cos(', 'tan(', 'hapus', 'bersih'];
  cek('semua tombol wajib ada', wajib.every((k) => ada.includes(k)), wajib.filter((k) => !ada.includes(k)).join(' '));
  cek('tombol cukup besar untuk jari', await p.$$eval('.kp button', (x) => x.every((e) => e.getBoundingClientRect().height >= 40 && e.getBoundingClientRect().width >= 40)));
  cek('tidak melebar di 375px', await tidakLebar(p));
  await p.fill('#ans', '');
  for (const k of ['1', '2', '×', 'pi']) await tombol(p, k);
  cek('ketukan menyisipkan simbol', (await nilai(p)) === '12×pi', await nilai(p));
  cek('fokus tetap di kolom jawaban', await p.evaluate(() => document.activeElement.id === 'ans'));
  cek('pratinjau ikut berubah', await p.isVisible('#prev .katex'));
  await tombol(p, 'hapus'); cek('hapus membuang satu simbol utuh', (await nilai(p)) === '12×', await nilai(p));
  await p.evaluate(() => document.querySelector('#ans').setSelectionRange(1, 1)); await tombol(p, '+');
  cek('menyisip di posisi kursor', (await nilai(p)) === '1+2×', await nilai(p));
  await tombol(p, 'bersih'); cek('bersihkan mengosongkan', (await nilai(p)) === '' && (await p.evaluate(() => KC.ui.S.typed)) === '');
  cek('y nonaktif bila soal tidak memakainya', await p.isDisabled('.kp [data-kp="y"]'));
  await p.keyboard.type('7'); cek('keyboard fisik tetap bisa mengetik', (await nilai(p)) === '7');
  await p.screenshot({ path: path.resolve(__dirname, 'keluaran/keypad.png') });
  await p.tap('.kp-ganti');
  cek('bisa pindah ke keyboard HP', !(await p.isVisible('.kp')) && (await p.getAttribute('#ans', 'inputmode')) === 'text' && (await nilai(p)) === '7');
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui.S.cur); await isian(p, 'lim-substitusi');
  cek('pilihan keyboard HP diingat', !(await p.isVisible('.kp')));
  await p.tap('.kp-ganti'); cek('bisa kembali ke keypad', await p.isVisible('.kp'));
  await isian(p, 'sd4-pecahan');
  const sd = await p.$$eval('.kp [data-kp]', (x) => x.map((e) => e.dataset.kp));
  cek('soal SD: keypad angka tanpa trigonometri', sd.includes('/') && sd.includes(' ') && !sd.includes('sin('), sd.join(''));
  // setiap jenis jawaban: kunci bisa diketik lewat tombol dan dinilai benar
  const benar = await p.evaluate(async () => {
    const U = KC.ui; const salah = []; let n = 0;
    for (const t of KC.topics) for (let s = 1; s <= 6; s++) {
      let c; try { c = KC.generate(t.id, 1 + (s % 3), s); } catch (e) { continue; }
      if (!c.typed || c.typed.kind !== 'number' || c.typed.sd || !Number.isInteger(c.typed.value)) continue;
      const teks = String(c.typed.value).replace('-', '−'); n++;
      if (!KC.checkTyped(c.typed, teks).ok) salah.push(t.id); break;
    }
    return { n, salah };
  });
  cek('tanda minus keypad terbaca pemeriksa (' + benar.n + ' topik)', benar.n > 10 && !benar.salah.length, benar.salah.slice(0, 5).join());

  const d = await buka({ viewport: { width: 1200, height: 800 } });
  await isian(d, 'lim-substitusi');
  cek('laptop: tanpa keypad, tombol bantu lama tetap ada', !(await d.isVisible('.kp')) && await d.isVisible('.keys') && (await d.getAttribute('#ans', 'inputmode')) === 'text');

  // ---------- coretan ----------
  const c = await buka(HP);
  const piksel = () => c.evaluate(() => { const k = document.querySelector('#coret canvas'); const a = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 0) n++; return n; });
  const gores = async (y) => { const r = await (await c.$('#coret canvas')).boundingBox(); await c.mouse.move(r.x + 40, r.y + y); await c.mouse.down(); await c.mouse.move(r.x + 200, r.y + y, { steps: 6 }); await c.mouse.up(); };
  await c.tap('[data-act="coret"]');
  cek('kertas coretan terbuka dengan soalnya', await c.isVisible('#coret') && (await c.innerText('#coret .coret-soal')).length > 5);
  cek('coretan tidak melebar di 375px', await c.$$eval('#coret button', (x) => x.filter((e) => e.offsetParent).every((e) => e.getBoundingClientRect().right <= 375 && e.getBoundingClientRect().height >= 40)));
  cek('kanvas awal kosong', (await piksel()) === 0);
  await gores(40); const n1 = await piksel(); cek('bisa menggambar', n1 > 100, n1);
  await c.tap('#coret [data-warna="merah"]'); await gores(90); const n2 = await piksel(); cek('warna merah', n2 > n1 && await c.evaluate(() => { const k = document.querySelector('#coret canvas'); const a = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200 && a[i] > 180 && a[i + 2] < 100) return true; return false; }));
  await c.tap('#coret [data-alat="hapus"]'); await gores(90); cek('penghapus menghapus', (await piksel()) < n2);
  await c.tap('#coret [data-alat="undo"]'); cek('undo mengembalikan', (await piksel()) === n2);
  await c.tap('#coret [data-alat="kosong"]'); cek('hapus semua', (await piksel()) === 0);
  await c.tap('#coret [data-alat="undo"]'); cek('hapus semua bisa di-undo', (await piksel()) === n2);
  await c.screenshot({ path: path.resolve(__dirname, 'keluaran/coretan.png') });
  await c.keyboard.press('Escape'); cek('Escape menutup', !(await c.isVisible('#coret')));
  await c.tap('[data-act="coret"]'); cek('coretan bertahan untuk soal yang sama', (await piksel()) === n2);
  await c.tap('#coret [data-alat="tutup"]');
  await c.evaluate(() => { KC.ui.newProblem(); KC.ui.render(); });
  await c.tap('[data-act="coret"]'); cek('soal berikutnya: kertas bersih', (await piksel()) === 0);
  await c.tap('#coret [data-alat="tutup"]');
  cek('tanpa galat halaman', !galat.length, galat.slice(0, 3).join(' | '));

  // ---------- banner versi baru ----------
  let versi = 'lama';
  const server = http.createServer((req, res) => {
    let f = req.url.split('?')[0].replace(/^\/MathKing-\//, '') || 'index.html';
    f = path.join(DIST, f);
    if (!f.startsWith(DIST + path.sep) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript' }[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    if (versi === 'baru' && f.endsWith('sw.js')) return res.end(fs.readFileSync(f, 'utf8').replace("AWALAN + 'v", "AWALAN + 'v9"));
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const w = await buka(HP, 'http://127.0.0.1:' + server.address().port + '/MathKing-/');
  await w.evaluate(() => navigator.serviceWorker.ready);
  await w.reload(); await w.waitForFunction(() => window.KC && KC.ui.S.cur && navigator.serviceWorker.controller);
  cek('tidak ada banner bila versi sama', !(await w.isVisible('#baru')));
  // jenjang SD pernah dibuka dan tersimpan di cache versi lama
  await w.evaluate(async () => { await KC.muatPaket('sd'); const k = (await caches.keys())[0]; for (let i = 0; i < 100 && !(await (await caches.open(k)).match(KC.PAKET.sd)); i++) await new Promise((r) => setTimeout(r, 50)); });
  versi = 'baru';
  await w.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
  const muncul = await w.waitForSelector('#baru:not([hidden])', { timeout: 10000 }).then(() => true, () => false);
  cek('banner versi baru muncul', muncul && (await w.innerText('#baru')).includes('Versi baru tersedia'));
  if (muncul) {
    await w.screenshot({ path: path.resolve(__dirname, 'keluaran/banner.png') });
    await w.evaluate(() => { window.belumMuatUlang = true; });
    await w.tap('#baru [data-baru="muat"]');
    const ulang = await w.waitForFunction(() => !window.belumMuatUlang && window.KC && KC.ui.S.cur, null, { timeout: 10000 }).then(() => true, () => false);
    cek('Muat ulang mengaktifkan versi baru', ulang);
    cek('banner hilang setelah dimuat ulang', ulang && !(await w.isVisible('#baru')));
    const isi = await w.evaluate(async () => { const ks = await caches.keys(); return { ks, sd: !!(await (await caches.open(ks[0])).match(KC.PAKET.sd)) }; });
    cek('cache lama dibuang, materi yang pernah dibuka tetap tersimpan', isi.ks.length === 1 && /v9\d+$/.test(isi.ks[0]) && isi.sd, JSON.stringify(isi));
  }
  server.close(); await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
