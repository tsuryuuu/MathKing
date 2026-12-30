// Fase 14 (v51): label verifikasi jujur. Soal konsep tidak boleh mengaku dihitung ulang oleh mesin.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const URL_APP = 'file://' + path.resolve(__dirname, '../dist/index.html');
const berkas = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? berkas(path.join(dir, e.name)) : [path.join(dir, e.name)]));

(async () => {
  // verify() yang langsung menjawab ok tanpa menghitung apa pun wajib menandai diri sebagai soal konsep
  const polos = berkas(path.resolve(__dirname, '../src/js')).flatMap((f) => (fs.readFileSync(f, 'utf8').match(/verify: \(\) => \(\{ ok: true[^\n]{0,60}/g) || []).filter((m) => !m.includes('konsep: true')).map((m) => path.basename(f)));
  cek('tidak ada verify() kosong yang mengaku memverifikasi', polos.length === 0, polos.join(', '));

  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/app.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);

  const r = await p.evaluate(() => {
    const dasar = { stem: 's', intuition: 'i', steps: ['a', 'b'], hints: ['a', 'b'], ok: { text: 'x', why: 'w' }, bad: ['p', 'q', 'r'].map((t) => ({ text: t, why: 'w' })) };
    const sd = (check) => KC.SD.mc(new KC.RNG(1), Object.assign({}, dasar, { check })).verify();
    let konsep = 0, hitung = 0; const bohong = [];
    for (const id in KC.topicById) for (let l = 1; l <= 3; l++) for (let s = 1; s <= 6; s++) {
      let v; try { v = KC.generate(id, l, s).verified; } catch (e) { continue; }
      if (!v.konsep) { hitung++; if (!v.detail) bohong.push(id + ': tanpa keterangan'); continue; }
      konsep++; if (/dicek mesin|dicek ulang|dihitung ulang/i.test(v.detail || '')) bohong.push(id + ': ' + v.detail);
    }
    const galat = [];
    for (let s = 1; s <= 150; s++) { const q = KC.generate('der-galat', 2, s), m = q.stem.match(/\{n\}\$ dihampiri.*frac1\{(\d+)\}/); if (m && q.typed.value !== Number(m[1])) galat.push(q.code + ' kunci ' + q.typed.value + ' seharusnya ' + m[1]); }
    return { galat: galat.slice(0, 3), kosong: sd(() => true), nyata: sd(() => 1 + 1 === 2), konsep, hitung, bohong: [...new Set(bohong)].slice(0, 8) };
  });
  cek('check() yang selalu benar dianggap soal konsep', r.kosong.ok && r.kosong.konsep === true, JSON.stringify(r.kosong));
  cek('check() yang menghitung tetap dianggap terverifikasi', r.nyata.ok && !r.nyata.konsep, JSON.stringify(r.nyata));
  cek('ada soal konsep, dan sebagian besar tetap dicek mesin', r.konsep > 0 && r.hitung > r.konsep * 5, r.konsep + ' konsep, ' + r.hitung + ' hitung');
  cek('keterangan tiap soal sesuai jenisnya', r.bohong.length === 0, r.bohong.join(' | '));

  cek('galat deret 1/n: kunci sama dengan pembahasan (N = T)', r.galat.length === 0, r.galat.join(' | '));

  const mati = await p.evaluate(() => { let ada = 0; for (let s = 1; s <= 80; s++) if (KC.generate('apl-permukaan', 1, s).options.some((o) => !o.ok && /Salah mengintegralkan/.test(o.why))) ada++; return ada; });
  cek('pengecoh "salah mengintegralkan" di luas permukaan benar-benar muncul', mati > 20, mati + ' dari 80');

  // tampilan: judul panel mengikuti jenis soal
  // tiap jenis soal dibuka di halaman baru supaya sisa soal sebelumnya tidak ikut campur
  const label = async (mau) => {
    await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
    const code = await p.evaluate((mau) => {
      for (const t of Object.values(KC.topicById)) for (let l = 1; l <= 3; l++) for (let s = 1; s <= 20; s++) {
        let q; try { q = KC.generate(t.id, l, s); } catch (e) { continue; }
        if (!!q.verified.konsep === mau && t.id.startsWith(mau ? 'pd-dasar' : 'tur-')) return q.code;
      }
      throw new Error('contoh soal tidak ketemu');
    }, mau);
    await p.evaluate((code) => KC.ui.newProblem(code), code);
    await p.click('#view [data-act="giveup"]', { timeout: 5000 });
    const d = p.locator('#view details.verify');
    return (await d.locator('summary').textContent()) + ' || ' + (await d.textContent());
  };
  const k = await label(true), h = await label(false);
  cek('panel soal konsep tidak mengaku memverifikasi', /Soal konsep/.test(k) && !/memverifikasi/.test(k), k.slice(0, 160));
  cek('panel soal hitungan tetap "Mesin sudah memverifikasi"', /Mesin sudah memverifikasi/.test(h), h.slice(0, 160));
  // akar kompleks: tidak boleh ada dua pilihan yang tulisannya setara ("1i" tampil sama dengan "i")
  const kembar = await p.evaluate(() => {
    const buruk = [];
    for (let l = 1; l <= 3; l++) for (let s = 1; s <= 200; s++) {
      const q = KC.generate('olE-kompleks', l, s); if (!q.options || q.options.some((o) => o.tex === undefined)) continue;
      const t = q.options.map((o) => String(o.tex).replace(/(^|[^\d])1i/g, '$1i').replace(/\s+/g, ''));
      if (new Set(t).size !== t.length) buruk.push(q.code + ' ' + t.join(' | '));
    }
    return buruk;
  });
  cek('akar kompleks: tidak ada pilihan kembar', kembar.length === 0, kembar.length + 'x ' + kembar[0]);
  cek('tanpa galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
