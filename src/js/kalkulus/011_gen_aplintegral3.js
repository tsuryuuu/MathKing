/* gen_aplintegral3.js */
/* gen_aplintegral3.js: apl-gerak */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, L = KC.L, G = KC.G;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const pt = (c) => L.ptex(c).replace(/x/g, 't');
  const simpson = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const vNum = (got, ex, label) => () => { const ok = KC.close(got, ex, 1e-6, 1e-7); return { ok, detail: 'Mesin mengintegralkan secara numerik untuk ' + label + ': ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const INT = 'Kecepatan adalah laju perubahan posisi, jadi posisi adalah akumulasi kecepatan: $s(t)=s(0)+\\int_0^t v\\,dt$. Luas bertanda di bawah kurva $v$ memberi perpindahan (bisa negatif bila bergerak mundur), sedangkan luas tanpa tanda (nilai mutlak $|v|$) memberi jarak tempuh. Konstanta awal selalu dibutuhkan.';
  const Hh = ['Integralkan fungsi yang diberikan dan tambahkan konstanta awal.', 'Cari kapan $v=0$ bila arah gerak bisa berbalik.', 'Pecah integral di titik $v=0$ bila jarak tempuh diminta.'];
  const V = (a, b) => (t) => t ** 3 / 3 - (a + b) * t * t / 2 + a * b * t; // antiturunan (Number)
  const Vq = (a, b, t) => q(t ** 3, 3).sub(q((a + b) * t * t, 2)).add(q(a * b * t));
  const sg = (n, v) => (n < 0 ? '-' : '+') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + v;
  const s0txt = (s0) => (s0 === 0 ? '' : ' Pada $t=0$ posisinya $' + s0 + '$ m.');

  const t1 = (r) => {
    if (r.chance(0.5)) { const p = r.int(1, 4), b = r.int(-4, 6), c = r.int(0, 5), s0 = r.int(-5, 8), T = r.int(2, 5);
      const ans = q(s0).add(q(p * T ** 3, 3)).add(q(b * T * T, 2)).add(q(c * T)), vf = (t) => p * t * t + b * t + c;
      const vtex = pt([c, b, p]);
      return L.numSpec(r, { stem: 'Sebuah partikel bergerak lurus dengan kecepatan $v(t)=' + vtex + '$ m/detik. Pada $t=0$ posisinya $s(0)=' + s0 + '$ m. Tentukan posisinya pada $t=' + T + '$ detik (dalam meter).', ans,
        okWhy: 'Benar. $s(t)=\\int v\\,dt=' + pt([0, c, q(b, 2), q(p, 3)].map((z, i) => (i === 3 ? q(p, 3) : z))).replace(/\{1\}/g, '') + '+C$; dengan $s(0)=' + s0 + '$ diperoleh $C=' + s0 + '$ dan $s(' + T + ')=' + qt(ans) + '$.',
        mist: [[ans.sub(q(s0)), 'Konstanta awal $s(0)=' + s0 + '$ terlupa.'], [q(vf(T)), 'Itu kecepatan $v(' + T + ')$, bukan posisi.'], [q(2 * p * T + b), 'Kamu menurunkan $v$ (menghitung percepatan), padahal posisi diperoleh dengan integral.'], [q(vf(T) * T).add(q(s0)), 'Kamu menganggap kecepatan tetap $v(' + T + ')$ sepanjang waktu.'], [ans.add(q(s0)), 'Konstanta awal terhitung dua kali.']],
        intuition: INT, steps: KC.sisip(['Integralkan $v$: $s(t)=\\int(' + vtex + ')dt$.', 'Gunakan $s(0)=' + s0 + '$ untuk konstanta $C$.', 'Hitung $s(' + T + ')=' + qt(ans) + '$.'], ["Posisi adalah antiturunan kecepatan.", "Konstanta integrasi ditentukan dari posisi awal.", "Masukkan waktu yang ditanyakan."]), hints: Hh,
        verify: vNum(s0 + simpson(vf, 0, T), ans.v, 'posisi $s(T)$') }); }
    const p = r.int(1, 5), b = r.int(-4, 6), v0 = r.int(-6, 8), T = r.int(2, 5);
    const ans = q(v0).add(q(p * T * T, 2)).add(q(b * T)), af = (t) => p * t + b;
    return L.numSpec(r, { stem: 'Percepatan sebuah partikel pada garis lurus adalah $a(t)=' + pt([b, p]) + '$ m/detik². Kecepatan awalnya $v(0)=' + v0 + '$ m/detik. Tentukan kecepatannya pada $t=' + T + '$ detik.', ans,
      okWhy: 'Benar. $v(t)=v(0)+\\int_0^t a\\,dt=' + v0 + '+\\frac{' + p + '}{2}t^{2}' + sg(b, 't') + '$, sehingga $v(' + T + ')=' + qt(ans) + '$.',
      mist: [[ans.sub(q(v0)), 'Kecepatan awal $v(0)=' + v0 + '$ terlupa.'], [q(af(T)), 'Itu percepatan $a(' + T + ')$, bukan kecepatan.'], [q(p), 'Kamu menurunkan $a$ (menghitung "sentakan"), padahal kecepatan diperoleh dengan integral.'], [q(af(T) * T).add(q(v0)), 'Kamu menganggap percepatan tetap $a(' + T + ')$ sepanjang waktu.'], [q(v0).add(q(p * T * T)).add(q(b * T)), 'Integral $pt$ adalah $\\frac{p}{2}t^{2}$; faktor $\\frac12$ terlupa.']],
      intuition: INT + ' Cara yang sama berlaku satu tingkat di bawahnya: kecepatan adalah akumulasi percepatan.', steps: KC.sisip(['$v(t)=\\int a\\,dt=\\frac{' + p + '}{2}t^{2}' + sg(b, 't') + '+C$.', 'Dari $v(0)=' + v0 + '$ diperoleh $C=' + v0 + '$.', '$v(' + T + ')=' + qt(ans) + '$.'], ["Kecepatan adalah antiturunan percepatan.", "Konstanta $C$ sama dengan kecepatan awal.", "Masukkan waktu yang ditanyakan."]), hints: Hh,
      verify: vNum(v0 + simpson(af, 0, T), ans.v, 'kecepatan $v(T)$') });
  };

  const setup = (r) => { const a = r.int(1, 3), b = a + r.int(1, 3), T = b + r.int(1, 2); return { a, b, T, vf: (t) => (t - a) * (t - b), vtex: pt([a * b, -(a + b), 1]) }; };
  const t2 = (r) => {
    const { a, b, T, vf, vtex } = setup(r), F = (t) => Vq(a, b, t);
    const disp = F(T), dist = F(a).mul(q(2)).sub(F(b).mul(q(2))).add(F(T));
    const askDist = r.chance(0.5), ans = askDist ? dist : disp;
    const stemTail = askDist ? 'jarak total yang ditempuh partikel selama $0\\le t\\le' + T + '$' : 'perpindahan partikel selama $0\\le t\\le' + T + '$';
    const mistD = [[disp, 'Itu perpindahan $\\int_0^{' + T + '}v\\,dt$ (luas bertanda). Jarak tempuh memakai $\\int|v|\\,dt$ dan memecah integral di $t=' + a + '$ dan $t=' + b + '$.'], [F(a).mul(q(2)).sub(F(b)).add(F(T)), 'Pemecahan hanya dilakukan di satu titik $v=0$; $v$ berganti tanda di $t=' + a + '$ dan $t=' + b + '$.'], [F(a).sub(F(b)).add(F(T)), 'Bagian saat $v<0$ tidak dibalik tandanya (nilai mutlak).'], [q(0).sub(disp), 'Tanda perpindahan dibalik secara keliru.'], [F(b).sub(F(a)).abs ? F(b).sub(F(a)) : F(b).sub(F(a)), 'Itu hanya bagian saat $v<0$ (selang $' + a + '\\le t\\le' + b + '$).']];
    const mistP = [[dist, 'Itu jarak tempuh ($\\int|v|$). Perpindahan adalah $\\int v\\,dt$ biasa, bagian negatif mengurangi.'], [F(a).sub(F(b)).add(F(T)).add(F(a)), 'Integral dipecah dan dijumlah tanpa konsisten tanda.'], [q(vf(T)), 'Itu kecepatan $v(' + T + ')$, bukan perpindahan.'], [disp.neg(), 'Tanda terbalik.'], [F(T).sub(F(b)), 'Hanya selang terakhir yang dihitung.']];
    return L.numSpec(r, { stem: 'Kecepatan sebuah partikel pada garis lurus adalah $v(t)=' + vtex + '$ m/detik. Tentukan ' + stemTail + ' (dalam meter).', ans,
      okWhy: askDist ? 'Benar. $v=(t-' + a + ')(t-' + b + ')$ berganti tanda di $t=' + a + '$ dan $t=' + b + '$, jadi jarak $=\\int_0^{' + a + '}v-\\int_{' + a + '}^{' + b + '}v+\\int_{' + b + '}^{' + T + '}v=' + qt(dist) + '$.' : 'Benar. Perpindahan $=\\int_0^{' + T + '}v\\,dt=\\frac{' + T + '^{3}}{3}-\\frac{' + (a + b) + '\\cdot' + T + '^{2}}{2}+' + a * b + '\\cdot' + T + '=' + qt(disp) + '$.',
      mist: askDist ? mistD : mistP,
      intuition: INT, steps: KC.sisip(askDist ? ['Faktorkan $v=(t-' + a + ')(t-' + b + ')$; $v=0$ di $t=' + a + '$ dan $t=' + b + '$.', 'Tanda $v$: $+$ pada $[0,' + a + ']$, $-$ pada $[' + a + ',' + b + ']$, $+$ pada $[' + b + ',' + T + ']$.', 'Jarak $=\\int_0^{' + a + '}v-\\int_{' + a + '}^{' + b + '}v+\\int_{' + b + '}^{' + T + '}v=' + qt(dist) + '$.'] : ['Perpindahan $=\\int_0^{' + T + '}v\\,dt$ (bertanda).', 'Antiturunan: $\\frac{t^{3}}{3}-\\frac{' + (a + b) + '}{2}t^{2}+' + a * b + 't$.', 'Hitung di $t=' + T + '$ lalu kurangi nilainya di $t=0$: $' + qt(disp) + '$.'], ["Perpindahan memperhitungkan arah, sedangkan jarak tempuh selalu menambah.", "Cek kapan benda berbalik arah (kecepatan berganti tanda).", "Jumlahkan tiap bagian sesuai yang ditanyakan."]), hints: Hh,
      verify: vNum(askDist ? simpson((t) => Math.abs(vf(t)), 0, T, 8000) : simpson(vf, 0, T), ans.v, askDist ? 'jarak $\\int|v|$' : 'perpindahan $\\int v$') });
  };

  const t3 = (r) => {
    const { a, b, T, vf, vtex } = setup(r), F = (t) => Vq(a, b, t), s0 = r.int(-4, 6);
    const dist = F(a).mul(q(2)).sub(F(b).mul(q(2))).add(F(T)), disp = F(T);
    const w = r.pick(['laju', 'balik']);
    if (w === 'laju') { const ans = dist.div(q(T));
      return L.numSpec(r, { stem: 'Kecepatan sebuah partikel adalah $v(t)=' + vtex + '$ m/detik. Tentukan laju rata-rata (jarak tempuh dibagi waktu) selama $0\\le t\\le' + T + '$ detik, dalam m/detik.', ans,
        okWhy: 'Benar. Jarak $=\\int_0^{' + T + '}|v|\\,dt=' + qt(dist) + '$ m (dipecah di $t=' + a + '$ dan $t=' + b + '$), sehingga laju rata-rata $=' + qt(dist) + '\\div ' + T + '=' + qt(ans) + '$.',
        mist: [[disp.div(q(T)), 'Itu kecepatan rata-rata (perpindahan dibagi waktu), bukan laju rata-rata.'], [dist, 'Pembagian dengan waktu $' + T + '$ terlupa.'], [dist.div(q(T - 1)), 'Pembagi seharusnya lama waktu $' + T + '$ detik.'], [dist.div(q(2 * T)), 'Pembagi dikalikan dua secara keliru.'], [disp.div(q(T)).neg(), 'Kecepatan rata-rata dengan tanda terbalik.'], [q(vf(T)), 'Itu kecepatan sesaat $v(' + T + ')$.']],
        intuition: INT + ' Kecepatan rata-rata $=\\frac{\\text{perpindahan}}{\\text{waktu}}$ bisa nol padahal partikel bergerak; laju rata-rata $=\\frac{\\text{jarak}}{\\text{waktu}}$ tidak pernah negatif.', steps: KC.sisip(['$v=0$ di $t=' + a + '$ dan $t=' + b + '$.', 'Jarak $=\\int_0^{' + a + '}v-\\int_{' + a + '}^{' + b + '}v+\\int_{' + b + '}^{' + T + '}v=' + qt(dist) + '$.', 'Laju rata-rata $=' + qt(dist) + '\\div ' + T + '=' + qt(ans) + '$.'], ["Jarak tempuh = integral dari laju $|v|$, jadi cari dulu kapan $v=0$.", "Bagian saat $v$ negatif diberi tanda minus agar menjadi positif.", "Laju rata-rata = jarak total dibagi lama waktu."]), hints: Hh,
        verify: vNum(simpson((t) => Math.abs(vf(t)), 0, T, 8000) / T, ans.v, 'laju rata-rata') }); }
    const ans = q(s0).add(F(a)); // posisi saat pertama berbalik (t=a)
    return L.numSpec(r, { stem: 'Kecepatan sebuah partikel adalah $v(t)=' + vtex + '$ m/detik dan posisi awalnya $s(0)=' + s0 + '$ m.' + ' Tentukan posisi partikel ketika ia pertama kali berbalik arah ($t>0$).', ans,
      okWhy: 'Benar. Berbalik arah saat $v$ berganti tanda, yaitu $t=' + a + '$ (pertama). Posisi $s(' + a + ')=' + s0 + '+\\int_0^{' + a + '}v\\,dt=' + qt(ans) + '$ m.',
      mist: [[F(a), 'Posisi awal $s(0)=' + s0 + '$ terlupa.'], [q(s0).add(F(b)), 'Kamu memakai balik arah yang kedua ($t=' + b + '$), bukan yang pertama.'], [q(s0).add(F(T)), 'Kamu memakai $t=' + T + '$ yang bukan saat berbalik arah.'], [q(a), 'Itu waktu berbaliknya, bukan posisi.'], [q(s0).sub(F(a)), 'Tanda perpindahan awal dibalik.'], [q(vf(0)).add(q(s0)), 'Kamu memakai $v(0)$ sebagai perpindahan.']],
      intuition: INT + ' Partikel berbalik arah hanya bila $v=0$ DAN $v$ berganti tanda (bukan sekadar $v=0$).', steps: KC.sisip(['$v=(t-' + a + ')(t-' + b + ')=0$ di $t=' + a + '$ dan $t=' + b + '$; tanda berganti di keduanya.', 'Berbalik pertama: $t=' + a + '$.', '$s(' + a + ')=' + s0 + '+\\int_0^{' + a + '}v\\,dt=' + qt(ans) + '$.'], ["Benda berbalik arah saat kecepatan berganti tanda.", "Ambil waktu yang pertama.", "Posisi = posisi awal ditambah perpindahan sampai waktu itu."]), hints: Hh,
      verify: vNum(s0 + simpson(vf, 0, a), ans.v, 'posisi saat berbalik') });
  };

  KC.register({
    id: 'apl-gerak', group: 'aplintegral', title: 'Gerak lurus: posisi, kecepatan, percepatan', blurb: 'Perpindahan $\\int v\\,dt$ dan jarak tempuh $\\int|v|\\,dt$',
    materi: { ringkas: 'Pada gerak lurus, posisi $s$, kecepatan $v$, dan percepatan $a$ dihubungkan oleh turunan dan integral: $v=s\'$, $a=v\'$. Maka $s(t)=s(0)+\\int_0^t v\\,dt$ dan $v(t)=v(0)+\\int_0^t a\\,dt$. Perpindahan adalah integral $v$ (bertanda), sedangkan jarak tempuh adalah integral $|v|$ dan harus dipecah di titik $v=0$.', rumus: ['$s(t)=s(0)+\\displaystyle\\int_0^t v\\,dt$', '$\\text{perpindahan}=\\displaystyle\\int_a^b v\\,dt,\\quad \\text{jarak}=\\displaystyle\\int_a^b|v|\\,dt$', '$\\text{kecepatan rata-rata}=\\dfrac{\\text{perpindahan}}{\\text{waktu}},\\quad \\text{laju rata-rata}=\\dfrac{\\text{jarak}}{\\text{waktu}}$'], salah: ['Memakai perpindahan sebagai jarak tempuh', 'Lupa konstanta awal $s(0)$ atau $v(0)$', 'Tidak memecah integral di $v=0$', 'Mencampur kecepatan (bertanda) dengan laju (tanpa tanda)'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
