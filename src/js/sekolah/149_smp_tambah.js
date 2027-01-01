/* smp_tambah.js: bilangan basis (biner, oktal, heksadesimal). */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const gen = (J, level) => (r, lv) => J[r.pick(level[lv - 1])](r, lv);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // contoh: [judul, soal, kepalaTabel, barisTabel, langkah, hasil, cek]
  const materi = (id, m) => SD.materi(id, Object.assign({}, m, { contoh: m.contoh.map(([judul, soal, head, rows, langkah, hasil, cek]) => ({ judul, soal, grafik: Fig.table({ head, rows, alt: judul }), langkah, hasil, cek })) }));
  const angka = (r, o) => SD.num(r, Object.assign({ okWhy: 'Benar.' }, o));

  const NAMA = { 2: 'biner', 8: 'oktal', 16: 'heksadesimal' };
  const st = (n, b) => n.toString(b).toUpperCase();
  const tulis = (n, b) => st(n, b) + '_{' + b + '}';
  const T = (s) => R`\text{` + s + '}';
  const pil = (n, b) => ({ tex: T(st(n, b)) + '_{' + b + '}', why: 'Nilainya ' + n + ' dalam desimal.' });
  const horner = (s, b) => s.split('').reduce((t, c) => t * b + parseInt(c, b), 0);
  const pilihB = (r, lv) => r.pick(lv === 1 ? [2] : lv === 2 ? [2, 8] : [2, 8, 16]);
  const MAKS = [40, 255, 1023];
  const J = {
    keDes(r, lv) { const b = pilihB(r, lv), n = r.int(3, MAKS[lv - 1]), s = st(n, b);
      return angka(r, { stem: 'Nilai desimal dari $' + T(s) + '_{' + b + '}$ (' + NAMA[b] + ') adalah ….', ans: n, wrong: [[n + 1, 'Periksa digit paling kanan.'], [n - 1, 'Periksa digit paling kanan.'], [n * 2, 'Pangkatnya mulai dari 0, bukan 1.'], [n + b, 'Ada nilai tempat yang terhitung lebih.']], intuition: 'Tiap posisi bernilai pangkat dari basisnya, mulai dari pangkat 0 di paling kanan.', steps: ['Kalikan tiap digit dengan pangkat $' + b + '$ sesuai posisinya.', 'Jumlahnya $' + n + '$.'], hints: ['Nilai tempatnya $1, ' + b + ', ' + b * b + ', \\dots$', 'Kerjakan dari kanan.'], check: () => horner(s, b) }); },
    dariDes(r, lv) { const b = pilihB(r, lv), n = r.int(3, MAKS[lv - 1]);
      return SD.mc(r, { stem: 'Bentuk ' + NAMA[b] + ' (basis $' + b + '$) dari $' + n + '$ adalah ….', ok: Object.assign(pil(n, b), { why: 'Benar.' }), bad: r.shuffle([n + 1, n - 1, n + 2, n + b, n - 2, n + 2 * b]).filter((x) => x > 0).slice(0, 4).map((x) => pil(x, b)), accept: null, intuition: 'Bagi berulang dengan basisnya; sisa-sisanya dibaca dari bawah ke atas.', steps: ['Bagi $' + n + '$ dengan $' + b + '$, catat sisanya, ulangi sampai hasil baginya $0$.', 'Dibaca terbalik: $' + T(st(n, b)) + '_{' + b + '}$.'], hints: ['Sisa pertama adalah digit paling kanan.', b === 16 ? 'A=10 sampai F=15.' : 'Digitnya harus di bawah ' + b + '.'], check: () => horner(st(n, b), b) === n }); },
    jumlah(r, lv) { const b = pilihB(r, lv), x = r.int(3, MAKS[lv - 1]), y = r.int(3, MAKS[lv - 1]), n = x + y;
      return SD.mc(r, { stem: 'Hasil $' + T(st(x, b)) + '_{' + b + '}+' + T(st(y, b)) + '_{' + b + '}$ dalam basis $' + b + '$ adalah ….', ok: Object.assign(pil(n, b), { why: 'Benar.' }), bad: r.shuffle([n + 1, n - 1, n + b, n - b, n + 2]).filter((v) => v > 0).slice(0, 4).map((v) => pil(v, b)), accept: null, intuition: 'Menyimpan terjadi saat jumlah satu kolom mencapai basisnya, bukan saat mencapai 10.', steps: ['Dalam desimal: $' + x + '+' + y + '=' + n + '$.', 'Kembalikan ke basis $' + b + '$: $' + T(st(n, b)) + '_{' + b + '}$.'], hints: ['Boleh diubah ke desimal dulu.', 'Atau jumlahkan per kolom.'], check: () => horner(st(x, b), b) + horner(st(y, b), b) === n }); },
  };
  SD.topic({ id: 'smp7-basis', cls: 7, title: 'Bilangan basis: biner, oktal, heksadesimal', blurb: 'Mengubah basis bilangan dan menjumlahkan dalam basis 2, 8, dan 16', gen: gen(J, [['keDes', 'dariDes', 'jumlah'], ['keDes', 'dariDes', 'jumlah'], ['keDes', 'dariDes', 'jumlah']]) });
  materi('smp7-basis', {
    intuisi: 'Kita biasa menulis angka dalam **basis 10**: tiap posisi bernilai 1, 10, 100, dan seterusnya. Basis lain bekerja sama persis, hanya pengalinya berbeda. **Biner** memakai 2 (digit 0 dan 1), **oktal** 8, dan **heksadesimal** 16 dengan huruf A sampai F.',
    konteks: 'Cara komputer menyimpan data, kode warna di web, alamat memori, dan izin berkas.',
    rumus: [[R`(d_k\ldots d_1d_0)_b=\sum d_i\,b^i`, 'Digit dikali pangkat basis.', 'Nilai tempat'], [R`1111_2=F_{16}`, 'Empat bit sama dengan satu digit heksa.', 'Jalan pintas']],
    contoh: [
      ['Biner ke desimal', R`Ubah $1011_2$ ke desimal.`, ['8', '4', '2', '1'], [[1, 0, 1, 1]], [['8+0+2+1', 'Ambil nilai tempat yang digitnya 1.'], ['=11', 'Jumlahkan.'], [R`1011_2=11`, 'Selesai.']], '11', () => parseInt('1011', 2) === 11],
      ['Desimal ke biner', R`Ubah $13$ ke biner.`, ['Bagi 2', 'Sisa'], [[13, 1], [6, 0], [3, 1], [1, 1]], [[R`13=2\cdot6+1`, 'Sisa pertama.'], [R`6=2\cdot3+0`, 'Lanjutkan.'], [R`3=2\cdot1+1`, 'Sampai habis.']], '1101', () => (13).toString(2) === '1101'],
    ],
    jebakan: [['Sisa dibaca dari atas ke bawah.', 'Dibaca dari bawah ke atas.'], [R`$10_2$ sama dengan sepuluh.`, 'Nilainya dua.'], ['Digit 8 boleh ada di oktal.', 'Oktal hanya memakai 0 sampai 7.']],
    pra: ['sd5-persen'], lanjut: ['dk-gerbang'],
  });
})();
