/* sd_tambah.js: Bilangan Romawi. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const gen = (J, level) => (r, lv) => J[r.pick(level[lv - 1])](r, lv);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // contoh: [judul, soal, kepalaTabel, barisTabel, langkah, hasil, cek]
  const materi = (id, m) => SD.materi(id, Object.assign({}, m, { contoh: m.contoh.map(([judul, soal, head, rows, langkah, hasil, cek]) => ({ judul, soal, grafik: Fig.table({ head, rows, alt: judul }), langkah, hasil, cek })) }));
  const angka = (r, o) => SD.num(r, Object.assign({ okWhy: 'Benar.' }, o));

  const TBL = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const rom = (n) => { let s = ''; for (const [v, t] of TBL) while (n >= v) { s += t; n -= v; } return s; };
  const nilai = (s) => { const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; return s.split('').reduce((t, c, i) => t + (V[c] < (V[s[i + 1]] || 0) ? -V[c] : V[c]), 0); };
  const BATAS = [[2, 60], [20, 400], [100, 3000]];
  const langkah = (n) => TBL.reduce((a, [v, t]) => { while (a.sisa >= v) { a.s.push(t + ' = ' + v); a.sisa -= v; } return a; }, { sisa: n, s: [] }).s.join(', ');
  const J = {
    baca(r, lv) { const n = r.int(...BATAS[lv - 1]), s = rom(n);
      return angka(r, { stem: 'Bilangan Romawi **' + s + '** sama dengan ….', ans: n, wrong: [[n + 2, 'Hitung lagi tiap lambangnya.'], [n - 2, 'Huruf kecil di depan huruf besar artinya dikurangi.'], [n + 10, 'Periksa puluhannya.'], [n + 20, 'Lambang di kiri yang lebih kecil harus dikurangkan.']], intuition: 'Baca dari kiri. Lambang kecil di depan lambang besar dikurangi, selain itu dijumlah.', steps: ['Pecah ' + s + ': ' + langkah(n) + '.', 'Jumlahnya ' + n + '.'], hints: ['I=1, V=5, X=10, L=50, C=100, D=500, M=1000.', 'Perhatikan pasangan seperti IV, IX, XL, XC.'], check: () => nilai(s) }); },
    tulis(r, lv) { const n = r.int(...BATAS[lv - 1]), s = rom(n), lain = r.shuffle([n + 1, n - 1, n + 5, n - 5, n + 10, n + 9, n + 11]).filter((x) => x > 0);
      return SD.mc(r, { stem: 'Lambang Romawi dari **' + n + '** adalah ….', ok: { text: s, why: 'Benar. ' + langkah(n) + '.' }, bad: lain.slice(0, 4).map((x) => ({ text: rom(x), why: rom(x) + ' bernilai ' + x + '.' })), accept: null, intuition: 'Ambil lambang terbesar yang masih muat, kurangkan, ulangi sampai habis.', steps: ['Mulai dari lambang terbesar yang tidak melebihi ' + n + '.', 'Hasilnya ' + s + ': ' + langkah(n) + '.'], hints: ['Pisahkan ribuan, ratusan, puluhan, satuan.', '4 ditulis IV, 9 ditulis IX.'], check: () => nilai(s) === n }); },
    hitung(r, lv) { const a = r.int(...BATAS[lv - 1]), b = r.int(2, Math.min(a, BATAS[lv - 1][1])), tambah = r.chance(0.6) || a === b, n = tambah ? a + b : a - b;
      return angka(r, { stem: 'Hasil **' + rom(a) + (tambah ? ' + ' : ' − ') + rom(b) + '** dalam angka biasa adalah ….', ans: n, wrong: [[tambah ? a - b : a + b, 'Operasinya terbalik.'], [n + 10, 'Periksa puluhannya.'], [n - 1, 'Ada satu I yang terlewat.'], [n + 2, 'Periksa lambang yang dikurangkan.']], intuition: 'Ubah dulu ke angka biasa, hitung, selesai.', steps: [rom(a) + ' = ' + a + ' dan ' + rom(b) + ' = ' + b + '.', a + (tambah ? ' + ' : ' − ') + b + ' = ' + n + '.'], hints: ['Ubah satu per satu.', 'Baru dihitung.'], check: () => (tambah ? nilai(rom(a)) + nilai(rom(b)) : nilai(rom(a)) - nilai(rom(b))) }); },
  };
  SD.topic({ id: 'sd4-romawi', cls: 4, title: 'Bilangan Romawi', blurb: 'Membaca, menulis, dan menghitung dengan lambang I V X L C D M', gen: gen(J, [['baca', 'tulis'], ['baca', 'tulis', 'hitung'], ['baca', 'tulis', 'hitung']]) });
  materi('sd4-romawi', {
    intuisi: 'Bilangan Romawi memakai huruf sebagai lambang: **I**=1, **V**=5, **X**=10, **L**=50, **C**=100, **D**=500, **M**=1000. Lambang biasanya dijumlahkan dari kiri. Bila lambang kecil berada di depan lambang besar, ia justru dikurangkan.',
    konteks: 'Angka di jam dinding, nomor bab buku, abad (abad XXI), dan nama raja atau acara tahunan.',
    rumus: [['VI = 5 + 1 = 6', 'Kecil di belakang berarti ditambah.', 'Aturan tambah'], ['IV = 5 − 1 = 4', 'Kecil di depan berarti dikurangi.', 'Aturan kurang']],
    contoh: [
      ['Membaca', 'Berapa nilai XLIV?', ['Bagian', 'Nilai'], [['XL', 40], ['IV', 4]], [['XL = 40', 'X di depan L.'], ['IV = 4', 'I di depan V.'], ['40 + 4 = 44', 'Jumlahkan.']], '44', () => nilai('XLIV') === 44],
      ['Menulis', 'Tulis 2027 dalam angka Romawi.', ['Bagian', 'Lambang'], [[2000, 'MM'], [20, 'XX'], [7, 'VII']], [['2000 = MM', 'Ribuan.'], ['20 = XX', 'Puluhan.'], ['7 = VII', 'Satuan.']], 'MMXXVII', () => rom(2027) === 'MMXXVII'],
    ],
    jebakan: [['IIII untuk 4.', 'Lambang yang sama paling banyak tiga berurutan; 4 ditulis IV.'], ['IC untuk 99.', 'I hanya boleh di depan V dan X; 99 ditulis XCIX.'], ['VV untuk 10.', 'V, L, D tidak diulang; 10 ditulis X.']],
    pra: ['sd3-hitung'], lanjut: ['smp7-basis'],
  });
})();
