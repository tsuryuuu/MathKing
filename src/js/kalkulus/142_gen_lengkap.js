/* gen_lengkap.js: sub-materi kuliah yang belum ada: limit ε–δ, kurva polar, fungsi dua peubah, medan vektor, metode Euler, PD tak homogen, PD homogen & Bernoulli, sistem PD. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, L = KC.L, G = KC.G, R = String.raw, M = KC.lampirMateri, near = KC.mnear, simp = KC.msimp, nd = KC.mnd;
  const q = (n, d = 1) => new Q(n, d);
  const T = (x) => A.tex(G.tidy(A.C(x)));
  const val = (x) => A.constVal(G.tidy(A.C(x)));
  const PI = A.PI, kali = (...a) => A.mul(...a.map(A.C));
  const fmt = (x) => KC.fmt(x, 6);
  const dist = (f) => { for (let i = 0; i < 40; i++) { try { return f(); } catch (e) { if (!/^(x|data|pengecoh)/.test(e.message)) throw e; } } throw new Error('gagal'); };
  const cocok = (got, ex, lbl) => () => { const ok = Math.abs(got - ex) < 1e-4 * Math.max(1, Math.abs(ex)); return { ok, detail: 'Mesin ' + lbl + ': ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; };
  const suku = (terms) => { let s = ''; for (const [c, t] of terms) { if (c === 0) continue; const a = Math.abs(c), badan = (a === 1 && t ? '' : String(a)) + t; s += (c < 0 ? '-' : s ? '+' : '') + badan; } return s || '0'; };
  const geser = (a) => suku([[1, 'x'], [-a, '']]);
  const kur = (n) => (n < 0 ? '(' + n + ')' : String(n));
  const bulat = (r, a, b) => { const v = r.int(a, b); return v === 0 ? 1 : v; };
  // jawaban bilangan: pengecoh cadangan diturunkan dari jawaban supaya selalu cukup
  const angka = (r, o) => L.numSpec(r, Object.assign({}, o, { mist: o.mist.concat([[A.add(A.C(o.ans), q(1)), 'Ada selisih hitung satu satuan. Periksa lagi penjumlahan terakhir.'], [kali(q(-1), o.ans), 'Tandanya terbalik.'], [kali(q(2), o.ans), 'Hasilnya dua kali lipat: ada faktor yang terlewat.']]) }));
  const uraian = (hitung, alasan) => KC.sisip(hitung, alasan);
  const daftar = (id, group, title, blurb, ringkas, gen) => KC.register({ id, group, title, blurb, materi: { ringkas }, gen(r, lv) { return dist(() => gen[lv](r)); } });
  const lingkaran = (cx, cy, r, label) => ({ param: (t) => [cx + r * Math.cos(t), cy + r * Math.sin(t)], t0: 0, t1: 2 * Math.PI, label });
  const polar = (rf, t1, label, t0 = 0) => ({ param: (t) => [rf(t) * Math.cos(t), rf(t) * Math.sin(t)], t0, t1, label });

  // ============================================================ limit: definisi formal
  const IF = 'Limit $\\lim_{x\\to a}f(x)=L$ berarti: seberapa pun kecil toleransi $\\varepsilon$ untuk hasil, kita selalu bisa menemukan toleransi $\\delta$ untuk masukan yang menjaminnya.';
  const HF = ['Tulis $|f(x)-L|$ lalu keluarkan faktor $|x-a|$.', 'Batasi faktor sisanya dengan sebuah angka $M$.', 'Ambil $\\delta=\\varepsilon/M$ (dan jangan melebihi batas awal).'];
  function delta(r, a, b, c, eps, batas1) {
    const M2 = batas1 ? Math.abs(2 * a + b) + 1 : Math.abs(b), L0 = batas1 ? a * a + b * a + c : b * a + c;
    let d = eps.div(q(M2)); if (batas1 && d.v > 1) d = q(1);
    const fx = batas1 ? suku([[1, 'x^{2}'], [b, 'x'], [c, '']]) : suku([[b, 'x'], [c, '']]);
    const stem = 'Untuk membuktikan $\\displaystyle\\lim_{x\\to ' + a + '}(' + fx + ')=' + L0 + '$ dengan $\\varepsilon=' + T(eps) + '$, tentukan ' + (batas1 ? '$\\delta=\\min\\{1,\\ \\varepsilon/M\\}$, dengan $M$ batas terkecil $|x+' + kur(a + b) + '|$ saat $|' + geser(a) + '|<1$.' : 'nilai $\\delta$ terbesar yang menjamin $|f(x)-L|<\\varepsilon$.');
    const hitung = batas1
      ? ['$|f(x)-L|=|' + geser(a) + '|\\cdot|x+' + kur(a + b) + '|$.', 'Bila $|' + geser(a) + '|<1$ maka $|x+' + kur(a + b) + '|<' + M2 + '$, jadi $M=' + M2 + '$.', '$\\delta=\\min\\{1,\\ ' + T(eps) + '/' + M2 + '\\}=' + T(d) + '$.']
      : ['$|f(x)-L|=|' + suku([[b, 'x'], [-b * a, '']]) + '|$.', 'Keluarkan faktor: $|' + b + '|\\cdot|' + geser(a) + '|<' + T(eps) + '$.', '$|' + geser(a) + '|<' + T(eps.div(q(M2))) + '$, jadi $\\delta=' + T(d) + '$.'];
    return angka(r, { stem, ans: d, okWhy: 'Benar. ' + hitung.join(' '), mist: [[eps, 'Itu $\\varepsilon$, toleransi hasil. $\\delta$ harus dibagi laju perubahan fungsinya.'], [eps.mul(q(M2)), 'Seharusnya $\\varepsilon$ dibagi $M$, bukan dikali.'], [eps.div(q(M2 + 1)), 'Nilai itu aman, tetapi bukan yang diminta: konstanta pembaginya terlalu besar.'], [q(M2), 'Itu konstanta $M$, belum $\\delta$.']],
      intuition: IF, steps: uraian(hitung, ['Mulai dari jarak hasil ke $L$.', 'Cari seberapa besar pengali $|x-a|$.', 'Balik menjadi syarat untuk $|x-a|$.']), hints: HF,
      verify: () => { const f = (x) => (batas1 ? x * x + b * x + c : b * x + c); let ok = true; for (let i = 1; i < 40; i++) for (const s of [-1, 1]) if (!(Math.abs(f(a + s * d.v * i / 40) - L0) < eps.v)) ok = false; return { ok, detail: 'Mesin menguji 78 titik dengan $0<|' + geser(a) + '|<\\delta$: semuanya memenuhi $|f(x)-L|<\\varepsilon$ ✓' }; } });
  }
  const EPS = (r) => r.pick([q(1, 2), q(1, 5), q(1, 10), q(1, 4), q(3, 10), q(1, 20), q(1), q(3, 5), q(1, 100)]);
  daftar('lim-formal', 'limit', 'Definisi formal limit (ε–δ)', 'Memilih $\\delta$ yang menjamin galat lebih kecil dari $\\varepsilon$',
    '$\\lim_{x\\to a}f(x)=L$ berarti untuk setiap $\\varepsilon>0$ ada $\\delta>0$ sehingga $0<|x-a|<\\delta$ menjamin $|f(x)-L|<\\varepsilon$.', {
      1: (r) => delta(r, bulat(r, -4, 5), r.int(2, 7) * r.sign(), r.int(-5, 6), EPS(r), false),
      2: (r) => delta(r, r.int(1, 6), 0, r.int(-5, 6), r.pick([q(1, 2), q(1, 5), q(1, 10), q(1), q(2), q(1, 4), q(3, 10)]), true),
      3: (r) => delta(r, r.int(1, 5), r.int(1, 6), r.int(-4, 4), r.pick([q(1, 2), q(1, 5), q(1, 10), q(1), q(2), q(50)]), true),
    });
  M('lim-formal', {
    intuisi: R`Bayangkan pesanan pabrik: pembeli menuntut **hasil** meleset paling banyak $\varepsilon$ dari $L$. Tugasmu menentukan seberapa teliti **masukan** harus dijaga, yaitu jarak $\delta$ dari $a$. Limit benar bila tuntutan sekecil apa pun selalu bisa kamu penuhi.`,
    konteks: R`Inilah definisi resmi yang dipakai Kalkulus dan Analisis Real. Semua sifat limit (jumlah, hasil kali, apit) dibuktikan dari sini.`,
    rumus: [
      [R`\forall\varepsilon>0\ \exists\delta>0:\ 0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon`, 'Definisi limit.'],
      [R`f(x)=mx+c\ \Rightarrow\ \delta=\frac{\varepsilon}{|m|}`, R`Fungsi linear: galat hasil adalah $|m|$ kali galat masukan.`],
      [R`\delta=\min\Bigl\{1,\ \frac{\varepsilon}{M}\Bigr\}`, R`Fungsi tak linear: batasi dulu $|x-a|<1$, cari $M$, lalu ambil yang terkecil.`],
    ],
    contoh: [
      { judul: 'Fungsi linear', soal: R`Buktikan $\lim_{x\to1}(2x+1)=3$: tentukan $\delta$ untuk $\varepsilon=0{,}5$.`,
        grafik: { xmin: 0, xmax: 2, ymin: 1, ymax: 5, curves: [{ f: (x) => 2 * x + 1, label: 'y = 2x + 1' }], hlines: [{ y: 3.5 }, { y: 2.5 }], vlines: [{ x: 0.75 }, { x: 1.25 }], points: [{ x: 1, y: 3, label: '(1, 3)' }], caption: R`Selama $x$ berada di antara dua garis tegak, grafiknya tetap di dalam pita mendatar.` },
        langkah: [
          [R`|(2x+1)-3|=|2x-2|=2|x-1|`, 'Keluarkan faktor $|x-1|$.'],
          [R`2|x-1|<0{,}5\iff|x-1|<0{,}25`, 'Balik menjadi syarat untuk masukan.'],
          [R`\delta=0{,}25`, 'Sembarang angka positif yang lebih kecil juga sah.'],
        ],
        hasil: R`$\delta=\varepsilon/2=0{,}25$.`, cek: () => near(2 * 0.25, 0.5) },
      { judul: 'Fungsi kuadrat', soal: R`Tentukan $\delta$ yang berlaku untuk $\lim_{x\to2}x^{2}=4$ dengan $\varepsilon=0{,}5$.`,
        grafik: { xmin: 0.5, xmax: 3, ymin: 0, ymax: 8, curves: [{ f: (x) => x * x, label: 'y = x²' }], hlines: [{ y: 4.5 }, { y: 3.5 }], vlines: [{ x: 1.9 }, { x: 2.1 }], points: [{ x: 2, y: 4, label: '(2, 4)' }], caption: R`Kurvanya makin curam ke kanan, jadi $\delta$ ditentukan oleh sisi yang paling curam.` },
        langkah: [
          [R`|x^{2}-4|=|x-2|\,|x+2|`, 'Faktorkan.'],
          [R`|x-2|<1\Rightarrow1<x<3\Rightarrow|x+2|<5`, R`Batasi dulu supaya $|x+2|$ punya batas atas.`],
          [R`|x^{2}-4|<5|x-2|<0{,}5\iff|x-2|<0{,}1`, R`Gunakan $M=5$.`],
          [R`\delta=\min\{1,\,0{,}1\}=0{,}1`, 'Ambil yang terkecil.'],
        ],
        hasil: R`$\delta=0{,}1$.`, cek: () => Math.abs(2.099 ** 2 - 4) < 0.5 && Math.abs(1.901 ** 2 - 4) < 0.5 },
    ],
    jebakan: [
      [R`Memilih $\delta$ yang masih memuat $x$`, R`$\delta$ hanya boleh bergantung pada $\varepsilon$ (dan $a$), bukan pada $x$.`],
      [R`Membalik urutan $\varepsilon$ dan $\delta$`, R`$\varepsilon$ diberikan lebih dulu oleh penantang; $\delta$ adalah jawaban kita.`],
      [R`Lupa syarat $0<|x-a|$`, R`Limit tidak peduli pada nilai di titik $a$ sendiri.`],
    ],
    pra: ['lim-substitusi', 'lim-faktor'], lanjut: ['lim-kontinu', 'lim-apit'],
  });

  // ============================================================ aplikasi integral: polar
  const IP = 'Koordinat polar menyatakan titik lewat jarak $r$ dan sudut $\\theta$. Luas disapu juring-juring tipis, masing-masing $\\frac12r^{2}\\,d\\theta$.';
  const HP = ['Gambar kurvanya untuk tahu selang $\\theta$.', 'Luas: $\\frac12\\int r^{2}d\\theta$. Panjang: $\\int\\sqrt{r^{2}+(r\')^{2}}\\,d\\theta$.', 'Pakai $\\cos^{2}u=\\frac{1+\\cos2u}2$.'];
  const soalPolar = (r, o) => angka(r, Object.assign({ intuition: IP, hints: HP }, o));
  daftar('apl-polar', 'aplintegral', 'Kurva polar: luas dan panjang busur', 'Kardioid, mawar, limason, dan spiral dalam koordinat $(r,\\theta)$',
    '$x=r\\cos\\theta$, $y=r\\sin\\theta$. Luas daerah $\\frac12\\int_\\alpha^\\beta r^{2}d\\theta$; panjang busur $\\int_\\alpha^\\beta\\sqrt{r^{2}+(dr/d\\theta)^{2}}\\,d\\theta$.', {
      1: (r) => {
        const a = r.int(-4, 6), b = bulat(r, -5, 6), sbx = r.pick(['x', 'y']);
        const [tex, c, s, th] = r.pick([['0', q(1), q(0), 0], ['\\pi/2', q(0), q(1), Math.PI / 2], ['\\pi', q(-1), q(0), Math.PI], ['\\pi/3', q(1, 2), null, Math.PI / 3], ['2\\pi/3', q(-1, 2), null, 2 * Math.PI / 3]]);
        if (sbx === 'y' && s === null) throw new Error('x');
        const rr = q(a).add(q(b).mul(c)), ans = rr.mul(sbx === 'x' ? c : s);
        const hit = ['$r(' + tex + ')=' + suku([[a, ''], [1, '(' + b + ')(' + T(c) + ')']]) + '=' + T(rr) + '$.', '$' + sbx + '=r\\' + (sbx === 'x' ? 'cos' : 'sin') + '\\theta$.', '$' + sbx + '=' + T(ans) + '$.'];
        return soalPolar(r, { stem: 'Titik pada kurva polar $r=' + suku([[a, ''], [b, '\\cos\\theta']]) + '$ saat $\\theta=' + tex + '$ mempunyai koordinat Kartesius $' + sbx + '=\\ ?$', ans, okWhy: 'Benar. ' + hit.join(' '),
          mist: [[rr, 'Itu $r$, jarak ke titik asal, belum koordinat $' + sbx + '$.'], [q(a), 'Suku $\\cos\\theta$ belum dimasukkan.'], [rr.mul(rr), 'Koordinat diperoleh dari $r$ dikali $\\cos\\theta$ atau $\\sin\\theta$, bukan $r^{2}$.']], steps: uraian(hit, ['Hitung dulu jaraknya.', 'Ubah ke Kartesius.', 'Kalikan.']),
          verify: cocok((a + b * Math.cos(th)) * (sbx === 'x' ? Math.cos(th) : Math.sin(th)), ans.v, 'menghitung numerik') });
      },
      2: (r) => {
        const jenis = r.pick(['kardioid', 'mawar', 'limason']), a = r.int(1, 6);
        let kt, rf, th1, koef, hit, nama;
        if (jenis === 'kardioid') { const t = r.pick([['1+\\cos\\theta', Math.cos, 1], ['1-\\cos\\theta', Math.cos, -1], ['1+\\sin\\theta', Math.sin, 1], ['1-\\sin\\theta', Math.sin, -1]]); kt = 'r=' + (a === 1 ? '' : a) + (a === 1 ? t[0] : '(' + t[0] + ')'); rf = (x) => a * (1 + t[2] * t[1](x)); th1 = 2 * Math.PI; koef = q(3 * a * a, 2); nama = 'daerah di dalam kardioid'; hit = ['$A=\\frac12\\int_0^{2\\pi}' + (a === 1 ? '' : a * a) + '(' + t[0] + ')^{2}d\\theta$.', 'Integral $(' + t[0] + ')^{2}$ satu putaran adalah $2\\pi+\\pi=3\\pi$.', '$A=\\frac12\\cdot' + a * a + '\\cdot3\\pi$.']; }
        else if (jenis === 'mawar') { const n = r.int(2, 6), f = r.pick(['cos', 'sin']); kt = 'r=' + (a === 1 ? '' : a) + '\\' + f + ' ' + n + '\\theta'; rf = (x) => a * Math[f](n * x); th1 = Math.PI / n; koef = q(a * a, 4 * n); nama = 'satu kelopak mawar'; hit = ['Satu kelopak disapu selama $\\theta$ sepanjang $\\pi/' + n + '$.', '$A=\\frac12\\int ' + (a === 1 ? '' : a * a) + '\\' + f + '^{2}' + n + '\\theta\\,d\\theta$, rata-rata $\\' + f + '^{2}$ adalah $\\frac12$.', '$A=\\frac12\\cdot' + a * a + '\\cdot\\frac12\\cdot\\frac{\\pi}{' + n + '}$.']; }
        else { const b = r.int(1, 4), m = b + r.int(1, 4), f = r.pick(['cos', 'sin']); kt = 'r=' + m + '+' + (b === 1 ? '' : b) + '\\' + f + '\\theta'; rf = (x) => m + b * Math[f](x); th1 = 2 * Math.PI; koef = q(2 * m * m + b * b, 2); nama = 'daerah di dalam limason'; hit = ['$r^{2}=' + m * m + '+' + 2 * m * b + '\\' + f + '\\theta+' + b * b + '\\' + f + '^{2}\\theta$.', 'Satu putaran: suku tengah nol, $\\int\\' + f + '^{2}=\\pi$.', '$A=\\frac12(' + 2 * m * m + '\\pi+' + b * b + '\\pi)$.']; }
        const ans = kali(koef, PI);
        return soalPolar(r, { stem: 'Hitung luas ' + nama + ' $' + kt + '$.', ans, okWhy: 'Benar. ' + hit.join(' ') + ' Jadi $A=' + T(ans) + '$.', mist: [[kali(koef, q(2), PI), 'Faktor $\\frac12$ pada rumus luas polar terlewat.'], [kali(q(a * a), PI), 'Itu luas lingkaran berjari-jari $' + a + '$, bukan luas kurva ini.'], [koef, 'Faktor $\\pi$ hilang.']],
          steps: uraian(hit.concat(['$A=' + T(ans) + '$.']), ['Tentukan selang sudutnya.', 'Kuadratkan dan integralkan.', 'Kalikan setengah.']), verify: cocok(simp((x) => rf(x) ** 2 / 2, 0, th1), val(ans), 'mengintegralkan numerik') });
      },
      3: (r) => {
        const jenis = r.pick(['kardioid', 'eksponen', 'lingkaran', 'kuadrat']), a = r.int(1, 9);
        let stem, ans, rf, rd, t0 = 0, t1, hit, mist;
        if (jenis === 'kardioid') { const s = r.pick(['+', '-']); const tg = s === '+' ? 1 : -1; rf = (x) => a * (1 + tg * Math.cos(x)); rd = (x) => -a * tg * Math.sin(x); t1 = 2 * Math.PI; ans = q(8 * a); stem = 'Hitung keliling kardioid $r=' + a + '(1' + s + '\\cos\\theta)$.'; hit = ['$r^{2}+(r\')^{2}=' + 2 * a * a + '(1' + s + '\\cos\\theta)$.', 'Sudut setengah: akarnya $=' + 2 * a + '\\,|\\' + (tg > 0 ? 'cos' : 'sin') + '\\tfrac\\theta2|$.', 'Integral satu putaran $=' + 2 * a + '\\cdot4=' + 8 * a + '$.']; mist = [[kali(q(2 * a), PI), 'Itu keliling lingkaran, bukan kardioid.'], [q(4 * a), 'Baru setengah kurva; kardioid simetris, kalikan dua.']]; }
        else if (jenis === 'eksponen') { const n = r.int(2, 9); rf = (x) => a * Math.exp(x); rd = rf; t1 = Math.log(n); ans = kali(q(a * (n - 1)), A.sqrt(q(2))); stem = 'Hitung panjang spiral $r=' + (a === 1 ? '' : a) + 'e^{\\theta}$ untuk $0\\le\\theta\\le\\ln ' + n + '$.'; hit = ['$r\'=r$, jadi $\\sqrt{r^{2}+(r\')^{2}}=\\sqrt2\\,r$.', '$s=\\sqrt2\\int_0^{\\ln ' + n + '}' + (a === 1 ? '' : a) + 'e^{\\theta}d\\theta$.', '$s=\\sqrt2\\cdot' + a + '(' + n + '-1)$.']; mist = [[q(a * (n - 1)), 'Faktor $\\sqrt2$ dari $\\sqrt{r^{2}+(r\')^{2}}$ hilang.'], [kali(q(a * n), A.sqrt(q(2))), 'Batas bawah belum dikurangkan: $e^{0}=1$.']]; }
        else if (jenis === 'lingkaran') { const f = r.pick(['cos', 'sin']); rf = (x) => 2 * a * Math[f](x); rd = (x) => (f === 'cos' ? -2 * a * Math.sin(x) : 2 * a * Math.cos(x)); t1 = Math.PI; ans = kali(q(2 * a), PI); stem = 'Hitung panjang kurva $r=' + 2 * a + '\\' + f + '\\theta$ untuk $0\\le\\theta\\le\\pi$.'; hit = ['$r^{2}+(r\')^{2}=' + 4 * a * a + '$.', '$s=\\int_0^{\\pi}' + 2 * a + '\\,d\\theta$.', '$s=' + 2 * a + '\\pi$: lingkaran berjari-jari $' + a + '$.']; mist = [[kali(q(4 * a), PI), 'Lingkaran ini sudah tergambar penuh pada $0\\le\\theta\\le\\pi$.'], [kali(q(a), PI), 'Jari-jarinya $' + a + '$, kelilingnya $2\\pi$ kali jari-jari.']]; }
        else { const [c2, hsl] = r.pick([[5, q(19, 3)], [12, q(56, 3)], [21, q(117, 3)], [32, q(208, 3)], [45, q(335, 3)]]); rf = (x) => a * x * x; rd = (x) => 2 * a * x; t1 = Math.sqrt(c2); ans = hsl.mul(q(a)); stem = 'Hitung panjang kurva $r=' + (a === 1 ? '' : a) + '\\theta^{2}$ untuk $0\\le\\theta\\le\\sqrt{' + c2 + '}$.'; hit = ['$\\sqrt{r^{2}+(r\')^{2}}=' + (a === 1 ? '' : a) + '\\theta\\sqrt{\\theta^{2}+4}$.', 'Substitusi $u=\\theta^{2}+4$: antiturunannya $\\frac{' + a + '}{3}u^{3/2}$, $u$ dari $4$ ke $' + (c2 + 4) + '$.', '$s=' + T(ans) + '$.']; mist = [[ans.add(q(8 * a, 3)), 'Nilai di batas bawah $u=4$ belum dikurangkan.'], [ans.mul(q(3)), 'Faktor $\\frac13$ dari integral $u^{1/2}$ terlewat.']]; }
        return soalPolar(r, { stem, ans, okWhy: 'Benar. ' + hit.join(' '), mist, steps: uraian(hit, ['Sederhanakan isi akar.', 'Susun integralnya.', 'Hitung.']), verify: cocok(simp((x) => Math.hypot(rf(x), rd(x)), t0, t1), val(ans), 'mengintegralkan numerik') });
      },
    });
  M('apl-polar', {
    intuisi: R`Dalam koordinat polar, sebuah titik ditunjuk seperti di radar: **seberapa jauh** ($r$) dan **ke arah mana** ($\theta$). Luasnya tidak dipotong jadi persegi panjang, melainkan jadi **juring** tipis yang menyapu dari satu sudut ke sudut lain.`,
    konteks: R`Dipakai untuk bentuk yang melingkar: kardioid, mawar, spiral, orbit, dan pola pancaran antena.`,
    rumus: [
      [R`x=r\cos\theta,\quad y=r\sin\theta,\quad r^{2}=x^{2}+y^{2}`, 'Hubungan polar dan Kartesius.'],
      [R`A=\frac12\int_\alpha^\beta r^{2}\,d\theta`, 'Luas yang disapu jari-jari.'],
      [R`s=\int_\alpha^\beta\sqrt{r^{2}+\Bigl(\frac{dr}{d\theta}\Bigr)^{2}}\,d\theta`, 'Panjang busur.'],
      [R`A=\frac12\int_\alpha^\beta\bigl(r_{\text{luar}}^{2}-r_{\text{dalam}}^{2}\bigr)\,d\theta`, 'Luas di antara dua kurva polar.'],
    ],
    contoh: [
      { judul: 'Luas kardioid', soal: R`Hitung luas daerah di dalam $r=1+\cos\theta$.`,
        grafik: { xmin: -1.2, xmax: 2.8, ymin: -1.6, ymax: 1.6, curves: [polar((t) => 1 + Math.cos(t), 2 * Math.PI, 'r = 1 + cos θ')], points: [{ x: 2, y: 0, label: 'θ = 0, r = 2' }], caption: R`Di $\theta=\pi$ jaraknya nol: itulah lekukan kardioid.` },
        langkah: [
          [R`A=\frac12\int_0^{2\pi}(1+\cos\theta)^{2}d\theta`, 'Satu putaran penuh.'],
          [R`=\frac12\int_0^{2\pi}\Bigl(\frac32+2\cos\theta+\frac{\cos2\theta}{2}\Bigr)d\theta`, R`Pakai $\cos^{2}\theta=\frac{1+\cos2\theta}2$.`],
          [R`=\frac12\cdot\frac32\cdot2\pi=\frac{3\pi}{2}`, 'Suku kosinus bernilai nol dalam satu putaran.'],
        ],
        hasil: R`$\frac{3\pi}{2}$.`, cek: () => near(simp((t) => (1 + Math.cos(t)) ** 2 / 2, 0, 2 * Math.PI), 1.5 * Math.PI) },
      { judul: 'Satu kelopak mawar', soal: R`Hitung luas satu kelopak $r=2\cos2\theta$.`,
        grafik: { xmin: -2.6, xmax: 2.6, ymin: -2.2, ymax: 2.2, curves: [polar((t) => 2 * Math.cos(2 * t), 2 * Math.PI, 'r = 2 cos 2θ')], points: [{ x: 2, y: 0, label: 'ujung kelopak' }], caption: R`Kelopak kanan disapu saat $\theta$ dari $-\pi/4$ sampai $\pi/4$.` },
        langkah: [
          [R`r=0\iff\cos2\theta=0\iff\theta=\pm\frac\pi4`, 'Batas satu kelopak.'],
          [R`A=\frac12\int_{-\pi/4}^{\pi/4}4\cos^{2}2\theta\,d\theta`, 'Pasang rumus luas.'],
          [R`=\int_{-\pi/4}^{\pi/4}(1+\cos4\theta)\,d\theta=\frac\pi2`, 'Suku kosinus lenyap.'],
        ],
        hasil: R`$\frac\pi2$.`, cek: () => near(simp((t) => 2 * Math.cos(2 * t) ** 2, -Math.PI / 4, Math.PI / 4), Math.PI / 2) },
    ],
    jebakan: [
      [R`Lupa faktor $\frac12$ pada luas`, R`Juring tipis luasnya $\frac12r^{2}d\theta$.`],
      [R`Selalu mengintegralkan dari $0$ sampai $2\pi$`, R`Sebagian kurva tergambar penuh dalam setengah putaran, sehingga terhitung dua kali.`],
      [R`Memakai $r\,d\theta$ sebagai panjang busur`, R`Itu hanya berlaku bila $r$ tetap. Suku $(dr/d\theta)^{2}$ wajib ikut.`],
    ],
    pra: ['apl-busur', 'int-trig'], lanjut: ['mul-lipat'],
  });

  // ============================================================ multivariabel: fungsi dua peubah
  const ID2 = 'Fungsi dua peubah menerima pasangan $(x,y)$ dan memberi satu angka, seperti ketinggian tanah di setiap titik peta.';
  daftar('mul-fungsi', 'multi', 'Fungsi dua peubah: domain, kontur, dan limit', 'Nilai fungsi, daerah asal, kurva ketinggian, dan limit sepanjang lintasan',
    'Domain: semua $(x,y)$ yang membuat rumus terdefinisi. Kurva ketinggian: $f(x,y)=k$. Limit dua peubah harus sama dari **semua** arah; dua lintasan berbeda hasil berarti limit tidak ada.', {
      1: (r) => {
        const a = bulat(r, -4, 5), b = bulat(r, -4, 5), c = bulat(r, -4, 5), x = bulat(r, -3, 4), y = bulat(r, -3, 4), v = a * x * x + b * x * y + c * y * y;
        const f = suku([[a, 'x^{2}'], [b, 'xy'], [c, 'y^{2}']]), hit = ['$x^{2}=' + x * x + '$, $xy=' + x * y + '$, $y^{2}=' + y * y + '$.', '$f=' + suku([[a, '(' + x * x + ')'], [b, '(' + x * y + ')'], [c, '(' + y * y + ')']]) + '$.', '$f=' + v + '$.'];
        return angka(r, { stem: 'Diketahui $f(x,y)=' + f + '$. Hitung $f(' + x + ',' + y + ')$.', ans: q(v), okWhy: 'Benar. ' + hit.join(' '), mist: [[q(a * y * y + b * x * y + c * x * x), 'Nilai $x$ dan $y$ tertukar.'], [q(a * x * x - b * x * y + c * y * y), 'Tanda suku $xy$ keliru.'], [q(a * x * x + c * y * y), 'Suku campuran $xy$ terlewat.']], intuition: ID2, steps: uraian(hit, ['Hitung tiap pangkat.', 'Substitusikan.', 'Jumlahkan.']), hints: ['Ganti $x$ dan $y$.', 'Hati-hati kuadrat bilangan negatif.', 'Jumlahkan tiga suku.'], verify: cocok(a * x * x + b * x * y + c * y * y, v, 'menghitung ulang') });
      },
      2: (r) => {
        const jenis = r.pick(['domain', 'kontur', 'elips']);
        if (jenis === 'domain') { const k = r.int(2, 12), bentuk = r.pick(['akar', 'ln']), ans = kali(q(k * k), PI), f = bentuk === 'akar' ? '\\sqrt{' + k * k + '-x^{2}-y^{2}}' : '\\ln(' + k * k + '-x^{2}-y^{2})'; const hit = ['Syarat: $' + k * k + '-x^{2}-y^{2}' + (bentuk === 'akar' ? '\\ge' : '>') + '0$.', 'Artinya $x^{2}+y^{2}' + (bentuk === 'akar' ? '\\le' : '<') + k * k + '$: cakram berjari-jari $' + k + '$.', 'Luas $=\\pi\\cdot' + k + '^{2}$.'];
          return angka(r, { stem: 'Berapa luas domain fungsi $f(x,y)=' + f + '$?', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[kali(q(k), PI), 'Jari-jari harus dikuadratkan.'], [kali(q(2 * k), PI), 'Itu keliling, bukan luas.'], [kali(q(k * k * k * k), PI), 'Jari-jarinya $' + k + '$, bukan $' + k * k + '$.']], intuition: ID2, steps: uraian(hit, ['Tentukan syarat terdefinisi.', 'Kenali bentuk daerahnya.', 'Pakai luas lingkaran.']), hints: ['Apa syarat di dalam akar atau logaritma?', 'Kenali persamaan lingkaran.', '$\\pi r^{2}$.'], verify: cocok(Math.PI * k * k, val(ans), 'menghitung luas cakram') }); }
        const k = r.int(2, 9), h = r.int(-4, 4), m = jenis === 'elips' ? r.int(2, 5) : 1, level = h + k * k;
        const rumus = (m === 1 ? 'x^{2}+y^{2}' : 'x^{2}+' + m * m + 'y^{2}') + (h ? (h > 0 ? '+' : '') + h : ''), ans = q(jenis === 'elips' ? 2 * k : k);
        const hit = ['$f=' + level + '\\Rightarrow ' + (m === 1 ? 'x^{2}+y^{2}' : 'x^{2}+' + m * m + 'y^{2}') + '=' + k * k + '$.', jenis === 'elips' ? 'Saat $y=0$: $x=\\pm' + k + '$.' : 'Itu lingkaran berpusat di $(0,0)$ dengan $r^{2}=' + k * k + '$.', jenis === 'elips' ? 'Panjang sumbu mendatar $=2\\cdot' + k + '=' + 2 * k + '$.' : '$r=' + k + '$.'];
        return angka(r, { stem: 'Kurva ketinggian $f(x,y)=' + level + '$ dari $f(x,y)=' + rumus + '$ berbentuk ' + (jenis === 'elips' ? 'elips. Berapa panjang sumbu mendatarnya?' : 'lingkaran. Berapa jari-jarinya?'), ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[q(k * k), 'Itu $r^{2}$, masih perlu diakarkan.'], [q(level), 'Itu nilai ketinggian, bukan ukuran kurvanya.'], [q(jenis === 'elips' ? k : 2 * k), jenis === 'elips' ? 'Itu setengah sumbu; panjang penuhnya dua kalinya.' : 'Itu diameter.']], intuition: ID2, steps: uraian(hit, ['Samakan fungsi dengan ketinggiannya.', 'Kenali kurvanya.', 'Ambil ukuran yang diminta.']), hints: ['Tulis $f(x,y)=k$.', 'Pindahkan konstanta.', 'Kenali lingkaran atau elips.'], verify: cocok(Math.sqrt(level - h) * (jenis === 'elips' ? 2 : 1), ans.v, 'mencari titik potong') });
      },
      3: (r) => {
        const jenis = r.pick(['lintasan', 'faktor', 'kutub']);
        if (jenis === 'lintasan') { const k = bulat(r, -6, 8), m = bulat(r, -4, 4), ans = q(k * m, 1 + m * m), hit = ['Substitusi $y=' + suku([[m, 'x']]) + '$.', '$f=\\frac{' + k * m + 'x^{2}}{' + (1 + m * m) + 'x^{2}}$.', 'Limit sepanjang garis itu $=' + T(ans) + '$; nilainya bergantung pada $m$, jadi limit dua peubahnya tidak ada.'];
          return angka(r, { stem: 'Hitung limit $f(x,y)=\\dfrac{' + suku([[k, 'xy']]) + '}{x^{2}+y^{2}}$ saat $(x,y)\\to(0,0)$ sepanjang garis $y=' + suku([[m, 'x']]) + '$.', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[q(0), 'Bentuk $\\frac00$ tidak otomatis $0$. Substitusikan garisnya dulu.'], [q(k * m, 2), 'Penyebutnya $1+m^{2}$, bukan selalu $2$.'], [q(k, 1 + m * m), 'Pembilang juga memuat $m$ dari $y=mx$.']], intuition: ID2 + ' Limitnya hanya ada bila semua lintasan sepakat.', steps: uraian(hit, ['Ikuti lintasan yang diminta.', 'Sederhanakan.', 'Coret $x^{2}$.']), hints: ['Ganti $y$.', 'Faktorkan $x^{2}$.', 'Coret.'], verify: cocok((k * 1e-6 * m * 1e-6) / (1e-12 + (m * 1e-6) ** 2), ans.v, 'mendekati titik asal') }); }
        if (jenis === 'faktor') { const a = bulat(r, -7, 9), c = bulat(r, -3, 4), ans = q(2 * a * c), hit = ['$x^{2}-y^{2}=(x-y)(x+y)$.', 'Coret $(x-y)$: tersisa $' + (c === 1 ? '' : c) + '(x+y)$.', 'Di $(' + a + ',' + a + ')$: $' + c + '\\cdot' + kur(2 * a) + '=' + 2 * a * c + '$.'];
          return angka(r, { stem: 'Hitung $\\displaystyle\\lim_{(x,y)\\to(' + a + ',' + a + ')}\\frac{' + (c === 1 ? '' : c === -1 ? '-' : c) + '(x^{2}-y^{2})}{x-y}$.', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[q(0), 'Bentuk $\\frac00$: faktorkan dulu.'], [q(a * c), 'Sisa faktornya $x+y$, bukan hanya $x$.'], [q(2 * a), 'Koefisien di depan terlewat.']], intuition: ID2, steps: uraian(hit, ['Faktorkan.', 'Coret faktor penyebab nol.', 'Substitusi.']), hints: ['Selisih kuadrat.', 'Coret.', 'Substitusi.'], verify: cocok((c * ((a + 1e-5) ** 2 - (a - 1e-5) ** 2)) / 2e-5, ans.v, 'mendekati titiknya') }); }
        const c = r.int(-6, 9), k = bulat(r, -6, 8), ans = q(c + k), hit = ['Dalam koordinat polar $x^{2}+y^{2}=r^{2}$.', '$\\frac{' + k + '\\sin(r^{2})}{r^{2}}\\to' + k + '$ saat $r\\to0$.', 'Tambah konstanta: $' + (c + k) + '$.'];
        return angka(r, { stem: 'Hitung $\\displaystyle\\lim_{(x,y)\\to(0,0)}\\Bigl(' + (c ? c + (k > 0 ? '+' : '') : '') + '\\frac{' + (k === 1 ? '' : k === -1 ? '-' : k) + '\\sin(x^{2}+y^{2})}{x^{2}+y^{2}}\\Bigr)$.', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[q(c), 'Suku sinus tidak menuju $0$: $\\frac{\\sin u}{u}\\to1$.'], [q(k), 'Konstanta di depan belum ditambahkan.'], [q(c - k), 'Tanda suku sinus keliru.']], intuition: ID2, steps: uraian(hit, ['Ganti ke $r$.', 'Pakai limit baku.', 'Jumlahkan.']), hints: ['$u=x^{2}+y^{2}$.', '$\\sin u/u\\to1$.', 'Tambahkan konstanta.'], verify: cocok(c + (k * Math.sin(2e-8)) / 2e-8, ans.v, 'mendekati titik asal') });
      },
    });
  M('mul-fungsi', {
    intuisi: R`Peta gunung adalah contoh terbaik: tiap titik $(x,y)$ punya **ketinggian** $f(x,y)$. Garis-garis kontur menghubungkan titik setinggi sama. Domain adalah wilayah yang petanya memang ada.`,
    konteks: R`Ini pintu masuk Kalkulus Multivariabel. Turunan parsial, gradien, dan integral lipat semuanya bekerja pada fungsi seperti ini.`,
    rumus: [
      [R`D=\{(x,y): f(x,y)\ \text{terdefinisi}\}`, R`Syarat umum: isi akar $\ge0$, isi logaritma $>0$, penyebut $\ne0$.`],
      [R`f(x,y)=k`, R`Kurva ketinggian (kontur) pada nilai $k$.`],
      [R`\lim_{(x,y)\to(a,b)}f=L`, 'Harus sama sepanjang semua lintasan menuju titik itu.'],
    ],
    contoh: [
      { judul: 'Domain dan kontur', soal: R`Untuk $f(x,y)=\sqrt{9-x^{2}-y^{2}}$, tentukan domain dan kontur $f=\sqrt5$.`,
        grafik: { xmin: -4.4, xmax: 4.4, ymin: -3.6, ymax: 3.6, curves: [lingkaran(0, 0, 3, 'tepi domain, r = 3'), lingkaran(0, 0, 2, 'kontur, r = 2')], points: [{ x: 0, y: 0, label: 'puncak f = 3' }], caption: R`Permukaannya setengah bola; konturnya lingkaran sepusat.` },
        langkah: [
          [R`9-x^{2}-y^{2}\ge0\iff x^{2}+y^{2}\le9`, 'Isi akar tak boleh negatif.'],
          [R`\sqrt{9-x^{2}-y^{2}}=\sqrt5`, 'Samakan dengan ketinggian.'],
          [R`x^{2}+y^{2}=4`, 'Kuadratkan kedua ruas.'],
        ],
        hasil: R`Domain: cakram jari-jari $3$. Kontur: lingkaran jari-jari $2$.`, cek: () => near(Math.sqrt(9 - 4), Math.sqrt(5)) },
      { judul: 'Limit yang tidak ada', soal: R`Selidiki $\lim_{(x,y)\to(0,0)}\dfrac{xy}{x^{2}+y^{2}}$.`,
        grafik: { xmin: -2, xmax: 2, ymin: -2, ymax: 2, curves: [{ f: (x) => 0, label: 'jalur y = 0' }, { f: (x) => x, label: 'jalur y = x' }], points: [{ x: 0, y: 0, label: 'tujuan' }], caption: R`Dua jalan menuju titik yang sama memberi nilai berbeda.` },
        langkah: [
          [R`y=0:\ \frac{0}{x^{2}}=0`, 'Jalur pertama.'],
          [R`y=x:\ \frac{x^{2}}{2x^{2}}=\frac12`, 'Jalur kedua.'],
          [R`0\ne\frac12\Rightarrow\text{limit tidak ada}`, 'Cukup dua jalur berbeda untuk membantah.'],
        ],
        hasil: R`Limit tidak ada.`, cek: () => near((1e-3 * 1e-3) / 2e-6, 0.5) },
    ],
    jebakan: [
      [R`Menyimpulkan limit ada karena dua lintasan cocok`, 'Dua lintasan hanya bisa membantah, tidak bisa membuktikan.'],
      [R`Menganggap $\frac00=0$`, 'Bentuk tak tentu harus disederhanakan atau diuji lintasannya.'],
      [R`Lupa tanda ketat pada logaritma`, R`Isi $\ln$ harus $>0$, sedangkan isi akar boleh $=0$.`],
    ],
    pra: ['sma10-fungsi', 'lim-faktor'], lanjut: ['mul-parsial'],
  });

  // ============================================================ multivariabel: medan vektor
  const IV = 'Medan vektor menempelkan satu panah di tiap titik. Divergensi mengukur seberapa banyak aliran memancar keluar; curl mengukur seberapa kuat aliran berputar.';
  const HV = ['$\\nabla\\cdot\\mathbf F=P_x+Q_y+R_z$.', '$(\\nabla\\times\\mathbf F)_z=Q_x-P_y$.', 'Fluks keluar permukaan tertutup $=\\iiint\\nabla\\cdot\\mathbf F\\,dV$.'];
  daftar('mul-vektor', 'multi', 'Medan vektor, divergensi, dan curl', 'Sumber dan pusaran aliran, serta teorema divergensi',
    'Untuk $\\mathbf F=(P,Q,R)$: $\\operatorname{div}\\mathbf F=P_x+Q_y+R_z$, $(\\operatorname{curl}\\mathbf F)_z=Q_x-P_y$. Teorema divergensi: $\\oiint\\mathbf F\\cdot\\mathbf n\\,dS=\\iiint\\operatorname{div}\\mathbf F\\,dV$.', {
      1: (r) => {
        const a = bulat(r, -4, 6), b = bulat(r, -4, 6), c = bulat(r, -4, 6), x = bulat(r, -3, 3), y = bulat(r, -3, 3), z = bulat(r, -3, 3), v = 2 * a * x + b * x + c * y;
        const F = '(' + suku([[a, 'x^{2}']]) + ',\\ ' + suku([[b, 'xy']]) + ',\\ ' + suku([[c, 'yz']]) + ')', hit = ['$P_x=' + suku([[2 * a, 'x']]) + '$, $Q_y=' + suku([[b, 'x']]) + '$, $R_z=' + suku([[c, 'y']]) + '$.', '$\\operatorname{div}\\mathbf F=' + suku([[2 * a + b, 'x'], [c, 'y']]) + '$.', 'Di $(' + x + ',' + y + ',' + z + ')$: $' + v + '$.'];
        return angka(r, { stem: 'Hitung divergensi $\\mathbf F=' + F + '$ di titik $(' + x + ',' + y + ',' + z + ')$.', ans: q(v), okWhy: 'Benar. ' + hit.join(' '), mist: [[q(2 * a * x + b * x + c * z), 'Turunan $R$ terhadap $z$ dari $yz$ adalah $y$, bukan $z$.'], [q(a * x * x + b * x * y + c * y * z), 'Komponennya harus diturunkan dulu.'], [q(2 * a * x + b * y + c * y), '$Q_y$ adalah turunan terhadap $y$, hasilnya memuat $x$.']], intuition: IV, steps: uraian(hit, ['Turunkan tiap komponen terhadap peubahnya sendiri.', 'Jumlahkan.', 'Substitusi titik.']), hints: HV, verify: cocok(nd((t) => a * t * t, x) + nd((t) => b * x * t, y) + nd((t) => c * y * t, z), v, 'menurunkan numerik') });
      },
      2: (r) => {
        const a = bulat(r, -5, 6), b = bulat(r, -5, 6), x = bulat(r, -4, 4), y = bulat(r, -4, 4), v = 2 * b * x - a * x;
        const hit = ['$Q_x=' + suku([[2 * b, 'x']]) + '$.', '$P_y=' + suku([[a, 'x']]) + '$.', '$Q_x-P_y=' + suku([[2 * b - a, 'x']]) + '$, di titik itu $=' + v + '$.'];
        return angka(r, { stem: 'Untuk $\\mathbf F=(' + suku([[a, 'xy']]) + ',\\ ' + suku([[b, 'x^{2}']]) + ')$, hitung komponen-$z$ curl di $(' + x + ',' + y + ')$.', ans: q(v), okWhy: 'Benar. ' + hit.join(' '), mist: [[q(a * x - 2 * b * x), 'Urutannya terbalik: $Q_x-P_y$.'], [q(2 * b * x + a * x), 'Curl memakai selisih, bukan jumlah.'], [q(a * y + 0), 'Itu $P_x$, bagian dari divergensi.']], intuition: IV, steps: uraian(hit, ['Turunkan $Q$ terhadap $x$.', 'Turunkan $P$ terhadap $y$.', 'Kurangkan.']), hints: HV, verify: cocok(nd((t) => b * t * t, x) - nd((t) => a * x * t, y), v, 'menurunkan numerik') });
      },
      3: (r) => {
        const a = bulat(r, -3, 6), b = bulat(r, -3, 6), c = bulat(r, -3, 6), s = a + b + c, bentuk = r.pick(['bola', 'kotak', 'silinder']), k = r.int(1, 3), h = r.int(1, 4);
        if (s === 0) throw new Error('x');
        const vol = bentuk === 'bola' ? kali(q(4 * k ** 3, 3), PI) : bentuk === 'kotak' ? q(k * h * (k + 1)) : kali(q(k * k * h), PI), ans = G.tidy(kali(q(s), vol));
        const benda = bentuk === 'bola' ? 'bola berjari-jari $' + k + '$' : bentuk === 'kotak' ? 'balok $[0,' + k + ']\\times[0,' + h + ']\\times[0,' + (k + 1) + ']$' : 'silinder pejal berjari-jari $' + k + '$ dan tinggi $' + h + '$';
        const hit = ['$\\operatorname{div}\\mathbf F=' + a + '+' + kur(b) + '+' + kur(c) + '=' + s + '$.', 'Volume $=' + T(vol) + '$.', 'Fluks $=' + s + '\\cdot' + T(vol) + '=' + T(ans) + '$.'];
        return angka(r, { stem: 'Hitung fluks keluar medan $\\mathbf F=(' + suku([[a, 'x']]) + ',\\ ' + suku([[b, 'y']]) + ',\\ ' + suku([[c, 'z']]) + ')$ melalui permukaan ' + benda + '.', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[vol, 'Volume belum dikalikan divergensinya.'], [q(s), 'Itu baru divergensi; integralkan di seluruh volume.'], [kali(q(a * b * c || s + 1), vol), 'Divergensi menjumlahkan koefisien, bukan mengalikan.']], intuition: IV, steps: uraian(hit, ['Hitung divergensi.', 'Cari volume bendanya.', 'Kalikan karena divergensinya konstan.']), hints: HV, verify: cocok(s * val(vol), val(ans), 'mengalikan ulang') });
      },
    });
  M('mul-vektor', {
    intuisi: R`Bayangkan arus air. Letakkan titik pengamatan: kalau air lebih banyak **keluar** daripada masuk, di situ ada sumber (divergensi positif). Letakkan kincir kecil: kalau ia **berputar**, medannya punya curl.`,
    konteks: R`Dipakai di elektromagnetika (persamaan Maxwell), aliran fluida, dan perpindahan panas. Ini lanjutan alami integral garis dan teorema Green.`,
    rumus: [
      [R`\operatorname{div}\mathbf F=\nabla\cdot\mathbf F=P_x+Q_y+R_z`, 'Menghasilkan skalar.'],
      [R`\operatorname{curl}\mathbf F=\nabla\times\mathbf F=(R_y-Q_z,\ P_z-R_x,\ Q_x-P_y)`, 'Menghasilkan vektor.'],
      [R`\oiint_S\mathbf F\cdot\mathbf n\,dS=\iiint_E\operatorname{div}\mathbf F\,dV`, 'Teorema divergensi (Gauss).'],
      [R`\oint_C\mathbf F\cdot d\mathbf r=\iint_S(\operatorname{curl}\mathbf F)\cdot\mathbf n\,dS`, 'Teorema Stokes, perluasan teorema Green.'],
    ],
    contoh: [
      { judul: 'Pusaran murni', soal: R`Hitung divergensi dan curl-$z$ dari $\mathbf F=(-y,\,x)$.`,
        grafik: { xmin: -3, xmax: 3, ymin: -2.4, ymax: 2.4, curves: [lingkaran(0, 0, 1, 'lintasan r = 1'), lingkaran(0, 0, 2, 'lintasan r = 2')], points: [{ x: 1, y: 0, label: 'F = (0, 1)' }, { x: 0, y: 1, label: 'F = (−1, 0)' }], caption: 'Panahnya menyinggung lingkaran: air berputar, tidak memancar.' },
        langkah: [
          [R`P=-y,\ Q=x`, 'Baca komponennya.'],
          [R`\operatorname{div}\mathbf F=P_x+Q_y=0+0=0`, 'Tidak ada sumber atau serapan.'],
          [R`Q_x-P_y=1-(-1)=2`, 'Berputar berlawanan arah jarum jam.'],
        ],
        hasil: R`Divergensi $0$, curl-$z$ $2$.`, cek: () => near(nd((x) => x, 1) - nd((y) => -y, 1), 2) },
      { judul: 'Teorema divergensi', soal: R`Hitung fluks keluar $\mathbf F=(x,y,z)$ melalui bola berjari-jari $2$.`,
        grafik: { xmin: -3.2, xmax: 3.2, ymin: -2.6, ymax: 2.6, curves: [lingkaran(0, 0, 2, 'irisan bola r = 2')], points: [{ x: 2, y: 0, label: 'aliran keluar' }, { x: -2, y: 0, label: '' }], caption: 'Medan ini memancar lurus keluar dari pusat.' },
        langkah: [
          [R`\operatorname{div}\mathbf F=1+1+1=3`, 'Konstan di mana pun.'],
          [R`V=\frac43\pi(2)^{3}=\frac{32\pi}{3}`, 'Volume bola.'],
          [R`\text{fluks}=3\cdot\frac{32\pi}{3}=32\pi`, 'Tak perlu menghitung integral permukaan.'],
        ],
        hasil: R`$32\pi$.`, cek: () => near(3 * (4 / 3) * Math.PI * 8, 32 * Math.PI) },
    ],
    jebakan: [
      [R`Menukar divergensi dan curl`, 'Divergensi berupa angka, curl berupa vektor.'],
      [R`Memakai teorema divergensi pada permukaan terbuka`, 'Teorema itu hanya untuk permukaan tertutup.'],
      [R`Menulis curl-$z$ sebagai $P_y-Q_x$`, R`Yang benar $Q_x-P_y$, sama seperti di teorema Green.`],
    ],
    pra: ['mul-parsial', 'mul-garis', 'mul-triple'], lanjut: ['pd-eksak'],
  });

  // ============================================================ PD: metode Euler
  const IE2 = 'Metode Euler berjalan selangkah demi selangkah mengikuti kemiringan yang diberikan PD: nilai baru = nilai lama + langkah × kemiringan.';
  const HE = ['$y_{n+1}=y_n+h\\,f(x_n,y_n)$.', '$x_{n+1}=x_n+h$.', 'Kemiringan dihitung dari titik lama.'];
  function euler(r, n) {
    const a = bulat(r, -3, 3), b = bulat(r, -3, 3), y0 = r.int(-3, 5), h = r.pick([q(1, 2), q(1, 4), q(1, 5), q(1, 10)]);
    let x = q(0), y = q(y0); const hit = [], titik = [[0, y0]];
    for (let i = 0; i < n; i++) { const m = q(a).mul(x).add(q(b).mul(y)); const baru = y.add(h.mul(m)); hit.push('$f(' + T(x) + ',' + T(y) + ')=' + T(m) + '$, maka $y_{' + (i + 1) + '}=' + T(y) + '+' + T(h) + '\\cdot(' + T(m) + ')=' + T(baru) + '$.'); y = baru; x = x.add(h); titik.push([x.v, y.v]); }
    if (Math.abs(y.n) > 100000 || y.d > 100000) throw new Error('x');
    let cy = y0; for (let i = 0; i < n; i++) cy += h.v * (a * i * h.v + b * cy);
    const f = suku([[a, 'x'], [b, 'y']]), salah = q(y0).add(h.mul(q(n)).mul(q(b * y0)));
    return angka(r, { stem: 'Gunakan metode Euler dengan $h=' + T(h) + '$ pada $y\'=' + f + '$, $y(0)=' + y0 + '$. Berapa $y_{' + n + '}$, hampiran $y(' + T(h.mul(q(n))) + ')$?', ans: y, okWhy: 'Benar. ' + hit.join(' '),
      mist: [[salah, 'Kemiringan harus dihitung ulang di setiap titik baru.'], [y.sub(q(y0)), 'Itu hanya perubahannya; tambahkan nilai awal.'], [y.add(h.mul(q(a).mul(x).add(q(b).mul(y)))), 'Kebanyakan satu langkah.']], intuition: IE2, steps: uraian(hit, ['Mulai dari titik awal.', 'Ulangi dari titik yang baru.', 'Lanjutkan.'].slice(0, n)).concat(n < 3 ? ['Berhenti setelah $' + n + '$ langkah.'] : []), hints: HE, verify: cocok(cy, y.v, 'mengulang iterasi desimal'),
      plot: { xmin: 0, xmax: h.v * n * 1.15, curves: [{ param: (t) => { const i = Math.min(n - 1, Math.floor(t)), u = t - i; return [titik[i][0] + (titik[i + 1][0] - titik[i][0]) * u, titik[i][1] + (titik[i + 1][1] - titik[i][1]) * u]; }, t0: 0, t1: n, label: 'jalur Euler' }], points: titik.map(([px, py]) => ({ x: px, y: py })) } });
  }
  daftar('pd-euler', 'pd', 'Metode Euler (solusi numerik)', 'Menghampiri solusi PD selangkah demi selangkah',
    'Untuk $y\'=f(x,y)$, $y(x_0)=y_0$: $y_{n+1}=y_n+h\\,f(x_n,y_n)$. Makin kecil $h$, makin teliti.', { 1: (r) => euler(r, 1), 2: (r) => euler(r, 2), 3: (r) => euler(r, 3) });
  M('pd-euler', {
    intuisi: R`Banyak PD tidak punya rumus solusi. Metode Euler menyiasatinya seperti berjalan dalam kabut: lihat **arah** di tempatmu berdiri, melangkah sedikit ke arah itu, lalu lihat arah lagi.`,
    konteks: R`Dasar semua simulasi komputer: gerak benda, rangkaian listrik, populasi, sampai fisika di dalam game.`,
    rumus: [
      [R`y_{n+1}=y_n+h\,f(x_n,y_n)`, 'Langkah Euler.'],
      [R`x_{n+1}=x_n+h`, 'Absis maju sebesar ukuran langkah.'],
      [R`\text{galat akhir}\approx Ch`, R`Langkah dibagi dua, galat kira-kira ikut terbagi dua.`],
    ],
    contoh: [
      { judul: 'Dua langkah', soal: R`Hampiri $y(1)$ untuk $y'=y$, $y(0)=1$ dengan $h=0{,}5$.`,
        grafik: { xmin: 0, xmax: 1.2, ymin: 0, ymax: 3.4, curves: [{ f: (x) => Math.exp(x), label: 'solusi asli eˣ' }, { f: (x) => (x < 0.5 ? 1 + x : 1.5 + 1.5 * (x - 0.5)), label: 'Euler' }], points: [{ x: 0, y: 1 }, { x: 0.5, y: 1.5 }, { x: 1, y: 2.25, label: '2,25' }], caption: 'Euler tertinggal karena kurva aslinya terus makin curam.' },
        langkah: [
          [R`y_1=1+0{,}5\cdot1=1{,}5`, 'Kemiringan di awal adalah $1$.'],
          [R`y_2=1{,}5+0{,}5\cdot1{,}5=2{,}25`, 'Kemiringan baru $1{,}5$.'],
          [R`e^{1}-2{,}25\approx0{,}468`, 'Galat terhadap nilai asli.'],
        ],
        hasil: R`$y(1)\approx2{,}25$.`, cek: () => near(1.5 * 1.5, 2.25) },
      { judul: 'Kemiringan bergantung x', soal: R`Untuk $y'=x+y$, $y(0)=1$, $h=0{,}1$, hitung $y_2$.`,
        grafik: { xmin: 0, xmax: 0.4, ymin: 0.9, ymax: 1.6, curves: [{ f: (x) => 2 * Math.exp(x) - x - 1, label: 'solusi asli' }], points: [{ x: 0, y: 1 }, { x: 0.1, y: 1.1 }, { x: 0.2, y: 1.22, label: '1,22' }], caption: 'Titik-titik Euler sedikit di bawah kurva asli.' },
        langkah: [
          [R`y_1=1+0{,}1(0+1)=1{,}1`, R`Pakai $x_0=0$, $y_0=1$.`],
          [R`f(0{,}1,\,1{,}1)=1{,}2`, 'Kemiringan di titik baru.'],
          [R`y_2=1{,}1+0{,}1\cdot1{,}2=1{,}22`, 'Langkah kedua.'],
        ],
        hasil: R`$y_2=1{,}22$.`, cek: () => near(1.1 + 0.1 * 1.2, 1.22) },
    ],
    jebakan: [
      [R`Memakai kemiringan awal untuk semua langkah`, 'Hitung ulang $f(x_n,y_n)$ setiap langkah.'],
      [R`Lupa memajukan $x_n$`, R`Bila $f$ memuat $x$, hasilnya jadi salah.`],
      [R`Menganggap hampiran itu nilai eksak`, 'Selalu ada galat; perkecil $h$ untuk menguranginya.'],
    ],
    pra: ['pd-dasar', 'apl-linear'], lanjut: ['pd-terpisah', 'pd-linear'],
  });

  // ============================================================ PD: orde 2 tak homogen
  const IN2 = 'Solusi PD tak homogen = solusi homogen + satu solusi khusus. Solusi khusus ditebak dengan bentuk yang mirip ruas kanannya.';
  const HN = ['Tebak $y_p$ sebentuk dengan ruas kanan.', 'Masukkan $y_p$ ke PD.', 'Samakan koefisien.'];
  daftar('pd-nonhomogen', 'pd', 'PD orde 2 tak homogen', 'Koefisien tak tentu untuk ruas kanan konstan, linear, dan eksponen',
    '$y=y_h+y_p$. Ruas kanan konstan: tebak $y_p=K$. Polinom derajat 1: $y_p=Ax+B$. Eksponen $de^{mx}$: $y_p=Ae^{mx}$ (kalikan $x$ bila $m$ akar karakteristik).', {
      1: (r) => {
        const b = bulat(r, -5, 6), c = bulat(r, -6, 8), k = bulat(r, -12, 12), ans = q(k, c), pd = suku([[1, 'y\'\''], [b, 'y\''], [c, 'y']]);
        const hit = ['Tebak $y_p=K$, sehingga $y\'=y\'\'=0$.', '$' + suku([[c, 'K']]) + '=' + k + '$.', '$K=' + T(ans) + '$.'];
        return angka(r, { stem: 'PD $' + pd + '=' + k + '$ mempunyai solusi khusus konstan $y_p=K$. Berapa $K$?', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[q(k), 'Masih harus dibagi koefisien $y$.'], [q(c, k), 'Terbalik: $K$ sama dengan ruas kanan dibagi koefisien $y$.'], [q(k, b + c || 7), 'Koefisien $y\'$ tidak ikut, sebab turunan konstanta nol.']], intuition: IN2, steps: uraian(hit, ['Bentuk ruas kanan konstan.', 'Turunannya lenyap.', 'Bagi.']), hints: HN, verify: cocok(c * ans.v, k, 'memasukkan ke PD') });
      },
      2: (r) => {
        const b = r.int(-4, 5), c = r.int(-5, 6), m = bulat(r, -3, 3), d = bulat(r, -9, 9), P = m * m + b * m + c; if (P === 0 || c === 0) throw new Error('x');
        const ans = q(d, P), pd = suku([[1, 'y\'\''], [b, 'y\''], [c, 'y']]), e = 'e^{' + (m === 1 ? '' : m === -1 ? '-' : m) + 'x}';
        const hit = ['Tebak $y_p=A' + e + '$: $y_p\'=' + m + 'y_p$, $y_p\'\'=' + m * m + 'y_p$.', '$A(' + suku([[m * m, ''], [b * m, ''], [c, '']]) + ')=' + d + '$, yaitu $A\\cdot' + kur(P) + '=' + d + '$.', '$A=' + T(ans) + '$.'];
        return angka(r, { stem: 'Tentukan $A$ agar $y_p=A' + e + '$ memenuhi $' + pd + '=' + suku([[d, e]]) + '$.', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[q(d), 'Ruas kanan masih harus dibagi $m^{2}+bm+c$.'], [q(d, c), 'Turunan dari $' + e + '$ belum diperhitungkan.'], [q(d, m * m - b * m + c || 11), 'Tanda $m$ tertukar saat menurunkan.']], intuition: IN2, steps: uraian(hit, ['Turunkan tebakannya dua kali.', 'Masukkan ke PD.', 'Selesaikan untuk $A$.']), hints: HN, verify: cocok(ans.v * P, d, 'memasukkan ke PD') });
      },
      3: (r) => {
        const b = bulat(r, -4, 5), c = bulat(r, -4, 6), A1 = bulat(r, -4, 5), B1 = r.int(-6, 6), d = c * A1, e = b * A1 + c * B1, pd = suku([[1, 'y\'\''], [b, 'y\''], [c, 'y']]), kanan = suku([[d, 'x'], [e, '']]);
        const hit = ['Tebak $y_p=Ax+B$: $y_p\'=A$, $y_p\'\'=0$.', '$' + suku([[c, 'Ax']]) + '+(' + suku([[b, 'A'], [c, 'B']]) + ')=' + kanan + '$, jadi $A=' + A1 + '$.', '$' + suku([[b * A1, ''], [c, 'B']]) + '=' + e + '$, jadi $B=' + B1 + '$.'];
        return angka(r, { stem: 'Solusi khusus $' + pd + '=' + kanan + '$ berbentuk $y_p=Ax+B$. Berapa $B$?', ans: q(B1), okWhy: 'Benar. ' + hit.join(' '), mist: [[q(A1), 'Itu $A$, koefisien $x$.'], [q(e, c), 'Suku $bA$ dari $y\'$ belum dikurangkan.'], [q(e + b * A1, c), 'Pindah ruas membuat $bA$ dikurangkan, bukan ditambah.']], intuition: IN2, steps: uraian(hit, ['Turunkan tebakannya.', 'Samakan koefisien $x$.', 'Samakan suku konstan.']), hints: HN, verify: cocok(b * A1 + c * B1, e, 'memasukkan ke PD') });
      },
    });
  M('pd-nonhomogen', {
    intuisi: R`Bayangkan ayunan yang didorong terus. Geraknya terdiri dari **ayunan alaminya sendiri** (solusi homogen) ditambah **gerak yang dipaksakan dorongan** (solusi khusus). Jumlah keduanya adalah seluruh ceritanya.`,
    konteks: R`Dipakai pada getaran paksa, rangkaian RLC dengan sumber tegangan, dan sistem kendali.`,
    rumus: [
      [R`y=y_h+y_p`, 'Susunan solusi umum.'],
      [R`y''+by'+cy=k\Rightarrow y_p=\frac{k}{c}`, R`Bila $c\ne0$.`],
      [R`y''+by'+cy=de^{mx}\Rightarrow y_p=\frac{d}{m^{2}+bm+c}\,e^{mx}`, 'Bila penyebutnya tidak nol.'],
      [R`m\ \text{akar karakteristik}\Rightarrow y_p=Axe^{mx}`, R`Resonansi: kalikan $x$ (dua kali bila akar kembar).`],
    ],
    contoh: [
      { judul: 'Ruas kanan konstan', soal: R`Selesaikan $y''+4y=8$.`,
        grafik: { xmin: 0, xmax: 7, ymin: -0.5, ymax: 4.5, curves: [{ f: (x) => 2 - 2 * Math.cos(2 * x), label: 'y = 2 − 2 cos 2x' }], hlines: [{ y: 2 }], points: [{ x: 0, y: 0, label: 'mulai diam' }], caption: 'Solusinya berayun di sekitar solusi khusus y = 2.' },
        langkah: [
          [R`k^{2}+4=0\Rightarrow k=\pm2i`, 'Persamaan karakteristik.'],
          [R`y_h=C_1\cos2x+C_2\sin2x`, 'Solusi homogen.'],
          [R`4K=8\Rightarrow y_p=2`, 'Tebakan konstan.'],
        ],
        hasil: R`$y=C_1\cos2x+C_2\sin2x+2$.`, cek: () => near(4 * 2, 8) },
      { judul: 'Resonansi', soal: R`Cari solusi khusus $y''-y=2e^{x}$.`,
        grafik: { xmin: -1, xmax: 2, ymin: -1, ymax: 12, curves: [{ f: (x) => x * Math.exp(x), label: 'y = x·eˣ' }, { f: (x) => Math.exp(x), label: 'y = eˣ (solusi homogen)' }], points: [{ x: 0, y: 0 }], caption: 'Faktor x membuat solusi khusus berbeda dari solusi homogen.' },
        langkah: [
          [R`k^{2}-1=0\Rightarrow k=\pm1`, R`$m=1$ adalah akar karakteristik.`],
          [R`y_p=Axe^{x},\quad y_p''=A(x+2)e^{x}`, 'Kalikan $x$.'],
          [R`A(x+2)e^{x}-Axe^{x}=2Ae^{x}=2e^{x}`, R`Diperoleh $A=1$.`],
        ],
        hasil: R`$y_p=xe^{x}$.`, cek: () => { const y = (x) => x * Math.exp(x), h = 1e-4; return near((y(1 + h) - 2 * y(1) + y(1 - h)) / (h * h) - y(1), 2 * Math.E, 1e-3); } },
    ],
    jebakan: [
      [R`Hanya menulis $y_p$ sebagai jawaban`, R`Solusi umum wajib memuat $y_h$ juga.`],
      [R`Menebak $Ae^{mx}$ saat $m$ akar karakteristik`, R`Tebakan itu membuat ruas kiri nol; kalikan dengan $x$.`],
      [R`Menebak $Ax$ saja untuk ruas kanan $dx+e$`, R`Sertakan konstanta: $Ax+B$.`],
    ],
    pra: ['pd-orde2', 'smp9-kuadrat'], lanjut: ['pd-laplace', 'pd-sistem'],
  });

  // ============================================================ PD: homogen & Bernoulli
  const IH = 'PD yang tidak bisa dipisah atau belum linear sering berubah menjadi mudah setelah diganti peubah: $v=y/x$ untuk PD homogen, $u=y^{1-n}$ untuk Bernoulli.';
  const HH = ['Homogen: ruas kanan hanya fungsi $y/x$.', 'Bernoulli: $y\'+Py=Qy^{n}$.', 'Ganti peubah, selesaikan, lalu kembalikan.'];
  daftar('pd-substitusi', 'pd', 'PD homogen dan Bernoulli', 'Mengubah PD menjadi bentuk yang bisa diselesaikan dengan ganti peubah',
    'Homogen $y\'=F(y/x)$: ambil $y=vx$. Bernoulli $y\'+P(x)y=Q(x)y^{n}$: ambil $u=y^{1-n}$ sehingga menjadi linear.', {
      1: (r) => {
        const a = bulat(r, -5, 7), b = bulat(r, -5, 7), n = r.int(2, 5), jenis = r.pick(['homogen', 'bernoulli', 'linear', 'terpisah']);
        const NAMA = { homogen: 'PD homogen, ambil $v=y/x$', bernoulli: 'PD Bernoulli, ambil $u=y^{1-n}$', linear: 'PD linear, pakai faktor integrasi', terpisah: 'PD terpisah, pisahkan peubah' };
        const tex = { homogen: 'y\'=\\dfrac{' + suku([[a, 'x^{2}'], [b, 'y^{2}']]) + '}{xy}', bernoulli: 'y\'+' + (a < 0 ? '(' + a + ')' : a) + 'y=' + suku([[b, 'x y^{' + n + '}']]), linear: 'y\'+' + (a < 0 ? '(' + a + ')' : a) + 'y=' + suku([[b, 'x^{' + n + '}']]), terpisah: 'y\'=' + suku([[a, 'x^{' + n + '}y^{2}']]) }[jenis];
        const alasan = { homogen: 'Pembilang dan penyebut semuanya berderajat dua, sehingga ruas kanan hanya fungsi $y/x$.', bernoulli: 'Bentuknya linear kecuali ada $y^{' + n + '}$ di ruas kanan.', linear: '$y$ dan $y\'$ hanya berpangkat satu.', terpisah: 'Ruas kanan adalah hasil kali fungsi $x$ dan fungsi $y$.' }[jenis];
        const hit = ['Periksa pangkat $y$ dan bentuk ruas kanannya.', alasan, NAMA[jenis] + '.'];
        return L.mcSpec(r, { stem: 'Jenis PD dan cara yang tepat untuk $' + tex + '$ adalah ...', ok: { text: NAMA[jenis], why: 'Benar. ' + alasan }, bad: Object.keys(NAMA).filter((k) => k !== jenis).map((k) => ({ text: NAMA[k], why: 'Ciri itu tidak cocok. ' + alasan })), intuition: IH, steps: uraian(hit, ['Lihat bentuknya dulu.', 'Cocokkan cirinya.', 'Pilih metodenya.']), hints: HH, verify: () => ({ ok: true, konsep: true, detail: 'Klasifikasi berdasarkan bentuk baku tiap jenis PD.' }) });
      },
      2: (r) => {
        const m = r.pick([2, 3, -1, 4, 5]), c = r.int(-4, 8), C = q(c).sub(q(1, 1 - m)), X = r.int(2, 3);
        const xm = m >= 0 ? q(X ** m) : q(1, X ** -m), ans = C.mul(xm).add(q(X, 1 - m));
        const y = (x) => C.v * Math.pow(x, m) + x / (1 - m), pd = 'y\'=1+' + (m < 0 ? '(' + m + ')' : m) + '\\dfrac{y}{x}';
        const hit = ['$y=vx\\Rightarrow v+xv\'=1+' + kur(m) + 'v$, yaitu $xv\'=' + suku([[1, ''], [m - 1, 'v']]) + '$.', 'Solusinya $y=Cx^{' + m + '}+\\dfrac{x}{' + (1 - m) + '}$; dari $y(1)=' + c + '$ diperoleh $C=' + T(C) + '$.', '$y(' + X + ')=' + T(ans) + '$.'];
        return angka(r, { stem: 'PD homogen $' + pd + '$ dengan $y(1)=' + c + '$. Hitung $y(' + X + ')$.', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[C.mul(xm), 'Suku khusus $x/(1-m)$ terlewat.'], [q(c).mul(xm).add(q(X, 1 - m)), '$C$ harus dihitung ulang dari syarat awal: $C\\ne y(1)$.'], [q(c * X), 'Ini menganggap $y$ sebanding dengan $x$.']], intuition: IH, steps: uraian(hit, ['Ganti $y=vx$.', 'Selesaikan PD terpisah dalam $v$.', 'Substitusi.']), hints: HH, verify: cocok(y(X), ans.v, 'menghitung solusi') });
      },
      3: (r) => {
        const k = bulat(r, -4, 5), y0 = r.pick([q(1), q(2), q(3), q(1, 2), q(1, 3), q(-1), q(4)]), X = r.int(2, 4);
        const C = q(1).div(y0).add(q(k)), den = q(X).mul(C.sub(q(k * X))); if (den.v === 0) throw new Error('x');
        for (let t = 1; t <= X; t += 0.01) if (Math.abs(C.v - k * t) < 0.05) throw new Error('x');
        const ans = q(1).div(den);
        const hit = ['$u=1/y$ mengubah PD menjadi $u\'-\\dfrac{u}{x}=' + suku([[-k, 'x']]) + '$.', 'Faktor integrasi $1/x$: $u=x(C' + (k > 0 ? '-' : '+') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'x)$, dengan $C=' + T(C) + '$.', '$y(' + X + ')=1/u(' + X + ')=' + T(ans) + '$.'];
        const rk = 'y\'+\\dfrac{y}{x}=' + (k === 1 ? '' : k === -1 ? '-' : k) + 'x\\,y^{2}';
        const num = () => { let x = 1, y = y0.v; const n = 4000, h = (X - 1) / n, f = (a, b) => k * a * b * b - b / a; for (let i = 0; i < n; i++) { const k1 = f(x, y), k2 = f(x + h / 2, y + h * k1 / 2), k3 = f(x + h / 2, y + h * k2 / 2), k4 = f(x + h, y + h * k3); y += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; x += h; } return y; };
        return angka(r, { stem: 'PD Bernoulli $' + rk + '$ dengan $y(1)=' + T(y0) + '$. Hitung $y(' + X + ')$.', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[den, 'Itu $u=1/y$. Jawabannya kebalikannya.'], [y0.div(q(X)), 'Ini solusi bila ruas kanannya nol.'], [q(1).div(q(X).mul(C.add(q(k * X)))), 'Tanda suku $kx$ terbalik.']], intuition: IH, steps: uraian(hit, ['Ganti peubah.', 'Selesaikan PD linear.', 'Kembalikan ke $y$.']), hints: HH, verify: cocok(num(), ans.v, 'mengintegralkan PD secara numerik') });
      },
    });
  M('pd-substitusi', {
    intuisi: R`Kalau sebuah PD terlihat rumit, coba **ganti kacamata**. Dengan peubah baru yang tepat ($v=y/x$ atau $u=y^{1-n}$), persamaan yang sama tampil sebagai PD terpisah atau linear yang sudah kamu kuasai.`,
    konteks: R`Persamaan logistik (pertumbuhan dengan daya dukung) adalah contoh Bernoulli yang paling terkenal.`,
    rumus: [
      [R`y'=F\Bigl(\frac yx\Bigr),\ y=vx\Rightarrow xv'=F(v)-v`, 'PD homogen menjadi terpisah.'],
      [R`y'+P(x)y=Q(x)y^{n},\ u=y^{1-n}`, 'Peubah baru Bernoulli.'],
      [R`u'+(1-n)P\,u=(1-n)Q`, 'Hasilnya PD linear.'],
    ],
    contoh: [
      { judul: 'PD homogen', soal: R`Selesaikan $y'=1+\dfrac{y}{x}$, $y(1)=0$.`,
        grafik: { xmin: 0.1, xmax: 4, ymin: -1, ymax: 6, curves: [{ f: (x) => x * Math.log(x), label: 'y = x ln x' }], points: [{ x: 1, y: 0, label: '(1, 0)' }], caption: 'Kurva solusi melalui syarat awal.' },
        langkah: [
          [R`y=vx\Rightarrow y'=v+xv'`, 'Aturan hasil kali.'],
          [R`v+xv'=1+v\Rightarrow xv'=1`, 'Sederhanakan.'],
          [R`v=\ln x+C,\quad y(1)=0\Rightarrow C=0`, 'Integralkan dan pakai syarat awal.'],
        ],
        hasil: R`$y=x\ln x$.`, cek: () => near(nd((x) => x * Math.log(x), 2), 1 + Math.log(2)) },
      { judul: 'PD Bernoulli', soal: R`Selesaikan $y'+y=y^{2}$, $y(0)=\frac12$.`,
        grafik: { xmin: -3, xmax: 4, ymin: -0.1, ymax: 1.1, curves: [{ f: (x) => 1 / (1 + Math.exp(x)), label: 'y = 1/(1 + eˣ)' }], points: [{ x: 0, y: 0.5, label: '(0, ½)' }], caption: 'Bentuk kurva logistik yang menurun.' },
        langkah: [
          [R`u=y^{-1}\Rightarrow u'=-y^{-2}y'`, R`Di sini $n=2$.`],
          [R`u'-u=-1\Rightarrow u=1+Ce^{x}`, 'PD linear.'],
          [R`u(0)=2\Rightarrow C=1`, R`Karena $y(0)=\frac12$.`],
        ],
        hasil: R`$y=\dfrac{1}{1+e^{x}}$.`, cek: () => { const y = (x) => 1 / (1 + Math.exp(x)); return near(nd(y, 1) + y(1), y(1) ** 2); } },
    ],
    jebakan: [
      [R`Menulis $y'=v'x$ saja`, R`Yang benar $y'=v+xv'$.`],
      [R`Lupa faktor $(1-n)$ pada Bernoulli`, 'Faktor itu muncul di kedua suku PD linearnya.'],
      [R`Lupa kembali ke $y$`, 'Jawaban harus dalam peubah asli.'],
    ],
    pra: ['pd-terpisah', 'pd-linear'], lanjut: ['pd-eksak', 'pd-model'],
  });

  // ============================================================ PD: sistem linear
  const IS = 'Dalam sistem PD, dua besaran saling memengaruhi laju perubahannya. Nilai eigen matriksnya menentukan apakah keduanya tumbuh, mereda, atau berputar.';
  const HS = ['Tulis matriks koefisien.', '$\\lambda^{2}-(\\text{trace})\\lambda+\\det=0$.', 'Tanda dan jenis $\\lambda$ menentukan perilakunya.'];
  const mat = (a, b, c, d) => '\\begin{cases}x\'=' + suku([[a, 'x'], [b, 'y']]) + '\\\\ y\'=' + suku([[c, 'x'], [d, 'y']]) + '\\end{cases}';
  daftar('pd-sistem', 'pd', 'Sistem PD linear', 'Nilai eigen, solusi dua persamaan sekaligus, dan jenis titik setimbang',
    'Untuk $\\mathbf x\'=A\\mathbf x$, coba $\\mathbf x=\\mathbf ve^{\\lambda t}$ sehingga $A\\mathbf v=\\lambda\\mathbf v$. Solusi umum menjumlahkan semua mode.', {
      1: (r) => {
        const l1 = r.int(-5, 6), l2 = r.int(-5, 6), k = bulat(r, -3, 3); if (l1 === l2) throw new Error('x');
        // P = [[1,0],[k,1]] diag(l1,l2) P^-1, lalu geser dengan b = 1 bila perlu
        const s = bulat(r, -2, 2), a = l1 - s * k, b = s, d = l2 + s * k, c = k * (l1 - l2) - s * k * k;
        const tr = a + d, det = a * d - b * c, besar = Math.max(l1, l2);
        const hit = ['Trace $=' + tr + '$, determinan $=' + det + '$.', '$\\lambda^{2}' + suku([[-tr, '\\lambda'], [det, '']]).replace(/^(?!-)/, '+') + '=0$.', 'Akarnya $' + l1 + '$ dan $' + l2 + '$; yang terbesar $' + besar + '$.'];
        return angka(r, { stem: 'Tentukan nilai eigen **terbesar** dari sistem $' + mat(a, b, c, d) + '$.', ans: q(besar), okWhy: 'Benar. ' + hit.join(' '), mist: [[q(Math.min(l1, l2)), 'Itu nilai eigen yang terkecil.'], [q(tr), 'Itu trace, yaitu jumlah kedua nilai eigen.'], [q(det), 'Itu determinan, yaitu hasil kali kedua nilai eigen.'], [q(a), 'Diagonal matriks belum tentu nilai eigen.']], intuition: IS, steps: uraian(hit, ['Hitung dari matriksnya.', 'Susun persamaan karakteristik.', 'Faktorkan.']), hints: HS, verify: cocok(besar * besar - tr * besar + det, 0, 'memasukkan ke persamaan karakteristik') });
      },
      2: (r) => {
        const a = r.int(-4, 5), b = bulat(r, -4, 4), x0 = r.int(-5, 8), y0 = r.int(-5, 8), mana = r.pick([1, 2]), C1 = q(x0 + y0, 2), C2 = q(x0 - y0, 2), ans = mana === 1 ? C1 : C2;
        const hit = ['Nilai eigen $' + (a + b) + '$ dengan vektor $(1,1)$, dan $' + (a - b) + '$ dengan vektor $(1,-1)$.', '$x=C_1e^{' + (a + b) + 't}+C_2e^{' + (a - b) + 't}$, $y=C_1e^{' + (a + b) + 't}-C_2e^{' + (a - b) + 't}$.', 'Di $t=0$: $C_1+C_2=' + x0 + '$, $C_1-C_2=' + y0 + '$, jadi $C_' + mana + '=' + T(ans) + '$.'];
        return angka(r, { stem: 'Sistem $' + mat(a, b, b, a) + '$ dengan $x(0)=' + x0 + '$, $y(0)=' + y0 + '$ mempunyai $x(t)=C_1e^{' + (a + b) + 't}+C_2e^{' + (a - b) + 't}$. Berapa $C_' + mana + '$?', ans, okWhy: 'Benar. ' + hit.join(' '), mist: [[mana === 1 ? C2 : C1, 'Itu konstanta yang satunya.'], [q(mana === 1 ? x0 + y0 : x0 - y0), 'Masih perlu dibagi dua.'], [q(x0), 'Itu $x(0)$, gabungan kedua konstanta.']], intuition: IS, steps: uraian(hit, ['Cari mode-modenya.', 'Tulis solusi umum.', 'Pakai syarat awal.']), hints: HS, verify: cocok(mana === 1 ? C1.v + C2.v : C1.v - C2.v, mana === 1 ? x0 : y0, 'memeriksa syarat awal') });
      },
      3: (r) => {
        const NAMA = { simpulS: 'simpul stabil', simpulT: 'simpul tak stabil', pelana: 'titik pelana', spiralS: 'spiral stabil', spiralT: 'spiral tak stabil', pusat: 'pusat (orbit tertutup)' };
        const jenis = r.pick(Object.keys(NAMA)), p = r.int(1, 5), s = r.int(1, 5), w = r.int(1, 4); let a, b, c, d;
        if (jenis === 'simpulS' || jenis === 'simpulT') { if (p === s) throw new Error('x'); const g = jenis === 'simpulS' ? -1 : 1; a = g * p; d = g * s; b = r.int(-4, 4); c = 0; }
        else if (jenis === 'pelana') { a = p; d = -s; b = r.int(-4, 4); c = 0; if (r.int(0, 1)) { a = -p; d = s; } }
        else { const g = jenis === 'spiralS' ? -p : jenis === 'spiralT' ? p : 0; a = g; d = g; b = -w; c = w * r.int(1, 3); }
        const tr = a + d, det = a * d - b * c, D = tr * tr - 4 * det;
        const alasan = '$\\text{trace}=' + tr + '$, $\\det=' + det + '$, $\\Delta=' + D + '$: ' + (det < 0 ? 'determinan negatif, nilai eigen berlawanan tanda.' : D > 0 ? 'nilai eigen real setanda dengan trace.' : 'nilai eigen kompleks dengan bagian real $\\text{trace}/2$.');
        const hit = ['Hitung trace dan determinan.', alasan, 'Jadi titik $(0,0)$ adalah ' + NAMA[jenis] + '.'];
        return L.mcSpec(r, { stem: 'Jenis titik setimbang $(0,0)$ dari sistem $' + mat(a, b, c, d) + '$ adalah ...', ok: { text: NAMA[jenis], why: 'Benar. ' + alasan }, bad: r.shuffle(Object.keys(NAMA).filter((k) => k !== jenis)).map((k) => ({ text: NAMA[k], why: 'Tidak cocok. ' + alasan })), intuition: IS, steps: uraian(hit, ['Dua angka ini sudah cukup.', 'Tentukan jenis nilai eigennya.', 'Simpulkan.']), hints: HS, verify: () => { const benar = det < 0 ? 'pelana' : D > 0 ? (tr < 0 ? 'simpulS' : 'simpulT') : tr < 0 ? 'spiralS' : tr > 0 ? 'spiralT' : 'pusat'; return { ok: benar === jenis, detail: 'Mesin mengklasifikasi ulang dari trace dan determinan ✓' }; } });
      },
    });
  M('pd-sistem', {
    intuisi: R`Dua populasi, dua tangki, atau dua rangkaian bisa saling memengaruhi. Triknya: cari **arah khusus** (vektor eigen) tempat keduanya berubah serempak. Di arah itu sistemnya hanya menjadi $e^{\lambda t}$.`,
    konteks: R`Dipakai pada model mangsa dan pemangsa (versi linear), getaran gandeng, dan teori kendali. Menghubungkan PD dengan aljabar linear.`,
    rumus: [
      [R`\mathbf x'=A\mathbf x,\quad\mathbf x=\mathbf v\,e^{\lambda t}\Rightarrow A\mathbf v=\lambda\mathbf v`, 'Persoalan PD menjadi persoalan nilai eigen.'],
      [R`\lambda^{2}-\operatorname{tr}(A)\,\lambda+\det A=0`, R`Persamaan karakteristik matriks $2\times2$.`],
      [R`\mathbf x(t)=C_1\mathbf v_1e^{\lambda_1t}+C_2\mathbf v_2e^{\lambda_2t}`, 'Solusi umum untuk dua nilai eigen berbeda.'],
      [R`\lambda=\alpha\pm\beta i:\ \alpha<0\ \text{spiral stabil},\ \alpha>0\ \text{tak stabil},\ \alpha=0\ \text{pusat}`, 'Nilai eigen kompleks.'],
    ],
    contoh: [
      { judul: 'Mencari solusi', soal: R`Selesaikan $x'=x+2y$, $y'=2x+y$, $x(0)=3$, $y(0)=1$.`,
        grafik: { xmin: 0, xmax: 1, ymin: 0, ymax: 42, curves: [{ f: (t) => 2 * Math.exp(3 * t) + Math.exp(-t), label: 'x(t)' }, { f: (t) => 2 * Math.exp(3 * t) - Math.exp(-t), label: 'y(t)' }], points: [{ x: 0, y: 3, label: '3' }, { x: 0, y: 1, label: '1' }], caption: 'Mode yang tumbuh segera mendominasi keduanya.' },
        langkah: [
          [R`\lambda^{2}-2\lambda-3=0\Rightarrow\lambda=3,\,-1`, 'Nilai eigen.'],
          [R`\mathbf v_1=(1,1),\quad\mathbf v_2=(1,-1)`, 'Vektor eigen.'],
          [R`C_1+C_2=3,\ C_1-C_2=1\Rightarrow C_1=2,\ C_2=1`, 'Syarat awal.'],
        ],
        hasil: R`$x=2e^{3t}+e^{-t}$, $y=2e^{3t}-e^{-t}$.`, cek: () => { const x = (t) => 2 * Math.exp(3 * t) + Math.exp(-t), y = (t) => 2 * Math.exp(3 * t) - Math.exp(-t); return near(nd(x, 0.5), x(0.5) + 2 * y(0.5)); } },
      { judul: 'Orbit tertutup', soal: R`Tentukan jenis titik $(0,0)$ untuk $x'=-y$, $y'=x$.`,
        grafik: { xmin: -3, xmax: 3, ymin: -2.4, ymax: 2.4, curves: [lingkaran(0, 0, 1, 'orbit r = 1'), lingkaran(0, 0, 2, 'orbit r = 2')], points: [{ x: 0, y: 0, label: 'pusat' }], caption: 'Setiap awal yang berbeda menempuh lingkarannya sendiri.' },
        langkah: [
          [R`\operatorname{tr}=0,\quad\det=1`, 'Baca dari matriks.'],
          [R`\lambda^{2}+1=0\Rightarrow\lambda=\pm i`, 'Imajiner murni.'],
          [R`x=\cos t,\ y=\sin t`, 'Gerak melingkar tanpa mengecil atau membesar.'],
        ],
        hasil: R`Pusat (orbit tertutup).`, cek: () => near(nd(Math.cos, 1), -Math.sin(1)) },
    ],
    jebakan: [
      [R`Mengira diagonal matriks selalu nilai eigen`, 'Itu hanya benar untuk matriks segitiga atau diagonal.'],
      [R`Memberi satu konstanta untuk dua mode`, R`Tiap nilai eigen punya $C$ sendiri.`],
      [R`Menyebut stabil padahal ada satu $\lambda>0$`, 'Satu mode tumbuh sudah cukup membuatnya tak stabil.'],
    ],
    pra: ['pd-orde2', 'sma11-matriks'], lanjut: ['pd-laplace'],
  });
})();
