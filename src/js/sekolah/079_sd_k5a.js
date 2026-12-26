/* sd_k5a.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id, ft = SD.ft;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a / gcd(a, b)) * b;
  const tb = (head, rows, cap) => Fig.table({ head, rows, caption: cap, alt: 'Tabel ' + head.join(', ') });
  const ftxt = (v) => { const d = SD.den(v), n = Math.round(v * d); return d === 1 ? String(n) : n + '/' + d; };
  const fig = (rows, cap) => (rows.every((x) => x.d <= 12 && x.n <= 3 * x.d && x.n >= 0) ? Fig.fracbar({ rows: rows.map((x) => ({ n: x.n, d: x.d, label: x.label })), caption: cap }) : tb(['Pecahan', 'Nilai'], rows.map((x) => [x.label || x.n + '/' + x.d, x.n + '/' + x.d]), cap));
  const T = (v) => ft(v, true);

  // ======================================================= sd5-pecahan (prasyarat kalkulus)
  const F = {
    tambah(r, lv) {
      const add = r.chance(0.55); let b, d; if (lv === 1) { b = r.pick([2, 3, 4, 5]); d = b * r.pick([2, 2, 3]); if (r.chance(0.5)) [b, d] = [d, b]; } else { [b, d] = r.pick([[3, 4], [2, 3], [4, 5], [3, 5], [5, 6], [4, 6], [6, 8], [3, 8], [2, 5], [6, 9]]); if (r.chance(0.5)) [b, d] = [d, b]; }
      let a = r.int(1, b - 1), c = r.int(1, d - 1), va = a / b, vc = c / d; if (!add && va <= vc) { [a, b, c, d] = [c, d, a, b]; va = a / b; vc = c / d; } if (!add && va === vc) return F.tambah(r, lv);
      const L = lcm(b, d), v = add ? va + vc : va - vc, s = add ? '+' : '−', na = a * (L / b), nc = c * (L / d);
      return SD.num(r, { stem: '$\\frac{' + a + '}{' + b + '}$ ' + s + ' $\\frac{' + c + '}{' + d + '}$ = ….', ans: v, tex: T,
        wrong: [[add ? (a + c) / (b + d) : (a - c) / (b - d === 0 ? 1 : Math.abs(b - d)), 'Kamu ' + (add ? 'menjumlah' : 'mengurangkan') + ' pembilang dan penyebut masing-masing. Potongannya beda ukuran, **samakan penyebut dulu** (KPK ' + L + ').'], [add ? (na + nc) / (b * d) : (na - nc) / (b * d), (b * d === L ? 'Hasil sama' : 'Penyebut ' + b * d + ' bukan KPK; hasil memang senilai tetapi belum disederhanakan/hitungan pembilangnya keliru.')], [add ? Math.abs(na - nc) / L : (na + nc) / L, 'Operasinya tertukar.'], [add ? (na + nc + 1) / L : (na - nc + 1) / L, 'Pembilang meleset satu. Cek: ' + na + (add ? ' + ' : ' − ') + nc + ' = ' + (add ? na + nc : na - nc) + '.']].filter((w) => Number.isFinite(w[0]) && w[0] > 0 && Math.abs(w[0] - v) > 1e-9 && SD.den(w[0]) > 0),
        okWhy: 'Benar. Penyebut disamakan ke ' + L + ': ' + na + '/' + L + ' ' + s + ' ' + nc + '/' + L + ' = ' + (add ? na + nc : na - nc) + '/' + L + (gcd(add ? na + nc : na - nc, L) > 1 ? ' = ' + ftxt(v) : '') + '.', intuition: 'Potongan beda ukuran tak bisa langsung digabung, seperti menjumlah rupiah dan dolar. **Samakan penyebut** (pakai KPK) supaya potongannya sama ukuran, baru jumlahkan atau kurangkan pembilangnya. Penyebut tidak dijumlah.',
        steps: ['Penyebutnya beda, artinya ukuran potongannya beda. Samakan dulu.', 'KPK ' + b + ' dan ' + d + ' = ' + L + '.', a + '/' + b + ' = ' + na + '/' + L + ' (atas dan bawah dikali ' + L / b + ').', c + '/' + d + ' = ' + nc + '/' + L + ' (atas dan bawah dikali ' + L / d + ').', 'Hitung pembilangnya: ' + na + ' ' + s + ' ' + nc + ' = ' + (add ? na + nc : na - nc) + '.', 'Hasilnya ' + (add ? na + nc : na - nc) + '/' + L + (gcd(add ? na + nc : na - nc, L) > 1 ? ', disederhanakan menjadi ' + ftxt(v) : '') + '.'], hints: ['Samakan penyebut dengan KPK.', 'Hitung pembilangnya, lalu sederhanakan.'],
        plot: fig([{ n: a, d: b, label: a + '/' + b }, { n: c, d, label: c + '/' + d }], 'Dua pecahan beda penyebut'), check: () => (add ? (a * d + c * b) / (b * d) : (a * d - c * b) / (b * d)) });
    },
    campur(r, lv) {
      const b = r.pick([2, 3, 4, 5, 6, 8]), d = r.pick([2, 3, 4, 5, 6, 8]), w1 = r.int(1, 4), w2 = r.int(1, 3), a = r.int(1, b - 1), c = r.int(1, d - 1), add = r.chance(0.5);
      let A = w1 + a / b, C = w2 + c / d; if (!add && A <= C) { A += C + 1; }
      const sa = (v) => { const dd = SD.den(v), n = Math.round(v * dd), w = Math.floor(n / dd), rem = n - w * dd; return rem === 0 ? String(w) : w ? '\\mathbf{' + w + '}\\frac{' + rem + '}{' + dd + '}' : '\\frac{' + rem + '}{' + dd + '}'; }, v = add ? A + C : A - C;
      const txA = SD.mix(Math.floor(A + 1e-9), Math.round((A - Math.floor(A + 1e-9)) * SD.den(A)), SD.den(A)), txC = SD.mix(w2, c, d); void sa;
      if (Number.isInteger(A)) return F.campur(r, lv);
      return SD.num(r, { stem: '$' + txA + '$ ' + (add ? '+' : '−') + ' $' + txC + '$ = ….', ans: v, tex: T,
        wrong: [[add ? Math.floor(A) + w2 + (A % 1) + (c / d) * 0 + 0 : v + 1, add ? 'Bagian pecahan tidak ikut dijumlahkan.' : 'Satu utuh kelebihan.'], [add ? v - 1 : v + 1, 'Bagian bulat meleset satu. Saat pecahan melebihi 1 ia diubah menjadi bulat.'], [Math.abs((Math.floor(A) - w2) + (A % 1) - c / d) + (add ? 1 : 0) === v ? v + 0.5 : Math.abs((Math.floor(A) - w2) + Math.abs((A % 1) - c / d)) , 'Pecahan dikurangkan/dijumlah dengan arah terbalik (kecil dikurangi besar).'], [v + 0.5, 'Pecahan hasil keliru; ubah dulu ke pecahan biasa atau samakan penyebut.']].filter((w) => Number.isFinite(w[0]) && w[0] > 0 && Math.abs(w[0] - v) > 1e-9 && SD.den(w[0]) > 0),
        okWhy: 'Benar. Ubah ke pecahan biasa (atau jumlahkan bulat dan pecahan terpisah): hasil ' + ftxt(v) + '.', intuition: 'Pecahan campuran: **dua cara**. (1) Ubah ke pecahan biasa lalu samakan penyebut. (2) Hitung bagian bulat dan pecahan **terpisah**; jika pecahan ≥ 1 atau perlu **meminjam** 1 utuh, tukar 1 menjadi $\\frac{b}{b}$.', steps: ['Pisahkan bagian bulat dan bagian pecahan.', 'Penyebut pecahannya disamakan dengan KPK, yaitu ' + lcm(SD.den(A), d) + '.', 'Ubah kedua pecahan ke penyebut itu.', add ? 'Jumlahkan bagian bulat, lalu jumlahkan bagian pecahan.' : 'Kurangkan. Bila pecahan atas lebih kecil, pinjam 1 utuh dari bagian bulat.', add ? 'Kalau pecahannya lebih dari 1 utuh, pindahkan 1 ke bagian bulat.' : 'Satu utuh yang dipinjam ditulis sebagai pecahan berpenyebut sama.', 'Sederhanakan, hasilnya ' + ftxt(v) + '.'], hints: ['Hitung bulat dan pecahan terpisah.', 'Jika pecahannya ≥ 1, tukar ke bulat.'], plot: tb(['Bentuk', 'Nilai'], [['Pertama', ftxt(A)], ['Kedua', ftxt(C)], ['Hasil', ftxt(v)]], 'Rincian'), check: () => (add ? A + C : A - C) });
    },
    kali(r, lv) {
      const b = r.int(2, 9), d = r.int(2, 9), a = r.int(1, b - 1), c = r.int(1, d - 1), whole = lv === 1 && r.chance(0.5), n = r.int(2, 8) * (whole ? b : 1);
      if (whole) return SD.num(r, { stem: '$\\frac{' + a + '}{' + b + '}$ × ' + n + ' = ….', ans: (a * n) / b, tex: T,
        wrong: [[a / (b * n), 'Kamu mengalikan penyebut dengan ' + n + '. Bilangan bulat hanya mengalikan **pembilang**.'], [(a + n) / b, 'Kamu menjumlah. Perkalian: pembilang × bilangan itu.'], [n / (a * b), 'Salah menaruh bilangan. ' + n + ' = ' + n + '/1.'], [(a * n) / (b + 1), 'Penyebut tidak berubah ketika dikali bilangan bulat.']].filter((w) => Math.abs(w[0] - (a * n) / b) > 1e-9 && SD.den(w[0]) > 0),
        okWhy: 'Benar. ' + a + ' × ' + n + ' / ' + b + ' = ' + a * n + '/' + b + ' = ' + ftxt((a * n) / b) + '.', intuition: 'Pecahan × bilangan bulat = **ulangi pecahan itu** sebanyak bilangan tersebut. 3/4 × 2 = 3/4 + 3/4 = 6/4.', steps: ['Bilangan bulat bisa ditulis sebagai pecahan berpenyebut 1: ' + n + ' = ' + n + '/1.', 'Perkalian pecahan: atas kali atas, bawah kali bawah.', 'Pembilang: ' + a + ' × ' + n + ' = ' + a * n + '.', 'Penyebut: ' + b + ' × 1 = ' + b + '.', 'Sederhanakan ' + a * n + '/' + b + ' menjadi ' + ftxt((a * n) / b) + '.'], hints: ['Bilangan bulat dikali pembilang.', 'Sederhanakan hasilnya.'], plot: tb(['Hitung', 'Hasil'], [[a + '/' + b + ' × ' + n, a * n + '/' + b], ['Sederhana', ftxt((a * n) / b)]], 'Perkalian dengan bilangan bulat'), check: () => { let s = 0; for (let i = 0; i < n; i++) s += a / b; return s; } });
      return SD.num(r, { stem: '$\\frac{' + a + '}{' + b + '}$ × $\\frac{' + c + '}{' + d + '}$ = ….', ans: (a * c) / (b * d), tex: T,
        wrong: [[(a * d + c * b) / (b * d), 'Kamu memakai cara penjumlahan. Perkalian: pembilang × pembilang, penyebut × penyebut.'], [(a * d) / (b * c), 'Itu cara pembagian (pecahan kedua dibalik). Tanda × tidak membalik pecahan.'], [(a * c) / (b + d), 'Penyebut harus dikali, bukan dijumlah.'], [(a + c) / (b * d), 'Pembilang harus dikali, bukan dijumlah.']].filter((w) => Math.abs(w[0] - (a * c) / (b * d)) > 1e-9 && SD.den(w[0]) > 0 && w[0] > 0),
        okWhy: 'Benar. (' + a + ' × ' + c + ') / (' + b + ' × ' + d + ') = ' + a * c + '/' + b * d + (gcd(a * c, b * d) > 1 ? ' = ' + ftxt((a * c) / (b * d)) : '') + '.', intuition: 'Pecahan × pecahan = **"bagian dari bagian"**. ½ dari ⅓ kue adalah ⅙ kue. Kalikan pembilang dengan pembilang dan penyebut dengan penyebut, lalu sederhanakan (boleh mencoret silang dahulu).', steps: ['Perkalian pecahan tidak perlu menyamakan penyebut.', 'Kalikan pembilang: ' + a + ' × ' + c + ' = ' + a * c + '.', 'Kalikan penyebut: ' + b + ' × ' + d + ' = ' + b * d + '.', 'Diperoleh ' + a * c + '/' + b * d + '.', 'Sederhanakan dengan FPB ' + gcd(a * c, b * d) + ', hasilnya ' + ftxt((a * c) / (b * d)) + '.'], hints: ['Pembilang kali pembilang.', 'Jangan lupa menyederhanakan.'], plot: tb(['Langkah', 'Hasil'], [['Kali pembilang', a * c], ['Kali penyebut', b * d], ['Sederhana', ftxt((a * c) / (b * d))]], 'Cara mengalikan pecahan'), check: () => { const n = a * c, m = b * d, g = gcd(n, m); return n / g / (m / g); } });
    },
    bagi(r, lv) {
      const b = r.int(2, 9), d = r.int(2, 9), a = r.int(1, b - 1), c = r.int(1, d - 1);
      return SD.num(r, { stem: '$\\frac{' + a + '}{' + b + '}$ ÷ $\\frac{' + c + '}{' + d + '}$ = ….', ans: (a * d) / (b * c), tex: T,
        wrong: [[(a * c) / (b * d), 'Kamu mengalikan langsung. Pada pembagian, pecahan kedua **dibalik** dulu: ÷ ' + c + '/' + d + ' menjadi × ' + d + '/' + c + '.'], [(b * c) / (a * d), 'Kamu membalik pecahan **pertama**. Yang dibalik adalah pecahan pembagi (kedua).'], [(a * d + b * c) / (b * d), 'Itu bukan pembagian. Gunakan: ÷ pecahan = × kebalikannya.'], [(a / c) / (b / d + 1), 'Pembilang dan penyebut tak boleh dibagi terpisah seperti itu kecuali habis; gunakan kebalikan.']].filter((w) => Math.abs(w[0] - (a * d) / (b * c)) > 1e-9 && SD.den(w[0]) > 0 && w[0] > 0),
        okWhy: 'Benar. ' + a + '/' + b + ' × ' + d + '/' + c + ' = ' + a * d + '/' + b * c + (gcd(a * d, b * c) > 1 ? ' = ' + ftxt((a * d) / (b * c)) : '') + '.', intuition: 'Membagi dengan ' + c + '/' + d + ' berarti bertanya "berapa kali ' + c + '/' + d + ' muat di dalamnya?". Hasilnya sama dengan **mengalikan dengan kebalikannya**, sebab membagi dengan ⅓ sama dengan mengambil tiga kali lebih banyak.', steps: ['Membagi pecahan sama dengan mengalikan dengan kebalikannya.', 'Kebalikan dari ' + c + '/' + d + ' adalah ' + d + '/' + c + '.', 'Ubah soal menjadi ' + a + '/' + b + ' × ' + d + '/' + c + '.', 'Pembilang: ' + a + ' × ' + d + ' = ' + a * d + '.', 'Penyebut: ' + b + ' × ' + c + ' = ' + b * c + '.', 'Sederhanakan, hasilnya ' + ftxt((a * d) / (b * c)) + '.'], hints: ['Balik pecahan kedua.', 'Ubah ÷ menjadi ×.'], plot: tb(['Langkah', 'Hasil'], [['Kebalikan', d + '/' + c], ['Kali', a * d + '/' + b * c], ['Sederhana', ftxt((a * d) / (b * c))]], 'Pembagian = kali kebalikan'), check: () => (a / b) / (c / d) });
    },
    desimalKali(r, lv) {
      const x = r.int(11, 99) / 10, y = r.pick([0.2, 0.5, 0.4, 1.5, 2.5, 0.3]), v = Math.round(x * y * 1000) / 1000;
      return SD.num(r, { stem: id(x) + ' × ' + id(y) + ' = ….', ans: v, fmt: (z) => id(z),
        wrong: [[v * 10, 'Koma kurang satu tempat. Banyak angka di belakang koma hasil = jumlah angka di belakang koma kedua bilangan.'], [v / 10, 'Koma kelebihan satu tempat.'], [Math.round((x + y) * 1000) / 1000, 'Kamu menjumlah.'], [v * 100, 'Koma meleset dua tempat. Cek dengan taksiran: ' + Math.round(x) + ' × ' + Math.round(y * 10) / 10 + ' ≈ ' + Math.round(Math.round(x) * y * 10) / 10 + '.']].filter((w) => Math.abs(w[0] - v) > 1e-9),
        okWhy: 'Benar. ' + Math.round(x * 10) + ' × ' + Math.round(y * 10) + ' = ' + Math.round(x * 10) * Math.round(y * 10) + '; ada dua angka di belakang koma → ' + id(v) + '.', intuition: 'Kalikan **seolah tanpa koma** (hapus koma jadi bilangan bulat), lalu letakkan koma: banyak angka di belakang koma hasil = **jumlah** angka di belakang koma kedua faktor. Selalu cek dengan taksiran.', steps: ['Kalikan dulu seolah tanpa koma, baru koma dipasang kembali.', id(x) + ' menjadi ' + Math.round(x * 10) + ' (1 angka di belakang koma).', id(y) + ' menjadi ' + Math.round(y * 10) + ' (1 angka di belakang koma).', Math.round(x * 10) + ' × ' + Math.round(y * 10) + ' = ' + Math.round(x * 10) * Math.round(y * 10) + '.', 'Total ada 2 angka di belakang koma, jadi hasilnya ' + id(v) + '.'], hints: ['Hapus koma, kalikan seperti biasa.', 'Hitung total angka di belakang koma.'], plot: tb(['Langkah', 'Nilai'], [['Tanpa koma', Math.round(x * 10) + ' × ' + Math.round(y * 10)], ['Hasil bulat', Math.round(x * 10) * Math.round(y * 10)], ['Beri koma', id(v)]], 'Mengalikan desimal'), check: () => (Math.round(x * 10) * Math.round(y * 10)) / 100 });
    },
    desimalBagi(r, lv) {
      const q = r.int(2, 12), div = r.pick([0.2, 0.5, 0.4, 0.25, 0.1, 1.5, 0.05]), num = Math.round(q * div * 1000) / 1000;
      return SD.num(r, { stem: id(num) + ' ÷ ' + id(div) + ' = ….', ans: q,
        wrong: [[q * 10, 'Koma digeser keliru. Samakan geseran koma pada kedua bilangan.'], [Math.round(q / 10 * 1000) / 1000, 'Koma bergeser ke arah salah.'], [Math.round((num + div) * 1000) / 1000, 'Kamu menjumlah.'], [Math.round(num * div * 1000) / 1000, 'Kamu mengalikan. Cek dengan kali: ' + q + ' × ' + id(div) + ' = ' + id(num) + '.']].filter((w) => Math.abs(w[0] - q) > 1e-9),
        okWhy: 'Benar. Kedua bilangan dikali ' + (div < 0.1 ? 100 : div * 10 === Math.round(div * 10) ? 10 : 100) + ': ' + id(num * (div < 0.1 ? 100 : div * 10 === Math.round(div * 10) ? 10 : 100)) + ' ÷ ' + id(div * (div < 0.1 ? 100 : div * 10 === Math.round(div * 10) ? 10 : 100)) + ' = ' + q + '. Cek: ' + q + ' × ' + id(div) + ' = ' + id(num) + '.', intuition: 'Bagi dengan desimal: **geser koma pembagi sampai bulat, dan geser koma yang dibagi sama banyak** (keduanya dikali 10, 100, …). Hasil bagi tak berubah karena kedua bilangan dikali sama.', steps: ['Pembagi desimal dibuat bulat dulu.', 'Kalikan kedua bilangan dengan 100: ' + id(num) + ' menjadi ' + Math.round(num * 100) + ' dan ' + id(div) + ' menjadi ' + Math.round(div * 100) + '.', 'Hasil bagi tidak berubah karena keduanya dikali sama besar.', Math.round(num * 100) + ' ÷ ' + Math.round(div * 100) + ' = ' + q + '.', 'Cek: ' + q + ' × ' + id(div) + ' = ' + id(num) + '.'], hints: ['Jadikan pembagi bilangan bulat.', 'Geser koma yang dibagi sama banyak.'], plot: tb(['Cek', 'Hasil'], [[q + ' × ' + id(div), id(num)]], 'Hasil bagi dikali pembagi kembali ke yang dibagi'), check: () => { for (let x = 1; x < 100; x++) if (Math.abs(x * div - num) < 1e-9) return x; return -1; } });
    },
    cerita(r, lv) {
      const b = r.pick([2, 3, 4, 5]), a = r.int(1, b - 1) + b * r.int(0, 1), d = r.pick([2, 4, 8, 3, 6]), glass = 1 / d, total = a / b; if ((total / glass) % 1 !== 0 || total / glass > 40) return F.cerita(r, lv);
      return SD.num(r, { stem: 'Ibu memiliki $\\frac{' + a + '}{' + b + '}$ liter sirup. Tiap gelas diisi $\\frac{1}{' + d + '}$ liter. Banyak gelas yang terisi penuh adalah ….', ans: total / glass,
        wrong: [[total * glass, 'Kamu mengalikan. Banyak gelas = berapa kali 1/' + d + ' muat dalam ' + a + '/' + b + ' (pembagian).'], [a / b + d, 'Kamu menjumlah.'], [(a / b) / d, 'Kamu membagi dengan ' + d + ', padahal membagi dengan 1/' + d + ' sama dengan mengalikan ' + d + '.'], [total / glass + 1, 'Kelebihan satu gelas. Hitung ' + a + '/' + b + ' × ' + d + '.']].filter((w) => Math.abs(w[0] - total / glass) > 1e-9 && w[0] > 0),
        okWhy: 'Benar. ' + a + '/' + b + ' ÷ 1/' + d + ' = ' + a + '/' + b + ' × ' + d + ' = ' + total / glass + ' gelas.', intuition: '"**Berapa kali muat**" = **pembagian**. ÷ 1/' + d + ' sama dengan × ' + d + ': setiap liter menjadi ' + d + ' gelas.', steps: ['Pertanyaannya: ada berapa 1/' + d + ' di dalam ' + a + '/' + b + '?', 'Itu pembagian: ' + a + '/' + b + ' ÷ 1/' + d + '.', 'Ubah bagi menjadi kali dengan kebalikannya: ' + a + '/' + b + ' × ' + d + '/1.', 'Pembilang: ' + a + ' × ' + d + ' = ' + a * d + '. Penyebut: ' + b + '.', a * d + ' ÷ ' + b + ' = ' + total / glass + '.', 'Jadi ada ' + total / glass + ' gelas.'], hints: ['Berapa kali 1/' + d + ' muat?', 'Pembagian = kali kebalikan.'], plot: tb(['Hitung', 'Hasil'], [['Sirup', ftxt(total) + ' liter'], ['Per gelas', '1/' + d + ' liter'], ['Gelas', total / glass]], 'Ringkasan'), check: () => { let n = 0, left = total; while (left >= glass - 1e-12) { left -= glass; n++; } return n; } });
    },
  };
  SD.topic({ id: 'sd5-pecahan', cls: 5, prereq: true, title: 'Operasi hitung pecahan dan desimal', blurb: 'Menjumlah dan mengurang pecahan beda penyebut, mengalikan dan membagi pecahan dan desimal',
    gen: (r, lv) => F[r.pick(lv === 1 ? ['tambah', 'kali', 'desimalKali'] : lv === 2 ? ['tambah', 'kali', 'bagi', 'desimalKali', 'desimalBagi'] : ['tambah', 'campur', 'kali', 'bagi', 'desimalBagi', 'cerita'])](r, lv) });
  SD.materi('sd5-pecahan', {
    intuisi: R`Pecahan beda penyebut seperti uang beda mata uang: tidak bisa langsung dijumlah. Ubah dulu ke **penyebut yang sama** (pakai KPK), baru jumlahkan pembilangnya: $\frac13+\frac14=\frac4{12}+\frac3{12}=\frac7{12}$. Untuk **perkalian**, "bagian dari bagian": $\frac12$ dari $\frac13$ adalah $\frac16$, jadi pembilang dikali pembilang dan penyebut dikali penyebut. **Pembagian** bertanya "berapa kali muat"; membagi dengan $\frac13$ sama dengan mengalikan $3$, jadi $\div$ pecahan berarti $\times$ **kebalikannya**. Pada desimal, kalikan tanpa koma lalu atur koma kembali.`,
    konteks: R`Dipakai membagi resep, menghitung diskon, dan takaran obat. Ini **prasyarat langsung kalkulus**: menyamakan penyebut dipakai di limit, turunan, dan integral pecahan, dan "bagi = kali kebalikan" muncul dalam aturan hasil bagi, kecepatan relatif, serta aljabar pecahan di SMP-SMA.`,
    rumus: [
      [R`\dfrac ab\pm\dfrac cd=\dfrac{ad\pm cb}{bd}\ \ (\text{atau pakai KPK }b,d)`, R`Penyebut $b,d\neq0$. Lebih rapi memakai KPK lalu menyederhanakan. Untuk pengurangan perlu pecahan pertama $\ge$ kedua agar hasil tidak negatif.`],
      [R`\dfrac ab\times\dfrac cd=\dfrac{ac}{bd}`, R`Boleh disederhanakan dulu dengan mencoret silang faktor persekutuan.`],
      [R`\dfrac ab\div\dfrac cd=\dfrac ab\times\dfrac dc=\dfrac{ad}{bc}`, R`Syarat $c\neq0$ (tidak boleh membagi dengan nol). Yang dibalik adalah pembagi (pecahan kedua).`],
      [R`w\dfrac ab\pm w'\dfrac cd:\ \ \text{bulat dan pecahan terpisah}`, R`Jika pecahan $\ge1$, tukar 1 menjadi bulat; saat mengurang boleh meminjam $1=\frac bb$.`],
      [R`\text{desimal: kali tanpa koma, lalu }\ k=k_1+k_2\ \text{angka di belakang koma}`, R`Pembagian desimal: geser koma pembagi sampai bulat dan geser yang dibagi sama banyak.`],
    ],
    contoh: [
      { judul: 'Menjumlah beda penyebut (pemanasan)', soal: R`Hitung $\frac13+\frac14$.`,
        grafik: SD.fig(fig([{ n: 1, d: 3, label: '1/3' }, { n: 1, d: 4, label: '1/4' }, { n: 7, d: 12, label: '7/12' }]), R`Potongan $\frac13$ dan $\frac14$ digabung menjadi $\frac7{12}$.`),
        langkah: [
          [R`\text{KPK}(3,4)=12`, 'Penyebut beda, jadi samakan dulu ke kelipatan persekutuan terkecil.'],
          [R`\dfrac13=\dfrac{4}{12},\quad \dfrac14=\dfrac{3}{12}`, 'Kalikan pembilang dan penyebut dengan bilangan yang sama (4 dan 3).'],
          [R`\dfrac4{12}+\dfrac3{12}=\dfrac7{12}`, 'Penyebut sama, jumlahkan pembilang saja.'],
          [R`\text{FPB}(7,12)=1`, '7 dan 12 tak punya faktor bersama, sudah paling sederhana.'],
        ], hasil: R`$\frac7{12}$.`, cek: () => Math.abs(1 / 3 + 1 / 4 - 7 / 12) < 1e-12 },
      { judul: 'Kali, bagi, dan desimal (jebakan ujian)', soal: R`Hitung $\frac23\div\frac49$, lalu $1{,}2\times0{,}5$.`,
        grafik: SD.fig(tb(['Langkah', 'Hasil'], [['Kebalikan 4/9', '9/4'], ['2/3 × 9/4', '18/12'], ['Sederhana', '3/2']]), R`$\frac23\div\frac49=\frac32=1\frac12$.`),
        langkah: [
          [R`\dfrac23\div\dfrac49=\dfrac23\times\dfrac94`, 'Balik pecahan pembagi (yang kedua), ubah ÷ menjadi ×.'],
          [R`=\dfrac{2\times9}{3\times4}=\dfrac{18}{12}`, 'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut.'],
          [R`\dfrac{18}{12}=\dfrac32`, 'Sederhanakan dengan FPB = 6.'],
          [R`12\times5=60`, 'Untuk 1,2 × 0,5: hapus koma dan kalikan 12 × 5.'],
          [R`60\to0{,}60=0{,}6`, 'Total 2 angka di belakang koma (1 + 1), jadi 0,60 = 0,6.'],
          [R`\tfrac32\times\tfrac49=\tfrac23`, 'Cek bagian pertama: hasil × pembagi harus kembali ke 2/3.'],
        ], hasil: R`$\frac23\div\frac49=\frac32$ dan $1{,}2\times0{,}5=0{,}6$.`, cek: () => Math.abs(2 / 3 / (4 / 9) - 1.5) < 1e-12 && Math.abs(1.2 * 0.5 - 0.6) < 1e-12 && Math.abs(1.5 * 4 / 9 - 2 / 3) < 1e-12 },
    ],
    jebakan: [
      [R`$\frac13+\frac14=\frac27$ (jumlah pembilang, jumlah penyebut).`, R`Samakan penyebut dulu: $\frac4{12}+\frac3{12}=\frac7{12}$. Penyebut tidak dijumlah.`],
      [R`$\frac23\div\frac49=\frac{2\times4}{3\times9}$ (kali langsung).`, R`Pada pembagi, balik pecahan kedua: $\frac23\times\frac94=\frac32$.`],
      [R`$0{,}2\times0{,}3=0{,}6$.`, R`$2\times3=6$ dengan dua angka di belakang koma: $0{,}06$.`],
      [R`$3\frac12-1\frac34=2\frac14$ (kecil dikurangi besar di pecahan).`, R`Pinjam 1 utuh: $3\frac12=2\frac32$, lalu $2\frac64-1\frac34=1\frac34$.`],
    ],
    pra: ['sd4-pecahan', 'sd4-faktor'], lanjut: ['sd6-bulat', 'lim-substitusi', 'tur-pangkat'],
  });

  // ======================================================= sd5-kecepatan
  const nice = (m) => { for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000]) if (m / s <= 6) return s; return 1000; };
  const K = {
    jarak(r, lv) {
      const v = r.pick([40, 45, 50, 60, 72, 80]), t = r.int(2, lv === 1 ? 4 : 6), s = v * t, step = nice(s), ymax = Math.ceil(s / step) * step + 0;
      return SD.num(r, { stem: 'Mobil melaju dengan kecepatan tetap ' + v + ' km/jam selama ' + t + ' jam. Jarak yang ditempuh … km.', ans: s, unit: 'km',
        wrong: [[v + t, 'Kamu menjumlah. Jarak = kecepatan × waktu.'], [v / t, 'Kamu membagi. Jarak = kecepatan × waktu.'], [s + v, 'Satu jam kelebihan.'], [s - v, 'Satu jam kurang.']],
        okWhy: 'Benar. s = v × t = ' + v + ' × ' + t + ' = ' + s + ' km.', intuition: 'Kecepatan ' + v + ' km/jam artinya **tiap jam menempuh ' + v + ' km**. Setelah ' + t + ' jam, jaraknya ' + t + ' kali lipat. Segitiga **J–K–W**: jarak = kecepatan × waktu.', steps: ['Kecepatan ' + v + ' km/jam artinya tiap 1 jam menempuh ' + v + ' km.', 'Selama ' + t + ' jam, jarak itu terulang ' + t + ' kali.', 'Rumusnya: jarak = kecepatan × waktu.', v + ' × ' + t + ' = ' + s + '.', 'Jaraknya ' + s + ' km.'], hints: ['Tiap jam berapa km?', 'Kalikan dengan lamanya.'], plot: Fig.coord({ points: [{ x: 0, y: 0 }, { x: t, y: s }], xmax: t, ymax, xstep: 1, ystep: step, xt: 'waktu (jam)', yt: 'jarak (km)', caption: 'Garis lurus: kecepatan tetap.' }), check: () => { let d = 0; for (let i = 0; i < t; i++) d += v; return d; } });
    },
    waktu(r, lv) {
      const v = r.pick([30, 40, 45, 60, 75, 80]), t = r.int(2, 6), s = v * t;
      return SD.num(r, { stem: 'Jarak ' + s + ' km ditempuh dengan kecepatan tetap ' + v + ' km/jam. Waktu yang diperlukan … jam.', ans: t, unit: 'jam',
        wrong: [[s * v, 'Kamu mengalikan. Waktu = jarak ÷ kecepatan.'], [s - v, 'Kamu mengurangi. Waktu = jarak ÷ kecepatan.'], [t + 1, 'Cek: ' + v + ' × ' + (t + 1) + ' = ' + v * (t + 1) + ', bukan ' + s + '.'], [v / s, 'Pembagian terbalik. Jarak dibagi kecepatan.']].filter((w) => w[0] !== t),
        okWhy: 'Benar. t = s ÷ v = ' + s + ' ÷ ' + v + ' = ' + t + ' jam.', intuition: 'Waktu = **berapa kali kecepatan muat dalam jarak**: tiap jam ' + v + ' km, perlu berapa jam untuk ' + s + ' km? Dari segitiga J–K–W: waktu = jarak ÷ kecepatan.', steps: ['Tiap jam menempuh ' + v + ' km, total jaraknya ' + s + ' km.', 'Yang dicari: berapa kali ' + v + ' km muat di ' + s + ' km.', 'Rumusnya: waktu = jarak ÷ kecepatan.', s + ' ÷ ' + v + ' = ' + t + '.', 'Waktunya ' + t + ' jam. Cek: ' + v + ' × ' + t + ' = ' + s + '.'], hints: ['Waktu = jarak ÷ kecepatan.', 'Cek dengan mengalikan.'], plot: tb(['Besaran', 'Nilai'], [['Jarak', s + ' km'], ['Kecepatan', v + ' km/jam'], ['Waktu', t + ' jam']], 'Segitiga jarak-kecepatan-waktu'), check: () => { for (let x = 1; x <= 50; x++) if (x * v === s) return x; return -1; } });
    },
    kec(r, lv) {
      const t = r.int(2, 5), v = r.pick([12, 15, 18, 20, 24, 30]), s = v * t;
      return SD.num(r, { stem: 'Sepeda menempuh ' + s + ' km dalam ' + t + ' jam. Kecepatan rata-ratanya … km/jam.', ans: v, unit: 'km/jam',
        wrong: [[s * t, 'Kamu mengalikan. Kecepatan = jarak ÷ waktu.'], [s - t, 'Kamu mengurangi.'], [t, 'Itu waktu, bukan kecepatan.'], [v + 2, 'Cek: ' + (v + 2) + ' × ' + t + ' = ' + (v + 2) * t + ', bukan ' + s + '.']],
        okWhy: 'Benar. v = s ÷ t = ' + s + ' ÷ ' + t + ' = ' + v + ' km/jam.', intuition: 'Kecepatan adalah **jarak per satu satuan waktu**: bagilah jarak total dengan lamanya.', steps: ['Kecepatan adalah jarak yang ditempuh tiap 1 jam.', 'Jarak ' + s + ' km ditempuh dalam ' + t + ' jam.', 'Bagi rata jarak ke tiap jam: kecepatan = jarak ÷ waktu.', s + ' ÷ ' + t + ' = ' + v + '.', 'Kecepatannya ' + v + ' km/jam. Cek: ' + v + ' × ' + t + ' = ' + s + '.'], hints: ['Kecepatan = jarak ÷ waktu.', 'Cek dengan mengalikan.'], plot: Fig.coord({ points: [{ x: 0, y: 0 }, { x: t, y: s }], xmax: t, ymax: Math.ceil(s / nice(s)) * nice(s), xstep: 1, ystep: nice(s), xt: 'waktu (jam)', yt: 'jarak (km)', caption: 'Kemiringan garis = kecepatan.' }), check: () => s / t });
    },
    debit(r, lv) {
      const q = r.pick([5, 8, 10, 12, 15, 20, 25]), t = r.int(3, 12), vol = q * t, ask = r.pick(['vol', 'waktu', 'debit']);
      if (ask === 'vol') return SD.num(r, { stem: 'Keran mengalirkan air dengan debit ' + q + ' liter/menit selama ' + t + ' menit. Volume air … liter.', ans: vol, unit: 'liter', wrong: [[q + t, 'Kamu menjumlah. Volume = debit × waktu.'], [q / t, 'Kamu membagi. Volume = debit × waktu.'], [vol + q, 'Satu menit kelebihan.'], [vol - q, 'Satu menit kurang.']], okWhy: 'Benar. ' + q + ' × ' + t + ' = ' + vol + ' liter.', intuition: '**Debit** = banyaknya zat cair yang mengalir **tiap satuan waktu**. Seperti kecepatan, tetapi untuk volume: volume = debit × waktu.', steps: ['Debit ' + q + ' liter/menit artinya tiap menit mengalir ' + q + ' liter.', 'Waktunya ' + t + ' menit.', 'Rumusnya: volume = debit × waktu.', q + ' × ' + t + ' = ' + vol + '.', 'Volumenya ' + vol + ' liter.'], hints: ['Tiap menit berapa liter?', 'Kalikan dengan lama mengalir.'], plot: tb(['Besaran', 'Nilai'], [['Debit', q + ' liter/menit'], ['Waktu', t + ' menit'], ['Volume', vol + ' liter']], 'Volume = debit × waktu'), check: () => { let s = 0; for (let i = 0; i < t; i++) s += q; return s; } });
      if (ask === 'waktu') return SD.num(r, { stem: 'Bak berkapasitas ' + vol + ' liter diisi dengan debit ' + q + ' liter/menit. Bak penuh setelah … menit.', ans: t, unit: 'menit', wrong: [[vol * q, 'Kamu mengalikan. Waktu = volume ÷ debit.'], [vol - q, 'Kamu mengurangi.'], [t + 1, 'Cek: ' + q + ' × ' + (t + 1) + ' = ' + q * (t + 1) + ', bukan ' + vol + '.'], [q, 'Itu debit, bukan waktu.']].filter((w) => w[0] !== t), okWhy: 'Benar. ' + vol + ' ÷ ' + q + ' = ' + t + ' menit.', intuition: 'Waktu = volume ÷ debit: berapa kali ' + q + ' liter diperlukan untuk mencapai ' + vol + ' liter.', steps: ['Yang dicari: lama mengalir sampai terkumpul ' + vol + ' liter.', 'Tiap menit bertambah ' + q + ' liter.', 'Rumusnya: waktu = volume ÷ debit.', vol + ' ÷ ' + q + ' = ' + t + '.', 'Cek: ' + q + ' × ' + t + ' = ' + vol + '.'], hints: ['Waktu = volume ÷ debit.', 'Cek dengan mengalikan.'], plot: tb(['Besaran', 'Nilai'], [['Volume', vol + ' liter'], ['Debit', q + ' liter/menit'], ['Waktu', t + ' menit']], 'Volume, debit, waktu'), check: () => { for (let x = 1; x < 100; x++) if (x * q === vol) return x; return -1; } });
      return SD.num(r, { stem: 'Kolam diisi ' + vol + ' liter air dalam ' + t + ' menit. Debit airnya … liter/menit.', ans: q, unit: 'liter/menit', wrong: [[vol * t, 'Kamu mengalikan. Debit = volume ÷ waktu.'], [vol - t, 'Kamu mengurangi.'], [t, 'Itu waktu, bukan debit.'], [q + 1, 'Cek: ' + (q + 1) + ' × ' + t + ' = ' + (q + 1) * t + ', bukan ' + vol + '.']], okWhy: 'Benar. ' + vol + ' ÷ ' + t + ' = ' + q + ' liter/menit.', intuition: 'Debit = **volume per satu satuan waktu** = volume ÷ waktu.', steps: ['Debit adalah volume yang mengalir tiap 1 satuan waktu.', 'Volume ' + vol + ' liter terkumpul dalam ' + t + ' menit.', 'Rumusnya: debit = volume ÷ waktu.', vol + ' ÷ ' + t + ' = ' + q + '.', 'Cek: ' + q + ' × ' + t + ' = ' + vol + '.'], hints: ['Debit = volume ÷ waktu.', 'Cek dengan mengalikan.'], plot: tb(['Besaran', 'Nilai'], [['Volume', vol + ' liter'], ['Waktu', t + ' menit'], ['Debit', q + ' liter/menit']], 'Debit'), check: () => vol / t });
    },
    senilai(r, lv) {
      const th = r.pick([['kg', 'beras', 12000], ['buah', 'jeruk', 2500], ['meter', 'kain', 15000], ['liter', 'bensin', 10000]]), [u, nm, pr] = th, a = r.int(2, 6), b = r.int(a + 1, 12), pa = a * pr, pb = b * pr;
      return SD.num(r, { stem: a + ' ' + u + ' ' + nm + ' harganya ' + SD.rp(pa) + '. Harga ' + b + ' ' + u + ' ' + nm + ' yang sama adalah ….', ans: pb, fmt: (v) => SD.rp(v),
        wrong: [[pa + (b - a), 'Kamu menambah selisih banyak barang. Harga naik **sebanding**, perlu dikali.'], [pa + (b - a) * 1000, 'Penambahan harga tak sebanding. Cari harga satuannya dahulu.'], [Math.round((pa / b) * a), 'Perbandingannya terbalik. Barang lebih banyak berarti harga lebih mahal.'], [pb + pr, 'Satu ' + u + ' kelebihan.']].filter((w) => w[0] !== pb),
        okWhy: 'Benar. Harga 1 ' + u + ' = ' + SD.rp(pa) + ' ÷ ' + a + ' = ' + SD.rp(pr) + '; ' + b + ' × ' + id(pr) + ' = ' + SD.rp(pb) + '.', intuition: '**Perbandingan senilai**: kalau banyak barang naik, harga ikut naik dengan kelipatan sama. Cara paling aman: cari **harga satuan** dulu, baru kalikan.', steps: ['Perbandingan senilai: makin banyak barang, makin mahal, dengan harga satuan tetap.', 'Cari harga 1 barang: ' + id(pa) + ' ÷ ' + a + ' = ' + id(pr) + '.', 'Kalikan dengan banyak barang yang ditanya.', b + ' × ' + id(pr) + ' = ' + id(pb) + '.', 'Jadi harganya ' + SD.rp(pb) + '.'], hints: ['Cari harga satu dulu.', 'Kalikan dengan banyak yang ditanya.'], plot: tb(['Banyak', 'Harga'], [[a + ' ' + u, id(pa)], ['1 ' + u, id(pr)], [b + ' ' + u, id(pb)]], 'Perbandingan senilai'), check: () => (pa / a) * b });
    },
    skala(r, lv) {
      const sc = r.pick([100000, 200000, 500000, 1000000]), cm = r.int(2, 9), real = (cm * sc) / 100000, rev = r.chance(0.4);
      return rev ? SD.num(r, { stem: 'Jarak dua kota sebenarnya ' + id(real) + ' km. Pada peta berskala 1 : ' + id(sc) + ', jaraknya … cm.', ans: cm, unit: 'cm',
        wrong: [[cm * 10, 'Satuan salah: 1 km = 100.000 cm.'], [cm / 10, 'Satuan salah: 1 km = 100.000 cm.'], [real, 'Itu jarak sebenarnya (km), belum diubah ke cm peta.'], [cm + 1, 'Cek: ' + (cm + 1) + ' cm × ' + id(sc) + ' = ' + id((cm + 1) * sc) + ' cm = ' + id(((cm + 1) * sc) / 100000) + ' km.']].filter((w) => w[0] !== cm),
        okWhy: 'Benar. ' + id(real) + ' km = ' + id(real * 100000) + ' cm; ' + id(real * 100000) + ' ÷ ' + id(sc) + ' = ' + cm + ' cm.', intuition: 'Skala 1 : ' + id(sc) + ' berarti **1 cm di peta = ' + id(sc) + ' cm sebenarnya**. Ubah jarak asli ke **cm** dulu (1 km = 100.000 cm), lalu bagi dengan angka skala.', steps: ['Skala 1 : ' + id(sc) + ' artinya 1 cm di peta mewakili ' + id(sc) + ' cm asli.', 'Samakan satuan dulu: ' + id(real) + ' km = ' + id(real * 100000) + ' cm.', 'Jarak peta = jarak asli ÷ skala.', id(real * 100000) + ' ÷ ' + id(sc) + ' = ' + cm + '.', 'Jarak di peta ' + cm + ' cm.'], hints: ['Ubah km ke cm.', 'Bagi dengan angka skala.'], plot: tb(['Peta', 'Sebenarnya'], [['1 cm', id(sc) + ' cm'], [cm + ' cm', id(real) + ' km']], 'Skala 1 : ' + id(sc)), check: () => (real * 100000) / sc })
        : SD.num(r, { stem: 'Pada peta berskala 1 : ' + id(sc) + ', jarak dua kota ' + cm + ' cm. Jarak sebenarnya … km.', ans: real, unit: 'km',
          wrong: [[cm * sc, 'Itu dalam cm. Ubah ke km: bagi 100.000.'], [(cm * sc) / 1000, 'Itu dalam meter, belum km. Bagi 100.000 dari cm.'], [cm * 10, 'Skala tidak dipakai.'], [real * 10, 'Satu nol kelebihan saat mengubah satuan.']].filter((w) => w[0] !== real),
          okWhy: 'Benar. ' + cm + ' × ' + id(sc) + ' = ' + id(cm * sc) + ' cm = ' + id(real) + ' km (÷ 100.000).', intuition: 'Skala 1 : ' + id(sc) + ' → **1 cm peta = ' + id(sc) + ' cm nyata**. Kalikan jarak peta dengan angka skala, lalu ubah cm ke km (÷ 100.000).', steps: ['1 cm di peta mewakili ' + id(sc) + ' cm di dunia asli.', 'Jarak asli = jarak peta × skala.', cm + ' × ' + id(sc) + ' = ' + id(cm * sc) + ' cm.', 'Ubah ke km: 1 km = 100.000 cm.', id(cm * sc) + ' ÷ 100.000 = ' + id(real) + ' km.'], hints: ['Kalikan jarak peta dengan skala.', 'Ubah cm ke km.'], plot: tb(['Peta', 'Sebenarnya'], [['1 cm', id(sc) + ' cm'], [cm + ' cm', id(real) + ' km']], 'Skala 1 : ' + id(sc)), check: () => (cm * sc) / 100000 });
    },
    konversi(r, lv) {
      const v = r.pick([18, 36, 54, 72, 90, 108]), ms = v / 3.6;
      return SD.num(r, { stem: v + ' km/jam = … m/detik.', ans: ms, unit: 'm/detik',
        wrong: [[v * 3.6, 'Arah terbalik. Dari km/jam ke m/detik dibagi 3,6.'], [v / 60, 'Itu hanya mengubah jam ke menit.'], [v / 36, 'Faktor salah: 1 km/jam = 1.000 m ÷ 3.600 detik = 1/3,6 m/detik.'], [v * 1000, 'Itu m/jam. Masih harus dibagi 3.600 untuk menjadi m/detik.']].filter((w) => Math.abs(w[0] - ms) > 1e-9),
        okWhy: 'Benar. ' + v + ' km/jam = ' + id(v * 1000) + ' m ÷ 3.600 detik = ' + ms + ' m/detik.', intuition: '1 km = 1.000 m dan 1 jam = 3.600 detik, maka 1 km/jam = 1.000/3.600 = **1/3,6 m/detik**. Dari km/jam ke m/detik: **bagi 3,6**; sebaliknya kali 3,6.', steps: ['Ubah dua satuannya: km menjadi m, jam menjadi detik.', v + ' km = ' + v + ' × 1.000 = ' + id(v * 1000) + ' m.', '1 jam = 60 menit = 3.600 detik.', 'Jarak per detik = ' + id(v * 1000) + ' ÷ 3.600.', 'Hasilnya ' + ms + ' m/detik.'], hints: ['1 km = 1.000 m, 1 jam = 3.600 detik.', 'Bagi 3,6.'], plot: tb(['km/jam', 'm/detik'], [[v, ms], [3.6, 1]], 'Pengali 3,6'), check: () => (v * 1000) / 3600 });
    },
  };
  SD.topic({ id: 'sd5-kecepatan', cls: 5, title: 'Kecepatan, debit, perbandingan, dan skala', blurb: 'Jarak-kecepatan-waktu, volume-debit-waktu, perbandingan senilai, dan skala peta',
    gen: (r, lv) => K[r.pick(lv === 1 ? ['jarak', 'waktu', 'kec', 'senilai'] : lv === 2 ? ['jarak', 'waktu', 'kec', 'debit', 'senilai', 'skala'] : ['waktu', 'kec', 'debit', 'senilai', 'skala', 'konversi'])](r, lv) });
  SD.materi('sd5-kecepatan', {
    intuisi: R`**Kecepatan** adalah jarak yang ditempuh **tiap satu satuan waktu**: $60$ km/jam berarti tiap jam menempuh $60$ km. Karena itu $s=v\times t$, dan dari situ $v=s\div t$ serta $t=s\div v$ (ingat segitiga **J–K–W**). **Debit** sama persis, tetapi untuk volume: berapa liter mengalir tiap menit. **Perbandingan senilai** berarti dua besaran naik berbanding lurus: cari **nilai satuan** dulu. **Skala** $1:100.000$ berarti $1$ cm di peta mewakili $100.000$ cm nyata.`,
    konteks: R`Dipakai memperkirakan lama perjalanan, mengisi bak, belanja, dan membaca peta. Kecepatan = "jarak per waktu" adalah **laju perubahan**, ide yang menjadi **turunan** dalam kalkulus; grafik jarak-waktu lurus ($v$ tetap) memperkenalkan **gradien** garis.`,
    rumus: [
      [R`s=v\times t,\qquad v=\dfrac st,\qquad t=\dfrac sv`, R`Jarak $s$, kecepatan $v$, waktu $t$. Kecepatan tetap; satuan harus serasi (km, jam, km/jam). Syarat $t,v\neq0$ saat membagi.`],
      [R`V=Q\times t,\qquad Q=\dfrac Vt,\qquad t=\dfrac VQ`, R`Volume $V$, debit $Q$ (liter/menit), waktu $t$.`],
      [R`\dfrac{a_1}{a_2}=\dfrac{b_1}{b_2}\ \Rightarrow\ b_2=\dfrac{a_2\times b_1}{a_1}`, R`Perbandingan senilai (berbanding lurus). Cari nilai satuan $b_1\div a_1$ lebih dulu.`],
      [R`\text{skala }1:k\ \Rightarrow\ \text{jarak nyata}=\text{jarak peta}\times k`, R`Satuan hasil sama dengan satuan jarak peta (cm); ubah ke km dengan $\div100.000$.`],
      [R`1\ \text{km/jam}=\dfrac1{3{,}6}\ \text{m/detik}`, R`Dari km/jam ke m/detik: bagi $3{,}6$; sebaliknya kali $3{,}6$.`],
    ],
    contoh: [
      { judul: 'Jarak, kecepatan, waktu (pemanasan)', soal: R`Motor berkecepatan tetap $50$ km/jam melaju selama $3$ jam. Berapa jaraknya? Berapa lama untuk menempuh $250$ km?`,
        grafik: SD.fig(Fig.coord({ points: [{ x: 0, y: 0 }, { x: 5, y: 250 }], xmax: 5, ymax: 250, xstep: 1, ystep: 50, xt: 'waktu (jam)', yt: 'jarak (km)' }), R`Grafik jarak-waktu: garis lurus dengan kemiringan $50$.`),
        langkah: [
          [R`s=v\times t`, 'Jarak = kecepatan × waktu (kecepatan tetap).'],
          [R`s=50\times3=150\ \text{km}`, 'Tiap jam 50 km, selama 3 jam.'],
          [R`t=\dfrac sv`, 'Untuk waktu, bagi jarak dengan kecepatan.'],
          [R`t=\dfrac{250}{50}=5\ \text{jam}`, '250 km dibagi 50 km tiap jam.'],
          [R`50\times5=250`, 'Cek: kecepatan × waktu kembali ke jarak.'],
        ], hasil: R`$150$ km; $5$ jam.`, cek: () => 50 * 3 === 150 && 250 / 50 === 5 && 50 * 5 === 250 },
      { judul: 'Skala dan satuan (jebakan ujian)', soal: R`Peta berskala $1:500.000$. Jarak dua kota di peta $6$ cm. Berapa km jarak sebenarnya? Jika ditempuh dengan $60$ km/jam, berapa lama?`,
        grafik: SD.fig(tb(['Peta', 'Sebenarnya'], [['1 cm', '500.000 cm'], ['6 cm', '30 km']], 'Skala 1 : 500.000')),
        langkah: [
          [R`6\times500.000=3.000.000\ \text{cm}`, 'Kalikan jarak peta dengan angka skala; hasil masih dalam cm.'],
          [R`1\ \text{km}=100.000\ \text{cm}`, 'Ingat tukaran satuan: 1 km = 1.000 m = 100.000 cm.'],
          [R`3.000.000\div100.000=30\ \text{km}`, 'Ubah cm ke km.'],
          [R`t=\dfrac{30}{60}=\dfrac12\ \text{jam}`, 'Waktu = jarak ÷ kecepatan.'],
          [R`\dfrac12\ \text{jam}=30\ \text{menit}`, '1 jam = 60 menit, setengahnya 30 menit.'],
        ], hasil: R`$30$ km, ditempuh $30$ menit.`, cek: () => 6 * 500000 / 100000 === 30 && 30 / 60 === 0.5 },
    ],
    jebakan: [
      [R`$40$ km ditempuh dalam $2$ jam, maka kecepatan $=40\times2=80$ km/jam.`, R`Kecepatan $=s\div t=40\div2=20$ km/jam. Kalikan hanya untuk mencari jarak.`],
      [R`Skala $1:200.000$, jarak peta $3$ cm, jadi nyata $600.000$ km.`, R`$600.000$ itu dalam cm. $600.000\div100.000=6$ km.`],
      [R`$2$ kg harga $20.000$, maka $5$ kg harga $20.000+3=20.003$.`, R`Harga satuan $10.000$; $5\times10.000=50.000$. Perbandingan senilai memakai kali, bukan tambah.`],
      [R`$90$ km/jam $=90\times3{,}6=324$ m/detik.`, R`Ke m/detik dibagi $3{,}6$: $90\div3{,}6=25$ m/detik.`],
    ],
    pra: ['sd3-hitung', 'sd2-ukur'], lanjut: ['sd6-pemusatan', 'sd5-ruang'],
  });
})();

;
