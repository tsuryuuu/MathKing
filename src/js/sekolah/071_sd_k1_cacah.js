/* sd_k1_cacah.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id;

  // garis bilangan rapi untuk rentang [lo,hi] kelipatan 10
  const nl = (lo, hi, marks, jumps, extra) => {
    const span = hi - lo, step = span <= 30 ? 1 : span <= 60 ? 2 : 5, every = step === 5 ? 2 : 5;
    return Fig.numberline(Object.assign({ min: lo, max: hi, step, labelEvery: every, marks, jumps }, extra || {}));
  };
  const tens = (n) => Math.floor(n / 10), ones = (n) => n % 10;
  const pv = (n) => Fig.placeValue({ cols: [{ name: 'Puluhan', n: tens(n), kind: 'p' }, { name: 'Satuan', n: ones(n), kind: 's' }], total: n });
  const win = (n, a, b) => [Math.max(0, Math.floor((n - a) / 10) * 10), Math.min(100, Math.ceil((n + b) / 10) * 10)];

  const G = {
    sesudah(r, lv) {
      const n = lv === 1 && r.chance(0.35) ? r.pick([19, 29, 39, 49, 59, 69, 79, 89]) : r.int(11, 97), seq = Array.from({ length: 101 }, (_, i) => i);
      const [lo, hi] = win(n, 3, 3);
      return SD.num(r, { stem: 'Bilangan yang tepat **sesudah** ' + n + ' adalah ….', ans: n + 1,
        wrong: [[n - 1, 'Itu bilangan **sebelum** ' + n + ', bukan sesudahnya.'], [n + 2, 'Terlalu jauh: kamu melompati satu bilangan. Sesudah ' + n + ' cukup naik **satu**.'], [n + 10, 'Menambah 10 berarti naik satu puluhan, bukan satu bilangan.'], [n % 10 === 9 ? (tens(n) + 1) * 10 + 9 : n, n % 10 === 9 ? 'Satuannya jadi 9 lagi. Padahal ' + n + ' berakhir 9: satuan penuh, jadi puluhan naik dan satuan kembali 0.' : 'Itu bilangan yang sama, belum bergeser ke bilangan berikutnya.']],
        okWhy: 'Benar. ' + n + ' + 1 = ' + (n + 1) + '. Bilangan berikutnya selalu lebih besar satu.',
        intuition: 'Bayangkan antrean. Orang nomor ' + n + ' berdiri, lalu tepat di belakangnya berdiri nomor berikutnya. Bilangan sesudah artinya **satu langkah ke kanan** di garis bilangan, yaitu ditambah 1.',
        steps: ['Arti "sesudah": bilangan yang disebut tepat setelahnya saat kita membilang.', 'Di garis bilangan itu berarti maju satu langkah ke kanan, jadi ditambah 1.', 'Lihat satuan dari ' + n + ', yaitu ' + (n % 10) + '.', n % 10 === 9 ? 'Satuan 9 ditambah 1 menjadi 10. Sepuluh satuan ditukar dengan 1 puluhan, jadi puluhan naik satu dan satuan menjadi 0.' : 'Satuan belum penuh, jadi cukup satuannya yang naik satu. Puluhannya tetap.', n + ' + 1 = ' + (n + 1) + '.', 'Cek dengan mundur: ' + (n + 1) + ' − 1 = ' + n + '.'],
        hints: ['Gerak ke kanan atau ke kiri di garis bilangan?', 'Sesudah berarti ditambah 1.'], plot: nl(lo, hi, [{ v: n, t: String(n) }, { v: n + 1, t: String(n + 1), c: 2 }], [{ a: n, b: n + 1, t: '+1' }]),
        check: () => seq[seq.indexOf(n) + 1] });
    },
    sebelum(r) {
      const n = r.int(11, 99), seq = Array.from({ length: 101 }, (_, i) => i), [lo, hi] = win(n, 3, 3);
      return SD.num(r, { stem: 'Bilangan yang tepat **sebelum** ' + n + ' adalah ….', ans: n - 1,
        wrong: [[n + 1, 'Itu bilangan **sesudah** ' + n + '. Sebelum berarti ke arah kiri (lebih kecil).'], [n - 2, 'Terlalu jauh: kamu melompati satu bilangan. Cukup mundur **satu**.'], [n - 10, 'Mengurangi 10 artinya mundur satu puluhan, bukan satu bilangan.'], [n % 10 === 0 ? n - 9 : n + 2, n % 10 === 0 ? 'Satuannya ikut jadi 1. Padahal sebelum ' + n + ' satuannya harus 9 dan puluhannya turun satu.' : 'Arahnya ke kanan dan terlalu jauh. Sebelum berarti ke kiri.']],
        okWhy: 'Benar. ' + n + ' − 1 = ' + (n - 1) + '.',
        intuition: 'Sebelum itu kebalikan dari sesudah. Di garis bilangan, kamu **mundur satu langkah** ke kiri. Mundur satu langkah berarti dikurangi 1.',
        steps: ['Arti "sebelum": bilangan yang disebut tepat sebelumnya saat kita membilang.', 'Di garis bilangan itu berarti mundur satu langkah ke kiri, jadi dikurangi 1.', 'Lihat satuan dari ' + n + ', yaitu ' + (n % 10) + '.', n % 10 === 0 ? 'Satuan 0 tidak bisa dikurangi 1. Buka 1 puluhan menjadi 10 satuan, ambil 1, sisa 9. Puluhannya turun satu.' : 'Satuan cukup untuk dikurangi 1. Puluhannya tetap.', n + ' − 1 = ' + (n - 1) + '.', 'Cek dengan maju: ' + (n - 1) + ' + 1 = ' + n + '.'],
        hints: ['Sebelum berarti mundur ke kiri.', 'Kurangi 1 dari bilangannya.'], plot: nl(lo, hi, [{ v: n, t: String(n) }, { v: n - 1, t: String(n - 1), c: 2 }], [{ a: n, b: n - 1, t: '−1' }]),
        check: () => seq[seq.indexOf(n) - 1] });
    },
    ikat(r, lv) {
      const p = lv === 1 ? r.int(1, 5) : r.int(2, 9), s = lv === 1 ? r.int(1, 9) : r.int(0, 9), who = r.pick(SD.NAMES), thing = r.pick(['lidi', 'kelereng', 'pensil', 'permen']), n = 10 * p + s;
      return SD.num(r, { stem: who + ' punya ' + p + ' ikat ' + thing + ', setiap ikat berisi 10. Ia juga punya ' + s + ' ' + thing + ' lepas. Seluruh ' + thing + ' ' + who + ' ada ….', ans: n,
        wrong: [[p + s, 'Itu hanya menjumlahkan angka ' + p + ' dan ' + s + '. Padahal tiap ikat berisi 10, jadi ' + p + ' ikat = ' + 10 * p + '.'], [10 * p, 'Kamu baru menghitung ikatannya. Masih ada ' + s + ' lepas yang harus ditambahkan.'], [10 * s + p, 'Puluhan dan satuannya tertukar. ' + p + ' ikat itu puluhan (' + 10 * p + '), ' + s + ' lepas itu satuan.'], [10 * (p + s), 'Kamu menganggap ' + s + ' lepas juga berisi 10. Yang lepas dihitung satu-satu.']],
        okWhy: 'Benar. ' + p + ' ikat × 10 = ' + 10 * p + ', lalu ' + 10 * p + ' + ' + s + ' = ' + n + '.',
        intuition: 'Satu ikat berisi 10, itulah **puluhan**. Yang lepas dihitung satu-satu, itulah **satuan**. Bilangan dua angka selalu bisa dibaca begini: angka kiri = banyak puluhan, angka kanan = banyak satuan.',
        steps: ['Satu ikat isinya 10, jadi setiap ikat adalah 1 puluhan.', 'Ada ' + p + ' ikat, berarti ada ' + p + ' puluhan.', 'Isi semua ikat: ' + p + ' × 10 = ' + 10 * p + '.', 'Yang lepas dihitung satu-satu: ada ' + s + ' satuan.', 'Gabungkan ikatan dan yang lepas: ' + 10 * p + ' + ' + s + ' = ' + n + '.'],
        hints: ['Satu ikat berisi berapa?', 'Hitung dulu isi semua ikat, baru tambahkan yang lepas.'], plot: pv(n),
        check: () => { let total = 0; for (let i = 0; i < p; i++) total += 10; for (let i = 0; i < s; i++) total += 1; return total; } });
    },
    banding2(r, lv) {
      let a, b; do { a = r.int(12, 98); b = r.int(12, 98); } while (a === b || (lv === 1 && tens(a) === tens(b)) || ones(a) === ones(b) && lv === 1);
      const big = Math.max(a, b), small = Math.min(a, b), [lo, hi] = win(small, 2, 2), [lo2, hi2] = win(big, 2, 2), L = Math.min(lo, lo2), H = Math.max(hi, hi2);
      return SD.mc(r, { stem: 'Manakah bilangan yang **lebih besar**: ' + a + ' atau ' + b + '?', ok: { text: String(big), why: 'Benar. ' + (tens(a) !== tens(b) ? 'Puluhannya ' + tens(big) + ' lebih banyak dari ' + tens(small) + '.' : 'Puluhannya sama, jadi lihat satuan: ' + ones(big) + ' > ' + ones(small) + '.') },
        bad: [{ text: String(small), why: 'Itu bilangan yang lebih kecil. Bandingkan puluhan dulu, baru satuan.' }, { text: 'Keduanya sama besar', why: 'Dua bilangan ini berbeda, jadi tidak mungkin sama besar.' }, { text: 'Tidak bisa dibandingkan', why: 'Dua bilangan cacah selalu bisa dibandingkan: lihat puluhan, lalu satuan.' }],
        accept: [String(big)], intuition: 'Membandingkan bilangan itu seperti membandingkan dua tumpukan uang. Lihat dulu **lembar puluhan ribu** (di sini: puluhan). Yang puluhannya lebih banyak pasti lebih besar. Kalau puluhannya sama, baru lihat satuan.',
        steps: ['Aturannya: bandingkan puluhan dulu, karena satu puluhan lebih besar daripada seluruh satuan (paling banyak 9).', a + ' terdiri dari ' + tens(a) + ' puluhan dan ' + ones(a) + ' satuan.', b + ' terdiri dari ' + tens(b) + ' puluhan dan ' + ones(b) + ' satuan.', tens(a) !== tens(b) ? 'Puluhannya berbeda (' + tens(a) + ' dan ' + tens(b) + '), jadi satuan tidak perlu dilihat.' : 'Puluhannya sama, jadi penentunya satuan: ' + ones(a) + ' dan ' + ones(b) + '.', 'Jadi yang lebih besar adalah ' + big + '.'],
        hints: ['Lihat angka paling kiri dulu (puluhan).', 'Puluhan lebih banyak berarti bilangan lebih besar.'], plot: nl(L, H, [{ v: a, t: String(a) }, { v: b, t: String(b), c: 2 }]), check: () => [a, b].sort((x, y) => y - x)[0] === big });
    },
    nilai(r, lv) {
      let n, d; do { n = r.int(21, 98); } while (tens(n) === ones(n) || ones(n) === 0); const askTens = r.chance(0.6); d = askTens ? tens(n) : ones(n);
      return SD.num(r, { stem: 'Pada bilangan ' + n + ', angka ' + d + ' bernilai ….', ans: askTens ? 10 * d : d,
        wrong: askTens ? [[d, 'Itu hanya angkanya. Karena ada di tempat puluhan, nilainya ' + d + ' × 10.'], [10 * ones(n), 'Itu nilai angka ' + ones(n) + ' (satuan) yang dijadikan puluhan. Yang ditanya angka ' + d + '.'], [100 * d, 'Terlalu besar. Puluhan berarti dikali 10, bukan dikali 100.'], [ones(n), 'Itu nilai angka satuan, bukan angka ' + d + '.']] : [[10 * d, 'Angka ' + d + ' ada di tempat satuan, jadi nilainya ' + d + ' saja, bukan ' + d + ' puluhan.'], [10 * tens(n), 'Itu nilai angka puluhan (' + tens(n) + '). Yang ditanya angka ' + d + '.'], [tens(n), 'Itu angka puluhannya, bukan angka ' + d + '.'], [n, 'Itu seluruh bilangannya. Yang ditanya nilai satu angka saja.']],
        okWhy: 'Benar. ' + (askTens ? d + ' di tempat puluhan, jadi ' + d + ' × 10 = ' + 10 * d + '.' : d + ' di tempat satuan, jadi nilainya ' + d + '.'),
        intuition: 'Angka yang sama bisa bernilai berbeda tergantung tempatnya. Seperti uang: satu lembar sepuluh ribu dan satu koin seribu sama-sama "satu lembar/koin", tetapi nilainya jauh berbeda. Angka di tempat **puluhan** bernilai 10 kali lipat dari angka itu sendiri.',
        steps: ['Nilai sebuah angka ditentukan oleh tempatnya.', 'Uraikan bilangan: ' + n + ' = ' + 10 * tens(n) + ' + ' + ones(n) + '.', 'Angka kiri (' + tens(n) + ') ada di tempat puluhan, angka kanan (' + ones(n) + ') di tempat satuan.', askTens ? 'Angka ' + d + ' ada di tempat puluhan, artinya ada ' + d + ' ikat isi 10.' : 'Angka ' + d + ' ada di tempat satuan, artinya ' + d + ' benda lepas.', askTens ? 'Nilainya ' + d + ' × 10 = ' + 10 * d + '.' : 'Nilainya ' + d + ' × 1 = ' + d + '.'],
        hints: ['Angka itu ada di tempat puluhan atau satuan?', 'Puluhan berarti angka × 10.'], plot: pv(n), check: () => { const parts = String(n).split('').map(Number); const val = parts.map((x, i) => x * Math.pow(10, parts.length - 1 - i)); return val[askTens ? 0 : 1]; } });
    },
    terbesar(r) {
      const set = new Set(); while (set.size < 3) set.add(r.int(12, 98)); const [a, b, c] = [...set], arr = [a, b, c].sort((x, y) => x - y);
      return SD.num(r, { stem: 'Bilangan **terbesar** di antara ' + a + ', ' + b + ', dan ' + c + ' adalah ….', ans: arr[2],
        wrong: [[arr[0], 'Itu bilangan **terkecil**. Terbesar berarti yang paling banyak.'], [arr[1], 'Itu bilangan yang di tengah, masih ada yang lebih besar.'], [Number(String(arr[2]).split('').reverse().join('')) === arr[2] ? arr[2] + 1 : Number(String(arr[2]).split('').reverse().join('')), 'Angkanya terbalik. Perhatikan: puluhan dan satuan tidak boleh tertukar.']],
        okWhy: 'Benar. Urutan dari kecil ke besar: ' + arr.join(', ') + '. Yang paling kanan adalah ' + arr[2] + '.',
        intuition: 'Untuk mencari yang terbesar, bandingkan dua-dua. Atau urutkan dulu dari kecil ke besar, lalu ambil yang paling akhir. Selalu mulai dari **puluhan**.',
        steps: ['Bandingkan dari tempat paling besar, yaitu puluhan.', 'Puluhan tiap bilangan: ' + [a, b, c].map((x) => x + ' punya ' + tens(x)).join(', ') + '.', 'Bila ada puluhan yang sama, baru bandingkan satuannya.', 'Urutkan dari kecil ke besar: ' + arr.join(' < ') + '.', 'Yang paling kanan adalah yang terbesar: ' + arr[2] + '.'],
        hints: ['Lihat angka puluhan dari ketiga bilangan.', 'Kalau puluhan sama, bandingkan satuan.'], plot: nl(...(() => { const lo = Math.floor(arr[0] / 10) * 10, hi = Math.ceil(arr[2] / 10) * 10; return [lo, hi]; })(), [{ v: arr[0], t: String(arr[0]) }, { v: arr[1], t: String(arr[1]) }, { v: arr[2], t: String(arr[2]), c: 2 }]), check: () => Math.max(a, b, c) });
    },
    loncat(r, lv) {
      const k = lv === 2 ? r.pick([2, 5, 10]) : r.pick([3, 4, 6, 5]), down = lv === 3 && r.chance(0.5), s0 = down ? r.int(70, 98) : r.int(2, 14), sgn = down ? -1 : 1, terms = [0, 1, 2, 3, 4].map((i) => s0 + sgn * k * i);
      if (terms.some((x) => x < 0 || x > 100)) return G.loncat(r, lv);
      const pat = terms.slice(0, 4).join(', ') + ', ….';
      return SD.num(r, { stem: 'Lanjutkan pola bilangan: ' + pat, ans: terms[4],
        wrong: [[terms[3] + sgn, 'Kamu hanya bergeser satu, padahal polanya bergeser ' + k + ' setiap kali.'], [terms[3] + sgn * (k + 1), 'Loncatannya kelebihan satu. Selisih tiap bilangan di pola ini ' + k + ', bukan ' + (k + 1) + '.'], [terms[3] + sgn * (k - 1), 'Loncatannya kekurangan satu. Selisih tiap bilangan ' + k + '.'], [terms[3] - sgn * k, 'Arahnya terbalik. Pola ini ' + (down ? 'menurun' : 'naik') + ', jadi lanjutkan ke arah yang sama.']],
        okWhy: 'Benar. Pola ' + (down ? 'berkurang' : 'bertambah') + ' ' + k + ' setiap langkah: ' + terms[3] + (down ? ' − ' : ' + ') + k + ' = ' + terms[4] + '.',
        intuition: 'Pola bilangan itu seperti anak tangga: setiap langkah loncatnya **sama besar**. Cari dulu besar loncatan dengan membandingkan dua bilangan yang bersebelahan, lalu pakai loncatan yang sama untuk bilangan berikutnya.',
        steps: ['Untuk menebak lanjutan pola, cari dulu perubahan dari satu bilangan ke bilangan berikutnya.', 'Dari ' + terms[0] + ' ke ' + terms[1] + ' ' + (down ? 'turun ' : 'naik ') + k + '.', 'Cek pasangan lain, dari ' + terms[1] + ' ke ' + terms[2] + ' juga ' + (down ? 'turun ' : 'naik ') + k + ', jadi polanya tetap.', 'Bilangan terakhir yang diketahui adalah ' + terms[3] + '.', 'Lakukan perubahan yang sama: ' + terms[3] + (down ? ' − ' : ' + ') + k + ' = ' + terms[4] + '.'],
        hints: ['Bandingkan dua bilangan pertama: berapa selisihnya?', 'Pakai selisih yang sama untuk bilangan berikutnya.'], plot: Fig.numberline({ min: Math.min(terms[0], terms[4]), max: Math.max(terms[0], terms[4]), step: k, labelEvery: 1, marks: terms.map((v, i) => ({ v, t: String(v), c: i === 4 ? 2 : 1 })), jumps: terms.slice(0, 4).map((v, i) => ({ a: v, b: terms[i + 1], t: (down ? '−' : '+') + k })) }),
        check: () => { const diff = terms[1] - terms[0]; return terms[3] + diff; } });
    },
    susun(r) {
      const p = r.int(2, 8), s = r.int(10, 19), n = 10 * p + s;
      return SD.num(r, { stem: 'Sebuah bilangan tersusun dari ' + p + ' puluhan dan ' + s + ' satuan. Bilangan itu adalah ….', ans: n,
        wrong: [[p * 100 + s, 'Kamu menulis ' + p + ' dan ' + s + ' berdampingan. Padahal ' + p + ' puluhan itu ' + 10 * p + ', bukan ' + p * 100 + '.'], [p + s, 'Itu menjumlahkan angkanya saja. ' + p + ' puluhan berarti ' + p + ' × 10 = ' + 10 * p + '.'], [10 * p + (s - 10), s + ' satuan lebih dari 9, jadi 10 di antaranya membentuk satu puluhan lagi. Satu puluhan itu tidak boleh hilang.'], [10 * (p + 2) + (s - 10), 'Kamu menambah puluhan terlalu banyak. ' + s + ' satuan hanya membentuk **satu** puluhan baru.']],
        okWhy: 'Benar. ' + p + ' puluhan = ' + 10 * p + ', ditambah ' + s + ' satuan: ' + 10 * p + ' + ' + s + ' = ' + n + '.',
        intuition: 'Kalau satuannya sudah 10 atau lebih, sepuluh satuan bisa **ditukar** dengan satu puluhan. Seperti menukar 10 koin seribu dengan satu lembar sepuluh ribu. Tukar dulu supaya angka satuan tinggal satu angka.',
        steps: ['Satu puluhan sama dengan 10 satuan, jadi ubah puluhannya dulu.', p + ' puluhan = ' + p + ' × 10 = ' + 10 * p + '.', 'Tambahkan satuannya: ' + 10 * p + ' + ' + s + ' = ' + n + '.', 'Cek lewat penukaran: karena ' + s + ' satuan lebih dari 9, tukar 10 satuan menjadi 1 puluhan.', 'Sekarang ada ' + (p + 1) + ' puluhan dan ' + (s - 10) + ' satuan, yaitu ' + n + '. Sama hasilnya.'],
        hints: ['Ubah puluhan menjadi bilangan dulu (kali 10).', 'Ada satuan yang lebih dari 9: tukar 10 satuan menjadi 1 puluhan.'], plot: pv(n), verifyNote: 'Dihitung dua cara: langsung dan lewat penukaran 10 satuan menjadi 1 puluhan. Hasilnya sama.',
        check: () => (p + 1) * 10 + (s - 10) });
    },
    digit(r) {
      let a, b; do { a = r.int(1, 9); b = r.int(1, 9); } while (a === b); const hi = Math.max(a, b), lo = Math.min(a, b), big = hi * 10 + lo, small = lo * 10 + hi;
      return SD.num(r, { stem: 'Dari angka ' + a + ' dan ' + b + ', dibuat bilangan dua angka terbesar dan terkecil (tiap angka dipakai sekali). Selisih kedua bilangan itu adalah ….', ans: big - small,
        wrong: [[hi - lo, 'Itu selisih angkanya saja. Selisih ' + big + ' dan ' + small + ' harus dihitung sebagai bilangan.'], [big + small, 'Kamu menjumlah, padahal yang ditanya **selisih** (dikurangi).'], [10 * (hi - lo), 'Hampir. Ingat satuannya ikut berubah: ' + big + ' − ' + small + ' bukan hanya selisih puluhannya.'], [big, 'Itu bilangan terbesarnya saja. Masih harus dikurangi bilangan terkecil.']],
        okWhy: 'Benar. Bilangan terbesar ' + big + ', terkecil ' + small + '. ' + big + ' − ' + small + ' = ' + (big - small) + '.',
        intuition: 'Supaya bilangan sebesar mungkin, taruh angka yang **lebih besar di tempat puluhan** (nilainya 10 kali lipat). Supaya sekecil mungkin, taruh angka yang lebih kecil di puluhan.',
        steps: ['Angka di tempat puluhan bernilai sepuluh kali lipat, jadi ia paling menentukan besar bilangan.', 'Untuk bilangan terbesar, taruh angka besar di puluhan: ' + hi + ' lalu ' + lo + ', menjadi ' + big + '.', 'Untuk bilangan terkecil, taruh angka kecil di puluhan: ' + lo + ' lalu ' + hi + ', menjadi ' + small + '.', 'Selisih artinya yang besar dikurangi yang kecil.', big + ' − ' + small + ' = ' + (big - small) + '.'],
        hints: ['Angka besar di tempat puluhan menghasilkan bilangan besar.', 'Selisih artinya dikurangi.'], plot: Fig.placeValue({ cols: [{ name: 'Puluhan', n: hi, kind: 'p' }, { name: 'Satuan', n: lo, kind: 's' }], total: big }),
        check: () => { const perms = [a * 10 + b, b * 10 + a]; return Math.max(...perms) - Math.min(...perms); } });
    },
    tambah10(r) {
      const n = r.int(11, 88), more = r.chance(0.5), ans = more ? n + 10 : n - 10;
      return SD.num(r, { stem: more ? '10 lebih banyak dari ' + n + ' adalah ….' : '10 lebih sedikit dari ' + n + ' adalah ….', ans,
        wrong: [[more ? n + 1 : n - 1, 'Itu berubah satu saja (satuan). Yang diminta berubah **10**, yaitu satu puluhan.'], [more ? n - 10 : n + 10, 'Arahnya terbalik. ' + (more ? 'Lebih banyak' : 'Lebih sedikit') + ' berarti ' + (more ? 'bertambah' : 'berkurang') + '.'], [more ? n + 100 : n - 100 < 0 ? n - 20 : n - 100, 'Perubahannya terlalu besar. Ingat 10 saja, tidak 100.'], [more ? n + 9 : n - 9, 'Selisihnya kurang satu dari 10.']],
        okWhy: 'Benar. ' + n + (more ? ' + 10 = ' : ' − 10 = ') + ans + '. Angka puluhan berubah satu, satuan tetap.',
        intuition: 'Menambah atau mengurangi 10 hanya menggeser **angka puluhan** naik atau turun satu. Angka satuan tidak berubah. Ini jalan pintas yang sangat berguna untuk berhitung cepat.',
        steps: ['10 sama dengan 1 puluhan, jadi yang berubah hanya angka puluhan.', 'Pecah ' + n + ' menjadi ' + tens(n) + ' puluhan dan ' + ones(n) + ' satuan.', (more ? 'Lebih banyak berarti tambah 1 puluhan: ' : 'Lebih sedikit berarti kurangi 1 puluhan: ') + tens(n) + (more ? ' + 1 = ' : ' − 1 = ') + (tens(n) + (more ? 1 : -1)) + ' puluhan.', 'Satuan tidak disentuh, tetap ' + ones(n) + '.', 'Gabungkan lagi: ' + ans + '.'],
        hints: ['Yang berubah puluhan atau satuan?', more ? 'Tambahkan 1 pada angka puluhan.' : 'Kurangi 1 dari angka puluhan.'], plot: nl(...win(Math.min(n, ans), 0, 0).map((x, i) => (i ? x + 10 : x)), [{ v: n, t: String(n) }, { v: ans, t: String(ans), c: 2 }], [{ a: n, b: ans, t: more ? '+10' : '−10' }]),
        check: () => (tens(n) + (more ? 1 : -1)) * 10 + ones(n) });
    },
  };

  SD.topic({ id: 'sd1-cacah', cls: 1, title: 'Bilangan cacah 1–100', blurb: 'Membilang, nilai tempat satuan dan puluhan, membandingkan dan mengurutkan bilangan sampai 100',
    gen: (r, lv) => G[r.pick(lv === 1 ? ['sesudah', 'sebelum', 'ikat', 'banding2'] : lv === 2 ? ['nilai', 'terbesar', 'loncat', 'ikat'] : ['susun', 'digit', 'loncat', 'tambah10'])](r, lv) });

  SD.materi('sd1-cacah', {
    intuisi: R`Bilangan cacah adalah bilangan yang kita pakai untuk **menghitung benda**: 0, 1, 2, 3, dan seterusnya. Kalau benda yang dihitung banyak, kita membuat **ikatan berisi 10**, seperti ikat lidi atau bungkus permen. Banyak ikatan disebut **puluhan**, sisa yang lepas disebut **satuan**. Jadi bilangan $47$ artinya 4 ikat isi 10 dan 7 yang lepas. Karena itu angka yang sama bisa bernilai berbeda tergantung tempatnya: angka $4$ pada $47$ bernilai $40$, tetapi pada $14$ hanya bernilai $4$. Inilah **nilai tempat**.`,
    konteks: R`Dipakai setiap hari: membaca nomor rumah, menghitung uang jajan, melihat halaman buku. Nilai tempat adalah fondasi semua hitungan berikutnya: penjumlahan bersusun, perkalian, pecahan, sampai kalkulus di perguruan tinggi, semuanya bertumpu pada "angka di tempat ini bernilai sekian".`,
    rumus: [
      [R`\overline{ab}=a\times10+b\times1`, R`Bilangan dua angka dengan angka puluhan $a$ dan satuan $b$. Contoh: $47=4\times10+7=40+7$. Syarat: $a$ tidak boleh $0$ (kalau $a=0$ bilangannya cuma satu angka).`],
      [R`n \;\to\; n+1 \;\text{(sesudah)},\qquad n \;\to\; n-1 \;\text{(sebelum)}`, R`Satu langkah ke kanan di garis bilangan berarti $+1$, ke kiri berarti $-1$. Syarat: tidak ada bilangan cacah sebelum $0$.`],
      [R`10\ \text{puluhan}=100,\qquad 10\ \text{satuan}=1\ \text{puluhan}`, R`Penukaran: sepuluh satuan menjadi satu puluhan, sepuluh puluhan menjadi satu ratusan. Karena itu satuan hanya boleh angka $0$ sampai $9$.`],
      [R`\text{bandingkan puluhan dulu};\ \text{jika sama, bandingkan satuan}`, R`Dipakai untuk melambangkan $<$ (lebih kecil), $>$ (lebih besar), dan $=$ (sama). Contoh: $83>38$ karena $8>3$ puluhan.`],
      [R`n,\ n+k,\ n+2k,\ n+3k,\ \dots`, R`Pola bilangan dengan loncatan sama besar $k$ (misalnya $k=2,5,10$). Untuk pola menurun, loncatannya $-k$.`],
    ],
    contoh: [
      { judul: 'Nilai tempat (pemanasan)', soal: R`Tentukan nilai angka $6$ pada bilangan $63$, lalu tulis $63$ sebagai puluhan ditambah satuan.`,
        grafik: Object.assign(pv(63), { caption: R`Gambar: $63$ terdiri dari 6 batang puluhan (tiap batang bernilai 10) dan 3 titik satuan.` }),
        langkah: [
          [R`63`, 'Bilangan ini punya dua angka: 6 di kiri dan 3 di kanan.'],
          [R`\underbrace{6}_{\text{puluhan}}\ \underbrace{3}_{\text{satuan}}`, 'Angka di sebelah kiri menempati tempat puluhan, angka di kanan menempati tempat satuan.'],
          [R`6\times10=60`, 'Angka 6 ada di tempat puluhan, jadi nilainya 6 kali sepuluh, bukan 6 saja.'],
          [R`63=60+3`, 'Gabungkan nilai puluhan (60) dan satuan (3).'],
        ], hasil: R`Angka $6$ pada $63$ bernilai $60$, dan $63=60+3$.`, cek: () => 6 * 10 + 3 === 63 },
      { judul: 'Soal cerita: satuan lebih dari 9 (jebakan ujian)', soal: R`Ibu menyiapkan 3 ikat pensil, tiap ikat berisi 10 pensil, dan 14 pensil lepas. Berapa seluruh pensil itu? Bilangan berapa yang tepat sesudahnya?`,
        grafik: Object.assign(Fig.numberline({ min: 30, max: 50, step: 1, labelEvery: 5, marks: [{ v: 30, t: '30' }, { v: 44, t: '44', c: 2 }], jumps: [{ a: 30, b: 40, t: '+10' }, { a: 40, b: 44, t: '+4' }] }), { caption: R`Dari $30$ loncat $10$ ke $40$, lalu $4$ lagi sampai $44$.` }),
        langkah: [
          [R`3\times10=30`, 'Tiap ikat isi 10, jadi 3 ikat berisi 30 pensil.'],
          [R`30+14`, 'Tambahkan 14 pensil yang lepas.'],
          [R`14=10+4`, 'Karena 14 lebih dari 9, sepuluh di antaranya membentuk satu puluhan lagi, sisa 4 satuan.'],
          [R`30+10+4=44`, 'Puluhan menjadi 3 + 1 = 4 puluhan, satuan 4, sehingga seluruhnya 44.'],
          [R`44+1=45`, 'Bilangan sesudah 44 adalah ditambah satu.'],
        ], hasil: R`Seluruhnya $44$ pensil, dan bilangan sesudahnya adalah $45$.`, cek: () => 3 * 10 + 14 === 44 && 44 + 1 === 45 },
    ],
    jebakan: [
      [R`Angka $5$ pada $53$ bernilai $5$.`, R`Angka $5$ ada di tempat puluhan, jadi nilainya $5\times10=50$. Maka $53=50+3$.`],
      [R`Bilangan sesudah $69$ adalah $610$ (satuan 9 ditambah 1 jadi 10, ditulis di sebelahnya).`, R`Satuan sudah penuh (sudah 9), jadi sepuluh satuan ditukar menjadi satu puluhan: sesudah $69$ adalah $70$.`],
      [R`$38>83$ karena satuannya $8$ lebih besar dari $3$.`, R`Bandingkan puluhan dulu: $8$ puluhan lebih banyak dari $3$ puluhan, jadi $83>38$. Satuan hanya dilihat kalau puluhannya sama.`],
    ],
    pra: [], lanjut: ['sd1-hitung', 'sd1-ukur', 'sd2-cacah'],
  });
})();

;
