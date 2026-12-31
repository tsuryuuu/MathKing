/* sd_lengkap.js: sub-materi SD yang belum ada: pecahan, bangun, dan data kelas 2; kemungkinan kelas 5. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const BENDA = ['kue', 'semangka', 'piza', 'martabak', 'apel', 'roti'];
  const NAMA = { 2: 'setengah', 3: 'sepertiga', 4: 'seperempat' };

  // ======================================================= sd2-pecahan
  const P = {
    arsir(r, lv) {
      const d = r.pick(lv === 1 ? [2, 4] : [2, 3, 4]), n = lv === 3 ? r.int(1, d - 1) : 1, benda = r.pick(BENDA), tulis = (a, b) => a + '/' + b;
      return SD.mc(r, { stem: 'Sebuah ' + benda + ' dipotong menjadi ' + d + ' bagian sama besar. ' + (n === 1 ? 'Satu bagian' : n + ' bagian') + ' dimakan. Bagian yang dimakan adalah ….',
        ok: { text: tulis(n, d), why: 'Benar. ' + n + ' dari ' + d + ' bagian yang sama besar.' },
        bad: [[tulis(d, n), 'Terbalik. Angka bawah adalah banyak semua potongan.'], [tulis(n, d - n || 1), 'Angka bawah itu semua potongan, bukan sisanya.'], [tulis(d - n, d), 'Itu bagian yang belum dimakan.'], [tulis(n, d + 1), 'Potongannya hanya ' + d + '.'], [tulis(n + 1, d + 2), 'Hitung lagi potongannya.']].filter(([t]) => t !== tulis(n, d)).map(([text, why]) => ({ text, why })),
        accept: null, intuition: 'Angka bawah memberi tahu ada berapa potongan sama besar. Angka atas memberi tahu berapa potong yang diambil.',
        steps: ['Semua potongan ada ' + d + ', jadi angka bawahnya ' + d + '.', 'Yang dimakan ' + n + ' potong, jadi angka atasnya ' + n + '.'], hints: ['Ada berapa potongan semuanya?', 'Berapa potong yang dimakan?'],
        plot: Fig.pie({ n, d, caption: 'Bagian berwarna = dimakan' }), check: () => n < d && n / d > 0 && n / d < 1 });
    },
    kumpulan(r, lv) {
      const d = r.pick(lv === 1 ? [2, 4] : [2, 3, 4]), tiap = r.int(2, lv === 1 ? 5 : 8), semua = d * tiap, th = r.pick(['kelereng', 'permen', 'stiker', 'pensil', 'kancing', 'balon']), n = lv === 3 ? r.int(1, d - 1) : 1, ans = n * tiap;
      return SD.num(r, { stem: 'Ada ' + semua + ' ' + th + '. Berapa ' + th + ' pada ' + (n === 1 ? NAMA[d] : n + '/' + d) + ' bagiannya?', ans,
        wrong: [[d, 'Itu banyak kelompoknya.'], [semua - ans, 'Itu sisanya.'], [semua - d, 'Pecahan berarti membagi sama banyak, bukan mengurangi.'], [ans + 1, 'Kelebihan satu.']],
        okWhy: 'Benar.', intuition: 'Bagi semua benda ke dalam kelompok yang sama banyak, sebanyak angka bawah pecahan.',
        steps: ['Bagi ' + semua + ' menjadi ' + d + ' kelompok: tiap kelompok ' + tiap + '.', 'Ambil ' + n + ' kelompok: ' + ans + '.'], hints: ['Buat ' + d + ' kelompok sama banyak.', 'Hitung isi kelompok yang diambil.'],
        plot: Fig.fracbar({ rows: [{ n, d }], caption: 'Semua ' + th + ' dibagi ' + d + ' kelompok' }), check: () => deret(semua).filter((i) => i % d < n).length });
    },
    banding(r, lv) {
      const [a, b] = r.shuffle([2, 3, 4]).slice(0, 2), besar = r.chance(0.5), ans = besar ? Math.min(a, b) : Math.max(a, b), benda = r.pick(BENDA), [x, y] = SD.pickNames(r, 2);
      return SD.mc(r, { stem: x + ' mendapat 1/' + a + ' ' + benda + ' dan ' + y + ' mendapat 1/' + b + ' ' + benda + ' yang sama besar. Potongan yang **lebih ' + (besar ? 'besar' : 'kecil') + '** adalah ….',
        ok: { text: '1/' + ans, why: 'Benar. Makin banyak potongan, tiap potongan makin kecil.' },
        bad: [{ text: '1/' + (ans === a ? b : a), why: 'Terbalik. Bandingkan gambarnya.' }, { text: 'Sama besar', why: 'Banyak potongannya berbeda, jadi besarnya berbeda.' }, { text: 'Tidak bisa dibandingkan', why: 'Bisa, karena ' + benda + 'nya sama besar.' }],
        accept: null, intuition: 'Kue yang sama dibagi untuk lebih banyak orang membuat tiap orang dapat lebih sedikit.',
        steps: ['1/' + a + ' berarti satu dari ' + a + ' potong, 1/' + b + ' satu dari ' + b + ' potong.', 'Potongan yang lebih ' + (besar ? 'besar' : 'kecil') + ' adalah 1/' + ans + '.'], hints: ['Gambar kedua kuenya.', 'Potongan banyak berarti kecil-kecil.'],
        plot: Fig.fracbar({ rows: [{ n: 1, d: a }, { n: 1, d: b }] }), check: () => (besar ? 1 / ans > 1 / (ans === a ? b : a) : 1 / ans < 1 / (ans === a ? b : a)) });
    },
    utuh(r) {
      const d = r.pick([2, 3, 4]), k = r.int(2, 9), benda = r.pick(BENDA), ans = d * k;
      return SD.num(r, { stem: 'Tiap ' + benda + ' dipotong menjadi ' + d + ' bagian sama besar. Ada ' + k + ' ' + benda + '. Berapa potong ' + NAMA[d] + 'an semuanya?', ans,
        wrong: [[k + d, 'Tiap ' + benda + ' menghasilkan ' + d + ' potong, jadi dikalikan.'], [k, 'Itu banyak ' + benda + 'nya.'], [ans - d, 'Ada satu ' + benda + ' yang terlewat.'], [ans + d, 'Kelebihan satu ' + benda + '.']],
        okWhy: 'Benar.', intuition: 'Satu benda utuh sama dengan semua potongannya digabung.',
        steps: ['1 ' + benda + ' menjadi ' + d + ' potong.', k + ' × ' + d + ' = ' + ans + '.'], hints: ['Berapa potong dari satu ' + benda + '?', 'Jumlahkan untuk semuanya.'],
        plot: Fig.pie({ n: d, d, caption: 'Satu utuh = ' + d + ' potong' }), check: () => deret(k).reduce((t) => t + d, 0) });
    },
  };

  // ======================================================= sd2-geometri
  const DATAR = [['segitiga', 3], ['persegi', 4], ['persegi panjang', 4], ['segilima', 5], ['segienam', 6], ['trapesium', 4], ['belah ketupat', 4], ['segidelapan', 8]];
  const gbDatar = (n) => Fig.polygon({ n, label: '' });
  const RUANG = [['kubus', 'dadu'], ['balok', 'kotak sepatu'], ['tabung', 'kaleng susu'], ['bola', 'kelereng'], ['kerucut', 'topi ulang tahun'], ['tabung', 'gulungan tisu'], ['balok', 'batu bata'], ['bola', 'jeruk'], ['kubus', 'rubik'], ['kerucut', 'nasi tumpeng']];
  const G = {
    sisi(r, lv) {
      const [a, sa] = r.pick(DATAR), [b, sb] = r.pick(DATAR), k = r.int(1, lv === 1 ? 3 : 5), m = lv === 3 ? r.int(1, 4) : 0, apa = r.pick(['sisi', 'sudut']), ans = k * sa + m * sb;
      return SD.num(r, { stem: 'Berapa banyak ' + apa + ' seluruhnya pada ' + k + ' ' + a + (m ? ' dan ' + m + ' ' + b : '') + '?', ans,
        wrong: [[k + sa, 'Tiap bangun punya ' + sa + ' ' + apa + ', jadi dijumlahkan berulang.'], [ans + sa, 'Ada satu bangun yang terhitung dua kali.'], [ans - 1, 'Kurang satu.'], [ans + 1, 'Kelebihan satu.']],
        okWhy: 'Benar.', intuition: 'Bangun datar bersisi lurus punya banyak sudut yang sama dengan banyak sisinya.',
        steps: ['Satu ' + a + ' punya ' + sa + ' ' + apa + '.', k + ' × ' + sa + (m ? ' + ' + m + ' × ' + sb : '') + ' = ' + ans + '.'], hints: ['Berapa ' + apa + ' satu ' + a + '?', 'Jumlahkan semua bangunnya.'],
        plot: gbDatar(sa), check: () => deret(k).reduce((t) => t + sa, 0) + deret(m).reduce((t) => t + sb, 0) });
    },
    nama(r) {
      const p = r.pick([['segitiga', 3], ['segilima', 5], ['segienam', 6], ['segidelapan', 8], ['segitujuh', 7], ['segiempat', 4]]), semua = [['segitiga', 3], ['segiempat', 4], ['segilima', 5], ['segienam', 6], ['segitujuh', 7], ['segidelapan', 8]], cara = r.pick(['sisi', 'titik sudut', 'garis lurus']);
      return SD.mc(r, { stem: cara === 'garis lurus' ? 'Bangun datar tertutup yang dibuat dari ' + p[1] + ' garis lurus disebut ….' : 'Bangun datar yang memiliki ' + p[1] + ' ' + cara + ' adalah ….',
        ok: { text: p[0], why: 'Benar. Namanya mengikuti banyak sisinya.' }, bad: r.shuffle(semua.filter((x) => x[0] !== p[0])).slice(0, 4).map((x) => ({ text: x[0], why: x[0] + ' punya ' + x[1] + ' sisi.' })),
        accept: null, intuition: 'Nama segi banyak memberi tahu banyak sisinya: tiga, empat, lima, dan seterusnya.', steps: ['Banyak sisinya ' + p[1] + '.', 'Jadi namanya ' + p[0] + '.'], hints: ['Hitung sisinya.', '"Segi" diikuti banyaknya.'],
        plot: gbDatar(p[1]), check: () => semua.find((x) => x[1] === p[1])[0] === p[0] });
    },
    ruang(r) {
      const [bangun, benda] = r.pick(RUANG);
      return SD.mc(r, { stem: 'Bentuk ' + benda + ' mirip bangun ruang ….', ok: { text: bangun, why: 'Benar.' }, bad: ['kubus', 'balok', 'tabung', 'bola', 'kerucut'].filter((x) => x !== bangun).map((x) => ({ text: x, why: 'Bandingkan bentuk sisinya: ' + benda + ' tidak berbentuk ' + x + '.' })),
        accept: null, intuition: 'Bayangkan memegang bendanya: apakah bisa menggelinding, punya pojok, atau punya ujung runcing?', steps: ['Perhatikan bentuk ' + benda + '.', 'Bentuknya seperti ' + bangun + '.'], hints: ['Apakah bisa menggelinding?', 'Apakah punya ujung runcing atau pojok?'],
        plot: Fig.solid({ type: bangun === 'tabung' || bangun === 'kerucut' || bangun === 'bola' ? bangun : 'prisma' }), check: () => RUANG.some((x) => x[0] === bangun && x[1] === benda) });
    },
    susun(r, lv) {
      const [hasil, per, nama] = r.pick([['persegi', 2, 'segitiga siku-siku sama kaki'], ['persegi panjang', 2, 'persegi'], ['persegi besar', 4, 'persegi kecil'], ['segienam', 6, 'segitiga sama sisi'], ['segitiga besar', 4, 'segitiga kecil']]), k = r.int(2, lv === 1 ? 4 : 9), ans = per * k;
      return SD.num(r, { stem: 'Satu ' + hasil + ' disusun dari ' + per + ' ' + nama + '. Berapa ' + nama + ' untuk membuat ' + k + ' ' + hasil + '?', ans,
        wrong: [[per + k, 'Tiap ' + hasil + ' butuh ' + per + ', jadi dikalikan.'], [ans - per, 'Ada satu bangun yang belum dibuat.'], [ans + per, 'Kelebihan satu bangun.'], [k, 'Itu banyak bangun yang dibuat.']],
        okWhy: 'Benar.', intuition: 'Bangun yang besar bisa dirangkai dari potongan-potongan kecil, seperti bermain tangram.',
        steps: ['1 ' + hasil + ' butuh ' + per + '.', k + ' × ' + per + ' = ' + ans + '.'], hints: ['Berapa potongan untuk satu bangun?', 'Ulangi untuk semua bangun.'],
        plot: Fig.polygon({ n: per === 6 ? 6 : hasil.startsWith('segitiga') ? 3 : 4, label: hasil }), check: () => deret(k).reduce((t) => t + per, 0) });
    },
  };

  // ======================================================= sd2-data
  const TEMA = [['Buah kesukaan', ['Apel', 'Jeruk', 'Mangga', 'Pisang'], 'anak'], ['Hewan peliharaan', ['Kucing', 'Ikan', 'Burung', 'Ayam'], 'anak'], ['Warna kesukaan', ['Merah', 'Biru', 'Hijau', 'Kuning'], 'anak'], ['Buku yang dipinjam', ['Senin', 'Selasa', 'Rabu', 'Kamis'], 'buku'], ['Cara ke sekolah', ['Jalan', 'Sepeda', 'Motor', 'Mobil'], 'anak']];
  const data = (r, per) => { const [judul, label, unit] = r.pick(TEMA), nilai = r.shuffle(deret(8, 1)).slice(0, 4).map((x) => x * per); const teks = label.map((l, i) => l + ' ' + '●'.repeat(nilai[i] / per)).join(';  '); return { judul, label, unit, nilai, teks, gb: Fig.picto({ rows: label.map((l, i) => ({ label: l, n: nilai[i] })), per, unit, caption: judul }) }; };
  const D = {
    baca(r, lv) {
      const d = data(r, lv === 1 ? 1 : 2), i = r.int(0, 3), ans = d.nilai[i];
      return SD.num(r, { stem: 'Piktogram **' + d.judul + '** (● = ' + (lv === 1 ? 1 : 2) + ' ' + d.unit + '):  ' + d.teks + '.  Berapa banyak untuk ' + d.label[i] + '?', ans,
        wrong: [[d.nilai[(i + 1) % 4], 'Itu baris ' + d.label[(i + 1) % 4] + '.'], [lv === 1 ? ans + 1 : ans / 2, lv === 1 ? 'Kelebihan satu.' : 'Itu banyak gambarnya. Tiap gambar berarti 2.'], [ans - 1, 'Hitung lagi gambarnya.'], [ans * 2, 'Terlalu banyak.']],
        okWhy: 'Benar.', intuition: 'Piktogram memakai gambar untuk menunjukkan banyaknya benda. Cek dulu satu gambar bernilai berapa.',
        steps: ['Cari baris ' + d.label[i] + '.', 'Ada ' + ans / (lv === 1 ? 1 : 2) + ' gambar, jadi ' + ans + ' ' + d.unit + '.'], hints: ['Cari barisnya dulu.', 'Lihat nilai satu gambar.'], plot: d.gb, check: () => deret(ans / (lv === 1 ? 1 : 2)).reduce((t) => t + (lv === 1 ? 1 : 2), 0) });
    },
    jumlah(r, lv) {
      const d = data(r, lv === 3 ? 2 : 1), [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2), selisih = r.chance(0.5), a = d.nilai[i], b = d.nilai[j], ans = selisih ? Math.abs(a - b) : a + b;
      return SD.num(r, { stem: 'Piktogram **' + d.judul + '** (● = ' + (lv === 3 ? 2 : 1) + '):  ' + d.teks + '.  ' + (selisih ? 'Berapa selisih ' + d.label[i] + ' dan ' + d.label[j] + '?' : 'Berapa jumlah ' + d.label[i] + ' dan ' + d.label[j] + '?'), ans,
        wrong: [[selisih ? a + b : Math.abs(a - b), selisih ? 'Selisih berarti dikurangi.' : 'Jumlah berarti ditambah.'], [a, 'Itu baru satu baris.'], [b, 'Itu baru satu baris.'], [ans + 1, 'Kelebihan satu.']],
        okWhy: 'Benar.', intuition: 'Baca dulu kedua barisnya, baru ditambah atau dikurangi sesuai pertanyaan.',
        steps: [d.label[i] + ' = ' + a + ', ' + d.label[j] + ' = ' + b + '.', selisih ? Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + ans + '.' : a + ' + ' + b + ' = ' + ans + '.'], hints: ['Baca satu baris demi satu baris.', selisih ? 'Selisih: yang besar dikurangi yang kecil.' : 'Gabungkan keduanya.'], plot: d.gb, check: () => (selisih ? Math.max(a, b) - Math.min(a, b) : b + a) });
    },
    paling(r) {
      const per = r.pick([1, 2]), d = data(r, per), banyak = r.chance(0.5), ans = d.nilai.indexOf(banyak ? Math.max(...d.nilai) : Math.min(...d.nilai));
      return SD.mc(r, { stem: 'Piktogram **' + d.judul + '** (● = ' + per + '):  ' + d.teks + '.  Yang paling **' + (banyak ? 'banyak' : 'sedikit') + '** adalah ….', ok: { text: d.label[ans], why: 'Benar. Barisnya paling ' + (banyak ? 'panjang' : 'pendek') + '.' },
        bad: d.label.filter((_, i) => i !== ans).map((l) => ({ text: l, why: 'Masih ada baris yang lebih ' + (banyak ? 'panjang' : 'pendek') + '.' })), accept: null, intuition: 'Semua gambar bernilai sama, jadi cukup bandingkan panjang barisnya.',
        steps: ['Bandingkan banyak gambar tiap baris.', 'Paling ' + (banyak ? 'banyak' : 'sedikit') + ': ' + d.label[ans] + '.'], hints: ['Lihat panjang barisnya.', 'Hitung gambarnya.'], plot: d.gb, check: () => d.nilai.every((v, i) => i === ans || (banyak ? v < d.nilai[ans] : v > d.nilai[ans])) });
    },
    turus(r, lv) {
      const n = r.int(lv === 1 ? 3 : 8, lv === 1 ? 12 : 29), gambar = deret(Math.floor(n / 5)).map(() => '||||/').concat(n % 5 ? ['|'.repeat(n % 5)] : []).join('  ');
      return SD.num(r, { stem: 'Turus berikut mencatat banyak ' + r.pick(['siswa yang hadir', 'mobil yang lewat', 'buku yang dibaca', 'bola di keranjang']) + ':  ' + gambar + '  (||||/ berarti 5). Berapa banyaknya?', ans: n,
        wrong: [[n - Math.floor(n / 5), 'Garis miring juga dihitung: tiap ikat bernilai 5.'], [n + 1, 'Kelebihan satu.'], [n - 1, 'Kurang satu.'], [Math.floor(n / 5) * 5, 'Turus sisanya belum dihitung.'], [n + 5, 'Kelebihan satu ikat.']],
        okWhy: 'Benar.', intuition: 'Turus diikat lima-lima supaya cepat dihitung: 5, 10, 15, lalu tambah sisanya.',
        steps: ['Ada ' + Math.floor(n / 5) + ' ikat lima dan ' + (n % 5) + ' turus sisa.', Math.floor(n / 5) + ' × 5 + ' + (n % 5) + ' = ' + n + '.'], hints: ['Hitung ikat limanya dulu.', 'Lalu tambahkan turus sisa.'], plot: Fig.table({ head: ['Ikat lima', 'Sisa'], rows: [[Math.floor(n / 5), n % 5]], alt: 'Ringkasan turus' }),
        check: () => gambar.replace(/\s/g, '').length });
    },
  };

  // ======================================================= sd5-peluang
  const WARNA = ['merah', 'biru', 'hijau', 'kuning'];
  const kantong = (r, min) => { let n; do n = r.shuffle(deret(9, 1)).slice(0, min); while (new Set(n).size < min); return { warna: r.shuffle(WARNA).slice(0, min), n }; };
  const gbKantong = (k) => Fig.picto({ rows: k.warna.map((w, i) => ({ label: w, n: k.n[i] })), per: 1, unit: 'bola', caption: 'Isi kantong' });
  const K = {
    lebih(r, lv) {
      const k = kantong(r, lv === 1 ? 3 : 4), besar = r.chance(0.5), ans = k.n.indexOf(besar ? Math.max(...k.n) : Math.min(...k.n));
      return SD.mc(r, { stem: 'Sebuah kantong berisi ' + k.warna.map((w, i) => k.n[i] + ' bola ' + w).join(', ') + '. Diambil satu tanpa melihat. Warna yang **paling ' + (besar ? 'besar' : 'kecil') + '** kemungkinannya terambil adalah ….',
        ok: { text: k.warna[ans], why: 'Benar. Jumlah bolanya paling ' + (besar ? 'banyak' : 'sedikit') + '.' }, bad: WARNA.concat(['semua sama']).filter((w) => w !== k.warna[ans]).map((w) => ({ text: w, why: 'Bandingkan banyak bola tiap warna.' })), accept: null,
        intuition: 'Makin banyak bola suatu warna, makin besar kemungkinannya terambil.', steps: ['Bandingkan banyak bolanya: ' + k.n.join(', ') + '.', 'Paling ' + (besar ? 'banyak' : 'sedikit') + ' adalah ' + k.warna[ans] + '.'], hints: ['Warna mana yang bolanya paling ' + (besar ? 'banyak' : 'sedikit') + '?', 'Urutkan jumlahnya.'],
        plot: gbKantong(k), check: () => k.n.every((v, i) => i === ans || (besar ? v < k.n[ans] : v > k.n[ans])) });
    },
    pecahan(r, lv) {
      const k = kantong(r, lv === 1 ? 2 : 3), total = k.n.reduce((a, b) => a + b, 0), i = r.int(0, k.n.length - 1), bukan = lv === 3, a = bukan ? total - k.n[i] : k.n[i], tulis = (p, q) => p + '/' + q;
      const calon = [[tulis(a, total - a), 'Penyebutnya semua bola, bukan bola sisanya.'], [tulis(total - a, total), bukan ? 'Itu kemungkinan terambil ' + k.warna[i] + '.' : 'Itu kemungkinan **bukan** ' + k.warna[i] + '.'], [tulis(1, k.n.length), 'Banyak bola tiap warna berbeda, jadi tidak boleh dibagi rata per warna.'], [tulis(a, total + 1), 'Banyak semua bola adalah ' + total + '.'], [tulis(a + 1, total), 'Hitung lagi bolanya.']];
      return SD.mc(r, { stem: 'Kantong berisi ' + k.warna.map((w, j) => k.n[j] + ' bola ' + w).join(', ') + '. Kemungkinan terambil bola ' + (bukan ? '**bukan** ' : '') + k.warna[i] + ' adalah ….', ok: { text: tulis(a, total), why: 'Benar. ' + a + ' dari ' + total + ' bola.' },
        bad: calon.filter(([t]) => t !== tulis(a, total)).map(([text, why]) => ({ text, why })), accept: null, intuition: 'Kemungkinan = banyak bola yang diinginkan dibagi banyak semua bola.',
        steps: ['Semua bola: ' + k.n.join(' + ') + ' = ' + total + '.', 'Yang diinginkan: ' + a + '.', 'Kemungkinannya ' + a + '/' + total + '.'], hints: ['Hitung semua bola dulu.', 'Berapa yang sesuai permintaan?'], plot: gbKantong(k),
        check: () => { const isi = [].concat(...k.warna.map((w, j) => Array(k.n[j]).fill(w))); return isi.filter((w) => (bukan ? w !== k.warna[i] : w === k.warna[i])).length === a && isi.length === total; } });
    },
    kata(r) {
      const n = r.int(3, 12), [x, y] = r.shuffle(WARNA).slice(0, 2), tipe = r.pick(['pasti', 'mustahil', 'mungkin', 'sama']), m = r.int(2, 9);
      const stem = { pasti: 'Kantong hanya berisi ' + n + ' bola ' + x + '. Terambil bola ' + x + ' adalah kejadian yang ….', mustahil: 'Kantong hanya berisi ' + n + ' bola ' + x + '. Terambil bola ' + y + ' adalah kejadian yang ….', mungkin: 'Kantong berisi ' + n + ' bola ' + x + ' dan ' + (n + m) + ' bola ' + y + '. Terambil bola ' + x + ' adalah kejadian yang ….', sama: 'Kantong berisi ' + n + ' bola ' + x + ' dan ' + n + ' bola ' + y + '. Kemungkinan terambil ' + x + ' dibanding ' + y + ' adalah ….' }[tipe];
      const teks = { pasti: 'pasti terjadi', mustahil: 'mustahil terjadi', mungkin: 'mungkin terjadi, tetapi kurang besar', sama: 'sama besar' };
      return SD.mc(r, { stem, ok: { text: teks[tipe], why: 'Benar.' }, bad: ['pasti terjadi', 'mustahil terjadi', 'mungkin terjadi, tetapi kurang besar', 'sama besar', 'mungkin terjadi dan lebih besar'].filter((t) => t !== teks[tipe]).map((t) => ({ text: t, why: 'Lihat lagi isi kantongnya.' })), accept: null,
        intuition: 'Pasti: tidak mungkin gagal. Mustahil: tidak mungkin terjadi. Di antara keduanya disebut mungkin.', steps: ['Lihat warna apa saja yang ada di kantong.', 'Jadi jawabannya: ' + teks[tipe] + '.'], hints: ['Adakah bola warna itu?', 'Adakah warna lain?'],
        plot: Fig.table({ head: ['Warna', 'Banyak'], rows: [[x, n], [y, tipe === 'sama' ? n : tipe === 'mungkin' ? n + m : 0]], alt: 'Isi kantong' }), check: () => { const nx = n, ny = tipe === 'sama' ? n : tipe === 'mungkin' ? n + m : 0; return tipe === 'pasti' ? ny === 0 : tipe === 'mustahil' ? ny === 0 : tipe === 'sama' ? nx === ny : nx < ny; } });
    },
    harapan(r, lv) {
      const [alat, semua, ket, cocok] = r.pick([['koin', 2, 'muncul angka', 1], ['dadu', 6, 'muncul angka 6', 1], ['dadu', 6, 'muncul bilangan genap', 3], ['dadu', 6, 'muncul bilangan lebih dari 4', 2], ['roda 4 warna sama besar', 4, 'berhenti di merah', 1], ['roda 8 bagian sama besar (3 biru)', 8, 'berhenti di biru', 3]]), k = r.int(lv === 1 ? 2 : 10, lv === 1 ? 10 : 60), kali = semua * k, ans = cocok * k;
      return SD.num(r, { stem: 'Sebuah ' + alat + ' dicoba ' + kali + ' kali. Kira-kira berapa kali ' + ket + '?', ans,
        wrong: [[kali / 2 === ans ? kali : kali / 2, 'Belum tentu setengahnya. Hitung bagian yang cocok.'], [k === ans ? k * 2 : k, 'Itu untuk satu hasil saja.'], [kali - ans, 'Itu yang tidak cocok.'], [ans + 1, 'Kelebihan satu.']],
        okWhy: 'Benar. Ini perkiraan; hasil percobaan nyata bisa sedikit berbeda.', intuition: 'Kalau kemungkinannya ' + cocok + ' dari ' + semua + ', maka dalam banyak percobaan kira-kira sebagian sebesar itulah yang cocok.',
        steps: ['Kemungkinannya ' + cocok + '/' + semua + '.', cocok + '/' + semua + ' × ' + kali + ' = ' + ans + '.'], hints: ['Berapa kemungkinan dalam satu percobaan?', 'Kalikan dengan banyak percobaan.'], plot: Fig.fracbar({ rows: [{ n: cocok, d: semua }] }),
        check: () => deret(kali).filter((i) => i % semua < cocok).length });
    },
  };

  const daftar = (id, cls, title, blurb, jenis, level) => SD.topic({ id, cls, title, blurb, gen: (r, lv) => jenis[r.pick(level[lv - 1])](r, lv) });
  daftar('sd2-pecahan', 2, 'Pecahan sederhana', 'Setengah, sepertiga, dan seperempat dari benda utuh dan kumpulan', P, [['arsir', 'kumpulan', 'utuh'], ['arsir', 'kumpulan', 'banding', 'utuh'], ['arsir', 'kumpulan', 'banding', 'utuh']]);
  daftar('sd2-geometri', 2, 'Mengenal bangun datar dan bangun ruang', 'Sisi dan sudut bangun datar, menyusun bangun, dan benda berbentuk bangun ruang', G, [['nama', 'sisi', 'ruang'], ['sisi', 'susun', 'ruang', 'nama'], ['sisi', 'susun', 'nama']]);
  daftar('sd2-data', 2, 'Turus dan piktogram', 'Mencatat data dengan turus dan membaca piktogram', D, [['turus', 'baca', 'paling'], ['turus', 'baca', 'jumlah', 'paling'], ['turus', 'jumlah', 'baca']]);
  daftar('sd5-peluang', 5, 'Kemungkinan suatu kejadian', 'Pasti, mungkin, mustahil, dan membandingkan besar kemungkinan', K, [['kata', 'lebih'], ['lebih', 'pecahan', 'kata', 'harapan'], ['pecahan', 'harapan', 'lebih']]);

  // ---------- materi ----------
  SD.materi('sd2-pecahan', {
    intuisi: 'Kalau sebuah kue dipotong menjadi **2 bagian yang sama besar**, tiap potong disebut **setengah** atau 1/2. Dipotong 4 sama besar, tiap potong disebut **seperempat** atau 1/4. Kuncinya: potongannya harus sama besar.',
    konteks: 'Membagi makanan dengan teman, melipat kertas, dan membaca jam setengah.',
    rumus: [['1/2', 'Satu dari dua bagian sama besar.', 'Setengah'], ['1/3', 'Satu dari tiga bagian sama besar.', 'Sepertiga'], ['1/4', 'Satu dari empat bagian sama besar.', 'Seperempat']],
    contoh: [
      { judul: 'Membagi kue', soal: 'Kue dibagi 4 sama besar, dimakan 1. Berapa bagian yang dimakan?', grafik: Fig.pie({ n: 1, d: 4, caption: '1 dari 4 bagian' }), langkah: [['4', 'Banyak semua potongan.'], ['1', 'Banyak yang dimakan.'], ['1/4', 'Ditulis atas per bawah.']], hasil: '1/4 (seperempat)', cek: () => 1 / 4 === 0.25 },
      { judul: 'Setengah dari kumpulan', soal: 'Berapa setengah dari 8 permen?', grafik: Fig.fracbar({ rows: [{ n: 1, d: 2 }] }), langkah: [['8', 'Semua permen.'], ['4 dan 4', 'Bagi dua kelompok sama banyak.'], ['4', 'Ambil satu kelompok.']], hasil: '4 permen', cek: () => 8 / 2 === 4 },
    ],
    jebakan: [['Potongan tidak sama besar tetap disebut setengah.', 'Harus sama besar.'], ['1/4 lebih besar dari 1/2 karena 4 lebih besar dari 2.', 'Makin banyak potongan, tiap potong makin kecil.'], ['Angka bawah adalah sisa potongan.', 'Angka bawah adalah banyak semua potongan.']],
    pra: ['sd1-hitung'], lanjut: ['sd3-pecahan'],
  });
  SD.materi('sd2-geometri', {
    intuisi: '**Bangun datar** itu rata seperti gambar di kertas: segitiga, persegi, lingkaran. **Bangun ruang** punya isi dan bisa dipegang: kubus, balok, tabung, bola, kerucut. Bangun datar dikenali dari banyak **sisi** dan **sudutnya**.',
    konteks: 'Mengenali bentuk ubin, rambu jalan, kemasan makanan, dan bermain balok susun.',
    rumus: [['segitiga: 3 sisi', 'Tiga sisi dan tiga sudut.', 'Segitiga'], ['segiempat: 4 sisi', 'Persegi dan persegi panjang termasuk di sini.', 'Segiempat'], ['segienam: 6 sisi', 'Seperti lubang sarang lebah.', 'Segienam']],
    contoh: [
      { judul: 'Menghitung sisi', soal: 'Berapa sisi semuanya pada 2 segitiga?', grafik: gbDatar(3), langkah: [['3', 'Sisi satu segitiga.'], ['3 + 3', 'Ada dua segitiga.'], ['6', 'Jumlahkan.']], hasil: '6 sisi', cek: () => 3 + 3 === 6 },
      { judul: 'Benda di rumah', soal: 'Kaleng susu berbentuk apa?', grafik: Fig.solid({ type: 'tabung' }), langkah: [['atas: lingkaran', 'Lihat tutupnya.'], ['bawah: lingkaran', 'Lihat alasnya.'], ['samping: lengkung', 'Bisa menggelinding.']], hasil: 'Tabung', cek: () => RUANG.some((x) => x[1] === 'kaleng susu' && x[0] === 'tabung') },
    ],
    jebakan: [['Lingkaran punya banyak sudut.', 'Lingkaran tidak punya sudut.'], ['Persegi yang dimiringkan bukan persegi lagi.', 'Bentuknya tetap, hanya posisinya berubah.'], ['Kubus dan persegi itu sama.', 'Persegi datar, kubus bangun ruang.']],
    pra: ['sd1-ukur'], lanjut: ['sd3-geometri'],
  });
  SD.materi('sd2-data', {
    intuisi: '**Data** adalah catatan tentang banyak sesuatu. **Turus** mencatat dengan garis, diikat lima-lima (||||/). **Piktogram** memakai gambar: tiap gambar mewakili sejumlah benda, jadi banyaknya langsung terlihat.',
    konteks: 'Mencatat teman yang hadir, buah kesukaan di kelas, atau mobil yang lewat.',
    rumus: [['||||/ = 5', 'Satu ikat turus bernilai lima.', 'Turus ikat lima'], ['banyak = gambar × nilai gambar', 'Selalu cek satu gambar bernilai berapa.', 'Membaca piktogram']],
    contoh: [
      { judul: 'Membaca turus', soal: 'Berapa nilai ||||/  |||?', grafik: Fig.table({ head: ['Ikat lima', 'Sisa'], rows: [[1, 3]], alt: 'Turus' }), langkah: [['||||/ = 5', 'Satu ikat.'], ['||| = 3', 'Sisanya.'], ['5 + 3 = 8', 'Jumlahkan.']], hasil: '8', cek: () => 5 + 3 === 8 },
      { judul: 'Membaca piktogram', soal: 'Baris Apel punya 3 gambar, 1 gambar = 2 anak. Berapa anak?', grafik: Fig.picto({ rows: [{ label: 'Apel', n: 6 }], per: 2, unit: 'anak' }), langkah: [['3 gambar', 'Hitung gambarnya.'], ['1 gambar = 2', 'Lihat keterangan.'], ['3 × 2 = 6', 'Kalikan.']], hasil: '6 anak', cek: () => 3 * 2 === 6 },
    ],
    jebakan: [['Satu gambar selalu berarti satu.', 'Lihat keterangannya, bisa 2 atau lebih.'], ['Garis miring turus tidak dihitung.', 'Garis miring adalah hitungan kelima.'], ['Baris terpanjang adalah yang paling sedikit.', 'Baris terpanjang berarti paling banyak.']],
    pra: ['sd1-cacah'], lanjut: ['sd3-data'],
  });
  SD.materi('sd5-peluang', {
    intuisi: 'Ada kejadian yang **pasti** (matahari terbit), **mustahil** (dadu biasa muncul 7), dan **mungkin** (koin muncul angka). Di antara yang mungkin, kita bisa membandingkan: makin banyak cara terjadinya, makin besar kemungkinannya.',
    konteks: 'Permainan dadu dan kartu, ramalan cuaca, serta menilai apakah suatu permainan adil.',
    rumus: [['kemungkinan = banyak cara yang cocok / banyak semua hasil', 'Berlaku bila tiap hasil sama mudah terjadi.', 'Besar kemungkinan'], ['mustahil = 0, pasti = 1', 'Kemungkinan selalu di antara 0 dan 1.', 'Rentang kemungkinan']],
    contoh: [
      { judul: 'Bola dalam kantong', soal: '3 bola merah dan 5 bola biru. Kemungkinan terambil merah?', grafik: Fig.picto({ rows: [{ label: 'merah', n: 3 }, { label: 'biru', n: 5 }], per: 1, unit: 'bola' }), langkah: [['3 + 5 = 8', 'Semua bola.'], ['3', 'Bola merah.'], ['3/8', 'Cocok dibagi semua.']], hasil: '3/8', cek: () => 3 + 5 === 8 },
      { judul: 'Dadu genap', soal: 'Kemungkinan dadu muncul bilangan genap?', grafik: Fig.fracbar({ rows: [{ n: 3, d: 6 }] }), langkah: [['2, 4, 6', 'Bilangan genap pada dadu.'], ['3 dari 6', 'Hitung.'], ['3/6 = 1/2', 'Sederhanakan.']], hasil: '1/2', cek: () => [1, 2, 3, 4, 5, 6].filter((x) => x % 2 === 0).length === 3 },
    ],
    jebakan: [['Koin sudah 3 kali angka, berikutnya pasti gambar.', 'Koin tidak mengingat; kemungkinannya tetap 1/2.'], ['Dua warna berarti selalu setengah-setengah.', 'Tergantung banyak bola tiap warna.'], ['Kemungkinan kecil berarti mustahil.', 'Kecil masih bisa terjadi.']],
    pra: ['sd4-pecahan', 'sd3-data'], lanjut: ['smp8-statpeluang'],
  });
})();
