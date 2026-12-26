/* gen_aplturunan6.js */
/* gen_aplturunan6.js: apl-linear (diferensial, linearisasi, galat) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, L = KC.L, G = KC.G;
  const { mul } = A, PI = A.PI;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const val = (x) => A.constVal(G.tidy(A.C(x)));
  const dn = (f, x) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
  const vNum = (got, ex, label) => () => { const ok = KC.close(got, ex, 1e-5, 1e-6); return { ok, detail: 'Mesin menghitung ' + label + ' secara numerik: ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const INT = 'Dekat suatu titik, kurva yang mulus hampir lurus: ia menempel pada garis singgungnya. Karena itu perubahan kecil $\\Delta x$ menghasilkan perubahan fungsi $\\Delta y\\approx f\'(a)\\,\\Delta x=dy$, dan nilai fungsi di dekat $a$ dihampiri oleh $L(x)=f(a)+f\'(a)(x-a)$. Semakin kecil $\\Delta x$, semakin baik hampirannya.';
  const H = ['Tentukan $f\'(x)$ lalu hitung di titik $a$.', 'Pakai $dy=f\'(a)\\,dx$ atau $L(x)=f(a)+f\'(a)(x-a)$.', 'Substitusikan angka dan sederhanakan.'];

  const t1 = (r) => {
    const w = r.pick(['akar', 'kubik', 'balik']);
    if (w === 'akar') { const k = r.int(2, 9), d = r.pick([1, 2, 3, -1, -2, 4]), a = k * k, ans = q(d, 2 * k), f = Math.sqrt;
      return L.numSpec(r, { stem: 'Gunakan diferensial untuk menghampiri perubahan nilai $\\sqrt{x}$ ketika $x$ berubah dari $' + a + '$ menjadi $' + (a + d) + '$.', ans,
        okWhy: 'Benar. $f(x)=\\sqrt x$ sehingga $f\'(x)=\\frac{1}{2\\sqrt x}$ dan $dy=\\frac{1}{2\\sqrt{' + a + '}}(' + d + ')=\\frac{' + d + '}{' + 2 * k + '}=' + qt(ans) + '$.',
        mist: [[q(d, k), 'Faktor $\\frac12$ pada turunan $\\sqrt x$ terlupa.'], [q(d), 'Kamu memakai $dy=dx$ (turunan dianggap $1$).'], [q(d, 2 * k * k), 'Penyebut memakai $x=' + a + '$ bukan $\\sqrt{' + a + '}=' + k + '$.'], [q(2 * k * d), 'Turunan $\\sqrt x$ terbalik: yang benar $\\frac1{2\\sqrt x}$.'], [q(-d, 2 * k), 'Tanda perubahan terbalik.']],
        intuition: INT, steps: ['Diferensial menghampiri perubahan kecil dengan garis singgung: $dy=f\'(x)\\,dx$.', 'Turunan $\\sqrt x$: $f\'(x)=\\frac{1}{2\\sqrt x}$.', 'Di $x=' + a + '$: $f\'(' + a + ')=\\frac{1}{' + 2 * k + '}$.', 'Perubahan $x$: $dx=' + d + '$.', 'Kalikan: $dy=f\'(' + a + ')\\,dx=' + qt(ans) + '$.'], hints: H, verify: vNum(dn(f, a) * d, ans.v, '$f\'(a)\\cdot dx$') }); }
    if (w === 'kubik') { const a = r.int(2, 5), den = r.pick([10, 20, 5]), ans = q(3 * a * a, den), f = (x) => x ** 3;
      return L.numSpec(r, { stem: 'Gunakan diferensial untuk menghampiri pertambahan nilai $x^{3}$ ketika $x$ bertambah dari $' + a + '$ sebesar $\\frac{1}{' + den + '}$.', ans,
        okWhy: 'Benar. $dy=3x^{2}\\,dx=3(' + a * a + ')\\cdot\\frac{1}{' + den + '}=' + qt(ans) + '$.',
        mist: [[q(a ** 3, den), 'Kamu memakai $x^{3}$ alih-alih turunannya $3x^{2}$.'], [q(3 * a, den), 'Pangkat turunan salah: turunan $x^{3}$ adalah $3x^{2}$, bukan $3x$.'], [q(3 * a * a), 'Faktor $dx$ terlupa.'], [q(a * a, den), 'Faktor $3$ pada turunan terlupa.'], [q(3 * a * a * den), 'Kamu mengalikan dengan $' + den + '$, bukan $\\frac1{' + den + '}$.']],
        intuition: INT, steps: ['Diferensial menghampiri perubahan kecil: $dy=f\'(x)\\,dx$.', 'Turunan: $f\'(x)=3x^{2}$.', 'Di $x=' + a + '$: $f\'(' + a + ')=' + 3 * a * a + '$.', 'Perubahan $x$: $dx=\\frac{1}{' + den + '}$.', 'Kalikan: $dy=' + 3 * a * a + '\\cdot\\frac{1}{' + den + '}=' + qt(ans) + '$.'], hints: H, verify: vNum(dn(f, a) / den, ans.v, '$f\'(a)\\cdot dx$') }); }
    const a = r.int(2, 6), den = r.pick([10, 20]), ans = q(-1, a * a * den), f = (x) => 1 / x;
    return L.numSpec(r, { stem: 'Gunakan diferensial untuk menghampiri perubahan nilai $\\frac{1}{x}$ ketika $x$ bertambah dari $' + a + '$ sebesar $\\frac{1}{' + den + '}$.', ans,
      okWhy: 'Benar. $f\'(x)=-\\frac{1}{x^{2}}$ sehingga $dy=-\\frac{1}{' + a * a + '}\\cdot\\frac{1}{' + den + '}=' + qt(ans) + '$ (nilainya berkurang).',
      mist: [[q(1, a * a * den), 'Tanda turunan $\\frac1x$ terlupa: $f\'<0$ sehingga nilainya turun.'], [q(-1, a * den), 'Pangkat penyebut salah: turunan $\\frac1x$ adalah $-\\frac1{x^{2}}$.'], [q(-1, a * a), 'Faktor $dx$ terlupa.'], [q(1, a * den), 'Tanda dan pangkat keliru.'], [q(-a, den), 'Turunan $\\frac1x$ salah ditulis $-x$.']],
      intuition: INT, steps: ['Diferensial menghampiri perubahan kecil: $dy=f\'(x)\\,dx$.', 'Turunan $\\frac1x$: $f\'(x)=-\\frac{1}{x^{2}}$.', 'Di $x=' + a + '$: $f\'(' + a + ')=-\\frac{1}{' + a * a + '}$.', 'Perubahan $x$: $dx=\\frac{1}{' + den + '}$.', 'Kalikan: $dy=' + qt(ans) + '$ (minus berarti nilainya turun).'], hints: H, verify: vNum(dn(f, a) / den, ans.v, '$f\'(a)\\cdot dx$') });
  };

  const t2 = (r) => {
    const w = r.pick(['kubik', 'akar', 'balik', 'kuad']);
    if (w === 'kubik') { const a = r.int(1, 4), ans = q(-2 * (a ** 3)), f = (x) => x ** 3;
      return L.numSpec(r, { stem: 'Linearisasi $f(x)=x^{3}$ di $a=' + a + '$ adalah $L(x)=f(a)+f\'(a)(x-a)$. Berapa nilai $L(0)$?', ans,
        okWhy: 'Benar. $f(' + a + ')=' + a ** 3 + '$ dan $f\'(' + a + ')=' + 3 * a * a + '$, sehingga $L(0)=' + a ** 3 + '+' + 3 * a * a + '(0-' + a + ')=' + qt(ans) + '$.',
        mist: [[q(a ** 3), 'Itu $f(a)$; suku $f\'(a)(x-a)$ belum dihitung.'], [q(2 * a ** 3), 'Tanda suku $(x-a)$ terbalik: di $x=0$ nilainya $-a$.'], [q(0), '$L(0)=f(0)=0$ keliru; $L$ adalah garis singgung, bukan kurvanya.'], [q(-3 * (a ** 3)), 'Kamu mengurangi $f\'(a)\\cdot a$ dua kali.'], [q(-(a ** 3)), 'Suku kedua dihitung $-a^{3}$ bukan $-3a^{3}$.']],
        intuition: INT, steps: ['Linearisasi = persamaan garis singgung di $x=a$.', 'Titik singgung: $f(' + a + ')=' + a ** 3 + '$.', 'Kemiringan: $f\'(x)=3x^{2}$, jadi $f\'(' + a + ')=' + 3 * a * a + '$.', 'Susun: $L(x)=' + a ** 3 + '+' + 3 * a * a + '(x-' + a + ')$.', 'Masukkan $x=0$: $' + a ** 3 + '+' + 3 * a * a + '\\cdot(-' + a + ')=' + qt(ans) + '$.'], hints: H, verify: vNum(f(a) + dn(f, a) * (0 - a), ans.v, '$L(0)$') }); }
    if (w === 'akar') { const k = r.int(2, 6), a = k * k, ans = q(k, 2), f = Math.sqrt;
      return L.numSpec(r, { stem: 'Linearisasi $f(x)=\\sqrt{x}$ di $a=' + a + '$ adalah $L(x)=f(a)+f\'(a)(x-a)$. Berapa nilai $L(0)$?', ans,
        okWhy: 'Benar. $f(' + a + ')=' + k + '$ dan $f\'(' + a + ')=\\frac{1}{' + 2 * k + '}$, sehingga $L(0)=' + k + '+\\frac{1}{' + 2 * k + '}(0-' + a + ')=' + k + '-\\frac{' + k + '}{2}=' + qt(ans) + '$.',
        mist: [[q(k), 'Itu $f(a)$; suku kemiringan belum dihitung.'], [q(0), '$\\sqrt0=0$ bukan nilai garis singgungnya.'], [q(3 * k, 2), 'Tanda suku $(x-a)$ terbalik.'], [q(k, 4), 'Turunan $\\sqrt x$ dihitung $\\frac1{4\\sqrt x}$; yang benar $\\frac1{2\\sqrt x}$.'], [q(-k, 2), 'Kamu mengambil tanda minus dari suku kedua saja.']],
        intuition: INT, steps: ['Linearisasi = persamaan garis singgung di $x=a$.', 'Titik singgung: $f(' + a + ')=' + k + '$.', 'Kemiringan: $f\'(x)=\\frac{1}{2\\sqrt x}$, jadi $f\'(' + a + ')=\\frac{1}{' + 2 * k + '}$.', 'Susun: $L(x)=' + k + '+\\frac{1}{' + 2 * k + '}(x-' + a + ')$.', 'Masukkan $x=0$: $L(0)=' + qt(ans) + '$.'], hints: H, verify: vNum(f(a) + dn(f, a) * (0 - a), ans.v, '$L(0)$') }); }
    if (w === 'balik') { const a = r.int(2, 8), ans = q(2, a), f = (x) => 1 / x;
      return L.numSpec(r, { stem: 'Linearisasi $f(x)=\\dfrac{1}{x}$ di $a=' + a + '$ adalah $L(x)=f(a)+f\'(a)(x-a)$. Berapa nilai $L(0)$?', ans,
        okWhy: 'Benar. $f(' + a + ')=\\frac1{' + a + '}$ dan $f\'(' + a + ')=-\\frac1{' + a * a + '}$, sehingga $L(0)=\\frac1{' + a + '}-\\frac1{' + a * a + '}(-' + a + ')=\\frac{2}{' + a + '}$.',
        mist: [[q(1, a), 'Itu $f(a)$; suku kemiringan belum dihitung.'], [q(0), 'Garis singgung tidak melalui titik asal.'], [q(2, a * a), 'Suku kedua dihitung dengan pembagi $' + a * a + '$ tanpa mengalikan $a$.'], [q(-1, a), 'Tanda turunan $\\frac1x$ dan $(x-a)$ dicampur.'], [q(1, 2 * a), 'Hasil dibagi dua keliru.']],
        intuition: INT, steps: ['Linearisasi = persamaan garis singgung di $x=a$.', 'Titik singgung: $f(' + a + ')=\\frac1{' + a + '}$.', 'Kemiringan: $f\'(x)=-\\frac1{x^{2}}$, jadi $f\'(' + a + ')=-\\frac1{' + a * a + '}$.', 'Susun: $L(x)=\\frac1{' + a + '}-\\frac1{' + a * a + '}(x-' + a + ')$.', 'Masukkan $x=0$: $\\frac1{' + a + '}+\\frac1{' + a + '}=' + qt(ans) + '$.'], hints: H, verify: vNum(f(a) + dn(f, a) * (0 - a), ans.v, '$L(0)$') }); }
    const a = r.int(1, 5), c = r.int(1, 4), ans = q(-a * a * c), f = (x) => c * x * x + x;
    return L.numSpec(r, { stem: 'Linearisasi $f(x)=' + (c === 1 ? '' : c) + 'x^{2}+x$ di $a=' + a + '$ adalah $L(x)=f(a)+f\'(a)(x-a)$. Berapa nilai $L(0)$?', ans,
      okWhy: 'Benar. $f(' + a + ')=' + (c * a * a + a) + '$ dan $f\'(' + a + ')=' + (2 * c * a + 1) + '$, sehingga $L(0)=' + (c * a * a + a) + '-' + (2 * c * a + 1) + '\\cdot' + a + '=' + qt(ans) + '$.',
      mist: [[q(c * a * a + a), 'Itu $f(a)$; suku kemiringan belum dihitung.'], [q(0), '$f(0)=0$ bukan nilai garis singgung di $x=0$.'], [q(c * a * a), 'Hanya sebagian suku yang dihitung.'], [q(c * a * a + 2 * a + 2 * c * a * a), 'Tanda suku $(x-a)$ terbalik.'], [q(-(c * a * a + a)), 'Tanda $f(a)$ dibalik.']],
      intuition: INT, steps: ['Linearisasi = persamaan garis singgung di $x=a$.', 'Titik singgung: $f(' + a + ')=' + (c * a * a + a) + '$.', 'Kemiringan: $f\'(x)=' + 2 * c + 'x+1$, jadi $f\'(' + a + ')=' + (2 * c * a + 1) + '$.', 'Susun: $L(x)=' + (c * a * a + a) + '+' + (2 * c * a + 1) + '(x-' + a + ')$.', 'Masukkan $x=0$: $L(0)=' + qt(ans) + '$.'], hints: H, verify: vNum(f(a) + dn(f, a) * (0 - a), ans.v, '$L(0)$') });
  };

  const t3 = (r) => {
    const w = r.pick(['kubus', 'lingkaran', 'bola', 'permukaan']), k = r.int(2, 9), den = r.pick([10, 20, 50]), e = q(1, den);
    const INT3 = INT + ' Untuk galat pengukuran, $\\Delta x$ adalah galat ukur, dan $dy$ adalah galat hasil hitung.';
    if (w === 'kubus') { const ans = q(3 * k * k, den);
      return L.numSpec(r, { stem: 'Sisi sebuah kubus diukur $' + k + '$ cm dengan galat maksimum $\\frac{1}{' + den + '}$ cm. Hampiri galat maksimum volumenya (dalam cm³) dengan diferensial.', ans,
        okWhy: 'Benar. $V=s^{3}$ sehingga $dV=3s^{2}\\,ds=3(' + k * k + ')\\cdot\\frac1{' + den + '}=' + qt(ans) + '$.',
        mist: [[q(k ** 3, den), 'Kamu memakai $V$ sendiri, bukan turunannya $3s^{2}$.'], [q(3 * k, den), 'Pangkat turunan salah: $3s^{2}$, bukan $3s$.'], [q(3 * k * k), 'Faktor galat $ds$ terlupa.'], [q(k * k, den), 'Faktor $3$ terlupa.'], [q(6 * k * k, den), 'Kamu memakai turunan luas permukaan.']],
        intuition: INT3, steps: ['Galat kecil pada ukuran menimbulkan galat pada hasil, dihampiri dengan diferensial.', 'Volume kubus: $V=s^{3}$, sehingga $dV=3s^{2}\\,ds$.', 'Masukkan $s=' + k + '$ dan $ds=\\frac1{' + den + '}$.', '$dV=3\\cdot ' + k * k + '\\cdot\\frac1{' + den + '}=' + qt(ans) + '$.'], hints: H, verify: vNum(dn((x) => x ** 3, k) / den, ans.v, '$dV$') }); }
    if (w === 'permukaan') { const ans = q(12 * k, den);
      return L.numSpec(r, { stem: 'Sisi sebuah kubus diukur $' + k + '$ cm dengan galat maksimum $\\frac{1}{' + den + '}$ cm. Hampiri galat maksimum luas permukaan kubus (dalam cm²) dengan diferensial.', ans,
        okWhy: 'Benar. $A=6s^{2}$ sehingga $dA=12s\\,ds=12(' + k + ')\\cdot\\frac1{' + den + '}=' + qt(ans) + '$.',
        mist: [[q(6 * k * k, den), 'Kamu memakai $A$ sendiri, bukan turunannya.'], [q(6 * k, den), 'Faktor $2$ dari turunan $s^{2}$ terlupa.'], [q(12 * k), 'Faktor galat $ds$ terlupa.'], [q(3 * k * k, den), 'Kamu memakai turunan volume.'], [q(12 * k * k, den), 'Pangkat $s$ pada turunan terlalu tinggi.']],
        intuition: INT3, steps: ['Galat kecil pada ukuran dihampiri dengan diferensial.', 'Luas permukaan kubus: $A=6s^{2}$, sehingga $dA=12s\\,ds$.', 'Masukkan $s=' + k + '$ dan $ds=\\frac1{' + den + '}$.', '$dA=12\\cdot ' + k + '\\cdot\\frac1{' + den + '}=' + qt(ans) + '$.'], hints: H, verify: vNum(dn((x) => 6 * x * x, k) / den, ans.v, '$dA$') }); }
    if (w === 'lingkaran') { const ans = mul(q(2 * k, den), PI);
      return L.numSpec(r, { stem: 'Jari-jari sebuah lingkaran diukur $' + k + '$ cm dengan galat maksimum $\\frac{1}{' + den + '}$ cm. Hampiri galat maksimum luasnya (dalam cm²) dengan diferensial.', ans,
        okWhy: 'Benar. $A=\\pi r^{2}$ sehingga $dA=2\\pi r\\,dr=2\\pi(' + k + ')\\cdot\\frac1{' + den + '}=' + KC.T(G.tidy(A.C(ans))) + '$.',
        mist: [[mul(q(k * k, den), PI), 'Kamu memakai $A$ sendiri, bukan turunannya $2\\pi r$.'], [mul(q(k, den), PI), 'Faktor $2$ dari turunan $r^{2}$ terlupa.'], [mul(2 * k, PI), 'Faktor galat $dr$ terlupa.'], [mul(q(2 * k * k, den), PI), 'Pangkat $r$ pada turunan terlalu tinggi.'], [q(2 * k, den), 'Faktor $\\pi$ terlupa.']],
        intuition: INT3, steps: ['Galat kecil pada ukuran dihampiri dengan diferensial.', 'Luas lingkaran: $A=\\pi r^{2}$, sehingga $dA=2\\pi r\\,dr$.', 'Masukkan $r=' + k + '$ dan $dr=\\frac1{' + den + '}$.', '$dA=2\\pi\\cdot ' + k + '\\cdot\\frac1{' + den + '}=' + KC.T(G.tidy(A.C(ans))) + '$.'], hints: H, verify: vNum(dn((x) => Math.PI * x * x, k) / den, val(ans), '$dA$') }); }
    const ans = mul(q(4 * k * k, den), PI);
    return L.numSpec(r, { stem: 'Jari-jari sebuah bola diukur $' + k + '$ cm dengan galat maksimum $\\frac{1}{' + den + '}$ cm. Hampiri galat maksimum volumenya (dalam cm³) dengan diferensial.', ans,
      okWhy: 'Benar. $V=\\frac43\\pi r^{3}$ sehingga $dV=4\\pi r^{2}\\,dr=4\\pi(' + k * k + ')\\cdot\\frac1{' + den + '}=' + KC.T(G.tidy(A.C(ans))) + '$.',
      mist: [[mul(q(4 * k ** 3, 3 * den), PI), 'Kamu memakai $V$ sendiri, bukan turunannya.'], [mul(q(4 * k, den), PI), 'Pangkat $r^{2}$ pada turunan terlupa.'], [mul(4 * k * k, PI), 'Faktor galat $dr$ terlupa.'], [mul(q(4 * k * k, 3 * den), PI), 'Faktor $\\frac43$ tidak ikut menjadi $4$ (turunan $r^{3}$ adalah $3r^{2}$).'], [q(4 * k * k, den), 'Faktor $\\pi$ terlupa.']],
      intuition: INT3, steps: ['Galat kecil pada ukuran dihampiri dengan diferensial.', 'Volume bola: $V=\\frac43\\pi r^{3}$, sehingga $dV=4\\pi r^{2}\\,dr$.', 'Masukkan $r=' + k + '$ dan $dr=\\frac1{' + den + '}$.', '$dV=4\\pi\\cdot ' + k * k + '\\cdot\\frac1{' + den + '}=' + KC.T(G.tidy(A.C(ans))) + '$.'], hints: H, verify: vNum(dn((x) => 4 / 3 * Math.PI * x ** 3, k) / den, val(ans), '$dV$') });
  };

  KC.register({
    id: 'apl-linear', group: 'aplturunan', title: 'Diferensial dan linearisasi', blurb: 'Hampiran $dy=f\'(a)\\,dx$ dan $L(x)=f(a)+f\'(a)(x-a)$',
    materi: { ringkas: 'Dekat suatu titik, kurva yang mulus hampir berimpit dengan garis singgungnya. Karena itu perubahan kecil $\\Delta x$ menghasilkan $\\Delta y\\approx dy=f\'(a)\\,dx$, dan nilai fungsi dihampiri oleh linearisasi $L(x)=f(a)+f\'(a)(x-a)$. Dipakai untuk hampiran nilai dan memperkirakan galat pengukuran.', rumus: ['$dy=f\'(x)\\,dx$', '$L(x)=f(a)+f\'(a)(x-a)$', '$\\Delta y\\approx f\'(a)\\,\\Delta x$ untuk $\\Delta x$ kecil'], salah: ['Memakai $f(a)$ sebagai $dy$ (lupa menurunkan)', 'Lupa mengalikan dengan $dx$', 'Tanda $(x-a)$ terbalik pada linearisasi', 'Mengira hampiran selalu tepat padahal hanya bagus untuk $\\Delta x$ kecil'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
