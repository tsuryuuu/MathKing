/* sma_lengkap.js: sub-materi SMA yang belum ada: regresi & korelasi, transformasi dengan matriks, bilangan kompleks, transformasi fungsi. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig, R = String.raw;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const jml = (a) => a.reduce((x, y) => x + y, 0);
  const k1 = (v) => String(v).replace('.', '{,}');
  // ax + b, tanpa koefisien 1 dan suku nol
  const lin = (a, b, v = 'x') => (a === 0 ? String(b) : (a === 1 ? '' : a === -1 ? '-' : k1(a)) + v + (b > 0 ? '+' + k1(b) : b < 0 ? k1(b) : ''));
  const unik = (ok, calon) => { const s = new Set([ok]); return calon.filter(([t]) => !s.has(t) && s.add(t)); };
  const pilih = (r, o) => SD.mc(r, Object.assign({}, o, { ok: { tex: o.ok[0], why: o.ok[1] }, bad: unik(o.ok[0], o.bad).map(([tex, why]) => ({ tex, why })), accept: null }));

  // ======================================================= sma11-regresi
  const SISA = [[2, -1, -2, -1, 2], [-1, 2, 0, -2, 1], [1, -2, 0, 2, -1], [0, 0, 0, 0, 0]];
  const dataReg = (r, lv) => {
    for (;;) {
      const m = r.nz(lv === 1 ? 1 : -5, 6), c = r.int(2, 40), s = r.pick(SISA.slice(0, 3)), k = r.int(1, lv === 1 ? 1 : 3), x = [1, 2, 3, 4, 5], y = x.map((v, i) => c + m * v + k * s[i]);
      if (y.every((v) => v >= 0)) return { m, c, x, y };
    }
  };
  const kuadratTerkecil = (x, y) => { const n = x.length, sx = jml(x), sy = jml(y), sxy = jml(x.map((v, i) => v * y[i])), sxx = jml(x.map((v) => v * v)); const m = (n * sxy - sx * sy) / (n * sxx - sx * sx); return [m, (sy - m * sx) / n]; };
  const tabelXY = (d) => Fig.table({ head: ['x', 'y'], rows: d.x.map((v, i) => [v, d.y[i]]), alt: 'Data pasangan x dan y' });
  const pencar = (x, y, m, c, cap) => {
    const ymax = Math.max(...y, m === undefined ? 0 : m * 6 + c, m === undefined ? 0 : c) + 2, ymin = Math.min(0, ...y, m === undefined ? 0 : m * 6 + c);
    const items = x.map((v, i) => ({ t: 'pt', x: v, y: y[i] }));
    if (m !== undefined) items.push({ t: 'fn', f: (t) => m * t + c, c: 'ln2' });
    return Fig.plane({ xmin: 0, xmax: 6, ymin, ymax, free: true, xstep: 1, ystep: Math.max(1, Math.ceil((ymax - ymin) / 8 / 5) * 5), items, caption: cap, alt: 'Diagram pencar' });
  };
  const RG = {
    garis(r, lv) {
      const d = dataReg(r, lv), tanya = r.pick(['gradien', 'persamaan']), [m, c] = [d.m, d.c], sx = 15, sy = jml(d.y), sxy = jml(d.x.map((v, i) => v * d.y[i]));
      const langkah = [R`$\sum x=15,\ \sum y=` + sy + R`,\ \sum xy=` + sxy + R`,\ \sum x^2=55$.`, R`$b=\dfrac{n\sum xy-\sum x\sum y}{n\sum x^2-(\sum x)^2}=\dfrac{5\cdot` + sxy + '-' + sx + R`\cdot` + sy + '}{50}=' + m + '$.', R`$a=\bar y-b\bar x=` + k1(sy / 5) + '-(' + m + R`)\cdot3=` + c + '$.'];
      const base = { intuition: 'Garis regresi adalah garis yang paling dekat dengan semua titik data: jumlah kuadrat jarak tegaknya paling kecil.', steps: langkah, hints: ['Hitung dulu jumlah x, y, xy, dan x².', 'Garis regresi selalu melewati titik rata-rata.'], plot: pencar(d.x, d.y, undefined, 0, 'Diagram pencar data') };
      const soal = 'Data $(x,y)$: ' + d.x.map((v, i) => '$(' + v + ',' + d.y[i] + ')$').join(', ') + '. ';
      if (tanya === 'gradien') return SD.num(r, Object.assign(base, { stem: soal + 'Koefisien regresi $b$ pada $y=a+bx$ adalah ….', ans: m, allowNeg: true,
        wrong: [[-m, 'Periksa tandanya: apakah y naik atau turun?'], [c, 'Itu konstanta a.'], [(d.y[4] - d.y[0]) / 4, 'Regresi memakai semua titik, bukan hanya ujungnya.'], [m + 1, 'Hitung ulang pembilangnya.']], okWhy: 'Benar.', check: () => kuadratTerkecil(d.x, d.y)[0] }));
      return pilih(r, Object.assign(base, { stem: soal + 'Persamaan garis regresinya adalah ….', ok: ['y=' + lin(m, c), 'Benar. Garis ini memenuhi rumus kuadrat terkecil.'],
        bad: [['y=' + lin(c, m), 'Konstanta dan koefisien x tertukar.'], ['y=' + lin(-m, c), 'Arah garisnya terbalik.'], ['y=' + lin(m, sy / 5), 'Konstanta a bukan rata-rata y.'], ['y=' + lin(m, c + 2), 'Garis tidak melewati titik rata-rata.'], ['y=' + lin(m + 1, c - 3), 'Gradiennya keliru.']],
        check: () => { const [a, b] = kuadratTerkecil(d.x, d.y); return Math.abs(a - m) < 1e-9 && Math.abs(b - c) < 1e-9; } }));
    },
    prediksi(r, lv) {
      const d = dataReg(r, lv), x0 = r.int(6, lv === 1 ? 9 : 20), m = Math.abs(d.m), c = d.c, ans = c + m * x0, konteks = r.pick([['jam belajar', 'nilai'], ['biaya iklan (juta)', 'penjualan'], ['usia pohon (tahun)', 'tinggi (dm)'], ['jumlah pengunjung (ratus)', 'pendapatan (juta)']]);
      return SD.num(r, { stem: 'Hubungan ' + konteks[0] + ' ($x$) dan ' + konteks[1] + ' ($y$) didekati garis regresi $y=' + lin(m, c) + '$. Perkiraan $y$ saat $x=' + x0 + '$ adalah ….', ans,
        wrong: [[m * x0, 'Konstantanya belum ditambahkan.'], [c * x0 + m, 'Konstanta dan koefisien tertukar.'], [m + c + x0, 'x harus dikalikan koefisiennya.'], [ans - m, 'Itu untuk x sebelumnya.']],
        okWhy: 'Benar.', intuition: 'Garis regresi dipakai untuk menaksir: masukkan nilai x ke persamaannya.', steps: ['$y=' + lin(m, c) + '$.', '$y=' + m + R`\cdot` + x0 + '+' + c + '=' + ans + '$.'], hints: ['Ganti x dengan angkanya.', 'Kalikan dulu, baru jumlahkan.'], plot: pencar([1, 2, 3, 4, 5], [1, 2, 3, 4, 5].map((v) => c + m * v), m, c, 'Garis regresi'),
        check: () => deret(x0).reduce((t) => t + m, c) });
    },
    korelasi(r, lv) {
      const a = r.int(2, 9), b = r.int(2, 9), rr = r.pick(lv === 1 ? [0.5, 0.8, -0.5, -0.8] : [0.2, 0.4, 0.6, 0.8, 0.9, -0.3, -0.6, -0.9]), Sxx = a * a * 100, Syy = b * b * 100, Sxy = Math.round(rr * a * b * 1000) / 10, det = lv === 3 && r.chance(0.5), ans = det ? Math.round(rr * rr * 10000) / 100 : rr;
      return SD.num(r, { stem: 'Diketahui $S_{xx}=' + Sxx + '$, $S_{yy}=' + Syy + '$, dan $S_{xy}=' + k1(Sxy) + '$. ' + (det ? 'Koefisien determinasi (dalam persen) adalah ….' : 'Koefisien korelasi $r$ adalah ….'), ans, fmt: (v) => SD.id(v) + (det ? '%' : ''), allowNeg: true,
        wrong: det ? [[Math.round(Math.abs(rr) * 100), 'Determinasi adalah r kuadrat.'], [100 - ans, 'Itu bagian yang tidak dijelaskan.'], [ans / 2, 'Hitung ulang kuadratnya.'], [ans + 10, 'Hitung ulang.']] : [[-rr, 'Tandanya mengikuti tanda S_xy.'], [Math.round((Sxy / Sxx) * 1000) / 1000, 'Itu koefisien regresi, bukan korelasi.'], [Math.round(rr * rr * 100) / 100, 'Itu koefisien determinasi.'], [Math.round((rr / 2) * 100) / 100, 'Penyebutnya akar dari hasil kali.']],
        okWhy: 'Benar.', intuition: 'r mengukur seberapa lurus sebaran titiknya, dari −1 sampai 1. Kuadratnya menyatakan bagian variasi y yang dijelaskan x.', steps: [R`$r=\dfrac{S_{xy}}{\sqrt{S_{xx}S_{yy}}}=\dfrac{` + k1(Sxy) + '}{' + a * b * 100 + '}=' + k1(rr) + '$.', det ? '$r^2=' + k1(Math.round(rr * rr * 100) / 100) + R`=` + k1(ans) + R`\%$.` : 'Jadi $r=' + k1(rr) + '$.'], hints: ['Akarkan hasil kali S_xx dan S_yy.', det ? 'Kuadratkan r.' : 'Tanda r sama dengan tanda S_xy.'],
        check: () => { const v = Sxy / Math.sqrt(Sxx * Syy); return det ? Math.round(v * v * 10000) / 100 : Math.round(v * 1000) / 1000; } });
    },
    arah(r) {
      const tipe = r.pick(['positif kuat', 'negatif kuat', 'positif lemah', 'hampir tidak ada']), x = deret(10, 1).map((v) => v * 0.55), acak = () => r.int(-4, 4) / 10;
      const y = x.map((v) => (tipe === 'positif kuat' ? 1 + v + acak() / 2 : tipe === 'negatif kuat' ? 7 - v + acak() / 2 : tipe === 'positif lemah' ? 2.5 + v * 0.45 + r.int(-18, 18) / 10 : 4 + r.int(-25, 25) / 10));
      const kor = (() => { const n = x.length, mx = jml(x) / n, my = jml(y) / n; return jml(x.map((v, i) => (v - mx) * (y[i] - my))) / Math.sqrt(jml(x.map((v) => (v - mx) ** 2)) * jml(y.map((v) => (v - my) ** 2))); })();
      const cocok = tipe === 'positif kuat' ? kor > 0.85 : tipe === 'negatif kuat' ? kor < -0.85 : tipe === 'positif lemah' ? kor > 0.3 && kor < 0.75 : Math.abs(kor) < 0.25;
      if (!cocok) return RG.arah(r);
      return SD.mc(r, { stem: 'Perhatikan diagram pencar. Titik-titiknya: ' + x.map((v, i) => '(' + Math.round(v * 10) / 10 + '; ' + Math.round(y[i] * 10) / 10 + ')').join(', ') + '. Korelasinya paling tepat disebut ….',
        ok: { text: tipe, why: 'Benar. Nilai r data ini sekitar ' + String(Math.round(kor * 100) / 100).replace('.', ',') + '.' }, bad: ['positif kuat', 'negatif kuat', 'positif lemah', 'hampir tidak ada', 'negatif lemah'].filter((t) => t !== tipe).map((t) => ({ text: t, why: 'Lihat arah dan kerapatan titiknya.' })), accept: null,
        intuition: 'Arah titik menentukan tanda korelasi, kerapatannya terhadap garis lurus menentukan kuat lemahnya.', steps: ['Lihat arah sebaran: naik, turun, atau acak.', 'Lihat seberapa rapat titiknya mengikuti garis lurus.'], hints: ['Naik berarti positif.', 'Makin rapat makin kuat.'], plot: Fig.plane({ xmin: 0, xmax: 6, ymin: 0, ymax: 8, free: true, items: x.map((v, i) => ({ t: 'pt', x: v, y: y[i] })), alt: 'Diagram pencar' }), check: () => cocok });
    },
  };

  // ======================================================= sma11-transmat
  const titik = (x, y) => '(' + x + ',\\,' + y + ')';
  const mat = (m) => R`\begin{pmatrix}` + m[0] + '&' + m[1] + R`\\` + m[2] + '&' + m[3] + R`\end{pmatrix}`;
  const kali = (m, x, y) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const TR = [
    ['refleksi terhadap sumbu-$x$', [1, 0, 0, -1]], ['refleksi terhadap sumbu-$y$', [-1, 0, 0, 1]], ['refleksi terhadap garis $y=x$', [0, 1, 1, 0]], ['refleksi terhadap garis $y=-x$', [0, -1, -1, 0]],
    [R`rotasi $90^\circ$ berlawanan arah jarum jam terhadap $O$`, [0, -1, 1, 0]], [R`rotasi $180^\circ$ terhadap $O$`, [-1, 0, 0, -1]], [R`rotasi $270^\circ$ berlawanan arah jarum jam terhadap $O$`, [0, 1, -1, 0]],
  ];
  const gbTitik = (p, q) => { const b = Math.max(3, ...p.concat(q).map(Math.abs)) + 1; return Fig.plane({ xmin: -b, xmax: b, ymin: -b, ymax: b, free: true, items: [{ t: 'seg', x1: 0, y1: 0, x2: p[0], y2: p[1], c: 'dash' }, { t: 'seg', x1: 0, y1: 0, x2: q[0], y2: q[1], c: 'ln2' }, { t: 'pt', x: p[0], y: p[1], label: 'P' }, { t: 'pt', x: q[0], y: q[1], label: "P'", c: 'dot2' }], alt: 'Titik dan bayangannya' }); };
  const TM = {
    bayangan(r, lv) {
      const [nama, m] = r.pick(lv === 1 ? TR.slice(0, 4) : TR), x = r.nz(-8, 8), y = r.nz(-8, 8), [u, v] = kali(m, x, y);
      return pilih(r, { stem: 'Bayangan titik $P' + titik(x, y) + '$ oleh ' + nama + ' adalah ….', ok: [titik(u, v), 'Benar.'],
        bad: [[titik(-u, -v), 'Kedua tandanya terbalik.'], [titik(v, u), 'Koordinatnya tertukar.'], [titik(-u, v), 'Tanda koordinat pertama keliru.'], [titik(u, -v), 'Tanda koordinat kedua keliru.'], [titik(-v, -u), 'Periksa matriks transformasinya.']],
        intuition: 'Tiap transformasi linear punya matriks. Bayangan titik adalah matriks dikali vektor posisinya.', steps: ['Matriksnya $' + mat(m) + '$.', '$' + mat(m) + R`\begin{pmatrix}` + x + R`\\` + y + R`\end{pmatrix}=\begin{pmatrix}` + u + R`\\` + v + R`\end{pmatrix}$.`], hints: ['Cari bayangan titik (1,0) dan (0,1).', 'Kalikan baris dengan kolom.'], plot: gbTitik([x, y], [u, v]), check: () => m[0] * x + m[1] * y === u && m[2] * x + m[3] * y === v });
    },
    komposisi(r, lv) {
      const [n1, m1] = r.pick(TR), k = r.pick([2, 3, -2]), a = r.nz(-5, 5), b = r.nz(-5, 5), x = r.nz(-6, 6), y = r.nz(-6, 6), geser = lv < 3 || r.chance(0.5), [u, v] = kali(m1, x, y), ans = geser ? [u + a, v + b] : [k * u, k * v], salah = geser ? kali(m1, x + a, y + b) : [u + k, v + k];
      const kedua = geser ? 'ditranslasi oleh $' + R`\binom{` + a + '}{' + b + '}$' : 'didilatasi pusat $O$ dengan faktor $' + k + '$';
      return pilih(r, { stem: 'Titik $P' + titik(x, y) + '$ dikenai ' + n1 + ', **lalu** ' + kedua + '. Bayangan akhirnya adalah ….', ok: [titik(...ans), 'Benar.'],
        bad: [[titik(...salah), geser ? 'Urutannya terbalik: transformasi pertama dikerjakan dulu.' : 'Dilatasi mengalikan, bukan menambah.'], [titik(u, v), 'Transformasi kedua belum dikerjakan.'], [titik(ans[1], ans[0]), 'Koordinatnya tertukar.'], [titik(-ans[0], -ans[1]), 'Periksa tandanya.'], [titik(ans[0] + 1, ans[1]), 'Hitung ulang.']],
        intuition: 'Komposisi dikerjakan satu per satu sesuai urutan cerita: hasil transformasi pertama menjadi masukan transformasi kedua.', steps: ['Hasil pertama: $' + titik(u, v) + '$.', (geser ? 'Geser: $(' + u + '+(' + a + '),\\,' + v + '+(' + b + '))' : 'Dilatasi: $' + k + R`\cdot` + titik(u, v)) + '=' + titik(...ans) + '$.'], hints: ['Kerjakan sesuai urutan.', 'Catat hasil antara.'], plot: gbTitik([x, y], ans), check: () => { let p = kali(m1, x, y); p = geser ? [p[0] + a, p[1] + b] : [p[0] * k, p[1] * k]; return p[0] === ans[0] && p[1] === ans[1]; } });
    },
    matriks(r) {
      const i = r.int(0, TR.length - 1), [nama, m] = TR[i];
      return pilih(r, { stem: 'Matriks untuk ' + nama + ' adalah ….', ok: [mat(m), 'Benar. Kolomnya adalah bayangan (1,0) dan (0,1).'], bad: r.shuffle(TR.filter((_, j) => j !== i)).slice(0, 4).map(([n, x]) => [mat(x), 'Itu matriks ' + n + '.']),
        intuition: 'Cukup lihat ke mana titik (1,0) dan (0,1) berpindah: keduanya menjadi kolom matriks.', steps: ['Bayangan $(1,0)$ adalah $' + titik(m[0], m[2]) + '$.', 'Bayangan $(0,1)$ adalah $' + titik(m[1], m[3]) + '$.', 'Susun sebagai kolom: $' + mat(m) + '$.'], hints: ['Gambar titik (1,0).', 'Gambar titik (0,1).'], check: () => String(kali(m, 1, 0)) === String([m[0], m[2]]) && String(kali(m, 0, 1)) === String([m[1], m[3]]) });
    },
    luas(r, lv) {
      let m; do m = [r.int(-4, 5), r.int(-3, 4), r.int(-3, 4), r.int(-4, 5)]; while (Math.abs(m[0] * m[3] - m[1] * m[2]) < 2);
      const L = r.int(2, lv === 1 ? 8 : 20), det = m[0] * m[3] - m[1] * m[2], ans = Math.abs(det) * L;
      return SD.num(r, { stem: 'Sebuah bangun seluas $' + L + '$ satuan ditransformasi oleh matriks $' + mat(m) + '$. Luas bayangannya adalah ….', ans,
        wrong: [[L, 'Luas berubah sebesar |determinan|.'], [Math.abs(m[0] * m[3] + m[1] * m[2]) * L, 'Determinan itu ad dikurangi bc.'], [Math.abs(m[0] + m[3]) * L, 'Yang dipakai determinan, bukan jumlah diagonal.'], [Math.abs(det) + L, 'Determinan dikalikan dengan luas.']],
        okWhy: 'Benar.', intuition: 'Determinan adalah faktor pembesaran luas. Tanda negatif hanya berarti bangunnya terbalik.', steps: [R`$\det=(` + m[0] + ')(' + m[3] + ')-(' + m[1] + ')(' + m[2] + ')=' + det + '$.', R`$L'=|` + det + R`|\times ` + L + '=' + ans + '$.'], hints: ['Hitung determinannya.', 'Ambil nilai mutlaknya.'], check: () => { const u = kali(m, 1, 0), v = kali(m, 0, 1); return Math.abs(u[0] * v[1] - u[1] * v[0]) * L; } });
    },
  };

  // ======================================================= sma11-kompleks
  const z = (a, b) => (b === 0 ? String(a) : (a ? a + (b > 0 ? '+' : '') : '') + (b === 1 ? '' : b === -1 ? '-' : b) + 'i');
  const KM = {
    operasi(r, lv) {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-6, 6), d = r.nz(-6, 6), op = r.pick(lv === 1 ? ['+', '-'] : ['×', '×', '-']);
      const h = op === '+' ? [a + c, b + d] : op === '-' ? [a - c, b - d] : [a * c - b * d, a * d + b * c];
      return pilih(r, { stem: 'Hasil dari $(' + z(a, b) + ')' + (op === '×' ? '' : op) + '(' + z(c, d) + ')$ adalah ….', ok: [z(...h), 'Benar.'],
        bad: (op === '×' ? [[z(a * c + b * d, a * d + b * c), 'Ingat i² = −1, bukan 1.'], [z(a * c, b * d), 'Semua suku harus saling dikalikan.'], [z(h[0], -h[1]), 'Tanda bagian imajiner keliru.'], [z(-h[0], h[1]), 'Tanda bagian real keliru.']] : [[z(a + c, b - d), 'Tandanya tidak konsisten.'], [z(a - c, b + d), 'Tandanya tidak konsisten.'], [z(h[1], h[0]), 'Bagian real dan imajiner tertukar.'], [z(h[0] + 1, h[1]), 'Hitung ulang.']]).concat([[z(h[0], h[1] + 1), 'Hitung ulang bagian imajinernya.']]),
        intuition: 'Perlakukan i seperti peubah biasa, lalu ganti setiap i² dengan −1.', steps: op === '×' ? ['Kalikan semua suku: $' + a * c + '+(' + a * d + ')i+(' + b * c + ')i+(' + b * d + ')i^2$.', 'Ganti $i^2=-1$.', 'Hasilnya $' + z(...h) + '$.'] : ['Operasikan bagian real dengan real.', 'Operasikan bagian imajiner dengan imajiner: $' + z(...h) + '$.'], hints: ['Pisahkan bagian real dan imajiner.', 'i² = −1.'],
        check: () => (op === '×' ? h[0] === a * c - b * d && h[1] === a * d + b * c : h[0] === (op === '+' ? a + c : a - c) && h[1] === (op === '+' ? b + d : b - d)) });
    },
    modulus(r, lv) {
      const [p, q, s] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [20, 21, 29]].slice(0, lv === 1 ? 3 : 7)), a = r.pick([p, -p]), b = r.pick([q, -q]);
      return SD.num(r, { stem: 'Modulus dari $z=' + z(a, b) + '$ adalah ….', ans: s, wrong: [[Math.abs(a) + Math.abs(b), 'Pakai Pythagoras, bukan dijumlahkan.'], [a * a + b * b, 'Belum diakarkan.'], [Math.abs(Math.abs(b) - Math.abs(a)), 'Kuadratnya dijumlahkan.'], [s + 1, 'Kelebihan satu.']],
        okWhy: 'Benar.', intuition: 'Bilangan kompleks adalah titik (a, b). Modulusnya jarak titik itu ke nol.', steps: [R`$|z|=\sqrt{a^2+b^2}$.`, R`$\sqrt{` + a * a + '+' + b * b + '}=' + s + '$.'], hints: ['Gambar sebagai titik.', 'Pythagoras.'], plot: gbTitik([Math.sign(a) * 3, Math.sign(b) * 4], [Math.sign(a) * 3, -Math.sign(b) * 4]), check: () => Math.hypot(a, b) });
    },
    pangkat(r, lv) {
      const n = r.int(5, lv === 1 ? 20 : lv === 2 ? 100 : 2000), k = lv === 3 ? r.int(2, 5) : 1, H = [[1, 0], [0, 1], [-1, 0], [0, -1]], pk = H[n % 4], h = [k * pk[0], k * pk[1]];
      return pilih(r, { stem: 'Nilai $' + (k > 1 ? k : '') + 'i^{' + n + '}$ adalah ….', ok: [z(...h), 'Benar.'], bad: [...H, [2, 0]].map((x) => [z(k * x[0], k * x[1]), 'Periksa sisa pangkat dibagi 4.']), intuition: 'Pangkat i berputar tiap empat langkah: i, −1, −i, 1.', steps: ['$' + n + '=4\\cdot' + Math.floor(n / 4) + '+' + (n % 4) + '$.', '$i^{' + n + '}=i^{' + (n % 4) + '}$, hasilnya $' + z(...h) + '$.'], hints: ['Cari sisa n dibagi 4.', 'i⁴ = 1.'], check: () => { let a = k, b = 0; for (let j = 0; j < n; j++) [a, b] = [-b, a]; return a + 0 === h[0] && b + 0 === h[1]; } });
    },
    akar(r) {
      const p = r.int(-6, 6), q = r.int(1, 7), B = -2 * p, C = p * p + q * q, suku = (B ? (B > 0 ? '+' : '-') + Math.abs(B) + 'x' : '');
      const pm = (a, b) => (a ? a + '\\pm ' : '\\pm ') + (b === 1 ? '' : b) + 'i';
      return pilih(r, { stem: 'Akar-akar $x^2' + suku + '+' + C + '=0$ adalah ….', ok: ['x=' + pm(p, q), 'Benar.'], bad: [['x=' + pm(-p, q), 'Tanda bagian real keliru.'], ['x=' + pm(p, q * 2), 'Belum dibagi 2.'], ['x=' + pm(p, q + 1), 'Periksa diskriminannya.'], ['x=' + (p ? p : '') + '\\pm ' + q, 'Diskriminannya negatif, jadi akarnya memuat i.'], ['x=' + pm(B, q), 'Rumus ABC dibagi 2a.']],
        intuition: 'Diskriminan negatif bukan berarti tidak ada akar, hanya akarnya berada di bilangan kompleks dan berpasangan konjugat.', steps: ['$D=(' + B + ')^2-4\\cdot' + C + '=' + (B * B - 4 * C) + '$.', R`$x=\dfrac{` + -B + R`\pm\sqrt{` + (B * B - 4 * C) + '}}{2}$.', '$x=' + pm(p, q) + '$.'], hints: ['Pakai rumus ABC.', '√(−4) = 2i.'], check: () => 2 * p === -B && p * p + q * q === C });
    },
  };

  // ======================================================= sma12-transfungsi
  const kuad = (h, k, a = 1) => (a === 1 ? '' : a === -1 ? '-' : a) + (h === 0 ? 'x^2' : '(x' + (h > 0 ? '-' + h : '+' + -h) + ')^2') + (k > 0 ? '+' + k : k < 0 ? k : '');
  const gbDua = (f, g) => Fig.plane({ xmin: -8, xmax: 8, ymin: -8, ymax: 8, free: true, items: [{ t: 'fn', f, c: 'ln' }, { t: 'fn', f: g, c: 'ln2' }], alt: 'Grafik asal dan bayangannya', caption: 'Garis warna kedua adalah hasil transformasi' });
  const TF = {
    geser(r, lv) {
      const h = r.nz(-5, 5), k = r.nz(-5, 5), a = lv === 1 ? 1 : r.pick([1, 2, -1]), kata = (h > 0 ? h + ' satuan ke kanan' : -h + ' satuan ke kiri') + ' dan ' + (k > 0 ? k + ' satuan ke atas' : -k + ' satuan ke bawah');
      return pilih(r, { stem: 'Grafik $y=' + kuad(0, 0, a) + '$ digeser ' + kata + '. Persamaan barunya adalah ….', ok: ['y=' + kuad(h, k, a), 'Benar.'], bad: [['y=' + kuad(-h, k, a), 'Arah geser mendatar terbalik: ke kanan berarti x dikurangi.'], ['y=' + kuad(h, -k, a), 'Arah geser tegak terbalik.'], ['y=' + kuad(-h, -k, a), 'Kedua arahnya terbalik.'], ['y=' + kuad(k, h, a), 'Geseran mendatar dan tegak tertukar.'], ['y=' + kuad(h, k, -a), 'Menggeser tidak membalik parabola.']],
        intuition: 'Geser ke kanan sejauh h: tulis (x − h). Geser ke atas sejauh k: tambah k di luar.', steps: ['Ganti $x$ dengan $x-(' + h + ')$.', 'Tambahkan $' + k + '$.', '$y=' + kuad(h, k, a) + '$.'], hints: ['Di dalam kurung tandanya terbalik.', 'Cek titik puncaknya.'], plot: gbDua((x) => a * x * x, (x) => a * (x - h) ** 2 + k), check: () => [-2, 0, 3].every((x) => a * (x + h - h) ** 2 + k === a * x * x + k) });
    },
    cermin(r, lv) {
      const m = r.nz(-5, 5), c = r.nz(-6, 6), sumbu = r.pick(lv === 1 ? ['x', 'y'] : ['x', 'y', 'O']), h = sumbu === 'x' ? [-m, -c] : sumbu === 'y' ? [-m, c] : [m, -c], nama = sumbu === 'O' ? 'titik asal $O$' : 'sumbu-$' + sumbu + '$';
      return pilih(r, { stem: 'Grafik $y=' + lin(m, c) + '$ dicerminkan terhadap ' + nama + '. Persamaan bayangannya adalah ….', ok: ['y=' + lin(...h), 'Benar.'], bad: [[-m, -c], [-m, c], [m, -c], [m, c], [c, m], [-c, -m]].map((p) => ['y=' + lin(...p), 'Coba cerminkan satu titik lalu cek di persamaan ini.']),
        intuition: 'Cermin sumbu-x membalik y, cermin sumbu-y membalik x, cermin titik asal membalik keduanya.', steps: [sumbu === 'x' ? 'Ganti $y$ dengan $-y$.' : sumbu === 'y' ? 'Ganti $x$ dengan $-x$.' : 'Ganti $x$ dengan $-x$ dan $y$ dengan $-y$.', 'Hasilnya $y=' + lin(...h) + '$.'], hints: ['Ambil satu titik pada garis.', 'Cerminkan titik itu.'], plot: gbDua((x) => m * x + c, (x) => h[0] * x + h[1]),
        check: () => [1, 2, 5].every((x) => { const y = m * x + c, p = sumbu === 'x' ? [x, -y] : sumbu === 'y' ? [-x, y] : [-x, -y]; return h[0] * p[0] + h[1] === p[1]; }) });
    },
    titik(r, lv) {
      const x = r.nz(-6, 6), y = r.nz(-8, 8), a = r.pick(lv === 1 ? [2, 3] : [2, 3, -2]), h = r.nz(-5, 5), k = r.nz(-5, 5), u = x + h, v = a * y + k;
      return pilih(r, { stem: 'Titik $' + titik(x, y) + '$ terletak pada grafik $y=f(x)$. Titik yang pasti terletak pada grafik $y=' + a + 'f(x' + (h > 0 ? '-' + h : '+' + -h) + ')' + (k > 0 ? '+' + k : k) + '$ adalah ….', ok: [titik(u, v), 'Benar.'],
        bad: [[titik(x - h, v), 'Geseran mendatar terbalik.'], [titik(u, a * (y + k)), 'Kalikan dulu dengan faktor regang, baru ditambah.'], [titik(u, y + k), 'Faktor regang belum dikalikan.'], [titik(x, v), 'Absisnya juga bergeser.'], [titik(a * u, v), 'Faktor di luar f hanya mengubah y.']],
        intuition: 'Perubahan di dalam kurung menggeser x, perubahan di luar fungsi mengubah y.', steps: ['Isi kurung harus sama dengan $' + x + '$, jadi $x_{baru}=' + u + '$.', '$y_{baru}=' + a + R`\cdot(` + y + ')+(' + k + ')=' + v + '$.'], hints: ['Kapan isi kurung sama dengan x lama?', 'Regangkan dulu, baru geser.'], check: () => u - h === x && a * y + k === v });
    },
    puncak(r, lv) {
      const h = r.int(-5, 5), k = r.int(-6, 6), p = r.nz(-5, 5), q = r.nz(-5, 5), balik = lv > 1 && r.chance(0.5), hasil = [h + p, balik ? -k + q : k + q];
      return pilih(r, { stem: 'Parabola $y=' + kuad(h, k) + '$ ' + (balik ? 'dicerminkan terhadap sumbu-$x$, lalu ' : '') + 'digeser oleh $\\binom{' + p + '}{' + q + '}$. Titik puncak akhirnya adalah ….', ok: [titik(...hasil), 'Benar.'],
        bad: [[titik(-h + p, hasil[1]), 'Puncak awalnya keliru dibaca.'], [titik(h - p, k - q), 'Geserannya terbalik.'], [titik(hasil[0], k + q), balik ? 'Pencerminan belum dikerjakan.' : 'Hitung ulang.'], [titik(hasil[1], hasil[0]), 'Koordinatnya tertukar.'], [titik(h, k), 'Itu puncak sebelum transformasi.'], [titik(hasil[0], -hasil[1]), 'Urutannya: cermin dulu, baru geser.']],
        intuition: 'Cukup ikuti perjalanan titik puncaknya; bentuk parabola ikut pindah bersamanya.', steps: ['Puncak awal $' + titik(h, k) + '$.'].concat(balik ? ['Setelah dicerminkan $' + titik(h, -k) + '$.'] : [], ['Setelah digeser $' + titik(...hasil) + '$.']), hints: ['Baca puncak dari bentuk (x − h)² + k.', 'Kerjakan sesuai urutan.'], check: () => { const f = (x) => (x - h) ** 2 + k, g = (x) => (balik ? -f(x - p) : f(x - p)) + q; return g(hasil[0]) === hasil[1] && g(hasil[0] - 1) === g(hasil[0] + 1); } });
    },
  };

  const daftar = (id, cls, title, blurb, jenis, level) => SD.topic({ id, cls, title, blurb, gen: (r, lv) => jenis[r.pick(level[lv - 1])](r, lv) });
  daftar('sma11-regresi', 11, 'Regresi linear dan korelasi', 'Diagram pencar, garis regresi, prediksi, dan koefisien korelasi', RG, [['garis', 'prediksi', 'arah'], ['garis', 'prediksi', 'korelasi', 'arah'], ['garis', 'korelasi', 'prediksi']]);
  daftar('sma11-transmat', 11, 'Transformasi geometri dengan matriks', 'Matriks refleksi, rotasi, dilatasi, komposisi, dan perubahan luas', TM, [['bayangan', 'matriks'], ['bayangan', 'komposisi', 'matriks', 'luas'], ['komposisi', 'luas', 'bayangan']]);
  daftar('sma11-kompleks', 11, 'Bilangan kompleks', 'Satuan imajiner, operasi, modulus, dan akar persamaan kuadrat', KM, [['operasi', 'pangkat', 'modulus'], ['operasi', 'modulus', 'pangkat', 'akar'], ['operasi', 'akar', 'pangkat']]);
  daftar('sma12-transfungsi', 12, 'Transformasi fungsi', 'Menggeser, mencerminkan, dan meregangkan grafik fungsi', TF, [['geser', 'cermin', 'titik'], ['geser', 'cermin', 'titik', 'puncak'], ['titik', 'puncak', 'cermin', 'geser']]);

  // ---------- materi ----------
  SD.materi('sma11-regresi', {
    intuisi: R`Kalau titik-titik data digambar, sering terlihat polanya: makin lama belajar, nilai cenderung naik. **Regresi linear** menarik garis terbaik melewati kumpulan titik itu, dan **korelasi** $r$ mengukur seberapa dekat titik-titiknya dengan garis lurus.`,
    konteks: R`Memperkirakan penjualan, analisis eksperimen, skripsi, dan dasar machine learning.`,
    rumus: [
      [R`\hat y=a+bx`, R`$b$ kemiringan, $a$ nilai saat $x=0$.`, 'Garis regresi'],
      [R`b=\dfrac{n\sum xy-\sum x\sum y}{n\sum x^2-(\sum x)^2},\quad a=\bar y-b\bar x`, R`Metode kuadrat terkecil.`, 'Koefisien regresi'],
      [R`r=\dfrac{S_{xy}}{\sqrt{S_{xx}\,S_{yy}}},\quad -1\le r\le 1`, R`Tanda menunjukkan arah, besarnya menunjukkan kekuatan.`, 'Koefisien korelasi'],
      [R`R^2=r^2`, R`Bagian variasi $y$ yang dijelaskan garis.`, 'Koefisien determinasi'],
    ],
    contoh: [
      { judul: 'Garis regresi', soal: R`Data $(1,3),(2,5),(3,7)$. Tentukan garisnya.`, grafik: pencar([1, 2, 3], [3, 5, 7], 2, 1, 'Titik tepat pada satu garis'), langkah: [[R`\bar x=2,\ \bar y=5`, 'Rata-rata.'], [R`b=2`, 'Tiap x naik 1, y naik 2.'], [R`a=5-2\cdot2=1`, 'Lewat titik rata-rata.']], hasil: R`$\hat y=1+2x$`, cek: () => kuadratTerkecil([1, 2, 3], [3, 5, 7]).join() === '2,1' },
      { judul: 'Membaca r', soal: R`$S_{xy}=24$, $S_{xx}=36$, $S_{yy}=25$. Berapa $r$?`, grafik: Fig.table({ head: ['Sxy', 'Sxx', 'Syy'], rows: [[24, 36, 25]], alt: 'Jumlah kuadrat' }), langkah: [[R`\sqrt{36\cdot25}=30`, 'Penyebut.'], [R`r=\dfrac{24}{30}`, 'Bagi.'], [R`r=0{,}8`, 'Korelasi positif kuat.']], hasil: R`$r=0{,}8$`, cek: () => 24 / Math.sqrt(36 * 25) === 0.8 },
    ],
    jebakan: [[R`Korelasi tinggi berarti sebab-akibat.`, R`Belum tentu; bisa ada faktor ketiga.`], [R`$r=0$ berarti tidak ada hubungan sama sekali.`, R`Hanya tidak ada hubungan **lurus**; bisa saja melengkung.`], [R`Garis regresi boleh dipakai sejauh apa pun.`, R`Menebak jauh di luar rentang data berisiko salah.`]],
    pra: ['smp8-garis', 'sma10-statkel'], lanjut: ['sma12-inferensial'],
  });
  SD.materi('sma11-transmat', {
    intuisi: R`Memutar, mencerminkan, atau memperbesar gambar bisa ditulis sebagai **perkalian matriks**. Rahasianya: cukup lihat ke mana titik $(1,0)$ dan $(0,1)$ berpindah; keduanya menjadi kolom matriks, dan titik lain mengikuti.`,
    konteks: R`Grafika komputer, game, pengolahan gambar, robotika, dan animasi.`,
    rumus: [
      [R`\begin{pmatrix}x'\\y'\end{pmatrix}=M\begin{pmatrix}x\\y\end{pmatrix}`, R`Bayangan titik oleh transformasi linear.`, 'Bayangan titik'],
      [R`R_\theta=\begin{pmatrix}\cos\theta&-\sin\theta\\ \sin\theta&\cos\theta\end{pmatrix}`, R`Rotasi berlawanan arah jarum jam terhadap $O$.`, 'Matriks rotasi'],
      [R`M=M_2M_1`, R`$M_1$ dikerjakan lebih dulu, ditulis paling kanan.`, 'Komposisi transformasi'],
      [R`L'=|\det M|\cdot L`, R`Determinan adalah faktor perubahan luas.`, 'Luas bayangan'],
    ],
    contoh: [
      { judul: 'Rotasi', soal: R`Putar $(3,1)$ sebesar $90^\circ$ terhadap $O$.`, grafik: gbTitik([3, 1], [-1, 3]), langkah: [[R`M=\begin{pmatrix}0&-1\\1&0\end{pmatrix}`, 'Matriks rotasi 90°.'], [R`(0\cdot3-1\cdot1,\ 1\cdot3+0\cdot1)`, 'Kalikan.'], [R`(-1,3)`, 'Bayangannya.']], hasil: R`$(-1,3)$`, cek: () => String(kali([0, -1, 1, 0], 3, 1)) === '-1,3' },
      { judul: 'Luas', soal: R`Luas $5$ ditransformasi $\begin{pmatrix}2&0\\0&3\end{pmatrix}$.`, grafik: Fig.table({ head: ['arah', 'faktor'], rows: [['x', 2], ['y', 3]], alt: 'Faktor regang' }), langkah: [[R`\det=6`, 'Determinan.'], [R`6\times5`, 'Kalikan luas.'], [R`30`, 'Luas bayangan.']], hasil: R`$30$`, cek: () => Math.abs(2 * 3 - 0) * 5 === 30 },
    ],
    jebakan: [[R`$M_1M_2$ sama saja dengan $M_2M_1$.`, R`Urutan perkalian matriks berpengaruh.`], [R`Translasi ditulis sebagai perkalian matriks $2\times2$.`, R`Translasi adalah penjumlahan vektor.`], [R`Determinan negatif berarti luas negatif.`, R`Luas memakai nilai mutlak; tandanya berarti orientasi terbalik.`]],
    pra: ['smp9-transformasi', 'sma11-matriks'], lanjut: ['sma12-transfungsi'],
  });
  SD.materi('sma11-kompleks', {
    intuisi: R`Tidak ada bilangan real yang kuadratnya $-1$. Maka dibuat satuan baru $i$ dengan $i^2=-1$. **Bilangan kompleks** $a+bi$ bisa dibayangkan sebagai titik $(a,b)$: $a$ ke arah mendatar, $b$ ke arah tegak.`,
    konteks: R`Rangkaian listrik arus bolak-balik, pengolahan sinyal, grafika, dan akar persamaan.`,
    rumus: [
      [R`i^2=-1`, R`Pangkat $i$ berulang tiap $4$.`, 'Satuan imajiner'],
      [R`(a+bi)(c+di)=(ac-bd)+(ad+bc)i`, R`Kalikan seperti aljabar biasa.`, 'Perkalian kompleks'],
      [R`|a+bi|=\sqrt{a^2+b^2}`, R`Jarak ke titik nol.`, 'Modulus'],
      [R`\overline{a+bi}=a-bi,\quad z\bar z=|z|^2`, R`Konjugat dipakai untuk membagi.`, 'Konjugat'],
    ],
    contoh: [
      { judul: 'Perkalian', soal: R`Hitung $(2+3i)(1-i)$.`, grafik: Fig.table({ head: ['×', '1', '-i'], rows: [['2', '2', '-2i'], ['3i', '3i', '3']], alt: 'Tabel perkalian' }), langkah: [[R`2-2i+3i-3i^2`, 'Kalikan semua suku.'], [R`2+i+3`, 'Ganti i² dengan −1.'], [R`5+i`, 'Gabungkan.']], hasil: R`$5+i$`, cek: () => 2 * 1 - 3 * -1 === 5 && 2 * -1 + 3 * 1 === 1 },
      { judul: 'Akar kompleks', soal: R`Selesaikan $x^2+4=0$.`, grafik: gbTitik([0, 2], [0, -2]), langkah: [[R`x^2=-4`, 'Pindahkan.'], [R`x=\pm\sqrt{-4}`, 'Akarkan.'], [R`x=\pm2i`, 'Pakai i.']], hasil: R`$x=\pm 2i$`, cek: () => -(2 * 2) + 4 === 0 },
    ],
    jebakan: [[R`$\sqrt{-4}\cdot\sqrt{-9}=\sqrt{36}=6$.`, R`Ubah ke $i$ dulu: $2i\cdot3i=-6$.`], [R`$|3+4i|=7$.`, R`Modulus memakai Pythagoras: $5$.`], [R`$i$ adalah bilangan negatif.`, R`$i$ tidak positif dan tidak negatif.`]],
    pra: ['smp9-kuadrat', 'sma10-real'], lanjut: ['sma11-polinom'],
  });
  SD.materi('sma12-transfungsi', {
    intuisi: R`Satu grafik dasar bisa dipindah-pindah tanpa digambar ulang. Perubahan **di luar** $f$ menggerakkan grafik ke atas-bawah sesuai tandanya. Perubahan **di dalam** kurung bergerak mendatar, dan arahnya kebalikan dari tandanya.`,
    konteks: R`Menggambar grafik dengan cepat, animasi, sinyal, dan memahami bentuk puncak parabola.`,
    rumus: [
      [R`y=f(x-h)+k`, R`Geser $h$ ke kanan dan $k$ ke atas.`, 'Translasi grafik'],
      [R`y=-f(x),\quad y=f(-x)`, R`Cermin terhadap sumbu-$x$ dan sumbu-$y$.`, 'Refleksi grafik'],
      [R`y=a\,f(x)`, R`Regang tegak; bila $0<a<1$ memipih.`, 'Dilatasi tegak'],
      [R`y=f(bx)`, R`Dimampatkan mendatar dengan faktor $\tfrac1b$.`, 'Dilatasi mendatar'],
    ],
    contoh: [
      { judul: 'Geser parabola', soal: R`Geser $y=x^2$ dua ke kanan, tiga ke atas.`, grafik: gbDua((x) => x * x, (x) => (x - 2) ** 2 + 3), langkah: [[R`x\to x-2`, 'Ke kanan.'], [R`+3`, 'Ke atas.'], [R`y=(x-2)^2+3`, 'Puncak (2,3).']], hasil: R`$y=(x-2)^2+3$`, cek: () => (2 - 2) ** 2 + 3 === 3 },
      { judul: 'Cermin garis', soal: R`Cerminkan $y=2x+1$ terhadap sumbu-$y$.`, grafik: gbDua((x) => 2 * x + 1, (x) => -2 * x + 1), langkah: [[R`x\to -x`, 'Cermin sumbu-y.'], [R`y=2(-x)+1`, 'Substitusi.'], [R`y=-2x+1`, 'Sederhanakan.']], hasil: R`$y=-2x+1$`, cek: () => -2 * 3 + 1 === 2 * -3 + 1 },
    ],
    jebakan: [[R`$f(x+3)$ menggeser ke kanan.`, R`Ke **kiri** $3$ satuan.`], [R`$2f(x)$ sama dengan $f(2x)$.`, R`Yang pertama meregang tegak, yang kedua memampat mendatar.`], [R`Urutan transformasi tidak penting.`, R`Regang lalu geser berbeda hasilnya dengan geser lalu regang.`]],
    pra: ['sma10-fungsi', 'smp9-transformasi'], lanjut: ['sma12-kalkulus'],
  });
})();
