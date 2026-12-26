/* sd_k1b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, nl = SD.nl, pick = (r, a) => r.pick(a);
  const tn = (n) => Math.floor(n / 10), on = (n) => n % 10;

  // ======================================================= sd1-hitung
  const H = {
    tambah(r, lv) { // a+b dalam 20
      const a = r.int(2, 15), b = r.int(2, 20 - a), n = a + b;
      return SD.num(r, { stem: a + ' + ' + b + ' = ….', ans: n,
        wrong: [[a - b < 0 ? b - a : a - b, 'Itu hasil **mengurangi**. Tanda + berarti menggabungkan, jadi jumlahnya bertambah.'], [n + 1, 'Hitunganmu kelebihan satu. Coba hitung lagi dengan loncatan di garis bilangan.'], [n - 1, 'Hitunganmu kurang satu. Mulai dari ' + a + ', loncat ' + b + ' langkah ke kanan.'], [a * b > 40 ? n + 2 : a * b, 'Itu hasil dikali, padahal tandanya tambah.']],
        okWhy: 'Benar. Mulai dari ' + a + ', naik ' + b + ' langkah, sampai ' + n + '.',
        intuition: 'Menambah berarti **menggabungkan** dua kelompok. Di garis bilangan, mulai dari bilangan pertama lalu loncat ke kanan sebanyak bilangan kedua.',
        steps: ['Menambah artinya maju ke kanan di garis bilangan.', 'Berdirilah di bilangan pertama, yaitu ' + a + '.', 'Loncat ke kanan sebanyak ' + b + ' langkah, satu langkah satu bilangan.', 'Kamu mendarat di ' + n + '.', a + ' + ' + b + ' = ' + n + '.', 'Cek dengan mundur: ' + n + ' − ' + b + ' = ' + a + '.'], hints: ['Tambah berarti ke kanan di garis bilangan.', 'Mulai dari bilangan yang lebih besar supaya lebih cepat.'],
        plot: nl(0, 20, [{ v: a, t: String(a) }, { v: n, t: String(n), c: 2 }], [{ a, b: n, t: '+' + b }]), check: () => { let t = a; for (let i = 0; i < b; i++) t++; return t; } });
    },
    kurang(r) {
      const a = r.int(6, 20), b = r.int(2, a - 1), n = a - b;
      return SD.num(r, { stem: a + ' − ' + b + ' = ….', ans: n,
        wrong: [[a + b, 'Itu hasil **menambah**. Tanda − berarti diambil, jadi hasilnya lebih kecil dari ' + a + '.'], [n + 1, 'Hitunganmu kelebihan satu. Mundur tepat ' + b + ' langkah.'], [n - 1, 'Hitunganmu kurang satu. Mundur tepat ' + b + ' langkah.'], [b - 0 === n ? n + 2 : b, 'Itu bilangan yang dikurangkan, bukan hasilnya. Hasilnya adalah sisa.']],
        okWhy: 'Benar. Dari ' + a + ' mundur ' + b + ' langkah sampai ' + n + '.',
        intuition: 'Mengurangi berarti **mengambil** sebagian. Di garis bilangan, mulai dari bilangan pertama lalu mundur ke kiri sebanyak bilangan kedua. Yang tersisa adalah jawabannya.',
        steps: ['Mengurangi artinya mundur ke kiri di garis bilangan.', 'Berdirilah di bilangan pertama, yaitu ' + a + '.', 'Mundur sebanyak ' + b + ' langkah.', 'Kamu mendarat di ' + n + '.', a + ' − ' + b + ' = ' + n + '.', 'Cek dengan maju: ' + n + ' + ' + b + ' = ' + a + '.'], hints: ['Kurang berarti ke kiri di garis bilangan.', 'Cek dengan tambah: hasil + ' + b + ' harus kembali ke ' + a + '.'],
        plot: nl(0, 20, [{ v: n, t: String(n), c: 2 }, { v: a, t: String(a) }], [{ a, b: n, t: '−' + b }]), check: () => { for (let x = 0; x <= 20; x++) if (x + b === a) return x; return -1; } });
    },
    pasangan(r, lv) {
      const T = lv === 1 ? r.pick([10, 10, 20]) : r.pick([10, 20, 100]), a = T === 100 ? r.pick([10, 20, 30, 40, 50, 60, 70, 80, 90]) : r.int(1, T - 1), n = T - a;
      return SD.num(r, { stem: a + ' + …. = ' + T, ans: n,
        wrong: [[a, 'Itu bilangan yang sudah ada di soal. Cari pasangannya agar jumlahnya ' + T + '.'], [T + a, 'Itu hasil menambah ' + T + ' dengan ' + a + '. Yang dicari lebih kecil dari ' + T + '.'], [n + 1, 'Kelebihan satu: ' + a + ' + ' + (n + 1) + ' = ' + (T + 1) + ', bukan ' + T + '.'], [n - 1, 'Kurang satu: ' + a + ' + ' + (n - 1) + ' = ' + (T - 1) + ', bukan ' + T + '.']],
        okWhy: 'Benar. ' + a + ' + ' + n + ' = ' + T + '.',
        intuition: 'Soal ini seperti kotak kosong yang harus diisi. Kita mencari **pasangan**: berapa lagi yang dibutuhkan dari ' + a + ' supaya sampai ' + T + '. Pasangan dicari dengan mengurangkan: ' + T + ' − ' + a + '.',
        steps: ['Ada bagian yang sudah diketahui dan ada bagian yang hilang.', 'Jumlah seluruhnya ' + T + ', yang sudah ada ' + a + '.', 'Bagian yang hilang dicari dengan mengurangi jumlah seluruhnya dengan yang sudah ada.', T + ' − ' + a + ' = ' + n + '.', 'Cek dengan menggabungkan lagi: ' + a + ' + ' + n + ' = ' + T + '.'], hints: ['Berapa lagi dari ' + a + ' sampai ' + T + '?', 'Pakai pengurangan: ' + T + ' − ' + a + '.'],
        plot: nl(Math.max(0, a - 0 - (a % 10)), T, [{ v: a, t: String(a) }, { v: T, t: String(T), c: 2 }], [{ a, b: T, t: '+ ?' }]), check: () => { let k = 0; while (a + k < T) k++; return k; } });
    },
    cerita(r, lv) {
      const [p, q] = SD.pickNames(r, 2), th = r.pick(['kelereng', 'buku', 'apel', 'kue', 'pensil', 'bola']), add = r.chance(0.5);
      const a = lv === 1 ? r.int(5, 12) : r.int(20, 60), b = lv === 1 ? r.int(2, 8) : r.int(10, 30), tot = a + b;
      if (lv > 1 && (on(a) + on(b) > 9)) return H.cerita(r, lv);
      return add ? SD.num(r, { stem: p + ' punya ' + a + ' ' + th + '. ' + q + ' memberinya ' + b + ' ' + th + ' lagi. Sekarang ' + p + ' punya … ' + th + '.', ans: tot, unit: th,
        wrong: [[a - b, 'Kamu mengurangi. Karena diberi **lagi**, jumlahnya bertambah.'], [a, 'Itu jumlah awal saja. Pemberian ' + b + ' belum ditambahkan.'], [tot + 1, 'Kelebihan satu. Hitung ulang ' + a + ' + ' + b + '.'], [tot - 1, 'Kurang satu. Hitung ulang ' + a + ' + ' + b + '.']],
        okWhy: 'Benar. Diberi lagi artinya ditambah: ' + a + ' + ' + b + ' = ' + tot + '.',
        intuition: 'Baca ceritanya pelan-pelan. Kata **lagi**, **diberi**, atau **menambah** biasanya berarti penjumlahan. Kata **diambil**, **hilang**, atau **habis** berarti pengurangan.',
        steps: ['Mula-mula ada ' + a + ' ' + th + '.', 'Datang lagi ' + b + ' ' + th + '.', 'Kata "lagi" berarti digabung, jadi operasinya tambah.', a + ' + ' + b + ' = ' + tot + '.', 'Jadi sekarang ada ' + tot + ' ' + th + '.'], hints: ['Apakah jumlahnya bertambah atau berkurang?', 'Gabungkan ' + a + ' dan ' + b + '.'],
        plot: lv === 1 ? nl(0, 20, [{ v: a, t: String(a) }, { v: tot, t: String(tot), c: 2 }], [{ a, b: tot, t: '+' + b }]) : SD.pv(tot), check: () => [a, b].reduce((x, y) => x + y, 0) })
        : SD.num(r, { stem: p + ' punya ' + tot + ' ' + th + '. Sebanyak ' + b + ' ' + th + ' diberikan kepada ' + q + '. Sisa ' + th + ' ' + p + ' ada … ' + th + '.', ans: a, unit: th,
          wrong: [[tot + b, 'Kamu menambah. Karena diberikan kepada orang lain, jumlahnya berkurang.'], [b, 'Itu banyak yang diberikan, bukan yang tersisa.'], [a + 1, 'Kelebihan satu. Hitung ulang ' + tot + ' − ' + b + '.'], [a - 1, 'Kurang satu. Hitung ulang ' + tot + ' − ' + b + '.']],
          okWhy: 'Benar. Diberikan artinya berkurang: ' + tot + ' − ' + b + ' = ' + a + '.',
          intuition: 'Kata **diberikan**, **diambil**, atau **hilang** menandakan jumlahnya **berkurang**, jadi kita kurangkan. Yang ditanya "sisa" adalah hasil setelah dikurangi.',
          steps: ['Mula-mula ada ' + tot + ' ' + th + '.', 'Yang diberikan ' + b + ' ' + th + '.', 'Barang yang diberikan pergi, jadi operasinya kurang.', tot + ' − ' + b + ' = ' + a + '.', 'Sisanya ' + a + ' ' + th + '.', 'Cek: sisa ditambah yang diberikan, ' + a + ' + ' + b + ' = ' + tot + '.'], hints: ['Apakah jumlahnya bertambah atau berkurang?', 'Cek dengan tambah: ' + a + ' + ' + b + ' harus ' + tot + '.'],
          plot: lv === 1 ? nl(0, 20, [{ v: a, t: String(a), c: 2 }, { v: tot, t: String(tot) }], [{ a: tot, b: a, t: '−' + b }]) : SD.pv(a), check: () => { for (let x = 0; x <= 100; x++) if (x + b === tot) return x; return -1; } });
    },
    dua(r, lv) { // dua digit tanpa menyimpan/meminjam
      const add = r.chance(0.5); let a, b;
      if (add) { do { a = r.int(11, 88); b = r.int(11, 88); } while (on(a) + on(b) > 9 || tn(a) + tn(b) > 9 || (lv === 2 && (b % 10 === 0))); }
      else { do { a = r.int(21, 99); b = r.int(11, a); } while (on(b) > on(a) || b >= a || b % 10 === 0); }
      const n = add ? a + b : a - b, op = add ? ' + ' : ' − ';
      return SD.num(r, { stem: a + op + b + ' = ….', ans: n,
        wrong: add ? [[tn(a) * 10 + on(a) + tn(b) + on(b), 'Kamu menambah angkanya saja (' + tn(a) + '+' + on(a) + '+' + tn(b) + '+' + on(b) + '). Puluhan harus dijumlah sebagai puluhan.'], [(tn(a) + tn(b)) + 10 * (on(a) + on(b)), 'Puluhan dan satuannya tertukar tempat. Puluhan dijumlah dengan puluhan.'], [n + 10, 'Puluhan kelebihan satu. Jumlahkan puluhan: ' + tn(a) + ' + ' + tn(b) + ' = ' + (tn(a) + tn(b)) + '.'], [n + 1, 'Satuan kelebihan satu. Jumlahkan satuan: ' + on(a) + ' + ' + on(b) + ' = ' + (on(a) + on(b)) + '.']]
          : [[a + b, 'Kamu menambah. Tanda − berarti dikurangi.'], [tn(a) - tn(b) + 10 * (on(a) - on(b)), 'Puluhan dan satuannya tertukar tempat.'], [n + 10, 'Puluhan kelebihan satu. Kurangkan puluhan: ' + tn(a) + ' − ' + tn(b) + ' = ' + (tn(a) - tn(b)) + '.'], [n - 1, 'Satuan kurang satu. Kurangkan satuan: ' + on(a) + ' − ' + on(b) + ' = ' + (on(a) - on(b)) + '.']],
        okWhy: 'Benar. Puluhan: ' + tn(a) + op + tn(b) + ' = ' + (add ? tn(a) + tn(b) : tn(a) - tn(b)) + '. Satuan: ' + on(a) + op + on(b) + ' = ' + (add ? on(a) + on(b) : on(a) - on(b)) + '. Hasil ' + n + '.',
        intuition: 'Bilangan dua angka dikerjakan **per tempat**: puluhan dengan puluhan, satuan dengan satuan. Seperti menghitung ikat dengan ikat, dan yang lepas dengan yang lepas. Pada tingkat ini, hasil tiap tempat tidak pernah lebih dari 9.',
        steps: ['Hitung per tempat: puluhan dengan puluhan, satuan dengan satuan.', 'Pecah bilangan pertama: ' + a + ' = ' + tn(a) * 10 + ' + ' + on(a) + '.', 'Pecah bilangan kedua: ' + b + ' = ' + tn(b) * 10 + ' + ' + on(b) + '.', 'Puluhan: ' + tn(a) + op + tn(b) + ' = ' + (add ? tn(a) + tn(b) : tn(a) - tn(b)) + ' puluhan.', 'Satuan: ' + on(a) + op + on(b) + ' = ' + (add ? on(a) + on(b) : on(a) - on(b)) + '.', 'Gabungkan puluhan dan satuan: ' + n + '.'], hints: ['Kerjakan puluhan dan satuan secara terpisah.', 'Mulai dari satuan, lalu puluhan.'],
        plot: add ? nl(Math.floor(a / 10) * 10, Math.ceil(n / 10) * 10 + 0, [{ v: a, t: String(a) }, { v: n, t: String(n), c: 2 }], [{ a, b: a + tn(b) * 10, t: '+' + tn(b) * 10 }, { a: a + tn(b) * 10, b: n, t: '+' + on(b) }]) : nl(Math.floor(n / 10) * 10, Math.ceil(a / 10) * 10, [{ v: n, t: String(n), c: 2 }, { v: a, t: String(a) }], [{ a, b: a - tn(b) * 10, t: '−' + tn(b) * 10 }, { a: a - tn(b) * 10, b: n, t: '−' + on(b) }]),
        check: () => { const ta = tn(a), oa = on(a), tb = tn(b), ob = on(b); return add ? (ta + tb) * 10 + (oa + ob) : (ta - tb) * 10 + (oa - ob); } });
    },
    hilang(r) {
      const a = r.int(11, 60), n = r.int(a + 5, 99), b = n - a;
      return SD.num(r, { stem: 'Ayo isi kotak kosong: ' + a + ' + □ = ' + n, ans: b,
        wrong: [[n + a, 'Kamu menambah. Yang dicari adalah **selisih** ' + n + ' dan ' + a + '.'], [a, 'Itu bilangan yang sudah ada di soal, bukan isi kotaknya.'], [b + 10, 'Puluhannya kelebihan satu. Hitung ' + n + ' − ' + a + ' per tempat.'], [b - 1, 'Satuannya kurang satu. Cek: ' + a + ' + ' + (b - 1) + ' = ' + (n - 1) + ', bukan ' + n + '.']],
        okWhy: 'Benar. ' + n + ' − ' + a + ' = ' + b + ', dan cek: ' + a + ' + ' + b + ' = ' + n + '.',
        intuition: 'Kotak kosong berarti "berapa lagi yang dibutuhkan". Tambah dan kurang itu **saling membalik**: kalau ' + a + ' + □ = ' + n + ', maka □ = ' + n + ' − ' + a + '.',
        steps: ['Kotak □ adalah bilangan yang belum diketahui.', 'Kita tahu ' + a + ' ditambah sesuatu menjadi ' + n + '.', 'Untuk melepas ' + a + ', kurangi ' + n + ' dengan ' + a + ' (kebalikan tambah adalah kurang).', n + ' − ' + a + ' = ' + b + '.', 'Masukkan ke kotak untuk mengecek: ' + a + ' + ' + b + ' = ' + n + '.'], hints: ['Pakai kebalikan dari tambah.', 'Setelah dapat, cek dengan menambah.'],
        plot: nl(Math.floor(a / 10) * 10, Math.ceil(n / 10) * 10, [{ v: a, t: String(a) }, { v: n, t: String(n), c: 2 }], [{ a, b: n, t: '+ ?' }]), verifyNote: 'Dicek dengan menjumlah balik: bilangan awal + isi kotak = hasil.',
        check: () => { for (let x = 0; x <= 100; x++) if (a + x === n) return x; return -1; } });
    },
    tigabil(r) { // a + b - c
      let a, b, c; do { a = r.int(5, 15); b = r.int(2, 8); c = r.int(1, a + b - 1); } while (a + b > 20 || c >= a + b);
      const n = a + b - c;
      return SD.num(r, { stem: a + ' + ' + b + ' − ' + c + ' = ….', ans: n,
        wrong: [[a + b + c, 'Kamu menambah ketiganya. Bilangan ketiga dikurangi, bukan ditambah.'], [a - b - c < 0 ? a + b - c + 2 : a - b - c, 'Kamu mengurangi bilangan kedua juga. Tanda di depannya +, jadi ditambah.'], [a + b - c + 1, 'Kelebihan satu. Hitung berurutan dari kiri ke kanan.'], [a + b, 'Itu baru hasil langkah pertama. Masih harus dikurangi ' + c + '.']],
        okWhy: 'Benar. ' + a + ' + ' + b + ' = ' + (a + b) + ', lalu ' + (a + b) + ' − ' + c + ' = ' + n + '.',
        intuition: 'Kalau ada dua tanda hitung, kerjakan **dari kiri ke kanan**, satu per satu. Anggap seperti dua adegan berurutan: pertama bertambah, kemudian berkurang.',
        steps: ['Tambah dan kurang setingkat, jadi dikerjakan berurutan dari kiri.', 'Hitungan pertama: ' + a + ' + ' + b + ' = ' + (a + b) + '.', 'Pakai hasil itu untuk hitungan kedua.', (a + b) + ' − ' + c + ' = ' + n + '.', 'Jadi hasil akhirnya ' + n + '.'], hints: ['Kerjakan dari kiri ke kanan.', 'Tulis hasil langkah pertama dulu.'],
        plot: nl(0, 20, [{ v: a, t: String(a) }, { v: a + b, t: String(a + b) }, { v: n, t: String(n), c: 2 }], [{ a, b: a + b, t: '+' + b }, { a: a + b, b: n, t: '−' + c }]), check: () => { const seq = [a, b, -c]; return seq.reduce((x, y) => x + y); } });
    },
  };
  SD.topic({ id: 'sd1-hitung', cls: 1, title: 'Operasi hitung dasar', blurb: 'Penjumlahan dan pengurangan dasar tanpa menyimpan atau meminjam, termasuk soal cerita',
    gen: (r, lv) => H[r.pick(lv === 1 ? ['tambah', 'kurang', 'pasangan', 'cerita'] : lv === 2 ? ['dua', 'cerita', 'hilang', 'pasangan'] : ['dua', 'hilang', 'tigabil', 'cerita'])](r, lv) });
  SD.materi('sd1-hitung', {
    intuisi: R`**Menambah** berarti menggabungkan dua kelompok benda menjadi satu kelompok yang lebih banyak. **Mengurangi** berarti mengambil sebagian benda dari satu kelompok, lalu menghitung sisanya. Di garis bilangan, menambah itu melangkah ke **kanan**, mengurangi itu melangkah ke **kiri**. Penjumlahan dan pengurangan adalah pasangan yang saling membalik: kalau $3+4=7$, maka $7-4=3$. Untuk bilangan dua angka, kerjakan puluhan dengan puluhan dan satuan dengan satuan.`,
    konteks: R`Dipakai saat menghitung uang kembalian, banyak teman yang hadir, atau sisa kue. Ini juga fondasi hitungan bersusun di Kelas 2, aljabar (mencari "kotak kosong" menjadi mencari $x$), dan seluruh kalkulus.`,
    rumus: [
      [R`a+b=b+a`, R`Urutan penjumlahan boleh ditukar (sifat tukar tempat). Contoh: $3+8=8+3=11$. Tidak berlaku untuk pengurangan.`],
      [R`a+0=a,\qquad a-0=a,\qquad a-a=0`, R`Menambah atau mengurangi nol tidak mengubah bilangan; bilangan dikurangi dirinya sendiri hasilnya nol.`],
      [R`a+b=c\ \Longleftrightarrow\ c-b=a\ \Longleftrightarrow\ c-a=b`, R`Tambah dan kurang saling membalik. Dipakai untuk mencari "kotak kosong" dan untuk mengecek jawaban. Syarat: dalam pengurangan, bilangan pertama tidak boleh lebih kecil dari yang kedua (belum ada bilangan negatif di kelas 1).`],
      [R`\overline{ab}\pm\overline{cd}=(a\pm c)\times10+(b\pm d)`, R`Bilangan dua angka dikerjakan per tempat. Syarat tingkat ini: $b+d\le9$ pada penjumlahan, dan $b\ge d$ pada pengurangan, sehingga tidak perlu menyimpan atau meminjam.`],
      [R`a+b-c=(a+b)-c`, R`Jika ada dua tanda hitung, kerjakan dari kiri ke kanan.`],
    ],
    contoh: [
      { judul: 'Dua angka tanpa menyimpan (pemanasan)', soal: R`Hitung $45+32$ dan $68-43$.`,
        grafik: SD.fig(nl(40, 80, [{ v: 45, t: '45' }, { v: 77, t: '77', c: 2 }], [{ a: 45, b: 75, t: '+30' }, { a: 75, b: 77, t: '+2' }]), R`$45+32$: loncat 30 dulu (puluhan), lalu 2 (satuan).`),
        langkah: [
          [R`45+32`, 'Pisahkan: $32$ adalah 3 puluhan dan 2 satuan.'],
          [R`45+30=75`, 'Tambahkan puluhannya dulu: 4 puluhan + 3 puluhan = 7 puluhan, satuan tetap 5.'],
          [R`75+2=77`, 'Lalu tambahkan satuannya: $5+2=7$.'],
          [R`68-43=(68-40)-3`, 'Untuk pengurangan, kurangi puluhan dulu lalu satuan.'],
          [R`28-3=25`, '$68-40=28$, lalu $28-3=25$.'],
        ], hasil: R`$45+32=77$ dan $68-43=25$.`, cek: () => 45 + 32 === 77 && 68 - 43 === 25 && 77 - 32 === 45 && 25 + 43 === 68 },
      { judul: 'Soal cerita dan kotak kosong (jebakan ujian)', soal: R`Rani punya $28$ kelereng. Setelah diberi Dito, kelerengnya menjadi $57$. Berapa kelereng pemberian Dito?`,
        grafik: SD.fig(nl(20, 60, [{ v: 28, t: '28' }, { v: 57, t: '57', c: 2 }], [{ a: 28, b: 57, t: '+ ?' }]), R`Dari $28$ sampai $57$ perlu loncat berapa?`),
        langkah: [
          [R`28+\square=57`, 'Kata "diberi" berarti bertambah. Yang tidak diketahui kita tulis sebagai kotak kosong.'],
          [R`\square=57-28`, 'Kotak kosong dicari dengan membalik: hasil akhir dikurangi jumlah awal.'],
          [R`28+2=30`, 'Pengurangan dengan meminjam belum dipelajari, jadi pakai loncatan: dari 28 loncat 2 supaya sampai 30 (bilangan bulat puluhan).'],
          [R`30+27=57`, 'Dari 30 loncat 27 sampai 57: $30+20=50$ lalu $50+7=57$.'],
          [R`2+27=29`, 'Jumlahkan kedua loncatan: $2+27=29$. Itulah isi kotak.'],
        ], hasil: R`Dito memberi $29$ kelereng.`, cek: () => 28 + 29 === 57 && 57 - 28 === 29 },
    ],
    jebakan: [
      [R`$7-3=10$ karena "ada tanda hitung jadi ditambah".`, R`Tanda $-$ berarti diambil, hasilnya lebih kecil: $7-3=4$. Cek dengan tambah: $4+3=7$.`],
      [R`$36+23=513$ (menulis hasil tiap tempat berdampingan: $3+2=5$, $6+3=\ldots$).`, R`Jumlahkan per tempat dan gabungkan sebagai nilai tempat: puluhan $3+2=5$ puluhan, satuan $6+3=9$, jadi $59$.`],
      [R`$9-4=5$, maka $4-9=5$ (urutan dibolak-balik).`, R`Pengurangan tidak boleh ditukar tempat. $4-9$ belum bisa dikerjakan di kelas 1; hanya $9-4=5$.`],
      [R`$12+5-3=12+2=14$ (mengerjakan $5-3$ dulu).`, R`Kerjakan dari kiri ke kanan: $12+5=17$, lalu $17-3=14$. Hasilnya sama di soal ini, tetapi kebiasaan salah bisa menjebak, misalnya $12-5+3$.`],
    ],
    pra: ['sd1-cacah'], lanjut: ['sd2-bersusun', 'sd2-kalibagi'],
  });

  // ======================================================= sd1-ukur
  const JAM = (h, m) => 'pukul ' + h + '.' + (m === 0 ? '00' : '30');
  const U = {
    jam(r, lv) {
      const h = r.int(1, 12), half = lv > 1 && r.chance(0.6) || (lv === 1 && r.chance(0.35)), m = half ? 30 : 0, h2 = h % 12 + 1, h0 = (h + 10) % 12 + 1;
      const stem = half ? 'Jarum pendek jam berada di antara angka ' + h + ' dan ' + h2 + ' (sudah melewati ' + h + '), dan jarum panjang menunjuk angka 6. Pukul berapa itu?' : 'Jarum pendek menunjuk angka ' + h + ' dan jarum panjang menunjuk angka 12. Pukul berapa itu?';
      return SD.mc(r, { stem, ok: { text: JAM(h, m), why: 'Benar. ' + (half ? 'Jarum panjang di angka 6 berarti lewat setengah jam; jarum pendek sudah melewati ' + h + ' tetapi belum sampai ' + h2 + '.' : 'Jarum panjang di angka 12 berarti tepat, dan jarum pendek di ' + h + '.') },
        bad: half ? [{ text: JAM(h2, 30), why: 'Jarum pendek belum sampai angka ' + h2 + ', jadi jamnya masih ' + h + '.' }, { text: JAM(6, 0), why: 'Angka 6 ditunjuk jarum panjang (menit), bukan jarum pendek (jam).' }, { text: JAM(h, 0), why: 'Jarum panjang di 6, bukan di 12, jadi lewat setengah jam.' }, { text: JAM(h2, 0), why: 'Jam dan menit tertukar: jarum pendek menunjukkan jam ' + h + ', bukan ' + h2 + '.' }]
          : [{ text: JAM(12, 0), why: 'Angka 12 ditunjuk jarum panjang (menit). Jam ditunjuk jarum pendek, yaitu ' + h + '.' }, { text: JAM(h, 30), why: 'Setengah jam berarti jarum panjang di 6, bukan di 12.' }, { text: JAM(h0, 0), why: 'Jarum pendek menunjuk ' + h + ', bukan ' + h0 + '.' }, { text: JAM(h2, 0), why: 'Jarum pendek menunjuk ' + h + ', bukan ' + h2 + '.' }],
        accept: [JAM(h, m), 'pukul ' + h + (m ? '.30' : '')], intuition: 'Jam punya dua jarum. **Jarum pendek menunjukkan jam**, **jarum panjang menunjukkan menit**. Kalau jarum panjang di 12, waktunya tepat. Kalau di 6, artinya sudah lewat setengah jam.',
        steps: ['Di jam ada dua jarum: jarum pendek untuk jam, jarum panjang untuk menit.', 'Jarum pendek menunjuk daerah angka ' + h + ', jadi jamnya ' + h + '.', half ? 'Jarum panjang di angka 6. Tiap angka bernilai 5 menit, jadi 6 × 5 = 30 menit.' : 'Jarum panjang di angka 12, artinya 0 menit (tepat).', 'Gabungkan jam dan menit: ' + JAM(h, m) + '.'], hints: ['Jarum mana yang pendek? Itu jam.', 'Jarum panjang di 12 berarti tepat, di 6 berarti setengah jam.'],
        plot: Fig.clock({ h, m }), check: () => { const a = Fig.clock({ h, m }).meta; return Math.abs(a.minDeg - (half ? 180 : 0)) < 1e-9 && Math.abs(a.hourDeg - ((h % 12) * 30 + (half ? 15 : 0))) < 1e-9; } });
    },
    durasi(r, lv) {
      const h = r.int(1, 8), d = r.int(1, 4), start = JAM(h, 0), end = JAM(h + d, 0), who = r.pick(SD.NAMES);
      return SD.num(r, { stem: who + ' mulai belajar ' + start + ' dan selesai ' + end + '. Lama ' + who + ' belajar adalah … jam.', ans: d,
        wrong: [[h + d, 'Itu jam selesainya, bukan lamanya. Lama = jam selesai dikurangi jam mulai.'], [d + 1, 'Kelebihan satu jam. Hitung jam yang dilewati: dari ' + h + ' ke ' + (h + d) + '.'], [Math.max(d - 1, 0) === d ? d + 2 : Math.max(d - 1, 0), 'Kurang satu jam. Hitung lompatan dari ' + h + ' sampai ' + (h + d) + '.'], [h, 'Itu jam mulainya, bukan lamanya.']],
        okWhy: 'Benar. ' + (h + d) + ' − ' + h + ' = ' + d + ' jam.', unit: 'jam',
        intuition: 'Lama suatu kegiatan adalah **berapa jam yang dilewati**. Di garis waktu, hitung loncatan dari jam mulai ke jam selesai. Sama seperti mengurangi dua bilangan.',
        steps: ['Lama kegiatan adalah jarak dari jam mulai ke jam selesai.', 'Jam mulai: ' + h + '.', 'Jam selesai: ' + (h + d) + '.', 'Kurangkan jam selesai dengan jam mulai.', (h + d) + ' − ' + h + ' = ' + d + '.', 'Jadi lamanya ' + d + ' jam.'], hints: ['Lama = jam selesai dikurangi jam mulai.', 'Hitung loncatan jam di garis waktu.'],
        plot: nl(0, 12, [{ v: h, t: String(h) }, { v: h + d, t: String(h + d), c: 2 }], [{ a: h, b: h + d, t: d + ' jam' }]), check: () => { let k = 0, x = h; while (x < h + d) { x++; k++; } return k; } });
    },
    banding(r, lv) {
      const sat = r.pick(['klip', 'balok', 'sedotan']), [p, q] = r.pick([['pensil', 'penghapus'], ['tali', 'pita'], ['buku', 'meja'], ['kursi', 'lemari']]), a = r.int(3, 9);
      let b; do { b = r.int(3, 9); } while (b === a); const bigger = a > b ? p : q, smaller = a > b ? q : p;
      return SD.mc(r, { stem: p.charAt(0).toUpperCase() + p.slice(1) + ' panjangnya ' + a + ' ' + sat + ', sedangkan ' + q + ' panjangnya ' + b + ' ' + sat + '. Mana yang **lebih panjang**?', ok: { text: bigger, why: 'Benar. Satuan sama (' + sat + '), jadi bandingkan angkanya: ' + Math.max(a, b) + ' > ' + Math.min(a, b) + '.' },
        bad: [{ text: smaller, why: 'Itu yang lebih pendek (' + Math.min(a, b) + ' ' + sat + ').' }, { text: 'Sama panjang', why: 'Angkanya berbeda (' + a + ' dan ' + b + '), jadi panjangnya tidak sama.' }, { text: 'Tidak bisa dibandingkan', why: 'Bisa, karena diukur dengan satuan yang sama, yaitu ' + sat + '.' }],
        accept: [bigger], intuition: 'Untuk membandingkan panjang, ukur kedua benda dengan **satuan yang sama**. Lalu lihat siapa yang butuh satuan lebih banyak: dia lebih panjang.',
        steps: ['Panjang baru bisa dibandingkan kalau satuannya sama.', 'Di sini keduanya memakai satuan ' + sat + ', jadi aman.', 'Tinggal bandingkan angkanya: ' + a + ' dan ' + b + '.', Math.max(a, b) + ' lebih besar daripada ' + Math.min(a, b) + '.', 'Jadi ' + bigger + ' yang lebih panjang.'], hints: ['Satuannya sama atau berbeda?', 'Angka lebih besar berarti lebih panjang.'],
        plot: Fig.bars({ cats: [p, q], series: [{ name: 'panjang', vals: [a, b] }], max: 10, step: 2, ytitle: 'banyak ' + sat }), check: () => (a > b ? p : q) === bigger });
    },
    berat(r) {
      const items = [['gajah', 'kucing'], ['truk', 'sepeda'], ['semangka', 'jeruk'], ['buku tebal', 'kertas'], ['batu besar', 'kapas'], ['sapi', 'ayam']], [h, l] = r.pick(items), left = r.chance(0.5);
      return SD.mc(r, { stem: 'Pada neraca, ' + (left ? h : l) + ' ada di piringan kiri dan ' + (left ? l : h) + ' ada di piringan kanan. Neraca condong ke ' + (left ? 'kiri' : 'kanan') + '. Mana yang lebih berat?', ok: { text: h, why: 'Benar. Piringan yang turun (condong) adalah yang isinya lebih berat.' },
        bad: [{ text: l, why: 'Itu yang lebih ringan. Piringan yang naik berisi benda yang lebih ringan.' }, { text: 'Sama berat', why: 'Kalau sama berat, neraca akan datar. Di sini neraca condong.' }, { text: 'Tidak bisa dibandingkan', why: 'Bisa: neraca memperlihatkan mana yang lebih berat dengan condongnya.' }],
        accept: [h], intuition: 'Neraca seperti jungkat-jungkit. Sisi yang **lebih berat turun**, sisi yang lebih ringan naik. Kalau datar, beratnya sama.',
        steps: ['Neraca bekerja seperti jungkat-jungkit.', 'Piringan yang turun adalah yang bebannya lebih berat.', 'Pada soal ini neraca turun di sebelah ' + (left ? 'kiri' : 'kanan') + '.', 'Di piringan yang turun itu ada ' + h + '.', 'Jadi ' + h + ' yang lebih berat.'], hints: ['Piringan yang turun lebih berat atau lebih ringan?', 'Lihat benda di piringan yang turun.'],
        plot: Fig.scene(360, 150, [{ k: 'line', x1: 60, y1: left ? 80 : 50, x2: 300, y2: left ? 50 : 80, c: 'k0' }, { k: 'line', x1: 180, y1: 65, x2: 180, y2: 130, c: 'ln' }, { k: 'rect', x: 40, y: left ? 84 : 54, w: 40, h: 12, c: 'a1' }, { k: 'rect', x: 280, y: left ? 54 : 84, w: 40, h: 12, c: 'a2' }, { k: 'text', x: 60, y: left ? 112 : 82, t: left ? h : l, c: 'tx' }, { k: 'text', x: 300, y: left ? 82 : 112, t: left ? l : h, c: 'tx' }], { alt: 'Neraca condong ke ' + (left ? 'kiri' : 'kanan') }), check: () => items.some(([a, b]) => a === h && b === l) });
    },
    datar(r, lv) {
      const D = [['segitiga', '3 sisi dan 3 sudut', 'polygon3'], ['persegi', '4 sisi yang sama panjang dan 4 sudut siku-siku', 'rect'], ['persegi panjang', '4 sisi dengan sisi yang berhadapan sama panjang dan 4 sudut siku-siku', 'rect2'], ['lingkaran', 'tidak punya sisi dan tidak punya sudut, bentuknya bulat', 'circle']], [nm, ciri, kind] = r.pick(D);
      const fig = kind === 'polygon3' ? Fig.polygon({ n: 3, label: 'segitiga' }) : kind === 'rect' ? Fig.rect({ w: 4, h: 4, cells: false, wLabel: 'sama', hLabel: 'sama' }) : kind === 'rect2' ? Fig.rect({ w: 6, h: 3, cells: false, wLabel: 'panjang', hLabel: 'lebar' }) : Fig.circle({});
      return SD.mc(r, { stem: 'Bangun datar yang punya ' + ciri + ' adalah ….', ok: { text: nm, why: 'Benar. ' + nm.charAt(0).toUpperCase() + nm.slice(1) + ' memang punya ciri: ' + ciri + '.' },
        bad: D.filter((x) => x[0] !== nm).map((x) => ({ text: x[0], why: 'Ciri ' + x[0] + ': ' + x[1] + '. Itu berbeda dengan yang ditanyakan.' })),
        accept: [nm], intuition: 'Kenali bangun datar dari **banyak sisi dan sudutnya**. Hitung sisi (garis lurus di pinggir) dan sudut (sudut sudutnya). Lingkaran istimewa: tidak punya sisi lurus.',
        steps: ['Kenali bangun datar dari banyak sisi dan sudutnya.', 'Ciri yang disebut soal: ' + ciri + '.', 'Cocokkan: segitiga 3 sisi, persegi 4 sisi sama, persegi panjang 2 pasang sisi sama, lingkaran tanpa sudut.', 'Yang cocok dengan ciri itu adalah ' + nm + '.'], hints: ['Hitung banyak sisinya.', 'Apakah ada sisi yang lurus?'], plot: fig, check: () => D.filter((x) => x[1] === ciri).length === 1 });
    },
    ruang(r) {
      const D = [['bola', 'bola sepak', 'bulat seperti bola'], ['kubus', 'dadu', 'semua sisinya persegi'], ['balok', 'kotak sepatu', 'sisinya berbentuk persegi panjang'], ['tabung', 'kaleng susu', 'alas dan tutupnya lingkaran'], ['kerucut', 'topi ulang tahun', 'ujungnya runcing dan alasnya lingkaran']], [nm, ben] = r.pick(D);
      return SD.mc(r, { stem: SD.cap(ben) + ' berbentuk ….', ok: { text: nm, why: 'Benar. ' + SD.cap(ben) + ' berbentuk ' + nm + '.' }, bad: D.filter((x) => x[0] !== nm).map((x) => ({ text: x[0], why: 'Bentuk ' + x[0] + ' itu ' + x[2] + ', seperti ' + x[1] + '. Bukan ' + ben + '.' })),
        accept: [nm], intuition: 'Bangun ruang bisa dipegang dan punya isi. Cocokkan benda sehari-hari dengan bentuknya: dadu → kubus, kotak sepatu → balok, kaleng → tabung, bola → bola, topi pesta → kerucut.',
        steps: ['Bayangkan benda aslinya: ' + ben + '.', 'Perhatikan permukaannya: datar atau lengkung, ada sudut atau tidak.', 'Ciri yang terlihat: ' + D.find((x) => x[0] === nm)[2] + '.', 'Bangun ruang dengan ciri itu adalah ' + nm + '.'], hints: ['Bayangkan benda itu dan putar dalam pikiran.', 'Perhatikan sisi dan ujungnya.'],
        plot: nm === 'bola' ? Fig.solid({ type: 'bola' }) : nm === 'tabung' ? Fig.solid({ type: 'tabung' }) : nm === 'kerucut' ? Fig.solid({ type: 'kerucut' }) : Fig.cuboid(nm === 'kubus' ? { p: 4, l: 4, t: 4 } : { p: 6, l: 4, t: 3 }), check: () => D.map((x) => x[1]).includes(ben) });
    },
    hitungsisi(r, lv) {
      const a = r.int(1, 4), b = r.int(1, 4), tot = 3 * a + 4 * b;
      return SD.num(r, { stem: 'Ada ' + a + ' segitiga dan ' + b + ' persegi. Jumlah seluruh sisinya adalah ….', ans: tot,
        wrong: [[a + b, 'Itu hanya menghitung banyak bangunnya. Setiap bangun punya beberapa sisi.'], [3 * (a + b), 'Kamu menganggap persegi juga punya 3 sisi. Persegi punya 4 sisi.'], [4 * (a + b), 'Kamu menganggap segitiga punya 4 sisi. Segitiga punya 3 sisi.'], [3 * b + 4 * a, 'Banyak sisi tertukar: segitiga 3 sisi, persegi 4 sisi.']],
        okWhy: 'Benar. Segitiga: ' + a + ' × 3 = ' + 3 * a + '. Persegi: ' + b + ' × 4 = ' + 4 * b + '. Jumlah ' + tot + '.',
        intuition: 'Kenali dulu banyak sisi tiap bangun: **segitiga 3**, **persegi 4**. Lalu gabungkan: tiap bangun dikalikan banyaknya (penjumlahan berulang).',
        steps: ['Hitung dulu sisi tiap jenis bangun, lalu gabungkan.', 'Segitiga punya 3 sisi. Ada ' + a + ' segitiga: ' + Array(a).fill(3).join(' + ') + ' = ' + 3 * a + '.', 'Persegi punya 4 sisi. Ada ' + b + ' persegi: ' + Array(b).fill(4).join(' + ') + ' = ' + 4 * b + '.', 'Gabungkan semua sisi: ' + 3 * a + ' + ' + 4 * b + ' = ' + tot + '.'], hints: ['Segitiga punya berapa sisi? Persegi?', 'Jumlahkan sisi tiap bangun.'],
        plot: Fig.bars({ cats: ['segitiga', 'persegi'], series: [{ name: 'sisi', vals: [3 * a, 4 * b] }], max: 20, step: 5, ytitle: 'jumlah sisi' }), check: () => { let t = 0; for (let i = 0; i < a; i++) t += 3; for (let i = 0; i < b; i++) t += 4; return t; } });
    },
  };
  SD.topic({ id: 'sd1-ukur', cls: 1, title: 'Pengukuran dan geometri dasar', blurb: 'Jam bulat dan setengah jam, membandingkan panjang dan berat, mengenal bangun datar dan bangun ruang',
    gen: (r, lv) => U[r.pick(lv === 1 ? ['jam', 'banding', 'datar', 'ruang', 'berat'] : lv === 2 ? ['jam', 'durasi', 'datar', 'ruang', 'banding'] : ['jam', 'durasi', 'hitungsisi', 'datar', 'ruang'])](r, lv) });
  SD.materi('sd1-ukur', {
    intuisi: R`Mengukur berarti **membandingkan** sesuatu dengan satuan yang sama, misalnya panjang pensil dengan klip kertas, atau berat jeruk dengan neraca. Jam analog punya dua jarum: **jarum pendek menunjukkan jam**, **jarum panjang menunjukkan menit**. Benda di sekitar kita punya bentuk: yang pipih (datar) seperti segitiga, persegi, persegi panjang, dan lingkaran; yang bisa dipegang (ruang) seperti kubus, balok, bola, tabung, dan kerucut.`,
    konteks: R`Dipakai untuk tahu kapan berangkat sekolah, membandingkan tinggi badan, dan memilih kotak yang cukup untuk barang. Ini fondasi satuan baku (cm, kg) di Kelas 2, keliling dan luas di Kelas 3, hingga volume dan geometri pada jenjang berikutnya.`,
    rumus: [
      [R`\text{jarum panjang di }12\Rightarrow\text{pukul tepat};\quad \text{di }6\Rightarrow\text{lewat }30\text{ menit}`, R`Jam yang ditunjuk jarum pendek tetap yang sudah dilewati (pukul $4.30$ artinya jarum pendek di antara 4 dan 5).`],
      [R`\text{lama}=\text{jam selesai}-\text{jam mulai}`, R`Syarat: dalam satu hari yang sama dan jam selesai lebih besar dari jam mulai.`],
      [R`\text{makin banyak satuan sama}\Rightarrow\text{makin panjang (berat)}`, R`Hanya berlaku jika **satuan yang dipakai sama**. Membandingkan "5 klip" dengan "5 sedotan" tidak adil.`],
      [R`\text{segitiga: }3\text{ sisi};\ \text{persegi: }4\text{ sisi sama};\ \text{persegi panjang: }4\text{ sisi};\ \text{lingkaran: }0\text{ sisi}`, R`Ciri bangun datar yang paling dasar.`],
      [R`\text{kubus, balok, tabung, kerucut, bola}`, R`Bangun ruang sederhana: kubus (dadu), balok (kotak sepatu), tabung (kaleng), kerucut (topi pesta), bola (bola sepak).`],
    ],
    contoh: [
      { judul: 'Membaca jam (pemanasan)', soal: R`Jarum pendek menunjuk angka $3$ dan jarum panjang menunjuk angka $12$. Pukul berapa itu? Lalu, bagaimana jika jarum panjang menunjuk angka $6$ dan jarum pendek sudah lewat angka $3$?`,
        grafik: SD.fig(Fig.clock({ h: 3, m: 30 }), R`Pukul $3.30$: jarum pendek di antara 3 dan 4, jarum panjang di 6.`),
        langkah: [
          [R`\text{jarum pendek}\to3`, 'Jarum pendek menunjukkan jam, jadi jamnya 3.'],
          [R`\text{jarum panjang}\to12`, 'Jarum panjang di 12 berarti menitnya 0, pas tepat.'],
          [R`\text{pukul }3.00`, 'Jam 3 tepat.'],
          [R`\text{jarum panjang}\to6`, 'Kalau jarum panjang di 6, menitnya 30 (setengah jam), dan jarum pendek bergeser setengah jalan ke angka 4.'],
          [R`\text{pukul }3.30`, 'Jamnya masih 3 karena jarum pendek belum sampai 4.'],
        ], hasil: R`Pukul $3.00$, dan pada gambar pukul $3.30$.`, cek: () => { const m = Fig.clock({ h: 3, m: 30 }).meta; return m.minDeg === 180 && m.hourDeg === 105; } },
      { judul: 'Lama kegiatan (soal cerita)', soal: R`Dina berangkat ke rumah nenek pukul $6.00$ dan tiba pukul $9.00$. Berapa jam Dina di perjalanan?`,
        grafik: SD.fig(nl(0, 12, [{ v: 6, t: '6' }, { v: 9, t: '9', c: 2 }], [{ a: 6, b: 9, t: '3 jam' }]), R`Dari pukul 6 ke pukul 9: loncat 3 jam.`),
        langkah: [
          [R`\text{mulai}=6,\ \text{selesai}=9`, 'Catat jam mulai dan jam selesai.'],
          [R`9-6`, 'Lama = jam selesai dikurangi jam mulai.'],
          [R`6\to7\to8\to9`, 'Hitung loncatan satu jam: tiga kali loncat.'],
          [R`9-6=3`, 'Hasil pengurangan sama dengan hasil loncatan.'],
        ], hasil: R`Dina di perjalanan selama $3$ jam.`, cek: () => 9 - 6 === 3 },
    ],
    jebakan: [
      [R`Jarum panjang di angka $3$ berarti pukul $3$.`, R`Angka yang ditunjuk jarum **panjang** adalah menit (3 berarti 15 menit). Jam dilihat dari jarum **pendek**.`],
      [R`Pita $A$: 8 klip, pita $B$: 6 sedotan. Maka pita $A$ lebih panjang karena $8>6$.`, R`Satuannya berbeda, jadi tidak adil. Ukur keduanya dengan satuan yang sama dulu.`],
      [R`Persegi dan persegi panjang itu sama persis karena sama-sama punya 4 sisi.`, R`Persegi: keempat sisinya sama panjang. Persegi panjang: hanya sisi yang berhadapan yang sama panjang.`],
      [R`Neraca condong ke kiri, jadi benda di kanan lebih berat.`, R`Sisi yang **turun** (condong) lebih berat. Benda di kiri yang lebih berat.`],
    ],
    pra: ['sd1-cacah'], lanjut: ['sd2-ukur', 'sd3-geometri'],
  });
})();

;
