// Fase 17 (v51): grafik implisit & parametrik, Buku Salah sebentuk, rekap per topik.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  const siap = async () => { await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua()); };
  await siap();

  // ---- grafik: titik soal ada di kurva, dan garis yang digambar benar-benar menyinggung
  const g = await p.evaluate(() => {
    const buruk = []; let n = 0;
    for (const id of ['tur-implisit', 'tur-parametrik']) for (let l = 1; l <= 3; l++) for (let s = 1; s <= 60; s++) {
      const q = KC.generate(id, l, s), P = q.plot; n++;
      const pt = P && (P.points || [])[0], garis = P && (P.curves || []).find((c) => c.label === 'garis singgung');
      if (!pt || !garis) { buruk.push(q.code + ' tanpa grafik'); continue; }
      const [x1, y1] = garis.param(0), [x2, y2] = garis.param(1), m = (y2 - y1) / (x2 - x1), h = 1e-4;
      if (Math.abs(x1 - pt.x) > 1e-9 || Math.abs(y1 - pt.y) > 1e-9) buruk.push(q.code + ' garis tidak lewat titik');
      if (P.implisit) {
        const F = P.implisit, fx = (F(pt.x + h, pt.y) - F(pt.x - h, pt.y)) / (2 * h), fy = (F(pt.x, pt.y + h) - F(pt.x, pt.y - h)) / (2 * h);
        if (Math.abs(F(pt.x, pt.y)) > 1e-6 || Math.abs(m + fx / fy) > 1e-3 * Math.max(1, Math.abs(m))) buruk.push(q.code + ' bukan garis singgung');
      } else {
        const c = P.curves[0], t = P.t0titik, a = c.param(t - h), z = c.param(t + h), s2 = (z[1] - a[1]) / (z[0] - a[0]), di = c.param(t);
        if (Math.abs(di[0] - pt.x) > 1e-9 || Math.abs(di[1] - pt.y) > 1e-9 || Math.abs(m - s2) > 1e-3 * Math.max(1, Math.abs(m))) buruk.push(q.code + ' bukan garis singgung');
      }
      if (pt.x <= P.xmin || pt.x >= P.xmax || pt.y <= P.ymin || pt.y >= P.ymax) buruk.push(q.code + ' titik di luar grafik');
    }
    return { n, buruk };
  });
  cek('implisit & parametrik: garis singgung benar (' + g.n + ' soal)', g.buruk.length === 0, g.buruk.length + 'x ' + g.buruk.slice(0, 4).join(' ; '));

  for (const [id, l] of [['tur-implisit', 1], ['tur-implisit', 2], ['tur-parametrik', 2]]) {
    await p.evaluate(([id, l]) => { KC.ui.newProblem(KC.generate(id, l, 7).code); KC.ui.render(); }, [id, l]);
    await p.click('#view [data-act="giveup"]', { timeout: 5000 });
    const r = await p.evaluate(() => ({ d: [...document.querySelectorAll('#view svg.plot path')].map((e) => (e.getAttribute('d') || '').length), geser: document.querySelectorAll('#view .geser').length, id: KC.ui.S.cur.topic, titik: KC.ui.S.cur.plot.points[0].label, teks: [...document.querySelectorAll('#view svg.plot text')].map((e) => e.textContent), lebar: document.documentElement.scrollWidth }));
    cek(id + ' L' + l + ': kurva dan garis tergambar, tanpa slider, tanpa luapan', r.d.filter((x) => x > 10).length >= 2 && r.id === id && r.teks.includes(r.titik.replace('-', '−')) && r.geser === 0 && r.lebar <= 375, JSON.stringify(r));
  }

  // ---- Buku Salah: soal ulang sebentuk dengan yang salah
  const ulang = (b0) => p.evaluate((b0) => {
    const U = KC.ui, S = U.S;
    let asal; for (let s = 1; s < 200 && !asal; s++) { const q = KC.generate('lim-tak-hingga', 3, s); if (/asimtot/i.test(q.stem) === b0) asal = q; }
    U.store.salah = {}; U.record(asal, false);
    const bentuk = U.bentukSoal(asal.stem), hasil = { sama: 0, n: 0, kode: new Set() };
    U.startSession('latihan'); S.salahMode = true; S.salahLast = null;
    for (let i = 0; i < 12; i++) { U.newProblem(); hasil.n++; hasil.kode.add(S.cur.code); if (U.bentukSoal(S.cur.stem) === bentuk) hasil.sama++; }
    S.salahMode = false;
    return { sama: hasil.sama, n: hasil.n, beda: hasil.kode.size, simpan: U.store.salah['lim-tak-hingga|3'].b === bentuk };
  }, b0);
  for (const b0 of [true, false]) {
    const r = await ulang(b0);
    cek('Buku Salah: soal ulang sebentuk dan selalu baru (' + (b0 ? 'asimtot' : 'nilai limit') + ')', r.simpan && r.sama >= 11 && r.beda >= 4, JSON.stringify(r));
  }
  const lama = await p.evaluate(() => {
    const U = KC.ui, S = U.S, hasil = [];
    for (const b of [undefined, 42, 'bentuk yang tidak ada']) {
      U.store.salah = { 'lim-akar|1': { t: 'lim-akar', l: 1, salah: 1, benar: 0, waktu: 1, b } };
      U.startSession('latihan'); S.salahMode = true; S.cur = null; U.newProblem(); hasil.push(!!S.cur && S.cur.topic === 'lim-akar'); S.salahMode = false;
    }
    U.store.salah = {};
    return hasil;
  });
  cek('Buku Salah: data lama atau rusak tetap bisa diulang', lama.every(Boolean), JSON.stringify(lama));

  // ---- rekap mingguan per topik
  const rekap = async (isiLog) => {
    await p.evaluate((kode) => { const U = KC.ui; U.store.log = new Function(kode)(); U.S.view = 'statistik'; U.render(); }, isiLog);
    return p.evaluate(() => { const k = document.querySelector('#view .rk-topik'); return k ? { teks: k.textContent, tombol: [...k.querySelectorAll('[data-act="practice-topic"]')].map((e) => e.dataset.id) } : null; });
  };
  const siapkan = "const iso=(d)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); const h=new Date(); h.setHours(12,0,0,0); const l=new Date(h); l.setDate(l.getDate()-7);";
  const r = await rekap(siapkan + "return {[iso(h)]:{n:12,c:7,g:{},t:{'lim-akar':[4,4],'lim-trig':[4,1],'lim-e':[4,2],'tak-ada':[3,0]}},[iso(l)]:{n:8,c:4,g:{},t:{'lim-akar':[4,2],'lim-trig':[4,3]}}};");
  cek('rekap topik: naik, turun, dan perlu diulang', !!r && /naik 50/.test(r.teks) && /turun 50/.test(r.teks) && /Perlu diulang/.test(r.teks) && r.tombol.includes('lim-trig') && r.tombol.includes('lim-e') && !r.tombol.includes('tak-ada'), JSON.stringify(r));
  cek('rekap topik: tidak meluber di 375px', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 375);
  const k = await rekap(siapkan + "return {[iso(h)]:{n:3,c:1,g:{}}};"), x = await rekap(siapkan + "return {[iso(h)]:{n:3,c:1,g:{},t:{'lim-akar':'rusak','lim-e':null,'lim-trig':[0,0]}}};");
  cek('rekap topik: data lama atau rusak tidak bikin galat', k === null && x === null, JSON.stringify([k, x]));
  const catat = await p.evaluate(() => {
    const U = KC.ui; U.store.log = {}; U.record(KC.generate('lim-akar', 1, 3), true); U.record(KC.generate('lim-akar', 1, 4), false);
    const hari = Object.values(U.store.log)[0];
    U.S.view = 'statistik'; U.render();
    const el = document.querySelector('#cad'); document.querySelector('[data-f="salin"]').click(); const teks = el.value;
    U.store.log = {}; el.value = teks; document.querySelector('[data-f="pulih"]').click(); const ya = document.querySelector('[data-f="ya"]'); if (ya) ya.click();
    return { dicatat: hari.t['lim-akar'], pulih: (Object.values(U.store.log)[0] || {}).t };
  });
  cek('rekap topik: tercatat dan ikut cadangan', String(catat.dicatat) === '2,1' && !!catat.pulih && String(catat.pulih['lim-akar']) === '2,1', JSON.stringify(catat));

  cek('tanpa galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
