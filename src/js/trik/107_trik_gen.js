/* trik_gen.js: tujuh topik + generator soal acak tanpa batas (Mudah, Sedang, Sulit). */
(function () {
  const KC = globalThis.KC, SD = KC.SD, TF = KC.TF, Fig = KC.Fig, id = SD.id;
  const par = (v) => (v < 0 ? '(' + id(v) + ')' : id(v));
  const num = (r, o) => SD.num(r, Object.assign({ allowNeg: o.ans < 0 || o.allowNeg }, o));
  const fact = (n) => { let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const dec = (v) => Math.round(v * 1e6) / 1e6;

  // ---------- 1. porogapit ----------
  KC.trikTopic('trik-porogapit', 'Pembagian bersusun (porogapit)', 'Membagi puluhan sampai ribuan dengan tangan, termasuk nol di hasil bagi, sisa, dan hasil desimal', (r, lv) => {
    const kind = lv === 1 ? 'bulat' : lv === 2 ? r.pick(['bulat', 'nol', 'sisa']) : r.pick(['nol', 'sisa', 'desimal', 'besar']);
    let d, q, n, rest = 0;
    if (kind === 'bulat') { d = r.int(2, 9); q = lv === 1 ? r.int(12, 49) : r.int(102, 299); n = d * q; }
    else if (kind === 'nol') { d = r.int(3, 9); q = r.int(1, 8) * 100 + r.int(1, 9); n = d * q; }
    else if (kind === 'sisa') { d = r.int(4, 9); q = r.int(14, 130); rest = r.int(1, d - 1); n = d * q + rest; }
    else if (kind === 'besar') { d = r.pick([12, 15, 16, 24, 25]); q = r.int(105, 380); n = d * q; }
    else { d = r.pick([4, 5, 8]); n = d * r.int(6, 60) + r.int(1, d - 1); }
    const R = TF.divide(n, d, kind === 'desimal' ? 4 : 0);
    const steps = R.steps.map((s, i) => 'Langkah ' + (i + 1) + ': ' + s.cur + ' ÷ ' + d + ' = ' + s.q + '. Kali balik ' + s.q + ' × ' + d + ' = ' + s.p + ', lalu ' + s.cur + ' − ' + s.p + ' = ' + s.r + '.' + (s.q === 0 ? ' **Angka 0 ini wajib ditulis** di hasil bagi.' : ''));
    const hints = ['Mulai dari angka paling kiri. Ambil cukup angka sampai bisa dibagi ' + d + '.', 'Ulangi empat gerakan: bagi, kali, kurang, turunkan.'];
    const plot = TF.porogapit(n, d, { dec: kind === 'desimal' ? 4 : 0 });
    const base = { intuition: 'Porogapit memecah pembagian besar menjadi pembagian kecil, satu angka demi satu angka, dari kiri ke kanan. Setiap angka yang diturunkan **harus** menghasilkan satu angka di hasil bagi, walaupun angkanya 0.', steps, hints, plot };
    if (kind === 'sisa') return num(r, Object.assign(base, { stem: 'Berapa **sisa** dari $' + n + '\\div ' + d + '$?', ans: rest, wrong: [[q, 'Itu hasil baginya, yang ditanya sisanya.'], [d - rest, 'Itu kekurangan agar habis dibagi, bukan sisa.'], [rest + 1, 'Pengurangan terakhir meleset satu.'], [rest + d, 'Sisa harus lebih kecil dari pembagi. Berarti hasil baginya masih kurang 1.']], okWhy: n + ' = ' + d + ' × ' + q + ' + ' + rest + '.', check: () => n % d }));
    if (kind === 'desimal') { const ans = dec(n / d); return num(r, Object.assign(base, { stem: 'Hitung $' + n + '\\div ' + d + '$ (tulis dalam desimal).', ans, wrong: [[Math.floor(n / d), 'Perhitungan berhenti saat masih ada sisa. Beri koma, turunkan 0, lalu lanjutkan.'], [dec(Math.floor(n / d) + (n % d) / 10), 'Sisa ditempel langsung di belakang koma. Sisa harus dibagi lagi dengan ' + d + '.'], [dec(ans * 10), 'Letak koma bergeser satu tempat.'], [dec(ans + 0.1), 'Ada satu angka desimal yang meleset.']], okWhy: 'Hasil bagi ' + R.text + '.', check: () => (n * 1000000) / d / 1000000 })); }
    const noZero = Number(String(q).replace(/0/g, ''));
    return num(r, Object.assign(base, { stem: 'Hitung $' + n + '\\div ' + d + '$.', ans: q, wrong: [[noZero, 'Angka 0 di tengah hasil bagi terlewat. Saat angka yang diturunkan belum cukup dibagi ' + d + ', tulis 0.'], [q + 10, 'Angka puluhan hasil bagi kelebihan 1.'], [q - 1, 'Angka terakhir kurang 1. Cek dengan kali balik.'], [q * 10, 'Ada satu angka 0 berlebih di hasil bagi.']], okWhy: 'Cek kali balik: ' + q + ' × ' + d + ' = ' + n + '.', check: () => { let k = 0, s = n; while (s >= d * 100) { s -= d * 100; k += 100; } while (s >= d) { s -= d; k++; } return k; } }));
  });

  // ---------- 2. perkalian bertingkat ----------
  KC.trikTopic('trik-perkalian', 'Perkalian bertingkat (bersusun)', 'Mengalikan bilangan 2 sampai 4 digit ke bawah: simpanan, nilai tempat, dan baris yang menjorok', (r, lv) => {
    let a, b;
    if (lv === 1) { a = r.int(23, 98); b = r.int(3, 9); }
    else if (lv === 2) { a = r.int(23, 98); b = r.int(12, 68); }
    else if (r.chance(0.5)) { a = r.int(1, 9) * 100 + r.int(1, 9); b = r.int(13, 79); }
    else { a = r.int(123, 987); b = r.int(102, 409); }
    const ans = a * b, P = TF.mulParts(a, b);
    const steps = P.map((p) => 'Kalikan ' + a + ' dengan angka **' + p.m + '** (nilainya ' + p.m * Math.pow(10, p.j) + '): ' + p.cols.map((c) => c.x + '×' + c.m + (c.cin ? '+' + c.cin : '') + '=' + c.v + (c.cout ? ' (tulis ' + c.write + ', simpan ' + c.cout + ')' : '')).join(', ') + '. Barisnya: ' + p.value + '.');
    if (P.length > 1) steps.push('Jumlahkan semua baris: ' + P.map((p) => p.value).join(' + ') + ' = ' + ans + '.');
    else steps.push('Hasil akhirnya ' + ans + '.');
    const noShift = P.reduce((s, p) => s + a * p.m, 0);
    return num(r, { stem: 'Hitung $' + a + '\\times ' + b + '$ dengan cara bersusun.', ans, wrong: [[noShift, 'Baris puluhan/ratusan tidak digeser ke kiri. Tambahkan 0 penahan tempat.'], [ans - 10, 'Ada angka simpanan yang lupa ditambahkan.'], [ans + 100, 'Simpanan ditambahkan di kolom yang salah.'], [a * (b - 1), 'Kurang satu kelompok ' + a + '.']], okWhy: 'Benar, ' + a + ' × ' + b + ' = ' + id(ans) + '.', intuition: 'Mengalikan dengan ' + b + ' sama dengan mengalikan dengan tiap nilai tempatnya lalu dijumlahkan. Itu sebabnya baris puluhan diawali 0.', steps, hints: ['Kerjakan dari angka satuan pengali.', 'Saat mengalikan dengan angka puluhan, tulis 0 dulu di paling kanan.'], plot: TF.kali(a, b), check: () => { let s = 0, x = a, y = b; while (y > 0) { if (y % 2) s += x; x *= 2; y = Math.floor(y / 2); } return s; } });
  });

  // ---------- 3. bilangan negatif ----------
  KC.trikTopic('trik-negatif', 'Operasi bilangan negatif menyeluruh', 'Aturan tanda tambah, kurang, kali, bagi, dan beda antara −x² dan (−x)²', (r, lv) => {
    const kind = r.pick(lv === 1 ? ['tambah', 'kurang'] : lv === 2 ? ['kurang', 'kali', 'bagi', 'pangkat'] : ['campur', 'pangkat', 'campur']);
    const a = r.int(2, 15), b = r.int(2, 12), c = r.int(2, 6);
    let tex, ans, wrong, steps, plot, check;
    if (kind === 'tambah') { const x = -a, y = r.chance(0.5) ? b : -b; ans = x + y; check = () => (y >= 0 ? y - a : -(a + Math.abs(y))); tex = x + '+' + (y < 0 ? '(' + y + ')' : y); wrong = [[-ans, 'Tanda hasil terbalik. Tanda mengikuti bilangan yang jaraknya dari nol lebih jauh.'], [y < 0 ? x - y : x - y, y < 0 ? 'Menambah bilangan negatif sama dengan mengurangi, jadi geraknya ke kiri.' : 'Ini dikurangi, padahal soalnya ditambah.'], [a + b, 'Tanda negatif diabaikan.'], [ans + 1, 'Hitungan loncatan meleset satu.']]; steps = ['Mulai di ' + id(x) + ' pada garis bilangan.', (y > 0 ? 'Ditambah positif: loncat ke kanan ' + y : 'Ditambah negatif: loncat ke kiri ' + -y) + ' langkah, sampai di ' + id(ans) + '.']; }
    else if (kind === 'kurang') { const x = r.chance(0.5) ? a : -a; ans = x + b; check = () => x - -b; tex = x + '-(-' + b + ')'; wrong = [[x - b, 'Minus bertemu minus berubah menjadi plus: a − (−b) = a + b.'], [-ans, 'Tanda hasil terbalik.'], [Math.abs(x) + b, 'Tanda negatif pada bilangan pertama hilang.'], [ans - 1, 'Hitungan meleset satu.']]; steps = ['Ubah dua minus yang berdempetan menjadi plus: ' + id(x) + ' + ' + b + '.', 'Hasilnya ' + id(ans) + '.']; }
    else if (kind === 'kali') { const sx = r.pick([1, -1]); const x = sx * a, y = -b; ans = x * y; check = () => -sx * a * b; tex = (x < 0 ? '(' + x + ')' : x) + '\\times(' + y + ')'; wrong = [[-ans, sx < 0 ? '(−) × (−) menghasilkan (+).' : '(+) × (−) menghasilkan (−).'], [x + y, 'Itu dijumlahkan, bukan dikalikan.'], [ans + a, 'Tabel perkalian meleset satu kelompok.'], [ans - b, 'Tabel perkalian meleset satu kelompok.']]; steps = ['Kalikan angkanya: ' + a + ' × ' + b + ' = ' + a * b + '.', 'Tentukan tanda: ' + (sx < 0 ? 'sama-sama negatif → positif.' : 'berbeda → negatif.')]; }
    else if (kind === 'bagi') { const sx = r.pick([1, -1]), x = sx * a * b, y = -b; ans = x / y; check = () => -sx * a; tex = (x < 0 ? '(' + x + ')' : x) + '\\div(' + y + ')'; wrong = [[-ans, sx < 0 ? '(−) ÷ (−) menghasilkan (+).' : '(+) ÷ (−) menghasilkan (−).'], [x - y, 'Itu pengurangan, bukan pembagian.'], [ans + 1, 'Hasil bagi meleset satu.'], [ans - 1, 'Hasil bagi meleset satu.']]; steps = ['Bagi angkanya: ' + a * b + ' ÷ ' + b + ' = ' + a + '.', 'Tanda ' + (sx < 0 ? 'sama → positif.' : 'berbeda → negatif.')]; }
    else if (kind === 'pangkat') { const m = r.int(2, 9), withPar = r.chance(0.5); ans = withPar ? m * m : -m * m; check = () => (withPar ? Math.pow(-m, 2) : -Math.pow(m, 2)); tex = withPar ? '(-' + m + ')^2' : '-' + m + '^2'; wrong = [[-ans, withPar ? 'Ada kurung, jadi (−' + m + ')×(−' + m + ') hasilnya positif.' : 'Tanpa kurung, yang dipangkatkan hanya ' + m + '. Minusnya menyusul.'], [withPar ? -2 * m : 2 * m, 'Pangkat dua artinya dikali dirinya sendiri, bukan dikali 2.'], [ans + m, 'Perkalian meleset.'], [ans - m, 'Perkalian meleset.']]; steps = [withPar ? 'Kurung membungkus minusnya: (−' + m + ') × (−' + m + ').' : 'Pangkat dikerjakan dulu: ' + m + '² = ' + m * m + '.', 'Hasilnya ' + id(ans) + '.']; }
    else { const x = -a; ans = x - (-c) * (b); check = () => c * b - a; tex = x + '-(-' + c + ')\\times ' + b; wrong = [[(x + c) * b, 'Perkalian harus dikerjakan sebelum pengurangan.'], [x - c * b, 'Minus bertemu minus lupa diubah menjadi plus.'], [-ans, 'Tanda hasil terbalik.'], [ans + c, 'Perkalian meleset satu kelompok.']]; steps = ['Kali dulu: (−' + c + ') × ' + b + ' = −' + c * b + '.', 'Soal menjadi ' + id(x) + ' − (−' + c * b + ') = ' + id(x) + ' + ' + c * b + ' = ' + id(ans) + '.']; }
    const lo = Math.min(-20, Math.floor(ans / 10) * 10 - 10), hi = Math.max(20, Math.ceil(ans / 10) * 10 + 10);
    plot = kind === 'tambah' || kind === 'kurang' ? SD.nl(lo, hi, [{ v: ans, t: id(ans), c: 2 }]) : TF.alur(steps.length > 1 ? [tex.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\^2/g, '²'), id(ans)] : [id(ans)]);
    return num(r, { stem: 'Hitung $' + tex + '$.', ans, allowNeg: true, wrong, okWhy: 'Benar, hasilnya ' + id(ans) + '.', intuition: 'Tambah dan kurang adalah **bergerak** di garis bilangan. Kali dan bagi mengikuti aturan tanda: sama → positif, beda → negatif.', steps, hints: ['Tentukan tandanya dulu, baru hitung angkanya.', 'Dua minus yang berdempetan pada pengurangan berubah jadi plus.'], plot, check });
  });

  // ---------- 4. desimal ----------
  KC.trikTopic('trik-desimal', 'Aritmetika desimal & konversi', 'Tambah, kurang, kali, bagi desimal, serta bolak-balik desimal, persen, dan pecahan', (r, lv) => {
    const kind = r.pick(lv === 1 ? ['tambah', 'kurang', 'persen'] : lv === 2 ? ['tambah', 'kurang', 'kali', 'persen'] : ['kali', 'bagi', 'bagi', 'kurang']);
    let stem, ans, wrong, steps, plot, check;
    if (kind === 'tambah' || kind === 'kurang') {
      const A = r.int(105, 995), B = r.int(1005, 9995); const a = dec(A / 10), b = dec(B / 1000);
      const hi = kind === 'kurang' ? Math.max(a, b) : a, lo = kind === 'kurang' ? Math.min(a, b) : b;
      ans = dec(kind === 'tambah' ? a + b : hi - lo); stem = 'Hitung $' + SD.dtex(hi) + (kind === 'tambah' ? '+' : '-') + SD.dtex(lo) + '$.';
      wrong = [[dec(ans + 1), 'Simpanan atau pinjaman pada kolom satuan keliru.'], [dec(ans - 0.1), 'Kolom persepuluhan meleset.'], [dec(ans * 10), 'Posisi koma hasil bergeser.'], [dec(kind === 'tambah' ? hi - lo : hi + lo), 'Operasinya tertukar.']];
      steps = ['Tulis bersusun dengan **koma lurus di satu kolom**, isi tempat kosong dengan 0.', (kind === 'tambah' ? 'Jumlahkan' : 'Kurangkan') + ' dari kolom paling kanan, koma hasil turun lurus: ' + id(ans) + '.'];
      plot = TF.susun([String(hi), String(lo)], kind === 'tambah' ? '+' : '-'); check = () => Math.round(hi * 1000 + (kind === 'tambah' ? 1 : -1) * lo * 1000) / 1000;
    } else if (kind === 'kali') {
      const A = r.int(12, 95), B = r.int(2, 9) * (r.chance(0.5) ? 1 : 3), a = dec(A / 10), b = dec(B / 100); ans = dec((A * B) / 1000);
      stem = 'Hitung $' + SD.dtex(a) + '\\times ' + SD.dtex(b) + '$.';
      wrong = [[dec(ans * 10), 'Total angka di belakang koma ada 3, bukan 2.'], [dec(ans / 10), 'Koma digeser terlalu jauh.'], [dec(ans * 100), 'Koma hanya mengikuti salah satu bilangan. Jumlahkan banyak angka desimal keduanya.'], [dec(a + b), 'Itu penjumlahan.']];
      steps = ['Abaikan koma dulu: ' + A + ' × ' + B + ' = ' + A * B + '.', 'Hitung angka di belakang koma: ' + (id(a).split(',')[1] || '').length + ' + ' + (id(b).split(',')[1] || '').length + '.', 'Letakkan koma dari kanan: ' + id(ans) + '.'];
      plot = TF.alur([A + ' × ' + B + ' = ' + A * B, ['beri koma', 'geser dari kanan'], id(ans)]); check = () => dec(a * b);
    } else if (kind === 'bagi') {
      const b = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.04, 0.05, 0.08, 0.12, 0.25]), q = r.int(3, 90), a = dec(b * q), places = String(b).split('.')[1].length; ans = q;
      stem = 'Hitung $' + SD.dtex(a) + '\\div ' + SD.dtex(b) + '$.';
      wrong = [[dec(q / 10), 'Koma pembagi digeser tetapi koma yang dibagi tidak digeser sama banyak.'], [q * 10, 'Koma yang dibagi digeser terlalu jauh.'], [dec(a * b), 'Itu dikalikan.'], [q + 1, 'Pembagian meleset satu.']];
      steps = ['Geser koma **kedua bilangan** ' + places + ' tempat ke kanan: ' + id(dec(a * Math.pow(10, places))) + ' ÷ ' + dec(b * Math.pow(10, places)) + '.', 'Bagi seperti bilangan bulat: ' + q + '.'];
      plot = TF.geser(a, places, { cap: 'Koma bilangan yang dibagi digeser ' + places + ' tempat, pembaginya juga.' }); check = () => Math.round((a / b) * 1e6) / 1e6;
    } else {
      const d = r.pick([2, 4, 5, 8, 10, 20, 25]); let n = r.int(1, d - 1); ans = dec((n / d) * 100);
      stem = 'Pecahan $\\frac{' + n + '}{' + d + '}$ sama dengan berapa **persen**? (tulis angkanya saja)';
      wrong = [[dec(n / d), 'Itu bentuk desimalnya. Untuk persen kalikan lagi dengan 100.'], [dec(n * 10), 'Kalikan pembilang dan penyebut dengan angka yang sama sampai penyebutnya 100.'], [dec(100 - ans), 'Itu sisa bagiannya.'], [d, 'Penyebut bukan persennya.']];
      steps = ['Ubah penyebut menjadi 100: kalikan atas dan bawah dengan ' + id(dec(100 / d)) + '.', n + '/' + d + ' = ' + id(ans) + '/100 = ' + id(ans) + '%.'];
      plot = TF.alur([n + '/' + d, ['× ' + id(dec(100 / d)), 'atas dan bawah'], id(ans) + '/100', ['baca persen'], id(ans) + '%']); check = () => (n * 100) / d;
    }
    return num(r, { stem, ans, wrong, okWhy: 'Benar, hasilnya ' + id(ans) + '.', intuition: 'Koma hanyalah penanda nilai tempat. Tambah/kurang: luruskan koma. Kali: jumlahkan banyak angka di belakang koma. Bagi: jadikan pembagi bulat dulu.', steps, hints: ['Perhatikan posisi koma sebelum menghitung.', 'Perkirakan dulu besar hasilnya, lalu cocokkan.'], plot, check });
  });

  // ---------- 5. mental math ----------
  KC.trikTopic('trik-mental', 'Trik menghitung angka besar (mental math)', 'Sifat distributif, kali cepat 5, 25, 50, 99, 101, pinjaman pada angka berderet nol, dan coret nol', (r, lv) => {
    const kind = r.pick(lv === 1 ? ['x5', 'x25', 'x50'] : lv === 2 ? ['x25', 'x99', 'x101', 'pinjam'] : ['x99', 'x101', 'pinjam', 'nol', 'bagi25']);
    let stem, ans, wrong, steps, plot, check;
    if (kind === 'x5' || kind === 'x25' || kind === 'x50') {
      const k = Number(kind.slice(1)), a = lv === 1 ? r.int(14, 96) : r.int(12, 99) * 4, f = k === 5 ? 10 : 100, div = f / k; ans = a * k;
      stem = 'Hitung cepat $' + a + '\\times ' + k + '$.'; wrong = [[a * f, 'Sudah dikali ' + f + ' tetapi lupa dibagi ' + div + '.'], [ans + k, 'Kelebihan satu kelompok.'], [ans - 10 * k, 'Ada puluhan yang terlewat.'], [ans * 10, 'Kelebihan satu angka nol.']];
      steps = [k + ' = ' + f + ' ÷ ' + div + '.', a + ' × ' + f + ' = ' + id(a * f) + '.', id(a * f) + ' ÷ ' + div + ' = ' + id(ans) + '.'];
      plot = TF.alur([a + ' × ' + k, [String(a + ' × ' + f + ' = ' + a * f), '× ' + f], ['÷ ' + div], String(ans)]); check = () => { let s = 0; for (let i = 0; i < k; i++) s += a; return s; };
    } else if (kind === 'x99' || kind === 'x101') {
      const a = r.int(13, 98), k = Number(kind.slice(1)), s = k === 99 ? -1 : 1; ans = a * k;
      stem = 'Hitung cepat $' + a + '\\times ' + k + '$.'; wrong = [[a * 100, 'Masih perlu ' + (s < 0 ? 'dikurangi' : 'ditambah') + ' ' + a + ' satu kali.'], [a * 100 - s * a, 'Arah koreksinya terbalik.'], [a * 100 + s, 'Koreksinya sebesar ' + a + ', bukan 1.'], [ans + 10, 'Hitungan akhir meleset.']];
      steps = [k + ' = 100 ' + (s < 0 ? '−' : '+') + ' 1.', a + ' × 100 = ' + id(a * 100) + ', ' + a + ' × 1 = ' + a + '.', id(a * 100) + (s < 0 ? ' − ' : ' + ') + a + ' = ' + id(ans) + '.'];
      plot = s > 0 ? TF.luas([a * 0 + 100, 1], a) : TF.susun([String(a * 100), String(a)], '-'); check = () => { let t = 0; for (let i = 0; i < a; i++) t += k; return t; };
    } else if (kind === 'pinjam') {
      const top = r.pick([1000, 10000, 100000]), b = r.int(top / 10 + 1, top - 12); ans = top - b;
      stem = 'Hitung $' + top + '-' + b + '$ tanpa pusing meminjam.'; wrong = [[ans + 1, 'Lupa bahwa yang dikurangi diturunkan 1, lalu 1 ditambahkan kembali hanya sekali.'], [ans - 1, 'Angka 1 lupa ditambahkan kembali.'], [ans + 10, 'Ada kolom yang dihitung dari 10, seharusnya dari 9.'], [ans + 1000 > top ? ans - 100 : ans + 1000, 'Salah satu kolom meleset.']];
      steps = ['Ubah ' + id(top) + ' menjadi ' + id(top - 1) + ' + 1.', id(top - 1) + ' − ' + id(b) + ' = ' + id(top - 1 - b) + ' (tanpa meminjam sama sekali).', 'Tambahkan 1: ' + id(ans) + '.'];
      plot = TF.susun([String(top - 1), String(b)], '-', { cap: 'Kurangkan dari deretan angka 9, lalu tambah 1.' }); check = () => Number(String(top - 1 - b)) + 1;
    } else if (kind === 'nol') {
      const d = r.int(2, 9) * 100, q = r.int(3, 48) * 5, n = d * q; ans = q;
      stem = 'Hitung $' + n + '\\div ' + d + '$.'; wrong = [[q * 10, 'Banyak nol yang dicoret di atas dan bawah harus sama.'], [q * 100, 'Nol hanya dicoret di pembagi.'], [q + 5, 'Pembagian akhir meleset.'], [dec(q / 10), 'Mencoret nol terlalu banyak di bilangan yang dibagi.']];
      steps = ['Coret dua nol di kedua bilangan: ' + n / 100 + ' ÷ ' + d / 100 + '.', 'Bagi: ' + q + '.'];
      plot = TF.alur([n + ' ÷ ' + d, ['coret 00', 'sama banyak'], n / 100 + ' ÷ ' + d / 100, ['bagi'], String(q)]); check = () => Math.round(n / 100) / Math.round(d / 100);
    } else {
      const q = r.int(12, 98), k = r.pick([5, 25]), a = q * k; ans = q; const m = 100 / k;
      stem = 'Hitung cepat $' + a + '\\div ' + k + '$.'; wrong = [[q * m * 100, 'Sudah dikali ' + m + ' tetapi lupa dibagi 100.'], [dec(a * k / 100), 'Untuk membagi dengan ' + k + ', kalikan dengan ' + m + ' lalu bagi 100.'], [q + 1, 'Meleset satu.'], [q - 2, 'Meleset dua.']];
      steps = ['Kalikan atas dan bawah dengan ' + m + ': ' + a * m + ' ÷ 100.', 'Geser dua tempat: ' + q + '.'];
      plot = TF.alur([a + ' ÷ ' + k, ['× ' + m, 'keduanya'], a * m + ' ÷ 100', ['buang 00'], String(q)]); check = () => { let s = a, c = 0; while (s >= k) { s -= k; c++; } return c; };
    }
    return num(r, { stem, ans, wrong, okWhy: 'Benar, hasilnya ' + id(ans) + '.', intuition: 'Ubah soal sulit menjadi soal dengan angka bulat (10, 100, 1000), lalu koreksi. Nilainya tetap sama, hanya jalannya lebih mudah.', steps, hints: ['Cari angka bulat terdekat.', 'Jangan lupa langkah koreksinya.'], plot, check });
  });

  // ---------- 6. faktorial ----------
  KC.trikTopic('trik-faktorial', 'Faktorial & mencari nilai x', 'Notasi n!, menyederhanakan pecahan faktorial, dan mencari x atau n pada persamaan faktorial', (r, lv) => {
    const kind = r.pick(lv === 1 ? ['nilai', 'rasio1'] : lv === 2 ? ['rasio', 'x1', 'x1'] : ['x2', 'rasio', 'x2', 'selisih']);
    let stem, ans, wrong, steps, plot, check;
    if (kind === 'nilai') { const n = r.int(3, 6); ans = fact(n); stem = 'Hitung $' + n + '!$.'; const f = []; for (let i = n; i >= 1; i--) f.push(i);
      wrong = [[(n * (n + 1)) / 2, 'Faktorial dikalikan, bukan dijumlahkan.'], [n * n, 'n! bukan n pangkat dua.'], [fact(n - 1), 'Faktor ' + n + ' tertinggal.'], [fact(n + 1), 'Kelebihan satu faktor.']];
      steps = [n + '! = ' + f.join(' × ') + '.', 'Kalikan bertahap: ' + ans + '.']; plot = TF.alur([f.join(' × '), String(ans)]); check = () => { let p = 1, i = n; while (i) p *= i--; return p; };
    } else if (kind === 'rasio1' || kind === 'rasio') { const n = r.int(6, kind === 'rasio1' ? 9 : 25), gap = kind === 'rasio1' ? 1 : r.int(2, 3); const f = []; for (let i = n; i > n - gap; i--) f.push(i); ans = f.reduce((a, b) => a * b, 1);
      stem = 'Sederhanakan $\\dfrac{' + n + '!}{' + (n - gap) + '!}$.';
      wrong = [[dec(n / (n - gap)), 'Tanda ! tidak boleh dicoret. ' + n + '!/' + (n - gap) + '! bukan ' + n + '/' + (n - gap) + '.'], [fact(gap), 'Selisih angkanya tidak boleh difaktorialkan.'], [ans / f[f.length - 1], 'Faktor terakhir tertinggal.'], [ans * (n - gap), 'Kelebihan satu faktor.']];
      steps = ['Buka pembilang hanya sampai ' + (n - gap) + '!: ' + f.join(' × ') + ' × ' + (n - gap) + '!.', 'Coret ' + (n - gap) + '! di atas dan bawah.', 'Sisanya: ' + f.join(' × ') + ' = ' + ans + '.'];
      plot = TF.coret(f.concat([(n - gap) + '!']), [(n - gap) + '!'], id(ans)); check = () => { let p = 1; for (let i = n - gap + 1; i <= n; i++) p *= i; return p; };
    } else if (kind === 'x1') { const x = r.int(4, 30); ans = x; const k = x + 1;
      stem = 'Tentukan $x$ jika $\\dfrac{(x+1)!}{x!}=' + k + '$.'; wrong = [[k, 'Itu nilai x + 1. Kurangi 1.'], [k + 1, 'Arah pindah ruas terbalik.'], [2 * k, 'Persamaannya x + 1 = hasil, bukan dikali.'], [x - 1, 'Kurang satu.']];
      steps = ['(x+1)! = (x+1) × x!.', 'Coret x!, tersisa x + 1 = ' + k + '.', 'x = ' + k + ' − 1 = ' + x + '.']; plot = TF.coret(['(x+1)', 'x!'], ['x!'], 'x + 1 = ' + k); check = () => { for (let m = 0; m < 100; m++) if (m + 1 === k) return m; return NaN; };
    } else if (kind === 'x2') { const n = r.int(4, 15), k = n * (n - 1); ans = n;
      stem = 'Tentukan $n$ jika $\\dfrac{n!}{(n-2)!}=' + k + '$.'; wrong = [[n - 1, 'Itu faktor yang lebih kecil, yaitu n − 1.'], [1 - n, 'Akar negatif tidak boleh: faktorial hanya untuk bilangan cacah.'], [n + 1, 'Cek balik: (n)(n−1) terlalu besar.'], [k / 2, 'Bentuknya perkalian n(n−1), bukan 2n.']];
      steps = ['n!/(n−2)! = n(n−1).', 'Cari dua bilangan berurutan yang hasil kalinya ' + k + ': ' + n + ' × ' + (n - 1) + '.', 'Jadi n = ' + n + ' (akar ' + (1 - n) + ' ditolak).']; plot = TF.alur(['n(n − 1) = ' + k, [n + ' × ' + (n - 1) + ' = ' + k, 'berurutan'], 'n = ' + n]); check = () => { for (let m = 2; m < 100; m++) if (m * (m - 1) === k) return m; return NaN; };
    } else { const n = r.int(4, 9); ans = (n + 1) * n - 1; stem = 'Hitung $\\dfrac{' + (n + 1) + '!-' + (n - 1) + '!}{' + (n - 1) + '!}$.';
      wrong = [[(n + 1) * n, 'Suku kedua juga harus dibagi: (n−1)!/(n−1)! = 1.'], [2, 'Faktorial tidak boleh dikurangkan seperti angka biasa.'], [n, 'Faktor (n+1) tertinggal.'], [(n + 1) * n + 1, 'Tanda pengurangan berubah.']];
      steps = ['Keluarkan faktor bersama ' + (n - 1) + '!: ' + (n - 1) + '! × (' + (n + 1) + ' × ' + n + ' − 1).', 'Coret ' + (n - 1) + '!, tersisa ' + (n + 1) * n + ' − 1 = ' + ans + '.']; plot = TF.coret([(n - 1) + '!', '(' + (n + 1) * n + '−1)'], [(n - 1) + '!'], String(ans)); check = () => (fact(n + 1) - fact(n - 1)) / fact(n - 1); }
    return num(r, { stem, ans, wrong: wrong.filter((w) => Number.isFinite(w[0])), allowNeg: false, okWhy: 'Benar, jawabannya ' + id(ans) + '.', intuition: 'Faktorial besar tidak perlu dihitung penuh. Buka dari yang terbesar sampai bertemu faktorial yang sama, lalu coret.', steps, hints: ['Tulis (n)! = n × (n−1)!.', 'Cari bagian yang sama di atas dan bawah.'], plot, check });
  });

  // ---------- 7. pecahan & akar ----------
  KC.trikTopic('trik-pecahan-akar', 'Menyederhanakan pecahan & bentuk akar', 'Membagi bertahap dengan faktor persekutuan dan memecah akar besar menjadi kuadrat sempurna', (r, lv) => {
    const kind = r.pick(lv === 1 ? ['pecahan', 'akar'] : lv === 2 ? ['pecahan', 'akar', 'akar'] : ['besar', 'akar', 'jumlah', 'jumlah']);
    const sq = [2, 3, 5, 6, 7];
    if (kind === 'pecahan' || kind === 'besar') {
      let p, q; do { p = r.int(2, 9); q = r.int(p + 1, 12); } while (gcd(p, q) !== 1);
      const g = kind === 'besar' ? r.pick([120, 150, 250, 360, 450]) : r.pick(lv === 1 ? [4, 6, 8, 9, 10] : [12, 18, 24, 36]), n = p * g, d = q * g;
      let a = n, b = d; const chain = [a + '/' + b], st = []; for (const k of [2, 3, 5, 7, 11]) while (a % k === 0 && b % k === 0) { a /= k; b /= k; chain.push(['÷ ' + k]); chain[chain.length - 1] = [a + '/' + b, '÷ ' + k]; st.push('Keduanya bisa dibagi ' + k + ': ' + a + '/' + b + '.'); }
      const F = (x, y) => '\\frac{' + x + '}{' + y + '}', k2 = gcd(n, d) % 2 === 0 ? 2 : 3;
      return SD.mc(r, { stem: 'Bentuk paling sederhana dari $' + F(n, d) + '$ adalah ….', ok: { tex: F(p, q), why: 'Atas dan bawah sudah tidak punya faktor bersama selain 1.' }, bad: [{ tex: F(n / k2, d / k2), why: 'Nilainya sama tetapi masih bisa dibagi lagi.' }, { tex: F(q, p), why: 'Pembilang dan penyebut tertukar.' }, { tex: F(p + 1, q + 1), why: 'Menambah atau mengurangi atas dan bawah mengubah nilai. Hanya boleh kali atau bagi.' }, { tex: F(p, q + 1), why: 'Penyebut salah dibagi.' }, { tex: F(p + 1, q), why: 'Pembilang salah dibagi.' }], accept: null, intuition: 'Membagi atas dan bawah dengan bilangan yang sama tidak mengubah nilai pecahan. Lakukan bertahap: 2, lalu 3, lalu 5, sampai tidak bisa lagi.', steps: st.concat(['Hasil akhir ' + p + '/' + q + '.']), hints: ['Cek dulu apakah keduanya genap atau berakhiran 0.', 'Jumlah angka kelipatan 3 berarti bisa dibagi 3.'], plot: TF.alur(chain.slice(0, 7).concat(chain.length > 7 ? [[p + '/' + q, 'lanjut']] : [])), check: () => n * q === d * p && gcd(p, q) === 1 });
    }
    const rad = r.pick(sq), k = r.int(2, lv === 1 ? 6 : 12), N = k * k * rad, R = (c, x) => (c === 1 ? '' : c) + '\\sqrt{' + x + '}';
    if (kind === 'akar') return SD.mc(r, { stem: 'Sederhanakan $\\sqrt{' + N + '}$.', ok: { tex: R(k, rad), why: '√' + N + ' = √' + k * k + ' × √' + rad + ' = ' + k + '√' + rad + '.' }, bad: [{ tex: R(rad, k), why: 'Angka di luar dan di dalam akar tertukar.' }, { tex: R(k * k, rad), why: k * k + ' harus diakar dulu sebelum keluar.' }, { tex: R(k + 1, rad), why: 'Akar dari kuadrat sempurnanya keliru.' }, { tex: R(k, rad + 1), why: 'Sisa di dalam akar salah dibagi.' }], accept: null, intuition: 'Cari **kuadrat sempurna** terbesar (4, 9, 16, 25, 36, …) yang membagi habis angka di dalam akar.', steps: [N + ' = ' + k * k + ' × ' + rad + '.', '√' + k * k + ' = ' + k + ' keluar dari akar, ' + rad + ' tetap di dalam.'], hints: ['Coba bagi dengan 4, 9, 16, 25, 36.', 'Yang punya akar bulat boleh keluar.'], plot: TF.alur(['√' + N, ['pecah'], '√' + k * k + ' × √' + rad, ['akarkan ' + k * k], k + '√' + rad]), check: () => Math.abs(k * Math.sqrt(rad) - Math.sqrt(N)) < 1e-9 });
    let m = r.int(2, 6); if (m === k) m++; const M = m * m * rad, s = k + m;
    return SD.mc(r, { stem: 'Sederhanakan $\\sqrt{' + N + '}+\\sqrt{' + M + '}$.', ok: { tex: R(s, rad), why: 'Keduanya sejenis (√' + rad + '), jadi koefisiennya dijumlahkan.' }, bad: [{ tex: '\\sqrt{' + (N + M) + '}', why: '√a + √b tidak sama dengan √(a+b).' }, { tex: R(k * m, rad), why: 'Koefisien dijumlahkan, bukan dikalikan.' }, { tex: R(s, 2 * rad), why: 'Angka di dalam akar tidak ikut dijumlahkan.' }, { tex: R(s + 1, rad), why: 'Penjumlahan koefisien meleset.' }], accept: null, intuition: 'Akar hanya bisa dijumlahkan bila isinya sama, seperti 3 apel + 4 apel. Sederhanakan dulu masing-masing.', steps: ['√' + N + ' = ' + k + '√' + rad + '.', '√' + M + ' = ' + m + '√' + rad + '.', k + '√' + rad + ' + ' + m + '√' + rad + ' = ' + s + '√' + rad + '.'], hints: ['Sederhanakan tiap akar.', 'Jumlahkan angka di depan akar yang sejenis.'], plot: TF.alur(['√' + N + ' + √' + M, ['sederhanakan'], k + '√' + rad + ' + ' + m + '√' + rad, ['jumlah koefisien'], s + '√' + rad]), check: () => Math.abs(s * Math.sqrt(rad) - Math.sqrt(N) - Math.sqrt(M)) < 1e-9 });
  });
})();

;
