/* gen_zvar7.js: ragam tahap dua untuk level topik yang soalnya masih di bawah 30 ragam (v51) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, L = KC.L, G = KC.G, T = KC.T, N = KC.num;
  const { add, mul, ln, PI, E } = A;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const val = (x) => A.constVal(G.tidy(A.C(x)));
  const tx = (z) => T(G.tidy(A.C(z)));
  const nil = (v) => (v.v !== undefined ? v.v : val(v));
  const par = (n) => (n < 0 ? '(' + n + ')' : String(n));
  const ko = (c, v) => (c === 1 ? v : c === -1 ? '-' + v : c + v); // koefisien di depan peubah
  const tmb = (n) => (n === 0 ? '' : (n < 0 ? '-' : '+') + Math.abs(n)); // konstanta bertanda

  // cadangan pengecoh bila terlalu banyak yang kembar dengan jawaban
  const CADANGAN = [[2, 'Faktor $2$ kelebihan.'], [0.5, 'Faktor $2$ terlupa.'], [-1, 'Tanda hasil terbalik.'], [3, 'Faktor $3$ kelebihan.'], [1.5, 'Faktor $\\frac32$ kelebihan.']];
  const soal = (r, o) => {
    const a = nil(o.ans), skala = (k) => mul(q(Math.round(k * 2), 2), o.ans);
    const mist = o.mist.concat(CADANGAN.map(([k, why]) => [skala(k), why])).filter((m) => { const v = nil(m[0]); return Math.abs(v - a) > 0.02 * Math.max(Math.abs(a), 0.5); });
    const hasil = L.numSpec(r, { stem: o.stem, ans: o.ans, okWhy: 'Benar. ' + o.alasan, mist, intuition: o.ide, steps: o.steps, hints: o.hints, verify: () => { const got = o.cek(), ex = nil(o.ans), ok = KC.close(got, ex, 1e-5, 1e-6); return { ok, detail: 'Mesin ' + o.cara + ': ' + fmt(got) + ' dibandingkan ' + fmt(ex) + (ok ? ' ✓' : ' ✗') }; } });
    // soal "f(x)=…, tentukan f'(a)": pasang grafik f dengan titik soalnya
    if (/^Jika \$f\(x\)=.*tentukan \$f'\(/.test(o.stem)) {
      terakhir = null; o.cek();
      if (terakhir) hasil.plot = G.grafikTurunan(terakhir.f, [terakhir.x - 1, terakhir.x + 1], terakhir.x);
    }
    return hasil;
  };
  const wrap = (id, baru) => {
    const t = KC.topicById[id]; if (!t) throw new Error('topik tak ada: ' + id);
    const asli = t.gen;
    t.gen = function (r, lv) {
      const e = baru[lv];
      if (e && e.length && r.chance(0.65)) return r.pick(e)(r);
      return asli.call(this, r, lv);
    };
  };
  const jumlah = (f, a, b) => { let s = 0; for (let n = a; n <= b; n++) s += f(n); return s; };
  const int = (f, a, b) => N.integrate(f, a, b);
  let terakhir = null; // fungsi dan titik yang terakhir diturunkan cek(), dipakai untuk grafik pembahasan
  const turun = (f, x) => { terakhir = { f, x }; return N.diff(f, x, 1e-4); };

  const pi = (z) => mul(z, PI);
  const bentuk = (r, o) => soal(r, Object.assign({ cara: 'menghitung secara numerik' }, o));

  // ------------------------------------------------------------ lim-akar
  const LA = 'Selisih akar yang bentuknya $\\infty-\\infty$ atau $\\frac00$ dipecah dengan mengalikan sekawannya.';
  const HLA = ['Substitusi langsung tidak memberi jawaban.', 'Kalikan dengan sekawan.', 'Sederhanakan, baru ambil limitnya.'];
  wrap('lim-akar', { 3: [
    (r) => { const b = r.int(1, 12), d = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((z) => z !== b)), c = r.int(1, 9), e = r.int(1, 9), ans = q(b - d, 2);
      const u = 'x^{2}+' + ko(b, 'x') + '+' + c, v = 'x^{2}+' + ko(d, 'x') + '+' + e;
      return bentuk(r, { stem: 'Hitung $\\displaystyle\\lim_{x\\to\\infty}\\left(\\sqrt{' + u + '}-\\sqrt{' + v + '}\\right)$.', ans,
        alasan: 'Setelah dikali sekawan, suku utamanya $\\frac{(' + b + '-' + d + ')x}{2x}=' + qt(ans) + '$.',
        mist: [[q(b - d), 'Penyebutnya $\\sqrt{\\cdots}+\\sqrt{\\cdots}\\approx 2x$, bukan $x$.'], [q(d - b, 2), 'Urutan pengurangannya terbalik.'], [q(c - e, 2), 'Yang menentukan koefisien $x$, bukan konstantanya.'], [q(b + d, 2), 'Koefisien $x$ harus dikurangkan.'], [q(0), '$\\infty-\\infty$ tidak otomatis $0$.']],
        ide: LA, steps: ['Kalikan dan bagi dengan $\\sqrt{' + u + '}+\\sqrt{' + v + '}$.', 'Pembilangnya menjadi $(' + (b - d) + ')x' + tmb(c - e) + '$.', 'Bagi dengan $x$: limitnya $' + qt(ans) + '$.'], hints: HLA, cara: 'mengevaluasi di x yang sangat besar',
        cek: () => { const x = 1e7; return Math.sqrt(x * x + b * x + c) - Math.sqrt(x * x + d * x + e); } }); },
    (r) => { const k = r.int(1, 9), c = r.int(1, 12), ans = q(c, k), u = k * k + '+' + ko(c, 'x'), v = k * k + '-' + ko(c, 'x');
      return bentuk(r, { stem: 'Hitung $\\displaystyle\\lim_{x\\to 0}\\frac{\\sqrt{' + u + '}-\\sqrt{' + v + '}}{x}$.', ans,
        alasan: 'Setelah dikali sekawan tersisa $\\frac{' + 2 * c + '}{\\sqrt{' + u + '}+\\sqrt{' + v + '}}\\to' + qt(ans) + '$.',
        mist: [[q(c, 2 * k), 'Pembilangnya $2\\cdot' + c + 'x$, bukan $' + c + 'x$.'], [q(2 * c, k), 'Penyebutnya $2\\cdot' + k + '$.'], [q(0), 'Bentuk $\\frac00$ belum tentu bernilai $0$.'], [q(c, k * k), 'Akar dari $' + k * k + '$ terlupa.'], [q(k, c), 'Pecahan terbalik.']],
        ide: LA, steps: ['Kalikan dengan sekawan pembilang.', 'Pembilang menjadi $' + 2 * c + 'x$; coret $x$.', 'Substitusi $x=0$: $\\frac{' + 2 * c + '}{' + 2 * k + '}=' + qt(ans) + '$.'], hints: HLA, cara: 'mengevaluasi di x yang sangat dekat 0',
        cek: () => { const x = 1e-4; return (Math.sqrt(k * k + c * x) - Math.sqrt(k * k - c * x)) / x; } }); },
  ] });

  // ------------------------------------------------------------ mul-lipat
  const POL = 'Daerah cakram paling mudah dikerjakan dengan koordinat polar: $dA=r\\,dr\\,d\\theta$.';
  const HPOL = ['Daerahnya cakram: pakai koordinat polar.', 'Jangan lupa faktor $r$ pada $dA$.', 'Integral terhadap $\\theta$ menyumbang $2\\pi$.'];
  wrap('mul-lipat', { 3: [
    (r) => { const c = r.int(1, 9), R = r.int(1, 4), m = r.int(1, 2), ans = pi(q(c * R ** (2 * m + 2), m + 1)), isi = ko(c, m === 1 ? '(x^{2}+y^{2})' : '(x^{2}+y^{2})^{2}');
      return bentuk(r, { stem: 'Hitung $\\displaystyle\\iint_D ' + isi + '\\,dA$ dengan $D$ cakram $x^{2}+y^{2}\\le ' + R * R + '$.', ans,
        alasan: 'Dalam polar: $' + c + '\\cdot 2\\pi\\int_0^{' + R + '}r^{' + (2 * m + 1) + '}\\,dr=' + tx(ans) + '$.',
        mist: [[pi(q(2 * c * R ** (2 * m + 1), 2 * m + 1)), 'Faktor $r$ pada $dA$ terlupa.'], [pi(q(c * R ** (2 * m + 2), 2 * m + 2)), 'Faktor $2\\pi$ dari $\\theta$ tinggal $\\pi$.'], [pi(q(c * R ** (2 * m + 2))), 'Hasil integral $r$ belum dibagi pangkatnya.'], [q(c * R ** (2 * m + 2), m + 1), 'Faktor $\\pi$ terlupa.'], [pi(q(c * R ** (2 * m) * R * R)), 'Integran dianggap konstan di tepi cakram.']],
        ide: POL, steps: ['Ganti $x^{2}+y^{2}=r^{2}$ dan $dA=r\\,dr\\,d\\theta$.', 'Integral dalam: $\\int_0^{' + R + '}' + ko(c, 'r^{' + (2 * m + 1) + '}') + '\\,dr$.', 'Kalikan $2\\pi$: $' + tx(ans) + '$.'], hints: HPOL, cara: 'mengintegralkan dalam koordinat polar',
        cek: () => 2 * Math.PI * int((t) => c * t ** (2 * m + 1), 0, R) }); },
    (r) => { const c = r.int(1, 12), a = r.int(1, 2), ans = mul(q(c, 2), add(mul(q(1), a === 1 ? E : A.exp(q(a * a))), q(-1))), f = ko(c, 'e^{y^{2}}');
      return bentuk(r, { stem: 'Hitung $\\displaystyle\\int_0^{' + a + '}\\!\\!\\int_x^{' + a + '}' + f + '\\,dy\\,dx$.', ans,
        alasan: 'Urutan ditukar: $\\int_0^{' + a + '}\\int_0^{y}' + f + '\\,dx\\,dy=\\int_0^{' + a + '}y\\cdot ' + f + '\\,dy$.',
        mist: [[mul(q(c), add(a === 1 ? E : A.exp(q(a * a)), q(-1))), 'Faktor $\\frac12$ dari substitusi terlupa.'], [mul(q(c, 2), a === 1 ? E : A.exp(q(a * a))), 'Batas bawah $e^{0}=1$ terlupa.'], [mul(q(c, 2), add(a === 1 ? E : A.exp(q(a)), q(-1))), 'Pangkatnya $a^{2}$, bukan $a$.'], [mul(q(c * a), a === 1 ? E : A.exp(q(a * a))), 'Integran dianggap konstan.']],
        ide: '$e^{y^{2}}$ tidak punya antiturunan sederhana terhadap $y$, jadi urutan integrasinya ditukar.', steps: ['Daerah: $0\\le x\\le y\\le ' + a + '$.', 'Integral dalam terhadap $x$ memberi $y\\cdot ' + f + '$.', 'Substitusi $u=y^{2}$: hasilnya $' + tx(ans) + '$.'], hints: ['Gambar daerah integrasinya.', 'Tukar urutan menjadi $dx\\,dy$.', 'Pakai substitusi $u=y^{2}$.'], cara: 'mengintegralkan berlapis',
        cek: () => int((x) => int((y) => c * Math.exp(y * y), x, a), 0, a) }); },
  ] });

  // ------------------------------------------------------------ int-parsial
  const IP = 'Integral parsial: $\\int u\\,dv=uv-\\int v\\,du$. Pilih $u$ yang makin sederhana saat diturunkan.';
  const HIP = ['Pilih $u$ = faktor polinomnya.', 'Sisanya menjadi $dv$.', 'Hitung $uv$ di batasnya, lalu kurangi $\\int v\\,du$.'];
  wrap('int-parsial', { 1: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9), ans = add(mul(q(b), E), q(a - b)), P = ko(a, 'x') + '+' + b;
      return bentuk(r, { stem: 'Hitung $\\displaystyle\\int_0^{1}(' + P + ')e^{x}\\,dx$.', ans,
        alasan: '$\\left[(' + P + ')e^{x}\\right]_0^{1}-' + a + '\\int_0^{1}e^{x}\\,dx=' + tx(ans) + '$.',
        mist: [[add(mul(q(a + b), E), q(-b)), 'Suku $\\int v\\,du$ belum dikurangkan.'], [add(mul(q(b), E), q(a)), 'Batas bawah $uv$ terlupa.'], [add(mul(q(a + b), E), q(a - b)), 'Tanda $\\int v\\,du$ terbalik.'], [mul(q(a + b), E), 'Itu hanya nilai $uv$ di batas atas.'], [mul(q(b), E), 'Batas bawah diabaikan.']],
        ide: IP, steps: ['Pilih $u=' + P + '$ dan $dv=e^{x}dx$.', '$uv\\big|_0^1=' + (a + b) + 'e-' + b + '$ dan $\\int_0^1 v\\,du=' + a + '(e-1)$.', 'Kurangkan: $' + tx(ans) + '$.'], hints: HIP, cara: 'mengintegralkan secara numerik',
        cek: () => int((x) => (a * x + b) * Math.exp(x), 0, 1) }); },
    (r) => { const a = r.int(1, 9), b = r.int(1, 9), ans = add(pi(q(a, 2)), q(b - a)), P = ko(a, 'x') + '+' + b;
      return bentuk(r, { stem: 'Hitung $\\displaystyle\\int_0^{\\pi/2}(' + P + ')\\cos x\\,dx$.', ans,
        alasan: '$\\left[(' + P + ')\\sin x\\right]_0^{\\pi/2}-' + a + '\\int_0^{\\pi/2}\\sin x\\,dx=' + tx(ans) + '$.',
        mist: [[add(pi(q(a, 2)), q(a + b)), 'Tanda $\\int v\\,du$ terbalik.'], [add(pi(q(a, 2)), q(b)), 'Suku $\\int v\\,du$ terlupa.'], [add(pi(q(a)), q(b - a)), 'Batas atasnya $\\pi/2$, bukan $\\pi$.'], [q(b - a), 'Suku $uv$ di batas atas hilang.'], [add(pi(q(a, 2)), q(-a)), 'Konstanta $' + b + '$ terlupa.']],
        ide: IP, steps: ['Pilih $u=' + P + '$ dan $dv=\\cos x\\,dx$.', '$uv\\big|=' + a + '\\cdot\\frac{\\pi}{2}+' + b + '$ dan $\\int v\\,du=' + a + '$.', 'Kurangkan: $' + tx(ans) + '$.'], hints: HIP, cara: 'mengintegralkan secara numerik',
        cek: () => int((x) => (a * x + b) * Math.cos(x), 0, Math.PI / 2) }); },
  ] });

  // ------------------------------------------------------------ int-numerik
  const NUM = 'Aturan trapesium menjumlah luas trapesium; titik tengah menjumlah persegi panjang setinggi nilai di tengah tiap selang.';
  const HNUM = ['Hitung lebar selang $h=\\frac{b-a}{n}$.', 'Daftar titik yang dipakai aturannya.', 'Jumlahkan dengan bobot yang benar.'];
  const hampir = (f, h, aturan) => (aturan === 'trapesium' ? h * ((f(0) + f(4 * h)) / 2 + f(h) + f(2 * h) + f(3 * h)) : h * jumlah((i) => f((i + 0.5) * h), 0, 3));
  const kuad = (r) => { const c = r.int(1, 6), d = r.int(1, 8), h = r.int(1, 3); return { c, d, h, b: 4 * h, f: (x) => c * x * x + d, tf: ko(c, 'x^{2}') + '+' + d, aturan: r.pick(['trapesium', 'titik tengah']) }; };
  wrap('int-numerik', {
    1: [ (r) => { const s = kuad(r), v = hampir(s.f, s.h, s.aturan), ans = q(v), eks = q(s.c * s.b ** 3, 3).add(q(s.d * s.b)), lain = q(hampir(s.f, s.h, s.aturan === 'trapesium' ? 'titik tengah' : 'trapesium'));
      return bentuk(r, { stem: 'Hampiri $\\displaystyle\\int_0^{' + s.b + '}(' + s.tf + ')\\,dx$ dengan aturan ' + s.aturan + ', $n=4$.', ans,
        alasan: 'Dengan $h=' + s.h + '$ hasil aturan ' + s.aturan + ' adalah $' + qt(ans) + '$.',
        mist: [[eks, 'Itu nilai eksaknya, bukan hampiran.'], [lain, 'Itu memakai aturan yang lain.'], [q(v, s.h), 'Faktor lebar selang $h$ terlupa.'], [ans.add(q(s.f(s.b) * s.h, 2)), 'Bobot titik ujung keliru.'], [ans.sub(q(s.d * s.h)), 'Satu suku konstan terlewat.']],
        ide: NUM, steps: ['$h=\\frac{' + s.b + '-0}{4}=' + s.h + '$.', s.aturan === 'trapesium' ? 'Titik: $0, h, 2h, 3h, 4h$ dengan bobot $\\frac12,1,1,1,\\frac12$.' : 'Titik tengah: $\\frac h2,\\frac{3h}2,\\frac{5h}2,\\frac{7h}2$.', 'Jumlahkan lalu kalikan $h$: $' + qt(ans) + '$.'], hints: HNUM, cara: 'menjumlah ulang tiap potongan',
        cek: () => jumlah((i) => (s.aturan === 'trapesium' ? (s.f(i * s.h) + s.f((i + 1) * s.h)) / 2 : s.f(i * s.h + s.h / 2)) * s.h, 0, 3) }); } ],
    2: [ (r) => { const s = kuad(r), tr = s.aturan === 'trapesium', ans = tr ? q(2 * s.c * s.h ** 3, 3) : q(-s.c * s.h ** 3, 3);
      return bentuk(r, { stem: 'Aturan ' + s.aturan + ' dengan $n=4$ dipakai untuk $\\displaystyle\\int_0^{' + s.b + '}(' + s.tf + ')\\,dx$. Berapakah galatnya (hampiran dikurangi nilai eksak)?', ans,
        alasan: 'Untuk fungsi kuadrat, galatnya $' + (tr ? '\\frac{(b-a)h^{2}}{12}f\'\'' : '-\\frac{(b-a)h^{2}}{24}f\'\'') + '=' + qt(ans) + '$.',
        mist: [[mul(q(-1), ans), 'Tandanya terbalik.'], [tr ? q(-s.c * s.h ** 3, 3) : q(2 * s.c * s.h ** 3, 3), 'Itu galat aturan yang lain.'], [ans.div(q(4)), 'Itu galat satu selang saja.'], [q(0), 'Aturan ini tidak eksak untuk fungsi kuadrat.'], [ans.mul(q(3)), 'Penyebut pada rumus galat keliru.']],
        ide: NUM, steps: ['$h=' + s.h + '$ dan $f\'\'(x)=' + 2 * s.c + '$.', 'Hitung hampiran ' + s.aturan + ' dan nilai eksaknya.', 'Selisihnya $' + qt(ans) + '$.'], hints: HNUM, cara: 'mengurangi hampiran dengan integral numerik',
        cek: () => hampir(s.f, s.h, s.aturan) - int(s.f, 0, s.b) }); } ],
  });

  // ------------------------------------------------------------ tur-trig
  const TG = 'Aturan hasil kali: $(uv)\'=u\'v+uv\'$. Turunan $\\sin x$ adalah $\\cos x$, turunan $\\cos x$ adalah $-\\sin x$.';
  const HTG = ['Pakai aturan hasil kali.', 'Turunkan tiap faktor.', 'Baru substitusikan nilai $x$.'];
  wrap('tur-trig', { 2: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9), sinus = r.chance(0.5), ujung = r.pick([1, 2]), x = ujung === 1 ? Math.PI : Math.PI / 2, tX = ujung === 1 ? '\\pi' : '\\pi/2';
      const ans = sinus ? (ujung === 1 ? add(pi(q(-a)), q(b)) : q(a + b)) : (ujung === 1 ? q(b - a) : add(pi(q(-a, 2)), q(b)));
      const fn = sinus ? '\\sin x' : '\\cos x', tf = ko(a, 'x') + fn + '+' + ko(b, 'x');
      return bentuk(r, { stem: 'Jika $f(x)=' + tf + '$, tentukan $f\'(' + tX + ')$.', ans,
        alasan: '$f\'(x)=' + (sinus ? ko(a, '\\sin x') + '+' + ko(a, 'x') + '\\cos x' : ko(a, '\\cos x') + '-' + ko(a, 'x') + '\\sin x') + '+' + b + '$, nilainya $' + tx(ans) + '$.',
        mist: [[add(ans, q(-b)), 'Turunan suku $' + ko(b, 'x') + '$ terlupa.'], [mul(q(-1), ans), 'Tanda turunan trigonometrinya keliru.'], [sinus ? (ujung === 1 ? q(b - a) : add(pi(q(a, 2)), q(b))) : (ujung === 1 ? add(pi(q(a)), q(b)) : q(b + a)), 'Aturan hasil kalinya tidak lengkap.'], [q(b), 'Suku hasil kali hilang.'], [add(ans, q(a)), 'Satu suku hasil kali terhitung dua kali.']],
        ide: TG, steps: ['$u=' + ko(a, 'x') + '$, $v=' + fn + '$.', '$f\'(x)=u\'v+uv\'+' + b + '$.', 'Di $x=' + tX + '$: $' + tx(ans) + '$.'], hints: HTG, cara: 'menurunkan secara numerik',
        cek: () => turun((t) => a * t * (sinus ? Math.sin(t) : Math.cos(t)) + b * t, x) }); },
  ] });

  // ------------------------------------------------------------ tur-eksplog
  const EL = '$(e^{u})\'=u\'e^{u}$ dan $(\\ln u)\'=\\dfrac{u\'}{u}$.';
  const HEL = ['Kenali aturan rantai atau hasil kalinya.', 'Turunkan bagian dalam.', 'Baru substitusikan nilai $x$.'];
  wrap('tur-eksplog', {
    2: [
      (r) => { const a = r.int(1, 9), b = r.int(1, 9), k = r.int(2, 5), ans = q(a + b * k), P = ko(a, 'x') + '+' + b;
        return bentuk(r, { stem: 'Jika $f(x)=(' + P + ')e^{' + k + 'x}$, tentukan $f\'(0)$.', ans,
          alasan: '$f\'(x)=' + a + 'e^{' + k + 'x}+' + k + '(' + P + ')e^{' + k + 'x}$, sehingga $f\'(0)=' + qt(ans) + '$.',
          mist: [[q(a), 'Suku kedua aturan hasil kali terlupa.'], [q(a + b), 'Faktor $' + k + '$ dari aturan rantai terlupa.'], [q(a * k), 'Turunan hasil kali bukan hasil kali turunan.'], [q(b * k), 'Suku pertama terlupa.'], [q(a * k + b), 'Faktor $k$ salah tempat.']],
          ide: EL, steps: ['Hasil kali: $u=' + P + '$, $v=e^{' + k + 'x}$.', '$f\'=' + a + 'v+u\\cdot' + k + 'v$.', '$e^{0}=1$, jadi $f\'(0)=' + qt(ans) + '$.'], hints: HEL, cara: 'menurunkan secara numerik', cek: () => turun((x) => (a * x + b) * Math.exp(k * x), 0) }); },
      (r) => { const c = r.int(1, 6), a = r.int(1, 9), b = r.int(1, 5), ans = q(2 * c * b, b * b + a), tf = ko(c, '\\ln(x^{2}+' + a + ')');
        return bentuk(r, { stem: 'Jika $f(x)=' + tf + '$, tentukan $f\'(' + b + ')$.', ans,
          alasan: '$f\'(x)=\\dfrac{' + 2 * c + 'x}{x^{2}+' + a + '}$, nilainya $' + qt(ans) + '$.',
          mist: [[q(c, b * b + a), 'Turunan bagian dalam $2x$ terlupa.'], [q(c * b, b * b + a), 'Turunan $x^{2}$ adalah $2x$.'], [q(2 * c * b), 'Pembaginya $x^{2}+' + a + '$ terlupa.'], [q(c, b), 'Itu turunan $\\ln x$ saja.'], [q(2 * c * b, b * b), 'Konstanta $' + a + '$ tetap ada di penyebut.']],
          ide: EL, steps: ['$u=x^{2}+' + a + '$, $u\'=2x$.', '$f\'=' + ko(c, "\\dfrac{u'}{u}") + '$.', 'Di $x=' + b + '$: $' + qt(ans) + '$.'], hints: HEL, cara: 'menurunkan secara numerik', cek: () => turun((x) => c * Math.log(x * x + a), b) }); },
    ],
    3: [
      (r) => { const a = r.int(1, 9), k = r.int(2, 8), ans = q(a + k), dalam = 'x^{2}+' + ko(a, 'x') + '+e^{' + k + 'x}';
        return bentuk(r, { stem: 'Jika $f(x)=\\ln\\left(' + dalam + '\\right)$, tentukan $f\'(0)$.', ans,
          alasan: '$f\'(x)=\\dfrac{2x+' + a + '+' + k + 'e^{' + k + 'x}}{' + dalam + '}$, di $0$ menjadi $' + qt(ans) + '$.',
          mist: [[q(a + 1), 'Faktor $' + k + '$ dari $e^{' + k + 'x}$ terlupa.'], [q(k), 'Turunan $' + ko(a, 'x') + '$ terlupa.'], [q(1), 'Itu $\\frac{1}{u}$ saja tanpa $u\'$.'], [q(a * k), 'Turunannya dijumlahkan, bukan dikalikan.'], [q(a + k, 2), 'Nilai penyebut di $0$ adalah $1$.']],
          ide: EL, steps: ['$u=' + dalam + '$ dan $u(0)=1$.', '$u\'(0)=' + a + '+' + k + '$.', '$f\'(0)=u\'(0)/u(0)=' + qt(ans) + '$.'], hints: HEL, cara: 'menurunkan secara numerik', cek: () => turun((x) => Math.log(x * x + a * x + Math.exp(k * x)), 0) }); },
      (r) => { const c = r.int(1, 6), d = r.int(1, 9), ans = add(mul(q(4 * c), ln(q(2))), q(8 * c + d, 2)), tf = ko(c, 'x^{x}') + '+' + ko(d, '\\ln x');
        return bentuk(r, { stem: 'Jika $f(x)=' + tf + '$, tentukan $f\'(2)$.', ans,
          alasan: '$f\'(x)=' + ko(c, 'x^{x}') + '(\\ln x+1)+\\dfrac{' + d + '}{x}$, nilainya $' + tx(ans) + '$.',
          mist: [[add(mul(q(4 * c), ln(q(2))), q(d, 2)), 'Suku $+1$ pada turunan $x^{x}$ terlupa.'], [q(8 * c + d, 2), 'Suku $\\ln 2$ terlupa.'], [add(mul(q(4 * c), ln(q(2))), q(4 * c + d)), 'Turunan $\\ln x$ adalah $\\frac1x$.'], [add(mul(q(4 * c), add(ln(q(2)), q(1))), q(d)), 'Turunan $\\ln x$ di $2$ adalah $\\frac12$.']],
          ide: EL + ' Untuk $x^{x}$, tulis sebagai $e^{x\\ln x}$.', steps: ['$(x^{x})\'=x^{x}(\\ln x+1)$.', '$(\\ln x)\'=\\frac1x$.', 'Di $x=2$: $' + tx(ans) + '$.'], hints: HEL, cara: 'menurunkan secara numerik', cek: () => turun((x) => c * x ** x + d * Math.log(x), 2) }); },
    ],
  });

  // ------------------------------------------------------------ tur-invers
  const INV = 'Turunan fungsi invers adalah kebalikan turunan fungsi asalnya: $(f^{-1})\'(b)=\\dfrac{1}{f\'(a)}$ dengan $f(a)=b$.';
  const HINV = ['Cari $a$ sehingga $f(a)$ sama dengan titik yang diminta.', 'Hitung $f\'(a)$.', 'Ambil kebalikannya.'];
  wrap('tur-invers', { 3: [
    (r) => { const a = r.int(1, 9), c = r.int(-6, 9), x0 = r.int(1, 3), y0 = x0 ** 3 + a * x0 + c, ans = q(1, 3 * x0 * x0 + a), tf = 'x^{3}+' + ko(a, 'x') + tmb(c);
      return bentuk(r, { stem: 'Misalkan $f(x)=' + tf + '$ (fungsi naik). Hitung $(f^{-1})\'(' + y0 + ')$.', ans,
        alasan: '$f(' + x0 + ')=' + y0 + '$ dan $f\'(' + x0 + ')=' + (3 * x0 * x0 + a) + '$, sehingga hasilnya $' + qt(ans) + '$.',
        mist: [[q(3 * x0 * x0 + a), 'Itu $f\'(a)$; inversnya memakai kebalikan.'], [q(1, 3 * y0 * y0 + a), 'Turunan harus dihitung di $a$, bukan di $' + y0 + '$.'], [q(1, 3 * x0 * x0), 'Turunan suku $' + ko(a, 'x') + '$ terlupa.'], [q(1, y0), 'Itu $1/f(a)$.'], [q(1, x0 * x0 + a), 'Turunan $x^{3}$ adalah $3x^{2}$.']],
        ide: INV, steps: ['Selesaikan $f(a)=' + y0 + '$: $a=' + x0 + '$.', '$f\'(x)=3x^{2}+' + a + '$.', '$(f^{-1})\'(' + y0 + ')=' + qt(ans) + '$.'], hints: HINV, cara: 'menurunkan lalu membalik',
        cek: () => 1 / turun((x) => x ** 3 + a * x + c, x0) }); },
  ] });

  // ------------------------------------------------------------ apl-newton
  const NW = 'Newton mengikuti garis singgung sampai memotong sumbu-$x$: $x_{n+1}=x_n-\\dfrac{f(x_n)}{f\'(x_n)}$.';
  const HNW = ['Hitung $x_1$ dulu.', 'Pakai $x_1$ untuk menghitung $x_2$.', 'Kerjakan dalam pecahan.'];
  wrap('apl-newton', { 3: [
    (r) => { const p = r.pick([2, 2, 3]), x0 = r.int(1, 4), a = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].filter((z) => z !== x0 ** p));
      const langkah = (x) => x.sub(x.mul(p === 3 ? x.mul(x) : x).sub(q(a)).div(q(p).mul(p === 3 ? x.mul(x) : x)));
      const x1 = langkah(q(x0)), ans = langkah(x1), tf = 'x^{' + p + '}-' + a;
      return bentuk(r, { stem: 'Metode Newton diterapkan pada $f(x)=' + tf + '$ dengan $x_{0}=' + x0 + '$. Tentukan $x_{2}$.', ans,
        alasan: '$x_1=' + qt(x1) + '$ lalu $x_2=' + qt(ans) + '$.',
        mist: [[x1, 'Itu $x_1$; iterasinya baru sekali.'], [langkah(ans), 'Itu $x_3$.'], [x1.add(x1).sub(ans), 'Tanda pada rumus Newton terbalik.'], [q(x0).add(ans).div(q(2)), 'Itu rata-rata, bukan langkah Newton.'], [q(a, p * x0), 'Rumusnya tidak diterapkan penuh.']],
        ide: NW, steps: ['$f\'(x)=' + p + (p === 3 ? 'x^{2}' : 'x') + '$.', '$x_1=' + x0 + '-\\frac{f(' + x0 + ')}{f\'(' + x0 + ')}=' + qt(x1) + '$.', '$x_2=x_1-\\frac{f(x_1)}{f\'(x_1)}=' + qt(ans) + '$.'], hints: HNW, cara: 'menjalankan dua iterasi dalam desimal',
        cek: () => { let x = x0; for (let i = 0; i < 2; i++) x -= (x ** p - a) / (p * x ** (p - 1)); return x; } }); },
  ] });

  // ------------------------------------------------------------ tur-logaritmik
  const LG = 'Untuk pangkat yang memuat $x$, ambil $\\ln$ dulu: $\\ln y=v\\ln u$, lalu turunkan secara implisit.';
  wrap('tur-logaritmik', { 3: [
    (r) => { const a = r.int(1, 7), b = r.int(1, 8), s = a + b, ans = add(mul(q(s), ln(q(s))), q(a)), u = ko(a, 'x') + '+' + b;
      return bentuk(r, { stem: 'Jika $f(x)=(' + u + ')^{x}$, hitung $f\'(1)$.', ans,
        alasan: '$f\'(x)=f(x)\\left(\\ln(' + u + ')+\\dfrac{' + ko(a, 'x') + '}{' + u + '}\\right)$, sehingga $f\'(1)=' + tx(ans) + '$.',
        mist: [[mul(q(s), ln(q(s))), 'Turunan $\\ln u$ terlupa.'], [q(a), 'Suku $\\ln u$ terlupa.'], [add(ln(q(s)), q(a, s)), 'Belum dikalikan $f(1)$.'], [add(mul(q(s), ln(q(s))), q(1)), 'Turunan bagian dalam $' + a + '$ terlupa.'], [q(a * s), 'Itu aturan pangkat biasa.']],
        ide: LG, steps: ['$\\ln f=x\\ln(' + u + ')$.', '$\\dfrac{f\'}{f}=\\ln(' + u + ')+\\dfrac{' + ko(a, 'x') + '}{' + u + '}$.', 'Di $x=1$, $f=' + s + '$: $f\'(1)=' + tx(ans) + '$.'], hints: ['Ambil $\\ln$ kedua ruas.', 'Turunkan secara implisit.', 'Kalikan kembali dengan $f(1)$.'], cara: 'menurunkan secara numerik',
        cek: () => turun((x) => (a * x + b) ** x, 1) }); },
  ] });

  // ------------------------------------------------------------ der-taylor
  const TY = '$e^{x}=\\sum_{n=0}^{\\infty}\\dfrac{x^{n}}{n!}$, dan koefisien $x^{m}$ adalah $\\dfrac{f^{(m)}(0)}{m!}$.';
  wrap('der-taylor', { 3: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9), ans = mul(q(a + b), E), atas = ko(a, 'n') + '+' + b;
      return bentuk(r, { stem: 'Tentukan jumlah deret $\\displaystyle\\sum_{n=0}^{\\infty}\\frac{' + atas + '}{n!}$.', ans,
        alasan: '$\\sum\\frac{n}{n!}=e$ dan $\\sum\\frac{1}{n!}=e$, jadi jumlahnya $' + tx(ans) + '$.',
        mist: [[mul(q(b), E), 'Bagian $\\sum\\frac{n}{n!}$ terlupa.'], [mul(q(a), E), 'Bagian konstanta terlupa.'], [add(mul(q(a + b), E), q(-b)), 'Deretnya mulai dari $n=0$.'], [mul(q(a * b), E), 'Kedua bagian dijumlahkan, bukan dikalikan.'], [q(a + b), 'Faktor $e$ terlupa.']],
        ide: TY, steps: ['Pisahkan menjadi $' + a + '\\sum\\frac{n}{n!}+' + b + '\\sum\\frac{1}{n!}$.', 'Keduanya bernilai $e$ kali koefisiennya.', 'Jumlahnya $' + tx(ans) + '$.'], hints: ['Ingat deret $e^{x}$.', 'Coret $n$ dengan $n!$.', 'Ambil $x=1$.'], cara: 'menjumlah 30 suku',
        cek: () => { let s = 0, f = 1; for (let n = 0; n <= 30; n++) { if (n) f *= n; s += (a * n + b) / f; } return s; } }); },
  ] });

  // ------------------------------------------------------------ der-fourier
  const FR = '$b_n=\\dfrac1\\pi\\int_{-\\pi}^{\\pi}f(x)\\sin nx\\,dx$. Untuk fungsi ganjil hanya suku sinus yang tersisa.';
  wrap('der-fourier', { 2: [
    (r) => { const c = r.int(1, 9), n = r.int(1, 9), tanda = n % 2 ? 1 : -1, ans = q(2 * c * tanda, n), f = ko(c, 'x');
      return bentuk(r, { stem: 'Deret Fourier $f(x)=' + f + '$ pada $(-\\pi,\\pi)$ adalah $\\sum b_n\\sin nx$. Berapakah $b_{' + n + '}$?', ans,
        alasan: '$b_n=\\dfrac{' + 2 * c + '(-1)^{n+1}}{n}$, sehingga $b_{' + n + '}=' + qt(ans) + '$.',
        mist: [[q(-2 * c * tanda, n), 'Tanda $(-1)^{n+1}$ terbalik.'], [q(c * tanda, n), 'Faktor $2$ terlupa.'], [q(2 * c * tanda, n * n), 'Penyebutnya $n$, bukan $n^{2}$.'], [q(0), 'Fungsi ganjil justru punya suku sinus.'], [q(4 * c * tanda, n), 'Faktor $2$ kelebihan.']],
        ide: FR, steps: ['$f$ ganjil, jadi $b_n=\\frac{2}{\\pi}\\int_0^{\\pi}' + f + '\\sin nx\\,dx$.', 'Integral parsial memberi $\\frac{' + 2 * c + '(-1)^{n+1}}{n}$.', 'Untuk $n=' + n + '$: $' + qt(ans) + '$.'], hints: ['Periksa paritas fungsinya.', 'Pakai integral parsial.', '$\\cos n\\pi=(-1)^{n}$.'], cara: 'mengintegralkan koefisien secara numerik',
        cek: () => int((x) => c * x * Math.sin(n * x), -Math.PI, Math.PI) / Math.PI }); },
  ] });
})();
