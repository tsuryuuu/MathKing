/* olim_tambah.js: sisa Cina, Fermat dan Euler, Vieta, geometri lingkaran. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const gen = (J, level) => (r, lv) => J[r.pick(level[lv - 1])](r, lv);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // contoh: [judul, soal, kepalaTabel, barisTabel, langkah, hasil, cek]
  const materi = (id, m) => SD.materi(id, Object.assign({}, m, { contoh: m.contoh.map(([judul, soal, head, rows, langkah, hasil, cek]) => ({ judul, soal, grafik: Fig.table({ head, rows, alt: judul }), langkah, hasil, cek })) }));
  const angka = (r, o) => SD.num(r, Object.assign({ okWhy: 'Benar.' }, o));

  const olim = (id, grp, title, blurb, J) => { const k = Object.keys(J); SD.otopic({ id, grp, title, blurb, gen: gen(J, [k, k, k]) }); };
  const PR = [3, 5, 7, 11, 13, 17, 19, 23];
  const crt = (ms, as) => { for (let x = 1; ; x++) if (ms.every((m, i) => x % m === as[i])) return x; };
  olim('olA-cina', 'A', 'Teorema Sisa Cina', 'Mencari bilangan dari sisa-sisa pembagiannya', {
    dua(r, lv) { const [m, n] = r.shuffle(PR.slice(0, 2 + lv * 2)).slice(0, 2), a = r.int(0, m - 1), b = r.int(0, n - 1) || 1, x = crt([m, n], [a, b]);
      return angka(r, { stem: 'Bilangan asli **terkecil** $x$ dengan $x\\equiv ' + a + '\\pmod{' + m + '}$ dan $x\\equiv ' + b + '\\pmod{' + n + '}$ adalah ….', ans: x, wrong: [[x + m * n, 'Memenuhi, tetapi bukan yang terkecil.'], [a + b, 'Sisa tidak bisa dijumlahkan begitu saja.'], [x + m, 'Syarat kedua gagal.'], [x + n, 'Syarat pertama gagal.'], [m * n, 'Itu periodenya.']], intuition: 'Solusinya berulang tiap $mn$. Cukup telusuri salah satu barisan.', steps: ['Daftar bilangan bersisa $' + a + '$ oleh $' + m + '$.', 'Yang pertama juga memenuhi syarat kedua: $' + x + '$.'], hints: ['Mulai dari $' + (a || m) + '$.', 'Loncat sejauh $' + m + '$.'], check: () => { let v = a || m; while (v % n !== b) v += m; return v; } }); },
    tiga(r, lv) { const ms = r.shuffle(PR.slice(0, 2 + lv)).slice(0, 3), as = ms.map((m) => r.int(1, m - 1)), x = crt(ms, as), P = ms[0] * ms[1] * ms[2];
      return angka(r, { stem: 'Sebuah bilangan bersisa $' + as[0] + '$ bila dibagi $' + ms[0] + '$, bersisa $' + as[1] + '$ bila dibagi $' + ms[1] + '$, dan bersisa $' + as[2] + '$ bila dibagi $' + ms[2] + '$. Bilangan asli terkecilnya ….', ans: x, wrong: [[x + P, 'Bukan yang terkecil.'], [x + ms[0] * ms[1], 'Syarat ketiga gagal.'], [x + ms[2], 'Syarat lain gagal.'], [P, 'Itu periodenya.']], intuition: 'Selesaikan dua syarat dulu, lalu gabungkan dengan syarat ketiga.', steps: ['Gabungkan dua syarat pertama.', 'Lanjutkan dengan loncatan $' + ms[0] * ms[1] + '$: $' + x + '$.'], hints: ['Periode gabungan adalah hasil kali.', 'Periksa ketiga syarat.'], check: () => { let v = as[0], L = ms[0]; for (let i = 1; i < 3; i++) { while (v % ms[i] !== as[i]) v += L; L *= ms[i]; } return v; } }); },
  });
  const pm = (a, k, m) => { let h = 1; for (let i = 0; i < k; i++) h = (h * a) % m; return h; };
  const phi = (n) => deret(n, 1).filter((k) => gcd(k, n) === 1).length;
  olim('olA-fermat', 'A', 'Teorema Fermat dan fungsi Euler', 'Sisa pangkat besar dan banyak bilangan yang relatif prima', {
    phi(r, lv) { const n = r.int(8, [60, 200, 600][lv - 1]), ans = phi(n), f = []; let m = n; for (let p = 2; p <= m; p++) if (m % p === 0) { f.push(p); while (m % p === 0) m /= p; }
      return angka(r, { stem: 'Nilai fungsi Euler $\\varphi(' + n + ')$ adalah ….', ans, wrong: [[n - 1, 'Itu hanya untuk $n$ prima.'], [n - ans, 'Itu yang tidak relatif prima.'], [ans + 2, 'Hitung ulang.'], [ans * 2, 'Periksa faktor primanya.'], [ans - 1, 'Bilangan 1 ikut dihitung.']], intuition: '$\\varphi(n)$ menghitung bilangan $1$ sampai $n$ yang FPB-nya dengan $n$ sama dengan $1$.', steps: ['Faktor prima berbeda: $' + f.join(', ') + '$.', '$\\varphi(n)=n\\prod(1-1/p)=' + ans + '$.'], hints: ['Faktorkan $n$.', 'Tiap prima menyaring bagian $1/p$.'], check: () => f.reduce((t, p) => (t / p) * (p - 1), n) }); },
    sisa(r, lv) { const p = r.pick([5, 7, 11, 13, 17, 19, 23].slice(0, 3 + lv)), a = r.int(2, p - 1), k = r.int(30, 100 * lv * lv), ans = pm(a, k, p);
      return angka(r, { stem: 'Sisa $' + a + '^{' + k + '}$ bila dibagi $' + p + '$ adalah ….', ans, wrong: [[pm(a, k + 1, p), 'Pangkatnya kelebihan satu.'], [k % p, 'Yang direduksi pangkatnya modulo $p-1$.'], [(a * k) % p, 'Pangkat bukan perkalian.'], [p - ans, 'Tandanya terbalik.'], [(ans + 1) % p, 'Hitung ulang.']], intuition: 'Fermat: $a^{p-1}\\equiv1\\pmod p$, jadi pangkat boleh dipotong kelipatan $p-1$.', steps: ['$' + k + '\\equiv ' + (k % (p - 1)) + '\\pmod{' + (p - 1) + '}$.', '$' + a + '^{' + (k % (p - 1)) + '}\\equiv ' + ans + '$.'], hints: ['Bagi pangkat dengan $p-1$.', 'Hitung sisa pangkat kecilnya.'], check: () => pm(a, k % (p - 1), p) }); },
  });
  olim('olB-vieta', 'B', 'Teorema Vieta', 'Hubungan akar dan koefisien tanpa mencari akarnya', {
    kuadrat(r, lv) { const M = 5 + lv * 5, x = r.int(-M, M), y = r.int(-M, M), s = x + y, p = x * y, q = r.pick(['k', 'j3', 'selisih']), ans = q === 'k' ? x * x + y * y : q === 'j3' ? x ** 3 + y ** 3 : (x - y) ** 2;
      const t = (c, v) => (c ? (c < 0 ? '-' : '+') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v : '');
      return angka(r, { stem: 'Akar $x^2' + t(-s, 'x') + t(p, '') + '=0$ adalah $\\alpha$ dan $\\beta$. Nilai $' + { k: R`\alpha^2+\beta^2`, j3: R`\alpha^3+\beta^3`, selisih: R`(\alpha-\beta)^2` }[q] + '$ adalah ….', ans, allowNeg: true, wrong: [[s * s, 'Suku silangnya belum dikurangi.'], [ans + 2 * p, 'Periksa tanda $\\alpha\\beta$.'], [ans - 2 * p, 'Periksa tanda $\\alpha\\beta$.'], [-ans, 'Tandanya terbalik.'], [ans + 1, 'Hitung ulang.']], intuition: 'Ungkapan simetris bisa ditulis lewat jumlah dan hasil kali akar.', steps: ['$\\alpha+\\beta=' + s + '$, $\\alpha\\beta=' + p + '$.', 'Hasilnya $' + ans + '$.'], hints: ['$\\alpha^2+\\beta^2=(\\alpha+\\beta)^2-2\\alpha\\beta$.', 'Tidak perlu mencari akarnya.'], check: () => (q === 'k' ? s * s - 2 * p : q === 'j3' ? s ** 3 - 3 * p * s : s * s - 4 * p) }); },
    kubik(r, lv) { const M = 2 + lv * 3, a = r.int(-M, M), b = r.int(-M, M), c = r.int(-M, M), s1 = a + b + c, s2 = a * b + b * c + c * a, s3 = a * b * c, q = r.pick(['k', 'dua']), ans = q === 'k' ? a * a + b * b + c * c : s2;
      const t = (k, v) => (k ? (k < 0 ? '-' : '+') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v : '');
      return angka(r, { stem: 'Akar $x^3' + t(-s1, 'x^2') + t(s2, 'x') + t(-s3, '') + '=0$ adalah $\\alpha,\\beta,\\gamma$. Nilai $' + (q === 'k' ? R`\alpha^2+\beta^2+\gamma^2` : R`\alpha\beta+\beta\gamma+\gamma\alpha`) + '$ adalah ….', ans, allowNeg: true, wrong: [[-ans, 'Tandanya terbalik.'], [s1, 'Itu jumlah akar.'], [s1 * s1, 'Suku silang belum dikurangi.'], [s3, 'Itu hasil kali akar.'], [ans + 2, 'Hitung ulang.']], intuition: 'Koefisien menyimpan jumlah, jumlah pasangan, dan hasil kali akar dengan tanda berselang.', steps: ['Jumlah akar $' + s1 + '$, jumlah pasangan $' + s2 + '$.', 'Hasilnya $' + ans + '$.'], hints: ['Perhatikan tanda tiap koefisien.', q === 'k' ? 'Kuadratkan jumlah akar.' : 'Lihat koefisien $x$.'], check: () => (q === 'k' ? s1 * s1 - 2 * s2 : a * b + c * (a + b)) }); },
  });
  olim('olC-lingkaran', 'C', 'Sudut dan panjang pada lingkaran', 'Sudut keliling, segi empat tali busur, tali busur berpotongan, dan garis singgung', {
    sudut(r, lv) { const a = r.int(20, 85), jenis = r.pick(lv === 1 ? ['keliling', 'pusat'] : ['keliling', 'pusat', 'tali']), ans = jenis === 'keliling' ? a : jenis === 'pusat' ? 2 * a : 180 - a;
      const stem = { keliling: 'Sudut pusat menghadap busur $AB$ besarnya $' + 2 * a + '^\\circ$. Sudut keliling yang menghadap busur yang sama adalah … derajat.', pusat: 'Sudut keliling $ACB=' + a + '^\\circ$. Sudut pusat yang menghadap busur $AB$ yang sama adalah … derajat.', tali: '$ABCD$ segi empat tali busur dengan $\\angle A=' + a + '^\\circ$. Besar $\\angle C$ adalah … derajat.' }[jenis];
      return angka(r, { stem, ans, wrong: [[jenis === 'keliling' ? 4 * a : a, 'Sudut pusat dua kali sudut keliling.'], [180 - ans, 'Itu pelurusnya.'], [360 - ans, 'Itu sudut refleksnya.'], [ans + 10, 'Hitung ulang.'], [90, 'Hanya berlaku bila menghadap diameter.']], intuition: 'Sudut keliling setengah sudut pusat; sudut berhadapan pada segi empat tali busur berjumlah $180^\\circ$.', steps: ['Kenali jenis sudutnya.', 'Hasilnya $' + ans + '^\\circ$.'], hints: ['Busur mana yang dihadap?', 'Bandingkan dengan sudut pusat.'], check: () => (jenis === 'keliling' ? (2 * a) / 2 : jenis === 'pusat' ? a + a : 180 - a) }); },
    talibusur(r, lv) { const m = 5 + lv * 4, k = r.int(2, m), a = r.int(2, m), b = k * r.int(1, 4), c = k, pd = (a * b) / c;
      if (!Number.isInteger(pd)) return this.talibusur(r, lv);
      return angka(r, { stem: 'Tali busur $AB$ dan $CD$ berpotongan di $P$ di dalam lingkaran. $PA=' + a + '$, $PB=' + b + '$, $PC=' + c + '$. Panjang $PD$ adalah ….', ans: pd, wrong: [[a + b - c, 'Yang sama adalah hasil kali, bukan jumlah.'], [a * b, 'Belum dibagi $PC$.'], [pd + 1, 'Hitung ulang.'], [b, 'Belum tentu sama.'], [pd + a, 'Hitung ulang.']], intuition: 'Dua segitiga di titik potong sebangun, sehingga $PA\\cdot PB=PC\\cdot PD$.', steps: ['$' + a + '\\cdot' + b + '=' + c + '\\cdot PD$.', '$PD=' + pd + '$.'], hints: ['Pakai kuasa titik.', 'Bagi dengan $PC$.'], check: () => (a / c) * b }); },
    singgung(r, lv) { const [x, y, z] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), s = r.int(1, lv * 3), cari = r.pick(['t', 'd']), ans = cari === 't' ? y * s : z * s;
      return angka(r, { stem: cari === 't' ? 'Titik $P$ berjarak $' + z * s + '$ dari pusat lingkaran berjari-jari $' + x * s + '$. Panjang garis singgung dari $P$ adalah ….' : 'Panjang garis singgung dari $P$ adalah $' + y * s + '$ dan jari-jari lingkaran $' + x * s + '$. Jarak $P$ ke pusat adalah ….', ans, wrong: [[cari === 't' ? (z - x) * s : (x + y) * s, 'Gunakan Pythagoras.'], [x * s, 'Itu jari-jarinya.'], [ans + s, 'Hitung ulang.'], [ans - 1, 'Hitung ulang.']], intuition: 'Garis singgung tegak lurus jari-jari, jadi terbentuk segitiga siku-siku.', steps: ['$d^2=r^2+t^2$.', 'Hasilnya $' + ans + '$.'], hints: ['Di mana sudut sikunya?', 'Mana sisi miringnya?'], check: () => (cari === 't' ? Math.sqrt((z * s) ** 2 - (x * s) ** 2) : Math.hypot(x * s, y * s)) }); },
  });
  materi('olA-cina', {
    intuisi: 'Bila kita hanya tahu **sisa** sebuah bilangan terhadap beberapa pembagi yang saling prima, bilangan itu tetap bisa ditentukan. **Teorema Sisa Cina** menjamin solusinya ada dan berulang tiap hasil kali semua pembagi.',
    konteks: 'Soal antrean dan baris-berbaris, penjadwalan siklus, dan percepatan perhitungan RSA.',
    rumus: [[R`x\equiv a\ (m),\ x\equiv b\ (n),\ \gcd(m,n)=1`, 'Tepat satu solusi di setiap rentang sepanjang mn.', 'Syarat'], [R`x=x_0+k\,mn`, 'Semua solusi.', 'Bentuk umum']],
    contoh: [
      ['Dua syarat', R`$x\equiv2\ (3)$, $x\equiv3\ (5)$.`, ['sisa 2 oleh 3', 'sisa oleh 5'], [[2, 2], [5, 0], [8, 3]], [['2, 5, 8', 'Daftar syarat pertama.'], ['8 bersisa 3', 'Cek syarat kedua.'], ['x=8+15k', 'Berulang tiap 15.']], '8', () => crt([3, 5], [2, 3]) === 8],
      ['Tiga syarat', R`$x\equiv2\,(3),3\,(5),2\,(7)$.`, ['x', 'oleh 7'], [[8, 1], [23, 2]], [['x=8+15k', 'Dari dua syarat.'], ['23 bersisa 2', 'Cek oleh 7.'], ['x=23', 'Terkecil.']], '23', () => crt([3, 5, 7], [2, 3, 2]) === 23],
    ],
    jebakan: [['Jumlahkan saja sisanya.', 'Harus memenuhi semua syarat sekaligus.'], ['Solusinya hanya satu.', 'Berulang tiap hasil kali pembagi.'], ['Berlaku untuk pembagi apa pun.', 'Jaminan ada hanya bila saling prima.']],
    pra: ['olA-modulo'], lanjut: ['olA-fermat'],
  });
  materi('olA-fermat', {
    intuisi: 'Pangkat dalam modulo selalu berputar. **Fermat** memberi panjang putarannya untuk modulus prima: $a^{p-1}\\equiv1$. **Euler** memperluasnya ke modulus apa pun memakai $\\varphi(n)$, banyak bilangan yang relatif prima dengan $n$.',
    konteks: 'Mencari digit terakhir pangkat besar, soal olimpiade, dan dasar kriptografi RSA.',
    rumus: [[R`a^{p-1}\equiv1\pmod p`, 'p prima dan tidak membagi a.', 'Fermat kecil'], [R`a^{\varphi(n)}\equiv1\pmod n`, 'FPB(a,n)=1.', 'Euler']],
    contoh: [
      ['Sisa pangkat', R`Sisa $3^{100}$ oleh $7$.`, ['pangkat', 'sisa'], [[1, 3], [2, 2], [4, 4], [6, 1]], [[R`3^6\equiv1`, 'Fermat.'], [R`100=6\cdot16+4`, 'Pecah pangkat.'], [R`3^4=81\equiv4`, 'Sisa.']], '4', () => pm(3, 100, 7) === 4],
      ['Phi', R`$\varphi(12)$?`, ['k', 'FPB dengan 12'], [[1, 1], [5, 1], [7, 1], [11, 1]], [['1, 5, 7, 11', 'Yang relatif prima.'], [R`12\cdot\tfrac12\cdot\tfrac23`, 'Rumus.'], ['=4', 'Cocok.']], '4', () => phi(12) === 4],
    ],
    jebakan: [['Fermat berlaku untuk modulus apa pun.', 'Hanya prima; selainnya pakai Euler.'], ['Pangkat direduksi modulo p.', 'Direduksi modulo p−1.'], [R`$\varphi(n)=n-1$ selalu.`, 'Hanya bila n prima.']],
    pra: ['olA-modulo'], lanjut: [],
  });
  materi('olB-vieta', {
    intuisi: 'Koefisien polinom sudah menyimpan informasi tentang akarnya. Untuk $x^2-sx+p=0$, jumlah akarnya $s$ dan hasil kalinya $p$. Dengan **Vieta**, banyak ungkapan simetris akar bisa dihitung tanpa pernah mencari akarnya.',
    konteks: 'Soal olimpiade aljabar, menyusun persamaan dari akar, dan memeriksa jawaban.',
    rumus: [[R`\alpha+\beta=-\tfrac ba,\ \alpha\beta=\tfrac ca`, 'Untuk kuadrat.', 'Vieta kuadrat'], [R`\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta`, 'Identitas pokok.', 'Jumlah kuadrat']],
    contoh: [
      ['Jumlah kuadrat', R`$x^2-5x+6=0$, $\alpha^2+\beta^2$?`, ['s', 'p'], [[5, 6]], [['s=5,\\ p=6', 'Baca koefisien.'], ['25-12', 'Identitas.'], ['=13', 'Cek: 4+9.']], '13', () => 5 * 5 - 12 === 13],
      ['Kubik', R`$x^3-6x^2+11x-6=0$, jumlah kuadrat akar?`, ['jumlah', 'pasangan'], [[6, 11]], [['s_1=6', 'Jumlah.'], ['s_2=11', 'Pasangan.'], ['36-22=14', 'Akarnya 1, 2, 3.']], '14', () => 36 - 22 === 14],
    ],
    jebakan: [[R`$\alpha+\beta=b/a$.`, 'Ada tanda minus.'], [R`$\alpha^2+\beta^2=(\alpha+\beta)^2$.`, 'Harus dikurangi 2αβ.'], ['Vieta hanya untuk akar real.', 'Berlaku juga untuk akar kompleks.']],
    pra: ['smp9-kuadrat', 'olB-identitas'], lanjut: [],
  });
  materi('olC-lingkaran', {
    intuisi: 'Lingkaran menyimpan banyak hubungan tetap. Sudut yang menghadap busur yang sama besarnya sama, dan setengah sudut pusatnya. Untuk titik di dalam lingkaran, hasil kali potongan setiap tali busur yang melaluinya selalu sama.',
    konteks: 'Inti soal geometri olimpiade: mengejar sudut dan mencari panjang tanpa koordinat.',
    rumus: [[R`\angle_{keliling}=\tfrac12\angle_{pusat}`, 'Busur yang sama.', 'Sudut keliling'], [R`PA\cdot PB=PC\cdot PD`, 'Tali busur berpotongan.', 'Kuasa titik']],
    contoh: [
      ['Sudut', R`Sudut pusat $100^\circ$, sudut keliling?`, ['pusat', 'keliling'], [[100, 50]], [['100^\\circ', 'Sudut pusat.'], [R`\div2`, 'Aturan.'], ['50^\\circ', 'Hasil.']], '50°', () => 100 / 2 === 50],
      ['Kuasa titik', 'PA=3, PB=8, PC=4. PD?', ['PA', 'PB', 'PC'], [[3, 8, 4]], [[R`3\cdot8=24`, 'Hasil kali.'], [R`24=4\cdot PD`, 'Samakan.'], ['PD=6', 'Bagi.']], '6', () => (3 * 8) / 4 === 6],
    ],
    jebakan: [['Sudut keliling sama dengan sudut pusat.', 'Setengahnya.'], ['Sudut bersebelahan pada segi empat tali busur berjumlah 180°.', 'Yang berhadapan.'], ['PA + PB = PC + PD.', 'Yang sama hasil kalinya.']],
    pra: ['smp8-pythagoras'], lanjut: ['olC-ceva'],
  });
})();
