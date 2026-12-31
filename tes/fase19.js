// Fase 19: ujian per bab (timer, kunci disembunyikan, rapor, tahan muat ulang) dan slider medan vektor.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  const buka = path.resolve(__dirname, '../dist/index.html');
  await p.goto('file://' + buka);
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  const lebar = () => p.evaluate(() => document.documentElement.scrollWidth);
  const total = () => p.evaluate(() => (JSON.parse(localStorage.getItem('kalkulus-tanpa-batas.v1')) || { total: { n: 0 } }).total.n);

  // ---- semua bab bisa disusun jadi ujian penuh
  await p.evaluate(() => KC.muatSemua());
  const susun = await p.evaluate(() => KC.groups.filter((g) => g.track !== 'trik' && g.id !== 'trik').map((g) => {
    const s = KC.ui.ujian.susun(g.id, 20), ada = KC.topics.filter((t) => t.group === g.id).length;
    return { id: g.id, n: s.length, beda: new Set(s.map((q) => q.topic)).size, ada };
  }));
  const kurang = susun.filter((x) => x.n !== 20 || x.beda !== Math.min(20, x.ada));
  cek(susun.length + ' bab: 20 soal, sub-materi tersebar rata', susun.length > 8 && !kurang.length, JSON.stringify(kurang));

  await p.click('#tabs a[data-view="belajar"]');
  await p.selectOption('#ujBab', 'turunan'); await p.selectOption('#ujN', '10');
  cek('kartu ujian di Belajar muat di 375px', (await lebar()) <= 375);
  const sebelum = await total();
  await p.click('[data-uj="mulai"]'); await p.waitForSelector('#ujWaktu');
  cek('ujian mulai dengan timer 20 menit', /^(20:00|19:5\d)$/.test(await p.textContent('#ujWaktu')));
  await p.click('#view .opt >> nth=0');
  const rahasia = await p.evaluate(() => ({ benar: document.querySelectorAll('#view .opt.ok, #view .opt.bad, #view .banner, #view .review').length, sel: document.querySelectorAll('#view .opt.sel').length }));
  cek('kunci tidak dibocorkan selama ujian', rahasia.benar === 0 && rahasia.sel === 1, JSON.stringify(rahasia));
  cek('jawaban belum masuk statistik sebelum dikumpulkan', (await total()) === sebelum);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('b');
  const soal2 = await p.textContent('#view .prob .stem');
  cek('layar soal muat di 375px', (await lebar()) <= 375);

  // ---- muat ulang: ujian, posisi, dan jawaban kembali
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.ujian && KC.ui.ujian.aktif());
  await p.click('#tabs a[data-view="latihan"]'); await p.waitForSelector('#ujWaktu');
  cek('ujian bertahan setelah muat ulang', (await p.textContent('#view .prob .stem')) === soal2 && (await p.textContent('#view .uj-kepala')).includes('terjawab 2 dari 10'));
  cek('pindah tab tidak menghapus ujian', await p.evaluate(() => { const c = (v) => document.querySelector('#tabs a[data-view="' + v + '"]').click(); c('statistik'); c('latihan'); return !!document.querySelector('#ujWaktu'); }));

  cek('memilih latihan lain tidak menghapus ujian yang berjalan', await p.evaluate(() => { document.querySelector('#menu [data-act="scope"]').click(); document.querySelector('#tabs a[data-view="latihan"]').click(); return KC.ui.ujian.aktif() && !!document.querySelector('#ujWaktu'); }));

  const bocor = await p.evaluate(() => { const U = KC.ui, hasil = U.newProblem(); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true })); return { hasil, cur: !!U.S.cur, ujian: U.ujian.aktif() }; });
  cek('soal latihan tidak bisa dibuat di belakang ujian, tombol H aman', !bocor.hasil && !bocor.cur && bocor.ujian && !galat.length, JSON.stringify(bocor) + galat.join(' | '));

  await p.click('[data-uj="kumpul"]');
  cek('mengumpulkan minta konfirmasi dan menyebut soal kosong', (await p.textContent('#view .uj-tanya')).includes('8 soal kosong'));
  await p.click('[data-uj="kumpul-ya"]');
  const rapor = await p.evaluate(() => { const d = KC.ui.ujian.data(); return { ok: d.soal.filter((q, i) => q.options.some((o) => o.ok && o.letter === d.jawab[i])).length, teks: document.querySelector('#view').textContent, bahas: document.querySelectorAll('#view .uj-bahas details').length, bar: document.querySelectorAll('#view .bar').length, simpan: localStorage.getItem('mathking.ujian') }; });
  cek('rapor: nilai, per sub-materi, pembahasan 10 soal', rapor.teks.includes(rapor.ok + ' / 10') && rapor.bahas === 10 && rapor.bar > 1 && rapor.simpan === null, JSON.stringify({ ok: rapor.ok, bahas: rapor.bahas, bar: rapor.bar }));
  await p.evaluate(() => document.querySelectorAll('#view .uj-bahas details').forEach((d) => { d.open = true; }));
  cek('rapor terbuka penuh muat di 375px, tanpa NaN/undefined', (await lebar()) <= 375 && !/NaN|undefined/.test(rapor.teks), String(await lebar()));
  cek('hanya 2 soal yang dijawab masuk statistik', (await total()) === sebelum + 2);
  await p.click('[data-uj="selesai"]');
  cek('selesai kembali ke Belajar, latihan biasa jalan lagi', await p.evaluate(() => { document.querySelector('#tabs a[data-view="latihan"]').click(); return !KC.ui.ujian.aktif() && !document.querySelector('#ujWaktu') && !!document.querySelector('#view .prob') && KC.ui.S.scope.type !== 'group'; }));

  // ---- waktu habis, termasuk saat halaman tertutup
  await p.evaluate(() => KC.ui.ujian.mulai('limit', 10)); await p.waitForSelector('#ujWaktu');
  await p.evaluate(() => { KC.ui.ujian.data().akhir = Date.now() - 1; KC.ui.ujian.detak(); });
  cek('waktu habis mengumpulkan otomatis', (await p.textContent('#view')).includes('Waktu habis'));
  await p.click('[data-uj="lagi"]'); await p.waitForSelector('#ujWaktu');
  await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('mathking.ujian')); d.akhir = Date.now() - 1000; localStorage.setItem('mathking.ujian', JSON.stringify(d)); });
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.ujian && KC.ui.ujian.aktif());
  await p.click('#tabs a[data-view="latihan"]');
  cek('waktu habis selagi aplikasi tertutup: langsung rapor', (await p.textContent('#view')).includes('Rapor ujian'));

  // ---- batal lewat menu lain, dan simpanan rusak
  await p.evaluate(() => KC.ui.ujian.mulai('integral', 10)); await p.waitForSelector('#ujWaktu');
  await p.click('[data-uj="batal"]'); await p.click('[data-uj="batal-ya"]');
  cek('batalkan menghapus ujian', await p.evaluate(() => !KC.ui.ujian.aktif() && localStorage.getItem('mathking.ujian') === null));
  await p.evaluate(() => localStorage.setItem('mathking.ujian', '{"bab":"limit","kode":["ngawur"]'));
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.ujian);
  await p.click('#tabs a[data-view="latihan"]'); await p.waitForSelector('#view .prob');
  cek('simpanan ujian rusak diabaikan', await p.evaluate(() => !KC.ui.ujian.aktif() && !!document.querySelector('#view .prob')));

  // ---- medan vektor
  const m = await p.evaluate(() => {
    const U = KC.ui; U.S.view = 'materi'; U.S.readTopic = 'mul-vektor'; U.render();
    const el = document.querySelector('#view .jelajah input'), o = document.querySelector('#view .jelajah output');
    return [0, 100].map((v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); return o.textContent; });
  });
  cek('medan vektor: 0° hanya divergensi, 90° hanya curl', /divergensi = 2 cos φ = 2\b/.test(m[0]) && /sin φ = 0\b/.test(m[0]) && /cos φ = 0\b/.test(m[1]) && /sin φ = 2\b/.test(m[1]), JSON.stringify(m));
  cek('tanpa error halaman', !galat.length, galat.join(' | '));
  await b.close(); console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
