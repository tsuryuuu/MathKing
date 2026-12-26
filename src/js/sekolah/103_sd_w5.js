/* sd_w5.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw;
  const tb = SM.tb, valid = SM.valid;
  const uq = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { if (!valid(p[0]) || seen.has(p[0])) continue; seen.add(p[0]); o.push(p); } return o; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const fl = Math.floor;
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
  const C = (n, k) => fact(n) / (fact(k) * fact(n - k));
  const DER = [1, 0, 1, 2, 9, 44, 265, 1854]; // D0..D7
  const uqt = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { const k = p[0].replace(/\s+/g, ''); if (seen.has(k)) continue; seen.add(k); o.push(p); } return o; };

  // ======================================================= olD-inklusi
  const IE = {
    dua(r, lv) {
      const [a, b] = r.pick([[2, 3], [3, 5], [4, 6], [3, 7], [2, 5], [4, 5], [6, 8]]), N = r.int(6, lv > 1 ? 40 : 20) * 5, l = lcm(a, b), ans = fl(N / a) + fl(N / b) - fl(N / l);
      return SD.num(r, { stem: 'Berapa banyak bilangan bulat dari $1$ sampai $' + N + '$ yang habis dibagi $' + a + '$ **atau** $' + b + '$?', ans,
        wrong: uq([[fl(N / a) + fl(N / b), 'Bilangan kelipatan $' + l + '$ terhitung dua kali; kurangi $|A\\cap B|=' + fl(N / l) + '$.'], [fl(N / (a * b)), 'Itu kelipatan $' + a * b + '$, padahal yang diminta gabungan (atau).'], [fl(N / a) + fl(N / b) - 2 * fl(N / l), 'Yang dikurangi cukup satu kali irisan, bukan dua kali.'], [fl(N / l), 'Itu hanya irisan (habis dibagi keduanya), bukan gabungan.']], ans),
        okWhy: 'Benar. $' + fl(N / a) + '+' + fl(N / b) + '-' + fl(N / l) + '=' + ans + '$.',
        intuition: 'Menjumlahkan $|A|+|B|$ menghitung anggota irisan dua kali. Karena itu irisan harus dikurangkan satu kali agar tiap anggota terhitung tepat sekali: $|A\\cup B|=|A|+|B|-|A\\cap B|$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const A = fl(N / a), B = fl(N / b), C = fl(N / l);
  return ['Hitung bilangan dari 1 sampai ' + N + ' yang habis dibagi ' + a + ' **atau** ' + b + '.',
  'Kelipatan ' + a + ': $' + N + ':' + a + '$, ambil bulatnya: ' + A + ' bilangan.',
  'Kelipatan ' + b + ': $' + N + ':' + b + '$, ambil bulatnya: ' + B + ' bilangan.',
  'Yang kelipatan keduanya (kelipatan ' + l + ') terhitung dua kali: ada $' + C + '$.',
  'Jumlahkan lalu buang hitungan ganda: $' + A + '+' + B + '=' + (A + B) + '$, kemudian $' + (A + B) + '-' + C + '=' + ans + '$.']; })(), hints: ['Hitung tiap himpunan dengan pembagian lantai.', 'Irisan kelipatan KPK.'],
        plot: Fig.venn({ n: 2, names: ['A', 'B'], shade: ['A', 'AB', 'B'], counts: { A: fl(N / a) - fl(N / l), AB: fl(N / l), B: fl(N / b) - fl(N / l), '': N - ans }, universe: 'S', caption: 'A: kelipatan ' + a + ', B: kelipatan ' + b }),
        check: () => { let c = 0; for (let i = 1; i <= N; i++) if (i % a === 0 || i % b === 0) c++; return c; } });
    },
    tiga(r, lv) {
      const [a, b, c] = r.pick([[2, 3, 5], [2, 3, 7], [3, 4, 5], [2, 5, 7], [2, 3, 4], [3, 5, 7]]), N = r.int(10, lv > 1 ? 45 : 30) * 5;
      const nA = fl(N / a), nB = fl(N / b), nC = fl(N / c), nAB = fl(N / lcm(a, b)), nAC = fl(N / lcm(a, c)), nBC = fl(N / lcm(b, c)), nABC = fl(N / lcm(lcm(a, b), c)), ans = nA + nB + nC - nAB - nAC - nBC + nABC;
      return SD.num(r, { stem: 'Berapa banyak bilangan bulat dari $1$ sampai $' + N + '$ yang habis dibagi $' + a + '$, $' + b + '$, **atau** $' + c + '$ (setidaknya satu)?', ans,
        wrong: uq([[nA + nB + nC - nAB - nAC - nBC, 'Irisan ketiga himpunan sempat terhapus; tambahkan kembali $|A\\cap B\\cap C|=' + nABC + '$.'], [nA + nB + nC, 'Anggota di irisan terhitung berkali-kali; kurangi irisan pasangan lalu tambahkan irisan tiga.'], [nA + nB + nC - nAB - nAC - nBC - nABC, 'Tanda irisan tiga himpunan adalah **plus**, bukan minus.'], [nABC, 'Itu hanya irisan ketiganya.']], ans),
        okWhy: 'Benar. $' + nA + '+' + nB + '+' + nC + '-' + nAB + '-' + nAC + '-' + nBC + '+' + nABC + '=' + ans + '$.',
        intuition: 'Tanda berganti: tambah satuan, kurang pasangan, tambah tripel. Anggota yang ada di ketiga himpunan terhitung $3-3+1=1$ kali, jadi tepat sekali.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const s1 = nA + nB + nC, s2 = nAB + nAC + nBC;
  return ['Hitung kelipatan masing-masing dari 1 sampai ' + N + ': ' + a + ' ada ' + nA + ', ' + b + ' ada ' + nB + ', ' + c + ' ada ' + nC + '.',
  'Jumlahkan: $' + nA + '+' + nB + '+' + nC + '=' + s1 + '$.',
  'Yang kelipatan dua bilangan sekaligus terhitung dua kali. Banyaknya: ' + nAB + ', ' + nAC + ', ' + nBC + '. Totalnya $' + s2 + '$.',
  'Kurangi: $' + s1 + '-' + s2 + '=' + (s1 - s2) + '$.',
  'Yang kelipatan ketiganya sekarang malah hilang semua, jadi tambahkan lagi ' + nABC + '.',
  'Hasil: $' + (s1 - s2) + '+' + nABC + '=' + ans + '$.']; })(), hints: ['Rumus tiga himpunan: + − +.', 'Pakai KPK untuk irisan.'],
        plot: Fig.venn({ n: 3, names: ['A', 'B', 'C'], shade: ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'], counts: { A: nA - nAB - nAC + nABC, B: nB - nAB - nBC + nABC, C: nC - nAC - nBC + nABC, AB: nAB - nABC, AC: nAC - nABC, BC: nBC - nABC, ABC: nABC, '': N - ans }, caption: 'A: kelipatan ' + a + ', B: ' + b + ', C: ' + c }),
        check: () => { let k = 0; for (let i = 1; i <= N; i++) if (i % a === 0 || i % b === 0 || i % c === 0) k++; return k; } });
    },
    tidak(r, lv) {
      const [a, b, c] = r.pick([[2, 3, 5], [2, 3, 7], [3, 5, 7]]), N = r.int(10, 40) * 5, nA = fl(N / a), nB = fl(N / b), nC = fl(N / c), nAB = fl(N / lcm(a, b)), nAC = fl(N / lcm(a, c)), nBC = fl(N / lcm(b, c)), nABC = fl(N / lcm(lcm(a, b), c)), uni = nA + nB + nC - nAB - nAC - nBC + nABC, ans = N - uni;
      return SD.num(r, { stem: 'Berapa banyak bilangan bulat dari $1$ sampai $' + N + '$ yang **tidak** habis dibagi $' + a + '$, $' + b + '$, maupun $' + c + '$?', ans,
        wrong: uq([[uni, 'Itu yang habis dibagi setidaknya satu; yang diminta komplemennya: $N-|A\\cup B\\cup C|$.'], [N - nA - nB - nC, 'Irisan terkurangi berulang; pakai inklusi-eksklusi penuh sebelum mengurangkan dari $N$.'], [N - uni + nABC, 'Irisan tiga himpunan sudah diperhitungkan di gabungan; jangan ditambah lagi.'], [N - uni - 1, 'Hitungan meleset satu; periksa kembali jumlah gabungan.']], ans),
        okWhy: 'Benar. Gabungan $=' + uni + '$, jadi yang bukan kelipatan: $' + N + '-' + uni + '=' + ans + '$.',
        intuition: 'Menghitung "tidak satu pun" lebih mudah lewat komplemen: semua dikurangi gabungan. Inilah cara menghitung bilangan yang relatif prima terhadap suatu bilangan (fungsi Euler).',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Yang ditanya bilangan yang **tidak** habis dibagi ' + a + ', ' + b + ', maupun ' + c + '. Hitung dulu yang habis dibagi.',
  'Kelipatan masing-masing: $' + nA + '+' + nB + '+' + nC + '=' + (nA + nB + nC) + '$.',
  'Kelipatan dua sekaligus: $' + nAB + '+' + nAC + '+' + nBC + '=' + (nAB + nAC + nBC) + '$. Kelipatan ketiganya: ' + nABC + '.',
  'Habis dibagi salah satu: $' + (nA + nB + nC) + '-' + (nAB + nAC + nBC) + '+' + nABC + '=' + uni + '$.',
  'Sisanya dari seluruh ' + N + ' bilangan: $' + N + '-' + uni + '=' + ans + '$.']; })(), hints: ['Komplemen dari gabungan.', 'Inklusi-eksklusi tiga himpunan.'],
        plot: tb(['Bagian', 'Banyak'], [['Semua', N], ['Gabungan', uni], ['Bukan ketiganya', ans]], 'Komplemen'), check: () => { let k = 0; for (let i = 1; i <= N; i++) if (i % a && i % b && i % c) k++; return k; } });
    },
    survei(r, lv) {
      const n = r.int(30, 80), A = r.int(15, n - 5), B = r.int(10, n - 5), lo = Math.max(0, A + B - n), AB = r.int(Math.max(lo, 2), Math.min(A, B) - 1); if (AB < lo) return IE.survei(r, lv);
      const uni = A + B - AB, ans = n - uni; if (uni > n || ans < 0) return IE.survei(r, lv);
      return SD.num(r, { stem: 'Dari $' + n + '$ siswa, $' + A + '$ suka matematika, $' + B + '$ suka fisika, dan $' + AB + '$ suka keduanya. Banyak siswa yang tidak suka keduanya adalah ….', ans,
        wrong: uq([[n - A - B, 'Siswa yang suka keduanya dikurangi dua kali; tambahkan irisan $' + AB + '$ kembali.'], [uni, 'Itu siswa yang suka setidaknya satu pelajaran, bukan yang tidak suka keduanya.'], [n - A - B + 2 * AB, 'Irisan hanya perlu ditambahkan satu kali.'], [n - A, 'Itu siswa yang tidak suka matematika saja, belum mempertimbangkan fisika.']], ans),
        okWhy: 'Benar. Suka setidaknya satu: $' + A + '+' + B + '-' + AB + '=' + uni + '$, sisanya $' + ans + '$.',
        intuition: 'Gambar dua lingkaran yang beririsan. Isi irisannya dulu, lalu bagian khusus tiap lingkaran, dan sisanya di luar lingkaran.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Yang suka keduanya ada ' + AB + '. Mereka termasuk di dalam angka ' + A + ' dan juga ' + B + '.',
  'Hanya matematika: $' + A + '-' + AB + '=' + (A - AB) + '$.',
  'Hanya fisika: $' + B + '-' + AB + '=' + (B - AB) + '$.',
  'Suka setidaknya satu: $' + (A - AB) + '+' + AB + '+' + (B - AB) + '=' + uni + '$.',
  'Tidak suka keduanya: $' + n + '-' + uni + '=' + (n - uni) + '$.']; })(), hints: ['Mulai dari irisan.', 'Total dikurangi gabungan.'],
        plot: Fig.venn({ n: 2, names: ['M', 'F'], shade: ['M', 'MF', 'F'], counts: { M: A - AB, MF: AB, F: B - AB, '': ans }, caption: 'M: suka matematika, F: suka fisika' }), check: () => n - (A + B - AB) });
    },
    derang(r, lv) {
      const n = r.int(3, 6), ans = DER[n];
      return SD.num(r, { stem: 'Ada $' + n + '$ surat dan $' + n + '$ amplop bertuliskan alamat berbeda. Banyak cara memasukkan surat sehingga **tidak ada** surat yang masuk ke amplop yang benar adalah ….', ans,
        wrong: uq([[fact(n), 'Itu semua susunan, termasuk yang ada surat benar; kurangi dengan inklusi-eksklusi.'], [fact(n) - 1, 'Yang dikecualikan bukan hanya satu susunan benar semua.'], [DER[n - 1], 'Itu $D_{' + (n - 1) + '}$; gunakan $D_n=(n-1)(D_{n-1}+D_{n-2})$.'], [fact(n) - n * fact(n - 1), 'Pengurangan sekali saja belum cukup; irisan harus ditambah kembali.']], ans),
        okWhy: 'Benar. $D_{' + n + '}=' + ans + '$.',
        intuition: 'Derangement = permutasi tanpa titik tetap. Dengan inklusi-eksklusi: $D_n=n!\\left(1-\\frac1{1!}+\\frac1{2!}-\\cdots+\\frac{(-1)^n}{n!}\\right)$, atau rekursif $D_n=(n-1)(D_{n-1}+D_{n-2})$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const rows = []; for (let i = 3; i <= n; i++) rows.push('$D_{' + i + '}=' + (i - 1) + '\\times(D_{' + (i - 1) + '}+D_{' + (i - 2) + '})=' + (i - 1) + '\\times(' + DER[i - 1] + '+' + DER[i - 2] + ')=' + DER[i] + '$.');
  return ['$D_n$ = banyak cara menyusun $n$ benda sehingga **tidak ada** yang kembali ke tempatnya.',
  'Dua nilai awal: $D_1=0$ (satu benda pasti di tempatnya) dan $D_2=1$ (tukar keduanya).',
  'Berikutnya pakai: $D_n=(n-1)(D_{n-1}+D_{n-2})$.',
  ...rows,
  'Jadi jawabannya $' + ans + '$.']; })(), hints: ['$D_1=0$, $D_2=1$.', 'Kalikan $(n-1)$ dengan jumlah dua suku sebelumnya.'],
        plot: tb(['n', 'D_n'], [1, 2, 3, 4, 5, 6, 7].map((k) => [k, DER[k]]), 'Derangement'), check: () => { let s = 0; for (let k = 0; k <= n; k++) s += ((k % 2 ? -1 : 1) * fact(n)) / fact(k); return Math.round(s); } });
    },
    tepat(r, lv) {
      const n = r.pick([4, 5]), k = r.pick([1, 2]), ans = C(n, k) * DER[n - k];
      return SD.num(r, { stem: 'Ada $' + n + '$ surat dan $' + n + '$ amplop. Banyak cara memasukkan surat sehingga **tepat ' + k + '** surat masuk ke amplop yang benar adalah ….', ans,
        wrong: uq([[DER[n - k], 'Pilihan surat yang benar ($\\binom{' + n + '}{' + k + '}$) belum dikalikan.'], [C(n, k) * fact(n - k), 'Sisa surat harus **semuanya salah** (derangement), bukan sembarang susunan.'], [C(n, k) * DER[n], 'Sisa surat hanya ' + (n - k) + ' buah, gunakan $D_{' + (n - k) + '}$.'], [DER[n], 'Itu tidak ada surat yang benar, bukan tepat ' + k + '.']], ans),
        okWhy: 'Benar. $\\binom{' + n + '}{' + k + '}\\cdot D_{' + (n - k) + '}=' + C(n, k) + '\\times' + DER[n - k] + '=' + ans + '$.',
        intuition: 'Pilih dulu surat yang benar (kombinasi), lalu sisanya harus salah semua: derangement dari sisanya.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const atas = Array.from({ length: k }, (_, i) => n - i);
  return ['Tepat ' + k + ' surat benar: pilih dulu surat mana yang benar, sisanya harus salah semua.',
  k === 1 ? 'Memilih 1 dari ' + n + ' surat: ada ' + n + ' cara.' : 'Memilih 2 dari ' + n + ' surat: $\\frac{' + n + '\\times' + (n - 1) + '}{2}=' + C(n, k) + '$ cara.',
  'Sisa surat: $' + n + '-' + k + '=' + (n - k) + '$, semuanya harus salah alamat.',
  'Banyak cara salah semua untuk ' + (n - k) + ' surat: $D_{' + (n - k) + '}=' + DER[n - k] + '$.',
  'Kalikan: $' + C(n, k) + '\\times' + DER[n - k] + '=' + ans + '$.']; })(), hints: ['Kombinasi untuk surat yang benar.', 'Derangement untuk sisanya.'],
        plot: tb(['Langkah', 'Nilai'], [['Pilih benar', C(n, k)], ['Derangement sisa', DER[n - k]], ['Total', ans]], 'Kombinasi × derangement'),
        check: () => { let c = 0; const p = [...Array(n).keys()]; const rec = (i, used, fix) => { if (i === n) { if (fix === k) c++; return; } for (let j = 0; j < n; j++) if (!used[j]) { used[j] = 1; rec(i + 1, used, fix + (j === i ? 1 : 0)); used[j] = 0; } }; rec(0, [], 0); void p; return c; } });
    },
  };
  SD.otopic({ id: 'olD-inklusi', grp: 'D', title: 'Prinsip inklusi-eksklusi dan derangement', blurb: 'Menghitung gabungan banyak himpunan tanpa hitungan ganda, komplemen, dan permutasi tanpa titik tetap',
    gen: (r, lv) => IE[r.pick(lv === 1 ? ['dua', 'survei', 'tiga', 'derang'] : ['dua', 'tiga', 'tidak', 'survei', 'derang', 'tepat'])](r, lv) });
  SD.materi('olD-inklusi', {
    intuisi: R`Menjumlahkan ukuran himpunan-himpunan yang saling tumpang tindih menghitung anggota irisan **berkali-kali**. Inklusi-eksklusi memperbaikinya dengan tanda yang bergantian: **tambah** satuan, **kurang** pasangan, **tambah** tripel, dan seterusnya, sampai tiap anggota terhitung tepat sekali. Bila ingin menghitung "tidak satu pun", ambil komplemen dari gabungan. Kasus khusus yang terkenal: **derangement**, susunan tanpa satu pun elemen di tempat semula.`,
    konteks: R`Menghitung bilangan yang habis dibagi sekurangnya salah satu dari beberapa bilangan, bilangan relatif prima, siswa yang mengikuti beberapa kegiatan, dan soal pengundian "tidak ada yang mendapat miliknya sendiri" (surat-amplop, topi). Soal olimpiade sering menyamar sebagai "hitung yang tidak memenuhi syarat apa pun".`,
    rumus: [
      [R`|A\cup B|=|A|+|B|-|A\cap B|`, R`Dua himpunan berhingga.`],
      [R`|A\cup B\cup C|=\sum|A|-\sum|A\cap B|+|A\cap B\cap C|`, R`Tiga himpunan; tanda bergantian +, −, +.`],
      [R`\#\{\text{kelipatan }a\text{ di }1..N\}=\left\lfloor\tfrac Na\right\rfloor,\quad |A\cap B|=\left\lfloor\tfrac N{\operatorname{lcm}(a,b)}\right\rfloor`, R`Irisan kelipatan adalah kelipatan KPK.`],
      [R`D_n=n!\sum_{k=0}^{n}\frac{(-1)^k}{k!},\qquad D_n=(n-1)(D_{n-1}+D_{n-2})`, R`$D_1=0$, $D_2=1$; $D_3=2$, $D_4=9$, $D_5=44$, $D_6=265$.`],
    ],
    contoh: [
      { judul: 'Kelipatan 2, 3, atau 5', soal: R`Berapa bilangan dari 1 sampai 100 yang habis dibagi 2, 3, atau 5? Berapa yang tidak habis dibagi satu pun?`,
        grafik: SD.fig(Fig.venn({ n: 3, names: ['A', 'B', 'C'], shade: ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'], counts: { A: 26, B: 7, C: 3, AB: 11, AC: 6, BC: 3, ABC: 3, '': 27 }, caption: 'A: kelipatan 2, B: 3, C: 5' }), R`Total gabungan 73, di luar 27.`),
        langkah: [[R`50+33+20=103`, 'Jumlahkan kelipatan masing-masing: $\\lfloor100/2\\rfloor,\\lfloor100/3\\rfloor,\\lfloor100/5\\rfloor$.'], [R`16+10+6=32`, 'Kurangi pasangan: kelipatan 6, 10, 15 (KPK pasangan).'], [R`103-32+3=74`, 'Tambahkan kelipatan 30 (tripel): $\\lfloor100/30\\rfloor=3$.'], [R`100-74=26`, 'Komplemen: yang tidak habis dibagi ketiganya adalah 26.']], hasil: R`74 bilangan; yang tidak: 26.`, cek: () => { let a = 0, b = 0; for (let i = 1; i <= 100; i++) { if (i % 2 === 0 || i % 3 === 0 || i % 5 === 0) a++; else b++; } return a === 74 && b === 26 && 103 - 32 + 3 === 74; } },
      { judul: 'Surat dan amplop (derangement)', soal: R`Empat surat dimasukkan acak ke empat amplop. Berapa cara agar tidak ada surat yang benar?`,
        grafik: SD.fig(tb(['n', 'D_n'], [1, 2, 3, 4, 5, 6, 7].map((k) => [k, DER[k]]), 'Derangement D_n'), R`Nilai $D_4=9$.`),
        langkah: [[R`4!=24`, 'Semua susunan tanpa batasan adalah $4!$.'], [R`24-24+12-4+1`, 'Inklusi-eksklusi: $4!\\,(1-\\tfrac1{1!}+\\tfrac1{2!}-\\tfrac1{3!}+\\tfrac1{4!})$ = $24-24+12-4+1$.'], [R`D_4=9`, 'Hasilnya 9, cocok dengan rekursi $3\\,(D_3+D_2)=3(2+1)=9$.']], hasil: R`9 cara.`, cek: () => 24 - 24 + 12 - 4 + 1 === 9 && 3 * (2 + 1) === 9 },
    ],
    jebakan: [[R`$|A\cup B|=|A|+|B|$.`, R`Kurangi irisan: $|A|+|B|-|A\cap B|$.`], [R`Tripel dikurangi pada rumus tiga himpunan.`, R`Tanda bergantian: tripel **ditambah**.`], [R`Irisan kelipatan 4 dan 6 adalah kelipatan $4\times6=24$.`, R`Gunakan KPK: kelipatan 12.`], [R`$D_n=n!-1$.`, R`Derangement: $D_4=9$, bukan 23.`]],
    pra: ['sma12-pencacahan', 'sd4-faktor'], lanjut: ['olD-merpati', 'olD-rekurensi'],
  });

  // ======================================================= olD-rekurensi
  const graphFig = (n, edges, cap) => {
    const P = []; for (let i = 0; i < n; i++) { const t = Math.PI / 2 + (2 * Math.PI * i) / n; P.push([Math.round(2.5 * Math.cos(t) * 1000) / 1000, Math.round(2.5 * Math.sin(t) * 1000) / 1000]); }
    const items = edges.map(([a, b]) => ({ t: 'seg', x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], c: 'ln1' })).concat(P.map((p, i) => ({ t: 'pt', x: p[0], y: p[1], c: 'dot2', label: String.fromCharCode(65 + i), la: p[0] >= 0 ? 'start' : 'end' })));
    return Fig.plane({ xmin: -3.6, xmax: 3.6, ymin: -3.4, ymax: 3.4, free: true, xstep: 100, ystep: 100, items, caption: cap });
  };
  const seqRows = (ts, k) => ts.slice(0, k).map((v, i) => [i + 1, v]);
  const RK = {
    fibo(r, lv) {
      const a1 = r.int(1, 5), a2 = r.int(1, 6), k = r.int(5, lv > 1 ? 8 : 7), t = [a1, a2]; for (let i = 2; i < k; i++) t.push(t[i - 1] + t[i - 2]); const ans = t[k - 1];
      return SD.num(r, { stem: 'Barisan $a_n=a_{n-1}+a_{n-2}$ dengan $a_1=' + a1 + '$ dan $a_2=' + a2 + '$. Nilai $a_{' + k + '}$ adalah ….', ans,
        wrong: uq([[t[k - 2] + t[k - 3] + 1, 'Satu suku salah dijumlahkan; periksa urutan suku sebelumnya.'], [t[k - 2], 'Itu $a_{' + (k - 1) + '}$, kurang satu suku.'], [t[k - 2] * 2, 'Suku berikutnya penjumlahan dua suku sebelumnya, bukan penggandaan.'], [t[k - 1] + t[k - 2], 'Itu $a_{' + (k + 1) + '}$, terlalu jauh satu suku.']], ans),
        okWhy: 'Benar. Suku-sukunya ' + t.join(', ') + ', jadi $a_{' + k + '}=' + ans + '$.',
        intuition: 'Relasi rekurensi memberi aturan "suku sekarang dari suku-suku sebelumnya" plus suku awal. Kita bisa menghitung berurutan, atau mencari rumus tertutupnya.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Dua suku pertama diketahui: $a_1=' + a1 + '$ dan $a_2=' + a2 + '$.',
  'Setiap suku berikutnya = jumlah dua suku sebelumnya.',
  ...t.slice(2).map((v, i) => '$a_{' + (i + 3) + '}=' + t[i] + '+' + t[i + 1] + '=' + v + '$.'),
  'Jadi suku ke-' + k + ' adalah $' + ans + '$.']; })(), hints: ['Hitung berurutan.', 'Jumlahkan dua suku terakhir.'],
        plot: tb(['n', 'a_n'], seqRows(t, k), 'Suku-suku barisan'), check: () => { let x = a1, y = a2; for (let i = 3; i <= k; i++) { const z = x + y; x = y; y = z; } return k === 1 ? a1 : y; } });
    },
    linear(r, lv) {
      const p = r.pick([2, 3, 4]), q = r.int(-3, 5), a1 = r.int(1, 4), k = r.int(4, 6), t = [a1]; for (let i = 1; i < k; i++) t.push(p * t[i - 1] + q); const ans = t[k - 1];
      return SD.num(r, { stem: 'Barisan $a_n=' + p + 'a_{n-1}' + (q >= 0 ? '+' : '-') + Math.abs(q) + '$ dengan $a_1=' + a1 + '$. Nilai $a_{' + k + '}$ adalah ….', ans, allowNeg: true,
        wrong: uq([[p * t[k - 2], 'Konstanta $' + q + '$ ikut ditambahkan di setiap langkah.'], [t[k - 2] + q, 'Suku sebelumnya harus dikalikan $' + p + '$ lebih dulu.'], [t[k - 2], 'Itu $a_{' + (k - 1) + '}$; teruskan satu langkah lagi.'], [p * (t[k - 2] + q), 'Urutan: kalikan dulu, baru tambah konstanta.']], ans),
        okWhy: 'Benar. Suku-sukunya ' + t.join(', ') + '.',
        intuition: 'Tiap suku diperoleh dengan mengalikan suku sebelumnya lalu menambah konstanta. Satu langkah salah akan menular ke semua suku berikutnya, jadi hitung berurutan dan teliti.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Suku pertama $a_1=' + a1 + '$. Aturannya: suku sebelumnya dikali ' + p + ', lalu ' + (q >= 0 ? 'ditambah ' + q : 'dikurangi ' + -q) + '.',
  ...t.slice(1).map((v, i) => '$a_{' + (i + 2) + '}=' + p + '\\times' + kr(t[i]) + (q >= 0 ? '+' : '-') + Math.abs(q) + '=' + v + '$.'),
  'Jadi suku ke-' + k + ' adalah $' + ans + '$.']; })(), hints: ['Kalikan lalu tambah.', 'Catat tiap suku.'],
        plot: tb(['n', 'a_n'], seqRows(t, k), 'Suku-suku barisan'), check: () => { let v = a1; for (let i = 2; i <= k; i++) v = p * v + q; return v; } });
    },
    tangga(r, lv) {
      const n = r.int(4, 8), f = [0, 1, 2]; for (let i = 3; i <= n; i++) f[i] = f[i - 1] + f[i - 2]; const ans = f[n];
      return SD.num(r, { stem: 'Seseorang menaiki tangga $' + n + '$ anak tangga dengan melangkah $1$ atau $2$ anak tangga sekali langkah. Banyak cara berbeda sampai ke atas adalah ….', ans,
        wrong: uq([[f[n - 1], 'Itu cara untuk ' + (n - 1) + ' anak tangga; jumlahkan juga cara untuk ' + (n - 2) + ' anak tangga.'], [f[n] + 1, 'Tidak ada cara tambahan; rekursi sudah mencakup semua kemungkinan.'], [2 * f[n - 1], 'Langkah terakhir tidak membagi dua sama besar; jumlahkan $f(n-1)+f(n-2)$.'], [n, 'Itu hanya banyak anak tangga, bukan banyak cara.']], ans),
        okWhy: 'Benar. $f(n)=f(n-1)+f(n-2)$ memberi ' + ans + ' cara.',
        intuition: 'Langkah terakhir hanya ada dua: dari anak tangga $n-1$ (langkah 1) atau dari $n-2$ (langkah 2). Maka $f(n)=f(n-1)+f(n-2)$ dengan $f(1)=1$, $f(2)=2$: barisan Fibonacci.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Lihat langkah terakhir: naik 1 anak tangga (dari tangga $k-1$) atau 2 anak tangga (dari tangga $k-2$).',
  'Jadi $f(k)=f(k-1)+f(k-2)$.',
  'Awalnya: $f(1)=1$, dan $f(2)=2$ (cara 1+1 atau langsung 2).',
  ...f.slice(3, n + 1).map((v, i) => '$f(' + (i + 3) + ')=' + f[i + 2] + '+' + f[i + 1] + '=' + v + '$.'),
  'Untuk ' + n + ' anak tangga ada $' + ans + '$ cara.']; })(), hints: ['Pikirkan langkah terakhir.', 'Jumlahkan dua suku sebelumnya.'],
        plot: tb(['n', 'f(n)'], f.slice(1, n + 1).map((v, i) => [i + 1, v]), 'Cara menaiki tangga'), check: () => { const memo = {}; const g = (m) => (m <= 2 ? m : memo[m] || (memo[m] = g(m - 1) + g(m - 2))); return g(n); } });
    },
    lengkap(r, lv) {
      const n = r.int(4, 7), ans = (n * (n - 1)) / 2, ed = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) ed.push([i, j]);
      return SD.num(r, { stem: 'Dalam turnamen satu putaran penuh, setiap dari $' + n + '$ tim bertanding tepat sekali melawan tim lain. Berapa banyak pertandingan seluruhnya? (Graf lengkap $K_{' + n + '}$: titik = tim, sisi = pertandingan.)', ans,
        wrong: uq([[n * (n - 1), 'Setiap pertandingan terhitung dua kali (dari sisi masing-masing tim); bagi dua.'], [n * n, 'Tidak ada pertandingan melawan diri sendiri dan pasangan tidak diurutkan.'], [n - 1, 'Itu pertandingan satu tim saja.'], [(n * (n - 1)) / 2 + n, 'Tidak ada pertandingan melawan diri sendiri.']], ans),
        okWhy: 'Benar. $\\binom{' + n + '}2=\\frac{' + n + '\\cdot' + (n - 1) + '}2=' + ans + '$.',
        intuition: 'Setiap tim punya $n-1$ lawan. Jumlah derajat $=n(n-1)$, tetapi tiap sisi dihitung dua kali (lemma jabat tangan), sehingga banyak sisi $=\\frac{n(n-1)}2$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Setiap tim bertanding dengan semua tim lain, tidak dengan dirinya: $' + n + '-1=' + (n - 1) + '$ pertandingan per tim.',
  'Kalau dijumlahkan untuk semua tim: $' + n + '\\times' + (n - 1) + '=' + n * (n - 1) + '$.',
  'Tiap pertandingan terhitung dua kali (oleh kedua tim).',
  'Jadi bagi 2: $' + n * (n - 1) + ':2=' + ans + '$.']; })(), hints: ['Berapa lawan tiap tim?', 'Tiap pertandingan terhitung dua kali.'],
        plot: graphFig(n, ed, 'Graf lengkap K' + n), check: () => ed.length });
    },
    jabat(r, lv) {
      const n = r.pick([6, 8, 10, 12]), d = r.pick([3, 4, 5].filter((x) => x < n)), ans = (n * d) / 2;
      return SD.num(r, { stem: 'Sebuah graf memiliki $' + n + '$ titik dan setiap titik berderajat $' + d + '$. Banyak sisi graf tersebut adalah ….', ans,
        wrong: uq([[n * d, 'Itu jumlah derajat; setiap sisi menyumbang 2 derajat, jadi bagi dua.'], [n + d, 'Tidak ada hubungan penjumlahan; gunakan jumlah derajat $=2|E|$.'], [n * d + 1, 'Jumlah derajat selalu genap; periksa hitungan.'], [(n * d) / 4, 'Dibagi 2 saja, bukan 4.']], ans),
        okWhy: 'Benar. $2|E|=' + n + '\\times' + d + '=' + n * d + '$, jadi $|E|=' + ans + '$.',
        intuition: 'Lemma jabat tangan: tiap sisi punya dua ujung, sehingga jumlah semua derajat $=2\\times$ banyak sisi. Akibatnya jumlah derajat selalu genap.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Setiap dari ' + n + ' titik punya ' + d + ' garis.',
  'Jumlah semua derajat: $' + n + '\\times' + d + '=' + n * d + '$.',
  'Satu garis punya dua ujung, jadi terhitung dua kali.',
  'Banyak garis: $' + n * d + ':2=' + ans + '$.']; })(), hints: ['Jumlah derajat = 2 × sisi.', 'Kalikan titik dengan derajat.'],
        plot: tb(['Besaran', 'Nilai'], [['Titik', n], ['Derajat tiap titik', d], ['Jumlah derajat', n * d], ['Sisi', ans]], 'Lemma jabat tangan'), check: () => { let s = 0; for (let i = 0; i < n; i++) s += d; return s / 2; } });
    },
    derajat(r, lv) {
      const n = r.int(5, 6), all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]); const m = r.int(n, n + 3), ed = r.shuffle(all).slice(0, m), v = r.int(0, n - 1), deg = (x) => ed.filter((e) => e[0] === x || e[1] === x).length, ans = deg(v), tot = ed.length;
      const nm = String.fromCharCode(65 + v), dl = []; for (let i = 0; i < n; i++) dl.push(String.fromCharCode(65 + i) + ':' + deg(i));
      return SD.num(r, { stem: 'Perhatikan graf pada gambar (' + n + ' titik, ' + tot + ' sisi). Derajat titik $' + nm + '$ adalah ….', ans,
        wrong: uq([[tot, 'Itu banyak seluruh sisi, bukan derajat satu titik.'], [ans + 1, 'Hitung hanya sisi yang menyentuh titik ' + nm + '.'], [ans - 1, 'Ada satu sisi yang terlewat; periksa semua garis dari ' + nm + '.'], [2 * ans, 'Derajat menghitung tiap sisi sekali per ujung, bukan dua kali.']], ans),
        okWhy: 'Benar. Garis yang menyentuh $' + nm + '$ ada $' + ans + '$.',
        intuition: 'Derajat sebuah titik = banyak sisi yang menyentuhnya. Cek jawaban dengan lemma jabat tangan: jumlah derajat semua titik harus $2\\times' + tot + '=' + 2 * tot + '$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const huruf = (i) => String.fromCharCode(65 + i), kena = ed.filter((e) => e[0] === v || e[1] === v);
  return ['Derajat sebuah titik = banyak garis yang menempel di titik itu.',
  'Cari semua garis yang berujung di $' + nm + '$.',
  'Garisnya: ' + (kena.length ? kena.map((e) => huruf(e[0]) + huruf(e[1])).join(', ') : 'tidak ada') + '.',
  'Hitung: ada $' + ans + '$ garis, jadi derajatnya ' + ans + '.']; })(), hints: ['Hitung garis dari titik itu.', 'Jumlah derajat = 2 × sisi.'],
        plot: graphFig(n, ed, 'Graf dengan ' + n + ' titik'), check: () => { let s = 0; for (const e of ed) if (e.includes(v)) s++; return s; } });
    },
  };
  SD.otopic({ id: 'olD-rekurensi', grp: 'D', title: 'Relasi rekurensi dan teori graf dasar', blurb: 'Barisan rekursif, Fibonacci dan tangga; titik, sisi, derajat, lemma jabat tangan dan graf lengkap',
    gen: (r, lv) => RK[r.pick(lv === 1 ? ['fibo', 'linear', 'lengkap', 'jabat'] : ['fibo', 'linear', 'tangga', 'lengkap', 'jabat', 'derajat'])](r, lv) });
  SD.materi('olD-rekurensi', {
    intuisi: R`**Rekurensi** adalah aturan "suku sekarang dibuat dari suku sebelumnya", seperti menyusun anak tangga: untuk tiba di anak tangga ke-$n$, langkah terakhir dari $n-1$ atau $n-2$. Maka $f(n)=f(n-1)+f(n-2)$, yaitu Fibonacci. **Graf** adalah titik yang dihubungkan sisi; **derajat** titik adalah banyak sisi yang menyentuhnya. Karena tiap sisi punya dua ujung, jumlah semua derajat selalu $2\times$ banyak sisi (**lemma jabat tangan**).`,
    konteks: R`Menghitung banyak cara/pola yang bergantung pada kasus lebih kecil (tangga, ubin, string biner tanpa dua 1 berurutan), membangun model jejaring (pertemanan, turnamen, jalan antarkota), dan membuktikan "tidak mungkin ada graf dengan derajat tertentu" pada soal olimpiade.`,
    rumus: [
      [R`a_n=a_{n-1}+a_{n-2},\quad a_1,a_2\ \text{diketahui}`, R`Rekurensi linear orde dua (Fibonacci jika $a_1=a_2=1$).`],
      [R`f(n)=f(n-1)+f(n-2),\quad f(1)=1,\ f(2)=2`, R`Cara menaiki $n$ anak tangga dengan langkah 1 atau 2.`],
      [R`\sum_{v}\deg(v)=2|E|`, R`Lemma jabat tangan; jumlah derajat selalu genap.`],
      [R`|E(K_n)|=\binom n2=\frac{n(n-1)}2`, R`Graf lengkap: setiap pasang titik terhubung.`],
    ],
    contoh: [
      { judul: 'Menaiki tangga', soal: R`Berapa cara menaiki 7 anak tangga bila boleh melangkah 1 atau 2 anak tangga?`,
        grafik: SD.fig(tb(['n', 'f(n)'], [[1, 1], [2, 2], [3, 3], [4, 5], [5, 8], [6, 13], [7, 21]], 'Cara menaiki tangga'), R`Tiap suku jumlah dua suku sebelumnya.`),
        langkah: [[R`f(1)=1,\ f(2)=2`, 'Kasus dasar: satu anak tangga satu cara, dua anak tangga dua cara.'], [R`f(n)=f(n-1)+f(n-2)`, 'Langkah terakhir hanya dari $n-1$ atau $n-2$.'], [R`3,5,8,13`, 'Hitung berurutan: $f(3)=3$, $f(4)=5$, $f(5)=8$, $f(6)=13$.'], [R`f(7)=8+13=21`, 'Suku ke-7 adalah jumlah dua suku sebelumnya.']], hasil: R`21 cara.`, cek: () => { const f = [0, 1, 2]; for (let i = 3; i <= 7; i++) f[i] = f[i - 1] + f[i - 2]; return f[7] === 21; } },
      { judul: 'Jabat tangan dan graf lengkap', soal: R`Enam orang berjabat tangan sekali dengan tiap orang lain. Berapa jabat tangan? Dapatkah graf 5 titik dengan semua derajat 3 ada?`,
        grafik: SD.fig(graphFig(6, [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [4, 5]], 'K6: 15 sisi'), R`Graf lengkap enam titik.`),
        langkah: [[R`\deg=5\ \text{tiap titik}`, 'Setiap orang berjabat dengan 5 orang lain.'], [R`\sum\deg=6\times5=30`, 'Jumlahkan derajat semua titik.'], [R`|E|=30/2=15`, 'Lemma jabat tangan: tiap sisi terhitung dua kali.'], [R`5\times3=15\ \text{ganjil}`, 'Graf 5 titik berderajat 3 mustahil: jumlah derajat harus genap.']], hasil: R`15 jabat tangan; graf itu tidak ada.`, cek: () => 6 * 5 / 2 === 15 && (5 * 3) % 2 === 1 },
    ],
    jebakan: [[R`Jumlah derajat sama dengan banyak sisi.`, R`Jumlah derajat $=2\times$ banyak sisi.`], [R`Graf lengkap $K_n$ punya $n^2$ sisi.`, R`$\binom n2=\frac{n(n-1)}2$ sisi.`], [R`Rekurensi hanya perlu satu suku awal untuk semua orde.`, R`Rekurensi orde dua perlu dua suku awal.`], [R`Graf 5 titik berderajat 3 semuanya itu ada.`, R`Jumlah derajat 15 ganjil, mustahil.`]],
    pra: ['sma11-barisan', 'olD-inklusi'], lanjut: ['olD-merpati', 'der-barisan'],
  });

  // ======================================================= olE-kompleks
  const cx = (a, b) => { a = a + 0; b = b + 0; if (b === 0) return String(a); const bs = (Math.abs(b) === 1 ? '' : String(Math.abs(b))) + 'i'; if (a === 0) return (b < 0 ? '-' : '') + bs; return a + (b < 0 ? '-' : '+') + bs; };
  const nz = (r, lo, hi) => { let v = 0; while (v === 0) v = r.int(lo, hi); return v; };
  const cplane = (pts, cap) => { const m = Math.max(3, ...pts.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1])))) + 1; return Fig.plane({ xmin: -m, xmax: m, ymin: -m, ymax: m, free: true, items: pts.map((p) => ({ t: 'pt', x: p[0], y: p[1], label: p[2], c: p[3] || 'dot1' })), caption: cap }); };
  const KX = {
    kali(r, lv) {
      const a = nz(r, -3, 3), b = nz(r, -3, 3), c = nz(r, -3, 3), d = nz(r, -3, 3), re = a * c - b * d, im = a * d + b * c, ans = cx(re, im);
      return SM.mcx(r, { stem: 'Hasil $(' + cx(a, b) + ')(' + cx(c, d) + ')$ adalah ….', ok: [ans, 'Benar. $ac-bd=' + re + '$ dan $ad+bc=' + im + '$.'],
        bad: uqt([[cx(a * c + b * d, a * d + b * c), 'Suku $bd\\,i^2$ bernilai $-bd$, bukan $+bd$: ingat $i^2=-1$.'], [cx(a * c - b * d, a * d - b * c), 'Bagian imajiner adalah $ad+bc$ (jumlah), bukan selisih.'], [cx(a * c, b * d), 'Perkalian kompleks bukan perkalian per bagian; gunakan distributif empat suku.'], [cx(re, -im), 'Itu sekawan dari jawaban; tanda bagian imajiner terbalik.'], [cx(-re, -im), 'Tanda keseluruhan terbalik; periksa tanda hasil kali.']], ans),
        check: () => { const x = (a * c - b * d) === re && (a * d + b * c) === im; return x; },
        intuition: 'Kalikan seperti aljabar biasa ($(a+bi)(c+di)=ac+adi+bci+bd\\,i^2$) dan gunakan $i^2=-1$. Perkalian memutar sekaligus memperbesar titik di bidang kompleks.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kalikan seperti membuka kurung biasa: tiap suku kurung pertama dikali tiap suku kurung kedua.',
  '$' + kr(a) + '\\times' + kr(c) + '=' + a * c + '$ (tanpa $i$).',
  '$' + kr(a) + '\\times' + kr(d) + 'i=' + a * d + 'i$ dan $' + kr(b) + 'i\\times' + kr(c) + '=' + b * c + 'i$.',
  '$' + kr(b) + 'i\\times' + kr(d) + 'i=' + b * d + 'i^2$. Karena $i^2=-1$, menjadi $' + -b * d + '$.',
  'Gabungkan angka biasa: $' + a * c + '+' + kr(-b * d) + '=' + re + '$.',
  'Gabungkan yang ber-$i$: $' + a * d + 'i+' + kr(b * c) + 'i=' + im + 'i$.',
  'Hasilnya $' + ans + '$.']; })(), hints: ['Distributif empat suku.', '$i^2=-1$.'], plot: cplane([[a, b, 'z1'], [c, d, 'z2'], [re, im, 'z1·z2', 'dot2']], 'Titik z1, z2 dan hasil kali') });
    },
    bagi(r, lv) {
      const p = nz(r, -3, 3), q = nz(r, -3, 3), c = nz(r, -3, 3), d = nz(r, -3, 3), na = p * c - q * d, nb = p * d + q * c, ans = cx(p, q);
      return SM.mcx(r, { stem: 'Hasil $\\dfrac{' + cx(na, nb) + '}{' + cx(c, d) + '}$ adalah ….', ok: [ans, 'Benar. Kalikan penyebut dengan sekawannya $' + cx(c, -d) + '$; penyebut menjadi $' + (c * c + d * d) + '$.'],
        bad: uqt([[cx(q, p), 'Bagian real dan imajiner tertukar; periksa pembilang setelah dikalikan sekawan.'], [cx(p, -q), 'Tanda bagian imajiner terbalik; periksa tanda saat mengalikan sekawan.'], [cx(-p, q), 'Tanda bagian real terbalik.'], [cx(p + c, q + d), 'Pembagian bukan pengurangan atau penjumlahan bagian-bagiannya.'], [cx(-p, -q), 'Tanda keduanya terbalik.']], ans),
        check: () => { const den = c * c + d * d; return (na * c + nb * d) / den === p && (nb * c - na * d) / den === q; },
        intuition: 'Menghilangkan $i$ dari penyebut: kalikan pembilang dan penyebut dengan **sekawan** penyebut. Penyebut menjadi $c^2+d^2$, bilangan real positif, karena $(c+di)(c-di)=c^2+d^2$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Penyebut tidak boleh ada $i$. Kalikan atas dan bawah dengan **sekawan** penyebut: $' + cx(c, -d) + '$ (tanda bagian $i$ dibalik).',
  'Penyebut menjadi $c^2+d^2=' + kr(c) + '^2+' + kr(d) + '^2=' + c * c + '+' + d * d + '=' + (c * c + d * d) + '$.',
  'Pembilang: $(' + cx(na, nb) + ')(' + cx(c, -d) + ')=' + cx(na * c + nb * d, nb * c - na * d) + '$.',
  'Bagi tiap bagian dengan ' + (c * c + d * d) + ': bagian biasa $' + (na * c + nb * d) + ':' + (c * c + d * d) + '=' + p + '$, bagian $i$ $' + (nb * c - na * d) + ':' + (c * c + d * d) + '=' + q + '$.',
  'Hasilnya $' + ans + '$.']; })(), hints: ['Pakai sekawan penyebut.', '$(c+di)(c-di)=c^2+d^2$.'], plot: cplane([[na, nb, 'z1'], [c, d, 'z2'], [p, q, 'z1/z2', 'dot2']], 'Titik pembilang, penyebut, dan hasil bagi') });
    },
    modulus(r, lv) {
      const [a0, b0, ans] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [20, 21, 29]]), a = r.pick([a0, -a0]), b = r.pick([b0, -b0]);
      return SD.num(r, { stem: 'Modulus $|z|$ dari $z=' + cx(a, b) + '$ adalah ….', ans,
        wrong: uq([[Math.abs(a) + Math.abs(b), 'Modulus adalah jarak dari titik asal (akar jumlah kuadrat), bukan jumlah bagian-bagiannya.'], [ans * ans, 'Itu $a^2+b^2$; akarkan untuk mendapatkan modulus.'], [Math.abs(Math.abs(a) - Math.abs(b)), 'Itu selisih; gunakan teorema Pythagoras $\\sqrt{a^2+b^2}$.'], [Math.max(Math.abs(a), Math.abs(b)), 'Itu bagian terbesar saja, bukan jarak ke titik asal.']], ans),
        okWhy: 'Benar. $\\sqrt{' + a * a + '+' + b * b + '}=\\sqrt{' + ans * ans + '}=' + ans + '$.',
        intuition: 'Bilangan $a+bi$ adalah titik $(a,b)$. Modulus adalah panjang garis dari titik asal ke titik itu, sehingga memakai teorema Pythagoras.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Modulus adalah jarak titik $(' + a + ',' + b + ')$ dari titik asal, dicari dengan Pythagoras.',
  'Kuadratkan: $' + kr(a) + '^2=' + a * a + '$ dan $' + kr(b) + '^2=' + b * b + '$.',
  'Jumlahkan: $' + a * a + '+' + b * b + '=' + (a * a + b * b) + '$.',
  'Akarkan: $\\sqrt{' + (a * a + b * b) + '}=' + ans + '$.']; })(), hints: ['Pythagoras.', 'Kuadratkan keduanya.'], plot: cplane([[a, b, 'z']].concat([[0, 0, 'O', 'dot2']]), '|z| = jarak dari O'), check: () => Math.hypot(a, b) });
    },
    sekawan(r, lv) {
      const a = nz(r, -6, 6), b = nz(r, -6, 6), ans = a * a + b * b;
      return SD.num(r, { stem: 'Jika $z=' + cx(a, b) + '$ dan $\\bar z$ sekawannya, nilai $z\\cdot\\bar z$ adalah ….', ans,
        wrong: uq([[a * a - b * b, 'Karena $i\\cdot(-i)=-i^2=+1$, suku $b^2$ **ditambah**, bukan dikurang.'], [(a + b) * (a + b), 'Itu kuadrat jumlah; $z\\bar z=a^2+b^2$.'], [2 * a, 'Itu $z+\\bar z$ (jumlah sekawan), bukan hasil kalinya.'], [Math.abs(a * b), 'Hasil kali sekawan tidak melibatkan $ab$; hanya $a^2+b^2$.']], ans),
        okWhy: 'Benar. $(a+bi)(a-bi)=a^2+b^2=' + ans + '$, yaitu $|z|^2$.',
        intuition: 'Sekawan memantulkan titik terhadap sumbu real. Hasil kali $z\\bar z=|z|^2$ selalu real dan tak negatif, itulah alasan dipakai untuk menghilangkan $i$ di penyebut.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Sekawan dari $z$ diperoleh dengan membalik tanda bagian $i$: $' + cx(a, -b) + '$.',
  'Perkalian $(a+bi)(a-bi)$ adalah selisih kuadrat: $a^2-(bi)^2$.',
  'Karena $i^2=-1$, hasilnya $a^2+b^2$.',
  'Kuadratkan: $' + kr(a) + '^2=' + a * a + '$ dan $' + kr(b) + '^2=' + b * b + '$.',
  'Jumlahkan: $' + a * a + '+' + b * b + '=' + ans + '$.']; })(), hints: ['Selisih kuadrat.', '$i^2=-1$.'], plot: cplane([[a, b, 'z'], [a, -b, 'z̄', 'dot2']], 'z dan sekawannya'), check: () => (a + b * 0) * a + b * b });
    },
    pangkati(r, lv) {
      const n = r.int(5, lv > 1 ? 99 : 30), m = n % 4, tx = ['1', 'i', '-1', '-i'], ans = tx[m];
      return SM.mcx(r, { stem: 'Nilai $i^{' + n + '}$ adalah ….', ok: [ans, 'Benar. $' + n + '=4\\cdot' + fl(n / 4) + '+' + m + '$, sehingga $i^{' + n + '}=i^{' + m + '}=' + ans + '$.'],
        bad: tx.filter((x) => x !== ans).map((x) => [x, 'Pangkat $i$ berulang tiap 4: sisa ' + m + ' saat ' + n + ' dibagi 4 memberi $' + ans + '$, bukan $' + x + '$.']),
        check: () => { let z = [1, 0]; for (let k = 0; k < n; k++) z = [-z[1], z[0]]; return (z[0] === 1 && z[1] === 0 ? '1' : z[0] === -1 ? '-1' : z[1] === 1 ? 'i' : '-i') === ans; },
        intuition: 'Setiap perkalian dengan $i$ memutar titik $90^\\circ$ berlawanan arah jarum jam. Setelah empat kali, kembali ke awal: $i^4=1$. Jadi cukup lihat sisa pembagian pangkat dengan 4.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Pangkat $i$ berulang tiap 4: $i$, lalu $-1$, lalu $-i$, lalu $1$.',
  'Cari posisi ' + n + ' dalam putaran: $' + n + '=4\\times' + Math.floor(n / 4) + '+' + m + '$.',
  'Kelompok 4 nilainya 1, jadi tinggal $i^{' + m + '}$.',
  'Jadi $i^{' + n + '}=' + ans + '$.']; })(), hints: ['Siklus empat.', 'Cari sisa mod 4.'], plot: tb(['Sisa mod 4', 'i^n'], [[0, '1'], [1, 'i'], [2, '-1'], [3, '-i']], 'Siklus i^n') });
    },
    akar(r, lv) {
      const p = r.int(1, 5), m = r.int(1, 5), q = p * p + m * m, ans = '-' + p + '\\pm ' + (m === 1 ? '' : m) + 'i';
      return SM.mcx(r, { stem: 'Akar-akar persamaan $x^2+' + 2 * p + 'x+' + q + '=0$ adalah ….', ok: [ans, 'Benar. Diskriminan $' + (4 * p * p - 4 * q) + '<0$, akar $\\dfrac{-' + 2 * p + '\\pm ' + 2 * m + 'i}{2}$.'],
        bad: uqt([['-' + p + '\\pm ' + (m * m) + 'i', 'Akar dari diskriminan negatif: $\\sqrt{-' + 4 * m * m + '}=' + 2 * m + 'i$, bukan $' + 4 * m * m + 'i$.'], ['' + p + '\\pm ' + (m === 1 ? '' : m) + 'i', 'Bagian real adalah $-\\frac b{2a}=-' + p + '$, bukan $' + p + '$.'], ['-' + p + '\\pm ' + (2 * m) + 'i', 'Pembagi $2a=2$ belum dilakukan pada bagian imajiner.'], ['-' + (2 * p) + '\\pm ' + (m === 1 ? '' : m) + 'i', 'Bagian real $=-\\frac{b}{2a}=-' + p + '$, bukan $-b$.'], ['-' + p + '\\pm ' + (m + 1) + 'i', 'Hitungan diskriminan meleset: $b^2-4ac=' + (4 * p * p - 4 * q) + '$.']], ans),
        check: () => { const D = 4 * p * p - 4 * q; return D === -4 * m * m; },
        intuition: 'Rumus kuadrat tetap berlaku bila diskriminan negatif. Akar kuadrat bilangan negatif menghasilkan bilangan imajiner: $\\sqrt{-k}=\\sqrt k\\,i$. Akarnya selalu berpasangan sekawan.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Pakai rumus akar kuadrat $x=\\frac{-b\\pm\\sqrt{D}}{2a}$ dengan $D=b^2-4ac$.',
  'Di sini $a=1$, $b=' + 2 * p + '$, $c=' + q + '$.',
  'Hitung: $b^2=' + 4 * p * p + '$ dan $4ac=' + 4 * q + '$.',
  '$D=' + 4 * p * p + '-' + 4 * q + '=' + (4 * p * p - 4 * q) + '$, negatif.',
  'Akar bilangan negatif ditulis dengan $i$: $\\sqrt{D}=' + 2 * m + 'i$.',
  'Jadi $x=\\frac{-' + 2 * p + '\\pm' + 2 * m + 'i}{2}$.',
  'Bagi tiap bagian dengan 2: $x=' + ans + '$.']; })(), hints: ['Rumus kuadrat.', '$\\sqrt{-k}=\\sqrt k\\,i$.'], plot: cplane([[-p, m, 'x1'], [-p, -m, 'x2', 'dot2']], 'Akar kompleks sekawan') });
    },
  };
  SD.otopic({ id: 'olE-kompleks', grp: 'E', title: 'Bilangan kompleks: bentuk kartesius dan operasi dasar', blurb: 'Bilangan imajiner i, penjumlahan, perkalian, sekawan, modulus, pembagian, dan akar persamaan kuadrat kompleks', prereq: true,
    gen: (r, lv) => KX[r.pick(lv === 1 ? ['kali', 'modulus', 'sekawan', 'pangkati'] : ['kali', 'bagi', 'modulus', 'sekawan', 'pangkati', 'akar'])](r, lv) });
  SD.materi('olE-kompleks', {
    intuisi: R`Persamaan $x^2=-1$ tidak punya akar real, sehingga kita **menciptakan** bilangan baru $i$ dengan $i^2=-1$. Bilangan kompleks $a+bi$ adalah satu titik $(a,b)$ di bidang: $a$ ke kanan, $b$ ke atas. Jumlah memindahkan titik, perkalian dengan $i$ **memutar** titik $90^\circ$, dan **sekawan** $a-bi$ adalah bayangan cermin terhadap sumbu real. Jarak titik ke $O$ disebut **modulus**.`,
    konteks: R`Menyelesaikan persamaan kuadrat berdiskriminan negatif, rangkaian listrik arus bolak-balik, getaran dan gelombang, serta transformasi Fourier. Pada kalkulus, bilangan kompleks menyatukan $e^x$, $\sin x$, dan $\cos x$ lewat deret Taylor, dan bidang kompleks adalah pintu menuju analisis kompleks.`,
    rumus: [
      [R`i^2=-1,\quad i^{n}\ \text{berulang tiap 4: }1,\ i,\ -1,\ -i`, R`Cari sisa pangkat dibagi 4.`],
      [R`(a+bi)(c+di)=(ac-bd)+(ad+bc)i`, R`Distributif lalu ganti $i^2=-1$.`],
      [R`\overline{a+bi}=a-bi,\qquad z\bar z=a^2+b^2=|z|^2`, R`$|z|=\sqrt{a^2+b^2}$.`],
      [R`\frac{a+bi}{c+di}=\frac{(a+bi)(c-di)}{c^2+d^2}`, R`Syarat $c+di\ne0$; kalikan dengan sekawan penyebut.`],
    ],
    contoh: [
      { judul: 'Perkalian dan pembagian', soal: R`Hitung $(2+3i)(1-2i)$ dan $\dfrac{5+5i}{1+2i}$.`,
        grafik: SD.fig(cplane([[2, 3, 'z1'], [1, -2, 'z2'], [8, -1, 'hasil', 'dot2']], 'z1, z2, dan z1·z2'), R`Hasil kali $8-i$ berada di kuadran IV.`),
        langkah: [[R`2-4i+3i-6i^2`, 'Distributif empat suku: $2\\cdot1,\\ 2(-2i),\\ 3i\\cdot1,\\ 3i(-2i)$.'], [R`2-i+6=8-i`, 'Ganti $i^2=-1$ sehingga $-6i^2=+6$, lalu gabungkan.'], [R`\frac{(5+5i)(1-2i)}{1+4}=\frac{15-5i}{5}`, 'Kalikan atas-bawah dengan sekawan $1-2i$; penyebut $1^2+2^2=5$.'], [R`3-i`, 'Bagi kedua bagian pembilang dengan 5.']], hasil: R`$8-i$; $3-i$.`, cek: () => 2 * 1 - 3 * -2 === 8 && 2 * -2 + 3 * 1 === -1 && (5 * 1 + 5 * 2) / 5 === 3 && (5 * 1 - 5 * 2) / 5 === -1 },
      { judul: 'Modulus dan akar kuadrat negatif', soal: R`Hitung $|3-4i|$ dan akar $x^2+2x+5=0$.`,
        grafik: SD.fig(cplane([[3, -4, 'z'], [0, 0, 'O', 'dot2']], 'Modulus = panjang OZ'), R`Segitiga siku-siku 3-4-5.`),
        langkah: [[R`|3-4i|=\sqrt{9+16}`, 'Modulus adalah jarak ke titik asal: Pythagoras $a^2+b^2$.'], [R`=5`, 'Akar dari 25 adalah 5 (tripel 3-4-5).'], [R`D=4-20=-16`, 'Diskriminan $b^2-4ac$ negatif, akarnya kompleks.'], [R`x=\frac{-2\pm4i}{2}=-1\pm2i`, 'Gunakan $\\sqrt{-16}=4i$ lalu bagi dengan $2a=2$.']], hasil: R`$5$; $x=-1\pm2i$.`, cek: () => Math.hypot(3, -4) === 5 && 4 - 20 === -16 && (-2) / 2 === -1 && 4 / 2 === 2 },
    ],
    jebakan: [[R`$(a+bi)(c+di)=ac+bdi$.`, R`Distributif penuh: $(ac-bd)+(ad+bc)i$.`], [R`$|a+bi|=a+b$.`, R`$|a+bi|=\sqrt{a^2+b^2}$.`], [R`$i^2=1$.`, R`$i^2=-1$, sehingga $i^4=1$.`], [R`Membagi dengan $c+di$ tanpa sekawan.`, R`Kalikan atas-bawah dengan $c-di$ agar penyebut real.`]],
    pra: ['sma10-real', 'sma11-polinom'], lanjut: ['olE-polar', 'der-taylor', 'mul-bidang'],
  });

  // ======================================================= olE-polar
  const SP = [
    { tex: '1+i', r: '\\sqrt2', th: 45, x: 1, y: 1 }, { tex: '\\sqrt3+i', r: '2', th: 30, x: 1.732, y: 1 }, { tex: '1+\\sqrt3\\,i', r: '2', th: 60, x: 1, y: 1.732 }, { tex: '-1+i', r: '\\sqrt2', th: 135, x: -1, y: 1 },
    { tex: '-\\sqrt3+i', r: '2', th: 150, x: -1.732, y: 1 }, { tex: '-1-i', r: '\\sqrt2', th: 225, x: -1, y: -1 }, { tex: '2i', r: '2', th: 90, x: 0, y: 2 }, { tex: '-3', r: '3', th: 180, x: -3, y: 0 },
    { tex: '-2i', r: '2', th: 270, x: 0, y: -2 }, { tex: '1-\\sqrt3\\,i', r: '2', th: 300, x: 1, y: -1.732 }, { tex: '\\sqrt3-i', r: '2', th: 330, x: 1.732, y: -1 }, { tex: '4', r: '4', th: 0, x: 4, y: 0 },
  ];
  const cisV = (deg) => { const t = ((deg % 360) + 360) % 360; return t === 0 ? '1' : t === 90 ? 'i' : t === 180 ? '-1' : t === 270 ? '-i' : null; };
  const PL = {
    arg(r, lv) {
      const s = r.pick(SP), ans = s.th;
      return SD.num(r, { stem: 'Argumen utama (dalam derajat, $0^\\circ\\le\\theta<360^\\circ$) dari $z=' + s.tex + '$ adalah ….', ans, fmt: (v) => SD.id(v) + '°',
        wrong: uq([[(ans + 180) % 360, 'Titik berada di kuadran yang berbeda; sudut dihitung dari sumbu real positif ke titik itu.'], [(360 - ans) % 360 || 180, 'Itu sudut cermin terhadap sumbu real; periksa tanda bagian imajiner.'], [(ans + 90) % 360, 'Sudut meleset $90^\\circ$; gunakan $\\tan\\theta=\\frac ba$ dan letak kuadran.'], [(ans + 45) % 360, 'Sudut meleset $45^\\circ$; periksa nilai $\\tan\\theta$.'], [ans + 360, 'Argumen utama harus kurang dari $360^\\circ$.']], ans),
        okWhy: 'Benar. $z$ terletak pada sudut $' + ans + '^\\circ$ dengan modulus $' + s.r + '$.',
        intuition: 'Argumen adalah sudut yang dibentuk sumbu real positif dengan garis dari $O$ ke titik. Gambar titik dulu untuk menentukan kuadran, baru pakai $\\tan\\theta=\\frac ba$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const x = s.tex, ax = Math.abs(s.x) > 0.001, ay = Math.abs(s.y) > 0.001;
  const kd = s.x > 0 && s.y > 0 ? 'kuadran I' : s.x < 0 && s.y > 0 ? 'kuadran II' : s.x < 0 && s.y < 0 ? 'kuadran III' : 'kuadran IV';
  if (!ax || !ay) return ['Gambar titik $z=' + x + '$ di bidang: sumbu datar bagian biasa, sumbu tegak bagian $i$.',
    'Titiknya tepat berada di sumbu.',
    'Sudut diukur dari sumbu datar positif, berlawanan arah jarum jam.',
    'Jadi $\\theta=' + ans + '^\\circ$.'];
  const al = ans <= 90 ? ans : ans <= 180 ? 180 - ans : ans <= 270 ? ans - 180 : 360 - ans;
  return ['Gambar titik $z=' + x + '$: bagian biasa ke samping, bagian $i$ ke atas atau bawah.',
    'Titiknya ada di ' + kd + '.',
    'Sudut acuan: perbandingan sisi tegak dan datar adalah $\\tan$, dan di sini sudutnya $' + al + '^\\circ$.',
    ans === al ? 'Di kuadran I, sudutnya langsung $' + ans + '^\\circ$.' : ans <= 180 ? 'Kuadran II: $180-' + al + '=' + ans + '^\\circ$.' : ans <= 270 ? 'Kuadran III: $180+' + al + '=' + ans + '^\\circ$.' : 'Kuadran IV: $360-' + al + '=' + ans + '^\\circ$.']; })(), hints: ['Gambar titiknya.', '$\\tan\\theta=b/a$.'],
        plot: (() => { const m = Math.max(2.5, Math.abs(s.x) + 1, Math.abs(s.y) + 1); return Fig.plane({ xmin: -m, xmax: m, ymin: -m, ymax: m, free: true, items: [{ t: 'seg', x1: 0, y1: 0, x2: s.x, y2: s.y, c: 'ln1' }, { t: 'pt', x: s.x, y: s.y, label: 'z', c: 'dot2' }], caption: 'Titik z di bidang kompleks' }); })(), check: () => { const t = (Math.atan2(s.y, s.x) * 180) / Math.PI; return Math.round(((t % 360) + 360) % 360); } });
    },
    modulus(r, lv) {
      const s = r.pick(SP.filter((x) => x.r !== '2' || true)), rv = Math.round(Math.hypot(s.x, s.y) * 1000) / 1000, ok = s.r;
      const cand = ['2', '\\sqrt2', '3', '4', '\\sqrt3', '1', '\\sqrt5', '\\sqrt6'];
      return SM.mcx(r, { stem: 'Modulus dari $z=' + s.tex + '$ adalah ….', ok: [ok, 'Benar. $|z|=\\sqrt{a^2+b^2}=' + ok + '$.'],
        bad: cand.filter((x) => x !== ok).slice(0, 4).map((x) => [x, 'Hitung $\\sqrt{a^2+b^2}$ dengan teliti; hasilnya $' + ok + '$, bukan $' + x + '$.']),
        check: () => Math.abs(Math.hypot(s.x, s.y) - (ok === '\\sqrt2' ? Math.SQRT2 : Number(ok))) < 1e-3 && rv > 0,
        intuition: 'Modulus adalah jari-jari lingkaran tempat titik $z$ berada, yaitu jarak dari $O$ ke titik.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const A = Math.round(s.x * s.x), B = Math.round(s.y * s.y);
  return ['Modulus = jarak titik $z=' + s.tex + '$ dari titik asal. Pakai Pythagoras: $\\sqrt{a^2+b^2}$.',
  'Kuadrat bagian biasa: $a^2=' + A + '$. Kuadrat angka di depan $i$: $b^2=' + B + '$.',
  'Jumlahkan: $' + A + '+' + B + '=' + (A + B) + '$.',
  'Akarkan: $\\sqrt{' + (A + B) + '}=' + ok + '$.']; })(), hints: ['Pythagoras.', 'Kuadratkan real dan imajiner.'],
        plot: (() => { const m = Math.max(2.5, Math.abs(s.x) + 1, Math.abs(s.y) + 1); return Fig.plane({ xmin: -m, xmax: m, ymin: -m, ymax: m, free: true, items: [{ t: 'seg', x1: 0, y1: 0, x2: s.x, y2: s.y, c: 'ln1' }, { t: 'pt', x: s.x, y: s.y, label: 'z', c: 'dot2' }], caption: '|z| = panjang ruas OZ' }); })() });
    },
    demoivre(r, lv) {
      const th = r.pick([30, 45, 60, 90, 120, 135, 150, 180]), n = r.int(2, lv > 1 ? 12 : 8), tot = (th * n) % 360, ans = cisV(th * n), tx = ['1', 'i', '-1', '-i']; if (!ans) return PL.demoivre(r, lv);
      return SM.mcx(r, { stem: 'Nilai $\\left(\\cos' + th + '^\\circ+i\\sin' + th + '^\\circ\\right)^{' + n + '}$ adalah ….', ok: [ans, 'Benar. De Moivre: sudut menjadi $' + n + '\\times' + th + '^\\circ=' + th * n + '^\\circ\\equiv' + tot + '^\\circ$, dan $\\operatorname{cis}' + tot + '^\\circ=' + ans + '$.'],
        bad: tx.filter((x) => x !== ans).map((x) => [x, 'Sudut akhir $' + th * n + '^\\circ$ setara $' + tot + '^\\circ$, nilainya $' + ans + '$, bukan $' + x + '$.']),
        check: () => { const a = (th * n * Math.PI) / 180, re = Math.round(Math.cos(a)), im = Math.round(Math.sin(a)); return (re === 1 ? '1' : re === -1 ? '-1' : im === 1 ? 'i' : '-i') === ans; },
        intuition: 'Perkalian bilangan kompleks pada lingkaran satuan hanya **menjumlahkan sudut**. Memangkatkan $n$ kali berarti sudutnya dikali $n$ (Teorema De Moivre): $(\\cos\\theta+i\\sin\\theta)^n=\\cos n\\theta+i\\sin n\\theta$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Teorema De Moivre: saat dipangkatkan $n$, sudutnya dikali $n$.',
  'Kalikan: $' + n + '\\times' + th + '^\\circ=' + th * n + '^\\circ$.',
  'Satu putaran $360^\\circ$ boleh dibuang: $' + th * n + '-360\\times' + Math.floor(th * n / 360) + '=' + tot + '^\\circ$.',
  'Cari $\\cos$ dan $\\sin$ sudut ' + tot + '°, lalu gabungkan: $' + ans + '$.']; })(), hints: ['Kalikan sudut dengan $n$.', 'Kurangi $360^\\circ$.'],
        plot: tb(['Sudut', 'cis'], [[0, '1'], [90, 'i'], [180, '-1'], [270, '-i']], 'Titik istimewa lingkaran satuan') });
    },
    modpangkat(r, lv) {
      const [a, b, m] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), n = r.int(2, 4), ans = Math.pow(m, n);
      return SD.num(r, { stem: 'Modulus $\\left(' + cx(a, b) + '\\right)^{' + n + '}$ adalah ….', ans,
        wrong: uq([[m * n, 'Pada pemangkatan, modulus **dipangkatkan**: $|z^n|=|z|^n$, bukan dikalikan $n$.'], [Math.pow(m, n - 1), 'Pangkatnya satu kurang; $|z|^{' + n + '}$.'], [Math.pow(a * a + b * b, n), 'Modulus $|z|=\\sqrt{a^2+b^2}=' + m + '$ harus diakarkan sebelum dipangkatkan.'], [a * n + b * n, 'Modulus tidak dihitung per bagian.']], ans),
        okWhy: 'Benar. $|z|=' + m + '$ sehingga $|z^{' + n + '}|=' + m + '^{' + n + '}=' + ans + '$.',
        intuition: 'Pada bentuk polar $z=r\\operatorname{cis}\\theta$, $z^n=r^n\\operatorname{cis}n\\theta$: jari-jari dipangkatkan, sudut dikalikan. Memangkatkan memutar sekaligus menggembungkan atau mengerutkan titik.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Cari modulus $z$ dulu: $|z|=\\sqrt{' + a + '^2+' + b + '^2}$.',
  'Hitung: $\\sqrt{' + a * a + '+' + b * b + '}=\\sqrt{' + (a * a + b * b) + '}=' + m + '$.',
  'Sifat penting: modulus dari $z^n$ sama dengan modulus $z$ dipangkatkan $n$.',
  'Jadi $' + m + '^{' + n + '}=' + ans + '$.']; })(), hints: ['Hitung modulus dulu.', '$|z^n|=|z|^n$.'],
        plot: tb(['n', '|z|^n'], [1, 2, 3, 4].map((k) => [k, Math.pow(m, k)]), 'Modulus pangkat'), check: () => Math.pow(Math.hypot(a, b), n) });
    },
    akar(r, lv) {
      const n = r.pick([3, 4, 6]), mm = r.int(1, 3), phi = n * mm * 10 % 360 || n * 10, k = r.int(1, n - 1), ans = (phi + 360 * k) / n; if (!Number.isInteger(ans)) return PL.akar(r, lv);
      return SD.num(r, { stem: 'Persamaan $z^{' + n + '}=2\\operatorname{cis}' + phi + '^\\circ$ memiliki $' + n + '$ akar. Akar ke-' + (k + 1) + ' (untuk $k=' + k + '$) berargumen … derajat.', ans, fmt: (v) => SD.id(v) + '°',
        wrong: uq([[phi / n, 'Itu argumen akar pertama ($k=0$); tambahkan $\\frac{360k}{n}$ untuk $k=' + k + '$.'], [phi + 360 * k, 'Sudut harus dibagi $n$: $\\theta_k=\\frac{\\varphi+360k}{n}$.'], [phi / n + 360 * k, 'Kelipatan $360^\\circ$ ditambahkan sebelum dibagi $n$, bukan sesudahnya.'], [(phi + 360 * k) / (n + 1), 'Pembaginya harus $n=' + n + '$.']], ans),
        okWhy: 'Benar. $\\theta_k=\\frac{' + phi + '+360\\cdot' + k + '}{' + n + '}=' + ans + '^\\circ$.',
        intuition: 'Akar ke-$n$ dari $r\\operatorname{cis}\\varphi$ berjumlah $n$ dan tersebar rata pada lingkaran berjari-jari $\\sqrt[n]r$, masing-masing berjarak sudut $\\frac{360^\\circ}n$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Akar pangkat ' + n + ' dari bilangan kompleks sudutnya $\\theta_k=\\frac{\\varphi+360^\\circ k}{n}$.',
  'Di sini $\\varphi=' + phi + '^\\circ$, $n=' + n + '$, $k=' + k + '$.',
  'Tambahan putaran: $360\\times' + k + '=' + 360 * k + '$.',
  'Jumlahkan: $' + phi + '+' + 360 * k + '=' + (phi + 360 * k) + '$.',
  'Bagi ' + n + ': $\\frac{' + (phi + 360 * k) + '}{' + n + '}=' + ans + '^\\circ$.']; })(), hints: ['Tambah $360k$ lalu bagi $n$.', 'Akar berjarak $360/n$.'],
        plot: tb(['k', 'argumen'], Array.from({ length: n }, (_, j) => [j, (phi + 360 * j) / n + '°']).slice(0, 6), 'Argumen semua akar'), check: () => { let t = phi; t += 360 * k; return t / n; } });
    },
  };
  SD.otopic({ id: 'olE-polar', grp: 'E', title: 'Bentuk polar dan teorema De Moivre', blurb: 'Modulus dan argumen, bentuk polar, pemangkatan dengan De Moivre, dan penarikan akar ke-n bilangan kompleks',
    gen: (r, lv) => PL[r.pick(lv === 1 ? ['arg', 'modulus', 'demoivre', 'modpangkat'] : ['arg', 'modulus', 'demoivre', 'modpangkat', 'akar'])](r, lv) });
  SD.materi('olE-polar', {
    intuisi: R`Titik $(a,b)$ juga bisa ditentukan dengan **jarak** $r$ dari $O$ dan **sudut** $\theta$ dari sumbu real: $z=r(\cos\theta+i\sin\theta)=r\operatorname{cis}\theta$. Keuntungannya besar: perkalian bilangan kompleks menjadi **kalikan jarak, jumlahkan sudut**. Memangkatkan $n$ kali berarti jarak dipangkatkan dan sudut dikali $n$ (**De Moivre**), dan menarik akar ke-$n$ berarti membagi sudut lalu menyebar $n$ akar di lingkaran dengan selang $\frac{360^\circ}{n}$.`,
    konteks: R`Menghitung pangkat besar seperti $(1+i)^{20}$ tanpa mengalikan 20 kali, mencari akar ke-$n$ dari satuan (segi-$n$ beraturan), isyarat dan gelombang (fase), serta rumus Euler $e^{i\theta}=\cos\theta+i\sin\theta$ pada kalkulus.`,
    rumus: [
      [R`z=r(\cos\theta+i\sin\theta),\quad r=\sqrt{a^2+b^2},\ \tan\theta=\frac ba`, R`Pilih $\theta$ sesuai kuadran; $z\ne0$.`],
      [R`z_1z_2=r_1r_2\operatorname{cis}(\theta_1+\theta_2)`, R`Kalikan modulus, jumlahkan argumen.`],
      [R`z^n=r^n\left(\cos n\theta+i\sin n\theta\right)`, R`Teorema De Moivre, $n$ bilangan bulat.`],
      [R`\sqrt[n]{z}:\ \ \sqrt[n]r\operatorname{cis}\frac{\theta+360^\circ k}{n},\ k=0,1,\dots,n-1`, R`Ada tepat $n$ akar berbeda.`],
    ],
    contoh: [
      { judul: 'Pangkat dengan De Moivre', soal: R`Hitung $(1+i)^8$.`,
        grafik: SD.fig(Fig.plane({ xmin: -2, xmax: 2, ymin: -2, ymax: 2, free: false, xstep: 1, ystep: 1, items: [{ t: 'seg', x1: 0, y1: 0, x2: 1, y2: 1, c: 'ln1' }, { t: 'pt', x: 1, y: 1, label: '1+i', c: 'dot2' }, { t: 'pt', x: 1, y: 0, label: '1' }, { t: 'pt', x: 0, y: 1, label: 'i' }] }), R`Titik $1+i$ berjarak $\sqrt2$ pada sudut $45^\circ$.`),
        langkah: [[R`1+i=\sqrt2\operatorname{cis}45^\circ`, 'Modulus $\\sqrt{1+1}=\\sqrt2$, $\\tan\\theta=1$ dan titik di kuadran I sehingga $\\theta=45^\\circ$.'], [R`(1+i)^8=(\sqrt2)^8\operatorname{cis}(8\cdot45^\circ)`, 'De Moivre: modulus dipangkatkan, sudut dikalikan 8.'], [R`=16\operatorname{cis}360^\circ`, '$(\\sqrt2)^8=2^4=16$ dan $8\\cdot45^\\circ=360^\\circ$.'], [R`=16`, '$\\operatorname{cis}360^\\circ=1$, jadi hasilnya bilangan real 16.']], hasil: R`$16$.`, cek: () => { let re = 1, im = 0; for (let k = 0; k < 8; k++) { const nr = re - im, ni = re + im; re = nr; im = ni; } return re === 16 && im === 0 && Math.pow(Math.SQRT2, 8) - 16 < 1e-9; } },
      { judul: 'Akar ketiga dari satuan', soal: R`Tentukan semua akar $z^3=1$ dan jumlahnya.`,
        grafik: SD.fig(Fig.plane({ xmin: -1.5, xmax: 1.5, ymin: -1.5, ymax: 1.5, free: false, xstep: 1, ystep: 1, items: [{ t: 'pt', x: 1, y: 0, label: 'z0', c: 'dot2' }, { t: 'pt', x: -0.5, y: 0.866, label: 'z1', c: 'dot2' }, { t: 'pt', x: -0.5, y: -0.866, label: 'z2', c: 'dot2' }, { t: 'seg', x1: 1, y1: 0, x2: -0.5, y2: 0.866 }, { t: 'seg', x1: -0.5, y1: 0.866, x2: -0.5, y2: -0.866 }, { t: 'seg', x1: -0.5, y1: -0.866, x2: 1, y2: 0 }] }), R`Tiga akar membentuk segitiga sama sisi di lingkaran satuan.`),
        langkah: [[R`1=1\operatorname{cis}0^\circ`, 'Tulis bilangan satuan dalam bentuk polar dengan argumen 0.'], [R`\theta_k=\frac{0^\circ+360^\circ k}{3}=0^\circ,120^\circ,240^\circ`, 'Rumus akar ke-3 dengan $k=0,1,2$.'], [R`z_0=1,\ z_1=-\tfrac12+\tfrac{\sqrt3}2i,\ z_2=-\tfrac12-\tfrac{\sqrt3}2i`, 'Hitung $\\cos$ dan $\\sin$ tiap sudut istimewa.'], [R`z_0+z_1+z_2=0`, 'Bagian imajiner saling meniadakan dan bagian real $1-\\tfrac12-\\tfrac12=0$.']], hasil: R`$1,\ -\frac12\pm\frac{\sqrt3}2 i$; jumlah $0$.`, cek: () => { let sr = 0, si = 0; for (const t of [0, 120, 240]) { sr += Math.cos((t * Math.PI) / 180); si += Math.sin((t * Math.PI) / 180); const a = (3 * t * Math.PI) / 180; if (Math.abs(Math.cos(a) - 1) > 1e-9 || Math.abs(Math.sin(a)) > 1e-9) return false; } return Math.abs(sr) < 1e-9 && Math.abs(si) < 1e-9; } },
    ],
    jebakan: [[R`$(r\operatorname{cis}\theta)^n=r\operatorname{cis}n\theta$.`, R`Modulus juga dipangkatkan: $r^n\operatorname{cis}n\theta$.`], [R`Argumen $-1-i$ adalah $45^\circ$.`, R`Titik di kuadran III: $225^\circ$ (cek kuadran dulu).`], [R`Akar ke-$n$ hanya satu: $\theta/n$.`, R`Ada $n$ akar, tambahkan $\frac{360^\circ k}{n}$.`], [R`$\tan\theta=\frac ab$.`, R`$\tan\theta=\frac ba$ (imajiner dibagi real).`]],
    pra: ['olE-kompleks', 'sma11-trigan'], lanjut: ['der-taylor', 'lim-trig'],
  });
})();

;
