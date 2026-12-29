// Fase 6: navigasi bawah, header ramping, keycap, bento, transisi, dan tidak ada yang melebar (375px).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const galat = [];
  const url = 'file://' + path.resolve(__dirname, '../dist/index.html');
  fs.mkdirSync(path.join(__dirname, 'keluaran'), { recursive: true });
  const buka = async (lebar, tema) => {
    const ctx = await b.newContext({ viewport: { width: lebar, height: 780 }, hasTouch: lebar < 500, isMobile: lebar < 500, colorScheme: tema });
    const p = await ctx.newPage(); p.on('pageerror', (e) => galat.push(e.message));
    await p.goto(url); await p.waitForFunction(() => window.KC && KC.ui.S.cur);
    return p;
  };

  for (const tema of ['light', 'dark']) {
    const p = await buka(375, tema);
    const warna = await p.evaluate(() => { const g = getComputedStyle(document.documentElement); return ['--bg', '--surface', '--accent'].map((v) => g.getPropertyValue(v).trim()).join(); });
    cek(tema + ': token warna sesuai', warna === (tema === 'light' ? '#faf9f6,#ffffff,#1e40af' : '#0b0f19,#111827,#8aacfa'), warna);

    const nav = await p.evaluate(() => {
      const n = document.querySelector('#tabs'), r = n.getBoundingClientRect(), a = [...n.querySelectorAll('a')];
      return { tetap: getComputedStyle(n).position, bawah: Math.round(r.bottom), tinggi: innerHeight, a: a.map((x) => { const q = x.getBoundingClientRect(); return [q.width, q.height, !!x.querySelector('svg'), x.textContent]; }) };
    });
    cek(tema + ': navigasi menempel di bawah, 5 tombol ber-ikon cukup besar', nav.tetap === 'fixed' && nav.bawah === nav.tinggi && nav.a.length === 5 && nav.a.every(([w, h, ikon, t]) => w >= 44 && h >= 44 && ikon && t), JSON.stringify(nav));

    // tiap halaman: tidak melebar, dan isi paling bawah bisa digulir sampai tidak tertutup navigasi
    for (const v of ['latihan', 'materi', 'hafalan', 'belajar', 'statistik']) {
      await p.tap('#tabs a[data-view="' + v + '"]');
      await p.waitForFunction(() => !document.querySelector('#view .loading'));
      const u = await p.evaluate(() => {
        document.querySelector('#view').querySelectorAll('.masuk').forEach((e) => e.classList.remove('masuk'));
        scrollTo(0, document.documentElement.scrollHeight);
        return { lebar: document.documentElement.scrollWidth, kaki: document.querySelector('footer').getBoundingClientRect().bottom, nav: document.querySelector('#tabs').getBoundingClientRect().top };
      });
      cek(tema + ': ' + v + ' muat 375px dan tidak tertutup navigasi', u.lebar <= 375 && u.kaki <= u.nav, JSON.stringify(u));
      await p.screenshot({ path: path.join(__dirname, 'keluaran/f6-' + tema + '-' + v + '.png') });
    }
  }

  const p = await buka(375, 'light');
  await p.evaluate(() => { const U = KC.ui; U.S.scope = { type: 'topic', id: 'lim-substitusi' }; U.newProblem(); U.render(); });
  const atur = await p.evaluate(() => ({ buka: document.querySelector('.ctrl-lipat').open, opsi: document.querySelector('.opt').getBoundingClientRect().top }));
  cek('pengaturan terlipat, pilihan pertama terlihat tanpa menggulir', !atur.buka && atur.opsi < 700, JSON.stringify(atur));
  await p.tap('.ctrl-lipat > summary'); await p.tap('[data-act="level"][data-v="1"]');
  cek('pengaturan bisa dibuka dan tetap terbuka setelah dipakai', await p.evaluate(() => document.querySelector('.ctrl-lipat').open && KC.ui.S.level === 1));
  cek('kode soal dan jenis jawaban tetap tersedia', await p.isVisible('#codein') && await p.isVisible('[data-act="format"][data-v="typed"]'));

  const keycap = await p.evaluate(() => [...document.querySelectorAll('.opt')].map((o) => [o.getBoundingClientRect().height, o.querySelector('.L').textContent]));
  cek('opsi setinggi minimal 56px dengan lencana huruf', keycap.length >= 4 && keycap.every(([h, l], i) => h >= 56 && l === 'ABCDE'[i]), JSON.stringify(keycap));
  await p.tap('.opt[data-letter="A"]');
  cek('memilih opsi tidak memutar ulang transisi', await p.evaluate(() => !document.querySelector('#view .masuk, #view.masuk, .umpan')));
  await p.tap('#btnCheck');
  cek('diperiksa: pembahasan muncul dengan transisi dan umpan balik', await p.evaluate(() => !!document.querySelector('.banner.masuk') && !!document.querySelector('.explain.masuk') && !!document.querySelector('.opts.umpan')));
  await p.tap('[data-act="next"]');
  cek('soal berikutnya: transisi 150ms', await p.evaluate(() => { const e = document.querySelector('.prob.masuk'); return !!e && getComputedStyle(e).animationDuration === '0.15s'; }));

  // streak baru menyala setelah target harian (10 soal) terpenuhi
  await p.evaluate(() => { for (let i = 0; i < 9; i++) KC.ui.record({ topic: 'lim-substitusi', level: 1 }, true); });
  await p.tap('#tabs a[data-view="statistik"]');
  const bento = await p.evaluate(() => ({ kotak: document.querySelectorAll('.bento .bn').length, cincin: !!document.querySelector('.cincin'), n: document.querySelector('.bn-soal .angka').textContent, streak: document.querySelector('#btnRuntun').textContent }));
  cek('statistik: bento 4 kotak dengan cincin, streak di header', bento.kotak === 4 && bento.cincin && bento.n === '10' && bento.streak === '1', JSON.stringify(bento));
  await p.tap('.bn-peta [data-bn="fondasi"]');
  cek('tombol peta fondasi membuka sub-tab Fondasi', await p.evaluate(() => KC.ui.S.view === 'belajar' && !!document.querySelector('#pfTujuan')));
  await p.tap('#btnRuntun');
  cek('lencana streak membuka statistik', await p.evaluate(() => KC.ui.S.view === 'statistik'));

  // slider: gulir tegak tetap milik halaman, geser mendatar milik slider
  await p.waitForFunction(() => location.hash === '#statistik');
  await p.waitForTimeout(150); // biarkan peristiwa hashchange selesai dulu
  await p.evaluate(() => { const U = KC.ui; U.S.view = 'materi'; U.S.readTopic = 'tur-pangkat'; U.render(); });
  await p.waitForSelector('.geser input');
  cek('slider grafik memakai touch-action pan-y', await p.evaluate(() => ['.geser', '.geser input'].every((s) => getComputedStyle(document.querySelector(s)).touchAction === 'pan-y')));

  // kotak "Aku belum paham": daftar di dalamnya tidak boleh ikut gaya nomor langkah materi
  await p.evaluate(() => document.querySelectorAll('.mat .steps details.bp').forEach((d) => { d.open = true; }));
  await p.waitForSelector('.mat .steps .bpi li');
  const jelas = await p.evaluate(() => {
    const li = [...document.querySelectorAll('.mat .steps .bpi li')];
    return { n: li.length, grid: li.filter((x) => getComputedStyle(x).display !== 'list-item' || getComputedStyle(x, '::before').content !== 'none').length, lebar: document.documentElement.scrollWidth };
  });
  cek('penjelasan "belum paham" tampil sebagai daftar biasa', jelas.n > 0 && !jelas.grid && jelas.lebar <= 375, JSON.stringify(jelas));
  await p.locator('.mat .steps details.bp[open]').nth(1).screenshot({ path: path.join(__dirname, 'keluaran/f6-paham.png') });

  const kunci = await p.evaluate(() => Object.keys(localStorage));
  cek('kunci localStorage tidak berubah', kunci.join() === 'kalkulus-tanpa-batas.v1', kunci.join());

  const d = await buka(1280, 'light');
  const desktop = await d.evaluate(() => ({ nav: getComputedStyle(document.querySelector('#tabs')).position, buka: document.querySelector('.ctrl-lipat').open, ringkas: document.querySelector('.ctrl-lipat > summary').offsetParent === null, lebar: document.documentElement.scrollWidth }));
  cek('layar lebar: navigasi di atas, pengaturan selalu terbuka', desktop.nav !== 'fixed' && desktop.buka && desktop.ringkas && desktop.lebar <= 1280, JSON.stringify(desktop));

  cek('tanpa galat halaman', !galat.length, galat.slice(0, 3).join(' | '));
  await b.close();
  console.log(gagal ? 'GAGAL' : 'SEMUA LULUS');
  process.exitCode = gagal ? 1 : 0;
})();
