/* gen_zvar6.js: ragam bentuk baru untuk 15 topik yang soalnya paling cepat berulang (v51) */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, L = KC.L, G = KC.G, T = KC.T, N = KC.num;
  const { add, mul, ln, PI } = A;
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

  // ------------------------------------------------------------ apl-pusat-massa
  const PM = 'Pusat massa adalah rata-rata posisi yang dibobot massa: momen dibagi massa total, $\\bar x=\\dfrac{\\int x\\,\\rho\\,dx}{\\int\\rho\\,dx}$.';
  const HPM = ['Hitung massa (atau luas) lebih dulu.', 'Hitung momen: integrandnya dikali jarak ke sumbu.', 'Bagi momen dengan massa.'];
  const batang = (r, pangkat) => {
    const p = r.int(1, 6), s = r.int(1, 6), Lp = r.int(1, 6), n = pangkat;
    const massa = q(p * Lp).add(q(s * Lp ** (n + 1), n + 1)), momen = q(p * Lp * Lp, 2).add(q(s * Lp ** (n + 2), n + 2)), ans = momen.div(massa), xn = n === 1 ? 'x' : 'x^{' + n + '}';
    const rho = p + '+' + ko(s, xn);
    return soal(r, { stem: 'Sebuah batang dari $x=0$ sampai $x=' + Lp + '$ mempunyai rapat massa $\\rho(x)=' + rho + '$. Tentukan letak pusat massanya, $\\bar x$.', ans,
      alasan: '$m=' + qt(massa) + '$, momen $=' + qt(momen) + '$, sehingga $\\bar x=' + qt(ans) + '$.',
      mist: [[q(Lp, 2), 'Titik tengah hanya benar bila rapat massanya seragam.'], [momen, 'Itu momennya; belum dibagi massa total.'], [massa, 'Itu massa batang, bukan letak pusat massa.'], [massa.div(momen), 'Pecahan terbalik: momen dibagi massa.'], [q(Lp).sub(ans), 'Itu jarak dari ujung kanan, bukan dari $x=0$.']],
      ide: PM, steps: ['Massa: $m=\\int_0^{' + Lp + '}(' + rho + ')\\,dx=' + qt(massa) + '$.', 'Momen: $M=\\int_0^{' + Lp + '}x(' + rho + ')\\,dx=' + qt(momen) + '$.', 'Pusat massa: $\\bar x=M/m=' + qt(ans) + '$.'], hints: HPM,
      cara: 'mengintegralkan momen dan massa secara numerik', cek: () => int((x) => x * (p + s * x ** n), 0, Lp) / int((x) => p + s * x ** n, 0, Lp) });
  };
  wrap('apl-pusat-massa', {
    2: [
      (r) => { const c = r.int(1, 5), n = r.int(1, 4), a = r.int(1, 12), ans = q((n + 1) * a, n + 2), xn = n === 1 ? 'x' : 'x^{' + n + '}', f = ko(c, xn);
        return soal(r, { stem: 'Tentukan absis centroid $\\bar x$ daerah di bawah $y=' + f + '$ pada $0\\le x\\le ' + a + '$.', ans,
          alasan: '$\\bar x=\\dfrac{\\int x\\,f}{\\int f}=\\dfrac{' + (n + 1) + '}{' + (n + 2) + '}\\cdot' + a + '=' + qt(ans) + '$.',
          mist: [[q(a, 2), 'Daerahnya makin tinggi ke kanan, jadi centroid tidak di tengah.'], [q(a, n + 2), 'Itu jarak dari ujung kanan.'], [q((n + 2) * a, n + 3), 'Pangkat di pembilang dan penyebut tergeser satu.'], [q(n * a, n + 1), 'Pangkat $x\\cdot x^{n}$ harus naik satu.'], [q(a * a, 2), 'Itu belum dibagi luas.']],
          ide: PM + ' Luas berfungsi sebagai massa karena rapatnya seragam. Koefisien ' + c + ' saling coret.', steps: ['Luas: $A=\\int_0^{' + a + '}' + f + '\\,dx$.', 'Momen: $M=\\int_0^{' + a + '}x\\cdot ' + f + '\\,dx$.', 'Bagi: $\\bar x=M/A=' + qt(ans) + '$.'], hints: HPM,
          cara: 'mengintegralkan momen dan luas secara numerik', cek: () => int((x) => x * c * x ** n, 0, a) / int((x) => c * x ** n, 0, a) }); },
      (r) => batang(r, 1),
    ],
    3: [
      (r) => batang(r, r.pick([2, 3])),
      (r) => { const m = r.int(1, 6), k = r.int(1, 7), a = r.int(1, 4), ans = q(m * m * a * a, 3).add(q(m * k * a)).add(q(k * k)).div(q(m * a + 2 * k)), f = ko(m, 'x') + '+' + k;
        return soal(r, { stem: 'Tentukan ordinat centroid $\\bar y$ daerah di bawah garis $y=' + f + '$ pada $0\\le x\\le ' + a + '$.', ans,
          alasan: '$\\bar y=\\dfrac{\\int\\frac12f^{2}\\,dx}{\\int f\\,dx}=' + qt(ans) + '$.',
          mist: [[ans.mul(q(2)), 'Faktor $\\frac12$ pada $\\bar y$ terlupa.'], [q(m * a, 2).add(q(k)), 'Itu rata-rata tinggi $f$, bukan $\\bar y$.'], [q(k), 'Itu tinggi di ujung kiri.'], [q(a, 2), 'Itu kira-kira letak mendatar, bukan tegak.'], [q(m * a + k, 2), 'Hanya tinggi ujung kanan yang dipakai.']],
          ide: 'Tiap irisan tegak setinggi $f$ punya titik tengah pada ketinggian $f/2$, sehingga momennya $\\frac12 f^{2}\\,dx$.', steps: ['Luas: $A=\\int_0^{' + a + '}(' + f + ')\\,dx$.', 'Momen: $M_x=\\int_0^{' + a + '}\\tfrac12(' + f + ')^{2}\\,dx$.', 'Bagi: $\\bar y=M_x/A=' + qt(ans) + '$.'], hints: HPM,
          cara: 'mengintegralkan momen dan luas secara numerik', cek: () => int((x) => (m * x + k) ** 2 / 2, 0, a) / int((x) => m * x + k, 0, a) }); },
    ],
  });

  // ------------------------------------------------------------ der-teleskop
  const DT = 'Pecahan parsial mengubah tiap suku menjadi selisih, sehingga suku-suku di tengah saling meniadakan dan hanya ujung-ujungnya yang tersisa.';
  const HDT = ['Pecah suku menjadi selisih dua pecahan.', 'Tulis beberapa suku pertama dan lihat mana yang tercoret.', 'Kumpulkan suku yang tersisa.'];
  const harm = (m) => Array.from({ length: m }, (_, i) => q(1, i + 1)).reduce((s, z) => s.add(z), q(0));
  wrap('der-teleskop', {
    1: [ (r) => { const c = r.int(1, 9), m = r.int(1, 8), ans = q(c, m), d1 = m === 1 ? 'n' : '(n+' + (m - 1) + ')', d2 = '(n+' + m + ')';
      return soal(r, { stem: 'Hitung $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{' + c + '}{' + d1 + d2 + '}$.', ans,
        alasan: 'Suku ke-$n$ $=' + c + '\\left(\\frac{1}{' + d1 + '}-\\frac{1}{' + d2 + '}\\right)$; yang tersisa $\\frac{' + c + '}{' + m + '}=' + qt(ans) + '$.',
        mist: [[q(c), 'Suku sisa pertama bukan $1$, melainkan $\\frac{1}{' + m + '}$.'], [q(c, m + 1), 'Suku pertama yang tersisa keliru indeksnya.'], [q(c, m * (m + 1)), 'Itu hanya suku pertama deretnya.'], [q(0), 'Suku yang saling meniadakan bukan berarti semuanya hilang.'], [q(m, c), 'Pecahan terbalik.']],
        ide: DT, steps: ['Pecah: $\\frac{1}{' + d1 + d2 + '}=\\frac{1}{' + d1 + '}-\\frac{1}{' + d2 + '}$.', 'Jumlah parsial: semua suku tengah tercoret, sisa $\\frac{1}{' + m + '}-\\frac{1}{N+' + m + '}$.', 'Saat $N\\to\\infty$: $' + c + '\\cdot\\frac{1}{' + m + '}=' + qt(ans) + '$.'], hints: HDT,
        cara: 'menjumlah 200000 suku lalu menambah taksiran ekornya', cek: () => jumlah((n) => c / ((n + m - 1) * (n + m)), 1, 200000) + c / (200000 + m) }); } ],
    2: [ (r) => { const c = r.int(1, 10), m = r.int(2, 6), H = harm(m), ans = H.mul(q(c, m)), d = 'n(n+' + m + ')';
      return soal(r, { stem: 'Hitung $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{' + c + '}{' + d + '}$.', ans,
        alasan: 'Suku ke-$n$ $=\\frac{' + c + '}{' + m + '}\\left(\\frac1n-\\frac{1}{n+' + m + '}\\right)$; yang tersisa $' + m + '$ suku pertama $\\frac1n$, jadi hasilnya $' + qt(ans) + '$.',
        mist: [[q(c, m), 'Yang tersisa bukan hanya $1$, tetapi $' + m + '$ suku pertama.'], [H.mul(q(c)), 'Faktor $\\frac{1}{' + m + '}$ dari pecahan parsial terlupa.'], [q(c, m + 1), 'Itu hanya suku pertama deretnya.'], [H.sub(q(1, m)).mul(q(c, m)), 'Satu suku sisa terlewat.'], [q(c).mul(q(1, m).add(q(1, m * 2))), 'Suku yang tersisa salah dipilih.']],
        ide: DT, steps: ['Pecah: $\\frac{1}{' + d + '}=\\frac{1}{' + m + '}\\left(\\frac1n-\\frac{1}{n+' + m + '}\\right)$.', 'Jaraknya $' + m + '$, jadi $' + m + '$ suku pertama $\\frac1n$ tidak tercoret.', 'Jumlahnya $\\frac{' + c + '}{' + m + '}\\cdot' + qt(H) + '=' + qt(ans) + '$.'], hints: HDT,
        cara: 'menjumlah 200000 suku lalu menambah taksiran ekornya', cek: () => jumlah((n) => c / (n * (n + m)), 1, 200000) + c / (200000 + (m + 1) / 2) }); } ],
    3: [
      (r) => { const c = r.int(1, 6), Nn = r.int(3, 15), ans = q(c * Nn, 2 * Nn + 1);
        return soal(r, { stem: 'Hitung jumlah parsial $\\displaystyle\\sum_{n=1}^{' + Nn + '}\\frac{' + c + '}{(2n-1)(2n+1)}$.', ans,
          alasan: 'Suku ke-$n$ $=\\frac{' + c + '}{2}\\left(\\frac{1}{2n-1}-\\frac{1}{2n+1}\\right)$, jadi $S=\\frac{' + c + '}{2}\\left(1-\\frac{1}{' + (2 * Nn + 1) + '}\\right)=' + qt(ans) + '$.',
          mist: [[q(c, 2), 'Itu limit untuk tak hingga suku, padahal hanya $' + Nn + '$ suku.'], [q(2 * c * Nn, 2 * Nn + 1), 'Faktor $\\frac12$ dari pecahan parsial terlupa.'], [q(c * Nn, 2 * Nn - 1), 'Penyebut suku terakhir keliru.'], [q(c, 3), 'Itu hanya suku pertama.'], [q(c * (Nn - 1), 2 * Nn - 1), 'Suku terakhir terlewat.']],
          ide: DT, steps: ['Pecah: $\\frac{1}{(2n-1)(2n+1)}=\\frac12\\left(\\frac{1}{2n-1}-\\frac{1}{2n+1}\\right)$.', 'Yang tersisa suku awal $1$ dan suku akhir $-\\frac{1}{' + (2 * Nn + 1) + '}$.', '$S=\\frac{' + c + '}{2}\\left(1-\\frac{1}{' + (2 * Nn + 1) + '}\\right)=' + qt(ans) + '$.'], hints: HDT,
          cara: 'menjumlah suku demi suku', cek: () => jumlah((n) => c / ((2 * n - 1) * (2 * n + 1)), 1, Nn) }); },
      (r) => { const c = r.int(1, 8), s = r.int(1, 8), ans = q(c, 2 * s * (s + 1));
        return soal(r, { stem: 'Hitung $\\displaystyle\\sum_{n=' + s + '}^{\\infty}\\frac{' + c + '}{n(n+1)(n+2)}$.', ans,
          alasan: 'Suku ke-$n$ $=\\frac{' + c + '}{2}\\left(\\frac{1}{n(n+1)}-\\frac{1}{(n+1)(n+2)}\\right)$, jadi yang tersisa $\\frac{' + c + '}{2\\cdot' + s + '\\cdot' + (s + 1) + '}=' + qt(ans) + '$.',
          mist: [[q(c, s * (s + 1)), 'Faktor $\\frac12$ dari pecahan parsial terlupa.'], [q(c, 4), 'Itu untuk deret yang mulai dari $n=1$.'], [q(c, s * (s + 1) * (s + 2)), 'Itu hanya suku pertama.'], [q(c, 2 * s), 'Faktor $(n+1)$ terlupa.'], [q(c, 2 * (s + 1) * (s + 2)), 'Indeks awal tergeser satu.']],
          ide: DT, steps: ['Tulis $\\frac{1}{n(n+1)(n+2)}=\\frac12\\left(\\frac{1}{n(n+1)}-\\frac{1}{(n+1)(n+2)}\\right)$.', 'Deretnya teleskop: sisa hanya suku awal di $n=' + s + '$.', 'Hasil: $\\frac{' + c + '}{2}\\cdot\\frac{1}{' + s + '\\cdot' + (s + 1) + '}=' + qt(ans) + '$.'], hints: HDT,
          cara: 'menjumlah 20000 suku lalu menambah taksiran ekornya', cek: () => jumlah((n) => c / (n * (n + 1) * (n + 2)), s, 20000) + c / (2 * 20001 * 20002) }); },
    ],
  });

  // ------------------------------------------------------------ der-operasi
  const DO = 'Deret geometri $\\sum x^{n}=\\frac{1}{1-x}$ boleh diturunkan suku demi suku saat $|x|<1$; dari situ $\\sum n x^{n}=\\frac{x}{(1-x)^{2}}$ dan $\\sum n^{2}x^{n}=\\frac{x(1+x)}{(1-x)^{3}}$.';
  const HDO = ['Mulai dari deret geometri.', 'Turunkan lalu kalikan $x$.', 'Masukkan nilai $x$ yang cocok.'];
  const deret = (suku) => jumlah(suku, 1, 200);
  wrap('der-operasi', {
    1: [ (r) => { const c = r.int(1, 8), k = r.int(2, 9), ans = q(c * k, (k - 1) * (k - 1)), atas = c === 1 ? 'n' : c + 'n';
      return soal(r, { stem: 'Hitung $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{' + atas + '}{' + k + '^{n}}$.', ans,
        alasan: 'Dengan $x=\\frac{1}{' + k + '}$: $' + c + '\\cdot\\frac{x}{(1-x)^{2}}=' + qt(ans) + '$.',
        mist: [[q(c, k - 1), 'Itu $\\sum x^{n}$; faktor $n$ belum ikut.'], [q(c * k * k, (k - 1) * (k - 1)), 'Faktor $x$ setelah menurunkan terlupa.'], [q(c * k, k - 1), 'Penyebut $(1-x)^{2}$ belum dikuadratkan.'], [q(c, (k - 1) * (k - 1)), 'Faktor $k$ pada pembilang terlupa.'], [q(c, k), 'Itu hanya suku pertama.']],
        ide: DO, steps: ['$\\sum_{n\\ge1} n x^{n}=\\frac{x}{(1-x)^{2}}$.', 'Ambil $x=\\frac{1}{' + k + '}$.', 'Kalikan $' + c + '$: hasilnya $' + qt(ans) + '$.'], hints: HDO, cara: 'menjumlah 200 suku', cek: () => deret((n) => c * n / k ** n) }); } ],
    2: [ (r) => { const a = r.int(1, 4), b = r.int(1, 5), k = r.int(2, 6), ans = q(a * k, (k - 1) * (k - 1)).add(q(b, k - 1)), atas = ko(a, 'n') + '+' + b;
      return soal(r, { stem: 'Hitung $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{' + atas + '}{' + k + '^{n}}$.', ans,
        alasan: 'Pisahkan: $' + a + '\\sum\\frac{n}{' + k + '^{n}}+' + b + '\\sum\\frac{1}{' + k + '^{n}}=' + qt(ans) + '$.',
        mist: [[q(a * k, (k - 1) * (k - 1)), 'Suku konstan $' + b + '$ terlupa.'], [q(a + b, k - 1), 'Faktor $n$ diabaikan.'], [q(a * k, (k - 1) * (k - 1)).add(q(b * k, k - 1)), 'Deret mulai dari $n=1$, jadi $\\sum x^{n}=\\frac{x}{1-x}$, bukan $\\frac{1}{1-x}$.'], [q(a + b, k), 'Itu hanya suku pertama.'], [q(a, (k - 1) * (k - 1)).add(q(b, k - 1)), 'Faktor $' + k + '$ pada $\\sum n x^{n}$ terlupa.']],
        ide: DO, steps: ['Pisahkan menjadi dua deret.', '$\\sum\\frac{n}{' + k + '^{n}}=\\frac{' + k + '}{' + (k - 1) ** 2 + '}$ dan $\\sum\\frac{1}{' + k + '^{n}}=\\frac{1}{' + (k - 1) + '}$.', 'Gabungkan dengan koefisien $' + a + '$ dan $' + b + '$: $' + qt(ans) + '$.'], hints: HDO, cara: 'menjumlah 200 suku', cek: () => deret((n) => (a * n + b) / k ** n) }); } ],
    3: [
      (r) => { const c = r.int(1, 8), k = r.int(2, 9), ans = q(c * k * (k + 1), (k - 1) ** 3), atas = ko(c, 'n^{2}');
        return soal(r, { stem: 'Hitung $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{' + atas + '}{' + k + '^{n}}$.', ans,
          alasan: 'Dengan $x=\\frac{1}{' + k + '}$: $' + c + '\\cdot\\frac{x(1+x)}{(1-x)^{3}}=' + qt(ans) + '$.',
          mist: [[q(c * k, (k - 1) ** 2), 'Itu $\\sum n x^{n}$; pangkat dua belum dipakai.'], [q(c * k * k, (k - 1) ** 3), 'Faktor $(1+x)$ terlupa.'], [q(c * k * (k + 1), (k - 1) ** 2), 'Penyebutnya berpangkat tiga.'], [q(c * (k + 1), (k - 1) ** 3), 'Faktor $x$ keliru.'], [q(c, k), 'Itu hanya suku pertama.']],
          ide: DO, steps: ['Turunkan $\\sum n x^{n}=\\frac{x}{(1-x)^{2}}$ sekali lagi lalu kalikan $x$.', '$\\sum n^{2}x^{n}=\\frac{x(1+x)}{(1-x)^{3}}$.', 'Masukkan $x=\\frac{1}{' + k + '}$ dan kalikan $' + c + '$: $' + qt(ans) + '$.'], hints: HDO, cara: 'menjumlah 200 suku', cek: () => deret((n) => c * n * n / k ** n) }); },
      (r) => { const c = r.int(1, 8), k = r.int(2, 9), ans = q(2 * c * k * k, (k - 1) ** 3), atas = c === 1 ? 'n(n+1)' : c + 'n(n+1)';
        return soal(r, { stem: 'Hitung $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{' + atas + '}{' + k + '^{n}}$.', ans,
          alasan: '$\\sum n(n+1)x^{n}=\\frac{2x}{(1-x)^{3}}$; dengan $x=\\frac{1}{' + k + '}$ hasilnya $' + qt(ans) + '$.',
          mist: [[q(c * k * (k + 1), (k - 1) ** 3), 'Itu hanya bagian $\\sum n^{2}x^{n}$.'], [q(c * k * k, (k - 1) ** 3), 'Faktor $2$ terlupa.'], [q(2 * c * k, (k - 1) ** 2), 'Penyebutnya berpangkat tiga.'], [q(2 * c, k), 'Itu hanya suku pertama.'], [q(2 * c * k, (k - 1) ** 3), 'Faktor $k$ pada pembilang keliru.']],
          ide: DO, steps: ['Tulis $n(n+1)=n^{2}+n$.', '$\\sum (n^{2}+n)x^{n}=\\frac{x(1+x)}{(1-x)^{3}}+\\frac{x}{(1-x)^{2}}=\\frac{2x}{(1-x)^{3}}$.', 'Masukkan $x=\\frac{1}{' + k + '}$ dan kalikan $' + c + '$: $' + qt(ans) + '$.'], hints: HDO, cara: 'menjumlah 200 suku', cek: () => deret((n) => c * n * (n + 1) / k ** n) }); },
    ],
  });

  // ------------------------------------------------------------ mul-garis
  const MG = 'Integral garis medan $\\mathbf F$ dihitung dengan memparameterkan lintasan: $\\int_C\\mathbf F\\cdot d\\mathbf r=\\int(P\\,x\'+Q\\,y\')\\,dt$.';
  const HMG = ['Parameterkan lintasan.', 'Ganti $x$, $y$, $dx$, $dy$ dengan parameter.', 'Integralkan terhadap parameter.'];
  wrap('mul-garis', {
    2: [ (r) => { const a = r.int(1, 6), b = r.int(1, 6), k = r.int(1, 4), ans = q((a + 2 * b) * k ** 3, 3), P = ko(a, 'y'), Qx = ko(b, 'x');
      return soal(r, { stem: 'Hitung $\\displaystyle\\int_C ' + P + '\\,dx+' + Qx + '\\,dy$ dengan $C$ parabola $y=x^{2}$ dari $(0,0)$ ke $(' + k + ',' + k * k + ')$.', ans,
        alasan: 'Dengan $x=t$, $y=t^{2}$: $\\int_0^{' + k + '}(' + a + 't^{2}+' + 2 * b + 't^{2})\\,dt=' + qt(ans) + '$.',
        mist: [[q((a + b) * k ** 3, 3), '$dy=2t\\,dt$, faktor $2$ terlupa.'], [q((a + b) * k ** 3), 'Itu bila lintasannya tidak diperhatikan.'], [q((2 * a + b) * k ** 3, 3), '$a$ dan $b$ tertukar.'], [q((a + 2 * b) * k ** 2, 2), 'Pangkat setelah integral keliru.'], [q((a + b) * k ** 3, 2), 'Lintasan dianggap garis lurus.']],
        ide: MG, steps: ['Parameter: $x=t$, $y=t^{2}$, $0\\le t\\le ' + k + '$; $dx=dt$, $dy=2t\\,dt$.', 'Integran menjadi $' + (a + 2 * b) + 't^{2}\\,dt$.', 'Integral: $' + (a + 2 * b) + '\\cdot\\frac{' + k + '^{3}}{3}=' + qt(ans) + '$.'], hints: HMG, cara: 'mengintegralkan sepanjang parabola', cek: () => int((t) => a * t * t + b * t * 2 * t, 0, k) }); } ],
    3: [ (r) => { const p = r.int(1, 6), s = r.pick([1, 2, 3, 4, 5, 6, 7].filter((z) => z !== p)), R = r.int(1, 6), ans = mul(q((s - p) * R * R), PI);
      return soal(r, { stem: 'Gunakan teorema Green: hitung $\\displaystyle\\oint_C ' + ko(p, 'y') + '\\,dx+' + ko(s, 'x') + '\\,dy$, dengan $C$ lingkaran $x^{2}+y^{2}=' + R * R + '$ berlawanan arah jarum jam.', ans,
        alasan: '$\\iint(Q_x-P_y)\\,dA=(' + s + '-' + p + ')\\cdot\\pi\\cdot' + R * R + '=' + tx(ans) + '$.',
        mist: [[mul(q((s + p) * R * R), PI), '$P_y$ dikurangkan, bukan ditambahkan.'], [mul(q((p - s) * R * R), PI), 'Urutannya $Q_x-P_y$.'], [mul(q((s - p) * R), PI), 'Luas cakram $\\pi R^{2}$, bukan $\\pi R$.'], [mul(q(2 * (s - p) * R), PI), 'Itu memakai keliling, bukan luas.'], [q((s - p) * R * R), 'Faktor $\\pi$ terlupa.']],
        ide: 'Teorema Green mengubah integral keliling tertutup menjadi integral luas: $\\oint P\\,dx+Q\\,dy=\\iint(Q_x-P_y)\\,dA$.', steps: ['$P=' + ko(p, 'y') + '$, $Q=' + ko(s, 'x') + '$.', '$Q_x-P_y=' + (s - p) + '$ (konstan).', 'Kalikan dengan luas cakram $\\pi\\cdot' + R * R + '$: $' + tx(ans) + '$.'], hints: ['Cari $P$ dan $Q$.', 'Hitung $Q_x-P_y$.', 'Kalikan dengan luas daerah.'], cara: 'mengintegralkan langsung sepanjang lingkaran', cek: () => int((t) => p * R * Math.sin(t) * (-R * Math.sin(t)) + s * R * Math.cos(t) * R * Math.cos(t), 0, 2 * Math.PI) }); } ],
  });

  // ------------------------------------------------------------ tur-arc
  const TA = '$(\\arctan u)\'=\\dfrac{u\'}{1+u^{2}}$: turunkan bagian dalamnya dulu, lalu bagi dengan $1+u^{2}$.';
  const HTA = ['Kenali fungsi dalam $u$.', 'Pakai $(\\arctan u)\'=\\frac{u\'}{1+u^{2}}$.', 'Masukkan nilai $x$.'];
  const titik = [[1, 1], [2, 1], [3, 1], [1, 2], [1, 3]];
  wrap('tur-arc', {
    2: [ (r) => { const c = r.int(1, 5), a = r.int(1, 6), [pn, pd] = r.pick(titik), x0 = q(pn, pd), u = x0.mul(q(a)), ans = q(c * a).div(q(1).add(u.mul(u))), f = (c === 1 ? '' : c) + '\\arctan(' + ko(a, 'x') + ')';
      return soal(r, { stem: 'Jika $f(x)=' + f + '$, tentukan $f\'(' + qt(x0) + ')$.', ans,
        alasan: '$f\'(x)=\\dfrac{' + c * a + '}{1+(' + ko(a, 'x') + ')^{2}}$, sehingga nilainya $' + qt(ans) + '$.',
        mist: [[q(c).div(q(1).add(u.mul(u))), 'Faktor turunan dalam $' + a + '$ terlupa.'], [q(c * a).div(q(1).add(x0.mul(x0))), '$' + a + '$ di dalam kuadrat terlupa.'], [q(c * a).div(q(1).add(u)), 'Penyebutnya $1+u^{2}$, bukan $1+u$.'], [q(c * a), 'Penyebut $1+u^{2}$ terlupa.'], [q(1).div(q(1).add(u.mul(u))), 'Koefisien $' + c + '$ dan $' + a + '$ hilang.']],
        ide: TA, steps: ['Fungsi dalam $u=' + ko(a, 'x') + '$ dengan $u\'=' + a + '$.', '$f\'(x)=\\frac{' + c * a + '}{1+' + a * a + 'x^{2}}$.', 'Di $x=' + qt(x0) + '$: $' + qt(ans) + '$.'], hints: HTA, cara: 'menurunkan secara numerik', cek: () => turun((x) => c * Math.atan(a * x), x0.v) }); } ],
    3: [
      (r) => { const c = r.int(1, 4), a = r.int(1, 6), x0 = r.int(1, 3), ans = q(2 * c * a * x0, 1 + a * a * x0 ** 4), f = (c === 1 ? '' : c) + '\\arctan(' + ko(a, 'x^{2}') + ')';
        return soal(r, { stem: 'Jika $f(x)=' + f + '$, tentukan $f\'(' + x0 + ')$.', ans,
          alasan: '$f\'(x)=\\dfrac{' + 2 * c * a + 'x}{1+' + a * a + 'x^{4}}$, sehingga $f\'(' + x0 + ')=' + qt(ans) + '$.',
          mist: [[q(c, 1 + a * a * x0 ** 4), 'Turunan fungsi dalam $' + 2 * a + 'x$ terlupa.'], [q(2 * c * a * x0, 1 + a * x0 * x0), 'Fungsi dalam harus dikuadratkan di penyebut.'], [q(c * a * x0, 1 + a * a * x0 ** 4), 'Turunan $x^{2}$ adalah $2x$.'], [q(2 * c * a * x0, 1 + a * a * x0 ** 2), 'Kuadrat dari $x^{2}$ adalah $x^{4}$.'], [q(2 * c * a * x0), 'Penyebutnya terlupa.']],
          ide: TA, steps: ['$u=' + ko(a, 'x^{2}') + '$ dengan $u\'=' + 2 * a + 'x$.', '$f\'(x)=\\frac{' + 2 * c * a + 'x}{1+' + a * a + 'x^{4}}$.', 'Di $x=' + x0 + '$: $' + qt(ans) + '$.'], hints: HTA, cara: 'menurunkan secara numerik', cek: () => turun((x) => c * Math.atan(a * x * x), x0) }); },
      (r) => { const c = r.int(1, 6), n = r.int(2, 7), ans = add(mul(q(c * n, 4), PI), q(c, 2)), f = (c === 1 ? '' : c) + 'x^{' + n + '}\\arctan x';
        return soal(r, { stem: 'Jika $f(x)=' + f + '$, tentukan $f\'(1)$.', ans,
          alasan: 'Aturan hasil kali: $f\'(1)=' + c + '\\left(' + n + '\\cdot\\frac\\pi4+\\frac12\\right)=' + tx(ans) + '$.',
          mist: [[mul(q(c * n, 4), PI), 'Suku kedua aturan hasil kali terlupa.'], [q(c, 2), 'Suku pertama aturan hasil kali terlupa.'], [mul(q(c * n, 2), PI), '$\\arctan 1=\\frac\\pi4$, bukan $\\frac\\pi2$.'], [add(mul(q(c * n, 4), PI), q(c)), '$\\frac{1}{1+x^{2}}$ di $x=1$ bernilai $\\frac12$.'], [add(mul(q(c, 4), PI), q(c, 2)), 'Faktor pangkat $' + n + '$ terlupa.']],
          ide: 'Ini hasil kali dua fungsi: $(uv)\'=u\'v+uv\'$.', steps: ['$u=' + ko(c, 'x^{' + n + '}') + '$ dan $v=\\arctan x$.', '$f\'=' + ko(c * n, 'x^{' + (n - 1) + '}') + '\\arctan x+\\frac{' + ko(c, 'x^{' + n + '}') + '}{1+x^{2}}$.', 'Di $x=1$: $' + tx(ans) + '$.'], hints: ['Pakai aturan hasil kali.', 'Ingat $\\arctan 1=\\frac\\pi4$.', 'Ingat $(\\arctan x)\'=\\frac{1}{1+x^{2}}$.'], cara: 'menurunkan secara numerik', cek: () => turun((x) => c * x ** n * Math.atan(x), 1) }); },
    ],
  });

  // ------------------------------------------------------------ mul-kritis
  const MK = 'Di titik kritis, kedua turunan parsial bernilai nol: $f_x=0$ dan $f_y=0$.';
  const HMK = ['Hitung $f_x$ dan $f_y$.', 'Selesaikan $f_x=0$ dan $f_y=0$.', 'Masukkan titiknya ke $f$.'];
  wrap('mul-kritis', {
    1: [ (r) => { const a = r.int(1, 4), b = r.int(1, 4), h = r.pick([-3, -2, -1, 1, 2, 3]), k = r.pick([-3, -2, -1, 1, 2, 3]), d = r.int(-5, 8), ans = q(d - a * h * h - b * k * k);
      const f = ko(a, 'x^{2}') + '+' + ko(b, 'y^{2}') + (h < 0 ? '+' : '-') + Math.abs(2 * a * h) + 'x' + (k < 0 ? '+' : '-') + Math.abs(2 * b * k) + 'y' + tmb(d);
      return soal(r, { stem: 'Tentukan nilai minimum $f(x,y)=' + f + '$.', ans,
        alasan: 'Titik kritisnya $(' + h + ',' + k + ')$ dan $f=' + qt(ans) + '$.',
        mist: [[q(d), 'Itu $f(0,0)$, bukan nilai di titik kritis.'], [q(d + a * h * h + b * k * k), 'Tanda saat melengkapkan kuadrat terbalik.'], [q(h + k), 'Itu jumlah koordinat titik kritis, bukan nilai $f$.'], [q(d - a * h * h), 'Kontribusi arah $y$ terlupa.'], [q(d - b * k * k), 'Kontribusi arah $x$ terlupa.'], [q(d - h * h - k * k), 'Koefisien kuadrat terlupa.']],
        ide: MK + ' Karena kedua koefisien kuadrat positif, titik itu minimum.', steps: ['$f_x=' + 2 * a + 'x' + (h < 0 ? '+' : '-') + Math.abs(2 * a * h) + '=0$, jadi $x=' + h + '$.', '$f_y=' + 2 * b + 'y' + (k < 0 ? '+' : '-') + Math.abs(2 * b * k) + '=0$, jadi $y=' + k + '$.', '$f(' + h + ',' + k + ')=' + qt(ans) + '$.'], hints: HMK, cara: 'menghitung $f$ di sekitar titik kritis', cek: () => { const fn = (x, y) => a * x * x + b * y * y - 2 * a * h * x - 2 * b * k * y + d; let m = Infinity; for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) m = Math.min(m, fn(h + i / 10, k + j / 10)); return m; } }); } ],
    3: [ (r) => { const a = r.int(1, 4), c = r.int(1, 4), d = r.int(-5, 5), ans = q(d - c * a ** 3), isi = 'x^{3}+y^{3}-' + 3 * a + 'xy', f = (c === 1 ? isi : c + '(' + isi + ')') + tmb(d);
      return soal(r, { stem: 'Tentukan nilai minimum lokal $f(x,y)=' + f + '$.', ans,
        alasan: 'Titik kritisnya $(0,0)$ (pelana) dan $(' + a + ',' + a + ')$ (minimum lokal), dengan $f(' + a + ',' + a + ')=' + qt(ans) + '$.',
        mist: [[q(d), 'Itu nilai di $(0,0)$ yang merupakan titik pelana.'], [q(d + c * a ** 3), 'Tanda nilai di titik kritis terbalik.'], [q(-(a ** 3)), 'Koefisien luar dan konstanta terlupa.'], [q(d - 3 * c * a ** 3), 'Suku $x^{3}+y^{3}$ belum ikut dijumlahkan.'], [q(a), 'Itu koordinat titiknya, bukan nilai $f$.'], [q(d + 2 * c * a ** 3), 'Suku $xy$ terlupa.']],
        ide: MK + ' Uji $D=f_{xx}f_{yy}-f_{xy}^{2}$ membedakan pelana ($D<0$) dari minimum ($D>0$, $f_{xx}>0$).', steps: ['$f_x=0$ dan $f_y=0$ memberi $x^{2}=' + ko(a, 'y') + '$ dan $y^{2}=' + ko(a, 'x') + '$.', 'Solusinya $(0,0)$ dan $(' + a + ',' + a + ')$.', 'Di $(' + a + ',' + a + ')$: $D>0$ dan $f_{xx}>0$, jadi minimum: $' + qt(ans) + '$.'], hints: HMK, cara: 'mencari nilai terkecil di sekitar titik kritis', cek: () => { let m = Infinity; for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) { const x = a + i / 100, y = a + j / 100; m = Math.min(m, c * (x ** 3 + y ** 3 - 3 * a * x * y) + d); } return m; } }); } ],
  });

  // ------------------------------------------------------------ pd-eksak
  wrap('pd-eksak', {
    3: [ (r) => { const a = r.int(1, 6), b = r.int(1, 6), x0 = r.int(1, 3), y0 = r.pick([-2, -1, 1, 2, 3]), ans = q(x0 ** 3 * y0 * y0 + a * x0 + b * y0);
      return soal(r, { stem: 'Kurva solusi $(3x^{2}y^{2}+' + a + ')\\,dx+(2x^{3}y+' + b + ')\\,dy=0$ yang melalui $(' + x0 + ',' + y0 + ')$ berbentuk $\\psi(x,y)=C$, dengan $\\psi(0,0)=0$. Tentukan $C$.', ans,
        alasan: '$\\psi=x^{3}y^{2}+' + ko(a, 'x') + '+' + ko(b, 'y') + '$, sehingga $C=' + qt(ans) + '$.',
        mist: [[q(x0 ** 3 * y0 * y0 + a * x0), 'Suku $' + ko(b, 'y') + '$ dari $h(y)$ terlupa.'], [q(x0 ** 3 * y0 * y0 + b * y0), 'Suku $' + ko(a, 'x') + '$ terlupa.'], [q(2 * x0 ** 3 * y0 * y0 + a * x0 + b * y0), 'Suku $x^{3}y^{2}$ terhitung dua kali.'], [q(x0 ** 3 * y0 * y0), 'Suku linear terlupa.'], [q(x0 ** 2 * y0 * y0 + a * x0 + b * y0), 'Antiturunan $3x^{2}$ adalah $x^{3}$.'], [q(3 * x0 ** 2 * y0 * y0 + a), 'Itu nilai $M$, bukan $\\psi$.']],
        ide: 'PD eksak berarti ada fungsi $\\psi$ dengan $\\psi_x=M$ dan $\\psi_y=N$; solusinya kurva ketinggian $\\psi=C$.', steps: ['Cek: $M_y=6x^{2}y=N_x$, jadi eksak.', '$\\psi=\\int M\\,dx=x^{3}y^{2}+' + ko(a, 'x') + '+h(y)$; dari $\\psi_y=N$ diperoleh $h(y)=' + ko(b, 'y') + '$.', 'Masukkan $(' + x0 + ',' + y0 + ')$: $C=' + qt(ans) + '$.'], hints: ['Uji $M_y=N_x$.', 'Integralkan $M$ terhadap $x$.', 'Tentukan $h(y)$, lalu masukkan titik.'], cara: 'mengintegralkan $M\\,dx+N\\,dy$ dari $(0,0)$ ke titik itu', cek: () => int((x) => a, 0, x0) + int((y) => 2 * x0 ** 3 * y + b, 0, y0) }); } ],
  });

  // ------------------------------------------------------------ apl-luas
  const LU = 'Luas di antara dua kurva: integralkan (atas $-$ bawah) dari titik potong kiri sampai kanan.';
  const HLU = ['Cari titik potong kedua kurva.', 'Tentukan kurva mana yang di atas.', 'Integralkan selisihnya.'];
  wrap('apl-luas', {
    3: [
      (r) => { const c = r.int(1, 4), p = r.int(-4, 3), s = p + r.int(1, 6), ans = q(c * (s - p) ** 3, 6), garis = c * (p + s), kons = -c * p * s;
        const g = (garis === 0 ? '' : ko(garis, 'x')) + (kons === 0 ? '' : garis === 0 ? String(kons) : tmb(kons));
        return soal(r, { stem: 'Tentukan luas daerah yang dibatasi parabola $y=' + ko(c, 'x^{2}') + '$ dan garis $y=' + (g || '0') + '$.', ans,
          alasan: 'Titik potong $x=' + p + '$ dan $x=' + s + '$; luas $=\\frac{' + c + '(' + s + '-' + par(p) + ')^{3}}{6}=' + qt(ans) + '$.',
          mist: [[q(c * (s - p) ** 3, 3), 'Itu hasil bila salah satu suku antiturunan hilang.'], [q(c * (s - p) ** 2, 2), 'Pangkat setelah integrasi keliru.'], [q(c * (s - p) ** 3, 2), 'Pembagi $6$ keliru menjadi $2$.'], [q(c * Math.abs(s ** 3 - p ** 3), 3), 'Itu luas di bawah parabola saja.'], [ans.neg(), 'Luas tidak boleh negatif: atas dikurangi bawah.']],
          ide: LU, steps: ['Samakan: $' + ko(c, 'x^{2}') + '=' + (g || '0') + '$, memberi $x=' + p + '$ atau $x=' + s + '$.', 'Di antara keduanya garis berada di atas parabola.', '$A=\\int_{' + p + '}^{' + s + '}\\left[' + (g || '0') + '-' + ko(c, 'x^{2}') + '\\right]dx=' + qt(ans) + '$.'], hints: HLU, cara: 'mengintegralkan selisih secara numerik', cek: () => int((x) => garis * x + kons - c * x * x, p, s) }); },
      (r) => { const c = r.int(1, 8), a = r.int(1, 6), ans = q(c * a ** 4, 2), f = ko(c, 'x^{3}') + '-' + ko(c * a * a, 'x');
        return soal(r, { stem: 'Tentukan luas total daerah antara kurva $y=' + f + '$ dan sumbu-$x$.', ans,
          alasan: 'Akar di $-' + a + ',0,' + a + '$; dua bagian sama luas, total $' + qt(ans) + '$.',
          mist: [[q(c * a ** 4, 4), 'Baru satu dari dua bagian yang dihitung.'], [q(0), 'Integral bertanda saling meniadakan; luas memakai nilai mutlak.'], [q(c * a ** 4), 'Faktor $\\frac14$ dan $\\frac12$ keliru digabung.'], [q(c * a ** 4, 8), 'Terbagi dua berlebihan.'], [q(3 * c * a ** 4, 2), 'Tanda saat mengurangkan antiturunan keliru.']],
          ide: LU + ' Kalau kurva memotong sumbu, pecah di tiap akar.', steps: ['Faktorkan: $' + ko(c, 'x') + '(x-' + a + ')(x+' + a + ')$.', 'Fungsinya ganjil, jadi luas kiri = luas kanan $=\\frac{' + c * a ** 4 + '}{4}$.', 'Total: $' + qt(ans) + '$.'], hints: HLU, cara: 'mengintegralkan tiap bagian', cek: () => int((x) => c * x ** 3 - c * a * a * x, -a, 0) - int((x) => c * x ** 3 - c * a * a * x, 0, a) }); },
    ],
  });

  // ------------------------------------------------------------ apl-mvt
  const MV = 'Teorema Nilai Rata-rata: ada $c$ di dalam selang dengan $f\'(c)=\\dfrac{f(b)-f(a)}{b-a}$.';
  const HMV = ['Hitung gradien rata-rata.', 'Turunkan $f$.', 'Selesaikan $f\'(c)=$ gradien itu dan pilih $c$ di dalam selang.'];
  wrap('apl-mvt', {
    2: [ (r) => { const k = r.int(1, 5), m = r.int(-6, 6), a = r.int(-5, 3), b = a + r.int(2, 6), ans = q(a + b, 2), f = ko(k, 'x^{2}') + (m === 0 ? '' : (m < 0 ? '-' : '+') + ko(Math.abs(m), 'x'));
      const g = k * (a + b) + m;
      return soal(r, { stem: 'Untuk $f(x)=' + f + '$ pada $[' + a + ',' + b + ']$, tentukan $c$ yang dijamin Teorema Nilai Rata-rata.', ans,
        alasan: 'Gradien rata-rata $=' + g + '$, lalu $f\'(c)=' + 2 * k + 'c' + tmb(m) + '=' + g + '$ memberi $c=' + qt(ans) + '$.',
        mist: [[q(g), 'Itu gradien rata-ratanya, bukan $c$.'], [q(b - a, 2), 'Itu setengah panjang selang, bukan titik tengahnya.'], [q(a + b), 'Titik tengah perlu dibagi $2$.'], [q(a), 'Itu ujung selang; $c$ harus di dalam.'], [q(b), 'Itu ujung selang; $c$ harus di dalam.'], [q(g, 2 * k), 'Konstanta $' + m + '$ pada $f\'$ belum dipindahkan.']],
        ide: MV, steps: ['Gradien rata-rata: $\\frac{f(' + b + ')-f(' + a + ')}{' + (b - a) + '}=' + g + '$.', '$f\'(x)=' + 2 * k + 'x' + tmb(m) + '$.', '$f\'(c)=' + g + '$ memberi $c=' + qt(ans) + '$.'], hints: HMV, cara: 'mencari titik yang turunannya sama dengan gradien rata-rata', cek: () => { const fn = (x) => k * x * x + m * x, s = (fn(b) - fn(a)) / (b - a); const d0 = turun(fn, a), d1 = turun(fn, b); return a + (s - d0) * (b - a) / (d1 - d0); } }); } ],
    3: [
      (r) => { const k = r.int(1, 6), m = r.int(1, 5), n = m + r.int(1, 5), a = m * m, b = n * n, ans = q(m * n);
        return soal(r, { stem: 'Untuk $f(x)=\\dfrac{' + k + '}{x}$ pada $[' + a + ',' + b + ']$, tentukan $c$ yang dijamin Teorema Nilai Rata-rata.', ans,
          alasan: '$f\'(c)=-\\frac{' + k + '}{c^{2}}=-\\frac{' + k + '}{' + a * b + '}$, jadi $c=' + m * n + '$.',
          mist: [[q(a + b, 2), 'Titik tengah hanya berlaku untuk fungsi kuadrat.'], [q(a * b), 'Itu $c^{2}$; belum diakarkan.'], [q(-m * n), '$c$ harus berada di dalam selang (positif).'], [q(m + n, 2), 'Itu rata-rata dari akar kedua ujung.'], [q(b - a), 'Itu panjang selang.']],
          ide: MV, steps: ['Gradien rata-rata: $\\frac{' + k + '/' + b + '-' + k + '/' + a + '}{' + (b - a) + '}=-\\frac{' + k + '}{' + a * b + '}$.', '$f\'(x)=-\\frac{' + k + '}{x^{2}}$.', '$c^{2}=' + a * b + '$, pilih yang positif: $c=' + qt(ans) + '$.'], hints: HMV, cara: 'menghitung akar positif dari persamaan gradien', cek: () => Math.sqrt(-k / ((k / b - k / a) / (b - a))) }); },
      (r) => { const k = r.int(1, 6), m = r.int(0, 4), n = m + r.int(1, 6), a = m * m, b = n * n, ans = q((m + n) ** 2, 4);
        return soal(r, { stem: 'Untuk $f(x)=' + ko(k, '\\sqrt{x}') + '$ pada $[' + a + ',' + b + ']$, tentukan $c$ yang dijamin Teorema Nilai Rata-rata.', ans,
          alasan: '$\\frac{' + k + '}{2\\sqrt c}=\\frac{' + k + '}{' + (m + n) + '}$, jadi $\\sqrt c=\\frac{' + (m + n) + '}{2}$ dan $c=' + qt(ans) + '$.',
          mist: [[q(a + b, 2), 'Titik tengah hanya berlaku untuk fungsi kuadrat.'], [q(m + n, 2), 'Itu $\\sqrt c$; belum dikuadratkan.'], [q((m + n) ** 2), 'Faktor $2$ dari turunan akar terlupa.'], [q(m * n), 'Itu untuk fungsi $\\frac1x$.'], [q(b - a, 2), 'Itu setengah panjang selang.']],
          ide: MV, steps: ['Gradien rata-rata: $\\frac{' + k * n + '-' + k * m + '}{' + (b - a) + '}=\\frac{' + k + '}{' + (m + n) + '}$.', '$f\'(x)=\\frac{' + k + '}{2\\sqrt x}$.', 'Samakan: $c=' + qt(ans) + '$.'], hints: HMV, cara: 'menyelesaikan persamaan gradien', cek: () => (k / (2 * ((k * n - k * m) / (b - a)))) ** 2 }); },
    ],
  });

  // ------------------------------------------------------------ pd-terpisah
  const PT = 'Pisahkan peubah: semua yang memuat $y$ di ruas kiri, semua $x$ di ruas kanan, lalu integralkan keduanya.';
  const HPT = ['Pisahkan $y$ dan $x$.', 'Integralkan kedua ruas.', 'Pakai syarat awal untuk konstanta.'];
  wrap('pd-terpisah', {
    2: [ (r) => { const c = r.int(1, 6), n = r.int(1, 2), y0 = r.int(1, 5), t = r.int(1, 3), ans = q(y0 * y0).add(q(2 * c * t ** (n + 1), n + 1)), kanan = ko(c, n === 1 ? 'x' : 'x^{2}');
      return soal(r, { stem: 'Jika $\\dfrac{dy}{dx}=\\dfrac{' + kanan + '}{y}$ dan $y(0)=' + y0 + '$, tentukan nilai $y^{2}$ saat $x=' + t + '$.', ans,
        alasan: '$y^{2}=' + y0 * y0 + '+\\frac{' + 2 * c + 'x^{' + (n + 1) + '}}{' + (n + 1) + '}$, sehingga nilainya $' + qt(ans) + '$.',
        mist: [[q(2 * c * t ** (n + 1), n + 1), 'Konstanta dari syarat awal terlupa.'], [q(y0 * y0).add(q(c * t ** (n + 1), n + 1)), 'Faktor $2$ dari $\\int y\\,dy=\\frac{y^{2}}{2}$ terlupa.'], [q(y0).add(q(2 * c * t ** (n + 1), n + 1)), 'Syarat awal harus masuk sebagai $y_0^{2}$.'], [q(y0 * y0 + 2 * c * t ** (n + 1)), 'Pembagi dari antiturunan $x^{' + n + '}$ terlupa.'], [q(y0 * y0 + c * t ** n), 'Ruas kanan belum diintegralkan.']],
        ide: PT, steps: ['$y\\,dy=' + kanan + '\\,dx$.', '$\\frac{y^{2}}{2}=\\int ' + kanan + '\\,dx+C$.', 'Dengan $y(0)=' + y0 + '$, di $x=' + t + '$: $y^{2}=' + qt(ans) + '$.'], hints: HPT, cara: 'mengintegralkan $2y\\,y\'$ secara numerik', cek: () => y0 * y0 + int((x) => 2 * c * x ** n, 0, t) }); } ],
    3: [ (r) => { const y0 = r.int(1, 6), c = r.int(1, 6), t = r.int(1, 4), ans = q(1).div(q(1, y0).add(q(c * t * t, 2))), kanan = ko(c, 'x');
      return soal(r, { stem: 'Jika $\\dfrac{dy}{dx}=-' + kanan + 'y^{2}$ dan $y(0)=' + y0 + '$, tentukan $y(' + t + ')$.', ans,
        alasan: '$\\frac1y=\\frac{1}{' + y0 + '}+\\frac{' + c + 'x^{2}}{2}$, sehingga $y(' + t + ')=' + qt(ans) + '$.',
        mist: [[q(1).div(q(1, y0).add(q(c * t * t))), 'Faktor $\\frac12$ dari $\\int x\\,dx$ terlupa.'], [q(2, c * t * t), 'Konstanta dari syarat awal terlupa.'], [q(1, y0).add(q(c * t * t, 2)), 'Itu $\\frac1y$; belum dibalik.'], [q(y0).sub(q(c * t * t, 2)), '$\\int y^{-2}dy$ bukan $y$.'], [q(y0), 'Itu nilai awal.']],
        ide: PT, steps: ['$\\frac{dy}{y^{2}}=-' + kanan + '\\,dx$.', '$-\\frac1y=-\\frac{' + c + 'x^{2}}{2}+C$, dengan $C=-\\frac{1}{' + y0 + '}$.', '$y(' + t + ')=' + qt(ans) + '$.'], hints: HPT, cara: 'memecahkan PD secara numerik (Runge-Kutta)', cek: () => { let y = y0, x = 0; const h = t / 20000, f = (x1, y1) => -c * x1 * y1 * y1; for (let i = 0; i < 20000; i++) { const k1 = f(x, y), k2 = f(x + h / 2, y + h * k1 / 2), k3 = f(x + h / 2, y + h * k2 / 2), k4 = f(x + h, y + h * k3); y += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; x += h; } return y; } }); } ],
  });

  // ------------------------------------------------------------ tur-hiperbolik
  const TH = 'Pada $x=\\ln a$ berlaku $e^{x}=a$, sehingga $\\sinh$ dan $\\cosh$ berubah menjadi pecahan biasa.';
  const HTH = ['Turunkan dulu fungsinya.', 'Tulis $\\sinh$ dan $\\cosh$ dalam eksponen.', 'Masukkan $e^{\\ln a}=a$.'];
  wrap('tur-hiperbolik', {
    2: [ (r) => { const jenis = r.pick(['cosh', 'sinh']), c = r.int(1, 5), k = r.int(1, 3), a = r.int(2, 5), p = a ** k, tanda = jenis === 'cosh' ? -1 : 1;
      const ans = q(c * k).mul(q(p).add(q(tanda, p))).mul(q(1, 2)), lawan = q(c * k).mul(q(p).sub(q(tanda, p))).mul(q(1, 2)), f = (c === 1 ? '' : c) + '\\' + jenis + '(' + ko(k, 'x') + ')', turunan = jenis === 'cosh' ? 'sinh' : 'cosh';
      return soal(r, { stem: 'Jika $f(x)=' + f + '$, tentukan $f\'(\\ln ' + a + ')$.', ans,
        alasan: '$f\'(x)=' + ko(c * k, '\\' + turunan + '(' + ko(k, 'x') + ')') + '$, sehingga nilainya $' + qt(ans) + '$.',
        mist: [[lawan, 'Tertukar antara $\\sinh$ dan $\\cosh$.'], [ans.div(q(k)), 'Faktor turunan dalam $' + k + '$ terlupa.'], [ans.mul(q(2)), 'Faktor $\\frac12$ pada definisi hiperbolik terlupa.'], [ans.neg(), 'Tidak ada tanda minus seperti pada $\\cos$.'], [q(c * k * p), 'Suku $e^{-x}$ terlupa.']],
        ide: '$(\\sinh u)\'=\\cosh u\\cdot u\'$ dan $(\\cosh u)\'=\\sinh u\\cdot u\'$. ' + TH, steps: ['$f\'(x)=' + ko(c * k, '\\' + turunan + '(' + ko(k, 'x') + ')') + '$.', 'Di $x=\\ln ' + a + '$: $e^{' + ko(k, 'x') + '}=' + p + '$.', 'Hasil: $' + qt(ans) + '$.'], hints: HTH, cara: 'menurunkan secara numerik', cek: () => turun((x) => c * Math[jenis](k * x), Math.log(a)) }); } ],
    3: [ (r) => { const c = r.int(1, 4), k = r.int(1, 3), a = r.int(2, 5), p = a ** (2 * k), ans = q(4 * c * k * p, (p + 1) * (p + 1)), f = (c === 1 ? '' : c) + '\\tanh(' + ko(k, 'x') + ')';
      return soal(r, { stem: 'Jika $f(x)=' + f + '$, tentukan $f\'(\\ln ' + a + ')$.', ans,
        alasan: '$f\'(x)=\\dfrac{' + c * k + '}{\\cosh^{2}(' + ko(k, 'x') + ')}$, sehingga nilainya $' + qt(ans) + '$.',
        mist: [[ans.div(q(k)), 'Faktor turunan dalam $' + k + '$ terlupa.'], [q(c * k * 2 * a ** k, p + 1), 'Penyebutnya $\\cosh^{2}$, bukan $\\cosh$.'], [q(c * k * (p - 1), p + 1), 'Itu nilai $\\tanh$, bukan turunannya.'], [q(c * k).add(ans), 'Turunan $\\tanh u$ adalah $1-\\tanh^{2}u$, bukan $1+\\tanh^{2}u$.'], [ans.div(q(4)), 'Faktor $4$ dari $\\cosh^{2}$ terlupa.']],
        ide: '$(\\tanh u)\'=\\dfrac{u\'}{\\cosh^{2}u}$. ' + TH, steps: ['$f\'(x)=\\frac{' + c * k + '}{\\cosh^{2}(' + ko(k, 'x') + ')}$.', 'Di $\\ln ' + a + '$: $\\cosh=\\frac{' + (p + 1) + '}{' + 2 * a ** k + '}$.', 'Hasil: $' + qt(ans) + '$.'], hints: HTH, cara: 'menurunkan secara numerik', cek: () => turun((x) => c * Math.tanh(k * x), Math.log(a)) }); } ],
  });

  // ------------------------------------------------------------ apl-cakram
  const CK = 'Tiap irisan tegak lurus sumbu putar berbentuk cakram $\\pi R^{2}$ (atau cincin $\\pi(R^{2}-r^{2})$); jumlahkan dengan integral.';
  const HCK = ['Tentukan jari-jari irisan.', 'Kuadratkan lalu kalikan $\\pi$.', 'Integralkan sepanjang sumbu putar.'];
  const cakram = (r, o) => soal(r, Object.assign({ ide: CK, hints: HCK, cara: 'mengintegralkan luas irisan' }, o));
  wrap('apl-cakram', {
    1: [ (r) => { const c = r.int(1, 4), n = r.int(1, 3), a = r.int(1, 4), k = q(c * c * a ** (2 * n + 1), 2 * n + 1), ans = mul(k, PI), f = ko(c, n === 1 ? 'x' : 'x^{' + n + '}');
      return cakram(r, { stem: 'Daerah di bawah $y=' + f + '$ pada $0\\le x\\le ' + a + '$ diputar mengelilingi sumbu-$x$. Tentukan volumenya.', ans,
        alasan: '$V=\\pi\\int_0^{' + a + '}(' + f + ')^{2}dx=' + tx(ans) + '$.',
        mist: [[k, 'Faktor $\\pi$ terlupa.'], [mul(q(c * a ** (n + 1), n + 1), PI), 'Jari-jarinya belum dikuadratkan.'], [mul(q(c * c * a ** (2 * n + 1)), PI), 'Pembagi dari antiturunan terlupa.'], [mul(q(c * c * a ** (2 * n)), PI), 'Itu luas cakram di ujung, bukan volume.'], [mul(q(c * a ** (2 * n + 1), 2 * n + 1), PI), 'Koefisien $' + c + '$ ikut dikuadratkan.']],
        steps: ['Jari-jari cakram $R=' + f + '$.', '$V=\\pi\\int_0^{' + a + '}R^{2}\\,dx$.', 'Hasil: $' + tx(ans) + '$.'], cek: () => int((x) => Math.PI * (c * x ** n) ** 2, 0, a) }); } ],
    2: [ (r) => { const p = r.int(1, 6), s = r.int(1, 6), a = r.int(1, 4), k = q(p * a * a, 2).add(q(s * a)), ans = mul(k, PI), f = '\\sqrt{' + ko(p, 'x') + '+' + s + '}';
      return cakram(r, { stem: 'Daerah di bawah $y=' + f + '$ pada $0\\le x\\le ' + a + '$ diputar mengelilingi sumbu-$x$. Tentukan volumenya.', ans,
        alasan: '$R^{2}=' + ko(p, 'x') + '+' + s + '$, sehingga $V=' + tx(ans) + '$.',
        mist: [[k, 'Faktor $\\pi$ terlupa.'], [mul(q(p * a * a).add(q(s * a)), PI), 'Pembagi $2$ pada antiturunan $x$ terlupa.'], [mul(q(p * a + s), PI), 'Itu luas cakram di ujung, bukan volume.'], [mul(q(p * a * a, 2), PI), 'Suku konstan $' + s + '$ terlupa.'], [mul(q(2).mul(k), PI), 'Itu memakai $2\\pi$ (kulit), padahal cakram memakai $\\pi$.']],
        steps: ['$R^{2}=y^{2}=' + ko(p, 'x') + '+' + s + '$; akarnya hilang.', '$V=\\pi\\int_0^{' + a + '}(' + ko(p, 'x') + '+' + s + ')\\,dx$.', 'Hasil: $' + tx(ans) + '$.'], cek: () => int((x) => Math.PI * (p * x + s), 0, a) }); } ],
    3: [ (r) => { const c = r.int(1, 3), m = r.int(1, 4), d = r.int(1, 8), k = q(2 * c * c * m ** 5, 15).add(q(c * d * m ** 3, 3)), ans = mul(k, PI), atas = ko(c * m, 'x'), bawah = ko(c, 'x^{2}');
      return cakram(r, { stem: 'Daerah antara $y=' + atas + '$ dan $y=' + bawah + '$ diputar mengelilingi garis $y=-' + d + '$. Tentukan volumenya.', ans,
        alasan: 'Cincin: $R=' + atas + '+' + d + '$, $r=' + bawah + '+' + d + '$, pada $0\\le x\\le ' + m + '$; $V=' + tx(ans) + '$.',
        mist: [[mul(q(2 * c * c * m ** 5, 15), PI), 'Itu volume bila diputar mengelilingi sumbu-$x$; geseran $' + d + '$ terlupa.'], [mul(q(c * d * m ** 3, 3), PI), 'Suku kuadrat fungsi terlupa.'], [k, 'Faktor $\\pi$ terlupa.'], [mul(q(c * c * m ** 5, 30), PI), '$(R-r)^{2}$ tidak sama dengan $R^{2}-r^{2}$.'], [mul(q(2 * c * c * m ** 5, 15).add(q(c * d * m ** 3, 6)), PI), 'Suku silang $2dR$ kurang faktor $2$.']],
        steps: ['Titik potong: $x=0$ dan $x=' + m + '$.', 'Jari-jari luar $' + atas + '+' + d + '$, dalam $' + bawah + '+' + d + '$.', '$V=\\pi\\int_0^{' + m + '}(R^{2}-r^{2})\\,dx=' + tx(ans) + '$.'], cek: () => int((x) => Math.PI * ((c * m * x + d) ** 2 - (c * x * x + d) ** 2), 0, m) }); } ],
  });

  // ------------------------------------------------------------ apl-kulit
  const KT = 'Irisan sejajar sumbu putar membentuk kulit tabung: keliling $2\\pi\\times$ jari-jari, dikali tinggi dan tebal.';
  const HKT = ['Tentukan jari-jari kulit (jarak ke sumbu putar).', 'Tentukan tinggi kulit.', 'Integralkan $2\\pi\\cdot$ jari-jari $\\cdot$ tinggi.'];
  const kulit = (r, o) => soal(r, Object.assign({ ide: KT, hints: HKT, cara: 'mengintegralkan luas kulit tabung' }, o));
  wrap('apl-kulit', {
    1: [ (r) => { const c = r.int(1, 6), n = r.int(1, 3), a = r.int(1, 4), k = q(2 * c * a ** (n + 2), n + 2), ans = mul(k, PI), f = ko(c, n === 1 ? 'x' : 'x^{' + n + '}');
      return kulit(r, { stem: 'Daerah di bawah $y=' + f + '$ pada $0\\le x\\le ' + a + '$ diputar mengelilingi sumbu-$y$. Tentukan volumenya.', ans,
        alasan: '$V=2\\pi\\int_0^{' + a + '}x\\cdot ' + f + '\\,dx=' + tx(ans) + '$.',
        mist: [[mul(q(c * a ** (n + 2), n + 2), PI), 'Faktornya $2\\pi$, bukan $\\pi$.'], [mul(q(2 * c * a ** (n + 1), n + 1), PI), 'Jari-jari $x$ terlupa di integran.'], [k, 'Faktor $\\pi$ terlupa.'], [mul(q(c * c * a ** (2 * n + 1), 2 * n + 1), PI), 'Itu volume putaran terhadap sumbu-$x$.'], [mul(q(2 * c * a ** (n + 2)), PI), 'Pembagi antiturunan terlupa.']],
        steps: ['Jari-jari kulit $x$, tinggi $' + f + '$.', '$V=2\\pi\\int_0^{' + a + '}x\\cdot ' + f + '\\,dx$.', 'Hasil: $' + tx(ans) + '$.'], cek: () => int((x) => 2 * Math.PI * x * c * x ** n, 0, a) }); } ],
    2: [ (r) => { const c = r.int(1, 8), a = r.int(1, 6), k = q(c * a ** 4, 6), ans = mul(k, PI), f = ko(c, 'x') + '(' + a + '-x)';
      return kulit(r, { stem: 'Daerah antara $y=' + f + '$ dan sumbu-$x$ diputar mengelilingi sumbu-$y$. Tentukan volumenya.', ans,
        alasan: '$V=2\\pi\\int_0^{' + a + '}x\\cdot ' + f + '\\,dx=' + tx(ans) + '$.',
        mist: [[mul(q(c * a ** 4, 12), PI), 'Faktornya $2\\pi$, bukan $\\pi$.'], [mul(q(c * a ** 3, 3), PI), 'Jari-jari $x$ terlupa.'], [k, 'Faktor $\\pi$ terlupa.'], [mul(q(c * a ** 4, 2), PI), 'Pengurang dari suku $x^{3}$ terlupa.'], [mul(q(c * c * a ** 5, 30), PI), 'Itu volume putaran terhadap sumbu-$x$.']],
        steps: ['Akar: $x=0$ dan $x=' + a + '$.', 'Jari-jari $x$, tinggi $' + f + '$.', '$V=2\\pi\\int_0^{' + a + '}x\\cdot ' + f + '\\,dx=' + tx(ans) + '$.'], cek: () => int((x) => 2 * Math.PI * x * c * x * (a - x), 0, a) }); } ],
    3: [ (r) => { const c = r.int(1, 3), n = r.int(1, 2), a = r.int(1, 4), d = r.int(1, 5), k = q(2 * c * a ** (n + 2), n + 2).add(q(2 * c * d * a ** (n + 1), n + 1)), ans = mul(k, PI), f = ko(c, n === 1 ? 'x' : 'x^{2}');
      return kulit(r, { stem: 'Daerah di bawah $y=' + f + '$ pada $0\\le x\\le ' + a + '$ diputar mengelilingi garis $x=-' + d + '$. Tentukan volumenya.', ans,
        alasan: 'Jari-jari $x+' + d + '$: $V=2\\pi\\int_0^{' + a + '}(x+' + d + ')\\,' + f + '\\,dx=' + tx(ans) + '$.',
        mist: [[mul(q(2 * c * a ** (n + 2), n + 2), PI), 'Jari-jarinya $x+' + d + '$, bukan $x$.'], [mul(q(2 * c * d * a ** (n + 1), n + 1), PI), 'Suku $x$ pada jari-jari terlupa.'], [k, 'Faktor $\\pi$ terlupa.'], [mul(k.div(q(2)), PI), 'Faktornya $2\\pi$, bukan $\\pi$.'], [mul(q(2 * c * a ** (n + 2), n + 2).sub(q(2 * c * d * a ** (n + 1), n + 1)), PI), 'Jari-jari harus $x+' + d + '$, bukan $x-' + d + '$.']],
        steps: ['Jarak ke garis $x=-' + d + '$ adalah $x+' + d + '$.', '$V=2\\pi\\int_0^{' + a + '}(x+' + d + ')\\,' + f + '\\,dx$.', 'Hasil: $' + tx(ans) + '$.'], cek: () => int((x) => 2 * Math.PI * (x + d) * c * x ** n, 0, a) }); } ],
  });

  // ------------------------------------------------------------ apl-busur
  const PB = 'Panjang busur $L=\\int_a^b\\sqrt{1+(f\'(x))^{2}}\\,dx$; soal dipilih agar akarnya bisa disederhanakan.';
  const HPB = ['Cari $f\'(x)$.', 'Sederhanakan $1+f\'(x)^{2}$.', 'Integralkan akarnya.'];
  const busur = (r, o) => soal(r, Object.assign({ ide: PB, hints: HPB, cara: 'mengintegralkan $\\sqrt{1+f\'^{2}}$ secara numerik' }, o));
  wrap('apl-busur', {
    2: [ (r) => { const m = r.int(1, 6), n = m + r.int(1, 5), k = m * m - 1, b = n * n - m * m, C = r.int(0, 4), ans = q(2 * (n ** 3 - m ** 3), 3);
      const isi = k === 0 ? 'x' : '(x+' + k + ')', f = '\\tfrac23 ' + isi + '^{3/2}' + tmb(C);
      return busur(r, { stem: 'Hitung panjang busur $y=' + f + '$ untuk $0\\le x\\le ' + b + '$.', ans,
        alasan: '$\\sqrt{1+f\'^{2}}=\\sqrt{x+' + (k + 1) + '}$, sehingga $L=\\frac23(' + n ** 3 + '-' + m ** 3 + ')=' + qt(ans) + '$.',
        mist: [[q(2 * n ** 3, 3), 'Nilai di batas bawah belum dikurangkan.'], [q(n ** 3 - m ** 3), 'Faktor $\\frac23$ pada antiturunan terlupa.'], [q(2 * (b + k) * b, 3), 'Akar pada integran terlupa.'], [q(b), 'Itu panjang selangnya saja.'], [q(2 * (n * n - m * m), 3), 'Pangkat $\\frac32$ pada antiturunan keliru.']],
        steps: ['$f\'(x)=\\sqrt{' + (k === 0 ? 'x' : 'x+' + k) + '}$.', '$1+f\'^{2}=x+' + (k + 1) + '$.', '$L=\\left[\\tfrac23(x+' + (k + 1) + ')^{3/2}\\right]_0^{' + b + '}=' + qt(ans) + '$.'], cek: () => int((x) => Math.sqrt(1 + (x + k)), 0, b) }); } ],
    3: [
      (r) => { const k = r.int(1, 6), a = r.int(2, 6), C = r.int(0, 4), ans = q(k * (a * a - 1), 2 * a), f = k === 1 ? '\\cosh x' + tmb(C) : k + '\\cosh\\dfrac{x}{' + k + '}' + tmb(C), atas = ko(k, '\\ln ' + a);
        return busur(r, { stem: 'Hitung panjang busur $y=' + f + '$ untuk $0\\le x\\le ' + (k === 1 ? '\\ln ' + a : k + '\\ln ' + a) + '$.', ans,
          alasan: '$\\sqrt{1+\\sinh^{2}}=\\cosh$, sehingga $L=' + ko(k, '\\sinh(\\ln ' + a + ')') + '=' + qt(ans) + '$.',
          mist: [[q(k * (a * a + 1), 2 * a), 'Itu tinggi $\\cosh$, bukan panjang busur ($\\sinh$).'], [q(k * (a * a - 1), a), 'Faktor $\\frac12$ pada definisi $\\sinh$ terlupa.'], [q(a * a - 1, 2 * a), 'Faktor skala $' + k + '$ terlupa.'], [q(k * a), 'Suku $e^{-x}$ terlupa.'], [q(k * (a - 1)), 'Fungsi hiperbolik tidak linear.']],
          steps: ['$f\'(x)=\\sinh' + (k === 1 ? ' x' : '\\frac{x}{' + k + '}') + '$.', '$1+\\sinh^{2}u=\\cosh^{2}u$.', '$L=' + ko(k, '\\sinh(\\ln ' + a + ')') + '=' + qt(ans) + '$ pada batas $x=' + atas + '$.'], cek: () => int((x) => Math.sqrt(1 + Math.sinh(x / k) ** 2), 0, k * Math.log(a)) }); },
      (r) => { const k = r.int(1, 5), b = r.int(2, 6), ans = add(q(b * b - 1, 4 * k), mul(q(k, 2), ln(b))), f = '\\dfrac{x^{2}}{' + 4 * k + '}-' + (k === 1 ? '\\dfrac12' : k === 2 ? '' : '\\dfrac{' + k + '}{2}') + '\\ln x';
        return busur(r, { stem: 'Hitung panjang busur $y=' + f + '$ untuk $1\\le x\\le ' + b + '$.', ans,
          alasan: '$1+f\'^{2}$ adalah kuadrat sempurna, sehingga $L=' + tx(ans) + '$.',
          mist: [[q(b * b - 1, 4 * k), 'Suku logaritma dari antiturunan terlupa.'], [add(q(b * b - 1, 4 * k), mul(q(-k, 2), ln(b))), 'Di dalam akar kuadrat tandanya menjadi penjumlahan.'], [add(q(b * b, 4 * k), mul(q(k, 2), ln(b))), 'Nilai di batas bawah belum dikurangkan.'], [add(q(b * b - 1, 4 * k), mul(q(k), ln(b))), 'Faktor $\\frac12$ pada suku logaritma terlupa.'], [add(q(b * b - 1, 2 * k), mul(q(k, 2), ln(b))), 'Antiturunan $x$ adalah $\\frac{x^{2}}{2}$.']],
          steps: ['$f\'(x)=\\frac{x}{' + 2 * k + '}-\\frac{' + k + '}{2x}$.', '$1+f\'^{2}=\\left(\\frac{x}{' + 2 * k + '}+\\frac{' + k + '}{2x}\\right)^{2}$.', '$L=\\int_1^{' + b + '}\\left(\\frac{x}{' + 2 * k + '}+\\frac{' + k + '}{2x}\\right)dx=' + tx(ans) + '$.'], cek: () => int((x) => Math.sqrt(1 + (x / (2 * k) - k / (2 * x)) ** 2), 1, b) }); },
    ],
  });

  // ------------------------------------------------------------ int-hiperbolik
  const IH = 'Pada $x=\\ln a$ berlaku $e^{x}=a$, sehingga $\\cosh(\\ln a)=\\frac{a+1/a}{2}$ dan $\\sinh(\\ln a)=\\frac{a-1/a}{2}$.';
  const HIH = ['Cari antiturunannya.', 'Masukkan batas atas $\\ln a$ dan batas bawah $0$.', 'Ingat $\\cosh 0=1$ dan $\\sinh 0=0$.'];
  const hiper = (r, o) => soal(r, Object.assign({ ide: IH, hints: HIH, cara: 'mengintegralkan numerik' }, o));
  const hiperDasar = (r, K, C) => {
    const jenis = r.pick(['sinh', 'cosh']), c = r.int(1, C), k = K(r), a = r.int(2, k === 1 ? 8 : 4), p = a ** k;
    const s = q(p).sub(q(1, p)).mul(q(c, 2 * k)), k2 = q(p).add(q(1, p)).sub(q(2)).mul(q(c, 2 * k)), ans = jenis === 'cosh' ? s : k2;
    const f = (c === 1 ? '' : c) + '\\' + jenis + (k === 1 ? ' x' : '(' + ko(k, 'x') + ')'), F = jenis === 'cosh' ? 'sinh' : 'cosh';
    return hiper(r, { stem: 'Hitung $\\displaystyle\\int_0^{\\ln ' + a + '}' + f + '\\,dx$.', ans,
      alasan: 'Antiturunannya $\\frac{' + c + '}{' + k + '}\\' + F + '(' + ko(k, 'x') + ')$, sehingga hasilnya $' + qt(ans) + '$.',
      mist: [[jenis === 'cosh' ? k2 : s, 'Antiturunan $\\sinh$ dan $\\cosh$ tertukar.'], [ans.mul(q(k)), 'Faktor $\\frac{1}{' + k + '}$ dari isi terlupa.'], [ans.mul(q(2)), 'Faktor $\\frac12$ pada definisi hiperbolik terlupa.'], [jenis === 'sinh' ? q(p).add(q(1, p)).mul(q(c, 2 * k)) : ans.neg(), jenis === 'sinh' ? 'Nilai batas bawah $\\cosh 0=1$ belum dikurangkan.' : 'Tanda terbalik.'], [q(c * p, k), 'Suku $e^{-x}$ terlupa.']],
      steps: ['$\\int ' + f + '\\,dx=\\frac{' + c + '}{' + k + '}\\' + F + '(' + ko(k, 'x') + ')+C$.', 'Batas atas: $e^{' + ko(k, 'x') + '}=' + p + '$.', 'Kurangi nilai di $x=0$: $' + qt(ans) + '$.'], cek: () => int((x) => c * Math[jenis](k * x), 0, Math.log(a)) });
  };
  wrap('int-hiperbolik', {
    1: [ (r) => hiperDasar(r, () => 1, 6) ],
    2: [ (r) => hiperDasar(r, (rr) => rr.int(2, 3), 8) ],
    3: [ (r) => { const p = r.int(1, 6), s = r.int(1, 6), a = r.int(2, 5), sh = q(a).sub(q(1, a)).div(q(2)), ch1 = q(a).add(q(1, a)).sub(q(2)).div(q(2)), ans = sh.mul(q(p)).add(ch1.mul(q(s))), f = ko(p, '\\cosh x') + '+' + ko(s, '\\sinh x');
      return hiper(r, { stem: 'Hitung $\\displaystyle\\int_0^{\\ln ' + a + '}(' + f + ')\\,dx$.', ans,
        alasan: 'Antiturunan $' + ko(p, '\\sinh x') + '+' + ko(s, '\\cosh x') + '$; setelah batas dimasukkan diperoleh $' + qt(ans) + '$.',
        mist: [[ch1.mul(q(p)).add(sh.mul(q(s))), 'Antiturunan $\\cosh$ dan $\\sinh$ tertukar.'], [ans.add(q(s)), 'Nilai $\\cosh 0=1$ di batas bawah belum dikurangkan.'], [sh.mul(q(p)).sub(ch1.mul(q(s))), '$\\int\\sinh=\\cosh$, tanpa tanda minus.'], [sh.mul(q(p)), 'Suku $\\sinh$ terlupa.'], [ans.mul(q(2)), 'Faktor $\\frac12$ pada definisi hiperbolik terlupa.']],
        steps: ['$\\int(' + f + ')\\,dx=' + ko(p, '\\sinh x') + '+' + ko(s, '\\cosh x') + '+C$.', 'Di $\\ln ' + a + '$: $\\sinh=' + qt(sh) + '$ dan $\\cosh-1=' + qt(ch1) + '$.', 'Hasil: $' + qt(ans) + '$.'], cek: () => int((x) => p * Math.cosh(x) + s * Math.sinh(x), 0, Math.log(a)) }); } ],
  });
})();

;
