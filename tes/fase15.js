// Fase 15 (v51): pembahasan limit ditutup dengan hasilnya, dan teks "Idenya/Caranya" cocok dengan jenis soalnya.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };

// [topik, pola soal, kata yang wajib ada di Idenya/Caranya]
const PENGANTAR = [
  ['smp8-pythagoras', /sudut (keliling|pusat)|\\angle|busur|juring/i, /sudut|busur|juring/i],
  ['smp8-statpeluang', /Jangkauan|Kuartil|Median/, /urutkan|sebaran/i],
  ['sma10-statkel', /Varians|Simpangan baku/, /rata-rata/i],
  ['sma10-fungsi', /Domain|Daerah hasil/, /masukan|daerah asal|penyebut/i],
  ['sma10-real', /irasional|menunjukkan sifat|bilangan bulat yang terletak/i, /irasional|sifat|akar/i],
  ['sma11-barisan', /aritmetika|disisipkan/i, /beda|selisih/i],
  ['sma11-logika', /Ingkaran|Konvers|Invers|Kontraposisi|tabel kebenaran/i, /nilai kebenaran|implikasi/i],
  ['sma11-kalkulus', /\\lim/, /limit/i],
  ['sma12-kalkulus', /\\lim/, /limit/i],
  ['sma12-bayes', /Tipe I|sampel|signifikansi/i, /hipotesis|populasi/i],
  ['sma12-inferensial', /H_0|Hasil uji|nilai kritis/, /hipotesis/i],
  ['olD-rekurensi', /graf|turnamen|berderajat/i, /derajat|sisi|pertandingan/i],
];

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/app.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);

  const lim = await p.evaluate(() => {
    const rapi = (s) => String(s).replace(/\\left|\\right|\\[,;!: ]|[\s$]/g, '').replace(/[.]+$/, '');
    let n = 0; const buruk = [], dobel = [];
    for (const id in KC.topicById) if (/^lim-/.test(id)) for (let l = 1; l <= 3; l++) for (let s = 1; s <= 40; s++) {
      let q; try { q = KC.generate(id, l, s); } catch (e) { continue; }
      const o = q.options.find((x) => x.ok); if (o.tex == null) continue; n++;
      const a = rapi(o.tex), disebut = (o.why.match(/\$[^$]+\$/g) || []).map(rapi).some((m) => m === a || ['=', '\\to', '\\approx'].some((t) => m.endsWith(t + a)));
      if (!disebut) buruk.push(q.code + ' :: …' + o.why.slice(-50));
      if ((o.why.match(/Jadi hasilnya/g) || []).length > 1) dobel.push(q.code);
    }
    return { n, buruk: buruk.length, contoh: buruk.slice(0, 3), dobel: dobel.length };
  });
  cek('pembahasan jawaban benar pada soal limit menyebut hasil akhirnya', lim.n > 500 && lim.buruk === 0, lim.buruk + '/' + lim.n + ' ' + lim.contoh.join(' | '));
  cek('kalimat penutup tidak dobel', lim.dobel === 0, String(lim.dobel));

  for (const [id, pola, wajib] of PENGANTAR) {
    const r = await p.evaluate(([id, pola, wajib]) => {
      const P = new RegExp(pola[0], pola[1]), W = new RegExp(wajib[0], wajib[1]); let n = 0, buruk = '';
      for (let l = 1; l <= 3; l++) for (let s = 1; s <= 60; s++) {
        let q; try { q = KC.generate(id, l, s); } catch (e) { continue; }
        if (!P.test(q.stem)) continue; n++;
        const awal = q.steps.slice(0, 2).join(' ');
        if (!buruk && !W.test(awal)) buruk = q.code + ' :: ' + awal.slice(0, 80);
      }
      return { n, buruk };
    }, [id, [pola.source, pola.flags], [wajib.source, wajib.flags]]);
    cek('pengantar cocok: ' + id, r.n > 0 && !r.buruk, r.n + ' soal ' + r.buruk);
  }
  cek('tanpa galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
