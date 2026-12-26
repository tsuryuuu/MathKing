/* sd_k3b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id;
  const rect = (p, l, cap, u) => Fig.rect({ w: p, h: l, unit: u || 'cm', cells: p <= 12 && l <= 12, caption: cap });

  // ======================================================= sd3-geometri
  const G = {
    kelPP(r, lv) {
      const p = r.int(lv === 1 ? 4 : 6, lv === 1 ? 10 : 24), l = r.int(2, p - 1), n = 2 * (p + l);
      return SD.num(r, { stem: 'Persegi panjang berukuran ' + p + ' cm × ' + l + ' cm. Kelilingnya … cm.', ans: n, unit: 'cm',
        wrong: [[p + l, 'Itu setengah keliling. Keliling mengelilingi **empat** sisi: 2 × (p + l).'], [p * l, 'Itu luas (satuan cm²), bukan keliling.'], [2 * p + l, 'Satu sisi lebar terlewat. Ada dua panjang dan dua lebar.'], [p + 2 * l, 'Satu sisi panjang terlewat. Ada dua panjang dan dua lebar.']],
        okWhy: 'Benar. 2 × (' + p + ' + ' + l + ') = 2 × ' + (p + l) + ' = ' + n + ' cm.', intuition: '**Keliling** = panjang jalan kalau kamu berjalan mengelilingi bangun sampai kembali ke awal, yaitu jumlah semua sisi. Persegi panjang punya 2 sisi panjang dan 2 sisi lebar yang sama.',
        steps: ['Keliling adalah panjang jalan mengitari tepi bangun.', 'Persegi panjang punya dua sisi panjang ' + p + ' dan dua sisi lebar ' + l + '.', 'Jumlahkan keempat sisinya: ' + p + ' + ' + l + ' + ' + p + ' + ' + l + ' = ' + n + '.', 'Cara cepatnya: 2 × (' + p + ' + ' + l + ') = ' + n + '.', 'Kelilingnya ' + n + ' cm.'], hints: ['Berapa sisi seluruhnya?', 'Jumlahkan semua sisi.'], plot: rect(p, l, 'Keliling = jumlah keempat sisi.'), check: () => p + l + p + l });
    },
    luasPP(r, lv) {
      const p = r.int(3, lv === 1 ? 9 : 15), l = r.int(2, p - 1) === p ? 2 : r.int(2, p - 1), n = p * l;
      return SD.num(r, { stem: 'Persegi panjang berukuran ' + p + ' cm × ' + l + ' cm. Luasnya … cm².', ans: n, unit: 'cm²',
        wrong: [[2 * (p + l), 'Itu keliling. Luas adalah banyak persegi satuan yang menutupi bangun: panjang × lebar.'], [p + l, 'Kamu menjumlah. Luas = p × l.'], [n + p, 'Satu baris kelebihan. Ada ' + l + ' baris, masing-masing ' + p + ' kotak.'], [n - p, 'Satu baris kurang. Ada ' + l + ' baris, masing-masing ' + p + ' kotak.']],
        okWhy: 'Benar. ' + l + ' baris × ' + p + ' kotak = ' + n + ' cm².', intuition: '**Luas** = berapa banyak kotak 1 cm × 1 cm yang menutupi bangun. Ada ' + l + ' baris dengan ' + p + ' kotak tiap baris, jadi **panjang × lebar**. Satuannya dikuadratkan (cm²).',
        steps: ['Luas adalah banyaknya persegi satuan yang menutupi bangun.', 'Satu baris berisi ' + p + ' kotak.', 'Ada ' + l + ' baris.', 'Daripada dihitung satu per satu, kalikan: ' + p + ' × ' + l + ' = ' + n + '.', 'Luasnya ' + n + ' cm².'], hints: ['Bayangkan kotak-kotak 1 cm.', 'Kalikan banyak baris dan kolom.'], plot: rect(p, l, 'Luas = ' + p + ' × ' + l + ' = ' + n + ' kotak.'), check: () => { let c = 0; for (let i = 0; i < l; i++) for (let j = 0; j < p; j++) c++; return c; } });
    },
    persegi(r, lv) {
      const s = r.int(3, lv === 1 ? 9 : 15), kel = r.chance(0.5);
      return kel ? SD.num(r, { stem: 'Persegi dengan sisi ' + s + ' cm. Kelilingnya … cm.', ans: 4 * s, unit: 'cm',
        wrong: [[s * s, 'Itu luas. Keliling = jumlah keempat sisi.'], [2 * s, 'Hanya dua sisi yang dihitung. Persegi punya 4 sisi sama panjang.'], [3 * s, 'Satu sisi terlewat.'], [s + 4, 'Kamu menjumlah sisi dengan 4, bukan mengalikan.']],
        okWhy: 'Benar. 4 × ' + s + ' = ' + 4 * s + ' cm.', intuition: 'Persegi punya **4 sisi sama panjang**, jadi keliling = 4 × sisi.', steps: ['Persegi punya 4 sisi yang sama panjang, masing-masing ' + s + ' cm.', 'Keliling = ' + s + ' + ' + s + ' + ' + s + ' + ' + s + '.', 'Sama saja dengan 4 × ' + s + ' = ' + 4 * s + '.', 'Kelilingnya ' + 4 * s + ' cm.'], hints: ['Ada berapa sisi?', 'Semua sama panjang.'], plot: rect(s, s, 'Persegi: 4 sisi masing-masing ' + s + ' cm.'), check: () => s + s + s + s })
        : SD.num(r, { stem: 'Persegi dengan sisi ' + s + ' cm. Luasnya … cm².', ans: s * s, unit: 'cm²',
          wrong: [[4 * s, 'Itu keliling. Luas = sisi × sisi.'], [2 * s, 'Kamu menjumlah. Luas = sisi × sisi.'], [s * s + s, 'Satu baris kelebihan.'], [s * s - s, 'Satu baris kurang.']],
          okWhy: 'Benar. ' + s + ' × ' + s + ' = ' + s * s + ' cm².', intuition: 'Persegi adalah persegi panjang dengan panjang = lebar, jadi luas = sisi × sisi = **sisi²**.', steps: ['Luas menghitung isi permukaan, bukan tepinya.', 'Persegi berisi ' + s + ' baris, tiap baris ' + s + ' kotak.', s + ' × ' + s + ' = ' + s * s + '.', 'Luasnya ' + s * s + ' cm².'], hints: ['Panjang dan lebar sama.', 'Kalikan sisi dengan dirinya.'], plot: rect(s, s, 'Persegi ' + s + ' × ' + s + ' = ' + s * s + ' kotak.'), check: () => { let c = 0; for (let i = 0; i < s; i++) c += s; return c; } });
    },
    balik(r) { // dari keliling cari lebar, atau dari luas cari lebar
      const p = r.int(6, 14), l = r.int(3, p - 1), byK = r.chance(0.5);
      return byK ? SD.num(r, { stem: 'Keliling persegi panjang ' + 2 * (p + l) + ' cm, panjangnya ' + p + ' cm. Lebarnya … cm.', ans: l, unit: 'cm',
        wrong: [[2 * (p + l) - p, 'Kamu hanya mengurangi satu panjang dari keliling. Ada dua panjang dan dua lebar.'], [(2 * (p + l) - p) / 2, 'Hanya satu panjang dikurangkan sebelum dibagi 2. Kurangi dua panjang: ' + 2 * p + '.'], [p + l, 'Itu setengah keliling, belum dikurangi panjang.'], [Math.abs(2 * (p + l) / 2 - 2 * p), 'Setengah keliling dikurangi **dua** kali panjang keliru; cukup kurangi satu panjang dari setengah keliling.']],
        okWhy: 'Benar. Setengah keliling = ' + (p + l) + ', dikurangi panjang ' + p + ' = ' + l + ' cm.', intuition: 'Keliling = 2 × (p + l). Jadi **setengah keliling = p + l**. Kalau panjang diketahui, lebar = setengah keliling − panjang.',
        steps: ['Keliling = 2 × (panjang + lebar).', 'Bagi keliling dengan 2 untuk mendapat panjang + lebar: ' + 2 * (p + l) + ' ÷ 2 = ' + (p + l) + '.', 'Panjang sudah diketahui ' + p + ', jadi sisanya adalah lebar.', (p + l) + ' − ' + p + ' = ' + l + '.', 'Cek: 2 × (' + p + ' + ' + l + ') = ' + 2 * (p + l) + '.'], hints: ['Setengah keliling = p + l.', 'Kurangi dengan panjang.'], plot: rect(p, l, 'p = ' + p + ' cm, lebar = ?'), check: () => { for (let x = 1; x < 40; x++) if (2 * (p + x) === 2 * (p + l)) return x; return -1; } })
        : SD.num(r, { stem: 'Luas persegi panjang ' + p * l + ' cm², panjangnya ' + p + ' cm. Lebarnya … cm.', ans: l, unit: 'cm',
          wrong: [[p * l - p, 'Kamu mengurangi. Luas = p × l, jadi l = luas ÷ p.'], [p * l * p, 'Kamu mengalikan. Cari l dengan pembagian.'], [p + l, 'Itu setengah keliling, bukan lebar.'], [l + 1, 'Cek: ' + p + ' × ' + (l + 1) + ' = ' + p * (l + 1) + ', bukan ' + p * l + '.']],
          okWhy: 'Benar. ' + p * l + ' ÷ ' + p + ' = ' + l + ' cm; cek ' + p + ' × ' + l + ' = ' + p * l + '.', intuition: 'Luas = p × l, jadi **l = luas ÷ p** (kebalikan perkalian).', steps: ['Luas persegi panjang = panjang × lebar.', 'Luasnya ' + p * l + ' dan panjangnya ' + p + '.', 'Lebar dicari dengan membagi (kebalikan kali).', p * l + ' ÷ ' + p + ' = ' + l + '.', 'Cek: ' + p + ' × ' + l + ' = ' + p * l + '.'], hints: ['Pembagian kebalikan perkalian.', 'Bagi luas dengan panjang.'], plot: rect(p, l, 'Luas ' + p * l + ' cm².'), check: () => { for (let x = 1; x < 40; x++) if (x * p === p * l) return x; return -1; } });
    },
    sudut(r, lv) {
      const kinds = [['lancip', () => r.int(10, 85)], ['siku-siku', () => 90], ['tumpul', () => r.int(95, 175)]], [name, f] = r.pick(kinds); let d = f(); if (name === 'lancip' || name === 'tumpul') d = Math.round(d / 5) * 5; if (name === 'lancip' && d >= 90) d = 85; if (name === 'tumpul' && d <= 90) d = 100;
      const nm = ['lancip', 'siku-siku', 'tumpul'];
      return SD.mc(r, { stem: 'Sebuah sudut berukuran ' + d + '°. Sudut ini termasuk sudut ….', ok: { text: name, why: 'Benar. ' + (name === 'lancip' ? d + '° kurang dari 90°, jadi lancip.' : name === 'siku-siku' ? 'Tepat 90°, ditandai kotak kecil di sudutnya.' : d + '° lebih dari 90° dan kurang dari 180°, jadi tumpul.') },
        bad: nm.filter((x) => x !== name).map((x) => ({ text: x, why: x === 'lancip' ? 'Sudut lancip kurang dari 90°. ' + d + '° tidak kurang dari 90°.' : x === 'siku-siku' ? 'Sudut siku-siku tepat 90°. ' + d + '° bukan 90°.' : 'Sudut tumpul lebih dari 90°. ' + d + '° tidak lebih dari 90°.' })).concat([{ text: 'lurus', why: 'Sudut lurus tepat 180° (membentuk garis lurus).' }]), accept: null,
        intuition: 'Bandingkan dengan **sudut siku-siku (90°)** seperti sudut pojok buku. **Lancip** lebih sempit dari 90°, **tumpul** lebih lebar dari 90° tetapi kurang dari 180°.', steps: ['Patokannya sudut siku-siku, yaitu 90°, seperti pojok buku.', 'Lebih kecil dari 90° disebut lancip, lebih besar (di bawah 180°) disebut tumpul.', 'Sudut soal ini ' + d + '°.', d < 90 ? d + '° lebih kecil dari 90°.' : d === 90 ? d + '° tepat sama dengan 90°.' : d + '° lebih besar dari 90° dan masih di bawah 180°.', 'Jadi namanya sudut ' + name + '.'], hints: ['Bandingkan dengan 90°.', 'Sudut pojok buku tepat 90°.'], plot: Fig.angle({ deg: d, caption: 'Sudut ' + d + '°.' }), check: () => (d < 90 ? 'lancip' : d === 90 ? 'siku-siku' : 'tumpul') === name });
    },
    konversi(r, lv) {
      const t = r.pick(['km', 'kg', 'jam', 'minggu']), k = r.int(2, 9), lo = r.pick([0, 0, 500, 250]), cfg = { km: ['km', 'm', 1000], kg: ['kg', 'g', 1000], jam: ['jam', 'menit', 60], minggu: ['minggu', 'hari', 7] }[t], [u1, u2, f] = cfg;
      const half = (t === 'km' || t === 'kg') && lo ? lo : 0, n = k * f + half;
      return SD.num(r, { stem: k + ' ' + u1 + (half ? ' ' + half + ' ' + u2 : '') + ' = … ' + u2 + '.', ans: n, unit: u2,
        wrong: [[k * f / 10 + half, '1 ' + u1 + ' = ' + id(f) + ' ' + u2 + ', bukan ' + id(f / 10) + '.'], [k * f * 10 + half, '1 ' + u1 + ' = ' + id(f) + ' ' + u2 + ' (terlalu banyak nol).'], [k + half, 'Satuan belum diubah. Kalikan dengan ' + id(f) + '.'], [k * f, half ? 'Sisa ' + half + ' ' + u2 + ' lupa ditambahkan.' : 'Hitung ulang: ' + k + ' × ' + id(f) + '.']].filter((w) => w[0] !== n),
        okWhy: 'Benar. ' + k + ' × ' + id(f) + ' = ' + id(k * f) + (half ? ', ditambah ' + half + ' = ' + id(n) : '') + ' ' + u2 + '.', intuition: 'Dari satuan **besar ke kecil**: kalikan. 1 km = 1.000 m, 1 kg = 1.000 g, 1 jam = 60 menit, 1 minggu = 7 hari.',
        steps: ['Dari satuan besar ke satuan kecil, angkanya dikali.', 'Ingat: 1 ' + u1 + ' = ' + id(f) + ' ' + u2 + '.', k + ' ' + u1 + ' = ' + k + ' × ' + id(f) + ' = ' + id(k * f) + ' ' + u2 + '.', half ? 'Masih ada tambahan ' + half + ' ' + u2 + ', tambahkan.' : 'Tidak ada tambahan.', 'Jadi ' + id(n) + ' ' + u2 + '.'], hints: ['Berapa ' + u2 + ' dalam 1 ' + u1 + '?', 'Besar ke kecil: kali.'], plot: Fig.table({ head: [u1, u2], rows: [[1, id(f)], [k, id(k * f)]], alt: 'Tabel konversi', caption: '' }), check: () => { let s = half; for (let i = 0; i < k; i++) s += f; return s; } });
    },
  };
  SD.topic({ id: 'sd3-geometri', cls: 3, title: 'Geometri, sudut, dan pengukuran', blurb: 'Keliling dan luas persegi dan persegi panjang, jenis sudut, konversi satuan panjang, berat, dan waktu',
    gen: (r, lv) => G[r.pick(lv === 1 ? ['kelPP', 'luasPP', 'persegi', 'sudut', 'konversi'] : lv === 2 ? ['kelPP', 'luasPP', 'persegi', 'sudut', 'konversi', 'balik'] : ['kelPP', 'persegi', 'balik', 'konversi', 'luasPP'])](r, lv) });
  SD.materi('sd3-geometri', {
    intuisi: R`**Keliling** adalah panjang jalan mengelilingi sebuah bangun, jadi kita **menjumlah semua sisinya**. **Luas** adalah banyak kotak satuan yang menutupi bagian dalamnya, jadi kita **mengalikan** baris dan kolom. Keliling diukur dalam cm, luas dalam cm² (kotak). **Sudut** adalah ukuran "bukaan" antara dua garis: tepat $90^\circ$ seperti pojok buku (siku-siku), lebih sempit disebut lancip, lebih lebar tetapi kurang dari $180^\circ$ disebut tumpul. Satuan juga bisa diubah: besar ke kecil dikali, kecil ke besar dibagi.`,
    konteks: R`Dipakai memagari kebun (keliling), memasang keramik (luas), dan membuat siku bangunan. Luas dan keliling adalah dasar luas segitiga dan lingkaran (Kelas 4-6), dan menjadi "luas di bawah kurva" ketika kita belajar integral.`,
    rumus: [
      [R`K=2\times(p+l)`, R`Keliling persegi panjang dengan panjang $p$ dan lebar $l$ (satuan panjang, misal cm).`],
      [R`L=p\times l`, R`Luas persegi panjang. Satuan kuadrat (cm$^2$). Dari sini $l=L\div p$ bila $p\neq0$.`],
      [R`K=4\times s,\qquad L=s\times s`, R`Persegi dengan sisi $s$. $L$ ditulis $s^2$.`],
      [R`0^\circ<\text{lancip}<90^\circ,\ \ \text{siku-siku}=90^\circ,\ \ 90^\circ<\text{tumpul}<180^\circ`, R`Jenis sudut. Sudut lurus tepat $180^\circ$.`],
      [R`1\text{ km}=1.000\text{ m},\ 1\text{ kg}=1.000\text{ g},\ 1\text{ jam}=60\text{ menit},\ 1\text{ minggu}=7\text{ hari}`, R`Satuan besar ke kecil dikali; kecil ke besar dibagi.`],
    ],
    contoh: [
      { judul: 'Keliling dan luas (pemanasan)', soal: R`Persegi panjang berukuran $6$ cm $\times$ $4$ cm. Hitung keliling dan luasnya.`,
        grafik: SD.fig(rect(6, 4, ''), R`Persegi panjang $6\times4$ cm dengan kotak satuan.`),
        langkah: [
          [R`K=6+4+6+4`, 'Keliling = jumlah semua sisi: dua panjang dan dua lebar.'],
          [R`K=20\ \text{cm}`, 'Atau 2 × (6 + 4) = 20.'],
          [R`L=6\times4`, 'Luas = banyak kotak = 4 baris × 6 kotak.'],
          [R`L=24\ \text{cm}^2`, 'Satuan luas dikuadratkan.'],
        ], hasil: R`$K=20$ cm, $L=24$ cm$^2$.`, cek: () => 6 + 4 + 6 + 4 === 20 && 2 * (6 + 4) === 20 && 6 * 4 === 24 },
      { judul: 'Mencari lebar dan jenis sudut (jebakan ujian)', soal: R`Luas persegi panjang $48$ cm$^2$, panjangnya $8$ cm. Berapa lebar dan kelilingnya? Lalu apakah sudut $120^\circ$ lancip atau tumpul?`,
        grafik: SD.fig(rect(8, 6, ''), R`Lebar $6$ cm didapat dari $48\div8$.`),
        langkah: [
          [R`l=L\div p`, 'Luas = p × l, jadi lebar = luas dibagi panjang.'],
          [R`l=48\div8=6`, 'Lebarnya 6 cm. Cek: 8 × 6 = 48.'],
          [R`K=2\times(8+6)=28`, 'Keliling memakai penjumlahan, bukan perkalian luas.'],
          [R`120^\circ>90^\circ`, 'Bandingkan dengan sudut siku-siku.'],
          [R`90^\circ<120^\circ<180^\circ`, 'Lebih dari 90° dan kurang dari 180°, jadi tumpul.'],
        ], hasil: R`$l=6$ cm, $K=28$ cm; sudut $120^\circ$ tumpul.`, cek: () => 48 / 8 === 6 && 2 * (8 + 6) === 28 && 120 > 90 && 120 < 180 },
    ],
    jebakan: [
      [R`Keliling persegi panjang $7\times3$ adalah $21$.`, R`$21$ itu luas. Keliling $=2\times(7+3)=20$ cm.`],
      [R`Luas persegi sisi $5$ cm adalah $20$ cm$^2$.`, R`$20$ itu keliling ($4\times5$). Luas $=5\times5=25$ cm$^2$.`],
      [R`$3$ km $=300$ m.`, R`$1$ km $=1.000$ m, jadi $3$ km $=3.000$ m.`],
      [R`Sudut $90^\circ$ disebut tumpul.`, R`$90^\circ$ tepat siku-siku. Tumpul harus lebih dari $90^\circ$.`],
    ],
    pra: ['sd2-ukur', 'sd2-kalibagi'], lanjut: ['sd4-geometri', 'sd6-lingkaran'],
  });

  // ======================================================= sd3-data
  const D = {
    batang(r, lv) {
      const ncat = r.int(4, lv === 1 ? 4 : 5), cats = r.pick([['Apel', 'Jeruk', 'Mangga', 'Pisang', 'Salak'], ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], ['Kucing', 'Ikan', 'Burung', 'Kelinci', 'Hamster']]).slice(0, ncat), step = lv === 1 ? 2 : 5, v = new Set();
      while (v.size < ncat) v.add(step * r.int(1, lv === 1 ? 6 : 8)); const vals = r.shuffle([...v]), max = Math.ceil(Math.max(...vals) / (step * 2)) * step * 2 + 0, q = r.pick(['maks', 'min', 'nilai', 'selisih', 'total']);
      const fig = Fig.bars({ cats, series: [{ name: 'Jumlah', vals }], max, step: max / 4 >= step ? Math.round(max / 4 / step) * step || step : step, ytitle: 'Banyak', caption: 'Diagram batang.' });
      const imax = vals.indexOf(Math.max(...vals)), imin = vals.indexOf(Math.min(...vals)), i = r.int(0, ncat - 1), j = (i + 1 + r.int(0, ncat - 2)) % ncat;
      if (q === 'maks') return SD.mc(r, { stem: 'Berdasarkan diagram batang (' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '), yang paling banyak adalah ….', ok: { text: cats[imax], why: 'Benar. ' + cats[imax] + ' = ' + vals[imax] + ' adalah batang tertinggi.' }, bad: cats.filter((_, k) => k !== imax).slice(0, 4).map((c) => ({ text: c, why: 'Batang ' + c + ' tidak yang tertinggi (' + vals[cats.indexOf(c)] + ' < ' + vals[imax] + ').' })), accept: null, intuition: 'Pada diagram batang, **batang tertinggi = nilai terbesar**. Baca angka di sumbu tegak.', steps: ['Pada diagram batang, makin tinggi batang makin besar nilainya.', 'Nilai tiap batang: ' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '.', 'Cari angka yang paling besar, yaitu ' + vals[imax] + '.', 'Pemilik angka itu adalah ' + cats[imax] + '.'], hints: ['Cari batang tertinggi.', 'Baca tinggi dari sumbu tegak.'], plot: fig, check: () => cats[vals.indexOf(Math.max(...vals))] === cats[imax] });
      if (q === 'min') return SD.mc(r, { stem: 'Berdasarkan diagram batang (' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '), yang paling sedikit adalah ….', ok: { text: cats[imin], why: 'Benar. ' + cats[imin] + ' = ' + vals[imin] + ' adalah batang terpendek.' }, bad: cats.filter((_, k) => k !== imin).slice(0, 4).map((c) => ({ text: c, why: 'Batang ' + c + ' lebih tinggi (' + vals[cats.indexOf(c)] + ' > ' + vals[imin] + ').' })), accept: null, intuition: '**Batang terpendek = nilai terkecil**.', steps: ['Pada diagram batang, batang terpendek berarti nilai terkecil.', 'Nilai tiap batang: ' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '.', 'Cari angka yang paling kecil, yaitu ' + vals[imin] + '.', 'Pemilik angka itu adalah ' + cats[imin] + '.'], hints: ['Cari batang terpendek.', 'Bandingkan tinggi batang.'], plot: fig, check: () => vals.indexOf(Math.min(...vals)) === imin });
      if (q === 'nilai') return SD.num(r, { stem: 'Diagram batang menunjukkan ' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '. Banyak ' + cats[i] + ' adalah ….', ans: vals[i], wrong: [[vals[i] + step, 'Batang ' + cats[i] + ' tepat setinggi ' + vals[i] + ', bukan ' + (vals[i] + step) + '.'], [vals[i] - step, 'Batang ' + cats[i] + ' tepat setinggi ' + vals[i] + '.'], [vals[j], 'Itu batang ' + cats[j] + ', bukan ' + cats[i] + '.'], [vals.reduce((a, b) => a + b, 0), 'Itu jumlah semua batang.']].filter((w) => w[0] >= 0), okWhy: 'Benar. Batang ' + cats[i] + ' = ' + vals[i] + '.', intuition: 'Tarik garis datar dari puncak batang ke sumbu tegak, lalu baca angkanya.', steps: ['Cari nama ' + cats[i] + ' di sumbu mendatar.', 'Ikuti batangnya sampai ujung atas.', 'Tarik garis lurus ke kiri menuju sumbu tegak.', 'Angka yang ditunjuk adalah ' + vals[i] + '.'], hints: ['Cari batang yang namanya sesuai.', 'Baca angka di sumbu tegak.'], plot: fig, check: () => vals[cats.indexOf(cats[i])] });
      if (q === 'selisih') return SD.num(r, { stem: 'Diagram batang menunjukkan ' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '. Selisih ' + cats[i] + ' dan ' + cats[j] + ' adalah ….', ans: Math.abs(vals[i] - vals[j]), wrong: [[vals[i] + vals[j], 'Itu jumlah. Selisih berarti dikurangkan.'], [vals[i], 'Itu hanya nilai ' + cats[i] + '.'], [vals[j], 'Itu hanya nilai ' + cats[j] + '.'], [Math.abs(vals[i] - vals[j]) + step, 'Hitung ulang pengurangannya.']].filter((w) => w[0] !== Math.abs(vals[i] - vals[j])), okWhy: 'Benar. |' + vals[i] + ' − ' + vals[j] + '| = ' + Math.abs(vals[i] - vals[j]) + '.', intuition: '**Selisih** = bilangan besar dikurangi bilangan kecil.', steps: ['Selisih berarti berapa lebih banyaknya.', 'Baca nilai ' + cats[i] + ': ' + vals[i] + '.', 'Baca nilai ' + cats[j] + ': ' + vals[j] + '.', 'Kurangkan yang besar dengan yang kecil.', Math.max(vals[i], vals[j]) + ' − ' + Math.min(vals[i], vals[j]) + ' = ' + Math.abs(vals[i] - vals[j]) + '.'], hints: ['Baca kedua batang.', 'Kurangi yang besar dengan yang kecil.'], plot: fig, check: () => Math.max(vals[i], vals[j]) - Math.min(vals[i], vals[j]) });
      const tot = vals.reduce((a, b) => a + b, 0);
      return SD.num(r, { stem: 'Diagram batang menunjukkan ' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '. Jumlah seluruhnya ada ….', ans: tot, wrong: [[tot - Math.min(...vals), 'Satu batang tidak ikut dijumlah.'], [Math.max(...vals), 'Itu batang tertinggi saja.'], [tot + step, 'Hitunganmu kelebihan.'], [Math.round(tot / ncat), 'Itu rata-rata kasar, bukan jumlah.']], okWhy: 'Benar. ' + vals.join(' + ') + ' = ' + tot + '.', intuition: 'Untuk mencari total, **baca semua batang lalu jumlahkan**.', steps: ['Total berarti semua batang digabung.', 'Baca tiap batang: ' + cats.map((c, k) => c + ' ' + vals[k]).join(', ') + '.', 'Jumlahkan satu per satu.', vals.join(' + ') + ' = ' + tot + '.'], hints: ['Baca semua batang.', 'Jumlahkan.'], plot: fig, check: () => { let s = 0; vals.forEach((x) => (s += x)); return s; } });
    },
    picto(r, lv) {
      const per = r.pick([2, 5, 10]), rows = [['Senin', 'Selasa', 'Rabu', 'Kamis'], ['Kelas A', 'Kelas B', 'Kelas C', 'Kelas D']][r.int(0, 1)].slice(0, r.int(3, 4)).map((l) => ({ label: l, n: per * r.int(1, 6) })), i = r.int(0, rows.length - 1), j = (i + 1) % rows.length, tot = rows.reduce((a, b) => a + b.n, 0), pairs = r.chance(0.5);
      const fig = Fig.picto({ rows, per, unit: 'buku', caption: 'Piktogram: satu lingkaran mewakili ' + per + '.' });
      return pairs ? SD.num(r, { stem: 'Piktogram buku terjual: ' + rows.map((x) => x.label + ' ' + x.n).join(', ') + '. Satu lingkaran mewakili ' + per + ' buku. Banyak buku terjual pada ' + rows[i].label + ' ….', ans: rows[i].n,
        wrong: [[rows[i].n / per, 'Itu banyak lingkaran. Setiap lingkaran mewakili ' + per + ' buku, jadi kalikan.'], [rows[i].n + per, 'Satu lingkaran kelebihan.'], [rows[j].n, 'Itu baris ' + rows[j].label + '.'], [tot, 'Itu jumlah semua baris.']].filter((w) => w[0] !== rows[i].n),
        okWhy: 'Benar. ' + rows[i].n / per + ' lingkaran × ' + per + ' = ' + rows[i].n + '.', intuition: 'Pada piktogram, **tiap gambar mewakili bilangan tertentu** (lihat keterangan). Hitung gambar, kalikan dengan nilainya.', steps: ['Pada diagram lambang, satu gambar mewakili beberapa benda.', 'Keterangan: 1 lingkaran = ' + per + '.', 'Hitung lingkaran pada baris ' + rows[i].label + ': ada ' + rows[i].n / per + '.', 'Kalikan banyak lingkaran dengan nilainya.', rows[i].n / per + ' × ' + per + ' = ' + rows[i].n + '.'], hints: ['Baca keterangan di bawah gambar.', 'Kalikan banyak lingkaran dengan nilainya.'], plot: fig, check: () => { let s = 0; for (let k = 0; k < rows[i].n / per; k++) s += per; return s; } })
        : SD.num(r, { stem: 'Piktogram: ' + rows.map((x) => x.label + ' ' + x.n).join(', ') + ' (1 lingkaran = ' + per + '). Jumlah seluruhnya ….', ans: tot,
          wrong: [[tot / per, 'Itu banyak lingkaran seluruhnya; kalikan ' + per + '.'], [tot - rows[0].n, 'Satu baris tidak ikut dijumlah.'], [Math.max(...rows.map((x) => x.n)), 'Itu hanya baris terbanyak.'], [tot + per, 'Kelebihan satu lingkaran.']].filter((w) => w[0] !== tot),
          okWhy: 'Benar. ' + rows.map((x) => x.n).join(' + ') + ' = ' + tot + '.', intuition: 'Jumlahkan nilai semua baris, atau hitung semua lingkaran lalu kalikan nilainya.', steps: ['Cari dulu nilai tiap baris, yaitu banyak lambang × ' + per + '.', 'Nilai tiap baris: ' + rows.map((x) => x.label + ' ' + x.n).join(', ') + '.', 'Gabungkan semua baris.', rows.map((x) => x.n).join(' + ') + ' = ' + tot + '.'], hints: ['Ubah tiap baris menjadi nilainya.', 'Jumlahkan.'], plot: fig, check: () => rows.map((x) => x.n).reduce((a, b) => a + b, 0) });
    },
    tabel(r, lv) {
      const items = r.pick([['Merah', 'Biru', 'Hijau', 'Kuning'], ['Bakso', 'Soto', 'Nasi goreng', 'Mie ayam']]), cnt = items.map(() => r.int(3, 12)), tot = cnt.reduce((a, b) => a + b, 0), i = r.int(0, 3), pick = r.pick(['lebih', 'jumlah']);
      const fig = Fig.table({ head: ['Pilihan', 'Banyak'], rows: items.map((c, k) => [c, cnt[k]]), caption: 'Tabel hasil pilihan siswa.' });
      return pick === 'lebih' ? SD.num(r, { stem: 'Tabel: ' + items.map((c, k) => c + ' ' + cnt[k]).join(', ') + '. Berapa siswa lebih banyak yang memilih ' + items[i] + ' dibanding ' + items[(i + 1) % 4] + '?', ans: Math.abs(cnt[i] - cnt[(i + 1) % 4]), wrong: [[cnt[i] + cnt[(i + 1) % 4], 'Itu jumlah. "Lebih banyak" berarti selisih.'], [cnt[i], 'Itu hanya nilai ' + items[i] + '.'], [tot, 'Itu jumlah semua pilihan.'], [Math.abs(cnt[i] - cnt[(i + 1) % 4]) + 1, 'Hitung ulang pengurangannya.']].filter((w) => w[0] !== Math.abs(cnt[i] - cnt[(i + 1) % 4])), okWhy: 'Benar. |' + cnt[i] + ' − ' + cnt[(i + 1) % 4] + '| = ' + Math.abs(cnt[i] - cnt[(i + 1) % 4]) + '.', intuition: '"**Lebih banyak dari**" artinya **selisih**: kurangi yang besar dengan yang kecil. Kalau hasil negatif, berarti justru lebih sedikit.', steps: ['Baca dulu kedua baris yang ditanyakan.', items[i] + ': ' + cnt[i] + '.', items[(i + 1) % 4] + ': ' + cnt[(i + 1) % 4] + '.', 'Selisih = yang besar dikurangi yang kecil.', Math.max(cnt[i], cnt[(i + 1) % 4]) + ' − ' + Math.min(cnt[i], cnt[(i + 1) % 4]) + ' = ' + Math.abs(cnt[i] - cnt[(i + 1) % 4]) + '.'], hints: ['Cari kedua nilai di tabel.', 'Kurangkan.'], plot: fig, check: () => Math.max(cnt[i], cnt[(i + 1) % 4]) - Math.min(cnt[i], cnt[(i + 1) % 4]) })
        : SD.num(r, { stem: 'Tabel: ' + items.map((c, k) => c + ' ' + cnt[k]).join(', ') + '. Banyak siswa yang disurvei ….', ans: tot, wrong: [[tot - cnt[0], 'Satu baris tak ikut dijumlah.'], [Math.max(...cnt), 'Itu nilai terbesar saja.'], [tot + 1, 'Selisih satu; ulangi penjumlahan.'], [tot - 1, 'Selisih satu; ulangi penjumlahan.']], okWhy: 'Benar. ' + cnt.join(' + ') + ' = ' + tot + '.', intuition: 'Jumlah seluruh responden = **jumlah semua baris tabel**.', steps: ['Total berarti semua baris digabung.', 'Angka tiap baris: ' + cnt.join(', ') + '.', 'Jumlahkan satu per satu.', cnt.join(' + ') + ' = ' + tot + '.'], hints: ['Ambil angka dari semua baris.', 'Jumlahkan.'], plot: fig, check: () => { let s = 0; cnt.forEach((x) => (s += x)); return s; } });
    },
  };
  SD.topic({ id: 'sd3-data', cls: 3, title: 'Penyajian data dasar', blurb: 'Membaca piktogram, diagram batang, dan tabel sederhana',
    gen: (r, lv) => D[r.pick(lv === 1 ? ['batang', 'picto'] : ['batang', 'picto', 'tabel', 'batang'])](r, lv) });
  SD.materi('sd3-data', {
    intuisi: R`Data adalah kumpulan keterangan, misalnya banyak buah yang terjual tiap hari. Supaya mudah dibaca, data digambar. **Piktogram** memakai gambar kecil, dan tiap gambar mewakili bilangan tertentu (baca keterangannya!). **Diagram batang** memakai batang: makin tinggi batang, makin besar nilainya, dan angkanya dibaca dari **sumbu tegak**. **Tabel** menyusun data rapi dalam baris. Dengan ketiganya kita bisa menjawab: mana yang paling banyak, berapa selisihnya, dan berapa jumlahnya.`,
    konteks: R`Dipakai membaca grafik berita, nilai ulangan, dan laporan penjualan. Ini awal statistika (tabel frekuensi, diagram garis, mean/median/modus di Kelas 5-6) dan analisis data di perkuliahan.`,
    rumus: [
      [R`\text{nilai}=\text{banyak gambar}\times\text{nilai tiap gambar}`, R`Pada piktogram. Keterangan "1 gambar = $k$" wajib dibaca dahulu.`],
      [R`\text{selisih}=\text{terbesar}-\text{terkecil}`, R`Untuk membandingkan dua nilai (hasil tak pernah negatif bila yang besar didahulukan).`],
      [R`\text{jumlah}=n_1+n_2+\dots+n_k`, R`Total semua kategori pada diagram batang atau tabel.`],
      [R`\text{terbanyak}=\text{batang tertinggi},\quad\text{tersedikit}=\text{batang terpendek}`, R`Hanya membaca, tanpa menghitung.`],
      [R`\text{rentang sumbu}:\ 0,\ s,\ 2s,\ \dots`, R`Sumbu tegak berskala tetap $s$; baca nilai antara dua garis dengan cermat.`],
    ],
    contoh: [
      { judul: 'Membaca diagram batang (pemanasan)', soal: R`Diagram menunjukkan buah terjual: Apel $10$, Jeruk $20$, Mangga $15$. Buah apa yang paling banyak, dan berapa jumlah seluruhnya?`,
        grafik: SD.fig(Fig.bars({ cats: ['Apel', 'Jeruk', 'Mangga'], series: [{ name: 'Jumlah', vals: [10, 20, 15] }], max: 20, step: 5, ytitle: 'Banyak' }), R`Batang tertinggi: Jeruk.`),
        langkah: [
          [R`10,\ 20,\ 15`, 'Baca tinggi tiap batang pada sumbu tegak.'],
          [R`20>15>10`, 'Bandingkan: batang Jeruk paling tinggi.'],
          [R`10+20+15`, 'Jumlah seluruhnya = jumlah semua batang.'],
          [R`10+20+15=45`, 'Hitung: 10 + 20 = 30, lalu 30 + 15 = 45.'],
        ], hasil: R`Jeruk terbanyak; jumlah $45$.`, cek: () => 10 + 20 + 15 === 45 && Math.max(10, 20, 15) === 20 },
      { judul: 'Piktogram dengan skala (jebakan ujian)', soal: R`Pada piktogram, Senin $3$ lingkaran, Selasa $5$ lingkaran, $1$ lingkaran $=10$ buku. Berapa selisih buku terjual Selasa dan Senin?`,
        grafik: SD.fig(Fig.picto({ rows: [{ label: 'Senin', n: 30 }, { label: 'Selasa', n: 50 }], per: 10, unit: 'buku' }), R`Setiap lingkaran $=10$ buku.`),
        langkah: [
          [R`1\ \text{lingkaran}=10\ \text{buku}`, 'Baca keterangan dulu. Banyak gambar bukan banyak buku.'],
          [R`3\times10=30`, 'Senin: 3 lingkaran × 10 = 30 buku.'],
          [R`5\times10=50`, 'Selasa: 5 lingkaran × 10 = 50 buku.'],
          [R`50-30=20`, 'Selisih = yang besar dikurangi yang kecil.'],
          [R`(5-3)\times10=20`, 'Cek cepat: selisih lingkaran 2 × 10 = 20.'],
        ], hasil: R`Selisihnya $20$ buku.`, cek: () => 5 * 10 - 3 * 10 === 20 },
    ],
    jebakan: [
      [R`Senin $3$ lingkaran berarti $3$ buku.`, R`Lihat keterangan: tiap lingkaran mewakili $10$, jadi $3\times10=30$ buku.`],
      [R`Selisih $50$ dan $30$ adalah $80$.`, R`Selisih dikurangkan: $50-30=20$. $80$ itu jumlah.`],
      [R`Batang antara garis $10$ dan $20$ pasti bernilai $15$.`, R`Lihat skala sumbunya. Bila garis tiap $5$, tengahnya $15$; bila tiap $2$, nilainya bisa $12$ atau $14$. Baca skala dulu.`],
      [R`Kategori paling banyak adalah yang namanya paling panjang di sumbu mendatar.`, R`Yang terbanyak adalah batang **tertinggi**, bukan urutan nama.`],
    ],
    pra: ['sd2-cacah', 'sd2-bersusun'], lanjut: ['sd5-statistika', 'sd6-pemusatan'],
  });
})();

;
