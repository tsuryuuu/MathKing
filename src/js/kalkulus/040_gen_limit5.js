/* gen_limit5.js */
/* gen_limit5.js: lim-satu-sisi */
(function () {
  const KC = globalThis.KC, Q = KC.Q, L = KC.L;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const px = (c) => L.ptex(c);
  const vNum = (got, ex) => () => { const ok = KC.close(got, ex, 1e-5, 1e-6); return { ok, detail: 'Mesin mengevaluasi fungsi sangat dekat titik dari sisi yang diminta: ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const INT = 'Limit dari kiri ($x\\to c^{-}$) memeriksa apa yang dituju fungsi bila kita mendekat dari nilai yang lebih kecil, limit dari kanan ($x\\to c^{+}$) dari nilai yang lebih besar. Limit biasa hanya ada bila keduanya ada dan sama. Pada fungsi sepotong-sepotong, tiap sisi memakai rumus potongan yang berbeda, dan nilai fungsi di titik itu sendiri tidak dipakai.';
  const H = ['Tentukan rumus mana yang dipakai di sisi yang didekati.', 'Substitusikan titik $c$ ke rumus sisi itu.', 'Jangan memakai nilai $f(c)$ bila ia milik potongan sisi lain.'];
  const piece = (r) => { for (;;) { const c = r.int(-2, 3), a = r.int(-3, 4), b = r.int(-5, 5), d = r.int(-2, 3), e = r.int(-5, 5); if (a === 0 || d === 0) continue; const l = a * c + b, rr = d * c * c + e; if (l === rr) continue; return { c, a, b, d, e, l, rr, f: (x) => (x < c ? a * x + b : d * x * x + e) }; } };
  const ptex = (p) => 'f(x)=\\begin{cases}' + px([p.b, p.a]) + ', & x<' + p.c + '\\\\ ' + px([p.e, 0, p.d]) + ', & x\\ge ' + p.c + '\\end{cases}';
  const t1 = (r) => { const p = piece(r), left = r.chance(0.5), ans = q(left ? p.l : p.rr);
    return L.numSpec(r, { stem: 'Diberikan $' + ptex(p) + '$. Tentukan $\\displaystyle\\lim_{x\\to ' + p.c + '^{' + (left ? '-' : '+') + '}}f(x)$.', ans,
      okWhy: 'Benar. Untuk $x\\to' + p.c + '^{' + (left ? '-' : '+') + '}$ yang dipakai adalah potongan ' + (left ? '$x<' + p.c + '$: $' + px([p.b, p.a]) + '$' : '$x\\ge' + p.c + '$: $' + px([p.e, 0, p.d]) + '$') + ', sehingga limitnya $' + qt(ans) + '$.',
      mist: [[q(left ? p.rr : p.l), 'Itu limit dari sisi sebaliknya: potongan rumus yang dipakai salah.'], [q(p.l + p.rr, 2), 'Itu rata-rata kedua sisi; limit sepihak memakai rumus satu sisi saja.'], [q(p.l - p.rr), 'Itu selisih kedua limit (loncatan), bukan limit sepihak.'], [q(p.c), 'Itu titik $c$, bukan nilai limit.'], [q(left ? p.l + 1 : p.rr + 1), 'Substitusi $c$ ke rumus salah hitung.']],
      intuition: INT, steps: ['Tanda $' + (left ? '-' : '+') + '$ berarti mendekati dari sisi ' + (left ? 'kiri' : 'kanan') + '.', 'Untuk sisi itu yang berlaku adalah ' + (left ? '$x<' + p.c + '$' : '$x\\ge' + p.c + '$') + ', yaitu potongan ' + (left ? '$' + px([p.b, p.a]) + '$' : '$' + px([p.e, 0, p.d]) + '$') + '.', 'Potongan lain tidak dipakai sama sekali.', 'Potongan ini polinom, jadi cukup substitusi $x=' + p.c + '$.', 'Hasil: $' + qt(ans) + '$.'], hints: H, verify: vNum(p.f(p.c + (left ? -1e-9 : 1e-9)), ans.v) }); };
  const t2 = (r) => { const c = r.int(1, 6), plus = r.chance(0.5), ans = q(plus ? 2 * c : -2 * c), f = (x) => (x * x - c * c) / Math.abs(x - c);
    return L.numSpec(r, { stem: 'Tentukan $\\displaystyle\\lim_{x\\to ' + c + '^{' + (plus ? '+' : '-') + '}}\\frac{x^{2}-' + c * c + '}{|x-' + c + '|}$.', ans,
      okWhy: 'Benar. Untuk $x' + (plus ? '>' : '<') + c + '$ berlaku $|x-' + c + '|=' + (plus ? '' : '-') + '(x-' + c + ')$, sehingga $\\frac{(x-' + c + ')(x+' + c + ')}{' + (plus ? '' : '-') + '(x-' + c + ')}=' + (plus ? '' : '-') + '(x+' + c + ')\\to' + qt(ans) + '$.',
      mist: [[ans.neg(), 'Tanda nilai mutlak salah: untuk $x' + (plus ? '>' : '<') + c + '$, $|x-' + c + '|=' + (plus ? 'x-' + c : '-(x-' + c + ')') + '$.'], [q(0), 'Faktor $(x-' + c + ')$ tidak otomatis memberi $0$; ia habis dibagi.'], [q(c), 'Kamu mengambil $x+c$ dengan $x=0$ atau lupa menjumlahkan: $c+c=' + 2 * c + '$.'], [q(2 * c * c), 'Kamu mengalikan, bukan menjumlahkan: $x+c$ di $x=c$ adalah $2c$.'], [q(plus ? -c : c), 'Pembagian faktor salah.']],
      intuition: INT + ' Tanda nilai mutlak bergantung sisi: di kanan $c$ nilainya $x-c$, di kiri $-(x-c)$.', steps: ['Nilai mutlak harus dibuka sesuai sisi yang didekati.', 'Di sini $x' + (plus ? '>' : '<') + c + '$, sehingga $|x-' + c + '|=' + (plus ? 'x-' + c : '-(x-' + c + ')') + '$.', 'Faktorkan pembilang: $x^{2}-' + c * c + '=(x-' + c + ')(x+' + c + ')$.', 'Coret $x-' + c + '$ (tidak nol selama $x$ belum sampai di $' + c + '$).', 'Tersisa $' + (plus ? '' : '-') + '(x+' + c + ')$.', 'Substitusi $x=' + c + '$: $' + qt(ans) + '$.'], hints: ['Buka nilai mutlak sesuai sisi yang didekati.', 'Faktorkan pembilang.', 'Coret lalu substitusi.'], verify: vNum(f(c + (plus ? 1 : -1) * 1e-7), ans.v) }); };
  const t3 = (r) => { const p = piece(r), ans = q(p.rr - p.l);
    return L.numSpec(r, { stem: 'Diberikan $' + ptex(p) + '$. Tentukan besar loncatan di $x=' + p.c + '$, yaitu $\\displaystyle\\lim_{x\\to ' + p.c + '^{+}}f(x)-\\lim_{x\\to ' + p.c + '^{-}}f(x)$.', ans,
      okWhy: 'Benar. Limit kanan memakai $' + px([p.e, 0, p.d]) + '$: $' + p.rr + '$. Limit kiri memakai $' + px([p.b, p.a]) + '$: $' + p.l + '$. Loncatan $=' + p.rr + '-(' + p.l + ')=' + qt(ans) + '$.',
      mist: [[ans.neg(), 'Urutan pengurangan terbalik: yang diminta kanan dikurangi kiri.'], [q(p.rr), 'Itu limit kanan saja.'], [q(p.l), 'Itu limit kiri saja.'], [q(p.rr + p.l), 'Kedua limit dijumlahkan, bukan dikurangkan.'], [q(0), 'Kamu menganggap fungsi kontinu; kedua sisi tidak sama.']],
      intuition: INT + ' Selisih kedua limit sepihak mengukur seberapa besar kurva "loncat" di titik itu; bila nol, fungsi tidak patah di sana.', steps: ['Loncatan = nilai yang didekati dari kanan dikurangi nilai yang didekati dari kiri.', 'Limit kanan memakai potongan $x\\ge' + p.c + '$: di $x=' + p.c + '$ nilainya $' + p.rr + '$.', 'Limit kiri memakai potongan $x<' + p.c + '$: di $x=' + p.c + '$ nilainya $' + p.l + '$.', 'Kurangkan: $' + p.rr + '-(' + p.l + ')=' + qt(ans) + '$.'], hints: H, verify: vNum(p.f(p.c + 1e-9) - p.f(p.c - 1e-9), ans.v) }); };
  KC.register({
    id: 'lim-satu-sisi', group: 'limit', title: 'Limit sepihak', blurb: 'Limit kiri $x\\to c^{-}$ dan kanan $x\\to c^{+}$ pada fungsi sepotong-sepotong',
    materi: { ringkas: 'Limit sepihak mengamati fungsi saat $x$ mendekati $c$ dari kiri atau dari kanan. Limit biasa $\\lim_{x\\to c}f(x)$ ada bila limit kiri dan kanan keduanya ada dan sama. Pada fungsi sepotong-sepotong, tiap sisi memakai rumus potongannya sendiri; nilai $f(c)$ tidak ikut menentukan limit.', rumus: ['$\\lim_{x\\to c}f(x)=L\\iff\\lim_{x\\to c^{-}}f(x)=\\lim_{x\\to c^{+}}f(x)=L$', 'Nilai mutlak: $|x-c|=x-c$ bila $x>c$, $-(x-c)$ bila $x<c$', 'Loncatan $=\\lim_{x\\to c^{+}}f-\\lim_{x\\to c^{-}}f$'], salah: ['Memakai potongan rumus sisi yang salah', 'Mengira limit sama dengan $f(c)$', 'Mengabaikan tanda nilai mutlak di sisi kiri', 'Mengurangkan limit dalam urutan terbalik'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
