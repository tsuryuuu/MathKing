/* gen_limit.js */
/* gen_limit.js: materi Limit & Kekontinuan (bagian 1). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, P = KC.P, N = KC.num;
  const { X, PI, num, add, mul, pow, sub, div, sqrt, sin, cos, exp, ln, S, subst } = A;
  const T = KC.T, qt = KC.qtex, q = KC.q;
  const lim = (a, body) => '\\displaystyle\\lim_{x\\to ' + a + '} ' + body;
  const frac = (n, d) => (d === 1 ? String(n) : '\\frac{' + n + '}{' + d + '}');
  const polyTex = (co) => T(P.toAst(P.of(co)));
  const inf = (s) => ({ tex: s < 0 ? '-\\infty' : '\\infty', v: s < 0 ? -Infinity : Infinity });
  const check = (f, a, expect, tol = 1e-4) => {
    const l = N.limit(f, a, 0); const got = (l.left + l.right) / 2;
    const ok = Number.isFinite(got) && Math.abs(l.left - l.right) < 1e-3 * Math.max(1, Math.abs(got)) && Math.abs(got - expect) < tol * Math.max(1, Math.abs(expect));
    return { ok, detail: 'Mesin mengecek numerik: f(' + KC.fmt(a - 1e-4, 4) + ') ≈ ' + KC.fmt(l.left, 5) + ', f(' + KC.fmt(a + 1e-4, 4) + ') ≈ ' + KC.fmt(l.right, 5) + ' → mendekati ' + KC.fmt(expect, 5) + (ok ? ' ✓' : ' ✗') };
  };
  const sgn = (n) => (n < 0 ? '-' : '+') + Math.abs(n);
  const fx = (c) => '(x' + (c === 0 ? '' : sgn(-c)) + ')'; // (x - c)
  const fxp = (c) => '(x' + (c === 0 ? '' : sgn(c)) + ')'; // (x + c)
  const dedupe = (arr, correct) => KC.uniq(arr, ['q' + Q.c(correct).toString()]);

  // ---------------------------------------------------------------- substitusi langsung
  KC.register({
    id: 'lim-substitusi', group: 'limit', title: 'Limit dengan substitusi langsung', blurb: 'Fungsi mulus: limit sama dengan nilai fungsi',
    materi: {
      ringkas: 'Limit menjawab pertanyaan: ke mana nilai $f(x)$ menuju saat $x$ mendekati $a$, tanpa peduli nilai tepat di $a$. Untuk fungsi yang mulus (kontinu) di $a$, nilai yang dituju sama dengan nilai fungsi di $a$, jadi cukup substitusi. Polinom, sin, cos, eksponen, dan akar (di daerah asalnya) semuanya kontinu.',
      rumus: ['$\\displaystyle\\lim_{x\\to a} f(x)=f(a)$ jika $f$ kontinu di $a$', '$\\displaystyle\\lim_{x\\to a}\\big[f(x)\\pm g(x)\\big]=\\lim_{x\\to a} f(x)\\pm\\lim_{x\\to a} g(x)$', '$\\displaystyle\\lim_{x\\to a}\\frac{f(x)}{g(x)}=\\frac{\\lim f(x)}{\\lim g(x)}$ asalkan $\\lim g(x)\\neq 0$'],
      salah: ['Substitusi tanpa mengecek penyebut. Kalau penyebut menjadi $0$, cara ini belum bisa dipakai.'],
    },
    gen(r, level) {
      const intuition = 'Bayangkan kamu berjalan di jalan yang mulus, tanpa lubang dan tanpa putus, menuju sebuah titik. Tinggi tempat yang kamu tuju sama persis dengan tinggi saat kamu tiba di titik itu. Fungsi seperti ini disebut kontinu, dan untuk fungsi kontinu, limit di suatu titik sama dengan nilai fungsi di titik itu. Jadi cukup substitusi.';
      if (level === 1) {
        const a = r.nz(-3, 3), co = [r.nz(-6, 6), r.nz(-5, 5), r.nz(-4, 4)];
        const p = P.of(co), ans = P.eval(p, a);
        const wr = dedupe([
          { q: P.eval(p, -a), why: 'Tanda $a$ tertukar: kamu mensubstitusi $x=' + (-a) + '$ padahal $x$ menuju $' + a + '$.' },
          { q: co[2] * 2 * a + co[1] * a + co[0], why: 'Suku $x^2$ dihitung sebagai $2x$. Padahal $x^2$ berarti $x\\cdot x$, yaitu $' + a * a + '$ saat $x=' + a + '$.' },
          { q: ans.sub(co[0]), why: 'Suku konstanta $' + co[0] + '$ ketinggalan. Konstanta tetap ikut dijumlahkan.' },
        ].concat(KC.nearQ(ans, r).slice(0, 4).map((z) => ({ q: z, why: 'Nilai ini berdekatan dengan jawaban yang benar, tetapi bukan hasil substitusi $x=' + a + '$. Hitung ulang pelan-pelan: pangkat dulu, lalu kali, lalu jumlah.' }))), ans);
        return {
          stem: 'Tentukan nilai $' + lim(a, polyTex(co)) + '$.',
          options: [{ q: ans, ok: true, why: 'Benar. Substitusi $x=' + a + '$ langsung memberi $' + qt(ans) + '$.' }].concat(wr),
          typed: { kind: 'number', value: ans.v },
          intuition,
          steps: ['Polinom mulus di semua titik, jadi limit = nilai fungsi di $x=' + a + '$.', 'Substitusi: $' + polyTex(co).replace(/x/g, '(' + a + ')') + '$.', 'Hitung pangkat dulu, lalu kali, lalu jumlah: hasilnya $' + qt(ans) + '$.'],
          hints: ['Adakah pembagian dengan nol atau akar negatif di sekitar $x=' + a + '$? Kalau tidak, fungsinya mulus.', 'Fungsi mulus: ganti setiap $x$ dengan $' + a + '$.', 'Urutan hitung: pangkat, kali, baru tambah/kurang.'],
          verify: () => check(P.evalN.bind(null, p), a, ans.v),
        };
      }
      if (level === 2) {
        let pp, qq, ss, tt, a, den;
        do { a = r.int(-3, 3); pp = r.nz(-5, 5); qq = r.nz(-6, 6); ss = r.nz(-4, 4); tt = r.nz(-6, 6); den = ss * a + tt; } while (den === 0 || pp * a + qq === 0);
        const nume = pp * a + qq, ans = q(nume, den);
        const body = '\\frac{' + polyTex([qq, pp]) + '}{' + polyTex([tt, ss]) + '}';
        const wr = dedupe([
          { q: ans.inv(), why: 'Pembilang dan penyebut tertukar. Limit pecahan adalah pembilang dibagi penyebut, bukan sebaliknya.' },
          { q: q(nume, ss * a - tt), why: 'Tanda konstanta di penyebut terbalik saat substitusi.' },
          { q: q(pp * a, den), why: 'Konstanta $' + qq + '$ di pembilang terlupa.' },
          { q: ans.neg(), why: 'Tanda hasil akhir terbalik. Periksa tanda pembilang dan penyebut satu per satu.' },
          { q: q(nume, ss * a), why: 'Konstanta $' + tt + '$ di penyebut terlupa.' },
        ].filter((o) => !o.q.eq(ans)), ans);
        return {
          stem: 'Tentukan nilai $' + lim(a, body) + '$.',
          options: [{ q: ans, ok: true, why: 'Benar. Pembilang $' + nume + '$, penyebut $' + den + '$, hasilnya $' + qt(ans) + '$.' }].concat(wr),
          typed: { kind: 'number', value: ans.v },
          intuition: intuition + ' Satu syarat: penyebut tidak boleh nol di titik itu.',
          steps: ['Cek penyebut di $x=' + a + '$: $' + polyTex([tt, ss]).replace(/x/g, '(' + a + ')') + '=' + den + '\\neq 0$, jadi aman.', 'Pembilang di $x=' + a + '$ bernilai $' + nume + '$.', (den === 1 ? 'Limit $=' + nume + '$.' : 'Limit $=\\frac{' + nume + '}{' + den + '}=' + qt(ans) + '$.')],
          hints: ['Periksa dulu apakah penyebut menjadi $0$ saat $x=' + a + '$.', 'Jika penyebut tidak nol, substitusi pembilang dan penyebut secara terpisah.', 'Sederhanakan pecahannya di akhir.'],
          verify: () => check((x) => (pp * x + qq) / (ss * x + tt), a, ans.v),
        };
      }
      // level 3: fungsi transenden dengan nilai eksak
      const cases = [];
      cases.push(() => {
        const f = mul(X, sin(X)), a = S(mul(q(1, 2), PI)), ans = S(subst(f, 'x', a));
        return { f, a, ans, body: 'x\\sin x', why: [[0, 'Nilai $\\sin\\frac{\\pi}{2}$ dikira $0$. Yang benar $\\sin\\frac{\\pi}{2}=1$.'], [S(mul(q(1, 4), PI)), 'Nilai $\\sin\\frac{\\pi}{2}$ dikira $\\frac12$. Yang benar $1$.'], [1, 'Faktor $x$ terlupa: setelah substitusi masih ada $\\frac{\\pi}{2}$ yang mengalikan $\\sin\\frac{\\pi}{2}$.'], [PI, 'Faktor $x$ diganti $\\pi$ padahal $x\\to\\frac{\\pi}{2}$.']] };
      });
      cases.push(() => {
        const f = mul(X, cos(X)), a = PI, ans = S(subst(f, 'x', a));
        return { f, a, ans, body: 'x\\cos x', why: [[PI, 'Nilai $\\cos\\pi$ dikira $1$. Yang benar $\\cos\\pi=-1$.'], [0, 'Nilai $\\cos\\pi$ dikira $0$. Yang benar $-1$.'], [-1, 'Faktor $x=\\pi$ terlupa.'], [S(mul(q(-1, 2), PI)), 'Nilai $\\cos\\pi$ dikira $\\frac12$. Yang benar $-1$.']] };
      });
      cases.push(() => {
        const k = r.int(2, 4), f = mul(add(X, k), exp(X)), a = num(1), ans = S(subst(f, 'x', a));
        return { f, a, ans, body: fxp(k) + 'e^{x}', why: [[num(1 + k), 'Faktor $e^{x}$ terlupa. Di $x=1$ nilainya $e$.'], [S(mul(k, A.E)), 'Suku $x$ di faktor pertama ikut hilang: $(1+' + k + ')$, bukan $' + k + '$.'], [S(mul(1 + k, pow(A.E, 2))), 'Eksponen salah: $e^{x}$ di $x=1$ adalah $e^{1}=e$, bukan $e^2$.'], [S(add(A.E, k)), 'Kedua faktor dijumlahkan, padahal bentuknya perkalian.']] };
      });
      cases.push(() => {
        const trip = r.pick([[3, 16, 5], [4, 9, 5], [2, 5, 3], [1, 8, 3], [5, 11, 6], [6, 13, 7]]);
        const a = num(trip[0]), f = sqrt(add(pow(X, 2), trip[1])), ans = num(trip[2]);
        return { f, a, ans, body: '\\sqrt{x^{2}+' + trip[1] + '}', why: [[add(trip[0], sqrt(num(trip[1]))), 'Akar tidak boleh dibagi ke setiap suku: $\\sqrt{a^2+b}\\neq a+\\sqrt{b}$.'], [num(trip[0] * trip[0] + trip[1]), 'Hasil di dalam akar belum diakarkan. Setelah substitusi, hitung $\\sqrt{' + (trip[0] * trip[0] + trip[1]) + '}$.'], [num(trip[0] + trip[1]), 'Kuadrat $' + trip[0] + '^2$ dihitung sebagai $' + trip[0] + '$.']] };
      });
      const c = r.pick(cases)(); const ansV = A.constVal(c.ans);
      const wr = [];
      for (const [w, why] of c.why) { const wa = S(A.C(w)); if (Math.abs(A.constVal(wa) - ansV) > 1e-9) wr.push({ ast: wa, why }); }
      const aTex = T(c.a);
      return {
        stem: 'Tentukan nilai $' + lim(aTex, c.body) + '$.',
        vars: ['x'],
        options: [{ ast: c.ans, ok: true, why: 'Benar. Fungsinya kontinu di titik itu, jadi cukup substitusi: hasilnya $' + T(c.ans) + '$.' }].concat(wr),
        typed: { kind: 'number', value: ansV },
        intuition: intuition + ' Fungsi sin, cos, eksponen, dan akar (di daerah asalnya) semuanya mulus.',
        steps: ['Cek dulu: di $x=' + aTex + '$ fungsinya terdefinisi dan grafiknya tidak putus, jadi limit = nilai fungsi.', 'Ganti semua $x$ pada soal dengan $' + aTex + '$.', 'Hitung tiap bagian satu per satu: nilai fungsi trigonometri di sudut istimewa, pangkat, atau logaritma.', 'Gabungkan bagian-bagian itu dengan operasi yang sama seperti di soal (kali, jumlah, atau bagi).', 'Hasilnya $' + T(c.ans) + '$.'],
        hints: ['Apakah ada pembagian nol atau akar negatif di titik ini?', 'Kalau tidak, cukup ganti $x$ dengan $' + aTex + '$.', 'Hitung tiap faktor sendiri-sendiri, lalu kalikan.'],
        verify: () => check(A.compile(c.f), A.constVal(c.a), ansV),
      };
    },
  });

  // ---------------------------------------------------------------- faktorisasi 0/0
  const facTex = (list) => list.map((f) => '(' + T(P.toAst(f)) + ')').join('');
  KC.register({
    id: 'lim-faktor', group: 'limit', title: 'Limit bentuk 0/0 (faktorisasi)', blurb: 'Coret faktor yang sama, lalu substitusi',
    materi: {
      ringkas: 'Kalau substitusi langsung menghasilkan $\\frac00$, itu belum jawaban. Bentuk itu hanya memberi tahu bahwa pembilang dan penyebut punya faktor yang sama, misalnya $(x-a)$. Karena limit hanya melihat $x$ di dekat $a$ (bukan tepat di $a$), faktor itu boleh dicoret. Setelah itu substitusi lagi.',
      rumus: ['$x^2-a^2=(x-a)(x+a)$', '$x^3-a^3=(x-a)(x^2+ax+a^2)$', '$\\displaystyle\\lim_{x\\to a}\\frac{(x-a)\\,g(x)}{(x-a)\\,h(x)}=\\frac{g(a)}{h(a)}$ jika $h(a)\\neq 0$'],
      salah: ['Menganggap $\\frac00=0$ atau $\\frac00=1$. Bentuk tak tentu harus disederhanakan dulu.', 'Mencoret suku, bukan faktor: $\\frac{x+2}{x+3}$ tidak boleh disederhanakan menjadi $\\frac23$.'],
    },
    gen(r, level) {
      const a = r.int(-4, 4);
      const lin = (c) => P.of([-c, 1]); // (x - c)
      const sg = (b) => (b < 0 ? '(' + b + ')' : String(b));
      let nFacs, dFacs, ansQ, wrongs = [];
      if (level === 1) {
        const b = r.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((z) => z !== a));
        nFacs = [lin(a), lin(b)]; dFacs = [lin(a)]; ansQ = q(a - b);
        wrongs = [
          { q: q(a + b), why: 'Setelah mencoret $' + fx(a) + '$, sisanya $' + fx(b) + '$. Substitusi $x=' + a + '$ memberi $' + a + '-' + sg(b) + '=' + (a - b) + '$, bukan $' + (a + b) + '$. Hati-hati dengan tanda.' },
          { q: q(b - a), why: 'Tanda terbalik: yang tersisa adalah $' + fx(b) + '$ dan dievaluasi di $x=' + a + '$, jadi $' + a + '-' + sg(b) + '$.' },
          { q: q(a * b), why: 'Hasil kali $ab$ bukan hasil limit. Setelah mencoret, tinggal satu faktor linear yang disubstitusi.' },
        ];
      } else if (level === 2) {
        let p, qq; do { p = r.nz(-5, 5); qq = r.nz(-5, 5); } while (a + qq === 0 || p === qq || a + p === 0);
        nFacs = [lin(a), P.of([p, 1])]; dFacs = [lin(a), P.of([qq, 1])]; ansQ = q(a + p, a + qq);
        wrongs = [
          { q: q(p, qq), why: 'Setelah mencoret $' + fx(a) + '$, faktor sisanya masih harus disubstitusi $x=' + a + '$, bukan hanya membandingkan konstantanya.' },
          { q: ansQ.inv(), why: 'Pembilang dan penyebut tertukar setelah pencoretan.' },
          { q: q(a - p, a - qq), why: 'Tanda konstanta saat substitusi salah: faktornya $' + fxp(p) + '$ sehingga nilainya $' + a + sgn(p) + '$.' },
          { q: q(0, 1), why: 'Bentuk $\\frac00$ tidak berarti hasilnya $0$. Itu hanya tanda bahwa ada faktor yang bisa dicoret.' },
        ];
      } else {
        let A2, B2, s; do { A2 = P.of([r.nz(-4, 4), r.nz(-3, 3), 1]); B2 = P.of([r.nz(-5, 5), r.nz(-3, 3)]); s = P.eval(B2, a); } while (s.isZero() || P.eval(A2, a).isZero());
        nFacs = [lin(a), A2]; dFacs = [lin(a), B2]; ansQ = P.eval(A2, a).div(s);
        const sb = P.eval(B2, -a);
        wrongs = [
          { q: ansQ.inv(), why: 'Pembilang dan penyebut tertukar setelah pencoretan.' },
          { q: sb.isZero() ? ansQ.neg() : P.eval(A2, -a).div(sb), why: 'Substitusi memakai $x=' + (-a) + '$, padahal $x\\to ' + a + '$.' },
          { q: q(0, 1), why: 'Bentuk $\\frac00$ tidak berarti $0$. Faktor $' + fx(a) + '$ harus dicoret dulu.' },
          { q: ansQ.neg(), why: 'Tanda hasil akhir terbalik.' },
        ];
      }
      const nf = nFacs.reduce((x, y) => P.mul(x, y)), df = dFacs.reduce((x, y) => P.mul(x, y));
      const nTex = T(P.toAst(nf)), dTex = T(P.toAst(df)), fa = T(P.toAst(lin(a)));
      const restN = nFacs.slice(1).reduce((x, y) => P.mul(x, y), P.of([1])), restD = dFacs.slice(1).reduce((x, y) => P.mul(x, y), P.of([1]));
      const remain = T(P.toAst(restD)) === '1' ? T(P.toAst(restN)) : '\\frac{' + T(P.toAst(restN)) + '}{' + T(P.toAst(restD)) + '}';
      const wr = dedupe(wrongs.filter((o) => !o.q.eq(ansQ)), ansQ);
      if (level < 3) wr.push({ text: 'Limit tidak ada', why: 'Bentuk $\\frac00$ tidak berarti limit tidak ada. Setelah faktor yang sama dicoret, limitnya justru ada.' });
      return {
        stem: 'Tentukan nilai $' + lim(a, '\\frac{' + nTex + '}{' + dTex + '}') + '$.',
        options: [{ q: ansQ, ok: true, why: 'Benar. Setelah $(' + fa + ')$ dicoret dan $x=' + a + '$ disubstitusi, hasilnya $' + qt(ansQ) + '$.' }].concat(wr),
        typed: { kind: 'number', value: ansQ.v },
        intuition: 'Bentuk $\\frac00$ berarti pembilang dan penyebut sama-sama punya pembuat nol $(' + fa + ')$. Itu mirip pecahan yang belum disederhanakan, seperti $\\frac{6}{9}$ yang sebenarnya $\\frac23$. Limit hanya peduli pada $x$ yang dekat dengan $' + a + '$, bukan tepat di $' + a + '$, jadi $(' + fa + ')\\neq 0$ dan aman dicoret.',
        steps: [
          'Substitusi $x=' + a + '$ memberi $\\frac00$ (bentuk tak tentu), jadi belum ada jawaban.',
          'Faktorkan: pembilang $' + nTex + '=' + facTex(nFacs) + '$ dan penyebut $' + dTex + '=' + facTex(dFacs) + '$.',
          'Coret faktor $(' + fa + ')$ karena $x\\neq ' + a + '$ selama limit berjalan. Tersisa $' + remain + '$.',
          'Substitusi $x=' + a + '$ pada bentuk yang tersisa: hasilnya $' + qt(ansQ) + '$.',
        ],
        hints: ['Substitusi langsung dulu. Kalau hasilnya $\\frac00$, jangan berhenti di situ.', 'Faktorkan pembilang dan penyebut. Faktor $(' + fa + ')$ pasti ada di keduanya.', 'Coret faktor itu, lalu substitusi $x=' + a + '$ pada sisanya.'],
        verify: () => check((x) => P.evalN(nf, x) / P.evalN(df, x), a, ansQ.v),
      };
    },
  });
})();

;
