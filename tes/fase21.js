// Fase 21: materi pelengkap silabus dan riwayat nilai ujian.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const BARU = ['sma10-pertidaksamaan', 'int-sigma', 'dk-inferensi', 'dk-bukti', 'dk-floor', 'dk-gerbang', 'dk-fpb', 'dk-kripto', 'dk-matriksgraf', 'dk-lintasan'];

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua());

  const d = await p.evaluate((BARU) => {
    const cacat = [], tipis = [], materi = [];
    for (const id of BARU) {
      const t = KC.topicById[id]; if (!t) { cacat.push('tidak ada ' + id); continue; }
      const m = t.materi.v2 || {}; if (!m.intuisi || !m.contoh || m.contoh.length < 2) materi.push(id);
      for (const x of (m.pra || []).concat(m.lanjut || [])) if (!KC.topicById[x]) materi.push(id + ' > ' + x);
      for (let lv = 1; lv <= 3; lv++) {
        const beda = new Set();
        for (let s = 0; s < 120; s++) {
          try {
            const q = KC.generate(id, lv, 700 + s * 89), teks = q.options.map((o) => o.tex || o.text);
            beda.add(q.stem + teks.slice().sort().join());
            if (!q.verified.ok || teks.length < 4 || new Set(teks).size !== teks.length || q.options.filter((o) => o.ok).length !== 1 || q.options.some((o) => !o.why)) { cacat.push(id + ' L' + lv + ' ' + s); break; }
          } catch (e) { cacat.push(id + ' L' + lv + ' ' + e.message); break; }
        }
        if (beda.size < 30) tipis.push(id + ' L' + lv + ' ' + beda.size);
      }
    }
    const S = KC.ui.silabus.SILABUS, kurang = Object.values(S).flatMap((mk) => mk.pertemuan.filter((x) => x.kurang || (!x.ujian && !x.ids.length)).map((x) => x.judul));
    return { cacat, tipis, materi, kurang };
  }, BARU);
  cek('10 materi baru: kunci terverifikasi dan pilihan unik', !d.cacat.length, d.cacat.join(' | '));
  cek('tiap level minimal 30 ragam soal', !d.tipis.length, d.tipis.join(' | '));
  cek('materi lengkap dan prasyaratnya ada', !d.materi.length, d.materi.join(' | '));
  cek('tidak ada lagi bagian silabus tanpa materi', !d.kurang.length, d.kurang.join(' | '));
  cek('materi yang dipakai dua mata kuliah menyebut keduanya', await p.evaluate(() => { const U = KC.ui; U.syncTrack('dk-floor'); U.S.view = 'materi'; U.S.scope = { type: 'topic', id: 'dk-floor' }; U.S.readTopic = 'dk-floor'; U.render(); const a = document.querySelector('#view article.card.mat .sil'); return !!a && a.textContent.includes('Matdis P6') && a.textContent.includes('Kalkulus P2'); }));

  // ---- riwayat nilai
  const ujian = async (jawabBenar) => {
    await p.evaluate(() => { const U = KC.ui; U.ujian.mulai('dkA', 10); });
    await p.waitForSelector('#ujWaktu');
    for (let i = 0; i < 10; i++) {
      const huruf = await p.evaluate(([i, n]) => { const q = KC.ui.ujian.data().soal[i]; return q.options.find((o) => o.ok === (i < n)).letter; }, [i, jawabBenar]);
      await p.click('[data-uj="pilih"][data-v="' + huruf + '"]');
      if (i < 9) await p.click('.actions [data-uj="ke"] >> nth=1');
    }
    await p.click('[data-uj="kumpul"]'); await p.click('[data-uj="kumpul-ya"]');
  };
  const isi = () => p.evaluate(() => Object.values(KC.ui.store.ujian || {}));
  await ujian(4);
  let r = await isi();
  cek('ujian pertama tercatat sekali', r.length === 1 && r[0].ok === 4 && r[0].n === 10, JSON.stringify(r));
  cek('rapor pertama belum menampilkan riwayat', await p.evaluate(() => !document.querySelector('#view .uj-riwayat')));
  await p.click('[data-uj="selesai"]');
  await ujian(7);
  cek('rapor kedua menunjukkan kenaikan 30', await p.evaluate(() => { const a = document.querySelector('#view .uj-riwayat'); return !!a && a.children.length === 2 && a.textContent.includes('naik 30') && document.documentElement.scrollWidth <= 375; }));
  await p.click('[data-uj="selesai"]');
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.store);
  r = await isi();
  cek('riwayat bertahan setelah muat ulang', r.length === 2, JSON.stringify(r));
  await p.evaluate(() => { const U = KC.ui; U.S.belajar = 'rute'; U.S.ujBuka = true; }); await p.click('#tabs a[data-view="belajar"]');
  cek('tab Belajar menampilkan riwayat, muat di 375px', await p.evaluate(() => document.querySelectorAll('#view .uj-riwayat li').length === 2 && document.documentElement.scrollWidth <= 375));
  // data rusak tidak boleh menjatuhkan aplikasi
  await p.evaluate(() => { const K = 'kalkulus-tanpa-batas.v1', s = JSON.parse(localStorage.getItem(K)); s.ujian = { 1: null, 2: { b: 5 }, 3: { b: 'dkA', j: 'x', n: 0, ok: 0 } }; localStorage.setItem(K, JSON.stringify(s)); });
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.store);
  r = await isi();
  cek('riwayat rusak dibuang', r.length === 0, JSON.stringify(r));
  cek('tanpa error halaman', !galat.length, galat.join(' | '));
  await b.close(); console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
