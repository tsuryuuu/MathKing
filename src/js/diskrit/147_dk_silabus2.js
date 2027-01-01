/* dk_silabus2.js: teori bilangan, kriptografi dasar, matriks graf, lintasan terpendek dan pohon rentang (silabus pertemuan 7, 9, 14, 15). */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, DK = KC.DK, R = String.raw, tb = SM.tb;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const t = (s) => R`\text{` + s + '}';
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const mod = (a, m) => ((a % m) + m) % m;
  const invers = (a, m) => deret(m, 1).find((x) => (a * x) % m === 1);
  const prima = (n) => n > 1 && deret(Math.floor(Math.sqrt(n)) - 1, 2).every((d) => n % d);
  const faktor = (n) => { const f = {}; for (let d = 2; n > 1; d++) while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; } return f; };
  const texF = (f) => Object.entries(f).map(([p, e]) => p + (e > 1 ? '^{' + e + '}' : '')).join(R`\cdot `);
  const euclid = (a, b) => { const baris = []; while (b) { baris.push([a, b, Math.floor(a / b), a % b]); [a, b] = [b, a % b]; } return baris; };
  const tulisE = (a, b) => euclid(a, b).map(([x, y, q, s]) => '$' + x + '=' + y + R`\cdot ` + q + '+' + s + '$');
  const PRIMA = deret(200, 2).filter(prima);

  // ---------- keterbagian, prima, FPB ----------
  const FP = {
    sisa(r, lv) {
      const d = r.int(3, lv === 1 ? 12 : 29), n = lv === 1 ? r.int(30, 300) : -r.int(20, 500), s = mod(n, d), q = (n - s) / d, tanyaQ = r.chance(0.4), ans = tanyaQ ? q : s;
      return SD.num(r, { stem: 'Pada algoritma pembagian $' + n + '=' + d + 'q+r$ dengan $0\\le r<' + d + '$, nilai $' + (tanyaQ ? 'q' : 'r') + '$ adalah ….', ans, allowNeg: true,
        wrong: tanyaQ ? [[q + 1, 'Sisanya menjadi negatif.'], [Math.trunc(n / d), 'Untuk bilangan negatif, hasil bagi dibulatkan ke bawah.'], [-q, 'Tandanya keliru.'], [q - 1, 'Sisanya menjadi lebih besar dari pembagi.']] : [[(Math.abs(n) % d), 'Sisa harus tidak negatif; periksa hasil baginya.'], [d - s, 'Periksa arah pengurangannya.'], [n % d, 'Sisa pada algoritma pembagian tidak boleh negatif.'], [s + 1, 'Hitung ulang.']],
        okWhy: 'Benar.', intuition: 'Sisa selalu berada dari $0$ sampai pembagi dikurangi satu, termasuk saat yang dibagi negatif.', steps: ['$q=\\lfloor ' + n + '/' + d + '\\rfloor=' + q + '$.', '$r=' + n + '-' + d + R`\cdot(` + q + ')=' + s + '$.'], hints: ['Bulatkan hasil bagi ke bawah.', 'Kurangkan.'],
        check: () => { let k = -1000; while (d * (k + 1) <= n) k++; return tanyaQ ? k : n - d * k; } });
    },
    prima(r, lv) {
      const batas = lv === 1 ? [10, 80] : [50, 199], p = r.pick(PRIMA.filter((x) => x >= batas[0] && x <= batas[1]));
      const komposit = r.shuffle(deret(batas[1] - batas[0], batas[0]).filter((x) => !prima(x) && x % 2 && x % 5)).slice(0, 4);
      return SD.num(r, { stem: 'Manakah yang merupakan **bilangan prima**? (cari di antara pilihan)', ans: p,
        wrong: komposit.map((x) => [x, '$' + x + '=' + texF(faktor(x)) + '$, jadi komposit.']),
        okWhy: 'Benar. Tidak ada pembagi sampai akarnya.', intuition: 'Cukup coba bagi dengan bilangan prima sampai $\\sqrt{n}$.', steps: ['$\\sqrt{' + p + '}<' + (Math.floor(Math.sqrt(p)) + 1) + '$.', 'Tidak ada prima sampai angka itu yang membagi $' + p + '$.'], hints: ['Coba bagi 3, 7, 11, 13.', 'Periksa jumlah digit untuk 3.'],
        check: () => (PRIMA.includes(p) ? p : 0), typed: false });
    },
    faktor(r, lv) {
      const pool = lv === 1 ? [2, 3, 5] : [2, 3, 5, 7, 11, 13], f = {}; for (const i of deret(r.int(3, lv === 1 ? 4 : 5))) { const p = r.pick(pool); f[p] = (f[p] || 0) + 1; }
      const n = Object.entries(f).reduce((a, [p, e]) => a * p ** e, 1), ans = Object.values(f).reduce((a, e) => a * (e + 1), 1);
      return SD.num(r, { stem: 'Banyak **pembagi positif** dari $' + n + '$ adalah ….', ans,
        wrong: [[Object.keys(f).length, 'Itu banyak faktor prima berbeda.'], [Object.values(f).reduce((a, e) => a + e, 0), 'Pangkatnya ditambah satu lalu **dikali**.'], [Object.values(f).reduce((a, e) => a * e, 1), 'Tiap pangkat ditambah satu dulu.'], [ans - 2, '1 dan bilangan itu sendiri ikut dihitung.']],
        okWhy: 'Benar.', intuition: 'Setiap pembagi dibentuk dengan memilih pangkat tiap prima dari $0$ sampai pangkat aslinya.', steps: ['$' + n + '=' + texF(f) + '$.', 'Banyak pembagi $=' + Object.values(f).map((e) => '(' + e + '+1)').join('') + '=' + ans + '$.'], hints: ['Faktorkan menjadi prima.', 'Tambah satu tiap pangkat, lalu kalikan.'],
        check: () => { let c = 0; for (let i = 1; i <= n; i++) if (n % i === 0) c++; return c; } });
    },
    fpb(r, lv) {
      const g = r.int(2, lv === 1 ? 15 : 40), a = g * r.int(5, lv === 1 ? 20 : 90), b = g * r.int(3, lv === 1 ? 12 : 60), ans = gcd(a, b), kpk = lv > 1 && r.chance(0.35), L = (a / ans) * b;
      return SD.num(r, { stem: (kpk ? 'KPK' : 'FPB') + ' dari $' + a + '$ dan $' + b + '$ adalah ….', ans: kpk ? L : ans,
        wrong: kpk ? [[a * b, 'Bagi dengan FPB-nya.'], [ans, 'Itu FPB.'], [L * 2, 'Ada yang lebih kecil.'], [a + b, 'KPK bukan jumlahnya.']] : [[g === ans ? ans / 2 : g, 'Masih ada faktor persekutuan yang lebih besar, atau angka itu tidak membagi keduanya.'], [L, 'Itu KPK.'], [Math.abs(a - b), 'Selisihnya belum tentu membagi keduanya.'], [ans * 2, 'Angka itu tidak membagi keduanya.']],
        okWhy: 'Benar.', intuition: 'Euclid: FPB$(a,b)$ sama dengan FPB$(b,\\ a\\bmod b)$. Ulangi sampai sisanya nol.', steps: tulisE(a, b).concat(kpk ? ['KPK $=' + a + R`\cdot ` + b + '/' + ans + '=' + L + '$.'] : ['FPB adalah sisa tak nol terakhir: $' + ans + '$.']).slice(-6).concat(euclid(a, b).length < 2 && !kpk ? ['Sisanya langsung nol.'] : []), hints: ['Bagi yang besar dengan yang kecil.', 'Lanjutkan dengan pembagi dan sisanya.'],
        check: () => { let f = Math.min(a, b); while (a % f || b % f) f--; if (!kpk) return f; let k = Math.max(a, b); while (k % a || k % b) k += Math.max(a, b); return k; } });
    },
    langkah(r, lv) {
      const a = r.int(lv === 1 ? 20 : 200, lv === 1 ? 200 : 2000), b = r.int(7, a - 1), ans = euclid(a, b).length;
      return SD.num(r, { stem: 'Banyak **pembagian** pada algoritma Euclidean untuk FPB$(' + a + ',' + b + ')$ sampai sisanya nol adalah ….', ans,
        wrong: [[ans - 1, 'Pembagian yang memberi sisa nol juga dihitung.'], [ans + 1, 'Setelah sisa nol tidak ada pembagian lagi.'], [ans + 2, 'Hitung ulang baris-barisnya.'], [gcd(a, b), 'Itu FPB-nya, bukan banyak langkah.']],
        okWhy: 'Benar.', intuition: 'Tiap baris membagi pembagi sebelumnya dengan sisanya.', steps: tulisE(a, b).slice(-5).concat(['Total $' + ans + '$ pembagian.']), hints: ['Tulis tiap baris pembagian.', 'Berhenti saat sisanya 0.'],
        check: () => { let x = a, y = b, c = 0; while (y !== 0) { const s = x - y * Math.floor(x / y); x = y; y = s; c++; } return c; } });
    },
    bezout(r, lv) {
      let a, b; do { a = r.int(lv === 2 ? 15 : 40, lv === 2 ? 80 : 240); b = r.int(7, a - 2); } while (a % b === 0);
      const g = gcd(a, b); let x = 0; while ((g - a * x) % b !== 0) x = x > 0 ? -x : -x + 1; const y = (g - a * x) / b;
      const f = (u, v) => '(' + u + ',\\,' + v + ')';
      const calon = [[y, x], [-x, -y], [x + 1, y], [x, y + 1], [x, -y], [x - 1, y + 1]].filter(([u, v]) => a * u + b * v !== g);
      return DK.tex(r, { stem: 'Pasangan $(x,y)$ yang memenuhi $' + a + 'x+' + b + 'y=' + g + '$ (FPB-nya) adalah ….', ok: [f(x, y), 'Benar. Substitusikan untuk memastikannya.'], bad: calon.slice(0, 4).map(([u, v]) => [f(u, v), 'Hasil $' + a + 'x+' + b + 'y$ menjadi $' + (a * u + b * v) + '$, bukan $' + g + '$.']),
        intuition: 'FPB selalu bisa ditulis sebagai kombinasi linear $ax+by$ (identitas Bézout). Caranya dengan menjalankan Euclid mundur.', steps: ['Euclid: FPB $=' + g + '$.', '$' + a + R`\cdot(` + x + ')+' + b + R`\cdot(` + y + ')=' + g + '$.'], hints: ['Masukkan tiap pilihan ke persamaan.', 'Atau jalankan Euclid mundur.'],
        check: () => a * x + b * y === g && calon.every(([u, v]) => a * u + b * v !== g) });
    },
  };

  // ---------- kriptografi ----------
  const HURUF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const KATA = ['MATEMATIKA', 'KUNCI', 'RAHASIA', 'ALGORITMA', 'PRIMA', 'SANDI', 'LOGIKA', 'KAMPUS', 'BELAJAR', 'JARINGAN', 'SERVER', 'KODE', 'GRAF', 'POHON', 'DATA', 'MODULO', 'INFORMASI', 'KOMPUTER'];
  const geser = (s, k) => [...s].map((c) => HURUF[mod(HURUF.indexOf(c) + k, 26)]).join('');
  const pangkatMod = (a, e, n) => { let h = 1; for (let i = 0; i < e; i++) h = (h * a) % n; return h; };
  const RSA = [[3, 11], [5, 11], [3, 17], [5, 13], [7, 11], [5, 17], [7, 13], [11, 13], [7, 17]];
  const KR = {
    invers(r, lv) {
      const m = r.pick(lv === 1 ? [7, 9, 10, 11, 13] : [17, 19, 23, 26, 29, 31, 35, 41]); let a; do a = r.int(2, m - 1); while (gcd(a, m) !== 1);
      const ans = invers(a, m);
      return SD.num(r, { stem: 'Invers dari $' + a + '$ modulo $' + m + '$ (antara $1$ dan $' + (m - 1) + '$) adalah ….', ans,
        wrong: [[m - a, 'Itu invers penjumlahan, bukan perkalian.'], [m - ans, 'Tandanya terbalik: hasil kalinya menjadi $-1$.'], [a, 'Periksa: $' + a + R`\cdot ` + a + '$ tidak bersisa 1.'], [(ans % (m - 1)) + 1, 'Hasil kalinya tidak bersisa 1.'], [((ans + 1) % (m - 1)) + 1, 'Hasil kalinya tidak bersisa 1.'], [((ans + 2) % (m - 1)) + 1, 'Hasil kalinya tidak bersisa 1.']],
        okWhy: 'Benar.', intuition: 'Invers modulo adalah pengali yang membuat sisanya $1$: "kebalikan" di dunia jam.', steps: ['Cari $x$ dengan $' + a + 'x\\equiv1\\pmod{' + m + '}$.', '$' + a + R`\cdot ` + ans + '=' + a * ans + R`\equiv1`+ '$.'], hints: ['Coba perkalian satu per satu.', 'Atau pakai Euclid yang diperluas.'],
        check: () => { for (let x = 1; x < m; x++) if ((a * x - 1) % m === 0) return x; return 0; } });
    },
    sisaCina(r, lv) {
      const [m1, m2] = r.pick(lv === 1 ? [[3, 5], [3, 4], [2, 5], [3, 7]] : [[5, 7], [4, 9], [7, 11], [5, 8], [9, 11], [8, 13]]), M = m1 * m2, x = r.int(1, M - 1), a = x % m1, b = x % m2;
      return SD.num(r, { stem: 'Bilangan $x$ dengan $0\\le x<' + M + '$ yang memenuhi $x\\equiv ' + a + '\\pmod{' + m1 + '}$ dan $x\\equiv ' + b + '\\pmod{' + m2 + '}$ adalah ….', ans: x,
        wrong: [[(x + m1) % M, 'Syarat kedua tidak terpenuhi.'], [(x + m2) % M, 'Syarat pertama tidak terpenuhi.'], [(a * b) % M, 'Sisa-sisa tidak cukup dikalikan.'], [(a + b) % M, 'Sisa-sisa tidak cukup dijumlahkan.'], [M - x, 'Periksa kedua sisanya.']],
        okWhy: 'Benar.', intuition: 'Teorema Sisa Tiongkok: bila modulusnya saling prima, dua syarat sisa menentukan tepat satu bilangan di bawah hasil kalinya.', steps: ['Daftar $x=' + a + '+' + m1 + 'k$.', 'Yang bersisa $' + b + '$ saat dibagi $' + m2 + '$ adalah $' + x + '$.'], hints: ['Daftar bilangan yang cocok syarat pertama.', 'Uji syarat kedua.'],
        check: () => { for (let v = a; v < M; v += m1) if (v % m2 === b) return v; return -1; } });
    },
    caesar(r, lv) {
      const kata = r.pick(KATA), k = r.int(1, lv === 1 ? 5 : 23), buka = lv > 1 && r.chance(0.5), sandi = geser(kata, k), soal = buka ? sandi : kata, ans = buka ? kata : sandi;
      const calon = [...new Set([geser(ans, 1), geser(ans, -1), geser(soal, buka ? k : -k), geser(ans, 2), [...ans].reverse().join('')])].filter((s) => s !== ans);
      return DK.tex(r, { stem: (buka ? 'Buka sandi Caesar (geseran $' + k + '$) dari $' + t(soal) + '$.' : 'Enkripsi $' + t(soal) + '$ dengan sandi Caesar geseran $' + k + '$.'), ok: [t(ans), 'Benar.'], bad: calon.slice(0, 4).map((s) => [t(s), 'Periksa arah dan besar geserannya.']),
        intuition: 'Sandi Caesar menggeser tiap huruf sejauh $k$ pada alfabet yang melingkar: setelah Z kembali ke A.', steps: ['Nomori A = 0 sampai Z = 25.', (buka ? '$p=(c-' + k + R`)\bmod 26$.` : '$c=(p+' + k + R`)\bmod 26$.`), 'Hasilnya $' + t(ans) + '$.'], hints: ['Kerjakan huruf pertama dulu.', buka ? 'Membuka berarti menggeser mundur.' : 'Lewat Z kembali ke A.'],
        check: () => geser(buka ? ans : soal, k) === (buka ? soal : ans) });
    },
    rsa(r, lv) {
      const [p, q] = r.pick(lv === 2 ? RSA.slice(0, 5) : RSA), n = p * q, phi = (p - 1) * (q - 1), e = r.pick([3, 5, 7, 11, 13, 17].filter((x) => gcd(x, phi) === 1 && x < phi)), d = invers(e, phi), tanya = r.pick(['d', 'phi', 'c', 'c']), m = r.int(2, 12);
      const ans = tanya === 'd' ? d : tanya === 'phi' ? phi : pangkatMod(m, e, n);
      return SD.num(r, { stem: 'RSA dengan $p=' + p + '$, $q=' + q + '$, $e=' + e + '$. ' + (tanya === 'd' ? 'Kunci privat $d$ adalah ….' : tanya === 'phi' ? 'Nilai $\\varphi(n)$ adalah ….' : 'Sandi (ciphertext) dari pesan $m=' + m + '$ adalah ….'), ans,
        wrong: tanya === 'd' ? [[invers(e, n) || n - e, 'Inversnya dihitung modulo $\\varphi(n)$, bukan $n$.'], [phi - e, 'Itu bukan invers perkalian.'], [phi - d, 'Tandanya terbalik.'], [e, 'Itu kunci publik.']] : tanya === 'phi' ? [[n, 'Itu $n=pq$.'], [n - 1, 'Itu untuk $n$ prima.'], [(p - 1) + (q - 1), 'Keduanya dikalikan.'], [n - p - q, 'Rumusnya $(p-1)(q-1)$.']] : [[(m * e) % n, 'Pesan dipangkatkan $e$, bukan dikalikan.'], [pangkatMod(m, e, phi), 'Enkripsi memakai modulo $n$.'], [pangkatMod(e, m, n), 'Basis dan pangkatnya terbalik.'], [(ans + p) % n, 'Hitung ulang pangkatnya.']],
        okWhy: 'Benar.', intuition: 'RSA memakai $n=pq$ untuk publik. Kunci privat $d$ adalah invers $e$ modulo $\\varphi(n)=(p-1)(q-1)$, yang sulit dicari tanpa tahu $p$ dan $q$.',
        steps: ['$n=' + n + '$ dan $\\varphi(n)=' + phi + '$.', tanya === 'd' ? '$' + e + R`\cdot ` + d + R`\equiv1\pmod{` + phi + '}$.' : tanya === 'phi' ? '$(' + p + '-1)(' + q + '-1)=' + phi + '$.' : '$' + m + '^{' + e + R`}\bmod ` + n + '=' + ans + '$.'], hints: ['Hitung $n$ dan $\\varphi(n)$ dulu.', 'Kurangi sisa bertahap agar angkanya kecil.'],
        check: () => { if (tanya === 'phi') return deret(n - 1, 1).filter((x) => gcd(x, n) === 1).length; if (tanya === 'd') return (e * d) % phi === 1 ? d : 0; return Number(BigInt(m) ** BigInt(e) % BigInt(n)); } });
    },
  };

  // ---------- graf berarah, berbobot, dan matriksnya ----------
  const NAMA = [['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['K', 'L', 'M', 'N'], ['U', 'V', 'W', 'X']];
  const busur = (r, n, m) => r.shuffle(deret(n * n).map((k) => [Math.floor(k / n), k % n]).filter(([a, b]) => a !== b)).slice(0, m).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const matriks = (n, e, arah) => { const M = deret(n).map(() => deret(n).map(() => 0)); for (const [a, b] of e) { M[a][b] = 1; if (!arah) M[b][a] = 1; } return M; };
  const texM = (M) => R`\begin{pmatrix}` + M.map((b) => b.join('&')).join(R`\\`) + R`\end{pmatrix}`;
  const daftar = (h, e) => e.map(([a, b]) => '$(' + h[a] + ',' + h[b] + ')$').join(', ');
  const MG = {
    derajat(r, lv) {
      const h = r.pick(NAMA), e = busur(r, 4, r.int(lv === 1 ? 4 : 6, lv === 1 ? 6 : 9)), v = r.int(0, 3), masuk = r.chance(0.5), ans = e.filter((x) => x[masuk ? 1 : 0] === v).length, lain = e.filter((x) => x[masuk ? 0 : 1] === v).length;
      return SD.num(r, { stem: 'Graf **berarah** pada simpul $' + h.join(',') + '$ dengan busur ' + daftar(h, e) + '. Derajat **' + (masuk ? 'masuk' : 'keluar') + '** simpul $' + h[v] + '$ adalah ….', ans,
        wrong: [[lain, 'Arahnya tertukar.'], [ans + lain, 'Itu derajat total.'], [ans + 1, 'Ada busur yang terhitung berlebih.'], [e.length, 'Itu banyak seluruh busur.'], [3 - ans, 'Itu banyak simpul lain yang tidak terhubung lewat arah tersebut.'], [ans + 2, 'Ada busur yang terhitung dua kali.'], [4, 'Tanpa gelung, satu simpul paling banyak punya 3 busur searah.']],
        okWhy: 'Benar.', intuition: 'Busur $(a,b)$ keluar dari $a$ dan masuk ke $b$.', steps: ['Cari busur dengan $' + h[v] + '$ di posisi ' + (masuk ? 'kedua' : 'pertama') + '.', 'Banyaknya $' + ans + '$.'], hints: ['Perhatikan urutan pasangannya.', 'Masuk berarti simpulnya di belakang.'],
        check: () => { const M = matriks(4, e, true); return masuk ? M.reduce((s, b) => s + b[v], 0) : M[v].reduce((s, x) => s + x, 0); } });
    },
    ketetanggaan(r, lv) {
      const h = r.pick(NAMA), arah = lv > 1, e = arah ? busur(r, 4, r.int(4, 7)) : r.shuffle([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]).slice(0, r.int(3, 5)).sort((x, y) => x[0] - y[0] || x[1] - y[1]), M = matriks(4, e, arah);
      const ubah = (f) => { const B = M.map((b) => b.slice()); f(B); return B; };
      const calon = [M[0].map((_, j) => M.map((b) => b[j])), ubah((B) => { B[0][1] = 1 - B[0][1]; }), ubah((B) => { B[2][3] = 1 - B[2][3]; }), ubah((B) => { B[3][0] = 1 - B[3][0]; }), ubah((B) => { B[1][2] = 1 - B[1][2]; })].map(texM).filter((s) => s !== texM(M));
      return DK.tex(r, { stem: 'Graf ' + (arah ? '**berarah**' : 'tak berarah') + ' pada simpul $' + h.join(',') + '$ (urutan baris dan kolom sesuai itu) dengan ' + (arah ? 'busur ' : 'sisi ') + daftar(h, e) + '. Matriks ketetanggaannya adalah ….', ok: [texM(M), 'Benar.'], bad: [...new Set(calon)].slice(0, 4).map((s) => [s, 'Ada entri yang tidak sesuai daftar sisinya, atau baris dan kolomnya tertukar.']),
        intuition: 'Entri baris $i$ kolom $j$ bernilai $1$ bila ada sisi dari simpul $i$ ke simpul $j$.', steps: ['Isi $1$ untuk tiap ' + (arah ? 'busur, baris asal kolom tujuan.' : 'sisi, di dua posisi yang simetris.'), 'Sisanya $0$.'], hints: ['Periksa baris pertama dulu.', arah ? 'Matriksnya belum tentu simetris.' : 'Matriksnya simetris.'],
        check: () => M.every((b, i) => b.every((x, j) => x === Number(e.some(([a, c]) => (a === i && c === j) || (!arah && a === j && c === i))))) });
    },
    insidensi(r, lv) {
      const n = r.int(4, 9), m = r.int(n, Math.min(20, (n * (n - 1)) / 2)), tanya = r.pick(lv === 1 ? ['ukuran', 'jumlah'] : ['jumlah', 'kolom', 'nol']);
      const ans = tanya === 'ukuran' ? n * m : tanya === 'jumlah' ? 2 * m : tanya === 'kolom' ? n - 2 : n * m - 2 * m;
      const teks = { ukuran: 'banyak seluruh entrinya', jumlah: 'jumlah seluruh entrinya', kolom: 'banyak entri **nol** pada satu kolom', nol: 'banyak seluruh entri **nol**' }[tanya];
      return SD.num(r, { stem: 'Graf sederhana tak berarah punya $' + n + '$ simpul dan $' + m + '$ sisi. Pada matriks **insidensi**-nya (baris simpul, kolom sisi), ' + teks + ' adalah ….', ans,
        wrong: [[n * n, 'Itu ukuran matriks ketetanggaan.'], [m, 'Tiap kolom punya dua angka 1.'], [2 * n, 'Yang dihitung berdasarkan sisi, bukan simpul.'], [tanya === 'jumlah' ? n * m : 2 * m, 'Periksa lagi yang ditanyakan.'], [ans + n, 'Hitung ulang.']],
        okWhy: 'Benar.', intuition: 'Matriks insidensi berukuran simpul × sisi, dan tiap kolom punya tepat dua angka $1$ (kedua ujung sisi).', steps: ['Ukurannya $' + n + R`\times ` + m + '$.', 'Angka $1$ ada $2\\cdot ' + m + '=' + 2 * m + '$.', 'Jawabannya $' + ans + '$.'], hints: ['Berapa ujung yang dimiliki satu sisi?', 'Nol = seluruh entri dikurangi satu.'],
        check: () => { const semua = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) semua.push([a, b]); const B = deret(n).map((v) => semua.slice(0, m).map(([a, b]) => Number(v === a || v === b))); const isi = B.flat(); return tanya === 'ukuran' ? isi.length : tanya === 'jumlah' ? isi.reduce((x, y) => x + y, 0) : tanya === 'kolom' ? B.filter((b) => b[0] === 0).length : isi.filter((x) => !x).length; } });
    },
    jalan2(r, lv) {
      const h = r.pick(NAMA), e = busur(r, 4, r.int(6, 9)), M = matriks(4, e, true), pasangan = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) pasangan.push([i, j, deret(4).reduce((s, k) => s + M[i][k] * M[k][j], 0)]);
      const [i, j, ans] = r.chance(0.7) ? r.pick(pasangan.filter((x) => x[2] > 0)) : r.pick(pasangan);
      return SD.num(r, { stem: 'Matriks ketetanggaan graf berarah pada $' + h.join(',') + '$: $A=' + texM(M) + '$. Banyak jalan dengan panjang $2$ dari $' + h[i] + '$ ke $' + h[j] + '$ adalah ….', ans,
        wrong: [[M[i][j], 'Itu jalan sepanjang 1.'], [ans + 1, 'Ada jalur yang tidak benar-benar ada.'], [ans + 2, 'Kalikan baris asal dengan kolom tujuan.'], [M[i].reduce((a, b) => a + b, 0), 'Itu derajat keluar simpul asal.'], [ans + 3, 'Paling banyak ada dua simpul tengah yang mungkin.'], [4, 'Tidak semua simpul bisa menjadi simpul tengah.']],
        okWhy: 'Benar.', intuition: 'Entri $(i,j)$ dari $A^2$ menghitung semua simpul tengah yang bisa dilewati.', steps: ['Baris $' + h[i] + '$: $' + M[i].join(',') + '$.', 'Kolom $' + h[j] + '$: $' + M.map((b) => b[j]).join(',') + '$.', 'Hasil kali titiknya $' + ans + '$.'], hints: ['Hitung entri matriks $A^2$.', 'Cari simpul tengah yang mungkin.'],
        check: () => { let c = 0; for (const [a, b] of e) for (const [x, y] of e) if (a === i && b === x && y === j) c++; return c; } });
    },
  };

  // ---------- lintasan terpendek dan pohon ----------
  const LIMA = [['A', 'B', 'C', 'D', 'E'], ['P', 'Q', 'R', 'S', 'T']];
  const grafBobot = (r, lv) => {
    const dasar = [[0, 1], [1, 2], [2, 3], [3, 4]], lain = r.shuffle([[0, 2], [0, 3], [1, 3], [1, 4], [2, 4]]).slice(0, lv === 1 ? 2 : lv === 2 ? 3 : 4);
    const e = dasar.concat(lain).map(([a, b]) => [a, b, r.int(1, lv === 1 ? 9 : 14)]);
    return e.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  };
  const dijkstra = (n, e, s) => { const d = deret(n).map(() => Infinity), sudah = new Set(); d[s] = 0; while (sudah.size < n) { const u = deret(n).filter((i) => !sudah.has(i)).sort((a, b) => d[a] - d[b])[0]; sudah.add(u); for (const [a, b, w] of e) { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && d[u] + w < d[v]) d[v] = d[u] + w; } } return d; };
  const kruskal = (n, e) => { const induk = deret(n), cari = (x) => (induk[x] === x ? x : (induk[x] = cari(induk[x]))), pilih = []; for (const s of e.slice().sort((a, b) => a[2] - b[2])) { const a = cari(s[0]), b = cari(s[1]); if (a !== b) { induk[a] = b; pilih.push(s); } } return pilih; };
  const sisi = (h, e) => e.map(([a, b, w]) => '$' + h[a] + h[b] + '=' + w + '$').join(', ');
  const total = (e) => e.reduce((s, x) => s + x[2], 0);
  const LT = {
    pendek(r, lv) {
      const h = r.pick(LIMA), e = grafBobot(r, lv), s = 0, tj = r.pick([3, 4]), d = dijkstra(5, e, s), ans = d[tj], langsung = e.find(([a, b]) => a === s && b === tj);
      return SD.num(r, { stem: 'Graf berbobot tak berarah dengan sisi ' + sisi(h, e) + '. Panjang **lintasan terpendek** dari $' + h[s] + '$ ke $' + h[tj] + '$ adalah ….', ans, plot: DK.graf(h, e.map(([a, b]) => [a, b]), 'Bobot tiap sisi ada di soal'),
        wrong: [[total(e.slice(0, 1)) + e.filter((x) => x[1] === x[0] + 1 && x[0] > 0 && x[0] < tj).reduce((a, x) => a + x[2], 0), 'Itu jalur menyusuri simpul berurutan, belum tentu terpendek.'], [langsung ? langsung[2] : ans + 3, 'Sisi langsung belum tentu yang terpendek.'], [ans + 1, 'Ada jalur yang lebih pendek satu.'], [ans - 1, 'Tidak ada jalur sependek itu.'], [ans + 2, 'Periksa jalur lain.']],
        okWhy: 'Benar.', intuition: 'Dijkstra: selalu lanjutkan dari simpul terdekat yang belum dikunci, lalu perbarui jarak tetangganya.', steps: ['Jarak awal $' + h[0] + '=0$.', 'Jarak terpendek dari $' + h[0] + '$: ' + h.map((x, i) => '$' + x + '=' + d[i] + '$').join(', ') + '.', 'Ke $' + h[tj] + '$: $' + ans + '$.'], hints: ['Mulai dari simpul asal.', 'Bandingkan semua jalur yang masuk akal.'],
        check: () => { let best = Infinity; const jalan = (u, lihat, jarak) => { if (u === tj) { best = Math.min(best, jarak); return; } for (const [a, b, w] of e) { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && !lihat.has(v)) jalan(v, new Set(lihat).add(v), jarak + w); } }; jalan(s, new Set([s]), 0); return best; } });
    },
    rentang(r, lv) {
      const h = r.pick(LIMA), e = grafBobot(r, lv), m = kruskal(5, e), ans = total(m), murah = total(e.slice().sort((a, b) => a[2] - b[2]).slice(0, 4));
      return SD.num(r, { stem: 'Graf berbobot dengan sisi ' + sisi(h, e) + '. Total bobot **pohon rentang minimum** (minimum spanning tree) adalah ….', ans, plot: DK.graf(h, e.map(([a, b]) => [a, b]), 'Bobot tiap sisi ada di soal'),
        wrong: [[murah, 'Empat sisi termurah membentuk siklus, jadi tidak boleh semuanya dipakai.'], [total(e.slice(0, 4)), 'Pilih sisi dari yang paling murah.'], [total(e), 'Pohon rentang tidak memakai semua sisi.'], [ans + 1, 'Ada pilihan yang lebih murah.'], [ans - 1, 'Tidak ada pohon rentang semurah itu.'], [ans + 3, 'Periksa urutan sisinya.']],
        okWhy: 'Benar.', intuition: 'Kruskal: ambil sisi termurah satu per satu, lewati yang membentuk siklus, sampai semua simpul tersambung.', steps: ['Sisi terpilih: ' + sisi(h, m) + '.', 'Totalnya $' + ans + '$.'], hints: ['Urutkan sisi dari yang termurah.', 'Butuh tepat 4 sisi.'],
        check: () => { let best = Infinity; for (let mask = 0; mask < 1 << e.length; mask++) { const p = e.filter((_, i) => (mask >> i) & 1); if (p.length === 4 && dijkstra(5, p, 0).every(Number.isFinite)) best = Math.min(best, total(p)); } return best; } });
    },
    akar(r, lv) {
      const n = r.int(lv === 1 ? 6 : 8, lv === 1 ? 8 : 11), induk = [null, ...deret(n - 1, 1).map((i) => r.int(Math.max(0, i - 3), i - 1))];
      const dalam = (i) => (i ? 1 + dalam(induk[i]) : 0), tinggi = Math.max(...deret(n).map(dalam)), daun = deret(n).filter((i) => !induk.includes(i)).length, v = r.int(1, n - 1), anak = induk.filter((x) => x === induk[v]).length - 1;
      const tanya = r.pick(['tinggi', 'daun', 'dalam', 'saudara', 'internal']), ans = { tinggi, daun, dalam: dalam(v), saudara: anak, internal: n - daun }[tanya];
      const q = { tinggi: '**tinggi** pohon', daun: 'banyak **daun**', dalam: '**kedalaman** (level) simpul $' + v + '$', saudara: 'banyak **saudara** simpul $' + v + '$', internal: 'banyak **simpul dalam** (punya anak)' }[tanya];
      return SD.num(r, { stem: 'Pohon berakar di simpul $0$. Daftar induk → anak: ' + deret(n - 1, 1).map((i) => '$' + induk[i] + R`\to ` + i + '$').join(', ') + '. Maka ' + q + ' adalah ….', ans,
        wrong: [[ans + 1, 'Periksa apakah akar ikut terhitung.'], [ans - 1, 'Ada satu yang terlewat.'], [{ tinggi: daun, daun: n - daun, dalam: tinggi, saudara: anak + 1, internal: daun }[tanya], 'Itu ukuran yang berbeda.'], [n - 1, 'Itu banyak sisinya.']],
        okWhy: 'Benar.', intuition: 'Kedalaman dihitung sebagai banyak sisi dari akar. Daun tidak punya anak. Saudara berbagi induk yang sama.', steps: ['Gambar pohonnya dari simpul $0$.', 'Hasilnya $' + ans + '$.'], hints: ['Mulai dari akar, turun per tingkat.', 'Daun tidak pernah muncul di sisi kiri panah.'],
        check: () => { const level = [0], antre = [0], anakDari = (u) => deret(n).filter((i) => induk[i] === u); while (antre.length) { const u = antre.shift(); for (const c of anakDari(u)) { level[c] = level[u] + 1; antre.push(c); } } const nd = deret(n).filter((i) => !anakDari(i).length).length; return { tinggi: Math.max(...level), daun: nd, dalam: level[v], saudara: anakDari(induk[v]).filter((i) => i !== v).length, internal: n - nd }[tanya]; } });
    },
    buang(r, lv) {
      const n = r.int(6, lv === 1 ? 10 : 30), m = r.int(n, Math.min((n * (n - 1)) / 2, n * 3)), tanya = r.pick(['buang', 'sisi', 'mary']);
      if (tanya === 'mary') {
        const k = r.int(2, 5), i = r.int(3, 20), daun = r.chance(0.5), ans = daun ? (k - 1) * i + 1 : k * i + 1;
        return SD.num(r, { stem: 'Pohon $' + k + '$-ary **penuh** (tiap simpul dalam punya tepat $' + k + '$ anak) memiliki $' + i + '$ simpul dalam. Banyak ' + (daun ? 'daun' : 'seluruh simpul') + ' adalah ….', ans,
          wrong: [[k * i, 'Akar atau simpul dalamnya belum dihitung dengan benar.'], [daun ? k * i + 1 : (k - 1) * i + 1, daun ? 'Itu seluruh simpul.' : 'Itu banyak daun.'], [k ** 3, 'Pohonnya tidak harus seimbang.'], [ans + 1, 'Kelebihan satu.']],
          okWhy: 'Benar.', intuition: 'Setiap simpul selain akar adalah anak dari satu simpul dalam, jadi total simpul $=ki+1$.', steps: ['Total simpul $=' + k + R`\cdot ` + i + '+1=' + (k * i + 1) + '$.', daun ? 'Daun $=' + (k * i + 1) + '-' + i + '=' + ans + '$.' : 'Itulah jawabannya.'], hints: ['Hitung anak-anaknya.', 'Jangan lupa akar.'],
          check: () => { let simpul = 1, d = 1; for (let s = 0; s < i; s++) { simpul += k; d += k - 1; } return daun ? d : simpul; } });
      }
      const ans = tanya === 'buang' ? m - n + 1 : n - 1;
      return SD.num(r, { stem: 'Graf terhubung punya $' + n + '$ simpul dan $' + m + '$ sisi. ' + (tanya === 'buang' ? 'Banyak sisi yang harus **dibuang** agar menjadi pohon rentang adalah ….' : 'Banyak sisi pada tiap **pohon rentang**-nya adalah ….'), ans,
        wrong: [[m - n, 'Pohon dengan $n$ simpul punya $n-1$ sisi.'], [tanya === 'buang' ? n - 1 : m - n + 1, tanya === 'buang' ? 'Itu banyak sisi yang tersisa.' : 'Itu banyak sisi yang dibuang.'], [n, 'Dengan n sisi pasti ada siklus.'], [m - 1, 'Terlalu banyak.']],
        okWhy: 'Benar.', intuition: 'Pohon rentang menyambung semua simpul tanpa siklus, dan itu tepat butuh $n-1$ sisi.', steps: ['Pohon rentang punya $' + n + '-1=' + (n - 1) + '$ sisi.', tanya === 'buang' ? 'Dibuang $' + m + '-' + (n - 1) + '=' + ans + '$.' : 'Tidak bergantung pada banyak sisi awalnya.'], hints: ['Berapa sisi sebuah pohon?', 'Semua simpul tetap dipakai.'],
        check: () => { let tersambung = 0; for (let v = 1; v < n; v++) tersambung++; return tanya === 'buang' ? m - tersambung : tersambung; } });
    },
  };

  DK.topik({ id: 'dk-fpb', grp: 'C', title: 'Keterbagian, prima, dan FPB', blurb: 'Algoritma pembagian, bilangan prima, Euclidean, dan identitas Bézout', jenis: FP, level: [['sisa', 'prima', 'faktor', 'fpb'], ['sisa', 'faktor', 'fpb', 'langkah', 'bezout', 'prima'], ['fpb', 'langkah', 'bezout', 'faktor']] });
  DK.topik({ id: 'dk-kripto', grp: 'C', title: 'Kriptografi dasar', blurb: 'Invers modulo, Teorema Sisa Tiongkok, Caesar cipher, dan RSA', jenis: KR, level: [['invers', 'caesar', 'sisaCina'], ['invers', 'caesar', 'sisaCina', 'rsa'], ['invers', 'sisaCina', 'rsa', 'caesar']] });
  DK.topik({ id: 'dk-matriksgraf', grp: 'C', title: 'Graf berarah dan matriksnya', blurb: 'Derajat masuk dan keluar, matriks ketetanggaan, dan matriks insidensi', jenis: MG, level: [['derajat', 'ketetanggaan', 'insidensi'], ['derajat', 'ketetanggaan', 'insidensi', 'jalan2'], ['ketetanggaan', 'jalan2', 'insidensi', 'derajat']] });
  DK.topik({ id: 'dk-lintasan', grp: 'C', title: 'Lintasan terpendek dan pohon rentang', blurb: 'Dijkstra, Kruskal, pohon berakar, dan pohon m-ary', jenis: LT, level: [['pendek', 'rentang', 'akar', 'buang'], ['pendek', 'rentang', 'akar', 'buang'], ['pendek', 'rentang', 'akar']] });

  // ---------- materi ----------
  SD.materi('dk-fpb', {
    intuisi: R`**Teori bilangan** mempelajari bilangan bulat dan siapa membagi siapa. Bilangan **prima** adalah bahan dasarnya. Untuk mencari FPB tidak perlu memfaktorkan: **algoritma Euclidean** cukup mengganti pasangan $(a,b)$ dengan $(b,\text{sisa})$ sampai sisanya nol.`,
    konteks: R`Menyederhanakan pecahan, fungsi hash, jadwal berulang, dan fondasi kriptografi.`,
    rumus: [
      [R`a=bq+r,\quad 0\le r<b`, R`Sisa tidak pernah negatif.`, 'Algoritma pembagian'],
      [R`\gcd(a,b)=\gcd(b,\ a\bmod b)`, R`Angkanya mengecil cepat.`, 'Euclidean'],
      [R`ax+by=\gcd(a,b)`, R`Selalu ada bilangan bulat $x,y$.`, 'Identitas Bézout'],
      [R`\gcd(a,b)\cdot\operatorname{lcm}(a,b)=ab`, R`Hubungan FPB dan KPK untuk bilangan positif.`, 'FPB dan KPK'],
    ],
    contoh: [
      { judul: 'Euclidean', soal: R`Cari FPB$(252,105)$.`, grafik: SD.fig(tb(['a', 'b', 'sisa'], [[252, 105, 42], [105, 42, 21], [42, 21, 0]], 'Tiap baris memakai pembagi dan sisa sebelumnya'), R`Sisa tak nol terakhir adalah 21.`),
        langkah: [[R`252=105\cdot2+42`, 'Bagi yang besar.'], [R`105=42\cdot2+21`, 'Geser pasangannya.'], [R`42=21\cdot2+0`, 'Sisa nol, berhenti.']], hasil: R`FPB $=21$`, cek: () => gcd(252, 105) === 21 },
      { judul: 'Bézout', soal: R`Tulis $21$ sebagai $252x+105y$.`, grafik: SD.fig(tb(['x', 'y', '252x+105y'], [[1, -2, 42], [-2, 5, 21]], 'Euclid dijalankan mundur'), R`Baris kedua yang dicari.`),
        langkah: [[R`21=105-2\cdot42`, 'Dari baris kedua.'], [R`42=252-2\cdot105`, 'Dari baris pertama.'], [R`21=5\cdot105-2\cdot252`, 'Substitusikan.']], hasil: R`$x=-2,\ y=5$`, cek: () => 252 * -2 + 105 * 5 === 21 },
    ],
    jebakan: [[R`$1$ adalah bilangan prima.`, R`Prima punya tepat dua pembagi; $1$ hanya satu.`], [R`$-7\bmod 3=-1$.`, R`Sisa pada algoritma pembagian tidak negatif: $2$.`], [R`Semua bilangan ganjil itu prima.`, R`$91=7\cdot13$.`]],
    pra: ['smp7-bilangan', 'dk-bukti'], lanjut: ['dk-modulo', 'dk-kripto'],
  });
  SD.materi('dk-kripto', {
    intuisi: R`**Kriptografi** mengacak pesan dengan aritmetika jam. Sandi Caesar cuma menggeser huruf, mudah ditebak. **RSA** memakai fakta bahwa mengalikan dua prima itu mudah, tetapi memfaktorkan hasilnya sangat sulit, sehingga kunci enkripsi boleh diumumkan.`,
    konteks: R`HTTPS, tanda tangan digital, SSH, dan penyimpanan rahasia.`,
    rumus: [
      [R`a\,a^{-1}\equiv1\pmod m`, R`Ada hanya bila $\gcd(a,m)=1$.`, 'Invers modulo'],
      [R`c=(p+k)\bmod 26`, R`Membukanya dengan mengurangi $k$.`, 'Caesar cipher'],
      [R`c=m^{e}\bmod n,\quad m=c^{d}\bmod n`, R`$e$ publik, $d$ rahasia.`, 'RSA'],
      [R`ed\equiv1\pmod{(p-1)(q-1)}`, R`Cara mendapatkan kunci privat.`, 'Kunci RSA'],
    ],
    contoh: [
      { judul: 'Sisa Tiongkok', soal: R`Cari $x$ dengan $x\equiv2\pmod3$ dan $x\equiv3\pmod5$.`, grafik: SD.fig(tb(['x = 2+3k', '2', '5', '8', '11', '14'], [['x mod 5', 2, 0, 3, 1, 4]], 'Daftar calon'), R`Yang bersisa 3 adalah 8.`),
        langkah: [[R`x=2+3k`, 'Syarat pertama.'], [R`2+3k\equiv3\pmod5`, 'Masukkan ke syarat kedua.'], [R`k=2,\ x=8`, 'Periksa.']], hasil: R`$x\equiv8\pmod{15}$`, cek: () => 8 % 3 === 2 && 8 % 5 === 3 },
      { judul: 'RSA kecil', soal: R`$p=3$, $q=11$, $e=3$. Enkripsi $m=4$.`, grafik: SD.fig(tb(['besaran', 'nilai'], [['n', 33], ['φ(n)', 20], ['d', 7], ['sandi', 31]], 'Satu putaran RSA'), R`Membuka 31 dengan d = 7 mengembalikan 4.`),
        langkah: [[R`n=33,\ \varphi=20`, 'Dari p dan q.'], [R`3\cdot7\equiv1\pmod{20}`, 'd = 7.'], [R`4^3\bmod33=31`, 'Enkripsi.']], hasil: R`$c=31$`, cek: () => pangkatMod(4, 3, 33) === 31 && pangkatMod(31, 7, 33) === 4 },
    ],
    jebakan: [[R`Setiap bilangan punya invers modulo $m$.`, R`Hanya yang saling prima dengan $m$.`], [R`$d$ dihitung modulo $n$.`, R`Modulonya $\varphi(n)$.`], [R`Sandi Caesar aman untuk data penting.`, R`Hanya ada 25 kunci, mudah dicoba semua.`]],
    pra: ['dk-modulo', 'dk-fpb'], lanjut: ['dk-kombinatorika'],
  });
  SD.materi('dk-matriksgraf', {
    intuisi: R`Pada **graf berarah** tiap sisi punya arah, seperti jalan satu arah; pada **graf berbobot** tiap sisi punya angka, seperti jarak. Komputer menyimpannya sebagai matriks: **ketetanggaan** (simpul × simpul) atau **insidensi** (simpul × sisi).`,
    konteks: R`Peta jalan, jaringan pertemanan, tautan antar halaman web, dan struktur data graf.`,
    rumus: [
      [R`\sum\deg^-(v)=\sum\deg^+(v)=|E|`, R`Tiap busur punya satu asal dan satu tujuan.`, 'Jabat tangan berarah'],
      [R`A_{ij}=1\iff (v_i,v_j)\in E`, R`Simetris bila grafnya tak berarah.`, 'Matriks ketetanggaan'],
      [R`(A^k)_{ij}`, R`Banyak jalan sepanjang $k$ dari $v_i$ ke $v_j$.`, 'Pangkat matriks'],
      [R`\text{tiap kolom insidensi berjumlah }2`, R`Untuk graf tak berarah tanpa gelung.`, 'Matriks insidensi'],
    ],
    contoh: [
      { judul: 'Ketetanggaan', soal: R`Busur $(A,B),(B,C),(C,A),(A,C)$. Susun matriksnya.`, grafik: SD.fig(tb(['', 'A', 'B', 'C'], [['A', 0, 1, 1], ['B', 0, 0, 1], ['C', 1, 0, 0]], 'Baris asal, kolom tujuan'), R`Jumlah baris = derajat keluar.`),
        langkah: [[R`A\to B,C`, 'Baris A.'], [R`B\to C`, 'Baris B.'], [R`C\to A`, 'Baris C.']], hasil: R`$\deg^+(A)=2$`, cek: () => matriks(3, [[0, 1], [1, 2], [2, 0], [0, 2]], true)[0].join() === '0,1,1' },
      { judul: 'Insidensi', soal: R`Segitiga dengan sisi $AB, BC, CA$.`, grafik: SD.fig(tb(['', 'AB', 'BC', 'CA'], [['A', 1, 0, 1], ['B', 1, 1, 0], ['C', 0, 1, 1]], 'Baris simpul, kolom sisi'), R`Tiap kolom punya dua angka 1.`),
        langkah: [[R`3\times3`, 'Tiga simpul, tiga sisi.'], [R`\text{kolom}=2`, 'Dua ujung per sisi.'], [R`\text{baris}=\deg`, 'Jumlah baris adalah derajat.']], hasil: R`Jumlah entri $6$.`, cek: () => [1, 0, 1, 1, 1, 0, 0, 1, 1].reduce((a, b) => a + b, 0) === 6 },
    ],
    jebakan: [[R`Matriks ketetanggaan selalu simetris.`, R`Hanya untuk graf tak berarah.`], [R`Matriks insidensi berukuran simpul × simpul.`, R`Ukurannya simpul × sisi.`], [R`$(A^2)_{ij}$ adalah kuadrat entri $A_{ij}$.`, R`Itu hasil kali matriks, baris dengan kolom.`]],
    pra: ['dk-graf', 'sma11-matriks'], lanjut: ['dk-lintasan'],
  });
  SD.materi('dk-lintasan', {
    intuisi: R`Di graf berbobot ada dua pertanyaan berbeda. **Lintasan terpendek**: rute paling murah antara dua simpul (Dijkstra). **Pohon rentang minimum**: kumpulan sisi paling murah yang menyambung **semua** simpul (Kruskal atau Prim).`,
    konteks: R`Navigasi peta, perutean jaringan, pemasangan kabel, dan struktur folder sebagai pohon berakar.`,
    rumus: [
      [R`d(v)=\min\big(d(v),\ d(u)+w(u,v)\big)`, R`Langkah pembaruan Dijkstra; bobot tidak boleh negatif.`, 'Relaksasi'],
      [R`|E_T|=n-1`, R`Semua pohon dengan $n$ simpul.`, 'Sisi pohon'],
      [R`n=ki+1`, R`Pohon $k$-ary penuh dengan $i$ simpul dalam.`, 'Pohon m-ary'],
      [R`\ell\le k^{h}`, R`Daun paling banyak pada pohon $k$-ary setinggi $h$.`, 'Batas daun'],
    ],
    contoh: [
      { judul: 'Dijkstra', soal: R`$AB=4$, $AC=1$, $CB=2$, $BD=5$. Jarak terpendek $A$ ke $D$?`, grafik: SD.fig(tb(['langkah', 'A', 'B', 'C', 'D'], [['awal', 0, '∞', '∞', '∞'], ['dari A', 0, 4, 1, '∞'], ['dari C', 0, 3, 1, '∞'], ['dari B', 0, 3, 1, 8]], 'Jarak diperbarui bertahap'), R`Lewat C lebih murah.`),
        langkah: [[R`C=1`, 'Terdekat dikunci.'], [R`B=\min(4,1+2)=3`, 'Perbarui lewat C.'], [R`D=3+5=8`, 'Lewat B.']], hasil: R`$8$`, cek: () => dijkstra(4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 5]], 0)[3] === 8 },
      { judul: 'Kruskal', soal: R`Sisi $AB=4$, $AC=1$, $CB=2$, $BD=5$. Cari pohon rentang minimum.`, grafik: SD.fig(tb(['sisi', 'AC', 'CB', 'AB', 'BD'], [['bobot', 1, 2, 4, 5], ['dipakai', 'ya', 'ya', 'tidak', 'ya']], 'Urut dari termurah'), R`AB membentuk siklus.`),
        langkah: [[R`AC=1,\ CB=2`, 'Ambil yang termurah.'], [R`AB=4`, 'Lewati: membentuk siklus.'], [R`BD=5`, 'Semua tersambung.']], hasil: R`Total $8$.`, cek: () => total(kruskal(4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 5]])) === 8 },
    ],
    jebakan: [[R`Pohon rentang minimum selalu memuat lintasan terpendek.`, R`Tujuannya berbeda, hasilnya bisa tidak sama.`], [R`Dijkstra boleh untuk bobot negatif.`, R`Tidak; pakai Bellman–Ford.`], [R`Ambil $n-1$ sisi termurah pasti jadi pohon.`, R`Yang membentuk siklus harus dilewati.`]],
    pra: ['dk-matriksgraf', 'dk-pohon'], lanjut: ['dk-kompleksitas'],
  });
})();
