// Fase 7 (v49): dua tab tidak saling menimpa, laci menu, ergonomi Isian di HP, angka ribuan, footer.
const { chromium } = require('playwright');
const path = require('path');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const KUNCI = 'kalkulus-tanpa-batas.v1';

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const galat = [];
  const url = 'file://' + path.resolve(__dirname, '../dist/index.html');
  const halaman = async (ctx) => { const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.KC && KC.ui.S.cur); return p; };

  // ---------- dua tab ----------
  const ctx = await b.newContext();
  const a = await halaman(ctx), c = await halaman(ctx);
  const jawab = (p, topic, ok, level = 1) => p.evaluate(([topic, ok, level]) => KC.ui.record({ topic, level }, ok), [topic, ok, level]);
  const simpanan = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KUNCI);
  const jeda = () => a.waitForTimeout(150);
  const jumlah = (o) => Object.values(o || {}).reduce((x, y) => x + y, 0);

  await jawab(a, 'tur-pangkat', true); await jawab(a, 'tur-pangkat', false); await jawab(a, 'tur-pangkat', true);
  // beri waktu simpanan tab A sampai ke tab C; tanpa jeda (<1 ms) tes ini membalap peramban, bukan meniru pengguna
  await jeda();
  await jawab(c, 'tur-pangkat', true); await jawab(c, 'lim-substitusi', false);
  await jeda();
  let s = await simpanan(a);
  const hari = (x) => Object.values(x.log).reduce((n, d) => n + d.n, 0);
  cek('dua tab: semua soal terjumlah', s.total.n === 5 && s.total.c === 3 && s.topics['tur-pangkat'].n === 4 && s.topics['lim-substitusi'].n === 1 && jumlah(s.days) === 5 && hari(s) === 5, JSON.stringify([s.total, s.days]));
  cek('dua tab: riwayat jawaban dan Buku Salah ikut tergabung', s.akhir['tur-pangkat'] === '1011' && !s.salah['tur-pangkat|1'] && !!s.salah['lim-substitusi|1'], JSON.stringify([s.akhir, s.salah]));
  const ingat = await Promise.all([a, c].map((p) => p.evaluate(() => KC.ui.store.total.n)));
  cek('dua tab: memori kedua tab ikut mutakhir lewat event storage', ingat[0] === 5 && ingat[1] === 5, ingat.join());

  // tab yang tidak menerima event (dibekukan peramban) tetap membaca ulang sebelum menulis
  await a.evaluate((k) => { const x = JSON.parse(localStorage.getItem(k)); x.total.n += 10; x.total.c += 10; x.cards = { 'kartu-lain': { ok: 1, n: 2, box: 1, due: '2030-01-01' } }; localStorage.setItem(k, JSON.stringify(x)); }, KUNCI);
  await a.evaluate(() => KC.ui.record({ topic: 'tur-pangkat', level: 1 }, true));
  s = await simpanan(a);
  cek('tanpa event pun dibaca ulang sebelum menulis', s.total.n === 16 && s.total.c === 14 && !!(s.cards || {})['kartu-lain'], JSON.stringify([s.total, s.cards]));

  // hapus statistik di satu tab tidak boleh dihidupkan lagi oleh tab lain
  await jeda();
  await a.evaluate(() => KC.ui.resetStats()); await jeda();
  await jawab(c, 'tur-pangkat', true); await jeda();
  s = await simpanan(a);
  cek('hapus statistik tetap terhapus di tab lain', s.total.n === 1 && s.topics['tur-pangkat'].n === 1 && !s.topics['lim-substitusi'] && !s.salah['lim-substitusi|1'] && jumlah(s.days) === 1, JSON.stringify(s));

  // dua tab mengubah hal yang sama sebelum sempat saling tahu
  const g = await a.evaluate(() => {
    const dasar = { total: { n: 5, c: 3 }, best: { streak: 4 }, akhir: { x: '1111111111' }, salah: { k: { salah: 1, benar: 1, waktu: 10 } }, cards: { q: { n: 2, box: 1 } } };
    const kita = { total: { n: 6, c: 4 }, best: { streak: 7 }, akhir: { x: '1111111110' }, salah: {}, cards: { q: { n: 3, box: 2 } } };
    const mereka = { total: { n: 8, c: 4 }, best: { streak: 5 }, akhir: { x: '1111111100' }, salah: { k: { salah: 2, benar: 0, waktu: 20 } }, cards: { q: { n: 4, box: 1 } } };
    return KC.gabung.tiga(dasar, kita, mereka);
  });
  cek('perubahan serentak digabung: hitungan dijumlah, rekor diambil terbesar', g.total.n === 9 && g.total.c === 5 && g.best.streak === 7 && g.akhir.x === '1111111000' && g.salah.k.salah === 2 && g.cards.q.n === 5 && g.cards.q.box === 2, JSON.stringify(g));
  await ctx.close();

  // ---------- HP ----------
  for (const [w, h] of [[375, 667], [360, 640]]) {
    const hp = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const p = await halaman(hp);
    const di = w + 'x' + h + ': ';
    await p.tap('#btnMenu'); await p.waitForTimeout(300);
    const laci = await p.evaluate(() => { const t = document.querySelector('#trikBox'), m = document.querySelector('#menuList'), q = document.querySelector('#q').getBoundingClientRect(); return { buka: t.querySelector('details').open, bawah: !!(m.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING), cari: q.bottom }; });
    cek(di + 'kotak Trik tertutup, di bawah daftar, kolom cari langsung terlihat', !laci.buka && laci.bawah && laci.cari < h / 2, JSON.stringify(laci));
    await p.tap('#scrim', { position: { x: w - 5, y: 300 } });

    await p.evaluate(() => { const U = KC.ui; U.S.scope = { type: 'topic', id: 'tur-pangkat' }; U.newProblem(); U.render(); });
    await p.tap('.ctrl-lipat > summary'); await p.tap('[data-act="format"][data-v="typed"]'); await p.waitForTimeout(900);
    const ukur = () => p.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const nav = r('#tabs').top, cekk = r('#btnCheck'), ans = r('#ans'), kp = r('.kp');
      const tombol = [...document.querySelectorAll('.kp-t')].map((x) => x.getBoundingClientRect());
      return { nav, ansAtas: ans.top, kp: kp.height, kpBawah: kp.bottom, cekAtas: cekk.top, cekBawah: cekk.bottom, kecil: tombol.filter((q) => q.width < 43.5 || q.height < 43.5).length, lebar: document.documentElement.scrollWidth };
    });
    let u = await ukur();
    cek(di + 'memilih Isian menggulir ke jawaban; Periksa terlihat di atas navigasi', u.ansAtas >= 0 && u.cekAtas >= 0 && u.cekBawah <= u.nav + 0.5, JSON.stringify(u));
    cek(di + 'keypad ramping (<=300px), tombol tetap >=44px, tidak melebar', u.kp <= 300 && !u.kecil && u.lebar <= w, JSON.stringify(u));
    cek(di + 'keypad tidak tertutup baris Periksa', u.kpBawah <= u.cekAtas + 0.5, JSON.stringify(u));
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(100);
    u = await ukur();
    cek(di + 'digulir ke atas, Periksa tetap menempel di atas navigasi', u.cekAtas >= 0 && u.cekBawah <= u.nav + 0.5, JSON.stringify(u));
    await p.evaluate(() => document.querySelector('#ans').blur()); await p.tap('#ans'); await p.waitForTimeout(900);
    u = await ukur();
    cek(di + 'mengetuk kolom jawaban menggulir ke sana', u.kpBawah <= u.cekAtas + 0.5 && u.ansAtas >= 0, JSON.stringify(u));
    await p.tap('.kp-t[data-kp="7"]'); await p.tap('#btnCheck');
    cek(di + 'Periksa dari baris menempel bekerja', await p.evaluate(() => !!KC.ui.S.checked));
    await hp.close();
  }

  // ---------- angka ribuan dan footer ----------
  const p = await halaman(await b.newContext());
  const angka = await p.evaluate(() => {
    const uji = (value, teks) => KC.checkTyped({ kind: 'number', value }, teks).ok;
    return {
      benar: [[1050, '1.050'], [1050, '1050'], [1250000, '1.250.000'], [1050.5, '1.050,5'], [-2400, '-2.400'], [1.125, '1.125'], [1.5, '1,5'], [3.14159265, '3.142'], [0.125, '0.125']].filter(([v, t]) => !uji(v, t)),
      salah: [[1050, '1.051'], [125, '0.125'], [2, '1.050']].filter(([v, t]) => uji(v, t)),
      tuple: KC.checkTyped({ kind: 'tuple', values: [1050, 2] }, '1.050; 2').ok,
    };
  });
  cek('angka ribuan diterima di jalur Universitas, desimal tetap jalan', !angka.benar.length && !angka.salah.length && angka.tuple, JSON.stringify(angka));
  const kaki = await p.textContent('footer');
  cek('footer membedakan soal hitungan dan soal konsep', /hitungan/.test(kaki) && /konsep/.test(kaki) && !/Setiap soal dicek/.test(kaki), kaki);

  cek('tanpa galat halaman', !galat.length, galat.slice(0, 3).join(' | '));
  await b.close();
  console.log(gagal ? 'GAGAL' : 'SEMUA LULUS');
  process.exitCode = gagal ? 1 : 0;
})();
