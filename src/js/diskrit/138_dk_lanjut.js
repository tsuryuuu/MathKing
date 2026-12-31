/* dk_lanjut.js: aljabar Boolean, kombinatorika, relasi rekurens, kompleksitas algoritma. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, DK = KC.DK, R = String.raw, tb = SM.tb;
  const deret = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
  const C = (n, k) => { let h = 1; for (let i = 1; i <= k; i++) h = (h * (n - k + i)) / i; return Math.round(h); };
  const fakt = (n) => (n < 2 ? 1 : n * fakt(n - 1));
  const tanda = (v) => (v < 0 ? String(v) : '+' + v);

  // ---------- mesin Boolean kecil: "x y' + (x+z)'" ----------
  const urai = (teks) => {
    const s = teks.replace(/\s+/g, ''); let i = 0;
    const atom = () => {
      let a;
      if (s[i] === '(') { i++; a = jumlah(); i++; a = { k: a, g: 'kurung' }; }
      else { const c = s[i++]; a = c === '0' || c === '1' ? { c: Number(c) } : { v: c }; }
      while (s[i] === "'") { i++; a = { n: a }; }
      return a;
    };
    const kali = () => { const f = [atom()]; while (i < s.length && s[i] !== '+' && s[i] !== ')') f.push(atom()); return f.length > 1 ? { kali: f } : f[0]; };
    const jumlah = () => { const t = [kali()]; while (s[i] === '+') { i++; t.push(kali()); } return t.length > 1 ? { tambah: t } : t[0]; };
    return jumlah();
  };
  const hitung = (a, e) => (a.v ? e[a.v] : a.c !== undefined ? a.c : a.n ? 1 - hitung(a.n, e) : a.k ? hitung(a.k, e) : a.kali ? (a.kali.every((x) => hitung(x, e)) ? 1 : 0) : a.tambah.some((x) => hitung(x, e)) ? 1 : 0);
  const texB = (a) => (a.v ? a.v : a.c !== undefined ? String(a.c) : a.n ? R`\overline{` + texB(a.n.k || a.n) + '}' : a.k ? '(' + texB(a.k) + ')' : a.kali ? a.kali.map(texB).join(R`\,`) : a.tambah.map(texB).join('+'));
  const T = (s) => texB(urai(s));
  const lingkungan = (vars, m) => Object.fromEntries(vars.map((v, j) => [v, (m >> (vars.length - 1 - j)) & 1]));
  const minterm = (s, vars) => deret(1 << vars.length).filter((m) => hitung(urai(s), lingkungan(vars, m)));
  const setara = (a, b, vars) => minterm(a, vars).join() === minterm(b, vars).join();
  const NAMA = [['x', 'y', 'z'], ['a', 'b', 'c'], ['p', 'q', 'r'], ['A', 'B', 'C']];
  const ganti = (s, n) => s.replace(/[xyz]/g, (c) => n['xyz'.indexOf(c)]);

  // semua suku hasil kali dari 3 peubah (26 suku), untuk mencari bentuk paling ringkas
  const SUKU = [];
  for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) for (const c of [0, 1, 2]) {
    const lit = [a, b, c].map((v, i) => (v ? 'xyz'[i] + (v === 2 ? "'" : '') : '')).filter(Boolean);
    if (lit.length) SUKU.push({ s: lit.join(''), n: lit.length, m: minterm(lit.join(''), ['x', 'y', 'z']).reduce((t, x) => t | (1 << x), 0) });
  }
  const ringkas = (mt) => {
    const target = mt.reduce((t, x) => t | (1 << x), 0), calon = SUKU.filter((t) => (t.m & target) === t.m);
    let best = null;
    const coba = (mulai, pilih, tutup, lit) => {
      if (tutup === target) { if (!best || lit < best.lit) best = { lit, s: pilih.map((t) => t.s).join('+') }; return; }
      if (pilih.length === 4) return;
      for (let i = mulai; i < calon.length; i++) if ((calon[i].m | tutup) !== tutup) coba(i + 1, pilih.concat(calon[i]), tutup | calon[i].m, lit + calon[i].n);
    };
    coba(0, [], 0, 0);
    return best;
  };
  const petaK = (mt, n) => tb([n[0] + R` \ ` + n[1] + n[2], '00', '01', '11', '10'], [0, 1].map((a) => [String(a), ...[0, 1, 3, 2].map((bc) => (mt.includes(a * 4 + bc) ? 1 : 0))]), 'Peta Karnaugh: urutan kolom 00, 01, 11, 10');

  const HUKUM = [
    // [ekspresi, bentuk ringkas, hukum, pengecoh...]
    ["x+xy", 'x', 'Penyerapan', 'y', 'xy', 'x+y', '1'],
    ["x(x+y)", 'x', 'Penyerapan', 'y', 'xy', 'x+y', '0'],
    ["x+x'y", 'x+y', 'Penyerapan komplemen', 'x', 'xy', "x'+y", '1'],
    ["xy+xy'", 'x', 'Distributif lalu komplemen', 'y', 'xy', 'x+y', "x'"],
    ["(x+y)(x+y')", 'x', 'Distributif lalu komplemen', 'y', 'xy', 'x+y', "x'"],
    ["x(x'+y)", 'xy', 'Distributif lalu komplemen', 'x+y', 'x', 'y', "x'y"],
    ["(xy)'+y", '1', 'De Morgan lalu komplemen', "x'", 'y', "x'+y", '0'],
    ["(x+y)'+x", "x+y'", 'De Morgan lalu penyerapan', 'x', "x'+y", "x'y'", '1'],
    ["xy+x'z+yz", "xy+x'z", 'Teorema konsensus', 'xy+yz', "x'z+yz", 'x+z', 'y+z'],
    ["x'y'+x'y+xy'", "x'+y'", 'Distributif dan komplemen', "x'y'", 'x+y', "x'", '1'],
    ["xyz+xyz'+xy'", 'x', 'Distributif bertahap', 'xy', 'x+y', 'xz', "xy'"],
    ["x'yz+xyz+xy'z", 'yz+xz', 'Distributif dan idempoten', 'z', 'xy+z', 'xyz', 'x+y'],
  ];
  const acakFungsi = (r, minLit) => {
    for (let i = 0; i < 80; i++) {
      const mt = deret(8).filter(() => r.chance(0.5));
      if (mt.length < 2 || mt.length > 6) continue;
      const b = ringkas(mt);
      if (b && b.lit >= minLit && b.lit <= 6) return { mt, b };
    }
    return { mt: [1, 3, 6, 7], b: ringkas([1, 3, 6, 7]) };
  };
  const BO = {
    hitung(r, lv) {
      const n = r.pick(NAMA), pola = r.pick(lv === 1 ? ["x+yz", "xy+z", "x'y+z", "(x+y)z", "xy'+x'z", "x(y+z')"] : ["(x+y')(y+z)", "xy+x'z+y'z'", "(xy)'z+xz'", "(x+yz)'+xy", "x'(y+z)+yz'"]);
      const s = ganti(pola, n), mt = minterm(s, n), ans = mt.length;
      return SD.num(r, { stem: 'Diketahui $f(' + n.join(',') + ')=' + T(s) + '$. Berapa banyak kombinasi nilai $(' + n.join(',') + ')$ yang membuat $f=1$?', ans,
        wrong: [[8 - ans, 'Itu banyak kombinasi yang menghasilkan $0$.'], [ans + 1, 'Ada satu baris yang terhitung berlebih.'], [ans - 1, 'Ada satu baris yang terlewat.'], [8, 'Itu seluruh baris tabel.']],
        okWhy: 'Benar.', intuition: 'Tabel kebenaran 3 peubah punya $2^3=8$ baris. Cek satu per satu mana yang menghasilkan $1$.',
        steps: ['Susun $8$ baris dari $000$ sampai $111$.', 'Baris yang bernilai $1$ adalah nomor $' + mt.join(', ') + '$.', 'Jumlahnya $' + ans + '$.'], hints: ['Komplemen dihitung dulu, lalu kali, lalu tambah.', 'Cari dulu baris yang membuat salah satu suku bernilai $1$.'],
        check: () => { let t = 0; const a = urai(s); for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) t += hitung(a, { [n[0]]: x, [n[1]]: y, [n[2]]: z }); return t; } });
    },
    hukum(r, lv) {
      const n = r.pick(NAMA), [asal, hasil, hukum, ...lain] = r.pick(lv === 1 ? HUKUM.slice(0, 6) : HUKUM.slice(4));
      const a = ganti(asal, n), h = ganti(hasil, n), bad = lain.map((x) => ganti(x, n)).filter((x) => !setara(a, x, n));
      return DK.tex(r, { stem: 'Bentuk paling sederhana dari $' + T(a) + '$ adalah ….', ok: [T(h), 'Benar. Tabel kebenarannya sama dengan bentuk asal.'],
        bad: bad.map((x) => [T(x), 'Tidak setara: ada kombinasi nilai yang hasilnya berbeda dari bentuk asal.']),
        intuition: 'Aljabar Boolean mirip aljabar biasa, tetapi nilainya cuma $0$ dan $1$, sehingga $x+x=x$, $x\\cdot x=x$, dan $x+\\overline{x}=1$.',
        steps: ['Hukum yang dipakai: ' + hukum.toLowerCase() + '.', '$' + T(a) + '=' + T(h) + '$.', 'Periksa dengan satu atau dua baris tabel kebenaran.'], hints: ['Cari suku yang berbagi faktor.', 'Ingat $x+\\overline{x}=1$ dan $x+xy=x$.'],
        check: () => setara(a, h, n) && bad.every((x) => !setara(a, x, n)) });
    },
    demorgan(r, lv) {
      const n = r.pick(NAMA), kasus = [
        ['x+y', "x'y'", ["x'+y'", 'xy', "x'y", "xy'"]], ['xy', "x'+y'", ["x'y'", 'x+y', "x'+y", "x+y'"]],
        ["x+y'", "x'y", ["x'+y", "xy'", "x'y'", 'x+y']], ["x'y", "x+y'", ["xy'", "x'+y", "x'+y'", "x'y'"]],
        ['x+yz', "x'(y'+z')", ["x'+y'z'", "x'y'z'", "x'+y'+z'", 'x(y+z)']], ['(x+y)z', "x'y'+z'", ["x'y'z'", "(x'+y')z'", "x'+y'+z'", "x'y'+z"]],
        ["xy'+z", "(x'+y)z'", ["x'+y+z'", "x'yz'", "(x+y')z'", "x'y+z'"]],
      ], [f, k, lain] = r.pick(lv === 1 ? kasus.slice(0, 4) : kasus.slice(2));
      const a = ganti(f, n), h = ganti(k, n), komp = '(' + a + ")'", bad = lain.map((x) => ganti(x, n)).filter((x) => !setara(komp, x, n));
      return DK.tex(r, { stem: 'Komplemen dari $' + T(a) + '$ menurut hukum De Morgan adalah ….', ok: [T(h), 'Benar. Operasi ditukar dan tiap peubah dikomplemenkan.'],
        bad: bad.map((x) => [T(x), 'Bukan komplemennya: ada baris yang nilainya sama dengan bentuk asal.']),
        intuition: 'De Morgan: saat garis komplemen "dipecah", tambah berubah jadi kali dan kali jadi tambah.',
        steps: ['Tukar $+$ dengan perkalian, dengan tetap menjaga kurungnya.', 'Komplemenkan tiap peubah.', 'Hasilnya $' + T(h) + '$.'], hints: ['$\\overline{x+y}=\\overline{x}\\,\\overline{y}$.', 'Jangan lupa urutan operasi aslinya.'],
        check: () => setara(komp, h, n) && bad.every((x) => !setara(komp, x, n)) });
    },
    minterm(r, lv) {
      const n = r.pick(NAMA), s = ganti(r.pick(lv < 3 ? ["x+yz", "xy+z", "x'y+z", "(x+y)z", "xy'+x'z", "x(y+z')", "xz+y'"] : ["(x+y')(y+z)", "xy+x'z+y'z'", "(x+yz)'+xy", "x'(y+z)+yz'", "(x+y)(x'+z)"]), n), mt = minterm(s, n), maks = r.chance(0.5);
      const komp = deret(8).filter((i) => !mt.includes(i)), ok = maks ? komp : mt, sim = maks ? R`\prod M` : R`\sum m`;
      const f = (a) => sim + '(' + a.join(',') + ')';
      const calon = [maks ? mt : komp, ok.slice(1), ok.concat(deret(8).find((i) => !ok.includes(i))).sort(), ok.map((i) => 7 - i).sort(), ok.map((i) => (i + 1) % 8).sort()];
      return DK.tex(r, { stem: 'Bentuk ' + (maks ? '**POS kanonik** (maxterm)' : '**SOP kanonik** (minterm)') + ' dari $f(' + n.join(',') + ')=' + T(s) + '$ adalah ….',
        ok: [f(ok), 'Benar. Baris-baris inilah yang menghasilkan $' + (maks ? 0 : 1) + '$.'],
        bad: calon.filter((c) => c.length && c.join() !== ok.join()).map((c) => [f(c), maks ? 'Maxterm mendaftar baris yang menghasilkan $0$, periksa lagi tabelnya.' : 'Minterm mendaftar baris yang menghasilkan $1$, periksa lagi tabelnya.']),
        intuition: 'Nomor minterm adalah nilai biner barisnya. SOP memakai baris bernilai $1$, POS memakai baris bernilai $0$.',
        steps: ['Buat tabel kebenaran $8$ baris.', 'Ambil nomor baris yang bernilai $' + (maks ? 0 : 1) + '$: $' + ok.join(',') + '$.', 'Tulis $' + f(ok) + '$.'], hints: ['Baris $101$ bernomor $5$.', maks ? 'Cari baris yang hasilnya $0$.' : 'Cari baris yang hasilnya $1$.'],
        plot: petaK(mt, n), check: () => deret(8).every((i) => ok.includes(i) === (hitung(urai(s), lingkungan(n, i)) === (maks ? 0 : 1))) });
    },
    karnaugh(r, lv) {
      const n = r.pick(NAMA), { mt, b } = acakFungsi(r, lv === 3 ? 4 : 2), h = ganti(b.s, n), bad = [];
      for (let i = 0; bad.length < 4 && i < 200; i++) {
        const mt2 = mt.slice(), j = r.int(0, 7), di = mt2.indexOf(j);
        if (di >= 0) mt2.splice(di, 1); else mt2.push(j);
        if (!mt2.length || mt2.length === 8) continue;
        const x = ganti(ringkas(mt2).s, n);
        if (!bad.includes(x) && !setara(x, h, n)) bad.push(x);
      }
      return DK.tex(r, { stem: 'Sederhanakan $f(' + n.join(',') + R`)=\sum m(` + mt.join(',') + ')$ dengan peta Karnaugh.',
        ok: [T(h), 'Benar. Bentuk ini mencakup tepat minterm yang diminta dengan literal paling sedikit.'], bad: bad.map((x) => [T(x), 'Kotak bernilai $1$ yang dicakup bentuk ini berbeda dari soal.']),
        intuition: 'Di peta Karnaugh, kotak bersebelahan hanya beda satu peubah. Gabungkan $2$ atau $4$ kotak bernilai $1$, maka peubah yang berubah akan hilang.',
        steps: ['Isi peta dengan $1$ pada minterm $' + mt.join(',') + '$.', 'Buat kelompok sebesar mungkin (ukuran $1,2,4$); tepi kiri dan kanan bersambung.', 'Gabungan kelompoknya: $' + T(h) + '$.'], hints: ['Urutan kolom $00,01,11,10$.', 'Kelompok lebih besar berarti literal lebih sedikit.'],
        plot: petaK(mt, n), check: () => minterm(h, n).join() === mt.join() && bad.every((x) => !setara(x, h, n)) });
    },
  };

  // ---------- kombinatorika ----------
  const KATA = ['MAMA', 'BUKU', 'KAKAK', 'DADAS', 'APEL', 'SASAT', 'KODOK', 'BOBOL', 'KATAK', 'SISIR', 'LILIN', 'PAPAYA', 'BANANA', 'ALAMAT', 'MATAMU', 'KELAPA', 'ADINDA', 'MALAM', 'KUKUH', 'DATA', 'SERASI', 'RAKSASA', 'PIPIPA'];
  const susunan = (kata) => { const s = new Set(); const jalan = (sisa, buat) => { if (!sisa.length) return void s.add(buat); sisa.forEach((c, i) => jalan(sisa.slice(0, i).concat(sisa.slice(i + 1)), buat + c)); }; jalan(kata.split(''), ''); return s.size; };
  const biner = (n) => deret(1 << n).map((m) => m.toString(2).padStart(n, '0'));
  const KO = {
    kaidah(r, lv) {
      const h = r.int(3, lv === 1 ? 8 : 26), d = r.int(4, 10), k = r.int(1, 2), m = r.int(1, lv === 1 ? 2 : 3), unik = lv === 3;
      let ans = 1; for (let i = 0; i < k; i++) ans *= unik ? h - i : h; for (let i = 0; i < m; i++) ans *= unik ? d - i : d;
      return SD.num(r, { stem: 'Sebuah kode terdiri dari $' + k + '$ huruf (dipilih dari $' + h + '$ huruf) diikuti $' + m + '$ angka (dipilih dari $' + d + '$ angka). ' + (unik ? 'Huruf dan angka **tidak boleh berulang**.' : 'Huruf dan angka boleh berulang.') + ' Berapa banyak kode yang mungkin?', ans,
        wrong: [[h * k + d * m, 'Posisi yang diisi berurutan dikalikan, bukan dijumlahkan.'], [h ** k * d ** m === ans ? (h ** k + d ** m) : h ** k * d ** m, unik ? 'Itu kalau pengulangan diperbolehkan.' : 'Bagian huruf dan angka harus dikalikan.'], [(h + d) ** (k + m), 'Tiap posisi hanya boleh diisi jenisnya sendiri.'], [ans * 2, 'Urutan huruf-lalu-angka sudah ditetapkan.']],
        okWhy: 'Benar.', intuition: 'Kaidah perkalian: kalau langkah pertama punya $a$ pilihan dan langkah kedua $b$ pilihan, seluruhnya ada $a\\times b$ cara.',
        steps: ['Hitung pilihan tiap posisi dari kiri ke kanan.', 'Kalikan semuanya: $' + deret(k).map((i) => (unik ? h - i : h)).concat(deret(m).map((i) => (unik ? d - i : d))).join(R`\times `) + '=' + ans + '$.'], hints: ['Berapa pilihan untuk posisi pertama?', unik ? 'Pilihan berkurang satu setiap kali terpakai.' : 'Pilihan tiap posisi tetap.'],
        check: () => { let a = 1; for (const x of deret(k + m)) a *= x < k ? h - (unik ? x : 0) : d - (unik ? x - k : 0); return a; } });
    },
    bit(r, lv) {
      const n = r.int(lv === 1 ? 4 : 6, lv === 1 ? 8 : 12), tipe = r.pick(lv === 1 ? ['tepat'] : ['tepat', 'minimal', 'atau']), k = r.int(1, lv === 1 ? 3 : 4), a = r.int(1, 2), b = r.int(1, 2);
      const ans = tipe === 'tepat' ? C(n, k) : tipe === 'minimal' ? 2 ** n - deret(k).reduce((s, i) => s + C(n, i), 0) : 2 ** (n - a) + 2 ** (n - b) - 2 ** (n - a - b);
      const stem = { tepat: 'Berapa banyak string bit sepanjang $' + n + '$ yang memuat **tepat** $' + k + '$ angka $1$?', minimal: 'Berapa banyak string bit sepanjang $' + n + '$ yang memuat **paling sedikit** $' + k + '$ angka $1$?', atau: 'Berapa banyak string bit sepanjang $' + n + '$ yang diawali $' + '1'.repeat(a) + '$ **atau** diakhiri $' + '0'.repeat(b) + '$?' }[tipe];
      return SD.num(r, { stem, ans,
        wrong: tipe === 'atau' ? [[2 ** (n - a) + 2 ** (n - b), 'String yang memenuhi keduanya terhitung dua kali.'], [2 ** (n - a - b), 'Itu yang memenuhi keduanya sekaligus.'], [2 ** n - ans, 'Itu yang tidak memenuhi keduanya.']] : [[C(n, k) * fakt(k), 'Posisi angka $1$ tidak berurutan, jadi pakai kombinasi.'], [2 ** n, 'Itu seluruh string bit.'], [tipe === 'tepat' ? n * k : C(n, k), tipe === 'tepat' ? 'Memilih posisi dihitung dengan $C(n,k)$.' : 'Itu yang tepat $k$ saja.']],
        okWhy: 'Benar.', intuition: tipe === 'atau' ? 'Inklusi-eksklusi: jumlahkan dua kelompok, lalu kurangi irisannya yang terhitung dua kali.' : 'Menentukan string bit sama dengan memilih posisi mana yang berisi $1$.',
        steps: tipe === 'tepat' ? ['Pilih $' + k + '$ posisi dari $' + n + '$.', '$C(' + n + ',' + k + ')=' + ans + '$.'] : tipe === 'minimal' ? ['Hitung komplemennya: kurang dari $' + k + '$ angka $1$.', '$2^{' + n + '}-' + (2 ** n - ans) + '=' + ans + '$.'] : ['Diawali: $2^{' + (n - a) + '}$. Diakhiri: $2^{' + (n - b) + '}$. Keduanya: $2^{' + (n - a - b) + '}$.', '$' + 2 ** (n - a) + '+' + 2 ** (n - b) + '-' + 2 ** (n - a - b) + '=' + ans + '$.'],
        hints: ['Panjang string tetap, yang dipilih posisinya.', tipe === 'atau' ? 'Jangan hitung irisannya dua kali.' : 'Urutan memilih posisi tidak penting.'],
        check: () => biner(n).filter((s) => { const satu = s.split('1').length - 1; return tipe === 'tepat' ? satu === k : tipe === 'minimal' ? satu >= k : s.startsWith('1'.repeat(a)) || s.endsWith('0'.repeat(b)); }).length });
    },
    susun(r) {
      const kata = r.pick(KATA), hit = {}; for (const c of kata) hit[c] = (hit[c] || 0) + 1;
      const ulang = Object.values(hit).filter((v) => v > 1), bagi = ulang.reduce((s, v) => s * fakt(v), 1), ans = fakt(kata.length) / bagi;
      return SD.num(r, { stem: 'Berapa banyak susunan huruf berbeda dari kata **' + kata + '**?', ans,
        wrong: [[fakt(kata.length), 'Huruf yang sama belum diperhitungkan.'], [fakt(Object.keys(hit).length), 'Itu hanya mengurutkan jenis hurufnya.'], [ans * 2, 'Pembaginya kurang besar.'], [ans / 2, 'Pembaginya terlalu besar.']].filter((w) => Number.isInteger(w[0])),
        okWhy: 'Benar.', intuition: 'Kalau dua huruf sama ditukar, susunannya tidak berubah. Karena itu $n!$ dibagi faktorial banyaknya tiap huruf yang berulang.',
        steps: ['Ada $' + kata.length + '$ huruf.', ulang.length ? 'Huruf berulang muncul sebanyak $' + ulang.join(', ') + '$ kali.' : 'Semua hurufnya berbeda.', '$' + R`\dfrac{` + kata.length + '!}{' + (ulang.length ? ulang.map((v) => v + '!').join(R`\,`) : '1') + '}=' + ans + '$.'], hints: ['Hitung berapa kali tiap huruf muncul.', 'Bagi dengan faktorial tiap ulangan.'],
        check: () => susunan(kata) });
    },
    bagi(r, lv) {
      const k = r.int(3, 4), n = r.int(5, lv === 3 ? 15 : 10), min = lv === 3 ? 1 : 0, ans = C(n - min * k + k - 1, k - 1);
      return SD.num(r, { stem: '$' + n + '$ permen yang identik dibagikan kepada $' + k + '$ anak. ' + (min ? 'Setiap anak **mendapat paling sedikit satu**.' : 'Seorang anak boleh tidak mendapat permen.') + ' Berapa banyak cara pembagiannya?', ans,
        wrong: [[C(n, k), 'Permennya identik; yang dihitung banyaknya untuk tiap anak.'], [k ** n, 'Itu kalau tiap permen berbeda.'], [min ? C(n + k - 1, k - 1) : C(n - 1, k - 1), min ? 'Itu kalau boleh ada anak yang tidak mendapat.' : 'Itu kalau tiap anak wajib mendapat.'], [ans + 1, 'Kelebihan satu cara.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Bayangkan permen berjajar, lalu diberi sekat. Banyak cara membagi sama dengan banyak cara menaruh sekat.',
        steps: min ? ['Beri tiap anak $1$ dulu, sisanya $' + (n - k) + '$.', '$C(' + (n - 1) + ',' + (k - 1) + ')=' + ans + '$.'] : ['Perlu $' + (k - 1) + '$ sekat di antara $' + n + '$ permen.', '$C(' + (n + k - 1) + ',' + (k - 1) + ')=' + ans + '$.'], hints: ['Teknik bintang dan sekat.', 'Banyak sekat $=$ banyak anak $-1$.'],
        check: () => { const f = (sisa, anak) => (anak === 1 ? (sisa >= min ? 1 : 0) : deret(sisa + 1).filter((x) => x >= min).reduce((s, x) => s + f(sisa - x, anak - 1), 0)); return f(n, k); } });
    },
    binomial(r, lv) {
      const n = r.int(4, lv === 3 ? 9 : 7), k = r.int(1, n - 1), a = lv === 1 ? 1 : r.int(2, 3), b = lv === 3 ? r.nz(-3, 3) : r.int(1, 3), ans = C(n, k) * a ** k * b ** (n - k);
      const e = '(' + (a === 1 ? '' : a) + 'x' + tanda(b) + ')^{' + n + '}';
      return SD.num(r, { stem: 'Koefisien $x^{' + k + '}$ pada penjabaran $' + e + '$ adalah ….', ans, allowNeg: true,
        wrong: [[C(n, k), 'Faktor dari konstanta dan koefisien $x$ belum ikut.'], [C(n, k) * a ** (n - k) * b ** k, 'Pangkat untuk $' + (a === 1 ? '' : a) + 'x$ dan konstantanya tertukar.'], [-ans, 'Periksa tandanya.'], [a ** k * b ** (n - k), 'Koefisien binomialnya terlewat.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Dari $' + n + '$ kurung, pilih $' + k + '$ kurung yang menyumbang $x$; sisanya menyumbang konstanta.',
        steps: ['Sukunya $C(' + n + ',' + k + R`)\,(` + a + 'x)^{' + k + '}(' + b + ')^{' + (n - k) + '}$.', '$C(' + n + ',' + k + ')=' + C(n, k) + '$.', 'Koefisiennya $' + ans + '$.'], hints: ['Teorema binomial.', 'Jumlah kedua pangkat harus $' + n + '$.'],
        check: () => { let p = [1]; for (let i = 0; i < n; i++) p = deret(p.length + 1).map((j) => (p[j] || 0) * b + (p[j - 1] || 0) * a); return p[k]; } });
    },
    merpati(r, lv) {
      const [benda, kotak, sifat, pilihan] = r.pick([['kaus kaki', 'warna', 'warnanya sama', [2, 3, 4, 5]], ['mahasiswa', 'bulan lahir', 'bulan lahirnya sama', [12]], ['mahasiswa', 'hari lahir', 'hari lahirnya sama', [7]], ['kartu', 'jenis (sekop, hati, wajik, keriting)', 'jenisnya sama', [4]], ['berkas', 'folder tujuan', 'foldernya sama', [5, 6, 8, 10]], ['permintaan', 'server tujuan', 'servernya sama', [3, 4, 6, 9]]]);
      const m = r.pick(pilihan), k = r.int(2, lv === 1 ? 3 : 8), ans = m * (k - 1) + 1;
      return SD.num(r, { stem: 'Ada $' + m + '$ kemungkinan ' + kotak + '. Berapa paling sedikit ' + benda + ' agar **pasti** ada $' + k + '$ yang ' + sifat + '?', ans,
        wrong: [[m * k, 'Terlalu banyak; cukup $' + (k - 1) + '$ di tiap kelompok lalu tambah satu.'], [m + 1, 'Itu hanya menjamin $2$ yang sama.'], [ans - 1, 'Masih mungkin tiap kelompok berisi tepat $' + (k - 1) + '$.'], [k, 'Itu hanya kalau kebetulan semuanya sama.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Prinsip sarang merpati: pikirkan nasib terburuk, yaitu semua kelompok terisi merata.',
        steps: ['Terburuk: tiap kelompok berisi $' + (k - 1) + '$, total $' + m * (k - 1) + '$.', 'Satu lagi pasti membuat ada kelompok berisi $' + k + '$: $' + ans + '$.'], hints: ['Bayangkan kasus paling sial.', 'Isi tiap kelompok $k-1$, lalu tambah satu.'],
        check: () => { let N = 1; while (Math.ceil(N / m) < k) N++; return N; } });
    },
  };

  // ---------- relasi rekurens ----------
  const tangga = (n, langkah) => (n === 0 ? 1 : langkah.filter((s) => s <= n).reduce((t, s) => t + tangga(n - s, langkah), 0));
  const RE = {
    suku(r, lv) {
      const p = r.int(1, 3), q = r.pick(lv === 1 ? [1, 2] : [-2, -1, 1, 2, 3]), a0 = r.int(0, 3), a1 = r.int(1, 4), k = r.int(4, lv === 3 ? 7 : 5), a = [a0, a1];
      while (a.length < k + 2) a.push(p * a[a.length - 1] + q * a[a.length - 2]);
      const ans = a[k], qt = (q > 0 ? '+' : '-') + (Math.abs(q) === 1 ? '' : Math.abs(q));
      return SD.num(r, { stem: 'Diketahui $a_n=' + (p === 1 ? '' : p) + 'a_{n-1}' + qt + 'a_{n-2}$ dengan $a_0=' + a0 + '$ dan $a_1=' + a1 + '$. Nilai $a_{' + k + '}$ adalah ….', ans, allowNeg: true,
        wrong: [[a[k - 1], 'Itu baru $a_{' + (k - 1) + '}$.'], [a[k + 1], 'Itu sudah $a_{' + (k + 1) + '}$.'], [p * a[k - 1] - q * a[k - 2], 'Tanda suku $a_{n-2}$ tertukar.'], [a[k - 1] + a[k - 2], 'Koefisien rumusnya belum dipakai.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Relasi rekurens membangun suku baru dari suku-suku sebelumnya, jadi hitung berurutan dari awal.',
        steps: deret(k - 1, 2).map((i) => '$a_{' + i + '}=' + p + R`\cdot(` + a[i - 1] + ')' + (q > 0 ? '+' : '-') + Math.abs(q) + R`\cdot(` + a[i - 2] + ')=' + a[i] + '$.').concat('Jadi $a_{' + k + '}=' + ans + '$.'), hints: ['Mulai dari $a_2$.', 'Perlu dua suku sebelumnya sekaligus.'],
        check: () => { let x = a0, y = a1; for (let i = 0; i < k; i++) [x, y] = [y, p * y + q * x]; return x; } });
    },
    tertutup(r, lv) {
      let s = r.nz(-3, 4), t = r.nz(-3, 4); if (s === t) t = s === 4 ? 1 : s + 1; if (!t) t = 5;
      const A = r.int(1, 3), B = r.nz(lv === 1 ? 1 : -3, 3), a0 = A + B, a1 = A * s + B * t, p = s + t, q = -s * t;
      const pangkat = (b) => (b === 1 ? '1^n' : b < 0 ? '(' + b + ')^n' : b + R`^n`);
      const bentuk = (c1, b1, c2, b2) => (c1 === 1 ? '' : c1 === -1 ? '-' : c1 + R`\cdot `) + pangkat(b1) + (c2 < 0 ? '-' : '+') + (Math.abs(c2) === 1 ? '' : Math.abs(c2) + R`\cdot `) + pangkat(b2);
      const nilai = (c1, b1, c2, b2, n) => c1 * b1 ** n + c2 * b2 ** n;
      const calon = [[A, -s, B, -t], [B, s, A, t], [A, s, -B, t], [a0, s, a1, t], [A + 1, s, B, t], [A, s, B + (B === -1 ? 2 : 1), t]];
      const bad = calon.filter((c) => deret(6).some((n) => nilai(...c, n) !== nilai(A, s, B, t, n)));
      const k = (v) => (Math.abs(v) === 1 ? '' : Math.abs(v)), kanan = (p ? (p < 0 ? '-' : '') + k(p) + 'a_{n-1}' : '') + (q < 0 ? '-' : p ? '+' : '') + k(q) + 'a_{n-2}';
      return DK.tex(r, { stem: 'Rumus langsung untuk $a_n=' + kanan + '$ dengan $a_0=' + a0 + '$, $a_1=' + a1 + '$ adalah ….',
        ok: ['a_n=' + bentuk(A, s, B, t), 'Benar. Rumus ini cocok dengan syarat awal dan rekurensnya.'], bad: bad.map((c) => ['a_n=' + bentuk(...c), 'Coba masukkan $n=0$ dan $n=1$, atau cek akar karakteristiknya.']),
        intuition: 'Tebak bentuk $a_n=r^n$. Rekurens linear lalu berubah menjadi persamaan kuadrat, yang disebut persamaan karakteristik.',
        steps: ['Persamaan karakteristik: $r^2' + (p ? (p > 0 ? '-' : '+') + k(p) + 'r' : '') + (q > 0 ? '-' : '+') + Math.abs(q) + '=0$.', 'Akarnya $r=' + s + '$ dan $r=' + t + '$.', 'Bentuk umum $a_n=c_1' + pangkat(s) + '+c_2' + pangkat(t) + '$; syarat awal memberi $c_1=' + A + '$, $c_2=' + B + '$.'], hints: ['Cari akar persamaan karakteristik.', 'Cek pilihan dengan $n=0$ dan $n=1$.'],
        check: () => { let x = a0, y = a1; for (let n = 0; n < 7; n++) { if (x !== nilai(A, s, B, t, n)) return false; [x, y] = [y, p * y + q * x]; } return true; } });
    },
    tangga(r, lv) {
      const langkah = r.pick(lv === 1 ? [[1, 2]] : [[1, 2], [1, 2, 3], [1, 3], [2, 3]]), n = r.int(lv === 1 ? 4 : 6, lv === 1 ? 9 : 13), a = deret(n + 1).map((i) => tangga(i, langkah)), ans = a[n];
      return SD.num(r, { stem: 'Kamu menaiki $' + n + '$ anak tangga. Sekali melangkah boleh naik $' + langkah.join('$ atau $') + '$ anak tangga. Berapa banyak cara berbeda?', ans,
        wrong: [[a[n - 1], 'Itu untuk tangga yang lebih pendek satu.'], [ans + a[n - 1], 'Itu untuk tangga yang lebih panjang.'], [2 ** (n - 1), 'Tidak semua kombinasi langkah diperbolehkan.'], [n, 'Banyak cara tumbuh jauh lebih cepat.'], [ans + 1, 'Kelebihan satu.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Lihat langkah terakhir. Sebelum tiba di anak tangga ke-$n$ kamu berada di salah satu anak tangga sebelumnya, jadi caranya tinggal dijumlahkan.',
        steps: ['Rekurensnya $a_n=' + langkah.map((s) => 'a_{n-' + s + '}').join('+') + '$ dengan $a_0=1$ dan suku negatif $=0$.', 'Nilainya berturut-turut: $' + a.join(',') + '$.', 'Jadi ada $' + ans + '$ cara.'], hints: ['Pikirkan langkah terakhir.', 'Hitung dari tangga pendek dulu.'],
        check: () => { const t = deret(n + 1).map(() => 0); t[0] = 1; for (let i = 1; i <= n; i++) for (const s of langkah) if (i >= s) t[i] += t[i - s]; return t[n]; } });
    },
    hanoi(r) {
      const n = r.int(3, 12), tipe = r.pick(['total', 'waktu', 'tambah']), d = r.int(2, 5), H = 2 ** n - 1, ans = tipe === 'total' ? H : tipe === 'waktu' ? H * d : 2 ** n;
      const stem = { total: 'Berapa langkah paling sedikit untuk memindahkan **menara Hanoi** dengan $' + n + '$ cakram?', waktu: 'Satu pemindahan cakram memakan $' + d + '$ detik. Berapa detik paling cepat menyelesaikan **menara Hanoi** $' + n + '$ cakram?', tambah: 'Pada **menara Hanoi**, berapa tambahan langkah minimum bila cakram ditambah dari $' + n + '$ menjadi $' + (n + 1) + '$?' }[tipe];
      return SD.num(r, { stem, ans,
        wrong: [[tipe === 'waktu' ? 2 ** n * d : tipe === 'total' ? 2 ** n : 2 ** n - 1, 'Selisih satu: rumus dasarnya $H_n=2^n-1$.'], [tipe === 'waktu' ? n * n * d : n * n, 'Pertumbuhannya berlipat dua, bukan kuadrat.'], [tipe === 'waktu' ? (2 * n - 1) * d : 2 * n - 1, 'Cakram di atas harus dipindah dua kali.'], [ans * 2 + 1, 'Kelebihan satu tingkat.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Pindahkan $n-1$ cakram ke tiang bantu, pindahkan cakram terbesar, lalu pindahkan lagi $n-1$ cakram di atasnya.',
        steps: ['Rekurensnya $H_n=2H_{n-1}+1$, $H_1=1$.', 'Solusinya $H_n=2^n-1$, jadi $H_{' + n + '}=' + H + '$.', tipe === 'waktu' ? '$' + H + R`\times ` + d + '=' + ans + '$ detik.' : tipe === 'tambah' ? '$H_{' + (n + 1) + '}-H_{' + n + '}=' + ans + '$.' : 'Jadi $' + ans + '$ langkah.'], hints: ['Coba $1$, $2$, lalu $3$ cakram.', 'Cakram terbesar dipindah sekali saja.'],
        check: () => { const h = (m) => (m === 1 ? 1 : 2 * h(m - 1) + 1); return tipe === 'total' ? h(n) : tipe === 'waktu' ? h(n) * d : h(n + 1) - h(n); } });
    },
    model(r) {
      const tipe = r.pick(['bunga', 'bit', 'hanoi', 'jabat', 'garis', 'tabung']), p = r.int(2, 12), u = r.int(1, 9) * 100;
      const K = {
        bunga: ['Tabungan $a_n$ setelah $n$ tahun dengan bunga majemuk $' + p + R`\%$ per tahun`, 'a_n=' + SD.id(1 + p / 100, 2).replace(',', '{,}') + R`\,a_{n-1}`, ['a_n=a_{n-1}+' + p, 'a_n=' + p + R`\,a_{n-1}`, 'a_n=a_{n-1}+' + SD.id(p / 100, 2).replace(',', '{,}')], 'Setiap tahun saldo dikalikan faktor yang sama.'],
        tabung: ['Tabungan $a_n$ setelah $n$ bulan bila setiap bulan ditambah $' + u + '$ rupiah', 'a_n=a_{n-1}+' + u, ['a_n=' + u + R`\,a_{n-1}`, 'a_n=a_{n-1}+' + u + 'n', 'a_n=2a_{n-1}+' + u], 'Tambahannya tetap setiap bulan.'],
        bit: ['Banyak string bit sepanjang $n$ yang **tidak** memuat $00$ berurutan', 'a_n=a_{n-1}+a_{n-2}', ['a_n=2a_{n-1}', 'a_n=2a_{n-1}-1', 'a_n=a_{n-1}+2'], 'String diakhiri $1$ (sisanya bebas sepanjang $n-1$) atau diakhiri $10$ (sisanya sepanjang $n-2$).'],
        hanoi: ['Langkah minimum $a_n$ pada menara Hanoi $n$ cakram', 'a_n=2a_{n-1}+1', ['a_n=2a_{n-1}', 'a_n=a_{n-1}+2', 'a_n=a_{n-1}+a_{n-2}'], 'Dua kali memindah $n-1$ cakram, ditambah satu cakram terbesar.'],
        jabat: ['Banyak jabat tangan $a_n$ di antara $n$ orang', 'a_n=a_{n-1}+(n-1)', ['a_n=a_{n-1}+n', 'a_n=2a_{n-1}', 'a_n=n\\,a_{n-1}'], 'Orang ke-$n$ menjabat $n-1$ orang yang sudah ada.'],
        garis: ['Banyak daerah $a_n$ yang dibentuk $n$ garis pada bidang (tidak ada yang sejajar atau bertemu tiga di satu titik)', 'a_n=a_{n-1}+n', ['a_n=2a_{n-1}', 'a_n=a_{n-1}+2', 'a_n=a_{n-1}+(n-1)'], 'Garis ke-$n$ memotong $n-1$ garis, sehingga menambah $n$ daerah.'],
      }[tipe];
      return DK.tex(r, { stem: K[0] + ' memenuhi rekurens ….', ok: [K[1], 'Benar. ' + K[3]], bad: K[2].map((x) => [x, 'Uji dengan $n$ kecil: polanya tidak cocok.']),
        intuition: 'Tanyakan: kalau jawaban untuk ukuran sebelumnya sudah diketahui, apa yang berubah saat ukurannya ditambah satu?',
        steps: ['Lihat perubahan dari $n-1$ ke $n$.', K[3], 'Jadi $' + K[1] + '$.'], hints: ['Coba $n=1,2,3$ secara manual.', 'Fokus pada satu tambahan terakhir.'],
        check: () => {
          const gerak = (m) => (m ? 2 * gerak(m - 1) + 1 : 0);
          const nyata = { bunga: (m) => (1 + p / 100) ** m, tabung: (m) => u * m, bit: (m) => biner(m).filter((s) => !s.includes('00')).length, hanoi: gerak, jabat: (m) => deret(m).reduce((t, i) => t + i, 0), garis: (m) => 1 + m + C(m, 2) }[tipe];
          const rek = { bunga: (x) => (1 + p / 100) * x, tabung: (x) => x + u, bit: (x, y) => x + y, hanoi: (x) => 2 * x + 1, jabat: (x, y, m) => x + m - 1, garis: (x, y, m) => x + m }[tipe];
          return [3, 4, 7].every((m) => Math.abs(rek(nyata(m - 1), nyata(m - 2), m) - nyata(m)) < 1e-9);
        } });
    },
  };

  // ---------- kompleksitas ----------
  // tiap ukuran: tex dan log nilainya, supaya pertumbuhan bisa dibandingkan tanpa meluap
  const O = [
    ['1', () => 0], [R`\log n`, (n) => Math.log(Math.log(n))], [R`\sqrt{n}`, (n) => Math.log(n) / 2], ['n', (n) => Math.log(n)],
    [R`n\log n`, (n) => Math.log(n) + Math.log(Math.log(n))], ['n^2', (n) => 2 * Math.log(n)], ['n^3', (n) => 3 * Math.log(n)],
    ['2^n', (n) => n * Math.LN2], ['n!', (n) => n * Math.log(n) - n],
  ];
  const BIG = (i) => 'O(' + O[i][0] + ')';
  const KM = {
    orde(r, lv) {
      const d = r.int(lv === 1 ? 5 : 3, lv === 1 ? 6 : 7), lain = r.shuffle(deret(d)).slice(0, lv === 1 ? 2 : 3).sort((a, b) => b - a), c = [d, ...lain].map(() => r.int(2, lv === 1 ? 20 : 500));
      const suku = [d, ...lain].map((i, j) => (i === 0 ? String(c[j]) : c[j] + (O[i][0] === 'n!' ? R`\cdot ` : R`\,`) + O[i][0]));
      const f = r.shuffle(suku).join('+');
      const calon = [...new Set([...lain.filter((i) => i > 0), d - 1, d + 1, d - 2, 3, 5].filter((i) => i >= 0 && i < O.length && i !== d))].slice(0, 4);
      return DK.tex(r, { stem: 'Kompleksitas paling ketat untuk $T(n)=' + f + '$ adalah ….', ok: [BIG(d), 'Benar. Suku $' + O[d][0] + '$ tumbuh paling cepat.'],
        bad: calon.map((i) => [BIG(i), i < d ? 'Terlalu kecil: ada suku yang tumbuh lebih cepat.' : 'Memang batas atas, tetapi tidak ketat.']),
        intuition: 'Untuk $n$ besar, suku yang tumbuh paling cepat mengalahkan yang lain. Koefisien tidak mengubah jenis pertumbuhannya.',
        steps: ['Urutan pertumbuhan: $1<\\log n<\\sqrt{n}<n<n\\log n<n^2<n^3<2^n<n!$.', 'Suku dominannya $' + O[d][0] + '$.', 'Jadi $T(n)=' + BIG(d) + '$.'], hints: ['Abaikan koefisien.', 'Cari suku yang paling cepat membesar.'],
        check: () => lain.every((i) => O[i][1](1e6) < O[d][1](1e6)) });
    },
    urut(r, lv) {
      const lima = r.shuffle(deret(O.length, 0)).slice(0, 4).sort((a, b) => a - b), cepat = r.chance(0.5), ans = cepat ? lima[3] : lima[0];
      return DK.tex(r, { stem: 'Fungsi yang tumbuh **paling ' + (cepat ? 'cepat' : 'lambat') + '** untuk $n$ sangat besar adalah ….', ok: [O[ans][0], 'Benar.'],
        bad: lima.filter((i) => i !== ans).map((i) => [O[i][0], 'Ada fungsi lain yang lebih ' + (cepat ? 'cepat' : 'lambat') + '.']),
        intuition: 'Coba bayangkan $n=1000$: $\\log n$ sekitar $10$, $n^2$ sejuta, sedangkan $2^n$ angkanya ratusan digit.',
        steps: ['Urutan pertumbuhan: $1<\\log n<\\sqrt{n}<n<n\\log n<n^2<n^3<2^n<n!$.', 'Urutkan pilihan yang ada: $' + lima.map((i) => O[i][0]).join('<') + '$.', 'Jawabannya $' + O[ans][0] + '$.'], hints: ['Eksponen mengalahkan pangkat.', 'Pangkat mengalahkan logaritma.'],
        check: () => lima.every((i) => i === ans || (cepat ? O[i][1](1000) < O[ans][1](1000) : O[i][1](1000) > O[ans][1](1000))) });
    },
    loop(r, lv) {
      const n = r.int(lv === 1 ? 5 : 10, lv === 1 ? 30 : 100), m = r.int(3, 20), tipe = r.pick(lv === 1 ? ['ganda', 'lompat'] : ['segitiga', 'tiga', 'paruh', 'kali']), s = r.int(2, 4);
      const ans = tipe === 'ganda' ? n * m : tipe === 'lompat' ? Math.ceil(n / s) : tipe === 'segitiga' ? (n * (n + 1)) / 2 : tipe === 'tiga' ? n * m * s : tipe === 'paruh' ? Math.floor(Math.log2(n)) + 1 : n * (Math.floor(Math.log2(m)) + 1);
      const stem = { ganda: 'Perulangan luar berjalan untuk $i=1$ sampai $' + n + '$, dan di dalamnya $j=1$ sampai $' + m + '$.', lompat: 'Sebuah perulangan memakai $i=0$, selama $i<' + n + '$, dengan $i$ bertambah $' + s + '$.', segitiga: 'Perulangan luar $i=1$ sampai $' + n + '$, di dalamnya $j=1$ sampai $i$.', tiga: 'Tiga perulangan bersarang berjalan $' + n + '$, $' + m + '$, dan $' + s + '$ kali.', paruh: 'Sebuah perulangan memakai $i=' + n + '$, selama $i\\ge1$, dengan $i$ dibagi $2$ (dibulatkan ke bawah).', kali: 'Perulangan luar $i=1$ sampai $' + n + '$, di dalamnya $j=1$, selama $j\\le ' + m + '$, dengan $j$ dikali $2$.' }[tipe] + ' Berapa kali badan perulangan terdalam dijalankan?';
      return SD.num(r, { stem, ans,
        wrong: [[tipe === 'segitiga' ? n * n : tipe === 'paruh' ? Math.floor(n / 2) : tipe === 'lompat' ? n : tipe === 'kali' ? n * m : n + m, tipe === 'segitiga' ? 'Perulangan dalam tidak selalu $n$ kali.' : tipe === 'paruh' || tipe === 'kali' ? 'Peubahnya berlipat/terbagi dua, bukan bertambah satu.' : tipe === 'lompat' ? 'Perulangan melompat $' + s + '$ tiap langkah.' : 'Perulangan bersarang dikalikan, bukan dijumlahkan.'], [ans + 1, 'Kelebihan satu.'], [ans - 1, 'Kurang satu; cek batas awal dan akhir.'], [tipe === 'segitiga' ? (n * (n - 1)) / 2 : ans * 2, 'Periksa lagi batas perulangannya.']].filter((w) => w[0] !== ans && w[0] >= 0),
        okWhy: 'Benar.', intuition: 'Hitung berapa kali tiap lapisan berjalan. Bersarang berarti dikalikan; peubah yang dibagi atau dikali dua memberi pertumbuhan logaritmik.',
        steps: tipe === 'segitiga' ? ['Totalnya $1+2+\\dots+' + n + '$.', '$\\dfrac{' + n + R`\cdot` + (n + 1) + '}{2}=' + ans + '$.'] : tipe === 'paruh' ? ['Nilai $i$: tiap langkah menjadi setengahnya sampai $0$.', '$\\lfloor\\log_2 ' + n + '\\rfloor+1=' + ans + '$.'] : tipe === 'kali' ? ['Perulangan dalam berjalan $' + (ans / n) + '$ kali.', '$' + n + R`\times ` + ans / n + '=' + ans + '$.'] : tipe === 'lompat' ? ['Nilai $i$: $0,' + s + ',' + 2 * s + ',\\dots$ selama $<' + n + '$.', 'Banyaknya $\\lceil ' + n + '/' + s + '\\rceil=' + ans + '$.'] : ['Kalikan banyak putaran tiap lapisan.', 'Hasilnya $' + ans + '$.'], hints: ['Telusuri untuk angka kecil dulu.', 'Perhatikan cara peubahnya berubah.'],
        check: () => { let t = 0; if (tipe === 'ganda') for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) t++; else if (tipe === 'lompat') for (let i = 0; i < n; i += s) t++; else if (tipe === 'segitiga') for (let i = 1; i <= n; i++) for (let j = 1; j <= i; j++) t++; else if (tipe === 'tiga') for (let i = 0; i < n * m * s; i++) t++; else if (tipe === 'paruh') for (let i = n; i >= 1; i = Math.floor(i / 2)) t++; else for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j *= 2) t++; return t; } });
    },
    waktu(r, lv) {
      const p = r.pick(lv === 1 ? [1, 2] : [2, 3]), k = r.pick(lv === 1 ? [2, 3, 5, 10] : [2, 3, 4, 5, 10]), t = r.int(2, 30), n = r.pick([100, 500, 1000, 2000]), ans = t * k ** p, o = p === 1 ? 'n' : 'n^' + p;
      return SD.num(r, { stem: 'Algoritma $O(' + o + ')$ butuh $' + t + '$ ms untuk $n=' + n + '$ data. Perkiraan waktunya untuk $n=' + n * k + '$ data (dalam ms) adalah ….', ans,
        wrong: [[t * k, p === 1 ? 'Periksa perkaliannya.' : 'Itu untuk algoritma linear.'], [t + k, 'Waktu berlipat, bukan bertambah.'], [t * k ** (p + 1), 'Pangkatnya kelebihan.'], [t * 2 ** k, 'Itu pola eksponensial.'], [t * p * k, 'Faktornya dipangkatkan, bukan dikalikan dengan pangkat.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: 'Kalau data menjadi $k$ kali lipat, waktu algoritma $O(n^p)$ menjadi sekitar $k^p$ kali lipat.',
        steps: ['Data menjadi $' + k + '$ kali lipat.', 'Waktu menjadi $' + k + '^{' + p + '}=' + k ** p + '$ kali lipat.', '$' + t + R`\times ` + k ** p + '=' + ans + '$ ms.'], hints: ['Hitung dulu berapa kali lipat datanya.', 'Pangkatkan sesuai ordenya.'],
        check: () => Math.round((t / n ** p) * (n * k) ** p) });
    },
    cari(r, lv) {
      const n = r.int(lv === 1 ? 10 : 50, lv === 1 ? 200 : 5000), biner_ = r.chance(0.7), ans = biner_ ? Math.floor(Math.log2(n)) + 1 : n;
      return SD.num(r, { stem: 'Pada **' + (biner_ ? 'pencarian biner' : 'pencarian linear') + '** di $' + n + '$ data' + (biner_ ? ' terurut' : '') + ', berapa banyak pemeriksaan elemen pada kasus terburuk?', ans,
        wrong: [[biner_ ? n : Math.floor(Math.log2(n)) + 1, biner_ ? 'Itu pencarian linear.' : 'Itu pencarian biner, yang butuh data terurut.'], [Math.ceil(n / 2), 'Itu kira-kira rata-rata pencarian linear.'], [ans - 1, 'Kurang satu.'], [ans + 1, 'Kelebihan satu.']].filter((w) => w[0] !== ans),
        okWhy: 'Benar.', intuition: biner_ ? 'Setiap pemeriksaan membuang setengah data yang tersisa.' : 'Terburuk berarti data yang dicari ada di ujung atau tidak ada.',
        steps: biner_ ? ['Data tersisa terus dibagi dua.', '$\\lfloor\\log_2 ' + n + '\\rfloor+1=' + ans + '$.'] : ['Elemen diperiksa satu per satu.', 'Terburuk semuanya diperiksa: $' + ans + '$.'], hints: ['Pikirkan kasus paling sial.', biner_ ? 'Berapa kali $n$ bisa dibagi dua?' : 'Tidak ada data yang bisa dilewati.'],
        check: () => { if (!biner_) return n; let lo = 0, hi = n - 1, c = 0; while (lo <= hi) { const mid = (lo + hi) >> 1; c++; lo = mid + 1; } return c; } });
    },
  };

  DK.topik({ id: 'dk-boolean', grp: 'A', title: 'Aljabar Boolean', blurb: 'Fungsi Boolean, De Morgan, minterm/maxterm, dan peta Karnaugh', jenis: BO, level: [['hitung', 'hukum', 'demorgan'], ['hukum', 'minterm', 'demorgan', 'karnaugh'], ['karnaugh', 'minterm', 'hukum', 'hitung']] });
  DK.topik({ id: 'dk-kombinatorika', grp: 'B', title: 'Kombinatorika', blurb: 'Kaidah pencacahan, string bit, inklusi-eksklusi, binomial, dan sarang merpati', jenis: KO, level: [['kaidah', 'bit', 'merpati', 'susun'], ['susun', 'bit', 'bagi', 'binomial', 'kaidah'], ['bagi', 'binomial', 'bit', 'merpati', 'kaidah']] });
  DK.topik({ id: 'dk-rekurens', grp: 'C', title: 'Rekursi & Relasi Rekurens', blurb: 'Menyusun rekurens, menghitung suku, akar karakteristik, dan menara Hanoi', jenis: RE, level: [['suku', 'tangga', 'model', 'hanoi'], ['suku', 'model', 'tertutup', 'tangga'], ['tertutup', 'tangga', 'suku', 'hanoi']] });
  DK.topik({ id: 'dk-kompleksitas', grp: 'C', title: 'Kompleksitas Algoritma', blurb: 'Notasi Big-O, menghitung perulangan, dan membandingkan pertumbuhan', jenis: KM, level: [['orde', 'loop', 'urut', 'cari'], ['orde', 'loop', 'waktu', 'urut'], ['loop', 'waktu', 'orde', 'cari']] });

  // ---------- materi ----------
  const grafikB = (s) => { const vars = ['x', 'y']; return tb(['x', 'y', 'f'], deret(4).map((m) => [m >> 1, m & 1, hitung(urai(s), lingkungan(vars, m))]), 'Tabel kebenaran'); };
  SD.materi('dk-boolean', {
    intuisi: R`**Aljabar Boolean** adalah aljabar untuk saklar: tiap peubah hanya bernilai $0$ (mati) atau $1$ (nyala). Tambah berarti **ATAU**, kali berarti **DAN**, dan garis atas berarti **TIDAK**. Menyederhanakan ekspresinya sama dengan membuat rangkaian dengan komponen lebih sedikit.`,
    konteks: R`Rangkaian digital, gerbang logika di prosesor, kondisi $\texttt{if}$ yang rumit, dan operasi bit dalam pemrograman.`,
    rumus: [
      [R`x+\overline{x}=1,\quad x\,\overline{x}=0`, R`Sebuah nilai dan lawannya saling melengkapi.`, 'Hukum komplemen'],
      [R`x+xy=x,\quad x+\overline{x}y=x+y`, R`Suku yang lebih panjang terserap.`, 'Hukum penyerapan'],
      [R`\overline{x+y}=\overline{x}\,\overline{y},\quad \overline{xy}=\overline{x}+\overline{y}`, R`Operasinya ditukar saat komplemen dibagikan.`, 'Hukum De Morgan'],
      [R`f=\sum m(\ldots)=\prod M(\ldots)`, R`Minterm: baris bernilai $1$. Maxterm: baris bernilai $0$.`, 'Bentuk kanonik SOP dan POS'],
    ],
    contoh: [
      { judul: 'Menyederhanakan', soal: R`Sederhanakan $xy+x\overline{y}$.`, grafik: SD.fig(grafikB("xy+xy'"), R`Kolom f sama persis dengan kolom x.`),
        langkah: [[R`x(y+\overline{y})`, 'Keluarkan faktor x.'], [R`x\cdot1`, 'y atau bukan y pasti benar.'], [R`x`, 'Kali satu tidak mengubah apa pun.']], hasil: R`$x$`, cek: () => setara("xy+xy'", 'x', ['x', 'y']) },
      { judul: 'Peta Karnaugh', soal: R`Sederhanakan $f(x,y,z)=\sum m(1,3,5,7)$.`, grafik: SD.fig(petaK([1, 3, 5, 7], ['x', 'y', 'z']), R`Empat kotak di kolom 01 dan 11 membentuk satu kelompok.`),
        langkah: [[R`1,3,5,7=001,011,101,111`, 'Tulis dalam biner.'], [R`z=1`, 'Hanya z yang selalu sama.'], [R`f=z`, 'Peubah yang berubah-ubah hilang.']], hasil: R`$f=z$`, cek: () => minterm('z', ['x', 'y', 'z']).join() === '1,3,5,7' },
    ],
    jebakan: [[R`$1+1=2$.`, R`Dalam Boolean $1+1=1$, karena artinya ATAU.`], [R`$\overline{xy}=\overline{x}\,\overline{y}$.`, R`Operasinya harus ikut ditukar: $\overline{x}+\overline{y}$.`], [R`Urutan kolom peta Karnaugh $00,01,10,11$.`, R`Yang benar $00,01,11,10$ supaya tetangga hanya beda satu bit.`]],
    pra: ['dk-ekuivalen', 'dk-proposisi'], lanjut: ['dk-himpunan'],
  });
  SD.materi('dk-kombinatorika', {
    intuisi: R`**Kombinatorika** adalah seni menghitung banyak kemungkinan tanpa mendaftarnya satu per satu. Dua kaidah dasarnya sederhana: pilihan yang dilakukan **berurutan** dikalikan, pilihan yang **saling menggantikan** dijumlahkan.`,
    konteks: R`Kekuatan kata sandi, banyak kasus uji, analisis algoritma brute force, peluang diskrit, dan alamat jaringan.`,
    rumus: [
      [R`P(n,r)=\frac{n!}{(n-r)!},\quad C(n,r)=\frac{n!}{r!\,(n-r)!}`, R`Permutasi memperhatikan urutan, kombinasi tidak.`, 'Permutasi dan kombinasi'],
      [R`|A\cup B|=|A|+|B|-|A\cap B|`, R`Irisan jangan dihitung dua kali.`, 'Inklusi-eksklusi'],
      [R`(a+b)^n=\sum_{k=0}^{n}C(n,k)\,a^k b^{n-k}`, R`Koefisiennya adalah baris segitiga Pascal.`, 'Teorema binomial'],
      [R`C(n+k-1,\,k-1)`, R`Banyak cara membagi $n$ benda identik ke $k$ wadah.`, 'Bintang dan sekat'],
    ],
    contoh: [
      { judul: 'String bit', soal: R`Berapa string bit $4$ angka yang memuat tepat dua angka $1$?`, grafik: SD.fig(tb(['posisi 1', 'string'], [['1-2', '1100'], ['1-3', '1010'], ['1-4', '1001'], ['2-3', '0110'], ['2-4', '0101'], ['3-4', '0011']], 'Enam pilihan posisi'), R`Cukup memilih posisinya.`),
        langkah: [[R`n=4,\ r=2`, 'Pilih 2 posisi dari 4.'], [R`C(4,2)=\frac{4!}{2!\,2!}`, 'Urutan memilih tidak penting.'], [R`6`, 'Cocok dengan daftarnya.']], hasil: R`$6$ string.`, cek: () => biner(4).filter((s) => s.split('1').length === 3).length === 6 },
      { judul: 'Sarang merpati', soal: R`Berapa orang agar pasti ada dua yang lahir di bulan yang sama?`, grafik: SD.fig(tb(['orang', 'kemungkinan terburuk'], [[12, 'semua beda bulan'], [13, 'pasti ada yang kembar bulan']], 'Ada 12 bulan'), R`Orang ke-13 tidak punya bulan kosong.`),
        langkah: [[R`12\text{ bulan}`, 'Ini sarangnya.'], [R`12\text{ orang}`, 'Masih mungkin semua berbeda.'], [R`13`, 'Satu lagi pasti bertemu.']], hasil: R`$13$ orang.`, cek: () => Math.ceil(13 / 12) === 2 && Math.ceil(12 / 12) === 1 },
    ],
    jebakan: [[R`Semua soal memilih memakai permutasi.`, R`Kalau urutan tidak penting, pakai kombinasi.`], [R`"Atau" selalu dijumlahkan saja.`, R`Kurangi irisannya bila kedua kejadian bisa terjadi bersamaan.`], [R`Huruf kembar dihitung berbeda.`, R`Bagi dengan faktorial banyaknya huruf yang sama.`]],
    pra: ['dk-himpunan', 'sma12-pencacahan'], lanjut: ['dk-rekurens'],
  });
  SD.materi('dk-rekurens', {
    intuisi: R`**Relasi rekurens** mendefinisikan suatu suku lewat suku sebelumnya, ditambah nilai awal. Seperti fungsi rekursif di program: ada **kasus basis** yang berhenti, dan **kasus rekursif** yang mengecilkan masalah.`,
    konteks: R`Menghitung waktu algoritma rekursif, pemrograman dinamis, bunga majemuk, deret Fibonacci, dan menara Hanoi.`,
    rumus: [
      [R`a_n=c_1a_{n-1}+c_2a_{n-2}`, R`Rekurens linear homogen orde dua.`, 'Rekurens linear orde dua'],
      [R`r^2-c_1r-c_2=0`, R`Didapat dengan menebak $a_n=r^n$.`, 'Persamaan karakteristik'],
      [R`a_n=A\,r_1^n+B\,r_2^n`, R`Berlaku bila akarnya berbeda; $A,B$ dari syarat awal.`, 'Solusi akar berbeda'],
      [R`H_n=2H_{n-1}+1\ \Rightarrow\ H_n=2^n-1`, R`Langkah minimum menara Hanoi.`, 'Menara Hanoi'],
    ],
    contoh: [
      { judul: 'Fibonacci', soal: R`$F_n=F_{n-1}+F_{n-2}$, $F_0=0$, $F_1=1$. Berapa $F_6$?`, grafik: SD.fig(tb(['n', '0', '1', '2', '3', '4', '5', '6'], [['F', 0, 1, 1, 2, 3, 5, 8]], 'Tiap suku jumlah dua sebelumnya'), R`Hitung berurutan dari kiri.`),
        langkah: [[R`F_2=1,\ F_3=2`, 'Mulai dari nilai awal.'], [R`F_4=3,\ F_5=5`, 'Jumlahkan dua suku terakhir.'], [R`F_6=8`, 'Selesai.']], hasil: R`$F_6=8$`, cek: () => tangga(5, [1, 2]) === 8 },
      { judul: 'Akar karakteristik', soal: R`Selesaikan $a_n=5a_{n-1}-6a_{n-2}$, $a_0=2$, $a_1=5$.`, grafik: SD.fig(tb(['n', 'a_n', '2^n+3^n'], [[0, 2, 2], [1, 5, 5], [2, 13, 13], [3, 35, 35]], 'Rumus cocok dengan rekurens'), R`Kedua kolom selalu sama.`),
        langkah: [[R`r^2-5r+6=0`, 'Persamaan karakteristik.'], [R`r=2,\ r=3`, 'Faktorkan.'], [R`A+B=2,\ 2A+3B=5\Rightarrow A=B=1`, 'Pakai syarat awal.']], hasil: R`$a_n=2^n+3^n$`, cek: () => [0, 1, 2, 3].every((n) => n < 2 || 2 ** n + 3 ** n === 5 * (2 ** (n - 1) + 3 ** (n - 1)) - 6 * (2 ** (n - 2) + 3 ** (n - 2))) },
    ],
    jebakan: [[R`Rekurens cukup tanpa nilai awal.`, R`Tanpa nilai awal barisannya tidak tertentu.`], [R`Persamaan karakteristik $r^2+c_1r+c_2=0$.`, R`Tandanya minus: $r^2-c_1r-c_2=0$.`], [R`Rekursi selalu secepat perulangan.`, R`Rekursi naif Fibonacci menghitung hal yang sama berulang kali.`]],
    pra: ['dk-pohon', 'sma11-barisan', 'smp9-kuadrat'], lanjut: ['dk-kompleksitas'],
  });
  SD.materi('dk-kompleksitas', {
    intuisi: R`**Kompleksitas** menjawab: kalau datanya diperbesar, waktu programnya membesar secepat apa? Notasi **Big-O** hanya menyimpan suku yang paling dominan, karena untuk data besar suku kecil dan koefisien tidak menentukan jenis pertumbuhannya.`,
    konteks: R`Memilih algoritma pengurutan dan pencarian, wawancara kerja, serta memperkirakan apakah program masih kuat untuk jutaan data.`,
    rumus: [
      [R`T(n)=O(f(n))\iff T(n)\le C\,f(n)\ \ (n\ge n_0)`, R`Batas atas untuk $n$ yang cukup besar.`, 'Definisi Big-O'],
      [R`1<\log n<n<n\log n<n^2<2^n<n!`, R`Dari yang paling hemat ke paling boros.`, 'Urutan pertumbuhan'],
      [R`\text{berurutan: } O(\max),\quad \text{bersarang: dikalikan}`, R`Cara membaca struktur kode.`, 'Aturan menghitung kode'],
      [R`\lfloor\log_2 n\rfloor+1`, R`Pemeriksaan terburuk pencarian biner.`, 'Pencarian biner'],
    ],
    contoh: [
      { judul: 'Membaca rumus waktu', soal: R`Tentukan Big-O dari $T(n)=3n^2+100n+7$.`, grafik: SD.fig(tb(['n', '3n²', '100n'], [[10, 300, 1000], [100, 30000, 10000], [1000, 3000000, 100000]], 'Suku kuadrat akhirnya menang'), R`Untuk n kecil 100n lebih besar, tetapi tidak lama.`),
        langkah: [[R`3n^2,\ 100n,\ 7`, 'Pisahkan sukunya.'], [R`3n^2\ \text{dominan}`, 'Tumbuh paling cepat.'], [R`O(n^2)`, 'Buang koefisien.']], hasil: R`$O(n^2)$`, cek: () => 3 * 1000 ** 2 > 100 * 1000 + 7 },
      { judul: 'Pencarian biner', soal: R`Berapa pemeriksaan terburuk pada $1000$ data terurut?`, grafik: SD.fig(tb(['langkah', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], [['sisa', 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1]], 'Sisa data dibagi dua'), R`Sepuluh langkah sudah habis.`),
        langkah: [[R`2^9=512\le1000<1024=2^{10}`, 'Apit dengan pangkat dua.'], [R`\lfloor\log_2 1000\rfloor=9`, 'Logaritma dibulatkan ke bawah.'], [R`9+1=10`, 'Tambah satu.']], hasil: R`$10$ pemeriksaan.`, cek: () => Math.floor(Math.log2(1000)) + 1 === 10 },
    ],
    jebakan: [[R`$O(n)$ selalu lebih cepat daripada $O(n^2)$.`, R`Untuk data kecil belum tentu; Big-O berbicara tentang $n$ besar.`], [R`Dua perulangan berarti $O(n^2)$.`, R`Kalau berurutan, tetap $O(n)$. Kuadrat hanya bila bersarang.`], [R`Koefisien ikut ditulis, misalnya $O(3n)$.`, R`Cukup $O(n)$.`]],
    pra: ['dk-rekurens', 'sma10-eksplog'], lanjut: ['dk-pohon'],
  });
})();
