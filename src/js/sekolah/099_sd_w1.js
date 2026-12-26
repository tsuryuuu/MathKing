/* sd_w1.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const uq = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { if (!valid(p[0]) || seen.has(p[0])) continue; seen.add(p[0]); o.push(p); } return o; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const euclid = (a, b) => { const rows = []; while (b) { const q = Math.floor(a / b), rr = a % b; rows.push([a, b, q, rr]); a = b; b = rr; } return { g: a, rows }; };
  const erows = (rows) => rows.map(([a, b, q, rr]) => [a + ' = ' + b + '×' + q + ' + ' + rr, rr]);

  // ======================================================= olA-euclid
  const EU = {
    fpb(r, lv) {
      const g = r.pick([3, 4, 6, 7, 9, 11, 12, 13]), m = r.pick([[5, 8], [7, 11], [8, 13], [9, 14], [11, 17], [13, 19]]), a = g * Math.max(...m) * (lv > 1 ? 3 : 1) + (lv > 2 ? g * 7 : 0), b = g * Math.min(...m) * (lv > 1 ? 3 : 1);
      const A = Math.max(a, b), B = Math.min(a, b), e = euclid(A, B), ans = e.g; if (e.rows.length > 7) return EU.fpb(r, lv);
      return SD.num(r, { stem: 'Dengan algoritma Euclid, FPB dari $' + id(A) + '$ dan $' + id(B) + '$ adalah ….', ans, wrong: uq([[B, 'FPB tidak sama dengan bilangan yang lebih kecil kecuali $B$ membagi $A$; teruskan pembagian sampai sisa 0.'], [A % B || 1, 'Sisa pertama bukan FPB; lanjutkan: FPB adalah sisa terakhir **sebelum** 0.'], [ans * 2, 'Terlalu besar: hasilnya harus membagi kedua bilangan; periksa pembagian terakhir.'], [Math.floor(ans / 2) || 1, 'Itu pembagi, bukan yang terbesar.'], [e.rows.length, 'Itu banyak langkah, bukan nilai FPB.']], ans),
        okWhy: 'Benar. Sisa terakhir sebelum 0 adalah ' + ans + ', jadi FPB = ' + ans + '.', intuition: 'Ide Euclid: pembagi persekutuan $A$ dan $B$ pasti juga membagi sisa $A-qB$. Jadi $\\text{FPB}(A,B)=\\text{FPB}(B,\\ A \\bmod B)$ dan soal mengecil sampai sisa 0.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['FPB dicari dengan membagi terus: bilangan besar dibagi yang kecil, lalu yang kecil dibagi sisanya.',
  ...e.rows.flatMap(([x, y, q, rr]) => ['Bagi $' + x + '$ dengan $' + y + '$: dapat ' + q + ' kali, karena $' + y + '\\times' + q + '=' + y * q + '$.',
    'Sisanya $' + x + '-' + y * q + '=' + rr + '$.' + (rr ? ' Lanjut dengan pasangan ' + y + ' dan ' + rr + '.' : '')]),
  'Sisanya sudah 0, jadi FPB adalah pembagi terakhir: $' + ans + '$.']; })(), hints: ['Bagi bilangan besar dengan yang kecil, catat sisa.', 'Ulangi dengan (pembagi, sisa).'],
        plot: tb(['Pembagian', 'Sisa'], erows(e.rows), 'Algoritma Euclid'), check: () => gcd(A, B) });
    },
    langkah(r, lv) {
      const F = [[34, 21], [55, 34], [21, 13], [13, 8]], [A, B] = r.pick(F), e = euclid(A, B), ans = e.rows.length;
      return SD.num(r, { stem: 'Berapa kali pembagian yang diperlukan algoritma Euclid untuk mencari FPB$(' + A + ',' + B + ')$ sampai sisa $0$ muncul?', ans, wrong: uq([[ans - 1, 'Hitung juga pembagian terakhir yang menghasilkan sisa 0.'], [ans + 1, 'Terlalu banyak; berhenti begitu sisa 0 pertama muncul.'], [ans * 2, 'Setiap langkah sudah satu pembagian, jangan dihitung dua kali.'], [e.g, 'Itu nilai FPB, bukan banyaknya langkah.']], ans),
        okWhy: 'Benar. Bilangan Fibonacci berurutan adalah kasus terburuk: tiap pembagian hanya mengurangi satu langkah Fibonacci, ' + ans + ' pembagian.', intuition: 'Pasangan Fibonacci berurutan membuat setiap hasil bagi bernilai 1, sehingga algoritma Euclid berjalan paling lama. Itulah mengapa algoritma ini tetap cepat untuk bilangan sangat besar.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Setiap satu kali membagi dihitung satu langkah.',
  ...e.rows.map(([x, y, q, rr], i) => 'Langkah ' + (i + 1) + ': $' + x + '=' + y + '\\times' + q + '+' + rr + '$ (' + y + ' masuk ' + q + ' kali, sisa ' + rr + ').'),
  'Sisa 0 muncul di langkah terakhir. Total ada ' + ans + ' pembagian.']; })(), hints: ['Catat setiap baris pembagian.', 'Berhenti saat sisa 0.'],
        plot: tb(['Pembagian', 'Sisa'], erows(e.rows), 'Tiap baris = satu langkah'), check: () => euclid(A, B).rows.length });
    },
    kombinasi(r, lv) {
      const d = r.pick([3, 4, 5, 6, 7, 9]), a = r.int(2, 9), b = r.int(2, 9), x = d * a, y = d * b, p = r.int(2, 6), q = r.int(2, 6), ans = d;
      return SD.num(r, { stem: 'Jika $d$ habis membagi $' + x + '$ dan $' + y + '$, bilangan terbesar yang pasti habis membagi $' + p + '\\cdot' + x + '+' + q + '\\cdot' + y + '$ **dan** ' + x + ' adalah ….' + ' (Gunakan FPB$(' + x + ',' + y + ')$ sebagai batas, hitung $d=$ FPB$(' + x + ',' + y + ')$.)', ans: gcd(x, y), wrong: uq([[x, 'Itu hanya salah satu bilangan; yang diminta pembagi persekutuan terbesar keduanya.'], [Math.min(x, y), 'Bilangan terkecil belum tentu membagi yang lain.'], [a * b, 'Itu hasil kali pengali, bukan FPB.'], [x + y, 'Penjumlahan bukan FPB.']], gcd(x, y)),
        okWhy: 'Benar. FPB$(' + x + ',' + y + ')=' + gcd(x, y) + '$; semua kombinasi bulat $px+qy$ habis dibagi FPB itu.', intuition: 'Jika $d\\mid x$ dan $d\\mid y$ maka $d\\mid(px+qy)$ untuk semua bilangan bulat $p,q$. Sebaliknya FPB$(x,y)$ sendiri bisa ditulis sebagai $px+qy$ (Bézout).',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Tulis tiap bilangan sebagai perkalian: $' + x + '=' + d + '\\times' + a + '$ dan $' + y + '=' + d + '\\times' + b + '$.',
  'FPB (faktor bersama terbesar) keduanya: $' + gcd(x, y) + '$.',
  'Karena $x$ dan $y$ sama-sama kelipatan ' + gcd(x, y) + ', hasil $' + p + 'x$, $' + q + 'y$, dan jumlahnya juga selalu kelipatan itu.',
  'Jadi bilangan bulat positif terkecil yang bisa dibuat adalah FPB-nya.']; })(), hints: ['Cari FPB keduanya.', 'Kombinasi linear kelipatan FPB.'],
        plot: tb(['Bilangan', 'Faktor'], [[x, x + ' = ' + d + ' × ' + a], [y, y + ' = ' + d + ' × ' + b]], 'Faktor persekutuan'), check: () => gcd(x, y) });
    },
    kpk(r, lv) {
      const g = r.pick([2, 3, 4, 5, 6, 7]), a = r.pick([3, 5, 7, 8, 9]), b = r.pick([4, 5, 7, 11, 13].filter((x) => x !== a)), x = g * a, y = g * b, ans = x * y / gcd(x, y);
      return SD.num(r, { stem: 'Dua lampu menyala setiap $' + x + '$ detik dan $' + y + '$ detik. Setelah menyala bersamaan, berapa detik lagi sampai menyala bersamaan berikutnya?', ans, wrong: uq([[x * y, 'Hasil kali terlalu besar bila kedua bilangan punya faktor persekutuan; bagi dengan FPB.'], [gcd(x, y), 'Itu FPB; yang dicari KPK.'], [x + y, 'Jumlah tidak menjamin keduanya menyala bersamaan.'], [ans * 2, 'Itu kelipatan KPK berikutnya, bukan yang pertama.']], ans),
        okWhy: 'Benar. $\\text{KPK}=\\frac{' + x + '\\cdot' + y + '}{\\text{FPB}}=' + ans + '$.', intuition: 'Hubungan penting: $\\text{FPB}(a,b)\\times\\text{KPK}(a,b)=a\\times b$. Setelah FPB ditemukan dengan Euclid, KPK didapat dengan satu pembagian.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const g0 = gcd(x, y);
  return ['Keduanya berbunyi bersamaan lagi pada kelipatan persekutuan terkecil (KPK).',
  'Rumus bantu: $\\text{FPB}\\times\\text{KPK}=$ hasil kali kedua bilangan.',
  'FPB dari ' + x + ' dan ' + y + ' adalah ' + g0 + '.',
  'Hasil kalinya: $' + x + '\\times' + y + '=' + x * y + '$.',
  'Bagi dengan FPB: $\\frac{' + x * y + '}{' + g0 + '}=' + ans + '$ detik.']; })(), hints: ['FPB×KPK = hasil kali.', 'Hitung FPB dulu.'],
        plot: tb(['Besaran', 'Nilai'], [['FPB', gcd(x, y)], ['KPK', ans], ['a×b', x * y]], 'FPB × KPK = a × b'), check: () => (x * y) / gcd(x, y) });
    },
  };
  SD.otopic({ id: 'olA-euclid', grp: 'A', title: 'Keterbagian dan algoritma Euclidean', blurb: 'Sifat keterbagian, FPB dan KPK bilangan besar dengan pembagian berulang',
    gen: (r, lv) => EU[r.pick(lv === 1 ? ['fpb', 'kpk', 'kombinasi'] : ['fpb', 'langkah', 'kombinasi', 'kpk'])](r, lv) });
  SD.materi('olA-euclid', {
    intuisi: R`Bayangkan mengubin lantai $A\times B$ dengan ubin persegi terbesar yang pas tanpa sisa. Itulah **FPB**. Euclid memotong lantai itu: pasang ubin $B\times B$ sebanyak mungkin, sisanya lantai yang lebih kecil, dan masalahnya tinggal untuk lantai sisa. Ulangi sampai tidak ada sisa; ukuran ubin terakhir adalah FPB. Sifat dasarnya: jika $d\mid x$ dan $d\mid y$ maka $d$ membagi **setiap kombinasi** $px+qy$.`,
    konteks: R`Menyederhanakan pecahan besar, mencari siklus bersama (lampu, jadwal), soal olimpiade "tunjukkan $\gcd(n,n+1)=1$", dan dasar kriptografi (RSA). Mencari faktor satu per satu tidak mungkin untuk bilangan besar, Euclid cukup beberapa langkah.`,
    rumus: [
      [R`\gcd(a,b)=\gcd(b,\ a \bmod b),\qquad \gcd(a,0)=a`, R`Syarat $a\ge b>0$ bilangan bulat; berhenti saat sisa 0.`],
      [R`\gcd(a,b)\times\operatorname{lcm}(a,b)=a\times b`, R`Berlaku untuk bilangan bulat positif.`],
      [R`d\mid x,\ d\mid y\ \Rightarrow\ d\mid(px+qy)`, R`$p,q$ bilangan bulat sembarang.`],
      [R`\gcd(a,b)=px+qy\ \text{untuk suatu bilangan bulat }p,q`, R`Identitas Bézout.`],
    ],
    contoh: [
      { judul: 'FPB bilangan besar', soal: R`Tentukan $\gcd(1071,462)$ dan KPK-nya.`,
        grafik: SD.fig(tb(['Pembagian', 'Sisa'], erows(euclid(1071, 462).rows), 'Langkah Euclid'), R`Sisa terakhir sebelum 0 adalah FPB.`),
        langkah: [[R`1071=462\times2+147`, 'Bagi bilangan besar dengan yang kecil, catat sisanya.'], [R`462=147\times3+21`, 'Ulangi dengan pasangan (pembagi, sisa).'], [R`147=21\times7+0`, 'Sisa 0 muncul; pembagi terakhir 21 adalah FPB.'], [R`\operatorname{lcm}=\frac{1071\times462}{21}=23562`, 'Gunakan FPB×KPK = hasil kali.']], hasil: R`FPB $=21$; KPK $=23\,562$.`, cek: () => gcd(1071, 462) === 21 && (1071 * 462) / 21 === 23562 },
      { judul: 'Pembuktian khas olimpiade', soal: R`Buktikan $\gcd(n,n+1)=1$ dan hitung $\gcd(2n+1,\,n)$ untuk $n=5$.`,
        grafik: SD.fig(tb(['n', 'n+1', 'FPB'], [[5, 6, gcd(5, 6)], [8, 9, gcd(8, 9)], [14, 15, gcd(14, 15)]], 'Bilangan berurutan selalu relatif prima'), R`Dua bilangan bulat berurutan tidak punya faktor persekutuan selain 1.`),
        langkah: [[R`d\mid n\ \text{dan}\ d\mid(n+1)`, 'Misalkan $d$ pembagi persekutuan keduanya.'], [R`d\mid(n+1)-n=1`, 'Selisih juga habis dibagi $d$ (sifat kombinasi).'], [R`d=1`, 'Satu-satunya pembagi positif dari 1 adalah 1.'], [R`\gcd(11,5)=\gcd(5,1)=1`, 'Untuk $n=5$: $2n+1=11$; Euclid memberi 1.']], hasil: R`FPB$(n,n+1)=1$; FPB$(11,5)=1$.`, cek: () => gcd(5, 6) === 1 && gcd(11, 5) === 1 && gcd(14, 15) === 1 },
    ],
    jebakan: [[R`FPB $=$ sisa pertama.`, R`FPB adalah sisa **terakhir sebelum 0**, bukan sisa pertama.`], [R`$\gcd(a,b)\times\operatorname{lcm}=a+b$.`, R`Yang benar $a\times b$.`], [R`Bilangan berurutan pasti punya faktor bersama.`, R`$\gcd(n,n+1)=1$ selalu.`], [R`Mencari FPB dengan memfaktorkan bilangan sangat besar.`, R`Euclid jauh lebih cepat dan tanpa faktorisasi.`]],
    pra: ['sd4-faktor', 'sd5-persen'], lanjut: ['olA-modulo', 'olA-diophantine'],
  });
})();

;
