/* gen_aplturunan3.js */
/* gen_aplturunan3.js: apl-optimasi (masalah optimasi) */
(function () {
  const KC = globalThis.KC, A = KC.A, N = KC.num, G = KC.G, L = KC.L;
  const { mul, add, pow, neg, sub, div, sqrt } = A, PI = A.PI, T = KC.T;
  const q = L.q, fmt = (x, d = 6) => KC.fmt(x, d);
  const IN = 'Optimasi artinya mencari yang terbaik: terbesar atau terkecil. Caranya: (1) tulis besaran yang dioptimalkan, (2) pakai syarat soal untuk membuatnya bergantung pada satu peubah saja, (3) cari titik kritis dari turunan sama dengan nol, (4) pastikan itu memang maksimum/minimum, lalu (5) jawab pertanyaan yang diminta: kadang nilai optimumnya, kadang peubahnya.';
  const best = (fn, lo, hi, mx) => { let b = mx ? -Infinity : Infinity; for (let i = 0; i <= 20000; i++) { const y = fn(lo + (hi - lo) * i / 20000); b = mx ? Math.max(b, y) : Math.min(b, y); } return b; };
  const ver = (fn, lo, hi, mx, val, what) => () => { const b = best(fn, lo, hi, mx), ok = Math.abs(b - val) < 1e-4 * (1 + Math.abs(val)); return { ok, detail: 'Mesin memindai 20000 nilai peubah pada $[' + fmt(lo, 3) + ',' + fmt(hi, 3) + ']$: ' + what + ' $\\approx' + fmt(b, 6) + '$ dibandingkan ' + fmt(val, 6) + (ok ? ' ✓' : ' ✗') }; };

  const TO = {
    // L1: pagar / dua bilangan
    opt1(r) {
      const kind = r.pick(['pagar', 'sungai', 'bilangan']);
      if (kind === 'pagar') {
        const s = r.int(3, 12), K = 4 * s, askSide = r.chance(0.3);
        return L.numSpec(r, {
          stem: 'Seorang petani memiliki pagar sepanjang $' + K + '$ m untuk mengelilingi kebun berbentuk persegi panjang. Berapa ' + (askSide ? 'panjang salah satu sisi' : 'luas terbesar (dalam m$^{2}$)') + ' kebun itu?', ans: askSide ? s : s * s,
          okWhy: 'Benar. Luas terbesar tercapai bila kebun berbentuk persegi dengan sisi $' + s + '$ m, luasnya $' + s * s + '$ m$^{2}$.',
          mist: askSide ? [[s * s, 'Itu luas maksimum, bukan panjang sisinya.'], [K / 2, 'Itu setengah keliling ($p+l$), bukan sisi persegi.'], [K, 'Itu seluruh panjang pagar.'], [2 * s, 'Itu jumlah dua sisi, bukan satu sisi.']] : [[s, 'Itu panjang sisinya, bukan luasnya.'], [K, 'Itu keliling, bukan luas.'], [K * K / 8, 'Itu luas bila memakai rumus $\\frac{K^{2}}{8}$ (untuk kasus pagar tiga sisi), bukan empat sisi.'], [(K / 2 - 1) * 1, 'Itu luas persegi panjang $1\\times' + (K / 2 - 1) + '$ yang kurus, bukan yang terbesar.'], [s * s * 2, 'Itu dua kali luas terbesar; luas persegi panjang tidak mungkin melebihi $' + s * s + '$.']],
          intuition: IN + ' Untuk keliling tetap, bentuk yang paling "gemuk" (persegi) memberi luas terbesar.',
          steps: ['Misalkan sisi $x$ dan $y$. Keliling: $2x+2y=' + K + '$, jadi $y=' + K / 2 + '-x$.', 'Luas $A(x)=x(' + K / 2 + '-x)=' + K / 2 + 'x-x^{2}$.', '$A\'(x)=' + K / 2 + '-2x=0$ memberi $x=' + s + '$ (dan $A\'\'=-2<0$: maksimum), sehingga $y=' + s + '$.', askSide ? 'Sisi: $' + s + '$ m.' : 'Luas maksimum: $' + s + '\\cdot' + s + '=' + s * s + '$ m$^{2}$.'],
          hints: ['Tulis keliling dan luas sebagai rumus; keliling adalah syarat.', 'Ubah luas menjadi fungsi satu peubah.', 'Turunkan, samakan nol.'], verify: ver((x) => x * (K / 2 - x), 0, K / 2, true, s * s, 'luas maksimum'),
          plot: { xmin: 0, xmax: K / 2, curves: [{ f: (x) => x * (K / 2 - x), label: 'A(x)' }], points: [{ x: s, y: s * s }] },
        });
      }
      if (kind === 'sungai') {
        const P = 4 * r.int(2, 8), x = P / 4, A0 = x * (P - 2 * x);
        return L.numSpec(r, {
          stem: 'Seorang peternak memiliki pagar sepanjang $' + P + '$ m untuk membuat kandang persegi panjang di tepi sungai. Sisi yang berbatasan dengan sungai tidak perlu dipagari. Berapa luas terbesar kandang (m$^{2}$)?', ans: A0,
          okWhy: 'Benar. Dua sisi pendek $' + x + '$ m dan sisi sejajar sungai $' + (P - 2 * x) + '$ m memberi luas $' + A0 + '$ m$^{2}$.',
          mist: [[P * P / 16, 'Itu luas persegi dengan keliling $' + P + '$ (empat sisi dipagari). Di sini satu sisi tidak perlu pagar.'], [x, 'Itu panjang sisi pendek, bukan luas.'], [P - 2 * x, 'Itu panjang sisi sejajar sungai, bukan luas.'], [x * (P - x), 'Itu luas bila pagar hanya dipakai dua sisi dengan satu sisi pendek, tidak sesuai bentuk soal.']],
          intuition: IN + ' Perhatikan syarat soal: tidak semua sisi memakai pagar, jadi rumus keliling berubah.',
          steps: ['Misalkan dua sisi tegak lurus sungai panjangnya $x$ dan sisi sejajar sungai $y$. Pagar: $2x+y=' + P + '$, jadi $y=' + P + '-2x$.', 'Luas $A(x)=x(' + P + '-2x)=' + P + 'x-2x^{2}$.', '$A\'(x)=' + P + '-4x=0$ memberi $x=' + x + '$, $y=' + (P - 2 * x) + '$; $A\'\'=-4<0$ maksimum.', 'Luas maksimum $=' + x + '\\cdot' + (P - 2 * x) + '=' + A0 + '$ m$^{2}$.'],
          hints: ['Hanya tiga sisi yang dipagari.', 'Tulis $2x+y=P$ lalu eliminasi $y$.', 'Turunkan luas.'], verify: ver((t) => t * (P - 2 * t), 0, P / 2, true, A0, 'luas maksimum'),
          plot: { xmin: 0, xmax: P / 2, curves: [{ f: (t) => t * (P - 2 * t), label: 'A(x)' }], points: [{ x, y: A0 }] },
        });
      }
      const S = 2 * r.int(3, 12), h = S / 2, askProd = r.chance(0.7);
      return L.numSpec(r, {
        stem: askProd ? 'Dua bilangan real positif berjumlah $' + S + '$. Berapa hasil kali terbesar yang mungkin?' : 'Dua bilangan real positif berjumlah $' + S + '$ dengan hasil kali terbesar. Berapa salah satu bilangan itu?', ans: askProd ? h * h : h,
        okWhy: 'Benar. Hasil kali terbesar tercapai bila kedua bilangan sama, masing-masing $' + h + '$, hasil kalinya $' + h * h + '$.',
        mist: askProd ? [[h, 'Itu bilangannya, bukan hasil kalinya.'], [S, 'Itu jumlahnya, bukan hasil kali.'], [(h - 1) * (h + 1), 'Itu hasil kali $' + (h - 1) + '\\times' + (h + 1) + '$, yang lebih kecil dari yang terbesar.'], [S * S, 'Itu kuadrat jumlah, bukan hasil kali terbesar.']] : [[h * h, 'Itu hasil kali terbesar, bukan bilangannya.'], [S, 'Itu jumlah kedua bilangan.'], [h + 1, 'Itu bukan titik kritis; periksa $f\'(x)=0$.'], [2 * h * h, 'Itu dua kali hasil kali terbesar, bukan bilangannya.']],
        intuition: IN, steps: ['Bilangan $x$ dan $y=' + S + '-x$. Hasil kali $P(x)=x(' + S + '-x)=' + S + 'x-x^{2}$.', '$P\'(x)=' + S + '-2x=0$ memberi $x=' + h + '$, jadi $y=' + h + '$ ($P\'\'<0$: maksimum).', askProd ? 'Hasil kali terbesar $' + h * h + '$.' : 'Bilangannya $' + h + '$.'],
        hints: ['Nyatakan satu bilangan lewat bilangan lain.', 'Buat fungsi hasil kali.', 'Turunkan dan samakan nol.'], verify: ver((x) => x * (S - x), 0, S, true, h * h, 'hasil kali maksimum'), plot: { xmin: 0, xmax: S, curves: [{ f: (x) => x * (S - x), label: 'P(x)' }], points: [{ x: h, y: h * h }] },
      });
    },
    // L2: kotak tanpa tutup, kaleng silinder
    opt2(r) {
      if (r.chance(0.55)) {
        const a = 6 * r.int(2, 6), x = a / 6, V = 2 * a * a * a / 27, askV = r.chance(0.65), Vf = (t) => t * (a - 2 * t) * (a - 2 * t);
        const mist = askV ? [[x, 'Itu panjang potongan $x$, bukan volumenya.'], [Vf(a / 4), 'Kamu memakai $x=\\frac{a}{4}$ (bukan titik kritis). Volume yang benar di titik kritis $x=' + x + '$.'], [Vf(a / 3), 'Kamu memakai $x=\\frac{a}{3}$ (bukan titik kritis).'], [x * (a - x) * (a - x), 'Kamu memakai alas $(a-x)^{2}$. Potongan dilakukan di kedua ujung tiap sisi sehingga alas $(a-2x)^{2}$.'], [a * a * x, 'Itu luas alas dikali $x$ tanpa memotong sisi dengan benar: $x\\cdot a^{2}$, bukan $x(a-2x)^{2}$.']] : [[V, 'Itu volume maksimum, bukan panjang potongan.'], [a / 4, 'Itu bukan titik kritis; selesaikan $V\'(x)=0$.'], [a / 2, 'Itu akar kedua $V\'=0$: di sana volume nol (minimum), bukan maksimum.'], [a / 3, 'Itu bukan titik kritis; selesaikan $V\'(x)=0$.']];
        return L.numSpec(r, {
          stem: 'Selembar karton persegi bersisi $' + a + '$ cm dipotong persegi kecil bersisi $x$ di keempat sudutnya, lalu sisinya dilipat membentuk kotak tanpa tutup. Berapa ' + (askV ? 'volume terbesar kotak (cm$^{3}$)' : 'nilai $x$ agar volumenya terbesar (cm)') + '?', ans: askV ? V : x,
          okWhy: 'Benar. $V(x)=x(' + a + '-2x)^{2}$ maksimum di $x=' + x + '$ dengan $V=' + V + '$ cm$^{3}$.', mist,
          intuition: IN + ' Memotong terlalu kecil membuat kotak pendek; terlalu besar membuat alasnya sempit. Ada ukuran terbaik di antaranya.',
          steps: ['Kotak: alas $(' + a + '-2x)\\times(' + a + '-2x)$, tinggi $x$, jadi $V(x)=x(' + a + '-2x)^{2}$ dengan $0<x<' + a / 2 + '$.', '$V\'(x)=(' + a + '-2x)(' + a + '-6x)=0$ memberi $x=' + a / 2 + '$ (V=0, tidak dipakai) atau $x=' + x + '$.', '$V(' + x + ')=' + x + '\\cdot' + (a - 2 * x) + '^{2}=' + V + '$ (maksimum).', askV ? 'Volume terbesar $' + V + '$ cm$^{3}$.' : 'Nilai $x=' + x + '$ cm.'],
          hints: ['Tuliskan panjang, lebar, dan tinggi kotak dalam $x$.', 'Turunkan $V$ dan faktorkan.', 'Buang akar yang membuat volume nol.'], verify: ver(Vf, 0, a / 2, true, V, 'volume maksimum'), plot: { xmin: 0, xmax: a / 2, curves: [{ f: Vf, label: 'V(x)' }], points: [{ x, y: V }] },
        });
      }
      const r0 = r.int(1, 3), askR = r.chance(0.5), Vc = 2 * r0 * r0 * r0, Af = (rr) => 2 * Math.PI * rr * rr + 2 * Math.PI * Vc / rr;
      return L.numSpec(r, {
        stem: 'Sebuah kaleng tertutup berbentuk silinder harus memuat volume $' + Vc + '\\pi$ cm$^{3}$. Agar bahan (luas permukaan) paling sedikit, berapa ' + (askR ? 'jari-jari alasnya' : 'luas permukaan minimumnya (dalam cm$^{2}$)') + '?', ans: askR ? r0 : mul(6 * r0 * r0, PI),
        okWhy: 'Benar. Luas minimum terjadi saat $r=' + r0 + '$ dan $h=2r=' + 2 * r0 + '$, dengan luas $' + 6 * r0 * r0 + '\\pi$.',
        mist: askR ? [[2 * r0, 'Itu tinggi optimal $h=2r$, bukan jari-jari.'], [q(r0, 2), 'Itu setengah jari-jari yang benar; periksa $A\'(r)=4\\pi r-\\frac{2V}{r^{2}}=0$.'], [r0 + 1, 'Itu bukan titik kritis.'], [6 * r0 * r0, 'Itu koefisien luas minimum, bukan jari-jari.']] : [[r0, 'Itu jari-jari, bukan luas minimumnya.'], [mul(4 * r0 * r0, PI), 'Itu $4\\pi r^{2}$ (dua tutup + selimut salah), bukan $2\\pi r^{2}+2\\pi rh$.'], [mul(6 * r0 * r0 * r0, PI), 'Itu $6\\pi r^{3}$: pangkat salah (luas bersatuan cm$^{2}$).'], [mul(2 * r0 * r0, PI), 'Itu hanya luas dua tutup $2\\pi r^{2}$; selimut belum dihitung.']],
        intuition: IN + ' Kaleng yang terlalu tinggi-kurus atau terlalu pendek-lebar memakai bahan lebih banyak; ada perbandingan terbaik ($h=2r$).',
        steps: ['$V=\\pi r^{2}h=' + Vc + '\\pi$, jadi $h=\\frac{' + Vc + '}{r^{2}}$.', 'Luas $A(r)=2\\pi r^{2}+2\\pi rh=2\\pi r^{2}+\\frac{' + 2 * Vc + '\\pi}{r}$.', '$A\'(r)=4\\pi r-\\frac{' + 2 * Vc + '\\pi}{r^{2}}=0$ memberi $r^{3}=' + Vc / 2 + '$, yaitu $r=' + r0 + '$, $h=' + 2 * r0 + '$.', askR ? 'Jari-jari: $' + r0 + '$ cm.' : '$A(' + r0 + ')=' + 2 * r0 * r0 + '\\pi+' + 4 * r0 * r0 + '\\pi=' + 6 * r0 * r0 + '\\pi$.'],
        hints: ['Hubungkan $h$ dengan $r$ lewat volume.', 'Luas permukaan tertutup $=2\\pi r^{2}+2\\pi rh$.', 'Turunkan terhadap $r$.'], verify: ver(Af, 0.1, 6, false, 6 * Math.PI * r0 * r0, 'luas minimum'), plot: { xmin: 0.3, xmax: 6, ymin: 0, ymax: 12 * r0 * r0 * 3, curves: [{ f: Af, label: 'A(r)' }] },
      });
    },
    // L3: jarak titik ke parabola, persegi panjang dalam setengah lingkaran
    opt3(r) {
      if (r.chance(0.5)) {
        const m = r.pick([3, 5]), c = q(m * m + 1, 4), d = q(m, 2), df = (x) => Math.sqrt(x * x + Math.pow(x * x - c.v, 2));
        return L.numSpec(r, {
          stem: 'Berapa jarak terdekat titik $\\left(0,' + L.qt(c) + '\\right)$ ke parabola $y=x^{2}$?', ans: d,
          okWhy: 'Benar. Jarak terkecil terjadi di $x^{2}=' + L.qt(q(m * m - 1, 4)) + '$ dan besarnya $' + L.qt(d) + '$.',
          mist: [[d.mul(d), 'Itu kuadrat jarak $d^{2}$; akarnya belum diambil.'], [c, 'Itu jarak titik ke puncak parabola $(0,0)$, bukan jarak terdekat.'], [d.mul(2), 'Itu dua kali jarak terdekat.'], [c.sub(1), 'Itu jarak vertikal $c-1$ ke titik $(1,1)$, bukan jarak terdekat.'], [sqrt(q(m * m - 1, 4)), 'Itu absis titik terdekat ($x$), bukan jaraknya.']],
          intuition: IN + ' Untuk jarak, memangkatkan duakan jarak lebih mudah: meminimumkan $d^{2}$ memberi titik terdekat yang sama dengan meminimumkan $d$.',
          steps: ['Titik $(x,x^{2})$ pada parabola. $d^{2}=x^{2}+(x^{2}-' + L.qt(c) + ')^{2}=x^{4}+(1-' + L.qt(c.mul(2)) + ')x^{2}+' + L.qt(c.mul(c)) + '$.', 'Misalkan $u=x^{2}\\ge0$: $d^{2}=u^{2}+(1-' + L.qt(c.mul(2)) + ')u+' + L.qt(c.mul(c)) + '$, minimum di $u=' + L.qt(q(m * m - 1, 4)) + '$.', '$d^{2}_{\\min}=' + L.qt(d.mul(d)) + '$, sehingga $d=' + L.qt(d) + '$.'],
          hints: ['Jarak$^{2}$ antara $(0,c)$ dan $(x,x^{2})$.', 'Substitusi $u=x^{2}$ membuatnya kuadrat biasa.', 'Ingat mengambil akar di akhir.'], verify: ver(df, -4, 4, false, d.v, 'jarak minimum'), plot: { xmin: -3, xmax: 3, ymin: -1, ymax: c.v + 2, curves: [{ f: (x) => x * x, label: 'y=x^2' }], points: [{ x: 0, y: c.v, label: 'titik' }] },
        });
      }
      const R = r.int(2, 6), Af = (x) => 2 * x * Math.sqrt(R * R - x * x);
      return L.numSpec(r, {
        stem: 'Sebuah persegi panjang dibuat di dalam setengah lingkaran berjari-jari $' + R + '$ dengan satu sisinya pada diameter. Berapa luas terbesar persegi panjang itu?', ans: R * R,
        okWhy: 'Benar. Luas $A=2x\\sqrt{R^{2}-x^{2}}$ maksimum di $x=\\frac{R}{\\sqrt2}$ dengan nilai $R^{2}=' + R * R + '$.',
        mist: [[mul(q(R * R, 2), PI), 'Itu luas setengah lingkaran $\\frac{\\pi R^{2}}{2}$, bukan luas persegi panjang.'], [q(R * R, 2), 'Itu setengah dari luas terbesar: lupa lebar $2x$ (hanya memakai $x$).'], [2 * R * R, 'Itu dua kali lipat; persegi panjang tidak mungkin sebesar itu.'], [R, 'Itu jari-jari, bukan luas.'], [mul(R, sqrt(2)), 'Itu panjang sisi (diagonal), bukan luas.']],
        intuition: IN + ' Persegi panjang yang terlalu tipis atau terlalu tinggi punya luas kecil; yang terbaik ada di tengah. Gunakan titik sudut $(x,y)$ pada lingkaran $x^{2}+y^{2}=R^{2}$.',
        steps: ['Sudut atas $(x,y)$ dengan $y=\\sqrt{R^{2}-x^{2}}$; lebar $2x$, tinggi $y$.', '$A(x)=2x\\sqrt{R^{2}-x^{2}}$. Memaksimumkan $A^{2}=4x^{2}(R^{2}-x^{2})$: turunan $8xR^{2}-16x^{3}=0$ memberi $x^{2}=\\frac{R^{2}}{2}$.', 'Maka $y^{2}=\\frac{R^{2}}{2}$ dan $A=2xy=2\\cdot\\frac{R^{2}}{2}=R^{2}=' + R * R + '$.'],
        hints: ['Titik sudut pada lingkaran memenuhi $x^{2}+y^{2}=R^{2}$.', 'Luas $=$ lebar $\\times$ tinggi $=2xy$.', 'Memaksimumkan $A^{2}$ lebih mudah dari $A$.'], verify: ver(Af, 0, R, true, R * R, 'luas maksimum'), plot: { xmin: 0, xmax: R, curves: [{ f: Af, label: 'A(x)' }] },
      });
    },
  };

  KC.register({
    id: 'apl-optimasi', group: 'aplturunan', title: 'Masalah optimasi', blurb: 'Dari soal cerita ke fungsi satu peubah: luas terbesar, biaya terkecil, jarak terdekat.',
    materi: {
      ringkas: 'Optimasi mencari nilai terbesar atau terkecil dari suatu besaran dengan syarat tertentu. Ubah soal cerita menjadi fungsi satu peubah memakai syarat yang diberikan, cari titik kritis dari turunan nol, periksa jenisnya (uji turunan atau ujung daerah), lalu jawab sesuai pertanyaan.',
      rumus: ['Fungsi tujuan $f(x)$ dari syarat; titik kritis $f\'(x)=0$', 'Periksa dengan $f\'\'$ atau tanda $f\'$ dan ujung daerah', 'Silinder: $V=\\pi r^{2}h$, $A=2\\pi r^{2}+2\\pi rh$'],
      salah: ['Mengoptimalkan besaran yang salah (keliling vs luas)', 'Lupa memakai syarat soal sehingga masih dua peubah', 'Menjawab peubah ($x$) padahal diminta nilai optimum (atau sebaliknya)', 'Tidak memeriksa batas daerah dan akar yang membuat nilai nol'],
    },
    gen(r, level) { const pk = (n) => TO[n](r); return level === 1 ? pk('opt1') : level === 2 ? pk(r.pick(['opt2', 'opt2', 'opt1'])) : pk(r.pick(['opt3', 'opt3', 'opt2'])); },
  });
})();

;
