/* gen_limit3.js */
/* gen_limit3.js: lim-akar, lim-trig, lim-e, lim-lhopital */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, N = KC.num, L = KC.L, T = KC.T;
  const { mul, add, sub, div, pow, neg } = A, C = A.C, E = (a) => A.exp(C(a));
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 6);
  const tex = (x) => T(KC.G.tidy(C(x)));
  const lim = (a, body) => '\\displaystyle\\lim_{x\\to ' + a + '} ' + body;
  const sgn = (n, first) => (n < 0 ? '-' : first ? '' : '+') + (Math.abs(n) === 1 ? '' : Math.abs(n));
  const lin = (a) => (a === 1 ? 'x' : a + 'x');
  const val = (x) => A.constVal(KC.G.tidy(C(x)));

  // verifikasi numerik di dekat titik a (rata-rata dua sisi) atau di tak hingga
  const near = (f, a, ans) => () => {
    const h = 1e-4, l = f(a - h), rr = f(a + h), got = (l + rr) / 2, ex = val(ans), ok = Number.isFinite(got) && Math.abs(got - ex) < 1e-3 * Math.max(1, Math.abs(ex));
    return { ok, detail: 'Mesin mengecek numerik: f(' + fmt(a - h) + ') ≈ ' + fmt(l) + ' dan f(' + fmt(a + h) + ') ≈ ' + fmt(rr) + ', mendekati ' + fmt(ex) + (ok ? ' ✓' : ' ✗') };
  };
  const far = (f, ans, X0 = 1e5) => () => {
    const v = f(X0), ex = val(ans), ok = Number.isFinite(v) && Math.abs(v - ex) < 2e-3 * Math.max(1, Math.abs(ex));
    return { ok, detail: 'Mesin mengecek numerik: f(' + fmt(X0) + ') ≈ ' + fmt(v) + ', mendekati ' + fmt(ex) + (ok ? ' ✓' : ' ✗') };
  };
  const plotAt = (f, a, ans, span = 3) => ({ xmin: a - span, xmax: a + span, curves: [{ f, label: 'f(x)' }], hlines: [{ y: val(ans), label: 'limit' }], points: [{ x: a, y: val(ans), open: true }] });

  // ============================================================ lim-akar
  const SQ = 'Bentuk akar yang menghasilkan $\\frac00$ atau $\\infty-\\infty$ tidak bisa langsung disubstitusi. Triknya: kalikan dengan sekawan, yaitu bentuk yang sama dengan tanda tengah dibalik. Karena $(\\sqrt{u}-b)(\\sqrt{u}+b)=u-b^{2}$, akarnya hilang dan faktor pembuat nol bisa dicoret.';
  const akar = {
    a1(r) {
      const b = r.int(2, 5), c = r.int(1, 8), a = b * b - c, ans = q(1, 2 * b);
      const f = (x) => (Math.sqrt(x + a) - b) / (x - c), aT = a === 0 ? '' : (a > 0 ? '+' : '-') + Math.abs(a);
      return L.numSpec(r, {
        stem: 'Hitung $' + lim(c, '\\dfrac{\\sqrt{x' + aT + '}-' + b + '}{x-' + c + '}') + '$.', ans,
        okWhy: 'Benar. Setelah dikali sekawan, $x-' + c + '$ tercoret dan sisanya $\\frac{1}{\\sqrt{x' + aT + '}+' + b + '}\\to\\frac{1}{' + 2 * b + '}$.',
        mist: [[0, 'Kamu menyubstitusi ke pembilang saja ($0$), padahal penyebutnya juga $0$ sehingga bentuknya $\\frac00$.'], [q(1, b), 'Penyebut sekawan $\\sqrt{x' + aT + '}+' + b + '$ bernilai $' + 2 * b + '$, bukan $' + b + '$: akar yang kedua ikut dihitung.'], [2 * b, 'Kamu membalik pecahannya: hasilnya $\\frac{1}{' + 2 * b + '}$, bukan $' + 2 * b + '$.'], [q(1, b * b), 'Kamu memakai $b^{2}$ pada penyebut, padahal sekawan menghasilkan $b+b=2b$.'], [q(1, 2 * b + 1), 'Kamu menambahkan $1$ secara keliru pada penyebut.']],
        intuition: SQ, steps: ['Substitusi $x=' + c + '$ memberi $\\frac{0}{0}$: pembilang dan penyebut sama-sama nol, jadi bentuknya harus diubah dulu.', 'Kalikan atas dan bawah dengan sekawan $\\sqrt{x' + aT + '}+' + b + '$, supaya akar di pembilang hilang lewat $(p-q)(p+q)=p^{2}-q^{2}$.', 'Pembilang menjadi $(x' + aT + ')-' + b * b + '=x-' + c + '$.', 'Faktor $x-' + c + '$ di atas dan bawah dicoret (boleh, karena $x\\neq ' + c + '$ selama mendekati).', 'Tersisa $\\frac{1}{\\sqrt{x' + aT + '}+' + b + '}$.', 'Sekarang substitusi $x=' + c + '$: $\\frac{1}{' + b + '+' + b + '}=\\frac{1}{' + 2 * b + '}$.'],
        hints: ['Substitusi langsung memberi $\\frac00$.', 'Kalikan atas dan bawah dengan sekawan.', 'Pembilang menjadi $x-' + c + '$.'], verify: near(f, c, ans), plot: plotAt(f, c, ans, 3),
      });
    },
    a2(r) {
      const b = r.int(2, 5), c = r.int(1, 8), a = b * b - c, ans = 2 * b, aT = a === 0 ? '' : (a > 0 ? '+' : '-') + Math.abs(a);
      const f = (x) => (x - c) / (Math.sqrt(x + a) - b);
      return L.numSpec(r, {
        stem: 'Hitung $' + lim(c, '\\dfrac{x-' + c + '}{\\sqrt{x' + aT + '}-' + b + '}') + '$.', ans,
        okWhy: 'Benar. Kalikan sekawan $\\sqrt{x' + aT + '}+' + b + '$: penyebut menjadi $x-' + c + '$, sehingga sisa $\\sqrt{x' + aT + '}+' + b + '\\to' + 2 * b + '$.',
        mist: [[0, 'Pembilang $0$ tidak otomatis membuat limit $0$: penyebutnya juga menuju $0$.'], [b, 'Sekawan menghasilkan $b+b=2b$, bukan $b$.'], [q(1, 2 * b), 'Kamu membalik hasilnya. Setelah dikali sekawan yang tersisa adalah $\\sqrt{x' + aT + '}+' + b + '$, bukan kebalikannya.'], [b * b, 'Kamu mengkuadratkan $b$; sekawan menghasilkan penjumlahan $b+b$.'], [2 * b + 1, 'Nilai akhirnya $' + 2 * b + '$; angka $1$ tambahan tidak berasal dari mana pun.']],
        intuition: SQ, steps: ['Substitusi $x=' + c + '$ memberi $\\frac00$, jadi belum ada jawaban.', 'Akarnya ada di penyebut, jadi kalikan atas dan bawah dengan sekawan $\\sqrt{x' + aT + '}+' + b + '$.', 'Penyebut menjadi $(x' + aT + ')-' + b * b + '=x-' + c + '$.', 'Coret $x-' + c + '$ dengan pembilang: tersisa $\\sqrt{x' + aT + '}+' + b + '$.', 'Substitusi $x=' + c + '$: $' + b + '+' + b + '=' + 2 * b + '$.'],
        hints: ['Bentuk $\\frac00$: kalikan sekawan penyebut.', 'Penyebut menjadi $(x' + aT + ')-' + b * b + '$.', 'Coret $x-' + c + '$.'], verify: near(f, c, ans), plot: plotAt(f, c, ans, 3),
      });
    },
    a3(r) {
      const p = r.pick([2, 4, 6, 8, -2, -4]), ans = q(p, 2), pT = (p > 0 ? '+' : '-') + Math.abs(p) + 'x';
      const f = (x) => Math.sqrt(x * x + p * x) - x;
      return L.numSpec(r, {
        stem: 'Hitung $' + lim('\\infty', '\\left(\\sqrt{x^{2}' + pT + '}-x\\right)') + '$.', ans,
        okWhy: 'Benar. Dikali sekawan, hasilnya $\\frac{' + p + 'x}{\\sqrt{x^{2}' + pT + '}+x}\\to\\frac{' + p + '}{2}$ setelah dibagi $x$.',
        mist: [[0, 'Kamu mengira $\\sqrt{x^{2}}-x=0$ lalu mengabaikan suku $' + p + 'x$ di dalam akar. Suku itu yang menentukan hasilnya.'], [p, 'Penyebut sekawan menuju $x+x=2x$, jadi hasilnya $\\frac{' + p + '}{2}$, bukan $' + p + '$.'], [q(p, 4), 'Kamu membagi dua kali: penyebut $\\sqrt{x^{2}+\\cdots}+x$ menuju $2x$, bukan $4x$.'], [q(-p, 2), 'Tandanya terbalik: suku di dalam akar adalah $' + p + 'x$.'], [q(1, 2), 'Kamu mengabaikan koefisien $' + p + '$ pada suku $x$ di dalam akar.']],
        intuition: SQ + ' Untuk $x\\to\\infty$, bagi pembilang dan penyebut dengan $x$ pada langkah terakhir.', steps: ['Kalau $x$ makin besar, kedua suku sama-sama membesar ($\\infty-\\infty$), jadi selisihnya belum bisa ditebak.', 'Kalikan dan bagi dengan sekawan $\\sqrt{x^{2}' + pT + '}+x$.', 'Pembilang menjadi $(x^{2}' + pT + ')-x^{2}=' + p + 'x$.', 'Bagi pembilang dan penyebut dengan $x$: $\\frac{' + p + '}{\\sqrt{1' + (p > 0 ? '+' : '-') + Math.abs(p) + '/x}+1}$.', 'Saat $x\\to\\infty$, $\\frac{' + Math.abs(p) + '}{x}\\to0$, sehingga akarnya menuju $1$.', 'Limit $=\\frac{' + p + '}{1+1}=\\frac{' + p + '}{2}$.'],
        hints: ['Ini bentuk $\\infty-\\infty$, kalikan sekawan.', 'Pembilang menjadi $' + p + 'x$.', 'Bagi atas dan bawah dengan $x$.'], verify: far(f, ans, 1e6),
      });
    },
  };
  KC.register({
    id: 'lim-akar', group: 'limit', title: 'Limit bentuk akar', blurb: 'Kalikan sekawan untuk memecah bentuk $\\frac00$ dan $\\infty-\\infty$.',
    materi: { ringkas: 'Bila substitusi memberi $\\frac00$ pada bentuk akar, kalikan pembilang dan penyebut dengan sekawan. Rumus $(\\sqrt{u}-b)(\\sqrt{u}+b)=u-b^{2}$ menghilangkan akar. Untuk $x\\to\\infty$ dengan bentuk $\\sqrt{x^{2}+px}-x$, kalikan sekawan lalu bagi dengan pangkat tertinggi.', rumus: ['$(\\sqrt{a}-\\sqrt{b})(\\sqrt{a}+\\sqrt{b})=a-b$', '$\\lim_{x\\to\\infty}\\left(\\sqrt{x^{2}+px}-x\\right)=\\dfrac{p}{2}$'], salah: ['Menyimpulkan limit $0$ karena pembilang $0$ padahal penyebut juga $0$', 'Salah menghitung penyebut sekawan ($b+b=2b$)', 'Menganggap $\\sqrt{x^{2}+px}-x\\to0$ untuk $x\\to\\infty$'] },
    gen(r, lv) { return lv === 1 ? akar.a1(r) : lv === 2 ? akar.a2(r) : akar.a3(r); },
  });

  // ============================================================ lim-trig
  const TG = 'Di dekat nol, $\\sin x$ hampir sama dengan $x$ (grafiknya menempel pada garis $y=x$). Karena itu $\\frac{\\sin x}{x}\\to1$. Untuk $\\sin ax$ pada $x$ kecil, nilainya mendekati $ax$. Maka $\\frac{\\sin ax}{bx}\\to\\frac{a}{b}$. Bentuk $1-\\cos x$ mendekati $\\frac{x^{2}}{2}$.';
  const trg = {
    t1(r) {
      const a = r.int(2, 9), b = r.int(2, 9), fn = r.pick(['sin', 'tan']), ans = q(a, b), bx = lin(b);
      if (a === b) throw new Error('sama');
      const f = (x) => (fn === 'sin' ? Math.sin(a * x) : Math.tan(a * x)) / (b * x);
      return L.numSpec(r, {
        stem: 'Hitung $' + lim(0, '\\dfrac{\\' + fn + ' ' + lin(a) + '}{' + bx + '}') + '$.', ans,
        okWhy: 'Benar. $\\frac{\\' + fn + ' ' + lin(a) + '}{' + bx + '}=\\frac{' + a + '}{' + b + '}\\cdot\\frac{\\' + fn + ' ' + lin(a) + '}{' + lin(a) + '}\\to\\frac{' + a + '}{' + b + '}\\cdot1$.',
        mist: [[1, 'Kamu langsung memakai $\\frac{\\sin x}{x}\\to1$ tanpa memperhitungkan koefisien $' + a + '$ dan $' + b + '$ yang berbeda.'], [q(b, a), 'Kamu membalik pecahannya: koefisien dari argumen sinus ($' + a + '$) ada di atas.'], [a * b, 'Kamu mengalikan koefisien, padahal yang benar adalah membandingkannya ($\\frac{' + a + '}{' + b + '}$).'], [0, 'Substitusi $x=0$ memberi $\\frac00$, bukan $0$.'], [q(a, b + 1), 'Penyebutnya $' + b + '$, bukan $' + (b + 1) + '$.']],
        intuition: TG, steps: ['Substitusi $x=0$ memberi $\\frac00$.', 'Kunci yang dipakai: $\\lim_{u\\to0}\\frac{\\' + fn + ' u}{u}=1$, asalkan yang di dalam $\\' + fn + '$ sama persis dengan penyebutnya.', 'Di sini isi $\\' + fn + '$ adalah $' + lin(a) + '$, jadi buat penyebutnya juga $' + lin(a) + '$.', 'Tulis $\\frac{\\' + fn + ' ' + lin(a) + '}{' + bx + '}=\\frac{' + a + '}{' + b + '}\\cdot\\frac{\\' + fn + ' ' + lin(a) + '}{' + lin(a) + '}$.', 'Pecahan terakhir menuju $1$.', 'Limitnya $\\frac{' + a + '}{' + b + '}\\cdot1=\\frac{' + a + '}{' + b + '}$.'],
        hints: ['Ingat $\\frac{\\sin kx}{kx}\\to1$.', 'Buat penyebut menjadi $' + lin(a) + '$ dengan mengalikan dan membagi.', 'Sisa faktor $\\frac{' + a + '}{' + b + '}$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 1),
      });
    },
    t2(r) {
      if (r.chance(0.5)) {
        const a = r.int(1, 6), ans = q(a * a, 2), f = (x) => (1 - Math.cos(a * x)) / (x * x);
        return L.numSpec(r, {
          stem: 'Hitung $' + lim(0, '\\dfrac{1-\\cos ' + lin(a) + '}{x^{2}}') + '$.', ans,
          okWhy: 'Benar. Pakai $1-\\cos u=2\\sin^{2}\\frac{u}{2}$: hasilnya $2\\cdot\\left(\\frac{' + a + '}{2}\\right)^{2}=\\frac{' + a * a + '}{2}$.',
          mist: [[q(a, 2), 'Kamu lupa bahwa $x$ di penyebut dikuadratkan sehingga koefisien $' + a + '$ juga dikuadratkan.'], [a * a, 'Kamu lupa faktor $\\frac12$ dari $1-\\cos u\\approx\\frac{u^{2}}{2}$.'], [q(1, 2), 'Kamu memakai $\\lim\\frac{1-\\cos x}{x^{2}}=\\frac12$ tanpa menyesuaikan koefisien $' + a + '$ di dalam kosinus.'], [0, 'Substitusi memberi $\\frac00$; limitnya bukan $0$.'], [1, 'Itu limit $\\frac{\\sin x}{x}$, bukan limit bentuk $1-\\cos$.']],
          intuition: TG, steps: ['Substitusi $x=0$ memberi $\\frac00$.', 'Ubah $1-\\cos$ menjadi kuadrat sinus: $1-\\cos u=2\\sin^{2}\\frac{u}{2}$ dengan $u=' + lin(a) + '$.', 'Jadinya $\\frac{2\\sin^{2}(' + (a === 1 ? 'x' : a + 'x') + '/2)}{x^{2}}=2\\cdot\\left(\\frac{\\sin(' + lin(a) + '/2)}{x}\\right)^{2}$.', 'Karena $\\frac{\\sin kx}{x}\\to k$, bagian dalam kurung menuju $\\frac{' + a + '}{2}$.', 'Kuadratkan: $\\frac{' + a * a + '}{4}$.', 'Kalikan $2$: $\\frac{' + a * a + '}{2}$.'],
          hints: ['Ubah $1-\\cos u$ menjadi $2\\sin^{2}\\frac{u}{2}$.', 'Atau ingat $1-\\cos u\\approx\\frac{u^{2}}{2}$.', 'Kuadratkan koefisien $' + a + '$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 2),
        });
      }
      const a = r.int(2, 8), b = r.int(2, 8); if (a === b) throw new Error('sama');
      const ans = q(a, b), f = (x) => Math.sin(a * x) / Math.sin(b * x);
      return L.numSpec(r, {
        stem: 'Hitung $' + lim(0, '\\dfrac{\\sin ' + lin(a) + '}{\\sin ' + lin(b) + '}') + '$.', ans,
        okWhy: 'Benar. Bagi atas dan bawah dengan $x$: $\\frac{\\sin ' + lin(a) + '/x}{\\sin ' + lin(b) + '/x}\\to\\frac{' + a + '}{' + b + '}$.',
        mist: [[1, 'Kamu mengira $\\frac{\\sin(\\cdot)}{\\sin(\\cdot)}\\to1$, padahal argumen keduanya berbeda skala.'], [q(b, a), 'Kamu membalik pecahan. Sinus di pembilang berargumen $' + lin(a) + '$.'], [a * b, 'Yang dibandingkan adalah koefisiennya, bukan hasil kalinya.'], [q(a * a, b * b), 'Kamu mengkuadratkan; tidak ada kuadrat pada soal ini.'], [0, 'Substitusi memberi $\\frac00$.']],
        intuition: TG, steps: ['Substitusi $x=0$ memberi $\\frac00$.', 'Bagi pembilang dan penyebut dengan $x$ supaya muncul bentuk $\\frac{\\sin kx}{x}$.', 'Pembilang: $\\frac{\\sin ' + lin(a) + '}{x}=' + a + '\\cdot\\frac{\\sin ' + lin(a) + '}{' + lin(a) + '}\\to' + a + '$.', 'Penyebut: $\\frac{\\sin ' + lin(b) + '}{x}=' + b + '\\cdot\\frac{\\sin ' + lin(b) + '}{' + lin(b) + '}\\to' + b + '$.', 'Limitnya $\\frac{' + a + '}{' + b + '}$.'],
        hints: ['Bagi atas dan bawah dengan $x$.', '$\\frac{\\sin kx}{x}\\to k$.', 'Bandingkan $' + a + '$ dan $' + b + '$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 1),
      });
    },
    t3(r) {
      if (r.chance(0.5)) {
        const a = r.int(2, 9), f = (x) => x * Math.sin(a / x);
        return L.numSpec(r, {
          stem: 'Hitung $' + lim('\\infty', 'x\\sin\\dfrac{' + a + '}{x}') + '$.', ans: a,
          okWhy: 'Benar. Misalkan $u=\\frac{' + a + '}{x}\\to0$: $x\\sin\\frac{' + a + '}{x}=' + a + '\\cdot\\frac{\\sin u}{u}\\to' + a + '$.',
          mist: [[0, 'Kamu mengira $\\sin\\frac{' + a + '}{x}\\to0$ sehingga hasilnya $0$, tetapi faktor $x$ yang membesar mengimbanginya ($\\infty\\cdot0$).'], [1, 'Kamu memakai $\\frac{\\sin u}{u}\\to1$ tetapi lupa faktor $' + a + '$.'], [q(1, a), 'Kamu membalik: hasilnya $' + a + '$, bukan $\\frac{1}{' + a + '}$.'], [a * a, 'Koefisien tidak dikuadratkan.'], [q(a, 2), 'Tidak ada faktor $\\frac12$ pada bentuk ini.']],
          intuition: TG + ' Untuk $x\\to\\infty$, substitusi $u=\\frac{k}{x}$ mengubahnya menjadi limit di nol.', steps: ['Saat $x\\to\\infty$, faktor $x$ membesar sedangkan $\\sin\\frac{' + a + '}{x}$ mengecil: bentuk $\\infty\\cdot0$.', 'Misalkan $u=\\frac{' + a + '}{x}$, maka $x=\\frac{' + a + '}{u}$.', 'Kalau $x\\to\\infty$ maka $u\\to0$.', 'Tulis ulang: $x\\sin\\frac{' + a + '}{x}=' + a + '\\cdot\\frac{\\sin u}{u}$.', 'Karena $\\frac{\\sin u}{u}\\to1$, limitnya $' + a + '\\cdot1=' + a + '$.'],
          hints: ['Ubah variabel $u=\\frac{' + a + '}{x}$.', 'Kini $u\\to0$.', 'Pakai $\\frac{\\sin u}{u}\\to1$.'], verify: far(f, a, 1e6),
        });
      }
      const a = r.int(2, 6), b = r.int(1, 4), ans = q(a * a, 2 * b), f = (x) => (1 - Math.cos(a * x)) / (x * Math.sin(b * x));
      return L.numSpec(r, {
        stem: 'Hitung $' + lim(0, '\\dfrac{1-\\cos ' + lin(a) + '}{x\\sin ' + lin(b) + '}') + '$.', ans,
        okWhy: 'Benar. Pembilang $\\approx\\frac{(' + lin(a) + ')^{2}}{2}$ dan penyebut $\\approx x\\cdot ' + lin(b) + '$, sehingga hasilnya $\\frac{' + a * a + '}{' + 2 * b + '}$.',
        mist: [[q(a, b), 'Kamu lupa bahwa pembilang berorde $x^{2}$ dan koefisiennya dikuadratkan serta dibagi $2$.'], [q(a * a, b), 'Kamu lupa faktor $\\frac12$ dari $1-\\cos u\\approx\\frac{u^{2}}{2}$.'], [q(a, 2 * b), 'Koefisien $a$ di pembilang harus dikuadratkan.'], [0, 'Substitusi memberi $\\frac00$, bukan $0$.'], [q(2 * b, a * a), 'Kamu membalik pecahan.']],
        intuition: TG, steps: ['Substitusi $x=0$ memberi $\\frac00$.', 'Di dekat nol berlaku hampiran $1-\\cos u\\approx\\frac{u^{2}}{2}$ dan $\\sin u\\approx u$.', 'Pembilang: $1-\\cos ' + lin(a) + '\\approx\\frac{' + a * a + 'x^{2}}{2}$.', 'Penyebut: $x\\sin ' + lin(b) + '\\approx ' + b + 'x^{2}$.', 'Bagi keduanya, $x^{2}$ saling coret: $\\frac{' + a * a + '}{2\\cdot ' + b + '}$.', 'Limitnya $\\frac{' + a * a + '}{' + 2 * b + '}$.'],
        hints: ['Pakai $1-\\cos u\\approx\\frac{u^{2}}{2}$.', '$\\sin kx\\approx kx$.', 'Sederhanakan koefisien.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 1),
      });
    },
  };
  KC.register({
    id: 'lim-trig', group: 'limit', title: 'Limit trigonometri', blurb: 'Manfaatkan $\\frac{\\sin x}{x}\\to1$ dan $1-\\cos x\\approx\\frac{x^{2}}{2}$.',
    materi: { ringkas: 'Limit trigonometri di nol bertumpu pada $\\lim_{x\\to0}\\frac{\\sin x}{x}=1$. Dari situ $\\frac{\\sin ax}{bx}\\to\\frac ab$, $\\frac{\\tan ax}{bx}\\to\\frac ab$, dan $\\frac{1-\\cos ax}{x^{2}}\\to\\frac{a^{2}}{2}$. Untuk $x\\to\\infty$, substitusikan $u=\\frac1x$.', rumus: ['$\\lim_{x\\to0}\\dfrac{\\sin ax}{bx}=\\dfrac ab$', '$\\lim_{x\\to0}\\dfrac{1-\\cos ax}{x^{2}}=\\dfrac{a^{2}}{2}$', '$\\lim_{x\\to\\infty}x\\sin\\dfrac ax=a$'], salah: ['Memakai $\\frac{\\sin x}{x}\\to1$ tanpa menyesuaikan koefisien', 'Lupa faktor $\\frac12$ pada $1-\\cos$', 'Mengira $\\infty\\cdot0=0$'] },
    gen(r, lv) { for (let i = 0; i < 20; i++) { try { return lv === 1 ? trg.t1(r) : lv === 2 ? trg.t2(r) : trg.t3(r); } catch (e) { if (!/sama/.test(e.message)) throw e; } } throw new Error('gagal'); },
  });

  // ============================================================ lim-e
  const EE = 'Bilangan $e$ lahir dari bunga majemuk: uang $1$ dengan bunga $100\\%$ per tahun yang dimajemukkan makin sering, $\\left(1+\\frac1n\\right)^{n}$, mendekati $e\\approx2{,}718$. Bila bunganya $a$ dan periodenya diperkecil, hasilnya $e^{a}$. Tiap bentuk "$1^{\\infty}$" diubah ke pola ini.';
  const eex = {
    e1(r) {
      const a = r.pick([2, 3, 4, 5, -1, -2, -3]), b = r.int(1, 4), ans = E(a * b), f = (x) => Math.pow(1 + a / x, b * x);
      const bx = b === 1 ? 'x' : b + 'x';
      return L.numSpec(r, {
        stem: 'Hitung $' + lim('\\infty', '\\left(1' + (a > 0 ? '+' : '-') + '\\dfrac{' + Math.abs(a) + '}{x}\\right)^{' + bx + '}') + '$.', ans,
        okWhy: 'Benar. $\\left(1+\\frac{a}{x}\\right)^{x}\\to e^{a}$, jadi pangkat $' + bx + '$ memberi $e^{' + a + '\\cdot' + b + '}=e^{' + a * b + '}$.',
        mist: [[E(a), 'Kamu lupa bahwa pangkatnya $' + bx + '$ (bukan $x$): eksponen akhir dikali $' + b + '$.'], [E(1), 'Kamu memakai $\\left(1+\\frac1x\\right)^{x}\\to e$ tanpa menyesuaikan $' + a + '$ dan $' + b + '$.'], [a * b, 'Hasilnya adalah $e$ pangkat $' + a * b + '$, bukan $' + a * b + '$ saja.'], [1, 'Kamu mengira $1^{\\infty}=1$; ini bentuk tak tentu dan nilainya tidak $1$.'], [E(a + b), 'Eksponennya hasil kali $a\\cdot b$, bukan jumlah.']],
        intuition: EE, steps: ['Basis menuju $1$ sedangkan pangkat membesar: bentuk $1^{\\infty}$, tidak boleh langsung ditebak $1$.', 'Rumus dasarnya: $\\lim_{x\\to\\infty}\\left(1+\\frac{a}{x}\\right)^{x}=e^{a}$.', 'Di soal $a=' + a + '$.', 'Pangkat $' + bx + '=x\\cdot ' + b + '$, jadi tulis $\\left[\\left(1+\\frac{' + a + '}{x}\\right)^{x}\\right]^{' + b + '}$.', 'Bagian dalam menuju $e^{' + a + '}$.', 'Hasil $\\left(e^{' + a + '}\\right)^{' + b + '}=e^{' + a * b + '}$.'],
        hints: ['Ini bentuk $1^{\\infty}$.', '$\\left(1+\\frac ax\\right)^{x}\\to e^{a}$.', 'Kalikan pangkat $' + b + '$ ke eksponen.'], verify: far(f, ans, 1e6),
      });
    },
    e2(r) {
      const a = r.int(2, 7), b = r.int(2, 7), t = r.int(0, 2);
      if (a === b) throw new Error('sama');
      if (t === 0) { const f = (x) => (Math.exp(a * x) - 1) / (b * x), ans = q(a, b);
        return L.numSpec(r, { stem: 'Hitung $' + lim(0, '\\dfrac{e^{' + lin(a) + '}-1}{' + lin(b) + '}') + '$.', ans, okWhy: 'Benar. $\\frac{e^{u}-1}{u}\\to1$ dengan $u=' + lin(a) + '$, jadi hasilnya $\\frac{' + a + '}{' + b + '}$.',
          mist: [[1, 'Kamu memakai $\\frac{e^{x}-1}{x}\\to1$ tanpa menyesuaikan koefisien $' + a + '$ dan $' + b + '$.'], [q(b, a), 'Kamu membalik pecahan.'], [a * b, 'Koefisien dibandingkan, bukan dikalikan.'], [0, 'Substitusi memberi $\\frac00$.'], [q(a, b + 1), 'Penyebut adalah $' + b + '$.']],
          intuition: EE + ' Di dekat nol $e^{u}\\approx1+u$, sehingga $e^{u}-1\\approx u$.', steps: ['Substitusi $x=0$ memberi $\\frac{e^{0}-1}{0}=\\frac00$.', 'Kunci: $\\lim_{u\\to0}\\frac{e^{u}-1}{u}=1$, artinya $e^{u}-1\\approx u$ untuk $u$ kecil.', 'Pembilang dengan $u=' + lin(a) + '$ menjadi $\\approx ' + lin(a) + '$.', 'Bagi dengan penyebut: $\\frac{' + a + 'x}{' + b + 'x}$.', 'Coret $x$: hasilnya $\\frac{' + a + '}{' + b + '}$.'], hints: ['Ingat $\\frac{e^{u}-1}{u}\\to1$.', 'Samakan argumen $u=' + lin(a) + '$.', 'Sisa faktor $\\frac{' + a + '}{' + b + '}$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 1) }); }
      if (t === 1) { const f = (x) => Math.log(1 + a * x) / (b * x), ans = q(a, b);
        return L.numSpec(r, { stem: 'Hitung $' + lim(0, '\\dfrac{\\ln(1+' + lin(a) + ')}{' + lin(b) + '}') + '$.', ans, okWhy: 'Benar. $\\frac{\\ln(1+u)}{u}\\to1$ dengan $u=' + lin(a) + '$, jadi hasilnya $\\frac{' + a + '}{' + b + '}$.',
          mist: [[1, 'Kamu memakai $\\frac{\\ln(1+x)}{x}\\to1$ tanpa memperhitungkan koefisien.'], [q(b, a), 'Kamu membalik pecahan.'], [a * b, 'Koefisien dibandingkan, bukan dikalikan.'], [0, 'Substitusi memberi $\\frac00$, bukan $0$.'], [E(q(a, b)), 'Hasil limit logaritma adalah bilangan biasa, bukan $e$ pangkat sesuatu.']],
          intuition: EE + ' Di dekat nol $\\ln(1+u)\\approx u$.', steps: ['Substitusi $x=0$ memberi $\\frac{\\ln 1}{0}=\\frac00$.', 'Kunci: $\\lim_{u\\to0}\\frac{\\ln(1+u)}{u}=1$, artinya $\\ln(1+u)\\approx u$.', 'Pembilang dengan $u=' + lin(a) + '$ menjadi $\\approx ' + lin(a) + '$.', 'Bagi dengan penyebut lalu coret $x$.', 'Hasilnya $\\frac{' + a + '}{' + b + '}$.'], hints: ['Ingat $\\frac{\\ln(1+u)}{u}\\to1$.', 'Argumennya $u=' + lin(a) + '$.', 'Sisa $\\frac{' + a + '}{' + b + '}$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 0.5) }); }
      const f = (x) => Math.pow(1 + a / x, x / b), ans = E(q(a, b));
      return L.numSpec(r, { stem: 'Hitung $' + lim('\\infty', '\\left(1+\\dfrac{' + a + '}{x}\\right)^{x/' + b + '}') + '$.', ans, okWhy: 'Benar. $\\left(1+\\frac{' + a + '}{x}\\right)^{x}\\to e^{' + a + '}$, lalu dipangkatkan $\\frac1{' + b + '}$: $e^{' + a + '/' + b + '}$.',
        mist: [[E(a), 'Kamu lupa pangkat $\\frac1{' + b + '}$ pada $x/' + b + '$.'], [E(q(b, a)), 'Kamu membalik eksponen.'], [E(a * b), 'Pangkatnya $\\frac{x}{' + b + '}$, jadi eksponen dibagi $' + b + '$, bukan dikali.'], [E(1), 'Kamu memakai $\\left(1+\\frac1x\\right)^{x}\\to e$ tanpa koefisien.'], [1, 'Bentuk $1^{\\infty}$ bukan $1$.']],
        intuition: EE, steps: ['Basis menuju $1$ dan pangkat membesar: bentuk $1^{\\infty}$.', 'Rumus dasar: $\\left(1+\\frac{' + a + '}{x}\\right)^{x}\\to e^{' + a + '}$.', 'Pangkat di soal $\\frac{x}{' + b + '}=x\\cdot\\frac1{' + b + '}$.', 'Jadi ekspresinya $\\left[\\left(1+\\frac{' + a + '}{x}\\right)^{x}\\right]^{1/' + b + '}$.', 'Hasil $\\left(e^{' + a + '}\\right)^{1/' + b + '}=e^{' + a + '/' + b + '}$.'], hints: ['Bentuk $1^{\\infty}$.', 'Pisahkan pangkat $\\frac1{' + b + '}$.', '$e^{a}$ lalu dipangkat $\\frac1{' + b + '}$.'], verify: far(f, ans, 1e6) });
    },
    e3(r) {
      const a = r.int(1, 3), b = r.int(1, 2);
      if (r.chance(0.5)) { const f = (x) => Math.pow(1 + a * x, b / x), ans = E(a * b);
        return L.numSpec(r, { stem: 'Hitung $' + lim(0, '(1+' + lin(a) + ')^{' + b + '/x}') + '$.', ans, okWhy: 'Benar. Misalkan $u=' + lin(a) + '$: $(1+u)^{1/u}\\to e$ dan pangkat $\\frac{' + b + '}{x}=\\frac{' + a * b + '}{u}$, sehingga $e^{' + a * b + '}$.',
          mist: [[E(a), 'Kamu lupa faktor $' + b + '$ pada pangkat.'], [E(b), 'Kamu lupa faktor $' + a + '$ pada $' + lin(a) + '$.'], [E(1), 'Kamu memakai $(1+x)^{1/x}\\to e$ tanpa koefisien.'], [1, 'Kamu mengira $1^{\\infty}=1$, padahal bentuk ini tak tentu.'], [E(a + b), 'Eksponennya hasil kali $' + a + '\\cdot' + b + '$, bukan jumlah.']],
          intuition: EE + ' Bentuk $(1+u)^{1/u}\\to e$ saat $u\\to0$ adalah versi lain dari rumus yang sama.', steps: ['Basis menuju $1$ dan pangkat membesar: bentuk $1^{\\infty}$.', 'Rumus dasar: $\\lim_{u\\to0}(1+u)^{1/u}=e$.', 'Misalkan $u=' + lin(a) + '$, sehingga $u\\to0$ saat $x\\to0$.', 'Ubah pangkatnya: $\\frac{' + b + '}{x}=\\frac{' + a * b + '}{u}$.', 'Jadi ekspresinya $\\left[(1+u)^{1/u}\\right]^{' + a * b + '}$.', 'Hasil $e^{' + a * b + '}$.'], hints: ['Samakan bentuk dengan $(1+u)^{1/u}$.', 'Pangkat dalam $u$ adalah $\\frac{' + a * b + '}{u}$.', 'Hasil $e^{' + a * b + '}$.'], verify: near(f, 0, ans) }); }
      const f = (x) => Math.pow(x / (x + a), b * x), ans = E(-a * b);
      return L.numSpec(r, { stem: 'Hitung $' + lim('\\infty', '\\left(\\dfrac{x}{x+' + a + '}\\right)^{' + (b === 1 ? '' : b) + 'x}') + '$.', ans, okWhy: 'Benar. $\\frac{x}{x+' + a + '}=\\left(1+\\frac{' + a + '}{x}\\right)^{-1}$, jadi limit $=\\left(e^{' + a + '}\\right)^{-' + b + '}=e^{' + -a * b + '}$.',
        mist: [[E(a * b), 'Tandanya terbalik: $\\frac{x}{x+a}$ lebih kecil dari $1$, jadi hasil limit pasti kurang dari $1$.'], [E(-a), 'Kamu lupa faktor $' + b + '$ pada pangkat.'], [1, 'Bentuk $1^{\\infty}$ tidak sama dengan $1$.'], [E(-1), 'Kamu memakai $e^{-1}$ tanpa memperhitungkan $' + a + '$ dan $' + b + '$.'], [0, 'Hasilnya konstanta positif karena bilangan di dalamnya mendekati $1$, bukan $0$.']],
        intuition: EE, steps: ['Basisnya menuju $1$ dan pangkat membesar: bentuk $1^{\\infty}$.', 'Bagi atas dan bawah basis dengan $x$: $\\frac{x}{x+' + a + '}=\\frac{1}{1+' + a + '/x}$.', 'Membalik pecahan sama dengan memberi pangkat negatif: ekspresinya $\\left(1+\\frac{' + a + '}{x}\\right)^{-' + b + 'x}$.', 'Kelompokkan: $\\left[\\left(1+\\frac{' + a + '}{x}\\right)^{x}\\right]^{-' + b + '}$.', 'Bagian dalam menuju $e^{' + a + '}$.', 'Hasil $\\left(e^{' + a + '}\\right)^{-' + b + '}=e^{' + -a * b + '}$.'], hints: ['Tulis ulang sebagai $\\frac{1}{1+a/x}$.', 'Pangkatnya menjadi negatif.', 'Kalikan $-' + a + '$ dengan $' + b + '$.'], verify: far(f, ans, 1e6) });
    },
  };
  KC.register({
    id: 'lim-e', group: 'limit', title: 'Limit bilangan e', blurb: 'Bentuk $1^{\\infty}$, $\\frac{e^{x}-1}{x}$ dan $\\frac{\\ln(1+x)}{x}$.',
    materi: { ringkas: 'Bilangan $e$ didefinisikan sebagai $\\lim\\left(1+\\frac1n\\right)^{n}$. Variannya $\\left(1+\\frac ax\\right)^{x}\\to e^{a}$ dan $(1+u)^{1/u}\\to e$ saat $u\\to0$. Dua limit dasar lain di nol: $\\frac{e^{x}-1}{x}\\to1$ dan $\\frac{\\ln(1+x)}{x}\\to1$. Bentuk $1^{\\infty}$ adalah tak tentu, bukan $1$.', rumus: ['$\\lim_{x\\to\\infty}\\left(1+\\dfrac ax\\right)^{bx}=e^{ab}$', '$\\lim_{x\\to0}\\dfrac{e^{ax}-1}{bx}=\\dfrac ab$', '$\\lim_{x\\to0}(1+ax)^{b/x}=e^{ab}$'], salah: ['Menganggap $1^{\\infty}=1$', 'Lupa mengalikan eksponen dengan pangkat luar', 'Tanda eksponen terbalik pada $\\frac{x}{x+a}$'] },
    gen(r, lv) { for (let i = 0; i < 20; i++) { try { return lv === 1 ? eex.e1(r) : lv === 2 ? eex.e2(r) : eex.e3(r); } catch (e) { if (!/sama/.test(e.message)) throw e; } } throw new Error('gagal'); },
  });

  // ============================================================ lim-lhopital
  const LH = 'Di titik yang membuat bentuk $\\frac00$ atau $\\frac\\infty\\infty$, pembilang dan penyebut sama-sama bergerak. Yang menentukan hasil adalah siapa yang bergerak lebih cepat, dan "kecepatan" itu adalah turunannya. Karena itu, turunkan pembilang dan penyebut masing-masing, bukan turunan hasil bagi.';
  const lh = {
    h1(r) {
      const t = r.pick(['ln', 'eks', 'pgk']);
      if (t === 'ln') { const c = r.int(2, 6), f = (x) => Math.log(x / c) / (x - c), ans = q(1, c);
        return L.numSpec(r, { stem: 'Hitung $' + lim(c, '\\dfrac{\\ln x-\\ln ' + c + '}{x-' + c + '}') + '$.', ans, okWhy: 'Benar. Turunkan atas dan bawah: $\\frac{1/x}{1}\\to\\frac1{' + c + '}$.',
          mist: [[0, 'Pembilang memang $0$ di $x=' + c + '$, tetapi penyebut juga $0$; hasilnya bukan $0$.'], [1, 'Kamu mengira turunan $\\ln x$ adalah $1$; yang benar $\\frac1x$.'], [c, 'Turunan $\\ln x$ adalah $\\frac1x$ sehingga hasilnya $\\frac1{' + c + '}$, bukan $' + c + '$.'], [q(1, c * c), 'Kamu menurunkan dua kali atau mengkuadratkan; sekali turunan sudah cukup.'], [Math.log(c), 'Kamu menghitung $\\ln ' + c + '$ yang tidak muncul dalam hasil.']],
          intuition: LH, steps: ['Substitusi $x=' + c + '$: pembilang $\\ln ' + c + '-\\ln ' + c + '=0$ dan penyebut $0$, bentuk $\\frac00$.', 'Aturan L\'Hôpital: untuk bentuk ini, limit pecahan sama dengan limit (turunan atas) dibagi (turunan bawah).', 'Turunan pembilang: $\\ln x$ menjadi $\\frac1x$, sedangkan $\\ln ' + c + '$ konstanta sehingga $0$.', 'Turunan penyebut $x-' + c + '$ adalah $1$.', 'Substitusi $x=' + c + '$: $\\frac1{' + c + '}$.'], hints: ['Cek bentuk: $\\frac00$.', 'Turunkan atas dan bawah terpisah.', '$(\\ln x)\'=\\frac1x$.'], verify: near(f, c, ans), plot: plotAt(f, c, ans, c - 0.3) }); }
      if (t === 'eks') { const a = r.int(2, 6), b = r.int(2, 6); if (a === b) throw new Error('sama'); const f = (x) => (Math.exp(a * x) - 1) / Math.sin(b * x), ans = q(a, b);
        return L.numSpec(r, { stem: 'Hitung $' + lim(0, '\\dfrac{e^{' + lin(a) + '}-1}{\\sin ' + lin(b) + '}') + '$.', ans, okWhy: 'Benar. Turunan: $\\frac{' + a + 'e^{' + lin(a) + '}}{' + b + '\\cos ' + lin(b) + '}\\to\\frac{' + a + '}{' + b + '}$.',
          mist: [[1, 'Kamu mengabaikan faktor dari aturan rantai ($' + a + '$ dan $' + b + '$).'], [q(b, a), 'Kamu membalik pecahan.'], [0, 'Substitusi langsung memberi $\\frac00$.'], [a * b, 'Faktor rantai dibandingkan, bukan dikalikan.'], [q(a, b * b), 'Turunan $\\sin ' + lin(b) + '$ adalah $' + b + '\\cos ' + lin(b) + '$, bukan $' + b * b + '\\cos$.']],
          intuition: LH, steps: ['Substitusi $x=0$: pembilang $0$ dan penyebut $0$, bentuk $\\frac00$.', 'L\'Hôpital: turunkan pembilang dan penyebut secara terpisah (bukan aturan hasil bagi).', 'Turunan pembilang: $' + a + 'e^{' + lin(a) + '}$ (aturan rantai memunculkan $' + a + '$).', 'Turunan penyebut: $' + b + '\\cos ' + lin(b) + '$.', 'Substitusi $x=0$: $e^{0}=1$ dan $\\cos0=1$.', 'Hasilnya $\\frac{' + a + '}{' + b + '}$.'], hints: ['Bentuk $\\frac00$.', 'Gunakan aturan rantai saat menurunkan.', 'Substitusi $x=0$ setelah diturunkan.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 1) }); }
      const n = r.int(2, 5), c = r.int(2, 3), f = (x) => (Math.pow(x, n) - Math.pow(c, n)) / (x - c), ans = n * Math.pow(c, n - 1);
      return L.numSpec(r, { stem: 'Hitung $' + lim(c, '\\dfrac{x^{' + n + '}-' + Math.pow(c, n) + '}{x-' + c + '}') + '$.', ans, okWhy: 'Benar. Turunan: $\\frac{' + n + 'x^{' + (n - 1) + '}}{1}$, di $x=' + c + '$ bernilai $' + ans + '$.',
        mist: [[0, 'Pembilang $0$ saja tidak cukup; penyebutnya juga $0$.'], [n, 'Kamu lupa menyubstitusi $x=' + c + '$ ke $x^{' + (n - 1) + '}$.'], [Math.pow(c, n - 1), 'Kamu lupa mengalikan dengan pangkat $' + n + '$.'], [n * Math.pow(c, n), 'Pangkatnya turun satu setelah diturunkan: $x^{' + (n - 1) + '}$, bukan $x^{' + n + '}$.'], [Math.pow(c, n), 'Itu nilai $c^{' + n + '}$, bukan hasil limit.']],
        intuition: LH, steps: ['Substitusi $x=' + c + '$ memberi $\\frac00$.', 'L\'Hôpital: turunkan atas dan bawah secara terpisah.', 'Turunan pembilang (aturan pangkat): $' + n + 'x^{' + (n - 1) + '}$. Konstantanya hilang.', 'Turunan penyebut: $1$.', 'Substitusi $x=' + c + '$: $' + n + '\\cdot ' + c + '^{' + (n - 1) + '}=' + ans + '$.'], hints: ['Bentuk $\\frac00$.', '$(x^{n})\'=nx^{n-1}$.', 'Substitusi $x=' + c + '$.'], verify: near(f, c, ans), plot: plotAt(f, c, ans, 1.5) });
    },
    h2(r) {
      const t = r.int(0, 3), a = r.int(1, 4);
      if (t === 0) { const f = (x) => (x - Math.sin(x)) / (x * x * x), ans = q(1, 6);
        return L.numSpec(r, { stem: 'Hitung $' + lim(0, '\\dfrac{x-\\sin x}{x^{3}}') + '$.', ans, okWhy: 'Benar. Tiga kali L\'Hôpital: $\\frac{1-\\cos x}{3x^{2}}\\to\\frac{\\sin x}{6x}\\to\\frac{\\cos x}{6}=\\frac16$.',
          mist: [[0, 'Berhenti terlalu cepat: setelah satu kali turunan masih $\\frac00$, lanjutkan.'], [q(1, 3), 'Kamu berhenti setelah $\\frac{1-\\cos x}{3x^{2}}$ dan memakai hasil $\\frac{\\sin x}{x}\\to1$ secara keliru.'], [1, 'Kamu mengira $x-\\sin x\\approx x^{3}$; sebenarnya $\\approx\\frac{x^{3}}{6}$.'], [q(1, 2), 'Itu limit $\\frac{1-\\cos x}{x^{2}}$, bukan soal ini.'], [q(1, 3), 'Kamu lupa satu faktor dari $3\\cdot2=6$.']],
          intuition: LH + ' Bila setelah diturunkan masih $\\frac00$, ulangi.', steps: ['Bentuk $\\frac00$. Turunkan: $\\frac{1-\\cos x}{3x^{2}}$ (masih $\\frac00$).', 'Turunkan lagi: $\\frac{\\sin x}{6x}$ (masih $\\frac00$).', 'Turunkan lagi: $\\frac{\\cos x}{6}\\to\\frac16$.'], hints: ['Cek bentuk setelah tiap turunan.', 'Ulangi sampai tidak $\\frac00$.', 'Akhirnya $\\frac{\\cos x}{6}$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 2) }); }
      if (t === 1) { const f = (x) => (Math.exp(a * x) - 1 - a * x) / (x * x), ans = q(a * a, 2);
        return L.numSpec(r, { stem: 'Hitung $' + lim(0, '\\dfrac{e^{' + lin(a) + '}-1-' + lin(a) + '}{x^{2}}') + '$.', ans, okWhy: 'Benar. Dua kali L\'Hôpital: $\\frac{' + a + 'e^{' + lin(a) + '}-' + a + '}{2x}\\to\\frac{' + a * a + 'e^{' + lin(a) + '}}{2}\\to\\frac{' + a * a + '}{2}$.',
          mist: [[0, 'Setelah satu kali turunan bentuknya masih $\\frac00$.'], [q(a, 2), 'Faktor $' + a + '$ dari aturan rantai muncul dua kali (jadi $' + a * a + '$).'], [a * a, 'Kamu lupa faktor $2$ dari turunan $x^{2}$.'], [q(1, 2), 'Kamu melupakan faktor $' + a + '$ dari aturan rantai.'], [1, 'Itu limit $\\frac{e^{x}-1}{x}$, bukan soal ini.']],
          intuition: LH, steps: ['Bentuk $\\frac00$. Turunkan: $\\frac{' + a + 'e^{' + lin(a) + '}-' + a + '}{2x}$ (masih $\\frac00$).', 'Turunkan lagi: $\\frac{' + a * a + 'e^{' + lin(a) + '}}{2}$.', 'Substitusi $x=0$: $\\frac{' + a * a + '}{2}$.'], hints: ['Cek bentuk setelah turunan pertama.', 'Ulangi L\'Hôpital.', 'Substitusi $x=0$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 1) }); }
      if (t === 2) { const f = (x) => (Math.sin(a * x) - a * x) / (x * x * x), ans = q(-a * a * a, 6);
        return L.numSpec(r, { stem: 'Hitung $' + lim(0, '\\dfrac{\\sin ' + lin(a) + '-' + lin(a) + '}{x^{3}}') + '$.', ans, okWhy: 'Benar. Tiga kali turunan: $\\frac{-' + a * a * a + '\\cos ' + lin(a) + '}{6}\\to-\\frac{' + a * a * a + '}{6}$.',
          mist: [[0, 'Setelah turunan pertama dan kedua bentuk masih $\\frac00$.'], [q(a * a * a, 6), 'Tanda salah: turunan ketiga $\\sin ' + lin(a) + '$ adalah $-' + a * a * a + '\\cos ' + lin(a) + '$.'], [q(-a, 6), 'Faktor $' + a + '$ dari aturan rantai muncul tiga kali ($' + a * a * a + '$).'], [q(-a * a * a, 3), 'Penyebut setelah tiga turunan adalah $3\\cdot2\\cdot1=6$, bukan $3$.'], [q(-1, 6), 'Kamu melupakan koefisien $' + a + '$ pada argumen.']],
          intuition: LH, steps: ['Turunkan: $\\frac{' + a + '\\cos ' + lin(a) + '-' + a + '}{3x^{2}}$ (masih $\\frac00$).', 'Turunkan: $\\frac{-' + a * a + '\\sin ' + lin(a) + '}{6x}$ (masih $\\frac00$).', 'Turunkan: $\\frac{-' + a * a * a + '\\cos ' + lin(a) + '}{6}\\to-\\frac{' + a * a * a + '}{6}$.'], hints: ['Ulangi sampai bukan $\\frac00$.', 'Perhatikan faktor $' + a + '$ tiap kali.', 'Tanda berganti tiap dua turunan sinus.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 1) }); }
      const f = (x) => (1 - Math.cos(a * x)) / (x * x), ans = q(a * a, 2);
      return L.numSpec(r, { stem: 'Hitung $' + lim(0, '\\dfrac{1-\\cos ' + lin(a) + '}{x^{2}}') + '$ dengan aturan L\'Hôpital.', ans, okWhy: 'Benar. $\\frac{' + a + '\\sin ' + lin(a) + '}{2x}$ (masih $\\frac00$) lalu $\\frac{' + a * a + '\\cos ' + lin(a) + '}{2}\\to\\frac{' + a * a + '}{2}$.',
        mist: [[0, 'Berhenti setelah satu kali turunan: bentuk masih $\\frac00$.'], [q(a, 2), 'Faktor $' + a + '$ dari aturan rantai muncul dua kali.'], [a * a, 'Kamu lupa faktor $2$ dari turunan $x^{2}$.'], [q(1, 2), 'Kamu lupa koefisien $' + a + '$ di dalam kosinus.'], [1, 'Hasil ini tidak muncul dari penurunan.']],
        intuition: LH, steps: ['Bentuk $\\frac00$. Turunkan: $\\frac{' + a + '\\sin ' + lin(a) + '}{2x}$.', 'Masih $\\frac00$. Turunkan lagi: $\\frac{' + a * a + '\\cos ' + lin(a) + '}{2}$.', 'Substitusi $x=0$: $\\frac{' + a * a + '}{2}$.'], hints: ['Cek bentuk setelah tiap turunan.', 'Dua kali turunan.', 'Substitusi $x=0$.'], verify: near(f, 0, ans), plot: plotAt(f, 0, ans, 2) });
    },
    h3(r) {
      const t = r.int(0, 2), n = r.int(1, 4);
      if (t === 0) { const f = (x) => Math.log(x) / Math.pow(x, 1 / n) , ans = 0; // ln x / x^(1/n)
        return L.numSpec(r, { stem: 'Hitung $' + lim('\\infty', '\\dfrac{\\ln x}{\\sqrt' + (n === 1 ? '' : '[' + n + ']') + '{x}}') + '$.', ans, okWhy: 'Benar. Bentuk $\\frac\\infty\\infty$: turunan memberi $\\frac{1/x}{\\frac1{' + n + '}x^{1/' + n + '-1}}=\\frac{' + n + '}{x^{1/' + n + '}}\\to0$. Pangkat (berapa pun kecilnya) mengalahkan logaritma.',
          mist: [[1, 'Kamu mengira pembilang dan penyebut tumbuh sama cepat. Logaritma tumbuh jauh lebih lambat daripada akar.'], ['\\infty', 'x'], [n, 'Itu koefisien setelah diturunkan, tetapi masih dibagi $x^{1/' + n + '}$ yang menuju tak hingga.'], [q(1, n), 'Kamu salah menghitung turunan akar; hasil akhir tetap $0$.']],
          intuition: LH + ' Urutan pertumbuhan: logaritma < pangkat < eksponen.', steps: ['Saat $x\\to\\infty$ pembilang dan penyebut sama-sama membesar: bentuk $\\frac\\infty\\infty$.', 'L\'Hôpital: turunkan atas dan bawah secara terpisah.', 'Turunan $\\ln x$ adalah $\\frac1x$.', 'Turunan $x^{1/' + n + '}$ adalah $\\frac1{' + n + '}x^{1/' + n + '-1}$.', 'Bagi keduanya dan sederhanakan: $\\frac{' + n + '}{x^{1/' + n + '}}$.', 'Penyebutnya membesar terus, jadi limitnya $0$.'], hints: ['Bentuk $\\frac\\infty\\infty$.', 'Turunkan masing-masing.', 'Pembilang hasil turunan mengecil lebih cepat.'], verify: () => { const v = f(1e12), ok = v < 0.1; return { ok, detail: 'Mesin mengecek numerik: f(10^12) ≈ ' + fmt(v) + ', sangat kecil ' + (ok ? '✓' : '✗') }; } }); }
      if (t === 1) { const a = r.int(1, 3), f = (x) => Math.pow(x, n + 1) / Math.exp(a * x), ans = 0;
        return L.numSpec(r, { stem: 'Hitung $' + lim('\\infty', '\\dfrac{x^{' + (n + 1) + '}}{e^{' + lin(a) + '}}') + '$.', ans, okWhy: 'Benar. Turunkan ' + (n + 1) + ' kali sampai pembilang konstan: $\\frac{' + (n + 1) + '!}{' + (a === 1 ? '' : a + '^{' + (n + 1) + '}') + 'e^{' + lin(a) + '}}\\to0$. Eksponen mengalahkan pangkat.',
          mist: [[1, 'Kamu mengira keduanya tumbuh sama cepat; eksponen jauh lebih cepat.'], [n + 1, 'Kamu hanya melihat pangkat pembilang; penyebut eksponen tumbuh lebih cepat.'], [q(1, a), 'Kamu menurunkan sekali lalu menyamakan hasilnya dengan konstanta.'], [a, 'Itu bukan hasil dari penurunan yang benar.']],
          intuition: LH + ' Eksponen tumbuh lebih cepat daripada pangkat apa pun.', steps: ['Bentuk $\\frac\\infty\\infty$. Turunkan berulang.', 'Tiap turunan menurunkan pangkat pembilang satu tingkat; penyebut tetap berbentuk $e^{' + lin(a) + '}$.', 'Akhirnya pembilang konstan, penyebut menuju $\\infty$: limit $0$.'], hints: ['Bentuk $\\frac\\infty\\infty$.', 'Turunkan sampai pembilang konstan.', 'Konstan dibagi $\\infty$ = $0$.'], verify: () => { const v = f(60 / a + 40), ok = v < 1e-3; return { ok, detail: 'Mesin mengecek numerik di $x$ besar: f ≈ ' + fmt(v) + ' ✓' }; } }); }
      const f = (x) => x * Math.log(x), ans = 0;
      return L.numSpec(r, { stem: 'Hitung $' + lim('0^{+}', 'x\\ln x') + '$.', ans, okWhy: 'Benar. Tulis $x\\ln x=\\frac{\\ln x}{1/x}$ (bentuk $\\frac{-\\infty}{\\infty}$): turunan $\\frac{1/x}{-1/x^{2}}=-x\\to0$.',
        mist: [[-1, 'Kamu mengira $\\ln x$ yang menuju $-\\infty$ menang atas $x$. Faktor $x\\to0$ lebih kuat.'], [1, 'Hasilnya tidak $1$; $x\\to0$ lebih cepat dari $\\ln x\\to-\\infty$.'], [q(1, 2), 'Tidak ada alasan memunculkan $\\frac12$ di sini.'], [Math.E, 'Bilangan $e$ tidak muncul dari soal ini.']],
        intuition: LH + ' Bentuk $0\\cdot\\infty$ harus diubah dulu menjadi pecahan agar L\'Hôpital berlaku.', steps: ['Faktor $x\\to0$ sedangkan $\\ln x\\to-\\infty$: bentuk $0\\cdot\\infty$, belum bisa L\'Hôpital.', 'Ubah menjadi pecahan: $x\\ln x=\\frac{\\ln x}{1/x}$, sekarang bentuknya $\\frac\\infty\\infty$.', 'Turunan atas: $\\frac1x$.', 'Turunan bawah: $-\\frac1{x^{2}}$.', 'Bagi: $\\frac{1/x}{-1/x^{2}}=-x$.', 'Saat $x\\to0^{+}$, $-x\\to0$.'], hints: ['Ubah perkalian menjadi pecahan.', 'Pilih $\\frac{\\ln x}{1/x}$.', 'Turunkan atas dan bawah.'], verify: () => { const v = f(1e-9), ok = Math.abs(v) < 1e-6; return { ok, detail: 'Mesin mengecek numerik: f(10^-9) ≈ ' + fmt(v) + ' ✓' }; } });
    },
  };
  KC.register({
    id: 'lim-lhopital', group: 'limit', title: 'Aturan L\'Hôpital', blurb: 'Turunkan pembilang dan penyebut untuk bentuk $\\frac00$ dan $\\frac\\infty\\infty$.',
    materi: { ringkas: 'Jika $\\lim\\frac{f}{g}$ berbentuk $\\frac00$ atau $\\frac\\infty\\infty$ dan $\\lim\\frac{f\'}{g\'}$ ada, maka $\\lim\\frac fg=\\lim\\frac{f\'}{g\'}$. Turunkan pembilang dan penyebut secara terpisah. Ulangi bila masih tak tentu. Bentuk $0\\cdot\\infty$ diubah dulu menjadi pecahan.', rumus: ['$\\lim\\dfrac{f(x)}{g(x)}=\\lim\\dfrac{f\'(x)}{g\'(x)}$ (bentuk $\\frac00$ atau $\\frac\\infty\\infty$)', '$\\lim_{x\\to\\infty}\\dfrac{\\ln x}{x^{p}}=0,\\quad \\lim_{x\\to\\infty}\\dfrac{x^{n}}{e^{x}}=0$'], salah: ['Menurunkan hasil bagi memakai aturan hasil bagi, bukan pembilang dan penyebut terpisah', 'Memakai L\'Hôpital pada bentuk yang bukan tak tentu', 'Berhenti saat bentuk masih $\\frac00$'] },
    gen(r, lv) { for (let i = 0; i < 20; i++) { try { return lv === 1 ? lh.h1(r) : lv === 2 ? lh.h2(r) : lh.h3(r); } catch (e) { if (!/sama/.test(e.message)) throw e; } } throw new Error('gagal'); },
  });
})();

;
