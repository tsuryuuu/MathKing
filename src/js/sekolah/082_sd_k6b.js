/* sd_k6b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = (head, rows, cap) => Fig.table({ head, rows, caption: cap, alt: 'Tabel ' + head.join(', ') });
  const rd = (x) => Math.round(x * 1000) / 1000;

  // ======================================================= sd6-ruang
  const V = {
    volTabung(r, lv) {
      const use22 = r.chance(0.6), rr = use22 ? r.pick([7, 14]) : r.pick([5, 10, 4]), t = r.int(3, lv === 1 ? 10 : 20), p = use22 ? 22 / 7 : 3.14, vol = rd(p * rr * rr * t);
      return SD.num(r, { stem: 'Tabung berjari-jari ' + rr + ' cm dan tinggi ' + t + ' cm. Dengan π = ' + (use22 ? '22/7' : '3,14') + ', volumenya … cm³.', ans: vol, unit: 'cm³',
        wrong: [[rd(p * rr * t), 'Kamu memakai π × r × t. Luas alas = πr² (r dikali dua kali).'], [rd(2 * p * rr * (rr + t)), 'Itu luas permukaan tabung.'], [rd(p * rr * rr), 'Itu luas alas saja; kalikan dengan tinggi.'], [rd(p * 2 * rr * 2 * rr * t), 'Kamu memakai diameter sebagai jari-jari.']].filter((w) => Math.abs(w[0] - vol) > 1e-9),
        okWhy: 'Benar. V = πr²t = ' + (use22 ? '22/7' : '3,14') + ' × ' + rr + ' × ' + rr + ' × ' + t + ' = ' + id(vol) + ' cm³.', intuition: 'Tabung adalah **tumpukan lingkaran** setinggi t. Volume = luas alas × tinggi = **πr² × t**, sama seperti prisma.', steps: ['Tabung adalah tumpukan lingkaran setinggi tabung.', 'Luas alas = π × r × r = ' + id(rd(p * rr * rr)) + ' cm².', 'Volume = luas alas × tinggi.', id(rd(p * rr * rr)) + ' × ' + t + ' = ' + id(vol) + '.', 'Volumenya ' + id(vol) + ' cm³.'], hints: ['Luas alas lingkaran dulu.', 'Kali tinggi.'], plot: Fig.solid({ type: 'tabung', labels: { r: 'r = ' + rr, t: 't = ' + t }, caption: 'Tabung.' }), check: () => rd(p * Math.pow(rr, 2) * t) });
    },
    lpTabung(r) {
      const rr = r.pick([7, 14]), t = r.int(3, 15), lp = rd(2 * (22 / 7) * rr * (rr + t));
      return SD.num(r, { stem: 'Tabung berjari-jari ' + rr + ' cm dan tinggi ' + t + ' cm. Dengan π = 22/7, luas permukaannya … cm².', ans: lp, unit: 'cm²',
        wrong: [[rd((22 / 7) * rr * rr * t), 'Itu volume tabung.'], [rd(2 * (22 / 7) * rr * t), 'Itu hanya selimut. Tambahkan dua tutup (alas dan atas).'], [rd(2 * (22 / 7) * rr * rr), 'Itu dua tutup saja. Tambahkan selimut.'], [rd((22 / 7) * rr * (rr + t)), 'Kurang faktor 2: luas permukaan = 2πr(r + t).']].filter((w) => Math.abs(w[0] - lp) > 1e-9),
        okWhy: 'Benar. 2πr(r + t) = 2 × 22/7 × ' + rr + ' × ' + (rr + t) + ' = ' + id(lp) + ' cm².', intuition: 'Jaring-jaring tabung: **dua lingkaran** (tutup) + **satu persegi panjang** (selimut) yang panjangnya sama dengan keliling alas. LP = 2πr² + 2πrt = **2πr(r + t)**.', steps: ['Kalau tabung dibuka, ada 2 lingkaran (tutup) dan 1 persegi panjang (selimut).', 'Dua tutup: 2 × π × r × r = ' + id(rd(2 * (22 / 7) * rr * rr)) + '.', 'Selimut: panjangnya keliling alas, lebarnya tinggi tabung.', 'Selimut: 2 × π × r × t = ' + id(rd(2 * (22 / 7) * rr * t)) + '.', 'Jumlahkan: ' + id(rd(2 * (22 / 7) * rr * rr)) + ' + ' + id(rd(2 * (22 / 7) * rr * t)) + ' = ' + id(lp) + '.', 'Luas permukaannya ' + id(lp) + ' cm².'], hints: ['Jaring-jaring: 2 lingkaran + 1 persegi panjang.', 'Selimut = keliling alas × tinggi.'], plot: Fig.solid({ type: 'tabung', labels: { r: 'r = ' + rr, t: 't = ' + t }, caption: 'Tabung.' }), check: () => rd(2 * (22 / 7) * rr * rr + 2 * (22 / 7) * rr * t) });
    },
    volKerucut(r) {
      const rr = 7, t = r.pick([3, 6, 9, 12, 15]), vol = rd((22 / 7) * rr * rr * t / 3);
      return SD.num(r, { stem: 'Kerucut berjari-jari 7 cm dan tinggi ' + t + ' cm. Dengan π = 22/7, volumenya … cm³.', ans: vol, unit: 'cm³',
        wrong: [[rd((22 / 7) * rr * rr * t), 'Itu volume tabung. Volume kerucut hanya **sepertiganya**.'], [rd((22 / 7) * rr * rr * t / 2), 'Dibagi 2, seharusnya dibagi 3.'], [rd((22 / 7) * rr * t / 3), 'Kurang satu r: luas alas πr² memakai r dua kali.'], [rd((4 / 3) * (22 / 7) * rr * rr * rr), 'Itu rumus bola, bukan kerucut.']].filter((w) => Math.abs(w[0] - vol) > 1e-9),
        okWhy: 'Benar. ⅓ × 22/7 × 7 × 7 × ' + t + ' = ' + id(vol) + ' cm³.', intuition: 'Tiga kerucut yang sama persis (alas dan tinggi sama dengan sebuah tabung) tepat mengisi satu tabung. Maka **volume kerucut = ⅓ × volume tabung = ⅓πr²t**.', steps: ['Tiga kerucut tepat mengisi satu tabung yang alas dan tingginya sama.', 'Volume tabung = π × r × r × t = ' + id(rd((22 / 7) * rr * rr * t)) + '.', 'Kerucut = sepertiga tabung.', id(rd((22 / 7) * rr * rr * t)) + ' ÷ 3 = ' + id(vol) + '.', 'Volumenya ' + id(vol) + ' cm³.'], hints: ['Bandingkan dengan tabung.', 'Sepertiga.'], plot: Fig.solid({ type: 'kerucut', labels: { r: 'r = 7', t: 't = ' + t, s: 'garis pelukis' }, caption: 'Kerucut.' }), check: () => rd(((22 / 7) * 49 * t) / 3) });
    },
    volBola(r) {
      const rr = r.pick([3, 6, 9]), vol = rd((4 / 3) * 3.14 * rr * rr * rr);
      return SD.num(r, { stem: 'Bola berjari-jari ' + rr + ' cm. Dengan π = 3,14, volumenya … cm³.', ans: vol, unit: 'cm³',
        wrong: [[rd(3.14 * rr * rr * rr), 'Kurang faktor 4/3. Volume bola = (4/3)πr³.'], [rd(4 * 3.14 * rr * rr), 'Itu luas permukaan bola (4πr²).'], [rd((4 / 3) * 3.14 * rr * rr), 'Hanya dikali r dua kali. Volume bola memakai r³ (tiga kali).'], [rd((1 / 3) * 3.14 * rr * rr * rr), 'Salah faktor: 4/3, bukan 1/3.']].filter((w) => Math.abs(w[0] - vol) > 1e-9),
        okWhy: 'Benar. (4/3) × 3,14 × ' + rr + '³ = ' + id(vol) + ' cm³.', intuition: 'Volume bola = **dua pertiga volume tabung** yang membungkusnya (tinggi = diameter): ⅔ × πr² × 2r = **(4/3)πr³**. Bola tak punya alas, jadi r muncul tiga kali.', steps: ['Rumus volume bola: 4/3 × π × r × r × r.', 'Pangkatkan jari-jari: ' + rr + ' × ' + rr + ' × ' + rr + ' = ' + rr ** 3 + '.', 'Kalikan dengan π: 3,14 × ' + rr ** 3 + ' = ' + id(rd(3.14 * rr ** 3)) + '.', 'Kalikan 4 lalu bagi 3.', 'Volumenya ' + id(vol) + ' cm³.'], hints: ['Rumus (4/3)πr³.', 'Hitung r³ dulu.'], plot: Fig.solid({ type: 'bola', labels: { r: 'r = ' + rr }, caption: 'Bola.' }), check: () => rd(((4 * 3.14) / 3) * Math.pow(rr, 3)) });
    },
    volLimas(r) {
      const s = r.pick([3, 6, 9, 12]), t = r.int(2, 10), vol = (s * s * t) / 3;
      return SD.num(r, { stem: 'Limas beralas persegi dengan sisi ' + s + ' cm dan tinggi ' + t + ' cm. Volumenya … cm³.', ans: vol, unit: 'cm³',
        wrong: [[s * s * t, 'Itu volume prisma/balok. Limas hanya **sepertiganya**.'], [(s * s * t) / 2, 'Dibagi 2, seharusnya dibagi 3.'], [(s * t) / 3, 'Luas alas persegi adalah s × s, bukan s.'], [s * s, 'Itu luas alas saja.']].filter((w) => w[0] !== vol),
        okWhy: 'Benar. ⅓ × ' + s + ' × ' + s + ' × ' + t + ' = ' + id(vol) + ' cm³.', intuition: 'Tiga limas yang sama dapat disusun menjadi satu kubus/balok. Maka **volume limas = ⅓ × luas alas × tinggi**.', steps: ['Limas mengisi sepertiga balok yang alas dan tingginya sama.', 'Luas alas = ' + s + ' × ' + s + ' = ' + s * s + '.', 'Kalikan dengan tinggi: ' + s * s + ' × ' + t + ' = ' + s * s * t + '.', 'Ambil sepertiganya: ' + s * s * t + ' ÷ 3 = ' + id(vol) + '.', 'Volumenya ' + id(vol) + ' cm³.'], hints: ['Alas × tinggi dulu.', 'Kali ⅓.'], plot: Fig.solid({ type: 'limas', labels: { t: 't = ' + t, a: 's = ' + s }, caption: 'Limas.' }), check: () => (s * s * t) / 3 });
    },
    prisma(r) {
      const a = 3, ta = 4, sm = 5, T = r.int(3, 12), vol = 0.5 * a * ta * T, lp = 2 * (0.5 * a * ta) + (a + ta + sm) * T;
      return r.chance(0.5) ? SD.num(r, { stem: 'Prisma tegak dengan alas segitiga siku-siku bersisi 3 cm, 4 cm, 5 cm dan tinggi prisma ' + T + ' cm. Volumenya … cm³.', ans: vol, unit: 'cm³', wrong: [[a * ta * T, 'Luas alas segitiga adalah ½ × 3 × 4 = 6, bukan 12.'], [(a + ta + sm) * T, 'Itu luas selimut.'], [lp, 'Itu luas permukaan.'], [0.5 * a * sm * T, 'Alas dan tinggi segitiga harus saling tegak lurus (3 dan 4), bukan sisi miring 5.']].filter((w) => w[0] !== vol), okWhy: 'Benar. Luas alas ½ × 3 × 4 = 6; 6 × ' + T + ' = ' + vol + ' cm³.', intuition: 'Prisma: **volume = luas alas × tinggi prisma**, apa pun bentuk alasnya.', steps: ['Volume prisma = luas alas × tinggi prisma.', 'Alasnya segitiga siku-siku dengan sisi tegak 3 dan 4.', 'Luas alas = ½ × 3 × 4 = 6.', 'Kalikan dengan tinggi prisma: 6 × ' + T + ' = ' + vol + '.', 'Volumenya ' + vol + ' cm³.'], hints: ['Luas alas segitiga dulu.', 'Kali tinggi prisma.'], plot: Fig.solid({ type: 'prisma', labels: { a: 'alas', t: 'tinggi ' + T }, caption: 'Prisma segitiga.' }), check: () => 6 * T })
        : SD.num(r, { stem: 'Prisma tegak dengan alas segitiga siku-siku bersisi 3 cm, 4 cm, 5 cm dan tinggi prisma ' + T + ' cm. Luas permukaannya … cm².', ans: lp, unit: 'cm²', wrong: [[vol, 'Itu volume.'], [(a + ta + sm) * T, 'Itu selimut saja; tambahkan dua alas.'], [2 * 6, 'Itu dua alas saja; tambahkan selimut.'], [2 * a * ta + (a + ta + sm) * T, 'Luas alas segitiga adalah setengahnya: ½ × 3 × 4 = 6.']].filter((w) => w[0] !== lp), okWhy: 'Benar. 2 × 6 + (3 + 4 + 5) × ' + T + ' = ' + lp + ' cm².', intuition: 'Jaring-jaring prisma: **2 alas** + **selimut** (persegi panjang selebar keliling alas). LP = 2 × luas alas + keliling alas × tinggi.', steps: ['Luas permukaan = semua bidang pembungkus dijumlahkan.', 'Dua alas segitiga: 2 × 6 = 12.', 'Keliling alas: 3 + 4 + 5 = 12.', 'Selimut: keliling alas × tinggi = 12 × ' + T + ' = ' + 12 * T + '.', 'Jumlahkan: 12 + ' + 12 * T + ' = ' + lp + '.', 'Luas permukaannya ' + lp + ' cm².'], hints: ['2 alas + selimut.', 'Selimut = keliling alas × tinggi.'], plot: Fig.solid({ type: 'prisma', labels: { a: 'alas', t: 'tinggi ' + T }, caption: 'Prisma segitiga.' }), check: () => 2 * 6 + 12 * T });
    },
    gabungan(r) {
      const s = r.pick([6, 9, 12]), t = r.pick([3, 6, 9]), cube = s ** 3, lim = (s * s * t) / 3, vol = cube + lim;
      return SD.num(r, { stem: 'Bangun terdiri atas kubus berusuk ' + s + ' cm dengan limas yang alasnya sama dengan atas kubus (tinggi limas ' + t + ' cm). Volume gabungannya … cm³.', ans: vol, unit: 'cm³', wrong: [[cube, 'Itu volume kubus saja. Tambahkan volume limas.'], [lim, 'Itu volume limas saja.'], [cube + s * s * t, 'Volume limas ⅓ × alas × tinggi, bukan alas × tinggi.'], [cube - lim, 'Bangun digabung, jadi volumenya dijumlahkan.']], okWhy: 'Benar. Kubus ' + cube + ' + limas ' + lim + ' = ' + vol + ' cm³.', intuition: 'Bangun gabungan: **pecah menjadi bangun yang rumusnya dikenal**, hitung masing-masing volume, lalu **jumlahkan**.', steps: ['Bangun gabungan dihitung bagian demi bagian.', 'Volume kubus: ' + s + ' × ' + s + ' × ' + s + ' = ' + cube + '.', 'Volume limas: ⅓ × ' + s * s + ' × ' + t + ' = ' + lim + '.', 'Gabungkan: ' + cube + ' + ' + lim + ' = ' + vol + '.', 'Volume seluruhnya ' + vol + '.'], hints: ['Pecah menjadi kubus dan limas.', 'Jumlahkan volumenya.'], plot: Fig.solid({ type: 'limas', labels: { t: 't = ' + t, a: 's = ' + s }, caption: 'Limas di atas kubus.' }), check: () => s * s * s + (s * s * t) / 3 });
    },
  };
  SD.topic({ id: 'sd6-ruang', cls: 6, title: 'Bangun ruang lengkap', blurb: 'Luas permukaan dan volume prisma, tabung, limas, kerucut, bola, serta bangun gabungan',
    gen: (r, lv) => V[r.pick(lv === 1 ? ['volTabung', 'volLimas', 'prisma'] : lv === 2 ? ['volTabung', 'lpTabung', 'volKerucut', 'volLimas', 'prisma'] : ['lpTabung', 'volKerucut', 'volBola', 'prisma', 'gabungan'])](r, lv) });
  SD.materi('sd6-ruang', {
    intuisi: R`Hampir semua volume bangun ruang berpola sama: **luas alas $\times$ tinggi**. Prisma dan tabung adalah tumpukan alas setinggi $t$. **Limas dan kerucut** hanya **sepertiganya** (tiga limas pas mengisi satu prisma dengan alas dan tinggi sama). **Bola** adalah dua pertiga tabung yang membungkusnya. **Luas permukaan** adalah luas jaring-jaringnya: tabung $=$ dua lingkaran $+$ satu persegi panjang selimut. Untuk **bangun gabungan**, pecah jadi bagian yang rumusnya dikenal lalu jumlahkan.`,
    konteks: R`Dipakai menghitung isi tangki, kaleng, dan tenda. Pola "luas alas $\times$ tinggi" adalah ide dasar **integral**: volume benda putar diperoleh dengan menumpuk lingkaran tipis ($\pi r^2\,dx$), dan rumus kerucut serta bola dapat diturunkan dengan integral.`,
    rumus: [
      [R`V=L_{\text{alas}}\times t`, R`Prisma dan tabung. Tabung: $V=\pi r^2t$. Prisma segitiga: $V=\frac12at_a\times T$.`],
      [R`V_{\text{limas}}=\tfrac13L_{\text{alas}}t,\qquad V_{\text{kerucut}}=\tfrac13\pi r^2t`, R`Sepertiga dari prisma/tabung beralas dan tinggi sama.`],
      [R`V_{\text{bola}}=\tfrac43\pi r^3,\qquad L_{\text{bola}}=4\pi r^2`, R`Bola hanya bergantung pada jari-jari; $\pi=\frac{22}{7}$ atau $3{,}14$ sesuai soal.`],
      [R`L_{\text{tabung}}=2\pi r(r+t),\qquad L_{\text{kerucut}}=\pi r(r+s)`, R`$s$ garis pelukis kerucut, $s=\sqrt{r^2+t^2}$.`],
      [R`L_{\text{prisma}}=2L_{\text{alas}}+K_{\text{alas}}\times T`, R`Dua alas ditambah selimut (keliling alas $\times$ tinggi prisma).`],
    ],
    contoh: [
      { judul: 'Volume tabung dan kerucut (pemanasan)', soal: R`Tabung dan kerucut sama-sama berjari-jari $7$ cm dan tinggi $9$ cm ($\pi=\frac{22}{7}$). Hitung volume keduanya.`,
        grafik: SD.fig(Fig.solid({ type: 'tabung', labels: { r: 'r = 7', t: 't = 9' } }), R`Tabung $r=7$, $t=9$.`),
        langkah: [
          [R`L_{\text{alas}}=\pi r^2=\tfrac{22}{7}\times7\times7=154`, 'Luas alas lingkaran dahulu.'],
          [R`V_{\text{tabung}}=154\times9=1.386\ \text{cm}^3`, 'Volume tabung = luas alas × tinggi.'],
          [R`V_{\text{kerucut}}=\tfrac13\times1.386=462\ \text{cm}^3`, 'Kerucut hanya sepertiga tabung dengan alas dan tinggi sama.'],
          [R`3\times462=1.386`, 'Cek: tiga kerucut mengisi satu tabung.'],
        ], hasil: R`Tabung $1.386$ cm$^3$, kerucut $462$ cm$^3$.`, cek: () => 154 * 9 === 1386 && 1386 / 3 === 462 },
      { judul: 'Luas permukaan dan gabungan (jebakan ujian)', soal: R`Hitung luas permukaan tabung $r=7$, $t=10$ ($\pi=\frac{22}{7}$), lalu volume bangun: kubus rusuk $6$ cm di bawah limas setinggi $6$ cm beralas atas kubus.`,
        grafik: SD.fig(Fig.solid({ type: 'limas', labels: { t: 't = 6', a: 's = 6' } }), R`Limas di atas kubus.`),
        langkah: [
          [R`L=2\pi r(r+t)`, 'Dua tutup ditambah selimut.'],
          [R`L=2\times\tfrac{22}{7}\times7\times17=748\ \text{cm}^2`, '2 × 22 × 17 = 748 (7 dicoret penyebut).'],
          [R`V_{\text{kubus}}=6^3=216`, 'Pecah bangun gabungan: kubus dulu.'],
          [R`V_{\text{limas}}=\tfrac13\times6\times6\times6=72`, 'Limas sepertiga alas kali tinggi.'],
          [R`216+72=288\ \text{cm}^3`, 'Bangun digabung, jadi volume dijumlahkan.'],
        ], hasil: R`$L=748$ cm$^2$ dan $V=288$ cm$^3$.`, cek: () => 2 * 22 * 17 === 748 && 216 + 72 === 288 },
    ],
    jebakan: [
      [R`Volume kerucut $=\pi r^2t$.`, R`Itu volume tabung. Kerucut $\frac13\pi r^2t$.`],
      [R`Volume bola $=\frac43\pi r^2$.`, R`$r$ pangkat tiga: $\frac43\pi r^3$. Pangkat dua milik luas.`],
      [R`Luas permukaan tabung hanya selimut $2\pi rt$.`, R`Tambahkan dua tutup $2\pi r^2$: $2\pi r(r+t)$.`],
      [R`Volume limas alas $9$, tinggi $6$ adalah $54$.`, R`Kalikan $\frac13$: $\frac13\times9\times6=18$.`],
    ],
    pra: ['sd5-ruang', 'sd6-lingkaran'], lanjut: ['sd6-pemusatan'],
  });

  // ======================================================= sd6-pemusatan
  const S = {
    mean(r, lv) {
      const n = r.int(4, lv === 1 ? 5 : 7), m = r.int(5, 9); let d = []; const fl = lv === 3 && r.chance(0.5);
      for (let i = 0; i < n - 1; i++) d.push(r.int(m - 3, m + 3)); const last = m * n - d.reduce((a, b) => a + b, 0) + (fl ? 1 : 0); d.push(last); if (last < 1 || last > 10) return S.mean(r, lv); d = r.shuffle(d); const sum = d.reduce((a, b) => a + b, 0), v = sum / n;
      return SD.num(r, { stem: 'Nilai ulangan beberapa anak: ' + d.join(', ') + '. Rata-ratanya (mean) adalah ….', ans: v, fmt: (x) => id(rd(x)),
        wrong: [[sum, 'Itu jumlah semua nilai. Rata-rata = jumlah ÷ banyak data.'], [sum / (n + 1), 'Kamu membagi dengan ' + (n + 1) + ', padahal banyak data ' + n + '.'], [sum / (n - 1), 'Kamu membagi dengan ' + (n - 1) + ', padahal banyak data ' + n + '.'], [[...d].sort((a, b) => a - b)[Math.floor(n / 2)], 'Itu nilai tengah (median), bukan rata-rata.']].filter((w) => Math.abs(w[0] - v) > 1e-9),
        okWhy: 'Benar. ' + d.join(' + ') + ' = ' + sum + '; ' + sum + ' ÷ ' + n + ' = ' + id(rd(v)) + '.', intuition: '**Mean** = nilai yang akan dimiliki semua data **bila dibagi rata**. Seperti meratakan tinggi tumpukan koin: jumlah dibagi banyak data.', steps: ['Mean (rata-rata) seperti membagi rata semua nilai.', 'Jumlahkan semua nilai, totalnya ' + sum + '.', 'Hitung banyak datanya: ' + n + '.', 'Rata-rata = jumlah nilai ÷ banyak data.', sum + ' ÷ ' + n + (Math.abs(rd(v) * n - sum) < 1e-9 ? ' = ' : ' ≈ ') + id(rd(v)) + '.'], hints: ['Jumlahkan semua data.', 'Bagi dengan banyak data.'], plot: SD.nl(0, 12, d.map((x) => ({ v: x })).concat([{ v: v, t: 'mean ' + id(rd(v)), c: 2 }])), check: () => { let s = 0; d.forEach((x) => (s += x)); return s / d.length; } });
    },
    median(r, lv) {
      const n = r.pick(lv === 1 ? [5, 7] : [5, 6, 7, 8]), d = []; for (let i = 0; i < n; i++) d.push(r.int(2, 10)); const s = [...d].sort((a, b) => a - b), med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, sh = r.shuffle(d);
      return SD.num(r, { stem: 'Data: ' + sh.join(', ') + '. Median (nilai tengah) data tersebut adalah ….', ans: med, fmt: (x) => id(x),
        wrong: [[sh[Math.floor(n / 2)], 'Kamu mengambil nilai di tengah sebelum data diurutkan. Urutkan dulu dari kecil ke besar.'], [rd(d.reduce((a, b) => a + b, 0) / n), 'Itu rata-rata (mean), bukan median.'], [n % 2 ? s[(n - 1) / 2 + 1] : s[n / 2], n % 2 ? 'Bergeser satu posisi dari tengah.' : 'Untuk data genap, median adalah rata-rata dua nilai tengah.'], [s[Math.floor(n / 2) - 1], 'Posisi tengah meleset.']].filter((w) => Math.abs(w[0] - med) > 1e-9),
        okWhy: 'Benar. Terurut: ' + s.join(', ') + (n % 2 ? '; tengahnya ' + med + '.' : '; dua tengah ' + s[n / 2 - 1] + ' dan ' + s[n / 2] + ', rata-ratanya ' + id(med) + '.'), intuition: '**Median** = data yang berada **tepat di tengah setelah diurutkan**. Jika banyak data genap, ambil **rata-rata dua data tengah**. Median tidak terpengaruh nilai yang sangat besar atau kecil.', steps: ['Median adalah nilai tengah, jadi data harus diurutkan dulu.', 'Urutan dari kecil: ' + s.join(', ') + '.', 'Banyak datanya ' + n + (n % 2 ? ' (ganjil), jadi ada tepat satu di tengah.' : ' (genap), jadi ada dua di tengah.'), n % 2 ? 'Ambil data urutan ke-' + (n + 1) / 2 + ': ' + s[(n - 1) / 2] + '.' : 'Rata-ratakan data ke-' + n / 2 + ' dan ke-' + (n / 2 + 1) + ': (' + s[n / 2 - 1] + ' + ' + s[n / 2] + ') ÷ 2.', 'Mediannya ' + id(med) + '.'], hints: ['Urutkan dulu.', 'Genap: rata-ratakan dua tengah.'], plot: SD.nl(0, 12, s.map((x) => ({ v: x })).concat([{ v: med, t: 'median ' + id(med), c: 2 }])), check: () => { const t = [...d].sort((a, b) => a - b); return t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2; } });
    },
    modus(r, lv) {
      const m = r.int(3, 9), n = r.int(7, 11), d = []; let others = []; for (let i = 0; i < 3; i++) d.push(m); while (d.length < n) { const v = r.int(2, 10); if (v !== m && d.filter((x) => x === v).length < 2) d.push(v); } const sh = r.shuffle(d); void others;
      return SD.num(r, { stem: 'Data: ' + sh.join(', ') + '. Modus data tersebut adalah ….', ans: m,
        wrong: [[Math.max(...d), 'Itu nilai terbesar, bukan yang paling sering muncul.'], [Math.min(...d), 'Itu nilai terkecil.'], [3, 'Itu banyak kemunculan (frekuensi), bukan nilainya.'], [rd(d.reduce((a, b) => a + b, 0) / n), 'Itu rata-rata.']].filter((w) => w[0] !== m),
        okWhy: 'Benar. Nilai ' + m + ' muncul 3 kali, paling sering.', intuition: '**Modus** = nilai yang **paling sering muncul**. Cocok untuk data seperti ukuran sepatu yang paling laku.', steps: ['Modus adalah nilai yang paling sering muncul.', 'Hitung kemunculan tiap nilai dengan turus.', 'Hasilnya: ' + [...new Set(d)].sort((x, y) => x - y).map((x) => x + ' muncul ' + d.filter((y) => y === x).length + ' kali').join(', ') + '.', 'Pilih yang paling banyak muncul.', 'Modusnya ' + m + ' (nilainya, bukan banyak kemunculannya).'], hints: ['Hitung kemunculan.', 'Pilih yang terbanyak.'], plot: SD.nl(0, 12, [...new Set(d)].map((x) => ({ v: x, c: x === m ? 2 : 1, t: x === m ? 'modus ' + m : undefined }))), check: () => { const c = {}; d.forEach((x) => (c[x] = (c[x] || 0) + 1)); return Number(Object.keys(c).sort((a, b) => c[b] - c[a])[0]) === m; } });
    },
    gabung(r, lv) {
      const n = r.int(3, 6), m = r.int(60, 80), x = r.int(50, 95), newMean = (m * n + x) / (n + 1);
      if (!Number.isInteger(newMean * 100)) return S.gabung(r, lv);
      return SD.num(r, { stem: 'Rata-rata nilai ' + n + ' anak adalah ' + m + '. Seorang anak baru bernilai ' + x + ' bergabung. Rata-rata baru semua anak adalah ….', ans: newMean, fmt: (v) => id(rd(v)),
        wrong: [[(m + x) / 2, 'Kamu merata-ratakan dua angka saja. Jumlah semua nilai dulu: ' + n + ' anak × ' + m + ' = ' + n * m + '.'], [(m * n + x) / n, 'Pembagi seharusnya ' + (n + 1) + ' (anak baru ikut).'], [m * n + x, 'Itu jumlah nilai, belum dibagi banyak anak.'], [m, 'Rata-rata berubah karena nilai baru berbeda dari rata-rata lama.']].filter((w) => Math.abs(w[0] - newMean) > 1e-9),
        okWhy: 'Benar. Jumlah lama ' + n * m + ' + ' + x + ' = ' + (n * m + x) + '; ÷ ' + (n + 1) + ' = ' + id(rd(newMean)) + '.', intuition: 'Rata-rata × banyak data = **jumlah seluruh nilai**. Tambahkan nilai baru, lalu bagi dengan banyak data yang baru.', steps: ['Rata-rata menyimpan informasi jumlah: jumlah = rata-rata × banyak data.', 'Jumlah lama: ' + m + ' × ' + n + ' = ' + n * m + '.', 'Tambahkan data baru: ' + n * m + ' + ' + x + ' = ' + (n * m + x) + '.', 'Banyak data sekarang ' + (n + 1) + '.', 'Rata-rata baru: ' + (n * m + x) + ' ÷ ' + (n + 1) + ' = ' + id(rd(newMean)) + '.'], hints: ['Rata-rata × banyak = jumlah.', 'Tambah nilai baru, bagi banyak baru.'], plot: tb(['Langkah', 'Nilai'], [['Jumlah lama', n * m], ['Jumlah baru', n * m + x], ['Rata-rata baru', id(rd(newMean))]], 'Menggabungkan data baru'), check: () => { let s = 0; for (let i = 0; i < n; i++) s += m; return (s + x) / (n + 1); } });
    },
    tabel(r, lv) {
      const vals = [6, 7, 8, 9], f = vals.map(() => r.int(1, 6)), n = f.reduce((a, b) => a + b, 0), sum = vals.reduce((a, v, i) => a + v * f[i], 0), mean = sum / n; if (!Number.isInteger(Math.round(mean * 100)) ) return S.tabel(r, lv);
      return SD.num(r, { stem: 'Tabel nilai (nilai: banyak anak) → ' + vals.map((v, i) => v + ': ' + f[i]).join(', ') + '. Rata-rata nilai adalah ….', ans: mean, fmt: (v) => id(rd(v)),
        wrong: [[vals.reduce((a, b) => a + b, 0) / 4, 'Kamu merata-ratakan nilainya saja tanpa memperhitungkan banyak anak (frekuensi).'], [sum / 4, 'Pembaginya harus banyak seluruh anak (' + n + '), bukan banyak baris.'], [sum, 'Itu jumlah seluruh nilai; bagi dengan banyak anak ' + n + '.'], [vals.reduce((a, v, i) => a + v * f[i], 0) / (n + 1), 'Pembagi ' + (n + 1) + ' salah; banyak anak ' + n + '.']].filter((w) => Math.abs(w[0] - mean) > 1e-9),
        okWhy: 'Benar. Jumlah = ' + vals.map((v, i) => v + '×' + f[i]).join(' + ') + ' = ' + sum + '; ' + sum + ' ÷ ' + n + ' = ' + id(rd(mean)) + '.', intuition: 'Pada tabel frekuensi, nilai yang muncul berkali-kali dihitung dengan **perkalian nilai × frekuensi**. Rata-rata = Σ(nilai × frekuensi) ÷ Σ frekuensi.', steps: ['Frekuensi menunjukkan berapa anak yang punya nilai itu.', 'Kalikan tiap nilai dengan frekuensinya, supaya tidak menulis berulang.', 'Jumlahkan semua hasil kali: ' + sum + '.', 'Jumlahkan frekuensinya: ' + n + ' anak.', 'Rata-rata = ' + sum + ' ÷ ' + n + (Math.abs(rd(mean) * n - sum) < 1e-9 ? ' = ' : ' ≈ ') + id(rd(mean)) + '.'], hints: ['Nilai × frekuensi.', 'Bagi dengan jumlah frekuensi.'], plot: tb(['Nilai', 'Frek', 'Nilai × Frek'], vals.map((v, i) => [v, f[i], v * f[i]]).concat([['Jumlah', n, sum]]), 'Mean dari tabel frekuensi'), check: () => { let s = 0, c = 0; vals.forEach((v, i) => { for (let k = 0; k < f[i]; k++) { s += v; c++; } }); return s / c; } });
    },
  };
  SD.topic({ id: 'sd6-pemusatan', cls: 6, title: 'Statistika: mean, median, modus', blurb: 'Rata-rata, nilai tengah, dan nilai yang paling sering muncul pada data tunggal',
    gen: (r, lv) => S[r.pick(lv === 1 ? ['mean', 'median', 'modus'] : lv === 2 ? ['mean', 'median', 'modus', 'gabung'] : ['mean', 'median', 'gabung', 'tabel', 'tabel'])](r, lv) });
  SD.materi('sd6-pemusatan', {
    intuisi: R`Satu angka yang mewakili sekumpulan data disebut **ukuran pemusatan**. **Mean** (rata-rata) adalah nilai jika semua data dibagi rata: jumlah semua nilai dibagi banyak data, seperti meratakan tinggi tumpukan koin. **Median** adalah data **tepat di tengah** setelah diurutkan (untuk banyak data genap, rata-rata dua data tengah) dan tidak mudah terpengaruh nilai yang ekstrem. **Modus** adalah nilai yang **paling sering muncul**. Selain itu, rata-rata $\times$ banyak data $=$ jumlah seluruh data, kunci soal "rata-rata berubah saat ada data baru".`,
    konteks: R`Dipakai membaca rata-rata nilai rapor, gaji tengah, dan ukuran paling laris. Mean, median, dan modus adalah awal statistika yang berlanjut ke simpangan baku, distribusi normal, dan uji hipotesis; mean juga muncul sebagai "nilai rata-rata fungsi" pada integral.`,
    rumus: [
      [R`\bar x=\dfrac{x_1+x_2+\dots+x_n}{n}`, R`Mean data tunggal; $n$ banyak data ($n>0$). Jumlah seluruh data $=\bar x\times n$.`],
      [R`\text{Me}=x_{\frac{n+1}{2}}\ (n\text{ ganjil}),\qquad \text{Me}=\dfrac{x_{n/2}+x_{n/2+1}}{2}\ (n\text{ genap})`, R`Data harus **diurutkan** dahulu dari kecil ke besar.`],
      [R`\text{Mo}=\text{nilai dengan frekuensi terbesar}`, R`Dapat lebih dari satu modus, atau tidak ada bila semua frekuensi sama.`],
      [R`\bar x=\dfrac{\sum(x_i\times f_i)}{\sum f_i}`, R`Mean dari tabel frekuensi (nilai dikali frekuensinya).`],
      [R`\bar x_{\text{baru}}=\dfrac{n\bar x+x_{\text{baru}}}{n+1}`, R`Rata-rata setelah satu data ditambahkan.`],
    ],
    contoh: [
      { judul: 'Mean, median, modus (pemanasan)', soal: R`Data: $6, 8, 7, 8, 6, 8, 9$. Tentukan mean, median, dan modusnya.`,
        grafik: SD.fig(SD.nl(0, 12, [{ v: 6 }, { v: 7 }, { v: 8, t: 'modus 8', c: 2 }, { v: 9 }]), R`Nilai $8$ paling sering muncul.`),
        langkah: [
          [R`6+8+7+8+6+8+9=52`, 'Jumlahkan seluruh data.'],
          [R`\bar x=\tfrac{52}{7}\approx7{,}43`, 'Bagi dengan banyak data (7).'],
          [R`6,6,7,8,8,8,9`, 'Urutkan dulu untuk median.'],
          [R`\text{Me}=x_4=8`, 'Data ganjil (7): ambil urutan ke-(7+1)/2 = 4.'],
          [R`\text{Mo}=8\ (3\text{ kali})`, 'Nilai 8 muncul paling sering (turus).'],
        ], hasil: R`Mean $\approx7{,}43$, median $8$, modus $8$.`, cek: () => 6 + 8 + 7 + 8 + 6 + 8 + 9 === 52 && [6, 6, 7, 8, 8, 8, 9][3] === 8 },
      { judul: 'Rata-rata bila data bertambah (jebakan ujian)', soal: R`Rata-rata nilai $4$ anak adalah $70$. Anak kelima bernilai $80$. Berapa rata-rata baru? Berapa median $80, 60, 90, 70$?`,
        grafik: SD.fig(tb(['Langkah', 'Nilai'], [['Jumlah lama', 280], ['Jumlah baru', 360], ['Rata-rata baru', 72]]), R`Jumlah lama $=70\times4$.`),
        langkah: [
          [R`70\times4=280`, 'Rata-rata × banyak data = jumlah seluruh nilai lama.'],
          [R`280+80=360`, 'Tambahkan nilai anak baru.'],
          [R`360\div5=72`, 'Bagi dengan banyak anak yang baru (5), bukan 4.'],
          [R`60,70,80,90`, 'Urutkan data untuk median.'],
          [R`\text{Me}=\tfrac{70+80}{2}=75`, 'Banyak data genap (4): rata-rata dua data tengah.'],
        ], hasil: R`Rata-rata baru $72$; median $75$.`, cek: () => (70 * 4 + 80) / 5 === 72 && (70 + 80) / 2 === 75 },
    ],
    jebakan: [
      [R`Median $9,3,7,5,1$ adalah $7$ (data tengah tanpa diurutkan).`, R`Urutkan: $1,3,5,7,9$; median $=5$.`],
      [R`Rata-rata $70$ dan nilai baru $80$, rata-rata baru $=\frac{70+80}{2}=75$.`, R`Pakai jumlah: $\frac{70\times4+80}{5}=72$.`],
      [R`Median data genap adalah data tengah yang kiri.`, R`Ambil **rata-rata** dua data tengah.`],
      [R`Modus $5,5,5,2$ adalah $3$ (banyak kemunculan).`, R`Modus adalah **nilainya**, yaitu $5$, bukan frekuensinya.`],
    ],
    pra: ['sd5-statistika', 'sd3-data'], lanjut: ['sd6-bulat', 'lim-substitusi'],
  });
})();

;
