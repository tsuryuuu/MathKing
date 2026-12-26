/* gen_aplturunan2.js */
/* gen_aplturunan2.js: apl-monoton (naik/turun), apl-belok (kecekungan dan titik belok) */
(function () {
  const KC = globalThis.KC, A = KC.A, N = KC.num, G = KC.G, L = KC.L;
  const { X } = A, T = KC.T, { mul, add, pow, neg, sub, div } = A;
  const q = L.q, fmt = (x, d = 6) => KC.fmt(x, d), E = (a) => A.exp(a), INF = Infinity;
  const nv = (z) => (typeof z === 'number' ? z : A.constVal(A.C(z)));
  const inParts = (x, parts) => parts.some(([lo, hi]) => x > nv(lo) && x < nv(hi));
  const tex = (z) => (z === INF ? '\\infty' : z === -INF ? '-\\infty' : T(G.tidy(A.C(z))));
  const iv = (parts) => L.ivTex(parts);
  const HINT = ' (Jika mengisi: tulis titik-titik batasnya dari kecil ke besar, dipisah koma.)';

  function mkCubic(r) {
    for (let t = 0; t < 200; t++) {
      const p = r.int(-3, 2), qq = p + r.int(1, 4), k = r.pick([6, -6, 6, -6, 3, -3]), c0 = r.int(-4, 6);
      if (qq > 3 || (Math.abs(k) === 3 && (p + qq) % 2 !== 0)) continue;
      return { c: [c0, k * p * qq, -k * (p + qq) / 2, k / 3], p, qq, k };
    }
    throw new Error('kubik');
  }
  // verifikasi tanda f' (dir=+1 naik) pada daftar bagian
  function verSign(fn, up, lo, hi, bounds) {
    return () => {
      let bad = 0, n = 0;
      for (let i = 1; i < 400; i++) {
        const x = lo + (hi - lo) * i / 400; if (bounds.some((b) => Math.abs(x - b) < 0.02)) continue;
        const d = N.diff(fn, x); if (!Number.isFinite(d)) continue; n++;
        if ((d > 0) !== inParts(x, up)) bad++;
      }
      return { ok: bad === 0 && n > 100, detail: 'Mesin memindai tanda $f\'$ numerik di ' + n + ' titik: ' + bad + ' tidak cocok dengan selang naik yang dihitung ' + (bad === 0 ? '✓' : '✗') };
    };
  }
  const IN_M = 'Bayangkan berjalan di sepanjang kurva dari kiri ke kanan. Kalau jalannya menanjak berarti fungsi naik, dan kemiringannya positif: $f\'(x)>0$. Kalau menurun, $f\'(x)<0$. Tanda $f\'$ hanya bisa berganti di titik tempat $f\'=0$ (atau $f\'$ tak ada), jadi cukup menguji satu titik di tiap selang di antara titik-titik itu.';

  const TM = {
    mon1(r) {
      const P = mkCubic(r), fn = L.fnum(P.c), askUp = r.chance(0.5), kp = P.k > 0, fd = L.pder(P.c);
      const mid = [[P.p, P.qq]], out = [[-INF, P.p], [P.qq, INF]];
      const up = kp ? out : mid, dn = kp ? mid : out, want = askUp ? up : dn, other = askUp ? dn : up;
      const fp = L.pev(P.c, P.p), fq = L.pev(P.c, P.qq);
      const bad = [
        { tex: iv(other), why: 'Itu selang tempat $f$ ' + (askUp ? 'turun' : 'naik') + '. Uji satu titik di dalamnya: tanda $f\'$ ' + (askUp ? 'negatif' : 'positif') + '.' },
        { tex: iv([[-INF, P.p]]), why: 'Itu hanya satu bagian. Tanda $f\'$ berganti di kedua titik kritis ($' + P.p + '$ dan $' + P.qq + '$), jadi ada bagian lain yang ikut.' },
        { tex: iv([[P.qq, INF]]), why: 'Itu hanya satu bagian. Tanda $f\'$ berganti di kedua titik kritis, jadi ada bagian lain yang ikut.' },
        { tex: iv([[-P.qq, -P.p]]), why: 'Tanda batas terbalik: titik kritis adalah akar $f\'(x)=0$, yaitu $' + P.p + '$ dan $' + P.qq + '$.' },
        { tex: iv([[fp, fq].sort((a, b) => a.v - b.v)]), why: 'Itu nilai fungsi di titik kritis, $f(' + P.p + ')$ dan $f(' + P.qq + ')$, bukan letak titik kritisnya. Batas selang adalah nilai $x$.' },
      ];
      return L.mcSpec(r, {
        stem: 'Fungsi $f(x)=' + L.ptex(P.c) + '$ ' + (askUp ? 'naik' : 'turun') + ' pada selang...' + HINT, ok: { tex: iv(want), why: 'Benar. $f\'(x)=' + L.ptex(fd) + '$ memiliki akar $' + P.p + '$ dan $' + P.qq + '$; tanda $f\'$ ' + (askUp ? 'positif' : 'negatif') + ' pada $' + iv(want) + '$.' }, bad,
        typed: { kind: 'tuple', values: [P.p, P.qq] }, intuition: IN_M,
        steps: ['Turunkan: $f\'(x)=' + L.ptex(fd) + '=' + (P.k === 1 ? '' : P.k === -1 ? '-' : P.k) + L.fac(P.p) + L.fac(P.qq) + '$. Akarnya $x=' + P.p + '$ dan $x=' + P.qq + '$.', 'Titik itu membagi garis bilangan menjadi tiga selang. Uji satu titik di tiap selang, misalnya $x=' + (P.p - 1) + '$, $x=' + L.qt(q(P.p + P.qq, 2)) + '$, $x=' + (P.qq + 1) + '$.', 'Tanda $f\'$: ' + (kp ? '$+,\\ -,\\ +$' : '$-,\\ +,\\ -$') + '. Jadi $f$ ' + (askUp ? 'naik' : 'turun') + ' pada $' + iv(want) + '$.'],
        hints: ['Selidiki tanda $f\'(x)$, bukan $f(x)$.', 'Cari akar $f\'(x)=0$ untuk membagi garis bilangan.', 'Uji satu titik di tiap selang; koefisien utama ' + (kp ? 'positif' : 'negatif') + ' membuat pola tanda ' + (kp ? '$+,-,+$' : '$-,+,-$') + '.'],
        verify: verSign(fn, up, P.p - 3, P.qq + 3, [P.p, P.qq]), plot: { xmin: P.p - 2, xmax: P.qq + 2, curves: [{ f: fn, label: 'f(x)' }], vlines: [{ x: P.p }, { x: P.qq }] },
      });
    },

    // x^2/(x-a): titik tak terdefinisi di dalam selang turun
    mon2(r) {
      const a = r.pick([1, 2, -1, -2]), askUp = r.chance(0.4), f0 = 0, f2 = 2 * a;
      const lo = Math.min(f0, f2), hi = Math.max(f0, f2), fx = div(pow(X, 2), add(X, -a)), fn = A.compile(fx, ['x']);
      const dn = [[lo, a], [a, hi]].sort((u, w) => u[0] - w[0]), up = [[-INF, lo], [hi, INF]], want = askUp ? up : dn;
      const fd = '\\frac{x' + L.fac(2 * a) + '}{' + L.fac(a) + '^{2}}';
      const bad = [
        { tex: iv([[lo, hi]]), why: askUp ? 'Itu selang turun yang digabung melewati $x=' + a + '$: selain kebalikan dari yang diminta, $f$ tak terdefinisi di sana sehingga selang tidak boleh melewatinya.' : 'Kamu melewatkan $x=' + a + '$: di sana $f$ tidak terdefinisi, jadi selang tidak boleh melewatinya. Selang turun terpecah dua di titik itu.' },
        { tex: iv(askUp ? dn : up), why: 'Itu selang tempat $f$ ' + (askUp ? 'turun' : 'naik') + ', kebalikan yang diminta.' },
        { tex: iv([[lo, a]]), why: askUp ? 'Itu sebagian dari selang turun, kebalikan dari yang diminta.' : 'Itu hanya sebagian. Di seberang $x=' + a + '$ tanda $f\'$ sama, jadi bagian itu juga termasuk jawaban.' },
        { tex: iv([[-INF, lo]]), why: askUp ? 'Itu hanya satu bagian dari selang naik; ujung luar yang satunya ikut.' : 'Itu sebagian selang naik, kebalikan dari yang diminta.' },
        { tex: iv([[-INF, a], [a, INF]]), why: 'Itu seluruh daerah asal. $f\'(x)=' + fd + '$ berganti tanda di $0$ dan $' + 2 * a + '$.' },
      ].map((z) => z);
      return L.mcSpec(r, {
        stem: 'Fungsi $f(x)=\\frac{x^{2}}{x' + (a > 0 ? '-' + a : '+' + -a) + '}$ ' + (askUp ? 'naik' : 'turun') + ' pada selang...', ok: { tex: iv(want), why: 'Benar. $f\'(x)=' + fd + '$ bernilai nol di $0$ dan $' + 2 * a + '$, dan $f$ tak terdefinisi di $' + a + '$. Tanda $f\'$ ' + (askUp ? 'positif' : 'negatif') + ' pada $' + iv(want) + '$.' }, bad, typed: null,
        intuition: IN_M + ' Titik yang tidak termasuk daerah asal (penyebut nol) juga memutus selang, walaupun $f\'$ tidak nol di sana.',
        steps: ['Aturan hasil bagi: $f\'(x)=\\frac{2x(x' + (a > 0 ? '-' + a : '+' + -a) + ')-x^{2}}{(x' + (a > 0 ? '-' + a : '+' + -a) + ')^{2}}=' + fd + '$.', 'Titik pemisah: $x=0$ dan $x=' + 2 * a + '$ (akar $f\'$) serta $x=' + a + '$ (penyebut nol, $f$ tak ada).', 'Penyebut $' + L.fac(a) + '^{2}$ selalu positif, jadi tanda $f\'$ ditentukan pembilang $x' + L.fac(2 * a) + '$: positif di luar $[' + lo + ',' + hi + ']$, negatif di dalamnya (kecuali $x=' + a + '$).', 'Jadi $f$ ' + (askUp ? 'naik' : 'turun') + ' pada $' + iv(want) + '$.'],
        hints: ['Turunkan dengan aturan hasil bagi.', 'Titik pemisah selang: akar $f\'$ dan titik yang membuat penyebut nol.', 'Penyebut kuadrat selalu positif.'],
        verify: verSign(fn, up, lo - 3, hi + 3, [0, a, 2 * a]), plot: { xmin: lo - 2.5, xmax: hi + 2.5, ymin: -12, ymax: 12, curves: [{ f: fn, label: 'f(x)' }], vlines: [{ x: a, label: 'x=' + a }] },
      });
    },

    mon3(r) {
      const e = A.exp(q(-1)), items = [
        { s: 'xe^{-x}', f: mul(X, E(neg(X))), up: [[-INF, 1]], dn: [[1, INF]], b: [1], dom: [-3, 5], why: '$f\'(x)=(1-x)e^{-x}$; $e^{-x}>0$ jadi tanda ditentukan $(1-x)$.' },
        { s: 'x^{2}e^{-x}', f: mul(pow(X, 2), E(neg(X))), up: [[0, 2]], dn: [[-INF, 0], [2, INF]], b: [0, 2], dom: [-3, 6], why: '$f\'(x)=x(2-x)e^{-x}$; tanda ditentukan $x(2-x)$.' },
        { s: '\\frac{x}{x^{2}+1}', f: div(X, add(pow(X, 2), 1)), up: [[-1, 1]], dn: [[-INF, -1], [1, INF]], b: [-1, 1], dom: [-5, 5], why: '$f\'(x)=\\frac{1-x^{2}}{(x^{2}+1)^{2}}$; penyebut selalu positif.' },
        { s: 'x\\ln x\\ (x>0)', f: mul(X, A.ln(X)), up: [[e, INF]], dn: [[0, e]], b: [e], dom: [0.05, 3], pos: true, why: '$f\'(x)=\\ln x+1$, nol di $x=e^{-1}$; daerah asal hanya $x>0$.' },
        { s: '\\frac{\\ln x}{x}\\ (x>0)', f: div(A.ln(X), X), up: [[0, A.E]], dn: [[A.E, INF]], b: [A.E], dom: [0.1, 9], pos: true, why: '$f\'(x)=\\frac{1-\\ln x}{x^{2}}$, nol di $x=e$; daerah asal $x>0$.' },
      ];
      const it = r.pick(items), askUp = r.chance(0.5), want = askUp ? it.up : it.dn, other = askUp ? it.dn : it.up, fn = A.compile(it.f, ['x']);
      const b0 = it.b.map(nv), bad = [{ tex: iv(other), why: 'Itu selang tempat $f$ ' + (askUp ? 'turun' : 'naik') + ', kebalikan yang diminta.' }];
      if (it.pos) bad.push({ tex: iv(want.map(([lo, hi]) => [lo === 0 ? -INF : lo, hi])), why: 'Daerah asal $f$ hanya $x>0$ (ada $\\ln x$), jadi selang tidak boleh meluas ke $x\\le0$.' });
      if (!it.pos) bad.push({ tex: iv([[-INF, it.b[0]]]), why: 'Itu hanya selang paling kiri, sampai titik kritis pertama. Tanda $f\'$ juga perlu diperiksa di selang-selang sesudahnya.' });
      bad.push({ tex: iv([[it.b[it.b.length - 1], INF]]), why: 'Itu hanya selang paling kanan, mulai dari titik kritis terakhir. Tanda $f\'$ juga perlu diperiksa di selang-selang sebelumnya.' });
      bad.push({ tex: it.pos ? iv([[0, INF]]) : iv([[-INF, INF]]), why: 'Fungsi ini tidak monoton di seluruh daerah asalnya: $f\'$ berganti tanda di titik kritis.' });
      const badF = bad;
      return L.mcSpec(r, {
        stem: 'Fungsi $f(x)=' + it.s + '$ ' + (askUp ? 'naik' : 'turun') + ' pada selang...' + HINT, ok: { tex: iv(want), why: 'Benar. ' + it.why + ' Tanda $f\'$ ' + (askUp ? 'positif' : 'negatif') + ' pada $' + iv(want) + '$.' }, bad: badF,
        typed: { kind: 'tuple', values: b0 }, intuition: IN_M,
        steps: ['Turunan memberi tahu arah grafik: $f\'>0$ berarti naik, $f\'<0$ berarti turun.', 'Turunkan: ' + it.why, 'Titik batas selang (tempat $f\'$ bisa berganti tanda): ' + b0.map((z, i) => '$' + T(G.tidy(A.C(it.b[i]))) + '$').join(' dan ') + '.', 'Titik itu membagi garis bilangan menjadi beberapa selang.', 'Ambil satu angka di tiap selang dan cek tanda $f\'$ di sana.', 'Hasil uji tanda: $f$ ' + (askUp ? 'naik' : 'turun') + ' pada $' + iv(want) + '$.'],
        hints: ['Turunkan $f$ dan cari titik tempat $f\'=0$.', 'Perhatikan daerah asal $f$.', 'Uji satu titik di tiap selang.'],
        verify: verSign(fn, it.up, it.dom[0], it.dom[1], b0), plot: { xmin: it.dom[0], xmax: it.dom[1], curves: [{ f: fn, label: 'f(x)' }], vlines: b0.map((x) => ({ x })) },
      });
    },
  };

  KC.register({
    id: 'apl-monoton', group: 'aplturunan', title: 'Fungsi naik dan turun', blurb: 'Baca arah kurva dari tanda turunan pertama.',
    materi: {
      ringkas: 'Fungsi naik di selang tempat $f\'(x)>0$ dan turun di selang tempat $f\'(x)<0$. Tanda $f\'$ hanya dapat berganti di titik kritis (akar $f\'$) atau di titik yang tidak termasuk daerah asal, jadi cukup menguji satu titik di tiap selang di antaranya.',
      rumus: ['$f\'(x)>0$ pada selang $\\Rightarrow$ $f$ naik di selang itu', '$f\'(x)<0$ pada selang $\\Rightarrow$ $f$ turun di selang itu', 'Titik pemisah selang: akar $f\'(x)=0$ dan titik di luar daerah asal'],
      salah: ['Menguji tanda $f$, bukan $f\'$', 'Menukar naik dan turun', 'Menggabungkan selang melewati titik yang tak terdefinisi', 'Memakai nilai fungsi sebagai batas selang, bukan nilai $x$'],
    },
    gen(r, level) { const pk = (n) => TM[r.pick(n)](r); return level === 1 ? pk(['mon1']) : level === 2 ? pk(['mon1', 'mon2']) : pk(['mon2', 'mon3', 'mon3']); },
  });
  // ======================= apl-belok =======================
  const IN_B = 'Cekung ke atas berarti kurva melengkung seperti mangkuk: kemiringannya terus bertambah, jadi $f\'\'(x)>0$. Cekung ke bawah seperti topi: kemiringannya berkurang, $f\'\'(x)<0$. Titik belok adalah tempat kecekungan berganti arah. Karena itu $f\'\'=0$ saja belum cukup: $f\'\'$ harus benar-benar berganti tanda di titik itu.';
  const ptT = (x, y) => '\\left(' + L.qt(x) + ',\\ ' + (y instanceof KC.Q ? L.qt(y) : T(G.tidy(A.C(y)))) + '\\right)';
  function mkInfl(r) {
    for (let t = 0; t < 100; t++) {
      const a = r.pick([1, -1, 2, -2]), x0 = r.int(-2, 2), m = r.pick([1, 2]), d = r.int(-4, 5), c = 3 * a * (x0 * x0 - m * m);
      const cf = [d, c, -3 * a * x0, a];
      return { a, x0, m, cf, y0: L.pev(cf, x0) };
    }
  }
  function verInfl(fn, x0, y0, h = 0.4) {
    return () => { const d0 = N.diff2(fn, x0, 1e-2), l = N.diff2(fn, x0 - h, 1e-2), rr = N.diff2(fn, x0 + h, 1e-2), ok = Math.abs(d0) < 2e-3 && l * rr < 0 && KC.close(fn(x0), y0, 1e-7, 1e-9); return { ok, detail: 'Mesin mengecek numerik: $f\'\'(' + fmt(x0, 5) + ')\\approx' + fmt(d0, 4) + '$, tanda $f\'\'$ di kiri ($' + fmt(l, 3) + '$) dan kanan ($' + fmt(rr, 3) + '$) berlawanan, $f(' + fmt(x0, 5) + ')=' + fmt(fn(x0), 6) + (ok ? '$ ✓' : '$ ✗') }; };
  }
  const TB = {
    bel1(r) {
      const P = mkInfl(r), fn = L.fnum(P.cf), fd2 = L.pder(L.pder(P.cf)), ask = r.pick(['x', 'x', 'pt']), c1 = P.x0 + P.m, c2 = P.x0 - P.m;
      const step1 = 'Turunan kedua: $f\'\'(x)=' + L.ptex(fd2) + '=' + (6 * P.a) + L.fac(P.x0) + '$, nol di $x=' + P.x0 + '$.';
      const steps = [step1, '$f\'\'$ berganti tanda di $x=' + P.x0 + '$ (faktor $' + L.fac(P.x0) + '$ berganti tanda), jadi di sana titik belok.', ask === 'x' ? 'Letaknya $x=' + P.x0 + '$.' : 'Koordinat $y$: $f(' + P.x0 + ')=' + L.qt(P.y0) + '$, sehingga titik belok $' + ptT(q(P.x0), P.y0) + '$.'];
      const common = { intuition: IN_B, steps, hints: ['Titik belok dicari dari $f\'\'(x)=0$, bukan $f\'(x)=0$.', 'Turunkan dua kali dan selesaikan.', ask === 'x' ? 'Pastikan $f\'\'$ berganti tanda di titik itu.' : 'Masukkan $x$ hasilnya ke $f(x)$ untuk mendapat $y$.'], verify: verInfl(fn, P.x0, P.y0.v), plot: { xmin: P.x0 - 3, xmax: P.x0 + 3, curves: [{ f: fn, label: 'f(x)' }], points: [{ x: P.x0, y: P.y0.v, label: 'belok' }] } };
      if (ask === 'x') return L.numSpec(r, Object.assign({ stem: 'Tentukan absis (nilai $x$) titik belok kurva $f(x)=' + L.ptex(P.cf) + '$.', ans: P.x0, okWhy: 'Benar. $f\'\'(x)=0$ di $x=' + P.x0 + '$ dan tanda $f\'\'$ berganti di sana.', mist: [[c1, 'Itu titik kritis ($f\'(x)=0$), bukan titik belok ($f\'\'(x)=0$).'], [c2, 'Itu titik kritis ($f\'(x)=0$), bukan titik belok ($f\'\'(x)=0$).'], [-P.x0, 'Tanda terbalik. Selesaikan $f\'\'(x)=0$ dengan teliti.'], [P.y0, 'Itu ordinat (nilai $y$) titik belok, bukan absisnya.'], [L.pev(L.pder(P.cf), P.x0), 'Itu kemiringan $f\'(' + P.x0 + ')$ di titik belok, bukan letaknya.']] }, common));
      const bad = [{ tex: ptT(q(P.x0), L.pev(L.pder(P.cf), P.x0)), why: 'Ordinatnya kamu isi dengan kemiringan $f\'(' + P.x0 + ')$. Ordinat titik pada kurva adalah $f(' + P.x0 + ')$.' }, { tex: ptT(q(-P.x0), P.y0), why: 'Absis tanda terbalik. $f\'\'(x)=0$ memberi $x=' + P.x0 + '$.' }, { tex: ptT(q(c1), L.pev(P.cf, c1)), why: 'Itu titik kritis ($f\'=0$), bukan titik belok.' }, { tex: ptT(P.y0, q(P.x0)), why: 'Absis dan ordinat tertukar. Urutannya $(x,y)$.' }, { tex: ptT(q(P.x0), 0), why: 'Ordinat harus dihitung dari $f(' + P.x0 + ')$, tidak otomatis nol.' }];
      return L.mcSpec(r, Object.assign({ stem: 'Tentukan koordinat titik belok kurva $f(x)=' + L.ptex(P.cf) + '$. (Jika mengisi: tulis $x,\\ y$ dipisah koma.)', ok: { tex: ptT(q(P.x0), P.y0), why: 'Benar. Absis dari $f\'\'(x)=0$ yaitu $' + P.x0 + '$, ordinat $f(' + P.x0 + ')=' + L.qt(P.y0) + '$.' }, bad, typed: { kind: 'tuple', values: [P.x0, P.y0.v] } }, common));
    },
    bel2(r) {
      const P = (() => { for (;;) { const z = mkInfl(r); if (z.x0 !== 0) return z; } })(), fn = L.fnum(P.cf), up = r.chance(0.5), cc = P.a > 0 ? 'atas' : 'bawah';
      const wantRight = (P.a > 0) === up, want = wantRight ? [[P.x0, INF]] : [[-INF, P.x0]], other = wantRight ? [[-INF, P.x0]] : [[P.x0, INF]];
      const c1 = P.x0 + P.m, c2 = P.x0 - P.m, fp = P.a > 0 ? [[-INF, c2], [c1, INF]] : [[c2, c1]];
      const bad = [{ tex: iv(other), why: 'Itu selang cekung ke ' + (up ? 'bawah' : 'atas') + ', kebalikan yang diminta. Uji $f\'\'$ di satu titik di dalamnya.' }, { tex: iv([[c1, INF]]), why: 'Kamu memakai titik kritis $x=' + c1 + '$ ($f\'=0$) sebagai batas. Batas kecekungan dicari dari $f\'\'=0$.' }, { tex: iv([[-INF, c2]]), why: 'Kamu memakai titik kritis $x=' + c2 + '$ ($f\'=0$) sebagai batas. Batas kecekungan dicari dari $f\'\'=0$.' }, { tex: iv([[-INF, INF]]), why: 'Kubik selalu berganti kecekungan di titik beloknya, jadi tidak cekung ke satu arah di seluruh garis.' }, { tex: iv(wantRight ? [[-P.x0, INF]] : [[-INF, -P.x0]]), why: 'Batas tanda terbalik. $f\'\'(x)=0$ memberi $x=' + P.x0 + '$.' }];
      return L.mcSpec(r, {
        stem: 'Kurva $f(x)=' + L.ptex(P.cf) + '$ cekung ke ' + (up ? 'atas' : 'bawah') + ' pada selang... (Jika mengisi: tulis titik batasnya.)', ok: { tex: iv(want), why: 'Benar. $f\'\'(x)=' + (6 * P.a) + L.fac(P.x0) + '$ ' + (up ? 'positif' : 'negatif') + ' pada $' + iv(want) + '$.' }, bad, typed: { kind: 'tuple', values: [P.x0] }, intuition: IN_B,
        steps: ['$f\'\'(x)=' + L.ptex(L.pder(L.pder(P.cf))) + '=' + (6 * P.a) + L.fac(P.x0) + '$, nol di $x=' + P.x0 + '$.', 'Koefisien $' + 6 * P.a + (P.a > 0 ? '>0$: $f\'\'$ positif di kanan $' + P.x0 + '$ dan negatif di kirinya.' : '<0$: $f\'\'$ negatif di kanan $' + P.x0 + '$ dan positif di kirinya.'), 'Cekung ke ' + (up ? 'atas' : 'bawah') + ' ($f\'\'' + (up ? '>0' : '<0') + '$) pada $' + iv(want) + '$.'],
        hints: ['Kecekungan ditentukan tanda $f\'\'$, bukan $f\'$.', 'Cari $x$ dengan $f\'\'(x)=0$.', 'Uji tanda $f\'\'$ di satu titik tiap sisi.'],
        verify: () => { let bad2 = 0; for (let i = 1; i < 300; i++) { const x = P.x0 - 4 + 8 * i / 300; if (Math.abs(x - P.x0) < 0.03) continue; const d = N.diff2(fn, x, 1e-2); if ((d > 0) !== inParts(x, P.a > 0 ? [[P.x0, INF]] : [[-INF, P.x0]])) bad2++; } return { ok: bad2 === 0, detail: 'Mesin memindai tanda $f\'\'$ numerik di banyak titik: ' + bad2 + ' tidak cocok ' + (bad2 === 0 ? '✓' : '✗') }; },
        plot: { xmin: P.x0 - 3, xmax: P.x0 + 3, curves: [{ f: fn, label: 'f(x)' }], vlines: [{ x: P.x0 }] },
      });
    },
    bel3q(r) {
      const p = r.int(-2, 1), qq = p + r.int(1, 3), s = r.pick([1, -1]), c1 = r.int(-3, 3), c0 = r.int(-2, 4);
      const cf = [c0, c1, 6 * p * qq * s, -2 * (p + qq) * s, s], fn = L.fnum(cf), up = r.chance(0.5);
      const outer = [[-INF, p], [qq, INF]], inner = [[p, qq]], wantOuter = (s > 0) === up, want = wantOuter ? outer : inner, other = wantOuter ? inner : outer;
      const bad = [{ tex: iv(other), why: 'Itu selang cekung ke ' + (up ? 'bawah' : 'atas') + ', kebalikan yang diminta.' }, { tex: iv([[-INF, p]]), why: 'Itu hanya satu bagian. $f\'\'$ berganti tanda di kedua akar ($' + p + '$ dan $' + qq + '$).' }, { tex: iv([[qq, INF]]), why: 'Itu hanya satu bagian. $f\'\'$ berganti tanda di kedua akar ($' + p + '$ dan $' + qq + '$).' }, { tex: iv([[-qq, -p]]), why: 'Batas bertanda terbalik. Akar $f\'\'$ adalah $' + p + '$ dan $' + qq + '$.' }, { tex: iv([[-INF, INF]]), why: 'Kurva berganti kecekungan di dua titik, jadi tidak cekung satu arah di mana-mana.' }];
      return L.mcSpec(r, {
        stem: 'Kurva $f(x)=' + L.ptex(cf) + '$ cekung ke ' + (up ? 'atas' : 'bawah') + ' pada selang... (Jika mengisi: tulis titik-titik batasnya dari kecil ke besar.)', ok: { tex: iv(want), why: 'Benar. $f\'\'(x)=' + (12 * s) + L.fac(p) + L.fac(qq) + '$ ' + (up ? 'positif' : 'negatif') + ' pada $' + iv(want) + '$.' }, bad, typed: { kind: 'tuple', values: [p, qq] }, intuition: IN_B,
        steps: ['$f\'(x)=' + L.ptex(L.pder(cf)) + '$ dan $f\'\'(x)=' + L.ptex(L.pder(L.pder(cf))) + '=' + (12 * s) + L.fac(p) + L.fac(qq) + '$.', 'Akar $f\'\'$: $x=' + p + '$ dan $x=' + qq + '$. Koefisien ' + (s > 0 ? 'positif' : 'negatif') + ' membuat pola tanda ' + (s > 0 ? '$+,-,+$' : '$-,+,-$') + '.', 'Cekung ke ' + (up ? 'atas' : 'bawah') + ' pada $' + iv(want) + '$; kedua akar adalah titik belok.'],
        hints: ['Turunkan dua kali.', 'Faktorkan $f\'\'$ untuk mendapat batas selang.', 'Uji tanda $f\'\'$ di tiap selang.'],
        verify: () => { let b = 0; for (let i = 1; i < 300; i++) { const x = p - 3 + (qq - p + 6) * i / 300; if (Math.abs(x - p) < 0.03 || Math.abs(x - qq) < 0.03) continue; const d = N.diff2(fn, x, 1e-2); if ((d > 0) !== (s > 0 ? inParts(x, outer) : inParts(x, inner))) b++; } return { ok: b === 0, detail: 'Mesin memindai tanda $f\'\'$ numerik: ' + b + ' tidak cocok ' + (b === 0 ? '✓' : '✗') }; },
        plot: { xmin: p - 2, xmax: qq + 2, curves: [{ f: fn, label: 'f(x)' }], vlines: [{ x: p }, { x: qq }] },
      });
    },
    // apakah x=h titik belok untuk s(x-h)^n + c ?
    bel3n(r) {
      const n = r.pick([3, 4, 5, 6]), s = r.pick([1, -1, 2]), h = r.int(-2, 2), c0 = r.int(-3, 4), odd = n % 2 === 1;
      const fx = add(mul(s, h === 0 ? pow(X, n) : pow(add(X, -h), n)), c0), fn = (x) => s * Math.pow(x - h, n) + c0;
      const A1 = 'Titik belok, karena $f\'\'$ berganti tanda di $x=' + h + '$', A2 = 'Bukan titik belok, karena $f\'\'$ tidak berganti tanda di $x=' + h + '$';
      const bad = [{ text: 'Titik belok, karena $f\'\'(' + h + ')=0$', why: odd ? 'Alasannya kurang: $f\'\'=0$ perlu, tetapi tidak cukup. Yang menentukan adalah perubahan tanda $f\'\'$.' : 'Inilah kesalahan klasik: $f\'\'(' + h + ')=0$ belum cukup. Di sini $f\'\'$ tidak berganti tanda (faktor berpangkat genap), jadi bukan titik belok.' }, { text: 'Bukan titik belok, karena $f\'\'(' + h + ')\\ne0$', why: 'Salah hitung: $f\'\'(' + h + ')=0$ karena faktor $' + L.fac(h) + '$ berpangkat ' + (n - 2) + ' masih nol di titik itu.' }, { text: 'Bukan titik belok, karena $f\'(' + h + ')=0$', why: 'Alasan keliru: $f\'=0$ hanya menandakan titik kritis, tidak ada hubungannya dengan titik belok yang dicari dari $f\'\'$.' }, { text: odd ? A2 : A1, why: odd ? 'Pangkat ganjil: $f\'\'$ berpangkat ' + (n - 2) + ' (ganjil) sehingga berganti tanda di $x=' + h + '$.' : 'Pangkat genap: $f\'\'$ berpangkat ' + (n - 2) + ' (genap), jadi tidak berganti tanda.' }];
      const okT = odd ? A1 : A2;
      const bad2 = bad.filter((b) => b.text !== okT);
      return L.mcSpec(r, {
        stem: 'Untuk $f(x)=' + T(fx) + '$, apakah titik $x=' + h + '$ merupakan titik belok? Pilih kesimpulan dan alasan yang benar.', ok: { text: okT, why: odd ? 'Benar. $f\'\'(x)=' + n * (n - 1) * s + '(x' + (h < 0 ? '+' : '-') + Math.abs(h) + ')' + (n - 2 === 1 ? '' : '^{' + (n - 2) + '}') + '$ berpangkat ganjil, jadi berganti tanda di $x=' + h + '$.' : 'Benar. $f\'\'(x)$ memuat faktor berpangkat genap $(' + (n - 2) + ')$, nol di $x=' + h + '$ tetapi tidak berganti tanda: kecekungan tetap.' }, bad: bad2,
        typed: { kind: 'text', accept: odd ? ['titik belok', 'belok', 'ya'] : ['bukan titik belok', 'bukan', 'tidak', 'bukan belok'] }, intuition: IN_B + ' Contoh: $y=x^{4}$ punya $y\'\'=12x^{2}=0$ di $0$, tetapi kurvanya cekung ke atas di kedua sisi.',
        steps: ['Titik belok bukan sekadar $f\'\'=0$; tanda $f\'\'$ juga harus berganti di sana.', 'Turunan kedua: $f\'\'(x)=' + T(A.S(A.D(A.D(fx, 'x'), 'x'))) + '$, bernilai nol di $x=' + h + '$.', 'Lihat pangkat faktor $(x' + (h < 0 ? '+' : '-') + Math.abs(h) + ')$ pada $f\'\'$: pangkatnya $' + (n - 2) + '$.', (odd ? 'Pangkat ganjil membuat tanda berganti saat melewati titik itu.' : 'Pangkat genap selalu tak negatif, jadi tanda tidak berganti.'), 'Kesimpulan: ' + (odd ? 'titik belok.' : 'bukan titik belok.')],
        hints: ['Hitung $f\'\'(x)$.', 'Periksa apakah tanda $f\'\'$ berganti di $x=' + h + '$.', 'Perhatikan pangkat faktor itu: genap atau ganjil?'],
        verify: () => { const l = N.diff2(fn, h - 0.4, 1e-2), rr = N.diff2(fn, h + 0.4, 1e-2), is = l * rr < 0; return { ok: is === odd, detail: 'Mesin membandingkan tanda $f\'\'$ di kiri ($' + fmt(l, 3) + '$) dan kanan ($' + fmt(rr, 3) + '$) titik itu ' + (is === odd ? '✓' : '✗') }; },
        plot: { xmin: h - 2, xmax: h + 2, curves: [{ f: fn, label: 'f(x)' }], vlines: [{ x: h }] },
      });
    },
    bel3t(r) {
      const items = [
        { s: 'xe^{-x}', f: mul(X, E(neg(X))), x0: 2, y0: mul(2, E(q(-2))), crit: 1, dom: [-1, 6], h: 'f\'\'(x)=(x-2)e^{-x}' },
        { s: 'e^{-x^{2}}', f: E(neg(pow(X, 2))), x0: div(A.sqrt(2), 2), y0: E(q(-1, 2)), crit: 0, dom: [-3, 3], h: 'f\'\'(x)=(4x^{2}-2)e^{-x^{2}}' },
        { s: '\\ln(x^{2}+1)', f: A.ln(add(pow(X, 2), 1)), x0: 1, y0: A.ln(2), crit: 0, dom: [-4, 4], h: 'f\'\'(x)=\\frac{2(1-x^{2})}{(x^{2}+1)^{2}}' },
        { s: '\\frac{x}{x^{2}+1}', f: div(X, add(pow(X, 2), 1)), x0: A.sqrt(3), y0: div(A.sqrt(3), 4), crit: 1, dom: [-6, 6], h: 'f\'\'(x)=\\frac{2x(x^{2}-3)}{(x^{2}+1)^{3}}' },
      ];
      const it = r.pick(items), fn = A.compile(it.f, ['x']), askY = r.chance(0.4), x0 = nv(it.x0), y0 = nv(it.y0), one = (z) => T(G.tidy(A.C(z)));
      const mist = askY ? [[it.x0, 'Itu absis titik belok, bukan ordinatnya.'], [neg(it.y0), 'Tanda terbalik. Hitung $f(' + one(it.x0) + ')$ dengan teliti.'], [A.subst(it.f, 'x', A.C(it.crit)), 'Itu $f$ di titik kritis $x=' + it.crit + '$ ($f\'=0$), bukan di titik belok.'], [0, 'Ordinat belum tentu nol; hitung $f$ di titik belok.']] : [[it.crit, 'Itu titik kritis ($f\'=0$), bukan titik belok ($f\'\'=0$).'], [it.y0, 'Itu ordinat titik belok, bukan absisnya.'], [neg(it.x0), 'Itu titik belok untuk $x<0$ (kurva simetris/hampir simetris); soal meminta $x>0$.'], [add(it.x0, 1), 'Bukan akar $f\'\'$; selesaikan $f\'\'(x)=0$ dengan teliti.']];
      return L.numSpec(r, {
        stem: 'Kurva $f(x)=' + it.s + '$ mempunyai titik belok dengan $x>0$. Tentukan ' + (askY ? 'ordinat ($y$)' : 'absis ($x$)') + ' titik itu.', ans: askY ? it.y0 : it.x0,
        okWhy: 'Benar. Titik belok di $x=' + one(it.x0) + '$ dengan $y=' + one(it.y0) + '$.', mist, intuition: IN_B,
        steps: ['Turunan kedua: $' + it.h + '$.', '$f\'\'(x)=0$ untuk $x>0$ memberi $x=' + one(it.x0) + '$, dan tanda $f\'\'$ berganti di sana.', 'Ordinat: $f(' + one(it.x0) + ')=' + one(it.y0) + '$.'],
        hints: ['Titik belok: $f\'\'(x)=0$ dengan perubahan tanda.', 'Turunkan dua kali, selesaikan, pilih akar positif.', askY ? 'Masukkan $x$ ke $f$.' : 'Pastikan itu akar $f\'\'$, bukan $f\'$.'],
        verify: verInfl(fn, x0, y0, 0.25), plot: { xmin: it.dom[0], xmax: it.dom[1], curves: [{ f: fn, label: 'f(x)' }], points: [{ x: x0, y: y0, label: 'belok' }] },
      });
    },
  };
  KC.register({
    id: 'apl-belok', group: 'aplturunan', title: 'Kecekungan dan titik belok', blurb: 'Mangkuk atau topi? Baca bentuk lengkung kurva dari turunan kedua.',
    materi: {
      ringkas: 'Kurva cekung ke atas di selang tempat $f\'\'(x)>0$ (kemiringan bertambah) dan cekung ke bawah di selang tempat $f\'\'(x)<0$. Titik belok adalah titik pada kurva tempat kecekungan berganti; di sana $f\'\'=0$ (atau tak ada) dan tanda $f\'\'$ benar-benar berganti.',
      rumus: ['$f\'\'(x)>0\\Rightarrow$ cekung ke atas; $f\'\'(x)<0\\Rightarrow$ cekung ke bawah', 'Titik belok $(c,f(c))$: $f\'\'(c)=0$ dan $f\'\'$ berganti tanda di $c$', 'Titik kritis dicari dari $f\'=0$; titik belok dari $f\'\'=0$'],
      salah: ['Menganggap $f\'\'(c)=0$ pasti titik belok (contoh $x^{4}$ di $0$)', 'Memakai $f\'=0$ untuk mencari titik belok', 'Menukar cekung atas dan bawah', 'Hanya menjawab $x$ padahal diminta koordinat titik $(x,y)$'],
    },
    gen(r, level) { const pk = (n) => TB[r.pick(n)](r); return level === 1 ? pk(['bel1']) : level === 2 ? pk(['bel1', 'bel2', 'bel2']) : pk(['bel3q', 'bel3n', 'bel3n', 'bel3t', 'bel3t']); },
  });
})();

;
