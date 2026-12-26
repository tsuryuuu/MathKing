/* gen_limit2.js */
/* gen_limit2.js: Limit di tak hingga & asimtot, limit bentuk akar, limit trigonometri istimewa. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, P = KC.P, N = KC.num;
  const { X, num, add, mul, pow, sub, div, sqrt, sin, cos, tan, S } = A;
  const T = KC.T, qt = KC.qtex, q = KC.q, sg = Math.sign;
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '+': '' };
  const fm = (x) => { if (Number.isFinite(x) && Math.abs(x) >= 1e9) { const [mt, ex] = x.toExponential(2).split('e'); return KC.fmt(Number(mt), 2) + '×10' + [...ex].map((c) => SUP[c]).join(''); } return KC.fmt(x, 4); };
  const lim = (a, body) => '\\displaystyle\\lim_{x\\to ' + a + '} ' + body;
  const dirTex = (d) => (d < 0 ? '-\\infty' : '\\infty');
  const polyT = (co) => T(P.toAst(P.of(co)));
  const facTex = (list) => list.map((f) => '(' + polyT(f) + ')').join('');
  const qs = (z) => { z = Q.c(z); return z.isInt() ? String(z.n) : z.n + '/' + z.d; };
  const xp = (n) => (n === 1 ? 'x' : 'x^{' + n + '}');
  const lt = (c, n) => T(S(mul(Q.c(c), pow(X, n)))); // suku c x^n sebagai LaTeX
  const rco = (r, deg, lead, lo, hi) => { const co = []; for (let i = 0; i < deg; i++) co.push(r.int(lo, hi)); co.push(lead); return co; };
  const fOf = (nP, dP) => (x) => P.evalN(nP, x) / P.evalN(dP, x);

  // ---- pilihan jawaban: pembangun dan pemilih pengecoh ----
  const INF = (s) => ({ tex: s < 0 ? '-\\infty' : '\\infty', v: s < 0 ? -Infinity : Infinity });
  const oq = (v, why, m) => ({ q: Q.c(v), why, m });
  const oi = (s, why, m) => Object.assign(INF(s), { why, m });
  const ot = (text, why, m) => ({ text, why, m });
  const oy = (v, why, m) => ({ tex: 'y=' + qt(Q.c(v)), v: Q.c(v).v, why, m });
  const vk = (o) => (o.q !== undefined ? 'q' + Q.c(o.q).toString() : o.ast ? 'a' + A.key(A.S(o.ast)) : o.tex !== undefined ? 't' + o.tex : 'x' + o.text);
  const nv = (o) => (o.v !== undefined ? o.v : o.q !== undefined ? Q.c(o.q).v : undefined);
  // pengecoh unik dan berbeda dari kunci; yang bertanda m:true selalu ikut, sisanya diacak
  const choose = (r, ok, cands, n = 4) => {
    const seen = new Set([vk(ok)]), out = [], b = nv(ok);
    for (const c of cands) {
      if (!c) continue; const k = vk(c); if (seen.has(k)) continue;
      const a = nv(c); if (a !== undefined && b !== undefined && (a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-9))) continue;
      seen.add(k); out.push(c);
    }
    return out.filter((c) => c.m).concat(r.shuffle(out.filter((c) => !c.m))).slice(0, n).map((c) => { const o = Object.assign({}, c); delete o.m; return o; });
  };
  const withKey = (ok, wrongs) => [Object.assign({ ok: true }, ok)].concat(wrongs);

  // ---- verifikasi numerik independen ----
  const chkAt = (f, a, expect) => {
    const l = N.limit(f, a, 0), got = (l.left + l.right) / 2, sc = Math.max(1, Math.abs(expect));
    const ok = Number.isFinite(got) && Math.abs(l.left - l.right) < 5e-3 * sc && Math.abs(got - expect) < 1e-3 * sc;
    return { ok, detail: 'Mesin mengecek numerik: f(' + fm(a - 1e-4) + ') ≈ ' + fm(l.left) + ' dan f(' + fm(a + 1e-4) + ') ≈ ' + fm(l.right) + ', mendekati ' + fm(expect) + (ok ? ' ✓' : ' ✗') };
  };
  const chkInf = (f, sx, expect) => {
    const v = N.limitInf(f, sx).values, sc = Math.max(1, Math.abs(expect)); let ok;
    if (Number.isFinite(expect)) ok = Math.abs(v[3] - expect) < 1e-3 * sc && Math.abs(v[3] - v[2]) < 1e-3 * sc;
    else ok = sg(v[3]) === sg(expect) && Math.abs(v[3]) > 1e3 && Math.abs(v[3]) > Math.abs(v[2]) && Math.abs(v[2]) > Math.abs(v[1]);
    const tail = Number.isFinite(expect) ? 'mendekati ' + fm(expect) : (expect > 0 ? 'membesar tanpa batas ke arah positif' : 'membesar tanpa batas ke arah negatif');
    return { ok, detail: 'Mesin mengecek numerik (x menuju ' + (sx < 0 ? '−∞' : '∞') + '): f(' + fm(sx * 1e3) + ') ≈ ' + fm(v[0]) + ', f(' + fm(sx * 1e6) + ') ≈ ' + fm(v[3]) + ', ' + tail + (ok ? ' ✓' : ' ✗') };
  };
  const chkPole = (f, a, side, es) => { // limit sepihak di a menuju es * tak hingga
    const v3 = f(a + side * 1e-3), v4 = N.limit(f, a, side).left;
    const ok = sg(v4) === es && Math.abs(v4) > 100 && Math.abs(v4) > 5 * Math.abs(v3);
    const short = 'f(' + fm(a + side * 1e-3) + ') ≈ ' + fm(v3) + ' dan f(' + fm(a + side * 1e-4) + ') ≈ ' + fm(v4) + ', nilainya membesar tanpa batas ke arah ' + (es > 0 ? 'positif' : 'negatif') + (ok ? ' ✓' : ' ✗');
    return { ok, detail: 'Mesin mengecek numerik: ' + short, short };
  };
  // suku c_k x^(k-n) ditulis sebagai pecahan, pangkat turun (pembagian dengan x^n)
  const divTex = (co, n) => {
    let s = '';
    for (let k = n; k >= 0; k--) {
      const c = co[k] || new Q(0); if (c.isZero()) continue;
      const neg = c.sign() < 0, ab = c.abs(), e = n - k, cs = ab.isInt() ? String(ab.n) : '\\frac{' + ab.n + '}{' + ab.d + '}';
      const body = e === 0 ? cs : '\\frac{' + cs + '}{x' + (e > 1 ? '^{' + e + '}' : '') + '}';
      s += s === '' ? (neg ? '-' : '') + body : (neg ? ' - ' : ' + ') + body;
    }
    return s || '0';
  };

  // ======================================================================= lim-tak-hingga
  const G1 = {};
  const INTU = 'Bayangkan $x$ dibuat sebesar sejuta. Pada $2x^{2}+5x$, suku $2x^{2}$ bernilai $2\\cdot10^{12}$ sedangkan $5x$ hanya $5\\cdot10^{6}$: suku berpangkat tertinggi menelan suku-suku lainnya. Jadi untuk $|x|$ sangat besar, pecahan dua polinom berperilaku seperti pecahan dua suku tertingginya, $\\frac{ax^{m}}{cx^{n}}=\\frac{a}{c}x^{m-n}$.';

  // ---- tingkat 1: derajat sama atau penyebut lebih tinggi ----
  G1[1] = (r) => {
    const tpl = r.pick(['lin', 'kuad', 'rendah', 'faktor']), dir = r.pick([1, 1, -1]);
    let nP, dP, nTex = null, fac = null, a, c;
    if (tpl === 'lin') { do { a = r.nz(-6, 6); c = r.nz(-6, 6); } while (Math.abs(a) === Math.abs(c)); nP = P.of([r.nz(-8, 8), a]); dP = P.of([r.nz(-8, 8), c]); }
    else if (tpl === 'kuad') { do { a = r.nz(-6, 6); c = r.nz(-6, 6); } while (Math.abs(a) === Math.abs(c)); nP = P.of([r.nz(-9, 9), r.int(-9, 9), a]); dP = P.of([r.nz(-9, 9), r.int(-9, 9), c]); }
    else if (tpl === 'rendah') {
      const [dn, dd] = r.pick([[1, 2], [1, 3], [2, 3]]), n0 = rco(r, dn, r.nz(-6, 6), -8, 8), d0 = rco(r, dd, r.nz(-6, 6), -8, 8); n0[0] = r.nz(-8, 8); d0[0] = r.nz(-8, 8); nP = P.of(n0); dP = P.of(d0);
    } else {
      let a1, c1; do { a1 = r.nz(-3, 3); c1 = r.nz(-3, 3); c = r.nz(-6, 6); } while (Math.abs(a1 * c1) === Math.abs(c));
      fac = [P.of([r.nz(-5, 5), a1]), P.of([r.nz(-5, 5), c1])]; nP = P.mul(fac[0], fac[1]); dP = P.of([r.nz(-8, 8), r.int(-8, 8), c]); nTex = facTex(fac);
    }
    const m = P.deg(nP), n = P.deg(dP), aQ = nP[m], cQ = dP[n], same = m === n, L = same ? aQ.div(cQ) : new Q(0), k = n - m;
    const A_ = qt(aQ), C_ = qt(cQ), ratio = qt(aQ.div(cQ)), cr = nP[0].div(dP[0]);
    const cands = same ? [
      oi(1, 'Pembilang dan penyebut memang sama-sama membesar tanpa batas (dalam nilai mutlak), tetapi dengan kecepatan sebanding karena pangkat tertingginya sama. Perbandingannya menetap di $' + ratio + '$ dan tidak ikut membesar.'),
      oq(1, 'Kamu mengira $\\frac{\\infty}{\\infty}=1$. Koefisien ikut menentukan: pembilang $\\approx ' + lt(aQ, n) + '$ dan penyebut $\\approx ' + lt(cQ, n) + '$, perbandingannya $' + ratio + '$.'),
      oq(cQ.div(aQ), 'Pembilang dan penyebut tertukar. Yang benar koefisien pembilang dibagi koefisien penyebut, yaitu $' + ratio + '$.'),
      oq(cr, 'Kamu membandingkan suku konstan ($' + nP[0].n + '$ dan $' + dP[0].n + '$), seolah-olah $x\\to0$. Saat $x$ sangat besar, suku konstan kalah jauh oleh suku berpangkat tertinggi.'),
      oq(0, 'Kamu menganggap penyebut yang membesar membuat pecahan menuju $0$. Pembilang ikut membesar dengan kecepatan sebanding, jadi pecahan tidak mengecil.'),
      dir < 0 ? oq(L.neg(), 'Kamu mengira $x$ negatif membalik tanda hasil. Pada derajat yang sama, $' + xp(n) + '$ di pembilang dan penyebut saling meniadakan, termasuk tandanya.') : null,
    ] : [
      oq(aQ.div(cQ), 'Kamu hanya membandingkan koefisien tertinggi ($' + ratio + '$), cara untuk derajat yang sama. Di sini pangkatnya berbeda, sehingga masih tersisa faktor $\\frac{1}{' + xp(k) + '}$ yang menuju $0$.'),
      oi(sg(aQ.v / cQ.v), 'Pembilang memang membesar, tetapi penyebut membesar lebih cepat (pangkat $' + n + '$ lebih tinggi daripada $' + m + '$). Pecahannya mengecil, bukan membesar.'),
      oq(1, 'Kamu mengira $\\frac{\\infty}{\\infty}=1$. Bentuk itu tak tentu: karena pangkat penyebut lebih tinggi, pecahan menuju $0$.'),
      oq(cr, 'Kamu membandingkan suku konstan ($' + nP[0].n + '$ dan $' + dP[0].n + '$), seolah-olah $x\\to0$. Saat $x$ sangat besar, suku konstan tidak menentukan.'),
    ];
    const ok = oq(L, 'Benar. ' + (same ? 'Pangkat tertinggi sama, sehingga hasilnya perbandingan koefisien: $' + qt(L) + '$.' : 'Penyebut berpangkat lebih tinggi, jadi pecahan menyusut menuju $0$.'));
    const kdiv = '\\frac{' + divTex(nP, n) + '}{' + divTex(dP, n) + '}';
    const steps = [];
    if (fac) steps.push('Kalikan dulu faktor pembilang: $' + nTex + '=' + polyT(nP) + '$.');
    steps.push('Pangkat tertinggi di penyebut adalah $' + xp(n) + '$. Bagi pembilang dan penyebut dengan $' + xp(n) + '$: $' + kdiv + '$.');
    steps.push('Untuk $x\\to' + dirTex(dir) + '$, setiap suku berbentuk $\\frac{\\text{bilangan}}{x^{k}}$ dengan $k>0$ menuju $0$. Pembilang menuju $' + (same ? A_ : '0') + '$ dan penyebut menuju $' + C_ + '$.');
    const raw = '\\frac{' + (same ? A_ : '0') + '}{' + C_ + '}';
    steps.push('Jadi limitnya $' + raw + (raw === qt(L) ? '' : '=' + qt(L)) + '$.');
    return {
      stem: 'Tentukan nilai $' + lim(dirTex(dir), '\\frac{' + (nTex || polyT(nP)) + '}{' + polyT(dP) + '}') + '$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: L.v },
      intuition: INTU + (same ? ' Pada soal ini pangkat tertinggi pembilang dan penyebut sama, jadi $' + xp(n) + '$ saling coret dan tersisa perbandingan koefisien.' : ' Pada soal ini penyebut berpangkat lebih tinggi, jadi ia membesar lebih cepat dan pecahan menyusut menuju $0$.'),
      steps,
      hints: ['Bayangkan $x$ sebesar sejuta. Suku mana yang paling menentukan nilai pembilang? Dan penyebut?', 'Bagi pembilang dan penyebut dengan pangkat tertinggi di penyebut, yaitu $' + xp(n) + '$. Suku seperti $\\frac{5}{x}$ menuju $0$ saat $|x|$ membesar.', same ? 'Setelah suku-suku itu hilang, tinggal perbandingan dua koefisien.' : 'Setelah suku-suku itu hilang, pembilang menuju $0$ sedangkan penyebut menuju bilangan bukan nol.'],
      verify: () => chkInf(fOf(nP, dP), dir, L.v),
    };
  };
  // ---- tingkat 2: pembilang berderajat lebih tinggi (tanda!), asimtot datar, polinom di -tak hingga ----
  const sgnTxt = (s) => (s < 0 ? 'negatif' : 'positif');
  const infTex = (s) => (s < 0 ? '-\\infty' : '+\\infty');
  const ox = (v, why, m) => ({ tex: 'x=' + qt(Q.c(v)), why, m });

  const t2Rasio = (r) => {
    const n = r.int(1, 2), k = r.int(1, n === 1 ? 3 : 2), m = n + k;
    let a, c, dir;
    do { a = r.nz(-5, 5); c = r.nz(-4, 4); dir = r.pick([-1, -1, 1]); } while (a === c || (dir > 0 && a > 0 && c > 0));
    const nP = P.of(rco(r, m, a, -6, 6)), dP = P.of(rco(r, n, c, -6, 6));
    const sc = sg(a) * sg(c), sx = dir < 0 && k % 2 ? -1 : 1, s = sc * sx, rat = qt(q(a, c));
    let w1;
    if (dir < 0 && k % 2) w1 = 'Kamu hanya memakai tanda koefisien ($' + rat + '$). Untuk $x\\to-\\infty$, $' + xp(k) + '$ bernilai negatif (pangkat ganjil), sehingga tanda hasilnya terbalik.';
    else if (dir < 0) w1 = 'Kamu mengira $x$ negatif otomatis membalik tanda. Padahal $' + xp(k) + '$ dengan pangkat genap selalu positif, sehingga tanda hasil mengikuti tanda $' + rat + '$.';
    else if (sc < 0) w1 = 'Satu tanda minus terlewat. Koefisien tertinggi $' + a + '$ dan $' + c + '$ berbeda tanda, jadi perbandingannya $' + rat + '$ negatif.';
    else w1 = 'Hanya tanda minus pada pembilang yang diperhatikan. Penyebut juga bertanda minus, jadi $' + rat + '$ bernilai positif.';
    const cands = [
      oi(-s, w1, true),
      oq(0, 'Aturan derajat terbalik: hasil $0$ hanya muncul bila derajat pembilang LEBIH KECIL daripada penyebut. Di sini pembilang berderajat $' + m + '$ dan penyebut $' + n + '$.'),
      oq(q(a, c), 'Kamu hanya membandingkan koefisien tertinggi ($' + a + '$ dan $' + c + '$), cara untuk derajat yang sama. Di sini sisa faktor $' + xp(k) + '$ ikut membesar tanpa batas.'),
      oq(1, 'Kamu mengira $\\frac{\\infty}{\\infty}=1$. Padahal pembilang membesar lebih cepat daripada penyebut (pangkat $' + m + '$ lawan $' + n + '$).'),
    ];
    const ok = oi(s, 'Benar. Suku dominan $' + T(S(mul(q(a, c), pow(X, k)))) + '$ membesar tanpa batas, dan tandanya ' + sgnTxt(s) + ', sehingga limitnya $' + infTex(s) + '$.');
    const topN = lt(a, m), topD = lt(c, n);
    return {
      stem: 'Tentukan nilai $' + lim(dirTex(dir), '\\frac{' + polyT(nP) + '}{' + polyT(dP) + '}') + '$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: s * Infinity },
      intuition: INTU + ' Pada soal ini pembilang berpangkat lebih tinggi, jadi ia lebih cepat membesar dan pecahan ikut membesar tanpa batas. Yang perlu dicermati tinggal tandanya: tanda koefisien dan tanda $' + xp(k) + '$ (bilangan negatif besar dipangkatkan ganjil tetap negatif, dipangkatkan genap menjadi positif).',
      steps: [
        'Untuk $|x|$ sangat besar, suku berpangkat tertinggi menentukan: pembilang $\\approx ' + topN + '$ dan penyebut $\\approx ' + topD + '$.',
        'Jadi $f(x)\\approx\\frac{' + topN + '}{' + topD + '}=' + T(S(mul(q(a, c), pow(X, k)))) + '$.',
        'Selisih pangkatnya $' + m + '-' + n + '=' + k + '>0$, jadi nilai mutlaknya membesar tanpa batas. Tinggal tanda: koefisien $' + rat + '$ bertanda ' + sgnTxt(sc) + ', dan $' + xp(k) + '$ untuk $x\\to' + dirTex(dir) + '$ bertanda ' + sgnTxt(sx) + (dir < 0 ? (k % 2 ? ' (pangkat ganjil)' : ' (pangkat genap)') : '') + '.',
        'Hasil kali tanda: ' + sgnTxt(sc) + ' \u00d7 ' + sgnTxt(sx) + ' = ' + sgnTxt(s) + ', sehingga limitnya $' + infTex(s) + '$.',
      ],
      hints: ['Untuk $|x|$ sangat besar, hanya suku berpangkat tertinggi di pembilang dan di penyebut yang berarti.', 'Dua suku itu menyatu menjadi satu suku berbentuk (koefisien)$\\cdot x^{m-n}$. Apakah pangkat $m-n$ positif, nol, atau negatif?', 'Untuk tandanya, lihat tanda koefisien lalu tanda $x^{m-n}$ pada arah $x\\to' + dirTex(dir) + '$ (pangkat genap atau ganjil?).'],
      verify: () => chkInf(fOf(nP, dP), dir, s * Infinity),
    };
  };

  const t2Datar = (r) => {
    const v = r.pick(['lin', 'kuad', 'rendah']);
    let nP, dP, L, cands, a, c, b0, d0, va = null;
    const wInv = 'Pembilang dan penyebut tertukar: asimtot datar adalah koefisien pembilang dibagi koefisien penyebut.';
    const wCon = 'Kamu membandingkan suku konstan, seolah-olah $x\\to0$. Asimtot datar ditentukan oleh perilaku di tak hingga, tempat suku berpangkat tertinggi berkuasa.';
    const wZero = 'Kamu mengira asimtot datar selalu sumbu-$x$ ($y=0$). Itu hanya terjadi bila derajat penyebut lebih besar; di sini derajatnya sama.';
    const wNone = 'Asimtot datar tidak hilang hanya karena pembilang ikut tumbuh. Bila derajat pembilang dan penyebut sama, $f(x)$ mendekati bilangan hingga saat $x\\to\\pm\\infty$.';
    if (v === 'lin') {
      do { a = r.nz(-5, 5); c = r.nz(-5, 5); b0 = r.nz(-6, 6); d0 = r.nz(-6, 6); } while (a * d0 === b0 * c || Math.abs(a) === Math.abs(c));
      nP = P.of([b0, a]); dP = P.of([d0, c]); L = q(a, c); va = q(-d0, c);
      cands = [ox(va, 'Kamu menyelesaikan penyebut $' + polyT(dP) + '=0$ dan mendapat $x=' + qt(va) + '$. Itu asimtot TEGAK. Asimtot datar berbentuk $y=L$ dan dicari dari limit saat $x\\to\\pm\\infty$.', true), oy(q(c, a), wInv), oy(q(b0, d0), wCon), oy(0, wZero)];
    } else if (v === 'kuad') {
      do { a = r.nz(-5, 5); c = r.nz(-5, 5); } while (Math.abs(a) === Math.abs(c));
      b0 = r.nz(-6, 6); d0 = sg(c) * r.int(1, 6); nP = P.of([b0, r.int(-5, 5), a]); dP = P.of([d0, 0, c]); L = q(a, c);
      cands = [oy(q(c, a), wInv, true), oy(q(b0, d0), wCon), oy(0, wZero), ot('Tidak ada asimtot datar', wNone)];
    } else {
      a = r.nz(-5, 5); c = r.nz(-5, 5); b0 = r.nz(-6, 6); d0 = sg(c) * r.int(1, 6); nP = P.of([b0, a]); dP = P.of([d0, 0, c]); L = q(0);
      cands = [oy(q(a, c), 'Kamu hanya membandingkan koefisien tertinggi ($' + a + '$ dan $' + c + '$). Itu cara untuk derajat yang sama. Di sini penyebut berderajat lebih tinggi, jadi pecahan menyusut ke $0$.', true), ot('Tidak ada asimtot datar', 'Pembilang memang tumbuh, tetapi penyebut tumbuh lebih cepat sehingga $f(x)\\to0$. Jadi sumbu-$x$ adalah asimtot datar.'), oy(q(b0, d0), wCon), oy(1, 'Kamu mengira $\\frac{\\infty}{\\infty}=1$. Pangkat penyebut lebih tinggi, jadi pecahan menuju $0$, bukan $1$.')];
    }
    const m = P.deg(nP), n = P.deg(dP), same = m === n, ok = oy(L, 'Benar. Untuk $x\\to\\pm\\infty$ nilai $f(x)$ mendekati $' + qt(L) + '$, jadi garis $y=' + qt(L) + '$ adalah asimtot datarnya.');
    const rawF = '\\frac{' + (same ? qt(nP[m]) : '0') + '}{' + qt(dP[n]) + '}', Ltex = qt(L);
    return {
      stem: 'Persamaan asimtot datar dari grafik $f(x)=\\frac{' + polyT(nP) + '}{' + polyT(dP) + '}$ adalah ...',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: L.v },
      intuition: 'Asimtot datar adalah garis mendatar yang makin didekati grafik di ujung kiri dan kanan, jadi ia tidak lain adalah jawaban limit di tak hingga: kalau $f(x)\\to L$ saat $x\\to\\pm\\infty$, garis $y=L$ adalah asimtotnya. Maka caranya sama dengan menghitung limit di tak hingga: bandingkan suku-suku berpangkat tertinggi.',
      steps: [
        'Asimtot datar $y=L$ ada bila $\\displaystyle\\lim_{x\\to\\pm\\infty}f(x)=L$ untuk bilangan hingga $L$.',
        'Pangkat tertinggi di penyebut adalah $' + xp(n) + '$. Bagi pembilang dan penyebut dengan $' + xp(n) + '$: $\\frac{' + divTex(nP, n) + '}{' + divTex(dP, n) + '}$.',
        'Saat $x\\to\\pm\\infty$, suku berbentuk $\\frac{\\text{bilangan}}{x^{k}}$ menuju $0$, sehingga $f(x)\\to' + rawF + (rawF === Ltex ? '' : '=' + Ltex) + '$ di kedua arah.',
        'Jadi asimtot datarnya $y=' + Ltex + '$.' + (va ? ' (Penyebut nol di $x=' + qt(va) + '$ memberi asimtot tegak, bukan asimtot datar.)' : ''),
      ],
      hints: ['Asimtot datar adalah garis yang didekati $f(x)$ ketika $x\\to\\pm\\infty$. Jadi hitung limit di tak hingga.', 'Bagi pembilang dan penyebut dengan pangkat tertinggi di penyebut, yaitu $' + xp(n) + '$.', same ? 'Suku-suku sisa menuju $0$; yang tertinggal perbandingan dua koefisien.' : 'Pembilang menuju $0$ sedangkan penyebut menuju bilangan bukan nol.'],
      verify: () => { const f = fOf(nP, dP), a1 = chkInf(f, 1, L.v), a2 = chkInf(f, -1, L.v); return { ok: a1.ok && a2.ok, detail: a1.detail + '; ' + a2.detail }; },
      plot: { xmin: -10, xmax: 10, ymin: L.v - 8, ymax: L.v + 8, curves: [{ f: fOf(nP, dP), label: '$f(x)$' }], hlines: [{ y: L.v, label: 'y = ' + qs(L) }], vlines: va ? [{ x: va.v, label: 'x = ' + qs(va) }] : [], caption: 'Grafik mendekati garis $y=' + Ltex + '$ di ujung kiri dan ujung kanan.' },
    };
  };

  const t2Poli = (r) => {
    const m = r.int(2, 5), dir = r.pick([-1, -1, -1, 1]); let a; do { a = r.nz(-4, 4); } while (dir > 0 && a > 0);
    const co = rco(r, m, a, -6, 6); co[0] = r.nz(-8, 8); const pP = P.of(co);
    const sx = dir < 0 && m % 2 ? -1 : 1, s = sg(a) * sx; let w1;
    if (dir < 0 && m % 2) w1 = 'Pangkat ganjil dari bilangan negatif yang sangat besar tetap negatif. Karena $' + xp(m) + '\\to-\\infty$, tanda koefisien utama $' + a + '$ terbalik pada hasil.';
    else if (dir < 0) w1 = 'Kamu mengira $x$ negatif membuat hasil negatif. Padahal $' + xp(m) + '$ dengan pangkat genap bernilai positif, jadi tanda hasil sama dengan tanda koefisien utama $' + a + '$.';
    else w1 = 'Tanda minus pada koefisien utama terlewat: $' + xp(m) + '\\to\\infty$ dan dikali $' + a + '<0$ memberi $-\\infty$.';
    const cands = [oi(-s, w1, true), oq(0, 'Kamu menganggap suku-suku saling menghapus ($\\infty-\\infty=0$). Padahal suku berpangkat tertinggi jauh lebih besar daripada yang lain, sehingga ialah yang menentukan hasil.'), oq(a, 'Kamu hanya mengambil koefisien utama $' + a + '$ dan melupakan faktor $' + xp(m) + '$ yang membesar tanpa batas.'), oq(co[0], 'Kamu mengambil suku konstan $' + co[0] + '$, seolah-olah $x=0$. Untuk $x\\to' + dirTex(dir) + '$ justru suku berpangkat tertinggi yang berkuasa.')];
    const ok = oi(s, 'Benar. Suku $' + lt(a, m) + '$ menentukan: untuk $x\\to' + dirTex(dir) + '$ nilainya $' + infTex(s) + '$.');
    return {
      stem: 'Tentukan nilai $' + lim(dirTex(dir), '\\left(' + polyT(co) + '\\right)') + '$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: s * Infinity },
      intuition: 'Polinom adalah jumlah banyak suku, tetapi saat $|x|$ sangat besar satu suku berpangkat tertinggi mengalahkan semuanya, seperti satu orang yang berteriak di tengah bisikan. Jadi nasib polinom di tak hingga sama dengan nasib suku tertingginya. Karena $x$ negatif besar bila dipangkatkan ganjil tetap negatif dan bila genap menjadi positif, tandanya harus dicermati.',
      steps: [
        'Keluarkan suku berpangkat tertinggi sebagai faktor: $' + polyT(co) + '=' + xp(m) + '\\left(' + divTex(pP, m) + '\\right)$.',
        'Untuk $|x|$ sangat besar, semua suku berbentuk $\\frac{\\text{bilangan}}{x^{k}}$ menuju $0$, sehingga isi kurung menuju $' + a + '$.',
        'Faktor $' + xp(m) + '$ untuk $x\\to' + dirTex(dir) + '$ menuju $' + infTex(sx) + '$' + (dir < 0 ? ' (pangkat ' + (m % 2 ? 'ganjil' : 'genap') + ' dari bilangan negatif besar)' : '') + '.',
        'Hasilnya $(' + a + ')\\cdot(' + infTex(sx) + ')=' + infTex(s) + '$.',
      ],
      hints: ['Suku mana yang paling berkuasa ketika $|x|$ sangat besar?', 'Keluarkan $' + xp(m) + '$ sebagai faktor dari seluruh polinom. Suku-suku sisanya menuju bilangan tetap.', 'Tentukan tanda $' + xp(m) + '$ untuk $x\\to' + dirTex(dir) + '$: pangkatnya ganjil atau genap?'],
      verify: () => chkInf(fOf(pP, P.of([1])), dir, s * Infinity),
    };
  };
  G1[2] = (r) => { const t = r.pick(['rasio', 'datar', 'poli']); return t === 'rasio' ? t2Rasio(r) : t === 'datar' ? t2Datar(r) : t2Poli(r); };
  // ---- tingkat 3: limit sepihak/dua sisi di asimtot tegak, semua asimtot, asimtot miring ----
  const lin = (c) => P.of([-c, 1]);
  const facT = (c, k = 1) => { const b = c === 0 ? 'x' : '(' + polyT([-c, 1]) + ')'; return k === 1 ? b : b + '^{' + k + '}'; };
  const sup = (side) => '^{' + (side > 0 ? '+' : '-') + '}';
  // parameter f(x) = (px+q0) / ((x-a)^k (x-b)); mis = kesalahan tanda yang masuk akal untuk limit sepihak di a
  const poleParams = (r, ks, needMis) => {
    for (;;) {
      const a = r.int(-4, 4), b = r.int(-5, 5), k = r.pick(ks), p = r.nz(-3, 3), q0 = r.int(-6, 6), side = r.pick([1, -1]);
      if (a === b) continue; const Na = p * a + q0; if (Na === 0 || p * b + q0 === 0) continue;
      const sN = sg(Na), sB = sg(a - b), sA = side > 0 ? 1 : (k % 2 ? -1 : 1), mis = [];
      if (side < 0 && k % 2) mis.push('A'); if (sB < 0) mis.push('B'); if (sN < 0) mis.push('N');
      if (needMis && !mis.length) continue;
      return { a, b, k, p, q0, side, Na, sN, sB, sA, s: sN * sB * sA, mis };
    }
  };
  const misWhy = (c, d) => {
    if (c === 'A') return 'Kamu menganggap $' + facT(d.a) + '$ bernilai positif juga di sebelah kiri $' + d.a + '$. Padahal untuk $x<' + d.a + '$ nilainya negatif (dan sangat kecil).';
    if (c === 'B') return 'Tanda faktor $' + facT(d.b) + '$ terlewat. Di dekat $x=' + d.a + '$ nilainya $' + (d.a - d.b) + '$, yaitu negatif.';
    return 'Tanda pembilang terlewat. Di dekat $x=' + d.a + '$, pembilang $' + polyT([d.q0, d.p]) + '$ bernilai $' + d.Na + '$, yaitu negatif.';
  };
  const aNote = (d, side) => side > 0 ? '$' + facT(d.a, d.k) + '$ bernilai positif dan sangat kecil (karena $x>' + d.a + '$)'
    : d.k % 2 ? '$' + facT(d.a) + '$ bernilai negatif dan sangat kecil (karena $x<' + d.a + '$)' : '$' + facT(d.a, d.k) + '$ bernilai positif dan sangat kecil (pangkat genap tidak pernah negatif)';
  const w0 = 'Kamu memperlakukan penyebut yang menuju $0$ seperti penyebut yang membesar. Justru membagi dengan bilangan yang sangat kecil menghasilkan bilangan yang sangat besar (misalnya $\\frac{1}{0{,}0001}=10\\,000$).';
  const wFin = (d) => 'Faktor $' + facT(d.a, d.k) + '$ di penyebut kamu buang seolah-olah bisa dicoret, lalu sisanya disubstitusi. Pembilang tidak punya faktor itu, sehingga penyebutnya justru menuju $0$ dan hasilnya membesar tanpa batas.';
  const INTU3 = 'Penyebut yang mendekati $0$ membuat pecahan "meledak": $\\frac{1}{0{,}001}=1000$, $\\frac{1}{0{,}000001}=1\\,000\\,000$. Jadi nilainya membesar tanpa batas, dan tinggal ditentukan tandanya dari tanda tiap faktor di sisi yang dituju. Faktor $(x-a)$ berganti tanda ketika $x$ melewati $a$, tetapi $(x-a)^{2}$ tidak.';

  const t3Sepihak = (r) => {
    const d = poleParams(r, [1, 1, 2], true), { a, b, k, p, q0, side, Na, sN, sB, sA, s } = d;
    const ex = k === 1 && r.chance(0.5), N0 = polyT([q0, p]), den = ex ? polyT(P.mul(lin(a), lin(b))) : facT(a, k) + facT(b);
    const f = (x) => (p * x + q0) / (Math.pow(x - a, k) * (x - b)), mis = r.pick(d.mis), sw = (z) => (z < 0 ? 'negatif' : 'positif');
    const cands = [oi(-s, misWhy(mis, d), true), oq(0, w0), oq(q(Na, a - b), wFin(d))];
    const ok = oi(s, 'Benar. Hasil kali tanda faktor-faktornya ' + sw(s) + ', jadi limit sepihak ini $' + infTex(s) + '$.');
    return {
      stem: 'Tentukan nilai $' + lim(a + sup(side), '\\frac{' + N0 + '}{' + den + '}') + '$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: s * Infinity },
      intuition: INTU3,
      steps: [
        'Substitusi $x=' + a + '$: pembilang $' + N0 + '$ bernilai $' + Na + '\\neq0$ sedangkan penyebut menjadi $0$. Bentuk $\\frac{\\text{bukan nol}}{0}$ berarti nilainya membesar tanpa batas ($+\\infty$ atau $-\\infty$); yang perlu ditentukan tinggal tandanya.',
        ex ? 'Faktorkan penyebut: $' + den + '=' + facT(a) + facT(b) + '$.' : 'Penyebut sudah berbentuk faktor: $' + den + '$.',
        'Untuk $x\\to' + a + sup(side) + '$ (sedikit di ' + (side > 0 ? 'kanan' : 'kiri') + ' $' + a + '$): pembilang $\\approx' + Na + '$ (' + sw(sN) + '); faktor $' + facT(b) + '\\approx' + (a - b) + '$ (' + sw(sB) + '); ' + aNote(d, side) + '.',
        'Hasil kali tanda: ' + sw(sN) + ' × ' + sw(sB) + ' × ' + sw(sA) + ' = ' + sw(s) + ', sehingga limitnya $' + infTex(s) + '$.',
      ],
      hints: ['Substitusikan $x=' + a + '$. Pembilangnya bukan nol sedangkan penyebutnya nol: apa artinya untuk nilai pecahan?', 'Tinggal menentukan tanda. Ambil $x$ sedikit di sisi yang dituju (misalnya $x=' + a + (side > 0 ? '+' : '-') + '0{,}01$) dan periksa tanda tiap faktor.', 'Kalikan tanda semua faktor: banyaknya faktor negatif yang ganjil menghasilkan hasil negatif.'],
      verify: () => chkPole(f, a, side, s),
      plot: { xmin: Math.min(a, b) - 4, xmax: Math.max(a, b) + 4, ymin: -10, ymax: 10, curves: [{ f, label: '$f(x)$' }], vlines: [{ x: a, label: 'x = ' + a }, { x: b, label: 'x = ' + b }], hlines: [{ y: 0 }], caption: 'Di dekat $x=' + a + '$ grafik ' + (s > 0 ? 'naik' : 'turun') + ' tanpa batas pada sisi ' + (side > 0 ? 'kanan' : 'kiri') + '.' },
    };
  };

  const t3Dua = (r) => {
    const d = poleParams(r, [1, 1, 3, 2, 2], false), { a, b, k, p, q0, Na, sN, sB } = d, odd = k % 2 === 1;
    const sR = sN * sB, sL = odd ? -sR : sR, f = (x) => (p * x + q0) / (Math.pow(x - a, k) * (x - b)), N0 = polyT([q0, p]), den = facT(a, k) + facT(b), sw = (z) => (z < 0 ? 'negatif' : 'positif');
    let ok, cands;
    if (odd) {
      ok = ot('Limit tidak ada', 'Benar. Limit kanan $' + infTex(sR) + '$ sedangkan limit kiri $' + infTex(sL) + '$. Karena berbeda, limit dua sisi tidak ada.');
      cands = [oi(sR, 'Itu limit kanan ($x\\to' + a + '^{+}$). Limit dua sisi baru ada bila limit kiri sama dengan limit kanan, sedangkan limit kirinya $' + infTex(sL) + '$.', true), oi(sL, 'Itu limit kiri ($x\\to' + a + '^{-}$). Limit kanannya $' + infTex(sR) + '$, berbeda, sehingga limit dua sisi tidak ada.', true), oq(0, w0), oq(q(Na, a - b), wFin(d))];
    } else {
      ok = oi(sR, 'Benar. Kedua sisi sama-sama menuju $' + infTex(sR) + '$ karena $' + facT(a, k) + '$ tidak pernah negatif, jadi limitnya $' + infTex(sR) + '$.');
      cands = [ot('Limit tidak ada', 'Kiri dan kanan sama-sama menuju $' + infTex(sR) + '$, jadi perilakunya pasti dan limitnya ditulis $' + infTex(sR) + '$. "Tidak ada" dipakai bila limit kiri dan limit kanan berbeda.', true), sB < 0 ? oi(-sR, misWhy('B', d)) : sN < 0 ? oi(-sR, misWhy('N', d)) : null, oq(0, w0), oq(q(Na, a - b), wFin(d))];
    }
    const sd = (side) => 'pembilang ' + sw(sN) + ', faktor $' + facT(b) + '$ ' + sw(sB) + ', faktor $' + facT(a, k) + '$ ' + (side > 0 || !odd ? 'positif' : 'negatif');
    return {
      stem: 'Tentukan nilai $' + lim(a, '\\frac{' + N0 + '}{' + den + '}') + '$. (Tulis $\\infty$ atau $-\\infty$ bila kedua sisi menuju tak hingga yang sama, dan "tidak ada" bila limit kiri dan limit kanannya berbeda.)',
      options: withKey(ok, choose(r, ok, cands)),
      typed: odd ? { kind: 'text', accept: ['tidak ada', 'limit tidak ada', 'limitnya tidak ada', 'tidak ada limit', 'tak ada', 'DNE'] } : { kind: 'number', value: sR * Infinity },
      intuition: 'Limit dua sisi menuntut jawaban yang sama saat kamu datang dari kanan dan dari kiri, seperti dua orang yang berjalan menuju titik yang sama dari arah berlawanan dan harus melaporkan ketinggian yang sama. Di dekat penyebut nol, nilainya meledak, sehingga yang menentukan hanyalah tanda. Faktor $(x-a)$ berganti tanda ketika $x$ melewati $a$, tetapi $(x-a)^{2}$ tidak: itu sebabnya pangkat genap dan ganjil memberi hasil yang berbeda.',
      steps: [
        'Di $x=' + a + '$ penyebut bernilai $0$ sedangkan pembilang $' + Na + '\\neq0$, sehingga $|f(x)|$ membesar tanpa batas di kedua sisi. Yang perlu dicek adalah tandanya dari kanan dan dari kiri.',
        'Dari kanan ($x\\to' + a + '^{+}$): ' + sd(1) + '. Hasil kali tanda ' + sw(sR) + ', jadi menuju $' + infTex(sR) + '$.',
        'Dari kiri ($x\\to' + a + '^{-}$): ' + sd(-1) + '. Hasil kali tanda ' + sw(sL) + ', jadi menuju $' + infTex(sL) + '$.',
        odd ? 'Limit kiri ($' + infTex(sL) + '$) berbeda dari limit kanan ($' + infTex(sR) + '$), jadi limit dua sisi tidak ada.' : 'Kedua sisi sama-sama menuju $' + infTex(sR) + '$, jadi limitnya $' + infTex(sR) + '$.',
      ],
      hints: ['Substitusi memberi pembilang bukan nol dibagi nol: nilainya membesar tanpa batas. Pertanyaannya, ke arah mana?', 'Hitung tandanya dari kanan ($x=' + a + '+0{,}01$) dan dari kiri ($x=' + a + '-0{,}01$) secara terpisah.', 'Bandingkan kedua hasil: bila sama, itulah limitnya; bila berbeda, limit dua sisi tidak ada.'],
      verify: () => { const v1 = chkPole(f, a, 1, sR), v2 = chkPole(f, a, -1, sL); return { ok: v1.ok && v2.ok, detail: 'Mesin mengecek numerik. Dari kanan: ' + v1.short + '. Dari kiri: ' + v2.short + '.' }; },
      plot: { xmin: Math.min(a, b) - 4, xmax: Math.max(a, b) + 4, ymin: -10, ymax: 10, curves: [{ f, label: '$f(x)$' }], vlines: [{ x: a, label: 'x = ' + a }, { x: b, label: 'x = ' + b }], hlines: [{ y: 0 }] },
    };
  };
  // ---- f = (x-h)(αx+β) / ((x-h)(x-a)): lubang di x=h, asimtot tegak x=a, asimtot datar y=α ----
  const holeFn = (r) => {
    let h, a, al, be;
    do { h = r.int(-4, 4); a = r.int(-4, 4); al = r.pick([1, 2, 3, -1, -2]); be = r.int(-6, 6); } while (h === a || al * a + be === 0 || al * h + be === 0);
    const nP = P.mul(lin(h), P.of([be, al])), dP = P.mul(lin(h), lin(a));
    return { h, a, al, be, nP, dP, f: fOf(nP, dP), yh: q(al * h + be, h - a) };
  };
  const big = (f, x) => Math.abs(f(x + 1e-4)) > 100 && Math.abs(f(x - 1e-4)) > 100;
  const sp = (z) => (z < 0 ? '(' + z + ')' : String(z));

  const t3Tegak = (r) => {
    let d; do { d = holeFn(r); } while (new Set([d.h, -d.be / d.al, d.al, -d.a, d.a].map((v) => Math.round(v * 1e6))).size < 5);
    const { h, a, al, be, nP, dP, f, yh } = d, Na = al * a + be;
    const cands = [
      oq(h, 'Kamu memilih akar penyebut yang juga akar pembilang. Faktor $' + facT(h) + '$ ada di pembilang dan di penyebut sehingga tercoret: di $x=' + h + '$ grafik hanya berlubang, bukan asimtot tegak.', true),
      oq(q(-be, al), 'Kamu menyelesaikan pembilang ($' + polyT([be, al]) + '=0$). Akar pembilang adalah titik potong dengan sumbu-$x$, bukan asimtot tegak.'),
      oq(al, 'Itu nilai asimtot datar ($y=' + al + '$), bukan asimtot tegak. Asimtot tegak berasal dari penyebut yang menuju $0$.'),
      oq(-a, 'Tanda terbalik saat menyelesaikan $' + polyT(lin(a)) + '=0$: hasilnya $x=' + a + '$, bukan $x=' + (-a) + '$.'),
    ];
    const ok = oq(a, 'Benar. Faktor $' + facT(h) + '$ tercoret (hanya lubang). Di $x=' + a + '$ penyebut nol sedangkan pembilang semula bernilai $' + P.eval(nP, a).v + '\\neq0$.');
    return {
      stem: 'Grafik $f(x)=\\frac{' + polyT(nP) + '}{' + polyT(dP) + '}$ memiliki tepat satu asimtot tegak, yaitu garis $x=k$. Tentukan nilai $k$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: a },
      intuition: 'Asimtot tegak lahir dari pembagian dengan nol yang "tidak bisa dihindari". Kalau penyebut nol tetapi pembilang ikut nol dengan faktor yang sama, faktor itu bisa dicoret dan masalahnya hilang: grafik hanya bolong satu titik. Kalau pembilang tidak ikut nol, pecahan meledak ke tak hingga dan muncul dinding tegak (asimtot). Jadi periksa pembilang di setiap akar penyebut.',
      steps: [
        'Penyebut: $' + polyT(dP) + '=' + facT(h) + facT(a) + '$, bernilai nol di $x=' + h + '$ dan $x=' + a + '$. Keduanya hanya kandidat asimtot tegak.',
        'Periksa pembilang $' + polyT(nP) + '$ di tiap kandidat: di $x=' + h + '$ nilainya $0$ (pembilang ikut nol), sedangkan di $x=' + a + '$ nilainya $' + P.eval(nP, a).v + '\\neq0$.',
        'Di $x=' + h + '$ pembilang dan penyebut sama-sama memuat faktor $' + facT(h) + '$, sehingga $f(x)=\\frac{' + polyT([be, al]) + '}{' + polyT(lin(a)) + '}$ untuk $x\\neq' + h + '$. Grafik hanya berlubang di titik $(' + h + ',' + qt(yh) + ')$.',
        'Di $x=' + a + '$ penyebutnya tetap nol padahal pembilangnya tidak, sehingga $|f(x)|$ membesar tanpa batas: asimtot tegak $x=' + a + '$. Jadi $k=' + a + '$.',
      ],
      hints: ['Cari dulu nilai $x$ yang membuat penyebut nol. Ada dua kandidat.', 'Untuk tiap kandidat, periksa apakah pembilang ikut bernilai nol di titik itu.', 'Bila pembilang ikut nol, faktornya tercoret dan hanya menyisakan lubang. Asimtot tegak berasal dari kandidat yang pembilangnya tidak nol.'],
      verify: () => { const hv = chkAt(f, h, yh.v), ok1 = big(f, a); const o = ok1 && hv.ok; return { ok: o, detail: 'Mesin mengecek numerik: di dekat x = ' + fm(a) + ' nilai |f| membesar (f(' + fm(a + 1e-4) + ') ≈ ' + fm(f(a + 1e-4)) + '); di dekat x = ' + fm(h) + ' nilainya tenang mendekati ' + fm(yh.v) + ' (f(' + fm(h + 1e-4) + ') ≈ ' + fm(f(h + 1e-4)) + '), jadi hanya lubang' + (o ? ' ✓' : ' ✗') }; },
      plot: { xmin: Math.min(h, a) - 5, xmax: Math.max(h, a) + 5, ymin: al - 8, ymax: al + 8, curves: [{ f, label: '$f(x)$' }], vlines: [{ x: a, label: 'x = ' + a }], hlines: [{ y: al, label: 'y = ' + al }], points: [{ x: h, y: yh.v, label: 'lubang' }], caption: 'Di $x=' + h + '$ grafik berlubang; di $x=' + a + '$ ada asimtot tegak.' },
    };
  };

  const asyTex = (vas, ha) => vas.slice().sort((u, v) => u - v).map((v) => 'x=' + v).concat(ha === null ? [] : ['y=' + qt(ha)]).join(',\\ ');
  const ostr = (tex, why, m) => ({ tex, why, m });
  const t3Semua = (r) => {
    let d, vas, ha, hole = null, deg2 = false, al = 0, nP1 = 0;
    if (r.chance(0.5)) { d = holeFn(r); vas = [d.a]; ha = q(d.al); hole = d.h; al = d.al; deg2 = true; }
    else {
      let a, b, nP;
      for (;;) {
        a = r.int(-4, 3); b = r.int(a + 1, 4); deg2 = r.chance(0.5); al = deg2 ? r.pick([1, 2, 3, -1, -2]) : 0;
        nP = deg2 ? P.of([r.int(-6, 6), r.int(-5, 5), al]) : P.of([r.int(-6, 6), r.nz(-3, 3)]);
        if (!P.eval(nP, a).isZero() && !P.eval(nP, b).isZero()) break;
      }
      const dP = P.mul(lin(a), lin(b)); d = { a, b, nP, dP, f: fOf(nP, dP) }; vas = [a, b]; ha = deg2 ? q(al) : new Q(0); nP1 = deg2 ? 0 : nP[1].v;
    }
    const cands = [], wInv = 'Pembilang dan penyebut tertukar saat mencari asimtot datar: yang benar koefisien pembilang dibagi koefisien penyebut.', wZero = 'Kamu mengira asimtot datar selalu sumbu-$x$ ($y=0$). Itu hanya benar bila derajat penyebut lebih besar; di sini derajat pembilang dan penyebut sama.';
    if (hole !== null) {
      cands.push(ostr(asyTex(vas.concat(hole), ha), 'Kamu menghitung $x=' + hole + '$ sebagai asimtot tegak. Faktor $' + facT(hole) + '$ ada di pembilang dan di penyebut sehingga tercoret: grafik hanya berlubang di $x=' + hole + '$.', true));
      cands.push(ostr(asyTex([hole], ha), 'Faktor yang tercoret hanya menyisakan lubang di $x=' + hole + '$. Asimtot tegak berasal dari faktor penyebut yang tidak tercoret, yaitu $x=' + vas[0] + '$.'));
      cands.push(ostr(asyTex(vas, null), 'Asimtot datar terlewat: derajat pembilang dan penyebut sama, jadi $f(x)\\to' + al + '$ dan ada asimtot datar $y=' + al + '$.'));
    } else {
      cands.push(ostr(asyTex(vas, null), 'Asimtot datar terlewat. ' + (deg2 ? 'Derajat pembilang dan penyebut sama (2), sehingga $f(x)\\to' + al + '$ dan ada asimtot datar $y=' + al + '$.' : 'Pembilang berderajat lebih rendah daripada penyebut, sehingga $f(x)\\to0$ dan sumbu-$x$ ($y=0$) adalah asimtot datar.'), true));
      cands.push(ostr(asyTex([vas[0]], ha), 'Satu akar penyebut terlewat: penyebut $' + facT(vas[0]) + facT(vas[1]) + '$ bernilai nol di $x=' + vas[0] + '$ dan di $x=' + vas[1] + '$, dan pembilang tidak nol di keduanya.'));
    }
    if (deg2) cands.push(Math.abs(al) !== 1 ? ostr(asyTex(vas, q(1, al)), wInv) : ostr(asyTex(vas, q(0)), wZero));
    else cands.push(ostr(asyTex(vas, q(nP1)), 'Kamu memakai aturan derajat sama (perbandingan koefisien tertinggi, $' + nP1 + '$). Padahal pembilang berderajat lebih rendah, sehingga asimtot datarnya $y=0$.'));
    cands.push(ostr(asyTex(vas.map((v) => -v), ha), 'Tanda terbalik saat menyelesaikan penyebut $=0$: akar penyebutnya $x=' + vas.join('$ dan $x=') + '$, bukan lawannya.'));
    const ok = ostr(asyTex(vas, ha), hole !== null ? 'Benar. Asimtot tegak hanya $x=' + vas[0] + '$ (faktor $' + facT(hole) + '$ tercoret dan hanya meninggalkan lubang), dan asimtot datarnya $y=' + al + '$.' : 'Benar. Penyebut nol di $x=' + vas[0] + '$ dan $x=' + vas[1] + '$ tanpa menolkan pembilang, dan $f(x)\\to' + qt(ha) + '$ di tak hingga.');
    const f = d.f, nm = hole !== null ? polyT(d.nP) : polyT(d.nP), dm = polyT(d.dP);
    const steps = hole !== null ? [
      'Faktorkan: pembilang $' + nm + '=' + facT(hole) + '(' + polyT([d.be, d.al]) + ')$ dan penyebut $' + dm + '=' + facT(hole) + facT(vas[0]) + '$.',
      'Faktor $' + facT(hole) + '$ muncul di keduanya sehingga tercoret: $f(x)=\\frac{' + polyT([d.be, d.al]) + '}{' + polyT(lin(vas[0])) + '}$ untuk $x\\neq' + hole + '$. Di $x=' + hole + '$ grafik hanya berlubang, bukan asimtot.',
      'Asimtot tegak: penyebut yang tersisa nol di $x=' + vas[0] + '$ sedangkan pembilangnya bukan nol. Jadi $x=' + vas[0] + '$.',
      'Asimtot datar: derajat pembilang sama dengan derajat penyebut, sehingga $\\lim_{x\\to\\pm\\infty}f(x)=\\frac{' + al + '}{1}=' + al + '$. Jadi $y=' + al + '$.',
    ] : [
      'Penyebut $' + dm + '=' + facT(vas[0]) + facT(vas[1]) + '$ nol di $x=' + vas[0] + '$ dan $x=' + vas[1] + '$. Pembilang bernilai ' + fm(P.eval(d.nP, vas[0]).v) + ' dan ' + fm(P.eval(d.nP, vas[1]).v) + ' di titik-titik itu (bukan nol), jadi keduanya asimtot tegak.',
      deg2 ? 'Derajat pembilang dan penyebut sama (2): $\\lim_{x\\to\\pm\\infty}f(x)=\\frac{' + al + '}{1}=' + al + '$, jadi asimtot datar $y=' + al + '$.' : 'Pembilang berderajat 1, lebih rendah daripada penyebut (2): $f(x)\\to0$, jadi asimtot datar $y=0$.',
      'Derajat pembilang tidak lebih besar satu dari penyebut, jadi tidak ada asimtot miring.',
    ];
    return {
      stem: 'Semua asimtot dari grafik $f(x)=\\frac{' + nm + '}{' + dm + '}$ adalah ...',
      options: withKey(ok, choose(r, ok, cands)),
      typed: null,
      intuition: 'Asimtot adalah garis yang makin dekat ke grafik. Ada tiga sumber: penyebut nol yang tidak ikut menolkan pembilang (asimtot tegak), perilaku di tak hingga (asimtot datar bila hasilnya bilangan hingga), dan bila derajat pembilang lebih besar satu, garis miring. Faktor yang muncul di pembilang dan penyebut sekaligus hanya membuat lubang.',
      steps,
      hints: ['Mulai dari penyebut: nilai $x$ mana yang membuatnya nol? Untuk tiap nilai itu, periksa juga pembilangnya.', 'Bila pembilang ikut nol, faktor itu tercoret dan hanya meninggalkan lubang. Hanya penyebut yang tetap nol yang memberi asimtot tegak.', 'Asimtot datar: bandingkan derajat pembilang dan penyebut (limit di tak hingga).'],
      verify: () => {
        let o = vas.every((v) => big(f, v)); const det = ['di dekat ' + vas.map((v) => 'x = ' + fm(v)).join(' dan ') + ' nilai |f| membesar (f(' + fm(vas[0] + 1e-4) + ') ≈ ' + fm(f(vas[0] + 1e-4)) + ')'];
        if (hole !== null) { o = o && chkAt(f, hole, d.yh.v).ok; det.push('di dekat x = ' + fm(hole) + ' nilainya tenang mendekati ' + fm(d.yh.v) + ' (hanya lubang)'); }
        o = o && chkInf(f, 1, ha.v).ok && chkInf(f, -1, ha.v).ok; det.push('untuk x menuju ±∞ nilainya mendekati ' + fm(ha.v) + ' (f(1000000) ≈ ' + fm(f(1e6)) + ', f(−1000000) ≈ ' + fm(f(-1e6)) + ')');
        return { ok: o, detail: 'Mesin mengecek numerik: ' + det.join('; ') + (o ? ' ✓' : ' ✗') };
      },
      plot: { xmin: Math.min.apply(null, vas.concat(hole === null ? [] : [hole])) - 5, xmax: Math.max.apply(null, vas.concat(hole === null ? [] : [hole])) + 5, ymin: ha.v - 8, ymax: ha.v + 8, curves: [{ f, label: '$f(x)$' }], vlines: vas.map((v) => ({ x: v, label: 'x = ' + v })), hlines: [{ y: ha.v, label: 'y = ' + qs(ha) }], points: hole === null ? [] : [{ x: hole, y: d.yh.v, label: 'lubang' }] },
    };
  };

  const t3Miring = (r) => {
    const m = r.nz(-3, 3), a = r.nz(-4, 4), n = r.int(-6, 6), R = r.nz(-9, 9), be = n - a * m, ga = R - a * n;
    const nP = P.of([ga, be, m]), dP = lin(a), f = fOf(nP, dP), ln = (mm, nn) => S(add(mul(mm, X), nn)), okA = ln(m, n);
    const cands = [
      { ast: ln(m, be), why: 'Kamu membagi dengan $x$ saja dan mengabaikan konstanta pada penyebut $' + polyT(dP) + '$. Pembagi yang benar adalah $' + polyT(dP) + '$ (akarnya $x=' + a + '$).', m: true },
      { ast: ln(m, be - m * a), why: 'Tanda $' + a + '$ terbalik saat pembagian: penyebut $' + polyT(dP) + '$ berarti pembagi memakai $x=' + a + '$, bukan $x=' + (-a) + '$.' },
      { ast: ln(m, n + R), why: 'Sisa pembagian $' + R + '$ ikut kamu masukkan ke garis. Sisa itu justru menjadi $\\frac{' + R + '}{' + polyT(dP) + '}$ yang menuju $0$, jadi tidak ikut membentuk asimtot.' },
      { ast: num(m), why: 'Kamu memakai aturan asimtot datar ($y=' + m + '$, perbandingan koefisien tertinggi). Karena derajat pembilang lebih besar satu dari penyebut, asimtotnya miring, bukan datar.' },
    ];
    const ok = Object.assign({ ast: okA, ok: true }, { why: 'Benar. Hasil bagi $' + T(okA) + '$ adalah garis yang didekati grafik saat $x\\to\\pm\\infty$ karena sisanya $\\frac{' + R + '}{' + polyT(dP) + '}\\to0$.' });
    const lo = Math.min(m * (a - 8) + n, m * (a + 8) + n) - 5, hi = Math.max(m * (a - 8) + n, m * (a + 8) + n) + 5;
    return {
      stem: 'Persamaan asimtot miring dari grafik $f(x)=\\frac{' + polyT(nP) + '}{' + polyT(dP) + '}$ adalah $y=\\dots$',
      vars: ['x'],
      options: [ok].concat(choose(r, { ast: okA }, cands)),
      typed: { kind: 'expr', ast: okA, vars: ['x'] },
      intuition: 'Pecahan biasa seperti $\\frac{17}{5}=3+\\frac25$ punya "bagian bulat" dan sisa kecil. Pecahan polinom bekerja sama: bagian bulatnya berupa polinom (di sini sebuah garis) dan sisanya $\\frac{R}{x-a}$ menyusut menuju $0$ untuk $|x|$ besar. Maka grafik makin menempel pada garis bagian bulat itu, yaitu asimtot miring, yang muncul bila pembilang berderajat tepat satu lebih tinggi daripada penyebut.',
      steps: [
        'Derajat pembilang ($2$) lebih besar tepat satu dari derajat penyebut ($1$), jadi ada asimtot miring. Carilah dengan membagi pembilang oleh penyebut.',
        'Pembagian dengan Horner memakai $x=' + a + '$ pada koefisien $' + [m, be, ga].join(',\\ ') + '$: turunkan $' + m + '$; lalu $' + sp(m) + '\\cdot' + sp(a) + '+' + sp(be) + '=' + n + '$; lalu $' + sp(n) + '\\cdot' + sp(a) + '+' + sp(ga) + '=' + R + '$.',
        'Hasil bagi $' + T(okA) + '$ dan sisa $' + R + '$, sehingga $f(x)=' + T(okA) + '+\\frac{' + R + '}{' + polyT(dP) + '}$.',
        'Saat $x\\to\\pm\\infty$, $\\frac{' + R + '}{' + polyT(dP) + '}\\to0$, sehingga $f(x)\\to ' + T(okA) + '$. Asimtot miringnya $y=' + T(okA) + '$ (dan $x=' + a + '$ adalah asimtot tegak karena sisanya tidak nol).',
      ],
      hints: ['Bandingkan derajat pembilang dan penyebut. Selisihnya satu: apa artinya untuk bentuk asimtot?', 'Bagi pembilang dengan $' + polyT(dP) + '$ (pembagian bersusun atau Horner) dan tulis $f(x)=\\text{hasil bagi}+\\frac{\\text{sisa}}{' + polyT(dP) + '}$.', 'Suku sisa menuju $0$ untuk $|x|$ besar. Yang tertinggal, hasil baginya, adalah garis asimtot.'],
      verify: () => {
        const g = (x) => f(x) - (m * x + n), i1 = chkInf(g, 1, 0), i2 = chkInf(g, -1, 0), bg = big(f, a), o = i1.ok && i2.ok && bg;
        return { ok: o, detail: 'Mesin mengecek numerik: selisih f(x) − (' + T(okA).replace(/-/g, '−') + ') bernilai ≈ ' + fm(g(1e6)) + ' di x = 1000000 dan ≈ ' + fm(g(-1e6)) + ' di x = −1000000 (menuju 0), jadi garis itu asimtot miring; di dekat x = ' + fm(a) + ' nilai |f| membesar' + (o ? ' ✓' : ' ✗') };
      },
      plot: { xmin: a - 8, xmax: a + 8, ymin: lo, ymax: hi, curves: [{ f, label: '$f(x)$' }, { f: (x) => m * x + n, label: 'asimtot miring' }], vlines: [{ x: a, label: 'x = ' + a }], caption: 'Grafik makin menempel pada garis putus-putus hijau $y=' + T(okA) + '$ di ujung kiri dan kanan.' },
    };
  };
  G1[3] = (r) => r.pick([t3Sepihak, t3Dua, t3Tegak, t3Semua, t3Miring])(r);
  // <<FIN3>>

  // ======================================================================= lim-akar
  const G2 = {};
  const linT = (p, a) => (p > 0 ? polyT([a, p]) : (a === 0 ? '-' : a + ' - ') + (p === -1 ? '' : -p) + 'x');
  const sqT = (p, a) => '\\sqrt{' + linT(p, a) + '}';
  const wZero0 = 'Kamu menganggap $\\frac{0}{0}=0$. Bentuk itu tak tentu: setelah dikalikan sekawan, ada faktor $(x-c)$ yang dicoret dan hasilnya bisa bilangan lain.';
  const noLim = (L) => ot('Limit tidak ada', 'Bentuk $\\frac{0}{0}$ bukan berarti limit tidak ada. Setelah dikalikan sekawan dan faktor yang sama dicoret, limitnya justru ada: $' + L + '$.');
  const INTU_A = 'Akar di pembilang terasa rumit, padahal ia menyembunyikan faktor yang sama dengan penyebut, itulah sebabnya substitusi memberi $\\frac{0}{0}$. Kuncinya identitas $(u-v)(u+v)=u^{2}-v^{2}$: mengalikan dengan "sekawan" (tanda di tengah dibalik) menghilangkan akar dan memunculkan faktor yang bisa dicoret.';

  // ---- tingkat 1: (akar - b)/(x - c) ----
  G2[1] = (r) => {
    let p, b, c, a, so;
    do { p = r.pick([1, 1, 2, 3, -1]); b = r.int(1, 5); c = r.int(-5, 5); a = b * b - p * c; so = r.pick([1, 1, -1]); } while (Math.abs(a) > 15 || (p < 0 && a <= 0));
    const R = linT(p, a), Rs = '\\sqrt{' + R + '}', L = q(so * p, 2 * b), Lt = qt(L), den = polyT([-c, 1]), pc = T(S(mul(so * p, add(X, -c))));
    const f = (x) => so * (Math.sqrt(p * x + a) - b) / (x - c);
    const cands = [
      oq(0, wZero0, true),
      Math.abs(p) > 1 ? oq(q(so, 2 * b), 'Pembilang setelah sekawan adalah $' + pc + '$, jadi faktor $' + p + '$ ikut tersisa. Kamu mengira pembilangnya hanya $(x-' + sp(c) + ')$ dan melupakan koefisien $x$ di dalam akar.', true) : null,
      noLim(Lt),
      oq(q(so * p, b), 'Di penyebut hasil sekawan, ' + (so > 0 ? '$' + Rs + '+' + b + '$' : '$' + b + '+' + Rs + '$') + ' bernilai $' + b + '+' + b + '=' + 2 * b + '$ di $x=' + c + '$, bukan $' + b + '$.'),
      oq(L.neg(), 'Tanda terbalik: urutan pengurangan saat menyusun pembilang sekawan tertukar, sehingga hasilnya berlawanan tanda.'),
    ];
    const ok = oq(L, 'Benar. Setelah dikalikan sekawan dan $(x-' + sp(c) + ')$ dicoret, tersisa $\\frac{' + (so * p) + '}{' + (so > 0 ? Rs + '+' + b : b + '+' + Rs) + '}$, bernilai $' + Lt + '$ di $x=' + c + '$.');
    const num0 = so > 0 ? Rs + '-' + b : b + '-' + Rs, conj = so > 0 ? Rs + '+' + b : b + '+' + Rs;
    return {
      stem: 'Tentukan nilai $' + lim(c, '\\frac{' + num0.replace('-', ' - ') + '}{' + den + '}') + '$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: L.v },
      intuition: INTU_A,
      steps: [
        'Substitusi $x=' + c + '$: ' + (so > 0 ? '$\\sqrt{' + b * b + '}-' + b + '=0$' : '$' + b + '-\\sqrt{' + b * b + '}=0$') + ' dan penyebut $' + den + '=0$, jadi bentuknya $\\frac{0}{0}$.',
        'Kalikan pembilang dan penyebut dengan sekawan $' + conj + '$: pembilang menjadi ' + (so > 0 ? '$(' + R + ')-' + b * b + '$' : '$' + b * b + '-(' + R + ')$') + '.',
        'Sederhanakan: ' + (so > 0 ? '$(' + R + ')-' + b * b + '=' + pc + '$' : '$' + b * b + '-(' + R + ')=' + pc + '$') + '. Faktor $' + den + '$ muncul di pembilang dan dicoret, tersisa $\\frac{' + (so * p) + '}{' + conj + '}$.',
        'Substitusi $x=' + c + '$: $\\frac{' + (so * p) + '}{' + (so > 0 ? '\\sqrt{' + b * b + '}+' + b : b + '+\\sqrt{' + b * b + '}') + '}=\\frac{' + (so * p) + '}{' + 2 * b + '}=' + Lt + '$.',
      ],
      hints: ['Substitusi dulu. Kalau hasilnya $\\frac{0}{0}$, jangan berhenti: ada faktor $(x-' + sp(c) + ')$ yang tersembunyi di balik akar.', 'Kalikan pembilang dan penyebut dengan sekawan pembilang (balik tanda di tengah). Ingat $(u-v)(u+v)=u^{2}-v^{2}$.', 'Setelah pembilang disederhanakan, coret faktor $(x-' + sp(c) + ')$ lalu substitusi $x=' + c + '$ pada sisanya.'],
      verify: () => chkAt(f, c, L.v),
      plot: { xmin: c - 4, xmax: c + 5, curves: [{ f, label: '$f(x)$' }], points: [{ x: c, y: L.v, label: 'limit' }], caption: 'Di $x=' + c + '$ fungsi tidak terdefinisi, tetapi nilainya mendekati $' + Lt + '$ dari kedua sisi.' },
    };
  };

  // ---- tingkat 2: dua akar, sekawan di penyebut, penyebut kuadrat ----
  const t2Dua = (r) => {
    let p, rr, m, c, a, d;
    do { p = r.nz(-3, 3); rr = r.nz(-3, 3); m = r.int(1, 4); c = r.int(-4, 4); a = m * m - p * c; d = m * m - rr * c; } while (p === rr || Math.abs(a) > 14 || Math.abs(d) > 14);
    const L = q(p - rr, 2 * m), Lt = qt(L), R1 = linT(p, a), R2 = linT(rr, d), den = polyT([-c, 1]), s1 = '\\sqrt{' + R1 + '}', s2 = '\\sqrt{' + R2 + '}', top = T(S(add(mul(p - rr, X), a - d))), fac = T(S(mul(p - rr, add(X, -c))));
    const f = (x) => (Math.sqrt(p * x + a) - Math.sqrt(rr * x + d)) / (x - c);
    const cands = [
      oq(0, 'Kamu menganggap $\\sqrt{' + m * m + '}-\\sqrt{' + m * m + '}=0$ sehingga hasilnya $0$. Penyebutnya juga nol, jadi bentuknya $\\frac{0}{0}$ dan harus diselesaikan dengan sekawan.', true),
      oq(q(p - rr, m), 'Penyebut sekawan $' + s1 + '+' + s2 + '$ di $x=' + c + '$ bernilai $' + m + '+' + m + '=' + 2 * m + '$, bukan $' + m + '$.'),
      oq(q(rr - p, 2 * m), 'Pembilang sekawan adalah $(' + R1 + ')-(' + R2 + ')$. Kamu mengurangkan dengan urutan tertukar, sehingga hasilnya berlawanan tanda.'),
      oq(q(p + rr, 2 * m), 'Koefisien $x$ pada kedua akar kamu jumlahkan, padahal pembilang sekawan adalah selisih $(' + R1 + ')-(' + R2 + ')$.'),
      oq(q(p - rr, 2 * m * m), 'Di penyebut, $\\sqrt{' + m * m + '}$ bernilai $' + m + '$, bukan $' + m * m + '$. Kamu lupa mengakarkan.'),
      noLim(Lt),
    ];
    const ok = oq(L, 'Benar. Setelah sekawan dan pencoretan, tersisa $\\frac{' + (p - rr) + '}{' + s1 + '+' + s2 + '}$ yang bernilai $\\frac{' + (p - rr) + '}{' + 2 * m + '}=' + Lt + '$ di $x=' + c + '$.');
    return {
      stem: 'Tentukan nilai $' + lim(c, '\\frac{' + s1 + ' - ' + s2 + '}{' + den + '}') + '$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: L.v },
      intuition: INTU_A + ' Di sini ada dua akar, jadi sekawannya adalah penjumlahan kedua akar itu.',
      steps: [
        'Substitusi $x=' + c + '$: $\\sqrt{' + m * m + '}-\\sqrt{' + m * m + '}=0$ dan penyebut $0$, jadi $\\frac{0}{0}$.',
        'Kalikan dengan sekawan $' + s1 + '+' + s2 + '$: pembilang menjadi $(' + R1 + ')-(' + R2 + ')=' + top + '$.',
        'Faktorkan: $' + top + '=' + fac + '$. Faktor $' + den + '$ dicoret, tersisa $\\frac{' + (p - rr) + '}{' + s1 + '+' + s2 + '}$.',
        'Substitusi $x=' + c + '$: $\\frac{' + (p - rr) + '}{\\sqrt{' + m * m + '}+\\sqrt{' + m * m + '}}=\\frac{' + (p - rr) + '}{' + 2 * m + '}=' + Lt + '$.',
      ],
      hints: ['Substitusi memberi $\\frac{0}{0}$. Faktor $' + den + '$ tersembunyi di balik kedua akar.', 'Kalikan pembilang dan penyebut dengan sekawan, yaitu kedua akar dijumlahkan.', 'Pembilang menjadi selisih isi akar. Faktorkan, coret $' + den + '$, lalu substitusi.'],
      verify: () => chkAt(f, c, L.v),
    };
  };

  const t2Peny = (r) => {
    const sub = r.pick(['kuad', 'geser', 'geser', 'bukan']);
    if (sub === 'bukan') {
      const c = r.pick([2, 3, 5, 6, 7]), sc = sqrt(num(c)), L = S(mul(2, sc)), f = (x) => (x - c) / (Math.sqrt(x) - Math.sqrt(c));
      const cands = [
        { ast: num(0), why: 'Substitusi memberi $\\frac{0}{0}$, bukan $0$. Bentuk itu harus diselesaikan dengan sekawan penyebut $\\sqrt{x}+\\sqrt{' + c + '}$.', m: true },
        { ast: sc, why: 'Sisa setelah sekawan adalah $\\sqrt{x}+\\sqrt{' + c + '}$. Di $x=' + c + '$ keduanya bernilai $\\sqrt{' + c + '}$, jadi jumlahnya $2\\sqrt{' + c + '}$, bukan $\\sqrt{' + c + '}$.' },
        { ast: S(div(1, mul(2, sc))), why: 'Sekawan penyebut dikalikan ke pembilang, jadi $\\sqrt{x}+\\sqrt{' + c + '}$ berada di pembilang, bukan di penyebut. Hasilnya $2\\sqrt{' + c + '}$, bukan kebalikannya.' },
        { ast: S(mul(-2, sc)), why: 'Tanda terbalik: sekawan penyebut dijumlahkan ($\\sqrt{x}+\\sqrt{' + c + '}$), bukan dikurangkan, sehingga hasilnya positif.' },
        { ast: num(2 * c), why: 'Kamu mengganti $\\sqrt{x}+\\sqrt{' + c + '}$ dengan $x+' + c + '$ (akar tidak diperhitungkan). Padahal $\\sqrt{' + c + '}+\\sqrt{' + c + '}=2\\sqrt{' + c + '}$.' },
      ];
      const ok = { ast: L, ok: true, why: 'Benar. Setelah sekawan dan $(x-' + c + ')$ dicoret, tersisa $\\sqrt{x}+\\sqrt{' + c + '}$, bernilai $2\\sqrt{' + c + '}$ di $x=' + c + '$.' };
      return {
        stem: 'Tentukan nilai $' + lim(c, '\\frac{x - ' + c + '}{\\sqrt{x} - \\sqrt{' + c + '}}') + '$.', vars: ['x'],
        options: [ok].concat(choose(r, { ast: L }, cands)),
        typed: { kind: 'number', value: 2 * Math.sqrt(c) },
        intuition: 'Akar kini ada di penyebut dan menyembunyikan faktor $(x-' + c + ')$, karena $x-' + c + '=(\\sqrt{x}-\\sqrt{' + c + '})(\\sqrt{x}+\\sqrt{' + c + '})$. Sekawan penyebut, $\\sqrt{x}+\\sqrt{' + c + '}$, membuka rahasia itu. Bahkan kamu bisa langsung melihatnya: pecahan ini hanyalah $\\sqrt{x}+\\sqrt{' + c + '}$ yang menyamar.',
        steps: ['Substitusi $x=' + c + '$: pembilang $0$ dan penyebut $\\sqrt{' + c + '}-\\sqrt{' + c + '}=0$, jadi $\\frac{0}{0}$.', 'Kalikan dengan sekawan penyebut $\\sqrt{x}+\\sqrt{' + c + '}$: penyebut menjadi $x-' + c + '$.', 'Coret $(x-' + c + ')$ di pembilang dan penyebut: tersisa $\\sqrt{x}+\\sqrt{' + c + '}$.', 'Substitusi $x=' + c + '$: $\\sqrt{' + c + '}+\\sqrt{' + c + '}=2\\sqrt{' + c + '}$.'],
        hints: ['Substitusi memberi $\\frac{0}{0}$. Kali dengan sekawan penyebut.', 'Sekawan dari $\\sqrt{x}-\\sqrt{' + c + '}$ adalah $\\sqrt{x}+\\sqrt{' + c + '}$.', 'Penyebut menjadi $x-' + c + '$, yang sama dengan pembilang. Coret, lalu substitusi.'],
        verify: () => chkAt(f, c, 2 * Math.sqrt(c)),
      };
    }
    const m = r.int(1, 4), c = sub === 'kuad' ? m * m : r.int(-3, 8), pp = m * m - c, Rs = sub === 'kuad' ? '\\sqrt{x}' : '\\sqrt{' + linT(1, pp) + '}', L = q(2 * m);
    const f = (x) => (x - c) / (Math.sqrt(x + pp) - m), den = polyT([-c, 1]);
    const cands = [
      oq(0, wZero0, true), oq(m, 'Sisa setelah sekawan adalah $' + Rs + '+' + m + '$. Di $x=' + c + '$ akar bernilai $' + m + '$, sehingga jumlahnya $' + m + '+' + m + '=' + 2 * m + '$, bukan $' + m + '$.'),
      oq(q(1, 2 * m), 'Sekawan penyebut dikalikan ke pembilang, sehingga $' + Rs + '+' + m + '$ berada di pembilang. Hasilnya $' + 2 * m + '$, bukan kebalikannya.'), oq(-2 * m, 'Tanda terbalik: sekawan dari $' + Rs + '-' + m + '$ adalah $' + Rs + '+' + m + '$, dan hasil setelah pencoretan positif.'), noLim('2\\cdot' + m),
    ];
    const ok = oq(L, 'Benar. Setelah sekawan penyebut dan pencoretan, tersisa $' + Rs + '+' + m + '$, bernilai $' + m + '+' + m + '=' + 2 * m + '$ di $x=' + c + '$.');
    return {
      stem: 'Tentukan nilai $' + lim(c, '\\frac{' + den + '}{' + Rs + ' - ' + m + '}') + '$.',
      options: withKey(ok, choose(r, ok, cands)),
      typed: { kind: 'number', value: 2 * m },
      intuition: 'Akar kini ada di penyebut dan menyembunyikan faktor $' + den + '$. Sekawan penyebut, ' + '$' + Rs + '+' + m + '$, menghilangkan akar lewat $(u-v)(u+v)=u^{2}-v^{2}$ dan memunculkan faktor itu, yang kemudian dicoret dengan pembilang.',
      steps: ['Substitusi $x=' + c + '$: pembilang $0$ dan penyebut $\\sqrt{' + m * m + '}-' + m + '=0$, jadi $\\frac{0}{0}$.', 'Kalikan dengan sekawan penyebut $' + Rs + '+' + m + '$: penyebut menjadi $(' + linT(1, pp) + ')-' + m * m + '=' + den + '$.', 'Pembilang $' + den + '$ dan penyebut $' + den + '$ sama, jadi dicoret. Tersisa $' + Rs + '+' + m + '$.', 'Substitusi $x=' + c + '$: $\\sqrt{' + m * m + '}+' + m + '=' + m + '+' + m + '=' + 2 * m + '$.'],
      hints: ['Substitusi memberi $\\frac{0}{0}$. Akar berada di penyebut: kalikan dengan sekawan penyebut.', 'Sekawan dari $' + Rs + '-' + m + '$ adalah $' + Rs + '+' + m + '$. Hasil kali keduanya $=(' + linT(1, pp) + ')-' + m * m + '$.', 'Penyebut menjadi $' + den + '$, sama dengan pembilang. Coret lalu substitusi.'],
      verify: () => chkAt(f, c, 2 * m),
    };
  };

  const t2Kuad = (r) => {
    if (r.chance(0.5)) { // (akar(x+a) - b)/(x^2 - c^2)
      let b, c, a, so; do { b = r.int(1, 3); c = r.nz(-3, 3); a = b * b - c; so = 1; } while (Math.abs(a) > 12);
      const L = q(1, 4 * b * c), Lt = qt(L), f = (x) => (Math.sqrt(x + a) - b) / (x * x - c * c), Rs = '\\sqrt{' + linT(1, a) + '}', dn = polyT([-c * c, 0, 1]);
      const cands = [
        oq(0, wZero0, true), oq(q(1, 2 * b), 'Setelah $(x-' + sp(c) + ')$ dicoret masih tersisa faktor $(x+' + sp(c) + ')$ dari $x^{2}-' + c * c + '$. Kamu melupakannya, padahal di $x=' + c + '$ nilainya $' + 2 * c + '$.', true),
        oq(q(1, 2 * b * c), 'Faktor $(x+' + sp(c) + ')$ kamu hitung sebagai $' + c + '$, padahal di $x=' + c + '$ nilainya $' + c + '+' + sp(c) + '=' + 2 * c + '$.'),
        oq(4 * b * c, 'Kamu memakai penyebut hasil sekawan sebagai hasil limit, padahal limitnya adalah $\\frac{1}{(x+' + sp(c) + ')(' + Rs + '+' + b + ')}$.'), oq(L.neg(), 'Tanda terbalik saat menyusun pembilang sekawan $(' + linT(1, a) + ')-' + b * b + '$.'), noLim(Lt),
      ];
      const ok = oq(L, 'Benar. Setelah sekawan dan pencoretan tersisa $\\frac{1}{(x+' + sp(c) + ')(' + Rs + '+' + b + ')}$, bernilai $\\frac{1}{' + 2 * c + '\\cdot' + 2 * b + '}=' + Lt + '$.');
      return {
        stem: 'Tentukan nilai $' + lim(c, '\\frac{' + Rs + ' - ' + b + '}{' + dn + '}') + '$.',
        options: withKey(ok, choose(r, ok, cands)), typed: { kind: 'number', value: L.v }, intuition: INTU_A + ' Penyebut $x^{2}-' + c * c + '$ pun berfaktor $(x-' + sp(c) + ')(x+' + sp(c) + ')$, jadi hanya satu faktornya yang dicoret.',
        steps: ['Substitusi $x=' + c + '$: $\\sqrt{' + b * b + '}-' + b + '=0$ dan $' + dn + '=0$, jadi $\\frac{0}{0}$.', 'Faktorkan penyebut: $' + dn + '=(x-' + sp(c) + ')(x+' + sp(c) + ')$. Kalikan sekawan pembilang $' + Rs + '+' + b + '$: pembilang menjadi $(' + linT(1, a) + ')-' + b * b + '=' + polyT([-c, 1]) + '$.', 'Coret $(x-' + sp(c) + ')$: tersisa $\\frac{1}{(x+' + sp(c) + ')(' + Rs + '+' + b + ')}$.', 'Substitusi $x=' + c + '$: $\\frac{1}{' + 2 * c + '\\cdot(' + b + '+' + b + ')}=\\frac{1}{' + 2 * c * 2 * b + '}=' + Lt + '$.'],
        hints: ['Substitusi memberi $\\frac{0}{0}$. Faktorkan penyebut dan kalikan sekawan pembilang.', 'Pembilang sekawan menjadi $' + polyT([-c, 1]) + '$, yang sama dengan salah satu faktor penyebut.', 'Setelah dicoret, masih ada faktor $(x+' + sp(c) + ')$ di penyebut. Jangan lupa menyubstitusinya.'], verify: () => chkAt(f, c, L.v),
      };
    }
    let c, b, a; do { c = r.nz(-4, 4); b = Math.abs(c) + r.int(1, 3); a = b * b - c * c; } while (a > 20);
    const L = q(c, b), Lt = qt(L), f = (x) => (Math.sqrt(x * x + a) - b) / (x - c), Rs = '\\sqrt{' + polyT([a, 0, 1]) + '}', dn = polyT([-c, 1]);
    const cands = [
      oq(0, wZero0, true), oq(q(1, 2 * b), 'Kamu memperlakukan $x^{2}+' + a + '$ seperti $x+' + a + '$. Pembilang sekawan adalah $x^{2}-' + c * c + '=(x-' + sp(c) + ')(x+' + sp(c) + ')$, sehingga masih tersisa faktor $(x+' + sp(c) + ')$.', true),
      oq(q(c, 2 * b), 'Faktor $(x+' + sp(c) + ')$ di $x=' + c + '$ bernilai $' + 2 * c + '$, bukan $' + c + '$.'), oq(q(2 * c, b), 'Di penyebut, $' + Rs + '+' + b + '$ bernilai $' + b + '+' + b + '=' + 2 * b + '$ di $x=' + c + '$, bukan $' + b + '$.'), oq(L.neg(), 'Tanda terbalik saat menyusun pembilang sekawan $(' + polyT([a, 0, 1]) + ')-' + b * b + '$.'), noLim(Lt),
    ];
    const ok = oq(L, 'Benar. Setelah sekawan dan pencoretan tersisa $\\frac{x+' + sp(c) + '}{' + Rs + '+' + b + '}$, bernilai $\\frac{' + 2 * c + '}{' + 2 * b + '}=' + Lt + '$.');
    return {
      stem: 'Tentukan nilai $' + lim(c, '\\frac{' + Rs + ' - ' + b + '}{' + dn + '}') + '$.',
      options: withKey(ok, choose(r, ok, cands)), typed: { kind: 'number', value: L.v }, intuition: INTU_A + ' Di dalam akar ada $x^{2}$, jadi hasil sekawan memberi selisih kuadrat lagi: $x^{2}-' + c * c + '=(x-' + sp(c) + ')(x+' + sp(c) + ')$.',
      steps: ['Substitusi $x=' + c + '$: $\\sqrt{' + c * c + '+' + a + '}-' + b + '=0$ dan penyebut $0$, jadi $\\frac{0}{0}$.', 'Kalikan sekawan $' + Rs + '+' + b + '$: pembilang menjadi $(' + polyT([a, 0, 1]) + ')-' + b * b + '=x^{2}-' + c * c + '=(x-' + sp(c) + ')(x+' + sp(c) + ')$.', 'Coret $(x-' + sp(c) + ')$: tersisa $\\frac{x+' + sp(c) + '}{' + Rs + '+' + b + '}$.', 'Substitusi $x=' + c + '$: $\\frac{' + 2 * c + '}{' + b + '+' + b + '}=\\frac{' + 2 * c + '}{' + 2 * b + '}=' + Lt + '$.'],
      hints: ['Substitusi memberi $\\frac{0}{0}$. Kalikan dengan sekawan pembilang.', 'Pembilang sekawan menjadi $x^{2}-' + c * c + '$. Faktorkan sebagai selisih kuadrat.', 'Coret $(x-' + sp(c) + ')$, lalu substitusi $x=' + c + '$ pada $\\frac{x+' + sp(c) + '}{' + Rs + '+' + b + '}$.'], verify: () => chkAt(f, c, L.v),
    };
  };
  G2[2] = (r) => r.pick([t2Dua, t2Peny, t2Kuad])(r);
  // <<FIN4>>

  KC.register({
    id: 'lim-tak-hingga', group: 'limit', title: 'Limit di tak hingga dan asimtot', blurb: 'Suku berpangkat tertinggi menentukan; asimtot datar, tegak, dan miring',
    materi: {
      ringkas: 'Limit di tak hingga bertanya: ke mana nilai $f(x)$ menuju ketika $x$ dibuat sangat besar (atau sangat negatif)? Untuk pecahan polinom, jawabannya ditentukan oleh suku berpangkat tertinggi, karena suku lain menjadi remeh. Dari sini lahir asimtot, yaitu garis yang didekati grafik: asimtot datar berasal dari limit di tak hingga, asimtot tegak dari penyebut yang menuju nol, dan asimtot miring muncul bila derajat pembilang lebih besar tepat satu dari derajat penyebut.',
      rumus: ['$\\displaystyle\\lim_{x\\to\\pm\\infty}\\frac{ax^{m}+\\cdots}{cx^{n}+\\cdots}=\\frac{a}{c}$ jika $m=n$, dan $=0$ jika $m<n$', 'Jika $m>n$ hasilnya $\\pm\\infty$. Tandanya mengikuti tanda $\\frac{a}{c}x^{m-n}$; untuk $x\\to-\\infty$ perhatikan genap atau ganjilnya $m-n$.', '$\\displaystyle\\lim_{x\\to\\pm\\infty}\\frac{1}{x^{k}}=0$ untuk $k>0$', 'Asimtot tegak $x=a$: penyebut $\\to0$ sedangkan pembilang tidak ikut nol di $a$. Asimtot miring $y=mx+n$: hasil bagi pembagian polinom bila $m_{\\text{pembilang}}=n_{\\text{penyebut}}+1$.'],
      salah: ['Menganggap $\\frac{\\infty}{\\infty}=1$ atau $\\infty-\\infty=0$. Keduanya bentuk tak tentu; hasilnya bergantung pada koefisien dan pangkat.', 'Lupa bahwa untuk $x\\to-\\infty$, $x^{k}$ bernilai negatif bila $k$ ganjil.', 'Menyebut setiap akar penyebut sebagai asimtot tegak. Faktor yang tercoret hanya menyisakan lubang pada grafik.', 'Membandingkan koefisien tanpa melihat pangkat: bila pangkat berbeda, hasilnya $0$ atau tak hingga, bukan perbandingan koefisien.'],
    },
    gen(r, level) { return G1[level](r); },
  });
})();

;
