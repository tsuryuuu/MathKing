/* sma_tambah.js: teorema binomial dan distribusi normal. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const gen = (J, level) => (r, lv) => J[r.pick(level[lv - 1])](r, lv);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // contoh: [judul, soal, kepalaTabel, barisTabel, langkah, hasil, cek]
  const materi = (id, m) => SD.materi(id, Object.assign({}, m, { contoh: m.contoh.map(([judul, soal, head, rows, langkah, hasil, cek]) => ({ judul, soal, grafik: Fig.table({ head, rows, alt: judul }), langkah, hasil, cek })) }));
  const angka = (r, o) => SD.num(r, Object.assign({ okWhy: 'Benar.' }, o));

  const C = (n, k) => { let h = 1; for (let i = 1; i <= k; i++) h = (h * (n - k + i)) / i; return Math.round(h); };
  const pascal = (n) => { let b = [1]; for (let i = 0; i < n; i++) b = deret(b.length + 1).map((j) => (b[j - 1] || 0) + (b[j] || 0)); return b; };
  // koefisien (px+q)^n dengan mengalikan satu per satu
  const pang = (p, q, n) => { let c = [1]; for (let i = 0; i < n; i++) c = deret(c.length + 1).map((j) => (c[j] || 0) * q + (c[j - 1] || 0) * p); return c; };
  const BN = {
    koef(r, lv) { const n = r.int(3, [6, 8, 9][lv - 1]), k = r.int(1, n - 1), a = r.int(1, lv === 1 ? 3 : 5) * (lv === 3 && r.chance(0.5) ? -1 : 1), p = lv === 3 ? r.int(2, 3) : 1, ans = C(n, k) * p ** k * a ** (n - k), kiri = '(' + (p === 1 ? '' : p) + 'x' + (a < 0 ? '' : '+') + a + ')^{' + n + '}';
      return angka(r, { stem: 'Koefisien $x^{' + k + '}$ pada $' + kiri + '$ adalah ….', ans, allowNeg: true, wrong: [[C(n, k), 'Pangkat dari konstanta belum dikalikan.'], [C(n, k) * p ** k * a ** k, 'Pangkat konstantanya $n-k$.'], [-ans, 'Tandanya terbalik.'], [p ** k * a ** (n - k), 'Koefisien binomialnya terlupa.'], [ans * 2, 'Periksa lagi perkaliannya.']], intuition: 'Untuk mendapat $x^k$, pilih $x$ dari $k$ kurung dan konstanta dari sisanya. Banyak cara memilihnya $C(n,k)$.', steps: ['Suku: $\\binom{' + n + '}{' + k + '}(' + (p === 1 ? '' : p) + 'x)^{' + k + '}(' + a + ')^{' + (n - k) + '}$.', 'Koefisiennya $' + ans + '$.'], hints: ['Pangkat kedua suku berjumlah $n$.', 'Hitung $C(n,k)$ dulu.'], check: () => pang(p, a, n)[k] }); },
    segitiga(r, lv) { const n = r.int(4, [10, 14, 18][lv - 1]), k = r.int(2, n - 2);
      return angka(r, { stem: 'Nilai $\\binom{' + n + '}{' + k + '}$ (baris ke-' + n + ' segitiga Pascal) adalah ….', ans: C(n, k), wrong: [[C(n - 1, k), 'Itu baris di atasnya.'], [C(n, k - 1), 'Itu tetangga kirinya.'], [n * k, 'Bukan perkalian biasa.'], [C(n + 1, k), 'Itu baris di bawahnya.']], intuition: 'Tiap angka di segitiga Pascal adalah jumlah dua angka di atasnya.', steps: ['$\\binom{n}{k}=\\dfrac{n!}{k!\\,(n-k)!}$.', 'Hasilnya $' + C(n, k) + '$.'], hints: ['Manfaatkan simetri $\\binom{n}{k}=\\binom{n}{n-k}$.', 'Coret faktorial yang sama.'], check: () => pascal(n)[k] }); },
    jumlah(r, lv) { const n = r.int(3, [6, 7, 9][lv - 1]), p = r.int(1, 5), a = r.int(1, 5) * (lv === 3 && r.chance(0.5) ? -1 : 1), ans = (p + a) ** n;
      return angka(r, { stem: 'Jumlah semua koefisien pada penjabaran $(' + (p === 1 ? '' : p) + 'x' + (a < 0 ? '' : '+') + a + ')^{' + n + '}$ adalah ….', ans, allowNeg: true, wrong: [[2 ** n, 'Itu untuk $(x+1)^n$.'], [p ** n + a ** n, 'Suku-suku tengah terlupa.'], [(p - a) ** n, 'Substitusikan $x=1$, bukan $x=-1$.'], [(p + a) * n, 'Itu perkalian, seharusnya pangkat.']], intuition: 'Memasukkan $x=1$ membuat tiap suku tinggal koefisiennya.', steps: ['Substitusikan $x=1$.', '$(' + p + (a < 0 ? '' : '+') + a + ')^{' + n + '}=' + ans + '$.'], hints: ['Tidak perlu menjabarkan.', 'Pilih nilai $x$ yang tepat.'], check: () => pang(p, a, n).reduce((s, v) => s + v, 0) }); },
  };
  SD.topic({ id: 'sma11-binomial', cls: 11, title: 'Teorema binomial dan segitiga Pascal', blurb: 'Koefisien suku, jumlah koefisien, dan pola segitiga Pascal', gen: gen(BN, [['koef', 'segitiga', 'jumlah'], ['koef', 'segitiga', 'jumlah'], ['koef', 'segitiga', 'jumlah']]) });
  materi('sma11-binomial', {
    intuisi: 'Menjabarkan $(a+b)^n$ artinya memilih $a$ atau $b$ dari setiap kurung. Suku $a^{n-k}b^k$ muncul sebanyak cara memilih $k$ kurung yang memberi $b$, yaitu $\\binom{n}{k}$. Angka-angka itu tersusun rapi sebagai **segitiga Pascal**.',
    konteks: 'Menjabarkan pangkat tanpa mengali berulang, peluang binomial, dan hampiran.',
    rumus: [[R`(a+b)^n=\sum_{k=0}^{n}\binom{n}{k}a^{n-k}b^k`, 'Jumlah semua cara memilih.', 'Teorema binomial'], [R`\binom{n}{k}=\binom{n-1}{k-1}+\binom{n-1}{k}`, 'Aturan segitiga Pascal.', 'Rekursi']],
    contoh: [
      ['Koefisien', R`Koefisien $x^2$ pada $(x+2)^4$?`, ['k', 'C(4,k)'], [[0, 1], [1, 4], [2, 6]], [[R`\binom{4}{2}=6`, 'Cara memilih.'], [R`2^{2}=4`, 'Pangkat konstanta.'], [R`6\cdot4=24`, 'Kalikan.']], '24', () => pang(1, 2, 4)[2] === 24],
      ['Jumlah koefisien', R`Jumlah koefisien $(2x+1)^3$?`, ['Suku', 'Koefisien'], [['x³', 8], ['x²', 12], ['x', 6], ['1', 1]], [['x=1', 'Substitusi.'], [R`(2+1)^3`, 'Hitung.'], ['=27', 'Sama dengan 8+12+6+1.']], '27', () => pang(2, 1, 3).reduce((s, v) => s + v, 0) === 27],
    ],
    jebakan: [[R`$(a+b)^n=a^n+b^n$.`, 'Suku tengahnya tidak boleh hilang.'], ['Konstanta tidak ikut dipangkatkan.', 'Konstanta dipangkatkan n−k.'], ['Baris pertama segitiga adalah baris 1.', 'Dihitung mulai baris 0.']],
    pra: ['sma11-polinom'], lanjut: ['sma12-pencacahan'],
  });

  const NM = {
    z(r, lv) { const mu = r.int(40, 90), s = r.pick(lv === 1 ? [5, 10] : [2, 4, 5, 8, 10]), z = lv === 1 ? r.int(1, 3) : r.int(-3, 3) || 2, x = mu + z * s;
      return angka(r, { stem: 'Data berdistribusi normal dengan $\\mu=' + mu + '$ dan $\\sigma=' + s + '$. Skor baku ($z$) dari $x=' + x + '$ adalah ….', ans: z, allowNeg: true, wrong: [[-z, 'Urutannya $x-\\mu$.'], [x - mu, 'Belum dibagi simpangan baku.'], [z + 1, 'Hitung ulang.'], [z - 1, 'Hitung ulang.']], intuition: '$z$ menyatakan berapa simpangan baku jarak $x$ dari rata-rata.', steps: ['$z=\\dfrac{x-\\mu}{\\sigma}=\\dfrac{' + x + '-' + mu + '}{' + s + '}$.', '$z=' + z + '$.'], hints: ['Kurangi dulu dengan rata-rata.', 'Lalu bagi.'], check: () => (x - mu) / s }); },
    x(r, lv) { const mu = r.int(40, 160), s = r.int(2, 12), z = lv === 1 ? r.int(1, 3) : r.int(-3, 3) || -2, x = mu + z * s;
      return angka(r, { stem: 'Untuk $\\mu=' + mu + '$ dan $\\sigma=' + s + '$, nilai $x$ yang punya $z=' + z + '$ adalah ….', ans: x, wrong: [[mu - z * s, 'Tanda $z$ terbalik.'], [mu + z, '$z$ harus dikali $\\sigma$.'], [x + s, 'Kelebihan satu simpangan baku.'], [x - s, 'Kurang satu simpangan baku.']], intuition: 'Mulai dari rata-rata, lalu melangkah $z$ kali simpangan baku.', steps: ['$x=\\mu+z\\sigma$.', '$x=' + x + '$.'], hints: ['Balik rumus $z$.', 'Perhatikan tandanya.'], check: () => z * s + mu }); },
    persen(r, lv) { const mu = r.int(40, 120), s = r.int(3, 12), k = r.int(1, lv === 1 ? 2 : 3), jenis = r.pick(lv === 1 ? ['antara'] : ['antara', 'atas', 'bawah']), n = r.pick([1000, 2000, 10000]);
      const P = { 1: 68, 2: 95, 3: 99.7 }[k], persen = jenis === 'antara' ? P : (100 - P) / 2, ans = Math.round((persen / 100) * n), tanya = { antara: 'antara $' + (mu - k * s) + '$ dan $' + (mu + k * s) + '$', atas: 'di atas $' + (mu + k * s) + '$', bawah: 'di bawah $' + (mu - k * s) + '$' }[jenis];
      return angka(r, { stem: 'Nilai $' + n + '$ orang berdistribusi normal, $\\mu=' + mu + '$, $\\sigma=' + s + '$. Dengan aturan 68–95–99,7, banyak orang yang nilainya ' + tanya + ' kira-kira ….', ans, wrong: [[Math.round((P / 100) * n) === ans ? Math.round(((100 - P) / 100) * n) : Math.round((P / 100) * n), 'Perhatikan daerah mana yang ditanyakan.'], [Math.round(((100 - P) / 100) * n) === ans ? n / 2 : Math.round(((100 - P) / 100) * n), 'Itu gabungan kedua ekor.'], [ans + n / 100, 'Periksa persentasenya.'], [n - ans, 'Itu daerah sisanya.']], intuition: 'Sekitar 68% data berada dalam 1σ, 95% dalam 2σ, dan 99,7% dalam 3σ. Kurvanya simetris.', steps: ['Batasnya berjarak $' + k + '\\sigma$ dari rata-rata.', 'Persentasenya $' + KC.dec(persen, 2) + '\\%$, jadi $' + ans + '$ orang.'], hints: ['Berapa simpangan baku jaraknya?', 'Ekor kiri dan kanan sama besar.'], check: () => Math.round((n * persen) / 100) }); },
  };
  SD.topic({ id: 'sma12-normal', cls: 12, title: 'Distribusi normal dan skor z', blurb: 'Skor baku, aturan 68–95–99,7, dan membaca kurva lonceng', gen: gen(NM, [['z', 'x', 'persen'], ['z', 'x', 'persen'], ['z', 'x', 'persen']]) });
  materi('sma12-normal', {
    intuisi: 'Banyak data alam menumpuk di sekitar rata-rata dan makin jarang ke pinggir, membentuk **kurva lonceng**. Rata-rata $\\mu$ menentukan pusatnya, simpangan baku $\\sigma$ menentukan lebarnya. **Skor z** menyatakan posisi sebuah nilai dalam satuan simpangan baku.',
    konteks: 'Membandingkan nilai ujian yang berbeda skala, kendali mutu, dan dasar statistika inferensial.',
    rumus: [[R`z=\dfrac{x-\mu}{\sigma}`, 'Jarak dari rata-rata dalam satuan simpangan baku.', 'Skor baku'], [R`P(|z|\le1)\approx68\%,\ P(|z|\le2)\approx95\%`, 'Aturan empiris.', '68–95–99,7']],
    contoh: [
      ['Skor z', R`$\mu=70$, $\sigma=8$, $x=86$. Nilai $z$?`, ['x', 'μ', 'σ'], [[86, 70, 8]], [['86-70=16', 'Jarak dari rata-rata.'], ['16/8', 'Bagi simpangan baku.'], ['z=2', 'Dua σ di atas rata-rata.']], '2', () => (86 - 70) / 8 === 2],
      ['Aturan empiris', 'Dari 1000 data normal, berapa yang berada dalam 1σ?', ['Rentang', 'Persen'], [['1σ', '68'], ['2σ', '95'], ['3σ', '99,7']], [['1σ', 'Rentang.'], [R`68\%`, 'Aturan.'], [R`0{,}68\times1000=680`, 'Hitung.']], '680', () => Math.round(0.68 * 1000) === 680],
    ],
    jebakan: [['z negatif berarti salah hitung.', 'Artinya nilai berada di bawah rata-rata.'], ['Aturan 68–95–99,7 berlaku untuk semua data.', 'Hanya untuk data yang mendekati normal.'], ['Di atas μ+σ ada 32% data.', 'Hanya 16%; 32% adalah kedua ekor.']],
    pra: ['sma12-inferensial'], lanjut: [],
  });
})();
