/* gen_aplintegral5.js */
/* gen_aplintegral5.js: apl-kerja */
(function () {
  const KC = globalThis.KC, Q = KC.Q, L = KC.L;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const simpson = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const vNum = (got, ex) => () => { const ok = KC.close(got, ex, 1e-6, 1e-7); return { ok, detail: 'Mesin mengintegralkan gaya secara numerik: ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const INT = 'Kerja adalah gaya dikali jarak. Bila gayanya tetap, cukup mengalikan. Bila gayanya berubah sepanjang lintasan, bagi lintasan menjadi irisan kecil $dx$: di tiap irisan gayanya hampir tetap, kerjanya $F(x)\\,dx$, lalu semuanya dijumlahkan menjadi integral $W=\\int_a^b F(x)\\,dx$. Satuan: gaya N dan jarak m memberi joule (J).';
  const H = ['Tulis gaya sebagai fungsi posisi $F(x)$.', 'Tentukan batas posisi awal dan akhir.', 'Hitung $W=\\int F(x)\\,dx$.'];
  const t1 = (r) => {
    const k = r.int(2, 9), d = r.int(1, 5), ans = q(k * d * d, 2);
    return L.numSpec(r, { stem: 'Sebuah pegas mengikuti hukum Hooke dengan konstanta $k=' + k + '$ N/m (gaya $F=kx$, $x$ pertambahan panjang dari panjang alami). Berapa kerja (dalam joule) untuk meregangkannya dari panjang alami hingga $' + d + '$ m?', ans,
      okWhy: 'Benar. $W=\\int_0^{' + d + '}' + k + 'x\\,dx=\\frac{' + k + '}{2}(' + d + ')^{2}=' + qt(ans) + '$ J.',
      mist: [[q(k * d), 'Itu gaya akhir $F=kd$, bukan kerja; gayanya berubah sepanjang peregangan.'], [q(k * d * d), 'Faktor $\\frac12$ dari integral $x$ terlupa.'], [q(k * d * d, 4), 'Faktor $\\frac12$ dipakai dua kali.'], [q(k * d ** 3, 3), 'Pangkat setelah integrasi salah: antiturunan $x$ adalah $\\frac{x^{2}}{2}$.'], [q(k, 2), 'Batas atas $' + d + '$ tidak disubstitusikan.']],
      intuition: INT + ' Gaya pegas mulai dari $0$ lalu membesar linear, jadi kerjanya sama dengan luas segitiga di bawah grafik $F$.', steps: KC.sisip(['$F(x)=' + k + 'x$.', '$W=\\int_0^{' + d + '}' + k + 'x\\,dx=\\left[\\frac{' + k + '}{2}x^{2}\\right]_0^{' + d + '}$.', '$W=' + qt(ans) + '$ J.'], ["Pegas mengikuti hukum Hooke: gaya sebanding dengan simpangan, $F=kx$.", "Kerja = gaya kali jarak. Kalau gayanya berubah, jarak dipotong kecil-kecil lalu dijumlahkan dengan integral.", "Masukkan batas lalu hitung."]), hints: H, verify: vNum(simpson((x) => k * x, 0, d), ans.v) });
  };
  const t2 = (r) => {
    const k = r.int(2, 8), p = r.int(1, 3), s = r.int(1, 3), e = p + s, ans = q(k * (e * e - p * p), 2);
    return L.numSpec(r, { stem: 'Sebuah pegas dengan konstanta $k=' + k + '$ N/m sudah teregang $' + p + '$ m dari panjang alaminya. Berapa kerja (joule) untuk meregangkannya lagi hingga $' + e + '$ m dari panjang alami?', ans,
      okWhy: 'Benar. $W=\\int_{' + p + '}^{' + e + '}' + k + 'x\\,dx=\\frac{' + k + '}{2}(' + e + '^{2}-' + p + '^{2})=' + qt(ans) + '$ J.',
      mist: [[q(k * s * s, 2), 'Kamu memakai $\\frac{k}{2}(\\Delta x)^{2}$; gayanya sudah besar di awal, jadi harus $\\frac{k}{2}(x_2^{2}-x_1^{2})$.'], [q(k * e * e, 2), 'Kerja dari panjang alami (mulai $0$), bukan dari $' + p + '$ m.'], [q(k * s), 'Itu $k\\cdot\\Delta x$, bukan integral gaya.'], [q(k * (e * e + p * p), 2), 'Kedua kuadrat dijumlahkan, padahal batas bawah dikurangkan.'], [q(k * e * s), 'Gaya akhir dikalikan jarak; gaya sebenarnya berubah di sepanjang selang.']],
      intuition: INT + ' Karena peregangan dimulai dari $' + p + '$ m, gaya awalnya sudah $' + k * p + '$ N, bukan nol.', steps: KC.sisip(['$F(x)=' + k + 'x$ dan batas $x$ dari $' + p + '$ ke $' + e + '$.', '$W=\\left[\\frac{' + k + '}{2}x^{2}\\right]_{' + p + '}^{' + e + '}$.', '$W=\\frac{' + k + '}{2}(' + e * e + '-' + p * p + ')=' + qt(ans) + '$ J.'], ["Kerja = gaya kali jarak. Kalau gayanya berubah, jarak dipotong kecil-kecil lalu dijumlahkan dengan integral.", "Batasnya dari simpangan awal ke simpangan akhir, bukan dari nol.", "Kurangkan nilai atas dengan nilai bawah."]), hints: H, verify: vNum(simpson((x) => k * x, p, e), ans.v) });
  };
  const t3 = (r) => {
    if (r.chance(0.5)) { const a = r.int(1, 4), p = r.int(0, 2), e = p + r.int(1, 3), ans = q(a * (e ** 3 - p ** 3), 3);
      return L.numSpec(r, { stem: 'Sebuah gaya bervariasi sepanjang lintasan lurus menurut $F(x)=' + (a === 1 ? '' : a) + 'x^{2}$ newton. Hitung kerja (joule) untuk memindahkan benda dari $x=' + p + '$ m ke $x=' + e + '$ m.', ans,
        okWhy: 'Benar. $W=\\int_{' + p + '}^{' + e + '}' + (a === 1 ? '' : a) + 'x^{2}dx=\\frac{' + a + '}{3}(' + e + '^{3}-' + p + '^{3})=' + qt(ans) + '$ J.',
        mist: [[q(a * (e * e - p * p), 2), 'Antiturunan $x^{2}$ adalah $\\frac{x^{3}}{3}$, bukan $\\frac{x^{2}}{2}$.'], [q(a * (e - p) * e * e), 'Gaya akhir dikalikan jarak; gayanya berubah sepanjang lintasan.'], [q(a * (e ** 3 - p ** 3)), 'Pembagi $3$ dari antiturunan terlupa.'], [q(a * ((e - p) ** 3), 3), 'Selang dikurangkan sebelum dipangkatkan; harus $e^{3}-p^{3}$.'], [q(a * e ** 3, 3).sub(q(a * p ** 2, 3)), 'Batas bawah dipangkatkan dua, bukan tiga.']].filter((m) => !(p === 0 && m[0] === 'x')),
        intuition: INT, steps: KC.sisip(['$F(x)=' + (a === 1 ? '' : a) + 'x^{2}$.', '$W=\\left[\\frac{' + a + '}{3}x^{3}\\right]_{' + p + '}^{' + e + '}$.', '$W=' + qt(ans) + '$ J.'], ["Kerja = gaya kali jarak. Kalau gayanya berubah, jarak dipotong kecil-kecil lalu dijumlahkan dengan integral.", "Integralkan dengan aturan pangkat.", "Masukkan batas lalu kurangkan."]), hints: H, verify: vNum(simpson((x) => a * x * x, p, e), ans.v) }); }
    const w = r.int(2, 9), l = r.int(2, 8), ans = q(w * l * l, 2);
    return L.numSpec(r, { stem: 'Sebuah tali homogen sepanjang $' + l + '$ m dengan berat $' + w + '$ N/m tergantung lurus ke bawah dari sebuah katrol. Berapa kerja (joule) untuk menarik seluruh tali ke atas sampai seluruhnya berada di katrol?', ans,
      okWhy: 'Benar. Bagian tali pada kedalaman $x$ (setebal $dx$) beratnya $' + w + '\\,dx$ dan harus naik sejauh $x$, jadi $W=\\int_0^{' + l + '}' + w + 'x\\,dx=\\frac{' + w + '}{2}(' + l + ')^{2}=' + qt(ans) + '$ J.',
      mist: [[q(w * l * l), 'Seluruh berat $' + w * l + '$ N dikali $' + l + '$ m; padahal tiap bagian hanya naik sejauh kedalamannya sendiri, rata-rata setengah panjang.'], [q(w * l), 'Itu berat total tali, bukan kerja.'], [q(w * l * l, 4), 'Faktor $\\frac12$ dipakai dua kali.'], [q(w * l ** 3, 3), 'Pangkat setelah integrasi salah.'], [q(w * l * l, 3), 'Antiturunan $x$ adalah $\\frac{x^{2}}{2}$, bukan $\\frac{x^{2}}{3}$.']],
      intuition: INT + ' Pada tali, bagian atas hanya naik sedikit sedangkan bagian bawah naik jauh: rata-rata tiap bagian naik setengah panjang tali.', steps: KC.sisip(['Irisan tali pada kedalaman $x$ setebal $dx$: berat $' + w + '\\,dx$, jarak angkat $x$.', '$W=\\int_0^{' + l + '}' + w + 'x\\,dx=\\left[\\frac{' + w + '}{2}x^{2}\\right]_0^{' + l + '}$.', '$W=' + qt(ans) + '$ J.'], ["Tiap potongan tali diangkat sejauh berbeda, jadi dihitung per potongan.", "Kerja = gaya kali jarak. Kalau gayanya berubah, jarak dipotong kecil-kecil lalu dijumlahkan dengan integral.", "Masukkan batas."]), hints: ['Irisan tali setebal $dx$ pada kedalaman $x$.', 'Berat irisan kali jarak angkatnya $x$.', 'Integralkan dari $0$ sampai panjang tali.'], verify: vNum(simpson((x) => w * x, 0, l), ans.v) });
  };
  KC.register({
    id: 'apl-kerja', group: 'aplintegral', title: 'Kerja oleh gaya berubah', blurb: 'Kerja $W=\\int_a^b F(x)\\,dx$: pegas dan tali',
    materi: { ringkas: 'Kerja adalah gaya dikali jarak. Bila gaya berubah sepanjang lintasan, bagi lintasan menjadi irisan $dx$ dan jumlahkan $F(x)\\,dx$, yaitu integral. Contoh klasik: pegas (hukum Hooke $F=kx$) dan menarik tali atau rantai yang berat.', rumus: ['$W=\\displaystyle\\int_a^b F(x)\\,dx$', 'Pegas: $W=\\displaystyle\\int_{x_1}^{x_2} kx\\,dx=\\tfrac{k}{2}(x_2^{2}-x_1^{2})$', 'Tali berat $w$ N/m, panjang $\\ell$: $W=\\displaystyle\\int_0^{\\ell} w x\\,dx=\\tfrac{w\\ell^{2}}{2}$'], salah: ['Memakai gaya akhir dikali jarak padahal gaya berubah', 'Menulis kerja pegas sebagai $\\frac{k}{2}(\\Delta x)^{2}$ padahal mulai bukan dari panjang alami', 'Lupa faktor $\\frac12$ dari antiturunan $x$', 'Menganggap semua bagian tali naik sejauh panjang penuh'] },
    gen(r, lv) { return lv === 1 ? t1(r) : lv === 2 ? t2(r) : t3(r); },
  });
})();

;
