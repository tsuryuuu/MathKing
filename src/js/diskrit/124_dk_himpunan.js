/* dk_himpunan.js: himpunan, relasi, fungsi. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, DK = KC.DK, Fig = KC.Fig, R = String.raw, tb = SM.tb;
  const urut = (a) => a.slice().sort((x, y) => x - y);
  const deret = (n, a = 1) => Array.from({ length: n }, (_, i) => a + i);
  const fakt = (n) => (n <= 1 ? 1 : n * fakt(n - 1));
  const C = (n, k) => fakt(n) / (fakt(k) * fakt(n - k));

  // ======================================================= dk-himpunan
  const OPS = [
    ['irisan', R`A\cap B`, (x, a, b) => a && b, 'anggota yang ada di $A$ **dan** di $B$', 1],
    ['gabungan', R`A\cup B`, (x, a, b) => a || b, 'anggota yang ada di $A$ **atau** di $B$', 1],
    ['selisih', 'A-B', (x, a, b) => a && !b, 'anggota $A$ yang bukan anggota $B$', 1],
    ['selisih', 'B-A', (x, a, b) => b && !a, 'anggota $B$ yang bukan anggota $A$', 1],
    ['komplemen', 'A^c', (x, a) => !a, 'anggota $S$ yang bukan anggota $A$', 1],
    ['komplemen gabungan', R`(A\cup B)^c`, (x, a, b) => !(a || b), 'anggota $S$ di luar $A$ maupun $B$', 3],
    ['selisih simetris', R`A\oplus B`, (x, a, b) => a !== b, 'anggota yang ada di tepat satu himpunan', 3],
    ['komplemen irisan', R`(A\cap B)^c`, (x, a, b) => !(a && b), 'anggota $S$ kecuali yang ada di keduanya', 3],
  ];
  const HI = {
    operasi(r, lv) {
      const S = deret(10), A = urut(r.sample(S, r.int(3, 6))), B = urut(r.sample(S, r.int(3, 6)));
      const hasil = (f) => S.filter((x) => f(x, A.includes(x), B.includes(x)));
      const pilihan = OPS.filter((o) => (lv === 3 ? o[4] === 3 || o[0] === 'selisih' : o[4] === 1 && (lv === 2 || o[0] !== 'komplemen')));
      const [nama, simbol, f, arti] = r.pick(pilihan), ans = hasil(f), k = DK.set;
      const seen = new Set([k(ans)]), bad = [];
      for (const [n2, s2, g] of r.shuffle(OPS)) { const v = k(hasil(g)); if (!seen.has(v) && bad.length < 4) { seen.add(v); bad.push([v, 'Itu hasil $' + s2 + '$ (' + n2 + '), bukan $' + simbol + '$.']); } }
      return DK.tex(r, { stem: 'Semesta $S=' + k(S) + '$, $A=' + k(A) + '$, $B=' + k(B) + '$. Hasil $' + simbol + '$ adalah ….', ok: [k(ans), 'Benar, yaitu ' + arti + '.'], bad,
        intuition: 'Periksa anggota satu per satu: di $A$? di $B$? Lalu cocokkan dengan arti operasinya.',
        steps: ['$' + simbol + '$ berarti ' + arti + '.', 'Anggota di $A$ sekaligus di $B$: $' + k(hasil((x, a, b) => a && b)) + '$.', 'Maka $' + simbol + '=' + k(ans) + '$.'],
        hints: ['Gambar diagram Venn kecil.', 'Irisan itu "dan", gabungan itu "atau".'],
        plot: Fig.venn({ n: 2, counts: { A: hasil((x, a, b) => a && !b).length, AB: hasil((x, a, b) => a && b).length, B: hasil((x, a, b) => b && !a).length, '': hasil((x, a, b) => !a && !b).length }, caption: 'Banyak anggota tiap daerah' }),
        check: () => k(S.filter((x) => f(x, new Set(A).has(x), new Set(B).has(x)))) === k(ans) });
    },
    kardinal(r, lv) {
      if (lv === 3) {
        const d = { A: r.int(4, 12), B: r.int(4, 12), C: r.int(4, 12), AB: r.int(2, 6), AC: r.int(2, 6), BC: r.int(2, 6), ABC: r.int(1, 3) };
        const t = (s) => d[s], nA = t('A') + t('AB') + t('AC') + t('ABC'), nB = t('B') + t('AB') + t('BC') + t('ABC'), nC = t('C') + t('AC') + t('BC') + t('ABC');
        const iAB = t('AB') + t('ABC'), iAC = t('AC') + t('ABC'), iBC = t('BC') + t('ABC'), ans = nA + nB + nC - iAB - iAC - iBC + t('ABC');
        return SD.num(r, { stem: 'Diketahui $|A|=' + nA + '$, $|B|=' + nB + '$, $|C|=' + nC + '$, $|A\\cap B|=' + iAB + '$, $|A\\cap C|=' + iAC + '$, $|B\\cap C|=' + iBC + '$, dan $|A\\cap B\\cap C|=' + t('ABC') + '$. Berapa $|A\\cup B\\cup C|$?', ans,
          wrong: [[ans - t('ABC'), 'Irisan ketiganya harus ditambahkan kembali.'], [nA + nB + nC, 'Anggota yang dobel belum dikurangi.'], [nA + nB + nC - iAB - iAC - iBC - t('ABC'), 'Irisan tiga himpunan bertanda plus, bukan minus.'], [ans + t('ABC'), 'Irisan tiga himpunan cukup ditambahkan sekali.']],
          okWhy: 'Benar, gunakan inklusi-eksklusi tiga himpunan.', intuition: 'Jumlahkan semua, kurangi yang terhitung dua kali, lalu kembalikan yang terlanjur terbuang.',
          steps: ['Jumlahkan tunggal: $' + nA + '+' + nB + '+' + nC + '=' + (nA + nB + nC) + '$.', 'Kurangi irisan berpasangan: $' + iAB + '+' + iAC + '+' + iBC + '=' + (iAB + iAC + iBC) + '$.', 'Tambah irisan tiga: $' + (nA + nB + nC) + '-' + (iAB + iAC + iBC) + '+' + t('ABC') + '=' + ans + '$.'],
          hints: ['Pakai inklusi-eksklusi.', 'Atau isi diagram Venn dari tengah.'], plot: Fig.venn({ n: 3, counts: d, caption: 'Banyak anggota tiap daerah' }),
          check: () => Object.values(d).reduce((s, x) => s + x, 0) });
      }
      const hanyaA = r.int(5, 20), hanyaB = r.int(5, 20), dua = r.int(2, 10), luar = r.int(2, 10), nA = hanyaA + dua, nB = hanyaB + dua, gab = hanyaA + hanyaB + dua, total = gab + luar;
      const [a, b] = r.pick([['Python', 'Java'], ['futsal', 'basket'], ['kopi', 'teh'], ['Linux', 'Windows'], ['web', 'mobile']]);
      const ans = lv === 1 ? gab : luar;
      return SD.num(r, { stem: lv === 1 ? 'Di sebuah kelas, $' + nA + '$ orang memilih ' + a + ', $' + nB + '$ orang memilih ' + b + ', dan $' + dua + '$ orang memilih keduanya. Berapa orang yang memilih **paling sedikit satu**?' : 'Dari $' + total + '$ mahasiswa, $' + nA + '$ memilih ' + a + ', $' + nB + '$ memilih ' + b + ', dan $' + dua + '$ memilih keduanya. Berapa yang **tidak memilih keduanya sama sekali**?', ans,
        wrong: lv === 1 ? [[nA + nB, 'Yang memilih keduanya terhitung dua kali.'], [gab - dua, 'Yang dobel hanya dikurangi satu kali.'], [nA + nB + dua, 'Irisan harus dikurangi, bukan ditambah.']] : [[total - nA - nB, 'Yang memilih keduanya jadi terkurang dua kali.'], [gab, 'Itu yang memilih paling sedikit satu.'], [total - dua, 'Yang dikurangi harus seluruh gabungan.']],
        okWhy: 'Benar. $|A\\cup B|=' + nA + '+' + nB + '-' + dua + '=' + gab + '$' + (lv === 1 ? '.' : ', sisanya ' + luar + '.'), intuition: 'Orang yang memilih dua-duanya muncul di kedua daftar, jadi harus dikurangi sekali.',
        steps: ['$|A\\cup B|=|A|+|B|-|A\\cap B|$.', '$' + nA + '+' + nB + '-' + dua + '=' + gab + '$.', lv === 1 ? 'Itulah yang memilih paling sedikit satu.' : 'Sisanya $' + total + '-' + gab + '=' + luar + '$.'],
        hints: ['Kurangi irisan satu kali.', 'Isi diagram Venn dari bagian tengah.'], plot: Fig.venn({ n: 2, names: ['A', 'B'], counts: { A: hanyaA, AB: dua, B: hanyaB, '': luar }, caption: 'A = ' + a + ', B = ' + b }),
        check: () => (lv === 1 ? hanyaA + dua + hanyaB : total - (hanyaA + dua + hanyaB)) });
    },
    kuasa(r, lv) {
      const n = lv === 3 ? r.int(6, 10) : r.int(3, 7), m = r.int(2, 5), k = r.int(2, n - 2 || 2), tipe = r.pick(lv === 1 ? ['semua', 'kali'] : lv === 2 ? ['semua', 'sejati', 'kali'] : ['sejati', 'ukuran']);
      const A = deret(n), ans = tipe === 'semua' ? 2 ** n : tipe === 'sejati' ? 2 ** n - 1 : tipe === 'ukuran' ? C(n, k) : n * m;
      const tanya = { semua: 'Banyak himpunan bagian dari $A$', sejati: 'Banyak himpunan bagian **sejati** dari $A$', ukuran: 'Banyak himpunan bagian $A$ yang beranggota tepat $' + k + '$', kali: 'Banyak anggota $A\\times B$ dengan $|B|=' + m + '$' }[tipe];
      return SD.num(r, { stem: 'Diketahui $|A|=' + n + '$. ' + tanya + ' adalah ….', ans,
        wrong: tipe === 'kali' ? [[n + m, 'Hasil kali Cartesius mengalikan, bukan menjumlahkan.'], [2 ** n, 'Itu banyak himpunan bagian $A$.'], [n ** m, 'Itu banyak fungsi, bukan banyak pasangan.'], [n * m - 1, 'Semua pasangan ikut dihitung.']] : [[2 * n, 'Tiap anggota punya 2 pilihan, hasilnya dikalikan: $2^n$.'], [2 ** n, 'Itu banyak seluruh himpunan bagian.'], [n * n, 'Bukan $n^2$, melainkan berkaitan dengan $2^n$.'], [2 ** n - 1, 'Himpunan kosong atau $A$ sendiri terlewat.'], [2 ** n - 2, 'Hanya $A$ yang dikeluarkan, himpunan kosong tetap dihitung.']],
        okWhy: 'Benar.', intuition: tipe === 'kali' ? 'Setiap anggota $A$ dipasangkan dengan setiap anggota $B$.' : 'Membentuk himpunan bagian berarti memutuskan "ikut atau tidak" untuk setiap anggota.',
        steps: tipe === 'kali' ? ['Setiap anggota $A$ punya $' + m + '$ pasangan.', '$|A\\times B|=' + n + '\\times' + m + '=' + ans + '$.'] : tipe === 'ukuran' ? ['Urutan tidak penting, jadi pakai kombinasi.', '$\\binom{' + n + '}{' + k + '}=' + ans + '$.'] : ['Tiap anggota: ikut atau tidak, jadi $2^{' + n + '}=' + 2 ** n + '$.', tipe === 'sejati' ? 'Buang $A$ sendiri: $' + 2 ** n + '-1=' + ans + '$.' : 'Himpunan kosong dan $A$ sendiri ikut terhitung.'],
        hints: tipe === 'ukuran' ? ['Ini kombinasi.', 'Urutan anggota tidak penting.'] : ['Pikirkan banyak pilihan per anggota.', 'Coba dulu dengan 2 anggota.'],
        check: () => { if (tipe === 'kali') { let c = 0; A.forEach(() => deret(m).forEach(() => c++)); return c; } let c = 0; for (let mask = 0; mask < 1 << n; mask++) { const u = A.filter((_, i) => (mask >> i) & 1).length; if (tipe === 'semua' || (tipe === 'sejati' && u < n) || (tipe === 'ukuran' && u === k)) c++; } return c; } });
    },
  };
  DK.topik({ id: 'dk-himpunan', grp: 'B', title: 'Operasi Himpunan & Diagram Venn', blurb: 'Irisan, gabungan, selisih, komplemen, dan kardinalitas',
    jenis: HI, level: [['operasi', 'kardinal', 'kuasa'], ['operasi', 'kardinal', 'kuasa'], ['operasi', 'kardinal', 'kuasa']] });

  // ======================================================= dk-relasi
  // relasi pada {1..n} disimpan sebagai matriks boolean
  const kosong = (n) => Array.from({ length: n }, () => Array(n).fill(false));
  const salin = (M) => M.map((b) => b.slice());
  const pasangan = (M) => { const o = []; M.forEach((b, i) => b.forEach((v, j) => { if (v) o.push('(' + (i + 1) + ',' + (j + 1) + ')'); })); return o; };
  const refleksif = (M) => M.every((b, i) => b[i]);
  const simetris = (M) => M.every((b, i) => b.every((v, j) => !v || M[j][i]));
  const transitif = (M) => M.every((b, i) => b.every((v, j) => !v || M[j].every((w, k) => !w || M[i][k])));
  const sifat = (M) => [refleksif(M), simetris(M), transitif(M)];
  const tutupR = (M) => M.map((b, i) => b.map((v, j) => v || i === j));
  const tutupS = (M) => M.map((b, i) => b.map((v, j) => v || M[j][i]));
  const tutupT = (M) => { const T = salin(M), n = M.length; for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (T[i][k] && T[k][j]) T[i][j] = true; return T; };
  const banyak = (M) => M.reduce((s, b) => s + b.filter(Boolean).length, 0);
  const acakM = (r, n, p) => { const M = kosong(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) M[i][j] = r.chance(p); return M; };
  // relasi acak dengan sifat persis [R,S,T]; null bila tidak ketemu
  const buat = (r, n, target) => {
    for (let i = 0; i < 400; i++) {
      let M = acakM(r, n, r.pick([0.15, 0.25, 0.4]));
      if (target[1]) M = tutupS(M);
      if (target[2]) M = tutupT(M);
      if (target[0]) M = tutupR(M); else if (r.chance(0.6)) M[r.int(0, n - 1)][r.int(0, n - 1)] = false;
      const s = sifat(M), m = banyak(M);
      if (m >= 2 && m <= (n === 3 ? 7 : 9) && s.every((v, j) => v === target[j])) return M;
    }
    return null;
  };
  const matriks = (M, caption) => tb(['R'].concat(M.map((_, i) => i + 1)), M.map((b, i) => [i + 1].concat(b.map((v) => (v ? 1 : 0)))), caption || 'Matriks relasi: 1 berarti berpasangan');
  const NAMA_S = ['refleksif', 'simetris', 'transitif'];
  const ringkas = (s) => { const ya = NAMA_S.filter((_, i) => s[i]), tidak = NAMA_S.filter((_, i) => !s[i]); const gabung = (a) => a.join(a.length > 2 ? ', ' : ' dan '); return SD.cap(!tidak.length ? 'refleksif, simetris, dan transitif' : !ya.length ? 'tidak refleksif, tidak simetris, dan tidak transitif' : gabung(ya) + ', tetapi tidak ' + gabung(tidak)) + '.'; };
  const SEMUA_S = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => [!!(m & 4), !!(m & 2), !!(m & 1)]);
  const bukti = (M, i) => {
    const n = M.length;
    if (i === 0) { const x = deret(n).find((v) => !M[v - 1][v - 1]); return x ? 'Tidak refleksif: $(' + x + ',' + x + ')$ tidak ada.' : 'Refleksif: semua $(a,a)$ ada.'; }
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (!M[a][b]) continue;
      if (i === 1 && !M[b][a]) return 'Tidak simetris: ada $(' + (a + 1) + ',' + (b + 1) + ')$ tetapi tidak ada $(' + (b + 1) + ',' + (a + 1) + ')$.';
      if (i === 2) for (let c = 0; c < n; c++) if (M[b][c] && !M[a][c]) return 'Tidak transitif: ada $(' + (a + 1) + ',' + (b + 1) + ')$ dan $(' + (b + 1) + ',' + (c + 1) + ')$, tetapi $(' + (a + 1) + ',' + (c + 1) + ')$ tidak ada.';
    }
    return i === 1 ? 'Simetris: setiap $(a,b)$ punya balikan $(b,a)$.' : 'Transitif: setiap rantai $(a,b),(b,c)$ sudah punya $(a,c)$.';
  };
  const RE = {
    sifat(r, lv) {
      const n = lv === 3 ? 4 : 3, target = r.pick(SEMUA_S), M = buat(r, n, target) || buat(r, n, [true, true, true]), s = sifat(M);
      const bad = r.sample(SEMUA_S.filter((x) => x.join() !== s.join()), 4);
      return DK.teks(r, { stem: 'Pada $A=' + DK.set(deret(n)) + '$, diketahui $R$ = ' + DK.daftar(pasangan(M)) + '. Sifat $R$ adalah ….', ok: [ringkas(s), 'Benar. Ketiga sifat sudah diperiksa satu per satu.'],
        bad: bad.map((x) => [ringkas(x), 'Ada sifat yang salah dinilai. ' + bukti(M, x.findIndex((v, i) => v !== s[i]))]),
        intuition: 'Refleksif: semua punya panah ke diri sendiri. Simetris: setiap panah ada baliknya. Transitif: dua panah berurutan selalu punya jalan pintas.',
        steps: [bukti(M, 0), bukti(M, 1), bukti(M, 2)], hints: ['Periksa diagonal matriksnya.', 'Simetris berarti matriksnya sama terhadap diagonal.'], plot: matriks(M),
        check: () => { const ada = new Set(pasangan(M)); const d = deret(n); const P = (a, b) => ada.has('(' + a + ',' + b + ')'); const h = [d.every((a) => P(a, a)), d.every((a) => d.every((b) => !P(a, b) || P(b, a))), d.every((a) => d.every((b) => d.every((c) => !(P(a, b) && P(b, c)) || P(a, c))))]; return h.join() === s.join(); } });
    },
    pilih(r, lv) {
      const jenis = r.pick(lv === 1 ? [0, 1] : lv === 2 ? [1, 2] : [2, 3]), nama = ['refleksif', 'simetris', 'transitif', 'relasi ekuivalensi'][jenis];
      const lolos = (M) => (jenis === 3 ? sifat(M).every(Boolean) : sifat(M)[jenis]);
      const cari = (mau) => { for (let i = 0; i < 300; i++) { const t = r.pick(SEMUA_S), M = buat(r, 3, t); if (M && banyak(M) <= 6 && lolos(M) === mau && (jenis !== 3 || !mau || banyak(M) > 3)) return M; } return null; };
      const ok = cari(true), bad = [], seen = new Set([pasangan(ok).join()]);
      for (let i = 0; i < 30 && bad.length < 3; i++) { const M = cari(false), k = pasangan(M).join(); if (!seen.has(k)) { seen.add(k); bad.push(M); } }
      const teks = (M) => DK.daftar(pasangan(M));
      return DK.teks(r, { stem: 'Relasi pada $A=\\{1,2,3\\}$ yang merupakan **' + nama + '** adalah ….', ok: [teks(ok), 'Benar, relasi ini ' + nama + '.'],
        bad: bad.map((M) => [teks(M), bukti(M, jenis === 3 ? sifat(M).indexOf(false) : jenis)]),
        intuition: jenis === 3 ? 'Ekuivalensi artinya refleksif, simetris, **dan** transitif sekaligus. Cukup satu gagal, gugur.' : 'Untuk menggugurkan, cukup temukan satu pelanggaran.',
        steps: jenis === 3 ? [bukti(ok, 0), bukti(ok, 1), bukti(ok, 2)] : [bukti(ok, jenis), 'Pilihan lain punya paling sedikit satu pelanggaran.'],
        hints: ['Periksa pilihan satu per satu.', 'Cari pelanggaran, bukan pembenaran.'], plot: matriks(ok, 'Matriks jawaban yang benar'),
        check: () => lolos(ok) && bad.every((M) => !lolos(M)) });
    },
    tutup(r, lv) {
      const n = lv === 1 ? 3 : 4, tipe = r.pick(lv === 3 ? [2, 1] : [0, 1]);
      let M; do { M = acakM(r, n, 0.22); } while (banyak(M) < 2 || banyak(M) > 7 || sifat(M)[tipe]);
      const T = [tutupR, tutupS, tutupT][tipe](M), ans = banyak(T) - banyak(M), tambah = pasangan(T).filter((x) => !pasangan(M).includes(x));
      return SD.num(r, { stem: 'Pada $A=' + DK.set(deret(n)) + '$, $R$ = ' + DK.daftar(pasangan(M)) + '. Berapa pasangan **paling sedikit** yang harus ditambahkan agar $R$ menjadi ' + NAMA_S[tipe] + '?', ans,
        wrong: [[ans + 1, 'Ada pasangan yang ditambahkan padahal tidak diperlukan.'], [ans - 1, 'Masih ada satu pasangan yang kurang.'], [banyak(T), 'Itu banyak pasangan setelah ditambah.'], [n - ans, 'Periksa lagi pasangan mana yang hilang.'], [n, 'Sebagian pasangan sudah ada di $R$.']],
        okWhy: 'Benar, yang ditambahkan ada ' + ans + ' pasangan.', intuition: 'Tambahkan hanya yang diwajibkan oleh sifatnya. Untuk transitif, pasangan baru bisa memaksa pasangan lain lagi.',
        steps: ['Periksa syarat ' + NAMA_S[tipe] + ' pada pasangan yang ada.', 'Yang harus ditambah: ' + DK.daftar(tambah) + '.', 'Banyaknya $' + ans + '$.'],
        hints: [tipe === 0 ? 'Cek $(1,1),(2,2),\\dots$' : tipe === 1 ? 'Tiap $(a,b)$ butuh $(b,a)$.' : 'Tiap rantai butuh jalan pintas, ulangi sampai tidak ada yang baru.', 'Jangan menambah yang tidak diminta.'], plot: matriks(M, 'Matriks R sebelum ditambah'),
        check: () => { const Mb = salin(M); for (let berubah = true; berubah;) { berubah = false; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let wajib = false; if (tipe === 0) wajib = i === j; else if (tipe === 1) wajib = Mb[j][i]; else wajib = Mb[i].some((v, k) => v && Mb[k][j]); if (wajib && !Mb[i][j]) { Mb[i][j] = true; berubah = true; } } } return banyak(Mb) - banyak(M); } });
    },
    kelas(r, lv) {
      const m = r.int(2, 5), n = lv === 3 ? r.int(11, 30) : r.int(2 * m + 1, 16), a = r.int(1, m), tipe = r.pick(lv === 1 ? ['banyakKelas', 'isi'] : lv === 2 ? ['isi', 'pasang'] : ['pasang']);
      const d = deret(n), isi = d.filter((x) => (x - a) % m === 0);
      const ans = tipe === 'banyakKelas' ? m : tipe === 'isi' ? isi.length : deret(m).reduce((s, k) => { const u = d.filter((x) => x % m === k % m).length; return s + u * u; }, 0);
      const tanya = tipe === 'banyakKelas' ? 'Berapa banyak kelas ekuivalennya?' : tipe === 'isi' ? 'Berapa anggota kelas ekuivalen $[' + a + ']$?' : 'Berapa banyak pasangan terurut di dalam $R$?';
      return SD.num(r, { stem: 'Pada $A=\\{1,2,\\dots,' + n + '\\}$ didefinisikan $aRb \\iff a\\equiv b \\pmod{' + m + '}$. ' + tanya, ans,
        wrong: [[n, 'Itu banyak anggota $A$.'], [tipe === 'banyakKelas' ? m - 1 : m, 'Itu bukan yang ditanyakan. Perhatikan sisa baginya.'], [tipe === 'pasang' ? n * n : Math.floor(n / m), 'Periksa sisa pembagian yang anggotanya lebih banyak.'], [ans + 1, 'Kelebihan satu.']],
        okWhy: 'Benar.', intuition: 'Relasi ekuivalensi memotong himpunan menjadi kelompok yang tidak saling tumpang tindih. Di sini kelompoknya ditentukan sisa bagi.',
        steps: ['Sisa pembagian oleh $' + m + '$ ada $' + m + '$ macam, jadi ada $' + m + '$ kelas.', tipe === 'banyakKelas' ? 'Semua sisa muncul karena $n$ lebih besar dari $' + m + '$.' : tipe === 'isi' ? '$[' + a + ']$ = ' + DK.daftar(isi) + '.' : 'Ukuran tiap kelas: ' + deret(m).map((k) => d.filter((x) => x % m === k % m).length).join(', ') + '.', tipe === 'pasang' ? 'Jumlahkan kuadrat ukurannya: $' + ans + '$.' : 'Jawabannya $' + ans + '$.'],
        hints: ['Kelompokkan menurut sisa bagi.', 'Anggota satu kelas saling berelasi semua.'],
        check: () => { if (tipe === 'banyakKelas') return new Set(d.map((x) => x % m)).size; if (tipe === 'isi') return d.filter((x) => x % m === a % m).length; let c = 0; for (const x of d) for (const y of d) if ((x - y) % m === 0) c++; return c; } });
    },
  };
  DK.topik({ id: 'dk-relasi', grp: 'B', title: 'Relasi & Sifat-Sifatnya', blurb: 'Refleksif, simetris, transitif, dan relasi ekuivalensi',
    jenis: RE, level: [['sifat', 'pilih', 'tutup', 'kelas'], ['sifat', 'pilih', 'tutup', 'kelas'], ['sifat', 'pilih', 'tutup', 'kelas']] });

  // ======================================================= dk-fungsi
  const HURUF = ['a', 'b', 'c', 'd', 'e'];
  const JENIS = ['Injektif, tetapi tidak surjektif.', 'Surjektif, tetapi tidak injektif.', 'Bijektif (injektif dan surjektif).', 'Tidak injektif dan tidak surjektif.'];
  const kelompok = (peta, m) => { const inj = new Set(peta).size === peta.length, sur = new Set(peta).size === m; return inj && sur ? 2 : inj ? 0 : sur ? 1 : 3; };
  const lin = (a, b) => (a === 1 ? '' : a === -1 ? '-' : a) + 'x' + (b > 0 ? '+' + b : b < 0 ? b : '');
  const FU = {
    jenis(r) {
      const target = r.int(0, 3), [n, m] = [[3, 4], [4, 3], [r.pick([3, 4]), 0], [r.pick([3, 4]), r.pick([3, 4])]][target];
      const nb = target === 2 ? n : m;
      let peta; do { peta = deret(n, 0).map(() => r.int(0, nb - 1)); } while (kelompok(peta, nb) !== target);
      const A = deret(n), B = HURUF.slice(0, nb), psg = peta.map((j, i) => '(' + (i + 1) + ',' + B[j] + ')');
      return DK.teks(r, { stem: 'Fungsi $f:A\\to B$ dengan $A=' + DK.set(A) + '$, $B=' + DK.set(B) + '$, dan $f$ = ' + DK.daftar(psg) + '. Jenis $f$ adalah ….', ok: [JENIS[target], 'Benar.'],
        bad: JENIS.filter((_, i) => i !== target).map((t) => [t, 'Periksa lagi: apakah ada dua anggota $A$ berpasangan sama, dan apakah ada anggota $B$ yang tidak kebagian.']),
        intuition: 'Injektif: tidak ada rebutan pasangan. Surjektif: semua anggota $B$ kebagian. Bijektif: keduanya, pas satu lawan satu.',
        steps: ['Bayangan yang terpakai: $' + DK.set([...new Set(peta)].sort().map((j) => B[j])) + '$.', new Set(peta).size === n ? 'Semua bayangan berbeda, jadi injektif.' : 'Ada bayangan yang dipakai lebih dari sekali, jadi tidak injektif.', new Set(peta).size === nb ? 'Semua anggota $B$ terpakai, jadi surjektif.' : 'Ada anggota $B$ yang tidak terpakai, jadi tidak surjektif.'],
        hints: ['Lihat panah yang menuju titik sama.', 'Lihat anggota $B$ yang tidak dituju.'], plot: DK.panah(A, B, peta, 'Diagram panah f'),
        check: () => { const inj = A.every((_, i) => A.every((__, k) => i === k || peta[i] !== peta[k])), sur = B.every((_, j) => peta.includes(j)); return (inj && sur ? 2 : inj ? 0 : sur ? 1 : 3) === target; } });
    },
    komposisi(r, lv) {
      const a = r.int(2, 5), b = r.nz(-6, 6), c = r.int(2, 4), d = r.nz(-5, 5), kuadrat = lv > 1, k = r.int(-3, 5);
      const f = (x) => a * x + b, g = (x) => (kuadrat ? x * x + d : c * x + d), balik = lv === 3 && r.chance(0.5);
      const ans = balik ? g(f(k)) : f(g(k)), gt = kuadrat ? 'x^2' + (d > 0 ? '+' + d : d) : lin(c, d);
      const nama = balik ? '(g\\circ f)' : '(f\\circ g)', dalam = balik ? f : g, luar = balik ? g : f;
      return SD.num(r, { stem: 'Diketahui $f(x)=' + lin(a, b) + '$ dan $g(x)=' + gt + '$. Nilai $' + nama + '(' + k + ')$ adalah ….', ans, allowNeg: true,
        wrong: [[balik ? f(g(k)) : g(f(k)), 'Urutannya terbalik. Fungsi yang dekat dengan $x$ dikerjakan dulu.'], [f(k) + g(k), 'Komposisi bukan penjumlahan fungsi.'], [f(k) * g(k), 'Komposisi bukan perkalian fungsi.'], [dalam(k), 'Itu baru hasil fungsi pertama.']],
        okWhy: 'Benar.', intuition: 'Komposisi seperti dua mesin berurutan: keluaran mesin pertama menjadi masukan mesin kedua.',
        steps: ['Kerjakan yang dalam dulu: $' + (balik ? 'f' : 'g') + '(' + k + ')=' + dalam(k) + '$.', 'Masukkan ke fungsi luar: $' + (balik ? 'g' : 'f') + '(' + dalam(k) + ')=' + ans + '$.'],
        hints: ['$(f\\circ g)(x)=f(g(x))$.', 'Kerjakan dari dalam ke luar.'], check: () => luar(dalam(k)) });
    },
    invers(r, lv) {
      if (lv < 3) {
        const a = r.int(2, 7), b = r.nz(-9, 9), min = b > 0 ? '-' + b : '+' + -b, plus = b > 0 ? '+' + b : String(b);
        const calon = [[R`\frac{x` + plus + '}{' + a + '}', (x) => (x + b) / a, 'Tanda konstantanya harus dibalik saat pindah ruas.'], [lin(a, -b), (x) => a * x - b, 'Invers membalik operasi kali menjadi bagi.'], [R`\frac{x}{` + a + '}' + min, (x) => x / a - b, 'Konstanta dikurangkan dulu, baru dibagi.'], [R`\frac{1}{` + lin(a, b) + '}', (x) => 1 / (a * x + b), '$f^{-1}$ bukan kebalikan (satu per $f$).']];
        const inv = (x) => (x - b) / a;
        return DK.tex(r, { stem: 'Invers dari $f(x)=' + lin(a, b) + '$ adalah $f^{-1}(x)=$ ….', ok: [R`\frac{x` + min + '}{' + a + '}', 'Benar. Urutan operasinya dibalik.'], bad: calon.map(([t, , w]) => [t, w]),
          intuition: 'Invers membatalkan fungsi. Kalau $f$ mengali lalu menambah, inversnya mengurangi lalu membagi.',
          steps: ['Tulis $y=' + lin(a, b) + '$.', 'Pindahkan konstanta: $y' + min + '=' + a + 'x$.', 'Bagi dengan $' + a + '$, lalu tukar nama: $f^{-1}(x)=\\frac{x' + min + '}{' + a + '}$.'],
          hints: ['Selesaikan $y=f(x)$ untuk $x$.', 'Cek: $f(f^{-1}(x))=x$.'],
          check: () => [2, 5, 11].every((x) => Math.abs(a * inv(x) + b - x) < 1e-9) && calon.every(([, h]) => [2, 5, 11].some((x) => Math.abs(a * h(x) + b - x) > 1e-9)) });
      }
      const a = r.int(2, 6), b = r.int(1, 7), c = r.int(1, 6), f = (x) => (a * x + b) / (x - c);
      const pec = (atas, bawah) => R`\frac{` + atas + '}{' + bawah + '}';
      const calon = [[pec(lin(c, b), lin(1, a)), (x) => (c * x + b) / (x + a), 'Tanda pada penyebut keliru.'], [pec(lin(c, -b), lin(1, -a)), (x) => (c * x - b) / (x - a), 'Tanda pada pembilang keliru.'], [pec(lin(a, b), lin(1, -c)), (x) => f(x), 'Itu fungsi aslinya.'], [pec(lin(1, -c), lin(a, b)), (x) => 1 / f(x), 'Invers bukan pecahan yang dibalik.']];
      const inv = (x) => (c * x + b) / (x - a);
      return DK.tex(r, { stem: 'Invers dari $f(x)=' + pec(lin(a, b), lin(1, -c)) + '$, dengan $x\\ne' + c + '$, adalah ….', ok: [pec(lin(c, b), lin(1, -a)), 'Benar.'], bad: calon.map(([t, , w]) => [t, w]),
        intuition: 'Tulis $y=f(x)$, kalikan silang, lalu kumpulkan semua suku berisi $x$ di satu ruas.',
        steps: ['$y(x-' + c + ')=' + lin(a, b) + '$.', '$xy-' + (c === 1 ? '' : c) + 'y=' + lin(a, b) + '$.', 'Kumpulkan $x$: $x(y-' + a + ')=' + (c === 1 ? '' : c) + 'y+' + b + '$.', 'Jadi $f^{-1}(x)=' + pec(lin(c, b), lin(1, -a)) + '$.'],
        hints: ['Kalikan silang dulu.', 'Faktorkan $x$.'], check: () => [20, 35, 50].every((x) => Math.abs(f(inv(x)) - x) < 1e-7) && calon.every(([, h]) => [20, 35, 50].some((x) => Math.abs(f(h(x)) - x) > 1e-7)) });
    },
    banyak(r, lv) {
      const n = r.int(2, lv === 1 ? 3 : 4), m = r.int(n, n + (lv === 1 ? 3 : 2)), inj = lv > 1 && r.chance(0.6), ans = inj ? fakt(m) / fakt(m - n) : m ** n;
      return SD.num(r, { stem: 'Jika $|A|=' + n + '$ dan $|B|=' + m + '$, banyak fungsi ' + (inj ? '**injektif** ' : '') + 'dari $A$ ke $B$ adalah ….', ans,
        wrong: [[n ** m, 'Basis dan pangkatnya tertukar.'], [n * m, 'Pilihan tiap anggota dikalikan, bukan dikali sekali.'], [inj ? m ** n : fakt(m) / fakt(m - n), inj ? 'Itu banyak semua fungsi, termasuk yang tidak injektif.' : 'Itu hanya fungsi injektif.'], [fakt(m), 'Hanya $' + n + '$ anggota yang perlu dipasangkan.']],
        okWhy: 'Benar.', intuition: 'Tiap anggota $A$ memilih satu pasangan di $B$. Kalau injektif, pasangan yang sudah diambil tidak boleh dipakai lagi.',
        steps: ['Anggota pertama punya $' + m + '$ pilihan.', inj ? 'Berikutnya $' + (m - 1) + '$ pilihan, dan seterusnya sampai ' + n + ' anggota.' : 'Setiap anggota lain juga punya $' + m + '$ pilihan.', 'Hasilnya $' + (inj ? deret(n, 0).map((i) => m - i).join('\\cdot') : m + '^{' + n + '}') + '=' + ans + '$.'],
        hints: ['Aturan perkalian.', inj ? 'Pilihan berkurang satu tiap langkah.' : 'Pilihan tiap anggota bebas.'],
        check: () => { let c = 0; for (let k = 0; k < m ** n; k++) { let x = k; const v = []; for (let i = 0; i < n; i++) { v.push(x % m); x = Math.floor(x / m); } if (!inj || new Set(v).size === n) c++; } return c; } });
    },
  };
  DK.topik({ id: 'dk-fungsi', grp: 'B', title: 'Fungsi & Komposisi', blurb: 'Injektif, surjektif, bijektif, komposisi, dan invers',
    jenis: FU, level: [['jenis', 'komposisi', 'invers', 'banyak'], ['jenis', 'komposisi', 'invers', 'banyak'], ['jenis', 'komposisi', 'invers', 'banyak']] });

  // ---------- materi ----------
  SD.materi('dk-himpunan', {
    intuisi: R`Himpunan adalah kumpulan benda yang jelas keanggotaannya. Bayangkan daftar peserta dua klub: **irisan** adalah yang ikut keduanya, **gabungan** yang ikut salah satu atau keduanya, **selisih** yang ikut klub A saja, dan **komplemen** yang tidak ikut klub A.`,
    konteks: R`Operasi $\texttt{JOIN}$ dan $\texttt{UNION}$ di basis data, tipe data set di pemrograman, hak akses pengguna, dan menghitung survei yang datanya tumpang tindih.`,
    rumus: [
      [R`|A\cup B|=|A|+|B|-|A\cap B|`, R`Irisan terhitung dua kali, jadi dikurangi sekali.`, 'Inklusi-eksklusi dua himpunan'],
      [R`(A\cup B)^c=A^c\cap B^c`, R`De Morgan versi himpunan.`, 'Hukum De Morgan himpunan'],
      [R`|\mathcal P(A)|=2^{|A|}`, R`Banyak himpunan bagian, termasuk kosong dan $A$ sendiri.`, 'Banyak himpunan bagian'],
      [R`|A\times B|=|A|\cdot|B|`, R`Banyak pasangan terurut.`, 'Hasil kali Cartesius'],
    ],
    contoh: [
      { judul: 'Survei bahasa', soal: R`$30$ orang bisa Python, $25$ bisa Java, $10$ keduanya, dari $50$ orang. Berapa yang tidak bisa keduanya?`, grafik: SD.fig(Fig.venn({ n: 2, names: ['P', 'J'], counts: { P: 20, PJ: 10, J: 15, '': 5 } }), R`Isi dari tengah: 10, lalu 20 dan 15.`),
        langkah: [[R`|P\cup J|=30+25-10=45`, 'Kurangi yang terhitung dua kali.'], [R`50-45=5`, 'Sisanya di luar kedua lingkaran.'], [R`20+10+15+5=50`, 'Periksa: jumlah semua daerah sama dengan total.']], hasil: R`$5$ orang.`, cek: () => 50 - (30 + 25 - 10) === 5 && 20 + 10 + 15 + 5 === 50 },
      { judul: 'Himpunan bagian', soal: R`Sebutkan semua himpunan bagian $\{a,b,c\}$.`, grafik: SD.fig(tb(['Ukuran', 'Anggota', 'Banyak'], [[0, '∅', 1], [1, 'a, b, c', 3], [2, 'ab, ac, bc', 3], [3, 'abc', 1]], 'Dikelompokkan menurut ukuran'), R`Totalnya $8=2^3$.`),
        langkah: [[R`2\times2\times2`, 'Tiap anggota: ikut atau tidak.'], [R`1+3+3+1=8`, 'Hitung per ukuran.'], [R`2^3=8`, 'Cocok dengan rumus.']], hasil: R`Ada $8$ himpunan bagian.`, cek: () => 1 + 3 + 3 + 1 === 2 ** 3 },
    ],
    jebakan: [[R`$|A\cup B|=|A|+|B|$ selalu.`, R`Hanya jika $A$ dan $B$ saling lepas.`], [R`$A-B=B-A$.`, R`Urutan selisih penting.`], [R`$\{\varnothing\}$ sama dengan $\varnothing$.`, R`$\{\varnothing\}$ punya satu anggota, $\varnothing$ tidak punya.`]],
    pra: ['smp7-himpunan', 'sd4-faktor'], lanjut: ['dk-relasi', 'dk-fungsi'],
  });
  const lebih = [[false, true, true], [false, false, true], [false, false, false]], sama2 = deret(3).map((a) => deret(3).map((b) => (a - b) % 2 === 0));
  SD.materi('dk-relasi', {
    intuisi: R`**Relasi** adalah daftar pasangan "siapa berhubungan dengan siapa": berteman, lebih kecil dari, satu kelas. Secara matematis, relasi pada $A$ adalah himpunan bagian dari $A\times A$. Sifatnya menentukan perilaku hubungan itu: pertemanan itu simetris, "lebih tua dari" tidak.`,
    konteks: R`Tabel relasional di basis data, pengurutan data, pengelompokan (kelas ekuivalen), dan graf berarah.`,
    rumus: [
      [R`\forall a:\ (a,a)\in R`, R`Setiap anggota berelasi dengan dirinya sendiri.`, 'Sifat refleksif'],
      [R`(a,b)\in R\Rightarrow(b,a)\in R`, R`Setiap panah punya panah balik.`, 'Sifat simetris'],
      [R`(a,b),(b,c)\in R\Rightarrow(a,c)\in R`, R`Dua langkah selalu bisa dipersingkat jadi satu.`, 'Sifat transitif'],
      [R`[a]=\{x\in A : xRa\}`, R`Berlaku bila $R$ refleksif, simetris, dan transitif.`, 'Kelas ekuivalen'],
    ],
    contoh: [
      { judul: 'Relasi "kurang dari"', soal: R`Sifat apa yang dimiliki $<$ pada $\{1,2,3\}$?`, grafik: SD.fig(matriks(lebih), R`Diagonalnya nol dan tidak simetris.`),
        langkah: [[R`1<1 \text{ salah}`, 'Tidak refleksif.'], [R`1<2 \text{ tetapi } 2\not<1`, 'Tidak simetris.'], [R`1<2,\ 2<3\Rightarrow1<3`, 'Transitif.']], hasil: R`Hanya transitif.`, cek: () => sifat(lebih).join() === 'false,false,true' },
      { judul: 'Sama paritas', soal: R`$aRb$ jika $a-b$ genap, pada $\{1,2,3\}$. Apakah ekuivalensi?`, grafik: SD.fig(matriks(sama2), R`Polanya simetris terhadap diagonal.`),
        langkah: [[R`a-a=0`, 'Nol genap, jadi refleksif.'], [R`a-b \text{ genap}\Rightarrow b-a \text{ genap}`, 'Simetris.'], [R`(a-b)+(b-c)=a-c`, 'Jumlah dua genap tetap genap, jadi transitif.']], hasil: R`Ya. Kelasnya $\{1,3\}$ dan $\{2\}$.`, cek: () => sifat(sama2).every(Boolean) },
    ],
    jebakan: [[R`Cukup satu $(a,a)$ untuk refleksif.`, R`**Semua** anggota $A$ harus punya $(a,a)$.`], [R`Antisimetris berarti tidak simetris.`, R`Itu dua konsep berbeda; sebuah relasi bisa memiliki keduanya.`], [R`Relasi tanpa rantai tidak transitif.`, R`Kalau tidak ada rantai yang melanggar, ia transitif.`]],
    pra: ['dk-himpunan', 'smp8-fungsi'], lanjut: ['dk-fungsi', 'dk-graf'],
  });
  SD.materi('dk-fungsi', {
    intuisi: R`Fungsi adalah mesin yang memberi **tepat satu** keluaran untuk setiap masukan. **Injektif** berarti keluaran tidak pernah kembar, **surjektif** berarti semua target tercapai, dan **bijektif** berarti keduanya sehingga mesinnya bisa dijalankan mundur.`,
    konteks: R`Fungsi hash, enkripsi (harus bisa dibalik), pemetaan data, dan komposisi fungsi pada pemrograman fungsional.`,
    rumus: [
      [R`f(x_1)=f(x_2)\Rightarrow x_1=x_2`, R`Tidak ada dua masukan berbeda dengan keluaran sama.`, 'Syarat injektif'],
      [R`\forall y\in B,\ \exists x\in A:\ f(x)=y`, R`Setiap anggota kodomain dituju.`, 'Syarat surjektif'],
      [R`(f\circ g)(x)=f(g(x))`, R`Kerjakan $g$ dulu, baru $f$.`, 'Komposisi fungsi'],
      [R`f(f^{-1}(y))=y`, R`Invers hanya ada bila $f$ bijektif.`, 'Sifat fungsi invers'],
    ],
    contoh: [
      { judul: 'Membaca diagram panah', soal: R`$f=\{(1,a),(2,b),(3,a)\}$ dari $\{1,2,3\}$ ke $\{a,b\}$. Jenisnya?`, grafik: SD.fig(DK.panah([1, 2, 3], ['a', 'b'], [0, 1, 0]), R`Dua panah menuju $a$.`),
        langkah: [[R`f(1)=f(3)=a`, 'Ada keluaran kembar: tidak injektif.'], [R`\{a,b\} \text{ terpakai}`, 'Semua target tercapai: surjektif.'], [R`\text{bukan bijektif}`, 'Bijektif butuh keduanya.']], hasil: R`Surjektif, tidak injektif.`, cek: () => kelompok([0, 1, 0], 2) === 1 },
      { judul: 'Invers dan komposisi', soal: R`$f(x)=2x+3$. Cari $f^{-1}$ lalu periksa.`, grafik: SD.fig(tb(['x', 'f(x)', 'invers f(x)'], [1, 2, 4].map((x) => [x, 2 * x + 3, x]), 'Invers mengembalikan ke awal'), R`Kolom pertama dan ketiga sama.`),
        langkah: [[R`y=2x+3`, 'Tulis fungsinya.'], [R`x=\frac{y-3}{2}`, 'Selesaikan untuk x.'], [R`f(f^{-1}(x))=2\cdot\frac{x-3}{2}+3=x`, 'Komposisi keduanya kembali ke x.']], hasil: R`$f^{-1}(x)=\dfrac{x-3}{2}$`, cek: () => [1, 2, 4].every((x) => (2 * x + 3 - 3) / 2 === x) },
    ],
    jebakan: [[R`$f\circ g=g\circ f$.`, R`Umumnya berbeda; urutan penting.`], [R`$f^{-1}(x)=\dfrac1{f(x)}$.`, R`Invers membatalkan fungsi, bukan membalik pecahan.`], [R`Semua fungsi punya invers.`, R`Hanya fungsi bijektif.`]],
    pra: ['smp8-fungsi', 'sma10-fungsi', 'dk-himpunan'], lanjut: ['dk-modulo'],
  });
})();
