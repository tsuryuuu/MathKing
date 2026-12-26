/* gen_aplintegral1.js */
/* gen_aplintegral1.js: apl-luas (luas daerah), apl-cakram (volume benda putar: cakram dan cincin) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, N = KC.num, G = KC.G, L = KC.L;
  const { X, mul, add, pow, neg, sub, div } = A, PI = A.PI, T = KC.T;
  const q = L.q, fmt = (x, d = 6) => KC.fmt(x, d), qc = L.qc;
  const IN_L = 'Luas daerah di antara kurva dihitung dengan mengiris daerah menjadi persegi panjang tipis: tinggi (kurva atas dikurangi kurva bawah) kali lebar $dx$, lalu semuanya dijumlahkan, yaitu diintegralkan. Karena luas tidak boleh negatif, selalu kurangkan yang bawah dari yang atas, dan pecah selang di tempat kurva saling bersilangan.';

  // polinom (koefisien menaik, Q) -> integral tentu eksak [p,q]
  const pint = (c, p, qq) => { const F = [qc(0)].concat(c.map((z, i) => qc(z).div(i + 1))); return L.pev(F, qq).sub(L.pev(F, p)); };
  const psub = (a, b) => { const n = Math.max(a.length, b.length), o = []; for (let i = 0; i < n; i++) o.push(qc(a[i] || 0).sub(qc(b[i] || 0))); return o; };

  const TL = {
    // daerah antara parabola dan sumbu-x / antara parabola dan garis
    luas1(r) {
      const p = r.int(-3, 1), qq = p + r.int(2, 5), k = r.pick([1, 1, 2, -1, -2]), w = qq - p, area = q(Math.abs(k) * w * w * w, 6);
      // f = k(x-p)(x-q)
      const c = [k * p * qq, -k * (p + qq), k], fn = L.fnum(c), withLine = r.chance(0.5);
      let top, bot, stemT, fT, gT;
      if (!withLine) {
        fT = L.ptex(c); stemT = 'Hitung luas daerah yang dibatasi kurva $y=' + fT + '$ dan sumbu-$x$.';
        const sg = pint(c, p, qq);
        return L.numSpec(r, {
          stem: stemT, ans: area,
          okWhy: 'Benar. Kurva memotong sumbu-$x$ di $' + p + '$ dan $' + qq + '$; luas $=\\left|\\int_{' + p + '}^{' + qq + '}f\\,dx\\right|=' + L.qt(area) + '$.',
          mist: [[k > 0 ? sg : area.neg(), 'Itu integral bertanda $\\int_{' + p + '}^{' + qq + '}f\\,dx=' + L.qt(sg) + '$. Kurva ' + (k > 0 ? 'berada di bawah' : 'berada di atas') + ' sumbu-$x$ pada selang itu; luas harus positif.'], [area.mul(6), 'Kamu lupa faktor $\\frac16$ pada $\\frac{|k|(q-p)^{3}}{6}$ (atau salah menyusun integral).'], [area.mul(2), 'Itu dua kali luas sebenarnya: $\\int$ dari $' + p + '$ ke $' + qq + '$ tidak perlu dikalikan 2.'], [area.div(2), 'Itu setengah luas sebenarnya; kamu mungkin menghitung hanya setengah selang.'], [Math.abs(k) * w, 'Itu hanya $|k|(q-p)$ (luas persegi panjang), bukan luas di bawah lengkungan.']],
          intuition: IN_L + ' Di sini daerahnya dibatasi kurva dan sumbu-$x$ (garis $y=0$) di antara dua titik potong.',
          steps: KC.sisip(['Titik potong sumbu-$x$: $' + fT + '=0$ memberi $x=' + p + '$ dan $x=' + qq + '$.', 'Pada selang itu kurva ' + (k > 0 ? 'di bawah' : 'di atas') + ' sumbu-$x$, jadi luas $=' + (k > 0 ? '-' : '') + '\\int_{' + p + '}^{' + qq + '}(' + fT + ')\\,dx$.', 'Antiturunan: $F(x)=' + L.ptex([0].concat(c.map((z, i) => qc(z).div(i + 1)))) + '$, nilainya $F(' + qq + ')-F(' + p + ')=' + L.qt(sg) + '$.', 'Luas $=' + L.qt(area) + '$.'], ["Cari dulu batas daerahnya: tempat kurva memotong sumbu-$x$ ($y=0$).", "Luas di bawah sumbu bernilai negatif pada integral, sedangkan luas tidak boleh negatif.", "Cari antiturunan dengan aturan pangkat, lalu hitung nilai atas dikurangi nilai bawah.", "Luas diambil nilai positifnya."]),
          hints: ['Cari titik potong kurva dengan sumbu-$x$.', 'Tentukan kurva di atas atau di bawah sumbu pada selang itu.', 'Luas tidak boleh negatif.'],
          verify: () => { const nu = N.integrate((x) => Math.abs(fn(x)), p, qq), ok = KC.close(nu, area.v, 1e-7, 1e-9); return { ok, detail: 'Mesin mengintegralkan $|f|$ secara numerik pada $[' + p + ',' + qq + ']$: ' + fmt(nu, 7) + ' dibandingkan ' + fmt(area.v, 7) + (ok ? ' ✓' : ' ✗') }; },
          plot: { xmin: p - 1, xmax: qq + 1, curves: [{ f: fn, label: 'y=f(x)' }], shade: { a: p, b: qq, f: fn }, hlines: [{ y: 0 }] },
        });
      }
      // parabola y = x^2 + b x + c dan garis y = m x + n berpotongan di p,qq (k = 1 atau 2)
      const kk = Math.abs(k), m = r.int(-2, 3);
      // y1 = kk x^2 + (m - kk(p+q)) x + (n + kk p q), y2 = m x + n -> y1 - y2 = kk (x-p)(x-q)
      const n0 = r.int(-2, 4), parC = [n0 + kk * p * qq, m - kk * (p + qq), kk], linC = [n0, m], f1 = L.fnum(parC), g1 = L.fnum(linC);
      const Isg = pint(psub(linC, parC), p, qq);
      const Ipar = pint(parC, p, qq), Ilin = pint(linC, p, qq);
      return L.numSpec(r, {
        stem: 'Hitung luas daerah yang dibatasi parabola $y=' + L.ptex(parC) + '$ dan garis $y=' + L.ptex(linC) + '$.', ans: Isg,
        okWhy: 'Benar. Kedua kurva berpotongan di $x=' + p + '$ dan $x=' + qq + '$; garis berada di atas parabola, luas $=\\int(\\text{garis}-\\text{parabola})\\,dx=' + L.qt(Isg) + '$.',
        mist: [[Isg.neg(), 'Kamu mengurangkan dalam urutan terbalik (atas minus bawah harus positif). Luas tidak boleh negatif.'], [Ipar.v < 0 ? Ipar.neg() : Ipar, 'Itu luas di bawah parabola saja ($\\int y_{parabola}\\,dx$), bukan luas di antara kedua kurva.'], [Ilin, 'Itu luas di bawah garis saja, bukan luas di antara kedua kurva.'], [Isg.mul(2), 'Itu dua kali luas; selang $[' + p + ',' + qq + ']$ hanya dihitung sekali.'], [Isg.mul(kk === 1 ? 6 : 3), 'Kamu lupa faktor pembagi pada integral kuadrat (salah menghitung antiturunan).']],
        intuition: IN_L + ' Titik potong kedua kurva menjadi batas integral.',
        steps: KC.sisip(['Titik potong: samakan $' + L.ptex(parC) + '=' + L.ptex(linC) + '$, diperoleh $' + (kk === 1 ? '' : kk) + L.fac(p) + L.fac(qq) + '=0$, jadi $x=' + p + '$ dan $x=' + qq + '$.', 'Pada selang itu garis ada di atas parabola (uji $x=' + L.qt(q(p + qq, 2)) + '$).', 'Luas $=\\int_{' + p + '}^{' + qq + '}\\big[(' + L.ptex(linC) + ')-(' + L.ptex(parC) + ')\\big]dx=\\int_{' + p + '}^{' + qq + '}(' + L.ptex(psub(linC, parC)) + ')\\,dx=' + L.qt(Isg) + '$.'], ["Batas daerah adalah titik potong kedua grafik, yaitu saat nilai $y$ sama.", "Luas = integral (grafik atas $-$ grafik bawah), jadi harus tahu mana yang di atas.", "Kurangkan dulu, baru integralkan suku demi suku."]),
        hints: ['Samakan kedua persamaan untuk mencari batas.', 'Tentukan kurva mana yang di atas dengan menguji satu titik.', 'Integralkan (atas $-$ bawah).'],
        verify: () => { const nu = N.integrate((x) => Math.abs(f1(x) - g1(x)), p, qq), ok = KC.close(nu, Isg.v, 1e-7, 1e-9); return { ok, detail: 'Mesin mengintegralkan $|y_1-y_2|$ secara numerik: ' + fmt(nu, 7) + ' dibandingkan ' + fmt(Isg.v, 7) + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin: p - 1, xmax: qq + 1, curves: [{ f: f1, label: 'parabola' }, { f: g1, label: 'garis' }], shade: { a: p, b: qq, f: g1, g: f1 } },
      });
    },

    // kurva bersilangan di dalam selang: x(x^2-a^2) atau sin/cos
    luas3(r) {
      const kind = r.pick(['cubic', 'cubic', 'sin']);
      if (kind === 'cubic') {
        const a = r.int(1, 3), area = q(a * a * a * a, 2), fn = (x) => x * (x * x - a * a), sg = 0;
        return L.numSpec(r, {
          stem: 'Hitung luas daerah yang dibatasi kurva $y=x^{3}-' + (a * a === 1 ? '' : a * a) + 'x$ dan sumbu-$x$.', ans: area,
          okWhy: 'Benar. Kurva memotong sumbu-$x$ di $-' + a + '$, $0$, $' + a + '$. Dua daerah kembar berseberangan sumbu; luas $=2\\int_{0}^{' + a + '}|f|\\,dx=2\\cdot' + L.qt(q(a * a * a * a, 4)) + '=' + L.qt(area) + '$.',
          mist: [[0, 'Itu integral bertanda $\\int_{-' + a + '}^{' + a + '}f\\,dx=0$: bagian atas dan bawah sumbu saling meniadakan. Luas harus memecah selang di titik potong dan menjumlahkan nilai mutlak.'], [q(a * a * a * a, 4), 'Itu luas satu daerah saja; ada dua daerah (kiri dan kanan $x=0$).'], [area.mul(2), 'Itu dua kali luas yang benar.'], [area.neg(), 'Luas tidak mungkin negatif.'], [q(a * a * a * a, 3), 'Salah antiturunan: $\\int(x^{3}-' + a * a + 'x)dx=\\frac{x^{4}}{4}-\\frac{' + a * a + 'x^{2}}{2}$.']],
          intuition: IN_L + ' Bila kurva menyilang sumbu di dalam selang, bagian di bawah sumbu bernilai negatif dan bisa menghapus bagian di atas. Karena itu pecah di tiap titik potong.',
          steps: KC.sisip(['Titik potong sumbu-$x$: $x(x^{2}-' + a * a + ')=0$, jadi $x=-' + a + ',0,' + a + '$.', 'Pada $[-' + a + ',0]$ kurva di atas sumbu; pada $[0,' + a + ']$ di bawah. Fungsinya ganjil sehingga dua luasnya sama.', 'Luas $=\\int_{-' + a + '}^{0}f\\,dx-\\int_{0}^{' + a + '}f\\,dx=2\\cdot' + L.qt(q(a * a * a * a, 4)) + '=' + L.qt(area) + '$.'], ["Cari titik potong dengan memfaktorkan.", "Perhatikan tanda fungsi di tiap selang: tempat negatif harus dibalik tandanya.", "Karena simetris, cukup hitung satu bagian lalu dikali dua."]),
          hints: ['Cari semua titik potong dengan sumbu-$x$.', 'Tentukan tanda $f$ di tiap selang.', 'Jumlahkan luas tiap bagian, tiap bagian positif.'],
          verify: () => { const nu = N.integrate((x) => Math.abs(fn(x)), -a, a, [0]), ok = KC.close(nu, area.v, 1e-7, 1e-9); return { ok, detail: 'Mesin mengintegralkan $|f|$ numerik pada $[-' + a + ',' + a + ']$: ' + fmt(nu, 7) + ' dibandingkan ' + fmt(area.v, 7) + (ok ? ' ✓' : ' ✗') }; },
          plot: { xmin: -a - 0.5, xmax: a + 0.5, curves: [{ f: fn, label: 'y=f(x)' }], hlines: [{ y: 0 }] },
        });
      }
      const useSin = r.chance(0.5), area = useSin ? 4 : 2, fn = useSin ? Math.sin : Math.cos, hi = useSin ? 2 * Math.PI : Math.PI, hiT = useSin ? '2\\pi' : '\\pi', nm = useSin ? '\\sin x' : '\\cos x';
      return L.numSpec(r, {
        stem: 'Hitung luas daerah yang dibatasi kurva $y=' + nm + '$ dan sumbu-$x$ untuk $0\\le x\\le ' + hiT + '$.', ans: area,
        okWhy: 'Benar. ' + (useSin ? '$\\sin x\\ge0$ pada $[0,\\pi]$ dan $\\le0$ pada $[\\pi,2\\pi]$; luas $=\\int_{0}^{\\pi}\\sin x\\,dx+\\left|\\int_{\\pi}^{2\\pi}\\sin x\\,dx\\right|=2+2=4$.' : '$\\cos x\\ge0$ pada $[0,\\frac\\pi2]$ dan $\\le0$ pada $[\\frac\\pi2,\\pi]$; luas $=1+1=2$.'),
        mist: [[0, 'Itu integral bertanda $\\int_{0}^{' + hiT + '}' + nm + '\\,dx=0$: bagian atas dan bawah sumbu saling meniadakan. Luas harus memakai nilai mutlak per bagian.'], [useSin ? 2 : 1, 'Itu luas satu bagian saja; ada bagian lain di bawah sumbu yang juga harus dihitung.'], [useSin ? 8 : 4, 'Itu dua kali luas yang benar.'], [useSin ? -4 : -2, 'Luas tidak mungkin negatif.']],
        intuition: IN_L + ' Gelombang sinus dan cosinus bergantian di atas dan di bawah sumbu-$x$, sehingga hasil integral bertanda sering jauh lebih kecil dari luas sebenarnya.',
        steps: KC.sisip(['Cari titik potong sumbu-$x$ pada selang: ' + (useSin ? '$x=0,\\pi,2\\pi$.' : '$x=\\frac{\\pi}{2}$ (di dalam $[0,\\pi]$).'), 'Hitung luas tiap bagian dengan nilai mutlak: ' + (useSin ? '$\\int_{0}^{\\pi}\\sin x\\,dx=2$ dan $\\left|\\int_{\\pi}^{2\\pi}\\sin x\\,dx\\right|=2$.' : '$\\int_{0}^{\\pi/2}\\cos x\\,dx=1$ dan $\\left|\\int_{\\pi/2}^{\\pi}\\cos x\\,dx\\right|=1$.'), 'Total luas $=' + area + '$.'], ["Luas total dihitung per bagian, dipotong di tempat grafik menyeberang sumbu.", "Bagian yang di bawah sumbu diberi nilai mutlak.", "Jumlahkan semua bagian."]),
        hints: ['Gambar sketsa gelombangnya.', 'Pecah selang di titik potong sumbu-$x$.', 'Jumlahkan nilai mutlak tiap bagian.'],
        verify: () => { const nu = N.integrate((x) => Math.abs(fn(x)), 0, hi, [Math.PI / 2, Math.PI]), ok = KC.close(nu, area, 1e-7, 1e-9); return { ok, detail: 'Mesin mengintegralkan $|' + nm + '|$ numerik: ' + fmt(nu, 7) + ' dibandingkan ' + area + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin: -0.3, xmax: hi + 0.3, curves: [{ f: fn, label: 'y=' + nm }], hlines: [{ y: 0 }] },
      });
    },
  };

  KC.register({
    id: 'apl-luas', group: 'aplintegral', title: 'Luas daerah di antara kurva', blurb: 'Iris daerah menjadi persegi panjang tipis, lalu jumlahkan dengan integral.',
    materi: {
      ringkas: 'Luas daerah antara kurva atas $y=f(x)$ dan kurva bawah $y=g(x)$ pada $[a,b]$ adalah $\\int_a^b [f(x)-g(x)]\\,dx$. Batas $a,b$ biasanya titik potong kedua kurva. Jika kurva saling bersilangan di dalam selang, pecah selang di titik potong dan jumlahkan tiap bagian (atas dikurangi bawah), atau integralkan nilai mutlaknya.',
      rumus: ['$L=\\int_a^b [f(x)-g(x)]\\,dx$ dengan $f\\ge g$', 'Luas antara kurva dan sumbu-$x$: $\\int_a^b |f(x)|\\,dx$', 'Parabola dan garis berpotongan di $p,q$: $L=\\frac{|k|(q-p)^{3}}{6}$ dengan $k$ koefisien kuadratnya'],
      salah: ['Memakai integral bertanda sehingga bagian di bawah sumbu mengurangi luas', 'Mengurangkan atas dan bawah dalam urutan terbalik (luas negatif)', 'Lupa mencari titik potong sebagai batas', 'Tidak memecah selang di titik silang kurva'],
    },
    gen(r, level) { return level === 1 ? TL.luas1(r) : level === 2 ? TL.luas1(r) : TL.luas3(r); },
  });
  // ======================= apl-cakram =======================
  const IN_C = 'Putar daerah datar mengelilingi sebuah garis, dan terbentuk benda putar. Iris benda itu tegak lurus sumbu putar: tiap irisan berupa cakram (lingkaran penuh) dengan luas $\\pi r^{2}$, atau cincin (lingkaran berlubang) dengan luas $\\pi(R^{2}-r^{2})$. Volume adalah jumlah semua irisan tipis itu: $V=\\int \\pi(\\text{jari-jari})^{2}\\,dx$. Jari-jari diukur dari sumbu putar, dan dikuadratkan sebelum diintegralkan.';
  // suku monomial [koef Q, eksponen Q]; integral tentu pada [lo,hi] (lo,hi in {0,1} bila eksponen pecahan)
  const mInt = (terms, lo, hi) => { let s = q(0); for (const [c, e] of terms) { const e1 = e.add(1), pw = (x) => (e1.d === 1 ? q(Math.pow(x, e1.n)) : q(x === 0 ? 0 : 1)); s = s.add(c.div(e1).mul(pw(hi).sub(pw(lo)))); } return s; };
  const mSq = (c, e) => [[c.mul(c), e.mul(2)]];
  const mCross = (c1, e1, c2, e2) => [[c1.mul(c2).mul(2), e1.add(e2)]];
  const mTex = (c, e) => T(G.tidy(mul(c, e.d === 1 && e.n === 0 ? 1 : pow(X, e))));
  const piV = (v) => G.tidy(mul(v, PI));
  const TC = {
    cak1(r) {
      const it = r.pick([[q(1), q(1), 1, 4], [q(1), q(2), 1, 2], [q(1), q(1, 2), 1, 4], [q(2), q(1), 1, 3], [q(1), q(1), 2, 3], [q(1), q(3, 2), 1, 1]]), c = it[0], e = it[1], b = r.pick([1, it[2] === 1 ? 2 : 3]);
      const bb = e.d === 1 ? b : 1, f = (x) => c.v * Math.pow(x, e.v), fT = mTex(c, e);
      const V = mInt(mSq(c, e), 0, bb), ans = piV(V), noPi = V, noSq = mInt([[c, e]], 0, bb).mul(1), sqInt = mInt([[c, e]], 0, bb).mul(mInt([[c, e]], 0, bb));
      return L.numSpec(r, {
        stem: 'Daerah di bawah kurva $y=' + fT + '$, di atas sumbu-$x$, untuk $0\\le x\\le ' + bb + '$ diputar mengelilingi sumbu-$x$. Hitung volume benda putarnya.', ans,
        okWhy: 'Benar. $V=\\pi\\int_{0}^{' + bb + '}(' + fT + ')^{2}dx=' + T(ans) + '$.',
        mist: [[noPi, 'Kamu lupa faktor $\\pi$. Tiap irisan adalah cakram berluas $\\pi r^{2}$.'], [piV(noSq), 'Kamu mengintegralkan jari-jari tanpa dikuadratkan ($\\pi\\int f\\,dx$). Luas cakram memakai $r^{2}$.'], [piV(sqInt), 'Kamu mengkuadratkan hasil integralnya: $\\pi\\left(\\int f\\,dx\\right)^{2}$. Yang benar $\\pi\\int f^{2}\\,dx$ (kuadrat di dalam integral).'], [piV(V.mul(2)), 'Itu $2\\pi\\int f^{2}$: itu rumus yang salah untuk cakram (faktor $2\\pi$ milik kulit tabung).'], [piV(V.div(2)), 'Itu setengah dari volume sebenarnya.']],
        intuition: IN_C,
        steps: KC.sisip(['Irisan tegak lurus sumbu-$x$ berupa cakram berjari-jari $r=f(x)=' + fT + '$.', '$V=\\pi\\int_{0}^{' + bb + '}[f(x)]^{2}dx=\\pi\\int_{0}^{' + bb + '}' + T(G.tidy(mul(c.mul(c), pow(X, e.mul(2))))) + '\\,dx$.', 'Hasil integral $=' + L.qt(V) + '$, sehingga $V=' + T(ans) + '$.'], ["Bayangkan benda putar diiris tipis: tiap irisan berbentuk cakram.", "Volume satu irisan = luas lingkaran $\\pi r^{2}$ kali tebal $dx$, lalu dijumlahkan dengan integral.", "Kuadratkan jari-jari dulu, baru integralkan."]),
        hints: ['Jari-jari cakram adalah tinggi kurva.', 'Volume $=\\pi\\int r^{2}\\,dx$.', 'Kuadratkan $f$ sebelum diintegralkan.'],
        verify: () => { const nu = Math.PI * N.integrate((x) => f(x) * f(x), 0, bb), ok = KC.close(nu, A.constVal(ans), 1e-7, 1e-9); return { ok, detail: 'Mesin menghitung $\\pi\\int f^{2}dx$ numerik: ' + fmt(nu, 7) + ' dibandingkan ' + fmt(A.constVal(ans), 7) + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin: -0.2, xmax: bb + 0.3, curves: [{ f, label: 'y=f(x)' }, { f: (x) => -f(x), label: '' }], shade: { a: 0, b: bb, f } },
      });
    },
    cak2(r) {
      const sets = [
        { R: [q(1), q(1, 2)], r: [q(1), q(1)], lo: 0, hi: 1, Rt: '\\sqrt{x}', rt: 'x' },
        { R: [q(1), q(1)], r: [q(1), q(2)], lo: 0, hi: 1, Rt: 'x', rt: 'x^{2}' },
        { R: [q(1), q(1, 2)], r: [q(1), q(2)], lo: 0, hi: 1, Rt: '\\sqrt{x}', rt: 'x^{2}' },
        { R: [q(2), q(0)], r: [q(1), q(1)], lo: 0, hi: 2, Rt: '2', rt: 'x' },
        { R: [q(1), q(1)], r: [q(1, 2), q(1)], lo: 0, hi: 2, Rt: 'x', rt: '\\frac{x}{2}' },
        { R: [q(3), q(0)], r: [q(1), q(2)], lo: 0, hi: 1, Rt: '3', rt: 'x^{2}' },
      ];
      const S = r.pick(sets), [cR, eR] = S.R, [cr, er] = S.r, Rf = (x) => cR.v * Math.pow(x, eR.v), rf = (x) => cr.v * Math.pow(x, er.v);
      const good = mInt(mSq(cR, eR).concat(mSq(cr, er).map(([c, e]) => [c.neg(), e])), S.lo, S.hi), ans = piV(good);
      const wrongD = mInt(mSq(cR, eR).concat(mCross(cR, eR, cr, er).map(([c, e]) => [c.neg(), e])).concat(mSq(cr, er)), S.lo, S.hi);
      const outerOnly = mInt(mSq(cR, eR), S.lo, S.hi), noSq = mInt([[cR, eR], [cr.neg(), er]], S.lo, S.hi);
      return L.numSpec(r, {
        stem: 'Daerah di antara kurva $y=' + S.Rt + '$ (atas) dan $y=' + S.rt + '$ (bawah), untuk $' + S.lo + '\\le x\\le ' + S.hi + '$, diputar mengelilingi sumbu-$x$. Hitung volume benda putarnya.', ans,
        okWhy: 'Benar. Irisannya cincin: $V=\\pi\\int_{' + S.lo + '}^{' + S.hi + '}\\big[(' + S.Rt + ')^{2}-(' + S.rt + ')^{2}\\big]dx=' + T(ans) + '$.',
        mist: [[piV(wrongD), 'Kamu memakai $(R-r)^{2}$ (kuadrat selisih). Yang benar $R^{2}-r^{2}$: kuadratkan tiap jari-jari lebih dulu, baru dikurangkan.'], [piV(outerOnly), 'Kamu hanya memakai jari-jari luar. Ada lubang berjari-jari $r$ yang harus dikurangkan (cincin, bukan cakram penuh).'], [piV(noSq), 'Kamu mengintegralkan $R-r$ tanpa dikuadratkan. Luas cincin memakai $R^{2}-r^{2}$.'], [good, 'Kamu lupa faktor $\\pi$ pada luas cincin.'], [piV(good.mul(2)), 'Itu dua kali volume sebenarnya.']],
        intuition: IN_C + ' Bila daerahnya tidak menempel pada sumbu putar, irisannya berlubang di tengah: cincin dengan jari-jari luar $R$ (kurva yang jauh dari sumbu) dan dalam $r$.',
        steps: KC.sisip(['Jari-jari luar $R=' + S.Rt + '$ dan jari-jari dalam $r=' + S.rt + '$ (diukur dari sumbu-$x$).', '$V=\\pi\\int_{' + S.lo + '}^{' + S.hi + '}(R^{2}-r^{2})\\,dx=\\pi\\int_{' + S.lo + '}^{' + S.hi + '}\\big[(' + S.Rt + ')^{2}-(' + S.rt + ')^{2}\\big]dx$.', 'Hasil integral $=' + L.qt(good) + '$, jadi $V=' + T(ans) + '$.'], ["Ada lubang di tengah, jadi irisannya berbentuk cincin.", "Luas cincin = lingkaran luar dikurangi lingkaran dalam: $\\pi(R^{2}-r^{2})$.", "Perhatikan: kuadratkan masing-masing dulu, jangan kurangkan lalu dikuadratkan."]),
        hints: ['Tentukan kurva yang lebih jauh dari sumbu putar: itu jari-jari luar.', 'Volume $=\\pi\\int(R^{2}-r^{2})dx$.', 'Kuadratkan masing-masing sebelum dikurangkan.'],
        verify: () => { const nu = Math.PI * N.integrate((x) => Rf(x) * Rf(x) - rf(x) * rf(x), S.lo, S.hi), ok = KC.close(nu, A.constVal(ans), 1e-7, 1e-9); return { ok, detail: 'Mesin menghitung $\\pi\\int(R^{2}-r^{2})dx$ numerik: ' + fmt(nu, 7) + ' dibandingkan ' + fmt(A.constVal(ans), 7) + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin: -0.2, xmax: S.hi + 0.3, curves: [{ f: Rf, label: 'R' }, { f: rf, label: 'r' }], shade: { a: S.lo, b: S.hi, f: Rf, g: rf } },
      });
    },
    // diputar terhadap garis y=k
    cak3(r) {
      const n = r.pick([1, 2, 3]), k = r.pick([1, 2, -1, -2]), f = (x) => Math.pow(x, n), fT = n === 1 ? 'x' : 'x^{' + n + '}';
      const If = q(1, n + 1), If2 = q(1, 2 * n + 1), kq = q(k);
      const V = k > 0 ? If2.neg().add(If.mul(2 * k)) : If2.add(If.mul(-2 * k)), ans = piV(V);
      const Rr = (x) => (k > 0 ? k : f(x) - k), rr = (x) => (k > 0 ? k - f(x) : -k);
      const ignoreK = If2, wrongSign = k > 0 ? If2.add(If.mul(2 * k)) : If2.neg().add(If.mul(-2 * k)), onlyOuter = If2.sub(If.mul(2 * k)).add(q(k * k));
      const noPiV = V;
      return L.numSpec(r, {
        stem: 'Daerah yang dibatasi $y=' + fT + '$, sumbu-$x$, dan garis $x=1$ diputar mengelilingi garis $y=' + k + '$. Hitung volume benda putarnya.', ans,
        okWhy: 'Benar. ' + (k > 0 ? 'Garis putar di atas daerah: jari-jari luar $' + k + '$, dalam $' + k + '-' + fT + '$.' : 'Garis putar di bawah daerah: jari-jari luar $' + fT + '+' + -k + '$, dalam $' + -k + '$.') + ' $V=' + T(ans) + '$.',
        mist: [[piV(ignoreK), 'Kamu mengabaikan garis putar $y=' + k + '$ dan memutar terhadap sumbu-$x$ ($\\pi\\int f^{2}dx$). Jari-jari harus diukur dari sumbu putar yang sebenarnya.'], [piV(wrongSign), 'Tanda suku tengah salah. Jari-jari luar dan dalam harus disusun sesuai letak garis putar terhadap daerah.'], [piV(onlyOuter), 'Kamu hanya memakai $(f-k)^{2}$ (satu jari-jari). Daerah menempel pada sumbu-$x$ sehingga ada lubang: kurangkan jari-jari dalam kuadrat.'], [noPiV, 'Kamu lupa faktor $\\pi$.'], [piV(V.mul(2)), 'Itu dua kali volume sebenarnya.']],
        intuition: IN_C + ' Bila garis putarnya bukan sumbu-$x$, jari-jari harus diukur dari garis itu. Karena daerah menempel pada sumbu-$x$ tetapi garis putar berada di luar daerah, irisannya berupa cincin.',
        steps: KC.sisip(['Irisan tegak lurus sumbu-$x$ adalah cincin. ' + (k > 0 ? 'Jari-jari luar $R=' + k + '$ (ke sumbu-$x$), dalam $r=' + k + '-' + fT + '$ (ke kurva).' : 'Jari-jari luar $R=' + fT + '+' + -k + '$ (ke kurva), dalam $r=' + -k + '$ (ke sumbu-$x$).'), '$V=\\pi\\int_{0}^{1}(R^{2}-r^{2})dx=\\pi\\int_{0}^{1}(' + (k > 0 ? 2 * k + fT + '-' + (n === 1 ? 'x^{2}' : 'x^{' + 2 * n + '}') : (n === 1 ? 'x^{2}' : 'x^{' + 2 * n + '}') + '+' + -2 * k + fT) + ')\\,dx$.', 'Hasil integral $=' + L.qt(V) + '$, sehingga $V=' + T(ans) + '$.'], ["Sumbu putarnya bukan sumbu-$x$, jadi jari-jari diukur dari garis sumbu yang baru.", "Susun $R^{2}-r^{2}$ lalu jabarkan sebelum diintegralkan.", "Integralkan suku demi suku."]),
        hints: ['Ukur jari-jari dari garis putar, bukan dari sumbu-$x$.', 'Tentukan jari-jari luar dan dalam untuk irisan di $x$.', 'Gunakan $\\pi\\int(R^{2}-r^{2})dx$.'],
        verify: () => { const nu = Math.PI * N.integrate((x) => Rr(x) * Rr(x) - rr(x) * rr(x), 0, 1), ok = KC.close(nu, A.constVal(ans), 1e-7, 1e-9); return { ok, detail: 'Mesin menghitung $\\pi\\int(R^{2}-r^{2})dx$ numerik: ' + fmt(nu, 7) + ' dibandingkan ' + fmt(A.constVal(ans), 7) + (ok ? ' ✓' : ' ✗') }; },
        plot: { xmin: -0.3, xmax: 1.4, curves: [{ f, label: 'y=f(x)' }], hlines: [{ y: k, label: 'sumbu putar' }], shade: { a: 0, b: 1, f } },
      });
    },
  };
  KC.register({
    id: 'apl-cakram', group: 'aplintegral', title: 'Volume benda putar (cakram dan cincin)', blurb: 'Putar sebuah daerah, iris menjadi cakram atau cincin, jumlahkan volumenya.',
    materi: {
      ringkas: 'Memutar daerah di bawah $y=f(x)$ pada $[a,b]$ mengelilingi sumbu-$x$ menghasilkan benda yang dapat diiris menjadi cakram berjari-jari $f(x)$: $V=\\pi\\int_a^b [f(x)]^{2}dx$. Bila daerah berada di antara dua kurva, irisannya cincin: $V=\\pi\\int_a^b (R^{2}-r^{2})dx$. Bila sumbu putarnya garis lain, ukur jari-jari dari garis itu.',
      rumus: ['Cakram: $V=\\pi\\int_a^b [f(x)]^{2}\\,dx$', 'Cincin: $V=\\pi\\int_a^b \\big[R(x)^{2}-r(x)^{2}\\big]\\,dx$', 'Putar terhadap $y=k$: jari-jari $=|f(x)-k|$'],
      salah: ['Lupa faktor $\\pi$', 'Tidak mengkuadratkan jari-jari, atau mengkuadratkan hasil integral', 'Memakai $(R-r)^{2}$ bukan $R^{2}-r^{2}$', 'Mengukur jari-jari dari sumbu-$x$ padahal sumbu putarnya $y=k$'],
    },
    gen(r, level) { return level === 1 ? TC.cak1(r) : level === 2 ? TC.cak2(r) : TC.cak3(r); },
  });
})();

;
