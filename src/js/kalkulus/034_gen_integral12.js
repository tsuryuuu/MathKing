/* gen_integral12.js */
/* gen_integral12.js: int-riemann */
(function () {
  const KC = globalThis.KC, Q = KC.Q, L = KC.L;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const mid = (f, a, b, n) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
  const vNum = (got, ex, lbl) => () => { const ok = KC.close(got, ex, 1e-4, 1e-5); return { ok, detail: 'Mesin menghitung ' + lbl + ': ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const INT = 'Luas di bawah kurva dihampiri dengan persegi panjang tipis. Bagi $[a,b]$ menjadi $n$ bagian selebar $\\Delta x=\\frac{b-a}{n}$, lalu tinggi tiap persegi panjang diambil dari ujung kiri, ujung kanan, atau titik tengah bagiannya. Jumlah luas itu adalah jumlah Riemann. Bila $n\\to\\infty$, jumlahnya menuju integral tentu.';
  const H = ['Hitung $\\Delta x=\\frac{b-a}{n}$ dan daftar titik sampelnya.', 'Hitung tinggi $f$ di tiap titik sampel.', 'Jumlahkan lalu kalikan dengan $\\Delta x$.'];
  const t1 = (r) => { const b = r.pick([2, 4, 6]), n = 4, rule = r.pick(['kiri', 'kanan', 'tengah']), dx = q(b, n), f = (x) => x * x;
    const pts = []; for (let i = 0; i < n; i++) pts.push(rule === 'kiri' ? q(b * i, n) : rule === 'kanan' ? q(b * (i + 1), n) : q(b * (2 * i + 1), 2 * n));
    const sum = (ps) => ps.reduce((s, p) => s.add(p.mul(p)), q(0)).mul(dx);
    const left = [], right = [], md = []; for (let i = 0; i < n; i++) { left.push(q(b * i, n)); right.push(q(b * (i + 1), n)); md.push(q(b * (2 * i + 1), 2 * n)); }
    const ans = sum(pts), word = { kiri: 'ujung kiri', kanan: 'ujung kanan', tengah: 'titik tengah' }[rule];
    const mist = [[rule === 'kiri' ? sum(right) : sum(left), 'Titik sampel memakai ujung ' + (rule === 'kiri' ? 'kanan' : 'kiri') + ', bukan yang diminta.'], [ans.div(dx), 'Faktor lebar $\\Delta x=' + qt(dx) + '$ terlupa.'], [sum(pts).mul(q(1, 2)), 'Jumlah dibagi dua keliru (itu aturan trapesium).'], [rule === 'tengah' ? sum(left) : sum(md), 'Titik sampel salah: yang diminta ' + word + '.']];
    if (rule !== 'tengah') mist.push([q(b ** 3, 3), 'Itu nilai integral eksak, bukan jumlah Riemann dengan $n=' + n + '$.']);
    mist.push([ans.mul(dx), 'Faktor $\\Delta x$ dipakai dua kali.']);
    return L.numSpec(r, { stem: 'Hampiri $\\displaystyle\\int_0^{' + b + '}x^{2}\\,dx$ dengan jumlah Riemann memakai $n=' + n + '$ bagian sama lebar dan tinggi dari ' + word + ' tiap bagian.', ans,
      okWhy: 'Benar. $\\Delta x=' + qt(dx) + '$ dan titik sampel $' + pts.map(qt).join(',') + '$, sehingga jumlahnya $\\Delta x\\sum f=' + qt(ans) + '$.',
      mist, intuition: INT, steps: ['Lebar tiap bagian: $\\Delta x=\\frac{' + b + '-0}{' + n + '}=' + qt(dx) + '$.', 'Titik sampel ' + word + ': $' + pts.map(qt).join(',\\ ') + '$.', 'Masukkan setiap titik ke fungsi untuk mendapat tinggi persegi panjang, lalu jumlahkan tingginya.', 'Jumlah tinggi $=' + qt(ans.div(dx)) + '$.', 'Kalikan dengan lebar: $' + qt(dx) + '\\times ' + qt(ans.div(dx)) + '=' + qt(ans) + '$.'], hints: H,
      verify: vNum(sum(pts).v, ans.v, 'jumlah Riemann') }); };
  const t2 = (r) => { const p = r.int(1, 3), c = r.int(2, 6), ans = q(c, p + 1), n = 200000;
    const sm = (nn) => { let s = 0; for (let i = 1; i <= nn; i++) s += Math.pow(i, p); return s; };
    return L.numSpec(r, { stem: 'Tentukan $\\displaystyle\\lim_{n\\to\\infty}\\frac{' + c + '}{n^{' + (p + 1) + '}}\\sum_{i=1}^{n}i^{' + p + '}$.', ans,
      okWhy: 'Benar. Tulis $\\frac{' + c + '}{n^{' + (p + 1) + '}}\\sum i^{' + p + '}=' + c + '\\cdot\\frac1n\\sum_{i=1}^{n}\\left(\\frac in\\right)^{' + p + '}$, jumlah Riemann untuk $' + c + '\\int_0^1x^{' + p + '}dx=' + c + '\\cdot\\frac{1}{' + (p + 1) + '}=' + qt(ans) + '$.',
      mist: [[q(c), 'Itu $' + c + '\\int_0^1 x^{' + p + '}dx$ tanpa pembagi $' + (p + 1) + '$ dari antiturunan.'], [q(c, p), 'Antiturunan $x^{' + p + '}$ adalah $\\frac{x^{' + (p + 1) + '}}{' + (p + 1) + '}$, bukan dibagi $' + p + '$.'], [q(c, p + 2), 'Pembagi $' + (p + 2) + '$ salah: pangkat naik satu.'], [q(0), 'Kamu menganggap $\\frac{1}{n^{' + (p + 1) + '}}\\to0$ saja; jumlahnya tumbuh seimbang.'], [q(c * (p + 1)), 'Pembagi dan pengali tertukar.']],
      intuition: INT + ' Mengenali bentuk $\\frac1n\\sum f\\!\\left(\\frac in\\right)$ sebagai jumlah Riemann pada $[0,1]$ mengubah limit rumit menjadi integral sederhana.', steps: ['Keluarkan faktor tetap dan pisahkan $\\frac1n$ sebagai lebar: $' + c + '\\cdot\\frac1n\\sum_{i=1}^{n}\\left(\\frac in\\right)^{' + p + '}$.', 'Di sini $\\Delta x=\\frac1n$ dan titik sampelnya $x_i=\\frac in$, yang berjalan dari $0$ sampai $1$.', 'Saat $n\\to\\infty$ jumlah ini menjadi $' + c + '\\int_0^1x^{' + p + '}\\,dx$.', 'Aturan pangkat: antiturunan $x^{' + p + '}$ adalah $\\frac{x^{' + (p + 1) + '}}{' + (p + 1) + '}$, nilainya di $[0,1]$ adalah $\\frac{1}{' + (p + 1) + '}$.', 'Kalikan: $' + c + '\\cdot\\frac{1}{' + (p + 1) + '}=' + qt(ans) + '$.'], hints: ['Keluarkan faktor $\\frac1n$ dan bentuk $\\frac in$.', 'Kenali sebagai jumlah Riemann pada $[0,1]$.', 'Hitung integralnya.'],
      verify: vNum(c * sm(n) / Math.pow(n, p + 1), ans.v, 'jumlah dengan $n=' + n + '$ (menuju limit)') }); };
  const t3 = (r) => { const p = r.int(1, 3), b = r.int(2, 4), ans = q(b ** (p + 1), p + 1), n = 4000;
    const f = (x) => Math.pow(x, p);
    return L.numSpec(r, { stem: 'Tentukan $\\displaystyle\\lim_{n\\to\\infty}\\sum_{i=1}^{n}\\left(\\frac{' + b + 'i}{n}\\right)^{' + p + '}\\cdot\\frac{' + b + '}{n}$.', ans,
      okWhy: 'Benar. Dengan $\\Delta x=\\frac{' + b + '}{n}$ dan $x_i=\\frac{' + b + 'i}{n}$, ini jumlah Riemann untuk $\\int_0^{' + b + '}x^{' + p + '}dx=\\frac{' + b + '^{' + (p + 1) + '}}{' + (p + 1) + '}=' + qt(ans) + '$.',
      mist: [[q(b ** p, p + 1), 'Pangkat $b$ salah: antiturunan $x^{' + p + '}$ dihitung di $x=' + b + '$ menghasilkan $b^{' + (p + 1) + '}$.'], [q(b ** (p + 1), p), 'Pembagi $' + p + '$ salah: antiturunan $x^{' + p + '}$ dibagi $' + (p + 1) + '$.'], [q(b ** (p + 1)), 'Pembagi $' + (p + 1) + '$ dari antiturunan terlupa.'], [q(1, p + 1), 'Batas atas $' + b + '$ dianggap $1$.'], [q(b ** (p + 2), p + 2), 'Pangkat antiturunan naik dua kali.']],
      intuition: INT + ' Titik sampel $x_i=\\frac{' + b + 'i}{n}$ menunjukkan interval $[0,' + b + ']$ dan lebar $\\frac{' + b + '}{n}$ menunjukkan $\\Delta x$.', steps: ['Cocokkan dengan bentuk $\\sum f(x_i)\\,\\Delta x$: lebar $\\Delta x=\\frac{' + b + '}{n}$ dan titik $x_i=\\frac{' + b + 'i}{n}$.', 'Titik pertama mendekati $0$ dan titik terakhir $x_n=' + b + '$, jadi intervalnya $[0,' + b + ']$.', 'Yang dipangkatkan adalah $x_i$, jadi $f(x)=x^{' + p + '}$.', 'Aturan pangkat: antiturunannya $\\frac{x^{' + (p + 1) + '}}{' + (p + 1) + '}$.', 'Masukkan batas: $\\frac{' + b + '^{' + (p + 1) + '}}{' + (p + 1) + '}-0=' + qt(ans) + '$.'], hints: ['Cari $\\Delta x$ dan titik sampel $x_i$.', 'Tentukan interval dan fungsinya.', 'Hitung integral tentunya.'],
      verify: vNum(mid(f, 0, b, n), ans.v, 'integral dengan jumlah titik tengah $n=' + n + '$') }); };
  KC.register({
    id: 'int-riemann', group: 'integral', title: 'Jumlah Riemann', blurb: 'Luas dihampiri persegi panjang: $\\sum f(x_i)\\Delta x\\to\\int_a^b f\\,dx$',
    materi: { ringkas: 'Jumlah Riemann menghampiri luas di bawah kurva dengan $n$ persegi panjang selebar $\\Delta x=\\frac{b-a}{n}$ dan tinggi $f(x_i^{*})$, dengan titik sampel di ujung kiri, ujung kanan, atau tengah. Bila $n\\to\\infty$, jumlahnya menuju integral tentu. Limit berbentuk $\\frac1n\\sum f(\\frac in)$ dikenali sebagai integral pada $[0,1]$.', rumus: ['$R_n=\\displaystyle\\sum_{i=1}^{n}f(x_i^{*})\\,\\Delta x,\\quad \\Delta x=\\dfrac{b-a}{n}$', '$\\displaystyle\\int_a^b f\\,dx=\\lim_{n\\to\\infty}R_n$', '$\\displaystyle\\lim_{n\\to\\infty}\\frac1n\\sum_{i=1}^{n}f\\!\\left(\\frac in\\right)=\\int_0^1f(x)\\,dx$'], salah: ['Lupa mengalikan dengan $\\Delta x$', 'Salah memilih titik sampel (kiri/kanan/tengah)', 'Mengira jumlah Riemann sama persis dengan integral pada $n$ berhingga', 'Salah mengenali batas integral dari bentuk jumlahnya'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
