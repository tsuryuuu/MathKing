/* mul_tambah.js: vektor di ruang, fungsi vektor, koordinat silinder dan bola. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const gen = (J, level) => (r, lv) => J[r.pick(level[lv - 1])](r, lv);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // contoh: [judul, soal, kepalaTabel, barisTabel, langkah, hasil, cek]
  const materi = (id, m) => SD.materi(id, Object.assign({}, m, { contoh: m.contoh.map(([judul, soal, head, rows, langkah, hasil, cek]) => ({ judul, soal, grafik: Fig.table({ head, rows, alt: judul }), langkah, hasil, cek })) }));
  const angka = (r, o) => SD.num(r, Object.assign({ okWhy: 'Benar.' }, o));

  const topik = (id, title, blurb, J) => { const k = Object.keys(J); KC.register({ id, group: 'multi', title, blurb, materi: { ringkas: blurb, rumus: [], salah: [] }, gen: gen(J, [k, k, k]) }); };
  const kof = (k) => (k === 1 ? '' : k === -1 ? '-' : k);
  const vek = (v) => '(' + v.join(',') + ')';
  const acak = (r, m) => [r.int(-m, m), r.int(-m, m), r.int(-m, m)];
  const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const NORMAL = [[1, 2, 2], [2, 3, 6], [2, 6, 9], [1, 4, 8], [4, 4, 7], [2, 2, 1], [6, 2, 3]];
  const M = [4, 6, 9];
  topik('mul-ruang', 'Perkalian silang, garis, dan bidang', 'Vektor normal, persamaan bidang, luas jajargenjang, dan jarak titik ke bidang', {
    silang(r, lv) { const a = acak(r, M[lv - 1]), b = acak(r, M[lv - 1]), c = silang(a, b), t = (v) => ({ tex: vek(v) });
      const lain = [c.map((v) => -v), [c[0], -c[1], c[2]], [a[0] * b[0], a[1] * b[1], a[2] * b[2]], [c[1], c[2], c[0]], [c[0] + 1, c[1], c[2]], [c[0], c[1], c[2] - 2]].filter((v) => vek(v) !== vek(c));
      return SD.mc(r, { stem: 'Untuk $a=' + vek(a) + '$ dan $b=' + vek(b) + '$, hasil $a\\times b$ adalah ….', ok: Object.assign(t(c), { why: 'Benar, tegak lurus terhadap $a$ dan $b$.' }), bad: lain.map((v) => Object.assign(t(v), { why: 'Periksa urutan dan tanda tiap komponen.' })), accept: null, intuition: '$a\\times b$ menghasilkan vektor yang tegak lurus terhadap keduanya.', steps: ['Komponen $x$: $a_2b_3-a_3b_2$, lalu berputar.', 'Hasil $' + vek(c) + '$.'], hints: ['Komponen tengah sering salah tanda.', 'Cek: hasil kali titik dengan $a$ harus $0$.'], check: () => dot(c, a) === 0 && dot(c, b) === 0 }); },
    bidang(r, lv) { const n = [r.int(1, M[lv - 1]), r.int(-M[lv - 1], M[lv - 1]), r.int(-M[lv - 1], M[lv - 1])], p = acak(r, 6), d = dot(n, p), pr = (c, v) => (c ? (c < 0 ? '-' : '+') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + v : '');
      return angka(r, { stem: 'Bidang melalui $P' + vek(p) + '$ dengan normal $n=' + vek(n) + '$ ditulis $' + (n[0] === 1 ? '' : n[0]) + 'x' + pr(n[1], 'y') + pr(n[2], 'z') + '=d$. Nilai $d$ adalah ….', ans: d, allowNeg: true, wrong: [[-d, 'Tanda $d$ terbalik.'], [p[0] + p[1] + p[2], 'Koordinat titik harus dikali komponen normal.'], [d + n[0], 'Hitung ulang.'], [d - 2, 'Hitung ulang.']], intuition: 'Semua titik di bidang punya hasil kali titik yang sama dengan normalnya.', steps: ['$d=n\\cdot P$.', '$d=' + d + '$.'], hints: ['Masukkan titik ke persamaan.', 'Perhatikan tanda negatif.'], check: () => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] }); },
    jarak(r, lv) { const n = r.shuffle(r.pick(NORMAL)), L = Math.hypot(...n), p = acak(r, M[lv - 1]), k = r.int(1, 2 + lv), d = dot(n, p) - k * L * (r.chance(0.5) ? 1 : -1);
      return angka(r, { stem: 'Jarak titik $' + vek(p) + '$ ke bidang $' + kof(n[0]) + 'x+' + kof(n[1]) + 'y+' + kof(n[2]) + 'z=' + d + '$ adalah ….', ans: k, wrong: [[k * L, 'Belum dibagi panjang normal.'], [k + 1, 'Hitung ulang.'], [k * 2, 'Periksa panjang normalnya.'], [L, 'Itu panjang vektor normalnya.']], intuition: 'Jarak diukur sepanjang arah normal, jadi dibagi panjang normal.', steps: ['$|n|=' + L + '$.', 'Jarak $=\\dfrac{|n\\cdot P-d|}{|n|}=' + k + '$.'], hints: ['Hitung panjang normal.', 'Pakai nilai mutlak.'], check: () => Math.abs(dot(n, p) - d) / Math.sqrt(dot(n, n)) }); },
  });
  const TR = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]];
  topik('mul-kurva', 'Fungsi vektor dan panjang kurva ruang', 'Kecepatan, laju, dan panjang busur kurva di ruang', {
    laju(r, lv) { const n = r.pick(NORMAL), v = r.shuffle(n).map((x) => x * (r.chance(0.5) ? -1 : 1)), k = r.int(1, lv + 2), L = Math.hypot(...n) * k, c = acak(r, 9), suku = v.map((x, i) => c[i] + (x * k < 0 ? '' : '+') + kof(x * k) + 't');
      return angka(r, { stem: 'Posisi partikel $r(t)=(' + suku.join(',\\,') + ')$. Lajunya adalah ….', ans: L, wrong: [[Math.abs(v[0] + v[1] + v[2]) * k, 'Laju adalah panjang vektor, bukan jumlah komponen.'], [L * L, 'Belum diakarkan.'], [L + k, 'Hitung ulang.'], [Math.max(...n) * k, 'Itu hanya komponen terbesar.']], intuition: 'Kecepatan adalah turunan posisi; laju adalah panjangnya.', steps: ['$r\'(t)=' + vek(v.map((x) => x * k)) + '$.', 'Panjangnya $' + L + '$.'], hints: ['Turunkan tiap komponen.', 'Pakai Pythagoras tiga dimensi.'], check: () => Math.sqrt(v.reduce((s, x) => s + (x * k) ** 2, 0)) }); },
    heliks(r, lv) { const [a, b, c] = r.pick(TR.slice(0, 2 + lv * 1)), s = r.int(1, 3), N = r.int(1, lv + 3), ans = c * s * N, x = r.chance(0.5) ? [a, b] : [b, a];
      return angka(r, { stem: 'Panjang heliks $r(t)=(' + x[0] * s + '\\cos t,\\,' + x[0] * s + '\\sin t,\\,' + x[1] * s + 't)$ untuk $0\\le t\\le ' + N + '\\pi$ adalah $k\\pi$. Nilai $k$ adalah ….', ans, wrong: [[x[0] * s * N, 'Gerak ke arah $z$ belum dihitung.'], [(a + b) * s * N, 'Gabungkan dengan Pythagoras.'], [c * s, 'Belum dikali rentang $t$.'], [2 * ans, 'Periksa rentang $t$.']], intuition: 'Laju heliks tetap, jadi panjangnya laju kali lama waktu.', steps: ['Laju $=\\sqrt{' + (x[0] * s) ** 2 + '+' + (x[1] * s) ** 2 + '}=' + c * s + '$.', 'Panjang $=' + c * s + '\\cdot' + N + '\\pi$.'], hints: ['Hitung $|r\'(t)|$.', 'Hasilnya konstan.'], check: () => Math.hypot(x[0] * s, x[1] * s) * N }); },
    percepatan(r, lv) { const a = r.int(1, 2 + lv), b = r.int(-4, 4) || 3, c = r.int(1, 5), t = r.int(1, 2 + lv), ans = 6 * a * t;
      return angka(r, { stem: 'Untuk $r(t)=(' + kof(a) + 't^3,\\,' + kof(b) + 't,\\,' + c + ')$, komponen $x$ dari percepatan pada $t=' + t + '$ adalah ….', ans, wrong: [[3 * a * t * t, 'Itu kecepatan, turunkan sekali lagi.'], [a * t ** 3, 'Itu posisinya.'], [6 * a, 'Nilai $t$ belum dimasukkan.'], [3 * a * t, 'Turunan $t^2$ memberi faktor 2.']], intuition: 'Percepatan adalah turunan kedua posisi.', steps: ['$x\'\'(t)=' + 6 * a + 't$.', 'Di $t=' + t + '$: $' + ans + '$.'], hints: ['Turunkan dua kali.', 'Baru masukkan $t$.'], check: () => Math.round((a * (t + 1e-3) ** 3 - 2 * a * t ** 3 + a * (t - 1e-3) ** 3) / 1e-6) }); },
  });
  topik('mul-koordinat', 'Koordinat silinder dan bola', 'Mengubah koordinat dan menghitung volume dengan sistem koordinat yang pas', {
    jari(r, lv) { const [a, b, c] = r.pick(TR), s = r.int(1, lv + 1), sx = r.chance(0.5) ? -1 : 1, z = r.int(-9, 9);
      return angka(r, { stem: 'Titik $(' + sx * a * s + ',' + b * s + ',' + z + ')$ dinyatakan dalam koordinat silinder $(r,\\theta,z)$. Nilai $r$ adalah ….', ans: c * s, wrong: [[(a + b) * s, 'Bukan dijumlahkan.'], [c * c * s * s, 'Belum diakarkan.'], [Math.abs(z), 'Itu tinggi $z$.'], [c * s + 1, 'Hitung ulang.']], intuition: '$r$ adalah jarak ke sumbu $z$.', steps: ['$r=\\sqrt{x^2+y^2}$.', '$r=' + c * s + '$.'], hints: ['Abaikan $z$.', 'Pythagoras.'], check: () => Math.hypot(a * s, b * s) }); },
    rho(r, lv) { const n = r.shuffle(r.pick(NORMAL)), s = r.int(1, lv + 2), v = n.map((x) => x * s * (r.chance(0.5) ? -1 : 1)), ans = Math.hypot(...n) * s;
      return angka(r, { stem: 'Dalam koordinat bola, nilai $\\rho$ titik $' + vek(v) + '$ adalah ….', ans, wrong: [[Math.abs(v[0] + v[1] + v[2]), 'Bukan dijumlahkan.'], [ans * ans, 'Belum diakarkan.'], [ans + s, 'Hitung ulang.'], [ans - 1, 'Hitung ulang.']], intuition: '$\\rho$ adalah jarak ke titik asal.', steps: ['$\\rho=\\sqrt{x^2+y^2+z^2}$.', '$\\rho=' + ans + '$.'], hints: ['Kuadratkan tiap komponen.', 'Akarkan jumlahnya.'], check: () => Math.sqrt(dot(v, v)) }); },
    volume(r, lv) { const bola = r.chance(0.4), a = r.int(2, 4 + lv * 3), h = r.int(1, 4 + lv * 3);
      if (bola) { const R0 = 3 * r.int(1, 2 + lv * 3), ans = (4 * R0 ** 3) / 3;
        return angka(r, { stem: 'Volume bola $\\rho\\le ' + R0 + '$, yaitu $\\int_0^{2\\pi}\\int_0^{\\pi}\\int_0^{' + R0 + '}\\rho^2\\sin\\varphi\\,d\\rho\\,d\\varphi\\,d\\theta$, sama dengan $k\\pi$. Nilai $k$ adalah ….', ans, wrong: [[R0 ** 3, 'Faktor $4/3$ terlupa.'], [ans / 2, 'Integral $\\sin\\varphi$ dari $0$ ke $\\pi$ bernilai $2$.'], [4 * R0 * R0, 'Itu luas permukaannya.'], [ans * 2, 'Periksa batas integral.']], intuition: 'Faktor $\\rho^2\\sin\\varphi$ adalah ukuran kotak kecil di koordinat bola.', steps: ['$\\int\\rho^2 d\\rho=\\tfrac{' + R0 ** 3 + '}{3}$.', 'Dikali $2\\cdot2\\pi$: $' + ans + '\\pi$.'], hints: ['Kerjakan satu per satu.', 'Hasilnya sama dengan rumus bola.'], check: () => (R0 ** 3 / 3) * 4 }); }
      const ans = a * a * h;
      return angka(r, { stem: 'Volume $\\int_0^{2\\pi}\\int_0^{' + a + '}\\int_0^{' + h + '} r\\,dz\\,dr\\,d\\theta$ sama dengan $k\\pi$. Nilai $k$ adalah ….', ans, wrong: [[2 * ans, 'Integral $r\\,dr$ menghasilkan $r^2/2$.'], [a * h, 'Faktor $r$ membuat jari-jari dikuadratkan.'], [ans / 2, 'Integral $\\theta$ bernilai $2\\pi$.'], [a * h * h, 'Yang dikuadratkan jari-jarinya.']], intuition: 'Di koordinat silinder, elemen volumenya $r\\,dz\\,dr\\,d\\theta$.', steps: ['$' + h + '\\cdot\\tfrac{' + a * a + '}{2}\\cdot2\\pi$.', '$k=' + ans + '$.'], hints: ['Integralkan $z$ dulu.', 'Lalu $r$, lalu $\\theta$.'], check: () => h * ((a * a) / 2) * 2 }); },
  });
  materi('mul-ruang', {
    intuisi: '**Perkalian silang** $a\\times b$ menghasilkan vektor yang tegak lurus terhadap $a$ dan $b$. Panjangnya sama dengan luas jajargenjang yang dibentuk keduanya. Karena tegak lurus, ia cocok menjadi **vektor normal** sebuah bidang.',
    konteks: 'Grafika 3D, fisika (momen gaya), menentukan bidang dari tiga titik, dan jarak di ruang.',
    rumus: [[R`a\times b=(a_2b_3-a_3b_2,\;a_3b_1-a_1b_3,\;a_1b_2-a_2b_1)`, 'Tiap komponen tidak memakai sumbunya sendiri.', 'Perkalian silang'], [R`n\cdot(X-P)=0`, 'Semua arah di bidang tegak lurus normal.', 'Persamaan bidang']],
    contoh: [
      ['Silang', R`$(1,0,0)\times(0,1,0)$?`, ['x', 'y', 'z'], [[1, 0, 0], [0, 1, 0]], [[R`x: 0\cdot0-0\cdot1=0`, 'Komponen pertama.'], [R`y: 0\cdot0-1\cdot0=0`, 'Komponen kedua.'], [R`z: 1\cdot1-0\cdot0=1`, 'Komponen ketiga.']], '(0,0,1)', () => silang([1, 0, 0], [0, 1, 0])[2] === 1],
      ['Jarak', R`Jarak $(0,0,0)$ ke $x+2y+2z=9$?`, ['n', '|n|'], [['(1,2,2)', 3]], [['|n|=3', 'Panjang normal.'], ['|0-9|=9', 'Selisih.'], ['9/3=3', 'Bagi.']], '3', () => 9 / Math.hypot(1, 2, 2) === 3],
    ],
    jebakan: [[R`$a\times b=b\times a$.`, 'Tandanya terbalik.'], ['Hasil perkalian silang adalah bilangan.', 'Hasilnya vektor; perkalian titik yang menghasilkan bilangan.'], ['Jarak ke bidang tidak perlu dibagi.', 'Harus dibagi panjang normal.']],
    pra: ['sma10-vektor'], lanjut: ['mul-kurva', 'mul-bidang'],
  });
  materi('mul-kurva', {
    intuisi: '**Fungsi vektor** $r(t)$ memberi posisi pada tiap waktu. Turunannya adalah kecepatan, panjang kecepatan adalah laju, dan mengintegralkan laju memberi **panjang kurva** yang ditempuh.',
    konteks: 'Lintasan gerak di ruang, animasi, robotika, dan fisika partikel.',
    rumus: [[R`v(t)=r'(t),\quad a(t)=r''(t)`, 'Turunkan per komponen.', 'Kecepatan dan percepatan'], [R`L=\int_a^b |r'(t)|\,dt`, 'Laju dijumlahkan sepanjang waktu.', 'Panjang busur']],
    contoh: [
      ['Laju', R`$r(t)=(t,2t,2t)$. Laju?`, ['x', 'y', 'z'], [[1, 2, 2]], [[R`r'=(1,2,2)`, 'Turunkan.'], [R`\sqrt{1+4+4}`, 'Panjang.'], ['=3', 'Laju tetap.']], '3', () => Math.hypot(1, 2, 2) === 3],
      ['Heliks', R`Panjang $(3\cos t,3\sin t,4t)$, $0\le t\le\pi$.`, ['a', 'b', 'laju'], [[3, 4, 5]], [[R`|r'|=\sqrt{9+16}`, 'Laju.'], ['=5', 'Konstan.'], [R`L=5\pi`, 'Kali lama waktu.']], '5π', () => Math.hypot(3, 4) === 5],
    ],
    jebakan: [['Laju sama dengan kecepatan.', 'Kecepatan vektor, laju panjangnya.'], [R`$|r'|$ adalah jumlah komponen.`, 'Akar jumlah kuadrat.'], ['Panjang kurva sama dengan jarak ujung ke ujung.', 'Lintasan melengkung lebih panjang.']],
    pra: ['mul-ruang', 'apl-busur'], lanjut: ['mul-garis'],
  });
  materi('mul-koordinat', {
    intuisi: 'Bentuk bulat dan tabung sulit ditulis dengan $x,y,z$. **Koordinat silinder** memakai jarak ke sumbu, sudut, dan tinggi. **Koordinat bola** memakai jarak ke titik asal dan dua sudut. Saat mengintegralkan, ukuran kotak kecilnya ikut berubah.',
    konteks: 'Integral lipat tiga pada bola, tabung, kerucut, serta masalah fisika yang simetris.',
    rumus: [[R`dV=r\,dz\,dr\,d\theta`, 'Makin jauh dari sumbu, kotaknya makin lebar.', 'Silinder'], [R`dV=\rho^2\sin\varphi\,d\rho\,d\varphi\,d\theta`, 'Ukuran kotak di bola.', 'Bola']],
    contoh: [
      ['Ubah titik', R`$r$ dari $(3,4,2)$?`, ['x', 'y', 'z'], [[3, 4, 2]], [[R`x^2+y^2=25`, 'Tanpa z.'], [R`r=\sqrt{25}`, 'Akarkan.'], ['r=5', 'Selesai.']], '5', () => Math.hypot(3, 4) === 5],
      ['Volume tabung', 'Tabung jari-jari 2 tinggi 3 lewat integral.', ['a', 'h'], [[2, 3]], [[R`\int_0^2 r\,dr=2`, 'Arah jari-jari.'], [R`\times 3`, 'Arah tinggi.'], [R`\times2\pi=12\pi`, 'Arah sudut.']], '12π', () => 2 * 3 * 2 === 12],
    ],
    jebakan: [[R`$dV=dr\,d\theta\,dz$.`, 'Faktor r tidak boleh hilang.'], [R`$\varphi$ berkisar $0$ sampai $2\pi$.`, 'Cukup 0 sampai π.'], [R`$\rho$ sama dengan $r$.`, 'ρ jarak ke titik asal, r jarak ke sumbu z.']],
    pra: ['mul-triple', 'mul-ruang'], lanjut: [],
  });
})();
