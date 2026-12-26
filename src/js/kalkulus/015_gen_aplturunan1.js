/* gen_aplturunan1.js */
/* gen_aplturunan1.js: apl-ekstrem (nilai ekstrem) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, N = KC.num, G = KC.G, L = KC.L;
  const { X, S } = A, T = KC.T, { mul, add, pow, neg, sub, div } = A;
  const q = L.q, fmt = (x, d = 6) => KC.fmt(x, d), E = (a) => A.exp(a);

  const IN = 'Puncak bukit dan dasar lembah punya satu ciri: di sana jalan terasa mendatar, jadi kemiringan $f\'(x)=0$. Titik-titik itu disebut titik kritis. Tetapi mendatar saja belum cukup: yang menentukan puncak atau lembah adalah apakah kurva sebelum itu naik lalu turun (puncak) atau turun lalu naik (lembah), atau cekungnya ($f\'\'$).';

  // kubik dengan titik kritis bulat p<q: f' = k(x-p)(x-q)
  function mkCubic(r) {
    for (let t = 0; t < 200; t++) {
      const p = r.int(-3, 2), qq = p + r.int(1, 4), k = r.pick([6, -6, 6, -6, 3, -3]), c0 = r.int(-4, 6);
      if (qq > 3 || (Math.abs(k) === 3 && (p + qq) % 2 !== 0)) continue;
      const c = [c0, k * p * qq, -k * (p + qq) / 2, k / 3];
      const up = k > 0, xmax = up ? p : qq, xmin = up ? qq : p;
      return { c, p, qq, k, c0, xmax, xmin, vmax: L.pev(c, xmax), vmin: L.pev(c, xmin) };
    }
    throw new Error('kubik');
  }
  const fTex = (c) => 'f(x)=' + L.ptex(c);
  const facTex = (k, p, qq) => (k === 1 ? '' : k === -1 ? '-' : String(k)) + L.fac(p) + L.fac(qq);
  function verExt(fn, xs, vs, isMax, dom) {
    return () => {
      const d = N.diff(fn, xs), h = 0.02, here = fn(xs), ok0 = Math.abs(d) < 1e-5 && KC.close(here, vs, 1e-7, 1e-9);
      const ok1 = isMax ? fn(xs - h) < here && fn(xs + h) < here : fn(xs - h) > here && fn(xs + h) > here;
      return { ok: ok0 && ok1, detail: 'Mesin mengecek numerik: $f\'(' + fmt(xs, 5) + ')\\approx' + fmt(d, 4) + '$, $f(' + fmt(xs, 5) + ')=' + fmt(here, 7) + '$ dan nilai di kiri-kanannya ' + (isMax ? 'lebih kecil' : 'lebih besar') + (ok0 && ok1 ? ' ✓' : ' ✗') };
    };
  }

  const TT = {
    // tingkat 1: ekstrem lokal kubik (nilai atau letak)
    eks1(r) {
      const P = mkCubic(r), fx = G.poly(P.c), fn = L.fnum(P.c), mx = r.chance(0.5), askX = r.chance(0.3);
      const xs = mx ? P.xmax : P.xmin, vs = mx ? P.vmax : P.vmin, xo = mx ? P.xmin : P.xmax, vo = mx ? P.vmin : P.vmax, nm = mx ? 'maksimum' : 'minimum', no = mx ? 'minimum' : 'maksimum';
      const d2 = L.pder(L.pder(P.c)), d1 = L.pder(P.c);
      const e2 = (x) => L.pev(d2, x), mid = q(P.p + P.qq, 2);
      const mist = askX
        ? [[xo, 'Itu letak ekstrem satunya, yaitu titik ' + no + ' lokal. Periksa tanda $f\'\'$: $f\'\'(' + xs + ')=' + L.qt(e2(xs)) + '$ ' + (mx ? '(negatif: cekung ke bawah, puncak)' : '(positif: cekung ke atas, lembah)') + '.'], [vs, 'Itu nilai fungsi $f(' + xs + ')$, bukan letaknya. Soal meminta nilai $x$.'], [q(-xs), 'Tanda terbalik: titik kritis adalah akar dari $f\'(x)=0$, yaitu $x=' + xs + '$.'], [mid, 'Itu titik tengah kedua titik kritis. Titik ekstrem ada di akar $f\'(x)=0$, bukan di tengahnya.'], [P.c0, 'Itu $f(0)$ (titik potong sumbu-$y$), bukan letak ekstrem.']]
        : [[xs, 'Itu letak (nilai $x$) titik ' + nm + ', bukan nilai fungsinya. Nilai fungsi adalah $f(' + xs + ')$.'], [vo, 'Itu nilai ' + no + ' lokal (ekstrem satunya). Yang diminta ' + nm + ': periksa tanda $f\'\'$ di tiap titik kritis.'], [vs.neg(), 'Tanda terbalik. Hitung langsung $f(' + xs + ')$ tanpa mengubah tandanya.'], [P.c0, 'Itu $f(0)$, bukan nilai di titik kritis $x=' + xs + '$.'], [L.pev(P.c, mid), 'Itu nilai $f$ di titik tengah kedua titik kritis ($x=' + L.qt(mid) + '$), bukan di titik kritisnya.'], [vs.sub(vo), 'Itu selisih kedua nilai ekstrem, bukan nilai ' + nm + '.']];
      const stem = askX ? 'Fungsi $' + fTex(P.c) + '$ mencapai nilai ' + nm + ' lokal di $x=\\ldots$' : 'Tentukan nilai ' + nm + ' lokal fungsi $' + fTex(P.c) + '$.';
      return L.numSpec(r, {
        stem, ans: askX ? xs : vs,
        okWhy: askX ? 'Benar. $f\'\'(' + xs + ')=' + L.qt(e2(xs)) + '$ ' + (mx ? '(negatif)' : '(positif)') + ', jadi di $x=' + xs + '$ terjadi ' + nm + ' lokal.' : 'Benar. Titik ' + nm + ' ada di $x=' + xs + '$ dan nilainya $f(' + xs + ')=' + L.qt(vs) + '$.',
        mist, intuition: IN,
        steps: ['Cari titik kritis: $f\'(x)=' + L.ptex(d1) + '=' + facTex(P.k, P.p, P.qq) + '=0$, sehingga $x=' + P.p + '$ atau $x=' + P.qq + '$.', 'Uji turunan kedua: $f\'\'(x)=' + L.ptex(d2) + '$. $f\'\'(' + P.p + ')=' + L.qt(e2(P.p)) + '$ dan $f\'\'(' + P.qq + ')=' + L.qt(e2(P.qq)) + '$. Negatif berarti puncak (maksimum), positif berarti lembah (minimum).', 'Maksimum lokal di $x=' + P.xmax + '$ dengan nilai $' + L.qt(P.vmax) + '$; minimum lokal di $x=' + P.xmin + '$ dengan nilai $' + L.qt(P.vmin) + '$.', askX ? 'Yang diminta letak ' + nm + ': $x=' + xs + '$.' : 'Yang diminta nilai ' + nm + ': $' + L.qt(vs) + '$.'],
        hints: ['Titik ekstrem lokal terjadi di titik kritis, yaitu tempat $f\'(x)=0$.', 'Faktorkan $f\'(x)$ untuk mendapat dua titik kritis, lalu bedakan puncak dan lembah dengan $f\'\'$.', askX ? 'Soal meminta nilai $x$, bukan $f(x)$.' : 'Setelah menemukan letaknya, masukkan ke $f(x)$ untuk nilai fungsinya.'],
        verify: verExt(fn, xs, vs.v, mx),
        plot: { xmin: P.p - 1.6, xmax: P.qq + 1.6, curves: [{ f: fn, label: 'f(x)' }], points: [{ x: P.xmax, y: P.vmax.v, label: 'maks lokal' }, { x: P.xmin, y: P.vmin.v, label: 'min lokal' }] },
      });
    },

    // tingkat 2: ekstrem mutlak pada selang tertutup
    eks2(r) {
      const P = mkCubic(r), fn = L.fnum(P.c), mx = r.chance(0.5);
      const a = P.p - r.int(0, 2), b = P.qq + r.int(-1, 2);
      if (b - a < 2) throw new Error('selang sempit');
      const crit = [P.p, P.qq].filter((x) => x >= a && x <= b);
      const cand = crit.concat([a, b]).map((x) => ({ x, v: L.pev(P.c, x) }));
      const best = cand.reduce((u, w) => ((mx ? w.v.v > u.v.v : w.v.v < u.v.v) ? w : u));
      const worst = cand.reduce((u, w) => ((mx ? w.v.v < u.v.v : w.v.v > u.v.v) ? w : u));
      const ends = [a, b].map((x) => L.pev(P.c, x)), bestEnd = ends.reduce((u, w) => ((mx ? w.v > u.v : w.v < u.v) ? w : u));
      const inCrit = crit.map((x) => L.pev(P.c, x)), nm = mx ? 'maksimum' : 'minimum';
      const outCrit = [P.p, P.qq].filter((x) => x < a || x > b).map((x) => L.pev(P.c, x));
      const mist = [[bestEnd, 'Kamu hanya membandingkan nilai di ujung selang. Titik kritis di dalam selang ikut menjadi kandidat.'], [worst.v, 'Itu nilai ' + (mx ? 'minimum' : 'maksimum') + ' mutlak, kebalikan dari yang diminta.'], [best.x, 'Itu letak ' + nm + ' (nilai $x$), bukan nilai fungsinya.']];
      if (inCrit.length) mist.push([inCrit.reduce((u, w) => ((mx ? w.v > u.v : w.v < u.v) ? w : u)), 'Kamu hanya melihat titik kritis dan lupa memeriksa ujung selang $[' + a + ',' + b + ']$.']);
      outCrit.forEach((v) => mist.push([v, 'Titik kritis itu berada di luar selang $[' + a + ',' + b + ']$, sehingga tidak boleh dipakai.']));
      return L.numSpec(r, {
        stem: 'Tentukan nilai ' + nm + ' mutlak $' + fTex(P.c) + '$ pada selang $[' + a + ',' + b + ']$.', ans: best.v,
        okWhy: 'Benar. Dari semua kandidat (titik kritis di dalam selang dan kedua ujung), nilai ' + nm + ' adalah $' + L.qt(best.v) + '$ di $x=' + best.x + '$.', mist,
        intuition: 'Pada selang tertutup, titik tertinggi atau terendah kurva bisa ada di puncak/lembah di dalam selang, atau di salah satu ujung. Jadi kumpulkan semua kandidat: titik kritis yang berada di dalam selang dan kedua ujung, hitung nilai fungsinya, lalu ambil yang terbesar (atau terkecil).',
        steps: ['Titik kritis: $f\'(x)=' + facTex(P.k, P.p, P.qq) + '=0$ memberi $x=' + P.p + '$ dan $x=' + P.qq + '$. Yang berada di $[' + a + ',' + b + ']$: ' + (crit.length ? crit.map((x) => '$' + x + '$').join(' dan ') : 'tidak ada') + '.', 'Kandidat dan nilainya: ' + cand.map((c) => '$f(' + c.x + ')=' + L.qt(c.v) + '$').join(', ') + '.', 'Nilai ' + nm + ' mutlak $=' + L.qt(best.v) + '$ (di $x=' + best.x + '$).'],
        hints: ['Cari titik kritis dari $f\'(x)=0$ dan periksa mana yang berada di dalam selang.', 'Hitung $f$ di setiap titik kritis di dalam selang DAN di kedua ujung.', 'Bandingkan semua nilai itu.'],
        verify: () => { const sc = N.scan ? null : null; let m = mx ? -Infinity : Infinity; for (let i = 0; i <= 4000; i++) { const x = a + (b - a) * i / 4000, y = fn(x); m = mx ? Math.max(m, y) : Math.min(m, y); } const ok = Math.abs(m - best.v.v) < 1e-4 * (1 + Math.abs(m)); return { ok, detail: 'Mesin memindai 4000 titik pada $[' + a + ',' + b + ']$: ' + nm + ' $\\approx' + fmt(m, 5) + '$ dibandingkan ' + fmt(best.v.v, 5) + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin: a - 0.5, xmax: b + 0.5, curves: [{ f: fn, label: 'f(x)' }], points: cand.map((c) => ({ x: c.x, y: c.v.v })), vlines: [{ x: a }, { x: b }] },
      });
    },

    // tingkat 3a: banyak ekstrem lokal bila ada akar ganda f'
    eks3count(r) {
      const p = r.int(-2, 1), qq = p + r.int(1, 3), k = r.pick([12, -12]), dbl = r.chance(0.5) ? p : qq, sgl = dbl === p ? qq : p;
      // f' = k (x-dbl)^2 (x-sgl); f = antiturunan
      const s = k / 12, c = [0, -12 * dbl * dbl * sgl * s, 6 * (dbl * dbl + 2 * dbl * sgl) * s, -4 * (2 * dbl + sgl) * s, 3 * s];
      const fn = L.fnum(c), d1 = L.pder(c);
      const fac = (k < 0 ? '-12' : '12') + L.fac(dbl) + '^{2}' + L.fac(sgl);
      return L.numSpec(r, {
        stem: 'Diketahui $f\'(x)=' + (k < 0 ? '-12' : '12') + L.fac(dbl) + '^{2}' + L.fac(sgl) + '$. Berapa banyak titik ekstrem lokal $f$?', ans: 1,
        okWhy: 'Benar. Hanya di $x=' + sgl + '$ tanda $f\'$ berganti (akar tunggal). Di $x=' + dbl + '$ faktor kuadrat membuat $f\'$ tidak berganti tanda, jadi $f$ hanya mendatar sesaat, bukan puncak atau lembah.',
        mist: [[2, 'Kamu menghitung semua titik kritis ($x=' + dbl + '$ dan $x=' + sgl + '$). Titik kritis belum tentu ekstrem: $f\'$ harus berganti tanda.'], [0, 'Di $x=' + sgl + '$ tanda $f\'$ berganti (akar tunggal), jadi ada satu ekstrem.'], [3, 'Hanya ada dua titik kritis, jadi tidak mungkin ada tiga ekstrem.'], [4, 'Derajat $f\'$ hanya 3, sehingga ekstrem paling banyak 3.']],
        intuition: IN + ' Contoh klasik: $y=x^3$ punya $y\'=0$ di $x=0$, tetapi kurvanya tetap naik, tidak ada puncak atau lembah. Yang menentukan adalah apakah tanda $f\'$ berganti.',
        steps: ['Titik kritis: $f\'(x)=0$ di $x=' + dbl + '$ (akar ganda) dan $x=' + sgl + '$ (akar tunggal).', 'Di $x=' + dbl + '$: faktor $' + L.fac(dbl) + '^{2}\\ge0$ tidak pernah berganti tanda, sehingga tanda $f\'$ sama di kiri dan kanan: bukan ekstrem.', 'Di $x=' + sgl + '$: faktor $' + L.fac(sgl) + '$ berganti tanda, jadi ada ekstrem. Banyaknya: $1$.'],
        hints: ['Cari semua $x$ dengan $f\'(x)=0$.', 'Periksa apakah tanda $f\'$ berganti di tiap titik itu.', 'Faktor berpangkat genap tidak mengganti tanda.'],
        verify: () => { let cnt = 0; const roots = [dbl, sgl]; for (const x of roots) { const l = N.diff(fn, x - 0.1), rr = N.diff(fn, x + 0.1); if (l * rr < 0) cnt++; } return { ok: cnt === 1, detail: 'Mesin memeriksa tanda $f\'$ di kiri dan kanan tiap titik kritis secara numerik: ' + cnt + ' perubahan tanda ' + (cnt === 1 ? '✓' : '✗') }; },
        plot: { xmin: Math.min(dbl, sgl) - 1.2, xmax: Math.max(dbl, sgl) + 1.2, curves: [{ f: fn, label: 'f(x)' }] },
      });
    },

    // tingkat 3b: jenis titik kritis f(x)=s(x-h)^n + c
    eks3type(r) {
      const n = r.pick([3, 4, 5, 6]), s = r.pick([1, -1, 2, -2]), h = r.int(-2, 2), c0 = r.int(-3, 4), even = n % 2 === 0;
      const kind = even ? (s > 0 ? 'min' : 'max') : 'none';
      const base = h === 0 ? pow(X, n) : pow(add(X, -h), n);
      const fx = add(mul(s, base), c0), fn = (x) => s * Math.pow(x - h, n) + c0;
      const lab = { min: 'Minimum lokal', max: 'Maksimum lokal', none: 'Bukan ekstrem (kurva hanya mendatar sesaat)' };
      const acc = { min: ['minimum', 'minimum lokal', 'min'], max: ['maksimum', 'maksimum lokal', 'maks', 'max'], none: ['bukan ekstrem', 'bukan', 'tidak ada', 'bukan ekstrem lokal'] };
      const why = {
        ok: even ? 'Benar. $f\'$ berganti tanda di $x=' + h + '$ dari ' + (s > 0 ? 'negatif ke positif' : 'positif ke negatif') + ', jadi ' + (s > 0 ? 'lembah' : 'puncak') + '.' : 'Benar. Pangkat ganjil $(' + n + ')$: $f\'$ tidak berganti tanda di $x=' + h + '$, kurva terus ' + (s > 0 ? 'naik' : 'turun') + ' dan hanya mendatar sesaat.',
      };
      const bad = [];
      if (kind !== 'min') bad.push({ tex: '\\text{' + lab.min + '}', why: even ? 'Koefisien utama negatif membuat kurva turun di kedua sisi, jadi itu puncak, bukan lembah.' : 'Karena $f\'(' + h + ')=0$ kamu mengira lembah. Titik kritis tidak otomatis ekstrem: $f\'$ tidak berganti tanda.' });
      if (kind !== 'max') bad.push({ tex: '\\text{' + lab.max + '}', why: even ? 'Koefisien utama positif membuat kurva naik di kedua sisi, jadi itu lembah, bukan puncak.' : 'Karena $f\'(' + h + ')=0$ kamu mengira puncak. Titik kritis tidak otomatis ekstrem: $f\'$ tidak berganti tanda.' });
      if (kind !== 'none') bad.push({ tex: '\\text{Bukan ekstrem (kurva hanya mendatar sesaat)}', why: 'Kamu memakai uji turunan kedua: $f\'\'(' + h + ')=0$ lalu menyimpulkan bukan ekstrem. Padahal uji itu tidak konklusif saat $f\'\'=0$; cek tanda $f\'$ di kiri dan kanan: ia berganti tanda.' });
      bad.push({ tex: '\\text{Tidak dapat ditentukan}', why: 'Uji turunan kedua memang gagal ($f\'\'(' + h + ')=0$), tetapi uji turunan pertama (tanda $f\'$ di kiri-kanan) tetap bisa memutuskan.' });
      bad.push({ tex: '\\text{Titik belok dengan garis singgung miring}', why: 'Di $x=' + h + '$ garis singgungnya mendatar ($f\'=0$), bukan miring.' });
      const d2 = n * (n - 1) * s;
      return L.mcSpec(r, {
        stem: 'Untuk $f(x)=' + T(fx) + '$, titik kritis $x=' + h + '$ merupakan...', ok: { tex: '\\text{' + lab[kind] + '}', why: why.ok }, bad,
        typed: { kind: 'text', accept: acc[kind] },
        intuition: IN + ' Bila $f\'\'=0$ di titik kritis, uji turunan kedua tidak bisa memutuskan. Kembalilah ke uji turunan pertama: lihat tanda $f\'$ sebelum dan sesudah titik itu.',
        steps: ['$f\'(x)=' + T(S(A.D(fx, 'x'))) + '$, nol di $x=' + h + '$.', 'Uji turunan kedua: $f\'\'(' + h + ')=0$, jadi tidak konklusif.', 'Uji turunan pertama: pangkat $' + n + '$ ' + (even ? 'genap, jadi $f\'$ berpangkat ganjil $' + (n - 1) + '$ dan berganti tanda di $x=' + h + '$' : 'ganjil, jadi $f\'$ berpangkat genap $' + (n - 1) + '$ dan tidak berganti tanda di $x=' + h + '$') + '.', 'Kesimpulan: ' + lab[kind].toLowerCase() + '.'],
        hints: ['Hitung $f\'$ dan $f\'\'$ di $x=' + h + '$.', 'Jika $f\'\'=0$, uji turunan kedua tidak menjawab; periksa tanda $f\'$ di kiri dan kanan.', 'Perhatikan pangkat $' + n + '$: genap atau ganjil?'],
        verify: () => { const l = N.diff(fn, h - 0.1), rr = N.diff(fn, h + 0.1), got = l * rr > 0 ? 'none' : l < 0 ? 'min' : 'max'; return { ok: got === kind, detail: 'Mesin memeriksa tanda $f\'$ di kiri ($' + fmt(l, 4) + '$) dan kanan ($' + fmt(rr, 4) + '$) titik kritis ' + (got === kind ? '✓' : '✗') }; },
        plot: { xmin: h - 1.5, xmax: h + 1.5, curves: [{ f: fn, label: 'f(x)' }], vlines: [{ x: h }] },
      });
    },

    // tingkat 3c: fungsi eksponen/logaritma/rasional
    eks3tr(r) {
      const e1 = A.exp(q(-1)), items = [
        { f: mul(X, E(neg(X))), s: 'xe^{-x}', xs: 1, vs: e1, mx: true, dom: [-1, 4], d: [[0, 'Itu akar $f$ ($f(0)=0$), bukan nilai di titik kritis.'], [mul(2, E(q(-2))), 'Itu $f(2)$, titik belok. Titik kritis berasal dari $f\'(x)=(1-x)e^{-x}=0$, yaitu $x=1$.']] },
        { f: mul(X, E(X)), s: 'xe^{x}', xs: -1, vs: neg(e1), mx: false, dom: [-4, 1], d: [[0, 'Itu $f(0)$, bukan nilai di titik kritis. $f\'(x)=(x+1)e^{x}=0$ di $x=-1$.'], [E(1), 'Itu $f(1)$, bukan titik kritis.']] },
        { f: mul(X, A.ln(X)), s: 'x\\ln x', xs: A.exp(q(-1)), vs: neg(e1), mx: false, dom: [0.05, 2], d: [[0, 'Itu $f(1)$, bukan nilai di titik kritis $x=\\frac1e$.'], [neg(1), 'Itu $-1$ dari $\\ln\\frac{1}{e}$ saja, tanpa faktor $x=\\frac1e$.']] },
        { f: div(X, add(pow(X, 2), 1)), s: '\\frac{x}{x^{2}+1}', xs: 1, vs: q(1, 2), mx: true, dom: [-4, 4], d: [[1, 'Itu letak maksimum ($x=1$), bukan nilainya.'], [0, 'Itu $f(0)=0$ (akar $f$), bukan nilai di titik kritis.']] },
        { f: div(A.ln(X), X), s: '\\frac{\\ln x}{x}', xs: A.E, vs: e1, mx: true, dom: [0.3, 8], d: [[A.E, 'Itu letak maksimum ($x=e$), bukan nilainya.'], [0, 'Itu akar $f$ ($f(1)=0$), bukan nilai di titik kritis.']] },
        { f: add(X, div(1, X)), s: 'x+\\frac{1}{x}', xs: 1, vs: 2, mx: false, dom: [0.2, 4], d: [[1, 'Itu letak minimum ($x=1$), bukan nilainya.'], [q(5, 2), 'Itu $f(2)=2+\\frac12$, bukan nilai di titik kritis.']] },
        { f: sub(X, A.ln(X)), s: 'x-\\ln x', xs: 1, vs: 1, mx: false, dom: [0.2, 4], d: [[0, 'Itu $\\ln 1$ saja; $f(1)=1-\\ln 1=1$.'], [sub(A.E, 1), 'Itu $f(e)=e-1$, bukan nilai di titik kritis.']] },
        { f: sub(E(X), mul(2, X)), s: 'e^{x}-2x', xs: A.ln(2), vs: sub(2, mul(2, A.ln(2))), mx: false, dom: [-1, 3], d: [[1, 'Itu $f(0)=1$, bukan nilai di titik kritis $x=\\ln 2$.'], [sub(2, A.ln(2)), 'Lupa faktor $2$ pada $-2x$: $f(\\ln 2)=2-2\\ln 2$.']] },
      ];
      const it = r.pick(items), fn = A.compile(it.f, ['x']), nm = it.mx ? 'maksimum' : 'minimum', askX = r.chance(0.35), xv = A.constVal(C0(it.xs)), vv = A.constVal(C0(it.vs));
      const mist = askX ? [[it.vs, 'Itu nilai fungsi, bukan letaknya.'], [neg(it.xs), 'Tanda terbalik: titik kritis adalah penyelesaian $f\'(x)=0$.'], [0, 'Itu bukan titik kritis: $f\'(0)\\ne0$ atau $f$ tak terdefinisi di sana.'], [add(it.xs, 1), 'Bergeser satu satuan dari titik kritis; selesaikan $f\'(x)=0$ dengan teliti.']] : it.d.concat([[it.xs, 'Itu letak ' + nm + ' (nilai $x$), bukan nilai fungsinya.'], [neg(it.vs), 'Tanda terbalik. Masukkan titik kritis ke $f(x)$ tanpa mengubah tandanya.']]);
      return L.numSpec(r, {
        stem: askX ? 'Fungsi $f(x)=' + it.s + '$ ' + (it.dom[0] > 0 ? '(untuk $x>0$) ' : '') + 'mencapai nilai ' + nm + ' lokal di $x=\\ldots$' : 'Tentukan nilai ' + nm + ' lokal $f(x)=' + it.s + '$' + (it.dom[0] > 0 ? ' untuk $x>0$.' : '.'), ans: askX ? it.xs : it.vs,
        okWhy: 'Benar. Titik kritis $x=' + T(G.tidy(C0(it.xs))) + '$ memberi ' + nm + ' lokal dengan nilai $' + T(G.tidy(C0(it.vs))) + '$.', mist,
        intuition: IN + ' Untuk fungsi yang bukan polinom, caranya sama: turunkan dengan aturan hasil kali/bagi/rantai, samakan dengan nol, lalu uji jenisnya.',
        steps: ['Turunkan: $f\'(x)=' + T(G.tidy(A.D(it.f, 'x'))) + '$.', 'Titik kritis: $f\'(x)=0$ memberi $x=' + T(G.tidy(C0(it.xs))) + '$.', 'Uji tanda $f\'$ di kiri dan kanan: ' + (it.mx ? 'positif lalu negatif (puncak)' : 'negatif lalu positif (lembah)') + '.', 'Nilainya: $f(' + T(G.tidy(C0(it.xs))) + ')=' + T(G.tidy(C0(it.vs))) + '$.'],
        hints: ['Turunkan $f$ dan samakan dengan nol.', 'Periksa tanda $f\'$ di kiri-kanan titik kritis untuk tahu puncak atau lembah.', askX ? 'Soal meminta letak $x$.' : 'Masukkan titik kritis ke $f(x)$.'],
        verify: verExt(fn, xv, vv, it.mx),
        plot: { xmin: it.dom[0], xmax: it.dom[1], curves: [{ f: fn, label: 'f(x)' }], points: [{ x: xv, y: vv }] },
      });
    },
  };
  function C0(z) { return A.C(z); }

  KC.register({
    id: 'apl-ekstrem', group: 'aplturunan', title: 'Nilai ekstrem', blurb: 'Puncak dan lembah kurva: titik kritis, uji turunan, dan ekstrem pada selang tertutup.',
    materi: {
      ringkas: 'Nilai ekstrem lokal terjadi di titik kritis, yaitu tempat $f\'(x)=0$ (atau $f\'$ tak ada). Untuk membedakan puncak dan lembah pakai uji turunan pertama (tanda $f\'$ berganti dari + ke − berarti maksimum) atau uji turunan kedua ($f\'\'<0$ maksimum, $f\'\'>0$ minimum). Pada selang tertutup $[a,b]$, ekstrem mutlak dicari dengan membandingkan nilai di titik kritis dalam selang dan kedua ujung.',
      rumus: ['Titik kritis: $f\'(c)=0$ atau $f\'(c)$ tak ada', 'Uji turunan kedua: $f\'(c)=0,\\ f\'\'(c)>0\\Rightarrow$ minimum lokal; $f\'\'(c)<0\\Rightarrow$ maksimum lokal', 'Uji turunan pertama: $f\'$ berganti $+\\to-$ maksimum, $-\\to+$ minimum, tidak berganti: bukan ekstrem', 'Ekstrem mutlak pada $[a,b]$: bandingkan $f(a)$, $f(b)$, dan $f$ di titik kritis dalam selang'],
      salah: ['Menganggap setiap titik kritis adalah ekstrem (contoh $x^3$ di $0$)', 'Menjawab letak $x$ padahal diminta nilai $f(x)$ (atau sebaliknya)', 'Lupa memeriksa ujung selang pada ekstrem mutlak', 'Memakai titik kritis di luar selang', 'Menyimpulkan bukan ekstrem hanya karena $f\'\'=0$'],
    },
    gen(r, level) {
      const pk = (n) => TT[r.pick(n)](r);
      if (level === 1) return pk(['eks1']);
      if (level === 2) return pk(['eks2', 'eks2', 'eks1']);
      return pk(['eks3count', 'eks3type', 'eks3type', 'eks3tr', 'eks3tr']);
    },
  });
})();

;
