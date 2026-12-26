/* sd_w2.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const uq = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { if (!valid(p[0]) || seen.has(p[0])) continue; seen.add(p[0]); o.push(p); } return o; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const pm = (a, n, m) => { let r = 1 % m, b = a % m; while (n > 0) { if (n & 1) r = (r * b) % m; b = (b * b) % m; n = Math.floor(n / 2); } return r; };
  const big = (a, n, m) => Number(BigInt(a) ** BigInt(n) % BigInt(m));
  const order = (a, m) => { let k = 1, v = a % m; while (v !== 1 % m && k <= m) { v = (v * a) % m; k++; } return k; };

  // ======================================================= olA-modulo
  const MD = {
    sisa(r, lv) {
      const a = r.pick([2, 3, 4, 5, 6, 7, 8, 9]), m = r.pick([5, 7, 9, 11]), n = r.int(20, 220);
      if (gcd(a, m) !== 1 || a % m === 1) return MD.sisa(r, lv);
      const L = order(a, m); if (L > 8 || L < 2) return MD.sisa(r, lv);
      const e = n % L === 0 ? L : n % L, ans = pm(a, n, m), rows = []; for (let k = 1; k <= L; k++) rows.push([a + '^' + k, pm(a, k, m)]);
      return SD.num(r, { stem: 'Sisa pembagian $' + a + '^{' + n + '}$ oleh $' + m + '$ adalah ….', ans,
        wrong: uq([[pm(a, n % m || m, m), 'Eksponen tidak dikurangi dengan $' + m + '$; panjang siklus sisa adalah ' + L + ', bukan ' + m + '.'], [(a * n) % m, 'Itu sisa $a\\times n$, padahal soal meminta pangkat $a^n$.'], [n % m, 'Itu sisa $n$ oleh $m$; yang dibagi adalah $a^n$, bukan $n$.'], [(ans + 1) % m, 'Selisih satu: periksa lagi suku ke-' + e + ' dari siklus sisa.'], [a % m, 'Itu hanya sisa $a^1$; eksponennya ' + n + ', bukan 1.'], [(ans + 2) % m, 'Hitung suku siklus yang tepat, bukan suku di dekatnya.']], ans),
        okWhy: 'Benar. Siklus sisa panjang ' + L + '; ' + n + ' mod ' + L + ' menunjuk suku ke-' + e + ', yaitu ' + ans + '.',
        intuition: 'Sisa $a^k$ oleh $m$ **berulang** (seperti jarum jam). Cukup cari panjang siklusnya $L$, lalu eksponen raksasa diganti dengan $n \\bmod L$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const baris = []; let v = 1;
  for (let k = 1; k <= L; k++) { const w = v * a, s = w % m; baris.push('$' + a + '^{' + k + '}$: ' + (k === 1 ? '' : 'sisa sebelumnya kali ' + a + ', ') + '$' + v + '\\times' + a + '=' + w + '$, sisanya dibagi ' + m + ' adalah **' + s + '**.'); v = s; }
  return ['Kita cukup mencatat **sisanya**, tidak perlu menghitung pangkat yang raksasa.', ...baris,
  'Sisa kembali ke 1, jadi polanya berulang tiap ' + L + ' langkah.',
  'Cari posisi $' + n + '$ dalam pola: $' + n + '=' + L + '\\times' + Math.floor(n / L) + '+' + (n % L) + '$.',
  (n % L === 0 ? 'Sisanya 0, artinya jatuh di suku terakhir pola (ke-' + L + ').' : 'Sisanya ' + (n % L) + ', jadi pakai suku ke-' + e + '.'),
  'Suku ke-' + e + ' bernilai ' + ans + '. Itulah jawabannya.']; })(), hints: ['Hitung sisa pangkat berurutan sampai muncul 1.', 'Panjang siklus dipakai untuk memperkecil eksponen.'],
        plot: tb(['Pangkat', 'Sisa mod ' + m], rows, 'Satu siklus sisa'), check: () => big(a, n, m) });
    },
    satuan(r, lv) {
      const a = r.pick([2, 3, 4, 7, 8, 9]), n = r.int(15, 400), ans = pm(a, n, 10), rows = [];
      for (let k = 1; k <= 4; k++) rows.push([a + '^' + k, pm(a, k, 10)]);
      return SD.num(r, { stem: 'Angka satuan dari $' + a + '^{' + n + '}$ adalah ….', ans,
        wrong: uq([[pm(a, n % 4, 10), 'Jika $n \\bmod 4=0$, jangan pakai pangkat 0 (hasil 1); pakai pangkat ke-4 dalam siklus.'], [(a * n) % 10, 'Itu satuan $a\\times n$, bukan $a^n$.'], [n % 10, 'Itu satuan dari $n$, bukan dari $a^n$.'], [a, 'Itu hanya satuan $a^1$; eksponennya ' + n + '.'], [(ans + 1) % 10, 'Selisih satu: cocokkan $n \\bmod 4$ dengan urutan satuan pada tabel.'], [(ans + 3) % 10, 'Periksa lagi suku siklus yang ditunjuk oleh $n \\bmod 4$.']], ans),
        okWhy: 'Benar. Satuan berulang tiap 4 pangkat; ' + n + ' mod 4 = ' + (n % 4) + ', dan suku yang sesuai adalah ' + ans + '.',
        intuition: 'Angka satuan adalah sisa pembagian oleh 10. Untuk pangkat bilangan bulat, satuan berulang dengan panjang siklus 1, 2, atau 4 saja.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const s = [1, 2, 3, 4].map((k) => Math.pow(a, k));
  return ['Angka satuan hasil perkalian hanya ditentukan angka satuan yang dikalikan.',
  'Hitung beberapa pangkat pertama: ' + s.map((v, i) => '$' + a + '^{' + (i + 1) + '}=' + v + '$').join(', ') + '.',
  'Satuannya berturut-turut: ' + s.map((v) => v % 10).join(', ') + '. Setelah itu polanya berulang tiap 4.',
  'Cari posisi ' + n + ': $' + n + '=4\\times' + Math.floor(n / 4) + '+' + (n % 4) + '$.',
  (n % 4 === 0 ? 'Sisanya 0, jadi pakai suku ke-4.' : 'Sisanya ' + (n % 4) + ', jadi pakai suku ke-' + (n % 4) + '.'),
  'Angka satuannya $' + ans + '$.']; })(), hints: ['Siklus satuan paling panjang 4.', 'Gunakan $n \\bmod 4$ untuk memilih suku.'],
        plot: tb(['Pangkat', 'Satuan'], rows, 'Siklus angka satuan'), check: () => big(a, n, 10) });
    },
    jam(r, lv) {
      const h = r.int(1, 12), N = r.int(50, 900), ans = ((h - 1 + N) % 12) + 1, rows = [[h, 'jam awal'], [N % 12, 'N mod 12'], [ans, 'jam akhir']];
      return SD.num(r, { stem: 'Jarum pendek jam dinding (angka 1 sampai 12) menunjuk angka $' + h + '$. Setelah $' + N + '$ jam, jarum menunjuk angka ….', ans,
        wrong: uq([[((h - 1 + N) % 12) || 12, 'Periksa lagi: sisa 0 berarti angka 12, tetapi hitung dengan awal $' + h + '$.'], [(N % 12) || 12, 'Itu mengabaikan posisi awal $' + h + '$; tambahkan dahulu.'], [(h + N) % 12 === ans ? ((ans % 12) + 1) : (h + N) % 12, 'Sisa 0 harus ditulis 12, dan hitungan sisa dari $' + (h + N) + '$ perlu dicek.'], [ans === 12 ? 1 : ans + 1, 'Selisih satu: kurangi 1 sebelum mod, lalu tambah 1 lagi.'], [ans === 1 ? 12 : ans - 1, 'Selisih satu: periksa kapan 12 muncul sebagai sisa 0.'], [Math.min(12, N % 7 + 1), 'Siklus jam adalah 12, bukan 7.']], ans),
        okWhy: 'Benar. $' + N + ' \\bmod 12=' + (N % 12) + '$, jadi bergeser ' + (N % 12) + ' angka dari $' + h + '$ menuju ' + ans + '.',
        intuition: 'Jam dinding adalah modulo 12: setelah 12 jam, jarum kembali ke tempat semula, jadi hanya sisa $N \\bmod 12$ yang berpengaruh.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const k = Math.floor(N / 12), s = N % 12, t = h + s;
  return ['Setiap 12 jam, jarum jam kembali ke tempat yang sama.',
  'Berapa putaran penuh dalam ' + N + ' jam: $12\\times' + k + '=' + 12 * k + '$.',
  'Sisa jamnya: $' + N + '-' + 12 * k + '=' + s + '$.',
  'Majukan dari pukul ' + h + ': $' + h + '+' + s + '=' + t + '$.',
  (t > 12 ? 'Lewat dari 12, kurangi 12: $' + t + '-12=' + ans + '$.' : 'Belum lewat 12, jadi langsung pukul ' + ans + '.')]; })(), hints: ['Kelipatan 12 jam tidak mengubah posisi.', 'Sisa 0 berarti kembali ke posisi awal; angka 12 adalah posisi nol.'],
        plot: tb(['Hitungan', 'Nilai'], rows, 'Jam adalah modulo 12'), check: () => { let p = h; for (let i = 0; i < N % 12; i++) p = p === 12 ? 1 : p + 1; return p; } });
    },
    aritmetika(r, lv) {
      const m = r.pick([7, 9, 11, 13]), A = r.int(120, 990), B = r.int(120, 990), C = r.int(50, 500), ans = (((A % m) * (B % m)) + (C % m)) % m;
      return SD.num(r, { stem: 'Sisa pembagian $' + A + '\\times' + B + '+' + C + '$ oleh $' + m + '$ adalah ….', ans,
        wrong: uq([[(A * B) % m, 'Suku $+' + C + '$ ikut menggeser sisa; jangan dihilangkan.'], [((A % m) + (B % m) + (C % m)) % m, 'Dua bilangan pertama dikalikan, bukan dijumlahkan.'], [(((A % m) * (B % m)) + C) % m === ans ? (ans + 1) % m : (((A % m) * (B % m)) + C) % m, 'Sisa $' + C + '$ sendiri juga harus direduksi dahulu.'], [(ans + 1) % m, 'Selisih satu: periksa kembali sisa tiap bilangan.'], [(ans + 3) % m, 'Periksa perkalian sisa $' + (A % m) + '\\times' + (B % m) + '$.'], [(A % m), 'Itu sisa $' + A + '$ saja; seluruh ungkapan harus dihitung.']], ans),
        okWhy: 'Benar. $' + A + '\\equiv' + (A % m) + '$, $' + B + '\\equiv' + (B % m) + '$, $' + C + '\\equiv' + (C % m) + '$, sehingga $(' + (A % m) + ')(' + (B % m) + ')+' + (C % m) + '\\equiv' + ans + '$ (mod ' + m + ').',
        intuition: 'Aritmetika modulo boleh mengganti tiap bilangan dengan sisanya sebelum menjumlah atau mengalikan. Bilangan besar pun menyusut menjadi bilangan kecil.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const x = A % m, y = B % m, z = C % m;
  return ['Saat yang dicari hanya sisa, tiap bilangan boleh diganti sisanya dulu supaya angkanya kecil.',
  ...[[A, x], [B, y], [C, z]].map(([v, s]) => '$' + v + '=' + m + '\\times' + Math.floor(v / m) + '+' + s + '$, jadi sisa ' + v + ' adalah ' + s + '.'),
  'Kalikan dua sisa pertama: $' + x + '\\times' + y + '=' + x * y + '$.',
  'Tambah sisa ketiga: $' + x * y + '+' + z + '=' + (x * y + z) + '$.',
  'Ambil sisanya lagi: $' + (x * y + z) + '=' + m + '\\times' + Math.floor((x * y + z) / m) + '+' + ans + '$. Jawabannya $' + ans + '$.']; })(), hints: ['Reduksi dulu setiap bilangan.', 'Perkalian dan penjumlahan boleh dilakukan pada sisa.'],
        plot: tb(['Bilangan', 'Sisa mod ' + m], [[A, A % m], [B, B % m], [C, C % m]], 'Sisa tiap bilangan'), check: () => Number((BigInt(A) * BigInt(B) + BigInt(C)) % BigInt(m)) });
    },
    fermat(r, lv) {
      const p = r.pick([5, 7, 11, 13]), a = r.pick([2, 3, 4, 6, 8, 9].filter((x) => x % p !== 0)), k = r.int(6, 30), e = r.int(1, p - 2), N = (p - 1) * k + e, ans = pm(a, e, p);
      return SD.num(r, { stem: 'Karena $' + p + '$ prima, sisa pembagian $' + a + '^{' + N + '}$ oleh $' + p + '$ adalah ….', ans,
        wrong: uq([[1, 'Sisa 1 hanya untuk eksponen kelipatan $' + (p - 1) + '$; di sini eksponen bersisa ' + e + '.'], [pm(a, N % p, p), 'Siklus Fermat berpanjang $p-1=' + (p - 1) + '$, bukan $p$.'], [a % p, 'Itu sisa $a^1$; sisa eksponen sebenarnya ' + e + '.'], [(ans + 1) % p, 'Selisih satu: hitung $' + a + '^{' + e + '}$ dengan cermat.'], [(ans + 2) % p, 'Periksa lagi $' + a + '^{' + e + '} \\bmod ' + p + '$.'], [pm(a, (N % (p - 1)) + 1, p), 'Sisa eksponen $N \\bmod (p-1)=' + e + '$, jangan ditambah 1.']], ans),
        okWhy: 'Benar. $a^{' + (p - 1) + '}\\equiv1$ (Fermat), jadi $a^{' + N + '}\\equiv a^{' + e + '}\\equiv' + ans + '$ (mod ' + p + ').',
        intuition: 'Teorema Kecil Fermat: untuk bilangan prima $p$ dan $p\\nmid a$, pangkat $p-1$ selalu menghasilkan sisa 1. Jadi eksponen cukup dihitung modulo $p-1$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const w = Math.pow(a, e);
  return ['Teorema Fermat: untuk $p$ prima, $a^{p-1}$ bersisa 1 jika dibagi $p$.',
  'Di sini $p=' + p + '$, jadi $' + a + '^{' + (p - 1) + '}$ bersisa 1. Kelompok sebesar itu boleh dibuang.',
  'Pecah pangkatnya: $' + N + '=' + (p - 1) + '\\times' + k + '+' + e + '$.',
  'Yang tersisa hanya $' + a + '^{' + e + '}=' + w + '$.',
  'Cari sisanya: $' + w + '=' + p + '\\times' + Math.floor(w / p) + '+' + ans + '$. Jawabannya $' + ans + '$.']; })(), hints: ['Ingat $a^{p-1}\\equiv1$.', 'Bagi eksponen dengan $p-1$ dan ambil sisanya.'],
        plot: tb(['Eksponen', 'Hasil'], [['p-1', p - 1], ['N mod (p-1)', e], ['Sisa', ans]], 'Reduksi eksponen'), check: () => big(a, N, p) });
    },
  };
  SD.otopic({ id: 'olA-modulo', grp: 'A', title: 'Kongruensi modulo dan sisa pembagian', blurb: 'Aritmetika jam, sisa pangkat besar, angka satuan, Teorema Kecil Fermat',
    gen: (r, lv) => MD[r.pick(lv === 1 ? ['sisa', 'satuan', 'jam'] : ['sisa', 'satuan', 'jam', 'aritmetika', 'fermat'])](r, lv) });
  SD.materi('olA-modulo', {
    intuisi: R`Jam dinding hanya punya 12 angka: setelah angka 12 kita kembali ke 1. Itulah **modulo**. Dua bilangan **kongruen** modulo $m$ bila selisihnya kelipatan $m$, atau sama saja: sisa pembagiannya oleh $m$ sama. Karena sisa pangkat berulang seperti putaran jam, pangkat raksasa seperti $7^{2025}$ cukup diganti dengan satu putaran siklus kecil.`,
    konteks: R`Mencari angka satuan atau sisa pangkat bilangan sangat besar, menentukan hari dalam seminggu (modulo 7), memeriksa keterbagian, dan membuktikan bahwa suatu persamaan tidak punya solusi bulat. Teknik ini muncul hampir di setiap babak olimpiade.`,
    rumus: [
      [R`a\equiv b\pmod m\ \Longleftrightarrow\ m\mid(a-b)`, R`Sama dengan: sisa $a$ oleh $m$ sama dengan sisa $b$ oleh $m$.`],
      [R`a\equiv b,\ c\equiv d\ \Rightarrow\ a+c\equiv b+d,\ \ ac\equiv bd,\ \ a^n\equiv b^n`, R`Berlaku untuk jumlah, kali, dan pangkat; pembagian tidak otomatis boleh.`],
      [R`a^{p-1}\equiv1\pmod p`, R`Teorema Kecil Fermat: $p$ prima dan $p\nmid a$.`],
      [R`a^n\equiv a^{\,n\bmod L}\pmod m`, R`$L$ panjang siklus sisa; bila $n\bmod L=0$ pakai $a^L$.`],
    ],
    contoh: [
      { judul: 'Angka satuan pangkat besar', soal: R`Tentukan angka satuan $7^{2025}$.`,
        grafik: SD.fig(tb(['Pangkat', 'Satuan'], [['7^1', 7], ['7^2', 9], ['7^3', 3], ['7^4', 1]], 'Siklus satuan pangkat 7'), R`Satuan berulang tiap 4 pangkat: 7, 9, 3, 1.`),
        langkah: [[R`7^1,7^2,7^3,7^4\ \to\ 7,9,3,1`, 'Tabelkan satuan beberapa pangkat pertama sampai pola mulai berulang.'], [R`2025\bmod4=1`, 'Siklus panjang 4, sehingga hanya sisa eksponen yang menentukan.'], [R`7^{2025}\equiv7^1\equiv7\pmod{10}`, 'Sisa 1 menunjuk suku pertama siklus, yaitu 7.']], hasil: R`Angka satuannya $7$.`, cek: () => big(7, 2025, 10) === 7 && 2025 % 4 === 1 },
      { judul: 'Teorema Kecil Fermat', soal: R`Tentukan sisa pembagian $3^{100}$ oleh $7$.`,
        grafik: SD.fig(tb(['Pangkat', 'Sisa mod 7'], [['3^1', 3], ['3^2', 2], ['3^3', 6], ['3^4', 4], ['3^5', 5], ['3^6', 1]], 'Siklus panjang 6 = p-1'), R`Sisa kembali ke 1 pada pangkat 6.`),
        langkah: [[R`3^6\equiv1\pmod7`, 'Fermat dengan $p=7$: pangkat $p-1=6$ memberi sisa 1.'], [R`100=6\times16+4`, 'Pisahkan 16 putaran penuh; tersisa pangkat 4.'], [R`3^{100}\equiv(3^6)^{16}\cdot3^4\equiv3^4=81`, 'Putaran penuh bernilai 1 sehingga tinggal $3^4$.'], [R`81=7\times11+4\ \Rightarrow\ 81\equiv4`, 'Reduksi 81 terhadap 7 untuk mendapat sisa akhir.']], hasil: R`Sisanya $4$.`, cek: () => big(3, 100, 7) === 4 && pm(3, 6, 7) === 1 && 81 % 7 === 4 },
    ],
    jebakan: [[R`Sisa $a^n$ oleh $m$ dicari dengan $n \bmod m$ sebagai eksponen.`, R`Panjang siklus belum tentu $m$. Cari siklusnya ($L$ atau $p-1$ untuk prima).`], [R`Bila $n \bmod L=0$, hasilnya $a^0=1$.`, R`Pakai suku terakhir siklus $a^L$ (bukan $a^0$) kecuali memang bernilai 1.`], [R`Fermat berlaku untuk modulus apa saja.`, R`Hanya untuk modulus **prima** dan $a$ bukan kelipatan $p$.`], [R`$ac\equiv bc\Rightarrow a\equiv b$ selalu.`, R`Pembagian hanya boleh bila $c$ relatif prima dengan modulus.`]],
    pra: ['sd4-faktor', 'olA-euclid'], lanjut: ['olA-diophantine', 'sma10-eksplog'],
  });

  // ======================================================= olA-diophantine
  const posSol = (a, b, c) => { const s = []; for (let x = 1; a * x < c; x++) { const y = (c - a * x) / b; if (Number.isInteger(y) && y >= 1) s.push([x, y]); } return s; };
  const DP = {
    banyak(r, lv) {
      const th = r.pick([0, 1, 2]), a = r.pick([2, 3, 4, 5, 6, 7]), b = r.pick([3, 4, 5, 7, 8, 9, 11].filter((x) => x !== a)), c = r.int(30, 90 + 10 * lv), s = posSol(a, b, c), ans = s.length;
      if (ans < 2 || ans > 7) return DP.banyak(r, lv);
      const stem = [
        'Seseorang membayar Rp' + c + ' ribu dengan uang pecahan Rp' + a + ' ribu ($x$ lembar) dan Rp' + b + ' ribu ($y$ lembar), masing-masing paling sedikit satu lembar. Banyak kombinasi $(x,y)$ yang mungkin adalah ….',
        'Perangko bernilai ' + a + ' ribu dan ' + b + ' ribu dipakai untuk menempel total ' + c + ' ribu, tiap jenis minimal satu. Banyak pasangan $(x,y)$ jumlah perangko adalah ….',
        'Banyak pasangan bilangan bulat positif $(x,y)$ yang memenuhi $' + a + 'x+' + b + 'y=' + c + '$ adalah ….'][th];
      return SD.num(r, { stem, ans,
        wrong: uq([[ans + 1, 'Terlalu banyak: pastikan $x$ dan $y$ keduanya bulat positif.'], [ans - 1, 'Terlalu sedikit: periksa semua nilai $y$ yang mungkin.'], [Math.floor(c / a), 'Itu hanya batas nilai $x$; $y$ juga harus bulat.'], [Math.floor(c / b), 'Itu hanya batas nilai $y$; $x$ juga harus bulat.'], [ans + 2, 'Pengecekan kurang teliti; hitung ulang sisa tiap nilai $y$.']], ans),
        okWhy: 'Benar. Ada ' + ans + ' pasangan: ' + s.map((q) => '(' + q[0] + ',' + q[1] + ')').join(', ') + '.',
        intuition: 'Selidiki $y=1,2,3,\\dots$ sampai $c-by$ tidak positif. Hanya $y$ yang membuat $c-by$ **kelipatan** $a$ menghasilkan $x$ bulat.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const semua = []; for (let y = 1; c - b * y > 0; y++) semua.push([y, c - b * y]);
  return ['Kita cari $x$ dan $y$ bulat positif. Pindahkan dulu: $' + a + 'x=' + c + '-' + b + 'y$.',
  'Jadi $' + c + '-' + b + 'y$ harus positif dan habis dibagi ' + a + '. Coba $y=1,2,3$ dan seterusnya.',
  ...semua.slice(0, 40).map(([y, sisa]) => '$y=' + y + '$: $' + c + '-' + b + '\\times' + y + '=' + sisa + '$, ' + (sisa % a === 0 ? 'habis dibagi ' + a + ', dapat $x=' + sisa / a + '$. **Cocok.**' : 'tidak habis dibagi ' + a + '.')),
  'Yang cocok dihitung: ada $' + ans + '$ pasangan.']; })(), hints: ['Uji $y$ satu per satu.', 'Syarat: $c-by$ positif dan kelipatan $a$.'],
        plot: tb(['x', 'y'], s, 'Solusi bulat positif'), check: () => { let n = 0; for (let y = 1; b * y < c; y++) if ((c - b * y) % a === 0) n++; return n; } });
    },
    syarat(r, lv) {
      const g = r.pick([2, 3, 4, 5, 6]), a1 = r.pick([2, 3, 5, 7]), b1 = r.pick([3, 4, 5, 7, 11].filter((x) => x !== a1 && gcd(x, a1) === 1)), a = g * a1, b = g * b1, k = r.int(3, 12), bad = [];
      const ok = g * k + r.int(1, g - 1); while (bad.length < 3) { const v = g * r.int(2, 15); if (!bad.includes(v) && v !== ok) bad.push(v); }
      return SM.mcx(r, { stem: 'Persamaan $' + a + 'x+' + b + 'y=c$ tidak memiliki solusi bilangan bulat $(x,y)$ untuk $c=$ ….', ok: [String(ok), 'Benar. FPB$(' + a + ',' + b + ')=' + g + '$ dan $' + ok + '$ bukan kelipatan ' + g + ', sehingga mustahil.'],
        bad: bad.map((v) => [String(v), 'Salah: $' + v + '$ kelipatan ' + g + ' (FPB), sehingga solusi bulat ada.']),
        intuition: 'Ruas kiri $ax+by$ selalu kelipatan $\\text{FPB}(a,b)$, apa pun bilangan bulat $x,y$. Jadi $c$ yang bukan kelipatan FPB tak mungkin dicapai.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['FPB dari ' + a + ' dan ' + b + ' adalah ' + g + '.',
  'Artinya $' + a + 'x$ dan $' + b + 'y$ selalu kelipatan ' + g + ', sehingga jumlahnya juga.',
  'Jadi $c$ harus habis dibagi ' + g + '. Cek tiap pilihan.',
  ...[ok, ...bad].sort((u, v) => u - v).map((v) => '$' + v + '=' + g + '\\times' + Math.floor(v / g) + '+' + (v % g) + '$: ' + (v % g === 0 ? 'habis dibagi, ada solusi.' : 'bersisa, **tidak ada** solusi.')),
  'Jawabannya $' + ok + '$.']; })(), hints: ['Cari FPB kedua koefisien.', 'Solusi ada bila $\\text{FPB}\\mid c$.'],
        plot: tb(['Besaran', 'Nilai'], [['FPB', g], ['c', ok], ['c mod FPB', ok % g]], 'Syarat solusi'), check: () => ok % gcd(a, b) !== 0 && bad.every((v) => v % gcd(a, b) === 0) });
    },
    umum(r, lv) {
      const g = r.pick([1, 1, 2, 3]), a1 = r.pick([2, 3, 4, 5, 7]), b1 = r.pick([3, 5, 7, 8, 9].filter((x) => x !== a1 && gcd(x, a1) === 1)), a = g * a1, b = g * b1, x0 = r.int(1, 9), y0 = r.int(1, 9), c = a * x0 + b * y0, ans = x0 + b1;
      return SD.num(r, { stem: 'Pasangan $(x,y)=(' + x0 + ',' + y0 + ')$ memenuhi $' + a + 'x+' + b + 'y=' + c + '$. Solusi bulat berikutnya dengan nilai $x$ **lebih besar** (selisih terkecil) memiliki $x=$ ….', ans,
        wrong: uq([[x0 + b, 'Langkahnya $\\frac{b}{\\text{FPB}}$, bukan $b$ penuh, bila FPB lebih dari 1.'], [x0 + 1, 'Menambah 1 pada $x$ merusak persamaan; $y$ tidak bulat.'], [x0 + a1, 'Itu langkah untuk $y$ (arah terbalik); $x$ bergeser sebesar $\\frac{b}{\\text{FPB}}$.'], [x0 + a1 * b1, 'Terlalu jauh, melewati solusi terdekat.'], [x0 - b1, 'Itu solusi dengan $x$ lebih kecil, bukan lebih besar.']], ans),
        okWhy: 'Benar. $x$ bertambah $\\frac{' + b + '}{' + g + '}=' + b1 + '$ dan $y$ berkurang ' + a1 + '; $x=' + ans + '$, $y=' + (y0 - a1) + '$.',
        intuition: 'Jika $(x_0,y_0)$ solusi, tambah $x$ sebesar $\\frac{b}{g}$ dan kurangi $y$ sebesar $\\frac{a}{g}$: totalnya tetap $c$. Itulah seluruh keluarga solusi bulat.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Sudah diketahui satu solusi: $x=' + x0 + '$, $y=' + y0 + '$.',
  'Solusi lain didapat dengan menambah $x$ dan mengurangi $y$, tetapi jumlahnya harus tetap ' + c + '.',
  'FPB ' + a + ' dan ' + b + ' adalah ' + g + '.',
  'Langkah terkecil untuk $x$: $\\frac{' + b + '}{' + g + '}=' + b1 + '$. Langkah untuk $y$: $\\frac{' + a + '}{' + g + '}=' + a1 + '$.',
  'Cek seimbang: $x$ naik ' + b1 + ' menambah $' + a + '\\times' + b1 + '=' + a * b1 + '$, $y$ turun ' + a1 + ' mengurangi $' + b + '\\times' + a1 + '=' + b * a1 + '$. Sama besar.',
  'Jadi $x$ berikutnya $' + x0 + '+' + b1 + '=' + ans + '$.']; })(), hints: ['Solusi umum: $x=x_0+\\frac bg t$.', 'Pilih $t=1$.'],
        plot: tb(['t', 'x', 'y'], [-1, 0, 1].map((t) => [t, x0 + b1 * t, y0 - a1 * t]), 'Keluarga solusi'), check: () => { const x = x0 + b / gcd(a, b), y = y0 - a / gcd(a, b); return a * x + b * y === c ? x : NaN; } });
    },
    frobenius(r, lv) {
      const [a, b] = r.pick([[3, 5], [3, 7], [4, 5], [5, 7], [3, 8], [4, 7], [5, 6], [2, 9]]), ans = a * b - a - b;
      const can = (n) => { for (let x = 0; a * x <= n; x++) if ((n - a * x) % b === 0) return true; return false; };
      const rows = []; for (let n = ans - 1; n <= ans + 3; n++) rows.push([n, can(n) ? 'bisa' : 'tidak']);
      return SD.num(r, { stem: 'Perangko tersedia bernilai $' + a + '$ dan $' + b + '$ (jumlah tak terbatas). Nilai terbesar yang **tidak** dapat dibentuk tepat dari kombinasi keduanya adalah ….', ans,
        wrong: uq([[a * b, 'Hasil kali justru dapat dibentuk ($b$ perangko bernilai $a$).'], [a + b, 'Itu nilai terkecil yang memakai kedua jenis, bukan yang terbesar tak terbentuk.'], [a * b - a, 'Itu masih bisa dibentuk: $(b-1)$ perangko bernilai $a$ ditambah beberapa kombinasi.'], [a * b - b, 'Itu bisa dibentuk dengan perangko bernilai $b$.'], [a * b - a - b + 1, 'Nilai ini sudah bisa dibentuk; yang terbesar tak terbentuk tepat satu lebih kecil.']], ans),
        okWhy: 'Benar. Rumus $ab-a-b=' + a * b + '-' + a + '-' + b + '=' + ans + '$; semua nilai sesudahnya dapat dibentuk.',
        intuition: 'Untuk $a,b$ saling prima, ada suatu batas: semua bilangan di atas $ab-a-b$ dapat dibentuk, dan tepat $ab-a-b$ sendiri tidak.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Soal ini mencari jumlah terbesar yang **tidak bisa** dibuat dari ' + a + ' dan ' + b + '.',
  'Keduanya tidak punya faktor bersama selain 1, jadi rumus Frobenius berlaku: $ab-a-b$.',
  'Kalikan: $' + a + '\\times' + b + '=' + a * b + '$.',
  'Kurangi ' + a + ': $' + a * b + '-' + a + '=' + (a * b - a) + '$.',
  'Kurangi ' + b + ': $' + (a * b - a) + '-' + b + '=' + ans + '$.']; })(), hints: ['Rumus Frobenius untuk dua nilai.', 'Syarat: kedua nilai relatif prima.'],
        plot: tb(['Nilai', 'Terbentuk?'], rows, 'Sekitar nilai kritis'), check: () => { for (let n = a * b; n >= 0; n--) if (!can(n)) return n; return NaN; } });
    },
  };
  SD.otopic({ id: 'olA-diophantine', grp: 'A', title: 'Persamaan Diophantine linear', blurb: 'Solusi bilangan bulat ax+by=c, syarat FPB, solusi umum, soal koin dan perangko',
    gen: (r, lv) => DP[r.pick(lv === 1 ? ['banyak', 'syarat', 'umum'] : ['banyak', 'syarat', 'umum', 'frobenius'])](r, lv) });
  SD.materi('olA-diophantine', {
    intuisi: R`Membayar Rp31 ribu hanya dengan uang pecahan 3 ribu dan 5 ribu: berapa lembar masing-masing? Itu persamaan $3x+5y=31$ dengan syarat $x,y$ **bilangan bulat**. Karena $3x+5y$ selalu kelipatan FPB$(3,5)$ dan geser $(x,y)\to(x+5,y-3)$ menjaga total, solusinya membentuk barisan titik teratur pada sebuah garis.`,
    konteks: R`Soal cerita koin, perangko, atau tiket; menentukan banyak cara pembayaran; dan soal olimpiade "buktikan tidak ada bilangan bulat yang memenuhi". Syarat FPB$\mid c$ sering menjadi kunci pembuktian.`,
    rumus: [
      [R`ax+by=c\ \text{punya solusi bulat}\ \Longleftrightarrow\ \gcd(a,b)\mid c`, R`$a,b$ tidak keduanya nol.`],
      [R`x=x_0+\frac{b}{g}t,\qquad y=y_0-\frac{a}{g}t,\qquad g=\gcd(a,b)`, R`$(x_0,y_0)$ solusi khusus; $t$ bilangan bulat.`],
      [R`\text{Terbesar tak terbentuk}=ab-a-b`, R`Untuk $a,b$ saling prima dan koefisien tak negatif (rumus Frobenius).`],
    ],
    contoh: [
      { judul: 'Membayar dengan dua pecahan', soal: R`Tentukan semua pasangan bilangan bulat positif $(x,y)$ dengan $3x+5y=31$.`,
        grafik: SD.fig(Fig.plane({ xmin: 0, xmax: 11, ymin: 0, ymax: 7, free: true, items: [{ t: 'line', m: -0.6, b: 6.2, c: 'ln1' }, { t: 'pt', x: 2, y: 5, c: 'dot2', label: '(2,5)' }, { t: 'pt', x: 7, y: 2, c: 'dot2', label: '(7,2)' }] }), R`Hanya dua titik bulat positif pada garis.`),
        langkah: [[R`x=\dfrac{31-5y}{3}`, 'Isolasi $x$ agar terlihat syarat keterbagiannya oleh 3.'], [R`y=2\Rightarrow x=7;\quad y=5\Rightarrow x=2`, 'Hanya $y=2$ dan $y=5$ membuat $31-5y$ kelipatan 3 dan positif.'], [R`y=1,3,4,6\ \text{gagal}`, 'Sisanya menghasilkan $x$ pecahan sehingga tidak dipakai.']], hasil: R`$(2,5)$ dan $(7,2)$.`, cek: () => 3 * 2 + 5 * 5 === 31 && 3 * 7 + 5 * 2 === 31 && posSol(3, 5, 31).length === 2 },
      { judul: 'Syarat dan solusi umum', soal: R`Apakah $6x+10y=44$ dan $6x+9y=100$ punya solusi bulat? Tulis solusi umum yang ada.`,
        grafik: SD.fig(Fig.plane({ xmin: -3, xmax: 11, ymin: -3, ymax: 7, free: true, items: [{ t: 'line', m: -0.6, b: 4.4, c: 'ln1' }, { t: 'pt', x: -1, y: 5, c: 'dot2', label: '(-1,5)' }, { t: 'pt', x: 4, y: 2, c: 'dot2', label: '(4,2)' }, { t: 'pt', x: 9, y: -1, c: 'dot2', label: '(9,-1)' }] }), R`Titik bulat berjarak teratur sepanjang garis.`),
        langkah: [[R`\gcd(6,10)=2\mid44\ \Rightarrow\ 3x+5y=22`, 'FPB 2 membagi 44, jadi bagi seluruh persamaan dengan 2.'], [R`(x_0,y_0)=(4,2):\ 12+10=22`, 'Cari satu solusi khusus dengan mencoba nilai kecil.'], [R`x=4+5t,\ \ y=2-3t`, 'Geser $x$ sebesar $b/g=5$ dan $y$ sebesar $a/g=3$ berlawanan arah.'], [R`\gcd(6,9)=3\nmid100`, 'Untuk persamaan kedua: 100 bukan kelipatan 3 sehingga tidak ada solusi bulat.']], hasil: R`Persamaan pertama: $x=4+5t$, $y=2-3t$. Persamaan kedua: tidak ada solusi.`, cek: () => { let ok = gcd(6, 10) === 2 && 44 % 2 === 0 && gcd(6, 9) === 3 && 100 % 3 !== 0; for (let t = -3; t <= 3; t++) ok = ok && 6 * (4 + 5 * t) + 10 * (2 - 3 * t) === 44; return ok; } },
    ],
    jebakan: [[R`Solusi ada untuk semua $c$ bila $a,b$ bilangan bulat.`, R`Harus $\gcd(a,b)\mid c$; selain itu tidak ada solusi bulat.`], [R`Solusi berikutnya: $x_0+b$ dan $y_0-a$ (selalu).`, R`Langkahnya $\frac bg$ dan $\frac ag$; memakai $b$ dan $a$ penuh melewatkan solusi bila $g>1$.`], [R`Menghitung banyak solusi tanpa memeriksa $x,y\ge1$.`, R`Syarat positif (atau nol) membatasi nilai $t$; periksa batas tiap variabel.`], [R`$ab-a-b$ berlaku untuk sembarang $a,b$.`, R`Hanya jika $a,b$ saling prima (FPB $=1$).`]],
    pra: ['olA-euclid', 'olA-modulo'], lanjut: ['olB-identitas', 'sma11-polinom'],
  });

  // ======================================================= olB-identitas
  const ID = {
    germain(r, lv) {
      const k = r.int(2, lv > 1 ? 12 : 7), f1 = k * k + 2 * k + 2, f2 = k * k - 2 * k + 2, n = k * k * k * k + 4;
      return SD.num(r, { stem: 'Dengan identitas Sophie Germain, $' + k + '^4+4=' + id(n) + '$ dapat ditulis sebagai hasil kali dua bilangan bulat. Faktor yang **lebih kecil** adalah ….', ans: f2,
        wrong: uq([[f1, 'Itu faktor yang lebih besar: $k^2+2k+2$.'], [k * k + 2, 'Suku $\\pm 2k$ jangan dibuang; dua faktornya adalah $k^2\\pm2k+2$.'], [k * k - 2 * k, 'Ingat suku konstan $+2$ pada kedua faktor.'], [k * k + 4, 'Itu pangkat dua ditambah 4, bukan faktor dari identitas.'], [2 * k + 2, 'Itu hanya suku-suku tengah, bukan seluruh faktor kuadrat.']], f2),
        okWhy: 'Benar. $k^4+4=(k^2+2k+2)(k^2-2k+2)=' + f1 + '\\times' + f2 + '$.',
        intuition: 'Biasanya $k^4+4$ tidak bisa difaktorkan, tetapi dengan menambah dan mengurangi $4k^2$ ia berubah menjadi selisih kuadrat: $(k^2+2)^2-(2k)^2$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['$k^4+4$ belum bisa difaktorkan langsung. Triknya: tambah $4k^2$ lalu kurangi lagi.',
  '$k^4+4k^2+4-4k^2=(k^2+2)^2-(2k)^2$.',
  'Sekarang bentuknya selisih kuadrat: $A^2-B^2=(A-B)(A+B)$.',
  'Jadi $k^4+4=(k^2-2k+2)(k^2+2k+2)$.',
  'Untuk $k=' + k + '$: $k^2=' + k * k + '$ dan $2k=' + 2 * k + '$.',
  'Faktor kecil: $' + k * k + '-' + 2 * k + '+2=' + f2 + '$.',
  'Faktor besar: $' + k * k + '+' + 2 * k + '+2=' + f1 + '$.',
  'Cek: $' + f2 + '\\times' + f1 + '=' + f1 * f2 + '$, sama dengan $' + k + '^4+4$.']; })(), hints: ['Tambah dan kurangi $4k^2$.', 'Pakai $a^2-b^2=(a-b)(a+b)$.'],
        plot: tb(['k', 'Faktor kecil', 'Faktor besar'], [[k, f2, f1]], 'Sophie Germain'), check: () => (f1 * f2 === n && f2 < f1 ? f2 : NaN) });
    },
    pangkat3(r, lv) {
      const plus = r.pick([true, false]);
      let a = r.int(1, 8), b = r.int(1, 8); if (a === b) b = b + 1;
      if (plus) {
        const s = a + b, p = a * b, ans = s * s * s - 3 * p * s;
        return SD.num(r, { stem: 'Diketahui $a+b=' + s + '$ dan $ab=' + p + '$. Nilai $a^3+b^3$ adalah ….', ans,
          wrong: uq([[s * s * s, 'Kubus jumlah masih mengandung suku silang $3ab(a+b)$; kurangkan.'], [s * (s * s - p), 'Suku silang adalah $3ab$, bukan $ab$: $a^2-ab+b^2=s^2-3p$.'], [s * s * s + 3 * p * s, 'Tanda salah: $a^3+b^3=s^3-3ps$.'], [s * p, 'Itu hanya hasil kali $s$ dan $p$.'], [s * s * s - p * s, 'Faktor 3 pada $3ps$ terlewat.']], ans),
          okWhy: 'Benar. $a^3+b^3=s^3-3ps=' + s * s * s + '-' + 3 * p * s + '=' + ans + '$.',
          intuition: 'Kubus jumlah $(a+b)^3=a^3+b^3+3ab(a+b)$. Pindahkan suku silang ke seberang: $a^3+b^3=s^3-3ps$, hanya memakai $s$ dan $p$.',
          steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kita tidak perlu mencari $a$ dan $b$. Buka dulu: $(a+b)^3=a^3+b^3+3ab(a+b)$.',
  'Pindahkan suku campurannya: $a^3+b^3=(a+b)^3-3ab(a+b)$.',
  'Hitung kubiknya: $' + s + '^3=' + s * s * s + '$.',
  'Hitung suku campuran: $3\\times' + p + '\\times' + s + '=' + 3 * p * s + '$.',
  'Kurangkan: $' + s * s * s + '-' + 3 * p * s + '=' + ans + '$.']; })(), hints: ['Mulai dari $(a+b)^3$.', 'Suku silang bernilai $3ab(a+b)$.'],
          plot: tb(['Suku', 'Nilai'], [['s^3', s * s * s], ['3ps', 3 * p * s], ['a^3+b^3', ans]], 'Pangkat tiga jumlah'), check: () => a * a * a + b * b * b });
      }
      const A = Math.max(a, b), B = Math.min(a, b), d = A - B, p = A * B, ans = d * d * d + 3 * p * d;
      return SD.num(r, { stem: 'Diketahui $a-b=' + d + '$ dan $ab=' + p + '$. Nilai $a^3-b^3$ adalah ….', ans,
        wrong: uq([[d * d * d, 'Suku silang $3ab(a-b)$ tidak boleh dihilangkan.'], [d * d * d - 3 * p * d, 'Tanda salah: $a^3-b^3=d^3+3pd$ (selisih, suku silang positif).'], [d * (d * d + p), 'Faktor 3 pada $3p$ terlewat: $a^2+ab+b^2=d^2+3p$.'], [d * p, 'Itu hanya hasil kali $d$ dan $p$.'], [d * d * d + p * d, 'Faktor 3 pada $3pd$ terlewat.']], ans),
        okWhy: 'Benar. $a^3-b^3=d^3+3pd=' + d * d * d + '+' + 3 * p * d + '=' + ans + '$.',
        intuition: 'Dari $(a-b)^3=a^3-b^3-3ab(a-b)$ didapat $a^3-b^3=d^3+3pd$: lagi-lagi cukup $d$ dan $p$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Buka dulu: $(a-b)^3=a^3-b^3-3ab(a-b)$.',
  'Pindahkan suku campurannya: $a^3-b^3=(a-b)^3+3ab(a-b)$.',
  'Hitung kubiknya: $' + d + '^3=' + d * d * d + '$.',
  'Hitung suku campuran: $3\\times' + p + '\\times' + d + '=' + 3 * p * d + '$.',
  'Jumlahkan: $' + d * d * d + '+' + 3 * p * d + '=' + ans + '$.']; })(), hints: ['Mulai dari $(a-b)^3$.', 'Suku silang dipindah ke ruas kanan menjadi positif.'],
        plot: tb(['Suku', 'Nilai'], [['d^3', d * d * d], ['3pd', 3 * p * d], ['a^3-b^3', ans]], 'Pangkat tiga selisih'), check: () => A * A * A - B * B * B });
    },
    simetris(r, lv) {
      const v = r.pick(['kuadrat', 'kebalikan', 'selisih', 'tiga']);
      if (v === 'tiga') {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), s = a + b + c, q = a * b + b * c + c * a, ans = s * s - 2 * q;
        return SD.num(r, { stem: 'Diketahui $a+b+c=' + s + '$ dan $ab+bc+ca=' + q + '$. Nilai $a^2+b^2+c^2$ adalah ….', ans,
          wrong: uq([[s * s, 'Itu $(a+b+c)^2$ yang masih memuat suku silang.'], [s * s - q, 'Suku silang berjumlah $2(ab+bc+ca)$, bukan sekali.'], [s * s + 2 * q, 'Tanda salah: suku silang harus dikurangi.'], [s * s - 4 * q, 'Faktor 4 salah; suku silang dua kali, bukan empat kali.'], [s * s - 3 * q, 'Faktor 3 salah; yang benar 2.']], ans),
          okWhy: 'Benar. $(a+b+c)^2=a^2+b^2+c^2+2q$, sehingga jumlah kuadrat $=' + s * s + '-2\\cdot' + q + '=' + ans + '$.',
          intuition: 'Kuadratkan jumlah: $(a+b+c)^2$ memuat setiap kuadrat sekali dan setiap perkalian pasangan dua kali. Pindahkan suku silang untuk mendapat jumlah kuadrat.',
          steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kalau $(a+b+c)^2$ dibuka, muncul $a^2+b^2+c^2$ ditambah $2(ab+bc+ca)$.',
  'Jadi $a^2+b^2+c^2=(a+b+c)^2-2(ab+bc+ca)$.',
  'Kuadratkan jumlahnya: $' + s + '^2=' + s * s + '$.',
  'Kalikan dua: $2\\times' + q + '=' + 2 * q + '$.',
  'Kurangkan: $' + s * s + '-' + 2 * q + '=' + ans + '$.']; })(), hints: ['Kuadratkan $a+b+c$.', 'Suku silang ada dua kali.'],
          plot: tb(['Suku', 'Nilai'], [['(a+b+c)^2', s * s], ['2q', 2 * q], ['a^2+b^2+c^2', ans]], 'Jumlah kuadrat'), check: () => a * a + b * b + c * c });
      }
      let a = r.int(2, 6), b = r.int(2, 6); if (v === 'selisih' && a === b) b = b + 1;
      const s = a + b, p = a * b;
      if (v === 'kuadrat') { const ans = s * s - 2 * p;
        return SD.num(r, { stem: 'Diketahui $a+b=' + s + '$ dan $ab=' + p + '$. Nilai $a^2+b^2$ adalah ….', ans,
          wrong: uq([[s * s, 'Itu $(a+b)^2$ yang masih memuat $2ab$; kurangkan.'], [s * s - p, 'Suku silang adalah $2ab$, bukan $ab$.'], [s * s + 2 * p, 'Tanda salah: $a^2+b^2=(a+b)^2-2ab$.'], [s * s - 4 * p, 'Itu $(a-b)^2$, bukan $a^2+b^2$.'], [s + p, 'Penjumlahan biasa tidak mewakili kuadrat.']], ans),
          okWhy: 'Benar. $a^2+b^2=(a+b)^2-2ab=' + s * s + '-' + 2 * p + '=' + ans + '$.',
          intuition: 'Kuadrat jumlah mengandung kuadrat tiap bilangan ditambah $2ab$. Buang $2ab$ untuk mendapat $a^2+b^2$ langsung dari $s$ dan $p$.',
          steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Buka $(a+b)^2$: hasilnya $a^2+2ab+b^2$.',
  'Kita hanya mau $a^2+b^2$, jadi buang $2ab$: $a^2+b^2=(a+b)^2-2ab$.',
  'Kuadratkan: $' + s + '^2=' + s * s + '$.',
  'Kalikan: $2\\times' + p + '=' + 2 * p + '$.',
  'Kurangkan: $' + s * s + '-' + 2 * p + '=' + ans + '$.']; })(), hints: ['Kuadratkan $a+b$.', 'Pindahkan $2ab$.'],
          plot: tb(['Suku', 'Nilai'], [['(a+b)^2', s * s], ['2ab', 2 * p], ['a^2+b^2', ans]], 'Jumlah kuadrat'), check: () => a * a + b * b }); }
      if (v === 'selisih') { const ans = s * s - 4 * p;
        return SD.num(r, { stem: 'Diketahui $a+b=' + s + '$ dan $ab=' + p + '$. Nilai $(a-b)^2$ adalah ….', ans,
          wrong: uq([[s * s - 2 * p, 'Itu $a^2+b^2$; $(a-b)^2$ memerlukan $4ab$.'], [s * s, 'Itu $(a+b)^2$, bukan selisih.'], [s * s + 4 * p, 'Tanda salah: $(a-b)^2=(a+b)^2-4ab$.'], [s * s - p, 'Faktor 4 terlewat.'], [4 * p, 'Itu hanya $4ab$; kurangkan dari $(a+b)^2$.']], ans),
          okWhy: 'Benar. $(a-b)^2=(a+b)^2-4ab=' + s * s + '-' + 4 * p + '=' + ans + '$.',
          intuition: 'Selisih kuadrat dua bentuk: $(a+b)^2-(a-b)^2=4ab$. Karena itu $(a-b)^2=(a+b)^2-4ab$.',
          steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['$(a+b)^2=a^2+2ab+b^2$ dan $(a-b)^2=a^2-2ab+b^2$. Bedanya tepat $4ab$.',
  'Jadi $(a-b)^2=(a+b)^2-4ab$.',
  'Kuadratkan jumlahnya: $' + s + '^2=' + s * s + '$.',
  'Kalikan: $4\\times' + p + '=' + 4 * p + '$.',
  'Kurangkan: $' + s * s + '-' + 4 * p + '=' + ans + '$.']; })(), hints: ['Bandingkan $(a+b)^2$ dan $(a-b)^2$.', 'Selisihnya $4ab$.'],
          plot: tb(['Suku', 'Nilai'], [['(a+b)^2', s * s], ['4ab', 4 * p], ['(a-b)^2', ans]], 'Kuadrat selisih'), check: () => (a - b) * (a - b) }); }
      const ans = s / p; if (!valid(ans)) return ID.simetris(r, lv);
      return SD.num(r, { stem: 'Diketahui $a+b=' + s + '$ dan $ab=' + p + '$. Nilai $\\frac1a+\\frac1b$ adalah ….', ans, tex: ftn,
        wrong: uq([[p / s, 'Terbalik: pembilang adalah $a+b$ dan penyebut $ab$.'], [s * p, 'Itu hasil kali, bukan hasil bagi.'], [(s - p) / p, 'Pembilang adalah $a+b$ utuh, bukan $a+b-ab$.'], [s / (p + 1), 'Penyebutnya tepat $ab$, tanpa tambahan.'], [(s + 1) / p, 'Pembilang tepat $a+b$.']], ans),
        okWhy: 'Benar. $\\frac1a+\\frac1b=\\frac{a+b}{ab}=\\frac{' + s + '}{' + p + '}$.',
        intuition: 'Samakan penyebut: $\\frac1a+\\frac1b=\\frac{b+a}{ab}$. Seluruhnya dinyatakan dalam $s$ dan $p$ tanpa mencari $a$ dan $b$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const g0 = gcd(s, p);
  return ['Untuk menjumlahkan pecahan, samakan penyebutnya menjadi $ab$.',
  '$\\frac1a$ menjadi $\\frac{b}{ab}$ dan $\\frac1b$ menjadi $\\frac{a}{ab}$.',
  'Jumlahnya: $\\frac{a+b}{ab}$.',
  'Masukkan $a+b=' + s + '$ dan $ab=' + p + '$: $\\frac{' + s + '}{' + p + '}$.',
  g0 > 1 ? 'Sederhanakan, bagi atas dan bawah dengan ' + g0 + ': $\\frac{' + s / g0 + '}{' + p / g0 + '}$.' : 'Pecahan ini sudah paling sederhana.']; })(), hints: ['Samakan penyebut.', 'Pakai $a+b$ dan $ab$.'],
        plot: tb(['Besaran', 'Nilai'], [['a+b', s], ['ab', p]], 'Data yang diketahui'), check: () => 1 / a + 1 / b });
    },
    trik(r, lv) {
      const v = r.pick(['kuadrat', 'kebalik']);
      if (v === 'kuadrat') {
        const m = r.pick([100, 200, 250, 500, 1000]), d = r.int(2, 9), ans = 4 * m * d;
        return SD.num(r, { stem: 'Hitung tanpa kalkulator: $' + id(m + d) + '^2-' + id(m - d) + '^2=$ ….', ans,
          wrong: uq([[2 * d, 'Itu selisih bilangan saja; kalikan juga dengan jumlahnya.'], [2 * m, 'Itu jumlah bilangan; kalikan juga dengan selisih.'], [d * m, 'Faktor 4 terlewat: $(2d)(2m)=4dm$.'], [2 * d * m, 'Faktor 2 terlewat: selisih $2d$ dan jumlah $2m$.'], [4 * m * d + 2 * d, 'Hasil seharusnya tepat hasil kali selisih dan jumlah.']], ans),
          okWhy: 'Benar. $(a-b)(a+b)=' + (2 * d) + '\\times' + (2 * m) + '=' + id(ans) + '$.',
          intuition: 'Selisih kuadrat $a^2-b^2=(a-b)(a+b)$ mengubah dua kuadrat besar menjadi satu perkalian yang mudah.',
          steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Menghitung dua kuadrat besar itu lama. Pakai selisih kuadrat: $a^2-b^2=(a-b)(a+b)$.',
  'Di sini $a=' + (m + d) + '$ dan $b=' + (m - d) + '$.',
  'Selisihnya: $' + (m + d) + '-' + (m - d) + '=' + 2 * d + '$.',
  'Jumlahnya: $' + (m + d) + '+' + (m - d) + '=' + 2 * m + '$.',
  'Kalikan: $' + 2 * d + '\\times' + 2 * m + '=' + id(ans) + '$.']; })(), hints: ['Faktorkan selisih kuadrat.', 'Hitung selisih dan jumlah dulu.'],
          plot: tb(['Besaran', 'Nilai'], [['a-b', 2 * d], ['a+b', 2 * m], ['hasil', ans]], 'Selisih kuadrat'), check: () => (m + d) * (m + d) - (m - d) * (m - d) });
      }
      const k = r.int(3, 9), ans = k * k - 2;
      return SD.num(r, { stem: 'Jika $x+\\frac1x=' + k + '$, nilai $x^2+\\frac1{x^2}$ adalah ….', ans,
        wrong: uq([[k * k, 'Itu $(x+\\frac1x)^2$ yang memuat suku silang 2.'], [k * k + 2, 'Tanda salah: suku silang dikurangkan.'], [k * k - 4, 'Suku silang $2\\cdot x\\cdot\\frac1x=2$, bukan 4.'], [2 * k, 'Itu bukan kuadrat; kuadratkan dulu jumlahnya.'], [k * k - 1, 'Suku silang bernilai 2 (bukan 1).']], ans),
        okWhy: 'Benar. $(x+\\frac1x)^2=x^2+2+\\frac1{x^2}$ sehingga $x^2+\\frac1{x^2}=' + k * k + '-2=' + ans + '$.',
        intuition: 'Kuadratkan jumlah: suku silang $2\\cdot x\\cdot\\frac1x=2$ muncul. Jadi jumlah kuadrat sama dengan kuadrat jumlah dikurang 2.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kuadratkan $x+\\frac1x$: $(x+\\frac1x)^2=x^2+2\\cdot x\\cdot\\frac1x+\\frac1{x^2}$.',
  'Karena $x\\cdot\\frac1x=1$, suku tengahnya cuma 2: $x^2+2+\\frac1{x^2}$.',
  'Ruas kiri diketahui: $' + k + '^2=' + k * k + '$.',
  'Buang 2: $x^2+\\frac1{x^2}=' + k * k + '-2=' + ans + '$.']; })(), hints: ['Kuadratkan kedua ruas.', 'Suku silang bernilai 2.'],
        plot: tb(['Besaran', 'Nilai'], [['(x+1/x)^2', k * k], ['2', 2], ['x^2+1/x^2', ans]], 'Kuadrat jumlah'), check: () => { const x = (k + Math.sqrt(k * k - 4)) / 2; return x * x + 1 / (x * x); } });
    },
  };
  SD.otopic({ id: 'olB-identitas', grp: 'B', title: 'Identitas dan faktorisasi aljabar lanjutan', blurb: 'Sophie Germain, jumlah dan selisih pangkat tiga, manipulasi simetris jumlah dan hasil kali',
    gen: (r, lv) => ID[r.pick(lv === 1 ? ['simetris', 'trik', 'germain'] : ['germain', 'pangkat3', 'simetris', 'trik'])](r, lv) });
  SD.materi('olB-identitas', {
    intuisi: R`Aljabar olimpiade sering **tidak** meminta mencari $a$ dan $b$, melainkan menghitung ungkapan dari **jumlah** $a+b$ dan **hasil kali** $ab$ saja. Kuncinya: perluasan seperti $(a+b)^2=a^2+2ab+b^2$ bisa dibaca dari dua arah. Ditambah beberapa identitas khas (selisih kuadrat, jumlah pangkat tiga, Sophie Germain) yang mengubah ungkapan besar menjadi perkalian faktor sederhana.`,
    konteks: R`Menghitung bilangan besar tanpa kalkulator, membuktikan suatu bilangan komposit, menyederhanakan pecahan aljabar, dan semua soal "diketahui $a+b$ dan $ab$, hitung ...". Dasar untuk ketaksamaan AM-GM dan persamaan fungsional.`,
    rumus: [
      [R`a^2-b^2=(a-b)(a+b)`, R`Selisih kuadrat; berlaku untuk bilangan real apa saja.`],
      [R`a^3\pm b^3=(a\pm b)(a^2\mp ab+b^2)`, R`Tanda di faktor kedua berlawanan dengan faktor pertama.`],
      [R`a^3+b^3=s^3-3ps,\quad a^2+b^2=s^2-2p,\ \ s=a+b,\ p=ab`, R`Kuadrat dan kubus jumlah dinyatakan lewat $s$ dan $p$.`],
      [R`a^4+4b^4=(a^2+2ab+2b^2)(a^2-2ab+2b^2)`, R`Identitas Sophie Germain.`],
    ],
    contoh: [
      { judul: 'Sophie Germain membuktikan komposit', soal: R`Faktorkan $n^4+4$ dan tunjukkan bahwa $5^4+4=629$ bukan prima.`,
        grafik: SD.fig(tb(['n', 'n^4+4', 'Faktor'], [[2, 20, '10×2'], [3, 85, '17×5'], [4, 260, '26×10'], [5, 629, '37×17']], 'Selalu dua faktor'), R`Faktor $n^2\pm2n+2$ memberi hasil kali yang cocok.`),
        langkah: [[R`n^4+4=(n^2+2)^2-4n^2`, 'Tambah dan kurangi $4n^2$ agar suku tengah menyatukan kuadrat sempurna.'], [R`=(n^2+2-2n)(n^2+2+2n)`, 'Selisih kuadrat memberi dua faktor.'], [R`5^4+4=(25-10+2)(25+10+2)=17\times37`, 'Substitusi $n=5$: kedua faktor bernilai lebih dari 1 sehingga 629 komposit.']], hasil: R`$629=17\times37$, bukan prima.`, cek: () => { let ok = 17 * 37 === 629 && 5 ** 4 + 4 === 629; for (let n = 2; n <= 9; n++) ok = ok && (n * n + 2 * n + 2) * (n * n - 2 * n + 2) === n ** 4 + 4; return ok; } },
      { judul: 'Jumlah dan hasil kali saja', soal: R`Jika $a+b=5$ dan $ab=6$, tentukan $a^2+b^2$ dan $a^3+b^3$.`,
        grafik: SD.fig(tb(['Besaran', 'Nilai'], [['a+b', 5], ['ab', 6], ['a^2+b^2', 13], ['a^3+b^3', 35]], 'Bukti: a=2, b=3'), R`Hasil cocok bila dicek dengan $a=2$, $b=3$.`),
        langkah: [[R`a^2+b^2=(a+b)^2-2ab=25-12=13`, 'Kuadratkan jumlah lalu buang suku silang $2ab$.'], [R`a^3+b^3=(a+b)^3-3ab(a+b)`, 'Kubus jumlah memuat suku silang $3ab(a+b)$ yang harus dikurangkan.'], [R`=125-3\cdot6\cdot5=125-90=35`, 'Substitusikan nilai $s=5$ dan $p=6$ lalu hitung.'], [R`2^3+3^3=8+27=35`, 'Pemeriksaan: $a=2,b=3$ memenuhi dan memberi hasil sama.']], hasil: R`$a^2+b^2=13$, $a^3+b^3=35$.`, cek: () => 25 - 12 === 13 && 125 - 90 === 35 && 8 + 27 === 35 && 4 + 9 === 13 },
    ],
    jebakan: [[R`$a^2+b^2=(a+b)^2$.`, R`Ada suku silang: $a^2+b^2=(a+b)^2-2ab$.`], [R`$a^3+b^3=(a+b)^3$.`, R`$a^3+b^3=(a+b)^3-3ab(a+b)$; suku silang harus dikurangi.`], [R`$a^4+4=(a^2+2)^2$ atau tidak bisa difaktorkan.`, R`Tambah-kurang $4a^2$: $(a^2+2)^2-(2a)^2=(a^2-2a+2)(a^2+2a+2)$.`], [R`Pada $a^3+b^3=(a+b)(a^2+ab+b^2)$.`, R`Tanda tengah faktor kedua berlawanan: $a^2-ab+b^2$.`]],
    pra: ['sma11-polinom', 'sma10-real'], lanjut: ['olB-amgm', 'lim-faktor'],
  });
})();

;
