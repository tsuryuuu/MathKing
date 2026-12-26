/* sd_t10b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const v2 = (x) => Math.round(x * 100) / 100, ok2 = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const uniqP = (arr, ok) => { const seen = new Set([ok]), out = []; for (const p of arr) { if (seen.has(p[0])) continue; seen.add(p[0]); out.push(p); } return out; };

  // ======================================================= sma10-fungsi
  const FN = {
    domain(r, lv) {
      const kind = r.pick(lv === 1 ? ['akar', 'pecahan'] : ['akar', 'pecahan', 'campur', 'range']);
      if (kind === 'akar') { const a = r.pick([1, 2, 3, -1, -2]), b = r.int(-9, 9), x0 = -b / a, tight = a > 0 ? 'x\\ge ' + ftn(x0) : 'x\\le ' + ftn(x0); if (!valid(x0)) return FN.domain(r, lv); return SM.mcx(r, { stem: 'Domain fungsi $f(x)=\\sqrt{' + SM.lin(a, b, 'x') + '}$ adalah ….', ok: [tight, 'Benar. Isi akar $\\ge0$: $' + SM.lin(a, b, 'x') + '\\ge0$ → ' + (a > 0 ? '$x\\ge' + ftn(x0) + '$.' : 'dibagi bilangan negatif, tanda dibalik: $x\\le' + ftn(x0) + '$.')], bad: uniqP([[a > 0 ? 'x\\le ' + ftn(x0) : 'x\\ge ' + ftn(x0), 'Arah tanda salah' + (a < 0 ? ': pembagian dengan bilangan negatif membalik tanda.' : '.')], [a > 0 ? 'x>' + ftn(x0) : 'x<' + ftn(x0), 'Isi akar boleh **nol** ($\\sqrt0=0$), jadi batas ikut ($\\ge$).'], [a > 0 ? 'x\\ge ' + ftn(-x0) : 'x\\le ' + ftn(-x0), 'Konstanta dipindahkan dengan tanda berlawanan.'], ['x\\in\\mathbb R', 'Akar bilangan negatif tidak real; domain dibatasi.']], tight), intuition: '**Domain** adalah himpunan $x$ yang boleh dimasukkan. Dua pembatas utama: **isi akar $\\ge0$** dan **penyebut $\\neq0$**. Bila pembagi pertidaksamaan negatif, tanda dibalik.', steps: ['Isi akar kuadrat tidak boleh negatif, jadi syaratnya $' + SM.lin(a, b, 'x') + '\\ge0$.',
  ...(b !== 0 ? ['Pindahkan $' + b + '$ ke kanan (tandanya berubah): $' + SM.lin(a, 0, 'x') + '\\ge ' + (-b) + '$.'] : []),
  ...(a !== 1 ? ['Bagi kedua ruas dengan $' + a + '$' + (a < 0 ? '. Karena membagi bilangan **negatif**, tanda dibalik.' : '. Bilangannya positif, tanda tetap.')] : []),
  'Jadi domainnya $' + tight + '$.'], hints: ['Isi akar tidak negatif.', 'Hati-hati membagi bilangan negatif.'], plot: Fig.plane({ xmin: -10, xmax: 10, ymin: -1, ymax: 6, free: true, items: [{ t: 'fn', f: (x) => Math.sqrt(a * x + b), c: 'ln1' }] }), check: () => { for (let x = -20; x <= 20; x += 0.5) { const inD = a * x + b >= 0, o = a > 0 ? x >= x0 : x <= x0; if (inD !== o) return false; } return true; } }); }
      if (kind === 'pecahan') { const a = r.int(-6, 6), b = r.pick([a + 2, a - 3, a + 5]); return SM.mcx(r, { stem: 'Domain $f(x)=\\dfrac{x+1}{(x' + SM.term(-a, '') + ')(x' + SM.term(-b, '') + ')}$ adalah semua bilangan real kecuali ….', ok: ['x=' + a + '\\text{ dan }x=' + b, 'Benar. Penyebut nol di $x=' + a + '$ dan $x=' + b + '$.'], bad: [['x=' + -a + '\\text{ dan }x=' + -b, 'Penyebut $(x-a)=0$ → $x=a$, tanda tidak dibalik.'], ['x=-1', 'Itu pembuat nol pembilang; yang dilarang adalah pembuat nol penyebut.'], ['x=' + a, 'Ada dua faktor penyebut; keduanya dilarang.'], ['x=' + (a + b) + '', 'Jumlah akar bukan titik terlarang; tiap faktor dicek sendiri.']].filter((p) => p[0] !== 'x=' + a + '\\text{ dan }x=' + b), intuition: 'Pecahan tidak terdefinisi bila **penyebut = 0**. Cari pembuat nol penyebut; titik itu dikeluarkan dari domain (di grafik muncul asimtot tegak atau lubang).', steps: ['Pecahan tidak boleh punya penyebut 0 (tidak bisa membagi dengan 0).',
  'Cari yang membuat penyebut 0: $(x' + SM.term(-a, '') + ')(x' + SM.term(-b, '') + ')=0$.',
  'Perkalian hasilnya 0 kalau salah satu faktornya 0.',
  'Faktor pertama: $x' + SM.term(-a, '') + '=0$ memberi $x=' + a + '$.',
  'Faktor kedua: $x' + SM.term(-b, '') + '=0$ memberi $x=' + b + '$.',
  'Jadi yang dikecualikan $x=' + a + '$ dan $x=' + b + '$.'], hints: ['Penyebut tidak boleh nol.', 'Tiap faktor.'], plot: tb(['Syarat', 'Aturan'], [['akar', 'isi ≥ 0'], ['pecahan', 'penyebut ≠ 0'], ['log', 'numerus > 0']], 'Pembatas domain'), check: () => (a * a - a * b - a * a + a * b === 0) }); }
      if (kind === 'campur') { const a = r.int(-3, 3), b = a + r.int(2, 5), ok = 'x\\ge ' + a + '\\text{ dan }x\\neq ' + b; return SM.mcx(r, { stem: 'Domain $f(x)=\\dfrac{\\sqrt{x' + SM.term(-a, '') + '}}{x' + SM.term(-b, '') + '}$ adalah ….', ok: [ok, 'Benar. Akar: $x\\ge' + a + '$; penyebut: $x\\neq' + b + '$ (dan $' + b + '>' + a + '$ berada dalam daerah akar, jadi harus dikeluarkan).'], bad: [['x>' + a + '\\text{ dan }x\\neq ' + b, 'Akar nol boleh ($\\sqrt0=0$), jadi $x=' + a + '$ termasuk.'], ['x\\ge ' + a, 'Penyebut nol di $x=' + b + '$ juga dilarang.'], ['x\\neq ' + b, 'Isi akar harus $\\ge0$ juga.'], ['x\\le ' + a + '\\text{ dan }x\\neq ' + b, 'Isi akar $\\ge0$ berarti $x\\ge' + a + '$, bukan $\\le$.']], intuition: 'Gabungkan **semua** pembatas: setiap syarat harus dipenuhi sekaligus (irisan).', steps: ['Ada dua hal yang harus dijaga: akar di atas dan penyebut di bawah.',
  'Isi akar tidak boleh negatif: $x' + SM.term(-a, '') + '\\ge0$, jadi $x\\ge ' + a + '$.',
  'Penyebut tidak boleh 0: $x' + SM.term(-b, '') + '\\neq0$, jadi $x\\neq ' + b + '$.',
  'Gabungkan keduanya: $x\\ge ' + a + '$, kecuali angka ' + b + '.'], hints: ['Dua syarat.', 'Irisan.'], plot: tb(['Syarat', 'Hasil'], [['isi akar', 'x ≥ ' + a], ['penyebut', 'x ≠ ' + b]], 'Gabungan'), check: () => { for (let x = a - 3; x <= b + 3; x += 0.5) { const inD = x - a >= 0 && x !== b, o = x >= a && x !== b; if (inD !== o) return false; } return true; } }); }
      const p = r.int(-4, 4), q = r.int(1, 8), ok = 'y\\ge ' + q;
      return SM.mcx(r, { stem: 'Daerah hasil (range) $f(x)=x^2' + SM.term(-2 * p, 'x') + SM.term(p * p + q, '') + '$ adalah ….', ok: [ok, 'Benar. $f(x)=(x' + SM.term(-p, '') + ')^2+' + q + '\\ge' + q + '$; nilai minimum ' + q + ' di $x=' + p + '$.'], bad: [['y\\le ' + q, 'Parabola membuka ke atas ($a>0$), jadi $q$ adalah **minimum**.'], ['y\\ge ' + (p * p + q), 'Itu konstanta $c$ (nilai di $x=0$), bukan nilai minimum.'], ['y\\ge ' + p, 'Itu absis puncak; nilai minimum adalah ordinat puncak.'], ['y\\in\\mathbb R', 'Kuadrat tak negatif; ada nilai minimum.']], intuition: 'Range = semua nilai $y$ yang dicapai. Untuk parabola: puncaknya batas. Lengkapkan kuadrat $f(x)=(x-p)^2+q$ → $a>0$: $y\\ge q$.', steps: ['Ubah jadi bentuk kuadrat sempurna supaya nilai terkecilnya kelihatan.',
  'Ambil setengah dari koefisien $x$: $\\frac{' + (-2 * p) + '}{2}=' + (-p) + '$.',
  'Kuadratnya $' + (p * p) + '$, jadi $f(x)=(x' + SM.term(-p, '') + ')^2' + SM.term(q, '') + '$.',
  'Bilangan yang dikuadratkan paling kecil 0: $(x' + SM.term(-p, '') + ')^2\\ge0$.',
  'Jadi $f(x)$ paling kecil $0+' + q + '=' + q + '$.',
  'Daerah hasilnya $' + ok + '$.'], hints: ['Cari titik puncak.', 'Arah buka?'], plot: Fig.plane({ xmin: p - 5, xmax: p + 5, ymin: -1, ymax: q + 26, free: true, items: [{ t: 'fn', f: (x) => (x - p) * (x - p) + q, c: 'ln1' }, { t: 'pt', x: p, y: q, label: 'min', c: 'dot2' }] }), check: () => { let mn = Infinity; for (let x = -40; x <= 40; x += 0.25) mn = Math.min(mn, x * x - 2 * p * x + p * p + q); return Math.abs(mn - q) < 1e-9; } });
    },
    komposisi(r, lv) {
      const a = r.nz(-3, 3), b = r.int(-5, 5), c = r.nz(-3, 3), d = r.int(-5, 5), k = r.int(-3, 4), kind = r.pick(lv === 1 ? ['fog', 'gof'] : ['fog', 'gof', 'kuad', 'cari']);
      const f = (x) => a * x + b, g = (x) => c * x + d;
      if (kind === 'fog' || kind === 'gof') { const ans = kind === 'fog' ? f(g(k)) : g(f(k)); return SD.num(r, { stem: 'Diketahui $f(x)=' + SM.lin(a, b, 'x') + '$ dan $g(x)=' + SM.lin(c, d, 'x') + '$. Nilai $(' + (kind === 'fog' ? 'f\\circ g' : 'g\\circ f') + ')(' + k + ')$ adalah ….', ans, allowNeg: true, wrong: [[kind === 'fog' ? g(f(k)) : f(g(k)), 'Urutan terbalik: $(f\\circ g)(x)=f(g(x))$ — fungsi **dalam** dihitung dulu (yang paling kanan).'], [f(k) * g(k), 'Komposisi bukan perkalian; masukkan hasil satu fungsi ke fungsi lainnya.'], [f(k) + g(k), 'Komposisi bukan penjumlahan.'], [kind === 'fog' ? f(k) : g(k), 'Itu hanya fungsi luar di $' + k + '$; masukkan dulu hasil fungsi dalam.'], [ans + 1, 'Hitungan meleset; hitung bertahap dan cek tanda.']].filter((w) => w[0] !== ans), okWhy: 'Benar. ' + (kind === 'fog' ? '$g(' + k + ')=' + g(k) + '$, lalu $f(' + g(k) + ')=' + ans + '$.' : '$f(' + k + ')=' + f(k) + '$, lalu $g(' + f(k) + ')=' + ans + '$.'), intuition: 'Komposisi $(f\\circ g)(x)=f(g(x))$ adalah **rangkaian mesin**: $x$ masuk ke $g$ dulu, keluarannya masuk ke $f$. Urutan penting: umumnya $f\\circ g\\neq g\\circ f$.', steps: (() => { const [n1, f1, v1, n2, f2] = kind === 'fog' ? ['g', [c, d], g(k), 'f', [a, b]] : ['f', [a, b], f(k), 'g', [c, d]];
  return ['Komposisi dikerjakan dari yang **paling dalam**: hitung $' + n1 + '(' + k + ')$ dulu.',
    'Ganti $x$ dengan $' + k + '$: $' + n1 + '(' + k + ')=' + f1[0] + '\\times(' + k + ')' + SM.term(f1[1], '') + '$.',
    'Kalikan lalu jumlahkan: $' + f1[0] * k + SM.term(f1[1], '') + '=' + v1 + '$.',
    'Hasil itu dimasukkan ke $' + n2 + '$: $' + n2 + '(' + v1 + ')=' + f2[0] + '\\times(' + v1 + ')' + SM.term(f2[1], '') + '$.',
    'Hitung: $' + f2[0] * v1 + SM.term(f2[1], '') + '=' + ans + '$.']; })(), hints: ['Yang kanan dihitung dulu.', 'Keluaran jadi masukan.'], plot: tb(['x', 'Dalam', 'Luar'], [[k, kind === 'fog' ? g(k) : f(k), ans]], 'Rangkaian'), check: () => (kind === 'fog' ? a * (c * k + d) + b : c * (a * k + b) + d) }); }
      if (kind === 'kuad') { const p = r.int(1, 3), q = r.int(-3, 3), ans = p * (c * k + d) * (c * k + d) + q, gg = (x) => c * x + d; return SD.num(r, { stem: 'Diketahui $f(x)=' + SM.poly([[p, 'x^2'], [q, '']]) + '$ dan $g(x)=' + SM.lin(c, d, 'x') + '$. Nilai $(f\\circ g)(' + k + ')$ adalah ….', ans, allowNeg: true, wrong: [[gg(p * k * k + q), 'Urutan terbalik: $g$ dihitung dulu, lalu hasilnya dimasukkan ke $f$.'], [p * gg(k) + q, 'Hasil $g(' + k + ')$ harus **dikuadratkan** (fungsi $f$ memuat $x^2$).'], [p * c * k * c * k + d + q, 'Hasil $g(x)$ dikuadratkan seluruhnya: $(cx+d)^2$.'], [Math.pow(gg(k), 2) + q + (p - 1), 'Koefisien $' + p + '$ ikut dikalikan.'], [ans + 2, 'Hitungan meleset.']].filter((w) => w[0] !== ans && Number.isFinite(w[0])), okWhy: 'Benar. $g(' + k + ')=' + gg(k) + '$, $f(' + gg(k) + ')=' + p + '(' + gg(k) + ')^2' + SM.term(q, '') + '=' + ans + '$.', intuition: 'Substitusi keluaran $g$ ke setiap $x$ pada $f$ — termasuk yang berpangkat. $(cx+d)^2\\neq c^2x^2+d^2$.', steps: ['Kerjakan dari dalam: hitung $g(' + k + ')$ dulu.',
  '$g(' + k + ')=' + c + '\\times(' + k + ')' + SM.term(d, '') + '=' + gg(k) + '$.',
  'Masukkan hasilnya ke $f$, ganti $x$ dengan $' + gg(k) + '$.',
  'Kuadratkan dulu: $(' + gg(k) + ')^2=' + gg(k) * gg(k) + '$.',
  'Kalikan koefisiennya: $' + p + '\\times' + gg(k) * gg(k) + '=' + p * gg(k) * gg(k) + '$.',
  'Terakhir tambahkan konstanta: $' + p * gg(k) * gg(k) + SM.term(q, '') + '=' + ans + '$.'], hints: ['Hitung $g$ dulu.', 'Kuadratkan hasilnya.'], plot: tb(['Langkah', 'Nilai'], [['g(k)', gg(k)], ['f(g(k))', ans]], 'Bertahap'), check: () => { const gv = c * k + d; return p * gv * gv + q; } }); }
      // cari f(x) dari f(g(x))
      const m = r.pick([2, 3]), n = r.int(-4, 4), s = r.int(1, 3), t = r.int(-3, 3), x0 = r.int(-2, 4), gx = m * x0 + n, h = (x) => s * x * x + t, ans = h(x0);
      return SD.num(r, { stem: 'Jika $f(' + SM.lin(m, n, 'x') + ')=' + SM.poly([[s, 'x^2'], [t, '']]) + '$, maka nilai $f(' + gx + ')$ adalah ….', ans, allowNeg: true, wrong: [[s * gx * gx + t, 'Yang dikuadratkan adalah $x$, bukan $' + gx + '$: cari dulu $x$ dari $' + SM.lin(m, n, 'x') + '=' + gx + '$.'], [x0, 'Itu nilai $x$; masih harus dimasukkan ke $' + SM.poly([[s, 'x^2'], [t, '']]) + '$.'], [h(gx - n), 'Kembalikan $x$ dengan benar: $x=\\frac{' + gx + SM.term(-n, '') + '}{' + m + '}$.'], [h(x0) + s, 'Hitungan meleset.'], [h(-x0), 'Tanda $x$ terbalik.']].filter((w) => w[0] !== ans), okWhy: 'Benar. $' + SM.lin(m, n, 'x') + '=' + gx + '$ → $x=' + x0 + '$, lalu $' + SM.poly([[s, 'x^2'], [t, '']]) + '$ di $x=' + x0 + '$ $=' + ans + '$.', intuition: 'Soal "bayangan terbalik": $f(\\text{sesuatu})$ diberikan. Cari **$x$** yang membuat "sesuatu" sama dengan nilai yang ditanya, lalu pakai rumus di ruas kanan.', steps: ['Kita ingin isi kurung $f$ bernilai $' + gx + '$. Jadi samakan $' + SM.lin(m, n, 'x') + '=' + gx + '$.',
  ...(n !== 0 ? ['Pindahkan $' + n + '$: $' + m + 'x=' + gx + SM.term(-n, '') + '=' + (gx - n) + '$.'] : []),
  'Bagi ' + m + ': $x=\\frac{' + (gx - n) + '}{' + m + '}=' + x0 + '$.',
  'Pakai $x=' + x0 + '$ di ruas kanan. Kuadratkan dulu: $(' + x0 + ')^2=' + x0 * x0 + '$.',
  'Kalikan: $' + s + '\\times' + x0 * x0 + '=' + s * x0 * x0 + '$.',
  'Tambahkan konstanta: $' + s * x0 * x0 + SM.term(t, '') + '=' + ans + '$.'], hints: ['Cari $x$ yang menghasilkan argumen itu.', 'Masukkan ke rumus.'], plot: tb(['Argumen', 'x', 'f'], [[gx, x0, ans]], 'Penelusuran'), check: () => { for (let x = -20; x <= 20; x++) if (m * x + n === gx) return s * x * x + t; return NaN; } });
    },
    invers(r, lv) {
      const a = r.nz(-4, 4), b = r.int(-6, 6), k = r.int(-5, 8), kind = r.pick(lv === 1 ? ['linear'] : ['linear', 'mobius']);
      if (kind === 'linear') { const ans = (k - b) / a; if (!valid(ans)) return FN.invers(r, lv); return SD.num(r, { stem: 'Jika $f(x)=' + SM.lin(a, b, 'x') + '$, maka $f^{-1}(' + k + ')$ adalah ….', ans, tex: ftn, allowNeg: true, wrong: [[1 / (a * k + b), '$f^{-1}$ bukan kebalikan $\\frac1{f}$ (itu $f(x)^{-1}$); invers membalik **proses**.'], [a * k + b, 'Itu $f(' + k + ')$, bukan $f^{-1}(' + k + ')$.'], [(k + b) / a, 'Membalik $+b$ berarti mengurangi: $x=\\frac{y-b}{a}$.'], [k - b, 'Setelah mengurangi $b$ masih harus dibagi $a=' + a + '$.'], [(k - b) * a, 'Membalik "kali $a$" adalah **dibagi** $a$.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. $y=' + SM.lin(a, b, 'x') + '$ → $x=\\frac{y' + SM.term(-b, '') + '}{' + a + '}$; $f^{-1}(' + k + ')=' + ftn(ans) + '$.', intuition: '**Invers** membalik arah fungsi: jika $f$ memetakan $x\\to y$, maka $f^{-1}$ memetakan $y\\to x$. Cara: tulis $y=f(x)$, **selesaikan untuk $x$**, tukar nama. Grafiknya adalah cermin terhadap garis $y=x$.', steps: ['Invers artinya dibalik: dari hasil $y$ kita cari lagi $x$. Tulis $y=' + SM.lin(a, b, 'x') + '$.',
  ...(b !== 0 ? ['Pindahkan $' + b + '$ ke ruas $y$ (tandanya berubah): $y' + SM.term(-b, '') + '=' + SM.lin(a, 0, 'x') + '$.'] : []),
  ...(a !== 1 ? ['Bagi dengan $' + a + '$: $x=\\frac{y' + SM.term(-b, '') + '}{' + a + '}$.'] : []),
  'Masukkan $y=' + k + '$' + (b !== 0 ? ': bagian atasnya $' + k + SM.term(-b, '') + '=' + (k - b) + '$.' : '.'),
  'Bagi: $\\frac{' + (k - b) + '}{' + a + '}=' + ftn(ans) + '$.'], hints: ['Balik urutan operasi.', 'Selesaikan untuk $x$.'], plot: Fig.plane({ xmin: -8, xmax: 8, ymin: -8, ymax: 8, items: [{ t: 'fn', f: (x) => a * x + b, c: 'ln1' }, { t: 'fn', f: (x) => (x - b) / a, c: 'ln3' }, { t: 'line', m: 1, b: 0, c: 'dash', dash: true }] }), check: () => { const fx = (x) => a * x + b; return Math.abs(fx(ans) - k) < 1e-9 ? ans : NaN; } }); }
      const A = r.nz(-3, 3), B = r.int(-4, 4), C = r.nz(-3, 3), D = r.int(-4, 4); if (A * D - B * C === 0) return FN.invers(r, lv);
      const num = (-D) + 'x' + SM.term(B, ''), den = C + 'x' + SM.term(-A, ''), ok = '\\dfrac{' + SM.lin(-D, B, 'x') + '}{' + SM.lin(C, -A, 'x') + '}';
      return SM.mcx(r, { stem: 'Invers dari $f(x)=\\dfrac{' + SM.lin(A, B, 'x') + '}{' + SM.lin(C, D, 'x') + '}$ adalah $f^{-1}(x)=$ ….', ok: [ok, 'Benar. Untuk $\\frac{ax+b}{cx+d}$ inversnya $\\frac{-dx+b}{cx-a}$.'], bad: [['\\dfrac{' + SM.lin(D, B, 'x') + '}{' + SM.lin(C, -A, 'x') + '}', 'Tanda $d$ pada pembilang harus dibalik: $-dx+b$.'], ['\\dfrac{' + SM.lin(-D, B, 'x') + '}{' + SM.lin(C, A, 'x') + '}', 'Penyebut inversnya $cx-a$ (tanda $a$ dibalik).'], ['\\dfrac{' + SM.lin(C, D, 'x') + '}{' + SM.lin(A, B, 'x') + '}', 'Itu kebalikan pecahan, bukan invers fungsi.'], ['\\dfrac{' + SM.lin(-B, D, 'x') + '}{' + SM.lin(C, -A, 'x') + '}', 'Pembilang inversnya $-dx+b$: $b$ dan $d$ tidak ditukar.']].filter((p) => p[0] !== ok), intuition: 'Selesaikan $y=\\frac{Ax+B}{Cx+D}$ untuk $x$: kalikan silang, kumpulkan suku $x$, faktorkan: $x=\\frac{-Dy+B}{Cy-A}$. Pola hafalan: **tukar $A$ dan $D$ dengan mengganti tanda**.', steps: ['Tulis $y=\\dfrac{' + SM.lin(A, B, 'x') + '}{' + SM.lin(C, D, 'x') + '}$. Tujuannya memisahkan $x$.',
  'Kalikan silang: $y(' + SM.lin(C, D, 'x') + ')=' + SM.lin(A, B, 'x') + '$.',
  'Buka kurung: $' + SM.poly([[C, 'xy'], [D, 'y']]) + '=' + SM.lin(A, B, 'x') + '$.',
  'Kumpulkan yang ada $x$ di kiri, sisanya di kanan: $' + SM.poly([[C, 'xy'], [-A, 'x']]) + '=' + SM.poly([[-D, 'y'], [B, '']]) + '$.',
  'Keluarkan $x$: $x(' + SM.poly([[C, 'y'], [-A, '']]) + ')=' + SM.poly([[-D, 'y'], [B, '']]) + '$.',
  'Bagi: $x=\\dfrac{' + SM.poly([[-D, 'y'], [B, '']]) + '}{' + SM.poly([[C, 'y'], [-A, '']]) + '}$.',
  'Ganti nama $y$ jadi $x$: $f^{-1}(x)=' + ok + '$.'], hints: ['Kali silang.', 'Faktorkan $x$.'], plot: tb(['f(x)', 'f⁻¹(x)'], [['(ax+b)/(cx+d)', '(−dx+b)/(cx−a)']], 'Pola invers'), check: () => { const f = (x) => (A * x + B) / (C * x + D), g = (x) => (-D * x + B) / (C * x - A); for (const x of [0.5, 1.5, 2.5, 3.5, -1.5]) { if (Math.abs(C * x + D) < 1e-9 || Math.abs(C * f(x) - A) < 1e-9) continue; if (Math.abs(g(f(x)) - x) > 1e-7) return false; } return true; } });
    },
  };
  SD.topic({ id: 'sma10-fungsi', cls: 10, title: 'Fungsi, komposisi, dan invers', blurb: 'Domain dan range, fungsi komposisi (f∘g)(x), fungsi invers f⁻¹(x)', prereq: true,
    gen: (r, lv) => FN[r.pick(lv === 1 ? ['domain', 'komposisi', 'invers'] : ['domain', 'komposisi', 'komposisi', 'invers'])](r, lv) });
  SD.materi('sma10-fungsi', {
    intuisi: R`Fungsi adalah **mesin**: setiap masukan $x$ (dari **domain**) menghasilkan tepat satu keluaran $f(x)$ (anggota **range**). Dua mesin dapat dirangkai: **komposisi** $(f\circ g)(x)=f(g(x))$ — keluaran $g$ menjadi masukan $f$. Mesin yang dapat dibalik punya **invers** $f^{-1}$, yang mengembalikan keluaran ke masukannya; grafiknya cermin $f$ terhadap $y=x$. Pembatas domain: isi akar $\ge0$, penyebut $\ne0$, numerus logaritma $>0$.`,
    konteks: R`Dipakai pada semua pemodelan: harga → permintaan, waktu → posisi, rantai konversi satuan (komposisi), dan membalik rumus (invers). **Prasyarat kalkulus**: domain menentukan di mana limit/turunan bermakna; **aturan rantai** adalah turunan komposisi; integral substitusi membalik aturan rantai; invers melahirkan $\ln x$ dari $e^x$ dan $\arcsin x$ dari $\sin x$.`,
    rumus: [
      [R`D_f:\ \text{isi }\sqrt{\ }\ge0,\ \ \text{penyebut}\ne0,\ \ \text{numerus}>0`, R`Domain terbesar yang membuat rumus bermakna.`],
      [R`(f\circ g)(x)=f(g(x)),\qquad f\circ g\neq g\circ f\ (\text{umumnya})`, R`Dihitung dari dalam ke luar.`],
      [R`f(f^{-1}(x))=x,\qquad f^{-1}(f(x))=x`, R`Berlaku bila $f$ satu-satu (bijektif).`],
      [R`f(x)=ax+b\Rightarrow f^{-1}(x)=\frac{x-b}{a},\quad f(x)=\frac{ax+b}{cx+d}\Rightarrow f^{-1}(x)=\frac{-dx+b}{cx-a}`, R`$a\ne0$; syarat penyebut $\ne0$.`],
      [R`(f\circ g)^{-1}=g^{-1}\circ f^{-1}`, R`Urutan terbalik, seperti melepas sepatu dan kaus kaki.`],
    ],
    contoh: [
      { judul: 'Komposisi dan invers (pemanasan)', soal: R`Diketahui $f(x)=2x+3$ dan $g(x)=x^2-1$. Tentukan $(f\circ g)(x)$, $(g\circ f)(2)$, dan $f^{-1}(x)$.`,
        grafik: SD.fig(Fig.plane({ xmin: -5, xmax: 7, ymin: -5, ymax: 9, items: [{ t: 'fn', f: (x) => 2 * x + 3, c: 'ln1' }, { t: 'fn', f: (x) => (x - 3) / 2, c: 'ln3' }, { t: 'line', m: 1, b: 0, c: 'dash', dash: true }] }), R`$f$ dan $f^{-1}$ simetris terhadap $y=x$.`),
        langkah: [
          [R`(f\circ g)(x)=f(x^2-1)=2(x^2-1)+3=2x^2+1`, 'Masukkan $g(x)$ ke dalam $f$.'],
          [R`(g\circ f)(2)=g(f(2))=g(7)=49-1=48`, '$f(2)=2\\cdot2+3=7$, lalu $g(7)$.'],
          [R`y=2x+3\Rightarrow x=\frac{y-3}{2}`, 'Selesaikan untuk $x$.'],
          [R`f^{-1}(x)=\frac{x-3}2,\quad f(f^{-1}(5))=f(1)=5`, 'Cek: $f^{-1}(5)=1$ dan $f(1)=5$ ✓.'],
        ], hasil: R`$2x^2+1$; 48; $f^{-1}(x)=\frac{x-3}{2}$.`, cek: () => { const f = (x) => 2 * x + 3, g = (x) => x * x - 1; return f(g(3)) === 2 * 9 + 1 && g(f(2)) === 48 && f((5 - 3) / 2) === 5; } },
      { judul: 'Domain gabungan dan range (jebakan ujian)', soal: R`Tentukan domain $f(x)=\dfrac{\sqrt{x-2}}{x-5}$ dan range $h(x)=x^2-6x+11$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 8, ymin: -1, ymax: 12, free: true, items: [{ t: 'fn', f: (x) => x * x - 6 * x + 11, c: 'ln1' }, { t: 'pt', x: 3, y: 2, label: '(3,2)', c: 'dot2' }] }), R`Puncak $h$ di $(3,2)$ adalah nilai minimum.`),
        langkah: [
          [R`x-2\ge0\Rightarrow x\ge2`, 'Isi akar tidak negatif.'],
          [R`x-5\ne0\Rightarrow x\ne5`, 'Penyebut tidak nol.'],
          [R`D_f=\{x\mid x\ge2,\ x\ne5\}`, 'Irisan kedua syarat ($5$ berada di daerah akar sehingga dikeluarkan).'],
          [R`h(x)=(x-3)^2+2\ge2`, 'Melengkapkan kuadrat: puncak $(3,2)$.'],
          [R`R_h=\{y\mid y\ge2\}`, 'Parabola ke atas: nilai minimum 2.'],
        ], hasil: R`$x\ge2,\ x\ne5$; $y\ge2$.`, cek: () => 9 - 18 + 11 === 2 && 3 * 3 - 6 * 3 + 11 === 2 },
    ],
    jebakan: [
      [R`$(f\circ g)(x)=f(x)\cdot g(x)$.`, R`Komposisi adalah $f(g(x))$, bukan perkalian.`],
      [R`$f^{-1}(x)=\dfrac1{f(x)}$.`, R`Invers membalik proses; $\frac1{f}$ adalah kebalikan perkalian.`],
      [R`Mencari invers dengan hanya menukar $x$ dan $y$ tanpa menyelesaikan.`, R`Setelah menukar, selesaikan untuk $y$.`],
      [R`Domain $\sqrt{x-2}/(x-5)$ adalah $x\ge2$.`, R`Keluarkan juga $x=5$.`],
      [R`$(f\circ g)^{-1}=f^{-1}\circ g^{-1}$.`, R`Urutan terbalik: $g^{-1}\circ f^{-1}$.`],
    ],
    pra: ['smp8-fungsi', 'smp9-fungsikuadrat', 'sma10-eksplog'], lanjut: ['sma11-kalkulus', 'lim-substitusi', 'lim-kontinu'],
  });

  // ======================================================= sma10-trigon
  const EX = [[0, '0'], [0.5, '\\frac12'], [Math.SQRT2 / 2, '\\frac{\\sqrt2}{2}'], [Math.sqrt(3) / 2, '\\frac{\\sqrt3}{2}'], [1, '1'], [Math.sqrt(3) / 3, '\\frac{\\sqrt3}{3}'], [Math.sqrt(3), '\\sqrt3']];
  const exTex = (v) => { for (const [x, t] of EX) { if (Math.abs(Math.abs(v) - x) < 1e-9) return (v < -1e-12 ? '-' : '') + t; } return null; };
  const TG = {
    nilai(r, lv) {
      const fn = r.pick(['\\sin', '\\cos', '\\tan']), ang = r.pick(lv === 1 ? [30, 45, 60, 120, 135, 150] : [120, 135, 150, 210, 225, 240, 300, 315, 330]), rad = r.chance(0.4), f = { '\\sin': Math.sin, '\\cos': Math.cos, '\\tan': Math.tan }[fn], v = f((ang * Math.PI) / 180), tex = exTex(v); if (tex === null) return TG.nilai(r, lv);
      const gcd = SM.gcd(ang, 180), radTex = (ang / gcd === 1 ? '' : ang / gcd) + '\\pi/' + (180 / gcd), radT = '\\frac{' + (ang / gcd === 1 ? '' : ang / gcd) + '\\pi}{' + 180 / gcd + '}', argT = rad ? radT : ang + '^\\circ', quad = ang < 90 ? 1 : ang < 180 ? 2 : ang < 270 ? 3 : 4, ref = quad === 1 ? ang : quad === 2 ? 180 - ang : quad === 3 ? ang - 180 : 360 - ang;
      const pool = []; for (const f2 of [Math.sin, Math.cos, Math.tan]) for (const a2 of [30, 45, 60]) pool.push(f2((a2 * Math.PI) / 180)); const others = []; for (const pv of pool) for (const sg of [1, -1]) { const t = exTex(sg * pv); if (t && t !== tex) others.push(t); }
      const why = (t) => (t === (tex[0] === '-' ? tex.slice(1) : '-' + tex) ? 'Tanda salah: di kuadran ' + ['I', 'II', 'III', 'IV'][quad - 1] + ' ' + fn.slice(1) + ' bernilai ' + (v < 0 ? 'negatif' : 'positif') + '.' : 'Nilai sudut acuan $' + ref + '^\\circ$ untuk ' + fn.slice(1) + ' adalah $' + (exTex(Math.abs(v)) || '') + '$; periksa tabel sudut istimewa.');
      const bad = uniqP(r.shuffle(Array.from(new Set(others))).map((t) => [t, why(t)]).concat([[(tex[0] === '-' ? tex.slice(1) : '-' + tex), why(tex[0] === '-' ? tex.slice(1) : '-' + tex)]]), tex).slice(0, 4);
      return SM.mcx(r, { stem: 'Nilai dari $' + fn + ' ' + argT + '$ adalah ….', ok: [tex, 'Benar. Kuadran ' + ['I', 'II', 'III', 'IV'][quad - 1] + ', sudut acuan $' + ref + '^\\circ$: $' + fn + ' ' + ref + '^\\circ=' + (exTex(Math.abs(v)) || '') + '$' + (v < 0 ? ', bernilai **negatif** di kuadran ini.' : ', positif di kuadran ini.')], bad, intuition: 'Ubah ke **sudut acuan** (sudut lancip terhadap sumbu-$x$), ambil nilai dari tabel sudut istimewa, lalu tentukan **tanda** dari kuadran: "**S**emua positif, **s**in positif, **t**an positif, **c**os positif" (Kuadran I–IV: semua, sin, tan, cos).', steps: (() => { const nm = fn.slice(1), acuan = exTex(Math.abs(v)), rumus = ['', '180^\\circ-' + ang + '^\\circ', ang + '^\\circ-180^\\circ', '360^\\circ-' + ang + '^\\circ'][quad - 1];
  return [...(rad ? ['Ubah radian ke derajat ($\\pi=180^\\circ$): $' + radT + '=' + ang + '^\\circ$.'] : []),
    'Cari kuadrannya: $' + ang + '^\\circ$ ada di antara $' + (quad - 1) * 90 + '^\\circ$ dan $' + quad * 90 + '^\\circ$, yaitu kuadran ' + ['I', 'II', 'III', 'IV'][quad - 1] + '.',
    quad === 1 ? 'Di kuadran I sudutnya sudah lancip.' : 'Cari sudut acuan (jarak ke sumbu $x$): $' + rumus + '=' + ref + '^\\circ$.',
    'Nilai tabel sudut istimewa: $\\' + nm + ' ' + ref + '^\\circ=' + acuan + '$.',
    'Tentukan tandanya: di kuadran ' + ['I', 'II', 'III', 'IV'][quad - 1] + ', ' + nm + ' bernilai ' + (v < 0 ? '**negatif**' : '**positif**') + '.',
    'Jadi hasilnya $' + tex + '$.']; })(), hints: ['Cari sudut acuan.', 'Tanda dari kuadran.'], plot: tb(['Kuadran', 'Positif'], [['I', 'semua'], ['II', 'sin'], ['III', 'tan'], ['IV', 'cos']], 'Tanda trigonometri'), check: () => Math.abs(f((ang * Math.PI) / 180) - v) < 1e-12 && exTex(f((ang * Math.PI) / 180)) === tex });
    },
    identitas(r, lv) {
      const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), quad = r.pick([1, 2, 3, 4]), given = r.pick(['sin', 'cos']), ask = r.pick(['cos', 'sin', 'tan'].filter((x) => x !== given));
      const sx = quad === 1 || quad === 4 ? 1 : -1, sy = quad === 1 || quad === 2 ? 1 : -1, sinV = given === 'sin' ? sy * p / h : sy * q / h, cosV = given === 'sin' ? sx * q / h : sx * p / h;
      const sinA = sinV, cosA = cosV; const knownVal = given === 'sin' ? sinA : cosA, ansV = ask === 'cos' ? cosA : ask === 'sin' ? sinA : sinA / cosA, qn = ['I', 'II', 'III', 'IV'][quad - 1];
      if (Math.abs(sinA) < 1e-9 || Math.abs(cosA) < 1e-9) return TG.identitas(r, lv);
      // pastikan kuadran konsisten dengan tanda
      const sinSign = sinA > 0 ? 1 : -1, cosSign = cosA > 0 ? 1 : -1; if ((sinSign > 0) !== (quad <= 2) || (cosSign > 0) !== (quad === 1 || quad === 4)) return TG.identitas(r, lv);
      return SD.num(r, { stem: 'Sudut $\\alpha$ berada di kuadran ' + qn + ' dan $\\' + given + '\\alpha=' + ftn(knownVal) + '$. Nilai $\\' + ask + '\\alpha$ adalah ….', ans: ansV, tex: ftn, allowNeg: true, wrong: [[-ansV, 'Tanda salah: tentukan tanda ' + ask + ' di kuadran ' + qn + ' (' + (ansV < 0 ? 'negatif' : 'positif') + ').'], [ask === 'tan' ? cosA / sinA : given === 'sin' ? sinA : cosA, ask === 'tan' ? 'Itu $\\cot\\alpha$; $\\tan=\\frac{\\sin}{\\cos}$.' : 'Itu nilai yang sudah diketahui, bukan yang ditanya.'], [1 - Math.abs(knownVal), 'Identitas: $\\sin^2+\\cos^2=1$, bukan $\\sin+\\cos=1$.'], [Math.sqrt(1 - knownVal * knownVal) * (ask === 'tan' ? 1 : 0) + (ask === 'tan' ? 0 : p / h), 'Gunakan segitiga siku-siku ' + p + '-' + q + '-' + h + ' dan perhatikan sisi yang dibutuhkan.'], [ask === 'tan' ? (p / q) * (ansV < 0 ? 1 : -1) : q / h, 'Periksa sisi mana yang di depan/di samping sudut.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ansV) > 1e-12), okWhy: 'Benar. Dari $\\sin^2\\alpha+\\cos^2\\alpha=1$ (atau segitiga ' + p + '-' + q + '-' + h + '), nilai $\\' + ask + '\\alpha=' + ftn(ansV) + '$ dengan tanda kuadran ' + qn + '.', intuition: 'Gunakan segitiga siku-siku acuan dan identitas $\\sin^2\\alpha+\\cos^2\\alpha=1$. Besar nilai dari segitiga; **tanda** dari kuadran.', steps: (() => { const opp = given === 'sin' ? p : q, adj = given === 'sin' ? q : p, frac = (n, d, neg) => (neg ? '-' : '') + '\\frac{' + n + '}{' + d + '}';
  const neg = ansV < 0, nilai = ask === 'sin' ? [opp, h, 'depan', 'miring'] : ask === 'cos' ? [adj, h, 'samping', 'miring'] : [opp, adj, 'depan', 'samping'];
  return ['Gambar segitiga siku-siku bantu. Dari ' + given + ', sisi ' + (given === 'sin' ? 'depan' : 'samping') + ' $=' + p + '$ dan sisi miring $=' + h + '$ (tandanya diurus belakangan).',
    'Cari sisi ketiga dengan Pythagoras: $' + h + '^2-' + p + '^2=' + h * h + '-' + p * p + '=' + q * q + '$.',
    'Akarkan: $\\sqrt{' + q * q + '}=' + q + '$.',
    ask + ' adalah sisi ' + nilai[2] + ' dibagi sisi ' + nilai[3] + ': $' + frac(nilai[0], nilai[1]) + '$.',
    'Cek tanda di kuadran ' + qn + ': ' + ask + ' bernilai ' + (neg ? '**negatif**' : '**positif**') + '.',
    'Jadi $\\' + ask + '=' + frac(nilai[0], nilai[1], neg) + '$.']; })(), hints: ['$\\sin^2+\\cos^2=1$.', 'Tanda dari kuadran.'], plot: tb(['Besaran', 'Nilai'], [['sin α', ftn(sinA).replace(/(\d)(?=\\frac)/g, '$1 ').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')], ['cos α', ftn(cosA).replace(/(\d)(?=\\frac)/g, '$1 ').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')]], 'Nilai lengkap'), check: () => { const s = given === 'sin' ? knownVal : sinA, c = given === 'cos' ? knownVal : cosA; if (Math.abs(s * s + c * c - 1) > 1e-9) return NaN; return ask === 'tan' ? s / c : ask === 'sin' ? s : c; } });
    },
    sinus(r, lv) {
      const tbl = { '30,45': ['\\sqrt{2}', 6, 2], '45,30': ['\\sqrt{2}', 3, 2], '30,60': ['\\sqrt{3}', 6, 3], '60,30': ['\\sqrt{3}', 2, 3], '45,60': ['\\sqrt{6}', 3, 6], '60,45': ['\\sqrt{6}', 2, 6] };
      const key = r.pick(Object.keys(tbl)), [A, B] = key.split(',').map(Number), [sq, per, m] = tbl[key], k = r.int(1, 4), a = 6 * k, coef = (a / 6) * per, ok = (coef === 1 ? '' : coef) + sq;
      const sB = { 30: 0.5, 45: Math.SQRT2 / 2, 60: Math.sqrt(3) / 2 }, sA = { 30: 0.5, 45: Math.SQRT2 / 2, 60: Math.sqrt(3) / 2 };
      const other = key.split(',').reverse().join(','), [sq2, per2] = tbl[other];
      return SM.mcx(r, { stem: 'Pada $\\triangle ABC$, $\\angle A=' + A + '^\\circ$, $\\angle B=' + B + '^\\circ$, dan panjang $BC=' + a + '$ cm. Panjang $AC$ adalah … cm.', ok: [ok, 'Benar. $\\frac{b}{\\sin B}=\\frac{a}{\\sin A}$ → $b=a\\cdot\\frac{\\sin ' + B + '^\\circ}{\\sin ' + A + '^\\circ}=' + ok + '$.'], bad: uniqP([[((a / 6) * per2 === 1 ? '' : (a / 6) * per2) + sq2, 'Rasio terbalik: sisi di depan sudut yang **lebih besar** lebih panjang; $b=a\\frac{\\sin B}{\\sin A}$ (bukan $\\frac{\\sin A}{\\sin B}$).'], [a + '', 'Sisi $b$ berbeda dari $a$ karena sudut di depannya berbeda.'], [((a / 6) * per === 1 ? '' : (a / 6) * per) + '\\sqrt{3}', 'Nilai $\\sin$ sudut istimewa keliru: $\\sin30^\\circ=\\frac12$, $\\sin45^\\circ=\\frac{\\sqrt2}2$, $\\sin60^\\circ=\\frac{\\sqrt3}2$.'], [(a * per) + sq, 'Faktor hitung meleset; sederhanakan $a\\cdot\\frac{\\sin B}{\\sin A}$.']], ok), intuition: '**Aturan sinus**: $\\frac a{\\sin A}=\\frac b{\\sin B}=\\frac c{\\sin C}=2R$. Sisi sebanding dengan sinus sudut di hadapannya. Dipakai bila diketahui dua sudut dan satu sisi, atau dua sisi dan sudut di hadapan salah satunya.', steps: (() => { const N = { 30: '\\frac{1}{2}', 45: '\\frac{\\sqrt{2}}{2}', 60: '\\frac{\\sqrt{3}}{2}' }, rasio = per === 6 ? sq : '\\frac{' + sq + '}{' + 6 / per + '}';
  return ['Sisi $BC=a$ ada di depan sudut $A$, sisi $AC=b$ di depan sudut $B$.',
    'Aturan sinus: $\\frac{a}{\\sin A}=\\frac{b}{\\sin B}$.',
    'Pindahkan supaya $b$ sendirian: $b=a\\times\\frac{\\sin B}{\\sin A}$.',
    'Nilai sudut istimewa: $\\sin ' + A + '^\\circ=' + N[A] + '$ dan $\\sin ' + B + '^\\circ=' + N[B] + '$.',
    'Bagi kedua nilai itu (kalau ada akar di bawah, rasionalkan): $\\frac{\\sin B}{\\sin A}=' + rasio + '$.',
    'Kalikan dengan $a=' + a + '$: $b=' + a + '\\times' + rasio + '$.',
    'Hasilnya $b=' + ok + '$.']; })(), hints: ['Sisi lawan sudut.', 'Rasio sinus.'], plot: tb(['Sudut', 'Sisi lawan', 'sin'], [['A = ' + A + '°', 'a = ' + a, '—'], ['B = ' + B + '°', 'b = ?', '—']], 'Aturan sinus'), check: () => Math.abs(a * sB[B] / sA[A] - (coef * (sq === '\\sqrt{2}' ? Math.SQRT2 : sq === '\\sqrt{3}' ? Math.sqrt(3) : Math.sqrt(6)))) < 1e-9 });
    },
    kosinus(r, lv) {
      const out = []; for (let a = 2; a <= 15; a++) for (let b = a; b <= 15; b++) { for (const [C, s] of [[60, -1], [120, 1]]) { const c2 = a * a + b * b + s * a * b, c = Math.round(Math.sqrt(c2)); if (c * c === c2) out.push([a, b, C, c]); } }
      const [a, b, C, c] = r.pick(out), sgn = C === 60 ? -1 : 1;
      return SD.num(r, { stem: 'Pada $\\triangle ABC$, $AB=' + a + '$ cm, $BC=' + b + '$ cm, dan $\\angle B=' + C + '^\\circ$. Panjang $AC$ adalah … cm.', ans: c, unit: 'cm', wrong: [[a + b, 'Itu jumlah kedua sisi; aturan kosinus: $c^2=a^2+b^2-2ab\\cos B$.'], [Math.round(Math.sqrt(a * a + b * b)), 'Itu Pythagoras (sudut $90^\\circ$); di sini sudutnya $' + C + '^\\circ$.'], [Math.round(Math.sqrt(a * a + b * b + (C === 60 ? 1 : -1) * a * b)), C === 60 ? 'Tanda suku $2ab\\cos B$: $\\cos60^\\circ=+\\frac12$ sehingga dikurangi $ab$.' : '$\\cos120^\\circ=-\\frac12$ sehingga suku $-2ab\\cos B$ menjadi $+ab$.'], [c * c, 'Itu $AC^2$; masih harus diakarkan.'], [Math.abs(a - b), 'Selisih sisi hanya untuk kasus sejajar; gunakan aturan kosinus.']].filter((w) => Number.isFinite(w[0]) && w[0] !== c), okWhy: 'Benar. $AC^2=' + a + '^2+' + b + '^2-2(' + a + ')(' + b + ')\\cos' + C + '^\\circ=' + c * c + '$ → $AC=' + c + '$.', intuition: '**Aturan kosinus** memperumum Pythagoras: $c^2=a^2+b^2-2ab\\cos C$. Bila $C=90^\\circ$ suku terakhir 0. Dipakai bila diketahui dua sisi dan sudut apitnya, atau ketiga sisi.', steps: ['Dua sisi dan sudut apitnya diketahui, jadi pakai aturan kosinus: $AC^2=a^2+b^2-2ab\\cos C$.',
  'Di sini $a=' + a + '$, $b=' + b + '$, dan $\\cos ' + C + '^\\circ=' + (C === 60 ? '\\frac{1}{2}' : '-\\frac{1}{2}') + '$.',
  'Kuadratkan sisinya: $' + a + '^2=' + a * a + '$ dan $' + b + '^2=' + b * b + '$.',
  'Suku terakhir: $2\\times' + a + '\\times' + b + '\\times' + (C === 60 ? '\\frac{1}{2}' : '(-\\frac{1}{2})') + '=' + (C === 60 ? '' : '-') + a * b + '$.',
  'Susun: $AC^2=' + a * a + '+' + b * b + (sgn < 0 ? '-' : '+') + a * b + '=' + c * c + '$.',
  'Akarkan: $AC=\\sqrt{' + c * c + '}=' + c + '$.'], hints: ['Aturan kosinus.', 'Perhatikan tanda $\\cos$.'], plot: tb(['Sudut', 'cos'], [['60°', '1/2'], ['90°', '0'], ['120°', '−1/2']], 'Nilai cos'), check: () => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos((C * Math.PI) / 180)) });
    },
    radian(r, lv) {
      const k = r.pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]), g = SM.gcd(k, 180), num = k / g, den = 180 / g, ok = (num === 1 ? '' : num) + '\\pi' + (den === 1 ? '' : '/' + den), okT = den === 1 ? (num === 1 ? '\\pi' : num + '\\pi') : '\\frac{' + (num === 1 ? '' : num) + '\\pi}{' + den + '}';
      return SM.mcx(r, { stem: 'Sudut $' + k + '^\\circ$ sama dengan … radian.', ok: [okT, 'Benar. $' + k + '^\\circ\\times\\frac{\\pi}{180^\\circ}=' + okT + '$.'], bad: uniqP([['\\frac{' + (den === 1 ? '1' : den) + '\\pi}{' + num + '}', 'Pembilang dan penyebut tertukar; kalikan $\\frac{\\pi}{180}$.'], ['\\frac{' + k + '}{\\pi}', 'Konversi: kalikan dengan $\\frac{\\pi}{180}$, bukan $\\frac1\\pi$.'], ['\\frac{' + k + '\\pi}{360}', '$180^\\circ=\\pi$ rad, bukan $360^\\circ$.'], ['\\frac{' + (num + 1) + '\\pi}{' + den + '}', 'Hitungan pecahan meleset; sederhanakan $\\frac{' + k + '}{180}$.'], [(k % 90 === 0 ? '\\frac{' + (k / 90 + 1) + '\\pi}{2}' : '\\frac{\\pi}{' + (den + 1) + '}'), 'Konversi meleset; periksa $\\frac{' + k + '}{180}$.']], okT), intuition: '**Radian** mengukur sudut dengan panjang busur pada lingkaran satuan: $360^\\circ=2\\pi$ rad, $180^\\circ=\\pi$ rad. Konversi: derajat → radian kalikan $\\frac\\pi{180}$; radian → derajat kalikan $\\frac{180}\\pi$. Kalkulus memakai radian karena rumus turunan $\\sin x$ paling sederhana.', steps: ['Patokannya: $180^\\circ$ sama dengan $\\pi$ radian.',
  'Jadi untuk ubah derajat ke radian, bagi dengan 180 lalu kali $\\pi$: $' + k + '^\\circ=\\frac{' + k + '}{180}\\pi$.',
  'Sederhanakan pecahannya. Faktor terbesar dari ' + k + ' dan 180 adalah ' + g + '.',
  'Bagi atas dan bawah: $' + k + '\\div' + g + '=' + num + '$ dan $180\\div' + g + '=' + den + '$.',
  'Hasilnya $' + okT + '$.'], hints: ['$180^\\circ=\\pi$.', 'Sederhanakan pecahannya.'], plot: tb(['Derajat', 'Radian'], [['30°', 'π/6'], ['45°', 'π/4'], ['60°', 'π/3'], ['90°', 'π/2'], ['180°', 'π']], 'Konversi'), check: () => Math.abs((k * Math.PI) / 180 - (num * Math.PI) / den) < 1e-12 });
    },
  };
  SD.topic({ id: 'sma10-trigon', cls: 10, title: 'Trigonometri dasar', blurb: 'Radian, perbandingan trigonometri, sudut istimewa dan berelasi, identitas, aturan sinus dan kosinus', prereq: true,
    gen: (r, lv) => TG[r.pick(lv === 1 ? ['radian', 'nilai', 'identitas'] : lv === 2 ? ['radian', 'nilai', 'identitas', 'sinus', 'kosinus'] : ['nilai', 'identitas', 'sinus', 'kosinus', 'radian'])](r, lv) });
  SD.materi('sma10-trigon', {
    intuisi: R`Trigonometri lahir dari **segitiga siku-siku**: $\sin=\frac{\text{depan}}{\text{miring}}$, $\cos=\frac{\text{samping}}{\text{miring}}$, $\tan=\frac{\text{depan}}{\text{samping}}$. Pada **lingkaran satuan**, titik $(\cos\theta,\sin\theta)$ memperluas definisi ke semua sudut dan menjelaskan tanda tiap kuadran. Karena titik itu di lingkaran: $\sin^2\theta+\cos^2\theta=1$. **Radian** mengukur sudut lewat panjang busur ($180^\circ=\pi$). Aturan sinus dan kosinus memperluas ke segitiga sembarang.`,
    konteks: R`Dipakai pada navigasi dan survei (menghitung tinggi gedung), gelombang bunyi/cahaya/listrik, grafik komputer, dan rotasi. **Prasyarat kalkulus**: turunan $\sin x=\cos x$ **hanya benar dalam radian**; limit $\frac{\sin x}{x}\to1$, integral trigonometri, deret Fourier, dan substitusi trigonometri bersumber dari bab ini.`,
    rumus: [
      [R`\sin\theta=\frac{y}{r},\quad \cos\theta=\frac{x}{r},\quad \tan\theta=\frac yx=\frac{\sin\theta}{\cos\theta}`, R`Titik $(x,y)$ pada sisi akhir sudut; $r=\sqrt{x^2+y^2}$; $\tan$ tak terdefinisi bila $x=0$.`],
      [R`\sin^2\theta+\cos^2\theta=1,\quad 1+\tan^2\theta=\sec^2\theta`, R`Berlaku untuk semua $\theta$ (pada domain yang terdefinisi).`],
      [R`\begin{array}{c|ccccc}\theta&0^\circ&30^\circ&45^\circ&60^\circ&90^\circ\\\hline\sin&0&\frac12&\frac{\sqrt2}2&\frac{\sqrt3}2&1\\\cos&1&\frac{\sqrt3}2&\frac{\sqrt2}2&\frac12&0\end{array}`, R`Sudut istimewa; $\tan=\frac{\sin}{\cos}$.`],
      [R`\sin(180^\circ-\theta)=\sin\theta,\ \cos(180^\circ-\theta)=-\cos\theta,\ \sin(-\theta)=-\sin\theta`, R`Sudut berelasi; tanda mengikuti kuadran (Semua–Sin–Tan–Cos).`],
      [R`\frac a{\sin A}=\frac b{\sin B}=\frac c{\sin C},\qquad c^2=a^2+b^2-2ab\cos C`, R`Aturan sinus dan kosinus; $a,b,c$ sisi di depan $A,B,C$.`],
      [R`\pi\ \text{rad}=180^\circ,\qquad s=r\theta\ (\theta\text{ dalam rad})`, R`Panjang busur dan konversi.`],
    ],
    contoh: [
      { judul: 'Nilai trigonometri dan identitas (pemanasan)', soal: R`Hitung $\sin120^\circ$, $\cos225^\circ$, dan jika $\sin\alpha=\frac35$ dengan $\alpha$ di kuadran II tentukan $\cos\alpha$ dan $\tan\alpha$.`,
        grafik: SD.fig(tb(['Kuadran', 'Positif'], [['I', 'semua'], ['II', 'sin'], ['III', 'tan'], ['IV', 'cos']], 'Aturan tanda'), R`Kuadran II: hanya sin positif.`),
        langkah: [
          [R`\sin120^\circ=\sin(180^\circ-60^\circ)=\sin60^\circ=\tfrac{\sqrt3}2`, 'Sudut acuan $60^\\circ$; di kuadran II sin positif.'],
          [R`\cos225^\circ=-\cos45^\circ=-\tfrac{\sqrt2}2`, 'Kuadran III: cos negatif.'],
          [R`\cos^2\alpha=1-\tfrac9{25}=\tfrac{16}{25}\Rightarrow\cos\alpha=-\tfrac45`, 'Kuadran II: cos negatif.'],
          [R`\tan\alpha=\frac{3/5}{-4/5}=-\tfrac34`, '$\\tan=\\frac{\\sin}{\\cos}$ (negatif di kuadran II).'],
        ], hasil: R`$\frac{\sqrt3}2$; $-\frac{\sqrt2}2$; $\cos\alpha=-\frac45$, $\tan\alpha=-\frac34$.`, cek: () => Math.abs(Math.sin((120 * Math.PI) / 180) - Math.sqrt(3) / 2) < 1e-12 && Math.abs(Math.cos((225 * Math.PI) / 180) + Math.SQRT2 / 2) < 1e-12 && Math.abs(0.36 + 0.64 - 1) < 1e-12 },
      { judul: 'Aturan sinus dan kosinus (jebakan ujian)', soal: R`Pada segitiga $ABC$: $AB=5$, $BC=8$, $\angle B=60^\circ$. Tentukan $AC$, lalu $\sin A$.`,
        grafik: SD.fig(tb(['Sisi', 'Panjang'], [['AB', 5], ['BC', 8], ['AC', 7]], 'Segitiga ABC'), R`$AC=7$ dari aturan kosinus.`),
        langkah: [
          [R`AC^2=5^2+8^2-2(5)(8)\cos60^\circ`, 'Aturan kosinus dengan sudut apit $B$.'],
          [R`=25+64-40=49`, '$2\\cdot5\\cdot8\\cdot\\frac12=40$.'],
          [R`AC=7`, 'Akar kuadrat.'],
          [R`\frac{BC}{\sin A}=\frac{AC}{\sin B}\Rightarrow\sin A=\frac{8\cdot\frac{\sqrt3}2}{7}=\frac{4\sqrt3}{7}`, 'Aturan sinus: sisi $BC$ di depan $A$.'],
        ], hasil: R`$AC=7$; $\sin A=\frac{4\sqrt3}{7}\approx0{,}99$.`, cek: () => 25 + 64 - 40 === 49 && Math.abs(8 * Math.sqrt(3) / 2 / 7 - 4 * Math.sqrt(3) / 7) < 1e-12 },
    ],
    jebakan: [
      [R`$\sin(A+B)=\sin A+\sin B$.`, R`Fungsi trigonometri tidak linear: $\sin(A+B)=\sin A\cos B+\cos A\sin B$.`],
      [R`Kalkulator dalam mode derajat saat soal memakai radian.`, R`Periksa mode (DEG/RAD) sebelum menghitung.`],
      [R`$\cos120^\circ=\frac12$.`, R`Kuadran II: cos negatif, $\cos120^\circ=-\frac12$.`],
      [R`$\sin^2\theta=\sin\theta^2$.`, R`$\sin^2\theta=(\sin\theta)^2$, berbeda dengan $\sin(\theta^2)$.`],
      [R`Aturan kosinus tanpa memperhatikan tanda $\cos C$ untuk $C>90^\circ$.`, R`Untuk sudut tumpul $\cos C<0$ sehingga suku $-2ab\cos C$ bernilai positif.`],
    ],
    pra: ['smp8-pythagoras', 'smp9-pangkat', 'smp9-transformasi'], lanjut: ['sma11-trigan', 'lim-trig', 'tur-trig'],
  });
})();

;
