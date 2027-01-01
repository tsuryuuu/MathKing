// Fase 22: kesiapan UTS/UAS, rangkuman per pertemuan, kartu Diskrit, cadangan riwayat nilai.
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
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);

  // tabel kebenaran untuk semua kartu logika
  const logika = await p.evaluate(() => {
    const salah = [], D = KC.ui.KARTU_DK; let n = 0;
    for (const k of D) {
      const c = k[9]; if (!c) continue; n++;
      const f = (e) => new Function('p', 'q', 'r', 'return !!(' + e + ')');
      for (let i = 0; i < 8; i++) {
        const v = [!!(i & 4), !!(i & 2), !!(i & 1)];
        const ok = c[1] === '=' ? f(c[0])(...v) === f(c[2])(...v) : !c.slice(0, -1).every((e) => f(e)(...v)) || f(c[c.length - 1])(...v);
        if (!ok) { salah.push(k[0]); break; }
      }
    }
    const tex = D.flatMap((k) => [k[4]].concat(k[7])).filter((t) => { try { katex.renderToString(t, { throwOnError: true, strict: 'ignore' }); return false; } catch (e) { return true; } });
    return { salah, n, tex, unik: new Set(D.map((k) => k[0])).size === D.length, isi: D.every((k) => k.slice(0, 9).every((x) => x && x.length)) };
  });
  cek('kartu logika lolos tabel kebenaran (' + logika.n + ' kartu)', logika.n >= 15 && !logika.salah.length, logika.salah.join());
  cek('kartu Diskrit lengkap, unik, dan rumusnya bisa dirender', logika.unik && logika.isi && !logika.tex.length, logika.tex.join(' | '));

  await p.evaluate(() => { const U = KC.ui; U.syncTrack('dk-proposisi'); U.S.scope = { type: 'all' }; U.S.view = 'materi'; U.S.silBuka = true; U.render(); });
  await p.waitForSelector('#view .siap');
  const awal = await p.evaluate(() => [...document.querySelectorAll('#view .siap .siap-angka')].map((x) => x.textContent));
  cek('tanpa latihan: UTS dan UAS 0%', awal.join() === '0%,0%', awal.join());

  const hitung = await p.evaluate(() => {
    const U = KC.ui, s = U.store; s.akhir = { 'dk-proposisi': '11111', 'dk-gerbang': '11', 'dk-ekuivalen': 'rusak', 'dk-kuantor': '' };
    const mk = U.silabus.SILABUS.diskrit, r = U.siap.ringkas(mk, mk.pertemuan[7]);
    const out = { penuh: U.siap.nilai('dk-proposisi'), dua: U.siap.nilai('dk-gerbang'), rusak: U.siap.nilai('dk-ekuivalen'), nul: U.siap.nilai('dk-kuantor'), p1: U.siap.persenPertemuan(mk.pertemuan[0]), persen: r.persen, lemah: r.lemah };
    U.render(); return out;
  });
  cek('nilai materi: 5 benar penuh, 2 benar baru 40%, data rusak 0', hitung.penuh === 1 && hitung.dua === 0.4 && hitung.rusak === 0 && hitung.nul === 0, JSON.stringify(hitung));
  cek('persen pertemuan dan UTS dihitung, materi kuat tidak masuk daftar lemah', hitung.p1 === 70 && hitung.persen === 10 && hitung.lemah.length === 5 && !hitung.lemah.includes('dk-proposisi'), JSON.stringify(hitung));

  await p.click('#view .sil-rk[data-rk="0"] > summary');
  await p.waitForSelector('#view .sil-rk[data-rk="0"] .rk-rumus .katex');
  const rk = await p.evaluate(() => ({ h4: document.querySelectorAll('#view .sil-rk[data-rk="0"] h4').length, jebak: document.querySelectorAll('#view .sil-rk[data-rk="0"] .rk-jebak').length, lebar: document.documentElement.scrollWidth }));
  cek('rangkuman pertemuan memuat rumus dan jebakan', rk.h4 === 2 && rk.jebak >= 2, JSON.stringify(rk));
  cek('tidak melebar di 375px', rk.lebar <= 375, String(rk.lebar));
  await p.screenshot({ path: '/tmp/siap.png' });

  await p.click('#view .siap-blok .btn.primary');
  await p.waitForFunction(() => KC.ui.S.view === 'latihan' && KC.ui.S.cur && KC.ui.S.session && KC.ui.S.session.type === 'ulas');
  const latih = await p.evaluate(() => ({ ids: KC.ui.S.session.ids, n: KC.ui.S.session.n }));
  cek('tombol latih memulai sesi dari materi terlemah', latih.ids.length === 5 && latih.n === 15 && !latih.ids.includes('dk-proposisi'), JSON.stringify(latih));
  await p.evaluate(() => { const U = KC.ui; document.querySelector('[data-u="keluar"]').click(); });
  await p.waitForSelector('#cad', { state: 'attached' });
  await p.evaluate(() => { const U = KC.ui; U.syncTrack('dk-proposisi'); U.S.scope = { type: 'all' }; document.querySelector('#tabs a[data-view="materi"]').click(); });
  await p.waitForSelector('#view .siap');
  await p.click('#view [data-siap="hafal"][data-v="UTS"]');
  await p.waitForSelector('#view .hf');
  const dek = await p.evaluate(() => ({ view: KC.ui.S.view, chip: (document.querySelector('#view .hf-ctrl .chip') || {}).textContent, total: KC.ui.hafal.H.totalAll, luar: KC.ui.hafal.H.queue.filter((c) => !KC.ui.siap.ringkas(KC.ui.silabus.SILABUS.diskrit, KC.ui.silabus.SILABUS.diskrit.pertemuan[7]).ids.includes(c.topik)).length }));
  cek('dek UTS berisi rumus cakupan UTS saja', dek.view === 'hafalan' && /UTS/.test(dek.chip || '') && dek.total > 20 && dek.luar === 0, JSON.stringify(dek));

  await p.click('#view [data-h="scope"][data-v="paket"]');
  await p.selectOption('#hfPick', 'diskrit');
  await p.click('#view [data-h="flip"]');
  await p.click('#view [data-h="yes"]');
  const kartu = await p.evaluate(() => ({ n: KC.ui.hafal.special('diskrit').length, semua: KC.ui.hafal.special('semua').some((c) => c.id.startsWith('dk_')), simpan: Object.keys(KC.ui.store.cards).filter((k) => k.startsWith('dk_')).length }));
  cek('paket Diskrit bisa dihafal dan jadwalnya tersimpan', kartu.n >= 30 && !kartu.semua && kartu.simpan === 1, JSON.stringify(kartu));

  await p.evaluate(() => { KC.ui.store.ujian = { 1000: { b: 'x', j: 'UTS', n: 10, ok: 7, t: 5 } }; KC.ui.S.view = 'statistik'; KC.ui.render(); });
  await p.waitForSelector('#cad', { state: 'attached' });
  const cad = await p.evaluate(() => {
    const el = document.querySelector('#cad'); KC.ui.salinCadangan(); const teks = el.value;
    const ada = !!(JSON.parse(teks).data.ujian || {})[1000];
    return { teks, ada };
  });
  cek('cadangan memuat riwayat nilai ujian', cad.ada);
  await p.evaluate((t) => { KC.ui.store.ujian = {}; document.querySelector('#cad').value = t; }, cad.teks);
  await p.click('#view [data-f="pulih"]'); await p.click('#view [data-f="ya"]');
  const pulih = await p.evaluate(() => (KC.ui.store.ujian[1000] || {}).ok);
  cek('memulihkan cadangan mengembalikan riwayat nilai ujian', pulih === 7, String(pulih));
  cek('tidak ada galat halaman', !galat.length, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS');
  process.exit(gagal ? 1 : 0);
})();
