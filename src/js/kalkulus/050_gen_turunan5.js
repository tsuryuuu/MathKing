/* gen_turunan5.js */
/* gen_turunan5.js: tur-definisi */
(function () {
  const KC = globalThis.KC, Q = KC.Q, L = KC.L;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const vNum = (got, ex) => () => { const ok = KC.close(got, ex, 1e-4, 1e-5); return { ok, detail: 'Mesin menghitung hasil bagi selisih dengan $h=10^{-6}$: ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const INT = 'Turunan adalah kemiringan garis singgung, dan garis singgung adalah garis potong yang titik keduanya dirapatkan. Kemiringan garis potong lewat $(a,f(a))$ dan $(a+h,f(a+h))$ adalah $\\frac{f(a+h)-f(a)}{h}$. Ketika $h\\to0$, hasil bagi selisih itu menjadi $f\'(a)$. Menghitung limit ini langsung adalah cara paling dasar untuk menurunkan, sebelum ada aturan pintas.';
  const H = ['Tulis $f(a+h)$ dan $f(a)$ lalu kurangkan.', 'Sederhanakan sampai $h$ dapat dicoret dari pembilang.', 'Substitusikan $h=0$.'];
  const sgn = (n) => (n < 0 ? '-' : '+') + Math.abs(n);
  const t1 = (r) => { const a = r.int(1, 4), b = r.int(-4, 5), x0 = r.int(1, 4), ans = q(2 * a * x0 + b), f = (x) => a * x * x + b * x, h = 1e-6;
    const ft = (a === 1 ? '' : a) + 'x^{2}' + (b === 0 ? '' : (b < 0 ? '-' : '+') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x');
    return L.numSpec(r, { stem: 'Untuk $f(x)=' + ft + '$, hitung $\\displaystyle\\lim_{h\\to0}\\frac{f(' + x0 + '+h)-f(' + x0 + ')}{h}$.', ans,
      okWhy: 'Benar. Limit ini adalah $f\'(' + x0 + ')$. Dengan $f\'(x)=' + 2 * a + 'x' + (b === 0 ? '' : sgn(b)) + '$ diperoleh $' + qt(ans) + '$. (Secara langsung: pembilang $=' + (2 * a * x0 + b) + 'h+' + a + 'h^{2}$, dibagi $h$ lalu $h\\to0$.)',
      mist: [[q(f(x0)), 'Itu nilai fungsi $f(' + x0 + ')$, bukan kemiringannya.'], [q(a * x0 + b), 'Faktor $2$ dari $(x+h)^{2}$ terlupa: suku silang $2x_0h$.'], [q(2 * a * x0), 'Suku linear $' + b + 'x$ juga ikut berubah dan menyumbang $' + b + '$.'], [q(2 * a * x0 + b + a), 'Suku $' + a + 'h^{2}$ ikut terbawa, padahal setelah dibagi $h$ ia menuju $0$.'], [q(0), 'Kamu mengganti $h=0$ sebelum membagi sehingga mendapat $\\frac00$ dan mengira hasilnya $0$.']],
      intuition: INT, steps: ['Turunan di satu titik adalah kemiringan garis potong saat jarak dua titiknya $h$ dibuat mendekati $0$.', 'Hitung $f(' + x0 + '+h)=' + (a === 1 ? '' : a) + '(' + x0 + '+h)^{2}' + (b === 0 ? '' : '+(' + b + ')(' + x0 + '+h)') + '$.', 'Jabarkan kuadratnya: $(' + x0 + '+h)^{2}=' + x0 * x0 + '+' + 2 * x0 + 'h+h^{2}$.', 'Kurangi dengan $f(' + x0 + ')=' + (a * x0 * x0 + b * x0) + '$. Semua angka tanpa $h$ saling habis, sisanya $' + (2 * a * x0 + b) + 'h+' + a + 'h^{2}$.', 'Bagi dengan $h$ (boleh karena $h\\neq0$): $' + (2 * a * x0 + b) + '+' + a + 'h$.', 'Sekarang $h\\to0$, suku $' + a + 'h$ hilang: hasilnya $' + qt(ans) + '$.'], hints: H, verify: vNum((f(x0 + h) - f(x0)) / h, ans.v) }); };
  const t2 = (r) => {
    if (r.chance(0.5)) { const x0 = r.int(2, 6), ans = q(-1, x0 * x0), f = (x) => 1 / x, h = 1e-6;
      return L.numSpec(r, { stem: 'Untuk $f(x)=\\dfrac{1}{x}$, hitung $\\displaystyle\\lim_{h\\to0}\\frac{f(' + x0 + '+h)-f(' + x0 + ')}{h}$.', ans,
        okWhy: 'Benar. $\\frac1{' + x0 + '+h}-\\frac1{' + x0 + '}=\\frac{-h}{' + x0 + '(' + x0 + '+h)}$; dibagi $h$ menjadi $\\frac{-1}{' + x0 + '(' + x0 + '+h)}\\to-\\frac1{' + x0 * x0 + '}$.',
        mist: [[q(1, x0 * x0), 'Tanda minus hilang: pembilang $\\frac{1}{x_0+h}-\\frac1{x_0}$ negatif.'], [q(-1, x0), 'Penyebut $x_0(x_0+h)$ menjadi $x_0^{2}$ saat $h\\to0$, bukan $x_0$.'], [q(1, x0), 'Itu nilai fungsi $f(' + x0 + ')$.'], [q(-x0), 'Turunan $\\frac1x$ salah ditulis $-x$.'], [q(-2, x0 * x0 * x0), 'Pangkat dan faktor dari turunan $-\\frac1{x^{2}}$ keliru.']],
        intuition: INT, steps: ['Kalau langsung diisi $h=0$ hasilnya $\\frac00$, jadi bentuknya diolah dulu.', 'Samakan penyebut: $\\frac1{' + x0 + '+h}-\\frac1{' + x0 + '}=\\frac{' + x0 + '-(' + x0 + '+h)}{' + x0 + '(' + x0 + '+h)}$.', 'Pembilang: $' + x0 + '-' + x0 + '-h=-h$.', 'Bagi dengan $h$, maka $h$ tercoret: $\\frac{-1}{' + x0 + '(' + x0 + '+h)}$.', 'Sekarang isi $h=0$: $\\frac{-1}{' + x0 * x0 + '}$.'], hints: H, verify: vNum((f(x0 + h) - f(x0)) / h, ans.v) }); }
    const k = r.int(2, 6), a = k * k, ans = q(1, 2 * k), f = Math.sqrt, h = 1e-6;
    return L.numSpec(r, { stem: 'Untuk $f(x)=\\sqrt{x}$, hitung $\\displaystyle\\lim_{h\\to0}\\frac{f(' + a + '+h)-f(' + a + ')}{h}$.', ans,
      okWhy: 'Benar. Kalikan sekawan: $\\frac{\\sqrt{' + a + '+h}-' + k + '}{h}\\cdot\\frac{\\sqrt{' + a + '+h}+' + k + '}{\\sqrt{' + a + '+h}+' + k + '}=\\frac{1}{\\sqrt{' + a + '+h}+' + k + '}\\to\\frac{1}{' + 2 * k + '}$.',
      mist: [[q(1, k), 'Penyebut $\\sqrt{' + a + '+h}+' + k + '$ menuju $' + 2 * k + '$ (dua suku), bukan $' + k + '$.'], [q(k), 'Itu nilai fungsi $f(' + a + ')$.'], [q(1, a), 'Penyebut memakai $x_0=' + a + '$, bukan $2\\sqrt{x_0}$.'], [q(2 * k), 'Pecahan terbalik.'], [q(0), 'Kamu mengganti $h=0$ sebelum menyederhanakan.']],
      intuition: INT, steps: ['Kalau langsung diisi $h=0$ hasilnya $\\frac00$. Akar dihilangkan dengan mengalikan sekawannya.', 'Perhatikan $\\sqrt{' + a + '}=' + k + '$, jadi bentuknya $\\frac{\\sqrt{' + a + '+h}-' + k + '}{h}$.', 'Kalikan atas dan bawah dengan $\\sqrt{' + a + '+h}+' + k + '$.', 'Pembilang memakai $(p-q)(p+q)=p^{2}-q^{2}$: $(' + a + '+h)-' + a + '=h$.', 'Coret $h$: $\\frac{1}{\\sqrt{' + a + '+h}+' + k + '}$.', 'Isi $h=0$: $\\frac{1}{' + k + '+' + k + '}=' + qt(ans) + '$.'], hints: H, verify: vNum((f(a + h) - f(a)) / h, ans.v) });
  };
  const t3 = (r) => {
    const a = r.int(1, 4), c = r.int(-3, 4), x0 = r.int(1, 4), kind = r.pick(['dua', 'simetri']), fp = 2 * a * x0 + c, ans = q(2 * fp), f = (x) => a * x * x + c * x, h = 1e-6;
    const ft = (a === 1 ? '' : a) + 'x^{2}' + (c === 0 ? '' : (c < 0 ? '-' : '+') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x');
    const expr = kind === 'dua' ? 'f(' + x0 + '+2h)-f(' + x0 + ')' : 'f(' + x0 + '+h)-f(' + x0 + '-h)';
    const got = kind === 'dua' ? (f(x0 + 2 * h) - f(x0)) / h : (f(x0 + h) - f(x0 - h)) / h;
    return L.numSpec(r, { stem: 'Untuk $f(x)=' + ft + '$, hitung $\\displaystyle\\lim_{h\\to0}\\frac{' + expr + '}{h}$.', ans,
      okWhy: 'Benar. Penyebutnya hanya $h$ sedangkan selisih argumen pada pembilang adalah $2h$, jadi hasil bagi ini mendekati $2f\'(' + x0 + ')$. Dengan $f\'(x)=' + 2 * a + 'x' + (c === 0 ? '' : sgn(c)) + '$ diperoleh $f\'(' + x0 + ')=' + fp + '$ sehingga hasilnya $' + qt(ans) + '$.',
      mist: [[q(fp), 'Itu $f\'(' + x0 + ')$; selisih argumen $2h$ dengan penyebut $h$ menggandakan hasilnya.'], [q(4 * fp), 'Faktor $2$ dipakai dua kali.'], [q(fp, 2), 'Selisih argumen $2h$ lalu dibagi $2$ keliru; penyebut tetap $h$.'], [q(f(x0)), 'Itu nilai fungsi di $' + x0 + '$, bukan limit selisihnya.'], [q(0), 'Kamu mengganti $h=0$ sebelum membagi sehingga mendapat $\\frac00$.']],
      intuition: INT + ' Selalu cocokkan penyebut dengan selisih argumen: bentuk baku $\\frac{f(a+h)-f(a)}{h}$ memiliki selisih argumen $h$. Bila selisihnya $2h$ tetapi penyebut $h$, hasilnya dua kali $f\'(a)$.', steps: ['Bentuk baku $f\'(a)$ mensyaratkan penyebut sama dengan jarak dua titik di pembilang.', 'Di sini jarak kedua titik adalah $2h$, sedangkan penyebutnya hanya $h$.', 'Kalikan dan bagi dengan $2$: $\\frac{' + expr + '}{h}=2\\cdot\\frac{' + expr + '}{2h}\\to 2f\'(' + x0 + ')$.', 'Turunkan $f$: $f\'(x)=' + 2 * a + 'x' + (c === 0 ? '' : (c < 0 ? '' : '+') + c) + '$.', '$f\'(' + x0 + ')=' + 2 * a + '(' + x0 + ')' + (c === 0 ? '' : (c < 0 ? '' : '+') + c) + '=' + fp + '$.', 'Hasil: $2\\times ' + (fp < 0 ? '(' + fp + ')' : fp) + '=' + qt(ans) + '$.'], hints: ['Bandingkan selisih argumen dengan penyebut.', 'Faktorkan konstanta agar penyebut sama dengan selisih argumen.', 'Hitung $f\'(a)$ lalu kalikan faktor itu.'], verify: vNum(got, ans.v) });
  };
  KC.register({
    id: 'tur-definisi', group: 'turunan', title: 'Turunan dari definisi (limit)', blurb: "$f'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}$",
    materi: { ringkas: 'Turunan di $a$ didefinisikan sebagai limit kemiringan garis potong: $f\'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}$. Kuncinya menyederhanakan pembilang sampai $h$ bisa dicoret (menguraikan, menyamakan penyebut, atau mengalikan sekawan), lalu mengambil $h\\to0$. Bentuk lain, seperti selisih simetris, bernilai kelipatan $f\'(a)$ sesuai selisih argumen.', rumus: ['$f\'(a)=\\displaystyle\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}$', '$f\'(a)=\\displaystyle\\lim_{x\\to a}\\frac{f(x)-f(a)}{x-a}$', '$\\displaystyle\\lim_{h\\to0}\\frac{f(a+h)-f(a-h)}{2h}=f\'(a)$'], salah: ['Substitusi $h=0$ sebelum menyederhanakan (hasil $\\frac00$)', 'Lupa suku silang saat menjabarkan $(a+h)^{2}$', 'Tidak mencocokkan penyebut dengan selisih argumen', 'Menjawab nilai fungsi, bukan kemiringan'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
