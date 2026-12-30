/* gen_integral10.js */
/* gen_integral10.js: int-rata-rata (nilai rata-rata fungsi) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, N = KC.num, G = KC.G;
  const { X, S, subst } = A, T = KC.T;
  const { add, mul, pow, neg, sub, div, sqrt } = A;
  const q = (n, d = 1) => new Q(n, d), C = A.C, E = (a) => A.exp(a), PI = A.PI;
  const fmt = (x, d = 6) => KC.fmt(x, d);
  const ev = (n) => A.compile(n, ['x']);
  const at = (fx, g) => S(subst(fx, 'x', g));
  const inV = (fx, v) => subst(fx, 'x', A.V(v));              // fungsi dalam variabel lain (mis. t)

  const IN1 = 'Bayangkan air di bejana yang permukaannya bergelombang. Kalau permukaan itu diratakan tanpa menambah atau mengurangi air, ketinggian akhirnya adalah nilai rata-rata. Untuk fungsi: nilai rata-rata adalah tinggi persegi panjang beralas selang $[a,b]$ yang luasnya sama dengan luas di bawah kurva. Jadi rata-rata = luas ÷ lebar selang = $\\frac{1}{b-a}\\int_{a}^{b}f(x)\\,dx$.';

  // soal bilangan: jawab + pengecoh [[nilai, why]] (bilangan, Q, atau AST), disaring berbeda dari jawaban dan satu sama lain
  function numSpec(r, o) {
    const ansAst = G.tidy(C(o.ans)), val = A.constVal(ansAst), out = [];
    for (const [m, why] of o.mist) {
      let w, v; try { w = G.tidy(C(m)); v = A.constVal(w); } catch (e) { continue; }
      if (!Number.isFinite(v) || KC.close(v, val, 1e-7, 1e-9) || out.some((z) => KC.close(A.constVal(z.ast), v, 1e-7, 1e-9))) continue;
      if (T(w).length > 46 && T(ansAst).length < 30) continue;
      out.push({ ast: w, why });
    }
    if (out.length < 3) throw new Error('pengecoh kurang');
    return { stem: o.stem, options: [{ ast: ansAst, ok: true, why: o.okWhy }].concat(r.shuffle(out).slice(0, 4)), typed: { kind: 'number', value: val }, intuition: o.intuition || IN1, steps: o.steps, hints: o.hints, verify: o.verify, plot: o.plot };
  }

  // ---------------------------------------------------------------- pembangun: rata-rata f pada [a,b] dari antiturunan F
  // tanda kurung hanya bila perlu (ada + atau - di tingkat atas, atau diawali -)
  const needP = (s) => { let d = 0; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === '{') d++; else if (ch === '}') d--; else if (d === 0 && (ch === '+' || ch === '-')) return true; } return false; };
  const pr = (s) => (needP(s) ? '\\left(' + s + '\\right)' : s);
  const eq2 = (a, b) => (a.replace(/\s+/g, '') === b.replace(/\s+/g, '') ? b : a + '=' + b);

  // o: {fx, F, a, b, stem, lnNorm?, hints?, fn?, v?, extra?}
  function avgBuild(r, o) {
    const prev = G.lnMode; G.lnMode = !!o.lnNorm;
    try {
      const fn = o.fn || 'f', vn = o.v || 'x', Fx = (n) => (vn === 'x' ? T(n) : T(inV(n, vn)));
      const fx = o.fx, F = o.F, a = C(o.a), b = C(o.b), av = A.constVal(a), bv = A.constVal(b), w = G.tidy(sub(b, a)), wT = T(w), aT = T(a), bT = T(b);
      const Fa = G.tidy(at(F, a)), Fb = G.tidy(at(F, b)), I = G.tidy(sub(Fb, Fa)), avg = G.tidy(div(I, w)), val = A.constVal(avg), ff = ev(fx);
      if (!Number.isFinite(val) || T(avg).length > 34) throw new Error('hasil terlalu rumit');
      const w1 = Math.abs(A.constVal(w) - 1) < 1e-12, hasFa = Math.abs(A.constVal(Fa)) > 1e-12;
      const fa = at(fx, a), fb = at(fx, b), mid = G.tidy(div(add(a, b), 2)), fm = at(fx, mid);
      const area = '\\int_{' + aT + '}^{' + bT + '}' + fn + '\\,d' + vn;
      const mist = [
        [I, 'Itu luas $' + area + '=' + T(I) + '$ saja, belum dibagi lebar selang $b-a=' + wT + '$. Nilai rata-rata adalah luas dibagi lebar.'],
        [div(add(fa, fb), 2), 'Itu rata-rata nilai di kedua ujung, $\\frac{' + fn + '(a)+' + fn + '(b)}{2}$. Hasilnya sama dengan rata-rata sebenarnya hanya untuk fungsi linear; grafik di sini melengkung.'],
        [fm, 'Itu nilai $' + fn + '$ di titik tengah selang, $' + fn + '\\left(' + T(mid) + '\\right)$. Nilai di tengah hanya sama dengan rata-rata untuk fungsi linear; pada kurva yang melengkung keduanya berbeda.'],
        [mul(I, w), 'Kamu mengalikan luas dengan lebar selang. Seharusnya membagi: rata-rata = luas $\\div$ lebar.'],
      ];
      if (Math.abs(av) > 1e-12) mist.push([div(I, b), 'Kamu membagi luas dengan $b=' + bT + '$, padahal pembaginya adalah lebar selang $b-a=' + wT + '$.']);
      if (hasFa) mist.push([div(Fb, w), 'Kamu hanya memakai $F(b)$ dan lupa mengurangkan $F(a)=' + T(Fa) + '$ (nilai antiturunan di batas bawah).']);
      if (o.extra) o.extra.forEach((z) => mist.push(z));
      const xr = bv - av, xmin = av - 0.15 * xr, xmax = bv + 0.15 * xr;
      const Fp = (t) => (/\\/.test(t) ? 'F\\left(' + t + '\\right)' : 'F(' + t + ')');
      const luasLine = 'Luas di bawah kurva = nilai $F$ di batas atas dikurangi di batas bawah: $' + Fp(bT) + '-' + Fp(aT) + '=' + eq2(T(Fb) + (hasFa ? ' - ' + pr(T(Fa)) : ''), T(I)) + '$.';
      return numSpec(r, {
        stem: o.stem, ans: avg,
        okWhy: 'Benar. Luasnya $' + area + '=' + T(I) + '$, lebar selangnya $' + wT + '$, ' + (w1 ? 'sehingga rata-ratanya sama dengan luasnya: $' + T(avg) + '$.' : 'jadi rata-ratanya $' + eq2('\\frac{' + T(I) + '}{' + wT + '}', T(avg)) + '$.'),
        mist, intuition: o.intuition,
        steps: ['Rumus nilai rata-rata: $' + fn + '_{\\text{rata}}=\\frac{1}{b-a}\\int_{a}^{b}' + fn + '(' + vn + ')\\,d' + vn + '$ dengan $a=' + aT + '$ dan $b=' + bT + '$, sehingga $b-a=' + wT + '$.', 'Cari antiturunan: $F(' + vn + ')=' + Fx(F) + '$.', luasLine,
          w1 ? 'Lebar selang $b-a=1$, jadi rata-rata sama dengan luasnya: $' + T(avg) + '$.' : 'Bagi dengan lebar selang: $' + eq2('\\frac{' + T(I) + '}{' + wT + '}', T(avg)) + '$.'],
        hints: o.hints || ['Nilai rata-rata = luas di bawah kurva dibagi lebar selang.', 'Hitung dulu integral tentu $\\int_{a}^{b}' + fn + '(' + vn + ')\\,d' + vn + '$ dengan antiturunan.', 'Bagi hasil integral itu dengan $b-a$ (bukan dengan $b$).'],
        verify: () => { const nu = N.integrate(ff, av, bv) / (bv - av), ok = KC.close(nu, val, 1e-7, 1e-9); return { ok, detail: 'Mesin mengintegralkan $' + fn + '$ secara numerik pada $[' + fmt(av, 4) + ',' + fmt(bv, 4) + ']$ lalu membaginya dengan lebar selang: ' + fmt(nu, 7) + ' dibandingkan nilai eksak ' + fmt(val, 7) + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin, xmax, curves: [{ f: (x) => ff(x), label: fn + '(' + vn + ')' }], shade: { a: av, b: bv, f: (x) => ff(x) }, hlines: [{ y: val, label: 'rata-rata' }], caption: 'Persegi panjang setinggi nilai rata-rata punya luas yang sama dengan daerah di bawah kurva.' },
      });
    } finally { G.lnMode = prev; }
  }

  const fS = (fx) => T(fx);
  const TT = {
    // ---- tingkat 1: fungsi dasar pada selang bulat / sudut istimewa
    avg1(r) {
      const kind = r.pick(['poly', 'poly', 'pow', 'sin', 'exp', 'inv', 'sqrt']);
      let fx, F, a, b, lnNorm = false;
      if (kind === 'poly') {
        const c2 = r.int(0, 3), c1 = r.int(-4, 4), c0 = r.int(-3, 5); if (c2 === 0 && c1 === 0) throw new Error('konstan');
        fx = G.poly([c0, c1, c2]); F = G.poly([0, c0, q(c1, 2), q(c2, 3)]); a = r.int(-2, 2); b = a + r.int(2, 4);
      } else if (kind === 'pow') {
        const n = r.pick([2, 3, 4]), ab = r.pick([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3]]);
        fx = pow(X, n); F = mul(q(1, n + 1), pow(X, n + 1)); a = ab[0]; b = ab[1];
      } else if (kind === 'sin') {
        const k = r.pick([1, 2, 3]), isSin = r.chance(0.5), th = isSin ? r.pick([PI, div(PI, 2), div(PI, 3)]) : r.pick([div(PI, 2), div(PI, 6), div(PI, 3)]);
        const kx = k === 1 ? X : mul(k, X);
        fx = isSin ? A.sin(kx) : A.cos(kx); F = isSin ? mul(q(-1, k), A.cos(kx)) : mul(q(1, k), A.sin(kx)); a = 0; b = S(div(th, k));
      } else if (kind === 'exp') {
        const k = r.pick([1, 1, 2, 3]), ab = k === 1 ? r.pick([[0, 1], [0, 2], [1, 2], [0, 3]]) : r.pick([[0, 1], [0, 1], [1, 2]]);
        fx = E(k === 1 ? X : mul(k, X)); F = mul(q(1, k), fx); a = ab[0]; b = ab[1];
      } else if (kind === 'inv') {
        const ab = r.pick([[1, A.E], [1, 2], [1, 4], [1, 3]]); fx = div(1, X); F = A.ln(X); a = ab[0]; b = ab[1]; lnNorm = true;
      } else {
        const ab = r.pick([[0, 1], [0, 4], [0, 9], [1, 4], [1, 9], [4, 9]]); fx = sqrt(X); F = mul(q(2, 3), pow(X, q(3, 2))); a = ab[0]; b = ab[1];
      }
      const aT = T(C(a)), bT = T(C(b));
      return avgBuild(r, { fx, F, a, b, lnNorm, intuition: IN1, stem: r.pick(['Tentukan nilai rata-rata fungsi $f(x)=' + fS(fx) + '$ pada selang $[' + aT + ',' + bT + ']$.', 'Hitung nilai rata-rata dari $f(x)=' + fS(fx) + '$ untuk $' + aT + '\\le x\\le ' + bT + '$.']) });
    },

    // ---- tingkat 2: konteks (kecepatan, debit, daya), suhu bergelombang, pertumbuhan eksponen, nilai mutlak
    avg2ctx(r) {
      const c2 = r.pick([-1, 1, 2, 3]), c1 = r.int(0, 6), c0 = r.int(0, 5), a = r.pick([0, 0, 1]), b = a + r.pick([2, 3, 4, 6]);
      const fx = G.poly([c0, c1, c2]); const ff = ev(fx);
      for (let t = a; t <= b; t += 0.1) if (ff(t) < 0) throw new Error('nilai negatif');
      const F = G.poly([0, c0, q(c1, 2), q(c2, 3)]);
      const ctx = r.pick([
        { s: 'v', who: 'Sebuah mobil mainan melaju lurus dengan kecepatan', unit: 'm/s', tu: 'detik', what: 'kecepatan rata-ratanya' },
        { s: 'Q', who: 'Debit air yang masuk ke sebuah bak dimodelkan oleh', unit: 'liter/menit', tu: 'menit', what: 'debit rata-ratanya' },
        { s: 'P', who: 'Daya listrik yang dipakai sebuah alat dimodelkan oleh', unit: 'watt', tu: 'jam', what: 'daya rata-ratanya' },
      ]);
      const fT = T(inV(fx, 't'));
      const stem = ctx.who + ' $' + ctx.s + '(t)=' + fT + '$ ' + ctx.unit + ' untuk $' + a + '\\le t\\le ' + b + '$ ($t$ dalam ' + ctx.tu + '). Berapa ' + ctx.what + ' selama selang itu (dalam ' + ctx.unit + ')?';
      return avgBuild(r, { fx, F, a, b, stem, fn: ctx.s, v: 't', intuition: IN1 + ' Pada soal cerita, ini adalah nilai tetap yang menghasilkan total yang sama dengan fungsi yang berubah-ubah itu.', hints: ['Nilai rata-rata selama selang waktu = total (integral) dibagi lamanya waktu.', 'Integralkan fungsi itu dari $t=' + a + '$ sampai $t=' + b + '$.', 'Bagi dengan lama selang, $' + (b - a) + '$ ' + ctx.tu + ' (bukan dengan ' + b + ').'] });
    },
    avg2suhu(r) {
      const A0 = r.pick([20, 22, 24, 25, 26, 28]), B0 = r.pick([4, 5, 6, 8, 10]), isSin = r.chance(0.6);
      const fT = isSin ? A0 + '+' + B0 + '\\sin\\left(\\frac{\\pi t}{12}\\right)' : A0 + '-' + B0 + '\\cos\\left(\\frac{\\pi t}{12}\\right)';
      const fx = isSin ? add(A0, mul(B0, A.sin(mul(div(PI, 12), X)))) : sub(A0, mul(B0, A.cos(mul(div(PI, 12), X))));
      const F = isSin ? sub(mul(A0, X), mul(q(12 * B0, 1), div(A.cos(mul(div(PI, 12), X)), PI))) : add(mul(A0, X), neg(mul(12 * B0, div(A.sin(mul(div(PI, 12), X)), PI))));
      const stem = 'Suhu udara (dalam $^{\\circ}$C) di sebuah kota pada $t$ jam setelah matahari terbit dimodelkan oleh $T(t)=' + fT + '$ untuk $0\\le t\\le 12$. Berapa suhu rata-ratanya selama 12 jam itu (dalam $^{\\circ}$C)?';
      const extra = isSin ? [[A0 + B0, 'Itu suhu puncak $T(6)$, bukan suhu rata-rata. Selama 12 jam suhu naik dari $' + A0 + '$ ke puncak lalu turun lagi, jadi rata-ratanya di bawah puncak.'], [add(A0, q(B0, 2)), 'Kamu menganggap rata-rata $\\sin$ pada setengah gelombang adalah $\\frac12$. Yang benar $\\frac{2}{\\pi}$ (dari $\\frac{1}{\\pi}\\int_{0}^{\\pi}\\sin u\\,du$).']]
        : [[A0 - B0, 'Itu suhu terendah, $T(0)=' + A0 + '-' + B0 + '=' + (A0 - B0) + '$, bukan suhu rata-rata. Suhu naik dari titik terendah itu ke titik tertinggi, jadi rata-ratanya ada di antara keduanya.'], [A0 + B0, 'Itu suhu tertinggi, $T(12)=' + (A0 + B0) + '$, bukan suhu rata-rata.'], [sub(A0, div(2 * B0, PI)), 'Kamu memakai rata-rata $\\sin$ ($\\frac{2}{\\pi}$) untuk $\\cos$. Pada setengah gelombang justru $\\int_{0}^{\\pi}\\cos u\\,du=0$.']];
      const sp = avgBuild(r, { fx, F, a: 0, b: 12, stem, fn: 'T', v: 't', intuition: IN1 + ' Fungsi sinus dan cosinus bergelombang, jadi rata-ratanya dihitung dari luas gelombang, bukan dari nilai di ujung.', extra, hints: ['Suhu rata-rata = total (integral) dibagi lamanya, $12$ jam.', 'Substitusi $u=\\frac{\\pi t}{12}$ memberi $dt=\\frac{12}{\\pi}\\,du$ dan batas $u=0$ sampai $u=\\pi$.', 'Gelombang ' + (isSin ? 'sinus' : 'cosinus') + ' pada $0\\le u\\le\\pi$: ' + (isSin ? 'seluruhnya di atas sumbu-$u$' : 'bagian atas dan bawah saling meniadakan') + '.'] });
      return sp;
    },
    avg2eks(r) {
      const kt = r.pick([[q(1), 1], [q(1), 2], [q(1), 3], [q(2), 1], [q(3), 1], [q(1, 2), 2], [q(1, 3), 3], [q(1, 2), 4]]), k = kt[0], Tn = kt[1], c0 = r.pick([2, 3, 4, 5, 6, 10]);
      const fx = mul(c0, E(mul(k, X)));
      const F = mul(q(c0).div(k), E(mul(k, X)));
      const who = r.pick(['Populasi bakteri (dalam ribuan)', 'Jumlah pengunjung sebuah situs (dalam ratusan)']);
      const stem = who + ' pada jam ke-$t$ dimodelkan oleh $P(t)=' + T(inV(fx, 't')) + '$. Berapa nilai rata-ratanya selama $' + Tn + '$ jam pertama ($0\\le t\\le ' + Tn + '$)?';
      return avgBuild(r, { fx, F, a: 0, b: Tn, stem, fn: 'P', v: 't', intuition: IN1, hints: ['Rata-rata selama $' + Tn + '$ jam = integral dari $0$ sampai $' + Tn + '$ dibagi $' + Tn + '$.', 'Antiturunan $e^{kt}$ adalah $\\frac{1}{k}e^{kt}$.', 'Hati-hati: batas bawah $t=0$ memberi $e^{0}=1$, yang harus dikurangkan.'] });
    },
    avg2abs(r) {
      const m = r.int(-1, 2), p = m - r.int(1, 3), qq = m + r.int(1, 4);
      const g = (x) => Math.abs(x - m), I = q((m - p) * (m - p) + (qq - m) * (qq - m), 2), w = qq - p, avg = I.div(w);
      const fx = A.abs(m === 0 ? X : sub(X, m)), fT = m === 0 ? '|x|' : '|x' + (m < 0 ? '+' : '-') + Math.abs(m) + '|';
      const nobs = q((qq - m) * (qq - m) - (m - p) * (m - p), 2 * w);
      const ends = q(Math.abs(p - m) + Math.abs(qq - m), 2);
      return numSpec(r, {
        stem: 'Tentukan nilai rata-rata $f(x)=' + fT + '$ pada selang $[' + p + ',' + qq + ']$.', ans: avg,
        okWhy: 'Benar. Luas dua segitiga: $\\int_{' + p + '}^{' + qq + '}' + fT + '\\,dx=\\frac{' + (m - p) * (m - p) + '}{2}+\\frac{' + (qq - m) * (qq - m) + '}{2}=' + KC.qtex(I) + '$. Dibagi lebar $' + w + '$ menghasilkan $' + KC.qtex(avg) + '$.',
        mist: [[nobs, 'Kamu mengintegralkan $x' + (m === 0 ? '' : (m < 0 ? '+' : '-') + Math.abs(m)) + '$ tanpa nilai mutlak. Bagian di bawah sumbu-$x$ (untuk $x<' + m + '$) ikut mengurangi, padahal $|\\cdot|$ membuatnya positif.'], [ends, 'Itu rata-rata nilai di kedua ujung, $\\frac{f(' + p + ')+f(' + qq + ')}{2}$. Grafiknya berbentuk V, bukan garis lurus, jadi rata-rata ujung tidak sama dengan rata-rata sebenarnya.'],
          [I, 'Itu luasnya saja, belum dibagi lebar selang $' + w + '$.'], [I.div(qq), 'Kamu membagi dengan $' + qq + '$, padahal pembaginya lebar selang $' + qq + '-(' + p + ')=' + w + '$.'], [avg.neg(), 'Tanda negatif tidak mungkin: $|\\cdot|\\ge0$ sehingga rata-ratanya tidak mungkin negatif.']],
        intuition: IN1 + ' Nilai mutlak menukar bagian grafik yang di bawah sumbu-$x$ ke atas, jadi luasnya harus dihitung per bagian.',
        steps: ['Titik patah di $x=' + m + '$. Pecah selang: $[' + p + ',' + m + ']$ dan $[' + m + ',' + qq + ']$.', 'Tiap bagian adalah segitiga siku-siku: luas $\\frac{' + (m - p) + '^{2}}{2}=' + KC.qtex(q((m - p) * (m - p), 2)) + '$ dan $\\frac{' + (qq - m) + '^{2}}{2}=' + KC.qtex(q((qq - m) * (qq - m), 2)) + '$.', 'Luas total $' + KC.qtex(I) + '$; lebar selang $' + qq + '-(' + p + ')=' + w + '$.', 'Rata-rata: $\\frac{' + KC.qtex(I) + '}{' + w + '}=' + KC.qtex(avg) + '$.'],
        hints: ['Gambar grafiknya: bentuk V dengan titik patah di $x=' + m + '$.', 'Luas di bawah grafik V = dua segitiga siku-siku.', 'Bagi luas total dengan lebar selang.'],
        verify: () => { const nu = N.integrate(g, p, qq, [m]) / w, ok = KC.close(nu, avg.v, 1e-7, 1e-9); return { ok, detail: 'Mesin mengintegralkan $f$ secara numerik (dengan titik patah di $x=' + m + '$) lalu membaginya dengan lebar selang: ' + fmt(nu, 7) + ' dibandingkan ' + fmt(avg.v, 7) + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin: p - 0.5, xmax: qq + 0.5, curves: [{ f: g, label: 'f(x)' }], shade: { a: p, b: qq, f: g }, hlines: [{ y: avg.v, label: 'rata-rata' }] },
      });
    },
    // ---- konsep rumus (pilihan ganda saja)
    avg1konsep(r) {
      const v = r.pick(['x', 'x', 't']), fn = r.pick(['f', 'f', 'g']);
      const I = '\\int_{a}^{b}' + fn + '(' + v + ')\\,d' + v, mk = (tex, why, ok) => ({ tex, ok: !!ok, why });
      const ok = mk('\\frac{1}{b-a}' + I, 'Benar. Luas di bawah kurva dibagi lebar selang $b-a$: itulah tinggi persegi panjang pengganti yang luasnya sama.', true);
      const wr = [mk('\\frac{' + fn + '(a)+' + fn + '(b)}{2}', 'Itu rata-rata nilai di dua ujung. Nilainya sama dengan rata-rata sebenarnya hanya untuk fungsi linear; secara umum kurva yang melengkung mempunyai rata-rata yang berbeda.'),
        mk(I, 'Itu luas di bawah kurva, belum dibagi lebar selang. Satuannya (tinggi $\\times$ lebar) pun bukan satuan tinggi.'),
        mk('\\frac{1}{b}' + I, 'Pembaginya lebar selang $b-a$, bukan $b$. Keduanya sama hanya bila $a=0$.'),
        mk('(b-a)' + I, 'Itu mengalikan luas dengan lebar. Rata-rata justru membagi luas dengan lebar.'),
        mk('\\frac{1}{b-a}\\left(' + fn + '(b)-' + fn + '(a)\\right)', 'Itu laju perubahan rata-rata ($\\frac{\\Delta f}{\\Delta x}$), bukan nilai rata-rata fungsi. Dua hal yang berbeda: yang satu kemiringan, yang lain tinggi rata-rata.')];
      return { stem: 'Nilai rata-rata fungsi kontinu $' + fn + '$ pada selang $[a,b]$ dinyatakan oleh...', options: [ok].concat(r.shuffle(wr).slice(0, 4)), typed: null, intuition: IN1,
        steps: ['Nilai rata-rata adalah tinggi persegi panjang beralas $b-a$ yang luasnya sama dengan luas di bawah kurva.', 'Luas di bawah kurva: ' + '$' + I + '$.', 'Tinggi = luas $\\div$ alas: $\\frac{1}{b-a}' + I + '$.'], hints: ['Bayangkan meratakan kurva menjadi persegi panjang dengan luas yang sama.', 'Luas = alas $\\times$ tinggi, jadi tinggi = luas $\\div$ alas.', 'Alasnya adalah lebar selang.'], verify: () => ({ ok: true, konsep: true, detail: 'Soal konsep: jawabannya adalah definisi baku nilai rata-rata fungsi (lihat bagian Materi).' }) };
    },

    // ---- tingkat 3: cari titik c (teorema nilai rata-rata untuk integral)
    avg3c(r) {
      const items = [
        () => { const b = r.pick([3, 6, 9]); return { fx: pow(X, 2), F: mul(q(1, 3), pow(X, 3)), a: 0, b, c: S(mul(q(b, 3), sqrt(3))), even: true }; },
        () => { const b = r.pick([9, 36]); return { fx: sqrt(X), F: mul(q(2, 3), pow(X, q(3, 2))), a: 0, b, c: q(4 * b, 9) }; },
        () => { const b = r.pick([4, 9, 16]); return { fx: pow(X, -2), F: neg(div(1, X)), a: 1, b, c: S(sqrt(b)), even: true }; },
        () => ({ fx: div(1, X), F: A.ln(X), a: 1, b: A.E, c: S(sub(A.E, 1)), lnNorm: true }),
        () => ({ fx: pow(X, 3), F: mul(q(1, 4), pow(X, 4)), a: 0, b: 2, c: pow(2, q(1, 3)) }),
        () => { const m = r.pick([2, 3, -2, -3]), k = r.int(-3, 3), a0 = r.int(0, 2), b0 = a0 + r.pick([2, 4]); return { fx: add(mul(m, X), k), F: add(mul(q(m, 2), pow(X, 2)), mul(k, X)), a: a0, b: b0, c: q(a0 + b0, 2), linear: true }; },
      ];
      const it = r.pick(items)(), fx = it.fx, c = G.tidy(C(it.c)), cv = A.constVal(c), a = C(it.a), b = C(it.b), av = A.constVal(a), bv = A.constVal(b);
      const prev = G.lnMode; G.lnMode = !!it.lnNorm;
      try {
        const I = G.tidy(sub(at(it.F, b), at(it.F, a))), w = G.tidy(sub(b, a)), avg = G.tidy(div(I, w)), val = A.constVal(avg), ff = ev(fx);
        const mid = G.tidy(div(add(a, b), 2)), aT = T(a), bT = T(b), cT = T(c), fcT = T(at(fx, c));
        const mist = [[avg, 'Itu nilai rata-rata $f_{\\text{rata}}=' + T(avg) + '$ (sebuah tinggi), bukan titik $c$ pada sumbu-$x$ di mana $f(c)=f_{\\text{rata}}$.'],
          [b, 'Itu ujung kanan selang. Di sana $f(' + bT + ')=' + T(at(fx, b)) + '$, yang berbeda dari nilai rata-rata $' + T(avg) + '$.'], [a, 'Itu ujung kiri selang. Di sana $f(' + aT + ')=' + T(at(fx, a)) + '$, yang berbeda dari nilai rata-rata $' + T(avg) + '$.']];
        if (!it.linear) mist.push([mid, 'Itu titik tengah selang. Titik tengah hanya kebetulan cocok untuk fungsi linear; untuk kurva yang melengkung, $f(c)=f_{\\text{rata}}$ terjadi di titik lain.']);
        if (it.even) mist.push([neg(c), 'Itu juga memenuhi $f(c)=f_{\\text{rata}}$ karena $f$ simetris terhadap sumbu-$y$, tetapi $' + T(neg(c)) + '$ berada di luar selang $[' + aT + ',' + bT + ']$. Teorema menjamin $c$ di dalam selang.']);
        return numSpec(r, {
          stem: 'Tentukan bilangan $c$ pada selang $[' + aT + ',' + bT + ']$ yang memenuhi $f(c)=\\frac{1}{b-a}\\int_{a}^{b}f(x)\\,dx$ untuk $f(x)=' + fS(fx) + '$.', ans: c,
          okWhy: 'Benar. Nilai rata-ratanya $' + T(avg) + '$, dan $f(c)=' + T(avg) + '$ dipenuhi oleh $c=' + cT + '$, yang berada di dalam $[' + aT + ',' + bT + ']$.', mist,
          intuition: 'Teorema nilai rata-rata untuk integral: fungsi kontinu pasti mencapai nilai rata-ratanya di suatu titik $c$ di dalam selang (karena ia bergerak mulus dari nilai terendah ke tertinggi). Titik itu belum tentu berada di tengah selang.',
          steps: ['Hitung dulu nilai rata-ratanya: $F(x)=' + T(it.F) + '$, luas $=' + T(I) + '$, lebar $=' + T(w) + '$, jadi $f_{\\text{rata}}=' + T(avg) + '$.', 'Cari $c$ dengan $f(c)=' + T(avg) + '$, yaitu $' + T(at(fx, A.V('c'))) + '=' + T(avg) + '$.', 'Penyelesaiannya $c=' + cT + '$' + (it.even ? ' (yang negatif berada di luar selang)' : '') + '; cek $f(' + cT + ')=' + fcT + '$ dan $c\\in[' + aT + ',' + bT + ']$.'],
          hints: ['Langkah pertama: hitung nilai rata-rata fungsi pada selang itu.', 'Lalu selesaikan persamaan $f(c)=$ (nilai rata-rata).', 'Pilih penyelesaian yang berada di dalam selang $[a,b]$.'],
          verify: () => { const nu = N.integrate(ff, av, bv) / (bv - av), fc = ff(cv), ok = KC.close(nu, val, 1e-7, 1e-9) && KC.close(fc, nu, 1e-7, 1e-9) && cv >= av - 1e-12 && cv <= bv + 1e-12; return { ok, detail: 'Mesin menghitung rata-rata numerik ' + fmt(nu, 7) + ' dan nilai $f(c)$ di $c=' + fmt(cv, 6) + '$: ' + fmt(fc, 7) + ' (harus sama), serta memeriksa $c$ di dalam selang' + (ok ? ' ✓' : ' ✗') }; },
          plot: { xmin: av - 0.15 * (bv - av), xmax: bv + 0.15 * (bv - av), curves: [{ f: (x) => ff(x), label: 'f(x)' }], shade: { a: av, b: bv, f: (x) => ff(x) }, hlines: [{ y: val, label: 'rata-rata' }], vlines: [{ x: cv, label: 'c' }] },
        });
      } finally { G.lnMode = prev; }
    },

    // ---- tingkat 3: cari parameter bila nilai rata-ratanya diketahui
    avg3p(r) {
      const kind = r.pick(['xk', 'kx2', 'sqrtb']);
      const num = (z) => KC.qtex(z);
      if (kind === 'xk') {
        const b = r.pick([3, 6]), k = r.pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]), base = b * b / 3, given = base + k, ff = (x) => x * x + k;
        return numSpec(r, {
          stem: 'Nilai rata-rata fungsi $f(x)=x^{2}+k$ pada selang $[0,' + b + ']$ adalah $' + given + '$. Tentukan nilai $k$.', ans: k,
          okWhy: 'Benar. $f_{\\text{rata}}=\\frac{1}{' + b + '}\\int_{0}^{' + b + '}(x^{2}+k)\\,dx=\\frac{' + b * b + '}{3}+k=' + base + '+k$. Menyamakannya dengan $' + given + '$ memberi $k=' + k + '$.',
          mist: [[given - b * b, 'Kamu menyamakan rata-rata $x^{2}$ dengan nilai di ujung, $' + b + '^{2}=' + b * b + '$. Padahal rata-rata $x^{2}$ pada $[0,' + b + ']$ adalah $\\frac{' + b + '^{2}}{3}=' + base + '$.'], [given - b * b / 2, 'Kamu mengintegralkan $x^{2}$ menjadi $\\frac{x^{3}}{2}$ (pembaginya salah). Antiturunan $x^{2}$ adalah $\\frac{x^{3}}{3}$, jadi rata-ratanya $\\frac{' + b + '^{2}}{3}=' + base + '$.'],
            [given, 'Kamu mengabaikan bagian $x^{2}$ dan menyamakan $k$ langsung dengan nilai rata-rata. Suku $x^{2}$ juga menyumbang rata-rata $' + base + '$.'], [given + base, 'Tanda pengurangannya terbalik: rata-ratanya $' + base + '+k=' + given + '$, jadi $k=' + given + '-' + base + '$.'], [given - b * b * b / 3, 'Kamu memakai luas $\\int_{0}^{' + b + '}x^{2}dx=' + b * b * b / 3 + '$ tanpa membaginya dengan lebar selang $' + b + '$.']],
          intuition: IN1 + ' Konstanta $k$ menggeser seluruh kurva ke atas sebesar $k$, jadi nilai rata-ratanya ikut bergeser sebesar $k$.',
          steps: ['Rata-rata: $\\frac{1}{' + b + '}\\int_{0}^{' + b + '}(x^{2}+k)\\,dx=\\frac{1}{' + b + '}\\left[\\frac{x^{3}}{3}+kx\\right]_{0}^{' + b + '}=\\frac{1}{' + b + '}\\left(' + b * b * b / 3 + '+' + b + 'k\\right)=' + base + '+k$.', 'Samakan dengan nilai yang diberikan: $' + base + '+k=' + given + '$.', 'Jadi $k=' + given + '-' + base + '=' + k + '$.'],
          hints: ['Tulis rumus rata-rata untuk $f(x)=x^{2}+k$, dengan $k$ sebagai konstanta.', 'Hitung integralnya (sisakan $k$) lalu bagi dengan lebar selang.', 'Samakan hasilnya dengan nilai rata-rata yang diketahui dan selesaikan untuk $k$.'],
          verify: () => { const nu = N.integrate(ff, 0, b) / b, ok = KC.close(nu, given, 1e-8, 1e-9); return { ok, detail: 'Mesin memasukkan $k=' + k + '$, menghitung nilai rata-rata numerik: ' + fmt(nu, 7) + ' dibandingkan ' + given + (ok ? ' ✓' : ' ✗') }; },
        });
      }
      if (kind === 'kx2') {
        const b = r.pick([3, 6]), k = r.pick([2, 3, 4, 5, -2, -3]), given = k * b * b / 3, ff = (x) => k * x * x;
        return numSpec(r, {
          stem: 'Nilai rata-rata fungsi $f(x)=kx^{2}$ pada selang $[0,' + b + ']$ adalah $' + given + '$. Tentukan nilai $k$.', ans: k,
          okWhy: 'Benar. $f_{\\text{rata}}=\\frac{1}{' + b + '}\\cdot\\frac{k\\cdot' + b + '^{3}}{3}=\\frac{' + b * b + 'k}{3}=' + b * b / 3 + 'k$. Menyamakannya dengan $' + given + '$ memberi $k=' + k + '$.',
          mist: [[q(given, b * b), 'Kamu menyamakan rata-rata dengan nilai di ujung, $f(' + b + ')=' + b * b + 'k$. Padahal rata-rata $kx^{2}$ pada $[0,' + b + ']$ hanya $\\frac13$ dari nilai ujungnya.'], [q(2 * given, b * b), 'Kamu mengintegralkan $x^{2}$ menjadi $\\frac{x^{3}}{2}$. Antiturunannya $\\frac{x^{3}}{3}$, sehingga rata-ratanya $\\frac{' + b + '^{2}k}{3}$.'],
            [q(3 * given, b * b * b), 'Kamu lupa membagi dengan lebar selang $' + b + '$: luasnya $\\frac{' + b + '^{3}k}{3}$ adalah luas, bukan rata-rata.'], [given, 'Kamu menyamakan $k$ langsung dengan nilai rata-rata. Rata-rata $kx^{2}$ pada $[0,' + b + ']$ adalah $' + b * b / 3 + 'k$, bukan $k$.'], [q(3 * given), 'Kamu mengira rata-ratanya hanya $\\frac{k}{3}$ dan lupa faktor $b^{2}=' + b * b + '$ yang muncul dari $\\frac{' + b + '^{3}}{' + b + '}$. Rata-rata yang benar $\\frac{' + b * b + 'k}{3}$.']],
          intuition: IN1 + ' Karena $k$ hanya pengali, nilai rata-rata $kx^{2}$ sama dengan $k$ kali nilai rata-rata $x^{2}$.',
          steps: ['Rata-rata $x^{2}$ pada $[0,' + b + ']$: $\\frac{1}{' + b + '}\\cdot\\frac{' + b + '^{3}}{3}=' + b * b / 3 + '$.', 'Karena $k$ pengali, rata-rata $kx^{2}$ adalah $' + b * b / 3 + 'k$.', 'Samakan dengan $' + given + '$: $k=\\frac{' + given + '}{' + b * b / 3 + '}=' + k + '$.'],
          hints: ['Konstanta pengali $k$ boleh dikeluarkan dari integral.', 'Hitung rata-rata $x^{2}$ pada selang itu.', 'Samakan $k\\times(\\text{rata-rata }x^{2})$ dengan nilai yang diketahui.'],
          verify: () => { const nu = N.integrate(ff, 0, b) / b, ok = KC.close(nu, given, 1e-8, 1e-9); return { ok, detail: 'Mesin memasukkan $k=' + k + '$ dan menghitung rata-rata numerik: ' + fmt(nu, 7) + ' dibandingkan ' + given + (ok ? ' ✓' : ' ✗') }; },
        });
      }
      const b = r.pick([4, 9, 16, 25, 36]), given = q(2, 3).mul(Math.sqrt(b)), ff = (x) => Math.sqrt(x), gT = KC.qtex(given);
      return numSpec(r, {
        stem: 'Nilai rata-rata fungsi $f(x)=\\sqrt{x}$ pada selang $[0,b]$ adalah $' + gT + '$. Tentukan nilai $b$.', ans: b,
        okWhy: 'Benar. $f_{\\text{rata}}=\\frac{1}{b}\\cdot\\frac23b^{3/2}=\\frac23\\sqrt{b}$. Dari $\\frac23\\sqrt{b}=' + gT + '$ diperoleh $\\sqrt{b}=' + Math.sqrt(b) + '$, jadi $b=' + b + '$.',
        mist: [[given.mul(given), 'Kamu menyamakan rata-rata dengan nilai di ujung, $\\sqrt{b}=' + gT + '$. Padahal rata-rata $\\sqrt{x}$ hanya $\\frac23$ dari nilai ujungnya.'], [given.mul(3).div(2), 'Kamu menemukan $\\sqrt{b}$ ($=' + KC.qtex(given.mul(3).div(2)) + '$) tetapi lupa mengkuadratkannya untuk mendapat $b$.'],
          [given.mul(given).mul(4).div(9), 'Kamu membalik faktor $\\frac23$: dari $\\frac23\\sqrt{b}=' + gT + '$ seharusnya $\\sqrt{b}=\\frac32\\cdot' + gT + '$, bukan $\\frac23\\cdot' + gT + '$.'], [given, 'Kamu menyamakan $b$ langsung dengan nilai rata-rata. Nilai rata-rata adalah tinggi, bukan panjang selang.']],
        intuition: IN1,
        steps: ['Rata-rata $\\sqrt{x}$ pada $[0,b]$: $\\frac{1}{b}\\int_{0}^{b}x^{1/2}\\,dx=\\frac{1}{b}\\cdot\\frac23b^{3/2}=\\frac23\\sqrt{b}$.', 'Samakan: $\\frac23\\sqrt{b}=' + gT + '$, sehingga $\\sqrt{b}=' + Math.sqrt(b) + '$.', 'Kuadratkan: $b=' + b + '$.'],
        hints: ['Hitung rata-rata $\\sqrt{x}$ pada $[0,b]$ dengan $b$ sebagai variabel.', 'Hasilnya berbentuk (bilangan) $\\times\\sqrt{b}$.', 'Samakan dengan nilai yang diketahui lalu kuadratkan.'],
        verify: () => { const nu = N.integrate(ff, 0, b) / b, ok = KC.close(nu, given.v, 1e-8, 1e-9); return { ok, detail: 'Mesin memasukkan $b=' + b + '$ dan menghitung rata-rata numerik: ' + fmt(nu, 7) + ' dibandingkan ' + gT + ' ($' + fmt(given.v, 7) + '$)' + (ok ? ' ✓' : ' ✗') }; },
      });
    },

    // ---- tingkat 3: rata-rata berbobot (jangan rata-ratakan rata-rata begitu saja)
    avg3w(r) {
      let t1, t2, m1, m2, tries = 0;
      do { t1 = r.pick([2, 3, 4, 5]); t2 = r.pick([1, 2, 3, 6]); m1 = r.pick([20, 30, 40, 50, 60, 80]); m2 = r.pick([20, 30, 40, 50, 60, 80, 90]); tries++; } while ((m1 === m2 || t1 === t2 || (m1 * t1 + m2 * t2) % (t1 + t2) !== 0) && tries < 200);
      if (tries >= 200) throw new Error('parameter tidak rapi');
      const T0 = t1 + t2, tot = m1 * t1 + m2 * t2, ans = tot / T0, simple = (m1 + m2) / 2, harm = q(2 * m1 * m2, m1 + m2);
      const ctx = r.pick([
        { s: 'Sebuah mobil menempuh ' + t1 + ' jam pertama perjalanan dengan kecepatan rata-rata ' + m1 + ' km/jam, lalu ' + t2 + ' jam berikutnya dengan kecepatan rata-rata ' + m2 + ' km/jam. Berapa kecepatan rata-rata mobil selama seluruh perjalanan (dalam km/jam)?', u: 'km/jam' },
        { s: 'Sebuah pabrik berproduksi dengan laju rata-rata ' + m1 + ' unit/jam selama ' + t1 + ' jam pertama dan ' + m2 + ' unit/jam selama ' + t2 + ' jam berikutnya. Berapa laju produksi rata-rata selama seluruh ' + T0 + ' jam (dalam unit/jam)?', u: 'unit/jam' },
        { s: 'Fungsi kontinu $f$ memiliki nilai rata-rata $' + m1 + '$ pada selang $[0,' + t1 + ']$ dan nilai rata-rata $' + m2 + '$ pada selang $[' + t1 + ',' + T0 + ']$. Berapa nilai rata-rata $f$ pada selang $[0,' + T0 + ']$?', u: '' },
      ]);
      const fpw = (x) => (x < t1 ? m1 : m2);
      return numSpec(r, {
        stem: ctx.s, ans,
        okWhy: 'Benar. Totalnya (luas) $' + m1 + '\\cdot' + t1 + '+' + m2 + '\\cdot' + t2 + '=' + tot + '$, dibagi seluruh lamanya $' + T0 + '$ menghasilkan $' + ans + '$.',
        mist: [[simple, 'Kamu merata-ratakan dua rata-rata begitu saja, $\\frac{' + m1 + '+' + m2 + '}{2}$. Cara itu hanya benar bila kedua bagian berlangsung sama lama; di sini lamanya berbeda ($' + t1 + '$ dan $' + t2 + '$), jadi bagian yang lebih lama harus berbobot lebih besar.'], [tot, 'Itu total (luas) $\\int f$ untuk seluruh selang, belum dibagi lamanya $' + T0 + '$.'],
          [q(tot, 2), 'Kamu membagi total dengan $2$ (jumlah bagian), padahal harus dibagi dengan seluruh lamanya, $' + T0 + '$.'], [harm, 'Kamu memakai rata-rata harmonik $\\frac{2m_1m_2}{m_1+m_2}$. Itu benar bila tiap bagian menempuh jarak yang sama, bukan bila lama waktunya yang diberikan.'], [m1 + m2, 'Kamu menjumlahkan kedua rata-rata. Rata-rata keseluruhan harus berada di antara $' + Math.min(m1, m2) + '$ dan $' + Math.max(m1, m2) + '$.']],
        intuition: 'Nilai rata-rata = total ÷ lebar. Total untuk seluruh selang adalah jumlah total tiap bagian (rata-rata $\\times$ lebar bagian itu). Karena itu bagian yang lebih lebar menyumbang lebih banyak ke rata-rata keseluruhan: ini rata-rata berbobot, bukan rata-rata biasa dari dua rata-rata.',
        steps: ['Total bagian pertama: $' + m1 + '\\times' + t1 + '=' + m1 * t1 + '$; total bagian kedua: $' + m2 + '\\times' + t2 + '=' + m2 * t2 + '$.', 'Total seluruhnya $' + tot + '$ untuk lama $' + t1 + '+' + t2 + '=' + T0 + '$.', 'Rata-rata keseluruhan $=\\frac{' + tot + '}{' + T0 + '}=' + ans + '$' + (ctx.u ? ' ' + ctx.u : '') + '.'],
        hints: ['Rata-rata $=$ total $\\div$ lebar. Cari total tiap bagian dari (rata-rata $\\times$ lebar bagian).', 'Jumlahkan kedua total.', 'Bagi dengan lebar seluruh selang, bukan dengan $2$.'],
        verify: () => { const nu = N.integrate(fpw, 0, T0, [t1]) / T0, ok = KC.close(nu, ans, 1e-8, 1e-9); return { ok, detail: 'Mesin membentuk fungsi yang bernilai ' + m1 + ' lalu ' + m2 + ', mengintegralkannya secara numerik dan membaginya dengan ' + T0 + ': ' + fmt(nu, 7) + ' dibandingkan ' + ans + (ok ? ' ✓' : ' ✗') }; },
      });
    },

    // ---- tingkat 3: fungsi yang perlu substitusi / parsial / identitas
    avg3calc(r) {
      const items = [
        () => ({ fx: mul(X, E(pow(X, 2))), F: mul(q(1, 2), E(pow(X, 2))), a: 0, b: r.pick([1, 2]) }),
        () => ({ fx: div(X, add(pow(X, 2), 1)), F: mul(q(1, 2), A.ln(add(pow(X, 2), 1))), a: 0, b: r.pick([1, 2]), lnNorm: true }),
        () => ({ fx: div(1, add(1, pow(X, 2))), F: A.atan(X), a: r.pick([-1, 0]), b: 1 }),
        () => ({ fx: pow(A.sin(X), 2), F: sub(div(X, 2), div(A.sin(mul(2, X)), 4)), a: 0, b: r.pick([PI, div(PI, 2)]) }),
        () => ({ fx: A.ln(X), F: sub(mul(X, A.ln(X)), X), a: 1, b: A.E, lnNorm: true }),
        () => ({ fx: mul(X, E(X)), F: mul(sub(X, 1), E(X)), a: 0, b: r.pick([1, 2]) }),
        () => ({ fx: mul(A.sin(X), A.cos(X)), F: mul(q(1, 2), pow(A.sin(X), 2)), a: 0, b: r.pick([div(PI, 2), div(PI, 4)]) }),
        () => ({ fx: mul(X, A.cos(X)), F: add(mul(X, A.sin(X)), A.cos(X)), a: 0, b: div(PI, 2) }),
      ];
      const it = r.pick(items)(), aT = T(C(it.a)), bT = T(C(it.b));
      return avgBuild(r, { fx: it.fx, F: it.F, a: it.a, b: it.b, lnNorm: it.lnNorm, intuition: IN1, stem: 'Tentukan nilai rata-rata fungsi $f(x)=' + fS(it.fx) + '$ pada selang $[' + aT + ',' + bT + ']$.',
        hints: ['Rata-rata $=\\frac{1}{b-a}\\int_{a}^{b}f(x)\\,dx$. Integral ini perlu teknik: substitusi, integral parsial, atau identitas trigonometri.', 'Selesaikan integral tak tentunya dulu, lalu terapkan batas.', 'Bagi hasilnya dengan lebar selang $b-a$.'] });
    },
  };

  KC.register({
    id: 'int-rata-rata', group: 'integral', title: 'Nilai rata-rata fungsi', blurb: 'Tinggi persegi panjang yang luasnya sama dengan luas di bawah kurva.',
    materi: {
      ringkas: 'Nilai rata-rata fungsi $f$ pada $[a,b]$ adalah tinggi persegi panjang beralas $b-a$ yang luasnya sama dengan luas di bawah kurva: $f_{\\text{rata}}=\\frac{1}{b-a}\\int_{a}^{b}f(x)\\,dx$. Ini berbeda dengan rata-rata dua nilai ujung, yang hanya benar untuk fungsi linear. Teorema nilai rata-rata untuk integral menjamin ada titik $c$ di dalam selang dengan $f(c)=f_{\\text{rata}}$ (bila $f$ kontinu).',
      rumus: ['$f_{\\text{rata}}=\\frac{1}{b-a}\\int_{a}^{b}f(x)\\,dx$ (luas dibagi lebar selang)', '$\\int_{a}^{b}f(x)\\,dx=f_{\\text{rata}}\\cdot(b-a)$ (total = rata-rata $\\times$ lebar)', '$\\exists\\,c\\in[a,b]:\\ f(c)=f_{\\text{rata}}$ (teorema nilai rata-rata untuk integral)', 'Rata-rata dua bagian berbobot lebar: $f_{\\text{rata}}=\\frac{\\ell_1 m_1+\\ell_2 m_2}{\\ell_1+\\ell_2}$'],
      salah: ['Lupa membagi dengan lebar selang $b-a$ (menjawab luasnya saja)', 'Memakai $\\frac{f(a)+f(b)}{2}$ untuk fungsi yang melengkung', 'Membagi dengan $b$, bukan dengan $b-a$', 'Mengira titik $c$ selalu titik tengah selang', 'Merata-ratakan dua rata-rata tanpa memperhatikan lebar masing-masing bagian', 'Mengabaikan nilai mutlak atau titik patah saat mengintegralkan'],
    },
    gen(r, level) {
      const pk = (names) => TT[r.pick(names)](r);
      if (level === 1) return pk(['avg1', 'avg1', 'avg1', 'avg1konsep']);
      if (level === 2) return pk(['avg2ctx', 'avg2ctx', 'avg2suhu', 'avg2eks', 'avg2abs']);
      return pk(['avg3c', 'avg3c', 'avg3p', 'avg3w', 'avg3calc', 'avg3calc']);
    },
  });
})();

;
