/* gen_aplintegral4.js */
/* gen_aplintegral4.js: apl-luas-y (luas daerah dengan integral terhadap y) */
(function () {
  const KC = globalThis.KC, Q = KC.Q, L = KC.L;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const simpson = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const vNum = (got, ex) => () => { const ok = KC.close(got, ex, 1e-6, 1e-7); return { ok, detail: 'Mesin mengintegralkan selisih kedua kurva secara numerik: ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const INT = 'Bila batas daerah lebih mudah ditulis sebagai $x=g(y)$ (kurva di kiri dan kanan), iris daerahnya mendatar: tiap irisan setinggi $dy$ dan selebar (kanan $-$ kiri). Luasnya $\\int (x_{\\text{kanan}}-x_{\\text{kiri}})\\,dy$ dengan batas berupa nilai $y$. Cara ini sering lebih singkat daripada mengiris tegak, yang memaksa daerah dipecah.';
  const H = ['Tulis kedua kurva sebagai $x=g(y)$ dan cari perpotongan dalam $y$.', 'Tentukan kurva kanan dan kiri di antara batas $y$.', 'Integralkan (kanan $-$ kiri) terhadap $y$.'];
  const tp = (c, v) => { const s = []; return c; };
  const t1 = (r) => {
    const k = r.int(1, 4), b = r.int(1, 4), ans = q(k * b ** 3, 3);
    return L.numSpec(r, { stem: 'Hitung luas daerah yang dibatasi kurva $x=' + (k === 1 ? '' : k) + 'y^{2}$, sumbu $y$, serta garis $y=0$ dan $y=' + b + '$.', ans,
      okWhy: 'Benar. Irisan mendatar: lebar $=x-0=' + (k === 1 ? '' : k) + 'y^{2}$, jadi luas $=\\int_0^{' + b + '}' + (k === 1 ? '' : k) + 'y^{2}\\,dy=\\frac{' + k + '(' + b + ')^{3}}{3}=' + qt(ans) + '$.',
      mist: [[q(k * b * b, 2), 'Pangkat setelah integrasi salah: antiturunan $y^{2}$ adalah $\\frac{y^{3}}{3}$.'], [q(k * b ** 3), 'Pembagi $3$ dari antiturunan $y^{3}$ terlupa.'], [q(2 * k * b, 1), 'Kamu menurunkan alih-alih mengintegralkan.'], [q(k * b ** 3, 6), 'Pembagi yang dipakai $6$ salah; antiturunan $y^{2}$ dibagi $3$.'], [q(k * b * b * b * b, 4), 'Pangkat dinaikkan dua kali.']],
      intuition: INT, steps: KC.sisip(['Kurva $x=' + (k === 1 ? '' : k) + 'y^{2}$ ada di kanan sumbu $y$ ($x=0$).', 'Lebar irisan mendatar $=' + (k === 1 ? '' : k) + 'y^{2}-0$.', 'Luas $=\\int_0^{' + b + '}' + (k === 1 ? '' : k) + 'y^{2}\\,dy=' + qt(ans) + '$.'], ["Irisan mendatar lebih mudah di sini: integralnya terhadap $y$, dan panjang irisan = kanan $-$ kiri.", "Tentukan panjang irisan.", "Integralkan dengan aturan pangkat."]), hints: H, verify: vNum(simpson((y) => k * y * y, 0, b), ans.v) });
  };
  const t2 = (r) => {
    const a = r.int(2, 6), ans = q(a ** 3, 6);
    return L.numSpec(r, { stem: 'Hitung luas daerah yang dibatasi parabola $x=y^{2}$ dan garis $x=' + a + 'y$.', ans,
      okWhy: 'Benar. Perpotongan: $y^{2}=' + a + 'y\\Rightarrow y=0,' + a + '$. Di antaranya garis ($x=' + a + 'y$) ada di kanan, jadi luas $=\\int_0^{' + a + '}(' + a + 'y-y^{2})\\,dy=\\frac{' + a + '(' + a + ')^{2}}{2}-\\frac{' + a + '^{3}}{3}=' + qt(ans) + '$.',
      mist: [[q(a ** 3, 2), 'Hanya bagian garis, $\\int ' + a + 'y\\,dy$, yang dihitung.'], [q(a ** 3, 3), 'Hanya bagian parabola, $\\int y^{2}dy$, yang dihitung.'], [q(a ** 3, 12), 'Pembagi $12$ salah: $\\frac12-\\frac13=\\frac16$.'], [q(a ** 2, 6), 'Pangkat $a$ setelah integrasi salah.'], [q(-(a ** 3), 6), 'Urutan pengurangan terbalik (kiri dikurang kanan) sehingga luas negatif.']],
      intuition: INT, steps: KC.sisip(['Perpotongan: $y^{2}=' + a + 'y\\Rightarrow y=0$ atau $y=' + a + '$.', 'Di antara $0$ dan $' + a + '$, garis $x=' + a + 'y$ di kanan parabola $x=y^{2}$.', 'Luas $=\\int_0^{' + a + '}(' + a + 'y-y^{2})dy=' + qt(ans) + '$.'], ["Irisan mendatar lebih mudah di sini: integralnya terhadap $y$, dan panjang irisan = kanan $-$ kiri.", "Tentukan mana yang di kanan.", "Integralkan suku demi suku lalu masukkan batas."]), hints: H, verify: vNum(simpson((y) => a * y - y * y, 0, a), ans.v) });
  };
  const t3 = (r) => {
    let r1 = r.int(-3, 2), d = r.int(1, 5), r2 = r1 + d; const s = r1 + r2, p = r1 * r2, ans = q(d ** 3, 6);
    const lin = 'x=' + (s === 0 ? '' : (s === 1 ? '' : s === -1 ? '-' : s) + 'y') + (p === 0 ? '' : (-p > 0 ? '+' : '-') + Math.abs(p));
    const line = s === 0 ? 'x=' + (-p) : lin;
    return L.numSpec(r, { stem: 'Hitung luas daerah yang dibatasi parabola $x=y^{2}$ dan garis $' + line + '$.', ans,
      okWhy: 'Benar. Perpotongan: $y^{2}=' + (s === 0 ? '' : s + 'y') + (p === 0 ? '' : (-p > 0 ? '+' : '-') + Math.abs(p)) + '\\Rightarrow(y-' + (r1 < 0 ? '(' + r1 + ')' : r1) + ')(y-' + (r2 < 0 ? '(' + r2 + ')' : r2) + ')=0$, yaitu $y=' + r1 + '$ dan $y=' + r2 + '$. Garis di kanan, jadi luas $=\\int_{' + r1 + '}^{' + r2 + '}(\\text{garis}-y^{2})dy=\\frac{(' + r2 + '-(' + r1 + '))^{3}}{6}=' + qt(ans) + '$.',
      mist: [[q(d ** 3, 3), 'Faktor $\\frac12$ hilang: luas daerah antara parabola dan garis adalah $\\frac{(\\Delta y)^{3}}{6}$.'], [q(d ** 3, 2), 'Hanya bagian garis yang diintegralkan.'], [q(d ** 3, 12), 'Pembagi $12$ salah.'], [q(-(d ** 3), 6), 'Urutan pengurangan terbalik sehingga luas negatif.'], [q(d * d, 6), 'Pangkat selisih akar salah (harus pangkat $3$).']],
      intuition: INT + ' Untuk irisan antara parabola dan garis, hasilnya selalu $\\frac{|a|\\,(\\text{selisih akar})^{3}}{6}$ dengan $a$ koefisien $y^{2}$.', steps: KC.sisip(['Samakan kedua $x$ lalu faktorkan: akar $y=' + r1 + '$ dan $y=' + r2 + '$.', 'Di antara kedua akar, garis ada di kanan parabola $x=y^{2}$.', 'Luas $=\\int_{' + r1 + '}^{' + r2 + '}(\\text{garis}-y^{2})dy=\\frac{(' + d + ')^{3}}{6}=' + qt(ans) + '$.'], ["Irisan mendatar lebih mudah di sini: integralnya terhadap $y$, dan panjang irisan = kanan $-$ kiri.", "Tentukan mana yang di kanan.", "Masukkan batas lalu sederhanakan."]), hints: H, verify: vNum(simpson((y) => (s * y - p) - y * y, r1, r2), ans.v) });
  };
  KC.register({
    id: 'apl-luas-y', group: 'aplintegral', title: 'Luas daerah: integral terhadap y', blurb: 'Irisan mendatar: $\\int (x_{\\text{kanan}}-x_{\\text{kiri}})\\,dy$',
    materi: { ringkas: 'Jika kurva lebih mudah dinyatakan sebagai $x=g(y)$, iris daerah secara mendatar. Tiap irisan memiliki lebar (kurva kanan $-$ kurva kiri) dan tinggi $dy$, sehingga luas $=\\int_c^d (x_{\\text{kanan}}-x_{\\text{kiri}})\\,dy$ dengan batas berupa nilai $y$ perpotongan.', rumus: ['$A=\\displaystyle\\int_c^d \\big(g_{\\text{kanan}}(y)-g_{\\text{kiri}}(y)\\big)\\,dy$', 'Perpotongan dicari dengan menyamakan $x$ lalu menyelesaikan untuk $y$', 'Parabola dan garis: $A=\\dfrac{|a|\\,(\\Delta y)^{3}}{6}$'], salah: ['Memakai batas $x$ padahal integrasinya terhadap $y$', 'Tertukar kurva kanan dan kiri sehingga luas negatif', 'Tidak mencari perpotongan dalam $y$', 'Menghitung hanya salah satu kurva'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
