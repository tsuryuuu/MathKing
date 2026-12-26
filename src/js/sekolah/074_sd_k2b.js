/* sd_k2b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, nl = SD.nl, id = SD.id;
  const arr = (a, b, cap) => Fig.rect({ w: a, h: b, unit: '', wLabel: a + ' kolom', hLabel: b + ' baris', center: '', cells: true, caption: cap, alt: 'Susunan ' + b + ' baris dan ' + a + ' kolom' });

  // ======================================================= sd2-kalibagi
  const K = {
    kali(r, lv) {
      const a = lv === 1 ? r.int(2, 5) : r.int(3, 9), b = lv === 1 ? r.int(2, 5) : r.int(4, 10), n = a * b;
      return SD.num(r, { stem: a + ' × ' + b + ' = ….', ans: n,
        wrong: [[a + b, 'Kamu menjumlah. ' + a + ' × ' + b + ' berarti ' + a + ' dijumlah sebanyak ' + b + ' kali.'], [n + a, 'Hitunganmu kelebihan satu kelompok. Ada ' + b + ' kelompok, bukan ' + (b + 1) + '.'], [n - a, 'Hitunganmu kurang satu kelompok. Ada ' + b + ' kelompok.'], [n + 1, 'Hampir. Cek lagi dengan penjumlahan berulang: ' + Array(b).fill(a).join(' + ') + '.']],
        okWhy: 'Benar. ' + Array(b).fill(a).join(' + ') + ' = ' + n + '.',
        intuition: 'Perkalian adalah **penjumlahan berulang**: ' + a + ' × ' + b + ' berarti ' + b + ' kelompok yang masing-masing berisi ' + a + '. Susunan baris dan kolom memperlihatkannya, dan jumlah kotak di semua baris adalah hasilnya.',
        steps: ['Perkalian adalah penjumlahan yang diulang.', a + ' × ' + b + ' dibaca: ada ' + b + ' kelompok, tiap kelompok berisi ' + a + '.', 'Tulis sebagai penjumlahan: ' + Array(b).fill(a).join(' + ') + '.', 'Tambahkan satu per satu: ' + Array.from({ length: b }, (_, i) => a * (i + 1)).join(', ') + '.', 'Hasilnya ' + n + '.'], hints: ['Berapa kelompok, berapa isi tiap kelompok?', 'Jumlahkan berulang.'], plot: arr(a, b, a + ' × ' + b + ' = ' + n + ' kotak.'),
        check: () => { let s = 0; for (let i = 0; i < b; i++) s += a; return s; } });
    },
    cerita(r, lv) {
      const th = r.pick(['kelereng', 'permen', 'apel', 'pensil', 'stiker']), box = r.pick(['kantong', 'kotak', 'piring', 'tas']), a = lv === 1 ? r.int(2, 5) : r.int(3, 9), b = lv === 1 ? r.int(2, 5) : r.int(3, 9), n = a * b;
      return SD.num(r, { stem: 'Ada ' + b + ' ' + box + '. Setiap ' + box + ' berisi ' + a + ' ' + th + '. Seluruhnya ada … ' + th + '.', ans: n,
        wrong: [[a + b, 'Kamu menjumlah ' + a + ' dan ' + b + ', padahal ' + b + ' ' + box + ' yang masing-masing berisi ' + a + '.'], [n + a, 'Satu ' + box + ' kelebihan.'], [n - a, 'Satu ' + box + ' terlewat.'], [Math.floor(b / a) || 1, 'Kamu membagi. Seluruhnya = jumlah dikali isi.']],
        okWhy: 'Benar. ' + b + ' × ' + a + ' = ' + n + '.', intuition: 'Kata **setiap** dan **seluruhnya** menandakan kelompok sama banyak, yang berarti perkalian: banyak kelompok × isi tiap kelompok.',
        steps: ['Tentukan dulu mana banyak kelompok dan mana isi tiap kelompok.', 'Banyak kelompok: ' + b + '.', 'Isi tiap kelompok: ' + a + '.', 'Semua kelompok isinya sama, jadi cukup dikalikan.', b + ' × ' + a + ' = ' + n + '.', 'Jadi ada ' + n + ' ' + th + '.'], hints: ['Berapa kelompok dan berapa isinya?', 'Kalikan keduanya.'], plot: arr(a, b, b + ' ' + box + ', tiap ' + box + ' ' + a + ' ' + th + '.'), check: () => { let s = 0; for (let i = 0; i < b; i++) s += a; return s; } });
    },
    bagi(r, lv) {
      const a = lv === 1 ? r.int(2, 5) : r.int(3, 9), q = lv === 1 ? r.int(2, 5) : r.int(3, 10), n = a * q;
      return SD.num(r, { stem: n + ' ÷ ' + a + ' = ….', ans: q,
        wrong: [[n - a, 'Itu hasil pengurangan satu kali. Pembagian berarti mengurang ' + a + ' berulang sampai habis dan menghitung berapa kali.'], [q + 1, 'Kelebihan satu. Cek: ' + a + ' × ' + (q + 1) + ' = ' + a * (q + 1) + ', bukan ' + n + '.'], [q - 1, 'Kurang satu. Cek: ' + a + ' × ' + (q - 1) + ' = ' + a * (q - 1) + ', bukan ' + n + '.'], [a, 'Itu pembagi. Yang dicari: ' + a + ' dikali berapa sama dengan ' + n + '.']],
        okWhy: 'Benar. ' + a + ' × ' + q + ' = ' + n + ', jadi ' + n + ' ÷ ' + a + ' = ' + q + '.',
        intuition: 'Pembagian adalah **kebalikan perkalian**: ' + n + ' ÷ ' + a + ' bertanya "' + a + ' dikali berapa sama dengan ' + n + '?". Atau: ' + n + ' dibagi rata ke ' + a + ' kelompok, tiap kelompok dapat berapa.',
        steps: ['Pembagian adalah kebalikan perkalian.', n + ' ÷ ' + a + ' artinya: ' + a + ' dikali berapa supaya menjadi ' + n + '?', 'Telusuri perkalian ' + a + ': ' + Array.from({ length: q }, (_, i) => a * (i + 1)).join(', ') + '.', 'Kita sampai di ' + n + ' pada urutan ke-' + q + '.', n + ' ÷ ' + a + ' = ' + q + '.'], hints: ['Pikirkan perkalian kebalikannya.', 'Cek hasil dengan mengalikan.'], plot: arr(q, a, n + ' kotak dibagi rata menjadi ' + a + ' baris: tiap baris ' + q + '.'),
        check: () => { let c = 0, x = n; while (x >= a) { x -= a; c++; } return x === 0 ? c : -1; } });
    },
    bagiCerita(r, lv) {
      const th = r.pick(['kue', 'jeruk', 'buku', 'balon']), [p] = SD.pickNames(r, 1), a = r.int(2, lv === 1 ? 5 : 9), q = r.int(3, lv === 1 ? 6 : 10), n = a * q, share = r.chance(0.5);
      return share ? SD.num(r, { stem: SD.cap(p) + ' membagi ' + n + ' ' + th + ' sama banyak kepada ' + a + ' temannya. Tiap teman mendapat … ' + th + '.', ans: q,
        wrong: [[n - a, 'Kamu mengurangi. Dibagi rata berarti dibagi.'], [n * a, 'Kamu mengalikan. Dibagi rata berarti pembagian.'], [a, 'Itu banyak teman. Yang ditanya bagian tiap teman.'], [q + 1, 'Cek: ' + a + ' × ' + (q + 1) + ' = ' + a * (q + 1) + ' bukan ' + n + '.']],
        okWhy: 'Benar. ' + n + ' ÷ ' + a + ' = ' + q + '.', intuition: '**Dibagi sama banyak** = pembagian. Seperti membagikan kartu satu per satu ke tiap teman sampai habis.',
        steps: ['Dibagi rata berarti semua mendapat bagian yang sama banyak.', 'Banyak benda ' + n + ', banyak penerima ' + a + '.', 'Operasinya bagi.', n + ' ÷ ' + a + ' = ' + q + '.', 'Cek: ' + a + ' orang masing-masing ' + q + ', totalnya ' + a + ' × ' + q + ' = ' + n + '.'], hints: ['Dibagi rata berarti pembagian.', 'Cek dengan perkalian.'], plot: arr(q, a, a + ' baris (teman), tiap baris ' + q + ' ' + th + '.'), check: () => { for (let x = 0; x <= 100; x++) if (x * a === n) return x; return -1; } })
        : SD.num(r, { stem: SD.cap(p) + ' punya ' + n + ' ' + th + '. Tiap kantong diisi ' + a + ' ' + th + '. Banyak kantong yang diperlukan ada ….', ans: q,
          wrong: [[n - a, 'Kamu mengurangi sekali. Pembagian = mengurang ' + a + ' berulang.'], [n + a, 'Kamu menjumlah, padahal ' + th + ' dikelompokkan.'], [a, 'Itu isi tiap kantong, bukan banyak kantong.'], [q - 1, 'Kurang satu kantong. Cek: ' + a + ' × ' + (q - 1) + ' = ' + a * (q - 1) + ' bukan ' + n + '.']],
          okWhy: 'Benar. ' + n + ' ÷ ' + a + ' = ' + q + ' kantong.', intuition: 'Mengelompokkan ' + th + ' ke dalam kantong berisi sama banyak = **mengurang berulang**: ' + n + ' dikurangi ' + a + ' berkali-kali sampai habis. Banyaknya pengurangan = hasil bagi.',
          steps: ['Pembagian bisa dibaca sebagai pengurangan berulang.', 'Mulai dari ' + n + ', kurangi ' + a + ' terus sampai habis.', 'Sisanya berturut-turut: ' + Array.from({ length: q }, (_, i) => n - a * (i + 1)).join(', ') + '.', 'Pengurangan dilakukan ' + q + ' kali.', 'Jadi ' + n + ' ÷ ' + a + ' = ' + q + '.'], hints: ['Berapa kali ' + a + ' bisa diambil dari ' + n + '?', 'Cek dengan perkalian.'], plot: arr(a, q, q + ' kantong, tiap kantong ' + a + ' ' + th + '.'), check: () => { let c = 0, x = n; while (x >= a) { x -= a; c++; } return x === 0 ? c : -1; } });
    },
    sisip(r, lv) { // hilang: ? × a = n
      const a = r.int(3, 9), q = r.int(3, 10), n = a * q, left = r.chance(0.5);
      return SD.num(r, { stem: left ? '… × ' + a + ' = ' + n : a + ' × … = ' + n, ans: q,
        wrong: [[n - a, 'Itu hasil pengurangan, bukan faktor yang hilang.'], [n + a, 'Itu menjumlah. Pakai pembagian: ' + n + ' ÷ ' + a + '.'], [q + 1, 'Cek: ' + a + ' × ' + (q + 1) + ' = ' + a * (q + 1) + ' bukan ' + n + '.'], [q - 1, 'Cek: ' + a + ' × ' + (q - 1) + ' = ' + a * (q - 1) + ' bukan ' + n + '.']],
        okWhy: 'Benar. ' + n + ' ÷ ' + a + ' = ' + q + ' dan ' + a + ' × ' + q + ' = ' + n + '.', intuition: 'Bilangan yang hilang dicari dengan **pembagian**: hasil dibagi bilangan yang diketahui. Urutan faktor tidak mengubah hasil: ' + a + ' × ' + q + ' = ' + q + ' × ' + a + '.',
        steps: ['Dalam perkalian, faktor yang belum diketahui dicari dengan membagi.', 'Hasil kalinya ' + n + ', faktor yang diketahui ' + a + '.', 'Faktor yang hilang = ' + n + ' ÷ ' + a + '.', n + ' ÷ ' + a + ' = ' + q + '.', 'Cek dengan mengisi kotak: ' + a + ' × ' + q + ' = ' + n + '.'], hints: ['Gunakan pembagian.', 'Cek dengan mengalikan.'], plot: arr(q, a, a + ' × ' + q + ' = ' + n), check: () => { for (let x = 1; x <= 20; x++) if (x * a === n) return x; return -1; } });
    },
    sisa(r, lv) { // pembagian dengan sisa ringan (hanya Sulit)
      const a = r.int(3, 8), q = r.int(3, 9), s = r.int(1, a - 1), n = a * q + s, th = r.pick(['kelereng', 'permen', 'stiker']);
      return SD.num(r, { stem: n + ' ' + th + ' dimasukkan ke kantong, tiap kantong ' + a + '. Kantong yang terisi penuh ada … (sisanya tidak cukup untuk satu kantong).', ans: q,
        wrong: [[q + 1, 'Sisa ' + s + ' belum cukup mengisi satu kantong penuh, jadi tidak dihitung.'], [s, 'Itu sisanya, bukan banyak kantong penuh.'], [n - a, 'Itu pengurangan satu kali.'], [q - 1, 'Kurang satu. Cek: ' + a + ' × ' + q + ' = ' + a * q + ' masih tidak lebih dari ' + n + '.']],
        okWhy: 'Benar. ' + a + ' × ' + q + ' = ' + a * q + ' (≤ ' + n + ') dan ' + a + ' × ' + (q + 1) + ' = ' + a * (q + 1) + ' (> ' + n + '). Sisa ' + s + '.', intuition: 'Kalau tidak habis dibagi rata, ada **sisa**. Cari kelipatan ' + a + ' yang paling dekat tapi **tidak melebihi** ' + n + '.',
        steps: ['Cari berapa kali ' + a + ' muat di dalam ' + n + ' tanpa melebihinya.', 'Coba ' + q + ' kali: ' + a + ' × ' + q + ' = ' + a * q + ', masih muat.', 'Coba ' + (q + 1) + ' kali: ' + a + ' × ' + (q + 1) + ' = ' + a * (q + 1) + ', sudah kelebihan.', 'Jadi yang penuh ' + q + ' kantong.', 'Sisa = ' + n + ' − ' + a * q + ' = ' + s + '.'], hints: ['Cari kelipatan terdekat yang tidak melebihi.', 'Selisihnya adalah sisa.'], plot: arr(q, a, q + ' kantong penuh berisi ' + a + ' = ' + a * q + '; sisa ' + s + '.'), check: () => Math.floor(n / a) === q && n % a === s ? q : -1 });
    },
  };
  SD.topic({ id: 'sd2-kalibagi', cls: 2, title: 'Perkalian dan pembagian dasar', blurb: 'Perkalian sebagai penjumlahan berulang dan pembagian sebagai pengurangan berulang',
    gen: (r, lv) => K[r.pick(lv === 1 ? ['kali', 'cerita', 'bagi'] : lv === 2 ? ['kali', 'cerita', 'bagi', 'bagiCerita', 'sisip'] : ['cerita', 'bagiCerita', 'sisip', 'sisa', 'bagi'])](r, lv) });
  SD.materi('sd2-kalibagi', {
    intuisi: R`Perkalian adalah cara cepat **menjumlah kelompok yang sama banyak**. $4\times3$ berarti $3$ kelompok berisi $4$: $4+4+4=12$. Kalau disusun dalam baris dan kolom, jumlah kotak di semua baris sama dengan hasilnya. Pembagian kebalikannya: $12\div3$ berarti membagi $12$ sama banyak ke $3$ kelompok, atau mengurangi $3$ berulang dari $12$ sampai habis. Karena itu setiap pembagian dicek dengan perkalian, dan sebaliknya.`,
    konteks: R`Dipakai membagi barang, menghitung harga banyak barang, dan tabel perkalian. Ini fondasi perkalian bersusun, pecahan sebagai hasil bagi (Kelas 3-4), faktor/kelipatan (Kelas 4), dan di SMP menjadi aljabar $ax=b$.`,
    rumus: [
      [R`a\times b=\underbrace{a+a+\dots+a}_{b\text{ kali}}`, R`Perkalian sebagai penjumlahan berulang, dengan $a$ isi tiap kelompok dan $b$ banyak kelompok.`],
      [R`a\times b=b\times a`, R`Sifat tukar tempat: susunan $3$ baris $\times$ $5$ kolom sama banyak dengan $5$ baris $\times$ $3$ kolom.`],
      [R`n\div a=q\ \Longleftrightarrow\ a\times q=n`, R`Pembagian kebalikan perkalian. Berlaku bila $a\neq0$ (tidak boleh membagi dengan nol).`],
      [R`a\times1=a,\quad a\times0=0,\quad a\div1=a`, R`Sifat bilangan 1 dan 0. $0\div a=0$ tetapi $a\div0$ tidak terdefinisi.`],
      [R`n=a\times q+s,\quad 0\le s<a`, R`Pembagian dengan sisa $s$: sisa selalu lebih kecil dari pembagi $a$.`],
    ],
    contoh: [
      { judul: 'Perkalian sebagai kelompok (pemanasan)', soal: R`Ada $4$ piring, tiap piring berisi $3$ kue. Berapa kue seluruhnya?`,
        grafik: SD.fig(arr(3, 4, '4 baris (piring), tiap baris 3 kue.'), R`Susunan $4\times3$.`),
        langkah: [
          [R`4\text{ piring},\ 3\text{ kue/piring}`, 'Ada 4 kelompok sama banyak, masing-masing 3. Itu pertanda perkalian.'],
          [R`3+3+3+3=12`, 'Jumlahkan berulang sebanyak banyaknya piring.'],
          [R`4\times3=12`, 'Tulis ringkas sebagai perkalian.'],
          [R`12\div4=3`, 'Cek dengan pembagian: 12 kue dibagi 4 piring, tiap piring 3.'],
        ], hasil: R`$12$ kue.`, cek: () => 3 + 3 + 3 + 3 === 12 && 4 * 3 === 12 && 12 / 4 === 3 },
      { judul: 'Pembagian dengan sisa (jebakan ujian)', soal: R`Ada $23$ permen, dimasukkan ke kantong, tiap kantong $5$ permen. Berapa kantong penuh dan berapa sisa permen?`,
        grafik: SD.fig(arr(5, 4, '4 kantong penuh (20 permen); sisa 3 permen.'), R`$4$ baris penuh berisi $5$.`),
        langkah: [
          [R`5\times4=20\le23`, 'Cari kelipatan 5 terdekat yang tidak melebihi 23.'],
          [R`5\times5=25>23`, 'Kelipatan berikutnya sudah lewat, jadi 5 kantong tidak cukup.'],
          [R`23-20=3`, 'Sisa permen = permen awal dikurangi yang sudah masuk kantong.'],
          [R`3<5`, 'Sisa harus lebih kecil dari isi kantong; 3 < 5, jadi tidak bisa mengisi satu kantong lagi.'],
          [R`23=5\times4+3`, 'Cek: 20 + 3 = 23.'],
        ], hasil: R`$4$ kantong penuh, sisa $3$ permen.`, cek: () => 5 * 4 + 3 === 23 && 3 < 5 },
    ],
    jebakan: [
      [R`$6\times4=10$ karena $6+4=10$.`, R`$6\times4=6+6+6+6=24$. Perkalian adalah menjumlah **berulang**, bukan menjumlah dua bilangan.`],
      [R`$20\div4=16$ karena $20-4=16$.`, R`Satu kali pengurangan bukan hasil bagi. $4\times5=20$, jadi $20\div4=5$.`],
      [R`$17\div5=4$ sisa $3$.`, R`$5\times4=20>17$. Yang benar $5\times3=15$, sisa $2$ (sisa harus kurang dari $5$ dan jumlahnya tepat $17$).`],
      [R`$8\div0=0$ atau $8$.`, R`Pembagian dengan nol tidak terdefinisi: tidak ada bilangan yang dikali $0$ menghasilkan $8$.`],
    ],
    pra: ['sd1-hitung', 'sd2-bersusun'], lanjut: ['sd3-hitung', 'sd4-faktor'],
  });

  // ======================================================= sd2-ukur
  const U = {
    panjang(r, lv) {
      const toCm = r.chance(0.6), m = r.int(2, lv === 1 ? 5 : 9), c = lv === 1 ? 0 : r.pick([10, 20, 25, 30, 40, 50, 75]);
      return toCm ? SD.num(r, { stem: m + ' m' + (c ? ' ' + c + ' cm' : '') + ' = … cm.', ans: m * 100 + c,
        wrong: [[m * 10 + c, '1 m = 100 cm, bukan 10 cm.'], [m * 1000 + c, '1 m = 100 cm. Kamu memakai 1.000.'], [m + c, 'Kamu menjumlah angka tanpa mengubah satuan. Ubah meter ke cm dulu.'], [m * 100 + (c ? c * 10 : 10), 'Bagian cm tidak ikut dikalikan; cukup ditambahkan.']],
        okWhy: 'Benar. ' + m + ' × 100 = ' + m * 100 + (c ? ', ditambah ' + c + ' = ' + (m * 100 + c) : '') + ' cm.', intuition: '**1 m = 100 cm.** Satuan lebih besar ke lebih kecil: **kali**. Penggaris sejengkal tadi 30 cm; tiga kali lipatnya hampir 1 meter.',
        steps: ['Dari satuan besar (m) ke satuan kecil (cm) angkanya dikali.', 'Ingat: 1 m = 100 cm.', m + ' m = ' + m + ' × 100 = ' + m * 100 + ' cm.', c ? 'Masih ada ' + c + ' cm yang sudah bersatuan cm, langsung ditambahkan.' : 'Tidak ada tambahan cm.', c ? m * 100 + ' + ' + c + ' = ' + (m * 100 + c) + '.' : 'Jadi panjangnya ' + m * 100 + ' cm.'], hints: ['Berapa cm dalam 1 m?', 'Dari besar ke kecil dikalikan.'], plot: nl(0, Math.ceil((m * 100 + c) / 100) * 100 + 100, [{ v: m * 100 + c, t: (m * 100 + c) + ' cm', c: 2 }]), check: () => (m * 100 + c) / 100 === m + c / 100 ? m * 100 + c : -1 })
        : SD.num(r, { stem: (m * 100) + ' cm = … m.', ans: m,
          wrong: [[m * 10, 'Kamu membagi dengan 10. 1 m = 100 cm.'], [m * 100, 'Kamu tidak mengubah. Dari cm ke m, bagi 100.'], [m + 1, 'Kelebihan satu meter.'], [m * 1000, 'Terbalik dan terlalu besar. Dari cm ke m dibagi 100.']],
          okWhy: 'Benar. ' + m * 100 + ' ÷ 100 = ' + m + ' m.', intuition: '**1 m = 100 cm.** Satuan lebih kecil ke lebih besar: **bagi**.', steps: ['Dari satuan kecil (cm) ke satuan besar (m) angkanya dibagi.', 'Ingat: 100 cm = 1 m.', 'Jadi hitung berapa kelompok 100 yang ada di ' + m * 100 + '.', m * 100 + ' ÷ 100 = ' + m + '.', 'Jadi panjangnya ' + m + ' m.'], hints: ['Dari cm ke m: bagi atau kali?', 'Berapa cm dalam 1 m?'], plot: nl(0, m * 100 + 100, [{ v: m * 100, t: m * 100 + ' cm', c: 2 }]), check: () => { let k = 0; for (let x = 0; x <= 20; x++) if (x * 100 === m * 100) k = x; return k; } });
    },
    massa(r, lv) {
      const kg = r.int(2, 8), g = lv === 1 ? 0 : r.pick([100, 200, 250, 500]);
      return SD.num(r, { stem: kg + ' kg' + (g ? ' ' + g + ' g' : '') + ' = … g.', ans: kg * 1000 + g,
        wrong: [[kg * 100 + g, '1 kg = 1.000 g, bukan 100 g.'], [kg * 10000 + g, '1 kg = 1.000 g (tiga nol).'], [kg + g, 'Kamu menjumlah angka tanpa mengubah satuan.'], [kg * 1000, g ? 'Bagian gram ' + g + ' g terlewat, tambahkan.' : 'Itu yang benar bila tanpa gram.']].filter((w) => w[0] !== kg * 1000 + g),
        okWhy: 'Benar. ' + kg + ' × 1.000 = ' + id(kg * 1000) + (g ? ', ditambah ' + g + ' = ' + id(kg * 1000 + g) : '') + ' g.', intuition: '**1 kg = 1.000 g.** Satu bungkus gula 1 kg sama dengan seribu bungkus kecil 1 g. Ke satuan lebih kecil: **kali**.',
        steps: ['Dari kg ke gram berarti ke satuan lebih kecil, jadi dikali.', 'Ingat: 1 kg = 1.000 g.', kg + ' kg = ' + kg + ' × 1.000 = ' + id(kg * 1000) + ' g.', g ? 'Sisa ' + g + ' g sudah dalam gram, tinggal ditambah.' : 'Tidak ada tambahan gram.', 'Jadi beratnya ' + id(kg * 1000 + g) + ' g.'], hints: ['Berapa gram dalam 1 kg?', 'Besar ke kecil: kali.'], plot: Fig.bars({ cats: ['kg', 'g÷1000'], series: [{ name: 'a', vals: [kg, kg] }], max: 10, step: 2, alt: 'Perbandingan satuan' }), check: () => kg * 1000 + g, fmt: (v) => id(v) });
    },
    waktu(r, lv) {
      const h = r.int(1, 8), m = r.pick([10, 15, 20, 30, 40, 45]), d = r.pick([15, 30, 45, 60, 90, 120]); let tot = h * 60 + m + d; const eh = Math.floor(tot / 60) % 12 || 12, em = tot % 60;
      const f = (x, y) => x + '.' + String(y).padStart(2, '0');
      return SD.mc(r, { stem: 'Rani mulai belajar pukul ' + f(h, m) + ' selama ' + d + ' menit. Ia selesai pukul ….', ok: { text: f(eh, em), why: 'Benar. ' + f(h, m) + ' + ' + d + ' menit = ' + f(eh, em) + '. (60 menit = 1 jam.)' },
        bad: [{ text: f(h, (m + d) % 60), why: 'Kamu menjumlah menit tetapi lupa bahwa 60 menit = 1 jam, jadi jamnya harus naik.' }, { text: f((eh % 12) + 1, em), why: 'Jam naik terlalu banyak.' }, { text: f(eh, (em + 10) % 60), why: 'Menitnya salah hitung. ' + m + ' + ' + d + ' = ' + (m + d) + ' menit.' }, { text: f(h, m + d > 99 ? 99 : m + d), why: 'Menit tidak boleh lebih dari 59. Ubah 60 menit menjadi 1 jam.' }],
        accept: null, intuition: '**1 jam = 60 menit.** Tambah menit dulu; setiap kali mencapai 60, tukar jadi 1 jam. Jam analog membantu: jarum panjang melewati 12 berarti jam pendek bergeser.',
        steps: ['Waktu dihitung per 60: 60 menit menjadi 1 jam.', 'Waktu mulai ' + f(h, m) + ', artinya jam ' + h + ' lewat ' + m + ' menit.', 'Tambahkan menitnya: ' + m + ' + ' + d + ' = ' + (m + d) + ' menit.', 'Bila 60 atau lebih, ambil 60 menit untuk menambah 1 jam.', 'Jadi selesai pukul ' + f(eh, em) + '.'], hints: ['60 menit = 1 jam.', 'Tambah menit dulu, lalu ubah ke jam.'], plot: Fig.clock({ h: eh, m: em, caption: 'Waktu selesai: ' + f(eh, em) }), check: () => ((h * 60 + m + d) % 720) === (((eh % 12) * 60) + em) % 720 });
    },
    uang(r, lv) {
      const items = [['pensil', 1500, 3000], ['buku', 3500, 5000], ['penghapus', 1000, 2000], ['penggaris', 2500, 4000], ['permen', 500, 1000]], [name, pr] = r.pick(items), qty = r.int(2, lv === 1 ? 4 : 6), pay = Math.ceil(pr * qty / 5000) * 5000 + (r.chance(0.4) ? 5000 : 0), tot = pr * qty, ch = pay - tot;
      return SD.num(r, { stem: 'Harga satu ' + name + ' Rp' + id(pr) + '. Dina membeli ' + qty + ' ' + name + ' dan membayar dengan uang Rp' + id(pay) + '. Kembaliannya Rp ….', ans: ch,
        wrong: [[tot, 'Itu total harga, bukan kembalian. Kembalian = bayar − total.'], [pay + tot, 'Kamu menjumlah. Kembalian itu pengurangan.'], [pay - pr, 'Kamu hanya mengurangi harga satu ' + name + '.'], [ch + 500 + (ch > 1000 ? 500 : 0), 'Hitunganmu meleset. Cek ' + id(pay) + ' − ' + id(tot) + '.']].filter((w) => w[0] !== ch),
        okWhy: 'Benar. Total ' + qty + ' × ' + id(pr) + ' = ' + id(tot) + '. Kembalian ' + id(pay) + ' − ' + id(tot) + ' = ' + id(ch) + '.', intuition: 'Langkah belanja: (1) **total** = banyak × harga satuan, (2) **kembalian** = uang bayar − total. Selalu cek: total + kembalian harus sama dengan uang bayar.',
        steps: ['Cari dulu total belanja, baru kembaliannya.', 'Total = banyak barang × harga satuan.', qty + ' × ' + id(pr) + ' = ' + id(tot) + '.', 'Kembalian = uang yang dibayarkan − total belanja.', id(pay) + ' − ' + id(tot) + ' = ' + id(ch) + '.', 'Cek: belanja ditambah kembalian, ' + id(tot) + ' + ' + id(ch) + ' = ' + id(pay) + '.'], hints: ['Hitung total belanja dulu.', 'Kembalian = bayar − total.'], plot: Fig.table({ head: ['Rincian', 'Rp'], rows: [['Total', id(tot)], ['Bayar', id(pay)], ['Kembali', id(ch)]], alt: 'Rincian belanja', caption: '' }), fmt: (v) => id(v), check: () => { let t = 0; for (let i = 0; i < qty; i++) t += pr; return pay - t; } });
    },
  };
  U.banding = function (r, lv) {
    const a = r.int(2, 8), isLen = r.chance(0.5), k = isLen ? 100 : 1000, u1 = isLen ? 'm' : 'kg', u2 = isLen ? 'cm' : 'g', extra = r.pick([-k / 2, k / 4, k * 2, -k / 4]), b = a * k + extra;
    const A = a + ' ' + u1, B = id(b) + ' ' + u2, cmp = a * k > b ? A : B;
    return SD.mc(r, { stem: 'Mana yang lebih ' + (isLen ? 'panjang' : 'berat') + ': ' + A + ' atau ' + B + '?', ok: { text: cmp, why: 'Benar. ' + A + ' = ' + id(a * k) + ' ' + u2 + ', sedangkan ' + B + '. ' + id(Math.max(a * k, b)) + ' > ' + id(Math.min(a * k, b)) + '.' },
      bad: [{ text: cmp === A ? B : A, why: 'Kamu membandingkan angka tanpa menyamakan satuan. Ubah ' + u1 + ' ke ' + u2 + ' dulu.' }, { text: 'Sama ' + (isLen ? 'panjang' : 'berat'), why: id(a * k) + ' ' + u2 + ' dan ' + id(b) + ' ' + u2 + ' tidak sama.' }, { text: 'Tidak bisa dibandingkan', why: 'Bisa, asal satuannya disamakan: 1 ' + u1 + ' = ' + id(k) + ' ' + u2 + '.' }],
      accept: null, intuition: 'Sebelum membandingkan, **samakan satuan**. Angka 450 belum tentu lebih kecil dari 5; lihat satuannya dulu.',
      steps: ['Dua ukuran harus disamakan satuannya sebelum dibandingkan.', 'Ubah satuan besar ke satuan kecil: 1 ' + u1 + ' = ' + id(k) + ' ' + u2 + '.', a + ' ' + u1 + ' = ' + id(a * k) + ' ' + u2 + '.', 'Sekarang bandingkan ' + id(a * k) + ' ' + u2 + ' dengan ' + id(b) + ' ' + u2 + '.', 'Yang lebih ' + (isLen ? 'panjang' : 'berat') + ' adalah ' + cmp + '.'], hints: ['Ubah ke satuan yang sama dulu.', '1 ' + u1 + ' = ' + id(k) + ' ' + u2 + '.'], plot: nl(0, Math.ceil(Math.max(a * k, b) / k) * k + k, [{ v: a * k, t: A, c: 1 }, { v: b, t: B, c: 2 }]), check: () => (a * k > b ? A : B) === cmp });
  };
  SD.topic({ id: 'sd2-ukur', cls: 2, title: 'Pengukuran: panjang, berat, waktu, uang', blurb: 'cm dan m, g dan kg, jam dan menit, serta uang Rupiah (belanja dan kembalian)',
    gen: (r, lv) => U[r.pick(lv === 1 ? ['panjang', 'massa', 'waktu', 'uang'] : lv === 2 ? ['panjang', 'massa', 'waktu', 'uang', 'banding'] : ['waktu', 'uang', 'banding', 'massa'])](r, lv) });
  SD.materi('sd2-ukur', {
    intuisi: R`Satuan ukur punya "tukaran" seperti uang: $1$ m $=100$ cm, $1$ kg $=1.000$ g, $1$ jam $=60$ menit, dan Rp1.000 bisa jadi dua koin Rp500. Dari satuan **besar ke kecil** kita **kalikan**; dari **kecil ke besar** kita **bagi**. Sebelum menjumlah atau membandingkan, satuannya harus **sama**: $3$ m tidak bisa langsung dibandingkan dengan $250$ cm sebelum diubah. Pada waktu, jangan lupa bahwa menit berhenti di $59$ lalu jam naik.`,
    konteks: R`Dipakai membaca resep, belanja, jadwal kereta, dan mengukur kain. Ini dasar konversi satuan (km, kg, liter) di Kelas 3-5 dan satuan fisika di SMP (m/s, joule).`,
    rumus: [
      [R`1\ \text{m}=100\ \text{cm}`, R`Meter ke cm: kali $100$. cm ke m: bagi $100$.`],
      [R`1\ \text{kg}=1.000\ \text{g}`, R`kg ke g: kali $1.000$. g ke kg: bagi $1.000$.`],
      [R`1\ \text{jam}=60\ \text{menit}`, R`Menit tidak pernah mencapai $60$; $60$ menit ditulis $1$ jam.`],
      [R`\text{total}=\text{banyak}\times\text{harga satuan}`, R`Harga seluruh barang. Pakai satuan Rupiah yang sama.`],
      [R`\text{kembalian}=\text{bayar}-\text{total}`, R`Berlaku bila uang bayar $\ge$ total. Cek: total $+$ kembalian $=$ bayar.`],
    ],
    contoh: [
      { judul: 'Mengubah satuan (pemanasan)', soal: R`Tali panjangnya $3$ m $20$ cm. Berapa cm?`,
        grafik: SD.fig(nl(0, 400, [{ v: 320, t: '320 cm', c: 2 }], [{ a: 0, b: 300, t: '3 m' }, { a: 300, b: 320, t: '20 cm' }]), R`$3$ m $=300$ cm, ditambah $20$ cm.`),
        langkah: [
          [R`1\ \text{m}=100\ \text{cm}`, 'Ingat tukarannya: satu meter berisi seratus sentimeter.'],
          [R`3\times100=300`, 'Ubah 3 m ke cm dengan mengalikan (besar ke kecil).'],
          [R`300+20=320`, 'Tambahkan bagian cm karena satuannya sudah sama.'],
          [R`320\div100=3{,}2`, 'Cek balik: 320 cm = 3,2 m, sama dengan 3 m 20 cm.'],
        ], hasil: R`$320$ cm.`, cek: () => 3 * 100 + 20 === 320 },
      { judul: 'Waktu dan uang (jebakan ujian)', soal: R`Ayah berangkat pukul $7.40$ dan tiba setelah $50$ menit. Pukul berapa tiba? Lalu Ayah membeli $3$ buku @Rp$3.500$ dan membayar Rp$20.000$. Berapa kembaliannya?`,
        grafik: SD.fig(Fig.clock({ h: 8, m: 30 }), R`Tiba pukul $8.30$.`),
        langkah: [
          [R`40+50=90\ \text{menit}`, 'Jumlahkan menit dulu: 90 menit setelah jam 7.'],
          [R`90=60+30`, '60 menit ditukar menjadi 1 jam, sisa 30 menit.'],
          [R`7+1=8\ \Rightarrow\ 8.30`, 'Jam naik 1 menjadi 8, menit 30. Bukan 7.90 (menit tak boleh lewat 59).'],
          [R`3\times3.500=10.500`, 'Total harga 3 buku.'],
          [R`20.000-10.500=9.500`, 'Kembalian = uang bayar dikurangi total.'],
          [R`10.500+9.500=20.000`, 'Cek: total ditambah kembalian harus sama dengan uang bayar.'],
        ], hasil: R`Tiba pukul $8.30$; kembalian Rp$9.500$.`, cek: () => 40 + 50 === 90 && 3 * 3500 === 10500 && 20000 - 10500 === 9500 },
    ],
    jebakan: [
      [R`$2$ m $=20$ cm.`, R`$1$ m $=100$ cm, jadi $2$ m $=200$ cm.`],
      [R`$5$ kg $=500$ g.`, R`$1$ kg $=1.000$ g, jadi $5$ kg $=5.000$ g. Gula seperempat kilo = 250 g.`],
      [R`$7.50+0.45=7.95$ (jam).`, R`Menit maksimal $59$. $50+45=95$ menit $=1$ jam $35$ menit, jadi $8.35$.`],
      [R`Membandingkan $450$ cm dengan $5$ m: $450>5$ jadi $450$ cm lebih panjang.`, R`Samakan satuan: $5$ m $=500$ cm. Maka $500>450$, jadi $5$ m lebih panjang.`],
    ],
    pra: ['sd1-ukur', 'sd2-bersusun'], lanjut: ['sd3-hitung', 'sd3-data'],
  });
})();

;
