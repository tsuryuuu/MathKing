/* dk_struktur.js: aritmetika modulo, graf, pohon & induksi. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, DK = KC.DK, R = String.raw, tb = SM.tb;
  const deret = (n, a = 1) => Array.from({ length: n }, (_, i) => a + i);
  const mod = (a, m) => ((a % m) + m) % m;
  const fpb = (a, b) => (b ? fpb(b, a % b) : Math.abs(a));
  const pangkatMod = (a, k, m) => { let h = 1; for (let i = 0; i < k; i++) h = (h * a) % m; return h; };
  const paren = (v) => (v < 0 ? '(' + v + ')' : String(v));

  // ======================================================= dk-modulo
  const MO = {
    sisa(r, lv) {
      const m = r.int(3, lv === 1 ? 9 : 17), a = lv === 1 ? r.int(20, 99) : -r.int(10, 200), q = Math.floor(a / m), ans = mod(a, m);
      return SD.num(r, { stem: 'Nilai $' + a + R` \bmod ` + m + '$ adalah ….', ans,
        wrong: [[m - ans, 'Itu jarak ke kelipatan berikutnya, bukan sisanya.'], [Math.abs(a) % m, a < 0 ? 'Untuk bilangan negatif, sisa tetap harus tidak negatif.' : 'Periksa lagi pengurangannya.'], [Math.abs(q), 'Itu hasil baginya, bukan sisanya.'], [ans + 1, 'Kelebihan satu.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar. $' + a + '=' + m + R`\cdot` + paren(q) + '+' + ans + '$.', intuition: 'Modulo adalah sisa pembagian, seperti jarum jam yang kembali ke awal. Sisanya selalu antara $0$ dan $m-1$.',
        steps: ['Cari kelipatan $' + m + '$ terbesar yang tidak melebihi $' + a + '$: yaitu $' + m + R`\cdot` + paren(q) + '=' + m * q + '$.', 'Sisa $=' + a + '-' + paren(m * q) + '=' + ans + '$.'],
        hints: ['Sisa tidak pernah negatif.', 'Sisa selalu kurang dari $m$.'], check: () => { let x = a; while (x < 0) x += m; while (x >= m) x -= m; return x; } });
    },
    kongruen(r, lv) {
      const m = r.int(4, lv === 1 ? 9 : 15), a = r.int(1, m - 1), ok = a + m * r.int(2, 9) * (lv > 1 && r.chance(0.5) ? -1 : 1), bad = [];
      for (let i = 0; bad.length < 4 && i < 60; i++) { const v = ok + r.nz(-2 * m, 2 * m); if (mod(v, m) !== a && !bad.includes(v)) bad.push(v); }
      return DK.tex(r, { stem: 'Bilangan yang **kongruen** dengan $' + a + R` \pmod{` + m + '}$ adalah ….', ok: [String(ok), 'Benar. Selisihnya dengan $' + a + '$ habis dibagi $' + m + '$.'],
        bad: bad.map((v) => [String(v), 'Sisanya $' + mod(v, m) + '$, bukan $' + a + '$.']),
        intuition: '$a$ kongruen $b$ modulo $m$ berarti keduanya menyisakan angka yang sama, atau selisihnya kelipatan $m$.',
        steps: ['Cek selisih: $' + ok + '-' + a + '=' + (ok - a) + '$.', '$' + (ok - a) + '=' + m + R`\cdot` + paren((ok - a) / m) + '$, habis dibagi $' + m + '$.', 'Jadi $' + ok + R`\equiv ` + a + R` \pmod{` + m + '}$.'],
        hints: ['Kurangi dengan $' + a + '$, lalu cek habis dibagi.', 'Atau cari sisanya.'], check: () => (ok - a) % m === 0 && bad.every((v) => (v - a) % m !== 0) });
    },
    operasi(r, lv) {
      const m = r.int(5, lv === 1 ? 9 : 19), a = r.int(10, lv === 1 ? 40 : 200), b = r.int(10, lv === 1 ? 40 : 200), c = r.int(1, 50), kali = lv > 1, ans = mod(kali ? a * b + c : a + b + c, m);
      const e = a + (kali ? R`\cdot ` : '+') + b + '+' + c, ra = a % m, rb = b % m, rc = c % m, tengah = kali ? ra * rb + rc : ra + rb + rc;
      return SD.num(r, { stem: 'Nilai $(' + e + R`)\bmod ` + m + '$ adalah ….', ans,
        wrong: [[mod(ans + 1, m), 'Kelebihan satu.'], [mod(ans - 1, m), 'Kurang satu.'], [tengah, 'Hasil akhirnya masih harus di-mod lagi.'], [m - ans, 'Itu jarak ke kelipatan berikutnya.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Boleh mengecilkan dulu tiap bilangan menjadi sisanya, hasil akhirnya tetap sama. Angkanya jadi ringan.',
        steps: ['Sisa masing-masing: $' + a + R`\equiv ` + ra + '$, $' + b + R`\equiv ` + rb + '$, $' + c + R`\equiv ` + rc + R` \pmod{` + m + '}$.', 'Hitung dengan sisanya: $' + ra + (kali ? R`\cdot ` : '+') + rb + '+' + rc + '=' + tengah + '$.', 'Ambil sisanya lagi: $' + tengah + R`\bmod ` + m + '=' + ans + '$.'],
        hints: ['Kecilkan tiap bilangan dulu.', 'Mod lagi di akhir.'], check: () => (kali ? a * b + c : a + b + c) % m });
    },
    pangkat(r, lv) {
      const m = r.pick([5, 7, 9, 11, 13]), a = r.int(2, m - 2), k = r.int(lv === 3 ? 50 : 8, lv === 3 ? 300 : 40);
      if (fpb(a, m) !== 1) return MO.pangkat(r, lv);
      let p = 1, x = a; while (x !== 1) { x = (x * a) % m; p++; }
      const sisa = k % p, ans = pangkatMod(a, sisa, m);
      return SD.num(r, { stem: 'Sisa pembagian $' + a + '^{' + k + '}$ oleh $' + m + '$ adalah ….', ans,
        wrong: [[pangkatMod(a, sisa + 1, m), 'Pangkat sisanya bergeser satu.'], [sisa, 'Itu sisa pangkatnya, belum dipangkatkan.'], [(a * k) % m, 'Pangkat bukan perkalian.'], [mod(m - ans, m), 'Tandanya terbalik.'], [p, 'Itu panjang siklusnya.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar. Siklusnya ' + p + ', sehingga cukup melihat pangkat ' + sisa + '.', intuition: 'Sisa dari pangkat berulang dalam siklus. Temukan panjang siklusnya, lalu pangkat yang besar bisa dibuang.',
        steps: ['Cari pangkat terkecil yang bersisa $1$: $' + a + '^{' + p + R`}\equiv 1 \pmod{` + m + '}$.', '$' + k + '=' + p + R`\cdot ` + Math.floor(k / p) + '+' + sisa + '$.', '$' + a + '^{' + k + R`}\equiv ` + a + '^{' + sisa + R`}\equiv ` + ans + R` \pmod{` + m + '}$.'],
        hints: ['Hitung sisa $a^1, a^2, a^3,\\dots$ sampai berulang.', 'Bagi pangkat dengan panjang siklus.'], check: () => pangkatMod(a, k, m) });
    },
    linear(r, lv) {
      const m = r.pick([7, 9, 11, 13, 17, 19, 23]), a = r.int(2, m - 2), x = r.int(1, m - 1);
      if (fpb(a, m) !== 1) return MO.linear(r, lv);
      const b = (a * x) % m, inv = deret(m - 1).find((i) => (a * i) % m === 1);
      return SD.num(r, { stem: 'Solusi terkecil tak negatif dari $' + a + 'x\\equiv ' + b + R` \pmod{` + m + '}$ adalah $x=$ ….', ans: x,
        wrong: [[inv, 'Itu invers dari ' + a + ', masih harus dikalikan ' + b + '.'], [mod(b - a, m), 'Persamaannya perkalian, bukan penjumlahan.'], [m - x, 'Itu solusi untuk ruas kanan yang dinegatifkan.'], [mod(x + 1, m), 'Coba substitusikan: tidak menghasilkan ' + b + '.']].filter((w) => w[0] !== x),
        okWhy: 'Benar. $' + a + R`\cdot ` + x + '=' + a * x + R`\equiv ` + b + '$.', intuition: 'Di dunia modulo tidak ada pembagian biasa. Gantinya, kalikan dengan **invers**: bilangan yang membuat koefisien menjadi $1$.',
        steps: ['Cari invers $' + a + '$: $' + a + R`\cdot ` + inv + R`\equiv 1 \pmod{` + m + '}$.', 'Kalikan kedua ruas: $x\\equiv ' + inv + R`\cdot ` + b + R` \pmod{` + m + '}$.', '$x\\equiv ' + x + '$.'],
        hints: ['Cari bilangan yang dikali ' + a + ' bersisa 1.', 'Periksa jawaban dengan substitusi.'], check: () => deret(m, 0).find((i) => (a * i - b) % m === 0) });
    },
    solusi(r) {
      const g = r.pick([2, 3, 4, 5]), m1 = r.pick([3, 5, 7].filter((v) => v !== g)), a1 = r.int(1, m1 - 1), m = g * m1, a = g * a1, ada = r.chance(0.75), b = ada ? g * r.int(1, m1 - 1) : g * r.int(1, m1 - 1) + 1;
      if (fpb(a, m) !== g) return MO.solusi(r);
      const ans = ada ? g : 0;
      return SD.num(r, { stem: 'Berapa banyak solusi $x$ dengan $0\\le x<' + m + '$ untuk $' + a + 'x\\equiv ' + b + R` \pmod{` + m + '}$?', ans,
        wrong: [[1, 'Satu solusi hanya pasti bila FPB koefisien dan modulus sama dengan 1.'], [ada ? 0 : g, ada ? 'FPB membagi ruas kanan, jadi ada solusi.' : 'FPB tidak membagi ruas kanan, jadi tidak ada solusi.'], [m1, 'Itu modulus setelah disederhanakan.'], [m, 'Tidak semua sisa memenuhi.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Kuncinya $g=\\gcd(a,m)$. Kalau $g$ membagi $b$ ada tepat $g$ solusi, kalau tidak, tidak ada sama sekali.',
        steps: ['$g=\\gcd(' + a + ',' + m + ')=' + g + '$.', ada ? '$' + g + '$ membagi $' + b + '$, jadi ada solusi.' : '$' + g + '$ tidak membagi $' + b + '$, jadi tidak ada solusi.', 'Banyak solusinya $' + ans + '$.'],
        hints: ['Hitung FPB koefisien dan modulus.', 'Cek apakah FPB membagi ruas kanan.'], check: () => deret(m, 0).filter((i) => (a * i - b) % m === 0).length });
    },
  };
  DK.topik({ id: 'dk-modulo', grp: 'C', title: 'Aritmetika Modulo & Kongruensi Linear', blurb: 'Sisa pembagian, kongruensi, pangkat besar, dan persamaan ax ≡ b',
    jenis: MO, level: [['sisa', 'kongruen', 'operasi'], ['sisa', 'operasi', 'pangkat', 'linear'], ['pangkat', 'linear', 'solusi', 'sisa']] });

  // ======================================================= dk-graf
  const HURUF = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  const derajat = (n, E) => { const d = Array(n).fill(0); E.forEach(([i, j]) => { d[i]++; d[j]++; }); return d; };
  const terhubung = (n, E) => { const lihat = new Set([0]); for (let ubah = true; ubah;) { ubah = false; for (const [i, j] of E) if (lihat.has(i) !== lihat.has(j)) { lihat.add(i); lihat.add(j); ubah = true; } } return lihat.size === n; };
  const semuaSisi = (n) => { const o = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) o.push([i, j]); return o; };
  const namaSisi = (E) => E.map(([i, j]) => HURUF[i] + HURUF[j]);
  const acakGraf = (r, n, lo, hi) => { for (;;) { const E = r.sample(semuaSisi(n), r.int(lo, hi)).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (terhubung(n, E)) return E; } };
  // cari lintasan yang memakai tiap sisi tepat sekali; kembalikan [adaLintasan, adaSirkuit]
  const cariEuler = (n, E) => {
    const pakai = Array(E.length).fill(false); let lintas = false, sirkuit = false;
    const jalan = (v, awal, k) => {
      if (sirkuit) return;
      if (k === E.length) { lintas = true; if (v === awal) sirkuit = true; return; }
      E.forEach(([i, j], e) => { if (pakai[e] || (i !== v && j !== v)) return; pakai[e] = true; jalan(i === v ? j : i, awal, k + 1); pakai[e] = false; });
    };
    for (let s = 0; s < n && !sirkuit; s++) jalan(s, s, 0);
    return [lintas, sirkuit];
  };
  const hitungHamilton = (n, E) => {
    const ada = new Set(E.flatMap(([i, j]) => [i + '-' + j, j + '-' + i])); let c = 0;
    const jalan = (v, lihat) => { if (lihat.size === n) { if (ada.has(v + '-0')) c++; return; } for (let w = 1; w < n; w++) if (!lihat.has(w) && ada.has(v + '-' + w)) { lihat.add(w); jalan(w, lihat); lihat.delete(w); } };
    jalan(0, new Set([0]));
    return c / 2;
  };
  const EULER = ['Punya sirkuit Euler.', 'Punya lintasan Euler, tetapi tidak punya sirkuit Euler.', 'Tidak punya lintasan maupun sirkuit Euler.', 'Punya sirkuit Euler, tetapi tidak punya lintasan Euler.'];
  const bip = (m, n) => { const o = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) o.push([i, m + j]); return o; };
  const KELUARGA = [
    [true, (k) => ['Graf lingkaran $C_{' + k + '}$', k, deret(k, 0).map((i) => [i, (i + 1) % k])], 4, 8],
    [true, (k) => ['Graf lengkap $K_{' + k + '}$', k, semuaSisi(k)], 4, 7],
    [true, (k) => ['Graf bipartit lengkap $K_{' + k + ',' + k + '}$', 2 * k, bip(k, k)], 2, 4],
    [false, (k) => ['Graf lintasan $P_{' + k + '}$ (simpul berderet)', k, deret(k - 1, 0).map((i) => [i, i + 1])], 4, 8],
    [false, (k) => ['Graf bintang $K_{1,' + k + '}$', k + 1, bip(1, k)], 3, 6],
    [false, (k) => ['Graf bipartit lengkap $K_{' + k + ',' + (k + 1) + '}$', 2 * k + 1, bip(k, k + 1)], 2, 3],
    [false, (k) => ['Graf bipartit lengkap $K_{' + k + ',' + (k + 2) + '}$', 2 * k + 2, bip(k, k + 2)], 2, 3],
  ];
  const GR = {
    tangan(r, lv) {
      const n = r.int(4, 7), E = acakGraf(r, n, n - 1, Math.min(n + 4, (n * (n - 1)) / 2)), d = derajat(n, E), jumlah = 2 * E.length;
      if (lv === 1) return SD.num(r, { stem: 'Sebuah graf memiliki simpul dengan derajat ' + d.map((x) => '$' + x + '$').join(', ') + '. Berapa banyak sisinya?', ans: E.length,
        wrong: [[jumlah, 'Tiap sisi terhitung dua kali, jadi harus dibagi 2.'], [n, 'Itu banyak simpul.'], [E.length + 1, 'Kelebihan satu.'], [n - 1, 'Itu banyak sisi pohon, graf ini belum tentu pohon.']],
        okWhy: 'Benar. $' + jumlah + '/2=' + E.length + '$.', intuition: 'Setiap sisi punya dua ujung, jadi menyumbang 2 ke total derajat. Ini lemma jabat tangan.',
        steps: ['Jumlahkan derajat: $' + d.join('+') + '=' + jumlah + '$.', 'Bagi dua: $|E|=' + E.length + '$.'], hints: ['Jumlah derajat $=2|E|$.', 'Satu jabat tangan melibatkan dua orang.'], plot: DK.graf(HURUF.slice(0, n), E, 'Salah satu graf dengan derajat tersebut'),
        check: () => E.length });
      const i = r.int(0, n - 1), lain = d.filter((_, j) => j !== i);
      return SD.num(r, { stem: 'Graf dengan $' + n + '$ simpul memiliki $' + E.length + '$ sisi. Derajat $' + (n - 1) + '$ simpulnya adalah ' + lain.map((x) => '$' + x + '$').join(', ') + '. Berapa derajat simpul yang tersisa?', ans: d[i],
        wrong: [[d[i] + 1, 'Kelebihan satu.'], [d[i] - 1, 'Kurang satu.'], [E.length - lain.reduce((s, x) => s + x, 0), 'Totalnya harus dua kali banyak sisi.'], [d[i] + 2, 'Jumlahkan ulang derajat yang diketahui.']].filter((w) => w[0] >= 0),
        okWhy: 'Benar.', intuition: 'Total derajat sudah pasti $2|E|$, jadi yang hilang tinggal selisihnya.',
        steps: ['Total derajat $=2\\cdot' + E.length + '=' + jumlah + '$.', 'Yang diketahui: $' + lain.join('+') + '=' + (jumlah - d[i]) + '$.', 'Sisanya $' + jumlah + '-' + (jumlah - d[i]) + '=' + d[i] + '$.'],
        hints: ['Pakai lemma jabat tangan.', 'Total derajat $=2|E|$.'], plot: DK.graf(HURUF.slice(0, n), E), check: () => 2 * E.length - lain.reduce((s, x) => s + x, 0) });
    },
    derajat(r, lv) {
      const n = lv === 1 ? 5 : 6, E = acakGraf(r, n, n, lv === 1 ? 7 : 10), d = derajat(n, E), ganjil = lv === 3, v = r.int(0, n - 1);
      const ans = ganjil ? d.filter((x) => x % 2).length : d[v];
      return SD.num(r, { stem: 'Graf dengan simpul ' + HURUF.slice(0, n).join(', ') + ' memiliki sisi ' + DK.daftar(namaSisi(E)) + '. ' + (ganjil ? 'Berapa banyak simpul berderajat **ganjil**?' : 'Berapa derajat simpul $' + HURUF[v] + '$?'), ans,
        wrong: [[ans + 1, 'Kelebihan satu.'], [ans - 1, 'Ada yang terlewat.'], [ans + 2, 'Periksa lagi daftar sisinya.'], [E.length, 'Itu banyak sisi.'], [n - ans, 'Itu kebalikannya.']].filter((w) => w[0] >= 0 && w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Derajat simpul adalah banyak sisi yang menempel padanya. Cukup hitung berapa kali hurufnya muncul di daftar sisi.',
        steps: ['Hitung kemunculan tiap huruf di daftar sisi.', 'Derajat: ' + d.map((x, i) => HURUF[i] + ' = ' + x).join(', ') + '.', 'Jawabannya $' + ans + '$.'],
        hints: ['Hitung huruf di daftar sisi.', 'Banyak simpul berderajat ganjil selalu genap.'], plot: DK.graf(HURUF.slice(0, n), E),
        check: () => { const s = namaSisi(E).join(''); const hit = (h) => s.split(h).length - 1; return ganjil ? HURUF.slice(0, n).filter((h) => hit(h) % 2).length : hit(HURUF[v]); } });
    },
    lengkap(r, lv) {
      const tipe = r.pick(lv === 1 ? ['lengkap', 'bipartit'] : ['lengkap', 'bipartit', 'reguler']), n = r.int(4, 12), m = r.int(2, 8);
      const k = r.int(2, 5), nr = k % 2 ? 2 * r.int(3, 8) : r.int(6, 15);
      const ans = tipe === 'lengkap' ? (n * (n - 1)) / 2 : tipe === 'bipartit' ? m * n : (nr * k) / 2;
      return SD.num(r, { stem: tipe === 'lengkap' ? 'Banyak sisi graf lengkap $K_{' + n + '}$ adalah ….' : tipe === 'bipartit' ? 'Banyak sisi graf bipartit lengkap $K_{' + m + ',' + n + '}$ adalah ….' : 'Sebuah graf $' + k + '$-reguler memiliki $' + nr + '$ simpul. Berapa banyak sisinya?', ans,
        wrong: tipe === 'lengkap' ? [[n * (n - 1), 'Tiap sisi terhitung dua kali.'], [n - 1, 'Itu derajat tiap simpul.'], [(n * (n + 1)) / 2, 'Simpul tidak dihubungkan dengan dirinya sendiri.']] : tipe === 'bipartit' ? [[m + n, 'Itu banyak simpulnya.'], [((m + n) * (m + n - 1)) / 2, 'Itu graf lengkap; simpul satu kelompok tidak saling terhubung.'], [(m * n) / 2, 'Tidak perlu dibagi dua.']] : [[nr * k, 'Tiap sisi terhitung dua kali.'], [nr + k, 'Kalikan, lalu bagi dua.'], [(nr * (nr - 1)) / 2, 'Itu graf lengkap.']],
        okWhy: 'Benar.', intuition: tipe === 'lengkap' ? 'Setiap pasang simpul terhubung, seperti semua orang berjabat tangan satu kali.' : tipe === 'bipartit' ? 'Setiap simpul kelompok pertama terhubung ke setiap simpul kelompok kedua.' : 'Reguler berarti semua simpul derajatnya sama.',
        steps: tipe === 'lengkap' ? ['Pilih 2 dari $' + n + '$ simpul.', '$\\frac{' + n + R`\cdot ` + (n - 1) + '}{2}=' + ans + '$.'] : tipe === 'bipartit' ? ['Tiap dari $' + m + '$ simpul punya $' + n + '$ sisi.', '$' + m + R`\cdot ` + n + '=' + ans + '$.'] : ['Total derajat $=' + nr + R`\cdot ` + k + '=' + nr * k + '$.', 'Bagi dua: $' + ans + '$.'],
        hints: ['Ingat lemma jabat tangan.', 'Coba gambar versi kecilnya.'],
        check: () => (tipe === 'lengkap' ? semuaSisi(n).length : tipe === 'bipartit' ? bip(m, n).length : deret(nr).reduce((s) => s + k, 0) / 2) });
    },
    euler(r, lv) {
      const n = lv === 2 ? 5 : 6, target = r.int(0, 2);
      let E, kls;
      do { E = acakGraf(r, n, n, n + 3); const g = derajat(n, E).filter((x) => x % 2).length; kls = g === 0 ? 0 : g === 2 ? 1 : 2; } while (kls !== target);
      const d = derajat(n, E), ganjil = d.filter((x) => x % 2).length;
      return DK.teks(r, { stem: 'Graf terhubung dengan sisi ' + DK.daftar(namaSisi(E)) + '. Pernyataan yang tepat adalah ….', ok: [EULER[target], 'Benar. Banyak simpul berderajat ganjil: ' + ganjil + '.'],
        bad: EULER.filter((_, i) => i !== target).map((t) => [t, t === EULER[3] ? 'Mustahil: sirkuit Euler adalah lintasan Euler yang kembali ke awal.' : 'Tidak cocok dengan banyak simpul berderajat ganjil (' + ganjil + ').']),
        intuition: 'Menggambar tanpa mengangkat pena: setiap kali lewat satu simpul, terpakai dua sisi (masuk dan keluar). Simpul ganjil hanya bisa jadi ujung.',
        steps: ['Derajat: ' + d.map((x, i) => HURUF[i] + ' = ' + x).join(', ') + '.', 'Simpul berderajat ganjil ada $' + ganjil + '$.', target === 0 ? 'Tidak ada yang ganjil, jadi ada sirkuit Euler.' : target === 1 ? 'Tepat dua yang ganjil, jadi ada lintasan Euler dari satu ke yang lain.' : 'Lebih dari dua yang ganjil, jadi keduanya tidak ada.'],
        hints: ['Hitung derajat tiap simpul.', '0 ganjil: sirkuit. 2 ganjil: lintasan.'], plot: DK.graf(HURUF.slice(0, n), E),
        check: () => { const [l, s] = cariEuler(n, E); return (s ? 0 : l ? 1 : 2) === target; } });
    },
    punyaHam(r) {
      const buat = (mau) => r.shuffle(KELUARGA.filter((f) => f[0] === mau)).map(([, f, lo, hi]) => f(r.int(lo, hi)));
      const ok = buat(true)[0], bad = buat(false).slice(0, 3);
      return DK.teks(r, { stem: 'Graf yang memiliki **sirkuit Hamilton** adalah ….', ok: [ok[0], 'Benar, semua simpul bisa dikunjungi tepat sekali lalu kembali.'],
        bad: bad.map((g) => [g[0], 'Tidak ada: untuk mengunjungi semua simpul harus ada simpul atau sisi yang dilewati dua kali.']),
        intuition: 'Hamilton berbicara soal **simpul** (dikunjungi tepat sekali), Euler soal **sisi**. Graf bipartit harus seimbang agar bisa berselang-seling lalu kembali.',
        steps: ['Sirkuit Hamilton mengunjungi tiap simpul tepat sekali dan kembali ke awal.', 'Graf lintasan dan bintang punya simpul berderajat 1, jadi tidak bisa kembali.', 'Graf bipartit dengan dua bagian tidak sama besar juga gagal. Yang lolos: ' + ok[0] + '.'],
        hints: ['Simpul berderajat 1 langsung menggagalkan.', 'Pada graf bipartit, lintasan selalu berselang-seling.'],
        check: () => hitungHamilton(ok[1], ok[2]) > 0 && bad.every((g) => hitungHamilton(g[1], g[2]) === 0) });
    },
    hamilton(r) {
      const n = r.int(4, 7), tipe = r.pick(['lengkap', 'bipartit']), k = r.int(2, 4);
      const fakt = (x) => (x <= 1 ? 1 : x * fakt(x - 1)), ans = tipe === 'lengkap' ? fakt(n - 1) / 2 : (fakt(k) * fakt(k - 1)) / 2;
      return SD.num(r, { stem: 'Berapa banyak sirkuit Hamilton **berbeda** pada $' + (tipe === 'lengkap' ? 'K_{' + n + '}' : 'K_{' + k + ',' + k + '}') + '$? (Arah dan titik awal tidak membedakan.)', ans,
        wrong: tipe === 'lengkap' ? [[fakt(n - 1), 'Arah berlawanan terhitung dua kali.'], [fakt(n), 'Titik awal dan arah belum disamakan.'], [(n * (n - 1)) / 2, 'Itu banyak sisi.']] : [[fakt(k) * fakt(k - 1), 'Arah berlawanan terhitung dua kali.'], [fakt(k), 'Urutan kelompok kedua belum dihitung.'], [k * k, 'Itu banyak sisi.'], [fakt(2 * k - 1) / 2, 'Itu untuk graf lengkap; di sini harus berselang-seling.']],
        okWhy: 'Benar.', intuition: 'Kunci satu simpul sebagai awal, susun sisanya, lalu bagi dua karena arah maju dan mundur adalah sirkuit yang sama.',
        steps: tipe === 'lengkap' ? ['Kunci satu simpul; sisanya bisa diurutkan $(' + n + '-1)!=' + fakt(n - 1) + '$ cara.', 'Bagi dua untuk arah: $' + ans + '$.'] : ['Kunci satu simpul kelompok pertama; sisanya $(' + k + '-1)!=' + fakt(k - 1) + '$ cara.', 'Kelompok kedua: $' + k + '!=' + fakt(k) + '$ cara.', 'Kalikan lalu bagi dua: $' + ans + '$.'],
        hints: ['Sirkuit tidak punya titik awal tetap.', 'Maju dan mundur dianggap sama.'],
        check: () => (tipe === 'lengkap' ? hitungHamilton(n, semuaSisi(n)) : hitungHamilton(2 * k, bip(k, k))) });
    },
  };
  DK.topik({ id: 'dk-graf', grp: 'C', title: 'Teori Graf Dasar', blurb: 'Derajat simpul, lemma jabat tangan, lintasan Euler dan Hamilton',
    jenis: GR, level: [['tangan', 'derajat', 'lengkap'], ['tangan', 'euler', 'lengkap', 'punyaHam'], ['euler', 'hamilton', 'punyaHam', 'derajat']] });

  // ======================================================= dk-pohon
  const pohonBiner = (dalam, lv) => DK.pohon(dalam, lv[0], lv[1]);
  const contohPohon = () => DK.pohon([[180, 24, 'a'], [110, 80, 'b'], [250, 80, 'c'], [70, 136, 'd'], [150, 136, 'e']], [[0, 1], [0, 2], [1, 3], [1, 4]], 164, 'Pohon: 5 simpul, 4 sisi, tanpa siklus');
  const DERET = [
    ['1+2+3+\\dots+n', (k) => k, 'k+1', ['k', '1', 'k+2', '2k+1']],
    ['1+3+5+\\dots+(2n-1)', (k) => 2 * k - 1, '2k+1', ['2k-1', '2k', '2k+2', 'k+1']],
    ['2+4+6+\\dots+2n', (k) => 2 * k, '2k+2', ['2k', '2k+1', 'k+1', '2k+4']],
    ['1^2+2^2+\\dots+n^2', (k) => k * k, '(k+1)^2', ['k^2', 'k^2+1', '(k+2)^2', '2k+1']],
    ['1+2+4+\\dots+2^{n-1}', (k) => 2 ** (k - 1), '2^{k}', ['2^{k-1}', '2^{k+1}', '2k', '2^{k}+1']],
    ['1+4+7+\\dots+(3n-2)', (k) => 3 * k - 2, '3k+1', ['3k-2', '3k', '3k+3', '3k-1']],
    ['1\\cdot2+2\\cdot3+\\dots+n(n+1)', (k) => k * (k + 1), '(k+1)(k+2)', ['k(k+1)', '(k+1)^2', 'k(k+2)', '(k+2)(k+3)']],
  ];
  // nilai ekspresi sederhana dalam k untuk memeriksa pilihan
  const SUKU = { 'k+1': (k) => k + 1, k: (k) => k, 1: () => 1, 'k+2': (k) => k + 2, '2k+1': (k) => 2 * k + 1, '2k-1': (k) => 2 * k - 1, '2k': (k) => 2 * k, '2k+2': (k) => 2 * k + 2, '2k+4': (k) => 2 * k + 4, '(k+1)^2': (k) => (k + 1) ** 2, 'k^2': (k) => k * k, 'k^2+1': (k) => k * k + 1, '(k+2)^2': (k) => (k + 2) ** 2, '2^{k}': (k) => 2 ** k, '2^{k-1}': (k) => 2 ** (k - 1), '2^{k+1}': (k) => 2 ** (k + 1), '2^{k}+1': (k) => 2 ** k + 1, '3k+1': (k) => 3 * k + 1, '3k-2': (k) => 3 * k - 2, '3k': (k) => 3 * k, '3k+3': (k) => 3 * k + 3, '3k-1': (k) => 3 * k - 1, '(k+1)(k+2)': (k) => (k + 1) * (k + 2), 'k(k+1)': (k) => k * (k + 1), 'k(k+2)': (k) => k * (k + 2), '(k+2)(k+3)': (k) => (k + 2) * (k + 3) };
  const PO = {
    sisi(r, lv) {
      const n = r.int(8, 60), k = r.int(2, 6), lebih = r.int(3, 20), tipe = r.pick(lv === 1 ? ['pohon', 'balik'] : ['hutan', 'rentang']);
      const E = n - 1 + lebih, ans = tipe === 'pohon' ? n - 1 : tipe === 'balik' ? n : tipe === 'hutan' ? n - k : lebih;
      const stem = { pohon: 'Sebuah pohon memiliki $' + n + '$ simpul. Berapa banyak sisinya?', balik: 'Sebuah pohon memiliki $' + (n - 1) + '$ sisi. Berapa banyak simpulnya?', hutan: 'Sebuah hutan terdiri dari $' + k + '$ pohon dengan total $' + n + '$ simpul. Berapa banyak sisinya?', rentang: 'Graf terhubung memiliki $' + n + '$ simpul dan $' + E + '$ sisi. Berapa sisi yang harus dihapus agar tersisa pohon rentang?' }[tipe];
      return SD.num(r, { stem, ans,
        wrong: [[tipe === 'pohon' ? n : tipe === 'balik' ? n - 2 : tipe === 'hutan' ? n - 1 : lebih + 1, 'Ingat: pohon dengan $n$ simpul punya $n-1$ sisi.'], [ans + 1, 'Kelebihan satu.'], [ans - 1, 'Kurang satu.'], [tipe === 'hutan' ? n + k : tipe === 'rentang' ? E - n : ans + 2, 'Periksa lagi hubungan simpul dan sisi.']].filter((w) => w[0] !== ans && w[0] >= 0),
        okWhy: 'Benar.', intuition: 'Pohon adalah graf terhubung tanpa siklus. Setiap simpul baru ditambahkan bersama tepat satu sisi, jadi sisinya selalu satu lebih sedikit.',
        steps: tipe === 'pohon' ? ['$|E|=|V|-1$.', '$' + n + '-1=' + ans + '$.'] : tipe === 'balik' ? ['$|V|=|E|+1$.', '$' + (n - 1) + '+1=' + ans + '$.'] : tipe === 'hutan' ? ['Tiap pohon kekurangan satu sisi dibanding simpulnya.', '$' + n + '-' + k + '=' + ans + '$.'] : ['Pohon rentang butuh $' + n + '-1=' + (n - 1) + '$ sisi.', 'Dihapus $' + E + '-' + (n - 1) + '=' + ans + '$ sisi.'],
        hints: ['Sisi pohon $=$ simpul $-1$.', 'Coba gambar pohon kecil.'], plot: contohPohon(),
        check: () => { const V = tipe === 'balik' ? n : n; if (tipe === 'hutan') return deret(V - k).length; if (tipe === 'rentang') return E - deret(V - 1).length; return tipe === 'pohon' ? deret(V - 1).length : V; } });
    },
    daun(r, lv) {
      const a = r.int(1, lv === 3 ? 6 : 4), b = r.int(1, 5), c = lv === 3 ? r.int(1, 3) : 0, ans = 2 + a + 2 * c;
      const bagian = '$' + a + '$ simpul berderajat $3$' + (c ? ', $' + c + '$ simpul berderajat $4$' : '') + ', $' + b + '$ simpul berderajat $2$';
      return SD.num(r, { stem: 'Sebuah pohon memiliki ' + bagian + ', dan sisanya daun. Berapa banyak daunnya?', ans,
        wrong: [[a + 2 * c, 'Tambahkan 2: pohon selalu punya dasar dua daun.'], [a + b + c, 'Itu banyak simpul bukan daun.'], [ans + 1, 'Kelebihan satu.'], [ans + b, 'Simpul berderajat 2 tidak menambah daun.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Lintasan lurus punya 2 daun. Setiap percabangan (derajat di atas 2) menambah cabang baru, dan tiap cabang berakhir di daun.',
        steps: ['Misalkan daun $=L$. Simpul total $=L+' + (a + b + c) + '$.', 'Jumlah derajat $=L+' + (3 * a + 4 * c + 2 * b) + '$.', 'Jumlah derajat $=2(|V|-1)$, jadi $L+' + (3 * a + 4 * c + 2 * b) + '=2(L+' + (a + b + c - 1) + ')$.', '$L=' + ans + '$.'],
        hints: ['Gunakan lemma jabat tangan.', 'Sisi pohon $=|V|-1$.'],
        check: () => { // bangun pohonnya: rantai simpul dalam, lalu penuhi derajat dengan daun
          const d = [].concat(Array(a).fill(3), Array(c).fill(4), Array(b).fill(2)); return d.reduce((s, x, i) => s + x - (i > 0 ? 1 : 0) - (i < d.length - 1 ? 1 : 0), 0); } });
    },
    biner(r, lv) {
      const i = r.int(3, 40), h = r.int(2, 8), tipe = r.pick(lv === 1 ? ['daunDari', 'maks'] : ['total', 'dalam', 'maks']);
      const ans = tipe === 'daunDari' ? i + 1 : tipe === 'total' ? 2 * i + 1 : tipe === 'dalam' ? i : 2 ** (h + 1) - 1;
      const stem = { daunDari: 'Pohon biner **penuh** memiliki $' + i + '$ simpul dalam. Berapa banyak daunnya?', total: 'Pohon biner penuh memiliki $' + i + '$ simpul dalam. Berapa total simpulnya?', dalam: 'Pohon biner penuh memiliki $' + (i + 1) + '$ daun. Berapa banyak simpul dalamnya?', maks: 'Berapa banyak simpul **maksimum** pohon biner dengan tinggi $' + h + '$ (akar di tingkat $0$)?' }[tipe];
      return SD.num(r, { stem, ans,
        wrong: tipe === 'maks' ? [[2 ** h, 'Itu banyak daun di tingkat paling bawah saja.'], [2 ** h - 1, 'Tingkat terakhir belum dihitung.'], [2 * h + 1, 'Banyak simpul tumbuh berlipat dua, bukan bertambah dua.'], [2 ** (h + 1), 'Kelebihan satu.']] : [[i, 'Itu banyak simpul dalam.'], [2 * i, 'Perhitungan akar terlewat.'], [i + 2, 'Daun selalu satu lebih banyak dari simpul dalam.'], [i - 1, 'Arahnya terbalik.'], [i + 1, 'Itu banyak daunnya.']],
        okWhy: 'Benar.', intuition: 'Pohon biner penuh: setiap simpul dalam punya tepat dua anak. Tiap kali satu daun "dibelah", daun bertambah satu.',
        steps: tipe === 'maks' ? ['Tingkat $t$ menampung $2^t$ simpul.', '$1+2+\\dots+2^{' + h + '}=2^{' + (h + 1) + '}-1=' + ans + '$.'] : ['Pada pohon biner penuh, daun $=$ simpul dalam $+1$.', tipe === 'total' ? 'Total $=' + i + '+' + (i + 1) + '=' + ans + '$.' : tipe === 'dalam' ? 'Simpul dalam $=' + (i + 1) + '-1=' + ans + '$.' : 'Daun $=' + i + '+1=' + ans + '$.'],
        hints: ['Coba gambar dengan 1 dan 2 simpul dalam.', 'Perhatikan polanya.'], plot: contohPohon(),
        check: () => { if (tipe === 'maks') { let s = 0; for (let t = 0; t <= h; t++) s += 2 ** t; return s; } let daun = 1, dlm = 0; while (dlm < i) { dlm++; daun++; } return tipe === 'total' ? daun + dlm : tipe === 'dalam' ? dlm : daun; } });
    },
    jumlah(r, lv) {
      const s = r.pick(lv === 1 ? [0, 1, 2] : [0, 1, 2, 3, 4]), [tulisan, suku] = DERET[s], n = r.int(s === 4 ? 4 : 6, s === 4 ? 12 : lv === 1 ? 30 : 60);
      const ans = [(n * (n + 1)) / 2, n * n, n * (n + 1), (n * (n + 1) * (2 * n + 1)) / 6, 2 ** n - 1][s];
      const rumus = [R`\frac{n(n+1)}{2}`, 'n^2', 'n(n+1)', R`\frac{n(n+1)(2n+1)}{6}`, '2^n-1'][s];
      return SD.num(r, { stem: 'Dengan rumus yang dapat dibuktikan lewat induksi, nilai $' + tulisan + '$ untuk $n=' + n + '$ adalah ….', ans,
        wrong: [[ans + suku(n), 'Suku terakhir terhitung dua kali.'], [ans - suku(n), 'Suku terakhir belum dihitung.'], [ans + suku(n + 1), 'Jumlahnya sampai suku ke-$n$ saja.'], [suku(n), 'Itu hanya suku terakhir.']],
        okWhy: 'Benar.', intuition: 'Induksi memastikan rumus pendek ini berlaku untuk semua $n$, jadi tidak perlu menjumlahkan satu per satu.',
        steps: ['Rumusnya $' + rumus + '$.', 'Masukkan $n=' + n + '$.', 'Hasilnya $' + ans + '$.'], hints: ['Cek rumus dengan $n=1,2,3$.', 'Masukkan nilai $n$ ke rumus.'],
        check: () => deret(n).reduce((t, k) => t + suku(k), 0) });
    },
    langkah(r) {
      const [tulisan, suku, benar, salah] = r.pick(DERET);
      return DK.tex(r, { stem: 'Saat membuktikan rumus untuk $' + tulisan + '$ dengan induksi, pada langkah dari $n=k$ ke $n=k+1$, suku yang **ditambahkan** ke ruas kiri adalah ….',
        ok: [benar, 'Benar, itu suku ke-$(k+1)$.'], bad: salah.map((t) => [t, 'Itu bukan suku ke-$(k+1)$. Ganti $n$ dengan $k+1$ pada suku umumnya.']),
        intuition: 'Induksi seperti domino: tunjukkan domino pertama jatuh, lalu tunjukkan domino ke-$k$ pasti menjatuhkan yang ke-$(k+1)$.',
        steps: ['Lihat suku umum deretnya.', 'Ganti $n$ dengan $k+1$.', 'Diperoleh $' + benar + '$.'], hints: ['Suku ke-$(k+1)$, bukan ke-$k$.', 'Substitusikan $n=k+1$ ke suku umum.'],
        check: () => [3, 4, 7].every((k) => SUKU[benar](k) === suku(k + 1)) && salah.every((t) => [3, 4, 7].some((k) => SUKU[t](k) !== suku(k + 1))) });
    },
    rekursi(r) {
      const p = r.pick([2, 3]), q = r.nz(-3, 5), a1 = r.int(1, 5), k = r.int(4, 6);
      const barisan = [a1]; while (barisan.length < k + 1) barisan.push(p * barisan[barisan.length - 1] + q);
      const ans = barisan[k - 1], qt = q > 0 ? '+' + q : String(q);
      return SD.num(r, { stem: 'Diketahui $a_1=' + a1 + '$ dan $a_n=' + p + 'a_{n-1}' + qt + '$. Nilai $a_{' + k + '}$ adalah ….', ans, allowNeg: true,
        wrong: [[barisan[k - 2], 'Itu baru $a_{' + (k - 1) + '}$.'], [barisan[k], 'Itu sudah $a_{' + (k + 1) + '}$.'], [ans - q, 'Konstanta pada langkah terakhir terlewat.'], [a1 * p ** (k - 1), 'Konstanta di tiap langkah belum ikut.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Rumus rekursif seperti resep berantai: tiap suku dibuat dari suku sebelumnya.',
        steps: barisan.slice(1, k).map((v, i) => '$a_{' + (i + 2) + '}=' + p + R`\cdot` + paren(barisan[i]) + qt + '=' + v + '$.').concat('Jadi $a_{' + k + '}=' + ans + '$.'),
        hints: ['Hitung berurutan dari $a_2$.', 'Jangan lupa konstantanya.'], check: () => { const f = (n) => (n === 1 ? a1 : p * f(n - 1) + q); return f(k); } });
    },
  };
  DK.topik({ id: 'dk-pohon', grp: 'C', title: 'Pohon & Induksi Matematika', blurb: 'Sifat pohon, pohon biner, rekursi, dan pembuktian induksi sederhana',
    jenis: PO, level: [['sisi', 'jumlah', 'biner'], ['daun', 'langkah', 'jumlah', 'sisi'], ['daun', 'rekursi', 'langkah', 'biner']] });

  // ---------- materi ----------
  SD.materi('dk-modulo', {
    intuisi: R`Jam $14{:}00$ lewat $15$ jam menjadi pukul $5$, bukan $29$. Itulah **aritmetika modulo**: angka berputar setelah mencapai $m$. Dua bilangan **kongruen** modulo $m$ bila menyisakan sisa yang sama saat dibagi $m$.`,
    konteks: R`Operator $\texttt{\%}$ di program, tabel hash, digit cek ISBN, penjadwalan bergiliran, dan kriptografi RSA.`,
    rumus: [
      [R`a\equiv b \pmod m \iff m\mid(a-b)`, R`Selisihnya habis dibagi $m$.`, 'Definisi kongruensi'],
      [R`(ab)\bmod m=\big((a\bmod m)(b\bmod m)\big)\bmod m`, R`Berlaku juga untuk penjumlahan.`, 'Sifat perkalian modulo'],
      [R`ax\equiv1\pmod m`, R`$x$ disebut invers $a$; ada bila $\gcd(a,m)=1$.`, 'Invers modulo'],
      [R`g=\gcd(a,m),\quad ax\equiv b \text{ punya } g \text{ solusi bila } g\mid b`, R`Bila $g\nmid b$, tidak ada solusi.`, 'Syarat solusi kongruensi linear'],
    ],
    contoh: [
      { judul: 'Pangkat besar', soal: R`Berapa sisa $3^{100}$ dibagi $7$?`, grafik: SD.fig(tb(['Pangkat', '1', '2', '3', '4', '5', '6'], [['sisa', 3, 2, 6, 4, 5, 1]], 'Siklus panjang 6'), R`Setelah pangkat $6$ sisanya berulang.`),
        langkah: [[R`3^6\equiv1\pmod 7`, 'Temukan pangkat yang bersisa 1.'], [R`100=6\cdot16+4`, 'Bagi pangkat dengan panjang siklus.'], [R`3^{100}\equiv3^4\equiv4`, 'Cukup lihat pangkat sisanya.']], hasil: R`Sisanya $4$.`, cek: () => pangkatMod(3, 100, 7) === 4 },
      { judul: 'Kongruensi linear', soal: R`Selesaikan $5x\equiv3\pmod{11}$.`, grafik: SD.fig(tb(['x', '5x mod 11'], [[1, 5], [5, 3], [9, 1]], 'Invers 5 adalah 9'), R`$5\cdot9=45\equiv1$.`),
        langkah: [[R`5\cdot9=45\equiv1\pmod{11}`, 'Cari invers 5.'], [R`x\equiv9\cdot3=27`, 'Kalikan kedua ruas dengan invers.'], [R`x\equiv5\pmod{11}`, 'Sederhanakan.']], hasil: R`$x\equiv5$`, cek: () => (5 * 5) % 11 === 3 },
    ],
    jebakan: [[R`$-7\bmod 5=-2$.`, R`Dalam matematika sisanya tidak negatif: $3$.`], [R`Kongruensi boleh dibagi sembarang.`, R`Membagi hanya aman bila pembaginya relatif prima dengan $m$.`], [R`Pangkat ikut di-mod $m$.`, R`Pangkat direduksi dengan **panjang siklus**, bukan dengan $m$.`]],
    pra: ['sd4-faktor', 'sd4-prima', 'olA-euclid'], lanjut: ['dk-graf'],
  });
  const k4 = semuaSisi(4), rumah = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]];
  SD.materi('dk-graf', {
    intuisi: R`**Graf** adalah titik (simpul) yang dihubungkan garis (sisi): kota dan jalan, orang dan pertemanan, komputer dan kabel. **Derajat** simpul adalah banyak sisi yang menempel. Bentuk gambarnya bebas, yang penting siapa terhubung dengan siapa.`,
    konteks: R`Rute peta, jaringan komputer, media sosial, penjadwalan, dan struktur data.`,
    rumus: [
      [R`\sum_{v\in V}\deg(v)=2|E|`, R`Tiap sisi menyumbang dua.`, 'Lemma jabat tangan'],
      [R`|E(K_n)|=\frac{n(n-1)}{2}`, R`Semua pasang simpul terhubung.`, 'Banyak sisi graf lengkap'],
      [R`\text{sirkuit Euler}\iff\text{semua derajat genap}`, R`Untuk graf terhubung. Lintasan Euler: $0$ atau $2$ simpul ganjil.`, 'Syarat Euler'],
      [R`\deg(v)\ge\tfrac n2\ \forall v\Rightarrow\text{ada sirkuit Hamilton}`, R`Teorema Dirac, $n\ge3$. Syarat cukup, bukan syarat perlu.`, 'Teorema Dirac'],
    ],
    contoh: [
      { judul: 'Jabat tangan', soal: R`$4$ orang saling berjabat tangan sekali. Berapa jabat tangan?`, grafik: SD.fig(DK.graf(['A', 'B', 'C', 'D'], k4), R`Graf lengkap $K_4$.`),
        langkah: [[R`\deg(v)=3`, 'Tiap orang menjabat 3 orang lain.'], [R`4\cdot3=12`, 'Total derajat.'], [R`12/2=6`, 'Tiap jabat tangan terhitung dua kali.']], hasil: R`$6$ jabat tangan.`, cek: () => semuaSisi(4).length === 6 },
      { judul: 'Lintasan Euler', soal: R`Bisakah gambar ini dibuat tanpa mengangkat pena?`, grafik: SD.fig(DK.graf(['A', 'B', 'C', 'D'], rumah), R`Persegi dengan satu diagonal.`),
        langkah: [[R`\deg:\ A=3,\ B=2,\ C=3,\ D=2`, 'Hitung derajat.'], [R`\text{simpul ganjil: }A,\,C`, 'Tepat dua.'], [R`A\to B\to C\to D\to A\to C`, 'Mulai di satu simpul ganjil, selesai di yang lain.']], hasil: R`Bisa (lintasan Euler), tetapi tidak kembali ke awal.`, cek: () => cariEuler(4, rumah).join() === 'true,false' },
    ],
    jebakan: [[R`Euler mengunjungi setiap simpul sekali.`, R`Euler memakai setiap **sisi** sekali; Hamilton setiap **simpul** sekali.`], [R`Jumlah derajat boleh ganjil.`, R`Selalu genap, karena $2|E|$.`], [R`Tidak memenuhi Dirac berarti tidak Hamilton.`, R`Dirac hanya syarat cukup.`]],
    pra: ['dk-himpunan', 'smp7-himpunan'], lanjut: ['dk-pohon'],
  });
  SD.materi('dk-pohon', {
    intuisi: R`**Pohon** adalah graf terhubung tanpa putaran, seperti struktur folder: dari satu akar bercabang terus, dan antara dua berkas hanya ada satu jalur. **Induksi** adalah cara membuktikan sesuatu untuk semua $n$ seperti deretan domino.`,
    konteks: R`Struktur folder, pohon pencarian biner, pohon keputusan, analisis algoritma rekursif, dan membuktikan kebenaran perulangan.`,
    rumus: [
      [R`|E|=|V|-1`, R`Berlaku untuk setiap pohon.`, 'Sisi pada pohon'],
      [R`\text{daun}=\text{simpul dalam}+1`, R`Untuk pohon biner penuh.`, 'Daun pohon biner penuh'],
      [R`P(1)\ \wedge\ \big(P(k)\Rightarrow P(k+1)\big)\ \Rightarrow\ \forall n\,P(n)`, R`Basis lalu langkah induksi.`, 'Prinsip induksi matematika'],
      [R`1+2+\dots+n=\frac{n(n+1)}{2}`, R`Contoh klasik yang dibuktikan dengan induksi.`, 'Jumlah n bilangan asli'],
    ],
    contoh: [
      { judul: 'Membaca pohon', soal: R`Pohon dengan $5$ simpul: berapa sisi dan daunnya?`, grafik: SD.fig(contohPohon(), R`Akar a, daun c, d, e.`),
        langkah: [[R`|E|=5-1=4`, 'Rumus sisi pohon.'], [R`\text{simpul dalam: }a,\,b`, 'Simpul yang punya anak.'], [R`\text{daun}=2+1=3`, 'Pohon biner penuh.']], hasil: R`$4$ sisi dan $3$ daun.`, cek: () => 5 - 1 === 4 && 2 + 1 === 3 },
      { judul: 'Bukti induksi', soal: R`Buktikan $1+3+5+\dots+(2n-1)=n^2$.`, grafik: SD.fig(tb(['n', 'jumlah', 'n²'], [1, 2, 3, 4].map((n) => [n, deret(n).reduce((s, k) => s + 2 * k - 1, 0), n * n]), 'Cek beberapa nilai'), R`Polanya cocok, tetapi bukti butuh induksi.`),
        langkah: [[R`n=1:\ 1=1^2`, 'Basis induksi.'], [R`1+3+\dots+(2k-1)=k^2`, 'Anggap benar untuk n = k.'], [R`k^2+(2k+1)=(k+1)^2`, 'Tambah suku berikutnya, hasilnya cocok untuk k + 1.']], hasil: R`Terbukti untuk semua $n\ge1$.`, cek: () => [1, 2, 3, 4, 9].every((n) => deret(n).reduce((s, k) => s + 2 * k - 1, 0) === n * n) },
    ],
    jebakan: [[R`Cukup cek beberapa $n$ sebagai bukti.`, R`Contoh bukan bukti; langkah $k\to k+1$ wajib ada.`], [R`Basis induksi boleh dilewati.`, R`Tanpa basis, domino pertama tidak pernah jatuh.`], [R`Pohon boleh punya siklus.`, R`Begitu ada siklus, ia bukan pohon.`]],
    pra: ['dk-graf', 'sma11-induksi', 'smp8-pola'], lanjut: ['dk-fungsi'],
  });
})();
