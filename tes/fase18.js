// Fase 18 (v51): geser titik di kurva, sesi "Latih semua", Buku Salah menunjukkan letak keliru.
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
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur); await p.evaluate(() => KC.muatSemua());
  const lebar = () => p.evaluate(() => document.documentElement.scrollWidth);

  // ---- jejak kurva: semua titik ada di kurva, gradien di titik awal = kunci
  const j = await p.evaluate(() => {
    const buruk = []; let n = 0;
    for (let l = 1; l <= 3; l++) for (let s = 1; s <= 60; s++) {
      const q = KC.generate('tur-implisit', l, s), P = q.plot, pt = P.points[0], r = KC.ui.geser.jejak(P.implisit, pt.x, pt.y, P); n++;
      const skala = Math.max(1, Math.abs(P.implisit(0, 0)));
      if (r.titik.length < 20) buruk.push(q.code + ' jejak pendek ' + r.titik.length);
      if (r.titik.some(([x, y]) => Math.abs(P.implisit(x, y)) > 1e-3 * skala)) buruk.push(q.code + ' keluar kurva');
      const a = r.titik[r.awal]; if (a[0] !== pt.x || a[1] !== pt.y) buruk.push(q.code + ' awal salah');
    }
    return { n, buruk };
  });
  cek('jejak implisit menempel di kurva (' + j.n + ' soal)', j.buruk.length === 0, j.buruk.length + 'x ' + j.buruk.slice(0, 4).join(' ; '));

  for (const [id, l] of [['tur-implisit', 1], ['tur-implisit', 2], ['tur-parametrik', 2]]) {
    await p.evaluate(([id, l]) => { KC.ui.newProblem(KC.generate(id, l, 7).code); KC.ui.render(); }, [id, l]);
    await p.click('#view [data-act="giveup"]', { timeout: 5000 });
    const baca = () => p.evaluate(() => ({ teks: (document.querySelector('#view .geser output') || {}).textContent || '', cx: (document.querySelector('#view .gs-titik') || { getAttribute: () => null }).getAttribute('cx'), kunci: KC.ui.S.cur.options.find((o) => o.ok).v }));
    const awal = await baca();
    await p.evaluate(() => { const el = document.querySelector('#view .geser input'); el.value = Number(el.min) + (el.max - el.min) * 0.13; el.dispatchEvent(new Event('input', { bubbles: true })); });
    const geser = await baca(), angka = Number(((/gradien ≈ (−?[\d,]+)/.exec(awal.teks) || [])[1] || 'x').replace('−', '-').replace(',', '.'));
    cek(id + ' L' + l + ': slider menggeser titik, gradien awal = kunci', Math.abs(angka - awal.kunci) < 0.002 && geser.cx !== awal.cx && geser.teks !== awal.teks && (await lebar()) <= 375, JSON.stringify([awal, geser]));
  }

  // ---- Buku Salah menyimpan soal dan penjelasan pilihan yang dipilih
  await p.evaluate(() => { const U = KC.ui; U.store.salah = {}; U.startSession('latihan'); U.S.format = 'mc'; U.newProblem(KC.generate('lim-akar', 1, 5).code); U.render(); });
  const pilih = await p.evaluate(() => { const o = KC.ui.S.cur.options.find((x) => !x.ok); return { huruf: o.letter, why: o.why }; });
  await p.click('#view .opt[data-letter="' + pilih.huruf + '"], #view .opt:nth-child(' + ('ABCD'.indexOf(pilih.huruf) + 1) + ')');
  await p.click('#view [data-act="check"]');
  const bs = await p.evaluate(() => { const U = KC.ui, e = U.store.salah['lim-akar|1']; U.S.view = 'belajar'; U.S.belajar = 'salah'; U.render(); const k = document.querySelector('#view .bs-keliru p'); return { k: e.k, s: !!e.s, tampil: k ? k.textContent : '', soal: !!document.querySelector('#view .bs-soal') }; });
  cek('Buku Salah: soal dan letak keliru tersimpan dan tampil', bs.k === pilih.why && bs.s && bs.soal && bs.tampil.length > 10 && (await lebar()) <= 375, JSON.stringify([bs, pilih]));
  const jahat = await p.evaluate(() => {
    const U = KC.ui; U.store.salah = { 'lim-akar|1': { t: 'lim-akar', l: 1, salah: 1, benar: 0, waktu: 1, s: '<img src=x onerror=window.kena=1>', k: 42 } }; U.render();
    const r = { img: document.querySelectorAll('#view .bs img').length, keliru: document.querySelectorAll('#view .bs-keliru').length }; U.store.salah = {}; return r;
  });
  cek('Buku Salah: teks dari cadangan tidak dijalankan sebagai HTML', jahat.img === 0 && jahat.keliru === 0, JSON.stringify(jahat));

  // ---- sesi Latih semua
  await p.evaluate(() => { const U = KC.ui; U.store.log = { [U.dayKey()]: { n: 8, c: 2, g: {}, t: { 'lim-akar': [4, 1], 'tur-pangkat': [4, 1] } } }; U.startSession('latihan'); U.S.scope = { type: 'topic', id: 'lim-e' }; U.S.view = 'statistik'; U.render(); });
  await p.click('#view .rk-semua');
  const urut = [];
  for (let i = 0; i < 6; i++) {
    await p.waitForFunction(() => KC.ui.S.cur && !KC.ui.S.checked);
    urut.push(await p.evaluate(() => KC.ui.S.cur.topic));
    if (i === 0) cek('Latih semua: banner progres tampil', /soal 1 dari 6/.test(await p.textContent('#view .ulas')) && (await lebar()) <= 375);
    await p.click('#view [data-act="giveup"]'); await p.click('#view [data-act="next"]');
  }
  cek('Latih semua: topik bergiliran, 3 soal per topik', urut.filter((x) => x === 'lim-akar').length === 3 && urut.filter((x) => x === 'tur-pangkat').length === 3, urut.join(','));
  const akhir = await p.evaluate(() => ({ teks: document.querySelector('#view').textContent, lingkup: KC.ui.S.scope.id }));
  cek('Latih semua: ringkasan muncul dan lingkup latihan kembali', /Sesi selesai/.test(akhir.teks) && /0 \/ 6/.test(akhir.teks) && akhir.lingkup === 'lim-e', JSON.stringify(akhir.lingkup));
  await p.click('#view [data-u="mulai"]'); await p.waitForFunction(() => KC.ui.S.cur);
  await p.click('#view .ulas [data-u="keluar"]');
  const keluar = await p.evaluate(() => ({ v: KC.ui.S.view, t: KC.ui.S.session.type, s: KC.ui.S.scope.id }));
  cek('Latih semua: tombol Selesai keluar dengan bersih', keluar.v === 'statistik' && keluar.t === 'latihan' && keluar.s === 'lim-e', JSON.stringify(keluar));

  cek('tanpa galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
