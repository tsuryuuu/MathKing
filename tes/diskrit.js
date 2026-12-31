// Fase 4: jalur Matematika Diskrit. Generator diuji ratusan seed, tampilan diuji di layar HP 375px.
const { chromium } = require('playwright');
const path = require('path');
const URL_ = 'file://' + path.resolve(__dirname, '../dist/index.html');
const IDS = ['dk-proposisi', 'dk-ekuivalen', 'dk-kuantor', 'dk-himpunan', 'dk-relasi', 'dk-fungsi', 'dk-modulo', 'dk-graf', 'dk-pohon', 'dk-boolean', 'dk-kombinatorika', 'dk-rekurens', 'dk-kompleksitas'];
const SEED = Number(process.env.SEED || 200);
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); const galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 780 }, hasTouch: true, isMobile: true })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto(URL_); await p.waitForFunction(() => window.KC && KC.ui.S.cur);

  // ---------- jalur baru, tanpa membebani unduhan awal ----------
  const awal = await p.evaluate((IDS) => ({
    paket: Object.keys(KC.paketSelesai), ada: IDS.filter((i) => KC.topicById[i]).length,
    jalur: KC.ui.S.track, campuranUniv: KC.ui.scopeTopics().some((t) => t.id.startsWith('dk-')),
  }), IDS);
  cek('13 topik terdaftar di daftar awal', awal.ada === 13, String(awal.ada));
  cek('paket diskrit tidak ikut diunduh saat dibuka', !awal.paket.includes('diskrit'), awal.paket.join());
  cek('campuran universitas tidak tercampur diskrit', awal.jalur === 'univ' && !awal.campuranUniv);
  await p.tap('#btnMenu').catch(() => {});
  await p.tap('#trk [data-v="diskrit"]');
  await p.waitForFunction(() => KC.ui.S.cur && KC.ui.S.cur.topic.startsWith('dk-'), null, { timeout: 8000 }).then(() => cek('tab Diskrit memuat paket lalu memberi soal', true), () => cek('tab Diskrit memuat paket lalu memberi soal', false));
  const tombol = await p.evaluate(() => [...document.querySelectorAll('#trk button')].map((x) => ({ w: x.offsetWidth, lebih: x.scrollWidth > x.clientWidth })));
  cek('empat tombol jalur muat', tombol.length === 4 && tombol.every((x) => !x.lebih), JSON.stringify(tombol));
  await p.evaluate(() => KC.muatSemua());

  // ---------- generator ----------
  const hasil = await p.evaluate(([IDS, SEED]) => {
    const masalah = [], ulang = {}; let n = 0;
    for (const id of IDS) for (let lv = 1; lv <= 3; lv++) {
      const beda = new Set();
      for (let s = 0; s < SEED; s++) {
        try {
          const q = KC.generate(id, lv, 5000 + s * 131); n++;
          beda.add(q.stem + q.options.map((o) => o.tex || o.text).sort().join());
          if (q.options.length < 4 || q.options.filter((o) => o.ok).length !== 1) masalah.push(id + ' L' + lv + ' pilihan ' + q.options.length);
          if (!q.verified.ok || q.steps.length < 2 || q.hints.length < 2 || q.options.some((o) => !o.why)) masalah.push(id + ' L' + lv + ' tidak lengkap');
          if (q.attempt > 0) ulang[id] = (ulang[id] || 0) + 1;
        } catch (e) { masalah.push(e.message); }
      }
      if (beda.size < 12) masalah.push(id + ' L' + lv + ' kurang bervariasi: ' + beda.size);
    }
    const sama = IDS.every((id) => JSON.stringify(KC.generate(id, 2, 77)) === JSON.stringify(KC.generate(id, 2, 77)));
    return { n, masalah: masalah.slice(0, 8), banyak: masalah.length, ulang, sama };
  }, [IDS, SEED]);
  cek(hasil.n + ' soal diskrit tanpa galat verifikasi', hasil.banyak === 0 && hasil.n === IDS.length * 3 * SEED, hasil.banyak + ' ' + hasil.masalah.join(' | '));
  cek('seed sama menghasilkan soal sama', hasil.sama);
  cek('generator jarang perlu mengulang', Object.values(hasil.ulang).every((x) => x < SEED * 3 * 0.05), JSON.stringify(hasil.ulang));

  // ---------- materi, prasyarat, kartu ----------
  const m = await p.evaluate((IDS) => IDS.map((id) => {
    const v = KC.topicById[id].materi.v2, pra = KC.ui.jembatan.prasyarat(id);
    const kartu = KC.ui.hafal.rumusCards([KC.topicById[id]]);
    return { id, ok: !!v && pra.length > 0 && kartu.length >= 2 && kartu.every((k) => !/dari \d+\)/.test(k.front)) };
  }), IDS);
  cek('materi, prasyarat, dan nama kartu lengkap', m.every((x) => x.ok), m.filter((x) => !x.ok).map((x) => x.id).join());

  // ---------- 375px: tidak ada yang keluar layar ----------
  const lebar = await p.evaluate(async (IDS) => {
    const U = KC.ui, S = U.S, buruk = [];
    const periksa = (di) => {
      if (document.documentElement.scrollWidth > 375) buruk.push(di + ' halaman ' + document.documentElement.scrollWidth);
      for (const el of document.querySelectorAll('#view .katex, #view svg.fig, #view table')) {
        const r = el.getBoundingClientRect(); if (!r.width || r.right <= 375.5) continue;
        let a = el.parentElement; while (a && !/auto|scroll/.test(getComputedStyle(a).overflowX)) a = a.parentElement;
        if (!a || a === document.body || a === document.documentElement || a.getBoundingClientRect().right > 375.5) buruk.push(di + ' terpotong: ' + el.textContent.slice(0, 40));
      }
    };
    for (const id of IDS) {
      U.syncTrack(id); S.view = 'materi'; S.scope = { type: 'topic', id }; S.readTopic = id; U.render();
      document.querySelectorAll('#view details').forEach((d) => (d.open = true)); periksa('materi ' + id);
      for (let lv = 1; lv <= 3; lv++) for (let s = 1; s <= 12; s++) {
        S.view = 'latihan'; S.readTopic = null; S.cur = KC.generate(id, lv, s * 977); S.checked = { ok: false, gaveUp: true, via: 'mc', hints: 0 }; S.hints = 3; U.render();
        document.querySelectorAll('#view details').forEach((d) => { d.open = true; }); periksa('soal ' + id + ' L' + lv + ' s' + s);
      }
    }
    return [...new Set(buruk)].slice(0, 8);
  }, IDS);
  cek('materi dan soal tidak keluar layar 375px', !lebar.length, lebar.join(' | '));
  for (const id of ['dk-proposisi', 'dk-relasi', 'dk-graf']) {
    await p.evaluate((id) => { const U = KC.ui, S = U.S; S.view = 'latihan'; S.readTopic = null; S.scope = { type: 'topic', id }; S.cur = KC.generate(id, 3, 4242); S.checked = { ok: false, gaveUp: true, via: 'mc', hints: 0 }; U.render(); }, id);
    await p.screenshot({ path: path.resolve(__dirname, 'keluaran/' + id + '.png'), fullPage: true });
  }
  cek('tanpa galat halaman', !galat.length, galat.slice(0, 3).join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
