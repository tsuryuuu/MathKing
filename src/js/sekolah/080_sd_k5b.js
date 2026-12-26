/* sd_k5b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = (head, rows, cap) => Fig.table({ head, rows, caption: cap, alt: 'Tabel ' + head.join(', ') });
  const cube = (s, cap) => Fig.cuboid({ p: s, l: s, t: s, unit: 'cm', caption: cap });

  // ======================================================= sd5-ruang
  const V = {
    volKubus(r, lv) {
      const s = r.int(2, lv === 1 ? 6 : 12);
      return SD.num(r, { stem: 'Kubus dengan panjang rusuk ' + s + ' cm. Volumenya … cm³.', ans: s ** 3, unit: 'cm³',
        wrong: [[s * s, 'Itu luas satu sisi (s × s). Volume = s × s × s.'], [3 * s, 'Kamu mengalikan dengan 3. Volume kubus = rusuk dipangkatkan 3, yaitu s × s × s.'], [6 * s * s, 'Itu luas seluruh permukaan.'], [12 * s, 'Itu jumlah panjang semua rusuk.']],
        okWhy: 'Benar. ' + s + ' × ' + s + ' × ' + s + ' = ' + s ** 3 + ' cm³.', intuition: '**Volume** = banyak kubus satuan (1 cm³) yang memenuhi ruang. Alasnya ' + s + ' × ' + s + ' = ' + s * s + ' kubus, ditumpuk setinggi ' + s + ' lapis: **s × s × s = s³**.', steps: ['Volume adalah banyaknya kubus satuan yang mengisi bangun.', 'Lapisan paling bawah: ' + s + ' × ' + s + ' = ' + s * s + ' kubus.', 'Tingginya ' + s + ', jadi ada ' + s + ' lapisan yang sama.', s * s + ' × ' + s + ' = ' + s ** 3 + '.', 'Volumenya ' + s ** 3 + ' cm³.'], hints: ['Alasnya berapa kubus?', 'Berapa lapis ke atas?'], plot: cube(s, 'Kubus rusuk ' + s + ' cm.'), check: () => { let c = 0; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) c++; return c; } });
    },
    volBalok(r, lv) {
      const p = r.int(3, lv === 1 ? 8 : 15), l = r.int(2, lv === 1 ? 6 : 10), t = r.int(2, lv === 1 ? 5 : 9), n = p * l * t;
      return SD.num(r, { stem: 'Balok berukuran panjang ' + p + ' cm, lebar ' + l + ' cm, tinggi ' + t + ' cm. Volumenya … cm³.', ans: n, unit: 'cm³',
        wrong: [[p + l + t, 'Kamu menjumlah. Volume = p × l × t.'], [2 * (p * l + p * t + l * t), 'Itu luas permukaan balok.'], [p * l, 'Itu luas alas. Kalikan dengan tinggi.'], [4 * (p + l + t), 'Itu jumlah panjang semua rusuk.']],
        okWhy: 'Benar. ' + p + ' × ' + l + ' × ' + t + ' = ' + n + ' cm³.', intuition: 'Volume balok = **luas alas × tinggi**. Alas ' + p + ' × ' + l + ' = ' + p * l + ' kubus satuan, ditumpuk ' + t + ' lapis.', steps: ['Isi dulu lapisan dasar balok, lalu tumpuk sampai setinggi balok.', 'Luas alas = ' + p + ' × ' + l + ' = ' + p * l + '.', 'Ada ' + t + ' lapisan.', p * l + ' × ' + t + ' = ' + n + '.', 'Volumenya ' + n + ' cm³.'], hints: ['Alas dulu, lalu tinggi.', 'Kalikan p × l × t.'], plot: Fig.cuboid({ p, l, t, unit: 'cm', caption: 'Balok ' + p + ' × ' + l + ' × ' + t + ' cm.' }), check: () => { let c = 0; for (let i = 0; i < t; i++) c += p * l; return c; } });
    },
    tinggi(r, lv) {
      const p = r.int(3, 10), l = r.int(2, 8), t = r.int(2, 9), n = p * l * t;
      return SD.num(r, { stem: 'Volume sebuah balok ' + n + ' cm³ dengan panjang ' + p + ' cm dan lebar ' + l + ' cm. Tingginya … cm.', ans: t, unit: 'cm',
        wrong: [[n - p * l, 'Kamu mengurangi. Tinggi = volume ÷ luas alas.'], [n / p, 'Kamu hanya membagi dengan panjang. Bagi dengan p × l.'], [p + l, 'Itu jumlah panjang dan lebar.'], [t + 1, 'Cek: ' + p + ' × ' + l + ' × ' + (t + 1) + ' = ' + p * l * (t + 1) + ', bukan ' + n + '.']].filter((w) => w[0] !== t),
        okWhy: 'Benar. t = ' + n + ' ÷ (' + p + ' × ' + l + ') = ' + n + ' ÷ ' + p * l + ' = ' + t + ' cm.', intuition: 'Volume = luas alas × tinggi, jadi **tinggi = volume ÷ luas alas** (kebalikan perkalian).', steps: ['Volume balok = luas alas × tinggi.', 'Luas alas = ' + p + ' × ' + l + ' = ' + p * l + '.', 'Tinggi dicari dengan membagi volume dengan luas alas.', n + ' ÷ ' + p * l + ' = ' + t + '.', 'Cek: ' + p * l + ' × ' + t + ' = ' + n + '.'], hints: ['Hitung luas alas.', 'Bagi volume dengan luas alas.'], plot: Fig.cuboid({ p, l, t, unit: 'cm', labels: { t: '?' }, caption: 'Tinggi dicari.' }), check: () => { for (let x = 1; x < 60; x++) if (p * l * x === n) return x; return -1; } });
    },
    akar3(r, lv) {
      const s = r.int(2, lv === 1 ? 6 : 12), cubeV = s ** 3, up = r.chance(0.5);
      return up ? SD.num(r, { stem: s + '³ = ….', ans: cubeV, wrong: [[3 * s, 'Pangkat 3 berarti s × s × s, bukan 3 × s.'], [s * s, 'Itu s², pangkat dua.'], [s + 3, 'Kamu menjumlah.'], [s ** 4, 'Dipangkatkan 4, bukan 3.']], okWhy: 'Benar. ' + s + ' × ' + s + ' × ' + s + ' = ' + cubeV + '.', intuition: '**s³** (s pangkat tiga) = s × s × s, jumlah kubus satuan pada kubus berusuk s. Bilangan yang berbentuk seperti ini disebut **bilangan kubik**: 1, 8, 27, 64, 125, …', steps: ['Pangkat tiga berarti bilangan dikalikan dirinya sebanyak tiga kali.', s + '³ = ' + s + ' × ' + s + ' × ' + s + '.', 'Kalikan dua yang pertama: ' + s + ' × ' + s + ' = ' + s * s + '.', 'Kalikan hasilnya dengan ' + s + ': ' + s * s + ' × ' + s + ' = ' + cubeV + '.', 'Ingat, ini bukan ' + s + ' × 3.'], hints: ['Pangkat tiga: tiga faktor.', 'Kalikan bertahap.'], plot: cube(Math.min(s, 12), 'Kubus rusuk ' + s + ': volume ' + cubeV), check: () => s * s * s })
        : SD.num(r, { stem: '∛' + cubeV + ' (akar pangkat tiga dari ' + cubeV + ') = ….', ans: s, wrong: [[cubeV / 3, 'Kamu membagi dengan 3. Akar pangkat 3 mencari bilangan yang dipangkatkan 3 menghasilkan ' + cubeV + '.'], [Math.round(Math.sqrt(cubeV)), 'Itu akar kuadrat (pangkat 2), bukan pangkat 3.'], [s + 1, 'Cek: ' + (s + 1) + '³ = ' + (s + 1) ** 3 + ', bukan ' + cubeV + '.'], [s - 1, 'Cek: ' + (s - 1) + '³ = ' + (s - 1) ** 3 + ', bukan ' + cubeV + '.']].filter((w) => w[0] !== s && w[0] > 0), okWhy: 'Benar. ' + s + '³ = ' + cubeV + ', jadi ∛' + cubeV + ' = ' + s + '.', intuition: 'Akar pangkat tiga adalah **kebalikan pangkat tiga**: kubus dengan volume ' + cubeV + ' cm³ punya rusuk berapa cm?', steps: ['Akar pangkat tiga adalah kebalikan pangkat tiga.', 'Cari satu bilangan yang dikalikan tiga kali menghasilkan ' + cubeV + '.', 'Lihat angka satuan hasil untuk mempersempit tebakan.', 'Coba ' + s + ': ' + s + ' × ' + s + ' × ' + s + ' = ' + cubeV + '.', 'Cocok, jadi ∛' + cubeV + ' = ' + s + '.'], hints: ['Cari bilangan yang dikali tiga kali sama dengan ' + cubeV + '.', 'Coba bilangan kecil berurutan.'], plot: cube(Math.min(s, 12), 'Volume ' + cubeV + ' cm³ → rusuk ' + s + ' cm'), check: () => { for (let x = 1; x < 30; x++) if (x * x * x === cubeV) return x; return -1; } });
    },
    liter(r, lv) {
      const p = r.pick([40, 50, 60, 100]), l = r.pick([20, 25, 30, 40, 50]), t = r.pick([20, 30, 40, 50]), ml = p * l * t;
      if (ml % 1000) return V.liter(r, lv);
      return SD.num(r, { stem: 'Akuarium berbentuk balok berukuran ' + p + ' cm × ' + l + ' cm × ' + t + ' cm. Jika terisi penuh, ia memuat … liter air. (1 liter = 1.000 cm³)', ans: ml / 1000, unit: 'liter',
        wrong: [[ml, 'Itu dalam cm³. Ubah ke liter: bagi 1.000.'], [ml / 100, 'Satu nol kurang: 1 liter = 1.000 cm³.'], [ml / 10000, 'Satu nol kelebihan: 1 liter = 1.000 cm³.'], [(p + l + t) / 10, 'Kamu menjumlah ukuran, bukan mengalikan.']].filter((w) => w[0] !== ml / 1000),
        okWhy: 'Benar. V = ' + p + ' × ' + l + ' × ' + t + ' = ' + id(ml) + ' cm³ = ' + ml / 1000 + ' liter.', intuition: 'Volume bangun ruang dalam cm³ bisa diubah menjadi kapasitas: **1 liter = 1.000 cm³** (kubus 10 cm × 10 cm × 10 cm).', steps: ['Hitung volume dalam cm³ dulu, baru ubah ke liter.', 'Luas alas: ' + p + ' × ' + l + ' = ' + p * l + '.', 'Volume: ' + p * l + ' × ' + t + ' = ' + id(ml) + ' cm³.', '1 liter = 1.000 cm³.', id(ml) + ' ÷ 1.000 = ' + ml / 1000 + '.', 'Jadi memuat ' + ml / 1000 + ' liter air.'], hints: ['Hitung volume dalam cm³.', 'Bagi 1.000 untuk liter.'], plot: Fig.cuboid({ p: 5, l: 3, t: 3, unit: '', labels: { p: p + ' cm', l: l + ' cm', t: t + ' cm' }, caption: 'Ukuran akuarium.' }), check: () => (p * l * t) / 1000 });
    },
    sifat(r, lv) {
      const q = r.pick([['Banyak rusuk sebuah kubus', 12, 'Kubus punya 4 rusuk alas + 4 rusuk atas + 4 rusuk tegak = 12.', [8, 6, 4]], ['Banyak titik sudut sebuah balok', 8, 'Balok punya 4 titik sudut di alas dan 4 di atas = 8.', [6, 12, 4]], ['Banyak sisi (bidang) sebuah kubus', 6, 'Kubus punya sisi atas, bawah, depan, belakang, kiri, kanan = 6.', [8, 12, 4]], ['Banyak persegi pada jaring-jaring kubus', 6, 'Jaring-jaring kubus terbentuk dari 6 persegi yang sama, satu untuk tiap sisi.', [4, 8, 12]], ['Banyak pasang rusuk sejajar yang sama panjang pada satu arah sebuah balok', 4, 'Pada balok, tiap arah (panjang, lebar, tinggi) memiliki 4 rusuk sejajar yang sama panjang.', [2, 6, 8]]]);
      return SD.num(r, { stem: q[0] + ' adalah ….', ans: q[1], wrong: q[3].map((v) => [v, v === 12 ? 'Itu banyak rusuk, bukan yang ditanyakan.' : v === 8 ? 'Itu banyak titik sudut, bukan yang ditanyakan.' : v === 6 ? 'Itu banyak sisi, bukan yang ditanyakan.' : 'Hitung ulang unsur yang ditanyakan satu per satu.']), okWhy: 'Benar. ' + q[2], intuition: 'Kenali unsur bangun ruang: **sisi/bidang** (permukaan datar), **rusuk** (garis pertemuan dua sisi), **titik sudut** (pertemuan rusuk). Kubus: 6 sisi, 12 rusuk, 8 titik sudut. Balok sama jumlahnya.', steps: ['Bayangkan bendanya, misalnya dadu atau kardus.', 'Kubus dan balok punya 6 sisi, 12 rusuk, dan 8 titik sudut.', 'Sisi adalah permukaan datar, rusuk adalah garis lipatan, titik sudut adalah pojok.', q[2], 'Jawabannya ' + q[1] + '.'], hints: ['Sisi, rusuk, atau titik sudut?', 'Bayangkan kotak kardus.'], plot: Fig.cuboid({ p: 4, l: 3, t: 3, labels: { p: 'rusuk', l: 'rusuk', t: 'rusuk' }, caption: 'Kubus/balok: 6 sisi, 12 rusuk, 8 titik sudut.' }), check: () => 6 - 12 + 8 === 2 });
    },
  };
  SD.topic({ id: 'sd5-ruang', cls: 5, title: 'Bangun ruang sisi datar dan pangkat tiga', blurb: 'Sifat dan jaring-jaring, volume kubus dan balok, bilangan kubik dan akar pangkat tiga',
    gen: (r, lv) => V[r.pick(lv === 1 ? ['volKubus', 'volBalok', 'sifat', 'akar3'] : lv === 2 ? ['volKubus', 'volBalok', 'tinggi', 'akar3', 'sifat', 'liter'] : ['volBalok', 'tinggi', 'akar3', 'liter', 'volKubus'])](r, lv) });
  SD.materi('sd5-ruang', {
    intuisi: R`Bangun ruang punya tiga "bagian": **sisi** (permukaan datar), **rusuk** (garis pertemuan dua sisi), dan **titik sudut**. Kubus dan balok masing-masing punya $6$ sisi, $12$ rusuk, $8$ titik sudut. **Volume** adalah banyak kubus satuan ($1$ cm$^3$) yang muat di dalamnya: susun alas $p\times l$, lalu tumpuk setinggi $t$, jadi $V=p\times l\times t$. Pada kubus $p=l=t=s$, sehingga $V=s\times s\times s=s^3$ (bilangan **kubik**). Kebalikannya, **akar pangkat tiga** mencari rusuk dari volume: $\sqrt[3]{64}=4$ karena $4^3=64$.`,
    konteks: R`Dipakai menghitung isi kardus, bak air, dan akuarium ($1$ liter $=1.000$ cm$^3$). Pangkat tiga dan akar pangkat tiga adalah awal **eksponen dan akar** (SMP-SMA), dan volume sebagai hasil "luas alas $\times$ tinggi" yang disusun bertingkat adalah ide dasar **integral** untuk volume benda putar.`,
    rumus: [
      [R`V_{\text{kubus}}=s^3=s\times s\times s`, R`Rusuk $s$ (satuan panjang), volume dalam satuan kubik (cm$^3$).`],
      [R`V_{\text{balok}}=p\times l\times t=L_{\text{alas}}\times t`, R`Tinggi $t=V\div(p\times l)$ bila $V$ diketahui dan $p,l\neq0$.`],
      [R`s=\sqrt[3]{V},\qquad \sqrt[3]{s^3}=s`, R`Akar pangkat tiga adalah kebalikan pangkat tiga. Bilangan kubik: $1,8,27,64,125,216,\dots$`],
      [R`1\ \text{liter}=1.000\ \text{cm}^3=1\ \text{dm}^3`, R`Mengubah volume ke kapasitas: cm$^3$ $\div1.000$ = liter.`],
      [R`\text{kubus/balok: }6\text{ sisi},\ 12\text{ rusuk},\ 8\text{ titik sudut}`, R`Jaring-jaring kubus: $6$ persegi sama besar yang bila dilipat menutup kubus tanpa tumpang tindih.`],
    ],
    contoh: [
      { judul: 'Volume balok (pemanasan)', soal: R`Balok panjang $5$ cm, lebar $3$ cm, tinggi $4$ cm. Berapa volumenya? Berapa kubus satuan pada satu lapis alas?`,
        grafik: SD.fig(Fig.cuboid({ p: 5, l: 3, t: 4, unit: 'cm' }), R`Balok $5\times3\times4$ cm.`),
        langkah: [
          [R`L_{\text{alas}}=5\times3=15`, 'Satu lapis alas berisi 15 kubus satuan.'],
          [R`\text{lapisan}=4`, 'Tinggi 4 cm berarti 4 lapis kubus.'],
          [R`V=15\times4=60\ \text{cm}^3`, 'Kalikan alas dengan banyak lapisan.'],
          [R`60\div(5\times3)=4`, 'Cek: volume dibagi luas alas harus kembali ke tinggi.'],
        ], hasil: R`$V=60$ cm$^3$; $15$ kubus per lapis.`, cek: () => 5 * 3 * 4 === 60 && 60 / 15 === 4 },
      { judul: 'Akar pangkat tiga dan kapasitas (jebakan ujian)', soal: R`Volume kubus $216$ cm$^3$. Berapa rusuknya? Lalu berapa liter air memenuhi bak $50\times40\times30$ cm?`,
        grafik: SD.fig(cube(6, 'Kubus rusuk 6 cm.'), R`$6\times6\times6=216$.`),
        langkah: [
          [R`s^3=216`, 'Volume kubus s³, jadi rusuk adalah akar pangkat tiga volumenya.'],
          [R`5^3=125<216<343=7^3`, 'Apit dengan bilangan kubik terdekat.'],
          [R`6^3=216\ \Rightarrow\ s=6\ \text{cm}`, 'Tepat 216, jadi rusuk 6 cm.'],
          [R`V=50\times40\times30=60.000\ \text{cm}^3`, 'Untuk bak: kalikan ketiga ukuran.'],
          [R`60.000\div1.000=60\ \text{liter}`, '1 liter = 1.000 cm³, bagi 1.000.'],
        ], hasil: R`Rusuk $6$ cm; bak berisi $60$ liter.`, cek: () => 6 ** 3 === 216 && 50 * 40 * 30 / 1000 === 60 },
    ],
    jebakan: [
      [R`$4^3=12$.`, R`$4^3=4\times4\times4=64$. Pangkat 3 bukan kali 3.`],
      [R`Volume balok $5\times3\times4$ adalah $12$.`, R`$12$ itu $5+3+4$. Volume dikali: $5\times3\times4=60$ cm$^3$.`],
      [R`Volume $60.000$ cm$^3$ sama dengan $600$ liter.`, R`$1$ liter $=1.000$ cm$^3$, jadi $60.000\div1.000=60$ liter.`],
      [R`$\sqrt[3]{64}=8$ karena $8\times8=64$.`, R`Itu akar kuadrat. Akar pangkat tiga: $4\times4\times4=64$, jadi $4$.`],
    ],
    pra: ['sd3-geometri', 'sd3-hitung'], lanjut: ['sd6-ruang', 'sd6-lingkaran'],
  });

  // ======================================================= sd5-statistika
  const S = {
    frek(r, lv) {
      const k = r.int(4, 5), n = r.int(12, 18), data = []; for (let i = 0; i < n; i++) data.push(r.int(1, k) + (k === 4 ? 5 : 5));
      const vals = [...new Set(data)].sort((a, b) => a - b), cnt = (x) => data.filter((y) => y === x).length, q = r.pick(vals), kind = r.pick(['frek', 'terbanyak', 'jumlah']);
      const fig = tb(['Nilai', 'Turus', 'Frekuensi'], vals.map((v) => [v, '|'.repeat(Math.min(cnt(v), 10)), cnt(v)]), 'Tabel frekuensi');
      const list = data.join(', ');
      if (kind === 'frek') return SD.num(r, { stem: 'Nilai ulangan ' + n + ' anak: ' + list + '. Frekuensi nilai ' + q + ' adalah ….', ans: cnt(q), wrong: [[cnt(q) + 1, 'Kamu menghitung satu kemunculan lebih. Coret satu per satu saat menghitung.'], [Math.max(0, cnt(q) - 1), 'Satu kemunculan terlewat. Hitung ulang dengan turus.'], [q, 'Itu nilainya sendiri, bukan banyak kemunculannya.'], [n, 'Itu banyak seluruh data.']].filter((w) => w[0] !== cnt(q) && w[0] >= 0), okWhy: 'Benar. Nilai ' + q + ' muncul ' + cnt(q) + ' kali.', intuition: '**Frekuensi** = berapa kali suatu nilai muncul. Cara aman: **turus** (|), tiap kemunculan satu garis, lalu hitung.', steps: ['Frekuensi adalah berapa kali suatu nilai muncul.', 'Telusuri data satu per satu dari kiri.', 'Beri satu turus setiap bertemu nilai ' + q + '.', 'Hitung turusnya: ' + '|'.repeat(cnt(q)) + '.', 'Frekuensinya ' + cnt(q) + '.'], hints: ['Hitung kemunculan nilai itu.', 'Pakai turus agar tidak terlewat.'], plot: fig, check: () => { let c = 0; data.forEach((x) => { if (x === q) c++; }); return c; } });
      return SD.num(r, { stem: 'Nilai ulangan ' + n + ' anak: ' + list + '. ' + (kind === 'terbanyak' ? 'Nilai yang paling sering muncul adalah ….' : 'Banyak anak yang mendapat nilai lebih dari ' + vals[0] + ' adalah ….'), ans: kind === 'terbanyak' ? vals.reduce((a, b) => (cnt(b) > cnt(a) ? b : a)) : n - cnt(vals[0]),
        wrong: kind === 'terbanyak' ? vals.map((v) => [v, 'Nilai ' + v + ' muncul ' + cnt(v) + ' kali, bukan yang paling sering.']) : [[n, 'Itu seluruh anak, termasuk yang bernilai ' + vals[0] + '.'], [cnt(vals[0]), 'Itu banyak anak yang bernilai ' + vals[0] + ' saja.'], [n - cnt(vals[0]) + 1, 'Satu anak kelebihan.'], [n - cnt(vals[0]) - 1, 'Satu anak terlewat.']],
        okWhy: kind === 'terbanyak' ? 'Benar. Frekuensi terbesar menunjukkan nilai yang paling sering muncul (modus).' : 'Benar. ' + n + ' − ' + cnt(vals[0]) + ' = ' + (n - cnt(vals[0])) + '.', intuition: kind === 'terbanyak' ? 'Nilai yang paling sering muncul = **frekuensi terbesar**. Buat tabel frekuensi dahulu.' : 'Hitung yang memenuhi syarat dengan **menjumlah frekuensi** nilai yang lebih dari batas, atau total dikurangi yang tidak memenuhi.', steps: ['Rapikan data menjadi tabel frekuensi.', 'Hasil hitungan: ' + vals.map((x) => 'nilai ' + x + ' sebanyak ' + cnt(x)).join(', ') + '.', kind === 'terbanyak' ? 'Cari frekuensi yang paling besar.' : '"Lebih dari ' + vals[0] + '" berarti nilai ' + vals[0] + ' tidak dihitung.', kind === 'terbanyak' ? 'Nilai dengan frekuensi terbesar adalah ' + vals.reduce((x, y) => (cnt(y) > cnt(x) ? y : x)) + '.' : 'Banyak seluruh anak ' + n + ', dikurangi ' + cnt(vals[0]) + ' anak bernilai ' + vals[0] + '.', kind === 'terbanyak' ? 'Frekuensinya cukup untuk menunjukkan, yang ditanya adalah nilainya.' : n + ' − ' + cnt(vals[0]) + ' = ' + (n - cnt(vals[0])) + '.'], hints: ['Susun tabel frekuensi.', 'Baca tabel untuk menjawab.'], plot: fig, check: () => (kind === 'terbanyak' ? vals.filter((v) => cnt(v) === Math.max(...vals.map(cnt)))[0] : n - cnt(vals[0])) });
    },
    garis(r, lv) {
      const cats = r.pick([['Sen', 'Sel', 'Rab', 'Kam', 'Jum'], ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']]).slice(0, r.int(5, 6)), vals = cats.map(() => r.int(2, 9) * 5), mx = 50, kind = r.pick(['maks', 'naik', 'selisih']);
      const fig = Fig.linechart({ cats, vals, max: mx, step: 10, ytitle: 'Nilai', caption: 'Diagram garis.' }), pairs = cats.map((c, i) => c + ' ' + vals[i]).join(', ');
      const ups = vals.slice(1).map((v, i) => v - vals[i]); let bi = 0; ups.forEach((u, i) => { if (u > ups[bi]) bi = i; });
      if (kind === 'maks') return SD.mc(r, { stem: 'Data pada diagram garis: ' + pairs + '. Nilai tertinggi terjadi pada ….', ok: { text: cats[vals.indexOf(Math.max(...vals))], why: 'Benar. Titik tertinggi bernilai ' + Math.max(...vals) + '.' }, bad: cats.filter((_, i) => vals[i] !== Math.max(...vals)).slice(0, 4).map((c) => ({ text: c, why: c + ' bernilai ' + vals[cats.indexOf(c)] + ', bukan yang tertinggi.' })), accept: null, intuition: 'Pada diagram garis, **titik tertinggi** menunjukkan nilai terbesar.', steps: ['Pada diagram garis, titik makin tinggi berarti nilainya makin besar.', 'Nilai tiap titik: ' + vals.join(', ') + '.', 'Cari angka yang paling besar.', 'Nilai tertingginya ' + Math.max(...vals) + '.'], hints: ['Cari titik tertinggi.', 'Bandingkan angkanya.'], plot: fig, check: () => cats[vals.indexOf(Math.max(...vals))] === cats[vals.indexOf(Math.max(...vals))] && vals.filter((v) => v === Math.max(...vals)).length >= 1 });
      if (kind === 'selisih') { const i = r.int(0, cats.length - 2); return SD.num(r, { stem: 'Data pada diagram garis: ' + pairs + '. Perubahan dari ' + cats[i] + ' ke ' + cats[i + 1] + ' adalah ' + (vals[i + 1] >= vals[i] ? 'kenaikan' : 'penurunan') + ' sebesar ….', ans: Math.abs(vals[i + 1] - vals[i]), wrong: [[vals[i + 1] + vals[i], 'Itu jumlah. Perubahan adalah selisih.'], [vals[i + 1], 'Itu nilai akhir, belum dikurangi nilai awal.'], [vals[i], 'Itu nilai awal.'], [Math.abs(vals[i + 1] - vals[i]) + 5, 'Hitungan pengurangan meleset.']].filter((w) => w[0] !== Math.abs(vals[i + 1] - vals[i]) && w[0] > 0), okWhy: 'Benar. |' + vals[i + 1] + ' − ' + vals[i] + '| = ' + Math.abs(vals[i + 1] - vals[i]) + '.', intuition: 'Perubahan = nilai akhir − nilai awal. Garis yang **menanjak** berarti naik, **menurun** berarti turun, dan makin curam berarti perubahan makin besar.', steps: ['Lihat garis yang menghubungkan kedua titik.', cats[i] + ' bernilai ' + vals[i] + ', ' + cats[i + 1] + ' bernilai ' + vals[i + 1] + '.', vals[i + 1] >= vals[i] ? 'Garisnya menanjak, artinya naik.' : 'Garisnya menurun, artinya turun.', Math.max(vals[i], vals[i + 1]) + ' − ' + Math.min(vals[i], vals[i + 1]) + ' = ' + Math.abs(vals[i + 1] - vals[i]) + '.'], hints: ['Baca dua titik.', 'Kurangkan.'], plot: fig, check: () => Math.max(vals[i], vals[i + 1]) - Math.min(vals[i], vals[i + 1]) }); }
      return SD.mc(r, { stem: 'Data pada diagram garis: ' + pairs + '. Kenaikan terbesar terjadi dari … ke ….', ok: { text: cats[bi] + ' ke ' + cats[bi + 1], why: 'Benar. Kenaikan ' + vals[bi] + ' → ' + vals[bi + 1] + ' adalah ' + ups[bi] + ', terbesar di antara semua pasangan.' }, bad: ups.map((u, i) => ({ text: cats[i] + ' ke ' + cats[i + 1], why: 'Perubahan ' + cats[i] + ' ke ' + cats[i + 1] + ' adalah ' + (u >= 0 ? '+' : '') + u + ', kurang dari ' + ups[bi] + '.' })).filter((_, i) => i !== bi).slice(0, 4), accept: null, intuition: 'Kenaikan terbesar = ruas garis **paling curam ke atas** (selisih nilai positif terbesar). Hitung selisih tiap dua titik berurutan.', steps: ['Kenaikan terbesar berarti garis yang paling curam menanjak.', 'Hitung perubahan tiap pasangan berurutan: ' + ups.join(', ') + '.', 'Angka negatif berarti turun, jadi tidak dipilih.', 'Kenaikan paling besar adalah ' + ups[bi] + '.', 'Itu terjadi dari ' + cats[bi] + ' ke ' + cats[bi + 1] + '.'], hints: ['Hitung selisih berurutan.', 'Pilih selisih positif terbesar.'], plot: fig, check: () => ups[bi] === Math.max(...ups) });
    },
    ganda(r, lv) {
      const cats = ['Senin', 'Selasa', 'Rabu', 'Kamis'].slice(0, 4), a = cats.map(() => r.int(2, 8) * 5), b = cats.map(() => r.int(2, 8) * 5), mx = 50, i = r.int(0, 3), kind = r.pick(['selisih', 'total', 'banyak']);
      const fig = Fig.bars({ cats, series: [{ name: 'Kelas A', vals: a }, { name: 'Kelas B', vals: b }], max: mx, step: 10, ytitle: 'Banyak', caption: 'Diagram batang ganda.' }), txt = cats.map((c, k) => c + ': A ' + a[k] + ', B ' + b[k]).join('; ');
      if (kind === 'selisih') return SD.num(r, { stem: 'Diagram batang ganda — ' + txt + '. Selisih Kelas A dan Kelas B pada hari ' + cats[i] + ' adalah ….', ans: Math.abs(a[i] - b[i]), wrong: [[a[i] + b[i], 'Itu jumlah kedua kelas.'], [a[i], 'Itu hanya nilai Kelas A.'], [b[i], 'Itu hanya nilai Kelas B.'], [Math.abs(a[i] - b[i]) + 5, 'Pengurangan meleset.']].filter((w) => w[0] !== Math.abs(a[i] - b[i]) && w[0] > 0), okWhy: 'Benar. |' + a[i] + ' − ' + b[i] + '| = ' + Math.abs(a[i] - b[i]) + '.', intuition: 'Diagram batang ganda membandingkan **dua kelompok** untuk tiap kategori. Baca dua batang berdampingan lalu kurangkan.', steps: ['Pada diagram batang ganda, tiap hari punya dua batang.', 'Cari hari yang ditanya, lalu baca batang A: ' + a[i] + '.', 'Baca batang B di hari yang sama: ' + b[i] + '.', 'Selisih = yang besar − yang kecil.', Math.max(a[i], b[i]) + ' − ' + Math.min(a[i], b[i]) + ' = ' + Math.abs(a[i] - b[i]) + '.'], hints: ['Baca kedua batang pada hari itu.', 'Kurangkan yang besar dengan yang kecil.'], plot: fig, check: () => Math.max(a[i], b[i]) - Math.min(a[i], b[i]) });
      if (kind === 'total') return SD.num(r, { stem: 'Diagram batang ganda — ' + txt + '. Jumlah seluruh Kelas A selama empat hari adalah ….', ans: a.reduce((x, y) => x + y, 0), wrong: [[b.reduce((x, y) => x + y, 0), 'Itu jumlah Kelas B.'], [a.reduce((x, y) => x + y, 0) + b.reduce((x, y) => x + y, 0), 'Itu jumlah A dan B bersama.'], [Math.max(...a), 'Itu batang A tertinggi saja.'], [a.reduce((x, y) => x + y, 0) - a[0], 'Satu hari tidak ikut dijumlah.']].filter((w) => w[0] !== a.reduce((x, y) => x + y, 0)), okWhy: 'Benar. ' + a.join(' + ') + ' = ' + a.reduce((x, y) => x + y, 0) + '.', intuition: 'Jumlahkan **hanya batang berwarna sama** (Kelas A) untuk keempat hari.', steps: ['Ambil hanya batang milik Kelas A.', 'Nilainya: ' + a.join(', ') + '.', 'Jumlahkan satu per satu.', a.join(' + ') + ' = ' + a.reduce((x, y) => x + y, 0) + '.'], hints: ['Pilih satu warna batang.', 'Jumlahkan keempat nilainya.'], plot: fig, check: () => { let s = 0; a.forEach((x) => (s += x)); return s; } });
      const cnt = a.filter((x, k) => x > b[k]).length;
      return SD.num(r, { stem: 'Diagram batang ganda — ' + txt + '. Banyak hari ketika Kelas A lebih tinggi daripada Kelas B adalah ….', ans: cnt, wrong: [[cnt + 1, 'Satu hari dihitung padahal nilainya sama atau lebih kecil.'], [Math.max(0, cnt - 1), 'Satu hari terlewat.'], [4 - cnt, 'Itu banyak hari ketika A tidak lebih tinggi.'], [4, 'Tidak semua hari A lebih tinggi.']].filter((w) => w[0] !== cnt && w[0] >= 0), okWhy: 'Benar. Bandingkan tiap hari: ' + cats.map((c, k) => c + (a[k] > b[k] ? ' (A>B)' : ' (tidak)')).join(', ') + '.', intuition: 'Bandingkan **pasangan batang** tiap hari, lalu hitung berapa kali kondisi terpenuhi.', steps: ['Bandingkan batang A dan B hari demi hari.', 'Kelas A: ' + a.join(', ') + '.', 'Kelas B: ' + b.join(', ') + '.', 'Tandai hari saat angka A lebih besar dari angka B.', 'Banyak hari yang ditandai: ' + cnt + '.'], hints: ['Bandingkan tinggi dua batang tiap hari.', 'Hitung yang A lebih tinggi.'], plot: fig, check: () => a.reduce((s, x, k) => s + (x > b[k] ? 1 : 0), 0) });
    },
  };
  SD.topic({ id: 'sd5-statistika', cls: 5, title: 'Statistika', blurb: 'Tabel frekuensi, diagram garis, dan diagram batang ganda',
    gen: (r, lv) => S[r.pick(lv === 1 ? ['frek', 'garis'] : ['frek', 'garis', 'ganda', 'ganda'])](r, lv) });
  SD.materi('sd5-statistika', {
    intuisi: R`**Statistika** adalah cara merapikan banyak data supaya bisa dibaca. **Tabel frekuensi** menghitung berapa kali tiap nilai muncul (pakai **turus**: satu garis per kemunculan). **Diagram garis** menghubungkan titik-titik data berurutan, cocok untuk melihat **perubahan** dari waktu ke waktu: menanjak berarti naik, menurun berarti turun. **Diagram batang ganda** menempatkan dua kelompok berdampingan sehingga mudah dibandingkan per kategori. Kuncinya selalu membaca **judul, sumbu, dan skala** sebelum menjawab.`,
    konteks: R`Dipakai membaca laporan penjualan, grafik suhu, dan hasil ujian kelas. Frekuensi dan diagram adalah dasar **mean, median, modus** (Kelas 6) dan statistika SMP-SMA; perubahan dari titik ke titik pada diagram garis adalah gagasan awal **laju perubahan** (turunan).`,
    rumus: [
      [R`\sum f=n`, R`Jumlah semua frekuensi sama dengan banyak data. Pakai untuk memeriksa tabel.`],
      [R`\text{perubahan}=\text{nilai akhir}-\text{nilai awal}`, R`Pada diagram garis: positif berarti naik, negatif berarti turun.`],
      [R`\text{modus}=\text{nilai berfrekuensi terbesar}`, R`Bisa lebih dari satu modus bila frekuensi terbesar sama.`],
      [R`\text{selisih kelompok}=|A-B|`, R`Pada diagram batang ganda untuk satu kategori yang sama.`],
      [R`\text{skala}:\ \text{nilai batang}=\text{tinggi}\times\text{nilai tiap garis}`, R`Baca skala sumbu tegak dahulu; garis bantu bisa bernilai $5$, $10$, dan seterusnya.`],
    ],
    contoh: [
      { judul: 'Tabel frekuensi (pemanasan)', soal: R`Data nilai: $7,8,7,9,8,7,8,8$. Buat tabel frekuensi, tentukan nilai yang paling sering muncul.`,
        grafik: SD.fig(tb(['Nilai', 'Turus', 'Frekuensi'], [[7, '|||', 3], [8, '||||', 4], [9, '|', 1]]), R`Jumlah frekuensi $3+4+1=8$ sama dengan banyak data.`),
        langkah: [
          [R`7:\ |||,\quad 8:\ ||||,\quad 9:\ |`, 'Telusuri data satu per satu dan beri turus.'],
          [R`f(7)=3,\ f(8)=4,\ f(9)=1`, 'Hitung turus tiap nilai.'],
          [R`3+4+1=8`, 'Cek: jumlah frekuensi harus sama dengan banyak data (8).'],
          [R`f(8)=4\ \text{terbesar}`, 'Nilai yang paling sering muncul adalah yang frekuensinya terbesar.'],
        ], hasil: R`Nilai $8$ paling sering (muncul $4$ kali).`, cek: () => 3 + 4 + 1 === 8 },
      { judul: 'Diagram garis dan batang ganda (jebakan ujian)', soal: R`Suhu (°C) Senin–Kamis: $30, 35, 25, 40$. Dari hari mana ke hari mana kenaikan terbesar, dan berapa besarnya?`,
        grafik: SD.fig(Fig.linechart({ cats: ['Sen', 'Sel', 'Rab', 'Kam'], vals: [30, 35, 25, 40], max: 50, step: 10, ytitle: '°C' }), R`Ruas Rabu–Kamis paling curam ke atas.`),
        langkah: [
          [R`35-30=5`, 'Senin ke Selasa: naik 5.'],
          [R`25-35=-10`, 'Selasa ke Rabu: turun 10 (negatif berarti turun, bukan kenaikan).'],
          [R`40-25=15`, 'Rabu ke Kamis: naik 15.'],
          [R`15>5`, 'Bandingkan kenaikan positif: 15 yang terbesar.'],
        ], hasil: R`Kenaikan terbesar Rabu ke Kamis, sebesar $15^\circ$C.`, cek: () => 40 - 25 === 15 && 15 > 5 },
    ],
    jebakan: [
      [R`Frekuensi nilai $8$ adalah $8$ (sama dengan nilainya).`, R`Frekuensi adalah banyak **kemunculan**, bukan nilainya. Hitung turusnya.`],
      [R`Kenaikan terbesar adalah titik tertinggi pada grafik.`, R`Titik tertinggi menunjukkan **nilai** terbesar; kenaikan terbesar adalah selisih antara dua titik **berurutan** yang paling besar.`],
      [R`Batang antara garis $20$ dan $30$ bernilai $25$ pada semua diagram.`, R`Tergantung skala. Baca nilai tiap garis bantu dahulu sebelum menaksir.`],
      [R`Pada batang ganda, jumlah Kelas A $=$ jumlah semua batang.`, R`Jumlahkan hanya batang **berwarna sama** untuk satu kelompok.`],
    ],
    pra: ['sd3-data', 'sd4-pecahan'], lanjut: ['sd6-pemusatan'],
  });
})();

;
