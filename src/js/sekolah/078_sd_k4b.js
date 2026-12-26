/* sd_k4b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = (head, rows, cap) => Fig.table({ head, rows, caption: cap, alt: 'Tabel ' + head.join(', ') });
  const G = {
    luasSeg(r, lv) {
      const a = r.int(3, lv === 1 ? 10 : 20), t = r.int(2, lv === 1 ? 8 : 14), A = a % 2 && t % 2 ? a + 1 : a, area = (A * t) / 2;
      return SD.num(r, { stem: 'Segitiga dengan alas ' + A + ' cm dan tinggi ' + t + ' cm. Luasnya … cm².', ans: area, unit: 'cm²',
        wrong: [[A * t, 'Itu luas persegi panjang dengan alas dan tinggi yang sama. Segitiga adalah **setengah**nya.'], [A + t, 'Kamu menjumlah. Luas = ½ × alas × tinggi.'], [(A * t) / 4, 'Dibagi dua kali. Cukup dikali ½ satu kali.'], [A + t + Math.round(Math.hypot(A, t)), 'Itu mirip keliling. Luas = ½ × a × t.']].filter((w) => w[0] !== area),
        okWhy: 'Benar. ½ × ' + A + ' × ' + t + ' = ' + area + ' cm².', intuition: 'Dua segitiga yang sama bisa disusun menjadi **satu persegi panjang** berukuran alas × tinggi. Jadi satu segitiga = **setengah** persegi panjang itu.', steps: ['Segitiga mengisi tepat setengah persegi panjang yang alas dan tingginya sama.', 'Luas persegi panjangnya: ' + A + ' × ' + t + ' = ' + A * t + '.', 'Ambil setengahnya: ' + A * t + ' ÷ 2 = ' + area + '.', 'Rumus singkatnya: ½ × alas × tinggi.', 'Luas segitiga ' + area + ' cm².'], hints: ['Segitiga = setengah persegi panjang.', '½ × alas × tinggi.'], plot: Fig.triangle({ a: A, t, unit: 'cm', caption: 'Tinggi tegak lurus alas.' }), check: () => { let s = 0; for (let i = 0; i < t; i++) s += A; return s / 2; } });
    },
    kelSeg(r, lv) {
      const t = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]], [x, y, z] = r.pick(lv === 1 ? t.slice(0, 2) : t), n = x + y + z;
      return SD.num(r, { stem: 'Segitiga memiliki sisi ' + x + ' cm, ' + y + ' cm, dan ' + z + ' cm. Kelilingnya … cm.', ans: n, unit: 'cm',
        wrong: [[x * y / 2, 'Itu luas segitiga siku-siku (½ × ' + x + ' × ' + y + '). Keliling = jumlah ketiga sisi.'], [x + y, 'Satu sisi (' + z + ') terlewat.'], [2 * (x + y), 'Itu keliling persegi panjang. Segitiga punya tiga sisi.'], [x * y * z, 'Kamu mengalikan. Keliling dijumlahkan.']],
        okWhy: 'Benar. ' + x + ' + ' + y + ' + ' + z + ' = ' + n + ' cm.', intuition: 'Keliling bangun datar apa pun = **jumlah panjang semua sisinya**. Segitiga punya tiga sisi.', steps: ['Keliling adalah jumlah panjang semua sisi tepi.', 'Segitiga punya tiga sisi: ' + x + ', ' + y + ', dan ' + z + '.', 'Jumlahkan dua sisi dulu: ' + x + ' + ' + y + ' = ' + (x + y) + '.', 'Tambahkan sisi ketiga: ' + (x + y) + ' + ' + z + ' = ' + n + '.', 'Kelilingnya ' + n + ' cm.'], hints: ['Ada berapa sisi?', 'Jumlahkan semuanya.'], plot: Fig.triangle({ a: y, t: x, right: true, unit: 'cm', caption: 'Segitiga siku-siku: sisi ' + x + ', ' + y + ', ' + z + ' cm.', center: String(z) }), check: () => x + (y + z) });
    },
    sudutSeg(r, lv) {
      const a = r.int(30, 80), b = r.int(30, 80), c = 180 - a - b; if (c < 20) return G.sudutSeg(r, lv);
      return SD.num(r, { stem: 'Dua sudut sebuah segitiga adalah ' + a + '° dan ' + b + '°. Sudut ketiganya … °.', ans: c, unit: '°',
        wrong: [[a + b, 'Itu jumlah dua sudut yang diketahui. Jumlah ketiga sudut segitiga = 180°.'], [360 - a - b, 'Jumlah sudut dalam **segitiga** 180°, bukan 360° (itu segiempat).'], [90 - a - b > 0 ? 90 - a - b : c + 10, 'Jumlah sudut segitiga 180°, bukan 90°.'], [c + 10, 'Hitungan pengurangan meleset. Hitung ulang 180 − ' + (a + b) + '.']].filter((w) => w[0] !== c && w[0] > 0),
        okWhy: 'Benar. 180° − ' + a + '° − ' + b + '° = ' + c + '°.', intuition: 'Jika tiga sudut segitiga digunting dan ditempel berdampingan, mereka membentuk **garis lurus = 180°**. Maka sudut yang hilang = 180° dikurangi dua sudut lainnya.', steps: ['Ketiga sudut segitiga kalau digabung membentuk garis lurus, yaitu 180°.', 'Jumlahkan dua sudut yang diketahui: ' + a + ' + ' + b + ' = ' + (a + b) + '.', 'Sudut ketiga adalah sisanya dari 180.', '180 − ' + (a + b) + ' = ' + c + '.', 'Cek: ' + a + ' + ' + b + ' + ' + c + ' = 180.'], hints: ['Berapa jumlah ketiga sudut?', 'Kurangkan dua sudut yang diketahui.'], plot: Fig.triangle({ a: 8, t: 5, apex: 0.4, center: a + '° + ' + b + '° + ? = 180°', caption: 'Jumlah sudut segitiga 180°.' }), check: () => (a + b + c === 180 ? c : -1) });
    },
    garis(r) {
      const defs = [['sejajar', 'Dua garis yang tidak pernah bertemu walau diperpanjang tak terhingga disebut garis ….'], ['berpotongan', 'Dua garis yang bertemu di tepat satu titik disebut garis ….'], ['tegak', 'Dua garis yang berpotongan membentuk sudut tepat 90° disebut garis ….']], [k, q] = r.pick(defs), nm = { sejajar: 'sejajar', berpotongan: 'berpotongan', tegak: 'tegak lurus' };
      const wr = { sejajar: 'Garis sejajar tidak pernah bertemu dan jaraknya selalu sama.', berpotongan: 'Garis berpotongan bertemu di satu titik (sudutnya boleh bukan 90°).', tegak: 'Garis tegak lurus berpotongan dan membentuk sudut 90°.' };
      return SD.mc(r, { stem: q, ok: { text: nm[k], why: 'Benar. ' + wr[k] }, bad: Object.keys(nm).filter((x) => x !== k).map((x) => ({ text: nm[x], why: 'Itu berbeda. ' + wr[x] })).concat([{ text: 'berimpit', why: 'Garis berimpit saling menumpuk sehingga seperti satu garis.' }]), accept: null, intuition: '**Sejajar**: seperti rel kereta. **Berpotongan**: seperti huruf X. **Tegak lurus**: seperti sudut pojok buku (siku-siku), yaitu berpotongan istimewa dengan sudut 90°.', steps: ['Periksa dulu apakah kedua garis akan bertemu.', 'Tidak pernah bertemu dan jaraknya tetap berarti sejajar.', 'Bertemu membentuk sudut 90° berarti tegak lurus.', 'Bertemu dengan sudut bukan 90° berarti hanya berpotongan.', 'Sesuai gambaran soal, jawabannya ' + nm[k] + '.'], hints: ['Rel kereta api, huruf X, dan pojok buku.', 'Tegak lurus adalah berpotongan dengan sudut 90°.'], plot: Fig.lines({ type: k }), check: () => true });
    },
    keliling(r, lv) {
      const n = r.int(5, lv === 1 ? 8 : 10), s = r.int(2, 9), name = { 5: 'segi lima', 6: 'segi enam', 7: 'segi tujuh', 8: 'segi delapan', 9: 'segi sembilan', 10: 'segi sepuluh' }[n];
      return SD.num(r, { stem: 'Sebuah ' + name + ' beraturan memiliki panjang sisi ' + s + ' cm. Kelilingnya … cm.', ans: n * s, unit: 'cm',
        wrong: [[(n - 1) * s, 'Satu sisi terlewat. ' + name + ' memiliki ' + n + ' sisi.'], [(n + 1) * s, 'Kelebihan satu sisi. ' + name + ' hanya punya ' + n + ' sisi.'], [n + s, 'Kamu menjumlah banyak sisi dan panjang sisi. Kalikan.'], [s * s, 'Itu luas persegi, bukan keliling.']],
        okWhy: 'Benar. ' + n + ' × ' + s + ' = ' + n * s + ' cm.', intuition: '**Segi banyak beraturan** punya semua sisi sama panjang. Maka keliling = banyak sisi × panjang satu sisi.', steps: [name.charAt(0).toUpperCase() + name.slice(1) + ' beraturan punya ' + n + ' sisi.', 'Beraturan berarti semua sisinya sama panjang, yaitu ' + s + ' cm.', 'Keliling = menjumlahkan ' + s + ' sebanyak ' + n + ' kali.', n + ' × ' + s + ' = ' + n * s + '.', 'Kelilingnya ' + n * s + ' cm.'], hints: ['Berapa banyak sisinya?', 'Kalikan dengan panjang satu sisi.'], plot: Fig.polygon({ n, label: n + ' sisi', caption: name + ' beraturan.' }), check: () => { let t = 0; for (let i = 0; i < n; i++) t += s; return t; } });
    },
    penyiku(r, lv) {
      const siku = r.chance(0.5), d = siku ? r.int(10, 80) : r.int(100, 170);
      return SD.num(r, { stem: (siku ? 'Penyiku' : 'Pelurus') + ' dari sudut ' + d + '° adalah … °.', ans: siku ? 90 - d : 180 - d, unit: '°',
        wrong: [[siku ? 180 - d : 90 - d > 0 ? 90 - d : 10, siku ? 'Itu pelurus (jumlahnya 180°). Penyiku jumlahnya 90°.' : 'Itu penyiku (jumlahnya 90°). Pelurus jumlahnya 180°.'], [d, 'Itu sudut semula. Cari pasangannya.'], [siku ? 90 + d : 180 + d, 'Kamu menjumlah. Pasangannya dicari dengan mengurangi.'], [(siku ? 90 : 180) - d + 10, 'Hitungan pengurangan meleset.']].filter((w) => w[0] !== (siku ? 90 - d : 180 - d) && w[0] > 0),
        okWhy: 'Benar. ' + (siku ? '90° − ' : '180° − ') + d + '° = ' + (siku ? 90 - d : 180 - d) + '°.', intuition: '**Penyiku**: dua sudut yang jumlahnya **90°** (membentuk siku-siku). **Pelurus**: dua sudut yang jumlahnya **180°** (membentuk garis lurus).', steps: [siku ? 'Berpenyiku berarti dua sudut bergabung menjadi siku-siku, jumlahnya 90°.' : 'Berpelurus berarti dua sudut bergabung menjadi garis lurus, jumlahnya 180°.', 'Satu sudutnya ' + d + '°.', 'Sudut pasangannya = jumlah − sudut yang diketahui.', (siku ? '90 − ' : '180 − ') + d + ' = ' + (siku ? 90 - d : 180 - d) + '.', 'Jawabannya ' + (siku ? 90 - d : 180 - d) + '°.'], hints: [siku ? 'Jumlahnya 90°.' : 'Jumlahnya 180°.', 'Kurangkan dari jumlah itu.'], plot: Fig.angle({ deg: siku ? 90 - d : 180 - d, label: (siku ? 90 - d : 180 - d) + '°', caption: 'Sudut pasangan.' }), check: () => (siku ? 90 : 180) - d });
    },
  };
  SD.topic({ id: 'sd4-geometri', cls: 4, title: 'Geometri dan pengukuran sudut', blurb: 'Segi banyak, keliling dan luas segitiga, hubungan antar garis, penyiku dan pelurus sudut',
    gen: (r, lv) => G[r.pick(lv === 1 ? ['luasSeg', 'kelSeg', 'garis', 'keliling', 'penyiku'] : ['luasSeg', 'kelSeg', 'sudutSeg', 'garis', 'keliling', 'penyiku', 'luasSeg'])](r, lv) });
  SD.materi('sd4-geometri', {
    intuisi: R`Sebuah segitiga adalah **separuh persegi panjang**: dua segitiga sama bisa disatukan menjadi persegi panjang berukuran alas $\times$ tinggi. Itu sebabnya luas segitiga $=\frac12\times\text{alas}\times\text{tinggi}$, dan tinggi harus **tegak lurus** alas. Jika tiga sudut segitiga digunting lalu ditempel berdampingan, ketiganya membentuk garis lurus: $180^\circ$. Hubungan antar garis ada tiga macam: **sejajar** (seperti rel), **berpotongan** (seperti X), dan **tegak lurus** (berpotongan membentuk $90^\circ$). **Segi banyak beraturan** punya semua sisi sama, jadi kelilingnya banyak sisi $\times$ panjang sisi.`,
    konteks: R`Dipakai menghitung luas atap, layar-layar berbentuk segitiga, dan sudut bangunan. Luas segitiga adalah dasar luas jajar genjang dan trapesium (SMP), Pythagoras dan trigonometri (SMP/SMA), dan konsep "luas di bawah kurva" pada integral.`,
    rumus: [
      [R`L=\tfrac12\times a\times t`, R`Luas segitiga dengan alas $a$ dan tinggi $t$ yang **tegak lurus** alas (satuan kuadrat).`],
      [R`K=s_1+s_2+s_3`, R`Keliling segitiga: jumlah tiga sisi. Untuk segi-$n$ beraturan: $K=n\times s$.`],
      [R`\angle A+\angle B+\angle C=180^\circ`, R`Jumlah sudut dalam segitiga apa pun. (Segiempat: $360^\circ$.)`],
      [R`\text{penyiku}=90^\circ-x,\qquad \text{pelurus}=180^\circ-x`, R`Pasangan sudut. Penyiku hanya ada bila $x<90^\circ$.`],
      [R`\text{sejajar: tak bertemu},\ \text{berpotongan: 1 titik},\ \text{tegak lurus: sudut }90^\circ`, R`Tiga hubungan antara dua garis pada bidang datar.`],
    ],
    contoh: [
      { judul: 'Luas dan keliling segitiga (pemanasan)', soal: R`Segitiga siku-siku dengan sisi $3$, $4$, $5$ cm; alas $4$ cm, tinggi $3$ cm. Hitung luas dan kelilingnya.`,
        grafik: SD.fig(Fig.triangle({ a: 4, t: 3, right: true, unit: 'cm', center: '5' }), R`Alas $4$, tinggi $3$, sisi miring $5$.`),
        langkah: [
          [R`L=\tfrac12\times4\times3`, 'Pada segitiga siku-siku, kedua sisi tegak lurus itu bisa jadi alas dan tinggi.'],
          [R`L=\tfrac12\times12=6\ \text{cm}^2`, 'Hitung 4 × 3 = 12, lalu setengahnya.'],
          [R`K=3+4+5`, 'Keliling = jumlah ketiga sisi.'],
          [R`K=12\ \text{cm}`, 'Hasil penjumlahan.'],
          [R`2\times6=12=4\times3`, 'Cek: dua segitiga membentuk persegi panjang 4 × 3 = 12.'],
        ], hasil: R`$L=6$ cm$^2$ dan $K=12$ cm.`, cek: () => 0.5 * 4 * 3 === 6 && 3 + 4 + 5 === 12 },
      { judul: 'Sudut dan hubungan garis (jebakan ujian)', soal: R`Dua sudut segitiga $55^\circ$ dan $65^\circ$. Berapa sudut ketiga? Berapa pelurus sudut $65^\circ$?`,
        grafik: SD.fig(Fig.angle({ deg: 115, label: '115°' }), R`Pelurus $65^\circ$ adalah $115^\circ$.`),
        langkah: [
          [R`\angle A+\angle B+\angle C=180^\circ`, 'Jumlah sudut dalam segitiga selalu 180°.'],
          [R`55+65=120`, 'Jumlahkan dua sudut yang diketahui.'],
          [R`180-120=60`, 'Sudut ketiga = 60°.'],
          [R`180^\circ-65^\circ=115^\circ`, 'Pelurus: pasangan yang jumlahnya 180° (garis lurus).'],
          [R`65+115=180`, 'Cek: jumlah sudut pasangan 180°.'],
        ], hasil: R`Sudut ketiga $60^\circ$; pelurus $65^\circ$ adalah $115^\circ$.`, cek: () => 180 - 55 - 65 === 60 && 65 + 115 === 180 },
    ],
    jebakan: [
      [R`Luas segitiga alas $6$, tinggi $4$ adalah $24$.`, R`$24$ itu luas persegi panjang. Segitiga $=\frac12\times6\times4=12$.`],
      [R`Pada segitiga miring, tinggi = sisi miring.`, R`Tinggi diukur **tegak lurus** terhadap alas (garis putus-putus), bukan sepanjang sisi miring.`],
      [R`Sudut segitiga berjumlah $360^\circ$.`, R`Segitiga $180^\circ$. Yang $360^\circ$ adalah segiempat.`],
      [R`Penyiku $30^\circ$ adalah $150^\circ$.`, R`$150^\circ$ itu pelurus. Penyiku jumlahnya $90^\circ$: $90-30=60^\circ$.`],
    ],
    pra: ['sd3-geometri'], lanjut: ['sd6-lingkaran', 'sd6-ruang'],
  });
})();

;
