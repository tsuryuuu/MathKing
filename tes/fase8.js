// Fase 8 (v50): target harian dan streak, kartu "Hari Ini Ngapain?", pengingat cadangan, pratinjau angka ribuan.
const { chromium } = require('playwright');
const path = require('path');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const KUNCI = 'kalkulus-tanpa-batas.v1';

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const galat = [];
  const url = 'file://' + path.resolve(__dirname, '../dist/index.html');
  const buka = async (opsi = {}) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }, opsi));
    const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.KC && KC.ui.S.cur);
    return p;
  };
  const tab = async (p, v) => { await p.click('#tabs a[data-view="' + v + '"]'); await p.waitForFunction(() => !document.querySelector('#view .loading')); };
  const simpanan = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KUNCI);
  const jawab = (p, topic, ok, n = 1) => p.evaluate(([topic, ok, n]) => { for (let i = 0; i < n; i++) KC.ui.record({ topic, level: 1 }, ok); }, [topic, ok, n]);
  const teks = (p, s) => p.evaluate((s) => (document.querySelector(s) || {}).textContent || '', s);
  const hari = (p, mundur) => p.evaluate((m) => { const d = new Date(); d.setDate(d.getDate() - m); return KC.ui.dayKey(d); }, mundur);

  // ---------- pengguna baru ----------
  let p = await buka({ permissions: ['clipboard-read', 'clipboard-write'] });
  await tab(p, 'statistik');
  cek('data kosong: kartu tampil dengan target 10, tanpa pengingat cadangan', /0 \/ 10/.test(await teks(p, '.harian')) && !(await p.$('.cadang-ingat')));

  // ---------- target dan streak ----------
  await jawab(p, 'tur-pangkat', false, 9);
  let st = await p.evaluate(() => KC.ui.dayStreak());
  cek('9 dari 10 soal belum dihitung streak', st === 0, st);
  await jawab(p, 'tur-pangkat', false);
  st = await p.evaluate(() => KC.ui.dayStreak());
  cek('soal ke-10 memenuhi target dan menyalakan streak', st === 1, st);
  await p.evaluate(() => KC.ui.render());
  await p.selectOption('#target', '20');
  cek('menaikkan target tidak mencabut hari yang sudah tercapai', (await p.evaluate(() => KC.ui.dayStreak())) === 1 && /10 \/ 20/.test(await teks(p, '.harian')));
  cek('target tersimpan', (await simpanan(p)).prefs.target === 20);
  await p.evaluate(() => { KC.ui.S.mode = 'latihan'; KC.ui.savePrefs(); });
  cek('menyimpan preferensi lain tidak menghapus target', (await simpanan(p)).prefs.target === 20);
  await p.selectOption('#target', '10');

  // ---------- pengingat cadangan ----------
  await tab(p, 'latihan'); await tab(p, 'statistik');
  cek('belum 25 soal tetapi belum pernah mencadangkan: pengingat tampil di atas', await p.evaluate(() => document.querySelector('#view').firstElementChild.classList.contains('cadang-ingat')));
  await p.click('[data-h="cadang"]'); await p.waitForSelector('.cadang-ingat', { state: 'detached' });
  const salinan = JSON.parse(await p.evaluate(() => navigator.clipboard.readText()));
  cek('satu klik menyalin cadangan lengkap dan mencatatnya', salinan.app === 'kalkulus-tanpa-batas' && salinan.data.total.n === 10 && salinan.data.target === 10 && (await simpanan(p)).cadang.n === 10);
  await jawab(p, 'tur-pangkat', true, 24); await p.evaluate(() => KC.ui.render());
  cek('24 soal baru: belum diingatkan', !(await p.$('.cadang-ingat')));
  await jawab(p, 'tur-pangkat', true); await p.evaluate(() => KC.ui.render());
  cek('25 soal baru: diingatkan lagi', !!(await p.$('.cadang-ingat')));

  // ---------- topik lemah ----------
  await jawab(p, 'lim-substitusi', false, 4); await jawab(p, 'sd4-pecahan', false, 3); await jawab(p, 'sd4-pecahan', true, 1);
  await p.evaluate(() => KC.ui.render());
  let lemah = await p.$$eval('.harian .hr-lemah li', (l) => l.map((x) => x.textContent));
  cek('topik lemah diurutkan dari akurasi terendah, topik kuat tidak ikut', lemah.length === 2 && /0%/.test(lemah[0]) && /25%/.test(lemah[1]), JSON.stringify(lemah));
  const lebar = await p.evaluate(() => document.documentElement.scrollWidth);
  cek('statistik tidak melebar di 375px', lebar <= 375, lebar);
  await p.screenshot({ path: '/tmp/v50-stat.png' });
  await p.click('.harian [data-h="lemah"]'); await p.waitForFunction(() => KC.ui.S.cur && !document.querySelector('#view .loading'));
  const latih = await p.evaluate(() => { const S = KC.ui.S, ids = []; for (let i = 0; i < 30; i++) { KC.ui.newProblem(); ids.push(S.cur.topic); } KC.ui.render(); return { view: S.view, ids: [...new Set(ids)].sort(), judul: KC.ui.scopeTitle() }; });
  cek('Latih Kelemahan hanya memberi soal dari topik lemah, termasuk lintas paket', latih.view === 'latihan' && latih.ids.join() === 'lim-substitusi,sd4-pecahan' && /kelemahan/i.test(latih.judul), JSON.stringify(latih));
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui.S.cur);
  cek('muat ulang sesudah latihan kelemahan tidak rusak', await p.evaluate(() => KC.ui.S.scope.type !== 'lemah' && !!KC.ui.S.cur));

  // ---------- ringkasan di Belajar dan kartu jatuh tempo ----------
  await p.evaluate(() => { KC.ui.store.cards = { 'kartu-uji': { ok: 0, n: 1, box: 0, due: '2000-01-01' } }; KC.ui.save(); });
  await tab(p, 'belajar');
  cek('ringkasan tampil di Belajar', /\d+ \/ 10/.test(await teks(p, '.harian-ringkas')) && /1 kartu/.test(await teks(p, '.harian-ringkas')), await teks(p, '.harian-ringkas'));
  cek('belajar tidak melebar di 375px', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 375);
  await p.screenshot({ path: '/tmp/v50-belajar.png' });
  await p.click('.harian-ringkas [data-h="kartu"]');
  cek('tombol kartu membuka hafalan jatuh tempo', await p.evaluate(() => KC.ui.S.view === 'hafalan'));
  await p.context().close();

  // ---------- pengguna lama ----------
  p = await buka();
  const lalu = {}; for (const m of [1, 2, 3]) lalu[await hari(p, m)] = 2;
  await p.evaluate(([k, lalu]) => localStorage.setItem(k, JSON.stringify({ days: lalu, total: { n: 6, c: 3 }, target: 'rusak', capai: 7, cadang: 'x', mulaiTarget: 5, prefs: { jenjang: 'univ', target: -3 } })), [KUNCI, lalu]);
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui.S.cur);
  cek('streak lama tidak hangus, data rusak diabaikan', (await p.evaluate(() => KC.ui.dayStreak())) === 3);
  await tab(p, 'statistik');
  cek('target tidak sah kembali ke 10', /0 \/ 10/.test(await teks(p, '.harian')));
  await p.click('[data-act="reset-ask"]'); await p.click('[data-act="reset-yes"]');
  const s = await simpanan(p);
  cek('hapus statistik ikut menghapus catatan target dan cadangan', !Object.keys(s.capai || {}).length && !s.cadang);

  // ---------- cari materi tujuan di Fondasi ----------
  await p.evaluate(() => { KC.ui.S.belajar = 'fondasi'; }); await tab(p, 'belajar');
  await p.fill('#pfCari', 'turunan');
  const hit = await p.$$eval('#pfHasil [data-b="tujuan"]', (l) => l.map((x) => x.dataset.v));
  cek('cari materi tujuan: ada hasil, paling banyak 8, fokus tetap di kolom cari', hit.length > 0 && hit.length <= 8 && (await p.evaluate(() => document.activeElement.id)) === 'pfCari', JSON.stringify(hit));
  cek('fondasi tidak melebar di 375px', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 375);
  await p.screenshot({ path: '/tmp/v50-cari.png' });
  const tujuan = hit[hit.length - 1];
  await p.click('#pfHasil [data-v="' + tujuan + '"]');
  cek('mengetuk hasil mengganti materi tujuan', (await p.$eval('#pfTujuan', (e) => e.value)) === tujuan && (await p.$eval('#pfCari', (e) => e.value)) === '');
  await p.fill('#pfCari', 'turunan'); await p.press('#pfCari', 'Enter');
  cek('Enter memilih hasil pertama', (await p.$eval('#pfTujuan', (e) => e.value)) === hit[0]);
  await p.fill('#pfCari', 'zzzz');
  cek('pencarian tanpa hasil diberi tahu', /Tidak ada materi/.test(await teks(p, '#pfHasil')));

  // ---------- pratinjau angka ribuan ----------
  for (const [topik, nama] of [['tur-pangkat', 'Universitas'], ['dk-himpunan', 'Diskrit']]) {
    await tab(p, 'latihan');
    await p.evaluate(async (t) => { const U = KC.ui; await KC.muatPaket(KC.paketTopik(KC.topicById[t])); U.S.scope = { type: 'topic', id: t }; U.S.format = 'typed'; for (let i = 0; i < 300; i++) { U.newProblem(); if (U.S.cur.typed && U.S.cur.typed.kind === 'number') break; } U.S.typed = ''; U.render(); }, topik);
    const hasil = [];
    for (const t of ['1.050', '1.250.000', '250']) {
      await p.fill('#ans', t);
      hasil.push(await p.evaluate(() => (document.querySelector('#prev .katex-html') || document.querySelector('#prev')).textContent));
    }
    cek(nama + ': pratinjau 1.050 tetap 1.050', hasil[0] === '1.050' && hasil[1] === '1.250.000' && hasil[2] === '250', JSON.stringify(hasil));
  }

  cek('tanpa galat halaman', !galat.length, galat.slice(0, 3).join(' | '));
  await b.close();
  console.log(gagal ? 'GAGAL' : 'SEMUA LULUS');
  process.exitCode = gagal ? 1 : 0;
})();
