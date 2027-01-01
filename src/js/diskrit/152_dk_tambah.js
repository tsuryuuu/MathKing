/* dk_tambah.js: relasi urutan, pewarnaan dan graf planar, automata, peluang diskrit. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const gen = (J, level) => (r, lv) => J[r.pick(level[lv - 1])](r, lv);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // contoh: [judul, soal, kepalaTabel, barisTabel, langkah, hasil, cek]
  const materi = (id, m) => SD.materi(id, Object.assign({}, m, { contoh: m.contoh.map(([judul, soal, head, rows, langkah, hasil, cek]) => ({ judul, soal, grafik: Fig.table({ head, rows, alt: judul }), langkah, hasil, cek })) }));
  const angka = (r, o) => SD.num(r, Object.assign({ okWhy: 'Benar.' }, o));

  const DK = KC.DK;
  const topik = (id, grp, title, blurb, J) => { const k = Object.keys(J); DK.topik({ id, grp, title, blurb, jenis: J, level: [k, k, k] }); };
  const faktor = (n) => deret(n, 1).filter((d) => n % d === 0);
  const prima = (p) => p > 1 && faktor(p).length === 2;
  topik('dk-poset', 'B', 'Relasi urutan dan diagram Hasse', 'Poset, diagram Hasse, elemen maksimal, penutup, dan kelas ekuivalensi', {
    hasse(r, lv) { const n = r.pick(deret([40, 100, 240][lv - 1], 6).filter((x) => faktor(x).length >= 4)), d = faktor(n), ans = d.reduce((t, a) => t + d.filter((b) => b > a && b % a === 0 && prima(b / a)).length, 0);
      return angka(r, { stem: 'Poset pembagi positif $' + n + '$ dengan relasi "habis membagi". Banyak **garis** pada diagram Hasse-nya adalah ….', ans, wrong: [[d.length, 'Itu banyak simpulnya.'], [d.reduce((t, a) => t + d.filter((b) => b > a && b % a === 0).length, 0), 'Garis yang bisa ditempuh lewat simpul lain tidak digambar.'], [ans + 1, 'Ada garis yang terhitung ganda.'], [ans - 1, 'Ada garis yang terlewat.']], intuition: 'Diagram Hasse hanya menggambar hubungan langsung: tidak ada anggota lain di antaranya.', steps: ['Pembaginya: $' + d.join(', ') + '$.', 'Hubungkan $a$ ke $b$ bila $b/a$ prima. Ada $' + ans + '$ garis.'], hints: ['Daftar semua pembagi.', 'Langsung berarti hasil baginya prima.'], check: () => d.reduce((t, a) => t + d.filter((b) => b % a === 0 && b > a && !d.some((c) => c > a && c < b && c % a === 0 && b % c === 0)).length, 0) }); },
    maksimal(r, lv) { const s = r.shuffle(deret([20, 40, 80][lv - 1], 2)).slice(0, 5 + lv).sort((a, b) => a - b), maks = r.chance(0.5), ans = s.filter((a) => !s.some((b) => b !== a && (maks ? b % a === 0 : a % b === 0))).length;
      return angka(r, { stem: 'Pada himpunan $' + DK.set(s) + '$ dengan relasi "habis membagi", banyak elemen **' + (maks ? 'maksimal' : 'minimal') + '** adalah ….', ans, wrong: [[1, 'Poset boleh punya lebih dari satu.'], [ans + 1, 'Periksa lagi kelipatannya.'], [ans - 1, 'Ada yang terlewat.'], [s.length - ans, 'Itu sisanya.'], [s.length, 'Tidak semuanya.']], intuition: (maks ? 'Maksimal: tidak ada anggota lain yang merupakan kelipatannya.' : 'Minimal: tidak ada anggota lain yang membaginya.'), steps: ['Periksa tiap anggota.', 'Ada $' + ans + '$.'], hints: ['Maksimal bukan berarti terbesar.', 'Cek satu per satu.'], check: () => { let c = 0; for (const a of s) { let kena = false; for (const b of s) if (a !== b && (maks ? b % a : a % b) === 0) kena = true; if (!kena) c++; } return c; } }); },
    penutup(r, lv) { const n = 3 + lv, semua = []; for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) semua.push([i, j]);
      const Rl = r.shuffle(semua).slice(0, r.int(3, 3 + lv * 2)), ada = (i, j) => Rl.some((p) => p[0] === i && p[1] === j), jenis = r.pick(['refleksif', 'simetris']);
      const ans = jenis === 'refleksif' ? deret(n, 1).filter((i) => !ada(i, i)).length : Rl.filter(([i, j]) => !ada(j, i)).length;
      return angka(r, { stem: 'Relasi $R=\\{' + Rl.map((p) => '(' + p[0] + ',' + p[1] + ')').join(',\\,') + '\\}$ pada $\\{1,\\ldots,' + n + '\\}$. Banyak pasangan yang harus **ditambahkan** untuk penutup ' + jenis + ' adalah ….', ans, wrong: [[n, 'Sebagian sudah ada.'], [Rl.length, 'Itu banyak pasangan di $R$.'], [ans + 1, 'Periksa pasangan yang sudah ada.'], [ans + 2, 'Terlalu banyak.'], [ans - 1, 'Ada yang terlewat.']], intuition: 'Penutup = tambahan sesedikit mungkin agar sifatnya terpenuhi.', steps: [jenis === 'refleksif' ? 'Cari $(i,i)$ yang belum ada.' : 'Untuk tiap $(a,b)$, cek apakah $(b,a)$ ada.', 'Kurang $' + ans + '$ pasangan.'], hints: ['Apa syarat sifatnya?', 'Yang sudah ada tidak dihitung.'], check: () => { const S = new Set(Rl.map(String)); const T = new Set(S); if (jenis === 'refleksif') deret(n, 1).forEach((i) => T.add(String([i, i]))); else Rl.forEach(([i, j]) => T.add(String([j, i]))); return T.size - S.size; } }); },
    kelas(r, lv) { const m = r.int(3, 6 + lv * 4), N = r.int(20, 60 * lv), k = r.int(0, m - 1), ans = deret(N, 1).filter((x) => x % m === k).length;
      return angka(r, { stem: 'Pada $\\{1,\\ldots,' + N + '\\}$ berlaku $a\\sim b$ bila $a\\equiv b \\pmod{' + m + '}$. Banyak anggota kelas ekuivalensi $[' + k + ']$ adalah ….', ans, wrong: [[m, 'Itu banyak kelas.'], [ans + 1, 'Periksa ujung rentang.'], [ans - 1, 'Ada anggota terlewat.'], [Math.floor(N / m) + 3, 'Hitung anggota satu per satu.']], intuition: 'Satu kelas berisi semua bilangan dengan sisa yang sama.', steps: ['Ambil bilangan bersisa $' + k + '$ bila dibagi $' + m + '$.', 'Ada $' + ans + '$.'], hints: ['Anggota terkecilnya berapa?', 'Lompat sejauh $' + m + '$.'], check: () => { let c = 0; for (let x = k || m; x <= N; x += m) c++; return c; } }); },
  });
  const krom = (n, E) => { for (let k = 1; k <= n; k++) { const w = []; const coba = (v) => v === n || deret(k).some((c) => { if (E.some(([a, b]) => (a === v && w[b] === c) || (b === v && w[a] === c))) return false; w[v] = c; const ok = coba(v + 1); w[v] = undefined; return ok; }); if (coba(0)) return k; } return n; };
  topik('dk-warna', 'C', 'Pewarnaan graf dan graf planar', 'Bilangan kromatik, rumus Euler, dan batas sisi graf planar', {
    euler(r, lv) { const v = r.int(4, 6 + lv * 6), e = r.int(v, 3 * v - 6), f = 2 - v + e, cari = r.pick(['f', 'e', 'v']), ans = { f, e, v }[cari];
      const dik = { f: '$' + v + '$ simpul dan $' + e + '$ sisi. Banyak wilayahnya', e: '$' + v + '$ simpul dan $' + f + '$ wilayah. Banyak sisinya', v: '$' + e + '$ sisi dan $' + f + '$ wilayah. Banyak simpulnya' }[cari];
      return angka(r, { stem: 'Graf planar terhubung punya ' + dik + ' adalah ….', ans, wrong: [[ans - 2, 'Rumusnya $V-E+F=2$.'], [ans + 2, 'Periksa tandanya.'], [ans - 1, 'Wilayah luar ikut dihitung.'], [ans + 1, 'Hitung ulang.']], intuition: 'Untuk graf planar terhubung, $V-E+F=2$ (wilayah luar dihitung).', steps: ['$V-E+F=2$.', 'Jadi jawabannya $' + ans + '$.'], hints: ['Tulis rumus Euler.', 'Pindahkan ruasnya.'], check: () => (cari === 'f' ? e - v + 2 : cari === 'e' ? v + f - 2 : 2 + e - f) }); },
    kromatik(r, lv) { const jenis = r.pick(['siklus', 'lengkap', 'bipartit', 'roda', 'pohon']); let n, E = [], nama;
      if (jenis === 'siklus') { n = r.int(3, 5 + lv * 2); E = deret(n).map((i) => [i, (i + 1) % n]); nama = 'siklus $C_{' + n + '}$'; }
      else if (jenis === 'lengkap') { n = r.int(2, 4 + lv); deret(n).forEach((i) => deret(i).forEach((j) => E.push([i, j]))); nama = 'lengkap $K_{' + n + '}$'; }
      else if (jenis === 'bipartit') { const a = r.int(2, 3 + lv), b = r.int(2, 3 + lv); n = a + b; deret(a).forEach((i) => deret(b).forEach((j) => E.push([i, a + j]))); nama = 'bipartit lengkap $K_{' + a + ',' + b + '}$'; }
      else if (jenis === 'roda') { const m = r.int(3, 4 + lv * 2); n = m + 1; deret(m).forEach((i) => E.push([i, (i + 1) % m], [i, m])); nama = 'roda $W_{' + m + '}$ (siklus ' + m + ' simpul plus satu pusat)'; }
      else { n = r.int(4, 6 + lv * 3); deret(n - 1, 1).forEach((i) => E.push([r.int(0, i - 1), i])); nama = 'pohon dengan $' + n + '$ simpul'; }
      const ans = krom(n, E);
      return angka(r, { stem: 'Bilangan kromatik graf ' + nama + ' adalah ….', ans, wrong: [[ans + 1, 'Masih bisa dengan warna lebih sedikit.'], [ans - 1, 'Ada dua simpul bertetangga yang jadi sewarna.'], [n, 'Tidak setiap simpul perlu warna sendiri.'], [E.length, 'Itu banyak sisinya.'], [ans + 2, 'Terlalu banyak.']], intuition: 'Bilangan kromatik = warna paling sedikit agar simpul bertetangga selalu berbeda.', steps: ['Perhatikan bentuk grafnya.', 'Cukup dan perlu $' + ans + '$ warna.'], hints: ['Siklus ganjil berbeda dari siklus genap.', 'Coba warnai satu per satu.'], check: () => krom(n, E) }); },
    maks(r, lv) { const v = r.int(3, 10 + lv * 30), segi = r.chance(0.5) && v >= 4, ans = segi ? 2 * v - 4 : 3 * v - 6;
      return angka(r, { stem: 'Banyak sisi **maksimum** graf planar sederhana ' + (segi ? 'tanpa segitiga ' : '') + 'dengan $' + v + '$ simpul adalah ….', ans, wrong: [[(v * (v - 1)) / 2, 'Itu graf lengkap, belum tentu planar.'], [segi ? 3 * v - 6 : 2 * v - 4, 'Perhatikan syarat segitiga.'], [ans + 1, 'Melewati batas.'], [v - 1, 'Itu banyak sisi pohon.']], intuition: 'Tiap wilayah dibatasi minimal ' + (segi ? 4 : 3) + ' sisi; gabungkan dengan rumus Euler.', steps: ['Batasnya $' + (segi ? '2V-4' : '3V-6') + '$.', 'Hasil $' + ans + '$.'], hints: ['Berapa sisi minimum tiap wilayah?', 'Pakai $V-E+F=2$.'], check: () => { const k = segi ? 4 : 3; return Math.floor((k * (v - 2)) / (k - 2)); } }); },
  });
  const STATE = ['q_0', 'q_1', 'q_2'];
  const jalan = (D, w) => w.split('').reduce((s, c) => D[s][Number(c)], 0);
  const mesin = (r) => { const D = deret(3).map(() => [r.int(0, 2), r.int(0, 2)]); return { D, F: r.int(0, 2), tabel: '$' + deret(3).map((s) => '\\delta(' + STATE[s] + ',0)=' + STATE[D[s][0]] + ',\\;\\delta(' + STATE[s] + ',1)=' + STATE[D[s][1]]).join('$; $') + '$' }; };
  const bit = (r, n) => deret(n).map(() => r.int(0, 1)).join('');
  topik('dk-automata', 'C', 'Automata dan tata bahasa', 'Mesin keadaan hingga (DFA), string yang diterima, dan tata bahasa sederhana', {
    akhir(r, lv) { const M = mesin(r), w = bit(r, r.int(2 + lv, 4 + lv * 2)), s = jalan(M.D, w);
      return DK.tex(r, { stem: 'DFA mulai di $q_0$ dengan ' + M.tabel + '. Setelah membaca **' + w + '**, mesin berada di ….', ok: [STATE[s], 'Benar.'], bad: STATE.filter((x, i) => i !== s).concat(['q_3', R`\text{tidak terdefinisi}`]).map((x) => [x, 'Ikuti transisinya satu simbol demi satu simbol.']), intuition: 'DFA hanya mengingat keadaan sekarang; tiap simbol memindahkannya.', steps: ['Mulai di $q_0$, baca dari kiri.', 'Berakhir di $' + STATE[s] + '$.'], hints: ['Catat keadaan setelah tiap simbol.', 'Jangan loncat.'], check: () => { let q = 0; for (const c of w) q = M.D[q][+c]; return q === s; } }); },
    banyak(r, lv) { const M = mesin(r), n = r.int(2, 3 + lv * 2), semua = deret(1 << n).map((m) => m.toString(2).padStart(n, '0')), ans = semua.filter((w) => jalan(M.D, w) === M.F).length;
      return angka(r, { stem: 'DFA mulai di $q_0$, keadaan terima $' + STATE[M.F] + '$, dengan ' + M.tabel + '. Banyak string biner sepanjang $' + n + '$ yang **diterima** adalah ….', ans, wrong: [[(1 << n) - ans, 'Itu yang ditolak.'], [ans + 1, 'Ada yang terhitung lebih.'], [ans - 1, 'Ada yang terlewat.'], [1 << n, 'Tidak semuanya diterima.'], [ans + 2, 'Periksa lagi.']], intuition: 'Hitung banyak jalan menuju tiap keadaan, langkah demi langkah.', steps: ['Mulai dengan 1 jalan di $q_0$.', 'Setelah $' + n + '$ langkah, jalan yang berakhir di $' + STATE[M.F] + '$ ada $' + ans + '$.'], hints: ['Tabelkan banyak jalan tiap keadaan.', 'Tiap langkah bercabang dua.'], check: () => { let c = [1, 0, 0]; for (let i = 0; i < n; i++) { const b = [0, 0, 0]; c.forEach((v, q) => M.D[q].forEach((t) => (b[t] += v))); c = b; } return c[M.F]; } }); },
    bahasa(r, lv) { const [x, y] = r.pick([['a', 'b'], ['0', '1'], ['x', 'y'], ['p', 'q']]), k = r.int(1, 2), n = r.int(3, 10 + lv * 15), ans = n * (1 + k);
      return angka(r, { stem: 'Tata bahasa $S\\to ' + x + 'S' + y.repeat(k) + ' \\mid ' + x + y.repeat(k) + '$. Panjang string yang dihasilkan lewat tepat $' + n + '$ langkah turunan adalah ….', ans, wrong: [[n, 'Tiap langkah menambah lebih dari satu simbol.'], [ans + 1 + k, 'Kelebihan satu langkah.'], [ans - 1 - k, 'Kurang satu langkah.'], [n * k, 'Huruf kirinya terlupa.']], intuition: 'Tiap pemakaian aturan menambahkan satu huruf kiri dan beberapa huruf kanan.', steps: ['Satu langkah menambah $' + (1 + k) + '$ simbol.', 'Total $' + ans + '$.'], hints: ['Coba turunkan 2 langkah.', 'Lihat polanya.'], check: () => { let s = 'S'; for (let i = 1; i < n; i++) s = s.replace('S', x + 'S' + y.repeat(k)); return s.replace('S', x + y.repeat(k)).length; } }); },
  });
  const pecah = (a, b) => { const g = gcd(a, b) || 1; return b / g === 1 ? String(a / g) : R`\frac{` + a / g + '}{' + b / g + '}'; };
  const pilih = (r, a, b, o) => { const ok = pecah(a, b), lain = [[b - a, b], [a, b + a], [a + 1, b], [Math.abs(a - 1), b], [a, b + 1], [a, b * 2]].map(([x, y]) => pecah(x, y)).filter((v) => v !== ok); return DK.tex(r, Object.assign({}, o, { ok: [ok, 'Benar.'], bad: [...new Set(lain)].map((v) => [v, 'Periksa banyak kejadian yang cocok dan seluruhnya.']) })); };
  topik('dk-peluang', 'C', 'Peluang diskrit dan Bayes', 'Ruang sampel, peluang bersyarat, teorema Bayes, dan nilai harapan', {
    dadu(r, lv) { const m = r.pick([4, 6, 8, 10, 12].slice(0, 2 + lv)), t = r.int(3, 2 * m - 1), op = r.pick(['tepat', 'minimal', 'maksimal']), cocok = (s) => (op === 'tepat' ? s === t : op === 'minimal' ? s >= t : s <= t);
      let a = 0; for (let i = 1; i <= m; i++) for (let j = 1; j <= m; j++) if (cocok(i + j)) a++;
      return pilih(r, a, m * m, { stem: 'Dua dadu bersisi $' + m + '$ dilempar. Peluang jumlahnya ' + (op === 'tepat' ? 'tepat' : op === 'minimal' ? 'paling sedikit' : 'paling banyak') + ' $' + t + '$ adalah ….', intuition: 'Semua pasangan sama mungkin, jadi tinggal dihitung.', steps: ['Ruang sampel $' + m * m + '$.', 'Yang cocok $' + a + '$.'], hints: ['Buat tabel jumlah.', 'Sederhanakan pecahannya.'], check: () => { let c = 0; for (let k = 0; k < m * m; k++) if (cocok(Math.floor(k / m) + (k % m) + 2)) c++; return c === a; } }); },
    bayes(r, lv) { const N = 1000, p = r.int(1, 5 + lv * 5) * 10, s = r.pick([80, 90, 95]), f = r.pick([5, 10, 20]), tp = (p * s) / 100, fp = ((N - p) * f) / 100;
      if (!Number.isInteger(tp) || !Number.isInteger(fp)) return this.bayes(r, lv);
      return pilih(r, tp, tp + fp, { stem: 'Dari $' + N + '$ berkas, $' + p + '$ terinfeksi. Pemindai menandai $' + s + '\\%$ berkas terinfeksi dan salah menandai $' + f + '\\%$ berkas bersih. Bila satu berkas **ditandai**, peluang ia benar terinfeksi adalah ….', intuition: 'Lihat hanya berkas yang ditandai, lalu tanya berapa bagian yang benar terinfeksi.', steps: ['Ditandai benar: $' + tp + '$; salah tanda: $' + fp + '$.', 'Peluang $=\\frac{' + tp + '}{' + (tp + fp) + '}$.'], hints: ['Hitung dalam banyak berkas.', 'Penyebutnya semua yang ditandai.'], check: () => Math.abs(tp / (tp + fp) - ((s / 100) * (p / N)) / ((s / 100) * (p / N) + (f / 100) * (1 - p / N))) < 1e-12 }); },
    harapan(r, lv) { const n = r.pick([4, 5, 10]), w = r.int(1, n - 1), M = n * r.int(1, 4 + lv * 4), K = n * r.int(0, lv * 2), ans = (w * M - (n - w) * K) / n;
      return angka(r, { stem: 'Sebuah permainan menang dengan peluang $\\frac{' + w + '}{' + n + '}$ dan mendapat $' + M + '$ poin, selain itu kehilangan $' + K + '$ poin. Nilai harapan poinnya ….', ans, allowNeg: true, wrong: [[M - K, 'Peluangnya belum dipakai.'], [(w * M) / n, 'Kemungkinan kalah terlupa.'], [(w * M + (n - w) * K) / n, 'Kekalahan bertanda negatif.'], [-ans, 'Tandanya terbalik.'], [ans + 1, 'Hitung ulang.']], intuition: 'Nilai harapan = rata-rata jangka panjang: tiap hasil dikali peluangnya.', steps: ['$E=\\frac{' + w + '}{' + n + '}(' + M + ')+\\frac{' + (n - w) + '}{' + n + '}(-' + K + ')$.', '$E=' + ans + '$.'], hints: ['Peluang kalah $=1-$ peluang menang.', 'Kalah bernilai negatif.'], check: () => deret(n).reduce((t, i) => t + (i < w ? M : -K), 0) / n }); },
  });
  materi('dk-poset', {
    intuisi: '**Relasi urutan parsial** bersifat refleksif, antisimetris, dan transitif, misalnya "habis membagi" atau "himpunan bagian". Tidak semua pasangan harus bisa dibandingkan. **Diagram Hasse** menggambarnya seringkas mungkin: hanya hubungan langsung, dibaca dari bawah ke atas.',
    konteks: 'Urutan mata kuliah prasyarat, ketergantungan paket perangkat lunak, dan penjadwalan tugas.',
    rumus: [[R`\text{refleksif}+\text{antisimetris}+\text{transitif}`, 'Syarat urutan parsial.', 'Poset'], [R`\text{refleksif}+\text{simetris}+\text{transitif}`, 'Membagi himpunan menjadi kelas.', 'Ekuivalensi']],
    contoh: [
      ['Hasse pembagi 12', 'Berapa garisnya?', ['Dari', 'Ke'], [[1, '2, 3'], [2, '4, 6'], [3, 6], [4, 12], [6, 12]], [[R`1\to2,3`, 'Langsung.'], [R`2\to4,6;\ 3\to6`, 'Lanjut.'], [R`4,6\to12`, 'Puncak.']], '7 garis', () => [[1, 2], [1, 3], [2, 4], [2, 6], [3, 6], [4, 12], [6, 12]].length === 7],
      ['Elemen maksimal', R`$\{2,3,4,9\}$ dengan habis membagi.`, ['a', 'kelipatan lain'], [[2, 4], [3, 9], [4, '-'], [9, '-']], [['2 membagi 4', 'Bukan maksimal.'], ['3 membagi 9', 'Bukan maksimal.'], ['4 dan 9', 'Tidak punya kelipatan di himpunan.']], '4 dan 9', () => [2, 3, 4, 9].filter((a) => ![2, 3, 4, 9].some((b) => b !== a && b % a === 0)).length === 2],
    ],
    jebakan: [['Maksimal sama dengan terbesar.', 'Elemen maksimal bisa lebih dari satu.'], ['Semua garis relasi digambar.', 'Yang bisa disimpulkan dari transitif dihilangkan.'], ['Antisimetris artinya tidak simetris.', 'Artinya dua arah hanya terjadi bila a = b.']],
    pra: ['dk-relasi'], lanjut: ['dk-graf'],
  });
  materi('dk-warna', {
    intuisi: '**Mewarnai graf** berarti memberi warna pada simpul agar yang bertetangga selalu berbeda; warna paling sedikit yang cukup disebut **bilangan kromatik**. Graf **planar** bisa digambar tanpa sisi berpotongan, dan padanya berlaku rumus Euler.',
    konteks: 'Menjadwalkan ujian tanpa bentrok, alokasi register, mewarnai peta, dan desain sirkuit.',
    rumus: [[R`V-E+F=2`, 'Graf planar terhubung.', 'Rumus Euler'], [R`E\le 3V-6`, 'Graf planar sederhana, V minimal 3.', 'Batas sisi']],
    contoh: [
      ['Euler', 'V=6, E=9. Banyak wilayah?', ['V', 'E'], [[6, 9]], [['6-9+F=2', 'Rumus.'], ['F=2+3', 'Pindahkan.'], ['F=5', 'Termasuk luar.']], '5', () => 2 - 6 + 9 === 5],
      ['Siklus ganjil', 'Kromatik C5?', ['Simpul', 'Warna'], [[1, 'A'], [2, 'B'], [3, 'A'], [4, 'B'], [5, 'C']], [['selang-seling A, B', 'Empat simpul pertama.'], ['simpul 5 bertetangga A dan B', 'Butuh warna ketiga.'], [R`\chi=3`, 'Selesai.']], '3', () => krom(5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]) === 3],
    ],
    jebakan: [['Wilayah luar tidak dihitung.', 'Dihitung sebagai satu wilayah.'], ['Graf lengkap K5 planar.', 'K5 tidak planar.'], ['Semua siklus butuh 2 warna.', 'Siklus ganjil butuh 3.']],
    pra: ['dk-graf'], lanjut: ['dk-lintasan'],
  });
  materi('dk-automata', {
    intuisi: '**Automata hingga** adalah mesin dengan sejumlah keadaan. Ia membaca input satu simbol demi satu simbol dan berpindah keadaan; bila berhenti di keadaan terima, string diterima. **Tata bahasa** bekerja dari sisi sebaliknya: aturan yang menghasilkan string.',
    konteks: 'Pencocokan pola teks (regex), analisis leksikal pada compiler, dan protokol komunikasi.',
    rumus: [[R`\delta:Q\times\Sigma\to Q`, 'Satu keadaan dan satu simbol memberi satu keadaan berikutnya.', 'Fungsi transisi'], [R`S\to aSb\mid ab`, 'Menghasilkan a sebanyak n lalu b sebanyak n.', 'Contoh tata bahasa']],
    contoh: [
      ['Genap angka 1', 'Mesin 2 keadaan untuk banyak angka 1 genap. Baca 101.', ['Keadaan', '0', '1'], [['genap', 'genap', 'ganjil'], ['ganjil', 'ganjil', 'genap']], [['genap, baca 1', 'Jadi ganjil.'], ['baca 0', 'Tetap ganjil.'], ['baca 1', 'Jadi genap.']], 'diterima', () => '101'.split('1').length - 1 === 2],
      ['Turunan', R`Dari $S\to aSb\mid ab$, hasilkan aaabbb.`, ['Langkah', 'String'], [[1, 'aSb'], [2, 'aaSbb'], [3, 'aaabbb']], [[R`S\to aSb`, 'Pertama.'], [R`\to aaSbb`, 'Kedua.'], [R`\to aaabbb`, 'Tutup dengan ab.']], 'aaabbb', () => 'aaabbb'.length === 6],
    ],
    jebakan: [['DFA boleh punya dua tujuan untuk simbol sama.', 'Itu NFA; DFA tepat satu.'], ['Diterima bila pernah lewat keadaan terima.', 'Harus berakhir di keadaan terima.'], ['DFA bisa mengenali aⁿbⁿ.', 'Tidak, butuh memori tak terbatas.']],
    pra: ['dk-graf'], lanjut: ['dk-kompleksitas'],
  });
  materi('dk-peluang', {
    intuisi: '**Peluang diskrit** menghitung bagian hasil yang cocok dari seluruh hasil yang sama mungkin. **Peluang bersyarat** mempersempit semesta ke kejadian yang sudah diketahui. **Bayes** membalik arah: dari "peluang tanda bila sakit" menjadi "peluang sakit bila ada tanda".',
    konteks: 'Filter spam, uji diagnostik, analisis algoritma acak, dan permainan.',
    rumus: [[R`P(A\mid B)=\dfrac{P(B\mid A)\,P(A)}{P(B)}`, 'Membalik peluang bersyarat.', 'Bayes'], [R`E(X)=\sum x\,P(x)`, 'Rata-rata berbobot.', 'Nilai harapan']],
    contoh: [
      ['Dua dadu', 'Peluang jumlah 7?', ['Jumlah', 'Cara'], [[7, 6]], [[R`6\times6=36`, 'Ruang sampel.'], ['6 pasangan', 'Yang berjumlah 7.'], [R`6/36=1/6`, 'Sederhanakan.']], '1/6', () => 6 / 36 === 1 / 6],
      ['Bayes', '100 surel: 20 spam; filter menandai 18 spam dan 8 bukan spam.', ['', 'ditandai'], [['spam', 18], ['bukan', 8]], [['18+8=26', 'Semua yang ditandai.'], ['18/26', 'Bagian spam.'], ['=9/13', 'Sederhanakan.']], '9/13', () => 18 / 26 === 9 / 13],
    ],
    jebakan: [[R`$P(A\mid B)=P(B\mid A)$.`, 'Umumnya berbeda.'], ['Akurasi tinggi berarti hasil positif pasti benar.', 'Bergantung seberapa langka kasusnya.'], ['Nilai harapan harus salah satu hasil.', 'Tidak harus.']],
    pra: ['dk-kombinatorika'], lanjut: [],
  });
})();
