// Fase 26: ekspor/impor cadangan .json (pratinjau, konfirmasi, pemeriksaan ketat) dan teks lisensi komponen.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { penggunaLama } = require('./awal');
let gagal = 0;
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
const JADWAL = { univ: { UTS: '2027-03-01', UAS: '2027-06-20' }, diskrit: { UTS: '2027-03-02' } };
const TES = { jenjang: 'sma', topik: 'sma11-barisan', soal: 9, waktu: 1800000000000 };
const berkas = (teks, nama = 'cadangan.json') => ({ name: nama, mimeType: 'application/json', buffer: Buffer.from(teks) });

(async () => {
  // lisensi di repo dan hasil rakitan
  const akar = path.resolve(__dirname, '..');
  const lis = fs.readFileSync(path.join(akar, 'dist/lisensi/KaTeX.txt'), 'utf8');
  cek('dist memuat lisensi MIT KaTeX', /The MIT License/.test(lis) && /Khan Academy/.test(lis));
  cek('dist memuat lisensi OFL font KaTeX', /SIL OPEN FONT LICENSE Version 1\.1/.test(lis) && /American Mathematical/.test(lis));
  cek('kepala lisensi ada di berkas vendor', /^\/\*! KaTeX v0\.16\.11, MIT License/.test(fs.readFileSync(path.join(akar, 'src/vendor/001_katex.js'), 'utf8')));
  cek('font lokal membawa lisensi OFL di dist', fs.existsSync(path.join(akar, 'dist/fonts/LICENSE.txt')));

  const b = penggunaLama(await chromium.launch()), galat = [];
  const konteks = await b.newContext({ viewport: { width: 375, height: 667 }, acceptDownloads: true });
  const p = await konteks.newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
  const simpanan = () => p.evaluate(() => localStorage.getItem('kalkulus-tanpa-batas.v1'));
  const kePengaturan = async () => { await p.click('#tabs a[data-view="statistik"]'); await p.waitForSelector('#cadFile', { state: 'attached' }); };

  // 0. lisensi tampil di aplikasi
  await p.click('[data-f="lisensi"]');
  const lisTeks = await p.$eval('.dlg-lisensi', (e) => e.textContent);
  cek('dialog lisensi memuat KaTeX MIT, OFL, dan font lokal', /Khan Academy/.test(lisTeks) && /SIL OPEN FONT LICENSE/.test(lisTeks) && /Inter Project/.test(lisTeks) && /Apache License/.test(lisTeks));
  await p.keyboard.press('Escape');
  cek('Esc menutup dialog lisensi', (await p.$('#dlg')) === null);

  // data contoh
  await p.evaluate(([j, t]) => {
    const U = KC.ui, s = U.store;
    s.total = { n: 120, c: 90 }; s.topics = { 'sma11-barisan': { n: 30, c: 25, lv: 2, run: 1 }, 'tur-pangkat': { n: 20, c: 12, lv: 1, run: 0 } };
    s.days = { '2027-01-01': 40, '2027-01-02': 80 }; s.best = { streak: 7, marathon: 12 };
    s.prefs.jadwal = j; s.prefs.tes = t; U.save();
  }, [JADWAL, TES]);
  await kePengaturan();

  // 1. ekspor .json
  const [unduhan] = await Promise.all([p.waitForEvent('download'), p.click('[data-f="unduh"]')]);
  const nama = unduhan.suggestedFilename();
  cek('nama berkas unduhan berisi tanggal', /^mathking-cadangan-\d{4}-\d{2}-\d{2}_\d{6}\.json$/.test(nama), nama);
  const teksBerkas = fs.readFileSync(await unduhan.path(), 'utf8');
  const asli = JSON.parse(teksBerkas);
  cek('berkas unduhan utuh: app, versi, sidik, data', asli.app === 'kalkulus-tanpa-batas' && asli.versi === 1 && typeof asli.cek === 'string' && asli.data.total.n === 120 && JSON.stringify(asli.data.jadwal) === JSON.stringify(JADWAL) && JSON.stringify(asli.data.tes) === JSON.stringify(TES));
  cek('mengunduh mencatat cadangan terakhir', await p.evaluate(() => KC.ui.store.cadang && KC.ui.store.cadang.n === 120));

  // ganti isi perangkat, lalu impor berkas tadi
  const geser = () => p.evaluate(() => { const s = KC.ui.store; s.total = { n: 5, c: 1 }; s.topics = {}; s.days = {}; s.prefs.jadwal = { univ: { UTS: '2027-09-09' } }; s.prefs.tes = null; KC.ui.save(); });
  await geser(); await kePengaturan();
  const sebelum = await simpanan();

  // 2. pratinjau dan konfirmasi
  await p.setInputFiles('#cadFile', berkas(teksBerkas, nama));
  await p.waitForSelector('#dlg .dlg-tabel');
  const tabel = await p.$eval('.dlg-tabel', (e) => e.innerText);
  cek('pratinjau menampilkan jumlah soal sekarang dan di berkas', /Soal dikerjakan\s+5\s+120/.test(tabel), tabel);
  cek('pratinjau menampilkan jadwal ujian dari berkas', /Kalkulus UTS: 1 Mar 2027/.test(tabel) && /Matematika Diskrit UTS: 2 Mar 2027/.test(tabel) && /Kalkulus UTS: 9 Sep 2027/.test(tabel), tabel);
  cek('pratinjau menampilkan hasil tes penempatan', /SMA, /.test(tabel), tabel);
  cek('fokus awal ke Batal', await p.evaluate(() => document.activeElement.dataset.f === 'batal'));
  cek('belum ada yang berubah sebelum konfirmasi', (await simpanan()) === sebelum);
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  cek('fokus terkunci di dalam dialog', await p.evaluate(() => !!document.activeElement.closest('#dlg')));
  await p.click('[data-f="batal"]');
  cek('Batal menutup dialog tanpa mengubah data', (await p.$('#dlg')) === null && (await simpanan()) === sebelum);
  await p.setInputFiles('#cadFile', berkas(teksBerkas, nama)); await p.waitForSelector('#dlg');
  await p.keyboard.press('Escape');
  cek('Esc menutup dialog tanpa mengubah data', (await p.$('#dlg')) === null && (await simpanan()) === sebelum);
  await p.setInputFiles('#cadFile', berkas(teksBerkas, nama)); await p.waitForSelector('#dlg');
  await p.click('[data-f="ya"]');
  const sesudah = await p.evaluate(() => { const s = KC.ui.store; return { n: s.total.n, j: s.prefs.jadwal, t: s.prefs.tes, h: Object.keys(s.days).length }; });
  cek('konfirmasi mengganti data dari berkas', sesudah.n === 120 && sesudah.h === 2 && JSON.stringify(sesudah.j) === JSON.stringify(JADWAL) && JSON.stringify(sesudah.t) === JSON.stringify(TES), JSON.stringify(sesudah));

  // 3. berkas yang lebih lama diberi peringatan
  await p.evaluate(() => { KC.ui.store.total = { n: 500, c: 300 }; KC.ui.save(); }); await kePengaturan();
  await p.setInputFiles('#cadFile', berkas(teksBerkas, nama)); await p.waitForSelector('#dlg .dlg-peringatan');
  cek('berkas lebih lama diberi peringatan progres turun', /lebih lama.*500.*120/.test(await p.$eval('.dlg-peringatan', (e) => e.textContent)));
  await p.click('[data-f="batal"]');

  // 4. cadangan format lama (tanpa sidik) diterima dengan catatan
  const lama = JSON.parse(teksBerkas); delete lama.cek;
  await p.setInputFiles('#cadFile', berkas(JSON.stringify(lama))); await p.waitForSelector('#dlg .dlg-tabel');
  cek('tanpa sidik: diterima dengan catatan', /tanpa sidik pemeriksa/.test(await p.$eval('.dlg-peringatan', (e) => e.textContent)));
  await p.click('[data-f="batal"]');

  // 5. jalur tempel teks memakai pratinjau yang sama
  await kePengaturan();
  await p.fill('#cad', teksBerkas); await p.click('[data-f="pulih"]');
  cek('tempel teks juga lewat pratinjau', (await p.$('#dlg .dlg-tabel')) !== null);
  await p.click('[data-f="batal"]');

  // 6. pemeriksaan ketat: semua yang rusak ditolak, data tidak berubah
  const varian = (f, { sidik = false } = {}) => { const x = JSON.parse(teksBerkas); f(x); if (!sidik) delete x.cek; return JSON.stringify(x); };
  const tolak = [
    ['JSON terpotong', teksBerkas.slice(0, Math.floor(teksBerkas.length / 2)), /bukan JSON/],
    ['bukan cadangan MathKing', '{"hello":1}', /bukan cadangan/],
    ['versi lebih baru', varian((x) => { x.versi = 2; }), /lebih baru/],
    ['sidik tidak cocok (angka diubah)', varian((x) => { x.data.total.n = 999; }, { sidik: true }), /Sidik/],
    ['jumlah negatif', varian((x) => { x.data.total.n = -4; }), /total/],
    ['jumlah pecahan', varian((x) => { x.data.topics['tur-pangkat'].n = 2.5; }), /topics/],
    ['jumlah bukan angka', varian((x) => { x.data.total.c = '9'; }), /total/],
    ['topik tanpa isi', varian((x) => { x.data.topics['tur-pangkat'] = 7; }), /topics/],
    ['bagian topics hilang', varian((x) => { delete x.data.topics; }), /topics/],
    ['bagian days berupa array', varian((x) => { x.data.days = []; }), /days/],
    ['tanggal hari tidak nyata', varian((x) => { x.data.days = { '2027-02-30': 3 }; }), /days/],
    ['tanggal jadwal tidak nyata', varian((x) => { x.data.jadwal.univ.UTS = '2027-13-01'; }), /jadwal/],
    ['level di luar 1-3', varian((x) => { x.data.topics['tur-pangkat'].lv = 9; }), /level/],
    ['target tidak dikenal', varian((x) => { x.data.target = 7; }), /target/],
    ['riwayat ujian tidak sah', varian((x) => { x.data.ujian = { 1000: { b: 'x', j: 'y', n: 3, ok: 9 } }; }), /ujian/],
    ['kunci terlarang __proto__', JSON.stringify(JSON.parse(varian((x) => {})) ).replace('"topics":{', '"topics":{"__proto__":{"n":1,"c":1},'), /terlarang/],
    ['ukuran melebihi 3 MB', 'x'.repeat(3 * 1024 * 1024 + 2), /3 MB/],
  ];
  for (const [nama, isi, pola] of tolak) {
    await kePengaturan();
    await p.setInputFiles('#cadFile', berkas(isi)); await p.waitForSelector('#dlg');
    const pesan = await p.$eval('#dlg', (e) => e.innerText), adaYa = (await p.$('#dlg [data-f="ya"]')) !== null;
    const utuh = (await simpanan()) === (await simpanan()) && await p.evaluate(() => KC.ui.store.total.n === 500);
    cek('ditolak: ' + nama, !adaYa && pola.test(pesan) && /tidak diubah/.test(pesan) && utuh, pesan.replace(/\s+/g, ' ').slice(0, 160));
    await p.click('[data-f="tutup"]');
  }
  // hitungan benar melebihi dikerjakan: bisa diperbaiki tanpa tebakan, jadi diterima dengan catatan
  await kePengaturan();
  await p.setInputFiles('#cadFile', berkas(varian((x) => { x.data.topics['tur-pangkat'].c = 99; })));
  await p.waitForSelector('#dlg .dlg-tabel');
  cek('benar > dikerjakan: diterima dengan catatan', /disamakan/.test(await p.$eval('.dlg-peringatan', (e) => e.textContent)));
  await p.click('[data-f="ya"]');
  cek('benar > dikerjakan: disamakan saat disimpan', await p.evaluate(() => { const t = KC.ui.store.topics['tur-pangkat']; return t.c === t.n; }));

  // 7. bug lama: catatan salah dengan topik tak dikenal tidak boleh membuat pemulihan separuh jalan
  await kePengaturan();
  const asing = varian((x) => { x.data.salah = { 'hantu|1': { t: 'topik-hantu', l: 1, salah: 1, b: 'soal', s: 'a', k: 'b' } }; });
  await p.setInputFiles('#cadFile', berkas(asing)); await p.waitForSelector('#dlg .dlg-tabel');
  cek('topik tak dikenal pada catatan salah dilewati dengan catatan', /dilewati/.test(await p.$eval('.dlg-peringatan', (e) => e.textContent)));
  await p.click('[data-f="ya"]');
  cek('pemulihan selesai utuh, catatan asing tidak tersimpan', await p.evaluate(() => KC.ui.store.total.n === 120 && !Object.keys(KC.ui.store.salah).some((k) => /hantu/.test(k))));

  // 8. semua-atau-tidak-sama-sekali: kegagalan di tengah menerapkan mengembalikan isi lama
  const hasil = await p.evaluate(() => {
    const s = KC.ui.store, foto = JSON.stringify(s), bahaya = { topics: {}, total: { n: 1, c: 1 }, best: { streak: 0, marathon: 0 }, days: {}, cards: {}, log: {}, akhir: {}, capai: {} };
    Object.defineProperty(bahaya, 'ujian', { get() { throw new Error('rusak di tengah'); } });
    const ok = KC.ui.cad.terapkan(bahaya);
    return { ok, sama: JSON.stringify(s) === foto };
  });
  cek('penerapan yang gagal mengembalikan isi lama dan melapor gagal', hasil.ok === false && hasil.sama, JSON.stringify(hasil));

  // 9. jadwal kosong di berkas tidak menghapus jadwal yang ada
  await p.evaluate(([j]) => { KC.ui.store.prefs.jadwal = j; KC.ui.save(); }, [JADWAL]); await kePengaturan();
  await p.setInputFiles('#cadFile', berkas(varian((x) => { x.data.jadwal = {}; })));
  await p.waitForSelector('#dlg .dlg-tabel');
  cek('pratinjau: jadwal kosong di berkas = yang sekarang dipertahankan', /dipertahankan/.test(await p.$eval('.dlg-tabel', (e) => e.innerText)));
  await p.click('[data-f="ya"]');
  cek('jadwal yang ada tetap setelah impor berkas tanpa jadwal', await p.evaluate(([j]) => JSON.stringify(KC.ui.store.prefs.jadwal) === JSON.stringify(j), [JADWAL]));

  // 10. layar HP: dialog tidak bergeser ke samping
  for (const lebar of [360, 375]) {
    await p.setViewportSize({ width: lebar, height: 667 }); await kePengaturan();
    await p.setInputFiles('#cadFile', berkas(teksBerkas)); await p.waitForSelector('#dlg .dlg-tabel');
    const ukur = await p.evaluate(() => { const d = document.querySelector('.dlg').getBoundingClientRect(); return { dok: document.documentElement.scrollWidth - document.documentElement.clientWidth, dlgKanan: d.right, dlgKiri: d.left, lebar: innerWidth, dlgSkrol: document.querySelector('.dlg').scrollWidth - document.querySelector('.dlg').clientWidth }; });
    cek('dialog pratinjau pas di layar ' + lebar + ' px', ukur.dok <= 0 && ukur.dlgKiri >= 0 && ukur.dlgKanan <= ukur.lebar && ukur.dlgSkrol <= 0, JSON.stringify(ukur));
    await p.click('[data-f="batal"]');
  }

  // 12. keterangan waktu: dibuat kapan, latihan terakhir, dan waktu yang tidak wajar
  await kePengaturan();
  await p.evaluate(() => { const s = KC.ui.store; s.days = { '2027-05-01': 3 }; KC.ui.save(); }); await kePengaturan();
  await p.setInputFiles('#cadFile', berkas(teksBerkas)); await p.waitForSelector('#dlg .dlg-tabel');
  const cap = await p.$eval('#dlg .cap', (e) => e.textContent), tab = await p.$eval('.dlg-tabel', (e) => e.innerText);
  cek('dialog menyebut kapan berkas dibuat', /dibuat \d{1,2} \w{3} \d{4}, \d{2}\.\d{2}/.test(cap), cap);
  cek('dialog membandingkan latihan terakhir', /Latihan terakhir\s+1 Mei 2027\s+2 Jan 2027/.test(tab), tab);
  cek('berkas dengan latihan terakhir lebih lama diperingatkan', /Latihan terakhir di berkas \(2 Jan 2027\) lebih lama dari di perangkat ini \(1 Mei 2027\)/.test(await p.$eval('.dlg-peringatan', (e) => e.textContent)));
  await p.click('[data-f="batal"]');
  await p.setInputFiles('#cadFile', berkas(varian((x) => { x.dibuat = 5; }))); await p.waitForSelector('#dlg .dlg-tabel');
  cek('waktu pembuatan tidak wajar diabaikan dengan catatan, berkas tetap diterima', /tidak wajar/.test(await p.$eval('.dlg-peringatan', (e) => e.textContent)) && !/dibuat/.test(await p.$eval('#dlg .cap', (e) => e.textContent)));
  await p.click('[data-f="batal"]');

  // 11. di dalam Artifact: unduhan lewat kapabilitas downloads, dicatat hanya bila diterima
  const artifak = async (perilaku) => {
    const k = await b.newContext({ viewport: { width: 375, height: 667 } }), q = await k.newPage();
    await q.addInitScript((m) => {
      window.__simpan = [];
      window.claude = { use: async (n) => (n === 'downloads' && m !== 'null' ? { save: async (r) => { window.__simpan.push(r); if (m === 'tolak') throw { code: 'declined', message: 'x' }; return { status: 'saved' }; } } : null) };
    }, perilaku);
    q.on('pageerror', (e) => galat.push(e.message));
    await q.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
    await q.waitForFunction(() => window.KC && KC.ui && KC.ui.S.cur);
    await q.evaluate(() => { KC.ui.store.total = { n: 33, c: 20 }; delete KC.ui.store.cadang; KC.ui.save(); });
    await q.click('#tabs a[data-view="statistik"]'); await q.waitForSelector('#cadFile', { state: 'attached' });
    await q.click('[data-f="unduh"]'); await q.waitForTimeout(400);
    const r = await q.evaluate(() => ({ simpan: window.__simpan, cadang: KC.ui.store.cadang && KC.ui.store.cadang.n }));
    await k.close(); return r;
  };
  const terima = await artifak('terima');
  cek('Artifact: berkas diserahkan ke downloads dengan nama .json dan isi utuh', terima.simpan.length === 1 && /^mathking-cadangan-.*\.json$/.test(terima.simpan[0].filename) && JSON.parse(terima.simpan[0].data).data.total.n === 33, JSON.stringify(terima).slice(0, 120));
  cek('Artifact: diterima = tercatat sebagai cadangan', terima.cadang === 33, JSON.stringify(terima.cadang));
  const tolakR = await artifak('tolak');
  cek('Artifact: ditolak viewer = tidak tercatat sebagai cadangan', tolakR.simpan.length === 1 && tolakR.cadang === undefined, JSON.stringify(tolakR.cadang));
  const tanpa = await artifak('null');
  cek('Artifact tanpa kapabilitas: tidak dicatat sebagai cadangan', tanpa.cadang === undefined, JSON.stringify(tanpa.cadang));

  cek('tidak ada galat halaman', galat.length === 0, galat.join(' | '));
  await b.close();
  console.log(gagal ? 'ADA YANG GAGAL: ' + gagal : 'SEMUA LULUS');
  process.exit(gagal ? 1 : 0);
})();
