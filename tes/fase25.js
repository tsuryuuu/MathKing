// Fase 25: tanggal UTS/UAS dan hasil Tes Penempatan tidak boleh hilang saat pengaturan berubah,
// ikut cadangan, dan dipilih yang terbaru saat dua tab bertabrakan.
const { chromium } = require('playwright');
const path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const JADWAL = { univ: { UTS: '2027-03-01', UAS: '2027-06-20' }, diskrit: { UTS: '2027-03-02' } };
const TES = { jenjang: 'sma', topik: 'sma11-barisan', soal: 9, waktu: 1800000000000 };

(async () => {
  const b = penggunaLama(await chromium.launch()), galat = [];
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  const simpanan = () => p.evaluate(() => JSON.parse(localStorage.getItem('kalkulus-tanpa-batas.v1')).prefs);
  const utuh = (pf) => JSON.stringify(pf.jadwal) === JSON.stringify(JADWAL) && JSON.stringify(pf.tes) === JSON.stringify(TES);

  // 1. pergantian mode, level, format, dan materi lewat jalur yang sama dengan tombol di layar
  await p.evaluate(([j, t]) => { const U = KC.ui; U.store.prefs.jadwal = j; U.store.prefs.tes = t; U.save(); }, [JADWAL, TES]);
  const langkah = [
    ['mode kuis', () => { KC.ui.startSession('kuis'); KC.ui.savePrefs(); }],
    ['mode maraton', () => { KC.ui.startSession('maraton'); KC.ui.savePrefs(); }],
    ['level 3', () => { KC.ui.S.level = 3; KC.ui.savePrefs(); }],
    ['format isian', () => { KC.ui.S.format = 'typed'; KC.ui.savePrefs(); }],
    ['buka materi', () => { KC.ui.S.scope = { type: 'topic', id: 'tur-pangkat' }; KC.ui.savePrefs(); }],
  ];
  for (const [nama, f] of langkah) {
    await p.evaluate(f);
    const pf = await simpanan();
    cek('jadwal dan tes utuh setelah ' + nama, utuh(pf), JSON.stringify(pf));
  }
  await p.click('#tabs a[data-view="materi"]');
  await p.evaluate(() => { const t = document.querySelector('[data-act="practice-topic"]'); if (t) t.click(); });
  cek('jadwal dan tes utuh setelah tombol latihan topik', utuh(await simpanan()));
  // 2. pemanasan (jembatan) menyimpan pengaturan lewat jalur pembungkus
  await p.evaluate(() => { KC.ui.S.scope = { type: 'topic', id: 'tur-rantai' }; KC.ui.savePrefs(); });
  cek('jadwal dan tes utuh setelah pindah materi lagi', utuh(await simpanan()));
  // 3. muat ulang
  await p.reload(); await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  cek('jadwal dan tes utuh setelah muat ulang', utuh(await simpanan()));

  // 4. cadangan dan pemulihan membawa tes
  await p.click('#tabs a[data-view="statistik"]');
  await p.waitForSelector('#cad');
  await p.click('[data-f="salin"]');
  const teks = await p.$eval('#cad', (e) => e.value);
  const data = JSON.parse(teks).data;
  cek('cadangan memuat hasil tes', JSON.stringify(data.tes) === JSON.stringify(TES), JSON.stringify(data.tes));
  cek('cadangan memuat jadwal ujian', JSON.stringify(data.jadwal) === JSON.stringify(JADWAL));
  await p.evaluate(() => { const U = KC.ui; delete U.store.prefs.tes; delete U.store.prefs.jadwal; U.save(); });
  await p.fill('#cad', teks);
  await p.click('[data-f="pulih"]'); await p.click('[data-f="ya"]');
  cek('pemulihan mengembalikan tes dan jadwal', utuh(await simpanan()), JSON.stringify(await simpanan()));
  // cadangan lama tanpa tes tidak menghapus tes yang ada
  await p.click('#tabs a[data-view="statistik"]'); await p.waitForSelector('#cad');
  const lama = JSON.parse(teks); delete lama.data.tes; delete lama.data.jadwal; delete lama.cek; // meniru cadangan format lama
  await p.fill('#cad', JSON.stringify(lama));
  await p.click('[data-f="pulih"]'); await p.click('[data-f="ya"]');
  cek('cadangan lama tanpa tes tidak menghapus yang ada', utuh(await simpanan()));
  // cadangan berisi tes rusak ditolak seluruhnya (pemeriksaan ketat), isi lama tidak disentuh
  await p.click('#tabs a[data-view="statistik"]'); await p.waitForSelector('#cad');
  const rusak = JSON.parse(teks); delete rusak.cek; rusak.data.tes = { jenjang: 'x<script>', topik: 5, soal: 'a', waktu: 'kemarin' };
  await p.fill('#cad', JSON.stringify(rusak));
  await p.click('[data-f="pulih"]');
  cek('cadangan dengan tes rusak ditolak, tombol ganti tidak ada', (await p.$('[data-f="ya"]')) === null);
  await p.click('[data-f="tutup"]');
  const sesudah = await simpanan();
  cek('tes rusak dalam cadangan tidak disimpan', JSON.stringify(sesudah.tes) === JSON.stringify(TES), JSON.stringify(sesudah.tes));

  // 5. dua tab: hasil tes yang lebih baru (waktu) menang, apa pun urutannya
  const menang = await p.evaluate(() => {
    const G = KC.gabung, a = { jenjang: 'sd', topik: 'sd3-pecahan', soal: 5, waktu: 100 }, c = { jenjang: 'smp', topik: 'smp7-pltv', soal: 6, waktu: 200 };
    const bentuk = (tes) => ({ prefs: tes ? { tes } : {} });
    return {
      kitaLama: G.tiga(bentuk(null), bentuk(a), bentuk(c)).prefs.tes.waktu,
      kitaBaru: G.tiga(bentuk(null), bentuk(c), bentuk(a)).prefs.tes.waktu,
      hanyaKita: G.tiga(bentuk(null), bentuk(a), bentuk(null)).prefs.tes.waktu,
      hanyaMereka: G.tiga(bentuk(null), bentuk(null), bentuk(c)).prefs.tes.waktu,
    };
  });
  cek('dua tab: hasil tes terbaru menang (kita lama)', menang.kitaLama === 200, JSON.stringify(menang));
  cek('dua tab: hasil tes terbaru menang (kita baru)', menang.kitaBaru === 200, JSON.stringify(menang));
  cek('dua tab: hasil tes satu sisi tetap ada', menang.hanyaKita === 100 && menang.hanyaMereka === 200, JSON.stringify(menang));

  cek('tidak ada galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? 'ADA YANG GAGAL: ' + gagal : 'SEMUA LULUS');
  process.exit(gagal ? 1 : 0);
})();
