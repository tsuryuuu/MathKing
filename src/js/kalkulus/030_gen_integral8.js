/* gen_integral8.js */
/* gen_integral8.js: int-tak-wajar (integral tak wajar: batas tak hingga dan integran tak terbatas). */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q, G = KC.G, N = KC.num;
  const { X, mul, add, pow, sub, exp, ln, atan, sqrt, neg } = A;
  const q = (n, d = 1) => new Q(n, d), PI = A.PI, C = A.C;
  const qx = (z) => G.qx(Q.c(z));
  const T = (e) => KC.T(G.tidy(e));
  const fmt = (x) => KC.fmt(x, 6);
  const DIVTXT = 'Divergen (tidak ada nilai hingga)';
  const PH = 'mis. 3/4, pi/2, ln(2), atau ketik divergen';
  const numOf = (v) => (v instanceof Q ? v.v : v && v.raw ? v.v : A.constVal(G.tidy(v)));
  const RAW = (tex, v) => ({ raw: true, tex, v });
  const INTU = 'Integral tak wajar adalah integral yang "bermasalah" di salah satu ujungnya: batasnya $\\infty$, atau integrannya meledak di suatu titik. Kita tidak boleh memasukkan $\\infty$ ke rumus seperti bilangan biasa. Sebagai gantinya, hitung integral biasa sampai batas $R$ yang hingga, lalu lihat apa yang terjadi saat $R$ mendekati titik masalahnya: $\\int_a^\\infty f\\,dx=\\lim_{R\\to\\infty}\\int_a^R f\\,dx$. Luas yang membentang tanpa ujung bisa saja berhingga, asalkan tinggi kurva menyusut cukup cepat: $\\frac{1}{x^{2}}$ menyusut cukup cepat (luasnya hingga), sedangkan $\\frac1x$ terlalu lambat (luasnya tak berhingga).';
  const INT = (lo, hi, body) => '\\int_{' + lo + '}^{' + hi + '} ' + body + '\\,dx';
  const rpow = (a, e) => { // a^e untuk bilangan bulat a > 0 dan e rasional; galat bila hasilnya tak rasional
    const root = Math.round(Math.pow(a, 1 / e.d));
    if (Math.pow(root, e.d) !== a) throw new Error('akar tak bulat');
    return e.n >= 0 ? q(Math.pow(root, e.n)) : q(1, Math.pow(root, -e.n));
  };
  const xpw = (p) => (p.d === 1 ? (p.n === 1 ? 'x' : 'x^{' + p.n + '}') : p.eq(q(1, 2)) ? '\\sqrt{x}' : p.eq(q(1, 3)) ? '\\sqrt[3]{x}' : 'x^{' + qx(p) + '}');
  const recip = (p) => '\\frac{1}{' + xpw(p) + '}';
  const hints3 = (h1, h2, h3) => [h1, h2, h3];

  // ---- pembangun soal: o = {stem, val (Q|AST|null), div (1|-1|0), cands [[nilai|'div', why]], okWhy, steps, hints, verify, intuition?}
  function build(r, o) {
    const conv = o.val !== null && o.val !== undefined;
    const mk = (v, why, ok) => (v === 'div' ? { text: DIVTXT, ok, why, div: true } : v instanceof Q ? { q: v, ok, why } : v && v.raw ? { tex: v.tex, v: v.v, ok, why } : { ast: G.tidy(v), ok, why });
    const kv = conv ? numOf(o.val) : null;
    const key = conv ? mk(o.val, o.okWhy, true) : mk('div', o.okWhy, true);
    const seen = [], wr = [];
    for (const [v, why] of o.cands) {
      if (v === 'div') { if (conv) wr.push(mk('div', why, false)); continue; }
      let val; try { val = numOf(v); } catch (e) { continue; }
      if (!Number.isFinite(val)) continue;
      if (conv && Math.abs(val - kv) < 1e-9 * Math.max(1, Math.abs(kv))) continue;
      if (seen.some((s) => Math.abs(s - val) < 1e-9 * Math.max(1, Math.abs(s)))) continue;
      seen.push(val); wr.push(mk(v, why, false));
    }
    if (wr.length < 3) throw new Error('pengecoh kurang: ' + o.stem);
    const typed = conv ? { kind: 'number', value: kv, div: false, placeholder: PH } : { kind: 'number', value: o.div === 1 ? Infinity : o.div === -1 ? -Infinity : NaN, div: true, placeholder: PH };
    return { stem: o.stem, options: [key].concat(wr.slice(0, 4)), typed, intuition: o.intuition || INTU, steps: o.steps, hints: o.hints, verify: o.verify };
  }

  // ---- verifikasi numerik independen
  const geoInt = (f, lo, hi) => { let s = 0, a = lo; while (a < hi * (1 - 1e-12)) { const b = Math.min(a * 10, hi); s += N.integrate(f, a, b); a = b; } return s; };
  const chkConv = (f, lo, hi, val, breaks) => {
    const got = N.integrate(f, lo, hi, breaks), ok = Math.abs(got - val) <= 2e-6 * Math.max(1, Math.abs(val));
    return { ok, detail: 'Mesin menghitung integralnya secara numerik (ujung yang bermasalah dipetakan ke selang hingga): ' + fmt(got) + ' dibandingkan nilai eksak ' + fmt(val) + (ok ? ' ✓' : ' ✗') };
  };
  const chkTail = (S, what) => { const ok = Math.abs(S) > 0.5; return { ok, detail: 'Mesin mengecek numerik: ' + what + ' bernilai ' + fmt(S) + '. Pada integral yang konvergen luas di ujung seperti ini menyusut menuju $0$; di sini ia tetap besar, jadi limitnya tidak berhingga ' + (ok ? '✓' : '✗') }; };
  const stripUp = (f) => geoInt(f, 1e3, 1e9);
  const stripDown = (f) => geoInt((t) => f(-t), 1e3, 1e6);
  const stripAt = (f, c, side) => geoInt((s) => f(c + side * s), 1e-6, 1e-3);
  const WHAT_UP = 'luas tambahan dari $x=10^{3}$ sampai $x=10^{9}$', WHAT_DOWN = 'luas tambahan dari $x=-10^{6}$ sampai $x=-10^{3}$', WHAT_AT = 'luas dari $10^{-6}$ sampai $10^{-3}$ satuan di dekat titik bermasalah';

  // ---- ujung tak hingga / titik bermasalah yang sering dipakai pada langkah
  const limDef = (lo, hi, body, dir) => '$' + INT(lo, hi, body) + '=' + dir + '$.';

  const TT = {
    // L1: integral dari a sampai tak hingga untuk 1/x^p (uji-p)
    pInf(r) {
      const conv = r.chance(0.6);
      let p, a, e, ap = null;
      for (let t = 0; t < 60 && ap === null; t++) {
        p = conv ? r.pick([q(2), q(3), q(4), q(3, 2), q(5, 2), q(4, 3)]) : r.pick([q(1), q(1), q(1, 2), q(2, 3), q(3, 4), q(1, 3)]);
        a = p.eq(1) ? r.pick([2, 3]) : r.pick([1, 1, 2, 3, 4, 8, 9, 16]);
        e = q(1).sub(p);
        try { ap = rpow(a, e); } catch (er) { ap = null; }
      }
      if (ap === null) throw new Error('parameter pInf');
      const body = recip(p), lo = String(a), eT = qx(e), f = (x) => Math.pow(x, -p.v);
      const Fa = p.eq(1) ? null : ap.div(e), val = conv ? Fa.neg() : null;
      const s1 = 'Batas atas $\\infty$ tidak boleh disubstitusi seperti bilangan. Tulis sebagai limit: ' + limDef(lo, '\\infty', body, '\\lim_{R\\to\\infty}\\int_{' + lo + '}^{R}' + body + '\\,dx');
      let steps, cands, okWhy;
      if (p.eq(1)) {
        steps = [s1, 'Antiturunan $\\frac{1}{x}$ adalah $\\ln x$ (aturan pangkat tidak bisa dipakai karena pembaginya $1-p=0$). Jadi $\\int_{' + lo + '}^{R}\\frac{dx}{x}=\\ln R-\\ln ' + lo + '$.', 'Saat $R\\to\\infty$, $\\ln R$ terus membesar tanpa batas (pelan, tetapi tidak berhenti). Jadi limitnya tidak berhingga.', 'Integral ini divergen. Integran $\\frac1x$ memang menuju $0$, tetapi itu belum cukup untuk membuat luasnya berhingga (uji-$p$: konvergen hanya bila $p>1$).'];
        okWhy = 'Benar. $\\int_{' + lo + '}^{R}\\frac{dx}{x}=\\ln R-\\ln ' + lo + '\\to\\infty$, jadi integralnya divergen.';
        cands = [
          [neg(ln(a)), 'Kamu menganggap $\\ln\\infty=0$ sehingga tersisa $-\\ln ' + lo + '$. Padahal $\\ln R$ terus membesar tanpa batas.'],
          [q(0), 'Integran menuju $0$, lalu kamu menyimpulkan luasnya $0$. Luas dihitung dari seluruh selang, dan di sini $\\ln R$ membesar tanpa batas.'],
          [ln(a), 'Kamu hanya memakai batas bawah ($\\ln ' + lo + '$) dan mengabaikan batas atas, padahal $\\ln R$ ikut menentukan hasil.'],
        ];
      } else {
        const fa = qx(Fa);
        steps = [s1,
          'Aturan pangkat dengan $n=-p=' + qx(p.neg()) + '$: $\\int x^{' + qx(p.neg()) + '}dx=\\frac{x^{' + eT + '}}{' + eT + '}$. Jadi $\\int_{' + lo + '}^{R}' + body + '\\,dx=\\frac{R^{' + eT + '}}{' + eT + '}-\\left(' + fa + '\\right)$.',
          conv ? 'Eksponen $' + eT + '$ negatif, jadi $R^{' + eT + '}\\to0$ saat $R\\to\\infty$.' : 'Eksponen $' + eT + '$ positif, jadi $R^{' + eT + '}$ membesar tanpa batas saat $R\\to\\infty$.',
          conv ? 'Hasilnya $0-\\left(' + fa + '\\right)=' + qx(val) + '$.' : 'Limitnya tidak berhingga, jadi integral ini divergen. (Uji-$p$: $\\int_1^\\infty\\frac{dx}{x^{p}}$ konvergen hanya bila $p>1$.)'];
        if (conv) {
          okWhy = 'Benar. Karena $p=' + qx(p) + '>1$, suku $R^{' + eT + '}\\to0$ dan yang tersisa adalah $-F(' + lo + ')=' + qx(val) + '$.';
          cands = [
            ['div', 'Integran memang menuju $0$ saat $x\\to\\infty$, tetapi luas yang membentang tanpa ujung belum tentu tak berhingga. Untuk $p=' + qx(p) + '>1$ kurva menyusut cukup cepat, sehingga luasnya berhingga (uji-$p$).'],
            [val.neg(), 'Pengurangan terbalik: kamu menghitung $F(' + lo + ')-F(\\infty)$. Yang benar $F(\\infty)-F(' + lo + ')$; lagi pula integran positif, jadi luasnya tidak mungkin negatif.'],
            [ap.div(p), 'Pembagi memakai pangkat lama $p=' + qx(p) + '$. Aturan pangkat membagi dengan pangkat BARU, yaitu $1-p=' + eT + '$.'],
            [q(0), 'Suku di batas atas memang menuju $0$, tetapi nilai di batas bawah, $F(' + lo + ')=' + fa + '$, lupa dikurangkan.'],
            [ap, 'Pembagi dari aturan pangkat terlupa: $\\int x^{-p}dx=\\frac{x^{1-p}}{1-p}$, bukan $x^{1-p}$ saja.'],
          ];
        } else {
          okWhy = 'Benar. Karena $p=' + qx(p) + '<1$, suku $R^{' + eT + '}$ membesar tanpa batas, jadi integralnya divergen.';
          cands = [
            [ap.div(p.sub(1)), 'Rumus $\\frac{a^{1-p}}{p-1}$ hanya berlaku untuk $p>1$ (agar $R^{1-p}\\to0$). Di sini $p<1$, sehingga $R^{1-p}$ justru membesar tanpa batas. Hasil negatif juga mustahil untuk integran positif.'],
            [q(0), 'Integran menuju $0$, lalu kamu menyimpulkan luasnya $0$. Luas dihitung dari seluruh selang, dan di sini suku $R^{' + eT + '}$ membesar tanpa batas.'],
            [Fa, 'Kamu hanya memakai $F(' + lo + ')=' + fa + '$ dan mengabaikan batas atas, padahal $F(R)$ membesar tanpa batas.'],
          ];
        }
      }
      return build(r, {
        stem: 'Tentukan nilai $' + INT(lo, '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1, cands, okWhy, steps,
        hints: hints3('Batas atas $\\infty$ berarti integralnya dihitung sebagai $\\lim_{R\\to\\infty}\\int_{' + lo + '}^{R}$. Hitung dulu integral sampai $R$ yang hingga.', p.eq(1) ? 'Antiturunan $\\frac1x$ adalah $\\ln x$. Tulis hasilnya sebagai $F(R)-F(' + lo + ')$.' : 'Pakai aturan pangkat untuk $x^{-p}$ (pangkat baru $1-p$ menjadi pembagi), lalu tulis hasilnya sebagai $F(R)-F(' + lo + ')$.', 'Lihat apa yang terjadi pada suku yang memuat $R$ saat $R\\to\\infty$: menuju $0$ atau membesar tanpa batas?'),
        verify: () => (conv ? chkConv(f, a, Infinity, val.v) : chkTail(stripUp(f), WHAT_UP)),
      });
    },

    // L1: integral eksponensial sampai +∞ atau dari -∞
    expInf(r) {
      const k = r.pick([1, 2, 3]), conv = r.chance(0.65), up = r.chance(0.6), a = r.pick([0, 0, 1, 2, -1]);
      const s = up === conv ? -1 : 1, kx = (k === 1 ? '' : String(k)) + 'x', body = 'e^{' + (s < 0 ? '-' : '') + kx + '}';
      const lo = up ? String(a) : '-\\infty', hi = up ? '\\infty' : String(a), f = (x) => Math.exp(s * k * x);
      const Fx = (s < 0 ? '-' : '') + (k === 1 ? body : '\\frac{' + body + '}{' + k + '}');
      const FaA = mul(C(q(1, s * k)), exp(s * k * a)), FaT = T(FaA), val = conv ? (up ? neg(FaA) : FaA) : null;
      const dir = up ? '\\lim_{R\\to\\infty}\\int_{' + a + '}^{R}' + body + '\\,dx' : '\\lim_{R\\to-\\infty}\\int_{R}^{' + a + '}' + body + '\\,dx';
      const endT = up ? 'R\\to\\infty' : 'R\\to-\\infty';
      const steps = [
        'Ujung tak hingga ditangani dengan limit: ' + limDef(lo, hi, body, dir),
        'Antiturunan: $\\int ' + body + '\\,dx=' + Fx + '$ (kebalikan aturan rantai: bagi dengan koefisien $x$ pada pangkat, yaitu $' + (s * k) + '$).',
        up ? 'Jadi $\\int_{' + a + '}^{R}=F(R)-F(' + a + ')$, dengan $F(' + a + ')=' + FaT + '$.' : 'Jadi $\\int_{R}^{' + a + '}=F(' + a + ')-F(R)$, dengan $F(' + a + ')=' + FaT + '$.',
        conv ? 'Saat $' + endT + '$, $e^{' + (s < 0 ? '-' : '') + kx.replace('x', 'R') + '}\\to0$ (pangkatnya menuju $-\\infty$), jadi $F(R)\\to0$ dan hasilnya $' + T(val) + '$.' : 'Saat $' + endT + '$, $e^{' + (s < 0 ? '-' : '') + kx.replace('x', 'R') + '}$ membesar tanpa batas (pangkatnya menuju $+\\infty$), jadi limitnya tidak berhingga: integral divergen.',
      ];
      let cands, okWhy;
      if (conv) {
        okWhy = 'Benar. Eksponen menuju $-\\infty$, jadi suku di ujung tak hingga lenyap dan tersisa $' + T(val) + '$.';
        cands = [
          ['div', 'Integran menuju $0$ sangat cepat di ujung tak hingga itu (eksponensial menyusut lebih cepat daripada pangkat berapa pun), sehingga luasnya berhingga.'],
          [neg(val), 'Batas atas dan bawah tertukar: yang benar F(atas) dikurangi F(bawah). Integran positif, jadi luasnya tidak mungkin negatif.'],
          [exp(s * k * a), 'Faktor $\\frac{1}{' + k + '}$ dari antiturunan terlupa: $\\int e^{cx}dx=\\frac{1}{c}e^{cx}$ (aturan rantai dibalik).'],
          [mul(k, exp(s * k * a)), 'Kamu mengalikan dengan $' + k + '$ alih-alih membagi. Turunan $e^{cx}$ memberi faktor $c$, jadi antiturunannya membagi dengan $c$.'],
          [q(0), 'Suku di ujung tak hingga memang menuju $0$, tetapi nilai di batas yang hingga ($x=' + a + '$) lupa diperhitungkan.'],
        ];
      } else {
        const naive = up ? neg(FaA) : FaA;
        okWhy = 'Benar. Eksponen menuju $+\\infty$, jadi $F(R)$ membesar tanpa batas dan integralnya divergen.';
        cands = [
          [naive, 'Kamu menganggap $e^{\\text{pangkat}}\\to0$ di ujung tak hingga itu, padahal pangkatnya menuju $+\\infty$ sehingga $e^{\\text{pangkat}}$ membesar tanpa batas.'],
          [neg(naive), 'Sama seperti kesalahan sebelumnya (suku di ujung tak hingga dianggap $0$), ditambah tanda dibalik.'],
          [q(0), 'Integran bernilai positif di mana-mana, jadi luasnya tidak mungkin $0$; di ujung tak hingga ia justru membesar.'],
          [q(1, k), 'Itu nilai $\\int_0^\\infty e^{-' + (k === 1 ? '' : k) + 'x}dx$ (versi yang konvergen). Di sini tanda pangkat berbeda sehingga integran membesar.'],
        ];
      }
      return build(r, {
        stem: 'Tentukan nilai $' + INT(lo, hi, body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1, cands, okWhy, steps,
        hints: hints3('Ujung tak hingga ditangani dengan limit: ganti $\\infty$ (atau $-\\infty$) dengan $R$, hitung integralnya, lalu biarkan $R$ menuju tak hingga.', 'Antiturunan $e^{cx}$ adalah $\\frac{1}{c}e^{cx}$ dengan $c=' + (s * k) + '$.', 'Periksa pangkat $' + (s < 0 ? '-' : '') + kx.replace('x', 'R') + '$ saat $' + endT + '$: menuju $-\\infty$ (eksponensialnya lenyap) atau $+\\infty$ (membesar)?'),
        verify: () => (conv ? chkConv(f, up ? a : -Infinity, up ? Infinity : a, val === null ? 0 : numOf(val)) : chkTail(geoInt((t) => f(up ? t : -t), 10, 50), 'luas tambahan dari $|x|=10$ sampai $|x|=50$ di ujung tak hingga itu')),
      });
    },

    // L1: integran tak terbatas di x=0: integral 0 sampai b dari 1/x^p
    sing01(r) {
      const conv = r.chance(0.62);
      let p, b, e, bp = null;
      for (let t = 0; t < 60 && bp === null; t++) {
        p = conv ? r.pick([q(1, 2), q(1, 3), q(2, 3), q(3, 4)]) : r.pick([q(3, 2), q(2), q(3), q(5, 3)]);
        b = r.pick(conv ? [1, 1, 4, 8, 16, 9] : [1, 2, 3, 4]);
        e = q(1).sub(p);
        try { bp = rpow(b, e); } catch (er) { bp = null; }
      }
      if (bp === null) throw new Error('parameter sing01');
      const body = recip(p), eT = qx(e), f = (x) => Math.pow(x, -p.v), Fb = bp.div(e), val = conv ? Fb : null, fb = qx(Fb);
      const steps = [
        'Integran $' + body + '$ tidak terbatas di $x=0$ (penyebutnya menuju $0$), jadi ini integral tak wajar di batas bawah. Tulis sebagai limit: ' + limDef('0', b, body, '\\lim_{\\varepsilon\\to0^{+}}\\int_{\\varepsilon}^{' + b + '}' + body + '\\,dx'),
        'Aturan pangkat dengan $n=-p=' + qx(p.neg()) + '$: $\\int x^{' + qx(p.neg()) + '}dx=\\frac{x^{' + eT + '}}{' + eT + '}$. Jadi $\\int_{\\varepsilon}^{' + b + '}' + body + '\\,dx=\\left(' + fb + '\\right)-\\frac{\\varepsilon^{' + eT + '}}{' + eT + '}$.',
        conv ? 'Eksponen $' + eT + '$ positif, jadi $\\varepsilon^{' + eT + '}\\to0$ saat $\\varepsilon\\to0^{+}$.' : 'Eksponen $' + eT + '$ negatif, jadi $\\varepsilon^{' + eT + '}=\\frac{1}{\\varepsilon^{' + qx(e.neg()) + '}}$ membesar tanpa batas saat $\\varepsilon\\to0^{+}$.',
        conv ? 'Hasilnya $' + fb + '-0=' + qx(val) + '$.' : 'Limitnya tidak berhingga, jadi integral ini divergen. (Uji-$p$ di $0$: $\\int_0^1\\frac{dx}{x^{p}}$ konvergen hanya bila $p<1$.)',
      ];
      let cands, okWhy;
      if (conv) {
        okWhy = 'Benar. Karena $p=' + qx(p) + '<1$, suku $\\varepsilon^{' + eT + '}\\to0$ dan hasilnya $F(' + b + ')=' + qx(val) + '$.';
        cands = [
          ['div', 'Integran memang tak terbatas di $x=0$, tetapi itu belum berarti luasnya tak berhingga. Untuk $p=' + qx(p) + '<1$ kurva naik cukup lambat di dekat $0$, sehingga luasnya berhingga (uji-$p$).'],
          [val.neg(), 'Pengurangan terbalik: kamu menghitung $F(0)-F(' + b + ')$. Yang benar $F(' + b + ')-F(0)$, dan integran positif sehingga hasilnya positif.'],
          [bp, 'Pembagi dari aturan pangkat terlupa: $\\int x^{-p}dx=\\frac{x^{1-p}}{1-p}$, bukan $x^{1-p}$ saja.'],
          [bp.div(p), 'Pembagi memakai pangkat lama $p=' + qx(p) + '$. Aturan pangkat membagi dengan pangkat BARU, yaitu $1-p=' + eT + '$.'],
        ];
      } else {
        okWhy = 'Benar. Karena $p=' + qx(p) + '\\ge1$, suku $\\varepsilon^{' + eT + '}$ membesar tanpa batas saat $\\varepsilon\\to0^{+}$, jadi integralnya divergen.';
        cands = [
          [Fb, 'Kamu mengganti $x=0$ pada $x^{' + eT + '}$ dan menganggapnya $0$. Dengan pangkat negatif, $x^{' + eT + '}$ justru membesar tanpa batas di dekat $0$. Hasil negatif juga mustahil untuk integran positif.'],
          [Fb.neg(), 'Itu nilai $\\int_{' + b + '}^{\\infty}\\frac{dx}{x^{' + qx(p) + '}}$ (batas atas $\\infty$), bukan integral dari $0$ sampai $' + b + '$. Titik masalahnya ada di $x=0$.'],
          [q(0), 'Integran bernilai positif, jadi luasnya tidak mungkin $0$; di dekat $x=0$ ia justru membesar tanpa batas.'],
        ];
      }
      return build(r, {
        stem: 'Tentukan nilai $' + INT('0', b, body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1, cands, okWhy, steps,
        hints: hints3('Integran tak terbatas di $x=0$, titik ujung bawah. Ganti $0$ dengan $\\varepsilon>0$ lalu hitung $\\lim_{\\varepsilon\\to0^{+}}\\int_{\\varepsilon}^{' + b + '}$.', 'Pakai aturan pangkat untuk $x^{-p}$ (pangkat baru $1-p$ menjadi pembagi), lalu tulis hasilnya sebagai $F(' + b + ')-F(\\varepsilon)$.', 'Lihat suku $\\varepsilon^{1-p}$ saat $\\varepsilon\\to0^{+}$: menuju $0$ (eksponen positif) atau membesar tanpa batas (eksponen negatif)?'),
        verify: () => (conv ? chkConv(f, 0, b, val.v) : chkTail(stripAt(f, 0, 1), WHAT_AT)),
      });
    },
  };

  // ===== bagian 2: tingkat sedang =====
  const piq = (n, d = 1) => mul(C(q(n, d)), PI);
  const cs = (c) => (c.eq(1) ? '' : qx(c)); // koefisien depan (1 -> kosong)
  const kTx = (k) => (k === 1 ? '' : String(k));
  const fr1 = (d) => (d === 1 ? '' : '\\frac{1}{' + d + '}');
  const frac = (n, d) => (d === 1 ? String(n) : '\\frac{' + n + '}{' + d + '}');
  const chkOsc = (f, k, delta) => {
    const T0 = 2 * Math.PI / k * 10, I1 = N.integrate(f, 0, T0), I2 = N.integrate(f, 0, T0 + Math.PI / (2 * k)), d = I2 - I1;
    const ok = Math.abs(d - delta) < 1e-6;
    return { ok, detail: 'Mesin mengecek numerik: integral sampai $R=\\frac{20\\pi}{k}$ (10 gelombang penuh) bernilai ' + fmt(I1) + ', sedangkan sampai seperempat gelombang berikutnya bernilai ' + fmt(I2) + ' (selisih ' + fmt(d) + '). Nilai integral sampai $R$ tidak menetap saat $R$ membesar, jadi limitnya tidak ada ' + (ok ? '✓' : '✗') };
  };

  TT.xexp = function (r) {
    if (r.chance(0.5)) { // ∫_0^∞ x e^{-kx} dx = 1/k²
      const k = r.pick([1, 2, 3, 4]), k2 = k * k, val = q(1, k2), ek = 'e^{-' + kTx(k) + 'x}', eR = 'e^{-' + kTx(k) + 'R}', ekR = 'e^{' + kTx(k) + 'R}';
      const f = (x) => x * Math.exp(-k * x);
      const t1 = '-' + (k === 1 ? 'x' : '\\frac{x}{' + k + '}') + ek, t2 = '-' + fr1(k2) + ek;
      return build(r, {
        stem: 'Tentukan nilai $' + INT('0', '\\infty', 'x' + ek) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
        okWhy: 'Benar. Setelah integral parsial, semua suku di batas atas memuat $' + eR + '$ (atau $R' + eR + '$) yang menuju $0$, sehingga tersisa nilai di batas bawah: $' + qx(val) + '$.',
        cands: [
          ['div', 'Faktor $x$ memang membesar, tetapi $' + ek + '$ menyusut jauh lebih cepat (eksponensial mengalahkan pangkat), sehingga luasnya berhingga.'],
          [q(1, k), 'Itu nilai $\\int_0^{\\infty}' + ek + 'dx$, tanpa faktor $x$. Faktor $x$ membuat integral parsial membagi dengan $' + k + '$ satu kali lagi, sehingga hasilnya $\\frac{1}{' + k2 + '}$.'],
          [q(0), 'Suku di batas atas memang menuju $0$, tetapi nilai antiturunan di batas bawah $x=0$ ($F(0)=' + qx(q(-1, k2)) + '$) lupa dikurangkan.'],
          [q(-1, k2), 'Pengurangan terbalik: kamu menghitung $F(0)-F(\\infty)$. Integran positif untuk $x>0$, jadi luasnya tidak mungkin negatif.'],
        ],
        steps: [
          'Batas atas $\\infty$ ditangani dengan limit: ' + limDef('0', '\\infty', 'x' + ek, '\\lim_{R\\to\\infty}\\int_{0}^{R}x' + ek + '\\,dx'),
          'Integran adalah hasil kali $x$ dan $' + ek + '$, jadi pakai integral parsial dengan $u=x$ dan $dv=' + ek + 'dx$ (maka $du=dx$ dan $v=-' + fr1(k) + ek + '$): $\\int x' + ek + 'dx=uv-\\int v\\,du=' + t1 + t2 + '$.',
          'Substitusi batas $0$ dan $R$: $\\left[' + t1 + t2 + '\\right]_{0}^{R}=-' + (k === 1 ? 'R' : '\\frac{R}{' + k + '}') + eR + '-' + fr1(k2) + eR + '+' + frac(1, k2) + '$.',
          'Saat $R\\to\\infty$: $' + eR + '\\to0$, dan $R' + eR + '=\\frac{R}{' + ekR + '}\\to0$ (eksponensial mengalahkan pangkat; L\'Hôpital memberi $\\frac{1}{' + kTx(k) + ekR + '}\\to0$). Tersisa $' + qx(val) + '$.',
        ],
        hints: hints3('Ganti $\\infty$ dengan $R$, lalu hitung $\\lim_{R\\to\\infty}\\int_0^{R}$. Integran $x' + ek + '$ adalah hasil kali dua fungsi, jadi pakai integral parsial.', 'Pilih $u=x$ (turunannya menyederhanakan) dan $dv=' + ek + 'dx$, lalu pakai $\\int u\\,dv=uv-\\int v\\,du$.', 'Di batas atas muncul $' + eR + '$ dan $R' + eR + '$; keduanya menuju $0$. Yang tersisa adalah nilai di batas bawah $x=0$.'),
        verify: () => chkConv(f, 0, Infinity, val.v),
      });
    }
    // ∫_0^∞ x e^{-kx²} dx = 1/(2k)
    const k = r.pick([1, 2, 3, 4]), val = q(1, 2 * k), ex = (v) => 'e^{-' + kTx(k) + v + '^{2}}', f = (x) => x * Math.exp(-k * x * x);
    const iK = frac(1, 2 * k);
    return build(r, {
      stem: 'Tentukan nilai $' + INT('0', '\\infty', 'x' + ex('x')) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
      okWhy: 'Benar. Antiturunannya $-' + iK + ex('x') + '$; di batas atas ia menuju $0$ sehingga tersisa $' + iK + '$.',
      cands: [
        ['div', 'Integran menuju $0$ sangat cepat (lebih cepat daripada eksponensial biasa), sehingga luasnya berhingga.'],
        [q(1, k), 'Faktor $\\frac12$ dari substitusi terlupa: $du=' + (2 * k) + 'x\\,dx$ berarti $x\\,dx=\\frac{du}{' + (2 * k) + '}$.'],
        [q(1, 2), 'Faktor $\\frac{1}{k}$ terlupa: untuk $u=' + kTx(k) + 'x^{2}$ diperoleh $du=' + (2 * k) + 'x\\,dx$, bukan $2x\\,dx$.'],
        [q(-1, 2 * k), 'Pengurangan terbalik: kamu menghitung $F(0)-F(\\infty)$. Integran positif untuk $x>0$, jadi luasnya tidak mungkin negatif.'],
        [q(0), 'Suku di batas atas menuju $0$, tetapi nilai antiturunan di batas bawah $x=0$ lupa dikurangkan.'],
      ],
      steps: [
        'Batas atas $\\infty$ ditangani dengan limit: ' + limDef('0', '\\infty', 'x' + ex('x'), '\\lim_{R\\to\\infty}\\int_{0}^{R}x' + ex('x') + '\\,dx'),
        'Substitusi $u=' + kTx(k) + 'x^{2}$, sehingga $du=' + (2 * k) + 'x\\,dx$ dan $x\\,dx=\\frac{du}{' + (2 * k) + '}$. Maka $\\int x' + ex('x') + 'dx=' + iK + '\\int e^{-u}du=-' + iK + ex('x') + '$.',
        'Substitusi batas $0$ dan $R$: $\\left[-' + iK + ex('x') + '\\right]_{0}^{R}=-' + iK + ex('R') + '+' + iK + '$.',
        'Saat $R\\to\\infty$, $' + ex('R') + '\\to0$ (pangkatnya menuju $-\\infty$). Hasilnya $' + iK + '$.',
      ],
      hints: hints3('Ganti $\\infty$ dengan $R$ dan hitung $\\lim_{R\\to\\infty}\\int_0^{R}$. Faktor $x$ di depan adalah turunan (kelipatan) dari pangkat $' + kTx(k) + 'x^{2}$, jadi substitusi $u=' + kTx(k) + 'x^{2}$ cocok.', 'Dengan $du=' + (2 * k) + 'x\\,dx$, integralnya menjadi $' + iK + '\\int e^{-u}du$.', 'Evaluasi di $R$ (suku yang menuju $0$) dan di $0$ (suku yang tersisa).'),
      verify: () => chkConv(f, 0, Infinity, val.v),
    });
  };

  const atx = (t) => (t.charAt(0) === '-' ? '\\arctan(' + t + ')' : '\\arctan ' + t);
  TT.arctanInf = function (r) {
    const form = r.pick(['f1', 'f1', 'f2', 'f3', 'f3', 'f4']);
    if (form === 'f1' || form === 'f2') { // ∫ 1/(x²+c²) pada setengah garis
      const c = r.pick(form === 'f1' ? [1, 2, 3, 4, 5] : [2, 3, 4, 5]), c2 = c * c, body = '\\frac{1}{x^{2}+' + c2 + '}', up = form === 'f1', f = (x) => 1 / (x * x + c2);
      const val = piq(1, 2 * c), anti = c === 1 ? '\\arctan x' : '\\frac{1}{' + c + '}\\arctan\\frac{x}{' + c + '}', arcR = c === 1 ? '\\arctan R' : '\\frac{1}{' + c + '}\\arctan\\frac{R}{' + c + '}';
      const lo = up ? '0' : '-\\infty', hi = up ? '\\infty' : '0', vT = T(val);
      return build(r, {
        stem: 'Tentukan nilai $' + INT(lo, hi, body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
        okWhy: 'Benar. Antiturunannya $' + anti + '$, dan $\\arctan$ menuju $\\pm\\frac{\\pi}{2}$ di $\\pm\\infty$, sehingga hasilnya $' + vT + '$.',
        cands: [
          ['div', 'Integran menyusut seperti $\\frac{1}{x^{2}}$ di tak hingga ($p=2>1$), sehingga luasnya berhingga.'],
          [piq(1, c), 'Kamu memakai $\\arctan(\\infty)=\\pi$. Yang benar $\\lim_{R\\to\\infty}\\arctan R=\\frac{\\pi}{2}$ (asimtot mendatar $y=\\frac{\\pi}{2}$).'],
          [piq(1, 2), 'Faktor $\\frac{1}{' + c + '}$ dari antiturunan terlupa: $\\int\\frac{dx}{x^{2}+c^{2}}=\\frac{1}{c}\\arctan\\frac{x}{c}$.'],
          [piq(1, 4 * c), 'Kamu memakai $\\arctan(\\infty)=\\frac{\\pi}{4}$; itu nilai $\\arctan 1$, bukan limit di tak hingga.'],
          [piq(-1, 2 * c), 'Pengurangan terbalik: integran selalu positif, jadi luasnya tidak mungkin negatif.'],
        ],
        steps: [
          'Ujung tak hingga ditangani dengan limit: ' + limDef(lo, hi, body, up ? '\\lim_{R\\to\\infty}\\int_{0}^{R}' + body + '\\,dx' : '\\lim_{R\\to-\\infty}\\int_{R}^{0}' + body + '\\,dx'),
          'Bentuk $\\frac{1}{x^{2}+c^{2}}$ diintegralkan menjadi $\\arctan$: $\\int ' + body + 'dx=' + anti + '$' + (c === 1 ? '.' : ' (faktor $\\frac1c$ berasal dari aturan rantai).'),
          up ? 'Jadi $\\int_{0}^{R}' + body + 'dx=' + arcR + '-' + (c === 1 ? '' : '\\frac{1}{' + c + '}') + '\\arctan0=' + arcR + '$.' : 'Jadi $\\int_{R}^{0}' + body + 'dx=' + (c === 1 ? '' : '\\frac{1}{' + c + '}') + '\\arctan0-' + arcR + '=-' + arcR + '$.',
          'Saat $R\\to' + (up ? '' : '-') + '\\infty$, $\\arctan\\frac{R}{' + c + '}\\to' + (up ? '' : '-') + '\\frac{\\pi}{2}$. Hasilnya $' + vT + '$.',
        ],
        hints: hints3('Ganti ujung tak hingga dengan $R$ dan hitung limitnya. Bentuk $\\frac{1}{x^{2}+c^{2}}$ mengingatkan pada $\\arctan$.', 'Antiturunannya $' + anti + '$ (periksa dengan menurunkannya).', 'Ingat $\\lim_{R\\to\\infty}\\arctan R=\\frac{\\pi}{2}$ dan $\\lim_{R\\to-\\infty}\\arctan R=-\\frac{\\pi}{2}$.'),
        verify: () => chkConv(f, up ? 0 : -Infinity, up ? Infinity : 0, numOf(val)),
      });
    }
    const body = '\\frac{1}{x^{2}+1}', f = (x) => 1 / (x * x + 1);
    if (form === 'f3') { // ∫_a^∞ dx/(x²+1)
      const aT = r.pick(['0', '1', '1', '-1', 's3']), aAST = aT === 's3' ? sqrt(3) : C(q(Number(aT))), lo = aT === 's3' ? '\\sqrt{3}' : aT, av = aT === 's3' ? Math.sqrt(3) : Number(aT);
      const aVal = { 0: '0', 1: '\\frac{\\pi}{4}', '-1': '-\\frac{\\pi}{4}', s3: '\\frac{\\pi}{3}' }[aT];
      const val = sub(piq(1, 2), atan(aAST)), vT = T(val);
      return build(r, {
        stem: 'Tentukan nilai $' + INT(lo, '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
        okWhy: 'Benar. $\\left[\\arctan x\\right]_{' + lo + '}^{R}\\to\\frac{\\pi}{2}-' + atx(lo) + '=' + vT + '$.',
        cands: [
          ['div', 'Integran menyusut seperti $\\frac{1}{x^{2}}$ di tak hingga ($p=2>1$), sehingga luasnya berhingga.'],
          [piq(1, 2), 'Hanya batas atas yang kamu pakai. Nilai $\\arctan$ di batas bawah $x=' + lo + '$ ($' + atx(lo) + '=' + aVal + '$) lupa dikurangkan.'],
          [sub(atan(aAST), piq(1, 2)), 'Pengurangan terbalik: $F(' + lo + ')-F(\\infty)$. Integran positif, jadi luasnya tidak mungkin negatif.'],
          [sub(PI, atan(aAST)), 'Kamu memakai $\\arctan(\\infty)=\\pi$. Yang benar $\\frac{\\pi}{2}$ (asimtot mendatar $y=\\frac{\\pi}{2}$).'],
          [neg(atan(aAST)), 'Kamu hanya memakai suku batas bawah ($-' + atx(lo) + '$) dan mengabaikan batas atas.'],
        ],
        steps: [
          'Batas atas $\\infty$ ditangani dengan limit: ' + limDef(lo, '\\infty', body, '\\lim_{R\\to\\infty}\\int_{' + lo + '}^{R}' + body + '\\,dx'),
          'Antiturunan: $\\int\\frac{dx}{x^{2}+1}=\\arctan x$. Jadi $\\int_{' + lo + '}^{R}' + body + 'dx=\\arctan R-' + atx(lo) + '$.',
          'Saat $R\\to\\infty$, $\\arctan R\\to\\frac{\\pi}{2}$, dan $' + atx(lo) + '=' + aVal + '$.',
          'Hasilnya $\\frac{\\pi}{2}-' + (aT === '-1' ? '\\left(-\\frac{\\pi}{4}\\right)' : aVal) + '=' + vT + '$.',
        ],
        hints: hints3('Ganti $\\infty$ dengan $R$ lalu hitung $\\lim_{R\\to\\infty}\\int_{' + lo + '}^{R}$. Antiturunan $\\frac{1}{x^{2}+1}$ adalah $\\arctan x$.', 'Tulis hasilnya sebagai $\\arctan R-' + atx(lo) + '$.', 'Ingat $\\lim_{R\\to\\infty}\\arctan R=\\frac{\\pi}{2}$, dan nilai $' + atx(lo) + '$ adalah sudut istimewa.'),
        verify: () => chkConv(f, av, Infinity, numOf(val)),
      });
    }
    // f4: ∫_{-∞}^b dx/(x²+1)
    const b = r.pick([0, 1, -1]), val = add(atan(C(q(b))), piq(1, 2)), vT = T(val), bV = { 0: '0', 1: '\\frac{\\pi}{4}', '-1': '-\\frac{\\pi}{4}' }[b];
    return build(r, {
      stem: 'Tentukan nilai $' + INT('-\\infty', String(b), body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
      okWhy: 'Benar. $\\left[\\arctan x\\right]_{R}^{' + b + '}\\to' + atx(String(b)) + '+\\frac{\\pi}{2}=' + vT + '$, karena $\\arctan R\\to-\\frac{\\pi}{2}$ saat $R\\to-\\infty$.',
      cands: [
        ['div', 'Integran menyusut seperti $\\frac{1}{x^{2}}$ di $-\\infty$ ($p=2>1$), sehingga luasnya berhingga.'],
        [sub(atan(C(q(b))), piq(1, 2)), 'Kamu memakai $\\arctan(-\\infty)=+\\frac{\\pi}{2}$. Tandanya negatif: $\\arctan(-\\infty)=-\\frac{\\pi}{2}$, sehingga $F(b)-F(-\\infty)$ menambah $\\frac{\\pi}{2}$.'],
        [atan(C(q(b))), 'Suku di $-\\infty$ lupa diperhitungkan. $\\arctan R\\to-\\frac{\\pi}{2}$, bukan $0$.'],
        [piq(1, 2), 'Nilai $\\arctan$ di batas atas $x=' + b + '$ ($' + atx(String(b)) + '=' + bV + '$) lupa diperhitungkan.'],
        [add(atan(C(q(b))), PI), 'Kamu memakai $\\arctan(-\\infty)=-\\pi$. Yang benar $-\\frac{\\pi}{2}$.'],
      ],
      steps: [
        'Batas bawah $-\\infty$ ditangani dengan limit: ' + limDef('-\\infty', String(b), body, '\\lim_{R\\to-\\infty}\\int_{R}^{' + b + '}' + body + '\\,dx'),
        'Antiturunan: $\\int\\frac{dx}{x^{2}+1}=\\arctan x$. Jadi $\\int_{R}^{' + b + '}' + body + 'dx=' + atx(String(b)) + '-\\arctan R$.',
        'Saat $R\\to-\\infty$, $\\arctan R\\to-\\frac{\\pi}{2}$, dan $' + atx(String(b)) + '=' + bV + '$.',
        'Hasilnya $' + bV + '-\\left(-\\frac{\\pi}{2}\\right)=' + vT + '$.',
      ],
      hints: hints3('Ganti $-\\infty$ dengan $R$ lalu hitung $\\lim_{R\\to-\\infty}\\int_{R}^{' + b + '}$. Antiturunan $\\frac{1}{x^{2}+1}$ adalah $\\arctan x$.', 'Tulis hasilnya sebagai $' + atx(String(b)) + '-\\arctan R$.', 'Ingat $\\lim_{R\\to-\\infty}\\arctan R=-\\frac{\\pi}{2}$ (jadi suku itu menambah, bukan mengurangi).'),
      verify: () => chkConv(f, -Infinity, b, numOf(val)),
    });
  };

  TT.lnInt = function (r) {
    if (r.chance(0.55)) { // ∫_0^1 x^n ln x dx = -1/s²
      const n = r.pick([q(0), q(1), q(1), q(2), q(3), q(-1, 2)]), s = n.add(1), val = q(-1).div(s.mul(s)), nv = n.v;
      const sT = qx(s), xs = s.eq(1) ? 'x' : 'x^{' + sT + '}', iS = q(1).div(s), iS2 = q(1).div(s.mul(s));
      const bodyT = n.eq(0) ? '\\ln x' : n.eq(q(-1, 2)) ? '\\frac{\\ln x}{\\sqrt{x}}' : (n.eq(1) ? 'x' : 'x^{' + qx(n) + '}') + '\\ln x';
      const dvT = n.eq(0) ? 'dx' : n.eq(1) ? 'x\\,dx' : 'x^{' + qx(n) + '}dx';
      const Fx = cs(iS) + xs + '\\ln x-' + cs(iS2) + xs, f = (x) => Math.pow(x, nv) * Math.log(x);
      const wrongN = n.eq(0) ? null : q(-1).div(n.mul(n));
      return build(r, {
        stem: 'Tentukan nilai $' + INT('0', '1', bodyT) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
        okWhy: 'Benar. Setelah integral parsial, suku $\\varepsilon^{' + sT + '}\\ln\\varepsilon$ dan $\\varepsilon^{' + sT + '}$ menuju $0$, dan tersisa $-\\frac{1}{s^{2}}=' + qx(val) + '$ dengan $s=' + sT + '$.',
        cands: [
          ['div', '$\\ln x$ memang meledak di $x=0$, tetapi sangat lambat (lebih lambat daripada $x^{-p}$ untuk $p>0$ mana pun), sehingga luasnya berhingga.'],
          [q(1).div(s.mul(s)), 'Tanda terbalik: $\\ln x<0$ pada $(0,1)$ dan $x^{n}>0$, jadi integrannya negatif dan hasilnya pasti negatif.'],
          [q(-1).div(s), 'Suku kedua integral parsial kurang satu pembagian: $\\int\\frac{x^{s-1}}{s}dx=\\frac{x^{s}}{s^{2}}$ (dibagi $s$ dua kali), bukan $\\frac{x^{s}}{s}$.'],
          [wrongN, 'Pangkat baru $s=n+1=' + sT + '$ yang dipakai pada rumus, bukan $n=' + qx(n) + '$.'],
          [q(0), 'Suku di $x=\\varepsilon$ ($\\varepsilon^{s}\\ln\\varepsilon$ dan $\\varepsilon^{s}$) memang menuju $0$, tetapi nilai di batas atas $x=1$ ($F(1)=-\\frac{1}{s^{2}}$ dengan $s=n+1$) masih tersisa.'],
        ].filter((u) => u[0] !== null),
        steps: [
          'Integran meledak di $x=0$ (batas bawah), jadi tak wajar di sana. Tulis sebagai limit: ' + limDef('0', '1', bodyT, '\\lim_{\\varepsilon\\to0^{+}}\\int_{\\varepsilon}^{1}' + bodyT + '\\,dx'),
          'Integral parsial dengan $u=\\ln x$ dan $dv=' + dvT + '$ (maka $du=\\frac{dx}{x}$ dan $v=\\frac{x^{s}}{s}$ dengan $s=n+1=' + sT + '$): $\\int ' + bodyT + '\\,dx=\\frac{x^{s}\\ln x}{s}-\\int\\frac{x^{s-1}}{s}dx=' + Fx + '$.',
          'Substitusi batas $\\varepsilon$ dan $1$: di $x=1$, $\\ln1=0$ sehingga $F(1)=-' + qx(iS2) + '$. Di $x=\\varepsilon$: $F(\\varepsilon)=' + cs(iS) + '\\varepsilon^{' + sT + '}\\ln\\varepsilon-' + cs(iS2) + '\\varepsilon^{' + sT + '}$. Jadi $\\int_{\\varepsilon}^{1}=F(1)-F(\\varepsilon)$.',
          'Saat $\\varepsilon\\to0^{+}$: $\\varepsilon^{' + sT + '}\\to0$ dan $\\varepsilon^{' + sT + '}\\ln\\varepsilon\\to0$ (pangkat positif mengalahkan $\\ln$; L\'Hôpital pada $\\frac{\\ln\\varepsilon}{\\varepsilon^{-' + sT + '}}$). Tersisa $-' + qx(iS2) + '$.',
        ],
        hints: hints3('Integran meledak di $x=0$. Ganti batas bawah dengan $\\varepsilon$ dan hitung $\\lim_{\\varepsilon\\to0^{+}}\\int_{\\varepsilon}^{1}$. Hasil kali $x^{n}$ dan $\\ln x$ → integral parsial.', 'Pilih $u=\\ln x$ (turunannya $\\frac1x$ menyederhanakan) dan $dv=x^{' + qx(n) + '}dx$.', 'Suku di $x=1$ memuat $\\ln1=0$. Suku di $x=\\varepsilon$ menuju $0$ karena $\\varepsilon^{s}\\ln\\varepsilon\\to0$ untuk $s>0$.'),
        verify: () => chkConv(f, 0, 1, val.v),
      });
    }
    // ∫_1^∞ x^{-p} ln x dx = 1/(p-1)²
    const p = r.pick([q(2), q(3), q(4), q(5, 2)]), e = q(1).sub(p), val = q(1).div(e.mul(e)), eT = qx(e), xe = 'x^{' + eT + '}';
    const iE = q(1).div(e), iE2 = q(1).div(e.mul(e)), iEs = (iE.n < 0 ? '-' : '') + cs(iE.abs());
    const Fx = iEs + xe + '\\ln x-' + cs(iE2) + xe, bodyT = '\\frac{\\ln x}{' + xpw(p) + '}', f = (x) => Math.pow(x, -p.v) * Math.log(x);
    return build(r, {
      stem: 'Tentukan nilai $' + INT('1', '\\infty', bodyT) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
      okWhy: 'Benar. Setelah integral parsial, suku $R^{' + eT + '}\\ln R$ dan $R^{' + eT + '}$ menuju $0$ (pangkat negatif mengalahkan $\\ln$), dan tersisa $' + qx(iE2) + '$.',
      cands: [
        ['div', '$\\ln x$ memang membesar tanpa batas, tetapi $x^{-' + qx(p) + '}$ menyusut lebih cepat (pangkat mengalahkan $\\ln$), sehingga luasnya berhingga.'],
        [val.neg(), 'Tanda terbalik: pada $x>1$, $\\ln x>0$ dan $x^{-p}>0$, jadi integrannya positif dan hasilnya pasti positif.'],
        [q(1).div(p.sub(1)), 'Suku kedua integral parsial kurang satu pembagian: $\\int\\frac{x^{-p}}{1-p}dx=\\frac{x^{1-p}}{(1-p)^{2}}$ (dibagi $1-p$ dua kali).'],
        [q(1).div(p.mul(p)), 'Pembagi memakai pangkat lama $p=' + qx(p) + '$. Pangkat baru dari $\\int x^{-p}dx$ adalah $1-p=' + eT + '$.'],
        [q(0), 'Suku di batas atas menuju $0$, tetapi nilai di batas bawah $x=1$ ($-\\frac{x^{1-p}}{(1-p)^{2}}$ di $x=1$) lupa dikurangkan.'],
      ],
      steps: [
        'Batas atas $\\infty$ ditangani dengan limit: ' + limDef('1', '\\infty', bodyT, '\\lim_{R\\to\\infty}\\int_{1}^{R}' + bodyT + '\\,dx'),
        'Integral parsial dengan $u=\\ln x$ dan $dv=x^{-' + qx(p) + '}dx$ (maka $du=\\frac{dx}{x}$ dan $v=\\frac{x^{' + eT + '}}{' + eT + '}$): $\\int x^{-' + qx(p) + '}\\ln x\\,dx=' + Fx + '$.',
        'Substitusi batas $1$ dan $R$: di $x=1$, $\\ln1=0$ sehingga $F(1)=-' + qx(iE2) + '$. Jadi $\\int_{1}^{R}=F(R)+' + qx(iE2) + '$.',
        'Saat $R\\to\\infty$: $R^{' + eT + '}\\to0$ dan $R^{' + eT + '}\\ln R\\to0$ (eksponen negatif; L\'Hôpital pada $\\frac{\\ln R}{R^{' + qx(e.neg()) + '}}$). Tersisa $' + qx(iE2) + '$.',
      ],
      hints: hints3('Ganti $\\infty$ dengan $R$ dan hitung $\\lim_{R\\to\\infty}\\int_{1}^{R}$. Integran adalah hasil kali $\\ln x$ dan pangkat, jadi pakai integral parsial.', 'Pilih $u=\\ln x$ dan $dv=x^{-' + qx(p) + '}dx$; ingat pangkat baru $1-p=' + eT + '$.', 'Suku di $x=1$ memuat $\\ln1=0$, dan suku di $R$ menuju $0$ karena eksponennya negatif.'),
      verify: () => chkConv(f, 1, Infinity, val.v),
    });
  };

  TT.ratInf = function (r) {
    if (r.chance(0.6)) { // ∫_a^∞ dx/(x(x+b))
      const a = r.pick([1, 2, 3]), b = r.pick([1, 2, 3, 4]), body = '\\frac{1}{x(x+' + b + ')}', f = (x) => 1 / (x * (x + b));
      const val = mul(C(q(1, b)), ln(C(q(a + b, a)))), ib = fr1(b);
      return build(r, {
        stem: 'Tentukan nilai $' + INT(String(a), '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
        okWhy: 'Benar. Pecahan parsial memberi $' + ib + '\\ln\\frac{x}{x+' + b + '}$; di batas atas ia menuju $\\ln1=0$, dan tersisa $-' + ib + '\\ln\\frac{' + a + '}{' + (a + b) + '}$.',
        cands: [
          ['div', 'Integran menyusut seperti $\\frac{1}{x^{2}}$ di tak hingga ($p=2>1$), sehingga luasnya berhingga.'],
          [neg(val), 'Pengurangan terbalik: $F(' + a + ')-F(\\infty)$. Integran positif, jadi luasnya tidak mungkin negatif.'],
          [ln(C(q(a + b, a))), 'Faktor $\\frac{1}{' + b + '}$ dari pecahan parsial terlupa: $\\frac{1}{x(x+' + b + ')}=\\frac{1}{' + b + '}\\left(\\frac1x-\\frac{1}{x+' + b + '}\\right)$.'],
          [q(0), 'Suku di batas atas ($\\ln\\frac{R}{R+' + b + '}\\to\\ln1=0$) memang $0$, tetapi suku di batas bawah $x=' + a + '$ lupa dikurangkan.'],
        ],
        steps: [
          'Batas atas $\\infty$ ditangani dengan limit: ' + limDef(String(a), '\\infty', body, '\\lim_{R\\to\\infty}\\int_{' + a + '}^{R}' + body + '\\,dx'),
          'Pecahan parsial: $\\frac{1}{x(x+' + b + ')}=\\frac{1}{' + b + '}\\left(\\frac{1}{x}-\\frac{1}{x+' + b + '}\\right)$ (periksa: $\\frac1x-\\frac{1}{x+' + b + '}=\\frac{' + b + '}{x(x+' + b + ')}$).',
          'Antiturunan: $' + ib + '\\left(\\ln x-\\ln(x+' + b + ')\\right)=' + ib + '\\ln\\frac{x}{x+' + b + '}$. Jadi $\\int_{' + a + '}^{R}=' + ib + '\\left[\\ln\\frac{R}{R+' + b + '}-\\ln\\frac{' + a + '}{' + (a + b) + '}\\right]$.',
          'Saat $R\\to\\infty$, $\\frac{R}{R+' + b + '}\\to1$ sehingga $\\ln\\frac{R}{R+' + b + '}\\to0$. Hasilnya $-' + ib + '\\ln\\frac{' + a + '}{' + (a + b) + '}=' + T(val) + '$.',
        ],
        hints: hints3('Ganti $\\infty$ dengan $R$. Penyebut $x(x+' + b + ')$ sudah terfaktor, jadi pecah menjadi pecahan parsial.', 'Gunakan $\\frac{1}{x(x+' + b + ')}=\\frac{1}{' + b + '}\\left(\\frac1x-\\frac{1}{x+' + b + '}\\right)$ lalu integralkan menjadi $\\ln$.', 'Gabungkan dua $\\ln$ menjadi satu: $\\ln x-\\ln(x+' + b + ')=\\ln\\frac{x}{x+' + b + '}$, lalu lihat limitnya di $R\\to\\infty$.'),
        verify: () => chkConv(f, a, Infinity, numOf(val)),
      });
    }
    const a = r.pick([2, 3, 4, 5]), body = '\\frac{1}{x^{2}-1}', f = (x) => 1 / (x * x - 1), val = mul(C(q(1, 2)), ln(C(q(a + 1, a - 1))));
    return build(r, {
      stem: 'Tentukan nilai $' + INT(String(a), '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
      okWhy: 'Benar. Pecahan parsial memberi $\\frac12\\ln\\frac{x-1}{x+1}$; di batas atas ia menuju $\\ln1=0$, dan tersisa $-\\frac12\\ln\\frac{' + (a - 1) + '}{' + (a + 1) + '}$.',
      cands: [
        ['div', 'Integran menyusut seperti $\\frac{1}{x^{2}}$ di tak hingga ($p=2>1$), sehingga luasnya berhingga.'],
        [neg(val), 'Pengurangan terbalik: $F(' + a + ')-F(\\infty)$. Integran positif untuk $x>1$, jadi luasnya tidak mungkin negatif.'],
        [ln(C(q(a + 1, a - 1))), 'Faktor $\\frac12$ dari pecahan parsial terlupa: $\\frac{1}{x^{2}-1}=\\frac12\\left(\\frac{1}{x-1}-\\frac{1}{x+1}\\right)$.'],
        [q(0), 'Suku di batas atas ($\\ln\\frac{R-1}{R+1}\\to\\ln1=0$) memang $0$, tetapi suku di batas bawah $x=' + a + '$ lupa dikurangkan.'],
      ],
      steps: [
        'Batas atas $\\infty$ ditangani dengan limit: ' + limDef(String(a), '\\infty', body, '\\lim_{R\\to\\infty}\\int_{' + a + '}^{R}' + body + '\\,dx'),
        'Faktorkan $x^{2}-1=(x-1)(x+1)$ lalu pecah: $\\frac{1}{x^{2}-1}=\\frac12\\left(\\frac{1}{x-1}-\\frac{1}{x+1}\\right)$.',
        'Antiturunan: $\\frac12\\left(\\ln(x-1)-\\ln(x+1)\\right)=\\frac12\\ln\\frac{x-1}{x+1}$. Jadi $\\int_{' + a + '}^{R}=\\frac12\\left[\\ln\\frac{R-1}{R+1}-\\ln\\frac{' + (a - 1) + '}{' + (a + 1) + '}\\right]$.',
        'Saat $R\\to\\infty$, $\\frac{R-1}{R+1}\\to1$ sehingga $\\ln\\frac{R-1}{R+1}\\to0$. Hasilnya $-\\frac12\\ln\\frac{' + (a - 1) + '}{' + (a + 1) + '}=' + T(val) + '$.',
      ],
      hints: hints3('Ganti $\\infty$ dengan $R$. Faktorkan penyebut $x^{2}-1$ dan pecah menjadi pecahan parsial.', 'Gunakan $\\frac{1}{x^{2}-1}=\\frac12\\left(\\frac{1}{x-1}-\\frac{1}{x+1}\\right)$ lalu integralkan menjadi $\\ln$.', 'Gabungkan dua $\\ln$ menjadi satu: $\\ln\\frac{x-1}{x+1}$, lalu lihat limitnya di $R\\to\\infty$.'),
      verify: () => chkConv(f, a, Infinity, numOf(val)),
    });
  };

  // ===== bagian 3: klasifikasi dan tingkat sulit =====
  const { div } = A;
  const lnr = (n, d) => (n >= d ? ln(C(q(n, d))) : neg(ln(C(q(d, n))))); // ln(n/d) dalam bentuk rapi
  const xc = (c) => (c === 0 ? 'x' : c > 0 ? 'x-' + c : 'x+' + -c); // x - c
  const pc = (c) => (c === 0 ? 'x' : '(' + xc(c) + ')');            // faktor (x - c)
  const wit = {
    up: (f) => Math.abs(stripUp(f)) > 0.5,
    at0: (f) => Math.abs(stripAt(f, 0, 1)) > 0.5,
    at1: (f) => Math.abs(stripAt(f, 1, -1)) > 0.5,
    big: (f) => Math.abs(geoInt(f, 10, 50)) > 0.5,
    osc: (f) => chkOsc(f, 1, 1).ok,
  };
  const E = (c, tex, f, lo, hi, why, o) => Object.assign({ c, tex, f, lo, hi, why }, o || {});
  const POOL = [
    E(1, '\\int_{1}^{\\infty}\\frac{dx}{x^{2}}', (x) => 1 / (x * x), 1, Infinity, 'uji-$p$ dengan $p=2>1$ (nilainya $1$)', { val: 1, easy: 1 }),
    E(1, '\\int_{1}^{\\infty}\\frac{dx}{x\\sqrt{x}}', (x) => Math.pow(x, -1.5), 1, Infinity, '$\\frac{1}{x\\sqrt{x}}=x^{-3/2}$, jadi $p=\\frac32>1$ (nilainya $2$)', { val: 2, easy: 1 }),
    E(1, '\\int_{1}^{\\infty}\\frac{dx}{x^{3}}', (x) => Math.pow(x, -3), 1, Infinity, 'uji-$p$ dengan $p=3>1$ (nilainya $\\frac12$)', { val: 0.5, easy: 1 }),
    E(1, '\\int_{0}^{1}\\frac{dx}{\\sqrt{x}}', (x) => 1 / Math.sqrt(x), 0, 1, 'uji-$p$ di $0$ dengan $p=\\frac12<1$ (nilainya $2$)', { val: 2, easy: 1 }),
    E(1, '\\int_{0}^{1}\\frac{dx}{\\sqrt[3]{x^{2}}}', (x) => Math.pow(x, -2 / 3), 0, 1, '$\\frac{1}{\\sqrt[3]{x^{2}}}=x^{-2/3}$, jadi $p=\\frac23<1$ di $0$ (nilainya $3$)', { val: 3, easy: 1 }),
    E(1, '\\int_{0}^{\\infty}e^{-2x}dx', (x) => Math.exp(-2 * x), 0, Infinity, '$\\int_{0}^{R}e^{-2x}dx=\\frac{1-e^{-2R}}{2}\\to\\frac12$', { val: 0.5, easy: 1 }),
    E(1, '\\int_{0}^{\\infty}\\frac{dx}{1+x^{2}}', (x) => 1 / (1 + x * x), 0, Infinity, '$\\arctan R\\to\\frac{\\pi}{2}$ (nilainya $\\frac{\\pi}{2}$)', { val: Math.PI / 2, easy: 1 }),
    E(1, '\\int_{-\\infty}^{0}e^{3x}dx', (x) => Math.exp(3 * x), -Infinity, 0, '$\\left[\\frac{e^{3x}}{3}\\right]_{-\\infty}^{0}=\\frac13$', { val: 1 / 3, easy: 1 }),
    E(1, '\\int_{0}^{1}\\ln x\\,dx', Math.log, 0, 1, '$\\ln x$ meledak di $0$ tetapi sangat lambat: $\\left[x\\ln x-x\\right]_{\\varepsilon}^{1}\\to-1$', { val: -1 }),
    E(1, '\\int_{1}^{\\infty}\\frac{\\ln x}{x^{2}}dx', (x) => Math.log(x) / (x * x), 1, Infinity, 'integral parsial: $\\left[-\\frac{\\ln x+1}{x}\\right]_{1}^{\\infty}=1$', { val: 1 }),
    E(1, '\\int_{0}^{\\infty}xe^{-x}dx', (x) => x * Math.exp(-x), 0, Infinity, 'integral parsial: $\\left[-(x+1)e^{-x}\\right]_{0}^{\\infty}=1$', { val: 1 }),
    E(1, '\\int_{1}^{\\infty}\\frac{dx}{x^{2}+1}', (x) => 1 / (x * x + 1), 1, Infinity, 'uji banding: $\\frac{1}{x^{2}+1}<\\frac{1}{x^{2}}$ dan $\\int_{1}^{\\infty}\\frac{dx}{x^{2}}$ konvergen (nilainya $\\frac{\\pi}{4}$)', { val: Math.PI / 4 }),
    E(1, '\\int_{1}^{\\infty}\\frac{dx}{\\sqrt{x^{4}+1}}', (x) => 1 / Math.sqrt(Math.pow(x, 4) + 1), 1, Infinity, 'uji banding: $\\frac{1}{\\sqrt{x^{4}+1}}<\\frac{1}{x^{2}}$ dan $\\int_{1}^{\\infty}\\frac{dx}{x^{2}}$ konvergen', {}),
    E(1, '\\int_{0}^{1}\\frac{dx}{\\sqrt{1-x}}', (x) => 1 / Math.sqrt(1 - x), 0, 1, 'meledak di $x=1$; dengan $u=1-x$ menjadi $\\int_{0}^{1}u^{-1/2}du$ dengan $p=\\frac12<1$ (nilainya $2$)', { val: 2 }),
    E(1, '\\int_{0}^{1}\\frac{dx}{\\sqrt{1-x^{2}}}', (x) => 1 / Math.sqrt(1 - x * x), 0, 1, 'meledak di $x=1$ tetapi seperti $(1-x)^{-1/2}$ ($p=\\frac12<1$); nilainya $\\arcsin1=\\frac{\\pi}{2}$', { val: Math.PI / 2 }),
    E(0, '\\int_{1}^{\\infty}\\frac{dx}{x}', (x) => 1 / x, 1, Infinity, 'uji-$p$ dengan $p=1$ (bukan $p>1$): $\\ln R\\to\\infty$', { w: 'up', easy: 1 }),
    E(0, '\\int_{1}^{\\infty}\\frac{dx}{\\sqrt{x}}', (x) => 1 / Math.sqrt(x), 1, Infinity, 'uji-$p$ dengan $p=\\frac12\\le1$: $2\\sqrt{R}-2\\to\\infty$', { w: 'up', easy: 1 }),
    E(0, '\\int_{1}^{\\infty}\\frac{dx}{\\sqrt[3]{x^{2}}}', (x) => Math.pow(x, -2 / 3), 1, Infinity, '$x^{-2/3}$ memberi $p=\\frac23\\le1$: $3\\sqrt[3]{R}-3\\to\\infty$', { w: 'up', easy: 1 }),
    E(0, '\\int_{0}^{1}\\frac{dx}{x}', (x) => 1 / x, 0, 1, 'uji-$p$ di $0$ dengan $p=1$ (bukan $p<1$): $-\\ln\\varepsilon\\to\\infty$', { w: 'at0', easy: 1 }),
    E(0, '\\int_{0}^{1}\\frac{dx}{x^{2}}', (x) => 1 / (x * x), 0, 1, 'uji-$p$ di $0$ dengan $p=2\\ge1$: $\\frac{1}{\\varepsilon}-1\\to\\infty$', { w: 'at0', easy: 1 }),
    E(0, '\\int_{0}^{1}\\frac{dx}{x\\sqrt{x}}', (x) => Math.pow(x, -1.5), 0, 1, '$x^{-3/2}$ memberi $p=\\frac32\\ge1$: $\\frac{2}{\\sqrt{\\varepsilon}}-2\\to\\infty$', { w: 'at0', easy: 1 }),
    E(0, '\\int_{0}^{\\infty}e^{x}dx', (x) => Math.exp(x), 0, Infinity, '$e^{R}-1\\to\\infty$ (integrannya membesar)', { w: 'big', easy: 1 }),
    E(0, '\\int_{1}^{\\infty}\\frac{dx}{x+1}', (x) => 1 / (x + 1), 1, Infinity, '$\\ln(R+1)-\\ln2\\to\\infty$ (di tak hingga mirip $\\frac{1}{x}$)', { w: 'up', easy: 1 }),
    E(0, '\\int_{2}^{\\infty}\\frac{dx}{x\\ln x}', (x) => 1 / (x * Math.log(x)), 2, Infinity, 'dengan $u=\\ln x$ menjadi $\\int_{\\ln2}^{\\infty}\\frac{du}{u}$, divergen ($p=1$)', { w: 'up' }),
    E(0, '\\int_{-1}^{1}\\frac{dx}{x^{2}}', (x) => 1 / (x * x), -1, 1, 'integran meledak di $x=0$ (di dalam selang) dan $\\int_{0}^{1}\\frac{dx}{x^{2}}$ divergen ($p=2\\ge1$); hasil "$-2$" dari rumus langsung tidak sah', { w: 'at0' }),
    E(0, '\\int_{-1}^{1}\\frac{dx}{x}', (x) => 1 / x, -1, 1, 'integran meledak di $x=0$ (di dalam selang) dan tiap bagian divergen ($p=1$); "$0$" karena simetri tidak sah', { w: 'at0' }),
    E(0, '\\int_{0}^{\\infty}\\cos x\\,dx', Math.cos, 0, Infinity, '$\\int_{0}^{R}\\cos x\\,dx=\\sin R$ terus berosilasi di antara $-1$ dan $1$, jadi tidak punya limit', { w: 'osc' }),
    E(0, '\\int_{1}^{\\infty}\\frac{x}{x^{2}+1}dx', (x) => x / (x * x + 1), 1, Infinity, 'di tak hingga mirip $\\frac{1}{x}$: $\\frac12\\ln(R^{2}+1)-\\frac12\\ln2\\to\\infty$', { w: 'up' }),
    E(0, '\\int_{2}^{\\infty}\\frac{dx}{\\sqrt{x^{2}-1}}', (x) => 1 / Math.sqrt(x * x - 1), 2, Infinity, 'uji banding: $\\frac{1}{\\sqrt{x^{2}-1}}>\\frac{1}{x}$ dan $\\int\\frac{dx}{x}$ divergen', { w: 'up' }),
    E(0, '\\int_{1}^{\\infty}\\frac{x+1}{x^{2}}dx', (x) => (x + 1) / (x * x), 1, Infinity, '$\\frac{x+1}{x^{2}}=\\frac{1}{x}+\\frac{1}{x^{2}}$; bagian $\\frac{1}{x}$ divergen sehingga seluruhnya divergen', { w: 'up' }),
    E(0, '\\int_{0}^{1}\\frac{dx}{1-x}', (x) => 1 / (1 - x), 0, 1, 'meledak di $x=1$; dengan $u=1-x$ menjadi $\\int_{0}^{1}\\frac{du}{u}$, divergen ($p=1$)', { w: 'at1' }),
  ];

  TT.classify = function (r, hard) {
    const wantConv = r.chance(0.5), pool = hard ? POOL : POOL.filter((e) => e.easy);
    const good = pool.filter((e) => !!e.c === wantConv), bad = pool.filter((e) => !!e.c !== wantConv);
    const key = r.pick(good);
    let others = [];
    for (let t = 0; t < 30; t++) {
      others = r.shuffle(bad.slice()).slice(0, 4);
      if (!hard || others.some((e) => !e.easy) || !key.easy) break;
    }
    const items = r.shuffle([key].concat(others));
    const sK = wantConv ? 'konvergen' : 'divergen', sO = wantConv ? 'divergen' : 'konvergen';
    const options = items.map((it) => ({ tex: it.tex, ok: it === key, why: (it === key ? 'Benar, integral ini ' + sK + ': ' : 'Bukan, integral ini ' + sO + ': ') + it.why + '.' }));
    return {
      stem: 'Manakah di antara integral tak wajar berikut yang ' + (wantConv ? 'KONVERGEN (bernilai hingga)' : 'DIVERGEN (tidak bernilai hingga)') + '?',
      options, typed: null, intuition: INTU,
      steps: ['Untuk tiap pilihan, cari dulu titik masalahnya: batas tak hingga, atau titik di mana integran meledak (di ujung atau di dalam selang). Titik masalah di dalam selang berarti integralnya dipecah di titik itu.',
        'Pembanding utama adalah uji-$p$: $\\int_{1}^{\\infty}\\frac{dx}{x^{p}}$ konvergen $\\iff p>1$, dan $\\int_{0}^{1}\\frac{dx}{x^{p}}$ konvergen $\\iff p<1$. Integran yang berperilaku seperti $\\frac{1}{x^{p}}$ mewarisi hasilnya (uji banding). Eksponensial $e^{-kx}$ ($k>0$) selalu menyusut cukup cepat, sedangkan $e^{kx}$ membesar.']
        .concat(items.map((it) => '$' + it.tex + '$ ' + (it.c ? 'konvergen' : 'divergen') + ': ' + it.why + '.'))
        .concat(['Jadi integral yang ' + sK + ' adalah $' + key.tex + '$.']),
      hints: hints3('Cari titik masalah tiap integral: batas $\\infty$ atau titik di mana integrannya tak terbatas. Titik di dalam selang membuat integral dipecah.', 'Samakan integran dengan bentuk $\\frac{1}{x^{p}}$ di dekat titik masalah, lalu pakai uji-$p$ (di $\\infty$ butuh $p>1$, di $0$ butuh $p<1$).', 'Integran yang menuju $0$ di tak hingga belum tentu konvergen; yang menentukan adalah seberapa cepat ia menyusut.'),
      verify: () => {
        const bads = [];
        for (const it of items) {
          let ok;
          if (it.c) ok = it.val !== undefined ? chkConv(it.f, it.lo, it.hi, it.val).ok : Math.abs(stripUp(it.f)) < 0.05;
          else ok = wit[it.w](it.f);
          if (!ok) bads.push(it.tex);
        }
        return { ok: bads.length === 0, detail: 'Mesin menguji tiap pilihan secara numerik: yang konvergen cocok dengan nilai eksaknya (atau ekornya menghilang), yang divergen punya ekor atau ledakan yang tidak mengecil ' + (bads.length ? '✗ ' + bads.join(' ; ') : '✓') };
      },
    };
  };
  TT.classifyE = (r) => TT.classify(r, false);
  TT.classifyH = (r) => TT.classify(r, true);

  TT.interior = function (r) {
    const kind = r.pick(['sq', 'sq', 'ln', 'ln', 'cr']), c = r.pick([0, 0, 1, 2, -1, 3]);
    if (kind === 'cr') { // (x-c)^(-2/3): konvergen walau meledak di dalam selang
      const a = r.pick([1, 8]), b = r.pick([1, 8]), ra = Math.round(Math.cbrt(a)), rb = Math.round(Math.cbrt(b)), val = q(3 * (ra + rb));
      const lo = c - a, hi = c + b, body = '\\frac{1}{\\sqrt[3]{' + pc(c) + '^{2}}}', f = (x) => Math.pow(Math.abs(x - c), -2 / 3), Fx = '3\\sqrt[3]{' + xc(c) + '}';
      return build(r, {
        stem: 'Tentukan nilai $' + INT(String(lo), String(hi), body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
        okWhy: 'Benar. Titik masalah $x=' + c + '$ ada di dalam selang, jadi integral dipecah di titik itu. Tiap bagian konvergen ($p=\\frac23<1$) dan jumlahnya $' + (3 * rb) + '+' + (3 * ra) + '=' + val.n + '$.',
        cands: [
          ['div', 'Integran memang tak terbatas di $x=' + c + '$ (di dalam selang), tetapi pangkatnya $p=\\frac23<1$ di kedua sisi sehingga kedua bagian konvergen. Integran yang meledak tidak otomatis membuat integral divergen.'],
          [q(3 * (rb - ra)), 'Kamu memperlakukan $\\sqrt[3]{-' + a + '}$ seperti $+\\sqrt[3]{' + a + '}$. Akar kubik bilangan negatif itu negatif, dan bagian kiri tetap menyumbang luas positif karena integrannya positif.'],
          [q(ra + rb), 'Faktor $3=\\frac{1}{1-p}$ dari aturan pangkat terlupa: $\\int x^{-2/3}dx=3x^{1/3}$.'],
          [q(3 * (ra + rb), 2), 'Pembagi memakai pangkat lama $p=\\frac23$ (jadi faktor $\\frac32$). Pangkat baru $1-p=\\frac13$ memberi faktor $3$.'],
        ],
        steps: [
          'Integran tak terbatas di $x=' + c + '$, dan titik itu ada DI DALAM selang $[' + lo + ',' + hi + ']$. Pecah integralnya di titik itu: $\\int_{' + lo + '}^{' + hi + '}=\\int_{' + lo + '}^{' + c + '}+\\int_{' + c + '}^{' + hi + '}$. Integral konvergen hanya bila KEDUA bagian konvergen.',
          'Tulis integran sebagai $' + pc(c) + '^{-2/3}$, jadi $p=\\frac23<1$ di kedua sisi: tiap bagian konvergen. Antiturunannya $F(x)=' + Fx + '$ (akar kubik terdefinisi juga untuk bilangan negatif).',
          'Bagian kanan: $\\int_{' + c + '}^{' + hi + '}=F(' + hi + ')-F(' + c + ')=3\\sqrt[3]{' + b + '}-0=' + (3 * rb) + '$. Bagian kiri: $\\int_{' + lo + '}^{' + c + '}=F(' + c + ')-F(' + lo + ')=0-3\\sqrt[3]{' + (-a) + '}=' + (3 * ra) + '$.',
          'Jumlahkan: $' + (3 * rb) + '+' + (3 * ra) + '=' + val.n + '$.',
        ],
        hints: hints3('Integran tak terbatas di $x=' + c + '$, titik di dalam selang. Pecah integralnya di titik itu dan periksa tiap bagian dengan uji-$p$.', 'Tulis integran sebagai $' + pc(c) + '^{-2/3}$: $p=\\frac23<1$, jadi kedua bagian konvergen. Antiturunannya $' + Fx + '$.', 'Hitung $F(' + hi + ')-F(' + c + ')$ dan $F(' + c + ')-F(' + lo + ')$ lalu jumlahkan. Ingat $\\sqrt[3]{-a}=-\\sqrt[3]{a}$.'),
        verify: () => chkConv(f, lo, hi, val.v, [c]),
      });
    }
    if (kind === 'sq') { // 1/(x-c)^2: divergen
      const a = r.pick([1, 2, 3]), b = r.pick([1, 2, 3]), lo = c - a, hi = c + b, body = '\\frac{1}{' + pc(c) + '^{2}}', f = (x) => 1 / ((x - c) * (x - c)), naive = q(-(a + b), a * b);
      return build(r, {
        stem: 'Tentukan nilai $' + INT(String(lo), String(hi), body) + '$, atau nyatakan bahwa integral itu divergen.', val: null, div: 1,
        okWhy: 'Benar. Integran meledak di $x=' + c + '$ yang ada di dalam selang. Bagian $\\int_{' + c + '}^{' + hi + '}' + body + 'dx$ divergen ($p=2\\ge1$), dan satu bagian divergen cukup membuat seluruh integral divergen.',
        cands: [
          [naive, 'Kamu menghitung $F(' + hi + ')-F(' + lo + ')$ langsung dengan $F(x)=-\\frac{1}{' + xc(c) + '}$, seolah integrannya kontinu di seluruh selang. Hasil negatif untuk integran yang selalu positif adalah tanda ada yang salah: integran meledak di $x=' + c + '$ dan titik itu ada di dalam selang.'],
          [naive.neg(), 'Tandanya diperbaiki seenaknya, tetapi masalah utamanya tetap: integran meledak di $x=' + c + '$ (di dalam selang), sehingga rumus langsung $F(\\text{atas})-F(\\text{bawah})$ tidak boleh dipakai.'],
          [q(0), 'Kamu mengira bagian kiri dan kanan saling menghapus. Itu hanya mungkin untuk integran ganjil seperti $\\frac{1}{' + xc(c) + '}$. Integran $' + body + '$ selalu positif, jadi tidak ada yang saling menghapus.'],
        ],
        steps: [
          'Integran $' + body + '$ tak terbatas di $x=' + c + '$, dan titik itu ada DI DALAM selang $[' + lo + ',' + hi + ']$. Integral tak wajar harus dipecah di titik itu: $\\int_{' + lo + '}^{' + c + '}+\\int_{' + c + '}^{' + hi + '}$, dan ia konvergen hanya bila KEDUANYA konvergen.',
          'Periksa bagian kanan: $\\int_{' + c + '}^{' + hi + '}' + body + 'dx=\\lim_{\\varepsilon\\to0^{+}}\\left[-\\frac{1}{' + xc(c) + '}\\right]_{' + (c === 0 ? '' : c + '+') + '\\varepsilon}^{' + hi + '}=-\\frac{1}{' + b + '}+\\frac{1}{\\varepsilon}\\to\\infty$ (uji-$p$ dengan $p=2\\ge1$).',
          'Satu bagian yang divergen sudah cukup, jadi integral keseluruhan divergen. Menyubstitusi batas langsung ke $-\\frac{1}{' + xc(c) + '}$ memberi $-\\frac{1}{' + b + '}-\\frac{1}{' + a + '}=' + qx(naive) + '$, yang tidak masuk akal karena integrannya selalu positif.',
        ],
        hints: hints3('Cek dulu: di mana integran tak terbatas? Apakah titik itu berada di dalam selang integrasi?', 'Jika titik masalah ada di dalam selang, pecah integral di titik itu dan periksa setiap bagian dengan uji-$p$ (di $0$ butuh $p<1$).', 'Satu bagian yang divergen sudah membuat seluruh integral divergen. Jangan langsung memasukkan batas ke antiturunan.'),
        verify: () => chkTail(stripAt(f, c, 1), WHAT_AT),
      });
    }
    // 'ln': 1/(x-c), nilai utama Cauchy bukan nilai integral
    let a = r.pick([1, 2, 3, 4]), b = r.pick([1, 2, 3, 4]);
    if (a === 1 && b === 1) b = r.pick([2, 3]);
    const lo = c - a, hi = c + b, body = '\\frac{1}{' + xc(c) + '}', f = (x) => 1 / (x - c);
    return build(r, {
      stem: 'Tentukan nilai $' + INT(String(lo), String(hi), body) + '$, atau nyatakan bahwa integral itu divergen.', val: null, div: 0,
      okWhy: 'Benar. Integran meledak di $x=' + c + '$ yang ada di dalam selang. Bagian kanan $\\int_{' + c + '}^{' + hi + '}\\frac{dx}{' + xc(c) + '}=\\ln ' + b + '-\\ln\\varepsilon\\to\\infty$ ($p=1$), jadi integralnya divergen.',
      cands: [
        [lnr(b, a), 'Kamu menghitung $\\left[\\ln|' + xc(c) + '|\\right]$ dari $' + lo + '$ ke $' + hi + '$ langsung: $\\ln ' + b + '-\\ln ' + a + '$. Itu hanya "nilai utama Cauchy", bukan nilai integral tak wajarnya. Definisi menuntut bagian kiri dan kanan masing-masing konvergen, padahal keduanya divergen ($p=1$).'],
        [lnr(a, b), 'Tanda terbalik pada $\\ln b-\\ln a$, dan masalah utamanya tetap: titik $x=' + c + '$ di dalam selang diabaikan.'],
        [q(0), 'Kamu mengira bagian kiri ($-\\infty$) dan kanan ($+\\infty$) saling menghapus. Itu tidak sah: dua bagian itu harus berhingga lebih dulu sebelum boleh dijumlahkan.'],
        [ln(C(q(a * b))), 'Kamu menjumlahkan $\\ln|' + b + '|+\\ln|-' + a + '|$ (mengabaikan tanda pada $F(\\text{atas})-F(\\text{bawah})$), dan titik masalah di dalam selang tidak diperiksa.'],
        [ln(C(q(a + b))), 'Panjang selang $' + (a + b) + '$ dijadikan argumen $\\ln$. Itu tidak berhubungan dengan antiturunan $\\ln|' + xc(c) + '|$.'],
      ],
      steps: [
        'Integran $' + body + '$ tak terbatas di $x=' + c + '$, titik di DALAM selang $[' + lo + ',' + hi + ']$. Pecah di titik itu dan periksa tiap bagian: $\\int_{' + lo + '}^{' + hi + '}=\\int_{' + lo + '}^{' + c + '}+\\int_{' + c + '}^{' + hi + '}$.',
        'Bagian kanan: $\\int_{' + c + '}^{' + hi + '}\\frac{dx}{' + xc(c) + '}=\\lim_{\\varepsilon\\to0^{+}}\\left[\\ln|' + xc(c) + '|\\right]_{' + (c === 0 ? '' : c + '+') + '\\varepsilon}^{' + hi + '}=\\ln ' + b + '-\\ln\\varepsilon\\to\\infty$ (uji-$p$ dengan $p=1$).',
        'Satu bagian yang divergen sudah cukup, jadi integral keseluruhan divergen. (Bagian kiri juga divergen, ke $-\\infty$.)',
        'Jebakan: $\\ln ' + b + '-\\ln ' + a + '$ memang bisa dihitung, tetapi itu hanya "nilai utama Cauchy" yang memasangkan $\\varepsilon$ di kiri dan kanan. Definisi integral tak wajar menuntut kedua limit ada sendiri-sendiri.',
      ],
      hints: hints3('Cek dulu: di mana integran tak terbatas? Titik itu berada di dalam selang integrasi atau di ujungnya?', 'Titik masalah ada di dalam selang, jadi pecah integral di titik itu dan periksa tiap bagian dengan uji-$p$ ($p=1$ di sini).', 'Jika salah satu bagian divergen, seluruh integral divergen. Menghitung $F(\\text{atas})-F(\\text{bawah})$ langsung tidak sah di sini.'),
      verify: () => chkTail(stripAt(f, c, 1), WHAT_AT),
    });
  };

  TT.symInf = function (r) {
    const kind = r.pick(['d1', 'd1', 'c1', 'c2']);
    if (kind === 'd1') { // ∫ x/(x²+c²) dari -∞ sampai ∞: divergen walau integrannya ganjil
      const c = r.pick([1, 2, 3]), c2 = c * c, body = '\\frac{x}{x^{2}+' + c2 + '}', f = (x) => x / (x * x + c2);
      return build(r, {
        stem: 'Tentukan nilai $' + INT('-\\infty', '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val: null, div: 0,
        okWhy: 'Benar. Bagian $\\int_{0}^{\\infty}' + body + 'dx=\\lim\\frac12\\ln(R^{2}+' + c2 + ')-\\frac12\\ln ' + c2 + '=\\infty$ divergen, sehingga seluruh integral divergen walau integrannya ganjil.',
        cands: [
          [q(0), 'Integrannya memang ganjil, tetapi "kiri dan kanan saling menghapus" hanya sah bila KEDUA bagian konvergen. Di sini $\\int_{0}^{\\infty}' + body + 'dx=\\infty$ dan $\\int_{-\\infty}^{0}=-\\infty$, jadi $\\infty-\\infty$ tidak terdefinisi.'],
          [piq(1, c), 'Itu nilai $\\int_{-\\infty}^{\\infty}\\frac{dx}{x^{2}+' + c2 + '}$ (pembilangnya $1$). Di sini pembilangnya $x$, sehingga antiturunannya $\\frac12\\ln(x^{2}+' + c2 + ')$, bukan $\\arctan$.'],
          [ln(C(q(c))), 'Kamu mengevaluasi $\\frac12\\ln(x^{2}+' + c2 + ')$ seolah-olah suku di tak hingga bernilai $0$. Padahal $\\ln(R^{2}+' + c2 + ')$ membesar tanpa batas.'],
          [neg(ln(C(q(c)))), 'Sama seperti sebelumnya (suku di tak hingga dianggap $0$), ditambah tanda dibalik.'],
          [piq(1, 2 * c), 'Itu nilai $\\int_{0}^{\\infty}\\frac{dx}{x^{2}+' + c2 + '}$ (pembilang $1$ dan hanya setengah garis). Di sini pembilangnya $x$.'],
        ],
        steps: [
          'Ada dua ujung tak hingga, jadi pecah di $0$: $\\int_{-\\infty}^{\\infty}=\\int_{-\\infty}^{0}+\\int_{0}^{\\infty}$. Integral konvergen hanya bila KEDUA bagian konvergen, masing-masing dengan limitnya sendiri.',
          'Substitusi $u=x^{2}+' + c2 + '$ ($du=2x\\,dx$): $\\int ' + body + 'dx=\\frac12\\ln(x^{2}+' + c2 + ')$.',
          'Bagian kanan: $\\int_{0}^{R}=\\frac12\\ln(R^{2}+' + c2 + ')-\\frac12\\ln ' + c2 + '\\to\\infty$ saat $R\\to\\infty$. Satu bagian divergen sudah cukup: integral keseluruhan divergen.',
          'Jebakan simetri: integrannya ganjil sehingga $\\int_{-R}^{R}' + body + 'dx=0$ untuk setiap $R$. Tetapi itu bukan definisi $\\int_{-\\infty}^{\\infty}$. Definisinya memakai dua limit yang BEBAS (batas kiri dan kanan tidak harus berpasangan $-R$ dan $R$).',
        ],
        hints: hints3('Ada dua ujung tak hingga, jadi pecah di suatu titik (mis. $0$) dan periksa kedua bagian terpisah.', 'Substitusi $u=x^{2}+' + c2 + '$ memberi antiturunan $\\frac12\\ln(x^{2}+' + c2 + ')$. Lihat apakah bagian $\\int_{0}^{\\infty}$ konvergen.', 'Integran ganjil tidak otomatis memberi $0$: pembatalan hanya sah jika kedua bagian berhingga.'),
        verify: () => chkTail(stripUp(f), WHAT_UP),
      });
    }
    if (kind === 'c1') { // x e^{-kx²}: konvergen, nilai 0
      const k = r.pick([1, 2, 3]), ex = 'e^{-' + kTx(k) + 'x^{2}}', body = 'x' + ex, f = (x) => x * Math.exp(-k * x * x), iK = frac(1, 2 * k);
      return build(r, {
        stem: 'Tentukan nilai $' + INT('-\\infty', '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val: q(0), div: 1,
        okWhy: 'Benar. Kedua bagian konvergen ($\\int_{0}^{\\infty}=' + iK + '$ dan $\\int_{-\\infty}^{0}=-' + iK + '$), jadi boleh dijumlahkan: hasilnya $0$.',
        cands: [
          ['div', 'Ada dua ujung tak hingga, tetapi integran menuju $0$ sangat cepat di kedua ujung, sehingga tiap bagian konvergen.'],
          [q(1, 2 * k), 'Itu hanya nilai bagian kanan $\\int_{0}^{\\infty}' + body + 'dx$. Bagian kiri bernilai $-' + iK + '$ karena integran negatif di $x<0$.'],
          [q(1, k), 'Kedua bagian dijumlahkan tanpa memperhatikan tanda. Di $x<0$ integrannya negatif, jadi bagian kiri bernilai $-' + iK + '$.'],
          [RAW(k === 1 ? '\\sqrt{\\pi}' : '\\sqrt{\\frac{\\pi}{' + k + '}}', Math.sqrt(Math.PI / k)), 'Itu nilai $\\int_{-\\infty}^{\\infty}e^{-' + kTx(k) + 'x^{2}}dx$ (integral Gauss). Di sini ada faktor $x$ di depan sehingga integrannya ganjil.'],
        ],
        steps: [
          'Ada dua ujung tak hingga, jadi pecah di $0$: $\\int_{-\\infty}^{\\infty}=\\int_{-\\infty}^{0}+\\int_{0}^{\\infty}$. Integral konvergen bila KEDUA bagian konvergen.',
          'Substitusi $u=' + kTx(k) + 'x^{2}$: $\\int ' + body + 'dx=-' + iK + ex + '$.',
          'Bagian kanan: $\\left[-' + iK + ex + '\\right]_{0}^{\\infty}=0-\\left(-' + iK + '\\right)=' + iK + '$ (konvergen). Bagian kiri: $\\left[-' + iK + ex + '\\right]_{-\\infty}^{0}=-' + iK + '-0=-' + iK + '$ (konvergen).',
          'Karena kedua bagian konvergen, jumlahnya sah: $' + iK + '+\\left(-' + iK + '\\right)=0$. Di sini simetri (integran ganjil) boleh dipakai, karena tiap bagian berhingga.',
        ],
        hints: hints3('Pecah di $0$ dan periksa kedua bagian secara terpisah. Substitusi $u=' + kTx(k) + 'x^{2}$ cocok untuk integran ini.', 'Antiturunannya $-' + iK + ex + '$. Hitung bagian kanan dan bagian kiri masing-masing sebagai limit.', 'Jika kedua bagian konvergen, boleh dijumlahkan. Perhatikan tanda bagian kiri.'),
        verify: () => chkConv(f, -Infinity, Infinity, 0, [0]),
      });
    }
    // c2: x/(x²+c²)²
    const c = r.pick([1, 2, 3]), c2 = c * c, body = '\\frac{x}{(x^{2}+' + c2 + ')^{2}}', f = (x) => x / Math.pow(x * x + c2, 2), iC = frac(1, 2 * c2);
    return build(r, {
      stem: 'Tentukan nilai $' + INT('-\\infty', '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val: q(0), div: 1,
      okWhy: 'Benar. Kedua bagian konvergen ($\\int_{0}^{\\infty}=' + iC + '$ dan $\\int_{-\\infty}^{0}=-' + iC + '$), jadi boleh dijumlahkan: hasilnya $0$.',
      cands: [
        ['div', 'Mirip $\\frac{x}{x^{2}+c^{2}}$, tetapi penyebutnya dikuadratkan sehingga integran menyusut seperti $\\frac{1}{x^{3}}$ ($p=3>1$): tiap bagian konvergen.'],
        [q(1, 2 * c2), 'Itu hanya nilai bagian kanan. Bagian kiri bernilai $-' + iC + '$ karena integran negatif di $x<0$.'],
        [q(1, c2), 'Kedua bagian dijumlahkan tanpa memperhatikan tanda. Di $x<0$ integrannya negatif.'],
        [q(-1, 2 * c2), 'Itu hanya nilai bagian kiri. Bagian kanan bernilai $+' + iC + '$.'],
      ],
      steps: [
        'Ada dua ujung tak hingga, jadi pecah di $0$: $\\int_{-\\infty}^{\\infty}=\\int_{-\\infty}^{0}+\\int_{0}^{\\infty}$. Integral konvergen bila KEDUA bagian konvergen. Di tak hingga integran mirip $\\frac{1}{x^{3}}$ ($p=3>1$), jadi keduanya konvergen.',
        'Substitusi $u=x^{2}+' + c2 + '$ ($du=2x\\,dx$): $\\int ' + body + 'dx=-\\frac{1}{2(x^{2}+' + c2 + ')}$.',
        'Bagian kanan: $\\left[-\\frac{1}{2(x^{2}+' + c2 + ')}\\right]_{0}^{\\infty}=0-\\left(-' + iC + '\\right)=' + iC + '$. Bagian kiri: $\\left[-\\frac{1}{2(x^{2}+' + c2 + ')}\\right]_{-\\infty}^{0}=-' + iC + '-0=-' + iC + '$.',
        'Karena kedua bagian konvergen, jumlahnya sah: $' + iC + '+\\left(-' + iC + '\\right)=0$ (integran ganjil).',
      ],
      hints: hints3('Pecah di $0$ dan periksa kedua bagian secara terpisah. Di tak hingga integran menyusut seperti $\\frac{1}{x^{3}}$.', 'Substitusi $u=x^{2}+' + c2 + '$ memberi antiturunan $-\\frac{1}{2(x^{2}+' + c2 + ')}$.', 'Jika kedua bagian konvergen, boleh dijumlahkan. Perhatikan tanda bagian kiri.'),
      verify: () => chkConv(f, -Infinity, Infinity, 0, [0]),
    });
  };

  TT.osc = function (r) {
    const k = r.pick([1, 2, 3]), isSin = r.chance(0.5), nm = isSin ? 'sin' : 'cos', arg = k === 1 ? ' x' : '(' + k + 'x)', body = '\\' + nm + arg, f = isSin ? (x) => Math.sin(k * x) : (x) => Math.cos(k * x);
    const Rn = k === 1 ? '2\\pi n' : k === 2 ? '\\pi n' : '\\frac{2\\pi n}{' + k + '}';
    const kR = (k === 1 ? '' : k) + 'R', Fx = isSin ? '-' + fr1(k) + '\\cos(' + (k === 1 ? 'x' : k + 'x') + ')' : fr1(k) + '\\sin(' + (k === 1 ? 'x' : k + 'x') + ')';
    const IR = isSin ? (k === 1 ? '1-\\cos R' : '\\frac{1-\\cos(' + kR + ')}{' + k + '}') : (k === 1 ? '\\sin R' : '\\frac{\\sin(' + kR + ')}{' + k + '}');
    const osc = isSin ? '\\cos(' + kR + ')' : '\\sin(' + kR + ')';
    return build(r, {
      stem: 'Tentukan nilai $' + INT('0', '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val: null, div: 0,
      okWhy: 'Benar. $\\int_{0}^{R}' + body + 'dx=' + IR + '$ terus berosilasi saat $R\\to\\infty$ dan tidak mendekati bilangan mana pun, jadi limitnya tidak ada.',
      cands: isSin ? [
        [q(1, k), 'Kamu menganggap $\\cos(\\infty)=0$. Padahal $\\cos(' + kR + ')$ tidak punya limit: ia terus berosilasi antara $-1$ dan $1$.'],
        [q(0), 'Kamu mengira luas di atas dan di bawah sumbu-$x$ saling menghapus. Nilai integral sampai $R$ justru bergoyang antara $0$ dan $' + qx(q(2, k)) + '$ dan tidak menetap di $0$.'],
        [q(2, k), 'Itu luas bertanda satu gelombang pertama ($0$ sampai $\\frac{\\pi}{' + k + '}$), nilai tertinggi dari $\\frac{1-\\cos(' + kR + ')}{' + k + '}$. Bukan limitnya, karena nilainya turun lagi.'],
        [q(-1, k), 'Menganggap $\\cos(\\infty)=0$ dan tanda terbalik.'],
      ] : [
        [q(0), 'Kamu menganggap $\\sin(\\infty)=0$. Padahal $\\sin(' + kR + ')$ tidak punya limit: ia terus berosilasi antara $-1$ dan $1$.'],
        [q(1, k), 'Kamu menganggap $\\sin(\\infty)=1$. Fungsi $\\sin(' + kR + ')$ tidak mendekati nilai tertentu: ia terus berosilasi.'],
        [q(-1, k), 'Kamu menganggap $\\sin(\\infty)=-1$. Fungsi $\\sin(' + kR + ')$ tidak mendekati nilai tertentu.'],
        [q(k), 'Antiturunan $\\int\\cos(kx)dx=\\frac{1}{k}\\sin(kx)$, bukan $k\\sin(kx)$, dan $\\sin(' + kR + ')$ tetap tidak punya limit.'],
      ],
      steps: [
        'Batas atas $\\infty$ ditangani dengan limit: ' + limDef('0', '\\infty', body, '\\lim_{R\\to\\infty}\\int_{0}^{R}' + body + '\\,dx'),
        'Antiturunan: $\\int ' + body + 'dx=' + Fx + '$, jadi $\\int_{0}^{R}' + body + 'dx=' + IR + '$.',
        'Saat $R\\to\\infty$, $' + osc + '$ terus berosilasi antara $-1$ dan $1$ dan tidak mendekati bilangan mana pun. Misalnya di $R=' + Rn + '$ nilai integralnya $0$, sedangkan di $R=' + Rn + '+\\frac{\\pi}{' + (2 * k) + '}$ nilainya $' + qx(q(1, k)) + '$.',
        'Limitnya tidak ada, jadi integralnya divergen (bukan karena tumbuh ke $\\infty$, melainkan karena tidak pernah menetap).',
      ],
      hints: hints3('Ganti $\\infty$ dengan $R$ dan hitung $\\lim_{R\\to\\infty}\\int_{0}^{R}' + body + 'dx$.', 'Antiturunan: $' + Fx + '$. Tulis hasilnya sebagai fungsi dari $R$.', 'Lihat apakah ' + (isSin ? '$\\cos(' + kR + ')$' : '$\\sin(' + kR + ')$') + ' mendekati satu bilangan saat $R$ membesar.'),
      verify: () => chkOsc(f, k, 1 / k),
    });
  };

  TT.bothEnds = function (r) {
    const p = r.pick([q(1, 3), q(1, 2), q(3, 2), q(2), q(5, 2), q(3)]), body = recip(p), f = (x) => Math.pow(x, -p.v), small = p.v < 1;
    const half = small ? q(1).div(q(1).sub(p)) : q(1).div(p.sub(1)), hv = qx(half);
    const convPart = small ? '\\int_{0}^{1}' + body + '\\,dx' : '\\int_{1}^{\\infty}' + body + '\\,dx', divPart = small ? '\\int_{1}^{\\infty}' : '\\int_{0}^{1}';
    return build(r, {
      stem: 'Tentukan nilai $' + INT('0', '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val: null, div: 1,
      okWhy: 'Benar. Integral ini tak wajar di kedua ujung. Bagian $' + divPart + '$ divergen (uji-$p$ dengan $p=' + qx(p) + '$), dan satu bagian divergen cukup membuat seluruh integral divergen.',
      cands: [
        [half, 'Itu hanya nilai $' + convPart + '$, bagian yang konvergen. Bagian lainnya ($' + divPart + '$) divergen, sehingga seluruh integral divergen.'],
        [q(0), 'Integran positif di mana-mana, jadi luasnya tidak mungkin $0$.'],
        [half.neg(), 'Integran positif di mana-mana, jadi luasnya tidak mungkin negatif.'],
        [half.mul(2), 'Menggandakan nilai satu bagian tidak menggantikan pemeriksaan bagian lainnya. Salah satu bagian divergen, dan itu cukup membuat seluruh integral divergen.'],
      ],
      steps: [
        'Integral ini tak wajar di KEDUA ujung: integrannya meledak di $x=0$ dan batas atasnya $\\infty$. Pecah di titik mana pun di antaranya, mis. $x=1$: $\\int_{0}^{\\infty}=\\int_{0}^{1}+\\int_{1}^{\\infty}$. Integralnya konvergen hanya bila keduanya konvergen.',
        'Uji-$p$: $\\int_{0}^{1}\\frac{dx}{x^{p}}$ konvergen $\\iff p<1$, sedangkan $\\int_{1}^{\\infty}\\frac{dx}{x^{p}}$ konvergen $\\iff p>1$.',
        'Dengan $p=' + qx(p) + '$: ' + (small ? 'bagian $\\int_{0}^{1}$ konvergen (nilainya $' + hv + '$), tetapi $\\int_{1}^{\\infty}$ divergen karena $p\\le1$.' : 'bagian $\\int_{1}^{\\infty}$ konvergen (nilainya $' + hv + '$), tetapi $\\int_{0}^{1}$ divergen karena $p\\ge1$.'),
        'Tidak ada $p$ yang membuat kedua bagian konvergen sekaligus (butuh $p<1$ dan $p>1$), jadi $\\int_{0}^{\\infty}\\frac{dx}{x^{p}}$ divergen untuk setiap $p$.',
      ],
      hints: hints3('Perhatikan kedua ujung: integran meledak di $x=0$ dan batas atasnya $\\infty$. Pecah integral di $x=1$.', 'Terapkan uji-$p$ pada tiap bagian: $\\int_0^1$ butuh $p<1$, $\\int_1^{\\infty}$ butuh $p>1$.', 'Apakah ada $p$ yang memenuhi kedua syarat sekaligus?'),
      verify: () => (small ? chkTail(stripUp(f), WHAT_UP) : chkTail(stripAt(f, 0, 1), WHAT_AT)),
    });
  };

  TT.mixedEnds = function (r) {
    if (r.chance(0.5)) { // ∫_0^∞ dx / (√x (x+c²)) = π/c
      const c = r.pick([1, 2, 3, 4]), c2 = c * c, body = '\\frac{1}{\\sqrt{x}\\,(x+' + c2 + ')}', f = (x) => 1 / (Math.sqrt(x) * (x + c2)), val = piq(1, c);
      return build(r, {
        stem: 'Tentukan nilai $' + INT('0', '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
        okWhy: 'Benar. Substitusi $u=\\sqrt{x}$ mengubahnya menjadi $\\int_{0}^{\\infty}\\frac{2\\,du}{u^{2}+' + c2 + '}=\\frac{2}{' + c + '}\\cdot\\frac{\\pi}{2}=' + T(val) + '$.',
        cands: [
          ['div', 'Integran meledak di $x=0$ dan rentangnya tak berhingga, tetapi dekat $0$ ia mirip $x^{-1/2}$ ($p=\\frac12<1$) dan di tak hingga mirip $x^{-3/2}$ ($p=\\frac32>1$). Kedua ujung konvergen.'],
          [piq(1, 2 * c), 'Faktor $2$ dari $dx=2u\\,du$ terlupa: $\\frac{dx}{\\sqrt{x}}=2\\,du$.'],
          [PI, 'Faktor $\\frac{1}{' + c + '}$ dari antiturunan $\\arctan$ terlupa.'],
          [piq(2, c), 'Kamu memakai $\\arctan(\\infty)=\\pi$. Yang benar $\\frac{\\pi}{2}$.'],
        ],
        steps: [
          'Ada dua titik bermasalah: integran meledak di $x=0$ (karena $\\frac{1}{\\sqrt{x}}$) dan batas atasnya $\\infty$. Pecah di $x=1$: dekat $0$ integran mirip $x^{-1/2}$ ($p=\\frac12<1$, konvergen), di tak hingga mirip $x^{-3/2}$ ($p=\\frac32>1$, konvergen). Jadi integral ini konvergen.',
          'Substitusi $u=\\sqrt{x}$: $x=u^{2}$ dan $dx=2u\\,du$, sehingga $\\frac{dx}{\\sqrt{x}}=2\\,du$. Batas: $x=0\\to u=0$ dan $x\\to\\infty\\Rightarrow u\\to\\infty$. Integralnya menjadi $\\int_{0}^{\\infty}\\frac{2\\,du}{u^{2}+' + c2 + '}$ (kini hanya tak wajar di $\\infty$).',
          'Antiturunan: $\\frac{2}{' + c + '}\\arctan\\frac{u}{' + c + '}$. Batas $0$ dan $\\infty$: $\\frac{2}{' + c + '}\\left(\\frac{\\pi}{2}-0\\right)=' + T(val) + '$.',
        ],
        hints: hints3('Ada dua titik bermasalah ($x=0$ dan $\\infty$). Substitusi $u=\\sqrt{x}$ menghilangkan akar dan titik meledaknya.', 'Dengan $x=u^{2}$, $dx=2u\\,du$: $\\frac{dx}{\\sqrt{x}}=2\\,du$ dan $x+' + c2 + '=u^{2}+' + c2 + '$.', 'Hasilnya berbentuk $\\frac{1}{u^{2}+c^{2}}$ yang diintegralkan menjadi $\\arctan$.'),
        verify: () => chkConv(f, 0, Infinity, numOf(val), [1]),
      });
    }
    const k = r.pick([1, 2, 3]), ek = 'e^{-' + kTx(k) + '\\sqrt{x}}', body = '\\frac{' + ek + '}{\\sqrt{x}}', f = (x) => Math.exp(-k * Math.sqrt(x)) / Math.sqrt(x), val = q(2, k);
    return build(r, {
      stem: 'Tentukan nilai $' + INT('0', '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
      okWhy: 'Benar. Substitusi $u=\\sqrt{x}$ mengubahnya menjadi $2\\int_{0}^{\\infty}e^{-' + kTx(k) + 'u}du=' + qx(val) + '$.',
      cands: [
        ['div', 'Integran meledak di $x=0$ dan rentangnya tak berhingga, tetapi dekat $0$ ia mirip $x^{-1/2}$ ($p=\\frac12<1$) dan di tak hingga ia menyusut eksponensial. Kedua ujung konvergen.'],
        [q(1, k), 'Faktor $2$ dari $dx=2u\\,du$ terlupa: $\\frac{dx}{\\sqrt{x}}=2\\,du$.'],
        [q(2 * k), 'Kamu mengalikan dengan $' + k + '$ alih-alih membagi: $\\int e^{-ku}du=\\frac{1}{k}$, bukan $k$.'],
        [q(-2, k), 'Pengurangan terbalik: integran positif, jadi luasnya tidak mungkin negatif.'],
        [q(2), 'Faktor $\\frac{1}{' + k + '}$ dari $\\int e^{-' + kTx(k) + 'u}du$ terlupa.'],
      ],
      steps: [
        'Ada dua titik bermasalah: integran meledak di $x=0$ (karena $\\frac{1}{\\sqrt{x}}$) dan batas atasnya $\\infty$. Dekat $0$ integran mirip $x^{-1/2}$ ($p=\\frac12<1$, konvergen), dan di tak hingga ia menyusut eksponensial (konvergen). Jadi integral ini konvergen.',
        'Substitusi $u=\\sqrt{x}$: $x=u^{2}$ dan $dx=2u\\,du$, sehingga $\\frac{dx}{\\sqrt{x}}=2\\,du$. Batas: $x=0\\to u=0$ dan $x\\to\\infty\\Rightarrow u\\to\\infty$. Integralnya menjadi $2\\int_{0}^{\\infty}e^{-' + kTx(k) + 'u}du$.',
        'Antiturunan: $2\\cdot\\left(-' + fr1(k) + 'e^{-' + kTx(k) + 'u}\\right)$. Batas $0$ dan $\\infty$: $0-\\left(-' + frac(2, k) + '\\right)=' + qx(val) + '$.',
      ],
      hints: hints3('Ada dua titik bermasalah ($x=0$ dan $\\infty$). Substitusi $u=\\sqrt{x}$ menyederhanakan keduanya sekaligus.', 'Dengan $x=u^{2}$, $dx=2u\\,du$: $\\frac{dx}{\\sqrt{x}}=2\\,du$, dan $e^{-' + kTx(k) + '\\sqrt{x}}=e^{-' + kTx(k) + 'u}$.', 'Sekarang integralnya $2\\int_0^{\\infty}e^{-' + kTx(k) + 'u}du$, integral eksponensial biasa.'),
      verify: () => chkConv(f, 0, Infinity, val.v, [1]),
    });
  };

  TT.lnlog = function (r) {
    const conv = r.chance(0.6), m = r.pick([1, 2]);
    let p;
    if (conv) p = r.pick(m === 1 ? [q(2), q(3), q(3, 2)] : [q(2), q(3)]); else p = m === 1 ? r.pick([q(1), q(1, 2)]) : q(1);
    const loT = m === 1 ? 'e' : 'e^{2}', lnp = p.eq(1) ? '\\ln x' : p.eq(q(1, 2)) ? '\\sqrt{\\ln x}' : '(\\ln x)^{' + qx(p) + '}', body = '\\frac{1}{x' + lnp + '}';
    const up = p.eq(1) ? '' : p.eq(q(1, 2)) ? '\\sqrt{u}' : 'u^{' + qx(p) + '}', du = '\\int_{' + m + '}^{\\infty}\\frac{du}{' + (up === '' ? 'u' : up) + '}';
    const e1 = q(1).sub(p);
    let key = null;
    if (conv) key = (p.d === 1 ? q(1, Math.pow(m, p.n - 1)) : q(1)).div(p.sub(1)); // L^{1-p}/(p-1)
    const f = (x) => 1 / (x * Math.pow(Math.log(x), p.v)), g = (u) => Math.pow(u, -p.v);
    let cands, okWhy, s3;
    if (conv) {
      const wrongB = mul(C(q(1).div(p.sub(1))), exp(C(q(m).mul(e1))));
      cands = [
        ['div', 'Integran mirip $\\frac{1}{x}$, tetapi faktor $(\\ln x)^{' + qx(p) + '}$ di penyebut membuatnya menyusut cukup cepat: setelah $u=\\ln x$ menjadi uji-$p$ dengan $p=' + qx(p) + '>1$.'],
        [wrongB, 'Batas bawah $x=' + loT + '$ dipakai langsung sebagai batas $u$. Padahal $u=\\ln x$, sehingga batas bawah $u$ adalah $\\ln ' + loT + '=' + m + '$.'],
        [q(1).div(p.sub(1)), 'Batas bawah $u$ dianggap $1$ padahal $\\ln ' + loT + '=' + m + '$. Nilai $\\frac{u^{1-p}}{1-p}$ harus dihitung di $u=' + m + '$.'],
        [key.neg(), 'Pengurangan terbalik: integran positif untuk $x>e$, jadi luasnya tidak mungkin negatif.'],
        [q(0), 'Suku di batas atas memang menuju $0$, tetapi nilai di batas bawah $u=' + m + '$ lupa dikurangkan.'],
      ];
      okWhy = 'Benar. Dengan $u=\\ln x$ batas bawah menjadi $u=' + m + '$, dan uji-$p$ ($p=' + qx(p) + '>1$) memberi $\\frac{' + m + '^{' + qx(e1) + '}}{' + qx(p.sub(1)) + '}=' + qx(key) + '$.';
      s3 = 'Uji-$p$ dengan $p=' + qx(p) + '>1$: konvergen. $\\int_{' + m + '}^{R}u^{-' + qx(p) + '}du=\\left[\\frac{u^{' + qx(e1) + '}}{' + qx(e1) + '}\\right]_{' + m + '}^{R}\\to0-\\frac{' + m + '^{' + qx(e1) + '}}{' + qx(e1) + '}=' + qx(key) + '$.';
    } else if (p.eq(1)) {
      cands = m === 1 ? [
        [q(0), '$\\ln(\\ln R)$ tumbuh sangat lambat, tetapi tidak berhenti: ia menuju $\\infty$. Menganggapnya $0$ salah.'],
        [q(1), 'Nilai $\\ln e=1$ dipakai sebagai nilai integral, padahal $\\ln(\\ln R)\\to\\infty$.'],
        [q(-1), 'Tanda terbalik dan suku di tak hingga dianggap $0$.'],
        [ln(2), 'Nilai $\\ln 2$ tidak berhubungan dengan integral ini; $\\ln(\\ln R)$ tumbuh tanpa batas.'],
      ] : [
        [neg(ln(2)), 'Kamu menganggap $\\ln(\\ln\\infty)=0$ sehingga tersisa $-\\ln(\\ln e^{2})=-\\ln2$. Padahal $\\ln(\\ln R)\\to\\infty$.'],
        [q(0), '$\\ln(\\ln R)$ tumbuh sangat lambat, tetapi tidak berhenti: ia menuju $\\infty$.'],
        [ln(2), 'Kamu hanya memakai suku batas bawah dan mengabaikan batas atas.'],
        [q(1), 'Nilai $1$ tidak berhubungan dengan integral ini; $\\ln(\\ln R)$ tumbuh tanpa batas.'],
      ];
      okWhy = 'Benar. Dengan $u=\\ln x$ integralnya menjadi $\\int_{' + m + '}^{\\infty}\\frac{du}{u}$ dengan $p=1$, yang divergen ($\\ln R-\\ln ' + m + '\\to\\infty$).';
      s3 = 'Uji-$p$ dengan $p=1$ (bukan $p>1$): $\\int_{' + m + '}^{R}\\frac{du}{u}=\\ln R-\\ln ' + m + '\\to\\infty$. Divergen.';
    } else { // p = 1/2, m = 1
      cands = [
        [q(-2), 'Kamu menganggap $2\\sqrt{R}\\to0$ sehingga tersisa $-2\\sqrt{1}=-2$. Padahal $2\\sqrt{R}$ membesar tanpa batas.'],
        [q(2), 'Kamu hanya memakai suku batas bawah $2\\sqrt{u}$ di $u=1$ dan mengabaikan batas atas.'],
        [q(0), 'Integran menuju $0$, tetapi luasnya tidak otomatis $0$ atau berhingga. Di sini $2\\sqrt{R}-2\\to\\infty$.'],
        [q(1), 'Nilai $1$ tidak berhubungan dengan integral ini; $2\\sqrt{R}-2$ membesar tanpa batas.'],
      ];
      okWhy = 'Benar. Dengan $u=\\ln x$ integralnya menjadi $\\int_{1}^{\\infty}\\frac{du}{\\sqrt{u}}$ dengan $p=\\frac12\\le1$, yang divergen ($2\\sqrt{R}-2\\to\\infty$).';
      s3 = 'Uji-$p$ dengan $p=\\frac12\\le1$: $\\int_{1}^{R}u^{-1/2}du=2\\sqrt{R}-2\\to\\infty$. Divergen.';
    }
    return build(r, {
      stem: 'Tentukan nilai $' + INT(loT, '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val: conv ? key : null, div: 1, cands, okWhy,
      steps: [
        'Batas atas $\\infty$ ditangani dengan limit. Integran berpola $\\frac{1}{x}\\cdot g(\\ln x)$, jadi substitusi $u=\\ln x$ dengan $du=\\frac{dx}{x}$.',
        'Ubah juga batasnya: $x=' + loT + '\\Rightarrow u=\\ln ' + loT + '=' + m + '$, dan $x\\to\\infty\\Rightarrow u\\to\\infty$. Integralnya menjadi $' + du + '$.',
        s3,
        conv ? 'Hasilnya $' + qx(key) + '$.' : 'Jadi integral aslinya divergen. (Perhatikan bahwa integran menuju $0$ di tak hingga, tetapi terlalu lambat.)',
      ],
      hints: hints3('Integran berbentuk $\\frac{1}{x}$ dikali fungsi dari $\\ln x$, jadi substitusi $u=\\ln x$ ($du=\\frac{dx}{x}$) cocok.', 'Jangan lupa mengubah batas: $x=' + loT + '$ menjadi $u=' + m + '$, dan $x\\to\\infty$ menjadi $u\\to\\infty$.', 'Integral dalam $u$ adalah uji-$p$: konvergen hanya bila pangkat $p>1$.'),
      verify: () => {
        const a = Math.exp(m), B = 1e8, lhs = geoInt(f, a, B), rhs = N.integrate(g, m, Math.log(B)), okSub = Math.abs(lhs - rhs) < 1e-6 * Math.max(1, Math.abs(rhs));
        if (conv) {
          const tail = N.integrate(g, m, Infinity), okV = Math.abs(tail - key.v) < 2e-6 * Math.max(1, Math.abs(key.v));
          return { ok: okSub && okV, detail: 'Mesin mengecek dua hal secara numerik: (1) substitusi $u=\\ln x$ memberi luas yang sama pada selang hingga ($' + fmt(lhs) + '$ dan $' + fmt(rhs) + '$) ' + (okSub ? '✓' : '✗') + '; (2) $\\int_{' + m + '}^{\\infty}u^{-' + qx(p) + '}du=' + fmt(tail) + '$ cocok dengan nilai eksak $' + fmt(key.v) + '$ ' + (okV ? '✓' : '✗') };
        }
        const w = Math.abs(geoInt(g, 1e3, 1e9)), okD = w > 0.5;
        return { ok: okSub && okD, detail: 'Mesin mengecek numerik: (1) substitusi $u=\\ln x$ memberi luas yang sama pada selang hingga ($' + fmt(lhs) + '$ dan $' + fmt(rhs) + '$) ' + (okSub ? '✓' : '✗') + '; (2) untuk $u$ dari $10^{3}$ sampai $10^{9}$ luas tambahannya masih ' + fmt(w) + ' (tidak mengecil), jadi limitnya tidak berhingga ' + (okD ? '✓' : '✗') };
      },
    });
  };

  TT.compSq = function (r) {
    const b = r.pick([1, 2, 3, -1, -2, -3]), c = r.pick([1, 2, 3]), form = r.pick(['all', 'all', 'half', 'q']);
    const lin = 2 * b, cst = b * b + c * c, f = (x) => 1 / ((x + b) * (x + b) + c * c);
    const den = 'x^{2}' + (lin > 0 ? '+' + lin : '-' + -lin) + 'x+' + cst, body = '\\frac{1}{' + den + '}';
    const uT = 'x' + (b > 0 ? '+' + b : '-' + -b), sqT = '(' + uT + ')^{2}+' + c * c;
    const loN = form === 'all' ? -Infinity : form === 'half' ? -b : c - b, loT = form === 'all' ? '-\\infty' : String(loN);
    const arcU = c === 1 ? '\\arctan(' + uT + ')' : '\\arctan\\frac{' + uT + '}{' + c + '}', pre = c === 1 ? '' : '\\frac{1}{' + c + '}', Fx = pre + arcU;
    const val = form === 'all' ? piq(1, c) : form === 'half' ? piq(1, 2 * c) : piq(1, 4 * c), vT = T(val);
    let cands, s3;
    if (form === 'all') {
      cands = [
        ['div', 'Kedua ujung tak hingga, tetapi integran menyusut seperti $\\frac{1}{x^{2}}$ di kedua arah ($p=2>1$), sehingga masing-masing bagian konvergen.'],
        [piq(1, 2 * c), 'Itu nilai satu setengah garis ($\\int_{' + -b + '}^{\\infty}$). Di sini kedua ujung tak hingga, dan keduanya menyumbang luas yang sama.'],
        [q(0), 'Kamu memakai $\\arctan(-\\infty)=+\\frac{\\pi}{2}$ sehingga $\\frac{\\pi}{2}-\\frac{\\pi}{2}=0$. Yang benar $\\arctan(-\\infty)=-\\frac{\\pi}{2}$, dan integran selalu positif.'],
        [piq(2, c), 'Kamu memakai $\\arctan(\\infty)=\\pi$ dan $\\arctan(-\\infty)=-\\pi$. Yang benar $\\pm\\frac{\\pi}{2}$.'],
        [PI, 'Faktor $\\frac{1}{' + c + '}$ dari antiturunan $\\arctan$ terlupa.'],
      ];
      s3 = 'Dua ujung tak hingga, jadi hitung dua limit: $' + arcU + '\\to\\frac{\\pi}{2}$ di $+\\infty$ dan $\\to-\\frac{\\pi}{2}$ di $-\\infty$. Hasilnya $' + pre + '\\left(\\frac{\\pi}{2}-\\left(-\\frac{\\pi}{2}\\right)\\right)=' + vT + '$.';
    } else if (form === 'half') {
      cands = [
        ['div', 'Integran menyusut seperti $\\frac{1}{x^{2}}$ di tak hingga ($p=2>1$), sehingga luasnya berhingga.'],
        [piq(1, c), 'Itu nilai seluruh garis ($\\int_{-\\infty}^{\\infty}$), bukan setengah garis dari pusat $x=' + -b + '$.'],
        [piq(1, 4 * c), 'Kamu memakai $\\arctan(\\infty)=\\frac{\\pi}{4}$; itu nilai $\\arctan1$, bukan limit di tak hingga.'],
        [piq(1, 2), 'Faktor $\\frac{1}{' + c + '}$ dari antiturunan terlupa.'],
        [q(0), 'Suku di batas bawah $x=' + -b + '$ memang bernilai $0$ ($\\arctan 0=0$), tetapi suku di batas atas menuju $' + vT + '$, bukan $0$.'],
      ];
      s3 = 'Di batas bawah $x=' + -b + '$: $u=' + uT.replace('x', String(-b)) + '=0$, jadi $F(' + -b + ')=\\frac{1}{' + c + '}\\arctan0=0$. Di $\\infty$: $F\\to\\frac{1}{' + c + '}\\cdot\\frac{\\pi}{2}$. Hasilnya $' + vT + '$.';
    } else {
      cands = [
        ['div', 'Integran menyusut seperti $\\frac{1}{x^{2}}$ di tak hingga ($p=2>1$), sehingga luasnya berhingga.'],
        [piq(1, 2 * c), 'Suku di batas bawah $x=' + loN + '$ lupa dikurangkan: di sana $u=' + c + '$ sehingga $\\arctan\\frac{u}{' + c + '}=\\arctan1=\\frac{\\pi}{4}$.'],
        [piq(3, 4 * c), 'Suku batas bawah dijumlahkan, bukan dikurangkan: seharusnya $F(\\infty)-F(' + loN + ')$.'],
        [piq(-1, 4 * c), 'Pengurangan terbalik: $F(' + loN + ')-F(\\infty)$. Integran positif, jadi luasnya tidak mungkin negatif.'],
        [piq(1, 4), 'Faktor $\\frac{1}{' + c + '}$ dari antiturunan terlupa.'],
      ];
      s3 = 'Di batas bawah $x=' + loN + '$: $u=' + uT.replace('x', '(' + loN + ')') + '=' + c + '$, jadi $F(' + loN + ')=\\frac{1}{' + c + '}\\arctan1=\\frac{\\pi}{' + (4 * c) + '}$. Di $\\infty$: $F\\to\\frac{\\pi}{' + (2 * c) + '}$. Hasilnya $\\frac{\\pi}{' + (2 * c) + '}-\\frac{\\pi}{' + (4 * c) + '}=' + vT + '$.';
    }
    return build(r, {
      stem: 'Tentukan nilai $' + INT(loT, '\\infty', body) + '$, atau nyatakan bahwa integral itu divergen.', val, div: 1,
      okWhy: 'Benar. Setelah melengkapkan kuadrat, antiturunannya $' + Fx + '$, dan $\\arctan$ menuju $\\frac{\\pi}{2}$ di $+\\infty$. Hasilnya $' + vT + '$.',
      cands,
      steps: [
        'Penyebut tidak punya akar real, jadi lengkapkan kuadrat: $' + den + '=' + sqT + '$.',
        'Dengan $u=' + uT + '$ ($du=dx$) integran menjadi $\\frac{1}{u^{2}+' + c * c + '}$, yang diintegralkan menjadi $\\arctan$: $F(x)=' + Fx + '$.',
        s3,
      ],
      hints: hints3('Penyebut kuadrat tanpa akar real: lengkapkan kuadrat menjadi $(x+b)^{2}+c^{2}$.', 'Substitusi $u=' + uT + '$ lalu pakai $\\int\\frac{du}{u^{2}+c^{2}}=\\frac{1}{c}\\arctan\\frac{u}{c}$.', 'Ingat $\\lim_{x\\to\\pm\\infty}\\arctan x=\\pm\\frac{\\pi}{2}$, lalu kurangkan nilai di batas bawah.'),
      verify: () => chkConv(f, loN, Infinity, numOf(val)),
    });
  };

  // @@PART3@@

  const pickT = (r, ks) => TT[r.pick(ks)](r);
  KC.register({
    id: 'int-tak-wajar', group: 'integral', title: 'Integral tak wajar', blurb: 'Batas tak hingga dan integran yang meledak: konvergen atau divergen?',
    materi: {
      ringkas: 'Integral tak wajar adalah integral yang salah satu batasnya tak hingga, atau yang integrannya meledak (tak terbatas) di suatu titik pada selang integrasi. Ia didefinisikan sebagai limit dari integral biasa: $\\int_a^{\\infty}f\\,dx=\\lim_{R\\to\\infty}\\int_a^{R}f\\,dx$, dan bila $f$ meledak di $x=a$ maka $\\int_a^{b}f\\,dx=\\lim_{\\varepsilon\\to0^{+}}\\int_{a+\\varepsilon}^{b}f\\,dx$. Bila limitnya ada dan berhingga, integralnya konvergen dan nilainya adalah limit itu; bila tidak, integralnya divergen. Bila titik masalah ada di tengah selang, pecah integral di titik itu: integralnya konvergen hanya bila kedua bagian konvergen.',
      rumus: ['$\\int_a^{\\infty}f\\,dx=\\lim_{R\\to\\infty}\\int_a^{R}f\\,dx,\\quad\\int_{-\\infty}^{b}f\\,dx=\\lim_{R\\to-\\infty}\\int_R^{b}f\\,dx$', 'Uji-$p$: $\\int_1^{\\infty}\\frac{dx}{x^{p}}$ konvergen $\\iff p>1$ (nilainya $\\frac{1}{p-1}$); $\\int_0^{1}\\frac{dx}{x^{p}}$ konvergen $\\iff p<1$ (nilainya $\\frac{1}{1-p}$)', '$\\int_0^{\\infty}e^{-kx}dx=\\frac1k\\ (k>0),\\qquad\\int_{-\\infty}^{\\infty}\\frac{dx}{x^{2}+c^{2}}=\\frac{\\pi}{c}$', 'Titik masalah $c$ di dalam $(a,b)$: $\\int_a^{b}f=\\int_a^{c}f+\\int_c^{b}f$, dan keduanya harus konvergen', '$\\int_{-\\infty}^{\\infty}f\\,dx=\\int_{-\\infty}^{0}f\\,dx+\\int_0^{\\infty}f\\,dx$ (dua limit terpisah, bukan $\\lim_{R\\to\\infty}\\int_{-R}^{R}$)'],
      salah: ['Menyubstitusi $\\infty$ ke antiturunan seperti bilangan biasa, bukan lewat limit.', 'Menyimpulkan konvergen hanya karena integrannya menuju $0$ di tak hingga: $\\frac1x\\to0$, tetapi $\\int_1^{\\infty}\\frac{dx}{x}$ divergen.', 'Memakai uji-$p$ terbalik: di tak hingga butuh $p>1$, sedangkan di $0$ butuh $p<1$.', 'Mengabaikan titik tak terbatas di dalam selang, misalnya menghitung $\\int_{-1}^{1}\\frac{dx}{x^{2}}$ sebagai $-2$.', 'Memakai $\\lim_{R\\to\\infty}\\int_{-R}^{R}$ untuk $\\int_{-\\infty}^{\\infty}$: untuk integran ganjil seperti $\\frac{x}{x^{2}+1}$ hasilnya $0$, padahal integralnya divergen.', 'Lupa membalik pengurangan atau menulis $F(a)-F(\\infty)$ sehingga luas yang positif menjadi negatif.'],
    },
    gen(r, level) {
      if (level === 1) return pickT(r, ['pInf', 'pInf', 'pInf', 'expInf', 'expInf', 'sing01', 'sing01']);
      if (level === 2) return pickT(r, ['xexp', 'arctanInf', 'arctanInf', 'lnInt', 'lnInt', 'ratInf', 'ratInf', 'classifyE', 'classifyE']);
      return pickT(r, ['interior', 'interior', 'symInf', 'symInf', 'osc', 'bothEnds', 'mixedEnds', 'mixedEnds', 'lnlog', 'lnlog', 'compSq', 'classifyH', 'classifyH']);
    },
  });
})();

;
