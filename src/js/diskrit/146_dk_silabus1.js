/* dk_silabus1.js: penarikan kesimpulan, metode pembuktian, floor dan ceiling, gerbang logika (silabus pertemuan 1, 2, 3, 6, 13). */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, DK = KC.DK, R = String.raw, tb = SM.tb;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);

  // ---------- inferensi ----------
  // rumus = [tex, fungsi(e)]
  const V = (v) => [v, (e) => e[v]];
  const N = (a) => (a[2] ? a[2] : [R`\neg ` + a[0], (e) => !a[1](e), a]);
  const bin = (sim, h) => (a, b) => [a[0] + sim + ' ' + b[0], (e) => h(a[1](e), b[1](e))];
  const IMP = bin(R`\to`, (x, y) => !x || y), ATAU = bin(R`\vee`, (x, y) => x || y);
  const DUNIA = deret(8).map((m) => ({ p: !!(m & 4), q: !!(m & 2), r: !!(m & 1), s: false, t: false, u: false }));
  const sah = (premis, c, vars) => deret(1 << vars.length).every((m) => { const e = Object.fromEntries(vars.map((v, i) => [v, !!((m >> i) & 1)])); return !premis.every((p) => p[1](e)) || c[1](e); });
  const HURUF = [['p', 'q', 'r'], ['r', 's', 't'], ['s', 't', 'u'], ['q', 'r', 's'], ['t', 'u', 'p']];
  const ATURAN = [
    ['Modus ponens', (a, b) => [[IMP(a, b), a], b]],
    ['Modus tollens', (a, b) => [[IMP(a, b), N(b)], N(a)]],
    ['Silogisme hipotetis', (a, b, c) => [[IMP(a, b), IMP(b, c)], IMP(a, c)]],
    ['Silogisme disjungtif', (a, b) => [[ATAU(a, b), N(a)], b]],
    ['Resolusi', (a, b, c) => [[ATAU(a, b), ATAU(N(a), c)], ATAU(b, c)]],
    ['Penjumlahan (addition)', (a, b) => [[a], ATAU(a, b)]],
    ['Penyederhanaan (simplification)', (a, b) => [[[a[0] + R`\wedge ` + b[0], (e) => a[1](e) && b[1](e)]], a]],
  ];
  const acakHuruf = (r) => { const h = r.pick(HURUF), neg = r.shuffle([true, false, false]); return h.map((v, i) => (neg[i] ? N(V(v)) : V(v))).concat([h]); };
  const argumen = (premis, c) => premis.map((p) => '$' + p[0] + '$').join(' dan ') + ', maka $' + c[0] + '$';
  const CERITA = [['hari ini hujan', 'jalanan basah'], ['Andi rajin berlatih', 'nilainya naik'], ['server mati', 'situs tidak bisa dibuka'], ['bilangan itu habis dibagi 4', 'bilangan itu genap'], ['lampu indikator menyala', 'arus listrik mengalir'], ['kata sandinya benar', 'pengguna bisa masuk'], ['tombol itu ditekan', 'alarm berbunyi'], ['program dikompilasi', 'berkas keluaran dibuat']];
  const IN = {
    aturan(r, lv) {
      const [a, b, c, h] = acakHuruf(r), [nama, buat] = r.pick(lv === 1 ? ATURAN.slice(0, 4) : ATURAN), [pr, k] = buat(a, b, c);
      return DK.teks(r, { stem: 'Argumen: dari ' + argumen(pr, k) + '. Aturan inferensi yang dipakai adalah ….', ok: [nama, 'Benar. Bentuk premis dan kesimpulannya cocok.'],
        bad: r.shuffle(ATURAN.filter((x) => x[0] !== nama)).slice(0, 4).map((x) => [x[0], 'Bentuk premis aturan itu berbeda.']),
        intuition: 'Aturan inferensi adalah pola penalaran yang selalu aman: kalau premisnya benar, kesimpulannya pasti benar.', steps: ['Lihat bentuk tiap premis.', 'Cocokkan dengan pola ' + nama + '.'], hints: ['Ada berapa premis?', 'Apakah ada implikasi, atau disjungsi?'],
        check: () => sah(pr, k, h) });
    },
    simpul(r, lv) {
      const [a, b, c, h] = acakHuruf(r), [nama, buat] = r.pick(lv === 1 ? ATURAN.slice(0, 4) : ATURAN.slice(0, 5)), [pr, k] = buat(a, b, c);
      const calon = [a, b, c, N(a), N(b), N(c), IMP(a, c), IMP(c, a), IMP(a, b), IMP(b, a), ATAU(a, b), ATAU(b, c), ATAU(a, c), [a[0] + R`\wedge ` + c[0], (e) => a[1](e) && c[1](e)]];
      const bad = r.shuffle(calon.filter((x) => x[0] !== k[0] && !sah(pr, x, h))).slice(0, 4);
      return DK.tex(r, { stem: 'Diketahui premis ' + pr.map((p) => '$' + p[0] + '$').join(' dan ') + '. Kesimpulan yang **sah** adalah ….', ok: [k[0], 'Benar, dengan ' + nama.toLowerCase() + '.'],
        bad: bad.map((x) => [x[0], 'Ada nilai kebenaran yang membuat semua premis benar tetapi pernyataan ini salah.']),
        intuition: 'Kesimpulan sah berarti mustahil premisnya benar semua sementara kesimpulannya salah.', steps: ['Pakai ' + nama.toLowerCase() + '.', 'Kesimpulannya $' + k[0] + '$.'], hints: ['Cari premis yang berupa pernyataan tunggal.', 'Ingat modus ponens dan tollens.'],
        check: () => sah(pr, k, h) && bad.every((x) => !sah(pr, x, h)) });
    },
    sah(r) {
      const [p, q] = r.pick(CERITA), jenis = r.pick(['mp', 'mt', 'ak', 'ia']);
      const PILIH = { mp: 'Sah: modus ponens', mt: 'Sah: modus tollens', ak: 'Tidak sah: menegaskan akibat', ia: 'Tidak sah: menyangkal sebab' };
      const kedua = { mp: 'Ternyata ' + p + '.', mt: 'Ternyata tidak benar bahwa ' + q + '.', ak: 'Ternyata ' + q + '.', ia: 'Ternyata tidak benar bahwa ' + p + '.' }[jenis];
      const simp = { mp: 'Jadi ' + q + '.', mt: 'Jadi tidak benar bahwa ' + p + '.', ak: 'Jadi ' + p + '.', ia: 'Jadi tidak benar bahwa ' + q + '.' }[jenis];
      const P = V('p'), Q = V('q'), bentuk = { mp: [[IMP(P, Q), P], Q], mt: [[IMP(P, Q), N(Q)], N(P)], ak: [[IMP(P, Q), Q], P], ia: [[IMP(P, Q), N(P)], N(Q)] }[jenis];
      return DK.teks(r, { stem: '"Jika ' + p + ', maka ' + q + '. ' + kedua + ' ' + simp + '" Argumen ini ….', ok: [PILIH[jenis], 'Benar.'],
        bad: Object.keys(PILIH).filter((x) => x !== jenis).map((x) => [PILIH[x], 'Cocokkan lagi premis kedua dengan sebab atau akibatnya.']),
        intuition: 'Implikasi hanya berjalan satu arah. Akibat bisa terjadi karena sebab lain.', steps: ['Misalkan $p$: ' + p + ', $q$: ' + q + '.', 'Premis: $' + bentuk[0].map((x) => x[0]).join('$, $') + '$. Kesimpulan: $' + bentuk[1][0] + '$.'], hints: ['Tandai mana sebab, mana akibat.', 'Premis kedua menyebut yang mana?'],
        check: () => sah(bentuk[0], bentuk[1], ['p', 'q']) === (jenis === 'mp' || jenis === 'mt') });
    },
  };

  // ---------- pembuktian ----------
  const KLAIM = [['$n$ genap', '$n^2$ genap'], ['$n$ ganjil', '$n^2$ ganjil'], ['$n^2$ genap', '$n$ genap'], ['$a$ dan $b$ ganjil', '$a+b$ genap'], ['$n$ habis dibagi $6$', '$n$ habis dibagi $3$'], ['$x>2$', '$x^2>4$'], ['$3n+2$ ganjil', '$n$ ganjil'], ['$a$ habis membagi $b$', '$a$ habis membagi $bc$'], ['$m$ dan $n$ genap', '$mn$ habis dibagi $4$'], ['$x$ irasional', '$x+1$ irasional'], ['$n^2$ habis dibagi $3$', '$n$ habis dibagi $3$'], ['$ab$ ganjil', '$a$ dan $b$ ganjil']];
  const METODE = { langsung: 'Bukti langsung', kontraposisi: 'Bukti kontraposisi', kontradiksi: 'Bukti kontradiksi', contoh: 'Contoh penyangkal', induksi: 'Induksi matematika' };
  const TIDAK = (s) => 'tidak benar bahwa ' + s;
  const PB = {
    metode(r) {
      const [p, q] = r.pick(KLAIM), m = r.pick(['langsung', 'kontraposisi', 'kontradiksi']);
      const cara = { langsung: 'Kita anggap ' + p + ', lalu menurunkan sampai diperoleh ' + q + '.', kontraposisi: 'Kita anggap ' + TIDAK(q) + ', lalu menurunkan sampai diperoleh ' + TIDAK(p) + '.', kontradiksi: 'Kita anggap ' + p + ' sekaligus ' + TIDAK(q) + ', lalu sampai pada hal yang mustahil.' }[m];
      return DK.teks(r, { stem: 'Untuk membuktikan "jika ' + p + ', maka ' + q + '": ' + cara + ' Metode ini adalah ….', ok: [METODE[m], 'Benar.'],
        bad: Object.keys(METODE).filter((x) => x !== m).map((x) => [METODE[x], 'Lihat apa yang diandaikan di awal.']),
        intuition: 'Metode bukti dikenali dari **apa yang diandaikan di awal**.', steps: ['Perhatikan pengandaiannya.', 'Polanya cocok dengan ' + METODE[m].toLowerCase() + '.'], hints: ['Apa yang diandaikan?', 'Apa yang dituju?'], check: () => true });
    },
    awal(r) {
      const [p, q] = r.pick(KLAIM), m = r.pick(['langsung', 'kontraposisi', 'kontradiksi']);
      const OPSI = { langsung: p, kontraposisi: TIDAK(q), kontradiksi: p + ' dan ' + TIDAK(q), balik: q, invers: TIDAK(p) };
      return DK.teks(r, { stem: 'Pernyataan: "jika ' + p + ', maka ' + q + '". Pada **' + METODE[m].toLowerCase() + '**, langkah pertama adalah mengandaikan ….', ok: [OPSI[m], 'Benar.'],
        bad: Object.keys(OPSI).filter((x) => x !== m).map((x) => [OPSI[x], x === 'balik' ? 'Mengandaikan kesimpulan berarti berputar.' : 'Itu awal metode lain.']),
        intuition: 'Langsung mulai dari sebab, kontraposisi mulai dari akibat yang disangkal, kontradiksi mulai dari sebab ditambah akibat yang disangkal.', steps: ['Tulis $p$ dan $q$.', 'Untuk ' + METODE[m].toLowerCase() + ', andaikan: ' + OPSI[m] + '.'], hints: ['Ingat $p\\to q\\equiv\\neg q\\to\\neg p$.', 'Kontradiksi menyangkal seluruh implikasi.'], check: () => true });
    },
    sangkal(r, lv) {
      const k = r.int(2, lv === 1 ? 6 : 12), c = r.int(0, lv === 1 ? 4 : 15);
      // klaim: n^2 > k n - c untuk semua n asli
      const salah = (n) => !(n * n > k * n - c), semua = deret(60, 1), s = semua.filter(salah), benar = semua.filter((n) => !salah(n));
      if (!s.length) return PB.sangkal(r, lv);
      const ans = r.pick(s);
      return SD.num(r, { stem: 'Klaim: "untuk semua bilangan asli $n$ berlaku $n^2>' + k + 'n' + (c ? '-' + c : '') + '$". Bilangan $n$ yang menjadi **contoh penyangkal** adalah ….', ans,
        wrong: r.shuffle(benar.slice(0, 30)).slice(0, 5).map((v) => [v, 'Untuk $n=' + v + '$ klaimnya masih benar.']),
        okWhy: 'Benar. Klaim gagal di $n=' + ans + '$.', intuition: 'Untuk menyangkal "untuk semua", cukup **satu** contoh yang gagal.', steps: ['Uji $n=' + ans + '$: ruas kiri $' + ans * ans + '$, ruas kanan $' + (k * ans - c) + '$.', 'Ketaksamaannya salah, jadi klaim tersangkal.'], hints: ['Coba masukkan tiap pilihan.', 'Cari yang membuat ruas kiri tidak lebih besar.'],
        check: () => (salah(ans) ? ans : -1), typed: false });
    },
    perangko(r, lv) {
      const [a, b] = r.pick(lv < 3 ? [[2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7]] : [[4, 7], [5, 6], [5, 7], [3, 11], [4, 9], [5, 8], [7, 8]]), bisa = (n) => { for (let x = 0; x * a <= n; x++) if ((n - x * a) % b === 0) return true; return false; };
      const tanya = r.pick(['mulai', 'dasar', 'cara']), batas = a * b - a - b + 1;
      if (tanya === 'cara') {
        const n = r.int(batas, batas + 40); let x = 0; while ((n - x * a) % b !== 0) x++;
        return SD.num(r, { stem: 'Nilai $' + n + '$ dibentuk dari perangko $' + a + '$ dan $' + b + '$. Banyak perangko $' + a + '$ **paling sedikit** yang dipakai adalah ….', ans: x,
          wrong: [[Math.floor(n / a), 'Sisanya harus bisa ditutup perangko ' + b + '.'], [x + b, 'Itu cara lain, tetapi bukan yang paling sedikit.'], [x + 1, 'Sisanya tidak habis dibagi ' + b + '.'], [(n - x * a) / b, 'Itu banyak perangko ' + b + '.']],
          okWhy: 'Benar.', intuition: 'Coba pakai 0, 1, 2, … perangko kecil sampai sisanya habis dibagi perangko satunya.', steps: ['Cari $x$ terkecil agar $' + n + '-' + a + 'x$ habis dibagi $' + b + '$.', '$x=' + x + '$.'], hints: ['Mulai dari $x=0$.', 'Periksa sisa baginya.'],
          check: () => deret(n).find((i) => (n - i * a) % b === 0 && n - i * a >= 0) });
      }
      const ans = tanya === 'mulai' ? batas : a;
      return SD.num(r, { stem: tanya === 'mulai' ? 'Dengan perangko $' + a + '$ dan $' + b + '$, bilangan terkecil $N$ sehingga **semua** nilai $n\\ge N$ bisa dibentuk adalah ….' : 'Untuk membuktikan dengan **induksi kuat** (langkah $n\\to n+' + a + '$) bahwa semua $n\\ge ' + batas + '$ bisa dibentuk dari $' + a + '$ dan $' + b + '$, banyak kasus basis berurutan yang diperlukan adalah ….', ans,
        wrong: tanya === 'mulai' ? [[a * b - a - b, 'Nilai itu justru yang terbesar yang **tidak** bisa dibentuk.'], [a * b, 'Terlalu besar.'], [a + b, 'Ada nilai di atasnya yang belum bisa dibentuk.']] : [[1, 'Satu basis tidak cukup karena langkahnya sejauh ' + a + '.'], [b + 1, 'Kelebihan.'], [a - 1, 'Ada satu sisa yang tidak terjangkau.'], [batas, 'Itu titik mulainya.']],
        okWhy: 'Benar.', intuition: 'Induksi kuat boleh memakai semua kasus sebelumnya. Kalau langkahnya sejauh $' + a + '$, perlu $' + a + '$ kasus awal berurutan.',
        steps: tanya === 'mulai' ? ['Nilai terbesar yang tidak bisa dibentuk: $' + a + R`\cdot` + b + '-' + a + '-' + b + '=' + (batas - 1) + '$.', 'Jadi $N=' + batas + '$.'] : ['Dari $n$ ke $n+' + a + '$ cukup menambah satu perangko $' + a + '$.', 'Basisnya harus menutup $' + a + '$ nilai berurutan.'], hints: ['Daftar nilai yang bisa dibentuk.', 'Perhatikan jarak langkahnya.'],
        check: () => { if (tanya === 'dasar') return new Set(deret(a, batas).map((n) => n % a)).size; let t = 0; for (let n = 1; n < 400; n++) if (!bisa(n)) t = n; return t + 1; } });
    },
  };

  // ---------- floor dan ceiling ----------
  const des = (v) => SD.dtex(v);
  const FL = {
    nilai(r, lv) {
      const atas = r.chance(0.5), v = (r.int(lv === 1 ? 1 : -20, 20) * 10 + r.int(1, 9)) / 10, ans = atas ? Math.ceil(v) : Math.floor(v), lam = atas ? R`\lceil ` + des(v) + R`\rceil` : R`\lfloor ` + des(v) + R`\rfloor`;
      return SD.num(r, { stem: 'Nilai $' + lam + '$ adalah ….', ans, allowNeg: true,
        wrong: [[atas ? ans - 1 : ans + 1, atas ? 'Itu floor; ceiling membulatkan ke atas.' : 'Itu ceiling; floor membulatkan ke bawah.'], [Math.trunc(v), 'Untuk bilangan negatif, "membuang koma" tidak sama dengan membulatkan ke ' + (atas ? 'atas' : 'bawah') + '.'], [Math.round(v), 'Ini bukan pembulatan biasa.'], [-ans, 'Tandanya terbalik.'], [atas ? ans + 1 : ans - 1, 'Kelewat satu langkah dari bilangan bulat terdekat di ' + (atas ? 'atas.' : 'bawah.')], [atas ? ans - 2 : ans + 2, 'Bilangan itu terlalu jauh dari nilai aslinya.'], [ans + 3, 'Bilangan itu terlalu jauh dari nilai aslinya.']],
        okWhy: 'Benar.', intuition: 'Floor: bilangan bulat terbesar yang **tidak melebihi** $x$. Ceiling: bilangan bulat terkecil yang **tidak kurang** dari $x$.',
        steps: ['$' + des(v) + '$ berada di antara $' + Math.floor(v) + '$ dan $' + (Math.floor(v) + 1) + '$.', 'Ambil yang di ' + (atas ? 'atas' : 'bawah') + ': $' + ans + '$.'], hints: ['Bayangkan garis bilangan.', atas ? 'Naik ke bilangan bulat.' : 'Turun ke bilangan bulat.'],
        check: () => { let n = -100; if (atas) { while (n < v) n++; return n; } while (n + 1 <= v) n++; return n; } });
    },
    gabung(r, lv) {
      const a = (r.int(-9, 9) * 10 + r.int(1, 9)) / 10, b = (r.int(-9, 9) * 10 + r.int(1, 9)) / 10, k = lv === 1 ? 1 : r.int(2, 5), ans = Math.floor(a) + k * Math.ceil(b);
      return SD.num(r, { stem: 'Nilai $\\lfloor ' + des(a) + '\\rfloor+' + (k === 1 ? '' : k) + '\\lceil ' + des(b) + '\\rceil$ adalah ….', ans, allowNeg: true,
        wrong: [[Math.ceil(a) + k * Math.floor(b), 'Floor dan ceiling tertukar.'], [Math.floor(a) + k * Math.floor(b), 'Suku kedua memakai ceiling.'], [Math.floor(a + k * b), 'Bulatkan tiap suku dulu, baru dijumlahkan.'], [Math.ceil(a) + k * Math.ceil(b), 'Suku pertama memakai floor.']],
        okWhy: 'Benar.', intuition: 'Selesaikan tiap pembulatan sendiri-sendiri, baru dihitung.', steps: ['$\\lfloor ' + des(a) + '\\rfloor=' + Math.floor(a) + '$ dan $\\lceil ' + des(b) + '\\rceil=' + Math.ceil(b) + '$.', 'Hasilnya $' + ans + '$.'], hints: ['Floor ke bawah.', 'Ceiling ke atas.'],
        check: () => -Math.ceil(-a) - k * Math.floor(-b) });
    },
    terapan(r, lv) {
      const k = r.int(lv === 1 ? 3 : 6, lv === 1 ? 12 : 48), n = r.int(40, lv === 1 ? 150 : 900), butuh = r.chance(0.5), [benda, wadah] = r.pick([['siswa', 'bus'], ['buku', 'kardus'], ['paket data', 'kiriman'], ['telur', 'baki'], ['berkas', 'folder']]), ans = butuh ? Math.ceil(n / k) : Math.floor(n / k);
      return SD.num(r, { stem: 'Ada $' + n + '$ ' + benda + ' dan satu ' + wadah + ' memuat $' + k + '$. ' + (butuh ? 'Banyak ' + wadah + ' yang **dibutuhkan** agar semua terangkut adalah ….' : 'Banyak ' + wadah + ' yang bisa **terisi penuh** adalah ….'), ans,
        wrong: [[butuh ? Math.floor(n / k) : Math.ceil(n / k), butuh ? 'Sisanya belum punya tempat.' : 'Yang terakhir tidak penuh.'], [n % k, 'Itu sisa pembagiannya.'], [ans + 1, 'Kelebihan satu.'], [ans - 1, 'Kurang satu.'], [k, 'Itu kapasitas satu ' + wadah + '.'], [ans + 2, 'Kelebihan dua.'], [n - k, 'Harus dibagi, bukan dikurangi.']],
        okWhy: 'Benar.', intuition: '"Dibutuhkan" berarti bulatkan ke atas, "penuh" berarti bulatkan ke bawah.', steps: ['$' + n + '\\div ' + k + '=' + Math.floor(n / k) + '$ sisa $' + (n % k) + '$.', 'Jadi $' + (butuh ? R`\lceil ` : R`\lfloor `) + R`\tfrac{` + n + '}{' + k + '}' + (butuh ? R`\rceil` : R`\rfloor`) + '=' + ans + '$.'], hints: ['Bagi dulu.', 'Apa yang terjadi pada sisanya?'],
        check: () => { let w = 0, s = n; while (butuh ? s > 0 : s >= k) { s -= k; w++; } return w; } });
    },
    kelipatan(r, lv) {
      const d = r.int(3, 25), a = lv === 1 ? 1 : r.int(20, 200), b = a + r.int(100, 900), ans = Math.floor(b / d) - Math.floor((a - 1) / d);
      return SD.num(r, { stem: 'Banyak bilangan bulat dari $' + a + '$ sampai $' + b + '$ yang habis dibagi $' + d + '$ adalah ….', ans,
        wrong: [[Math.floor(b / d), 'Kelipatan di bawah batas bawah harus dikurangi.'], [Math.floor((b - a) / d), 'Pakai dua floor yang terpisah.'], [ans + 1, 'Kelebihan satu.'], [ans - 1, 'Kurang satu.']],
        okWhy: 'Benar.', intuition: '$\\lfloor N/d\\rfloor$ menghitung banyak kelipatan $d$ dari $1$ sampai $N$.', steps: ['$\\lfloor ' + b + '/' + d + '\\rfloor=' + Math.floor(b / d) + '$.', 'Kurangi $\\lfloor ' + (a - 1) + '/' + d + '\\rfloor=' + Math.floor((a - 1) / d) + '$, hasilnya $' + ans + '$.'], hints: ['Hitung kelipatan sampai batas atas.', 'Buang yang sebelum batas bawah.'],
        check: () => { let t = 0; for (let i = a; i <= b; i++) if (i % d === 0) t++; return t; } });
    },
  };

  // ---------- gerbang logika ----------
  const G = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b) };
  const NG = Object.keys(G), t = (s) => R`\text{` + s + '}';
  const EMPAT = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const pola = (f) => EMPAT.map(([a, b]) => f(a, b)).join('');
  const GB = {
    nama(r) {
      const g = r.pick(NG), h = r.pick([['A', 'B'], ['x', 'y'], ['p', 'q'], ['a', 'b'], ['X', 'Y'], ['m', 'n']]), out = pola(G[g]);
      return DK.teks(r, { stem: 'Untuk masukan $(' + h.join(',') + ')=00,01,10,11$, sebuah gerbang mengeluarkan $' + out.split('').join(',') + '$. Gerbang itu adalah ….', ok: [g, 'Benar.'],
        bad: r.shuffle(NG.filter((x) => x !== g)).slice(0, 4).map((x) => [x, 'Keluaran ' + x + ' adalah ' + pola(G[x]).split('').join(',') + '.']),
        intuition: 'AND butuh keduanya 1, OR cukup salah satu, XOR butuh keduanya berbeda; awalan N berarti kebalikannya.', steps: ['Susun tabel keluarannya.', 'Pola $' + out + '$ adalah ' + g + '.'], hints: ['Kapan keluarannya 1?', 'Apakah ini kebalikan gerbang dasar?'],
        check: () => NG.filter((x) => pola(G[x]) === out).length === 1 });
    },
    tabel(r, lv) {
      const g1 = r.pick(NG), g2 = r.pick(NG), nA = lv > 1 && r.chance(0.5), nB = lv === 3 && r.chance(0.5);
      const kiri = nA ? t('NOT ') + 'A' : 'A', kanan = nB ? t('NOT ') + 'B' : 'B';
      const f = (a, b) => G[g2](G[g1](nA ? 1 - a : a, nB ? 1 - b : b), a), out = pola(f);
      const ekspr = t(g2) + R`\big(` + t(g1) + '(' + kiri + ',' + kanan + '),\\,A' + R`\big)`;
      const calon = r.shuffle(deret(16).map((m) => m.toString(2).padStart(4, '0')).filter((s) => s !== out)).slice(0, 4);
      return DK.tex(r, { stem: 'Keluaran $' + ekspr + '$ untuk $(A,B)=00,01,10,11$ secara berurutan adalah ….', ok: [t(out), 'Benar.'], bad: calon.map((s) => [t(s), 'Hitung ulang gerbang bagian dalam dulu, baru gerbang luar.']),
        intuition: 'Rangkaian dibaca dari dalam ke luar: keluaran satu gerbang menjadi masukan gerbang berikutnya.', steps: ['Gerbang dalam ' + g1 + ' menghasilkan $' + EMPAT.map(([a, b]) => G[g1](nA ? 1 - a : a, nB ? 1 - b : b)).join('') + '$.', 'Dimasukkan ke ' + g2 + ' bersama $A$: $' + out + '$.'], hints: ['Buat tabel 4 baris.', 'Kerjakan kolom gerbang dalam dulu.'],
        check: () => EMPAT.every(([a, b], i) => Number(out[i]) === f(a, b)) });
    },
    bit(r, lv) {
      const n = lv === 1 ? 4 : lv === 2 ? 6 : 8, x = deret(n).map(() => r.int(0, 1)), y = deret(n).map(() => r.int(0, 1)), g = r.pick(lv === 1 ? ['AND', 'OR', 'XOR'] : ['XOR', 'NAND', 'NOR', 'XNOR']);
      const op = (f) => x.map((v, i) => f(v, y[i])).join(''), out = op(G[g]), sx = x.join(''), sy = y.join('');
      const calon = [...new Set(NG.filter((k) => k !== g).map((k) => op(G[k])).concat([sx, sy, out.split('').reverse().join('')]))].filter((s) => s !== out);
      if (calon.length < 3) return GB.bit(r, lv);
      return DK.tex(r, { stem: 'Hasil operasi bit $' + t(sx) + R`\ ` + t(g) + R`\ ` + t(sy) + '$ adalah ….', ok: [t(out), 'Benar.'], bad: r.shuffle(calon).slice(0, 4).map((s) => [t(s), 'Itu hasil operasi yang berbeda. Kerjakan bit per bit dengan ' + g + '.']),
        intuition: 'Operasi bit dikerjakan **posisi demi posisi**, tanpa simpanan seperti pada penjumlahan.', steps: ['Pasangkan bit pada posisi yang sama.', 'Terapkan ' + g + ': $' + out + '$.'], hints: ['Tulis berjajar atas bawah.', g === 'XOR' ? '1 bila kedua bit berbeda.' : 'Ingat tabel ' + g + '.'],
        check: () => out === deret(n).map((i) => { const a = sx[i] === '1', b = sy[i] === '1'; return Number({ AND: a && b, OR: a || b, XOR: a !== b, NAND: !(a && b), NOR: !(a || b), XNOR: a === b }[g]); }).join('') });
    },
    hitung(r, lv) {
      const g1 = r.pick(NG), g2 = r.pick(NG), g3 = lv === 1 ? null : r.pick(NG);
      const f = (a, b, c, d) => (g3 ? G[g3](G[g1](a, b), G[g2](c, d)) : G[g2](G[g1](a, b), c)), n = g3 ? 4 : 3;
      const semua = deret(1 << n).map((m) => deret(n).map((i) => (m >> i) & 1)), ans = semua.filter((v) => f(...v)).length;
      const ekspr = g3 ? t(g3) + R`\big(` + t(g1) + '(A,B),\\,' + t(g2) + R`(C,D)\big)` : t(g2) + R`\big(` + t(g1) + R`(A,B),\,C\big)`;
      return SD.num(r, { stem: 'Dari $' + (1 << n) + '$ kombinasi masukan, berapa yang membuat $' + ekspr + '$ bernilai $1$?', ans,
        wrong: [[(1 << n) - ans, 'Itu banyak kombinasi yang menghasilkan 0.'], [ans + 2, 'Ada baris yang terhitung berlebih.'], [ans - 2, 'Ada baris yang terlewat.'], [ans + 1, 'Periksa lagi tabelnya.']],
        okWhy: 'Benar.', intuition: 'Hitung dulu berapa cara gerbang dalam bernilai 1 atau 0, lalu teruskan ke gerbang luar.', steps: ['Susun $' + (1 << n) + '$ baris.', 'Baris bernilai $1$ ada $' + ans + '$.'], hints: ['Gerbang dalam dulu.', 'Kelompokkan menurut keluaran gerbang dalam.'],
        check: () => { let c = 0; for (const a of [0, 1]) for (const b of [0, 1]) for (const x of [0, 1]) for (const d of g3 ? [0, 1] : [0]) c += f(a, b, x, d); return c; } });
    },
  };

  DK.topik({ id: 'dk-inferensi', grp: 'A', title: 'Penarikan kesimpulan', blurb: 'Modus ponens, modus tollens, silogisme, resolusi, dan argumen yang tidak sah', jenis: IN, level: [['aturan', 'sah', 'simpul'], ['aturan', 'simpul', 'sah'], ['simpul', 'aturan']] });
  DK.topik({ id: 'dk-bukti', grp: 'A', title: 'Metode pembuktian', blurb: 'Bukti langsung, kontraposisi, kontradiksi, contoh penyangkal, dan induksi kuat', jenis: PB, level: [['metode', 'awal', 'sangkal'], ['awal', 'sangkal', 'perangko', 'metode'], ['perangko', 'sangkal']] });
  DK.topik({ id: 'dk-floor', grp: 'B', title: 'Fungsi floor dan ceiling', blurb: 'Pembulatan ke bawah dan ke atas beserta terapannya', jenis: FL, level: [['nilai', 'terapan', 'gabung'], ['nilai', 'gabung', 'terapan', 'kelipatan'], ['gabung', 'terapan', 'kelipatan']] });
  DK.topik({ id: 'dk-gerbang', grp: 'A', title: 'Gerbang logika', blurb: 'AND, OR, NOT, NAND, NOR, XOR, XNOR, dan operasi bit', jenis: GB, level: [['nama', 'bit', 'tabel', 'hitung'], ['tabel', 'bit', 'hitung'], ['tabel', 'bit', 'hitung']] });

  // ---------- materi ----------
  SD.materi('dk-inferensi', {
    intuisi: R`**Penarikan kesimpulan** adalah melangkah dari premis ke kesimpulan dengan pola yang selalu aman. Argumen disebut **sah** bila mustahil semua premisnya benar tetapi kesimpulannya salah. Sah bicara soal bentuk, bukan soal premisnya benar di dunia nyata.`,
    konteks: R`Menulis bukti, sistem pakar, logika pemrograman, dan memeriksa apakah sebuah alasan benar-benar nyambung.`,
    rumus: [
      [R`p\to q,\ p\ \Rightarrow\ q`, R`Sebabnya terjadi, jadi akibatnya terjadi.`, 'Modus ponens'],
      [R`p\to q,\ \neg q\ \Rightarrow\ \neg p`, R`Akibatnya tidak terjadi, jadi sebabnya tidak.`, 'Modus tollens'],
      [R`p\to q,\ q\to r\ \Rightarrow\ p\to r`, R`Implikasi bisa dirangkai.`, 'Silogisme hipotetis'],
      [R`p\vee q,\ \neg p\vee r\ \Rightarrow\ q\vee r`, R`Peubah yang berlawanan saling menghapus.`, 'Resolusi'],
    ],
    contoh: [
      { judul: 'Modus tollens', soal: R`Jika server mati, situs tidak bisa dibuka. Situs bisa dibuka. Apa kesimpulannya?`, grafik: SD.fig(tb(['p', 'q', 'p→q'], [[0, 0, 1], [0, 1, 1], [1, 0, 0], [1, 1, 1]], 'Tabel implikasi'), R`Baris dengan p→q benar dan q salah hanya punya p salah.`),
        langkah: [[R`p\to q`, 'Premis pertama.'], [R`\neg q`, 'Situs bisa dibuka.'], [R`\neg p`, 'Modus tollens.']], hasil: 'Server tidak mati.', cek: () => sah([IMP(V('p'), V('q')), N(V('q'))], N(V('p')), ['p', 'q']) },
      { judul: 'Rantai dua langkah', soal: R`Dari $p\to q$, $q\to r$, dan $p$, simpulkan $r$.`, grafik: SD.fig(tb(['langkah', 'hasil'], [['1', 'p → r'], ['2', 'r']], 'Dua aturan berurutan'), R`Gabungkan dulu, baru pakai p.`),
        langkah: [[R`p\to r`, 'Silogisme hipotetis.'], [R`p`, 'Premis ketiga.'], [R`r`, 'Modus ponens.']], hasil: R`$r$`, cek: () => sah([IMP(V('p'), V('q')), IMP(V('q'), V('r')), V('p')], V('r'), ['p', 'q', 'r']) },
    ],
    jebakan: [[R`Dari $p\to q$ dan $q$, simpulkan $p$.`, R`Tidak sah: $q$ bisa benar karena sebab lain.`], [R`Dari $p\to q$ dan $\neg p$, simpulkan $\neg q$.`, R`Tidak sah: menyangkal sebab tidak menyangkal akibat.`], [R`Argumen sah pasti kesimpulannya benar.`, R`Hanya bila premisnya juga benar.`]],
    pra: ['dk-ekuivalen', 'dk-proposisi'], lanjut: ['dk-bukti'],
  });
  SD.materi('dk-bukti', {
    intuisi: R`**Bukti** adalah alasan yang tidak menyisakan celah. **Langsung** berjalan dari sebab ke akibat, **kontraposisi** membuktikan $\neg q\to\neg p$, **kontradiksi** mengandaikan pernyataannya salah lalu menabrak hal mustahil, dan **induksi** merobohkan kartu domino satu per satu.`,
    konteks: R`Analisis kebenaran algoritma, sifat bilangan, struktur data rekursif, dan hampir semua teorema di mata kuliah lanjut.`,
    rumus: [
      [R`p\to q\equiv\neg q\to\neg p`, R`Dasar bukti kontraposisi.`, 'Kontraposisi'],
      [R`(p\wedge\neg q)\to\text{mustahil}`, R`Maka $p\to q$ benar.`, 'Kontradiksi'],
      [R`\neg\forall x\,P(x)\equiv\exists x\,\neg P(x)`, R`Satu contoh gagal sudah cukup.`, 'Contoh penyangkal'],
      [R`\big[P(1)\wedge\dots\wedge P(k)\big]\to P(k+1)`, R`Boleh memakai semua kasus sebelumnya.`, 'Induksi kuat'],
    ],
    contoh: [
      { judul: 'Bukti langsung', soal: R`Buktikan: jika $n$ genap, $n^2$ genap.`, grafik: SD.fig(tb(['n', '2', '4', '6', '8'], [['n²', 4, 16, 36, 64]], 'Polanya selalu genap'), R`Contoh hanya menguatkan dugaan, belum membuktikan.`),
        langkah: [[R`n=2k`, 'Definisi genap.'], [R`n^2=4k^2`, 'Kuadratkan.'], [R`n^2=2(2k^2)`, 'Berbentuk dua kali bilangan bulat.']], hasil: R`$n^2$ genap.`, cek: () => deret(50).every((k) => (2 * k) ** 2 % 2 === 0) },
      { judul: 'Kontraposisi', soal: R`Buktikan: jika $n^2$ genap, $n$ genap.`, grafik: SD.fig(tb(['n', '1', '3', '5', '7'], [['n²', 1, 9, 25, 49]], 'n ganjil memberi n² ganjil'), R`Itulah pernyataan kontraposisinya.`),
        langkah: [[R`n=2k+1`, 'Andaikan n tidak genap.'], [R`n^2=4k^2+4k+1`, 'Kuadratkan.'], [R`n^2=2(2k^2+2k)+1`, 'Ganjil, jadi tidak genap.']], hasil: R`Terbukti lewat kontraposisi.`, cek: () => deret(50).every((k) => (2 * k + 1) ** 2 % 2 === 1) },
    ],
    jebakan: [[R`Sudah benar untuk 100 contoh, jadi terbukti.`, R`Contoh tidak membuktikan "untuk semua".`], [R`Membuktikan $q\to p$ sebagai ganti $p\to q$.`, R`Itu konvers, bukan kontraposisi.`], [R`Induksi tanpa memeriksa basis.`, R`Tanpa domino pertama, tidak ada yang roboh.`]],
    pra: ['dk-inferensi', 'dk-kuantor'], lanjut: ['dk-pohon'],
  });
  SD.materi('dk-floor', {
    intuisi: R`**Floor** $\lfloor x\rfloor$ menjatuhkan $x$ ke bilangan bulat di bawahnya, **ceiling** $\lceil x\rceil$ menaikkannya ke bilangan bulat di atasnya. Kalau $x$ sudah bulat, keduanya sama. Grafiknya berbentuk anak tangga, karena itu disebut juga fungsi tangga.`,
    konteks: R`Menghitung banyak halaman, paket, atau bus; indeks tengah pada pencarian biner; dan contoh fungsi yang tidak kontinu di Kalkulus.`,
    rumus: [
      [R`\lfloor x\rfloor=n\iff n\le x<n+1`, R`Selang yang jatuh ke nilai yang sama.`, 'Definisi floor'],
      [R`\lceil x\rceil=n\iff n-1<x\le n`, R`Kebalikan ujungnya.`, 'Definisi ceiling'],
      [R`\lfloor -x\rfloor=-\lceil x\rceil`, R`Membalik tanda menukar keduanya.`, 'Simetri'],
      [R`\lfloor N/d\rfloor`, R`Banyak kelipatan $d$ dari $1$ sampai $N$.`, 'Menghitung kelipatan'],
    ],
    contoh: [
      { judul: 'Bilangan negatif', soal: R`Hitung $\lfloor-2{,}3\rfloor$ dan $\lceil-2{,}3\rceil$.`, grafik: SD.fig(tb(['x', '⌊x⌋', '⌈x⌉'], [['2,3', 2, 3], ['−2,3', -3, -2]], 'Bandingkan'), R`Untuk negatif, ke bawah berarti makin kecil.`),
        langkah: [[R`-3<-2{,}3<-2`, 'Apit dengan bilangan bulat.'], [R`\lfloor-2{,}3\rfloor=-3`, 'Yang di bawah.'], [R`\lceil-2{,}3\rceil=-2`, 'Yang di atas.']], hasil: R`$-3$ dan $-2$.`, cek: () => Math.floor(-2.3) === -3 && Math.ceil(-2.3) === -2 },
      { judul: 'Bus', soal: R`$130$ siswa, satu bus memuat $40$. Perlu berapa bus?`, grafik: SD.fig(tb(['bus', '1', '2', '3', '4'], [['terangkut', 40, 80, 120, 130]], 'Bus keempat tetap diperlukan'), R`Sisa 10 orang butuh tempat.`),
        langkah: [[R`130/40=3{,}25`, 'Bagi.'], [R`\lceil3{,}25\rceil`, 'Semua harus terangkut.'], [R`4`, 'Bulatkan ke atas.']], hasil: '4 bus.', cek: () => Math.ceil(130 / 40) === 4 },
    ],
    jebakan: [[R`$\lfloor-2{,}3\rfloor=-2$.`, R`Floor turun: $-3$.`], [R`$\lfloor x+y\rfloor=\lfloor x\rfloor+\lfloor y\rfloor$.`, R`Bisa beda satu, misalnya $0{,}6+0{,}6$.`], [R`Floor sama dengan pembulatan biasa.`, R`$\lfloor2{,}9\rfloor=2$, bukan $3$.`]],
    pra: ['dk-fungsi', 'sma10-real'], lanjut: ['dk-fpb'],
  });
  SD.materi('dk-gerbang', {
    intuisi: R`**Gerbang logika** adalah bentuk fisik operasi Boolean: kabel bernilai $0$ atau $1$ masuk, satu keluaran keluar. NOT membalik, AND butuh semua $1$, OR cukup satu, XOR menyala bila masukannya berbeda. NAND atau NOR saja sudah cukup untuk membangun semua gerbang lain.`,
    konteks: R`Rangkaian prosesor dan memori, penjumlah biner, enkripsi XOR, serta operator bit di bahasa pemrograman.`,
    rumus: [
      [R`\text{NAND}=\overline{AB},\quad \text{NOR}=\overline{A+B}`, R`Kebalikan AND dan OR.`, 'Gerbang universal'],
      [R`A\oplus B=\overline{A}B+A\overline{B}`, R`Bernilai $1$ bila berbeda.`, 'XOR'],
      [R`\overline{A\oplus B}=AB+\overline{A}\,\overline{B}`, R`Bernilai $1$ bila sama.`, 'XNOR'],
      [R`\overline{A}=\text{NAND}(A,A)`, R`NOT dibuat dari NAND.`, 'NOT dari NAND'],
    ],
    contoh: [
      { judul: 'Tabel XOR', soal: R`Susun keluaran XOR untuk semua masukan.`, grafik: SD.fig(tb(['A', 'B', 'XOR'], [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]], 'XOR menyala bila berbeda'), R`Dua baris tengah bernilai 1.`),
        langkah: [[R`00\to0`, 'Sama.'], [R`01,10\to1`, 'Berbeda.'], [R`11\to0`, 'Sama.']], hasil: R`$0,1,1,0$`, cek: () => pola(G.XOR) === '0110' },
      { judul: 'Penjumlah setengah', soal: R`Jumlahkan bit $1+1$ dengan gerbang.`, grafik: SD.fig(tb(['A', 'B', 'simpan', 'jumlah'], [[0, 0, 0, 0], [0, 1, 0, 1], [1, 0, 0, 1], [1, 1, 1, 0]], 'Half adder'), R`Jumlah memakai XOR, simpanan memakai AND.`),
        langkah: [[R`S=A\oplus B`, 'Digit hasil.'], [R`C=AB`, 'Simpanan.'], [R`1+1=10_2`, 'C = 1, S = 0.']], hasil: R`$10_2$`, cek: () => G.XOR(1, 1) === 0 && G.AND(1, 1) === 1 },
    ],
    jebakan: [[R`XOR sama dengan OR.`, R`Bedanya di masukan $11$: OR memberi $1$, XOR memberi $0$.`], [R`NAND$(A,B)=\overline{A}\,\overline{B}$.`, R`Yang benar $\overline{A}+\overline{B}$.`], [R`Operasi bit ada simpanannya.`, R`Tiap posisi dikerjakan sendiri.`]],
    pra: ['dk-boolean', 'dk-proposisi'], lanjut: ['dk-boolean'],
  });
})();
