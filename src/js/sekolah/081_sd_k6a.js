/* sd_k6a.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, id = SD.id, ft = SD.ft;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const tb = (head, rows, cap) => Fig.table({ head, rows, caption: cap, alt: 'Tabel ' + head.join(', ') });
  const P = (x) => (x < 0 ? '(' + id(x) + ')' : id(x)), sgn = (x) => (x < 0 ? '−' : '+') + Math.abs(x);
  const ftn = (v) => (v < 0 ? '-' + ft(-v, true) : ft(v, true)), valid = (v) => Number.isFinite(v) && SD.den(Math.abs(v)) > 0;
  const nlf = (a, res, extra) => { const lo = Math.min(a, res, 0) - 2, hi = Math.max(a, res, 0) + 2; return SD.nl(lo, hi, [{ v: a, t: id(a) }, { v: res, t: id(res), c: 2 }], [{ a, b: res, t: sgn(res - a) }].concat(extra || [])); };
  const signFig = () => tb(['Operasi', 'Hasil tanda'], [['(+) × (+)', '+'], ['(+) × (−)', '−'], ['(−) × (+)', '−'], ['(−) × (−)', '+']], 'Tanda sama → positif, beda → negatif');

  // ======================================================= sd6-bulat (prasyarat kalkulus)
  const B = {
    tambah(r, lv) {
      const lim = lv === 1 ? 9 : 15; let a, b; do { a = r.int(-lim, lim); b = r.int(-lim, lim); } while (a === 0 || b === 0 || (lv === 1 && !(a > 0 !== b > 0)) || a + b === a);
      const sub = r.chance(0.5) && lv >= 2 || (lv === 1 && r.chance(0.4)), ans = sub ? a - b : a + b, s = sub ? '−' : '+';
      return SD.num(r, { stem: id(a) + ' ' + s + ' ' + P(b) + ' = ….', ans, allowNeg: true,
        wrong: [[-ans, 'Tanda hasil terbalik. Periksa: ' + (ans < 0 ? 'hasilnya negatif karena bilangan negatif yang "lebih besar" jaraknya dari nol.' : 'hasilnya positif.')], [sub ? a - Math.abs(b) : Math.abs(a) + Math.abs(b), sub ? 'Mengurangi bilangan negatif sama dengan **menambah** bilangan positif: a − (−b) = a + b. Tanda minus ganda menjadi plus.' : 'Kamu menjumlah nilai mutlak dan mengabaikan tanda. Bilangan berlawanan tanda saling mengurangi.'], [sub ? a + b : a - b, 'Operasi tertukar (tambah menjadi kurang atau sebaliknya).'], [ans + (ans < 0 ? 2 : -2), 'Hitungan meleset beberapa langkah pada garis bilangan. Gambarlah loncatannya.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar. ' + (sub ? id(a) + ' − ' + P(b) + (b < 0 ? ' = ' + id(a) + ' + ' + Math.abs(b) : '') + ' = ' + id(ans) : id(a) + ' + ' + P(b) + ' = ' + id(ans)) + '.', intuition: 'Bayangkan **garis bilangan**: mulai di ' + id(a) + ', **tambah** = geser ke kanan, **kurang** = geser ke kiri. Menambah bilangan negatif = geser ke kiri. **Mengurangi bilangan negatif = geser ke kanan** (utang dihapus, sama dengan menerima uang).',
        steps: ['Di garis bilangan, kanan berarti bertambah, kiri berarti berkurang.', 'Mulai di ' + id(a) + '.', sub ? (b < 0 ? 'Mengurangi bilangan negatif sama dengan menambah ' + Math.abs(b) + ', karena membuang utang membuat kita lebih kaya.' : 'Mengurangi ' + b + ' berarti bergerak ke kiri.') : (b < 0 ? 'Menambah bilangan negatif berarti bergerak ke kiri.' : 'Menambah bilangan positif berarti bergerak ke kanan.'), 'Geser ' + ((sub ? -b : b) > 0 ? 'ke kanan' : 'ke kiri') + ' sebanyak ' + Math.abs(b) + ' langkah.', 'Kamu berhenti di ' + id(ans) + '.'], hints: ['Gambar garis bilangan.', 'Minus ganda menjadi plus.'], plot: nlf(a, ans), check: () => { let p = a; const mv = sub ? -b : b; for (let i = 0; i < Math.abs(mv); i++) p += mv > 0 ? 1 : -1; return p; } });
    },
    kali(r, lv) {
      const lim = lv === 1 ? 6 : 12; let a, b; do { a = r.int(-lim, lim); b = r.int(-lim, lim); } while (a === 0 || b === 0 || (a > 0 && b > 0));
      const div = r.chance(0.4) && lv >= 1, p = div ? a * b : null; if (div) { const q = a, d = b; return SD.num(r, { stem: id(q * d) + ' ÷ ' + P(d) + ' = ….', ans: q, allowNeg: true,
        wrong: [[-q, 'Tanda terbalik. ' + (q * d < 0 ? 'Beda tanda → hasil negatif.' : 'Sama tanda → hasil positif.')], [Math.abs(q), 'Tanda diabaikan. Aturan tanda pembagian sama dengan perkalian.'], [q * d, 'Kamu mengalikan. Tanda ÷ berarti dibagi.'], [-Math.abs(q), 'Tanda hasil keliru: ' + (q > 0 ? 'bilangan ' + id(q * d) + ' dan ' + P(d) + ' sama tanda → positif.' : 'beda tanda → negatif.')]].filter((w) => w[0] !== q),
        okWhy: 'Benar. ' + id(d) + ' × ' + P(q) + ' = ' + id(q * d) + ', jadi ' + id(q * d) + ' ÷ ' + P(d) + ' = ' + id(q) + '.', intuition: 'Aturan tanda pembagian **sama dengan perkalian**: tanda sama → hasil positif; tanda beda → hasil negatif. Cek dengan perkalian balik.', steps: ['Tentukan tandanya dulu, baru hitung angkanya.', 'Aturan: tanda sama menghasilkan positif, tanda beda menghasilkan negatif.', 'Di sini tandanya ' + (q * d > 0 ? 'sama' : 'beda') + ', jadi hasilnya ' + (q > 0 ? 'positif' : 'negatif') + '.', 'Bagi angkanya: ' + Math.abs(q * d) + ' ÷ ' + Math.abs(d) + ' = ' + Math.abs(q) + '.', 'Pasang tandanya: ' + id(q) + '.'], hints: ['Tentukan tanda dulu.', 'Bagi nilai mutlaknya.'], plot: signFig(), check: () => { for (let x = -200; x <= 200; x++) if (x * d === q * d) return x; return 0; } }); }
      void p;
      return SD.num(r, { stem: P(a) + ' × ' + P(b) + ' = ….', ans: a * b, allowNeg: true,
        wrong: [[-(a * b), 'Tanda hasil terbalik. ' + (a * b < 0 ? 'Beda tanda → negatif.' : 'Negatif × negatif → positif.')], [a + b, 'Kamu menjumlah. Tanda × berarti dikali.'], [Math.abs(a * b), 'Tanda diabaikan. Beda tanda → hasil negatif.'], [-Math.abs(a * b), 'Tanda keliru. Dua negatif yang dikali menghasilkan positif.']].filter((w) => w[0] !== a * b),
        okWhy: 'Benar. ' + Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(a * b) + ', tanda ' + (a * b > 0 ? 'positif (sama)' : 'negatif (beda)') + '.', intuition: '**Tanda sama → positif; tanda beda → negatif.** Alasan: (−3) × 4 adalah "utang 3 sebanyak 4 kali" = −12; dan (−3) × (−4) berarti "membatalkan utang 3 sebanyak 4 kali" = +12.', steps: ['Kalikan angkanya tanpa tanda dulu.', Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(a * b) + '.', 'Aturan tanda: sama menjadi positif, beda menjadi negatif.', 'Di sini tandanya ' + (a > 0 === b > 0 ? 'sama' : 'beda') + ', jadi hasilnya ' + (a * b > 0 ? 'positif' : 'negatif') + '.', 'Hasil ' + id(a * b) + '.'], hints: ['Kalikan angkanya dulu.', 'Tanda sama positif, beda negatif.'], plot: signFig(), check: () => { let s = 0; const n = Math.abs(b); for (let i = 0; i < n; i++) s += a; return b < 0 ? -s : s; } });
    },
    campur(r, lv) {
      const a = r.int(-9, 9), b = r.int(-5, 5), c = r.int(2, 6), mode = r.pick(['plus', 'kurung']); if (!a || !b) return B.campur(r, lv);
      if (mode === 'plus') { const ans = a + b * c, wrong = (a + b) * c; if (ans === wrong) return B.campur(r, lv); return SD.num(r, { stem: id(a) + ' + ' + P(b) + ' × ' + c + ' = ….', ans, allowNeg: true, wrong: [[wrong, 'Kamu mengerjakan dari kiri ke kanan. Perkalian didahulukan dari penjumlahan.'], [a + Math.abs(b) * c, 'Tanda negatif pada ' + id(b) + ' ikut dikalikan.'], [-ans, 'Tanda hasil terbalik.'], [ans + c, 'Hitungan meleset. Cek: ' + P(b) + ' × ' + c + ' = ' + b * c + '.']].filter((w) => w[0] !== ans), okWhy: 'Benar. ' + P(b) + ' × ' + c + ' = ' + id(b * c) + '; ' + id(a) + ' + ' + P(b * c) + ' = ' + id(ans) + '.', intuition: 'Urutan operasi tidak berubah oleh bilangan negatif: **kurung → kali/bagi → tambah/kurang**. Kerjakan perkalian dengan memperhatikan tandanya.', steps: ['Urutan operasi: perkalian dikerjakan sebelum penjumlahan.', 'Hitung perkaliannya: ' + P(b) + ' × ' + c + ' = ' + id(b * c) + '.', 'Soal tinggal ' + id(a) + ' + ' + P(b * c) + '.', 'Hitung: ' + id(a) + ' + ' + P(b * c) + ' = ' + id(ans) + '.', 'Hasil ' + id(ans) + '.'], hints: ['Kali sebelum tambah.', 'Perhatikan tanda tiap langkah.'], plot: nlf(a, ans), check: () => { let m = 0; for (let i = 0; i < c; i++) m += b; return a + m; } }); }
      const ans = (a + b) * c; return SD.num(r, { stem: '(' + id(a) + ' + ' + P(b) + ') × ' + c + ' = ….', ans, allowNeg: true, wrong: [[a + b * c, 'Kurung didahulukan: jumlahkan ' + id(a) + ' dan ' + P(b) + ' dulu, baru dikali ' + c + '.'], [-ans, 'Tanda hasil terbalik.'], [a * c + Math.abs(b), 'Kamu mendistribusikan tetapi tanda b diabaikan.'], [ans + c, 'Hitungan meleset.']].filter((w) => w[0] !== ans), okWhy: 'Benar. ' + id(a) + ' + ' + P(b) + ' = ' + id(a + b) + '; ' + id(a + b) + ' × ' + c + ' = ' + id(ans) + '.', intuition: '**Kurung dikerjakan lebih dulu.** Hasil kurung bisa negatif, lalu dikali dengan aturan tanda.', steps: ['Yang di dalam kurung selalu dikerjakan lebih dulu.', id(a) + ' + ' + P(b) + ' = ' + id(a + b) + '.', 'Sekarang kalikan hasil kurung dengan ' + c + '.', P(a + b) + ' × ' + c + ' = ' + id(ans) + '.', 'Hasil ' + id(ans) + '.'], hints: ['Kurung dulu.', 'Lalu kali dengan tanda.'], plot: nlf(a, a + b), check: () => { let s = 0; for (let i = 0; i < c; i++) s += a + b; return s; } });
    },
    cerita(r, lv) {
      const k = r.pick(['suhu', 'selam', 'saldo']), a = r.int(-15, -3), up = r.int(4, 20), down = r.int(2, 12), ans2 = a + up - down;
      if (k === 'suhu') return SD.num(r, { stem: 'Suhu di puncak gunung pagi hari ' + id(a) + ' °C. Siang hari naik ' + up + ' °C, sore turun ' + down + ' °C. Suhu sore hari … °C.', ans: ans2, allowNeg: true, wrong: [[a - up - down, 'Kenaikan suhu seharusnya ditambah, bukan dikurangkan.'], [a + up + down, 'Penurunan suhu seharusnya dikurangi.'], [-ans2, 'Tanda hasil terbalik.'], [Math.abs(a) + up - down, 'Tanda negatif suhu awal diabaikan.']].filter((w) => w[0] !== ans2), okWhy: 'Benar. ' + id(a) + ' + ' + up + ' − ' + down + ' = ' + id(ans2) + ' °C.', intuition: 'Suhu di bawah nol ditulis negatif. **Naik = tambah, turun = kurang**; gambarlah pada termometer (garis bilangan tegak).', steps: ['Suhu naik berarti ditambah, suhu turun berarti dikurangi.', 'Suhu awal ' + id(a) + ' °C.', 'Setelah naik ' + up + ': ' + id(a) + ' + ' + up + ' = ' + id(a + up) + '.', 'Setelah turun ' + down + ': ' + id(a + up) + ' − ' + down + ' = ' + id(ans2) + '.', 'Suhu akhirnya ' + id(ans2) + ' °C.'], hints: ['Naik berarti tambah.', 'Turun berarti kurang.'], plot: nlf(a, ans2, [{ a: a + up, b: ans2, t: '−' + down }]), check: () => { let t = a; for (let i = 0; i < up; i++) t++; for (let i = 0; i < down; i++) t--; return t; } });
      if (k === 'selam') return SD.num(r, { stem: 'Penyelam berada pada kedalaman ' + id(a * 2) + ' m (permukaan laut = 0). Ia naik ' + Math.abs(a) + ' m lalu turun lagi ' + (down + 3) + ' m. Posisinya sekarang … m.', ans: a * 2 + Math.abs(a) - (down + 3), allowNeg: true, wrong: [[a * 2 - Math.abs(a) - (down + 3), 'Naik berarti mendekati permukaan: bilangannya bertambah, bukan berkurang.'], [a * 2 + Math.abs(a) + (down + 3), 'Turun berarti bilangan semakin negatif: dikurangi.'], [Math.abs(a * 2) - Math.abs(a) + (down + 3), 'Kedalaman adalah negatif; tanda diabaikan.'], [-(a * 2 + Math.abs(a) - (down + 3)), 'Tanda hasil terbalik.']].filter((w) => w[0] !== a * 2 + Math.abs(a) - (down + 3)), okWhy: 'Benar. ' + id(a * 2) + ' + ' + Math.abs(a) + ' − ' + (down + 3) + ' = ' + id(a * 2 + Math.abs(a) - (down + 3)) + ' m.', intuition: 'Kedalaman di bawah permukaan = negatif. **Naik → tambah. Turun → kurang.**', steps: ['Naik berarti ditambah, turun berarti dikurangi. Kerjakan berurutan.', 'Posisi awal ' + id(a * 2) + '.', 'Naik ' + Math.abs(a) + ': ' + id(a * 2) + ' + ' + Math.abs(a) + ' = ' + id(a * 2 + Math.abs(a)) + '.', 'Turun ' + (down + 3) + ': ' + id(a * 2 + Math.abs(a)) + ' − ' + (down + 3) + ' = ' + id(a * 2 + Math.abs(a) - (down + 3)) + '.', 'Posisi akhirnya ' + id(a * 2 + Math.abs(a) - (down + 3)) + '.'], hints: ['Naik = tambah.', 'Turun = kurang.'], plot: nlf(a * 2, a * 2 + Math.abs(a) - (down + 3)), check: () => { let d = a * 2; for (let i = 0; i < Math.abs(a); i++) d++; for (let i = 0; i < down + 3; i++) d--; return d; } });
      const sal = r.int(2, 9) * 10000, pay = r.int(3, 12) * 10000; return SD.num(r, { stem: 'Saldo Dina Rp' + id(sal) + '. Ia membayar tagihan Rp' + id(pay + sal) + ' (saldo bisa menjadi minus). Saldonya sekarang Rp ….', ans: -pay, allowNeg: true, wrong: [[pay, 'Saldo menjadi minus (utang), bukan positif.'], [sal + pay + sal, 'Penjumlahan keliru. Saldo − tagihan.'], [-(pay + sal), 'Itu besar tagihan saja; saldo awal Rp' + id(sal) + ' belum diperhitungkan.'], [-pay + sal, 'Saldo awal dihitung dua kali.']].filter((w) => w[0] !== -pay), okWhy: 'Benar. ' + id(sal) + ' − ' + id(pay + sal) + ' = ' + id(-pay) + '.', intuition: 'Saldo **negatif** berarti **utang**. Saldo baru = saldo lama − pengeluaran.', steps: ['Uang yang dimiliki dikurangi tagihan yang harus dibayar.', 'Uang ' + id(sal) + ', tagihan ' + id(pay + sal) + '.', 'Tagihan lebih besar, jadi hasilnya akan negatif.', id(sal) + ' − ' + id(pay + sal) + ' = ' + id(-pay) + '.', 'Tanda negatif artinya masih kurang (utang) sebesar ' + id(pay) + '.'], hints: ['Saldo dikurangi tagihan.', 'Hasil negatif = utang.'], plot: tb(['Hitung', 'Rp'], [['Saldo awal', id(sal)], ['Tagihan', id(pay + sal)], ['Saldo akhir', id(-pay)]], 'Saldo menjadi negatif'), check: () => sal - (pay + sal) });
    },
    urut(r, lv) {
      const vals = []; while (vals.length < 4) { const v = r.int(-12, 12); if (!vals.includes(v)) vals.push(v); } const small = r.chance(0.5), ans = small ? Math.min(...vals) : Math.max(...vals);
      return SD.num(r, { stem: 'Bilangan **' + (small ? 'terkecil' : 'terbesar') + '** di antara ' + vals.map((v) => id(v)).join(', ') + ' adalah ….', ans, allowNeg: true, wrong: vals.filter((v) => v !== ans).map((v) => [v, v + ' ' + (small ? 'lebih besar' : 'lebih kecil') + ' dari ' + ans + ' pada garis bilangan.']).concat([[small ? Math.min(...vals.map(Math.abs)) : Math.max(...vals.map(Math.abs)), 'Kamu memilih berdasarkan nilai mutlak. Pada negatif, makin jauh dari nol ke kiri justru makin kecil.']]), okWhy: 'Benar. Pada garis bilangan, ' + id(ans) + ' paling ' + (small ? 'kiri' : 'kanan') + '.', intuition: 'Pada garis bilangan **semakin ke kanan semakin besar**. Bilangan negatif selalu lebih kecil dari nol; **−9 lebih kecil dari −2** (utang 9 lebih berat dari utang 2).', steps: ['Urutan bilangan bulat mudah dilihat di garis bilangan.', 'Makin ke kanan makin besar, makin ke kiri makin kecil.', 'Untuk bilangan negatif, angka yang terlihat besar justru nilainya kecil: −9 lebih kecil dari −2.', small ? 'Cari yang posisinya paling kiri.' : 'Cari yang posisinya paling kanan.', 'Jawabannya ' + id(ans) + '.'], hints: ['Gambar garis bilangan.', 'Kanan lebih besar.'], plot: SD.nl(-14, 14, vals.map((v) => ({ v, t: id(v), c: v === ans ? 2 : 1 }))), check: () => (small ? Math.min(...vals) : Math.max(...vals)) });
    },
    pecahan(r, lv) {
      const b = r.pick([2, 3, 4, 5, 6]), d = r.pick([2, 3, 4, 5, 6, 8]), a = r.int(1, b - 1), c = r.int(1, d - 1), neg1 = r.chance(0.5), x = (neg1 ? -a : a) / b, y = (neg1 ? c : -c) / d, v = x + y; if (!valid(v) || v === 0 || (b === d && a === c)) return B.pecahan(r, lv);
      const tx = (n, dd) => (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + dd + '}';
      return SD.num(r, { stem: '$' + tx(neg1 ? -a : a, b) + '$ + $(' + tx(neg1 ? c : -c, d) + ')$ = ….', ans: v, allowNeg: true, tex: ftn,
        wrong: [[-v, 'Tanda hasil terbalik. Pecahan yang "lebih besar nilai mutlaknya" menentukan tanda.'], [Math.abs(x) + Math.abs(y), 'Kamu menjumlah nilai mutlak. Tanda berlawanan membuat keduanya saling mengurangi.'], [(neg1 ? -a : a) / b - y, 'Pecahan kedua dikurangkan; seharusnya dijumlahkan.'], [(((neg1 ? -a : a) + (neg1 ? c : -c)) / (b + d)), 'Penyebut dijumlah. Samakan penyebut dulu.']].filter((w) => valid(w[0]) && Math.abs(w[0] - v) > 1e-9),
        okWhy: 'Benar. Samakan penyebut lalu jumlahkan dengan aturan tanda: hasil ' + (v < 0 ? '-' : '') + ft(Math.abs(v)).replace(/(\d)(?=\\frac)/g, '$1 ').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2') + '.', intuition: 'Aturan bilangan bulat berlaku **sama** untuk pecahan: samakan penyebut dulu, lalu pecahan berlawanan tanda saling mengurangi, dan hasil mengikuti tanda yang lebih "kuat" (nilai mutlak lebih besar).', steps: ['Samakan penyebutnya dulu dengan KPK.', 'Ubah tiap pecahan, tanda minus ikut melekat pada pembilangnya.', 'Gabungkan pembilang: yang berlawanan tanda saling mengurangi.', 'Tanda hasil mengikuti pembilang yang angkanya lebih besar.', 'Sederhanakan, hasilnya ' + ftn(v).replace(/(\d)(?=\\frac)/g, '$1 ').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2') + '.'], hints: ['Samakan penyebut.', 'Tanda berlawanan → kurangkan.'], plot: tb(['Pecahan', 'Nilai'], [[(neg1 ? '-' : '') + a + '/' + b, id(Math.round(x * 100) / 100)], [(neg1 ? '' : '-') + c + '/' + d, id(Math.round(y * 100) / 100)], ['Jumlah', id(Math.round(v * 100) / 100)]], 'Nilai desimal untuk perbandingan'), check: () => (neg1 ? (-a * d + c * b) : (a * d - c * b)) / (b * d) });
    },
  };
  SD.topic({ id: 'sd6-bulat', cls: 6, prereq: true, title: 'Bilangan bulat negatif', blurb: 'Garis bilangan, operasi campuran bilangan bulat positif dan negatif, dan pecahan negatif',
    gen: (r, lv) => B[r.pick(lv === 1 ? ['tambah', 'urut', 'cerita'] : lv === 2 ? ['tambah', 'kali', 'urut', 'cerita', 'campur'] : ['tambah', 'kali', 'campur', 'cerita', 'pecahan'])](r, lv) });
  SD.materi('sd6-bulat', {
    intuisi: R`Bilangan **negatif** muncul untuk menyatakan sesuatu yang "di bawah nol": suhu $-5^\circ$C, utang, atau kedalaman laut. Di **garis bilangan** semakin ke kanan semakin besar, jadi $-9<-2<0<3$. **Menambah** = geser ke kanan, **mengurangi** = geser ke kiri. Mengurangi bilangan negatif berarti **menghapus utang**, sama dengan menambah: $5-(-3)=5+3=8$. Untuk perkalian dan pembagian: **tanda sama $\to$ positif, tanda beda $\to$ negatif** ($(-3)\times(-4)=12$). Semua aturan ini juga berlaku untuk pecahan negatif.`,
    konteks: R`Dipakai membaca suhu, saldo, dan ketinggian. Ini **prasyarat langsung kalkulus**: turunan negatif berarti fungsi menurun, limit dari kiri/kanan, nilai mutlak, dan hampir semua perhitungan (mis. $f'(x)=-2x$) membutuhkan aturan tanda yang mantap. Salah tanda adalah kesalahan paling sering dalam kalkulus.`,
    rumus: [
      [R`a-(-b)=a+b,\qquad a+(-b)=a-b`, R`Mengurangi bilangan negatif menjadi menambah; menambah bilangan negatif menjadi mengurangi.`],
      [R`(+)\times(+)=+,\ (-)\times(-)=+,\ (+)\times(-)=-`, R`Aturan tanda perkalian. Pembagian memakai aturan yang sama (dengan pembagi $\neq0$).`],
      [R`-a<0<a\ \text{ untuk }a>0;\quad a<b\ \Longleftrightarrow\ -a>-b`, R`Pada garis bilangan, kanan lebih besar. Kebalikan tanda membalik urutan.`],
      [R`|{-a}|=a,\qquad -(-a)=a`, R`Nilai mutlak = jarak dari nol (tak pernah negatif). Dua negatif saling menghapus.`],
      [R`\text{kurung}\to\times,\div\to+,-`, R`Urutan operasi tetap berlaku untuk bilangan bulat negatif dan pecahan negatif.`],
    ],
    contoh: [
      { judul: 'Garis bilangan (pemanasan)', soal: R`Hitung $-3+8$ dan $5-(-4)$.`,
        grafik: SD.fig(nlf(-3, 5), R`Mulai dari $-3$, geser $8$ ke kanan sampai $5$.`),
        langkah: [
          [R`-3+8`, 'Mulai di −3 pada garis bilangan.'],
          [R`-3+8=5`, 'Tambah 8 berarti geser 8 langkah ke kanan: melewati 0, berhenti di 5.'],
          [R`5-(-4)=5+4`, 'Mengurangi bilangan negatif sama dengan menambah bilangan positif (dua tanda minus menjadi plus).'],
          [R`5+4=9`, 'Hasil penjumlahan biasa.'],
          [R`9+(-4)=5`, 'Cek: kembalikan dengan menambah (−4), harus kembali ke 5.'],
        ], hasil: R`$-3+8=5$ dan $5-(-4)=9$.`, cek: () => -3 + 8 === 5 && 5 - -4 === 9 && 9 + -4 === 5 },
      { judul: 'Tanda dalam perkalian dan urutan operasi (jebakan ujian)', soal: R`Hitung $-6+(-2)\times(-5)$ dan $(-12)\div4$.`,
        grafik: SD.fig(signFig(), R`Tanda sama positif, tanda beda negatif.`),
        langkah: [
          [R`(-2)\times(-5)`, 'Kerjakan perkalian lebih dulu dari penjumlahan.'],
          [R`(-2)\times(-5)=10`, 'Dua tanda negatif (sama) menghasilkan positif.'],
          [R`-6+10=4`, 'Baru dijumlahkan: geser 10 ke kanan dari −6.'],
          [R`(-12)\div4=-3`, 'Tanda beda → hasil negatif, 12 ÷ 4 = 3.'],
          [R`(-3)\times4=-12`, 'Cek pembagian dengan perkalian balik.'],
        ], hasil: R`$-6+(-2)\times(-5)=4$ dan $(-12)\div4=-3$.`, cek: () => -6 + -2 * -5 === 4 && -12 / 4 === -3 && -3 * 4 === -12 },
    ],
    jebakan: [
      [R`$5-(-3)=2$.`, R`$-(-3)=+3$, jadi $5-(-3)=5+3=8$.`],
      [R`$-2\times-3=-6$.`, R`Negatif $\times$ negatif $=$ positif: $(-2)\times(-3)=6$.`],
      [R`$-9>-2$ karena $9>2$.`, R`Pada garis bilangan $-9$ berada di kiri $-2$, jadi $-9<-2$.`],
      [R`$-3+4\times2=2$ (kiri ke kanan).`, R`Kali dulu: $4\times2=8$; $-3+8=5$.`],
    ],
    pra: ['sd5-pecahan', 'sd4-pecahan'], lanjut: ['lim-substitusi', 'lim-faktor', 'tur-pangkat'],
  });

  // ======================================================= sd6-lingkaran
  const pi22 = { v: 22 / 7, t: '22/7' }, pi314 = { v: 3.14, t: '3,14' };
  const round = (x) => Math.round(x * 1000) / 1000;
  const C = {
    unsur(r) {
      const items = [['Garis yang menghubungkan titik pusat dengan titik pada lingkaran disebut ….', 'jari-jari', 'Jari-jari (r) dari pusat ke tepi.'], ['Tali busur terpanjang yang melalui titik pusat disebut ….', 'diameter', 'Diameter (d = 2r) melalui pusat, tali busur terpanjang.'], ['Bagian keliling lingkaran antara dua titik disebut ….', 'busur', 'Busur adalah bagian dari keliling.'], ['Daerah yang dibatasi dua jari-jari dan sebuah busur disebut ….', 'juring', 'Juring seperti irisan pizza.']];
      const [q, ok, why] = r.pick(items), all = ['jari-jari', 'diameter', 'busur', 'juring', 'tali busur'], wr = { 'jari-jari': 'Jari-jari menghubungkan pusat dengan tepi.', diameter: 'Diameter melalui pusat dan panjangnya 2r.', busur: 'Busur adalah bagian keliling lingkaran.', juring: 'Juring adalah daerah seperti irisan pizza.', 'tali busur': 'Tali busur menghubungkan dua titik di lingkaran (tidak harus lewat pusat).' };
      return SD.mc(r, { stem: q, ok: { text: ok, why: 'Benar. ' + why }, bad: all.filter((x) => x !== ok).slice(0, 4).map((x) => ({ text: x, why: wr[x] })), accept: null, intuition: 'Kenali unsur lingkaran: **pusat**, **jari-jari** (pusat → tepi), **diameter** (melalui pusat, = 2 × jari-jari), **tali busur**, **busur**, dan **juring** (irisan pizza).', steps: ['Bayangkan lingkaran dengan titik pusat di tengah.', 'Perhatikan kata kuncinya: apakah menyangkut pusat, tepi, garis, atau daerah.', why, 'Jadi jawabannya ' + ok + '.'], hints: ['Bayangkan roda sepeda dan pizza.', 'Diameter = 2 × jari-jari.'], plot: Fig.circle({ radius: true, diameter: true, labels: { r: 'jari-jari', d: 'diameter' }, caption: 'Unsur lingkaran.' }), check: () => true });
    },
    keliling(r, lv) {
      const use22 = r.chance(0.5), pi = use22 ? pi22 : pi314, rr = use22 ? r.pick([7, 14, 21, 28, 35]) : r.pick([5, 10, 15, 20, 25, 12, 8]), byD = r.chance(0.4), K = round(2 * pi.v * rr);
      return SD.num(r, { stem: 'Lingkaran dengan ' + (byD ? 'diameter ' + 2 * rr : 'jari-jari ' + rr) + ' cm. Dengan π = ' + pi.t + ', kelilingnya … cm.', ans: K, unit: 'cm',
        wrong: [[round(pi.v * rr * rr), 'Itu **luas** (πr²). Keliling = 2πr atau πd.'], [round(pi.v * rr), byD ? 'Kamu memakai π × jari-jari. Keliling = π × diameter = π × ' + 2 * rr + '.' : 'Kamu memakai π × r (setengah keliling). Keliling = 2πr.'], [round(2 * pi.v * rr * 2), 'Kelebihan dua kali. Keliling = 2πr atau πd, bukan keduanya.'], [round(pi.v * 2 * rr * rr), 'Kamu mengalikan r dua kali. Keliling hanya memakai satu kali r (2πr).']].filter((w) => Math.abs(w[0] - K) > 1e-9),
        okWhy: 'Benar. K = ' + (byD ? 'π × d = ' + pi.t + ' × ' + 2 * rr : '2 × π × r = 2 × ' + pi.t + ' × ' + rr) + ' = ' + id(K) + ' cm.', intuition: '**π (pi)** adalah perbandingan keliling terhadap diameter, selalu sama untuk semua lingkaran: **keliling ≈ 3,14 kali diameter**. Roda berdiameter 1 m menggelinding 3,14 m sekali putar.', steps: ['Keliling lingkaran selalu sekitar 3,14 kali diameternya. Angka itu disebut π.', 'Rumus: K = π × d, atau K = 2 × π × r.', byD ? 'Yang diketahui diameter ' + 2 * rr + ' cm, pakai K = π × d.' : 'Yang diketahui jari-jari ' + rr + ' cm, pakai K = 2 × π × r.', byD ? 'K = ' + pi.t + ' × ' + 2 * rr + '.' : 'K = 2 × ' + pi.t + ' × ' + rr + '.', 'Hasilnya ' + id(K) + ' cm.'], hints: ['Keliling = π × diameter.', 'Diameter = 2 × jari-jari.'], plot: Fig.circle({ r: rr, radius: true, diameter: true, unit: 'cm', caption: 'Keliling = π × diameter.' }), check: () => round(pi.v * (2 * rr)) });
    },
    luas(r, lv) {
      const use22 = r.chance(0.5), pi = use22 ? pi22 : pi314, rr = use22 ? r.pick([7, 14, 21]) : r.pick([5, 10, 4, 6, 8, 20]), L = round(pi.v * rr * rr), byD = r.chance(0.35);
      return SD.num(r, { stem: 'Lingkaran dengan ' + (byD ? 'diameter ' + 2 * rr : 'jari-jari ' + rr) + ' cm. Dengan π = ' + pi.t + ', luasnya … cm².', ans: L, unit: 'cm²',
        wrong: [[round(2 * pi.v * rr), 'Itu **keliling** (2πr). Luas = π × r × r.'], [round(pi.v * rr), 'Kamu memakai π × r saja. Luas = π × r².'], [round(pi.v * 2 * rr * 2 * rr), byD ? 'Diameter dikuadratkan, padahal rumus memakai jari-jari: r = d ÷ 2.' : 'Kelebihan: r dikalikan terlalu banyak.'], [round(pi.v * rr * rr * 2), 'Kelebihan dua kali: luas = πr² tanpa dikali 2.']].filter((w) => Math.abs(w[0] - L) > 1e-9),
        okWhy: 'Benar. L = π × r² = ' + pi.t + ' × ' + rr + ' × ' + rr + ' = ' + id(L) + ' cm².', intuition: 'Potong lingkaran menjadi banyak juring tipis lalu susun berseling: bentuknya mendekati **persegi panjang** dengan panjang ½ keliling (πr) dan lebar r. Luas = πr × r = **πr²**. Ingat: jari-jari **dikuadratkan** (dikali dirinya), bukan dikali dua.', steps: ['Rumus luas lingkaran: L = π × r × r.', byD ? 'Rumus memakai jari-jari, jadi diameter dibagi 2: ' + 2 * rr + ' ÷ 2 = ' + rr + ' cm.' : 'Jari-jarinya sudah diketahui: ' + rr + ' cm.', 'Kuadratkan jari-jari: ' + rr + ' × ' + rr + ' = ' + rr * rr + '.', 'Kalikan dengan π: ' + pi.t + ' × ' + rr * rr + '.', 'Luasnya ' + id(L) + ' cm².'], hints: ['Luas = π × r × r.', 'Pakai jari-jari, bukan diameter.'], plot: Fig.circle({ r: rr, radius: true, unit: 'cm', caption: 'Luas = π × r².' }), check: () => round(pi.v * Math.pow(rr, 2)) });
    },
    balik(r) {
      const rr = r.pick([7, 14, 21]), K = 2 * (22 / 7) * rr;
      return SD.num(r, { stem: 'Keliling sebuah lingkaran ' + K + ' cm. Dengan π = 22/7, jari-jarinya … cm.', ans: rr, unit: 'cm',
        wrong: [[K / (22 / 7), 'Itu diameter (K ÷ π). Jari-jari = diameter ÷ 2.'], [K / 2, 'Kamu hanya membagi 2; masih harus dibagi π.'], [rr * 2, 'Itu diameter, bukan jari-jari.'], [rr + 7, 'Hitungan meleset. Cek 2 × 22/7 × ' + (rr + 7) + ' ≠ ' + K + '.']].filter((w) => Math.abs(w[0] - rr) > 1e-9),
        okWhy: 'Benar. r = K ÷ (2π) = ' + K + ' ÷ (2 × 22/7) = ' + rr + ' cm.', intuition: 'Keliling = 2πr, jadi **r = keliling ÷ (2π)**. Kebalikan rumus: kalikan jadi bagi.', steps: ['Rumus keliling K = 2 × π × r, sekarang r yang dicari.', 'Balik rumusnya: r = K ÷ (2 × π).', '2 × π = 2 × 22/7 = 44/7.', 'Membagi dengan 44/7 sama dengan mengalikan dengan 7/44.', K + ' × 7/44 = ' + rr + '.', 'Jari-jarinya ' + rr + ' cm.'], hints: ['Balik rumus K = 2πr.', 'Membagi pecahan = kali kebalikannya.'], plot: Fig.circle({ r: rr, radius: true, labels: { r: 'r = ?' }, caption: 'K = ' + K + ' cm.' }), check: () => { for (let x = 1; x < 100; x++) if (Math.abs(2 * (22 / 7) * x - K) < 1e-9) return x; return -1; } });
    },
    setengah(r) {
      const rr = r.pick([7, 14, 21]), half = r.chance(0.5), L = (22 / 7) * rr * rr / 2, K = (22 / 7) * rr + 2 * rr;
      return half ? SD.num(r, { stem: 'Setengah lingkaran dengan jari-jari ' + rr + ' cm (π = 22/7). Luasnya … cm².', ans: L, unit: 'cm²', wrong: [[2 * L, 'Itu luas satu lingkaran penuh. Setengah lingkaran = ½ × πr².'], [L / 2, 'Dibagi dua kali. Cukup ½ × πr².'], [(22 / 7) * rr, 'Itu setengah keliling busur (πr), bukan luas.'], [L + rr, 'Luas tidak ditambah jari-jari.']], okWhy: 'Benar. ½ × 22/7 × ' + rr + ' × ' + rr + ' = ' + L + ' cm².', intuition: 'Setengah lingkaran = **separuh luas lingkaran**.', steps: ['Hitung luas satu lingkaran penuh dulu.', 'π × r × r = 22/7 × ' + rr + ' × ' + rr + ' = ' + (22 / 7) * rr * rr + '.', 'Setengah lingkaran berarti dibagi 2.', (22 / 7) * rr * rr + ' ÷ 2 = ' + L + '.', 'Luasnya ' + L + ' cm².'], hints: ['Hitung luas lingkaran penuh.', 'Bagi dua.'], plot: Fig.circle({ r: rr, sector: { from: 0, to: 180 }, radius: true, unit: 'cm', caption: 'Setengah lingkaran.' }), check: () => (22 * rr * rr) / 14 })
        : SD.num(r, { stem: 'Keliling setengah lingkaran dengan jari-jari ' + rr + ' cm (π = 22/7) adalah … cm. (Termasuk garis lurus diameternya.)', ans: K, unit: 'cm', wrong: [[(22 / 7) * rr, 'Itu hanya busur. Diameter ' + 2 * rr + ' cm juga bagian keliling.'], [2 * (22 / 7) * rr, 'Itu keliling lingkaran penuh.'], [(22 / 7) * rr + rr, 'Garis lurus pada tepi adalah diameter (2r), bukan jari-jari.'], [K + rr, 'Kelebihan satu jari-jari.']], okWhy: 'Benar. Busur ½ × 2πr = ' + (22 / 7) * rr + ', ditambah diameter ' + 2 * rr + ' = ' + K + ' cm.', intuition: 'Keliling bangun **gabungan** = panjang semua sisi luarnya: **busur setengah lingkaran (πr) + diameter (2r)**.', steps: ['Tepi setengah lingkaran ada dua bagian: busur lengkung dan diameter lurus.', 'Busur = setengah keliling = 22/7 × ' + rr + ' = ' + (22 / 7) * rr + '.', 'Diameter = 2 × ' + rr + ' = ' + 2 * rr + '.', 'Jangan lupa diameternya ikut dihitung.', (22 / 7) * rr + ' + ' + 2 * rr + ' = ' + K + '.', 'Kelilingnya ' + K + ' cm.'], hints: ['Ada busur dan ada garis lurus.', 'Garis lurus = diameter.'], plot: Fig.circle({ r: rr, sector: { from: 0, to: 180 }, diameter: true, unit: 'cm', caption: 'Busur + diameter.' }), check: () => (22 * rr) / 7 + 2 * rr });
    },
  };
  SD.topic({ id: 'sd6-lingkaran', cls: 6, title: 'Lingkaran', blurb: 'Unsur lingkaran, keliling dan luas lingkaran dengan π = 22/7 atau 3,14',
    gen: (r, lv) => C[r.pick(lv === 1 ? ['unsur', 'keliling', 'luas'] : lv === 2 ? ['keliling', 'luas', 'unsur', 'balik'] : ['keliling', 'luas', 'balik', 'setengah'])](r, lv) });
  SD.materi('sd6-lingkaran', {
    intuisi: R`Ukur keliling sembarang lingkaran dan bagi dengan diameternya: hasilnya selalu sama, sekitar $3{,}14$. Bilangan itu dinamai $\pi$. Jadi **keliling $=\pi\times$ diameter $=2\pi r$**. Untuk **luas**, potong lingkaran menjadi banyak juring tipis dan susun berseling: bentuknya mendekati persegi panjang dengan panjang $\pi r$ (setengah keliling) dan lebar $r$, sehingga luas $=\pi r\times r=\pi r^2$. Pakai $\pi=\frac{22}{7}$ bila jari-jari kelipatan $7$, dan $\pi=3{,}14$ untuk yang lain; **soal selalu menyebutkan nilainya**.`,
    konteks: R`Dipakai menghitung panjang tali roda, luas taman bundar, dan pizza. Lingkaran adalah dasar **trigonometri** (sudut dan radian), **bangun ruang lengkung** (tabung, kerucut, bola), dan **integral** (luas lingkaran sebagai batas jumlah juring, serta volume benda putar).`,
    rumus: [
      [R`K=\pi d=2\pi r`, R`Keliling lingkaran dengan jari-jari $r$ dan diameter $d=2r$. Satuan panjang.`],
      [R`L=\pi r^2`, R`Luas lingkaran; $r$ dikuadratkan. Satuan kuadrat. Jari-jari $=d\div2$.`],
      [R`\pi\approx\tfrac{22}{7}\ (r\text{ kelipatan }7),\qquad \pi\approx3{,}14`, R`Pecahan $\frac{22}{7}$ dan desimal $3{,}14$ hanyalah pendekatan; $\pi$ sebenarnya tak berujung.`],
      [R`r=\dfrac{K}{2\pi},\qquad r=\sqrt{\dfrac L\pi}`, R`Mencari jari-jari dari keliling atau luas (syarat $K,L>0$).`],
      [R`\text{setengah lingkaran: }L=\tfrac12\pi r^2,\ \ K=\pi r+2r`, R`Keliling bangun setengah lingkaran harus menambahkan diameternya.`],
    ],
    contoh: [
      { judul: 'Keliling dan luas (pemanasan)', soal: R`Lingkaran berjari-jari $7$ cm, $\pi=\frac{22}{7}$. Hitung keliling dan luasnya.`,
        grafik: SD.fig(Fig.circle({ r: 7, radius: true, diameter: true, unit: 'cm' }), R`Jari-jari $7$ cm, diameter $14$ cm.`),
        langkah: [
          [R`K=2\pi r`, 'Keliling = 2 × π × jari-jari.'],
          [R`K=2\times\tfrac{22}{7}\times7=44`, 'Penyebut 7 habis dengan jari-jari 7, sisa 2 × 22 = 44.'],
          [R`L=\pi r^2`, 'Luas = π × r × r.'],
          [R`L=\tfrac{22}{7}\times7\times7=154`, 'Satu 7 dicoret dengan penyebut: 22 × 7 = 154.'],
          [R`\tfrac{K}{2\pi}=\tfrac{44}{44/7}=7`, 'Cek: dari keliling kembali ke jari-jari 7.'],
        ], hasil: R`$K=44$ cm dan $L=154$ cm$^2$.`, cek: () => 2 * (22 / 7) * 7 === 44 && Math.abs((22 / 7) * 49 - 154) < 1e-9 },
      { judul: 'Memakai diameter (jebakan ujian)', soal: R`Roda berdiameter $40$ cm, $\pi=3{,}14$. Berapa luas roda, dan berapa cm jarak yang ditempuh dalam satu putaran?`,
        grafik: SD.fig(Fig.circle({ r: 20, diameter: true, radius: true, unit: 'cm' }), R`Diameter $40$ berarti jari-jari $20$.`),
        langkah: [
          [R`r=\tfrac{40}{2}=20\ \text{cm}`, 'Rumus luas memakai jari-jari, bukan diameter.'],
          [R`L=3{,}14\times20\times20`, 'Luas = π r².'],
          [R`L=3{,}14\times400=1.256\ \text{cm}^2`, '20 × 20 = 400, lalu dikali 3,14.'],
          [R`K=\pi d=3{,}14\times40`, 'Satu putaran roda menempuh sepanjang kelilingnya.'],
          [R`K=125{,}6\ \text{cm}`, '3,14 × 40 = 125,6.'],
        ], hasil: R`Luas $1.256$ cm$^2$; satu putaran $125{,}6$ cm.`, cek: () => Math.abs(3.14 * 400 - 1256) < 1e-9 && Math.abs(3.14 * 40 - 125.6) < 1e-9 },
    ],
    jebakan: [
      [R`Luas lingkaran $r=10$: $\pi\times10\times2=62{,}8$.`, R`$r$ dikuadratkan: $3{,}14\times10\times10=314$. "Kali 2" itu keliling.`],
      [R`Diameter $14$ cm, luas $=\frac{22}{7}\times14^2$.`, R`Jari-jari $=7$: $L=\frac{22}{7}\times7^2=154$. Jangan kuadratkan diameter.`],
      [R`Keliling setengah lingkaran jari-jari $7$ adalah $22$.`, R`$22$ hanya busur. Tambah diameter $14$: $22+14=36$ cm.`],
      [R`$\pi=3{,}14$ persis dan selalu dipakai.`, R`$\pi$ hanyalah pendekatan; pakai nilai yang diminta soal ($\frac{22}{7}$ atau $3{,}14$).`],
    ],
    pra: ['sd4-geometri', 'sd3-geometri'], lanjut: ['sd6-ruang'],
  });
})();

;
