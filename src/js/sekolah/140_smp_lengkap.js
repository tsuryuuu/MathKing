/* smp_lengkap.js: sub-materi SMP yang belum ada: penyajian data (kelas 7), prisma & limas (kelas 8). */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const jml = (a) => a.reduce((x, y) => x + y, 0);

  // ======================================================= smp7-data
  const TEMA = [['Pengunjung perpustakaan', ['Sen', 'Sel', 'Rab', 'Kam', 'Jum']], ['Penjualan buku per bulan', ['Jan', 'Feb', 'Mar', 'Apr', 'Mei']], ['Siswa per ekskul', ['Basket', 'Tari', 'PMR', 'Musik', 'Silat']], ['Panen (kuintal)', ['2021', '2022', '2023', '2024', '2025']]];
  const data = (r, garis) => { const [judul, cats] = r.pick(garis ? [TEMA[0], TEMA[1], TEMA[3]] : TEMA), v = r.shuffle(deret(19, 2)).slice(0, 5).map((x) => x * 5); return { judul, cats, v, gb: garis ? Fig.linechart({ cats, vals: v, max: 100, step: 20, caption: judul }) : Fig.bars({ cats, series: [{ name: judul, vals: v }], max: 100, step: 20, caption: judul }) }; };
  const SEKTOR = ['futsal', 'musik', 'tari', 'robotik'];
  const D = {
    batang(r, lv) {
      const d = data(r, r.chance(0.5)), tipe = r.pick(lv === 1 ? ['total', 'selisih'] : ['total', 'selisih', 'rata', 'persen']), maks = Math.max(...d.v), min = Math.min(...d.v), i = r.int(0, 4), T = jml(d.v);
      const ans = tipe === 'total' ? T : tipe === 'selisih' ? maks - min : tipe === 'rata' ? T / 5 : Math.round((d.v[i] / T) * 1000) / 10;
      const tanya = { total: 'Jumlah seluruh data pada diagram adalah ….', selisih: 'Selisih nilai tertinggi dan terendah adalah ….', rata: 'Rata-rata nilai pada diagram adalah ….', persen: 'Berapa persen bagian ' + d.cats[i] + ' dari seluruh data? (bulatkan satu angka desimal)' }[tipe];
      return SD.num(r, { stem: 'Perhatikan diagram **' + d.judul + '**: ' + d.cats.map((c, j) => c + ' ' + d.v[j]).join(', ') + '. ' + tanya, ans, fmt: (v) => id(v) + (tipe === 'persen' ? '%' : ''),
        wrong: [[tipe === 'total' ? T - d.v[4] : tipe === 'selisih' ? maks + min : tipe === 'rata' ? T : d.v[i], tipe === 'total' ? 'Ada satu data yang terlewat.' : tipe === 'selisih' ? 'Selisih berarti dikurangi.' : tipe === 'rata' ? 'Belum dibagi banyak data.' : 'Itu nilainya, belum dijadikan persen.'], [tipe === 'rata' ? T / 4 : ans + 5, tipe === 'rata' ? 'Banyak datanya 5.' : 'Periksa lagi penjumlahannya.'], [tipe === 'selisih' ? maks : tipe === 'persen' ? Math.round((d.v[i] / (T - d.v[i])) * 1000) / 10 : maks, tipe === 'persen' ? 'Pembaginya seluruh data.' : 'Itu nilai tertinggi saja.'], [ans - 5, 'Hitung ulang.']],
        okWhy: 'Benar.', intuition: 'Diagram hanyalah tabel yang digambar. Baca dulu tiap nilainya, baru diolah.',
        steps: ['Nilainya: ' + d.v.join(', ') + '.', tipe === 'total' ? 'Jumlahnya $' + d.v.join('+') + '=' + T + '$.' : tipe === 'selisih' ? '$' + maks + '-' + min + '=' + ans + '$.' : tipe === 'rata' ? '$' + T + R`\div 5=` + String(ans).replace('.', '{,}') + '$.' : '$' + R`\dfrac{` + d.v[i] + '}{' + T + R`}\times 100\%\approx ` + String(ans).replace('.', '{,}') + R`\%$.`], hints: ['Baca nilai tiap kategori.', tipe === 'persen' ? 'Bagian dibagi total, kali 100.' : 'Perhatikan yang ditanyakan.'], plot: d.gb,
        check: () => { const u = d.v.slice().sort((a, b) => a - b); return tipe === 'total' ? u.reduce((a, b) => a + b, 0) : tipe === 'selisih' ? u[4] - u[0] : tipe === 'rata' ? u.map((x) => x / 5).reduce((a, b) => a + b, 0) : Math.round((100 * d.v[i] / u.reduce((a, b) => a + b, 0)) * 10) / 10; } });
    },
    naik(r) {
      const d = data(r, true), beda = deret(4).map((i) => d.v[i + 1] - d.v[i]), best = Math.max(...beda);
      if (best <= 0 || beda.filter((x) => x === best).length > 1) return D.naik(r);
      const i = beda.indexOf(best), nama = (j) => d.cats[j] + ' ke ' + d.cats[j + 1];
      return SD.mc(r, { stem: 'Data **' + d.judul + '**: ' + d.cats.map((c, j) => c + ' ' + d.v[j]).join(', ') + '. Kenaikan **terbesar** terjadi dari ….', ok: { text: nama(i), why: 'Benar. Naik ' + best + '.' },
        bad: deret(4).filter((j) => j !== i).map((j) => ({ text: nama(j), why: beda[j] > 0 ? 'Naiknya hanya ' + beda[j] + '.' : 'Di bagian ini datanya turun.' })), accept: null,
        intuition: 'Pada diagram garis, kenaikan terbesar adalah ruas yang menanjak paling curam.', steps: ['Hitung perubahan tiap ruas: ' + beda.join(', ') + '.', 'Yang terbesar ' + best + ', yaitu ' + nama(i) + '.'], hints: ['Kurangi data sesudah dengan data sebelumnya.', 'Cari ruas paling curam.'], plot: d.gb, check: () => deret(4).every((j) => j === i || d.v[j + 1] - d.v[j] < d.v[i + 1] - d.v[i]) });
    },
    lingkaran(r, lv) {
      let sudut; do { sudut = [r.int(3, 9), r.int(3, 9), r.int(3, 9)].map((x) => x * 10); sudut.push(360 - jml(sudut)); } while (sudut[3] < 30);
      const total = r.int(2, lv === 1 ? 5 : 12) * 36, i = r.int(0, 3), tipe = r.pick(lv === 1 ? ['banyak'] : lv === 2 ? ['banyak', 'sudut'] : ['total', 'sudut', 'banyak']), n = sudut.map((s) => (s / 360) * total), ans = tipe === 'banyak' ? n[i] : tipe === 'sudut' ? sudut[i] : total;
      const lain = [0, 1, 2, 3].filter((j) => j !== i);
      const stem = tipe === 'banyak' ? 'Diagram lingkaran ekskul ' + total + ' siswa: sudut ' + SEKTOR[i] + ' adalah $' + sudut[i] + R`^\circ$. Berapa siswa yang ikut ` + SEKTOR[i] + '?'
        : tipe === 'sudut' ? 'Dari ' + total + ' siswa, ' + n[i] + ' memilih ' + SEKTOR[i] + '. Berapa derajat sudut juring ' + SEKTOR[i] + ' pada diagram lingkaran?'
        : 'Pada diagram lingkaran, juring ' + SEKTOR[i] + ' bersudut $' + sudut[i] + R`^\circ$ dan mewakili ` + n[i] + ' siswa. Berapa jumlah seluruh siswa?';
      return SD.num(r, { stem, ans, fmt: (v) => id(v) + (tipe === 'sudut' ? '°' : ''),
        wrong: [[tipe === 'banyak' ? sudut[i] : tipe === 'sudut' ? n[i] : n[i] * 4, tipe === 'total' ? 'Juringnya belum tentu seperempat lingkaran.' : 'Derajat dan banyak siswa bukan angka yang sama.'], [tipe === 'banyak' ? Math.round((sudut[i] / 100) * total) : tipe === 'sudut' ? Math.round((n[i] / total) * 100) : total + n[i], tipe === 'total' ? 'Jumlahkan lewat perbandingan sudut.' : 'Satu lingkaran penuh 360°, bukan 100.'], [ans + 10, 'Hitung ulang perbandingannya.'], [tipe === 'sudut' ? sudut[lain[0]] : ans + total / 36, 'Periksa juring mana yang ditanya.']],
        okWhy: 'Benar.', intuition: 'Sudut juring sebanding dengan banyaknya data: seluruh lingkaran $360^\\circ$ mewakili seluruh siswa.',
        steps: [R`$\dfrac{\text{sudut}}{360^\circ}=\dfrac{\text{bagian}}{\text{total}}$.`, tipe === 'banyak' ? '$' + R`\dfrac{` + sudut[i] + '}{360}' + R`\times ` + total + '=' + ans + '$.' : tipe === 'sudut' ? '$' + R`\dfrac{` + n[i] + '}{' + total + R`}\times 360^\circ=` + ans + R`^\circ$.` : '$' + n[i] + R`\times\dfrac{360}{` + sudut[i] + '}=' + ans + '$.'], hints: ['Satu lingkaran = 360°.', 'Pakai perbandingan senilai.'],
        plot: Fig.table({ head: ['Ekskul', 'Sudut'], rows: SEKTOR.map((s, j) => [s, tipe === 'sudut' && j === i ? '?' : sudut[j] + '°']), alt: 'Sudut juring' }),
        check: () => (tipe === 'banyak' ? (sudut[i] * total) / 360 : tipe === 'sudut' ? (n[i] * 360) / total : (n[i] * 360) / sudut[i]) });
    },
    jenis(r) {
      const K = [['perkembangan suhu badan pasien tiap jam', 'Diagram garis', 'Garis menunjukkan perubahan dari waktu ke waktu.'], ['perkembangan jumlah penduduk selama 10 tahun', 'Diagram garis', 'Garis menunjukkan perubahan dari waktu ke waktu.'], ['bagian uang saku untuk tiap keperluan dari seluruhnya', 'Diagram lingkaran', 'Lingkaran menunjukkan bagian terhadap keseluruhan.'], ['persentase suara tiap calon dari seluruh pemilih', 'Diagram lingkaran', 'Lingkaran menunjukkan bagian terhadap keseluruhan.'], ['membandingkan banyak siswa di lima ekskul', 'Diagram batang', 'Batang memudahkan membandingkan antar kategori.'], ['membandingkan hasil panen enam desa', 'Diagram batang', 'Batang memudahkan membandingkan antar kategori.'], ['daftar lengkap nilai tiap siswa beserta namanya', 'Tabel', 'Tabel menyimpan nilai persisnya satu per satu.']];
      const [hal, jawab, kenapa] = r.pick(K);
      return SD.mc(r, { stem: 'Penyajian data yang **paling tepat** untuk ' + hal + ' adalah ….', ok: { text: jawab, why: 'Benar. ' + kenapa }, bad: ['Diagram garis', 'Diagram lingkaran', 'Diagram batang', 'Tabel', 'Bentuk aljabar'].filter((x) => x !== jawab).map((x) => ({ text: x, why: 'Kurang tepat. ' + kenapa })), accept: null,
        intuition: 'Pilih gambar sesuai pertanyaan: berubah terhadap waktu, bagian dari keseluruhan, atau perbandingan antar kelompok?', steps: ['Lihat tujuan penyajiannya.', kenapa], hints: ['Apakah ada urutan waktu?', 'Apakah yang dilihat bagian dari keseluruhan?'], plot: Fig.table({ head: ['Tujuan', 'Bentuk'], rows: [['perubahan', 'garis'], ['bagian', 'lingkaran'], ['banding', 'batang']], alt: 'Panduan memilih diagram' }), check: () => K.some((x) => x[0] === hal && x[1] === jawab) });
    },
  };

  // ======================================================= smp8-ruang
  const ALAS = [['segitiga', 3], ['segiempat', 4], ['segilima', 5], ['segienam', 6], ['segitujuh', 7], ['segidelapan', 8]];
  const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]];
  const RU = {
    unsur(r, lv) {
      const [nama, n] = r.pick(ALAS), bangun = r.pick(['prisma', 'limas']), apa = r.pick(['rusuk', 'titik sudut', 'sisi']), ans = bangun === 'prisma' ? { rusuk: 3 * n, 'titik sudut': 2 * n, sisi: n + 2 }[apa] : { rusuk: 2 * n, 'titik sudut': n + 1, sisi: n + 1 }[apa], k = lv === 3 ? r.int(2, 5) : 1;
      return SD.num(r, { stem: 'Berapa banyak ' + apa + (k > 1 ? ' seluruhnya pada ' + k + ' buah ' : ' pada ') + bangun + ' ' + nama + '?', ans: k * ans,
        wrong: [[k * 3 * n, 'Cek lagi: itu rusuk prisma.'], [k * 2 * n, 'Cek lagi jenis bangun dan unsurnya.'], [k * (n + 2), 'Itu banyak sisi prisma.'], [k * (n + 1), 'Itu banyak sisi limas.'], [k * n, 'Itu banyak sisi alasnya saja.']].filter((w) => w[0] !== k * ans),
        okWhy: 'Benar.', intuition: bangun === 'prisma' ? 'Prisma punya dua alas kembar yang dihubungkan rusuk tegak.' : 'Limas punya satu alas, dan semua titik alas bertemu di satu puncak.',
        steps: [bangun === 'prisma' ? 'Prisma segi-$n$: sisi $n+2$, rusuk $3n$, titik sudut $2n$.' : 'Limas segi-$n$: sisi $n+1$, rusuk $2n$, titik sudut $n+1$.', 'Untuk $n=' + n + '$' + (k > 1 ? ' dan ' + k + ' bangun' : '') + ': $' + k * ans + '$.'], hints: ['Alasnya segi berapa?', 'Bayangkan atau gambar bangunnya.'], plot: Fig.solid({ type: bangun }),
        check: () => { let sisi = 0, rusuk = 0, titik = 0; if (bangun === 'prisma') { sisi = 2; for (let i = 0; i < n; i++) { sisi++; rusuk += 3; titik += 2; } } else { sisi = 1; titik = 1; for (let i = 0; i < n; i++) { sisi++; rusuk += 2; titik++; } } return k * { rusuk, 'titik sudut': titik, sisi }[apa]; } });
    },
    volume(r, lv) {
      const bangun = r.pick(['prisma', 'limas']), alas = r.pick(['segitiga', 'persegi', 'persegi panjang']), a = r.int(3, lv === 1 ? 10 : 20), b = r.int(3, lv === 1 ? 10 : 18), t = r.int(2, lv === 1 ? 8 : 15) * 3;
      const L = alas === 'segitiga' ? (a * b) / 2 : alas === 'persegi' ? a * a : a * b, V = bangun === 'prisma' ? L * t : (L * t) / 3, balik = lv === 3, ans = balik ? t : V;
      const ukur = alas === 'segitiga' ? 'alas segitiga dengan alas ' + a + ' cm dan tinggi segitiga ' + b + ' cm' : alas === 'persegi' ? 'alas persegi dengan sisi ' + a + ' cm' : 'alas persegi panjang ' + a + ' cm × ' + b + ' cm';
      return SD.num(r, { stem: (balik ? 'Volume sebuah ' + bangun + ' ' + id(V) + ' cm³ dengan ' + ukur + '. Berapa cm tinggi ' + bangun + 'nya?' : 'Sebuah ' + bangun + ' memiliki ' + ukur + ' dan tinggi ' + bangun + ' ' + t + ' cm. Volumenya (cm³) adalah ….'), ans,
        wrong: balik ? [[bangun === 'limas' ? t / 3 : t * 3, bangun === 'limas' ? 'Limas: volume dikali 3 dulu.' : 'Prisma tidak memakai sepertiga.'], [t * 2, 'Periksa lagi luas alasnya.'], [t + 3, 'Hitung ulang pembagiannya.'], [t / 2, 'Periksa lagi luas alasnya.']] : [[bangun === 'limas' ? L * t : (L * t) / 3, bangun === 'limas' ? 'Limas harus dikali sepertiga.' : 'Prisma tidak memakai sepertiga.'], [V * 2, alas === 'segitiga' ? 'Luas segitiga perlu dibagi 2.' : 'Terhitung dua kali.'], [(a + b) * t, 'Luas alas bukan hasil penjumlahan.'], [V / 2, 'Periksa lagi luas alasnya.']],
        okWhy: 'Benar.', intuition: 'Prisma adalah tumpukan alas yang sama setinggi $t$. Limas dengan alas dan tinggi yang sama isinya sepertiga prisma.',
        steps: ['Luas alas $=' + String(L).replace('.', '{,}') + R`\text{ cm}^2$.`, bangun === 'prisma' ? R`$V=L_{alas}\times t$.` : R`$V=\tfrac13 L_{alas}\times t$.`, balik ? '$t=' + (bangun === 'limas' ? R`\dfrac{3\times ` + V + '}{' + L + '}' : R`\dfrac{` + V + '}{' + L + '}') + '=' + t + '$ cm.' : '$V=' + (bangun === 'limas' ? R`\tfrac13\times ` : '') + L + R`\times ` + t + '=' + String(V).replace('.', '{,}') + '$ cm³.'], hints: ['Hitung luas alas dulu.', bangun === 'limas' ? 'Jangan lupa sepertiga.' : 'Kalikan dengan tinggi prisma.'], plot: Fig.solid({ type: bangun }),
        check: () => (balik ? (bangun === 'limas' ? (3 * V) / L : V / L) : jml(deret(t).map(() => L)) / (bangun === 'limas' ? 3 : 1)) });
    },
    luas(r, lv) {
      const bangun = r.pick(['prisma', 'limas']);
      if (bangun === 'prisma') {
        const [a, b, c] = r.pick(TRIPEL.slice(0, lv === 1 ? 3 : 7)), t = r.int(3, lv === 3 ? 25 : 12), ans = a * b + (a + b + c) * t;
        return SD.num(r, { stem: 'Prisma tegak beralas segitiga siku-siku dengan sisi ' + a + ' cm, ' + b + ' cm, dan ' + c + ' cm. Tinggi prisma ' + t + ' cm. Luas permukaannya (cm²) adalah ….', ans,
          wrong: [[(a * b) / 2 + (a + b + c) * t, 'Alas prisma ada dua.'], [(a + b + c) * t, 'Itu baru selimutnya.'], [(a * b / 2) * t, 'Itu volumenya.'], [2 * a * b + (a + b + c) * t, 'Luas segitiga perlu dibagi 2.']],
          okWhy: 'Benar.', intuition: 'Bongkar prisma menjadi jaring-jaring: dua alas kembar ditambah persegi panjang di sekelilingnya.',
          steps: [R`Dua alas: $2\times\tfrac12\times ` + a + R`\times ` + b + '=' + a * b + '$.', 'Selimut: keliling alas kali tinggi $=' + (a + b + c) + R`\times ` + t + '=' + (a + b + c) * t + '$.', 'Jumlahnya $' + ans + '$ cm².'], hints: ['Ada berapa sisi prisma segitiga?', 'Selimut = keliling alas × tinggi.'], plot: Fig.solid({ type: 'prisma' }), check: () => 2 * (a * b / 2) + a * t + b * t + c * t });
      }
      const [x, y, s] = r.pick(TRIPEL.slice(0, lv === 1 ? 3 : 7)), a = 2 * x, ans = a * a + 2 * a * s, cariTs = lv === 3 && r.chance(0.5);
      return SD.num(r, { stem: 'Limas persegi dengan sisi alas ' + a + ' cm dan ' + (cariTs ? 'tinggi limas ' + y + ' cm. Panjang tinggi sisi tegaknya (cm) adalah ….' : 'tinggi sisi tegak ' + s + ' cm. Luas permukaannya (cm²) adalah ….'), ans: cariTs ? s : ans,
        wrong: cariTs ? [[x + y, 'Pakai Pythagoras, bukan dijumlahkan.'], [y, 'Itu tinggi limas, bukan tinggi sisi tegak.'], [Math.round(Math.sqrt(a * a + y * y) * 100) / 100, 'Alasnya setengah sisi, bukan sisi penuh.'], [s + 1, 'Kelebihan satu.']] : [[a * a + a * s / 2, 'Sisi tegaknya ada empat.'], [2 * a * s, 'Alasnya belum ditambahkan.'], [a * a + 4 * a * s, 'Luas segitiga perlu dibagi 2.'], [a * a * s / 3, 'Itu seperti menghitung volume.']],
        okWhy: 'Benar.', intuition: 'Limas persegi terdiri dari satu alas persegi dan empat segitiga kembar. Tinggi segitiga itu adalah sisi miring dari tinggi limas dan setengah sisi alas.',
        steps: cariTs ? ['Setengah sisi alas $=' + x + '$.', R`$t_s=\sqrt{` + x + '^2+' + y + '^2}=' + s + '$ cm.'] : ['Alas: $' + a + '^2=' + a * a + '$.', R`Empat sisi tegak: $4\times\tfrac12\times ` + a + R`\times ` + s + '=' + 2 * a * s + '$.', 'Jumlahnya $' + ans + '$ cm².'], hints: cariTs ? ['Gambar segitiga siku-siku di dalam limas.', 'Alasnya setengah sisi.'] : ['Alas ditambah empat segitiga.', 'Luas segitiga setengah alas kali tinggi.'], plot: Fig.solid({ type: 'limas' }),
        check: () => (cariTs ? Math.hypot(x, y) : a * a + 4 * (a * s / 2)) });
    },
  };

  const daftar = (idt, cls, title, blurb, jenis, level) => SD.topic({ id: idt, cls, title, blurb, gen: (r, lv) => jenis[r.pick(level[lv - 1])](r, lv) });
  daftar('smp7-data', 7, 'Penyajian data', 'Tabel, diagram batang, garis, dan lingkaran: membaca serta mengolahnya', D, [['batang', 'lingkaran', 'jenis'], ['batang', 'lingkaran', 'naik', 'jenis'], ['batang', 'lingkaran', 'naik']]);
  daftar('smp8-ruang', 8, 'Prisma dan limas', 'Unsur, luas permukaan, dan volume bangun ruang sisi datar', RU, [['unsur', 'volume', 'luas'], ['volume', 'luas', 'unsur'], ['luas', 'volume', 'unsur']]);

  SD.materi('smp7-data', {
    intuisi: R`Deretan angka sulit dibaca, maka kita **menyajikannya**. **Tabel** menyimpan angka persisnya, **diagram batang** membandingkan kelompok, **diagram garis** menunjukkan perubahan terhadap waktu, dan **diagram lingkaran** menunjukkan bagian dari keseluruhan.`,
    konteks: R`Laporan nilai, hasil survei, grafik cuaca, berita ekonomi, dan dasbor aplikasi.`,
    rumus: [
      [R`\text{sudut juring}=\dfrac{\text{frekuensi}}{\text{total}}\times 360^\circ`, R`Seluruh lingkaran mewakili seluruh data.`, 'Sudut juring diagram lingkaran'],
      [R`\text{persen}=\dfrac{\text{bagian}}{\text{total}}\times 100\%`, R`Pembaginya selalu seluruh data.`, 'Persentase data'],
      [R`\text{perubahan}=\text{data sesudah}-\text{data sebelum}`, R`Positif berarti naik, negatif berarti turun.`, 'Perubahan antar waktu'],
    ],
    contoh: [
      { judul: 'Sudut juring', soal: R`Dari $40$ siswa, $10$ memilih basket. Berapa sudut juringnya?`, grafik: Fig.table({ head: ['Ekskul', 'Siswa'], rows: [['basket', 10], ['lainnya', 30]], alt: 'Data ekskul' }), langkah: [[R`\dfrac{10}{40}=\dfrac14`, 'Bagian dari seluruhnya.'], [R`\dfrac14\times360^\circ`, 'Kalikan dengan satu lingkaran.'], [R`90^\circ`, 'Sudut siku-siku.']], hasil: R`$90^\circ$`, cek: () => (10 / 40) * 360 === 90 },
      { judul: 'Membaca garis', soal: R`Pengunjung: Sen $20$, Sel $35$, Rab $30$. Kapan naik?`, grafik: Fig.linechart({ cats: ['Sen', 'Sel', 'Rab'], vals: [20, 35, 30], max: 40, step: 10 }), langkah: [[R`35-20=15`, 'Senin ke Selasa.'], [R`30-35=-5`, 'Selasa ke Rabu.'], [R`+15`, 'Hanya ruas pertama yang naik.']], hasil: R`Naik $15$ dari Senin ke Selasa.`, cek: () => 35 - 20 === 15 && 30 - 35 === -5 },
    ],
    jebakan: [[R`Satu lingkaran bernilai $100^\circ$.`, R`Satu lingkaran $360^\circ$; yang $100$ itu persen.`], [R`Diagram garis cocok untuk data apa saja.`, R`Garis paling pas untuk data berurutan waktu.`], [R`Batang yang tinggi selalu berarti selisih besar.`, R`Cek skala sumbunya, apalagi bila tidak mulai dari nol.`]],
    pra: ['sd5-statistika', 'sd5-persen'], lanjut: ['smp8-statpeluang'],
  });
  SD.materi('smp8-ruang', {
    intuisi: R`**Prisma** punya dua alas yang kembar dan sejajar, dihubungkan sisi tegak, seperti bungkus cokelat segitiga. **Limas** punya satu alas dan semua sisi tegaknya bertemu di **puncak**, seperti piramida. Kubus dan balok juga termasuk prisma.`,
    konteks: R`Menghitung bahan kemasan, atap rumah, tenda, isi wadah, dan bentuk bangunan.`,
    rumus: [
      [R`V_{prisma}=L_{alas}\times t`, R`Alas ditumpuk setinggi $t$.`, 'Volume prisma'],
      [R`V_{limas}=\tfrac13\,L_{alas}\times t`, R`Sepertiga prisma dengan alas dan tinggi sama.`, 'Volume limas'],
      [R`L_{prisma}=2L_{alas}+K_{alas}\times t`, R`Dua alas ditambah selimut.`, 'Luas permukaan prisma'],
      [R`L_{limas}=L_{alas}+\sum L_{\text{sisi tegak}}`, R`Alas ditambah semua segitiganya.`, 'Luas permukaan limas'],
    ],
    contoh: [
      { judul: 'Volume limas', soal: R`Limas persegi sisi $6$ cm, tinggi $10$ cm. Volumenya?`, grafik: Fig.solid({ type: 'limas' }), langkah: [[R`L=6^2=36`, 'Luas alas.'], [R`V=\tfrac13\times36\times10`, 'Rumus limas.'], [R`V=120`, 'Satuan kubik.']], hasil: R`$120$ cm³`, cek: () => (36 * 10) / 3 === 120 },
      { judul: 'Luas prisma', soal: R`Alas segitiga $3,4,5$ cm, tinggi prisma $10$ cm.`, grafik: Fig.solid({ type: 'prisma' }), langkah: [[R`2\times\tfrac12\times3\times4=12`, 'Dua alas.'], [R`(3+4+5)\times10=120`, 'Selimut.'], [R`12+120=132`, 'Jumlahkan.']], hasil: R`$132$ cm²`, cek: () => 12 + 120 === 132 },
    ],
    jebakan: [[R`Volume limas $=L_{alas}\times t$.`, R`Harus dikali $\tfrac13$.`], [R`Tinggi limas sama dengan tinggi sisi tegak.`, R`Tinggi sisi tegak lebih panjang: sisi miring segitiga siku-siku.`], [R`Prisma segitiga punya $3$ sisi.`, R`Ada $5$: tiga sisi tegak dan dua alas.`]],
    pra: ['sd6-ruang', 'smp8-pythagoras'], lanjut: ['smp9-lengkung'],
  });
})();
