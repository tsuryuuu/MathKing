/* sd_k2a.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw, nl = SD.nl, id = SD.id;
  const H = (n) => Math.floor(n / 100), T = (n) => Math.floor(n / 10) % 10, O = (n) => n % 10;
  const sq = (a, b) => (a < b ? [a, b] : [b, a]);

  // gambar hitung bersusun: kolom angka, catatan simpanan/pinjaman
  SD.colFig = (a, b, op, cap) => {
    const res = op === '+' ? a + b : a - b, L = String(Math.max(a, b, res)).length, pad = (n) => String(n).padStart(L, ' ').split(''), A = pad(a), B = pad(b), RS = pad(res), colW = 56, W = 360, xs = [], it = [];
    for (let j = 0; j < L; j++) xs.push((W - L * colW) / 2 + 22 + colW * j + colW / 2);
    const da = A.map((x) => (x === ' ' ? 0 : +x)), db = B.map((x) => (x === ' ' ? 0 : +x));
    if (op === '+') { let c = 0; for (let j = L - 1; j >= 0; j--) { const s = da[j] + db[j] + c; c = s >= 10 ? 1 : 0; if (c && j > 0) it.push({ k: 'text', x: xs[j - 1], y: 26, t: '1', c: 'txb' }); } }
    else { let bor = 0; for (let j = L - 1; j >= 0; j--) { const top = da[j] - bor; if (top < db[j]) { it.push({ k: 'text', x: xs[j], y: 18, t: '+10', c: 'txb' }); if (j > 0) it.push({ k: 'text', x: xs[j - 1], y: 38, t: '−1', c: 'txb' }); bor = 1; } else bor = 0; } }
    const row = (ds, y) => ds.forEach((d, j) => { if (d !== ' ') it.push({ k: 'text', x: xs[j], y, t: d, c: 'tx' }); });
    row(A, 72); row(B, 100); row(RS, 142);
    it.push({ k: 'text', x: xs[0] - colW * 0.75, y: 100, t: op === '+' ? '+' : '−', c: 'txb' }, { k: 'line', x1: xs[0] - colW * 0.45, y1: 112, x2: xs[L - 1] + colW * 0.45, y2: 112, c: 'k0' });
    return Fig.scene(W, 158, it, { alt: 'Hitung bersusun ' + a + (op === '+' ? ' ditambah ' : ' dikurangi ') + b + ' sama dengan ' + res, caption: cap });
  };

  // ======================================================= sd2-cacah
  const C = {
    nilai(r, lv) {
      let n; do { n = r.int(121, 987); } while (H(n) === T(n) || T(n) === O(n) || H(n) === O(n) || T(n) === 0 || O(n) === 0); const pos = r.pick(['ratusan', 'puluhan', 'satuan']), d = pos === 'ratusan' ? H(n) : pos === 'puluhan' ? T(n) : O(n), v = pos === 'ratusan' ? d * 100 : pos === 'puluhan' ? d * 10 : d;
      return SD.num(r, { stem: 'Pada bilangan ' + n + ', angka ' + d + ' bernilai ….', ans: v,
        wrong: [[d, 'Itu hanya angkanya. Nilainya tergantung tempat: angka ' + d + ' ada di tempat ' + pos + '.'], [pos === 'ratusan' ? d * 10 : d * 100, 'Tempatnya tertukar dengan ' + (pos === 'ratusan' ? 'puluhan' : 'ratusan') + '. Angka ' + d + ' ada di tempat ' + pos + '.'], [n, 'Itu seluruh bilangannya. Yang ditanya nilai satu angka saja.'], [pos === 'satuan' ? d * 10 : d, 'Angka ' + d + ' berada di tempat ' + pos + ', jadi nilainya dihitung sesuai tempat itu.'], [d * 1000, 'Terlalu besar. Bilangan ini hanya sampai ratusan.']],
        okWhy: 'Benar. Angka ' + d + ' di tempat ' + pos + ': ' + (pos === 'satuan' ? d + ' × 1' : d + ' × ' + (pos === 'ratusan' ? 100 : 10)) + ' = ' + v + '.',
        intuition: 'Tiap tempat bernilai 10 kali tempat di sebelah kanannya: satuan 1, puluhan 10, **ratusan 100**. Seperti uang: selembar seratus ribu jauh lebih besar dari selembar sepuluh ribu walau sama-sama "selembar".',
        steps: ['Bilangan tiga angka terdiri dari ratusan, puluhan, dan satuan.', 'Uraikan: ' + n + ' = ' + H(n) * 100 + ' + ' + T(n) * 10 + ' + ' + O(n) + '.', 'Cari letak angka ' + d + ': ada di tempat ' + pos + '.', 'Nilai tempatnya dikalikan dengan angkanya.', 'Jadi nilai angka ' + d + ' adalah ' + v + '.'], hints: ['Tempatnya ratusan, puluhan, atau satuan?', 'Ratusan dikali 100, puluhan dikali 10.'], plot: SD.pv(n),
        check: () => { const parts = String(n).split('').map((x, i, a) => x * Math.pow(10, a.length - 1 - i)); return parts[pos === 'ratusan' ? 0 : pos === 'puluhan' ? 1 : 2]; } });
    },
    susun(r, lv) {
      const h = r.int(2, 8), t = lv === 1 ? r.int(1, 9) : r.int(10, 19), o = lv === 1 ? r.int(0, 9) : r.int(0, 14), n = h * 100 + t * 10 + o, wh = lv === 1 ? '' : '';
      if (n >= 1000) return C.susun(r, lv); void wh;
      return SD.num(r, { stem: 'Bilangan yang tersusun dari ' + h + ' ratusan, ' + t + ' puluhan, dan ' + o + ' satuan adalah ….', ans: n,
        wrong: [[h * 100 + t + o, 'Puluhan ' + t + ' dihitung sebagai ' + t + ' saja. Padahal ' + t + ' puluhan = ' + t * 10 + '.'], [h + t + o, 'Itu menjumlah angkanya. Setiap tempat punya nilai: ratusan × 100, puluhan × 10.'], [h * 10 + t * 100 + o, 'Ratusan dan puluhan tertukar nilainya.'], [h * 100 + t * 10 + (o > 9 ? o - 10 : o + 10), 'Ada pertukaran satuan dan puluhan yang keliru. Tambahkan tiap tempat sesuai nilainya.']],
        okWhy: 'Benar. ' + h * 100 + ' + ' + t * 10 + ' + ' + o + ' = ' + n + '.',
        intuition: 'Bayangkan uang: ' + h + ' lembar seratusan, ' + t + ' lembar sepuluhan, dan ' + o + ' koin satuan. Hitung nilai tiap kelompok, lalu **jumlahkan**. ' + (t > 9 || o > 9 ? 'Kalau ada tempat yang isinya 10 atau lebih, tukar dulu ke tempat di kirinya.' : ''),
        steps: ['Ubah tiap tempat menjadi nilainya dulu.', h + ' ratusan = ' + h + ' × 100 = ' + h * 100 + '.', t + ' puluhan = ' + t + ' × 10 = ' + t * 10 + '.', o + ' satuan = ' + o + '.', 'Jumlahkan semuanya: ' + h * 100 + ' + ' + t * 10 + ' + ' + o + ' = ' + n + '.'], hints: ['Ubah tiap tempat menjadi nilainya.', 'Lalu jumlahkan semuanya.'], plot: SD.pv(n), check: () => { let tot = 0; for (let i = 0; i < h; i++) tot += 100; for (let i = 0; i < t; i++) tot += 10; return tot + o; } });
    },
    terbesar(r, lv) {
      const set = new Set(); while (set.size < 3) set.add(r.int(101, 989)); const arr = [...set].sort((x, y) => x - y), big = r.chance(0.5), ans = big ? arr[2] : arr[0], sh = r.shuffle(arr);
      return SD.num(r, { stem: 'Bilangan **' + (big ? 'terbesar' : 'terkecil') + '** di antara ' + sh.join(', ') + ' adalah ….', ans,
        wrong: [[big ? arr[0] : arr[2], 'Itu bilangan yang ' + (big ? 'terkecil' : 'terbesar') + ', kebalikan dari yang ditanya.'], [arr[1], 'Itu bilangan yang di tengah.'], [Number(String(ans).split('').reverse().join('')) === ans ? ans + 11 : Number(String(ans).split('').reverse().join('')), 'Angka-angkanya terbalik urutannya. Perhatikan tempat tiap angka.']],
        okWhy: 'Benar. Urutan dari kecil ke besar: ' + arr.join(' < ') + '.',
        intuition: 'Bandingkan dari tempat paling kiri. **Ratusan** paling menentukan: ratusan lebih banyak berarti bilangan lebih besar. Kalau ratusan sama, lihat puluhan; kalau puluhan sama, baru satuan.',
        steps: ['Bandingkan mulai dari tempat terbesar, yaitu ratusan.', 'Angka ratusan tiap bilangan: ' + sh.map(H).join(', ') + '.', 'Kalau ratusannya sama, lanjutkan bandingkan puluhan, lalu satuan.', 'Hasil urutan dari kecil ke besar: ' + arr.join(' < ') + '.', 'Jadi yang ' + (big ? 'terbesar' : 'terkecil') + ' adalah ' + ans + '.'], hints: ['Bandingkan angka ratusannya dulu.', 'Kalau ratusan sama, lihat puluhan.'],
        plot: nl(Math.floor(arr[0] / 100) * 100, Math.ceil(arr[2] / 100) * 100, arr.map((v) => ({ v, t: String(v), c: v === ans ? 2 : 1 }))), check: () => (big ? Math.max(...arr) : Math.min(...arr)) });
    },
    loncat(r, lv) {
      const k = lv === 1 ? r.pick([10, 100]) : r.pick([20, 25, 50, 100, 5, 10]), down = lv === 3 && r.chance(0.5), s0 = down ? r.int(400, 950) : r.int(5, 200), sg = down ? -1 : 1, t = [0, 1, 2, 3, 4].map((i) => s0 + sg * k * i);
      if (t.some((x) => x < 0 || x > 1000)) return C.loncat(r, lv);
      return SD.num(r, { stem: 'Lanjutkan pola: ' + t.slice(0, 4).join(', ') + ', ….', ans: t[4],
        wrong: [[t[3] + sg * (k + (k >= 50 ? 10 : 1)), 'Loncatanmu kelebihan. Selisih tiap bilangan pada pola ini tepat ' + k + '.'], [t[3] + sg * (k - (k >= 50 ? 10 : 1) > 0 ? k - (k >= 50 ? 10 : 1) : 1), 'Loncatanmu kekurangan. Selisih tiap bilangan tepat ' + k + '.'], [t[3] - sg * k, 'Arahnya terbalik. Pola ini ' + (down ? 'menurun' : 'naik') + '.'], [t[3] + sg * (k === 100 ? 10 : k * 10), 'Loncatanmu terlalu besar (satu tempat salah). Cek selisih dua bilangan pertama: ' + k + '.']],
        okWhy: 'Benar. ' + t[3] + (down ? ' − ' : ' + ') + k + ' = ' + t[4] + '.',
        intuition: 'Pola loncat itu seperti menaiki tangga dengan langkah sama. Cari **selisih** dua bilangan berurutan, lalu pakai selisih itu lagi.',
        steps: ['Cari besar loncatan antar bilangan.', 'Selisih ' + t[1] + ' dan ' + t[0] + ' adalah ' + k + '.', 'Selisih ' + t[2] + ' dan ' + t[1] + ' juga ' + k + ', jadi loncatannya tetap.', 'Arah polanya ' + (down ? 'mengecil, jadi dikurangi ' : 'membesar, jadi ditambah ') + k + '.', t[3] + (down ? ' − ' : ' + ') + k + ' = ' + t[4] + '.'], hints: ['Hitung selisih dua bilangan pertama.', 'Pakai selisih yang sama lagi.'],
        plot: nl(Math.min(t[0], t[4]), Math.max(t[0], t[4]), t.map((v, i) => ({ v, t: String(v), c: i === 4 ? 2 : 1 })), t.slice(0, 4).map((v, i) => ({ a: v, b: t[i + 1], t: (down ? '−' : '+') + k }))), check: () => { const d = t[1] - t[0]; return t[3] + d; } });
    },
    banding(r, lv) {
      let a, b; do { a = r.int(101, 989); b = a + r.pick([-1, 1]) * r.pick([1, 9, 10, 11, 90, 100, 99, 101]); } while (b < 100 || b > 999 || a === b);
      const s = a > b ? '>' : '<';
      return SD.mc(r, { stem: 'Tanda yang tepat untuk mengisi ' + a + ' … ' + b + ' adalah ….', ok: { text: s, why: 'Benar. ' + (H(a) !== H(b) ? 'Ratusannya ' + H(a) + ' dan ' + H(b) + ' berbeda.' : T(a) !== T(b) ? 'Ratusan sama, puluhannya ' + T(a) + ' dan ' + T(b) + ' berbeda.' : 'Ratusan dan puluhan sama, satuannya ' + O(a) + ' dan ' + O(b) + '.') + ' Jadi ' + a + ' ' + s + ' ' + b + '.' },
        bad: [{ text: s === '>' ? '<' : '>', why: 'Tandanya terbalik. Mulut tanda < dan > selalu menghadap bilangan yang lebih besar.' }, { text: '=', why: 'Dua bilangan ini berbeda, jadi tidak mungkin sama dengan.' }, { text: '+', why: 'Itu tanda tambah, bukan tanda pembanding.' }],
        accept: null, intuition: 'Tanda < dan > itu seperti mulut buaya yang **selalu menghadap ke bilangan yang lebih besar**. Bandingkan dari ratusan, lalu puluhan, lalu satuan.',
        steps: ['Tanda > berarti lebih besar, tanda < lebih kecil, = sama besar.', 'Bandingkan ratusan dulu: ' + H(a) + ' dan ' + H(b) + '.', 'Puluhan: ' + T(a) + ' dan ' + T(b) + '. Satuan: ' + O(a) + ' dan ' + O(b) + '. Dipakai hanya bila tempat sebelumnya sama.', 'Ujung tanda yang runcing selalu menunjuk ke bilangan yang lebih kecil.', 'Jadi ' + a + ' ' + s + ' ' + b + '.'], hints: ['Mulai dari angka ratusan.', 'Mulut tanda menghadap bilangan yang lebih besar.'], plot: nl(Math.floor(Math.min(a, b) / 100) * 100, Math.ceil(Math.max(a, b) / 100) * 100, [{ v: a, t: String(a) }, { v: b, t: String(b), c: 2 }]), check: () => (a > b ? '>' : '<') === s });
    },
    plus100(r, lv) {
      const n = r.int(120, 850), up = r.chance(0.5), k = r.pick([10, 100]), ans = up ? n + k : n - k;
      return SD.num(r, { stem: k + ' ' + (up ? 'lebih banyak' : 'lebih sedikit') + ' dari ' + n + ' adalah ….', ans,
        wrong: [[up ? n + (k === 10 ? 100 : 10) : n - (k === 10 ? 100 : 10), 'Yang berubah tempat yang salah. Untuk ' + k + ', ' + (k === 10 ? 'puluhan' : 'ratusan') + ' yang berubah satu.'], [up ? n - k : n + k, 'Arahnya terbalik.'], [up ? n + 1 : n - 1, 'Perubahannya hanya satu. Yang diminta ' + k + '.'], [up ? n + 2 * k : n - 2 * k, 'Perubahannya dua kali terlalu besar.']],
        okWhy: 'Benar. ' + n + (up ? ' + ' : ' − ') + k + ' = ' + ans + '.', intuition: 'Menambah atau mengurangi 10 hanya mengubah angka **puluhan** satu tingkat; menambah atau mengurangi 100 hanya mengubah angka **ratusan**. Angka lain tetap.',
        steps: ['Menambah atau mengurangi ' + k + ' hanya mengubah angka ' + (k === 10 ? 'puluhan' : 'ratusan') + '.', 'Pecah ' + n + ': ' + H(n) + ' ratusan, ' + T(n) + ' puluhan, ' + O(n) + ' satuan.', (k === 10 ? 'Puluhan' : 'Ratusan') + (up ? ' ditambah 1.' : ' dikurangi 1.'), 'Tempat yang lain tetap.', 'Susun lagi menjadi ' + ans + '.'], hints: ['Tempat mana yang berubah?', 'Angka di tempat lain tetap.'], plot: SD.pv(ans),
        check: () => { const d = String(n).split('').map(Number); const idx = k === 10 ? 1 : 0; d[idx] += up ? 1 : -1; return +d.join(''); } });
    },
  };
  SD.topic({ id: 'sd2-cacah', cls: 2, title: 'Bilangan cacah sampai 1.000', blurb: 'Nilai tempat ratusan, pola bilangan loncat, dan membandingkan bilangan sampai 1.000',
    gen: (r, lv) => C[r.pick(lv === 1 ? ['nilai', 'susun', 'banding', 'loncat'] : lv === 2 ? ['nilai', 'terbesar', 'loncat', 'plus100', 'banding'] : ['susun', 'terbesar', 'loncat', 'plus100'])](r, lv) });
  SD.materi('sd2-cacah', {
    intuisi: R`Di Kelas 1 kita sampai $100$. Sekarang ada tempat baru di kiri puluhan: **ratusan**. Sepuluh puluhan ditukar menjadi satu ratusan, seperti sepuluh lembar sepuluh ribuan ditukar selembar seratus ribuan. Tiap tempat bernilai **10 kali** tempat di kanannya: satuan $1$, puluhan $10$, ratusan $100$. Jadi $246$ artinya $2$ ratusan, $4$ puluhan, dan $6$ satuan: $200+40+6$. Untuk membandingkan, mulai dari tempat paling kiri (ratusan), karena itu yang paling menentukan.`,
    konteks: R`Dipakai membaca harga (Rp 750), nomor halaman, dan jarak. Nilai tempat ratusan adalah dasar bilangan ribuan di Kelas 3, pembulatan di Kelas 4, dan desimal di Kelas 5. Pola loncat adalah awal barisan aritmetika di SMP.`,
    rumus: [
      [R`\overline{abc}=a\times100+b\times10+c\times1`, R`Bilangan tiga angka: $a$ ratusan, $b$ puluhan, $c$ satuan, dengan $a\neq0$ dan $b,c$ dari $0$ sampai $9$. Contoh: $407=400+0+7$ (angka $0$ memegang tempat puluhan).`],
      [R`10\ \text{satuan}=1\ \text{puluhan},\quad 10\ \text{puluhan}=1\ \text{ratusan},\quad 10\ \text{ratusan}=1.000`, R`Aturan penukaran antar tempat. Itu sebabnya satu tempat hanya boleh berisi $0$ sampai $9$ ketika ditulis.`],
      [R`n\ \to\ n+100\ (\text{ratusan}+1),\qquad n\ \to\ n+10\ (\text{puluhan}+1)`, R`Menambah $100$ hanya menaikkan angka ratusan satu tingkat, menambah $10$ hanya menaikkan angka puluhan.`],
      [R`n,\ n+k,\ n+2k,\ n+3k,\ \dots`, R`Pola loncat dengan loncatan tetap $k$ (misal $5,10,20,25,50,100$). Untuk pola turun gunakan $-k$.`],
      [R`a>b\ (\text{lebih besar}),\quad a<b\ (\text{lebih kecil}),\quad a=b`, R`Bandingkan ratusan dulu; jika sama, puluhan; jika sama, satuan. Mulut tanda selalu menghadap bilangan yang lebih besar.`],
    ],
    contoh: [
      { judul: 'Nilai tempat (pemanasan)', soal: R`Tuliskan $408$ sebagai penjumlahan nilai tempat, lalu tentukan nilai angka $4$ dan angka $0$.`,
        grafik: SD.fig(SD.pv(408), R`$408$: 4 kotak ratusan, 0 puluhan, 8 titik satuan.`),
        langkah: [
          [R`408`, 'Tiga angka: 4 di ratusan, 0 di puluhan, 8 di satuan.'],
          [R`4\times100=400`, 'Angka 4 di tempat ratusan, jadi bernilai 400.'],
          [R`0\times10=0`, 'Angka 0 di tempat puluhan bernilai 0. Angka 0 penting: ia menjaga agar 4 tetap di tempat ratusan.'],
          [R`8\times1=8`, 'Angka 8 di satuan bernilai 8.'],
          [R`408=400+0+8`, 'Gabungkan ketiga nilai.'],
        ], hasil: R`$408=400+0+8$; angka $4$ bernilai $400$ dan angka $0$ bernilai $0$.`, cek: () => 4 * 100 + 0 * 10 + 8 === 408 },
      { judul: 'Pola loncat dan membandingkan (jebakan ujian)', soal: R`Pola: $150,\ 200,\ 250,\ 300,\ \dots$ Bilangan berikutnya berapa? Lalu mana yang lebih besar, $499$ atau $501$?`,
        grafik: SD.fig(nl(150, 350, [{ v: 150, t: '150' }, { v: 350, t: '350', c: 2 }], [{ a: 150, b: 200, t: '+50' }, { a: 200, b: 250, t: '+50' }, { a: 250, b: 300, t: '+50' }, { a: 300, b: 350, t: '+50' }]), R`Tiap loncatan $50$.`),
        langkah: [
          [R`200-150=50`, 'Cari selisih dua bilangan berurutan: loncatannya 50.'],
          [R`250-200=50,\quad 300-250=50`, 'Cek selisih lain; sama semua, jadi polanya tetap +50.'],
          [R`300+50=350`, 'Bilangan berikutnya ditambah 50.'],
          [R`499\ \text{dan}\ 501`, 'Bandingkan dari ratusan: 4 ratusan lawan 5 ratusan.'],
          [R`5>4\ \Rightarrow\ 501>499`, 'Ratusan 5 lebih banyak dari 4, jadi 501 lebih besar, walau satuan 9 lebih besar dari 1.'],
        ], hasil: R`Berikutnya $350$, dan $501>499$.`, cek: () => 300 + 50 === 350 && 501 > 499 },
    ],
    jebakan: [
      [R`Angka $7$ pada $374$ bernilai $7$.`, R`Angka $7$ ada di tempat puluhan: $7\times10=70$. Maka $374=300+70+4$.`],
      [R`$300+5=35$ (menulis tanpa angka nol di puluhan).`, R`Puluhan kosong ditulis $0$: $300+5=305$. Angka $0$ menjaga tempat ratusan tetap benar.`],
      [R`$289<301$ benar, tetapi $289>301$ karena satuan $9>1$.`, R`Mulai dari ratusan: $2<3$ ratusan, jadi $289<301$. Satuan hanya dilihat bila ratusan dan puluhan sama.`],
      [R`Setelah $199$ adalah $1910$.`, R`Satuan sudah penuh: $199+1=200$ (satuan 0, puluhan 0, ratusan naik satu).`],
    ],
    pra: ['sd1-cacah'], lanjut: ['sd2-bersusun', 'sd3-hitung'],
  });

  // ======================================================= sd2-bersusun
  const sol = (a, b, op) => ({ a, b, op, res: op === '+' ? a + b : a - b });
  const B = {
    tambah(r, lv) {
      let a, b; const need = lv === 1 ? 'satu' : lv === 2 ? 'satu' : 'dua';
      do { a = lv === 1 ? r.int(15, 69) : r.int(110, 889); b = lv === 1 ? r.int(15, 69) : r.int(110, 889); } while (a + b > 999 || (lv === 1 && !(O(a) + O(b) >= 10 && T(a) + T(b) + 1 <= 9)) || (lv === 2 && !((O(a) + O(b) >= 10) !== (T(a) + T(b) + (O(a) + O(b) >= 10 ? 1 : 0) >= 10))) || (lv === 3 && !(O(a) + O(b) >= 10 && T(a) + T(b) + 1 >= 10))); void need;
      const n = a + b, c1 = O(a) + O(b) >= 10 ? 1 : 0, c2 = T(a) + T(b) + c1 >= 10 ? 1 : 0;
      return SD.num(r, { stem: a + ' + ' + b + ' = ….', ans: n,
        wrong: [[n - (c1 ? 10 : 100) + (c1 ? 0 : 0), c1 ? 'Kamu lupa **menyimpan** 1 dari satuan ke puluhan. Satuan ' + O(a) + ' + ' + O(b) + ' = ' + (O(a) + O(b)) + ', tulis ' + O(a + b) + ' simpan 1.' : 'Kamu lupa menyimpan 1 dari puluhan ke ratusan.'], [n + 10, 'Kamu menyimpan dua kali di puluhan atau salah menjumlah satuan.'], [(Number(String(a + b).split('').reverse().join('')) === n ? n + 11 : Number(String(a + b).split('').reverse().join(''))), 'Angkanya terbalik. Susun rapi per tempat: satuan di bawah satuan.'], [Math.abs(a - b), 'Kamu mengurangi. Tandanya tambah, jadi dijumlahkan.']],
        okWhy: 'Benar. Satuan ' + O(a) + ' + ' + O(b) + ' = ' + (O(a) + O(b)) + (c1 ? ' (tulis ' + O(n) + ', simpan 1)' : '') + '. Puluhan ' + T(a) + ' + ' + T(b) + (c1 ? ' + 1' : '') + ' = ' + (T(a) + T(b) + c1) + (c2 ? ' (tulis ' + T(n) + ', simpan 1)' : '') + '. Hasil ' + n + '.',
        intuition: 'Hitung bersusun itu **menukar**: kalau satuan berisi 10 atau lebih, sepuluh satuan ditukar dengan **satu puluhan** yang "disimpan" ke tempat di kirinya. Kerjakan dari **satuan** dulu, lalu puluhan, lalu ratusan.',
        steps: ['Tulis berurutan: satuan di bawah satuan, puluhan di bawah puluhan, ratusan di bawah ratusan.', 'Mulai dari kanan, karena simpanan berjalan ke kiri.', 'Satuan: ' + O(a) + ' + ' + O(b) + ' = ' + (O(a) + O(b)) + '.', c1 ? 'Hasilnya 10 atau lebih: tulis ' + O(n) + ', lalu simpan 1 puluhan.' : 'Kurang dari 10, langsung ditulis.', 'Puluhan: ' + T(a) + ' + ' + T(b) + (c1 ? ' + 1' : '') + ' = ' + (T(a) + T(b) + c1) + '.', c2 ? 'Tulis ' + T(n) + ', lalu simpan 1 ratusan.' : 'Langsung ditulis, tidak ada simpanan.', 'Ratusan: ' + H(a) + ' + ' + H(b) + (c2 ? ' + 1' : '') + ' = ' + (H(a) + H(b) + c2) + '.', 'Baca dari kiri ke kanan: ' + n + '.'], hints: ['Mulai dari tempat satuan.', 'Jika jumlahnya 10 atau lebih, tulis satuannya dan simpan 1.'],
        plot: SD.colFig(a, b, '+'), check: () => { const s = String(a).split('').reverse().map(Number), t = String(b).split('').reverse().map(Number); let carry = 0, out = []; for (let i = 0; i < Math.max(s.length, t.length); i++) { const v = (s[i] || 0) + (t[i] || 0) + carry; out.push(v % 10); carry = v >= 10 ? 1 : 0; } if (carry) out.push(carry); return +out.reverse().join(''); } });
    },
    kurang(r, lv) {
      let a, b; do { a = lv === 1 ? r.int(31, 95) : r.int(210, 990); b = lv === 1 ? r.int(12, a - 1) : r.int(101, a - 1); } while (b >= a || (lv === 1 && !(O(a) < O(b) && T(a) > T(b))) || (lv === 2 && !((O(a) < O(b)) !== (T(a) - (O(a) < O(b) ? 1 : 0) < T(b)))) || (lv === 3 && !(O(a) < O(b) && T(a) - 1 < T(b))));
      const n = a - b;
      return SD.num(r, { stem: a + ' − ' + b + ' = ….', ans: n,
        wrong: [[(H(a) - H(b)) * 100 + (O(a) < O(b) ? 0 : 0) + Math.abs(T(a) - T(b)) * 10 + Math.abs(O(a) - O(b)), 'Kamu mengurangi bilangan kecil dari yang besar di tiap tempat (tanpa meminjam). Kalau atasnya lebih kecil, **pinjam** dari tempat di kirinya.'], [n + 10, 'Kamu meminjam tetapi lupa mengurangi 1 dari tempat yang meminjamkan.'], [n - 10, 'Pinjaman kelebihan: satu puluhan = 10 satuan, dan tempat yang dipinjami berkurang 1.'], [a + b, 'Kamu menambah. Tandanya kurang.']],
        okWhy: 'Benar. ' + a + ' − ' + b + ' = ' + n + '. Cek dengan tambah: ' + n + ' + ' + b + ' = ' + a + '.',
        intuition: 'Kalau angka di atas lebih kecil dari angka di bawahnya, **pinjam** satu dari tempat di kirinya. Satu puluhan yang dipinjam sama dengan **10 satuan**, jadi tempat yang meminjamkan berkurang 1. Selalu cek dengan menambah balik.',
        steps: ['Susun ke bawah, lalu kurangkan mulai dari satuan.', O(a) < O(b) ? 'Satuan ' + O(a) + ' tidak cukup dikurangi ' + O(b) + '.' : 'Satuan ' + O(a) + ' cukup dikurangi ' + O(b) + '.', O(a) < O(b) ? 'Pinjam 1 puluhan (10 satuan): ' + (O(a) + 10) + ' − ' + O(b) + ' = ' + (O(a) + 10 - O(b)) + '.' : 'Satuan: ' + O(a) + ' − ' + O(b) + ' = ' + (O(a) - O(b)) + '.', O(a) < O(b) ? 'Ingat, puluhan bilangan atas sudah berkurang 1.' : 'Puluhan bilangan atas masih utuh.', 'Lanjutkan ke puluhan lalu ratusan dengan cara yang sama. Hasilnya ' + n + '.', 'Cek dengan menambah: ' + n + ' + ' + b + ' = ' + a + '.'], hints: ['Kalau angka atas lebih kecil, pinjam dari kiri.', 'Cek hasil dengan penjumlahan.'],
        plot: SD.colFig(a, b, '-'), verifyNote: 'Dicek dengan penjumlahan balik dan dengan algoritma meminjam per tempat.', check: () => { const s = String(a).split('').reverse().map(Number), t = String(b).split('').reverse().map(Number); let bor = 0, out = []; for (let i = 0; i < s.length; i++) { let v = s[i] - bor - (t[i] || 0); if (v < 0) { v += 10; bor = 1; } else bor = 0; out.push(v); } const val = +out.reverse().join(''); return val === n && val + b === a ? n : -1; } });
    },
    nol(r) { // meminjam melewati nol
      const h = r.int(3, 9), b = r.int(110, h * 100 - 21), a = h * 100, n = a - b;
      return SD.num(r, { stem: a + ' − ' + b + ' = ….', ans: n,
        wrong: [[n + 10, 'Kamu meminjam dari puluhan yang isinya 0. Pinjam dulu dari ratusan, lalu jadikan puluhan 9.'], [n + 100, 'Ratusan lupa berkurang 1 setelah dipinjam.'], [a + b, 'Kamu menambah. Tandanya kurang.'], [Math.abs(a - b) + 11 === n ? n - 11 : n - 11, 'Satuan dan puluhan kurang tepat saat meminjam melewati angka nol.']],
        okWhy: 'Benar. ' + a + ' − ' + b + ' = ' + n + '. Cek: ' + n + ' + ' + b + ' = ' + a + '.',
        intuition: 'Bilangan seperti ' + a + ' punya puluhan dan satuan **kosong (0)**, jadi tidak bisa meminjamkan. Pinjam dari **ratusan**: 1 ratusan menjadi 10 puluhan, lalu satu puluhan jadi 10 satuan. Hasil akhirnya puluhan 9 dan satuan 10.',
        steps: ['Bilangan atas punya 0 di puluhan dan satuan, jadi harus meminjam dari ratusan.', 'Satu ratusan dipinjam: ratusan ' + h + ' menjadi ' + (h - 1) + '.', 'Satu ratusan itu sama dengan 10 puluhan.', 'Dari 10 puluhan itu, pinjamkan 1 ke satuan: puluhan tinggal 9, satuan menjadi 10.', 'Sekarang kurangkan tiap tempat, hasilnya ' + n + '.', 'Cek dengan menambah: ' + n + ' + ' + b + ' = ' + a + '.'], hints: ['Puluhan 0 tidak bisa meminjamkan; pinjam dari ratusan.', 'Ratusan turun 1, puluhan menjadi 9, satuan menjadi 10.'], plot: SD.colFig(a, b, '-'), check: () => { let x = a; return x - b; } });
    },
    cerita(r, lv) {
      const [p, q] = SD.pickNames(r, 2), th = r.pick(['kelereng', 'stiker', 'butir telur', 'buku', 'kantong beras']), add = r.chance(0.5); let a, b;
      do { a = r.int(130, 640); b = r.int(120, 350); } while (add ? a + b > 999 || O(a) + O(b) < 10 : a - b < 20 || O(a) >= O(b));
      return add ? SD.num(r, { stem: SD.cap(p) + ' punya ' + a + ' ' + th + ', ' + q + ' punya ' + b + ' ' + th + '. Jika digabung, jumlahnya ada … ' + th + '.', ans: a + b,
        wrong: [[a - b, 'Kamu mengurangi. Digabung berarti dijumlahkan.'], [a + b - 10, 'Lupa menyimpan 1 dari satuan ke puluhan.'], [a + b + 10, 'Penyimpanan terhitung dua kali.'], [a + b + 100, 'Ratusan kelebihan satu karena menyimpan yang tidak perlu.']],
        okWhy: 'Benar. ' + a + ' + ' + b + ' = ' + (a + b) + '.', intuition: 'Kata **digabung**, **seluruhnya**, atau **jumlah** menandakan penjumlahan. Susun bersusun dan jangan lupa menyimpan.',
        steps: ['Kata "digabung" atau "seluruhnya" berarti ditambah.', 'Kalimat matematikanya: ' + a + ' + ' + b + '.', 'Susun ke bawah dan jumlahkan dari satuan.', 'Bila satu tempat mencapai 10 atau lebih, simpan 1 ke tempat di kirinya.', a + ' + ' + b + ' = ' + (a + b) + '.'], hints: ['Apakah ini tambah atau kurang?', 'Jangan lupa menyimpan.'], plot: SD.colFig(a, b, '+'), check: () => b + a })
        : SD.num(r, { stem: 'Toko ' + p + ' punya ' + a + ' ' + th + '. Hari ini terjual ' + b + ' ' + th + '. Sisanya … ' + th + '.', ans: a - b,
          wrong: [[a + b, 'Kamu menambah. Terjual berarti berkurang.'], [(H(a) - H(b)) * 100 + Math.abs(T(a) - T(b)) * 10 + Math.abs(O(a) - O(b)), 'Kamu tidak meminjam saat angka atas lebih kecil.'], [a - b + 10, 'Setelah meminjam, tempat yang meminjamkan harus dikurangi 1.'], [a - b - 10, 'Pinjaman terhitung berlebihan.']],
          okWhy: 'Benar. ' + a + ' − ' + b + ' = ' + (a - b) + '.', intuition: 'Kata **terjual**, **hilang**, **sisa** menandakan pengurangan. Kalau satuan atas lebih kecil, pinjam puluhan dari kiri.',
          steps: ['Barang yang terjual pergi, jadi jumlahnya dikurangi.', 'Kalimat matematikanya: ' + a + ' − ' + b + '.', 'Susun ke bawah, kurangkan dari satuan, pinjam bila angka atas lebih kecil.', a + ' − ' + b + ' = ' + (a - b) + '.', 'Cek: ' + (a - b) + ' + ' + b + ' = ' + a + '.'], hints: ['Apakah ini tambah atau kurang?', 'Pinjam dari tempat di kiri bila perlu.'], plot: SD.colFig(a, b, '-'), check: () => { for (let x = 0; x <= 999; x++) if (x + b === a) return x; return -1; } });
    },
  };
  SD.topic({ id: 'sd2-bersusun', cls: 2, title: 'Penjumlahan dan pengurangan bersusun', blurb: 'Menjumlah dan mengurang bilangan sampai 999 dengan teknik menyimpan dan meminjam',
    gen: (r, lv) => B[r.pick(lv === 1 ? ['tambah', 'kurang', 'cerita'] : lv === 2 ? ['tambah', 'kurang', 'cerita', 'nol'] : ['tambah', 'kurang', 'nol', 'cerita'])](r, lv) });
  SD.materi('sd2-bersusun', {
    intuisi: R`Bilangan besar dihitung dengan **menyusunnya ke bawah** supaya satuan sejajar satuan, puluhan sejajar puluhan, ratusan sejajar ratusan. Kita mulai dari **satuan**. Pada penjumlahan, kalau satu tempat berisi $10$ atau lebih, sepuluh itu **ditukar** menjadi satu di tempat kirinya, itulah **menyimpan**. Pada pengurangan, kalau angka atas lebih kecil dari angka bawah, kita **meminjam** satu dari tempat kirinya, yang bernilai sepuluh di tempat sekarang. Menyimpan dan meminjam hanyalah penukaran uang: sepuluh koin seribuan sama dengan selembar sepuluh ribuan.`,
    konteks: R`Dipakai menghitung belanja, kembalian, dan skor. Ini adalah cara kerja kalkulator di balik layar, dan dasar perkalian bersusun (Kelas 3), pembagian bersusun, serta menjumlah polinom di aljabar: kita juga menyusun suku sejenis ke bawah.`,
    rumus: [
      [R`\text{satuan}+\text{satuan}\ge10\ \Rightarrow\ \text{tulis }(\text{jumlah}-10),\ \text{simpan }1`, R`Aturan menyimpan. Simpanan 1 dijumlahkan ke tempat di kirinya (puluhan atau ratusan).`],
      [R`\text{atas}<\text{bawah}\ \Rightarrow\ \text{pinjam }1\text{ dari kiri},\ \text{atas}+10`, R`Aturan meminjam. Tempat yang meminjamkan berkurang $1$.`],
      [R`a+b=c\ \Longleftrightarrow\ c-b=a`, R`Cek pengurangan dengan penjumlahan: jawaban $+$ bilangan pengurang harus kembali ke bilangan awal.`],
      [R`\text{pinjam dari }0:\ 300\to2\ \text{ratusan},\ 9\ \text{puluhan},\ 10\ \text{satuan}`, R`Jika tempat di kiri berisi $0$, pinjam lebih jauh ke kiri; $0$ menjadi $9$ setelah meminjamkan.`],
      [R`\text{perkiraan: }a\pm b\approx\text{pembulatan puluhan/ratusan}`, R`Untuk memeriksa hasil masuk akal: $298+101\approx300+100=400$.`],
    ],
    contoh: [
      { judul: 'Menyimpan (pemanasan)', soal: R`Hitung $47+38$ dengan cara bersusun.`,
        grafik: SD.fig(SD.colFig(47, 38, '+'), R`Angka kecil di atas menunjukkan simpanan.`),
        langkah: [
          [R`7+8=15`, 'Mulai dari satuan: 7 + 8 = 15. Satuan hanya boleh satu angka.'],
          [R`15=10+5`, 'Tulis 5 di tempat satuan; sepuluh itu ditukar jadi 1 puluhan, simpan di atas puluhan.'],
          [R`4+3+1=8`, 'Puluhan: 4 + 3 = 7, ditambah simpanan 1 menjadi 8.'],
          [R`47+38=85`, 'Gabungkan: 8 puluhan dan 5 satuan.'],
          [R`85-38=47`, 'Cek: hasil dikurangi 38 harus kembali ke 47.'],
        ], hasil: R`$47+38=85$.`, cek: () => 47 + 38 === 85 && 85 - 38 === 47 },
      { judul: 'Meminjam melewati nol (jebakan ujian)', soal: R`Toko punya $500$ pensil. Terjual $237$. Berapa sisanya?`,
        grafik: SD.fig(SD.colFig(500, 237, '-'), R`Pinjaman: ratusan → puluhan → satuan.`),
        langkah: [
          [R`500-237`, 'Terjual berarti dikurangi.'],
          [R`0<7`, 'Satuan 0 lebih kecil dari 7, dan puluhan juga 0 sehingga tak bisa meminjamkan.'],
          [R`5\ \text{ratusan}\to4\ \text{ratusan}+10\ \text{puluhan}`, 'Pinjam dari ratusan: 5 ratusan menjadi 4 ratusan, puluhan menjadi 10.'],
          [R`10\ \text{puluhan}\to9\ \text{puluhan}+10\ \text{satuan}`, 'Dari 10 puluhan, pinjamkan 1 ke satuan: puluhan 9, satuan 10.'],
          [R`10-7=3,\quad 9-3=6,\quad 4-2=2`, 'Kurangkan tiap tempat: satuan 3, puluhan 6, ratusan 2.'],
          [R`500-237=263`, 'Cek: $263+237=500$.'],
        ], hasil: R`Sisa $263$ pensil.`, cek: () => 500 - 237 === 263 && 263 + 237 === 500 },
    ],
    jebakan: [
      [R`$47+38=715$ (menulis $7+8=15$ lalu $4+3=7$ berdampingan).`, R`Tulis hanya $5$ di satuan dan **simpan 1** ke puluhan: $4+3+1=8$, hasilnya $85$.`],
      [R`$52-27=35$ karena $7-2=5$ dan $5-2=3$ (angka kecil dikurangi angka besar).`, R`$2$ tidak bisa dikurangi $7$: pinjam 1 puluhan, jadi $12-7=5$, puluhan $4-2=2$. Hasil $25$.`],
      [R`$403-168$: puluhan $0-6$, ambil $6-0=6$.`, R`Puluhan 0 tak bisa meminjamkan. Pinjam dari ratusan: $4\to3$, puluhan menjadi $10$ lalu $9$, satuan $13$. Hasil $235$.`],
      [R`Setelah meminjam, lupa mengurangi tempat yang meminjamkan.`, R`Selalu turunkan angka yang meminjamkan sebesar $1$ (mis. $6\to5$) dan cek hasil dengan menambah.`],
    ],
    pra: ['sd1-hitung', 'sd2-cacah'], lanjut: ['sd3-hitung', 'sd2-kalibagi'],
  });
})();

;
