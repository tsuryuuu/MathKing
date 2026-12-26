/* sd_k3a.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id, ft = SD.ft;
  const tb = (head, rows, cap) => Fig.table({ head, rows, caption: cap, alt: 'Tabel ' + head.join(', ') });
  const rev = (n) => Number(String(n).split('').reverse().join(''));

  // ======================================================= sd3-hitung
  const H = {
    kali(r, lv) {
      let a, b; do { a = lv === 1 ? r.int(12, 49) : lv === 2 ? r.int(23, 98) : r.int(120, 480); b = lv === 1 ? r.int(2, 4) : r.int(3, 9); } while (a % 10 === 0 || (lv === 1 && (a % 10) * b >= 20 && r.chance(0.5)));
      const n = a * b, t = Math.floor(a / 10) * 10, o = a % 10;
      return SD.num(r, { stem: a + ' × ' + b + ' = ….', ans: n,
        wrong: [[t * b + o, 'Kamu hanya mengalikan puluhan dengan ' + b + ', satuan ' + o + ' tidak dikali. Semua bagian harus dikali ' + b + '.'], [(t / 10) * b + o * b, 'Puluhan dikali tetapi lupa bernilai ' + t + ', bukan ' + t / 10 + '. Nilai tempat harus dijaga.'], [n - b * 10, 'Simpanan saat mengalikan satuan hilang. Hasil ' + o + ' × ' + b + ' = ' + o * b + ' kalau lebih dari 9, sisanya ditambahkan ke puluhan.'], [a + b, 'Kamu menjumlah. Perkalian = penjumlahan berulang ' + b + ' kali.'], [rev(n) === n ? n + 10 : rev(n), 'Angka hasil tertukar urutannya. Tulis dari satuan ke kiri dengan rapi.']],
        okWhy: 'Benar. ' + t + ' × ' + b + ' = ' + t * b + ' dan ' + o + ' × ' + b + ' = ' + o * b + '; jumlah ' + n + '.', intuition: 'Pecah bilangan menurut **nilai tempat**, kalikan tiap bagian, lalu jumlahkan. Ini sifat **distributif**: ' + a + ' × ' + b + ' = (' + t + ' × ' + b + ') + (' + o + ' × ' + b + '). Perkalian bersusun hanya cara menulis ringkasnya.',
        steps: ['Pecah bilangan besar supaya perkaliannya mudah.', a + ' = ' + t + ' + ' + o + '.', 'Kalikan bagian yang besar: ' + t + ' × ' + b + ' = ' + t * b + '.', 'Kalikan bagian sisanya: ' + o + ' × ' + b + ' = ' + o * b + '.', 'Jumlahkan kedua hasil: ' + t * b + ' + ' + o * b + ' = ' + n + '.'], hints: ['Pecah ' + a + ' menjadi puluhan dan satuan.', 'Kalikan tiap bagian, lalu jumlahkan.'], plot: tb(['Bagian', 'Hitung', 'Hasil'], [[t, t + ' × ' + b, t * b], [o, o + ' × ' + b, o * b], ['Jumlah', '', n]], a + ' × ' + b + ' = ' + n),
        check: () => { let s = 0; for (let i = 0; i < b; i++) s += a; return s; } });
    },
    bagi(r, lv) {
      const d = r.int(2, lv === 1 ? 5 : 9), q = lv === 1 ? r.int(12, 49) : lv === 2 ? r.int(21, 99) : r.int(112, 480), n = d * q;
      return SD.num(r, { stem: n + ' ÷ ' + d + ' = ….', ans: q,
        wrong: [[q + 10, 'Kelebihan satu puluhan. Cek: ' + d + ' × ' + (q + 10) + ' = ' + d * (q + 10) + ', bukan ' + n + '.'], [q - 10, 'Kurang satu puluhan. Cek: ' + d + ' × ' + (q - 10) + ' = ' + d * (q - 10) + '.'], [Math.floor(q / 10) * 1 + (q % 10) * 10, 'Angka hasil tertukar tempat puluhan dan satuannya.'], [n - d, 'Kamu mengurangi satu kali. Pembagian = berapa kali ' + d + ' muat dalam ' + n + '.'], [q + 1, 'Kelebihan satu. ' + d + ' × ' + (q + 1) + ' = ' + d * (q + 1) + '.']],
        okWhy: 'Benar. ' + d + ' × ' + q + ' = ' + n + ', jadi ' + n + ' ÷ ' + d + ' = ' + q + '.', intuition: 'Pembagian bersusun = **membagi nilai tempat dari kiri**: bagi ratusan/puluhan dulu, sisa dipindahkan ke tempat sebelah kanan sebagai 10 kali lipat. Selalu cek dengan perkalian balik.',
        steps: (() => { const ds = String(n).split('').map(Number), rows = []; let sisa = 0, jalan = false; ds.forEach((x) => { const cur = sisa * 10 + x, h = Math.floor(cur / d); if (h > 0 || jalan) { jalan = true; rows.push('Bagi ' + cur + ' dengan ' + d + ': dapat ' + h + ', karena ' + d + ' × ' + h + ' = ' + d * h + ', sisa ' + (cur - d * h) + '.'); } sisa = cur - d * h; }); return ['Pakai pembagian bersusun: kerjakan dari angka paling kiri dari ' + n + '.', 'Setiap sisa digabung dengan angka berikutnya.'].concat(rows, ['Susun angka-angka hasilnya: ' + q + '.', 'Cek: ' + d + ' × ' + q + ' = ' + n + '.']); })(), hints: ['Mulai dari angka paling kiri.', 'Cek dengan perkalian.'], plot: tb(['Pembagi', 'Hasil bagi', 'Hasil kali'], [[d, q, d * q]], n + ' ÷ ' + d + ' = ' + q + ' karena ' + d + ' × ' + q + ' = ' + n),
        check: () => { let c = 0, x = n; while (x >= d) { x -= d; c++; } return x === 0 ? c : -1; } });
    },
    campur(r, lv) {
      const a = r.int(2, 9), b = r.int(2, 6), c = r.int(2, 9), par = lv === 3 && r.chance(0.5), mode = r.pick(['plus', 'minus']);
      let n, wrong, stem, st;
      if (par) { n = (a + b) * c; wrong = a + b * c; stem = '(' + a + ' + ' + b + ') × ' + c + ' = ….'; st = ['Kerjakan kurung dulu: ' + a + ' + ' + b + ' = ' + (a + b) + '.', (a + b) + ' × ' + c + ' = ' + n + '.']; }
      else if (mode === 'plus') { n = a + b * c; wrong = (a + b) * c; stem = a + ' + ' + b + ' × ' + c + ' = ….'; st = ['Kali lebih dulu daripada tambah: ' + b + ' × ' + c + ' = ' + b * c + '.', a + ' + ' + b * c + ' = ' + n + '.']; }
      else { const x = a * b + r.int(1, 9); n = x - b * c; if (n < 0) return H.campur(r, lv); wrong = (x - b) * c; stem = x + ' − ' + b + ' × ' + c + ' = ….'; st = ['Kali lebih dulu: ' + b + ' × ' + c + ' = ' + b * c + '.', x + ' − ' + b * c + ' = ' + n + '.']; wrong = (x - b) * c; if (wrong === n) return H.campur(r, lv); }
      if (wrong === n) return H.campur(r, lv);
      return SD.num(r, { stem, ans: n, wrong: [[wrong, 'Kamu mengerjakan dari kiri ke kanan. Aturannya: kurung dulu, lalu kali/bagi, baru tambah/kurang.'], [n + 1, 'Selisih satu: ulangi hitungan perkalian dulu.'], [n - 1, 'Selisih satu: ulangi perkalian dan pengurangannya.'], [Math.abs(n - wrong) + n, 'Urutan operasi masih keliru. Perkalian didahulukan dari tambah/kurang.']],
        okWhy: 'Benar. ' + st.join(' ') + '', intuition: '**Urutan operasi**: (1) kerjakan **kurung**, (2) **kali dan bagi**, (3) **tambah dan kurang**. Di toko: ' + b + ' bungkus berisi ' + c + ' dulu dihitung, baru ditambahkan atau dikurangkan satuannya.',
        steps: ['Urutan operasi: kurung dulu, lalu kali dan bagi, terakhir tambah dan kurang.'].concat(st, ['Hasil akhir ' + n + '.']), hints: ['Mana yang dikerjakan lebih dulu: kurung, kali, atau tambah?', 'Kali/bagi sebelum tambah/kurang.'],
        plot: tb(['Langkah', 'Hitungan'], st.map((s, i) => [i + 1, s.length > 28 ? s.slice(0, 26) + '…' : s]), 'Urutan pengerjaan'), check: () => (par ? (a + b) * c : mode === 'plus' ? a + b * c : n) });
    },
    cerita(r, lv) {
      const [p] = SD.pickNames(r, 1), items = [['buku', 4500], ['pensil', 2500], ['penghapus', 1500], ['penggaris', 3000], ['pulpen', 3500]], [x, px] = r.pick(items); let y, py; do { [y, py] = r.pick(items); } while (y === x);
      const nx = r.int(2, 6), ny = r.int(2, 6), tot = nx * px + ny * py;
      return SD.num(r, { stem: SD.cap(p) + ' membeli ' + nx + ' ' + x + ' @' + SD.rp(px) + ' dan ' + ny + ' ' + y + ' @' + SD.rp(py) + '. Jumlah yang harus dibayar ….', ans: tot, fmt: (v) => SD.rp(v),
        wrong: [[nx * px, 'Itu baru harga ' + x + '. Harga ' + y + ' belum dijumlahkan.'], [ny * py, 'Itu baru harga ' + y + '. Harga ' + x + ' belum dijumlahkan.'], [px + py, 'Kamu menjumlah harga satuan, padahal banyaknya ' + x + ' dan ' + y + ' lebih dari satu.'], [(nx + ny) * px, 'Semua barang kamu hargai sama (' + SD.rp(px) + '), padahal ' + y + ' ' + SD.rp(py) + '.']],
        okWhy: 'Benar. ' + nx + ' × ' + id(px) + ' = ' + id(nx * px) + ', ' + ny + ' × ' + id(py) + ' = ' + id(ny * py) + ', jumlah ' + id(tot) + '.', intuition: 'Soal dua barang = **dua perkalian lalu dijumlahkan**: total tiap jenis barang dihitung terpisah (banyak × harga satuan), kemudian digabung.',
        steps: ['Hitung harga tiap jenis barang dulu, baru dijumlahkan.', x + ': ' + nx + ' × ' + id(px) + ' = ' + id(nx * px) + '.', y + ': ' + ny + ' × ' + id(py) + ' = ' + id(ny * py) + '.', 'Gabungkan kedua harga: ' + id(nx * px) + ' + ' + id(ny * py) + ' = ' + id(tot) + '.'], hints: ['Hitung tiap jenis barang sendiri.', 'Jumlahkan kedua total.'],
        plot: tb(['Barang', 'Hitung', 'Rp'], [[x, nx + ' × ' + id(px), id(nx * px)], [y, ny + ' × ' + id(py), id(ny * py)], ['Jumlah', '', id(tot)]], 'Rincian belanja'), check: () => { let s = 0; for (let i = 0; i < nx; i++) s += px; for (let i = 0; i < ny; i++) s += py; return s; } });
    },
    sifat(r, lv) {
      const a = r.int(3, 9), near = r.pick([19, 29, 39, 48, 49, 98]), up = near % 10 >= 8, base = up ? near + (10 - (near % 10)) : near - (near % 10), diff = Math.abs(base - near);
      const sign = up ? '−' : '+';
      return SD.num(r, { stem: 'Agar mudah, ' + a + ' × ' + near + ' dihitung (' + a + ' × ' + base + ') ' + sign + ' (' + a + ' × …).', ans: diff,
        wrong: [[a, 'Itu pengali, bukan selisih ' + base + ' dan ' + near + '.'], [base, 'Itu bilangan pembulatan. Yang dicari selisihnya dari ' + near + '.'], [diff + 1, 'Selisih ' + base + ' dengan ' + near + ' adalah ' + diff + ', bukan ' + (diff + 1) + '.'], [near, 'Itu bilangan aslinya. Cari selisih ke ' + base + '.']],
        okWhy: 'Benar. ' + near + ' = ' + base + ' ' + sign + ' ' + diff + ', jadi ' + a + ' × ' + near + ' = ' + a * base + ' ' + sign + ' ' + a * diff + ' = ' + a * near + '.', intuition: 'Sifat **distributif**: ' + a + ' × (p ± q) = (' + a + ' × p) ± (' + a + ' × q). Pilih p bilangan "bulat" (puluhan/ratusan) agar perkalian mudah, lalu koreksi dengan selisihnya.',
        steps: ['Trik: ganti bilangan yang sulit dengan bilangan bulat di dekatnya.', near + ' dekat dengan ' + base + '.', 'Selisih keduanya ' + diff + ', sehingga ' + near + ' = ' + base + ' ' + sign + ' ' + diff + '.', 'Sebarkan perkaliannya ke dua bagian: ' + a + ' × ' + base + ' = ' + a * base + ' dan ' + a + ' × ' + diff + ' = ' + a * diff + '.', a * base + ' ' + sign + ' ' + a * diff + ' = ' + a * near + '.', 'Jadi bilangan yang mengisi titik-titik adalah ' + diff + '.'], hints: ['Berapa selisih ke bilangan puluhan terdekat?', 'Bilangan dalam kurung kedua adalah selisih itu.'],
        plot: tb(['Bagian', 'Hasil'], [[a + ' × ' + base, a * base], [a + ' × ' + diff, a * diff], [a + ' × ' + near, a * near]], 'Hasil akhir ' + a * near), check: () => (up ? (a * base - a * diff) / a : (a * base + a * diff) / a - base) === (up ? base - diff : diff) - (up ? 0 : 0) && Math.abs(base - near) === diff ? diff : -1 });
    },
  };
  SD.topic({ id: 'sd3-hitung', cls: 3, title: 'Operasi hitung sampai 10.000', blurb: 'Perkalian dan pembagian bersusun, sifat distributif, urutan operasi, dan soal cerita belanja',
    gen: (r, lv) => H[r.pick(lv === 1 ? ['kali', 'bagi', 'cerita'] : lv === 2 ? ['kali', 'bagi', 'campur', 'cerita', 'sifat'] : ['kali', 'bagi', 'campur', 'cerita', 'sifat'])](r, lv) });
  SD.materi('sd3-hitung', {
    intuisi: R`Operasi hitung punya **aturan main** supaya semua orang mendapat hasil yang sama. Pertama, **urutan operasi**: kurung dulu, lalu kali atau bagi, baru tambah atau kurang. Kedua, **sifat distributif**: $a\times(b+c)=a\times b+a\times c$ — kita boleh memecah bilangan menurut nilai tempat, mengalikan tiap bagian, lalu menjumlahkan. Perkalian bersusun hanyalah cara menulis rapi dari pemecahan itu. Pembagian bersusun adalah kebalikannya: membagi dari nilai tempat terbesar, sisa diturunkan ke tempat berikutnya.`,
    konteks: R`Dipakai menghitung harga belanja, ukuran bahan, dan pembagian hasil. Urutan operasi dan sifat distributif adalah fondasi aljabar SMP ($2(x+3)=2x+6$) dan seluruh kalkulus: aturan turunan dan integral berulang kali memakai distributif.`,
    rumus: [
      [R`a\times(b+c)=a\times b+a\times c`, R`Sifat distributif. Berlaku untuk bilangan apa pun. Contoh $6\times48=6\times50-6\times2$.`],
      [R`a\times b=b\times a,\qquad (a\times b)\times c=a\times(b\times c)`, R`Sifat komutatif dan asosiatif perkalian: boleh menukar dan mengelompokkan ulang. Tidak berlaku untuk pengurangan dan pembagian.`],
      [R`\text{kurung}\ \to\ \times,\div\ \to\ +,-`, R`Urutan operasi. Operasi setingkat dikerjakan dari kiri ke kanan.`],
      [R`n\div d=q\ \Longleftrightarrow\ d\times q=n`, R`Pembagian dicek dengan perkalian. Syarat $d\neq0$.`],
      [R`n=d\times q+s,\ \ 0\le s<d`, R`Pembagian dengan sisa $s$. Sisa harus lebih kecil dari pembagi.`],
    ],
    contoh: [
      { judul: 'Perkalian dengan memecah nilai tempat (pemanasan)', soal: R`Hitung $37\times4$.`,
        grafik: SD.fig(tb(['Bagian', 'Hitung', 'Hasil'], [['30', '30 × 4', 120], ['7', '7 × 4', 28], ['Jumlah', '', 148]]), R`$37=30+7$, kedua bagian dikali $4$.`),
        langkah: [
          [R`37=30+7`, 'Pecah menurut nilai tempat: 3 puluhan dan 7 satuan.'],
          [R`30\times4=120`, 'Kalikan bagian puluhan.'],
          [R`7\times4=28`, 'Kalikan bagian satuan.'],
          [R`120+28=148`, 'Jumlahkan kedua hasil (sifat distributif).'],
          [R`148\div4=37`, 'Cek dengan pembagian balik.'],
        ], hasil: R`$37\times4=148$.`, cek: () => 37 * 4 === 148 && 148 / 4 === 37 },
      { judul: 'Urutan operasi dalam soal cerita (jebakan ujian)', soal: R`Ayah membeli $2$ buku @Rp$4.500$ dan $3$ pensil @Rp$2.500$. Berapa totalnya? Lalu hitung $5+4\times3$.`,
        grafik: SD.fig(tb(['Barang', 'Hitung', 'Rp'], [['Buku', '2 × 4.500', '9.000'], ['Pensil', '3 × 2.500', '7.500'], ['Total', '', '16.500']]), R`Dua perkalian lalu dijumlah.`),
        langkah: [
          [R`2\times4.500=9.000`, 'Harga seluruh buku.'],
          [R`3\times2.500=7.500`, 'Harga seluruh pensil.'],
          [R`9.000+7.500=16.500`, 'Gabungkan kedua total.'],
          [R`4\times3=12`, 'Untuk 5 + 4 × 3, kerjakan perkalian lebih dulu.'],
          [R`5+12=17`, 'Baru tambahkan 5. Bukan (5+4)×3 = 27.'],
        ], hasil: R`Total Rp$16.500$; $5+4\times3=17$.`, cek: () => 2 * 4500 + 3 * 2500 === 16500 && 5 + 4 * 3 === 17 },
    ],
    jebakan: [
      [R`$5+4\times3=27$ (mengerjakan dari kiri ke kanan).`, R`Kali dulu: $4\times3=12$, lalu $5+12=17$. Kalau ingin 27, harus pakai kurung $(5+4)\times3$.`],
      [R`$37\times4$: $30\times4=120$ dan $7$ saja, hasil $127$.`, R`Satuan $7$ juga dikali $4$: $7\times4=28$. Hasil $120+28=148$.`],
      [R`$156\div3=502$ (menurunkan angka tanpa membagi).`, R`$15\div3=5$, lalu $6\div3=2$, hasil $52$. Cek $3\times52=156$.`],
      [R`$12\div3\times2=2$ (mengerjakan $3\times2$ dulu).`, R`Operasi setingkat dikerjakan dari kiri: $12\div3=4$, lalu $4\times2=8$.`],
    ],
    pra: ['sd2-kalibagi', 'sd2-bersusun'], lanjut: ['sd4-faktor', 'sd3-pecahan'],
  });

  // ======================================================= sd3-pecahan (prasyarat kalkulus)
  const F = {
    baca(r, lv) {
      const d = r.int(2, lv === 1 ? 6 : 10), n = r.int(1, d - 1), v = n / d, useBar = r.chance(0.5);
      return SD.num(r, { stem: (useBar ? 'Sebuah batang cokelat dibagi menjadi ' + d + ' bagian sama besar. Sebanyak ' + n + ' bagian diwarnai.' : 'Sebuah pizza dipotong menjadi ' + d + ' bagian sama besar. Sebanyak ' + n + ' potong dimakan.') + ' Pecahan yang menyatakan bagian ' + (useBar ? 'yang diwarnai' : 'yang dimakan') + ' adalah ….', ans: v, tex: (x) => ft(x),
        wrong: [[d / n === v ? v + 0.5 : d / n, 'Pembilang dan penyebut terbalik. Pembilang = bagian yang diwarnai (' + n + '), penyebut = seluruh bagian sama besar (' + d + ').'], [(d - n) / d === v ? (d - n + 1) / d : (d - n) / d, 'Itu bagian yang tidak diwarnai (' + (d - n) + ' bagian). Yang ditanya bagian yang diwarnai.'], [n / (d - n === n ? d + 1 : d - n), 'Kamu membandingkan bagian berwarna dengan bagian tak berwarna. Penyebut harus seluruh bagian: ' + d + '.'], [n / (d + 1), 'Penyebut salah hitung. Hitung semua bagian: ada ' + d + '.']].filter((w) => Number.isFinite(w[0])),
        okWhy: 'Benar. ' + n + ' dari ' + d + ' bagian sama besar diwarnai, yaitu ' + n + '/' + d + '.', intuition: 'Pecahan $\\frac{a}{b}$ berarti **a bagian dari b bagian yang sama besar**. Penyebut ($b$) menunjukkan banyak bagian seluruhnya, pembilang ($a$) menunjukkan berapa yang kita ambil.',
        steps: ['Pecahan menyatakan bagian dari keseluruhan yang dibagi sama besar.', 'Hitung semua bagian: ada ' + d + '. Ini menjadi penyebut (bawah).', 'Hitung bagian yang diwarnai: ada ' + n + '. Ini menjadi pembilang (atas).', 'Tulis pembilang per penyebut: ' + n + '/' + d + '.'], hints: ['Berapa seluruh bagian yang sama besar?', 'Berapa yang diwarnai?'], plot: useBar ? Fig.fracbar({ rows: [{ n, d }], caption: n + ' dari ' + d + ' bagian diwarnai.' }) : Fig.pie({ n, d, caption: n + ' dari ' + d + ' bagian diwarnai.' }), check: () => n / d });
    },
    banding(r, lv) {
      const same = r.chance(0.55), d = r.int(4, 12);
      let a, b, A, B, why;
      if (same) { const x = r.int(1, d - 2), y = x + r.int(1, d - x - 1); A = [x, d]; B = [y, d]; why = 'Penyebut sama (' + d + '), jadi bandingkan pembilang: ' + x + ' < ' + y + '.'; }
      else { const n = r.int(1, 4), d1 = r.int(n + 1, 8), d2 = d1 + r.int(1, 4); A = [n, d1]; B = [n, d2]; why = 'Pembilang sama (' + n + '). Dibagi ' + d1 + ' bagian, tiap bagian lebih besar daripada dibagi ' + d2 + ' bagian, jadi ' + n + '/' + d1 + ' > ' + n + '/' + d2 + '.'; }
      const va = A[0] / A[1], vb = B[0] / B[1], bigger = va > vb ? A : B, f = (z) => '\\frac{' + z[0] + '}{' + z[1] + '}', swap = va > vb ? B : A, asc = r.chance(0.5);
      const want = asc ? (va < vb ? A : B) : bigger, other = want === A ? B : A;
      return SD.mc(r, { stem: 'Pecahan yang **' + (asc ? 'lebih kecil' : 'lebih besar') + '** adalah ….', ok: { tex: f(want), why: 'Benar. ' + why },
        bad: [{ tex: f(other), why: same ? 'Penyebut sama, pecahan yang pembilangnya ' + (asc ? 'lebih besar' : 'lebih kecil') + ' justru ' + (asc ? 'lebih besar' : 'lebih kecil') + '. Bandingkan pembilangnya.' : 'Pembilang sama; penyebut makin besar berarti potongan makin kecil. Jangan mengira penyebut besar = pecahan besar.' }, { text: 'Sama besar', why: f(A).length ? 'Kedua pecahan ini tidak sama besar.' : '' }, { text: 'Tidak bisa dibandingkan', why: 'Bisa: samakan penyebut atau pembilang, atau lihat gambar batang.' }], accept: null,
        intuition: same ? 'Kalau **penyebut sama**, potongannya sama besar; yang **pembilangnya lebih banyak** berarti lebih banyak potongan, jadi lebih besar.' : 'Kalau **pembilang sama**, banyak potongan sama, tetapi potongan dengan **penyebut lebih kecil lebih besar** (pizza dibagi 3 vs dibagi 5).',
        steps: [same ? 'Penyebutnya sama, artinya potongannya sama besar.' : 'Pembilangnya sama, artinya banyak potongan yang diambil sama.', same ? 'Maka yang pembilangnya lebih besar mengambil lebih banyak potongan.' : 'Penyebut lebih kecil berarti dipotong lebih sedikit, sehingga tiap potongan lebih besar.', 'Sebagai pengecekan, ubah ke desimal: ' + va.toFixed(2) + ' dan ' + vb.toFixed(2) + '.', 'Jawaban: ' + want[0] + '/' + want[1] + '.'], hints: ['Apakah penyebutnya atau pembilangnya yang sama?', 'Gambar batangnya membantu.'],
        plot: Fig.fracbar({ rows: [{ n: A[0], d: A[1], label: A[0] + '/' + A[1] }, { n: B[0], d: B[1], label: B[0] + '/' + B[1] }], caption: 'Bandingkan panjang bagian yang diwarnai.' }), check: () => (asc ? Math.min(va, vb) : Math.max(va, vb)) === want[0] / want[1] });
    },
    tambah(r, lv) {
      const d = r.int(4, lv === 1 ? 8 : 12), n1 = r.int(1, d - 2), n2 = r.int(1, d - n1 - (lv === 3 ? 0 : 1)), add = r.chance(0.6) || lv === 1, big = lv === 3 && add && r.chance(0.5);
      let x = n1, y = n2; if (big) { x = r.int(Math.ceil(d / 2) + 1, d - 1); y = r.int(Math.ceil(d / 2) + 1, d - 1); }
      if (!add && x < y) [x, y] = [y, x]; if (!add && x === y) x = Math.min(d - 1, y + 1); if (!add && x === y) return F.tambah(r, lv);
      const v = add ? (x + y) / d : (x - y) / d, num = add ? x + y : x - y, sgn = add ? '+' : '−';
      return SD.num(r, { stem: '$\\frac{' + x + '}{' + d + '}$ ' + sgn + ' $\\frac{' + y + '}{' + d + '}$ = ….', ans: v, tex: (z) => ft(z, true),
        wrong: [[add ? (x + y) / (d + d) : (x - y) / (d - d + 1) === v ? v + 0.1 : (x - y) / (d + d), 'Penyebut ikut dijumlahkan/dikurangkan. Penyebut tetap ' + d + ' karena ukuran potongannya sama; hanya pembilang yang dihitung.'], [add ? (x - y > 0 ? (x - y) / d : (y - x) / d) : (x + y) / d, 'Operasinya terbalik: ' + (add ? 'tanda tambah dikerjakan sebagai kurang.' : 'tanda kurang dikerjakan sebagai tambah.')], [(num + 1) / d, 'Pembilang kelebihan satu. ' + x + ' ' + sgn + ' ' + y + ' = ' + num + '.'], [(num - 1) / d, 'Pembilang kurang satu. ' + x + ' ' + sgn + ' ' + y + ' = ' + num + '.']].filter((w) => w[0] > 0),
        okWhy: 'Benar. Penyebut sama: ' + x + ' ' + sgn + ' ' + y + ' = ' + num + ', penyebut tetap ' + d + ', hasil ' + ft(v, true).replace(/(\d)(?=\\frac)/g, '$1 ').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2') + '.', intuition: 'Menjumlah atau mengurang pecahan **berpenyebut sama** itu seperti menjumlah potongan sejenis: 3 potong + 2 potong = 5 potong. Potongannya tidak berubah ukuran, jadi **penyebut tetap**, hanya pembilang yang dihitung.',
        steps: ['Penyebut menunjukkan ukuran potongan. Ukurannya sama (' + d + '), jadi bisa langsung dihitung.', 'Penyebut tetap ' + d + ', tidak ikut ditambah atau dikurang.', 'Hitung pembilangnya: ' + x + ' ' + sgn + ' ' + y + ' = ' + num + '.', 'Hasilnya ' + num + '/' + d + '.', (() => { let g = num, h = d; while (h) [g, h] = [h, g % h]; g = Math.abs(g); return g > 1 ? 'Masih bisa disederhanakan, bagi atas dan bawah dengan ' + g + ': ' + (num === d ? '1' : num / g + '/' + d / g) + '.' : 'Sudah tidak bisa disederhanakan lagi.'; })(), num > d ? 'Karena pembilang lebih besar dari penyebut, bisa juga ditulis sebagai pecahan campuran.' : 'Pembilang tidak melebihi penyebut, jadi sudah cukup.'], hints: ['Penyebutnya sama atau beda?', 'Hitung hanya pembilangnya.'],
        plot: Fig.fracbar({ rows: [{ n: x, d, label: x + '/' + d }, { n: y, d, label: y + '/' + d }], caption: x + '/' + d + ' ' + sgn + ' ' + y + '/' + d + ' (satuan potongan 1/' + d + ').' }), check: () => (add ? x / d + y / d : x / d - y / d) });
    },
    kumpulan(r, lv) {
      const d = r.pick([2, 3, 4, 5, 6, 8]), n = r.int(1, d - 1), q = r.int(2, lv === 1 ? 4 : 9), tot = d * q, th = r.pick(['kelereng', 'permen', 'apel', 'stiker']);
      return SD.num(r, { stem: '$\\frac{' + n + '}{' + d + '}$ dari ' + tot + ' ' + th + ' adalah … ' + th + '.', ans: n * q,
        wrong: [[q, 'Kamu hanya membagi ' + tot + ' ÷ ' + d + ' = ' + q + ' (itu 1/' + d + '). Karena pembilangnya ' + n + ', kalikan dengan ' + n + '.'], [tot - n * q, 'Itu sisanya, bagian yang tidak diambil.'], [n * tot, 'Kamu hanya mengalikan dengan pembilang tanpa membagi dengan penyebut.'], [n + q, 'Kamu menjumlah. Pecahan dari kumpulan = bagi dengan penyebut, lalu kali pembilang.']],
        okWhy: 'Benar. ' + tot + ' ÷ ' + d + ' = ' + q + ' (1 bagian), lalu ' + n + ' × ' + q + ' = ' + n * q + '.', intuition: 'Pecahan dari kumpulan: **bagi kumpulan menjadi (penyebut) kelompok sama banyak**, lalu **ambil (pembilang) kelompok**.',
        steps: ['Penyebut ' + d + ' berarti benda dibagi menjadi ' + d + ' kelompok sama banyak.', tot + ' ÷ ' + d + ' = ' + q + '.', 'Jadi satu kelompok berisi ' + q + '.', 'Pembilang ' + n + ' berarti ambil ' + n + ' kelompok.', n + ' × ' + q + ' = ' + n * q + '.', 'Jadi ' + n * q + ' ' + th + '.'], hints: ['Bagi dulu dengan penyebut.', 'Kalikan dengan pembilang.'], plot: Fig.fracbar({ rows: [{ n, d, label: n + '/' + d + ' dari ' + tot }], caption: 'Tiap bagian berisi ' + q + ' ' + th + '.' }), check: () => (tot / d) * n });
    },
  };
  SD.topic({ id: 'sd3-pecahan', cls: 3, prereq: true, title: 'Pengenalan pecahan', blurb: 'Arti pecahan, membandingkan, menjumlah dan mengurang pecahan berpenyebut sama, pecahan dari kumpulan',
    gen: (r, lv) => F[r.pick(lv === 1 ? ['baca', 'banding', 'kumpulan'] : lv === 2 ? ['baca', 'banding', 'tambah', 'kumpulan'] : ['banding', 'tambah', 'kumpulan', 'tambah'])](r, lv) });
  SD.materi('sd3-pecahan', {
    intuisi: R`Pecahan muncul saat sesuatu **dibagi sama besar**. Kue dipotong $4$ bagian sama besar, kamu ambil $3$: kamu punya $\frac34$ kue. Angka bawah (**penyebut**) memberi tahu berapa bagian seluruhnya; angka atas (**pembilang**) memberi tahu berapa bagian yang diambil. Karena potongannya sama ukuran, pecahan berpenyebut sama bisa dijumlah seperti menghitung potongan: $\frac25+\frac15=\frac35$. Ini juga cara menulis "bilangan di antara bilangan bulat", yang nanti dipakai terus dalam kalkulus.`,
    konteks: R`Dipakai membagi kue, membaca resep, dan menyatakan bagian dari total. Pecahan adalah fondasi: tanpa ini, limit, turunan, dan integral (yang hasilnya hampir selalu pecahan) tidak bisa dihitung. Prasyarat langsung untuk pecahan senilai (Kelas 4), operasi beda penyebut (Kelas 5), dan aljabar.`,
    rumus: [
      [R`\dfrac{a}{b}=a\text{ bagian dari }b\text{ bagian sama besar}`, R`Syarat: $b\neq0$ dan semua bagian sama besar. $b$ penyebut, $a$ pembilang.`],
      [R`\dfrac{a}{c}\pm\dfrac{b}{c}=\dfrac{a\pm b}{c}`, R`Hanya untuk **penyebut sama**. Penyebut tidak dijumlah. Untuk pengurangan perlu $a\ge b$ agar hasil tidak negatif.`],
      [R`\text{penyebut sama: }\dfrac ac<\dfrac bc\Leftrightarrow a<b`, R`Bandingkan pembilang saja bila penyebut sama.`],
      [R`\text{pembilang sama: }\dfrac ab<\dfrac ac\Leftrightarrow b>c`, R`Bandingkan penyebut dengan arah terbalik: penyebut lebih besar berarti potongan lebih kecil.`],
      [R`\dfrac{a}{b}\text{ dari }N=\dfrac{N}{b}\times a`, R`Pecahan dari kumpulan: bagi dulu dengan penyebut, kemudian kalikan dengan pembilang. $N$ harus bisa dibagi $b$.`],
    ],
    contoh: [
      { judul: 'Menjumlah penyebut sama (pemanasan)', soal: R`Hitung $\frac38+\frac28$.`,
        grafik: SD.fig(Fig.fracbar({ rows: [{ n: 3, d: 8, label: '3/8' }, { n: 2, d: 8, label: '2/8' }, { n: 5, d: 8, label: '5/8' }] }), R`Menggabungkan potongan $\frac18$.`),
        langkah: [
          [R`\frac38+\frac28`, 'Penyebut sama-sama 8: potongannya sama ukuran (seperdelapan).'],
          [R`3+2=5`, 'Hitung banyak potongan: 3 potong + 2 potong = 5 potong.'],
          [R`\frac{3+2}{8}=\frac58`, 'Penyebut tetap 8, karena ukuran potongan tidak berubah.'],
          [R`\frac58<1`, 'Cek: 5 < 8, jadi hasilnya kurang dari satu utuh, masuk akal.'],
        ], hasil: R`$\frac58$.`, cek: () => 3 / 8 + 2 / 8 === 5 / 8 },
      { judul: 'Membandingkan dan pecahan dari kumpulan (jebakan ujian)', soal: R`Mana lebih besar, $\frac13$ atau $\frac15$? Lalu hitung $\frac34$ dari $20$ kelereng.`,
        grafik: SD.fig(Fig.fracbar({ rows: [{ n: 1, d: 3, label: '1/3' }, { n: 1, d: 5, label: '1/5' }] }), R`Bagian $\frac13$ lebih panjang dari $\frac15$.`),
        langkah: [
          [R`\frac13\ \text{dan}\ \frac15`, 'Pembilang sama (1), penyebut beda.'],
          [R`3<5\ \Rightarrow\ \frac13>\frac15`, 'Dibagi 3 bagian, tiap bagian lebih besar daripada dibagi 5 bagian.'],
          [R`20\div4=5`, 'Untuk 3/4 dari 20: bagi 20 menjadi 4 kelompok, tiap kelompok 5.'],
          [R`3\times5=15`, 'Ambil 3 kelompok.'],
          [R`20-15=5=\frac14\text{ dari }20`, 'Cek: sisa 5 kelereng sama dengan 1/4 dari 20, cocok.'],
        ], hasil: R`$\frac13>\frac15$; $\frac34$ dari $20=15$ kelereng.`, cek: () => 1 / 3 > 1 / 5 && (20 / 4) * 3 === 15 },
    ],
    jebakan: [
      [R`$\frac25+\frac15=\frac310$ (penyebut ikut dijumlah).`, R`Penyebut tetap karena potongannya sama ukuran: $\frac25+\frac15=\frac35$.`],
      [R`$\frac15>\frac13$ karena $5>3$.`, R`Penyebut besar berarti potongan kecil. Yang benar $\frac13>\frac15$.`],
      [R`$\frac34$ dari $20$ adalah $5$.`, R`$20\div4=5$ itu baru $\frac14$. Kalikan $3$: $3\times5=15$.`],
      [R`Pecahan $\frac38$ dibaca "tiga delapan", gambar: 3 bagian dari 5 bagian.`, R`Seluruh bagian harus sama besar dan ada $8$ bagian; $3$ di antaranya diwarnai.`],
    ],
    pra: ['sd2-kalibagi', 'sd2-ukur'], lanjut: ['sd4-pecahan', 'sd5-pecahan', 'lim-substitusi'],
  });
})();

;
