/* gen_aplintegral2.js */
/* gen_aplintegral2.js: apl-kulit (kulit tabung) dan apl-busur (panjang busur) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, N = KC.num, L = KC.L, T = KC.T, G = KC.G;
  const { mul, add, sub, div, pow, neg, sqrt, ln, X } = A, PI = A.PI;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const piV = (v) => G.tidy(mul(v, PI));
  const val = (x) => A.constVal(G.tidy(A.C(x)));
  const xp = (n) => (n === 0 ? '1' : n === 1 ? 'x' : 'x^{' + n + '}');

  // ============================================================ apl-kulit
  const KT = 'Bayangkan benda putar itu sebagai tumpukan kulit tabung tipis, seperti lapisan kulit bawang. Satu kulit pada jarak $x$ dari sumbu putar punya keliling $2\\pi x$, tinggi $f(x)$, dan tebal $dx$, jadi volumenya $2\\pi x\\,f(x)\\,dx$. Jumlahkan semua kulit: $V=2\\pi\\int x\\,f(x)\\,dx$. Cara ini hasilnya sama dengan cakram, hanya mengiris sejajar sumbu putar.';
  const mono = (c, e) => [c, e]; // c x^e
  const mInt = (terms, b) => terms.reduce((s, [c, e]) => s.add(c.div(e.add(1)).mul(e.add(1).d === 1 ? q(Math.pow(b, e.add(1).n)) : q(1))), q(0));
  const mkVer = (fn, ex, b) => () => { const nu = Math.PI * 2 * N.integrate(fn, 0, b), got = val(ex), ok = KC.close(nu, got, 1e-7, 1e-9); return { ok, detail: 'Mesin menghitung numerik $2\\pi\\int$ kulit: ' + fmt(nu) + ' dibandingkan ' + fmt(got) + (ok ? ' ✓' : ' ✗') }; };
  const kul = {
    k1(r) {
      const n = r.pick([1, 2, 3]), c = r.pick([1, 1, 2, 3]), b = r.pick([1, 2, 3]);
      const fT = c === 1 ? xp(n) : c + xp(n), V = q(c).mul(q(Math.pow(b, n + 2), n + 2)), ans = piV(V.mul(2));
      const fn = (x) => x * c * Math.pow(x, n);
      return L.numSpec(r, {
        stem: 'Daerah di bawah kurva $y=' + fT + '$, di atas sumbu-$x$, untuk $0\\le x\\le ' + b + '$ diputar mengelilingi sumbu-$y$. Hitung volumenya dengan metode kulit tabung.', ans: V.mul(2).mul(1) && ans,
        okWhy: 'Benar. $V=2\\pi\\int_{0}^{' + b + '}x\\cdot ' + fT + '\\,dx=' + T(ans) + '$.',
        mist: [[V.mul(2), 'Faktor $\\pi$ terlupa: keliling kulit adalah $2\\pi x$.'], [piV(V), 'Faktor $2$ terlupa: $2\\pi$ (bukan $\\pi$) berasal dari keliling.'], [piV(q(c).mul(q(Math.pow(b, n + 1), n + 1)).mul(2)), 'Faktor jari-jari $x$ terlupa. Kulit pada jarak $x$ punya keliling $2\\pi x$, jadi yang diintegralkan adalah $x\\,f(x)$, bukan $f(x)$ saja.'], [piV(q(c * c).mul(q(Math.pow(b, 2 * n + 1), 2 * n + 1))), 'Itu rumus cakram $\\pi\\int f^{2}dx$ untuk putaran mengelilingi sumbu-$x$, bukan kulit untuk sumbu-$y$.'], [piV(V.mul(4)), 'Itu dua kali volume sebenarnya.']],
        intuition: KT, steps: KC.sisip(['Kulit pada jarak $x$ dari sumbu-$y$: jari-jari $x$, tinggi $' + fT + '$.', '$V=2\\pi\\int_{0}^{' + b + '}x\\cdot ' + fT + '\\,dx=2\\pi\\int_{0}^{' + b + '}' + (c === 1 ? xp(n + 1) : c + xp(n + 1)) + '\\,dx$.', 'Hasil integral $=' + L.qt(V) + '$, sehingga $V=' + T(ans) + '$.'], ["Metode kulit: irisan sejajar sumbu putar membentuk tabung tipis.", "Luas selimut tabung = keliling $2\\pi x$ kali tinggi, lalu dikali tebal $dx$.", "Integralkan dengan aturan pangkat."]),
        hints: ['Sumbu putar: sumbu-$y$, jari-jari kulit $=x$.', '$V=2\\pi\\int x f(x)\\,dx$.', 'Kalikan $x$ dengan fungsi sebelum diintegralkan.'], verify: mkVer(fn, ans, b),
        plot: { xmin: -0.3, xmax: b + 0.3, curves: [{ f: (x) => c * Math.pow(x, n), label: 'y=f(x)' }], shade: { a: 0, b, f: (x) => c * Math.pow(x, n) } },
      });
    },
    k2(r) {
      const sets = [
        { top: mono(q(1), q(1)), bot: mono(q(1), q(2)), b: 1, tt: 'x', bt: 'x^{2}' }, { top: mono(q(1), q(1, 2)), bot: mono(q(1), q(2)), b: 1, tt: '\\sqrt{x}', bt: 'x^{2}' },
        { top: mono(q(1), q(1)), bot: mono(q(1), q(3)), b: 1, tt: 'x', bt: 'x^{3}' }, { top: mono(q(2), q(1)), bot: mono(q(1), q(2)), b: 2, tt: '2x', bt: 'x^{2}' },
        { top: mono(q(1), q(1, 2)), bot: mono(q(1), q(1)), b: 1, tt: '\\sqrt{x}', bt: 'x' }, { top: mono(q(3), q(0)), bot: mono(q(1), q(2)), b: 1, tt: '3', bt: 'x^{2}' },
      ];
      const S = r.pick(sets), [cT, eT] = S.top, [cB, eB] = S.bot, b = S.b;
      const term = (c, e) => mInt([[c, e.add(1)]], b); // integral of x * c x^e
      const I = term(cT, eT).sub(term(cB, eB)), ans = piV(I.mul(2));
      const fT = (x) => cT.v * Math.pow(x, eT.v), fB = (x) => cB.v * Math.pow(x, eB.v);
      const noX = mInt([[cT, eT], [cB.neg(), eB]], b);
      const sq = mInt([[cT.mul(cT), eT.mul(2)], [cB.mul(cB).neg(), eB.mul(2)]], b);
      return L.numSpec(r, {
        stem: 'Daerah di antara kurva $y=' + S.tt + '$ (atas) dan $y=' + S.bt + '$ (bawah) untuk $0\\le x\\le ' + b + '$ diputar mengelilingi sumbu-$y$. Hitung volumenya.', ans,
        okWhy: 'Benar. Tinggi kulit $=' + S.tt + '-' + S.bt + '$, jadi $V=2\\pi\\int_{0}^{' + b + '}x\\,(' + S.tt + '-' + S.bt + ')\\,dx=' + T(ans) + '$.',
        mist: [[I.mul(2), 'Faktor $\\pi$ terlupa.'], [piV(I), 'Faktor $2$ terlupa pada $2\\pi$.'], [piV(noX.mul(2)), 'Jari-jari kulit $x$ terlupa: yang diintegralkan harus $x\\,(\\text{tinggi})$.'], [piV(sq), 'Itu rumus cincin terhadap sumbu-$x$ ($\\pi\\int(R^{2}-r^{2})dx$), bukan kulit tabung untuk sumbu-$y$.'], [piV(term(cT, eT).mul(2)), 'Hanya kurva atas yang dipakai; kurva bawah harus dikurangkan sebagai tinggi kulit.']],
        intuition: KT + ' Bila daerah di antara dua kurva, tinggi kulit adalah selisih kurva atas dan bawah.', steps: KC.sisip(['Tinggi kulit $h(x)=' + S.tt + '-' + S.bt + '$, jari-jari $x$.', '$V=2\\pi\\int_{0}^{' + b + '}x\\,h(x)\\,dx$.', 'Hasil integral $=' + L.qt(I) + '$, jadi $V=' + T(ans) + '$.'], ["Tinggi tabung = kurva atas dikurangi kurva bawah.", "Volume = jumlah semua tabung: $2\\pi\\int x\\,h(x)\\,dx$.", "Jabarkan $x\\,h(x)$ lalu integralkan suku demi suku."]),
        hints: ['Jari-jari kulit $=x$, tinggi $=$ atas $-$ bawah.', '$V=2\\pi\\int x\\,h(x)\\,dx$.', 'Integralkan suku demi suku.'], verify: mkVer((x) => x * (fT(x) - fB(x)), ans, b),
        plot: { xmin: -0.2, xmax: b + 0.3, curves: [{ f: fT, label: 'atas' }, { f: fB, label: 'bawah' }], shade: { a: 0, b, f: fT, g: fB } },
      });
    },
    k3(r) {
      const n = r.pick([1, 2, 3]), k = r.pick([-1, -2, 2, 3]); // putar mengelilingi x = k
      const rad = (x) => Math.abs(x - k), fn = (x) => rad(x) * Math.pow(x, n);
      const I1 = q(1, n + 2), I0 = q(1, n + 1);
      const I = k < 0 ? I1.add(I0.mul(-k)) : I0.mul(k).sub(I1), ans = piV(I.mul(2));
      const radT = k < 0 ? 'x+' + -k : k + '-x';
      const wrong = k < 0 ? I0.mul(-k).sub(I1) : I1.add(I0.mul(k));
      return L.numSpec(r, {
        stem: 'Daerah di bawah kurva $y=' + xp(n) + '$, di atas sumbu-$x$, untuk $0\\le x\\le 1$ diputar mengelilingi garis $x=' + k + '$. Hitung volumenya.', ans,
        okWhy: 'Benar. Jari-jari kulit $=' + radT + '$ (jarak $x$ ke garis $x=' + k + '$), sehingga $V=2\\pi\\int_{0}^{1}(' + radT + ')' + xp(n) + '\\,dx=' + T(ans) + '$.',
        mist: [[piV(I1.mul(2)), 'Kamu memakai jari-jari $x$ (putaran terhadap sumbu-$y$) dan mengabaikan garis putar $x=' + k + '$.'], [piV(wrong.mul(2)), 'Tanda jari-jari keliru: jarak dari $x$ ke garis $x=' + k + '$ adalah $' + radT + '$, bukan $' + (k < 0 ? (-k) + '-x' : 'x+' + k) + '$.'], [I.mul(2), 'Faktor $\\pi$ terlupa pada $2\\pi$.'], [piV(I), 'Faktor $2$ terlupa pada $2\\pi$.'], [piV(I0.mul(2 * Math.abs(k))), 'Kamu hanya memakai jarak konstan $' + Math.abs(k) + '$ sebagai jari-jari, tanpa suku $x$.']],
        intuition: KT + ' Bila garis putarnya bukan sumbu-$y$, jari-jari kulit adalah jarak dari $x$ ke garis putar itu.', steps: KC.sisip(['Jari-jari kulit $=' + radT + '$, tinggi $=' + xp(n) + '$.', '$V=2\\pi\\int_{0}^{1}(' + radT + ')' + xp(n) + '\\,dx$.', 'Hasil integral $=' + L.qt(I) + '$, jadi $V=' + T(ans) + '$.'], ["Jari-jari kulit adalah jarak irisan ke sumbu putar.", "Susun rumus $V=2\\pi\\int(\\text{jari-jari})(\\text{tinggi})\\,dx$.", "Jabarkan dulu, baru integralkan."]),
        hints: ['Jari-jari adalah jarak ke garis putar.', 'Ke garis $x=' + k + '$: $' + radT + '$.', '$V=2\\pi\\int r\\,h\\,dx$.'], verify: mkVer(fn, ans, 1),
        plot: { xmin: Math.min(k, 0) - 0.5, xmax: Math.max(k, 1) + 0.5, curves: [{ f: (x) => Math.pow(x, n), label: 'y=f(x)' }], vlines: [{ x: k, label: 'sumbu putar' }], shade: { a: 0, b: 1, f: (x) => Math.pow(x, n) } },
      });
    },
  };
  KC.register({
    id: 'apl-kulit', group: 'aplintegral', title: 'Volume dengan kulit tabung', blurb: 'Iris sejajar sumbu putar: $V=2\\pi\\int x\\,f(x)\\,dx$',
    materi: { ringkas: 'Metode kulit tabung memotong benda putar menjadi kulit silinder tipis. Kulit pada jarak $x$ dari sumbu putar punya keliling $2\\pi x$, tinggi $f(x)$, tebal $dx$. Volume: $V=2\\pi\\int_a^b x\\,f(x)\\,dx$ untuk putaran mengelilingi sumbu-$y$. Bila sumbunya garis $x=k$, ganti jari-jari $x$ dengan $|x-k|$.', rumus: ['$V=2\\pi\\displaystyle\\int_a^b x\\,f(x)\\,dx$ (sumbu-$y$)', '$V=2\\pi\\displaystyle\\int_a^b |x-k|\\,f(x)\\,dx$ (garis $x=k$)', 'Dua kurva: tinggi $=f(x)-g(x)$'], salah: ['Lupa faktor jari-jari $x$ di dalam integral', 'Memakai $\\pi$ saja, bukan $2\\pi$', 'Mencampur dengan rumus cakram $\\pi\\int f^{2}dx$', 'Mengabaikan garis putar yang bukan sumbu-$y$'] },
    gen(r, lv) { return lv === 1 ? kul.k1(r) : lv === 2 ? kul.k2(r) : kul.k3(r); },
  });

  // ============================================================ apl-busur
  const BS = 'Panjang busur adalah panjang benang yang dibentangkan mengikuti kurva. Potong kurva jadi bagian-bagian pendek: tiap bagian hampir lurus, dan menurut Pythagoras panjangnya $\\sqrt{dx^{2}+dy^{2}}=\\sqrt{1+(f\'(x))^{2}}\\,dx$. Jumlahkan semuanya: $L=\\int_a^b\\sqrt{1+(f\'(x))^{2}}\\,dx$. Fungsi pada soal dipilih agar bentuk di dalam akar menjadi kuadrat sempurna.';
  const arcV = (fp, a, b, ans) => () => { const nu = N.integrate((x) => Math.sqrt(1 + fp(x) * fp(x)), a, b), got = val(ans), ok = KC.close(nu, got, 1e-6, 1e-8); return { ok, detail: 'Mesin menghitung numerik $\\int\\sqrt{1+f\'^{2}}dx$: ' + fmt(nu) + ' dibandingkan ' + fmt(got) + (ok ? ' ✓' : ' ✗') }; };
  const arc = {
    s1(r) {
      const t = r.int(0, 1);
      if (t === 0) { // garis lurus y = m x + c, m = 3/4, 4/3, 5/12, 12/5
        const [pn, pd, hyp] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13]]), a = r.int(0, 2), b = a + r.int(2, 5), m = q(pn, pd), c = r.int(-2, 3);
        const ans = q(hyp * (b - a), pd), fp = () => m.v;
        const cT = c === 0 ? '' : (c > 0 ? '+' : '-') + Math.abs(c);
        return L.numSpec(r, { stem: 'Hitung panjang busur kurva $y=\\frac{' + pn + '}{' + pd + '}x' + cT + '$ untuk $' + a + '\\le x\\le ' + b + '$.', ans,
          okWhy: 'Benar. $f\'=\\frac{' + pn + '}{' + pd + '}$ sehingga $\\sqrt{1+f\'^{2}}=\\frac{' + hyp + '}{' + pd + '}$ dan $L=\\frac{' + hyp + '}{' + pd + '}(' + (b - a) + ')=' + L.qt(ans) + '$.',
          mist: [[q(b - a), 'Kamu memakai panjang selang $' + (b - a) + '$ saja; garis miring lebih panjang dari proyeksinya pada sumbu-$x$.'], [q((b - a) * pn, pd), 'Kamu memakai $\\int|f\'|dx$ tanpa suku $1$ di dalam akar.'], [q(pn * pn + pd * pd, pd * pd).mul(b - a), 'Kamu lupa menarik akar pada $1+f\'^{2}$.'], [q(hyp * (b - a), pd + 1), 'Penyebut $' + pd + '$ diganti secara keliru.'], [q(pd * (b - a), hyp), 'Pecahan $\\frac{' + hyp + '}{' + pd + '}$ terbalik.']],
          intuition: BS + ' Untuk garis lurus hasilnya sama dengan rumus jarak: $\\sqrt{(\\Delta x)^{2}+(\\Delta y)^{2}}$.', steps: KC.sisip(['$f\'(x)=\\frac{' + pn + '}{' + pd + '}$.', '$\\sqrt{1+f\'^{2}}=\\sqrt{1+\\frac{' + pn * pn + '}{' + pd * pd + '}}=\\frac{' + hyp + '}{' + pd + '}$.', '$L=\\frac{' + hyp + '}{' + pd + '}\\cdot(' + b + '-' + a + ')=' + L.qt(ans) + '$.'], ["Panjang busur memakai Pythagoras untuk potongan kecil: $ds=\\sqrt{1+(y')^{2}}\\,dx$.", "Turunannya konstan, sehingga akar juga konstan.", "Integral konstanta = konstanta kali lebar selang."]),
          hints: ['Cari $f\'(x)$.', 'Hitung $\\sqrt{1+f\'^{2}}$.', 'Integralkan konstanta pada selang.'], verify: arcV(fp, a, b, ans) });
      }
      const m = r.pick([2, 3, 4]), b = m * m - 1, ans = q(2 * (m * m * m - 1), 3), fp = (x) => Math.sqrt(x);
      return L.numSpec(r, { stem: 'Hitung panjang busur kurva $y=\\frac{2}{3}x^{3/2}$ untuk $0\\le x\\le ' + b + '$.', ans,
        okWhy: 'Benar. $f\'=\\sqrt{x}$ sehingga $\\sqrt{1+f\'^{2}}=\\sqrt{1+x}$ dan $L=\\frac23(1+x)^{3/2}\\Big|_{0}^{' + b + '}=\\frac23(' + m * m * m + '-1)=' + L.qt(ans) + '$.',
        mist: [[q(2 * m * m * m, 3), 'Batas bawah $x=0$ ikut dihitung: $\\frac23(1+0)^{3/2}=\\frac23$ harus dikurangkan.'], [q(b + b * b, 2), 'Kamu mengintegralkan $1+f\'^{2}$ tanpa akar: $\\int(1+x)dx$.'], [q(2 * (m * m * m - 1), 3).add(q(1)), 'Konstanta $+1$ keliru: batas bawah memberi $-\\frac23$.'], [q(m * m * m - 1, 3), 'Faktor $2$ dari $\\frac23$ pada antiturunan terlupa.']],
        intuition: BS, steps: KC.sisip(['$f\'(x)=x^{1/2}$ sehingga $1+f\'^{2}=1+x$.', '$L=\\int_{0}^{' + b + '}\\sqrt{1+x}\\,dx=\\frac23(1+x)^{3/2}\\Big|_{0}^{' + b + '}$.', '$=\\frac23(' + m * m * m + '-1)=' + L.qt(ans) + '$.'], ["Panjang busur memakai Pythagoras untuk potongan kecil: $ds=\\sqrt{1+(y')^{2}}\\,dx$.", "Misalkan $u=1+x$ untuk mengintegralkan akarnya.", "Masukkan batas atas dan bawah lalu kurangkan."]),
        hints: ['$f\'=\\sqrt{x}$.', '$\\sqrt{1+f\'^{2}}=\\sqrt{1+x}$.', 'Antiturunan $\\frac23(1+x)^{3/2}$.'], verify: arcV(fp, 0, b, ans) });
    },
    s2(r) {
      const t = r.int(0, 1);
      if (t === 0) { const m = r.int(1, 3), b = m, ans = q(b * b * b, 3).add(q(b)), fp = (x) => x * Math.sqrt(x * x + 2);
        return L.numSpec(r, { stem: 'Hitung panjang busur kurva $y=\\frac13(x^{2}+2)^{3/2}$ untuk $0\\le x\\le ' + b + '$.', ans,
          okWhy: 'Benar. $f\'=x\\sqrt{x^{2}+2}$, $1+f\'^{2}=(x^{2}+1)^{2}$, sehingga $L=\\int_{0}^{' + b + '}(x^{2}+1)dx=' + L.qt(ans) + '$.',
          mist: [[q(b * b * b, 3), 'Suku $+1$ pada $x^{2}+1$ terlupa.'], [q(b), 'Suku $x^{2}$ terlupa.'], [q(b * b * b + b, 1).mul(q(2, 3)), 'Faktor $\\frac13$ pada antiturunan $x^{2}$ dipakai pada $x$ juga.'], [q(b * b * b, 3).add(q(b * b, 2)), 'Antiturunan konstanta $1$ adalah $x$, bukan $\\frac{x^{2}}{2}$.'], [q(b * b * b * b, 4).add(q(b * b, 2)), 'Kamu mengintegralkan $f\'$ dikali sesuatu; yang diintegralkan adalah $\\sqrt{1+f\'^{2}}=x^{2}+1$.']],
          intuition: BS, steps: KC.sisip(['$f\'(x)=x\\sqrt{x^{2}+2}$.', '$1+f\'^{2}=1+x^{2}(x^{2}+2)=(x^{2}+1)^{2}$, jadi akarnya $x^{2}+1$.', '$L=\\int_{0}^{' + b + '}(x^{2}+1)dx=' + L.qt(ans) + '$.'], ["Panjang busur memakai Pythagoras untuk potongan kecil: $ds=\\sqrt{1+(y')^{2}}\\,dx$.", "Bentuk di dalam akar ternyata kuadrat sempurna, sehingga akarnya hilang.", "Integralkan suku demi suku."]),
          hints: ['Turunkan dengan aturan rantai.', '$1+f\'^{2}$ adalah kuadrat sempurna.', 'Akar menghasilkan $x^{2}+1$.'], verify: arcV(fp, 0, b, ans) }); }
      const b = r.int(2, 4), ans = q(b * b * b - 1, 3).add(q(1, 4).mul(q(b - 1, b))), fp = (x) => x * x - 1 / (4 * x * x);
      return L.numSpec(r, { stem: 'Hitung panjang busur kurva $y=\\frac{x^{3}}{3}+\\frac{1}{4x}$ untuk $1\\le x\\le ' + b + '$.', ans,
        okWhy: 'Benar. $f\'=x^{2}-\\frac{1}{4x^{2}}$, $1+f\'^{2}=\\left(x^{2}+\\frac1{4x^{2}}\\right)^{2}$, sehingga $L=\\int_{1}^{' + b + '}\\left(x^{2}+\\frac1{4x^{2}}\\right)dx=' + L.qt(ans) + '$.',
        mist: [[q(b * b * b - 1, 3), 'Suku $\\frac{1}{4x^{2}}$ terlupa.'], [q(b * b * b - 1, 3).sub(q(1, 4).mul(q(b - 1, b))), 'Tanda suku kedua keliru: bentuk dalam akar adalah $x^{2}+\\frac{1}{4x^{2}}$ (jumlah).'], [q(b * b * b - 1, 3).add(q(1, 4).mul(q(b * b - 1, 2))), 'Antiturunan $\\frac{1}{4x^{2}}$ adalah $-\\frac{1}{4x}$, bukan memakai pangkat positif.'], [q(b * b * b - 1, 3).add(q(b - 1, 4)), 'Suku $\\frac{1}{4x^{2}}$ dianggap konstanta $\\frac14$.']],
        intuition: BS, steps: KC.sisip(['$f\'(x)=x^{2}-\\frac{1}{4x^{2}}$.', '$1+f\'^{2}=x^{4}+\\frac12+\\frac{1}{16x^{4}}=\\left(x^{2}+\\frac{1}{4x^{2}}\\right)^{2}$.', '$L=\\int_{1}^{' + b + '}\\left(x^{2}+\\frac{1}{4x^{2}}\\right)dx=\\left[\\frac{x^{3}}{3}-\\frac{1}{4x}\\right]_{1}^{' + b + '}=' + L.qt(ans) + '$.'], ["Panjang busur memakai Pythagoras untuk potongan kecil: $ds=\\sqrt{1+(y')^{2}}\\,dx$.", "Jabarkan kuadratnya: suku tengah berubah dari $-\\frac12$ menjadi $+\\frac12$, sehingga kembali kuadrat sempurna.", "Akarnya hilang; integralkan suku demi suku."]),
        hints: ['Hitung $f\'(x)$.', 'Cek bahwa $1+f\'^{2}$ kuadrat sempurna.', 'Antiturunan $\\frac{x^{3}}{3}-\\frac{1}{4x}$.'], verify: arcV(fp, 1, b, ans) });
    },
    s3(r) {
      const b = r.pick([2, 3, 4]), ans = add(q(b * b - 1, 4), mul(q(1, 2), ln(b))), fp = (x) => x / 2 - 1 / (2 * x);
      return L.numSpec(r, { stem: 'Hitung panjang busur kurva $y=\\frac{x^{2}}{4}-\\frac12\\ln x$ untuk $1\\le x\\le ' + b + '$.', ans,
        okWhy: 'Benar. $f\'=\\frac x2-\\frac1{2x}$, $1+f\'^{2}=\\left(\\frac x2+\\frac1{2x}\\right)^{2}$, sehingga $L=\\left[\\frac{x^{2}}{4}+\\frac12\\ln x\\right]_{1}^{' + b + '}=' + L.qt(q(b * b - 1, 4)) + '+\\frac12\\ln ' + b + '$.',
        mist: [[q(b * b - 1, 4), 'Suku $\\frac{1}{2x}$ terlupa pada antiturunan: hasilnya mengandung $\\frac12\\ln x$.'], [sub(q(b * b - 1, 4), mul(q(1, 2), ln(b))), 'Tanda keliru: bentuk dalam akar adalah $\\frac x2+\\frac{1}{2x}$ (jumlah), bukan selisih.'], [add(q(b * b - 1, 4), ln(b)), 'Faktor $\\frac12$ pada $\\frac{1}{2x}$ terlupa.'], [add(q(b * b, 4), mul(q(1, 2), ln(b))), 'Batas bawah $x=1$ ikut dihitung: $\\frac{1^{2}}{4}$ harus dikurangkan.'], [add(q(b * b - 1, 2), mul(q(1, 2), ln(b))), 'Antiturunan $\\frac x2$ adalah $\\frac{x^{2}}{4}$, bukan $\\frac{x^{2}}{2}$.']],
        intuition: BS, steps: KC.sisip(['$f\'(x)=\\frac x2-\\frac{1}{2x}$.', '$1+f\'^{2}=\\frac{x^{2}}{4}+\\frac12+\\frac{1}{4x^{2}}=\\left(\\frac x2+\\frac{1}{2x}\\right)^{2}$.', '$L=\\int_{1}^{' + b + '}\\left(\\frac x2+\\frac1{2x}\\right)dx=\\left[\\frac{x^{2}}{4}+\\frac12\\ln x\\right]_{1}^{' + b + '}=' + L.qt(q(b * b - 1, 4)) + '+\\frac12\\ln ' + b + '$.'], ["Panjang busur memakai Pythagoras untuk potongan kecil: $ds=\\sqrt{1+(y')^{2}}\\,dx$.", "Jabarkan lalu lihat bentuk kuadrat sempurnanya.", "Akarnya hilang; ingat $\\int\\frac1x\\,dx=\\ln x$."]),
        hints: ['Turunkan: $\\ln x\\to\\frac1x$.', 'Kuadrat sempurna: $\\left(\\frac x2+\\frac{1}{2x}\\right)^{2}$.', 'Antiturunan $\\frac1{2x}$ adalah $\\frac12\\ln x$.'], verify: arcV(fp, 1, b, ans) });
    },
  };
  KC.register({
    id: 'apl-busur', group: 'aplintegral', title: 'Panjang busur', blurb: "$L=\\int\\sqrt{1+f'(x)^{2}}\\,dx$",
    materi: { ringkas: 'Panjang kurva $y=f(x)$ dari $x=a$ sampai $x=b$ adalah $L=\\int_a^b\\sqrt{1+(f\'(x))^{2}}\\,dx$. Rumus ini berasal dari teorema Pythagoras pada potongan kecil kurva. Integralnya mudah dihitung hanya bila $1+f\'^{2}$ kuadrat sempurna, sehingga akarnya hilang.', rumus: ["$L=\\displaystyle\\int_a^b\\sqrt{1+\\big(f'(x)\\big)^{2}}\\,dx$", '$\\sqrt{(\\Delta x)^{2}+(\\Delta y)^{2}}$ (garis lurus)'], salah: ['Lupa suku $1$ di dalam akar', 'Mengintegralkan $1+f\'^{2}$ tanpa akar', 'Lupa mengurangkan batas bawah', 'Salah menentukan kuadrat sempurna (tanda di dalam kurung)'] },
    gen(r, lv) { return lv === 1 ? arc.s1(r) : lv === 2 ? arc.s2(r) : arc.s3(r); },
  });
})();

;
