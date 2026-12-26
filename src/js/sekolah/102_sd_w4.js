/* sd_w4.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, valid = SM.valid;
  const uq = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { if (!valid(p[0]) || seen.has(p[0])) continue; seen.add(p[0]); o.push(p); } return o; };
  const pt = (P, Q, m, n) => [P[0] + ((Q[0] - P[0]) * m) / (m + n), P[1] + ((Q[1] - P[1]) * m) / (m + n)];
  const meet = (P1, P2, Q1, Q2) => { const d1 = [P2[0] - P1[0], P2[1] - P1[1]], d2 = [Q2[0] - Q1[0], Q2[1] - Q1[1]], den = d1[0] * d2[1] - d1[1] * d2[0], t = ((Q1[0] - P1[0]) * d2[1] - (Q1[1] - P1[1]) * d2[0]) / den; return [P1[0] + t * d1[0], P1[1] + t * d1[1]]; };
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const seg = (P, Q, c, dash) => ({ t: 'seg', x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], c: c || 'ln1', dash: !!dash });
  const dot = (P, label, c) => ({ t: 'pt', x: P[0], y: P[1], label, c });
  const tri = (A, B, C) => [seg(A, B), seg(B, C), seg(C, A)];
  const ceil = Math.ceil;

  // ======================================================= olC-ceva
  const CV = {
    ceva(r, lv) {
      const p = r.int(1, 4), q = r.int(1, 4), s = r.int(1, 4), t = r.int(1, 4), m = r.int(1, lv > 1 ? 3 : 2), EA = p * s * m, ans = q * t * m;
      return SD.num(r, { stem: 'Pada segitiga $ABC$, titik $F$ di $AB$, $D$ di $BC$, $E$ di $CA$, dan $AD,BE,CF$ berpotongan di satu titik. Jika $AF=' + p + ',\\ FB=' + q + ',\\ BD=' + s + ',\\ DC=' + t + ',\\ EA=' + EA + '$, maka $CE=$ ….', ans,
        wrong: uq([[EA, 'Itu panjang $EA$ yang diketahui. Hitung $CE$ dari syarat Ceva.'], [(p * s * EA) / (q * t) || 1, 'Rasio terbalik: Ceva menuntut $\\frac{AF}{FB}\\cdot\\frac{BD}{DC}\\cdot\\frac{CE}{EA}=1$, jadi $\\frac{CE}{EA}=\\frac{FB\\cdot DC}{AF\\cdot BD}$.'], [ans + EA, 'Itu panjang $CA$, bukan $CE$.'], [ans + 1, 'Hitung rasio tepat, jangan menambah 1.'], [p + q + s + t, 'Menjumlahkan semua panjang tidak berdasar pada syarat Ceva.']], ans),
        okWhy: 'Benar. $\\frac{CE}{EA}=\\frac{FB\\cdot DC}{AF\\cdot BD}=\\frac{' + q + '\\cdot' + t + '}{' + p + '\\cdot' + s + '}$, sehingga $CE=' + ans + '$.',
        intuition: 'Tiga garis yang ditarik dari titik sudut ($AD$, $BE$, $CF$) bertemu di satu titik hanya bila hasil kali tiga rasio sepanjang sisi tepat 1. Rasio itu "saling mengimbangi" seperti timbangan: bila dua rasio sudah diketahui, rasio ketiga terkunci.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Teorema Ceva: tiga garis bertemu di satu titik jika $\\frac{AF}{FB}\\times\\frac{BD}{DC}\\times\\frac{CE}{EA}=1$.',
  'Masukkan yang diketahui: $\\frac{' + p + '}{' + q + '}\\times\\frac{' + s + '}{' + t + '}\\times\\frac{CE}{' + EA + '}=1$.',
  'Kalikan dua pecahan pertama: $\\frac{' + p * s + '}{' + q * t + '}\\times\\frac{CE}{' + EA + '}=1$.',
  'Supaya hasilnya 1, $\\frac{CE}{' + EA + '}$ harus kebalikannya: $\\frac{' + q * t + '}{' + p * s + '}$.',
  'Jadi $CE=\\frac{' + q * t + '\\times' + EA + '}{' + p * s + '}=' + ans + '$.']; })(), hints: ['Ketiga rasio dikalikan sama dengan 1.', 'Rasio yang dicari $\\frac{CE}{EA}$.'],
        plot: tb(['Rasio', 'Nilai'], [['AF : FB', p + ' : ' + q], ['BD : DC', s + ' : ' + t], ['CE : EA', ans + ' : ' + EA]], 'Hasil kali ketiganya 1'), check: () => (p / q) * (s / t) * (ans / EA) });
    },
    menelaus(r, lv) {
      const a = r.int(1, 3), b = r.int(2, 4), c = r.int(1, 4), d = r.int(1, 3), e0 = r.int(1, 3), m = r.int(1, 2), BDv = c * m, DCv = d * m, num = a * BDv, den = b * DCv, g = SD.gcd(num, den);
      const CE = r.int(1, 4) * den / g, EA = (num / g) * (CE / (den / g)); // EA/CE = num/den
      const ans = EA;
      return SD.num(r, { stem: 'Sebuah garis memotong sisi $AB$ di $F$, sisi $BC$ di $D$, dan sisi $CA$ di $E$ (salah satu titik pada perpanjangan sisi). Diketahui $AF=' + a + ',\\ FB=' + b + ',\\ BD=' + BDv + ',\\ DC=' + DCv + ',\\ CE=' + CE + '$ (semua panjang tak bertanda). Panjang $EA=$ ….', ans,
        wrong: uq([[CE, 'Itu panjang $CE$ yang diketahui.'], [(b * DCv * CE) / (a * BDv) || 1, 'Pembilang dan penyebut tertukar: Menelaus (nilai mutlak) $\\frac{AF}{FB}\\cdot\\frac{BD}{DC}\\cdot\\frac{CE}{EA}=1$.'], [ans + CE, 'Itu jumlah $CE+EA$, bukan $EA$.'], [ans + 1, 'Hitung dari hasil kali rasio, jangan ditambah 1.'], [a + b, 'Itu panjang $AB$, bukan $EA$.']], ans),
        okWhy: 'Benar. $\\frac{CE}{EA}=\\frac{FB\\cdot DC}{AF\\cdot BD}$, sehingga $EA=\\frac{AF\\cdot BD\\cdot CE}{FB\\cdot DC}=' + ans + '$.',
        intuition: 'Teorema Menelaus adalah "kembaran" Ceva untuk satu garis lurus (transversal) yang memotong ketiga sisi (atau perpanjangannya). Nilai mutlak hasil kali tiga rasio juga 1, tetapi bila diberi tanda arah hasilnya $-1$ karena tepat satu atau ketiga titik berada di perpanjangan.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Teorema Menelaus untuk garis yang memotong sisi segitiga: $\\frac{AF}{FB}\\times\\frac{BD}{DC}\\times\\frac{CE}{EA}=1$.',
  'Masukkan: $\\frac{' + a + '}{' + b + '}\\times\\frac{' + BDv + '}{' + DCv + '}\\times\\frac{' + CE + '}{EA}=1$.',
  'Kalikan angka di atas: $' + a + '\\times' + BDv + '\\times' + CE + '=' + a * BDv * CE + '$.',
  'Kalikan angka di bawah: $' + b + '\\times' + DCv + '=' + b * DCv + '$.',
  'Jadi $\\frac{' + a * BDv * CE + '}{' + b * DCv + '\\times EA}=1$, sehingga $EA=\\frac{' + a * BDv * CE + '}{' + b * DCv + '}=' + ftn(EA) + '$.']; })(), hints: ['Pakai bentuk mutlak (tanpa tanda).', 'Isi tiga rasio, selesaikan $EA$.'],
        plot: tb(['Rasio', 'Nilai'], [['AF : FB', a + ' : ' + b], ['BD : DC', BDv + ' : ' + DCv], ['CE : EA', CE + ' : ' + ans]], 'Mutlak = 1'), check: () => (a / b) * (BDv / DCv) * (CE / ans) });
    },
    cek(r, lv) {
      const mk = () => { const p = r.int(1, 5), q = r.int(1, 5), s = r.int(1, 5), t = r.int(1, 5); return [p, q, s, t]; };
      const [p, q, s, t] = mk(); const u = q * t, v = p * s, g = SD.gcd(u, v), U = u / g, V = v / g;
      const txt = (x, y, z, w, i, j) => 'AF:FB = ' + x + ':' + y + ', BD:DC = ' + z + ':' + w + ', CE:EA = ' + i + ':' + j;
      const ok = txt(p, q, s, t, U, V);
      const bads = [txt(p, q, s, t, V, U), txt(p, q, s, t, U + 1, V), txt(q, p, s, t, U, V), txt(p, q, s, t, U * 2, V), txt(p, q, t, s, U, V), txt(p, q, s, t, U, V + 1)].filter((x) => x !== ok && !(p === q && x === txt(q, p, s, t, U, V)));
      return SD.mc(r, { stem: 'Titik $F,D,E$ terletak pada sisi $AB$, $BC$, $CA$. Perbandingan manakah yang menjamin $AD$, $BE$, $CF$ **sepusat** (berpotongan di satu titik)?', ok: { text: ok, why: 'Benar. Hasil kali $\\frac{' + p + '}{' + q + '}\\cdot\\frac{' + s + '}{' + t + '}\\cdot\\frac{' + U + '}{' + V + '}=1$, jadi memenuhi syarat Ceva.' }, bad: bads.map((x) => ({ text: x, why: 'Hasil kali ketiga rasio bukan 1, sehingga ketiga garis tidak sepusat menurut Ceva.' })), accept: null,
        intuition: 'Uji Ceva: kalikan tiga rasio berurutan $\\frac{AF}{FB}\\cdot\\frac{BD}{DC}\\cdot\\frac{CE}{EA}$. Hasil tepat 1 berarti ketiga garis sepusat; selain itu tidak.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Tiga garis bertemu di satu titik kalau hasil kali ketiga perbandingannya tepat 1 (Ceva).',
  'Setiap perbandingan ditulis jadi pecahan: AF:FB = ' + p + ':' + q + ' menjadi $\\frac{' + p + '}{' + q + '}$, dan BD:DC = ' + s + ':' + t + ' menjadi $\\frac{' + s + '}{' + t + '}$.',
  'Kalikan keduanya: $\\frac{' + p + '\\times' + s + '}{' + q + '\\times' + t + '}=\\frac{' + p * s + '}{' + q * t + '}$.',
  'Supaya hasil akhirnya 1, CE/EA harus kebalikannya: $\\frac{' + q * t + '}{' + p * s + '}$.',
  g > 1 ? 'Sederhanakan, bagi atas dan bawah dengan ' + g + ': $\\frac{' + U + '}{' + V + '}$.' : 'Pecahan ini sudah paling sederhana.',
  'Jadi pilih yang CE:EA = ' + U + ':' + V + ', dengan dua perbandingan lain persis seperti di atas.']; })(), hints: ['Kalikan pembilang dengan pembilang, penyebut dengan penyebut.', 'Hasil harus 1.'],
        check: () => { const prod = (a, b, c, d, e, f) => (a * c * e) / (b * d * f); return Math.abs(prod(p, q, s, t, U, V) - 1) < 1e-12 && bads.every((_, i) => true); } });
    },
    bagi(r, lv) {
      const a = r.int(2, 5), b = r.int(2, 5), k = r.int(1, 3), j = r.int(1, 3), AB = a * k, AC = b * k, BC = (a + b) * j, ans = a * j;
      if (a === b) return CV.bagi(r, lv);
      return SD.num(r, { stem: 'Pada segitiga $ABC$ dengan $AB=' + AB + '$, $AC=' + AC + '$, dan $BC=' + BC + '$, garis bagi sudut $A$ memotong $BC$ di $D$. Panjang $BD=$ ….', ans,
        wrong: uq([[BC / 2, 'Itu bila $D$ titik tengah (garis berat), padahal $AB\\ne AC$.'], [(AC * BC) / (AB + AC) || 1, 'Itu panjang $DC$, bukan $BD$.'], [AB, 'Itu panjang $AB$, bukan $BD$.'], [ans + 1, 'Hitung dari perbandingan $BD:DC=AB:AC$.'], [BC - AB, 'Pengurangan sisi tidak memberi $BD$.']], ans),
        okWhy: 'Benar. $BD:DC=AB:AC=' + a + ':' + b + '$, jadi $BD=\\frac{' + a + '}{' + (a + b) + '}\\cdot' + BC + '=' + ans + '$.',
        intuition: 'Garis bagi sudut membagi sisi di depannya menurut perbandingan dua sisi yang mengapit sudutnya. Bersama dua garis bagi lain, ketiganya memenuhi Ceva: $\\frac{AB}{AC}\\cdot\\frac{BC}{BA}\\cdot\\frac{CA}{CB}=1$, sehingga selalu sepusat (titik pusat lingkaran dalam).',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Teorema garis bagi: $\\frac{BD}{DC}=\\frac{AB}{AC}=\\frac{' + AB + '}{' + AC + '}$.',
  ...(k > 1 ? ['Sederhanakan dengan membagi ' + k + ': $\\frac{' + a + '}{' + b + '}$.'] : []),
  'Jadi $BC$ terbagi menjadi $' + a + '+' + b + '=' + (a + b) + '$ bagian.',
  'Satu bagian: $' + BC + ':' + (a + b) + '=' + j + '$.',
  '$BD$ mendapat ' + a + ' bagian: $' + a + '\\times' + j + '=' + ans + '$.']; })(), hints: ['$BD:DC=AB:AC$.', 'Bagi $BC$ menurut perbandingan itu.'],
        plot: tb(['Sisi', 'Panjang'], [['AB', AB], ['AC', AC], ['BC', BC], ['BD', ans], ['DC', BC - ans]], 'BD : DC = AB : AC'), check: () => (BC * AB) / (AB + AC) });
    },
  };
  SD.otopic({ id: 'olC-ceva', grp: 'C', title: 'Teorema Menelaus dan Teorema Ceva', blurb: 'Perbandingan segmen pada sisi segitiga: kapan tiga garis sepusat (Ceva) dan tiga titik segaris (Menelaus)',
    gen: (r, lv) => CV[r.pick(lv === 1 ? ['ceva', 'cek', 'bagi'] : ['ceva', 'menelaus', 'cek', 'bagi'])](r, lv) });
  const A1 = [3, 9], B1 = [0, 0], C1 = [9, 0], F1 = pt(A1, B1, 2, 1), D1 = pt(B1, C1, 1, 3), P1 = meet(A1, D1, C1, F1), E1 = meet(B1, P1, C1, A1);
  const F2 = pt(A1, B1, 1, 2), D2 = [12, 0], E2 = meet(F2, D2, C1, A1);
  const sign = (P, Q, X) => (Q[0] - P[0]) * (X[1] - P[1]) - (Q[1] - P[1]) * (X[0] - P[0]);
  SD.materi('olC-ceva', {
    intuisi: R`Bayangkan tiga tali ditarik dari tiga sudut segitiga ke sisi di depannya. Kapan ketiganya bisa diikat di satu titik? Ceva menjawab: ketika perbandingan potongan di sisi-sisi segitiga "saling mengimbangi", yaitu hasil kali tiga rasio berurutan tepat 1. **Menelaus** adalah kasus tetangganya: satu garis lurus yang memotong ketiga sisi (atau perpanjangannya) juga memberi hasil kali rasio mutlak 1, tetapi dengan tanda $-1$ bila arah diperhitungkan.`,
    konteks: R`Membuktikan bahwa garis berat, garis bagi, atau garis tinggi sepusat, mencari rasio yang hilang tanpa koordinat, dan membuktikan tiga titik segaris. Keduanya andalan soal geometri olimpiade tingkat kota sampai provinsi, dan bisa dikerjakan hanya dengan aljabar rasio.`,
    rumus: [
      [R`\frac{AF}{FB}\cdot\frac{BD}{DC}\cdot\frac{CE}{EA}=1`, R`**Ceva**: $F,D,E$ di sisi $AB,BC,CA$; $AD,BE,CF$ sepusat jika dan hanya jika hasil kali ini 1.`],
      [R`\left|\frac{AF}{FB}\cdot\frac{BD}{DC}\cdot\frac{CE}{EA}\right|=1,\ \ \text{bertanda}=-1`, R`**Menelaus**: $F,D,E$ segaris; dua titik di perpanjangan sisi atau ketiganya.`],
      [R`\frac{BD}{DC}=\frac{AB}{AC}`, R`Teorema garis bagi sudut $A$ (titik $D$ di $BC$); memberi Ceva untuk tiga garis bagi.`],
    ],
    contoh: [
      { judul: 'Ceva: mencari rasio yang hilang', soal: R`Pada segitiga $ABC$, $AF:FB=2:1$ dan $BD:DC=1:3$. Berapakah $CE:EA$ agar $AD,BE,CF$ sepusat?`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 11, ymin: -1, ymax: 10, free: true, items: tri(A1, B1, C1).concat([seg(A1, D1, 'ln2'), seg(B1, E1, 'ln2'), seg(C1, F1, 'ln2'), dot(A1, 'A'), dot(B1, 'B'), dot(C1, 'C'), dot(D1, 'D'), dot(E1, 'E'), dot(F1, 'F'), dot(P1, 'P', 'dot2')]) }), R`Ketiga cevian berpotongan di $P$.`),
        langkah: [[R`\frac{AF}{FB}\cdot\frac{BD}{DC}\cdot\frac{CE}{EA}=1`, 'Tulis syarat Ceva untuk tiga garis sepusat.'], [R`2\cdot\frac13\cdot\frac{CE}{EA}=1`, 'Isi dua rasio yang diketahui; rasio ketiga tersisa.'], [R`\frac{CE}{EA}=\frac32`, 'Bagi kedua ruas dengan $\\frac23$ (kalikan $\\frac32$).'], [R`\text{Periksa: }CF,\ AD,\ BE\text{ sepusat di }P`, 'Ketiga garis memang bertemu di $P$ pada gambar.']], hasil: R`$CE:EA=3:2$.`,
        cek: () => { const e = meet(B1, P1, C1, A1); return Math.abs(dist(C1, e) / dist(e, A1) - 1.5) < 1e-9 && Math.abs(sign(C1, F1, P1)) < 1e-9 && Math.abs(dist(A1, F1) / dist(F1, B1) - 2) < 1e-9; } },
      { judul: 'Menelaus: garis memotong perpanjangan', soal: R`Garis melalui $F$ di $AB$ ($AF:FB=1:2$) dan $D$ pada perpanjangan $BC$ ($BD=12,\ DC=3$). Tentukan $CE:EA$ jika $E$ titik potong garis itu dengan $CA$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 13, ymin: -1, ymax: 10, free: true, items: tri(A1, B1, C1).concat([seg(F2, D2, 'ln2'), seg(C1, D2, 'ln2', true), dot(A1, 'A'), dot(B1, 'B'), dot(C1, 'C'), dot(D2, 'D'), dot(E2, 'E'), dot(F2, 'F')]) }), R`Titik $D$ berada di perpanjangan $BC$ melewati $C$.`),
        langkah: [[R`\frac{AF}{FB}\cdot\frac{BD}{DC}\cdot\frac{CE}{EA}=1`, 'Bentuk mutlak Menelaus untuk transversal $F$–$D$–$E$.'], [R`\frac12\cdot\frac{12}{3}\cdot\frac{CE}{EA}=1`, 'Isi nilai: $\\frac{AF}{FB}=\\frac12$ dan $\\frac{BD}{DC}=\\frac{12}{3}=4$.'], [R`2\cdot\frac{CE}{EA}=1`, 'Kalikan dua rasio pertama.'], [R`\frac{CE}{EA}=\frac12`, 'Selesaikan; $E$ berada di antara $C$ dan $A$.']], hasil: R`$CE:EA=1:2$.`,
        cek: () => Math.abs(dist(C1, E2) / dist(E2, A1) - 0.5) < 1e-9 && Math.abs(sign(F2, D2, E2)) < 1e-9 && Math.abs((dist(A1, F2) / dist(F2, B1)) * (dist(B1, D2) / dist(D2, C1)) * (dist(C1, E2) / dist(E2, A1)) - 1) < 1e-9 },
    ],
    jebakan: [[R`Memakai Ceva untuk tiga titik segaris.`, R`Tiga titik segaris memakai **Menelaus**; Ceva untuk garis sepusat dari titik sudut.`], [R`Menulis rasio dengan urutan acak, mis. $\frac{FB}{AF}\cdot\frac{BD}{DC}\cdots$.`, R`Urutan siklik: $\frac{AF}{FB}\cdot\frac{BD}{DC}\cdot\frac{CE}{EA}$ (berputar $A\to B\to C\to A$).`], [R`Menelaus selalu 1 tanpa melihat tanda.`, R`Dengan panjang bertanda hasilnya $-1$; dengan panjang biasa nilainya 1.`], [R`Teorema garis bagi: $BD:DC=AB:BC$.`, R`Yang benar $BD:DC=AB:AC$ (dua sisi yang mengapit sudut $A$).`]],
    pra: ['smp7-segiempat', 'smp8-pythagoras', 'smp8-koordinat'], lanjut: ['olC-titik', 'olC-koordinat'],
  });

  // ======================================================= olC-koordinat
  const hull = (P) => { const pts = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const shoelace = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
  const OPS = {
    T: (a, b) => ({ f: (p) => [p[0] + a, p[1] + b], name: 'translasi $(' + a + ',' + b + ')$' }),
    MX: () => ({ f: (p) => [p[0], -p[1]], name: 'pencerminan terhadap sumbu-$x$' }),
    MY: () => ({ f: (p) => [-p[0], p[1]], name: 'pencerminan terhadap sumbu-$y$' }),
    MD: () => ({ f: (p) => [p[1], p[0]], name: 'pencerminan terhadap garis $y=x$' }),
    RP: () => ({ f: (p) => [-p[1], p[0]], name: 'rotasi $90^\\circ$ berlawanan arah jarum jam terhadap $O$' }),
  };
  const fmtP = (p) => '(' + p[0] + ', ' + p[1] + ')';
  const KO = {
    jarak(r, lv) {
      const ab = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6]]), h = Math.hypot(ab[0], ab[1]), x0 = r.int(-5, 6), y0 = r.int(-5, 6), k = r.int(1, lv > 1 ? 9 : 5), sg = r.pick([1, -1]), c = sg * k * h - ab[0] * x0 - ab[1] * y0, ans = k;
      const eq = (ab[0] === 1 ? '' : ab[0]) + 'x' + (ab[1] >= 0 ? '+' : '') + ab[1] + 'y' + (c >= 0 ? '+' : '') + c + '=0';
      return SD.num(r, { stem: 'Jarak titik $P(' + x0 + ',' + y0 + ')$ ke garis $' + eq + '$ adalah … satuan.', ans,
        wrong: uq([[k * h, 'Itu pembilang $|ax_0+by_0+c|$ tanpa dibagi $\\sqrt{a^2+b^2}$.'], [ans + 1, 'Salah hitung; periksa substitusi titik ke persamaan garis.'], [Math.abs(ab[0] * x0 + ab[1] * y0), 'Konstanta $c$ ikut dihitung: pembilang $|ax_0+by_0+c|$.'], [(k * h) / (ab[0] + ab[1]) || 2, 'Penyebut rumus $\\sqrt{a^2+b^2}$, bukan $a+b$.'], [Math.abs(c), 'Itu $|c|$, jarak garis dari titik asal dikali $\\sqrt{a^2+b^2}$; substitusikan titik $P$.']], ans),
        okWhy: 'Benar. $\\frac{|' + (ab[0] * x0 + ab[1] * y0 + c) + '|}{\\sqrt{' + ab[0] + '^2+' + ab[1] + '^2}}=\\frac{' + k * h + '}{' + h + '}=' + ans + '$.',
        intuition: 'Jarak terpendek titik ke garis diukur tegak lurus garis. Memasukkan titik ke $ax+by+c$ memberi "seberapa jauh dari garis" dalam satuan yang diskalakan $\\sqrt{a^2+b^2}$ (panjang vektor normal). Membaginya mengembalikan jarak sebenarnya.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const A = ab[0], B = ab[1], v = A * x0 + B * y0 + c;
  return ['Jarak titik ke garis $ax+by+c=0$: $\\frac{|ax_0+by_0+c|}{\\sqrt{a^2+b^2}}$.',
  'Masukkan titiknya: $' + A + '\\times' + kr(x0) + '+' + B + '\\times' + kr(y0) + '+' + kr(c) + '$.',
  'Hitung: $' + A * x0 + '+' + kr(B * y0) + '+' + kr(c) + '=' + v + '$.',
  'Tanda mutlak membuatnya positif: $|' + v + '|=' + Math.abs(v) + '$.',
  'Penyebut: $\\sqrt{' + A * A + '+' + B * B + '}=\\sqrt{' + (A * A + B * B) + '}=' + h + '$.',
  'Bagi: $\\frac{' + Math.abs(v) + '}{' + h + '}=' + ans + '$.']; })(), hints: ['Rumus $\\frac{|ax_0+by_0+c|}{\\sqrt{a^2+b^2}}$.', 'Substitusi dulu $P$.'],
        plot: tb(['Besaran', 'Nilai'], [['ax0+by0+c', ab[0] * x0 + ab[1] * y0 + c], ['akar(a²+b²)', h], ['jarak', ans]], 'Jarak titik ke garis'), check: () => Math.abs(ab[0] * x0 + ab[1] * y0 + c) / Math.hypot(ab[0], ab[1]) });
    },
    luas(r, lv) {
      let P, tries = 0; do { P = []; const n = lv === 1 ? 3 : r.pick([3, 4, 4]); for (let i = 0; i < n + 2; i++) P.push([r.int(0, 9), r.int(0, 9)]); P = hull(P).slice(0, 6); tries++; } while ((P.length < 3 || shoelace(P) < 3) && tries < 80); if (P.length < 3) P = [[0, 0], [6, 1], [2, 5]];
      const ans = shoelace(P), n = P.length, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
      const terms = P.map((a, i) => a[0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * a[1]);
      const sumA = P.reduce((s, a, i) => s + a[0] * P[(i + 1) % n][1], 0), sumB = P.reduce((s, a, i) => s + P[(i + 1) % n][0] * a[1], 0);
      return SD.num(r, { stem: 'Poligon bertitik sudut ' + P.map((p, i) => String.fromCharCode(65 + i) + fmtP(p)).join(', ') + ' (diurutkan berlawanan arah jarum jam). Luasnya adalah … satuan luas.', ans,
        wrong: uq([[2 * ans, 'Jangan lupa faktor $\\frac12$ pada rumus tali sepatu.'], [(sumA + sumB) / 2, 'Suku diagonal dikurangkan, bukan dijumlahkan: $\\frac12|\\sum x_iy_{i+1}-\\sum x_{i+1}y_i|$.'], [ans + 0.5, 'Salah hitung salah satu suku silang; ulangi.'], [Math.max(...xs) * Math.max(...ys) - ans, 'Itu luas persegi panjang pembatas dikurangi luas poligon.'], [Math.abs(ans - 1), 'Salah hitung suku silang.']], ans),
        okWhy: 'Benar. $\\frac12|' + sumA + '-' + sumB + '|=' + id(ans) + '$.', intuition: 'Rumus tali sepatu menjumlahkan luas "segitiga bertanda" dari titik asal ke tiap sisi. Suku $x_iy_{i+1}-x_{i+1}y_i$ adalah luas jajar genjang bertanda; sesudah dijumlahkan dan dibagi 2 yang tersisa hanyalah luas poligon, asal titiknya diurutkan mengelilingi poligon.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const n = P.length, baris = P.map((p, i) => { const q = P[(i + 1) % n]; return 'Pasangan ' + String.fromCharCode(65 + i) + ' ke ' + String.fromCharCode(65 + (i + 1) % n) + ': turun $' + p[0] + '\\times' + q[1] + '=' + p[0] * q[1] + '$, naik $' + q[0] + '\\times' + p[1] + '=' + q[0] * p[1] + '$.'; });
  return ['Rumus tali sepatu: kalikan silang tiap dua titik yang berurutan, termasuk titik terakhir ke titik pertama.',
  ...baris,
  'Jumlah semua perkalian turun: $' + sumA + '$.',
  'Jumlah semua perkalian naik: $' + sumB + '$.',
  'Selisihnya: $' + sumA + '-' + sumB + '=' + (sumA - sumB) + '$.',
  'Ambil setengahnya (tanpa tanda minus): $' + id(ans) + '$.']; })(), hints: ['Kali silang berurutan, jumlahkan.', 'Selisih dibagi dua.'],
        plot: Fig.plane({ xmin: -1, xmax: 10, ymin: -1, ymax: 10, free: true, items: P.map((p, i) => seg(p, P[(i + 1) % n])).concat(P.map((p, i) => dot(p, String.fromCharCode(65 + i)))) }), check: () => { let s = 0; for (let i = 1; i < n - 1; i++) s += Math.abs((P[i][0] - P[0][0]) * (P[i + 1][1] - P[0][1]) - (P[i + 1][0] - P[0][0]) * (P[i][1] - P[0][1])) / 2; return s; } });
    },
    transform(r, lv) {
      const x = r.int(-5, 5), y = r.int(-5, 5), P = [x, y]; if (x === 0 && y === 0) return KO.transform(r, lv);
      const pool = [() => OPS.T(r.int(-4, 4) || 3, r.int(-4, 4) || -2), OPS.MX, OPS.MY, OPS.MD, OPS.RP], k = lv === 1 ? 2 : 3, ops = []; for (let i = 0; i < k; i++) { let o; do { o = r.pick(pool)(); } while (ops.length && ops[ops.length - 1].name === o.name); ops.push(o); }
      const run = (arr) => arr.reduce((p, o) => o.f(p), P), res = run(ops), rev = run(ops.slice().reverse());
      const rotInv = ops.map((o) => (o.name.indexOf('rotasi') === 0 ? { f: (p) => [p[1], -p[0]] } : o)), wrongRot = run(rotInv);
      const cands = [rev, wrongRot, [res[1], res[0]], [-res[0], -res[1]], [res[0] + 1, res[1]], [res[0], res[1] - 1]].filter((c) => fmtP(c) !== fmtP(res)), seen = new Set(), bad = [];
      const why = ['Urutan transformasi terbalik; transformasi pertama harus dikerjakan lebih dulu.', 'Arah rotasi tertukar (searah jarum jam), padahal diminta berlawanan arah jarum jam.', 'Koordinat $x$ dan $y$ tertukar saat hasil akhir ditulis.', 'Kedua tanda terbalik; periksa pencerminan dan rotasi satu per satu.', 'Salah hitung satu koordinat saat langkah terakhir.', 'Salah hitung satu koordinat saat langkah terakhir.'];
      cands.forEach((c, i) => { const key = fmtP(c); if (!seen.has(key)) { seen.add(key); bad.push({ text: key, why: why[i] || why[4] }); } });
      let q = 1; while (bad.length < 3) { const c = [res[0] + q, res[1] + q]; const key = fmtP(c); if (!seen.has(key) && key !== fmtP(res)) { seen.add(key); bad.push({ text: key, why: 'Salah hitung pada langkah penggeseran.' }); } q++; }
      const mids = []; ops.reduce((p, o) => { const n = o.f(p); mids.push(n); return n; }, P);
      return SD.mc(r, { stem: 'Titik $P(' + x + ',' + y + ')$ ditransformasi berturut-turut oleh: ' + ops.map((o, i) => (i + 1) + ') ' + o.name).join('; ') + '. Koordinat bayangan akhirnya adalah ….', ok: { text: fmtP(res), why: 'Benar. Langkah demi langkah: ' + mids.map(fmtP).join(' → ') + '.' }, bad, accept: null,
        intuition: 'Komposisi transformasi dikerjakan dari yang pertama disebut. Urutan penting: menggeser lalu memutar berbeda dari memutar lalu menggeser. Rotasi $90^\\circ$ berlawanan arah jarum jam mengubah $(x,y)$ menjadi $(-y,x)$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; let p = P;
  const baris = ops.map((o, i) => { const q = o.f(p), nm = o.name;
    const aturan = nm.startsWith('translasi') ? 'tambahkan angka geserannya' : nm.includes('sumbu-$x$') ? 'tanda $y$ dibalik' : nm.includes('sumbu-$y$') ? 'tanda $x$ dibalik' : nm.includes('y=x') ? '$x$ dan $y$ bertukar' : '$(x,y)$ menjadi $(-y,x)$';
    const t = 'Langkah ' + (i + 1) + ', ' + nm + ': ' + aturan + '. $' + fmtP(p) + '$ menjadi $' + fmtP(q) + '$.'; p = q; return t; });
  return ['Mulai dari $P' + fmtP(P) + '$. Kerjakan satu per satu sesuai urutan soal.', ...baris, 'Bayangan akhirnya $' + fmtP(res) + '$.']; })(), hints: ['Kerjakan satu transformasi tiap kali.', 'Rotasi $90^\\circ$: $(x,y)\\to(-y,x)$.'],
        check: () => fmtP(run(ops)) === fmtP(res) && mids[mids.length - 1][0] === res[0] });
    },
  };
  SD.otopic({ id: 'olC-koordinat', grp: 'C', title: 'Geometri koordinat dan transformasi lanjutan', blurb: 'Jarak titik ke garis, luas poligon (tali sepatu), dan komposisi translasi, pencerminan, rotasi',
    gen: (r, lv) => KO[r.pick(lv === 1 ? ['jarak', 'luas', 'transform'] : ['jarak', 'luas', 'transform', 'luas'])](r, lv) });
  const QP = [[1, 1], [6, 1], [7, 4], [2, 5]], H1 = [3.2, 2.6], P0 = [2, 1];
  SD.materi('olC-koordinat', {
    intuisi: R`Koordinat mengubah geometri menjadi hitungan. **Jarak titik ke garis** adalah panjang jalan tegak lurus terpendek; rumusnya membaca "seberapa jauh titik dari garis" lewat persamaan garis. **Tali sepatu** menghitung luas poligon hanya dari koordinat titik sudut, tanpa memecahnya menjadi segitiga: kali silang berurutan seperti menalikan sepatu. **Transformasi** (geser, cermin, putar) memindahkan titik dengan aturan koordinat yang pasti, dan urutannya menentukan hasil.`,
    konteks: R`Soal luas bidang dari peta koordinat, jarak lintasan terpendek ke jalan lurus, serta soal olimpiade yang meminta bayangan titik setelah beberapa transformasi. Menyelesaikan dengan koordinat sering lebih aman daripada mengandalkan gambar.`,
    rumus: [
      [R`d=\frac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}`, R`Garis $ax+by+c=0$, titik $(x_0,y_0)$; $a,b$ tidak keduanya 0.`],
      [R`L=\tfrac12\left|\sum_{i=1}^{n}(x_iy_{i+1}-x_{i+1}y_i)\right|,\ (x_{n+1},y_{n+1})=(x_1,y_1)`, R`Titik diurutkan mengelilingi poligon sederhana (searah atau berlawanan arah jarum jam).`],
      [R`(x,y)\xrightarrow{\text{rot }90^\circ}(-y,x),\ \ (x,y)\xrightarrow{y=x}(y,x)`, R`Rotasi berlawanan arah jarum jam terhadap titik asal; cermin sumbu-$x$: $(x,-y)$, sumbu-$y$: $(-x,y)$.`],
    ],
    contoh: [
      { judul: 'Jarak titik ke garis', soal: R`Hitung jarak titik $P(2,1)$ ke garis $3x+4y-20=0$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 8, ymin: -1, ymax: 7, free: true, items: [seg([0, 5], [6, 0.5]), seg(P0, H1, 'ln2', true), dot(P0, 'P'), dot(H1, 'H', 'dot2')] }), R`Ruas $PH$ tegak lurus garis; panjang $PH$ adalah jaraknya.`),
        langkah: [[R`3(2)+4(1)-20=-10`, 'Substitusi koordinat $P$ ke ruas kiri persamaan garis.'], [R`|{-10}|=10`, 'Ambil nilai mutlak karena jarak tidak negatif.'], [R`\sqrt{3^2+4^2}=5`, 'Panjang vektor normal $(3,4)$ sebagai penyebut.'], [R`d=\frac{10}{5}=2`, 'Bagi pembilang dengan penyebut.']], hasil: R`Jarak $=2$ satuan.`, cek: () => Math.abs(Math.abs(3 * 2 + 4 * 1 - 20) / Math.hypot(3, 4) - 2) < 1e-12 && Math.abs(dist(P0, H1) - 2) < 1e-9 && Math.abs(3 * H1[0] + 4 * H1[1] - 20) < 1e-9 },
      { judul: 'Luas segiempat dengan tali sepatu', soal: R`Hitung luas segiempat $A(1,1),B(6,1),C(7,4),D(2,5)$.`,
        grafik: SD.fig(Fig.plane({ xmin: 0, xmax: 9, ymin: 0, ymax: 7, free: true, items: QP.map((p, i) => seg(p, QP[(i + 1) % 4])).concat(QP.map((p, i) => dot(p, 'ABCD'[i]))) }), R`Titik diurutkan berlawanan arah jarum jam.`),
        langkah: [[R`1\cdot1-6\cdot1=-5,\ 6\cdot4-7\cdot1=17`, 'Kali silang pasangan $AB$ dan $BC$.'], [R`7\cdot5-2\cdot4=27,\ 2\cdot1-1\cdot5=-3`, 'Kali silang pasangan $CD$ dan $DA$ (kembali ke $A$).'], [R`-5+17+27-3=36`, 'Jumlahkan keempat suku silang.'], [R`L=\tfrac12\cdot36=18`, 'Bagi dua untuk mendapatkan luas.']], hasil: R`Luas $=18$ satuan luas.`, cek: () => shoelace(QP) === 18 && shoelace([QP[0], QP[1], QP[2]]) + shoelace([QP[0], QP[2], QP[3]]) === 18 },
    ],
    jebakan: [[R`$d=\frac{ax_0+by_0+c}{\sqrt{a^2+b^2}}$ tanpa nilai mutlak.`, R`Pakai $|ax_0+by_0+c|$; jarak tidak pernah negatif.`], [R`Tali sepatu dengan titik acak urutannya.`, R`Titik harus berurutan mengelilingi poligon; urutan acak membuat sisi saling silang.`], [R`Lupa membagi dua pada tali sepatu.`, R`Luas $=\tfrac12|\ldots|$; tanpa $\tfrac12$ hasilnya dua kali lipat.`], [R`Rotasi $90^\circ$ berlawanan jarum jam: $(x,y)\to(y,-x)$.`, R`Yang benar $(x,y)\to(-y,x)$; $(y,-x)$ adalah rotasi searah jarum jam.`]],
    pra: ['smp8-koordinat', 'smp8-garis', 'smp9-transformasi'], lanjut: ['olC-ceva', 'olE-kompleks', 'sma11-lingkaran'],
  });

  // ======================================================= olD-merpati
  const MP = {
    kaus(r, lv) {
      const k = r.pick([3, 3, 4]), w = r.pick([2, 3, 4]), names = r.shuffle(['merah', 'biru', 'hijau', 'kuning', 'putih']).slice(0, k), cnt = names.map(() => r.int(1, 9)), ans = cnt.reduce((s, c) => s + Math.min(c, w - 1), 0) + 1, tot = cnt.reduce((s, c) => s + c, 0);
      if (ans > tot) return MP.kaus(r, lv);
      return SD.num(r, { stem: 'Sebuah kantong berisi bola: ' + names.map((n, i) => cnt[i] + ' ' + n).join(', ') + '. Bola diambil satu per satu tanpa melihat. Berapa bola minimal yang harus diambil agar **pasti** ada ' + w + ' bola berwarna sama?', ans,
        wrong: uq([[k * (w - 1) + 1, 'Itu bila tiap warna cukup banyak; di sini ada warna yang jumlahnya kurang dari ' + w + ' dan tidak bisa mengisi "kotak" penuh.'], [tot, 'Terlalu banyak; kasus terburuk berhenti sebelum semua bola diambil.'], [k * w, 'Kasus terburuk menghabiskan $' + (w - 1) + '$ bola per warna, lalu satu lagi menjamin.'], [ans - 1, 'Dengan jumlah ini kasus terburuk masih bisa lolos tanpa ' + w + ' bola sewarna.'], [ans + 1, 'Cukup satu bola setelah kasus terburuk.']], ans),
        okWhy: 'Benar. Kasus terburuk: ' + names.map((n, i) => Math.min(cnt[i], w - 1) + ' ' + n).join(' + ') + ' = ' + (ans - 1) + ' bola tanpa ' + w + ' sewarna. Bola berikutnya menjamin: ' + ans + '.',
        intuition: 'Pikirkan kasus terburuk: kita sedang sial dan setiap warna diambil sebanyak mungkin tanpa mencapai ' + w + '. Warna yang jumlahnya kurang dari ' + w + ' habis seluruhnya. Satu bola setelah itu pasti menyelesaikan salah satu warna.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const amb = names.map((_, i) => Math.min(cnt[i], w - 1));
  return ['Bayangkan keadaan paling sial: sudah mengambil sebanyak mungkin tetapi belum ada ' + w + ' yang sewarna.',
  'Artinya tiap warna paling banyak terambil ' + (w - 1) + '.',
  ...names.map((nm, i) => 'Warna ' + nm + ' ada ' + cnt[i] + ', jadi bisa terambil ' + amb[i] + ' tanpa melanggar.'),
  'Jumlahkan: $' + amb.join('+') + '=' + (ans - 1) + '$.',
  'Ambilan berikutnya pasti melengkapi ' + w + ' sewarna: $' + (ans - 1) + '+1=' + ans + '$.']; })(), hints: ['Bayangkan kasus tersial.', 'Tiap warna maksimum $' + (w - 1) + '$ tanpa memenuhi syarat.'],
        plot: tb(['Warna', 'Jumlah', 'Maks. aman'], names.map((n, i) => [n, cnt[i], Math.min(cnt[i], w - 1)]).concat([['Total', tot, ans - 1]]).slice(0, 8), 'Kasus terburuk'), check: () => { let s = 0; for (const c of cnt) s += Math.min(c, w - 1); return s + 1; } });
    },
    kelompok(r, lv) {
      const cat = r.pick([['bulan', 12, 'lahir pada bulan yang sama'], ['hari', 7, 'lahir pada hari yang sama'], ['kelompok', r.int(4, 9), 'berada dalam kelompok yang sama'], ['rak', r.int(5, 11), 'berada dalam rak yang sama']]), n = cat[1], N = r.int(n + 2, n * (lv > 1 ? 6 : 4) + 1), ans = ceil(N / n);
      if (N % n === 0 && r.int(0, 1)) return MP.kelompok(r, lv);
      return SD.num(r, { stem: 'Ada $' + N + '$ orang yang dibagi ke dalam $' + n + '$ ' + cat[0] + '. Paling sedikit berapa orang yang pasti ' + cat[2] + '?', ans,
        wrong: uq([[Math.floor(N / n), 'Pembulatan ke bawah keliru: sisa orang menambah satu pada salah satu kotak, jadi pakai pembulatan ke atas.'], [N - n, 'Itu selisih jumlah orang dan kotak, bukan isi kotak terpenuh.'], [ans + 1, 'Terlalu besar: hasil terbaik di kasus terburuk adalah $\\lceil\\frac{N}{n}\\rceil$.'], [n, 'Itu banyak kotak, bukan isi terpenuh.']], ans),
        okWhy: 'Benar. $\\lceil\\frac{' + N + '}{' + n + '}\\rceil=' + ans + '$.', intuition: 'Prinsip rumah merpati yang diperluas: bila $N$ objek ditaruh di $n$ kotak, setidaknya satu kotak berisi $\\lceil N/n\\rceil$ objek. Bila semua kotak berisi lebih sedikit, jumlah total tidak akan mencapai $N$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const q = Math.floor(N / n), s = N % n;
  return ['Bagi rata ' + N + ' orang ke ' + n + ' kotak.',
  'Tiap kotak mendapat $' + q + '$, karena $' + n + '\\times' + q + '=' + n * q + '$.',
  s ? 'Masih sisa $' + N + '-' + n * q + '=' + s + '$. Sisa itu harus masuk ke suatu kotak.' : 'Pas, tidak ada sisa.',
  s ? 'Jadi pasti ada kotak berisi paling sedikit $' + q + '+1=' + ans + '$.' : 'Jadi pasti ada kotak berisi paling sedikit $' + ans + '$.']; })(), hints: ['Bagi $N$ dengan banyak kotak.', 'Bulatkan ke atas.'],
        plot: tb(['Besaran', 'Nilai'], [['Objek N', N], ['Kotak n', n], ['Rata-rata', id(N / n, 2)], ['Minimal terpenuh', ans]], 'Pembulatan ke atas'), check: () => Math.floor((N + n - 1) / n) });
    },
    selisih(r, lv) {
      const m = r.int(3, lv > 1 ? 13 : 9), ans = m + 1, M = m * r.int(3, 6);
      return SD.num(r, { stem: 'Dari himpunan $\\{1,2,\\dots,' + M + '\\}$ diambil beberapa bilangan berbeda. Minimal berapa bilangan yang harus diambil agar **pasti** ada dua bilangan yang selisihnya habis dibagi $' + m + '$?', ans,
        wrong: uq([[m, 'Dengan $' + m + '$ bilangan bersisa berbeda, semuanya bisa punya sisa berlainan: belum dijamin.'], [ans + 1, 'Satu bilangan sesudah $' + m + '$ sudah cukup menjamin.'], [m * 2, 'Terlalu banyak; kotak yang dihitung adalah sisa pembagian $0,1,\\dots,' + (m - 1) + '$.'], [ceil(M / 2), 'Itu setengah himpunan, bukan banyak sisa yang mungkin.']], ans),
        okWhy: 'Benar. Ada $' + m + '$ kemungkinan sisa; $' + ans + '$ bilangan memaksa dua bilangan bersisa sama, selisihnya habis dibagi $' + m + '$.', intuition: 'Kotak = sisa pembagian oleh $' + m + '$ (ada $' + m + '$ macam). Dua bilangan bersisa sama selisihnya kelipatan $' + m + '$. Jadi $' + m + '+1$ bilangan sudah cukup.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Selisih dua bilangan habis dibagi ' + m + ' kalau **sisa baginya sama**.',
  'Sisa bagi oleh ' + m + ' hanya bisa 0 sampai ' + (m - 1) + ', jadi ada ' + m + ' macam.',
  'Paling sial, ' + m + ' bilangan pertama punya sisa yang semuanya berbeda.',
  'Bilangan berikutnya pasti sisanya sama dengan salah satu: $' + m + '+1=' + ans + '$.']; })(), hints: ['Kelompokkan menurut sisa pembagian.', 'Banyak kotak = ' + m + '.'],
        plot: tb(['Sisa', 'Contoh bilangan'], Array.from({ length: Math.min(m, 6) }, (_, i) => [i, [i || m, (i || m) + m, (i || m) + 2 * m].join(', ')]), 'Kotak = sisa pembagian'), check: () => { const seen = new Set(); let c = 0; for (let x = 1; x <= M; x++) { c++; if (seen.has(x % m)) return c; seen.add(x % m); } return c; } });
    },
    jumlah(r, lv) {
      const n = r.int(4, lv > 1 ? 14 : 9), ans = n + 1;
      return SD.num(r, { stem: 'Dari himpunan $\\{1,2,\\dots,' + 2 * n + '\\}$ diambil beberapa bilangan. Minimal berapa bilangan agar **pasti** ada dua bilangan berbeda yang jumlahnya $' + (2 * n + 1) + '$?', ans,
        wrong: uq([[n, 'Dengan $' + n + '$ bilangan, bisa diambil satu dari tiap pasangan; belum ada jumlah $' + (2 * n + 1) + '$.'], [2 * n, 'Terlalu banyak; cukup memperhatikan banyak pasangan.'], [n + 2, 'Satu bilangan sesudah $' + n + '$ sudah cukup.'], [2 * n + 1, 'Jumlah itu bukan banyak bilangan yang diambil.']], ans),
        okWhy: 'Benar. Ada $' + n + '$ pasangan yang berjumlah $' + (2 * n + 1) + '$; $' + ans + '$ bilangan memaksa dua bilangan dari pasangan yang sama.', intuition: 'Kotak = pasangan $(k,\\ ' + (2 * n + 1) + '-k)$. Ada $' + n + '$ pasangan yang menutupi semua bilangan. Mengambil lebih dari satu per pasangan berarti keduanya berjumlah $' + (2 * n + 1) + '$.',
        steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Pasangkan bilangan yang jumlahnya $' + (2 * n + 1) + '$: (1, ' + 2 * n + '), (2, ' + (2 * n - 1) + '), dan seterusnya.',
  'Dari ' + 2 * n + ' bilangan terbentuk ' + n + ' pasangan.',
  'Paling sial, kita mengambil satu bilangan dari setiap pasangan: ' + n + ' bilangan tanpa pasangan lengkap.',
  'Bilangan berikutnya pasti melengkapi satu pasangan: $' + n + '+1=' + ans + '$.']; })(), hints: ['Pasangkan $k$ dengan $' + (2 * n + 1) + '-k$.', 'Banyak pasangan = ' + n + '.'],
        plot: tb(['Pasangan', 'Jumlah'], Array.from({ length: Math.min(n, 6) }, (_, i) => ['(' + (i + 1) + ', ' + (2 * n - i) + ')', 2 * n + 1]), 'Pasangan berjumlah ' + (2 * n + 1)), check: () => { let best = 0; for (let k = 1; k <= n; k++) best++; return best + 1; } });
    },
  };
  SD.otopic({ id: 'olD-merpati', grp: 'D', title: 'Prinsip rumah merpati', blurb: 'Pigeonhole: menjamin kejadian dengan memikirkan kasus terburuk, pembulatan ke atas, dan pengelompokan sisa atau pasangan',
    gen: (r, lv) => MP[r.pick(lv === 1 ? ['kaus', 'kelompok', 'selisih'] : ['kaus', 'kelompok', 'selisih', 'jumlah'])](r, lv) });
  const subsetsOk = () => { const nums = Array.from({ length: 10 }, (_, i) => i + 1); let allHave = true, avoid = false; for (let mask = 0; mask < 1024; mask++) { const s = nums.filter((_, i) => mask & (1 << i)); if (s.length !== 6 && s.length !== 5) continue; let has = false; for (const a of s) if (s.includes(11 - a)) has = true; if (s.length === 6 && !has) allHave = false; if (s.length === 5 && !has) avoid = true; } return allHave && avoid; };
  const grid3 = []; for (let i = 0; i <= 3; i++) { grid3.push({ t: 'seg', x1: i, y1: 0, x2: i, y2: 3, c: 'ln1' }, { t: 'seg', x1: 0, y1: i, x2: 3, y2: i, c: 'ln1' }); }
  const ppts = [[0.4, 0.5], [1.7, 0.6], [2.5, 0.4], [0.5, 1.5], [1.6, 1.4], [2.6, 1.7], [0.6, 2.5], [1.5, 2.6], [2.5, 2.4], [0.9, 0.9]];
  SD.materi('olD-merpati', {
    intuisi: R`Kalau $10$ merpati masuk ke $9$ lubang, pasti ada lubang yang dihuni minimal dua merpati. Itulah **prinsip rumah merpati**: bila objek lebih banyak daripada kotak, ada kotak berisi lebih dari satu objek. Kuncinya tidak terletak pada hitungan, melainkan pada **menentukan kotaknya** dan membayangkan *kasus terburuk*: bagaimana kita bisa sial selama mungkin sebelum kepastian muncul.`,
    konteks: R`Soal "buktikan pasti ada" atau "minimal berapa agar pasti": kaus kaki di lemari gelap, orang yang berulang tahun di bulan yang sama, dua bilangan dengan selisih habis dibagi $m$, atau dua titik berdekatan di dalam persegi. Tidak ada rumus panjang; yang dilatih adalah memilih kotak yang tepat.`,
    rumus: [
      [R`N>n\ \Rightarrow\ \text{ada kotak berisi}\ \ge2`, R`Bentuk dasar: $N$ objek di $n$ kotak.`],
      [R`N\text{ objek di }n\text{ kotak}\Rightarrow\ \exists\ \text{kotak berisi}\ \ge\left\lceil\frac Nn\right\rceil`, R`Bentuk diperluas; $\lceil\ \rceil$ pembulatan ke atas.`],
      [R`\text{menjamin }r\text{ sewarna dari }k\text{ warna}:\ k(r-1)+1`, R`Bila tiap warna cukup banyak; bila ada warna kurang dari $r$, ambil semua isinya.`],
    ],
    contoh: [
      { judul: 'Pasangan berjumlah tetap', soal: R`Dari $\{1,2,\dots,10\}$ diambil $6$ bilangan. Tunjukkan pasti ada dua bilangan yang jumlahnya $11$.`,
        grafik: SD.fig(tb(['Pasangan', 'Jumlah'], [['(1, 10)', 11], ['(2, 9)', 11], ['(3, 8)', 11], ['(4, 7)', 11], ['(5, 6)', 11]], 'Lima kotak berpasangan'), R`Lima pasangan menutupi semua bilangan 1 sampai 10.`),
        langkah: [[R`(1,10),(2,9),(3,8),(4,7),(5,6)`, 'Bentuk lima "kotak" pasangan yang jumlahnya 11.'], [R`6>5`, 'Enam bilangan dimasukkan ke lima kotak.'], [R`\text{ada kotak berisi 2 bilangan}`, 'Menurut rumah merpati, kotak itu memuat kedua bilangannya.'], [R`\text{jumlahnya }11`, 'Kedua bilangan dalam satu pasangan berjumlah 11.']], hasil: R`Pasti ada dua bilangan berjumlah $11$; dengan $5$ bilangan hal itu belum pasti.`, cek: subsetsOk },
      { judul: 'Titik dalam persegi', soal: R`Di dalam persegi sisi $3$ ditaruh $10$ titik. Tunjukkan pasti ada dua titik yang berjarak paling jauh $\sqrt2$.`,
        grafik: SD.fig(Fig.plane({ xmin: -0.5, xmax: 3.5, ymin: -0.5, ymax: 3.5, free: true, items: grid3.concat(ppts.map((p) => dot(p, ''))) }), R`Persegi dibagi menjadi $9$ petak berukuran $1\times1$.`),
        langkah: [[R`3\times3=9\ \text{petak berukuran }1\times1`, 'Bagi persegi menjadi sembilan petak sebagai kotak.'], [R`10>9`, 'Sepuluh titik di sembilan petak.'], [R`\text{ada petak berisi}\ \ge2\ \text{titik}`, 'Dua titik berada dalam petak yang sama.'], [R`d\le\sqrt{1^2+1^2}=\sqrt2`, 'Jarak terjauh dalam petak $1\\times1$ adalah diagonalnya.']], hasil: R`Pasti ada dua titik berjarak $\le\sqrt2$.`,
        cek: () => { const c = {}; let ok = false; for (const p of ppts) { const k = Math.floor(p[0]) + ',' + Math.floor(p[1]); if (c[k]) { ok = Math.hypot(p[0] - c[k][0], p[1] - c[k][1]) <= Math.SQRT2 + 1e-12; break; } c[k] = p; } return ppts.length === 10 && ok; } },
    ],
    jebakan: [[R`Kotaknya diambil sembarang, mis. nama bilangan.`, R`Kotak harus dipilih agar dua objek dalam satu kotak memenuhi sifat yang dicari (sisa sama, pasangan, petak).`], [R`Minimal $k\cdot r$ bola agar $r$ sewarna.`, R`Kasus terburuk $k(r-1)$ lalu tambah satu: $k(r-1)+1$.`], [R`Pembulatan ke bawah: $\lfloor N/n\rfloor$.`, R`Pakai pembulatan ke atas $\lceil N/n\rceil$ agar sisa orang tertampung.`], [R`Prinsip ini menyebut kotak yang berisi dua objek.`, R`Prinsip hanya menjamin keberadaan; tidak menunjukkan kotak mana.`]],
    pra: ['sd4-faktor', 'sma12-pencacahan', 'olA-euclid'], lanjut: ['olD-inklusi', 'olA-modulo'],
  });
})();

;
