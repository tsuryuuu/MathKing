/* sd_t10a.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw, id = SD.id;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const lg = (a, x) => '{}^{' + a + '}\\log ' + x;
  const nl = (min, max, a, b, opens) => Fig.numberline({ min, max, step: 1, range: { a, b }, marks: [{ v: a, open: !!(opens && opens[0]) }, { v: b, open: !!(opens && opens[1]) }] });
  const uniq = (arr, ok) => { const seen = new Set([ok]), out = []; for (const p of arr) { if (seen.has(p[0])) continue; seen.add(p[0]); out.push(p); } return out; };

  // ======================================================= sma10-eksplog
  const EL = {
    pecahan(r, lv) {
      const b = r.pick([2, 3, 4, 5]), n = r.pick([2, 3, 4].filter((q) => Math.pow(b, q) < 400)), base = Math.pow(b, n), m = r.pick([1, 2, 3, -1, -2, -3]), ans = Math.pow(b, m);
      if (!valid(ans)) return EL.pecahan(r, lv);
      return SD.num(r, { stem: 'Nilai dari $' + base + '^{' + (m < 0 ? '-' : '') + '\\frac{' + Math.abs(m) + '}{' + n + '}}$ adalah ….', ans, tex: ftn, wrong: [[Math.pow(base, Math.abs(m)) / n, 'Pangkat pecahan $\\frac mn$ berarti akar ke-$n$ lalu dipangkatkan $m$; bukan dibagi $n$.'], [Math.pow(b, Math.abs(m)), m < 0 ? 'Tanda minus pada eksponen berarti kebalikan: $a^{-p}=\\frac1{a^p}$.' : 'Itu jawaban benar.'], [-Math.pow(b, Math.abs(m)), 'Eksponen negatif bukan hasil negatif, melainkan kebalikan.'], [Math.pow(b, -Math.abs(m)), m < 0 ? 'Itu jawaban benar.' : 'Eksponen positif tidak membalik nilai.'], [Math.pow(base, m) , 'Penyebut $n$ pada eksponen adalah akar, bukan dibuang.'], [Math.pow(n, m), 'Akar ke-$n$ dari ' + base + ' adalah ' + b + ', bukan ' + n + '.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. $' + base + '^{1/' + n + '}=' + b + '$, lalu dipangkatkan $' + m + '$: $' + b + '^{' + m + '}=' + ftn(ans) + '$.', intuition: 'Eksponen pecahan menggabungkan **akar** dan **pangkat**: $a^{m/n}=\\sqrt[n]{a^m}=(\\sqrt[n]a)^m$. Penyebut = jenis akar, pembilang = pangkat. Eksponen negatif = kebalikan.', steps: (() => { const am = Math.abs(m), fr = (m < 0 ? '-' : '') + '\\frac{' + am + '}{' + n + '}', kali = (x, k) => Array(k).fill(x).join('\\times '), v = Math.pow(b, am);
  return ['Cari dulu basis kecilnya: $' + base + '=' + kali(b, n) + '=' + b + '^{' + n + '}$.',
    'Ganti $' + base + '$ dengan bentuk itu: $' + base + '^{' + fr + '}=\\left(' + b + '^{' + n + '}\\right)^{' + fr + '}$.',
    'Pangkat yang dipangkatkan lagi berarti pangkatnya **dikalikan**: $' + n + '\\times\\left(' + fr + '\\right)=' + m + '$ (angka ' + n + ' saling coret).',
    'Jadi bentuknya tinggal $' + b + '^{' + m + '}$.',
    ...(m < 0 ? ['Pangkat negatif artinya **dibalik** jadi satu per: $' + b + '^{' + m + '}=\\frac{1}{' + b + '^{' + am + '}}$.'] : []),
    (am === 1 ? 'Pangkat 1 tidak mengubah angka: $' + b + '^{1}=' + b + '$.' : 'Kalikan $' + b + '$ sebanyak ' + am + ' kali: $' + b + '^{' + am + '}=' + kali(b, am) + '=' + v + '$.'),
    'Jadi hasilnya $' + ftn(ans) + '$.']; })(), hints: ['Penyebut eksponen = akar.', 'Tanda minus → kebalikan.'], plot: tb(['Bentuk', 'Arti'], [['a^(1/n)', 'akar ke-n dari a'], ['a^(m/n)', '(akar ke-n a)^m'], ['a^(-p)', '1 / a^p']], 'Eksponen pecahan'), check: () => Math.pow(base, m / n) });
    },
    persEks(r, lv) {
      const c = r.pick([2, 3, 5]), p = r.pick([1, 2, 3]), q = r.int(-4, 4), x = r.int(-3, 5), e = p * x + q; if (e < -3 || e > 5) return EL.persEks(r, lv);
      const rhs = Math.pow(c, e);
      return SD.num(r, { stem: 'Nilai $x$ yang memenuhi $' + c + '^{' + SM.lin(p, q, 'x') + '}=' + ftn(rhs) + '$ adalah ….', ans: x, allowNeg: true, wrong: [[rhs, 'Itu ruas kanan; samakan basisnya lalu samakan eksponen.'], [e, 'Itu eksponen $' + SM.lin(p, q, 'x') + '$; masih harus diselesaikan untuk $x$.'], [p === 1 ? x + 1 : Math.round(e / p), 'Selesaikan $' + p + 'x' + SM.term(q, '') + '=' + e + '$ dengan benar; pindahkan konstanta dulu.'], [e - q, 'Setelah memindahkan $' + q + '$ masih harus dibagi $' + p + '$.'], [-x, 'Tanda terbalik saat memindahkan ruas.'], [e + q, 'Konstanta dipindahkan dengan berlawanan tanda.']].filter((w) => Number.isFinite(w[0]) && w[0] !== x), okWhy: 'Benar. $' + c + '^{' + SM.lin(p, q, 'x') + '}=' + c + '^{' + e + '}$ → $' + SM.lin(p, q, 'x') + '=' + e + '$ → $x=' + x + '$.', intuition: 'Fungsi eksponen **satu-satu**: $a^m=a^n\\iff m=n$ (untuk $a>0,a\\neq1$). Karena itu, **samakan basis** di kedua ruas, lalu samakan eksponennya.', steps: (() => { const L = SM.lin(p, q, 'x'), ae = Math.abs(e), P = Math.pow(c, ae), kali = Array(ae).fill(c).join('\\times ');
  const ubah = e === 0 ? 'Ingat, bilangan apa pun (bukan 0) pangkat 0 hasilnya 1: $' + c + '^{0}=1$.' : e > 0 ? (e === 1 ? 'Ruas kanan sudah basis ' + c + ': $' + c + '=' + c + '^{1}$.' : 'Pecah ruas kanan jadi perkalian ' + c + ': $' + P + '=' + kali + '=' + c + '^{' + e + '}$.') : 'Ruas kanan pecahan, jadi pangkatnya negatif: $\\frac{1}{' + P + '}=\\frac{1}{' + c + '^{' + ae + '}}=' + c + '^{' + e + '}$.';
  const out = ['Tujuannya: buat kedua ruas punya basis yang sama, yaitu ' + c + '.', ubah, 'Sekarang persamaannya $' + c + '^{' + L + '}=' + c + '^{' + e + '}$.', 'Basis sudah sama, berarti pangkatnya juga harus sama: $' + L + '=' + e + '$.'];
  if (q !== 0) out.push('Pindahkan $' + q + '$ ke kanan (tandanya berubah): $' + (p === 1 ? 'x' : p + 'x') + '=' + e + (q > 0 ? '-' + q : '+' + (-q)) + '=' + (e - q) + '$.');
  if (p !== 1) out.push('Bagi kedua ruas dengan ' + p + ': $x=\\frac{' + (e - q) + '}{' + p + '}=' + x + '$.');
  out.push('Cek dengan memasukkan lagi: $' + p + '\\times(' + x + ')' + SM.term(q, '') + '=' + e + '$. Cocok, jadi $x=' + x + '$.');
  return out; })(), hints: ['Samakan basis dulu.', 'Lalu selesaikan persamaan linear.'], plot: Fig.plane({ xmin: -3, xmax: 6, ymin: 0, ymax: Math.max(8, Math.min(60, Math.ceil(c ** Math.min(4, (p * 6 + q))))), free: true, items: [{ t: 'fn', f: (t) => Math.pow(c, p * t + q), c: 'ln1' }, { t: 'h', y: Math.min(rhs, 60), c: 'dash', dash: true }].slice(0, rhs <= 60 ? 2 : 1) }), check: () => { for (let t = -10; t <= 10; t += 0.5) if (Math.abs(Math.pow(c, p * t + q) - rhs) < 1e-9) return t; return NaN; } });
    },
    logNilai(r, lv) {
      const b = r.pick([2, 3, 5, 10]), k = r.nz(-3, 5), arg = Math.pow(b, k); if (b === 10 && k > 3) return EL.logNilai(r, lv); if (b === 5 && k > 3) return EL.logNilai(r, lv);
      const argT = k >= 0 ? String(arg) : '\\frac{1}{' + Math.pow(b, -k) + '}';
      return SD.num(r, { stem: 'Nilai dari $' + lg(b, argT) + '$ adalah ….', ans: k, allowNeg: true, wrong: [[arg, 'Itu numerus; logaritma menanyakan **pangkatnya**: $' + b + '^{?}=' + argT + '$.'], [-k, k < 0 ? 'Kebalikan menghasilkan pangkat negatif: $' + b + '^{' + k + '}=' + argT + '$.' : 'Tanda terbalik.'], [Math.round(arg / b), 'Logaritma bukan pembagian: tanyakan "basis dipangkatkan berapa".'], [k + 1, 'Hitungan pangkat meleset satu; cek $' + b + '^{' + k + '}$.'], [k - 1, 'Hitungan pangkat meleset satu; cek $' + b + '^{' + k + '}$.']].filter((w) => Number.isFinite(w[0]) && w[0] !== k), okWhy: 'Benar. $' + b + '^{' + k + '}=' + argT + '$ sehingga logaritmanya $' + k + '$.', intuition: '**Logaritma** adalah kebalikan eksponen: $^a\\log x=y\\iff a^y=x$. Bacalah sebagai pertanyaan: "$a$ dipangkatkan berapa agar menghasilkan $x$?"', steps: (() => { const ak = Math.abs(k), daftar = Array.from({ length: ak }, (_, i) => '$' + b + '^{' + (i + 1) + '}=' + Math.pow(b, i + 1) + '$').join(', ');
  return ['Logaritma itu pertanyaan: "' + b + ' dipangkatkan berapa supaya jadi $' + argT + '$?" Tulis $' + b + '^{?}=' + argT + '$.',
    (k > 0 ? 'Coba pangkat ' + b + ' satu per satu: ' + daftar + '.' : 'Yang dicari berbentuk pecahan "satu per", berarti pangkatnya **negatif**.'),
    ...(k < 0 ? ['Hitung pangkat ' + b + ' untuk penyebutnya: ' + daftar + '.', 'Balik jadi satu per: $' + argT + '=\\frac{1}{' + b + '^{' + ak + '}}=' + b + '^{' + k + '}$.'] : []),
    'Yang cocok adalah pangkat $' + k + '$.',
    'Jadi $' + lg(b, argT) + '=' + k + '$.']; })(), hints: ['Ubah ke bentuk pangkat.', 'Cari pangkat yang tepat.'], plot: tb(['Eksponen', 'Logaritma'], [['2³ = 8', '²log 8 = 3'], ['10² = 100', 'log 100 = 2'], ['3⁻² = 1/9', '³log(1/9) = −2']], 'Dua sisi satu hubungan'), check: () => Math.round(Math.log(arg) / Math.log(b)) });
    },
    sifatLog(r, lv) {
      const b = r.pick([2, 3, 5]), a1 = r.int(1, 4), a2 = r.int(1, 4), a3 = r.int(1, 3), kind = r.pick(['jumlah', 'campur']);
      const ans = kind === 'jumlah' ? a1 + a2 : a1 + a2 - a3, expr = kind === 'jumlah' ? lg(b, Math.pow(b, a1)) + '+' + lg(b, Math.pow(b, a2)) : lg(b, Math.pow(b, a1)) + '+' + lg(b, Math.pow(b, a2)) + '-' + lg(b, Math.pow(b, a3));
      if (kind === 'jumlah') { const x = Math.pow(b, a1) * 1, y = Math.pow(b, a2); return SD.num(r, { stem: 'Nilai dari $' + lg(b, x) + '+' + lg(b, y) + '$ adalah ….', ans, wrong: [[a1 * a2, 'Penjumlahan logaritma = logaritma hasil **kali** numerus, bukan perkalian nilai logaritma.'], [Math.round(Math.log(x + y) / Math.log(b) * 100) / 100, 'Numerus dikalikan, bukan dijumlahkan: $\\log x+\\log y=\\log(xy)$.'], [x + y, 'Itu jumlah numerus; yang dijumlahkan adalah nilai logaritmanya.'], [a1 + a2 + 1, 'Hitungan meleset; hitung tiap logaritma dulu.'], [a1 + a2 - 1, 'Hitungan meleset; hitung tiap logaritma dulu.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. $' + lg(b, x) + '=' + a1 + '$ dan $' + lg(b, y) + '=' + a2 + '$, jumlah $' + ans + '$. Lewat sifat: $' + lg(b, x * y) + '=' + ans + '$.', intuition: 'Karena $a^m\\cdot a^n=a^{m+n}$, logaritma mengubah **kali menjadi tambah**: $\\log(xy)=\\log x+\\log y$; dan bagi menjadi kurang: $\\log\\frac xy=\\log x-\\log y$.', steps: ['Suku pertama: $' + b + '^{' + a1 + '}=' + x + '$, jadi $' + lg(b, x) + '=' + a1 + '$.',
  'Suku kedua: $' + b + '^{' + a2 + '}=' + y + '$, jadi $' + lg(b, y) + '=' + a2 + '$.',
  'Jumlahkan kedua hasil: $' + a1 + '+' + a2 + '=' + ans + '$.',
  'Cek cara lain: log dijumlah berarti isinya **dikali**: $' + x + '\\times' + y + '=' + x * y + '$.',
  'Lalu $' + b + '^{' + ans + '}=' + x * y + '$, jadi $' + lg(b, x * y) + '=' + ans + '$. Cocok.'], hints: ['Ubah tiap logaritma jadi bilangan.', 'Atau gabungkan numerusnya.'], plot: tb(['Sifat', 'Rumus'], [['kali', 'log(xy) = log x + log y'], ['bagi', 'log(x/y) = log x − log y'], ['pangkat', 'log xⁿ = n log x']], 'Sifat logaritma'), check: () => Math.round(Math.log(x * y) / Math.log(b)) }); }
      const x = Math.pow(b, a1), y = Math.pow(b, a2), z = Math.pow(b, a3);
      return SD.num(r, { stem: 'Nilai dari $' + lg(b, x) + '+' + lg(b, y) + '-' + lg(b, z) + '$ adalah ….', ans, wrong: [[a1 + a2 + a3, 'Pengurangan logaritma tetap pengurangan: $-' + a3 + '$, bukan $+' + a3 + '$.'], [a1 + a2, 'Suku terakhir $-' + lg(b, z) + '=-' + a3 + '$ terlewat.'], [a1 * a2 - a3, 'Nilai logaritma dijumlahkan, bukan dikalikan.'], [a1 - a2 - a3, 'Tanda suku kedua adalah $+$.'], [Math.round(Math.log((x + y) / z) / Math.log(b) * 100) / 100, 'Numerus dikalikan/dibagi (bukan dijumlah): $\\frac{xy}{z}$.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. $' + a1 + '+' + a2 + '-' + a3 + '=' + ans + '$; atau $' + lg(b, (x * y) / z) + '=' + ans + '$.', intuition: 'Kali → tambah, bagi → kurang. Hitung masing-masing logaritma lalu operasikan, atau gabungkan: $\\log\\frac{xy}{z}$.', steps: ['Suku pertama: $' + b + '^{' + a1 + '}=' + x + '$, jadi $' + lg(b, x) + '=' + a1 + '$.',
  'Suku kedua: $' + b + '^{' + a2 + '}=' + y + '$, jadi $' + lg(b, y) + '=' + a2 + '$.',
  'Suku ketiga: $' + b + '^{' + a3 + '}=' + z + '$, jadi $' + lg(b, z) + '=' + a3 + '$.',
  'Kerjakan dari kiri, tambah dulu: $' + a1 + '+' + a2 + '=' + (a1 + a2) + '$.',
  'Lalu kurangi suku ketiga: $' + (a1 + a2) + '-' + a3 + '=' + ans + '$.',
  'Cek: tambah berarti kali, kurang berarti bagi: $\\frac{' + x + '\\times' + y + '}{' + z + '}=' + ftn(Math.pow(b, ans)) + '$, dan itu sama dengan $' + b + '^{' + ans + '}$.'], hints: ['Hitung satu per satu.', 'Perhatikan tanda minus.'], plot: tb(['Sifat', 'Rumus'], [['kali', 'log(xy) = log x + log y'], ['bagi', 'log(x/y) = log x − log y']], 'Sifat logaritma'), check: () => Math.round(Math.log((x * y) / z) / Math.log(b)) });
    },
    persLog(r, lv) {
      const b = r.pick([2, 3, 5]), k = r.int(1, b === 2 ? 4 : 2), p = r.pick([1, 2]), q = r.int(-3, 6), N = Math.pow(b, k), x = (N - q) / p; if (!Number.isInteger(x)) return EL.persLog(r, lv);
      return SD.num(r, { stem: 'Nilai $x$ yang memenuhi $' + lg(b, SM.lin(p, q, 'x')) + '=' + k + '$ adalah ….', ans: x, allowNeg: true, wrong: [[N, 'Itu nilai numerus $' + SM.lin(p, q, 'x') + '$ (hasil $' + b + '^{' + k + '}$), bukan $x$.'], [k, 'Itu nilai logaritma, bukan $x$.'], [(N + q) / p, 'Konstanta $' + q + '$ dipindahkan dengan tanda berlawanan.'], [N - q, 'Setelah memindahkan konstanta masih harus dibagi $' + p + '$.'], [b * k, 'Logaritma bukan perkalian: $' + lg(b, 'u') + '=' + k + '\\Rightarrow u=' + b + '^{' + k + '}$.']].filter((w) => Number.isFinite(w[0]) && w[0] !== x), okWhy: 'Benar. $' + SM.lin(p, q, 'x') + '=' + b + '^{' + k + '}=' + N + '$ → $x=' + x + '$ (numerus $' + N + '>0$ ✓).', intuition: 'Ubah bentuk logaritma menjadi pangkat: $^a\\log u=k\\iff u=a^k$. Setelah selesai, **periksa syarat numerus $u>0$** (dan basis positif ≠ 1).', steps: (() => { const L = SM.lin(p, q, 'x');
  const out = ['Ubah bentuk log ke bentuk pangkat: basis ' + b + ' dipangkatkan ' + k + ' sama dengan isi log. Jadi $' + L + '=' + b + '^{' + k + '}$.',
    'Hitung pangkatnya: $' + b + '^{' + k + '}=' + (k > 1 ? Array(k).fill(b).join('\\times ') + '=' : '') + N + '$. Persamaannya jadi $' + L + '=' + N + '$.'];
  if (q !== 0) out.push('Pindahkan $' + q + '$ ke kanan (tandanya berubah): $' + (p === 1 ? 'x' : p + 'x') + '=' + N + (q > 0 ? '-' + q : '+' + (-q)) + '=' + (N - q) + '$.');
  if (p !== 1) out.push('Bagi kedua ruas dengan ' + p + ': $x=\\frac{' + (N - q) + '}{' + p + '}=' + x + '$.');
  out.push('Cek syarat: isi log harus positif. $' + p + '\\times(' + x + ')' + SM.term(q, '') + '=' + N + '$, positif, jadi $x=' + x + '$ sah.');
  return out; })(), hints: ['Ubah ke bentuk pangkat.', 'Cek syarat numerus positif.'], plot: tb(['Langkah', 'Bentuk'], [['log', 'ᵃlog u = k'], ['pangkat', 'u = aᵏ'], ['syarat', 'u > 0']], 'Menyelesaikan persamaan logaritma'), check: () => { const u = p * x + q; return Math.abs(Math.log(u) / Math.log(b) - k) < 1e-9 && u > 0 ? x : NaN; } });
    },
    pertidak(r, lv) {
      const c = r.pick([2, 3, 5]), k = r.int(1, 4), kind = r.pick(lv === 1 ? ['eks'] : ['eks', 'eksTurun', 'log']), dir = r.pick(['>', '<']), flip = (d) => (d === '>' ? '<' : '>');
      if (kind === 'eks') return SM.mcx(r, { stem: 'Penyelesaian $' + c + '^{x}' + dir + c ** k + '$ adalah ….', ok: ['x' + dir + k, 'Benar. Basis $' + c + '>1$ → fungsi naik, tanda tetap: $x' + dir + k + '$.'], bad: [['x' + flip(dir) + k, 'Basis $' + c + '>1$ **tidak** membalik tanda.'], ['x' + dir + c ** k, 'Itu ruas kanan; samakan basis dulu: $' + c ** k + '=' + c + '^{' + k + '}$.'], ['x' + dir + (-k), 'Eksponen $' + k + '$, bukan $' + -k + '$.'], ['x' + flip(dir) + (-k), 'Basis $' + c + '>1$ tidak membalik tanda; eksponennya $' + k + '$.']], intuition: 'Untuk basis $a>1$ fungsi $a^x$ **naik**: $a^m>a^n\\iff m>n$ (tanda tetap). Untuk $0<a<1$ fungsi **turun** sehingga tanda **dibalik**.', steps: (() => { const P = c ** k, t = dir === '>' ? k + 1 : k - 1;
  return ['Tulis ruas kanan dengan basis ' + c + ': $' + P + '=' + (k > 1 ? Array(k).fill(c).join('\\times ') + '=' : '') + c + '^{' + k + '}$.',
    'Pertidaksamaannya jadi $' + c + '^{x}' + dir + c + '^{' + k + '}$.',
    'Basisnya ' + c + ', lebih dari 1. Makin besar pangkat, makin besar hasilnya, jadi **tanda tetap**.',
    'Bandingkan pangkatnya saja: $x' + dir + k + '$.',
    'Cek satu contoh, $x=' + t + '$: $' + c + '^{' + t + '}=' + c ** t + '$, memang $' + c ** t + dir + P + '$. Cocok.']; })(), hints: ['Samakan basis.', 'Basis > 1 atau < 1?'], plot: Fig.plane({ xmin: -1, xmax: 5, ymin: 0, ymax: 10, free: true, items: [{ t: 'fn', f: (x) => Math.pow(c, x), c: 'ln1' }] }), check: () => { const f = (x) => Math.pow(c, x) > c ** k; return dir === '>' ? f(k + 1) && !f(k - 1) : !f(k + 1) && f(k - 1) === false && Math.pow(c, k - 1) < c ** k; } });
      if (kind === 'eksTurun') return SM.mcx(r, { stem: 'Penyelesaian $\\left(\\frac12\\right)^{x}' + dir + '2^{-' + k + '}$ adalah ….', ok: ['x' + flip(dir) + k, 'Benar. $\\left(\\frac12\\right)^x=2^{-x}$; $2^{-x}' + dir + '2^{-' + k + '}$ → $-x' + dir + '-' + k + '$ → $x' + flip(dir) + k + '$ (basis $<1$ membalik tanda).'], bad: [['x' + dir + k, 'Basis $\\frac12<1$: fungsi turun, tanda **harus dibalik**.'], ['x' + dir + (-k), 'Hitungan eksponen: $2^{-k}=\\left(\\frac12\\right)^{k}$, jadi pembandingnya $k$.'], ['x' + flip(dir) + (-k), 'Samakan basis: $\\left(\\frac12\\right)^{k}$ → $x$ dibandingkan dengan $k$, bukan $-k$.']], intuition: 'Untuk basis antara 0 dan 1, fungsi eksponen **turun**: eksponen lebih besar → nilai lebih kecil. Maka saat membandingkan eksponen, **tanda pertidaksamaan dibalik**.', steps: (() => { const t = dir === '>' ? k - 1 : k + 1;
  return ['Samakan basis. Pangkat negatif artinya dibalik: $2^{-' + k + '}=\\left(\\frac12\\right)^{' + k + '}$.',
    'Pertidaksamaannya jadi $\\left(\\frac12\\right)^{x}' + dir + '\\left(\\frac12\\right)^{' + k + '}$.',
    'Basisnya $\\frac12$, kurang dari 1. Makin besar pangkat, hasilnya justru **makin kecil**.',
    'Karena itu saat membandingkan pangkatnya, **tanda dibalik**: $x' + flip(dir) + k + '$.',
    'Cek satu contoh, $x=' + t + '$: $\\left(\\frac12\\right)^{' + t + '}=' + ftn(Math.pow(0.5, t)) + '$, memang $' + ftn(Math.pow(0.5, t)) + dir + ftn(Math.pow(0.5, k)) + '$. Cocok.']; })(), hints: ['Samakan basis jadi $\\frac12$.', 'Basis < 1 membalik tanda.'], plot: Fig.plane({ xmin: -5, xmax: 5, ymin: 0, ymax: 10, free: true, items: [{ t: 'fn', f: (x) => Math.pow(0.5, x), c: 'ln1' }] }), check: () => { const f = (x) => Math.pow(0.5, x) > Math.pow(2, -k); const t = dir === '>' ? f(k - 1) : f(k + 1); return dir === '>' ? (f(k - 1) === true && f(k + 1) === false) : (f(k + 1) === false && f(k - 1) === true); } });
      const b = r.pick([2, 3]), m = r.int(1, 3), u0 = r.int(0, 3), hi = Math.pow(b, m) + u0;
      return SM.mcx(r, { stem: 'Penyelesaian $' + lg(b, 'x' + SM.term(-u0, '')) + '<' + m + '$ adalah ….', ok: [u0 + '<x<' + hi, 'Benar. Numerus harus positif: $x-' + u0 + '>0\\Rightarrow x>' + u0 + '$, dan $x-' + u0 + '<' + b + '^{' + m + '}\\Rightarrow x<' + hi + '$.'], bad: [['x<' + hi, 'Syarat numerus $x-' + u0 + '>0$ (yaitu $x>' + u0 + '$) terlupa.'], [u0 + '<x<' + (Math.pow(b, m) + 0 === hi ? hi + 1 : Math.pow(b, m)), 'Batas atas: $x-' + u0 + '<' + Math.pow(b, m) + '$ → $x<' + hi + '$ (konstanta ' + u0 + ' ikut dipindahkan).'], ['x>' + u0, 'Itu hanya syarat numerus; pertidaksamaan intinya memberi batas atas.'], [u0 + '<x<' + (hi + 1), 'Batas atas hitungan meleset satu.']].filter((p) => p[0] !== u0 + '<x<' + hi), intuition: 'Pertidaksamaan logaritma dengan basis $>1$: tanda tetap, **ditambah syarat numerus $>0$**. Penyelesaian akhir adalah irisan keduanya.', steps: (() => { const P = Math.pow(b, m), U = 'x' + SM.term(-u0, '');
  const out = ['Syarat pertama: isi log harus positif, $' + U + '>0$' + (u0 ? ', artinya $x>' + u0 + '$.' : '.'),
    'Syarat kedua: ubah ke bentuk pangkat. Basis ' + b + ' lebih dari 1 jadi tanda tetap: $' + U + '<' + b + '^{' + m + '}$.',
    'Hitung pangkatnya: $' + b + '^{' + m + '}=' + P + '$, jadi $' + U + '<' + P + '$.'];
  if (u0) out.push('Tambahkan ' + u0 + ' di kedua ruas: $x<' + P + '+' + u0 + '=' + hi + '$.');
  out.push('Dua syarat harus benar bersamaan: $x>' + u0 + '$ dan $x<' + hi + '$.', 'Jadi $' + u0 + '<x<' + hi + '$.');
  return out; })(), hints: ['Ubah ke pangkat.', 'Jangan lupa numerus > 0.'], plot: SD.fig ? nl(Math.min(0, u0 - 1), hi + 2, u0, hi, [true, true]) : null, check: () => { for (let x = u0 - 1; x <= hi + 2; x += 0.5) { const v = x - u0, inn = v > 0 && Math.log(v) / Math.log(b) < m; if (inn !== (x > u0 && x < hi)) return false; } return true; } });
    },
    basis(r, lv) {
      const p = r.pick([2, 3]), i = r.int(1, 3), j = r.int(1, 4), k = r.int(1, 4), A = Math.pow(p, i), B = Math.pow(p, j), C = Math.pow(p, k), ans = k / i; if (A === B || B === C || A > 100 || C > 300 || B > 100) return EL.basis(r, lv);
      return SD.num(r, { stem: 'Nilai dari $' + lg(A, B) + '\\cdot' + lg(B, C) + '$ adalah ….', ans, tex: ftn, wrong: [[j / i, 'Itu hanya logaritma pertama: ' + lg(A, B) + '. Faktor kedua juga dihitung.'], [(j * k) / i, 'Perkalian logaritma berantai berbasis nyambung: $^a\\log b\\cdot{}^b\\log c={}^a\\log c$ (bukan dikali $j$).'], [i / k, 'Terbalik: hasilnya $^{a}\\log c=\\frac{k}{i}$.'], [k / j, 'Itu logaritma kedua saja.'], [(j + k) / i, 'Logaritma berantai dikalikan, bukan dijumlah.']].filter((w) => valid(w[0]) && Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. $^a\\log b\\cdot{}^b\\log c={}^a\\log c$: $' + lg(A, C) + '=\\frac{' + k + '}{' + i + '}$.', intuition: 'Perubahan basis: $^a\\log b=\\dfrac{\\log b}{\\log a}$. Karena itu rantai $^a\\log b\\cdot{}^b\\log c=\\frac{\\log b}{\\log a}\\cdot\\frac{\\log c}{\\log b}={}^a\\log c$ — $b$ saling menghapus.', steps: ['Semua angka bisa ditulis sebagai pangkat ' + p + ': $' + A + '=' + p + '^{' + i + '}$, $' + B + '=' + p + '^{' + j + '}$, $' + C + '=' + p + '^{' + k + '}$.',
  'Log pertama bertanya: $' + A + '^{?}=' + B + '$. Pangkatnya: $' + i + '\\times ?=' + j + '$, jadi $' + lg(A, B) + '=\\frac{' + j + '}{' + i + '}$.',
  'Log kedua bertanya: $' + B + '^{?}=' + C + '$. Pangkatnya: $' + j + '\\times ?=' + k + '$, jadi $' + lg(B, C) + '=\\frac{' + k + '}{' + j + '}$.',
  'Kalikan keduanya: $\\frac{' + j + '}{' + i + '}\\times\\frac{' + k + '}{' + j + '}$.',
  'Angka ' + j + ' ada di atas dan di bawah, jadi dicoret: sisanya $\\frac{' + k + '}{' + i + '}$.',
  'Jadi hasilnya $' + ftn(ans) + '$.'], hints: ['Ubah semua ke basis ' + p + '.', 'Suku tengah saling menghapus.'], plot: tb(['Sifat', 'Rumus'], [['ubah basis', 'ᵃlog b = log b / log a'], ['kebalikan', 'ᵃlog b = 1 / ᵇlog a'], ['berantai', 'ᵃlog b · ᵇlog c = ᵃlog c']], 'Ubah basis'), check: () => (Math.log(B) / Math.log(A)) * (Math.log(C) / Math.log(B)) });
    },
  };
  SD.topic({ id: 'sma10-eksplog', cls: 10, title: 'Eksponen dan logaritma', blurb: 'Eksponen pecahan, persamaan dan pertidaksamaan eksponen, definisi dan sifat logaritma, persamaan dan pertidaksamaan logaritma', prereq: true,
    gen: (r, lv) => EL[r.pick(lv === 1 ? ['pecahan', 'persEks', 'logNilai', 'sifatLog'] : lv === 2 ? ['pecahan', 'persEks', 'logNilai', 'sifatLog', 'persLog', 'pertidak'] : ['pecahan', 'persLog', 'pertidak', 'basis', 'sifatLog', 'persEks'])](r, lv) });
  SD.materi('sma10-eksplog', {
    intuisi: R`Eksponen mengubah perkalian berulang menjadi pangkat, dan **logaritma adalah kebalikannya**: ia menjawab "dipangkatkan berapa?". Karena $a^m a^n=a^{m+n}$, logaritma mengubah **kali menjadi tambah** (itulah alasan tabel logaritma dan penggaris hitung dulu berguna). Eksponen pecahan menyambungkan pangkat dengan akar. Fungsi eksponen bersifat **satu-satu**, sehingga persamaan dapat diselesaikan dengan menyamakan basis. Waspada: basis $<1$ **membalik** tanda pertidaksamaan, dan numerus logaritma harus **positif**.`,
    konteks: R`Dipakai pada bunga majemuk, peluruhan radioaktif, skala Richter dan desibel, pH, dan pertumbuhan populasi. **Prasyarat kalkulus**: $e^x$ dan $\ln x$ adalah fungsi paling penting kalkulus; turunan $a^x$ dan $\log_a x$, limit tak hingga, dan integral $\int\frac1x dx=\ln|x|+C$ semuanya dibangun di atas bab ini.`,
    rumus: [
      [R`a^{m/n}=\sqrt[n]{a^m},\qquad a^{-p}=\frac1{a^p}`, R`$a>0$ untuk pangkat pecahan; $a\neq0$ untuk pangkat negatif.`],
      [R`a^{f(x)}=a^{g(x)}\iff f(x)=g(x)`, R`$a>0,\ a\neq1$. Pertidaksamaan: tanda tetap bila $a>1$, **dibalik** bila $0<a<1$.`],
      [R`{}^{a}\log x=y\iff a^y=x`, R`Syarat: $a>0$, $a\neq1$, $x>0$.`],
      [R`\log(xy)=\log x+\log y,\quad \log\frac xy=\log x-\log y,\quad \log x^n=n\log x`, R`Basis sama, numerus positif.`],
      [R`{}^{a}\log b=\frac{\log b}{\log a}=\frac1{{}^{b}\log a},\qquad {}^a\log b\cdot{}^b\log c={}^a\log c`, R`Perubahan basis.`],
      [R`{}^a\log u<{}^a\log v\iff u<v\ (a>1),\ \text{dengan }u>0`, R`Untuk $0<a<1$ tanda dibalik; numerus harus positif.`],
    ],
    contoh: [
      { judul: 'Persamaan eksponen dan logaritma (pemanasan)', soal: R`Tentukan $x$ dari $4^{x-1}=32$ dan dari $\!{}^{2}\log(3x-2)=4$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 5, ymin: 0, ymax: 40, free: true, items: [{ t: 'fn', f: (x) => Math.pow(4, x - 1), c: 'ln1' }, { t: 'h', y: 32, c: 'dash', dash: true }, { t: 'pt', x: 3.5, y: 32, label: 'x = 3,5' }] }), R`Kurva $4^{x-1}$ memotong $y=32$ di $x=3{,}5$.`),
        langkah: [
          [R`4^{x-1}=(2^2)^{x-1}=2^{2x-2},\quad 32=2^5`, 'Samakan basis menjadi 2.'],
          [R`2x-2=5\Rightarrow x=\tfrac72=3{,}5`, 'Samakan eksponen lalu selesaikan.'],
          [R`3x-2=2^4=16\Rightarrow x=6`, 'Persamaan logaritma: ubah ke bentuk pangkat.'],
          [R`3(6)-2=16>0`, 'Cek syarat numerus: positif, jadi $x=6$ berlaku. Cek pertama: $4^{2{,}5}=2^5=32$.'],
        ], hasil: R`$x=3{,}5$ dan $x=6$.`, cek: () => Math.pow(4, 2.5) === 32 && Math.log(16) / Math.log(2) === 4 },
      { judul: 'Pertidaksamaan logaritma dan sifat (jebakan ujian)', soal: R`Selesaikan $\!{}^{3}\log(x-1)\le2$, lalu hitung $\!{}^{3}\log 18-{}^{3}\log2$.`,
        grafik: SD.fig(nl(0, 12, 1, 10, [true, false]), R`Numerus positif ($x>1$) dan $x\le10$.`),
        langkah: [
          [R`x-1>0\Rightarrow x>1`, 'Syarat numerus.'],
          [R`x-1\le3^2=9\Rightarrow x\le10`, 'Basis $3>1$ → tanda tetap.'],
          [R`1<x\le10`, 'Irisan kedua syarat.'],
          [R`{}^3\log\tfrac{18}{2}={}^3\log9=2`, 'Selisih logaritma = logaritma hasil bagi.'],
        ], hasil: R`$1<x\le10$; nilai logaritma 2.`, cek: () => Math.abs(Math.log(18) / Math.log(3) - Math.log(2) / Math.log(3) - 2) < 1e-12 && 1 + 9 === 10 },
    ],
    jebakan: [
      [R`$^{2}\log(x+y)={}^{2}\log x+{}^{2}\log y$.`, R`Yang berlaku: $\log(xy)=\log x+\log y$ (kali, bukan tambah).`],
      [R`Mengabaikan syarat numerus pada persamaan logaritma.`, R`Periksa hasil: numerus harus $>0$; akar yang membuatnya negatif dibuang.`],
      [R`Tanda tetap pada $\left(\frac12\right)^x>\left(\frac12\right)^3$ sehingga $x>3$.`, R`Basis $<1$ membalik tanda: $x<3$.`],
      [R`$a^{-n}=-a^n$.`, R`$a^{-n}=\frac1{a^n}$ (kebalikan).`],
      [R`$\log(x^2)=(\log x)^2$.`, R`$\log x^2=2\log x$.`],
    ],
    pra: ['smp9-pangkat', 'smp9-kuadrat', 'smp8-fungsi'], lanjut: ['sma10-fungsi', 'sma11-barisan', 'der-barisan', 'lim-substitusi', 'tur-pangkat'],
  });

  // ======================================================= sma10-mutlak
  const MU = {
    nilai(r, lv) {
      const a = r.int(-9, 9), b = r.int(-9, 9), c = r.int(-9, 9), ans = Math.abs(a - b) - Math.abs(c) + Math.abs(a * c);
      return SD.num(r, { stem: 'Nilai dari $|' + a + '-(' + b + ')|-|' + c + '|+|' + a + '\\cdot(' + c + ')|$ adalah ….', ans, allowNeg: true, wrong: [[a - b - c + a * c, 'Tanda mutlak membuat tiap suku tidak negatif; hitung dulu $|\\cdot|$.'], [Math.abs(a - b) + Math.abs(c) + Math.abs(a * c), 'Suku $-|c|$ tetap dikurangkan.'], [Math.abs(a - b - Math.abs(c) + a * c), 'Nilai mutlak berlaku per suku, bukan pada seluruh ekspresi.'], [Math.abs(a) - Math.abs(b) - Math.abs(c) + Math.abs(a * c), '$|a-(b)|\\neq|a|-|b|$; hitung selisihnya dulu.'], [ans + 2 * Math.abs(c), 'Tanda $-|c|$ terbalik.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. $' + Math.abs(a - b) + '-' + Math.abs(c) + '+' + Math.abs(a * c) + '=' + ans + '$.', intuition: '$|x|$ adalah **jarak** $x$ dari 0 pada garis bilangan, sehingga selalu $\\ge0$: $|x|=x$ jika $x\\ge0$ dan $-x$ jika $x<0$. Hitung isi tanda mutlak dulu, baru ambil jaraknya.', steps: (() => { const v1 = Math.abs(a - b), v2 = Math.abs(c), v3 = Math.abs(a * c);
  return ['Kerjakan isi mutlak pertama: $' + a + '-(' + b + ')=' + (a - b) + '$.',
    'Mutlak artinya jarak dari nol, jadi tanda minus hilang: $|' + (a - b) + '|=' + v1 + '$.',
    'Mutlak kedua: $|' + c + '|=' + v2 + '$.',
    'Isi mutlak ketiga: $' + a + '\\times(' + c + ')=' + a * c + '$.',
    'Lalu buang tandanya: $|' + a * c + '|=' + v3 + '$.',
    'Susun lagi sesuai soal: $' + v1 + '-' + v2 + '+' + v3 + '$.',
    'Hitung dari kiri: $' + v1 + '-' + v2 + '=' + (v1 - v2) + '$.',
    'Terakhir: $' + (v1 - v2) + '+' + v3 + '=' + ans + '$.']; })(), hints: ['Hitung isi tiap |·| lebih dulu.', 'Mutlak = jarak ke 0.'], plot: Fig.plane({ xmin: -5, xmax: 5, ymin: -1, ymax: 5, items: [{ t: 'fn', f: (x) => Math.abs(x), c: 'ln1', label: 'y=|x|', lx: 3.5 }] }), check: () => { const f = (v) => Math.sqrt(v * v); return f(a - b) - f(c) + f(a * c); } });
    },
    persamaan(r, lv) {
      const a = r.pick([1, 2, 3]), x1 = r.int(-6, 6), x2 = r.int(-6, 6); if (x1 === x2) return MU.persamaan(r, lv);
      const mid = (x1 + x2) / 2, half = Math.abs(x1 - x2) / 2; const A = a, B = -a * mid, c = a * half; if (!Number.isInteger(B) || !Number.isInteger(c)) return MU.persamaan(r, lv);
      const ask = r.pick(['jumlah', 'besar', 'kali']), ans = ask === 'jumlah' ? x1 + x2 : ask === 'besar' ? Math.max(x1, x2) : x1 * x2;
      return SD.num(r, { stem: 'Himpunan penyelesaian $|' + SM.lin(A, B, 'x') + '|=' + c + '$. ' + { jumlah: 'Jumlah semua penyelesaiannya adalah ….', besar: 'Penyelesaian yang terbesar adalah ….', kali: 'Hasil kali kedua penyelesaiannya adalah ….' }[ask], ans, allowNeg: true, wrong: [[ask === 'besar' ? Math.min(x1, x2) : ask === 'jumlah' ? Math.max(x1, x2) : x1 + x2, 'Perhatikan yang ditanya; persamaan mutlak biasanya punya **dua** penyelesaian.'], [ask === 'jumlah' ? 2 * mid + 1 : ans + 1, 'Hitungan meleset: selesaikan $' + SM.lin(A, B, 'x') + '=' + c + '$ dan $' + SM.lin(A, B, 'x') + '=-' + c + '$.'], [-ans, 'Tanda terbalik.'], [ask === 'kali' ? (c - B) / A + (-c - B) / A + 1 : (c - B) / A, 'Hanya satu kasus yang dihitung; gunakan kedua: $=' + c + '$ dan $=-' + c + '$.'], [ask === 'besar' ? (c + B) / A : ans + 2, 'Konstanta $' + B + '$ dipindahkan dengan tanda berlawanan.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. $' + SM.lin(A, B, 'x') + '=' + c + '$ → $x=' + (c - B) / A + '$; $' + SM.lin(A, B, 'x') + '=-' + c + '$ → $x=' + (-c - B) / A + '$.', intuition: '$|u|=c$ ($c>0$) berarti $u$ berjarak $c$ dari nol: **$u=c$ atau $u=-c$**. Selesaikan kedua kasus. Bila $c<0$ tidak ada penyelesaian (jarak tak mungkin negatif).', steps: (() => { const L = SM.lin(A, B, 'x');
  const kasus = (nama, k) => { const o = [nama + ': isi mutlak sama dengan $' + k + '$, yaitu $' + L + '=' + k + '$.'];
    if (B !== 0) o.push('Pindahkan $' + B + '$ ke kanan: $' + (A === 1 ? 'x' : A + 'x') + '=' + k + (B > 0 ? '-' + B : '+' + (-B)) + '=' + (k - B) + '$.');
    if (A !== 1) o.push('Bagi dengan ' + A + ': $x=\\frac{' + (k - B) + '}{' + A + '}=' + (k - B) / A + '$.');
    return o; };
  const u = (c - B) / A, w = (-c - B) / A;
  return ['Mutlak sama dengan ' + c + ' berarti isinya bisa $' + c + '$ atau $' + (-c) + '$. Jadi ada dua kasus.', ...kasus('Kasus 1', c), ...kasus('Kasus 2', -c),
    ask === 'jumlah' ? 'Yang ditanya jumlahnya: $' + u + '+(' + w + ')=' + ans + '$.' : ask === 'kali' ? 'Yang ditanya hasil kalinya: $' + u + '\\times(' + w + ')=' + ans + '$.' : 'Yang ditanya terbesar: antara $' + u + '$ dan $' + w + '$, yang lebih besar $' + ans + '$.']; })(), hints: ['Pisah dua kasus.', 'Selesaikan keduanya.'], plot: Fig.plane({ xmin: Math.min(x1, x2, 0) - 3, xmax: Math.max(x1, x2, 0) + 3, ymin: -1, ymax: c + 4, free: true, items: [{ t: 'fn', f: (x) => Math.abs(A * x + B), c: 'ln1' }, { t: 'h', y: c, c: 'dash', dash: true }, { t: 'pt', x: x1, y: c }, { t: 'pt', x: x2, y: c }] }), check: () => { const sols = []; for (let x = -40; x <= 40; x += 0.5) if (Math.abs(Math.abs(A * x + B) - c) < 1e-9) sols.push(x); return ask === 'jumlah' ? sols.reduce((s, v) => s + v, 0) : ask === 'besar' ? Math.max(...sols) : sols.reduce((s, v) => s * v, 1); } });
    },
    pertidak(r, lv) {
      const a = r.int(-6, 6), b = r.int(1, 6), kind = r.pick(lv === 1 ? ['kecil'] : ['kecil', 'besar', 'kecilSama']), lo = a - b, hi = a + b, P = 'x' + SM.term(-a, '');
      const sg = { kecil: ['<', lo + '<x<' + hi, 'Benar. $|u|<b\\iff -b<u<b$: $-' + b + '<' + P + '<' + b + '$.'], besar: ['>', 'x<' + lo + '\\text{ atau }x>' + hi, 'Benar. $|u|>b\\iff u<-b$ atau $u>b$.'], kecilSama: ['\\le', lo + '\\le x\\le ' + hi, 'Benar. $|u|\\le b\\iff -b\\le u\\le b$ (batas ikut).'] }[kind];
      const inner = '|' + (a === 0 ? 'x' : P) + '|' + sg[0] + b;
      return SM.mcx(r, { stem: 'Penyelesaian $' + inner + '$ adalah ….', ok: [sg[1], sg[2]], bad: uniq([[lo + '<x<' + hi, kind === 'kecil' ? '' : 'Bentuk "kurang dari" cocok untuk mutlak $<$; untuk $' + (kind === 'besar' ? '>' : '\\le') + '$ gunakan bentuk yang sesuai.'], ['x<' + lo + '\\text{ atau }x>' + hi, kind === 'besar' ? '' : 'Mutlak "lebih besar dari" memberi dua daerah luar; di sini tandanya ' + (kind === 'kecil' ? '$<$' : '$\\le$') + ' → daerah di antara.'], [(-a - b) + '<x<' + (-a + b), 'Titik pusat adalah $x=' + a + '$ (dari $' + P + '=0$), bukan $' + -a + '$.'], [(lo + 1) + '<x<' + (hi - 1), 'Batas: $a\\pm b=' + lo + '$ dan $' + hi + '$ (jangan digeser).'], [lo + '\\le x\\le ' + hi, kind === 'kecilSama' ? '' : 'Tanda $' + (kind === 'kecil' ? '<' : '>') + '$ tidak mengikutkan titik batas.'], [(kind === 'besar' ? 'x<' + lo + '\\text{ atau }x>' + hi : 'x<' + lo + '\\text{ atau }x>' + hi) + '', '']].filter((p) => p[1] !== ''), sg[1]), intuition: '$|x-a|$ adalah **jarak** $x$ ke $a$. "$<b$" berarti dekat: di antara $a-b$ dan $a+b$. "$>b$" berarti jauh: di luar kedua titik itu (dua daerah, kata "atau").', steps: (() => { const U = a === 0 ? 'x' : P, s = sg[0] + ' ';
  const out = ['Baca $|' + U + '|$ sebagai jarak dari $x$ ke $' + a + '$. Jaraknya harus $' + s + b + '$.'];
  if (kind === 'besar') {
    out.push('Jarak **lebih dari** ' + b + ' berarti di luar, ada dua kemungkinan: $' + U + '<' + (-b) + '$ atau $' + U + '>' + b + '$.');
    if (a) out.push('Kemungkinan kiri, pindahkan konstantanya: $x<' + (-b) + SM.term(a, '') + '=' + lo + '$.', 'Kemungkinan kanan: $x>' + b + SM.term(a, '') + '=' + hi + '$.');
    out.push('Jadi $x<' + lo + '$ atau $x>' + hi + '$.');
  } else {
    out.push('Jarak **paling jauh** ' + b + ' berarti isinya terjepit: $' + (-b) + s + U + s + b + '$.');
    if (a) out.push('Supaya tinggal $x$, ' + (a > 0 ? 'tambahkan ' + a : 'kurangi ' + (-a)) + ' di ketiga bagian: $' + (-b) + SM.term(a, '') + s + 'x' + s + b + SM.term(a, '') + '$.');
    out.push('Hitung: $' + lo + s + 'x' + s + hi + '$.', kind === 'kecilSama' ? 'Tandanya $\\le$, jadi angka batas ikut masuk.' : 'Tandanya $<$, jadi angka batas tidak ikut.');
  }
  return out; })(), hints: ['Mutlak = jarak ke pusat.', '< dekat, > jauh.'], plot: Fig.numberline({ min: Math.min(lo, -2) - 1, max: Math.max(hi, 2) + 1, step: 1, range: kind === 'besar' ? undefined : { a: lo, b: hi }, marks: [{ v: lo, open: kind !== 'kecilSama' }, { v: hi, open: kind !== 'kecilSama' }] }), check: () => { for (let x = lo - 3; x <= hi + 3; x += 0.5) { const m = Math.abs(x - a), t = kind === 'kecil' ? m < b : kind === 'besar' ? m > b : m <= b; const o = kind === 'kecil' ? x > lo && x < hi : kind === 'besar' ? x < lo || x > hi : x >= lo && x <= hi; if (t !== o) return false; } return true; } });
    },
    banyak(r, lv) {
      const a = r.int(-5, 5), b = r.int(2, 7), ask = r.pick(['kecil', 'sama']), ans = ask === 'kecil' ? 2 * b - 1 : 2 * b + 1;
      return SD.num(r, { stem: 'Banyak bilangan bulat $x$ yang memenuhi $|x' + SM.term(-a, '') + '|' + (ask === 'kecil' ? '<' : '\\le') + b + '$ adalah ….', ans, wrong: [[ask === 'kecil' ? 2 * b : 2 * b - 1, ask === 'kecil' ? 'Titik batas tidak termasuk (tanda $<$): hasilnya $2b-1$.' : 'Titik batas termasuk (tanda $\\le$): hasilnya $2b+1$.'], [b, 'Penyelesaian berada di kedua sisi pusat, jadi sekitar dua kali.'], [2 * b + 1 + (ask === 'kecil' ? 2 : 1), 'Hitungan meleset; daftarkan dari $' + (a - b) + '$ sampai $' + (a + b) + '$.'], [2 * b - 2 + (ask === 'kecil' ? 0 : 0), 'Hitungan meleset; daftarkan bilangan bulat dari batas bawah hingga atas.']].filter((w) => w[0] !== ans), okWhy: 'Benar. ' + (ask === 'kecil' ? '$' + (a - b) + '<x<' + (a + b) + '$ → ' + ans + ' bilangan bulat.' : '$' + (a - b) + '\\le x\\le ' + (a + b) + '$ → ' + ans + ' bilangan bulat.'), intuition: 'Mutlak "dekat" mengurung $x$ dalam selang simetris di sekitar pusat. Menghitung bilangan bulat dalam selang: $<$ → bilangan di antara tanpa batas ($2b-1$), $\\le$ → termasuk batas ($2b+1$).', steps: (() => { const U = a === 0 ? 'x' : 'x' + SM.term(-a, ''), s = ask === 'kecil' ? '<' : '\\le ', kiri = ask === 'kecil' ? a - b + 1 : a - b, kanan = ask === 'kecil' ? a + b - 1 : a + b;
  const out = ['Buka mutlaknya jadi jepitan: $' + (-b) + s + U + s + b + '$.'];
  if (a) out.push((a > 0 ? 'Tambahkan ' + a : 'Kurangi ' + (-a)) + ' di ketiga bagian: $' + (a - b) + s + 'x' + s + (a + b) + '$.');
  out.push(ask === 'kecil' ? 'Tandanya $<$, batas tidak ikut. Bilangan bulat terkecil $' + kiri + '$, terbesar $' + kanan + '$.' : 'Tandanya $\\le$, batas ikut. Bilangan bulat terkecil $' + kiri + '$, terbesar $' + kanan + '$.',
    'Cara menghitung banyaknya: terbesar dikurangi terkecil, lalu ditambah 1.',
    'Hitung: $' + kanan + '-(' + kiri + ')+1=' + ans + '$.', 'Jadi ada $' + ans + '$ bilangan bulat.');
  return out; })(), hints: ['Tulis selangnya.', 'Batas ikut atau tidak?'], plot: Fig.numberline({ min: a - b - 1, max: a + b + 1, step: 1, range: { a: a - b, b: a + b }, marks: [{ v: a - b, open: ask === 'kecil' }, { v: a + b, open: ask === 'kecil' }] }), check: () => { let c = 0; for (let x = a - b - 3; x <= a + b + 3; x++) if (ask === 'kecil' ? Math.abs(x - a) < b : Math.abs(x - a) <= b) c++; return c; } });
    },
    duaMutlak(r, lv) {
      const p = r.int(-6, 6), q = r.int(-6, 6); if (p === q) return MU.duaMutlak(r, lv);
      const x = (-p - q) / 2; if (!valid(x)) return MU.duaMutlak(r, lv);
      return SD.num(r, { stem: 'Nilai $x$ yang memenuhi $|x' + SM.term(p, '') + '|=|x' + SM.term(q, '') + '|$ adalah ….', ans: x, tex: ftn, allowNeg: true, wrong: [[(p + q) / 2, 'Tanda terbalik: $x+p=-(x+q)$ → $2x=-(p+q)$.'], [-p, 'Itu akar satu sisi saja, bukan titik tengah dua sisi.'], [p - q, 'Hitungan meleset; jarak ke $-p$ sama dengan jarak ke $-q$ → di tengah.'], [(q - p) / 2, 'Kasus $x+p=x+q$ tidak punya solusi; gunakan $x+p=-(x+q)$.'], [-q, 'Itu akar sisi lain.']].filter((w) => valid(w[0]) && Math.abs(w[0] - x) > 1e-12), okWhy: 'Benar. $x' + SM.term(p, '') + '=-(x' + SM.term(q, '') + ')$ → $2x=' + -(p + q) + '$ → $x=' + ftn(x) + '$.', intuition: '$|A|=|B|$ berarti $A=B$ atau $A=-B$. Kasus $A=B$ di sini tidak mungkin ($p\\neq q$), sehingga hanya $A=-B$. Secara geometri: titik yang **sama jauh** dari $-p$ dan $-q$ adalah titik tengahnya.', steps: (() => { const U = 'x' + SM.term(p, ''), V = 'x' + SM.term(q, ''), t = -p - q;
  return ['Dua mutlak sama besar berarti isinya **sama**, atau **berlawanan tanda**.',
    'Coba yang sama: $' + U + '=' + V + '$. Kalau $x$ dicoret, tersisa $' + p + '$ harus sama dengan $' + q + '$. Itu mustahil, jadi tidak ada solusi dari sini.',
    'Coba yang berlawanan: $' + U + '=-(' + V + ')$.',
    'Tanda minus masuk ke dalam kurung: $' + U + '=-x' + SM.term(-q, '') + '$.',
    'Kumpulkan $x$ di kiri (tambahkan $x$ ke kedua ruas): $2x' + SM.term(p, '') + '=' + (-q) + '$.',
    ...(p !== 0 ? ['Pindahkan angka ke kanan: $2x=' + (-q) + SM.term(-p, '') + '=' + t + '$.'] : []),
    'Bagi 2: $x=\\frac{' + t + '}{2}' + (ftn(x) === '\\frac{' + t + '}{2}' ? '' : '=' + ftn(x)) + '$.']; })(), hints: ['A = B atau A = −B.', 'Titik sama jauh = titik tengah.'], plot: Fig.plane({ xmin: -10, xmax: 10, ymin: -1, ymax: 12, free: true, items: [{ t: 'fn', f: (t) => Math.abs(t + p), c: 'ln1' }, { t: 'fn', f: (t) => Math.abs(t + q), c: 'ln3' }, { t: 'pt', x, y: Math.abs(x + p), label: 'sama', c: 'dot2' }] }), check: () => { for (let t = -30; t <= 30; t += 0.5) if (Math.abs(Math.abs(t + p) - Math.abs(t + q)) < 1e-9) return t; return NaN; } });
    },
  };
  SD.topic({ id: 'sma10-mutlak', cls: 10, title: 'Persamaan dan pertidaksamaan nilai mutlak', blurb: 'Definisi |x| sebagai jarak, persamaan dan pertidaksamaan nilai mutlak', prereq: true,
    gen: (r, lv) => MU[r.pick(lv === 1 ? ['nilai', 'persamaan', 'pertidak', 'banyak'] : lv === 2 ? ['persamaan', 'pertidak', 'banyak', 'nilai', 'duaMutlak'] : ['persamaan', 'pertidak', 'banyak', 'duaMutlak'])](r, lv) });
  SD.materi('sma10-mutlak', {
    intuisi: R`$|x|$ adalah **jarak** $x$ dari 0 pada garis bilangan, sehingga selalu tidak negatif: $|x|=x$ bila $x\ge0$ dan $|x|=-x$ bila $x<0$. Lebih umum, $|x-a|$ adalah jarak $x$ ke $a$. Dari makna jarak ini semua aturan muncul: $|u|=c$ → $u=\pm c$; $|u|<c$ → **dekat** ($-c<u<c$); $|u|>c$ → **jauh** ($u<-c$ atau $u>c$).`,
    konteks: R`Dipakai untuk toleransi pengukuran ("selisih tidak lebih dari 0,5 mm"), galat dan kesalahan, serta jarak. **Prasyarat kalkulus**: **definisi limit** memakai $|x-a|<\delta$ dan $|f(x)-L|<\varepsilon$; kontinuitas, kekonvergenan barisan, dan "limit kiri-kanan" semuanya berbicara tentang jarak. Grafik $|x|$ juga contoh fungsi kontinu yang tidak terdiferensialkan di 0.`,
    rumus: [
      [R`|x|=\begin{cases}x,&x\ge0\\-x,&x<0\end{cases},\qquad |x|=\sqrt{x^2}`, R`Selalu $|x|\ge0$.`],
      [R`|u|=c\iff u=c\ \text{atau}\ u=-c`, R`Syarat $c\ge0$; bila $c<0$ tidak ada penyelesaian.`],
      [R`|u|<c\iff -c<u<c,\qquad |u|\le c\iff -c\le u\le c`, R`Daerah "di antara" (satu selang).`],
      [R`|u|>c\iff u<-c\ \text{atau}\ u>c`, R`Daerah "di luar" (dua selang); batas ikut jika $\ge$.`],
      [R`|A|=|B|\iff A=\pm B,\qquad |A|<|B|\iff A^2<B^2`, R`Kuadratkan kedua ruas hanya bila keduanya mutlak.`],
    ],
    contoh: [
      { judul: 'Persamaan mutlak dan jarak (pemanasan)', soal: R`Selesaikan $|2x-6|=8$ dan gambarkan sebagai jarak.`,
        grafik: SD.fig(Fig.plane({ xmin: -4, xmax: 8, ymin: -1, ymax: 12, free: true, items: [{ t: 'fn', f: (x) => Math.abs(2 * x - 6), c: 'ln1' }, { t: 'h', y: 8, c: 'dash', dash: true }, { t: 'pt', x: -1, y: 8, label: '-1' }, { t: 'pt', x: 7, y: 8, label: '7' }] }), R`Kurva memotong $y=8$ di dua titik.`),
        langkah: [
          [R`2x-6=8\Rightarrow x=7`, 'Kasus isi mutlak sama dengan $+8$.'],
          [R`2x-6=-8\Rightarrow x=-1`, 'Kasus isi mutlak sama dengan $-8$.'],
          [R`|2(7)-6|=8,\ |2(-1)-6|=8`, 'Cek: keduanya benar.'],
          [R`|2x-6|=2|x-3|=8\Rightarrow |x-3|=4`, 'Cara lain: jarak $x$ ke 3 adalah 4 → $x=3\\pm4$.'],
        ], hasil: R`$x=-1$ atau $x=7$.`, cek: () => Math.abs(14 - 6) === 8 && Math.abs(-2 - 6) === 8 && 3 + 4 === 7 && 3 - 4 === -1 },
      { judul: 'Pertidaksamaan mutlak (jebakan ujian)', soal: R`Selesaikan $|3x+1|\le5$ dan $|x-2|>3$.`,
        grafik: SD.fig(Fig.numberline({ min: -4, max: 8, step: 1, marks: [{ v: -2, open: false }, { v: 4 / 3, open: false }, { v: -1, open: true }, { v: 5, open: true }] }), R`Selang pertama $[-2,\frac43]$; dua daerah luar $x<-1$ atau $x>5$.`),
        langkah: [
          [R`-5\le3x+1\le5`, '"Kurang dari" → di antara.'],
          [R`-6\le3x\le4\Rightarrow -2\le x\le\tfrac43`, 'Kurangi 1 lalu bagi 3 (positif, tanda tetap).'],
          [R`x-2<-3\ \text{atau}\ x-2>3`, '"Lebih dari" → di luar, dengan kata **atau**.'],
          [R`x<-1\ \text{atau}\ x>5`, 'Tambahkan 2 pada masing-masing.'],
        ], hasil: R`$-2\le x\le\frac43$; $x<-1$ atau $x>5$.`, cek: () => { for (let x = -6; x <= 8; x += 0.25) { if ((Math.abs(3 * x + 1) <= 5) !== (x >= -2 && x <= 4 / 3)) return false; if ((Math.abs(x - 2) > 3) !== (x < -1 || x > 5)) return false; } return true; } },
    ],
    jebakan: [
      [R`$|x|=-3$ punya penyelesaian $x=-3$.`, R`Jarak tidak negatif: tidak ada penyelesaian.`],
      [R`$|x|>2$ diselesaikan sebagai $-2>x>2$.`, R`Dua daerah terpisah: $x<-2$ **atau** $x>2$.`],
      [R`$|x-3|=|x|-3$.`, R`Mutlak tidak mendistribusi atas pengurangan.`],
      [R`$\sqrt{x^2}=x$.`, R`$\sqrt{x^2}=|x|$ (hasil tidak negatif).`],
      [R`Membagi dengan bilangan negatif tanpa membalik tanda pada $|u|\le c$ setelah $-c\le u\le c$.`, R`Bila membagi dengan bilangan negatif, balik tanda.`],
    ],
    pra: ['smp7-pltv', 'smp7-bilangan', 'smp9-kuadrat'], lanjut: ['sma10-fungsi', 'lim-kontinu'],
  });

  // ======================================================= sma10-spltv
  const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const SP = {
    sistem(r, lv) {
      let M, sol, dd; do { M = [0, 1, 2].map(() => [r.nz(-3, 4), r.nz(-3, 4), r.nz(-3, 4)]); sol = [r.int(-4, 5), r.int(-4, 5), r.int(-4, 5)]; dd = det3(M); } while (dd === 0 || Math.abs(dd) > 40 || M.some((row) => row.every((v) => v === 0)));
      const rhs = M.map((row) => row[0] * sol[0] + row[1] * sol[1] + row[2] * sol[2]), eqs = M.map((row, i) => '(' + (i + 1) + ')\\ ' + SM.poly([[row[0], 'x'], [row[1], 'y'], [row[2], 'z']]) + '=' + rhs[i]);
      const ask = r.pick(['x', 'y', 'z', 'jumlah']), ans = ask === 'x' ? sol[0] : ask === 'y' ? sol[1] : ask === 'z' ? sol[2] : sol[0] + sol[1] + sol[2], [x, y, z] = sol;
      const label = ask === 'jumlah' ? '$x+y+z$' : '$' + ask + '$';
      const cand = ask === 'x' ? [y, z] : ask === 'y' ? [x, z] : ask === 'z' ? [x, y] : [x * y * z, x + y - z];
      return SD.num(r, { stem: 'Sistem persamaan: $' + eqs.join('$; $') + '$. Nilai ' + label + ' adalah ….', ans, allowNeg: true, wrong: [[cand[0], ask === 'jumlah' ? 'Itu hasil kali ketiganya, bukan jumlah.' : 'Itu nilai variabel lain; periksa variabel yang ditanya.'], [cand[1], ask === 'jumlah' ? 'Tanda $z$ semestinya $+$.' : 'Itu nilai variabel lain.'], [-ans, 'Tanda terbalik; substitusikan kembali ke persamaan untuk memeriksa.'], [ans + 1, 'Hitungan meleset; substitusi balik ke ketiga persamaan.'], [ans - 1, 'Hitungan meleset; substitusi balik ke ketiga persamaan.']].filter((w) => Number.isFinite(w[0]) && w[0] !== ans), okWhy: 'Benar. $x=' + x + ',\\ y=' + y + ',\\ z=' + z + '$ memenuhi ketiga persamaan.', intuition: 'SPLTV diselesaikan dengan **eliminasi**: hilangkan satu variabel dari dua pasang persamaan sehingga tersisa sistem dua variabel (SPLDV), selesaikan, lalu substitusi balik. Selalu **cek** ke ketiga persamaan.', steps: (() => { const N = ['x', 'y', 'z'], par = (v) => (v < 0 ? '(' + v + ')' : String(v)), eq = (c, d) => SM.poly(c.map((v, i) => [v, N[i]])) + '=' + d;
  const [r1, r2, r3] = M, A = r1[0] * r2[2] - r2[0] * r1[2], B = r1[1] * r2[2] - r2[1] * r1[2], C = rhs[0] * r2[2] - rhs[1] * r1[2], D = r1[0] * r3[2] - r3[0] * r1[2], E = r1[1] * r3[2] - r3[1] * r1[2], F = rhs[0] * r3[2] - rhs[2] * r1[2];
  const dua = (a, b, c) => SM.poly([[a, 'x'], [b, 'y']]) + '=' + c, K = A * E - B * D, H = C * E - B * F;
  const out = ['Rencananya: hilangkan $z$ dulu sampai tinggal dua persamaan berisi $x$ dan $y$.',
    'Persamaan (1) dikali $' + par(r2[2]) + '$ dan (2) dikali $' + par(r1[2]) + '$, supaya angka di depan $z$ sama.',
    'Hasilnya: $' + eq(r1.map((v) => v * r2[2]), rhs[0] * r2[2]) + '$ dan $' + eq(r2.map((v) => v * r1[2]), rhs[1] * r1[2]) + '$.',
    'Kurangkan keduanya, $z$ hilang: $' + dua(A, B, C) + '$ ... sebut (4).',
    'Lakukan hal sama untuk (1) dan (3): (1) dikali $' + par(r3[2]) + '$, (3) dikali $' + par(r1[2]) + '$, lalu kurangkan: $' + dua(D, E, F) + '$ ... sebut (5).',
    'Sekarang hilangkan $y$: (4) dikali $' + par(E) + '$, (5) dikali $' + par(B) + '$, lalu kurangkan.',
    'Koefisien $x$: $' + par(A) + '\\times' + par(E) + '-' + par(B) + '\\times' + par(D) + '=' + K + '$.',
    'Ruas kanan: $' + par(C) + '\\times' + par(E) + '-' + par(B) + '\\times' + par(F) + '=' + H + '$.',
    'Jadi $' + SM.poly([[K, 'x']]) + '=' + H + '$, sehingga $x=' + x + '$.'];
  if (B !== 0) out.push('Masukkan $x$ ke (4): $' + par(A) + '\\times' + par(x) + SM.term(B, 'y') + '=' + C + '$.', 'Pindahkan hasil kalinya: $' + SM.poly([[B, 'y']]) + '=' + (C - A * x) + '$, jadi $y=' + y + '$.');
  else out.push('Masukkan $x$ ke (5): $' + par(D) + '\\times' + par(x) + SM.term(E, 'y') + '=' + F + '$.', 'Pindahkan hasil kalinya: $' + SM.poly([[E, 'y']]) + '=' + (F - D * x) + '$, jadi $y=' + y + '$.');
  out.push('Masukkan $x$ dan $y$ ke (1): $' + par(r1[0]) + '\\times' + par(x) + '+' + par(r1[1]) + '\\times' + par(y) + SM.term(r1[2], 'z') + '=' + rhs[0] + '$.',
    'Hitung bagian yang sudah diketahui: $' + SM.poly([[r1[2], 'z']]) + '=' + (rhs[0] - r1[0] * x - r1[1] * y) + '$, jadi $z=' + z + '$.',
    ask === 'jumlah' ? 'Terakhir jumlahkan: $' + x + '+' + par(y) + '+' + par(z) + '=' + ans + '$.' : 'Yang ditanya $' + ask + '$, yaitu $' + ans + '$.');
  return out; })(), hints: ['Eliminasi variabel yang paling mudah.', 'Cek di ketiga persamaan.'], plot: tb(['Variabel', 'Nilai'], [['x', x], ['y', y], ['z', z]], 'Penyelesaian'), check: () => { const d = det3(M), rep = (c) => M.map((row, i) => row.map((v, j) => (j === c ? rhs[i] : v))); const sols = [0, 1, 2].map((c) => det3(rep(c)) / d); return ask === 'x' ? sols[0] : ask === 'y' ? sols[1] : ask === 'z' ? sols[2] : sols[0] + sols[1] + sols[2]; } });
    },
    cerita(r, lv) {
      const a = r.int(2, 6) * 1000, b = r.int(2, 6) * 1000, c = r.int(1, 5) * 1000; if (a === b || b === c || a === c) return SP.cerita(r, lv);
      const q = [[2, 1, 1], [1, 2, 1], [1, 1, 3]]; const tot = q.map((row) => row[0] * a + row[1] * b + row[2] * c);
      if (Math.abs(det3(q)) < 1) return SP.cerita(r, lv);
      const ans = a + b + c;
      return SD.num(r, { stem: 'Harga 2 buku, 1 pensil, dan 1 penghapus Rp' + id(tot[0]) + '; 1 buku, 2 pensil, dan 1 penghapus Rp' + id(tot[1]) + '; 1 buku, 1 pensil, dan 3 penghapus Rp' + id(tot[2]) + '. Harga 1 buku + 1 pensil + 1 penghapus adalah Rp ….', ans, wrong: [[Math.round((tot[0] + tot[1] + tot[2]) / 3), 'Itu rata-rata total tiga transaksi, bukan harga satu paket.'], [tot[0] + tot[1] - tot[2], 'Operasi antarpersamaan perlu mengalikan agar koefisien cocok; periksa kembali.'], [a + b, 'Penghapus belum dihitung.'], [tot[0], 'Itu harga paket pertama (2 buku).'], [ans + 1000, 'Hitungan meleset seribu; cek dengan substitusi.']].filter((w) => w[0] !== ans && Number.isFinite(w[0])), okWhy: 'Benar. Buku Rp' + id(a) + ', pensil Rp' + id(b) + ', penghapus Rp' + id(c) + '; jumlah Rp' + id(ans) + '.', intuition: 'Soal cerita 3 besaran → 3 persamaan: misalkan $x,y,z$, tuliskan tiap transaksi sebagai persamaan, lalu selesaikan SPLTV. Kadang yang ditanya cukup **kombinasi** (jumlah) sehingga dapat dicari langsung dari penjumlahan persamaan.', steps: (() => { const [t0, t1, t2] = tot, d = t0 - t1, F = 3 * t0 - t2;
  return ['Misalkan harga 1 buku $=x$, 1 pensil $=y$, 1 penghapus $=z$.',
    'Tulis tiga kalimat jadi persamaan: (1) $2x+y+z=' + t0 + '$, (2) $x+2y+z=' + t1 + '$, (3) $x+y+3z=' + t2 + '$.',
    'Kurangkan (1) dengan (2), $z$ langsung hilang: $x-y=' + d + '$, artinya $x=y' + SM.term(d, '') + '$.',
    'Hilangkan $z$ sekali lagi: (1) dikali 3 menjadi $6x+3y+3z=' + 3 * t0 + '$.',
    'Kurangi dengan (3): $5x+2y=' + F + '$.',
    'Ganti $x$ dengan $y' + SM.term(d, '') + '$: $5(y' + SM.term(d, '') + ')+2y=' + F + '$.',
    'Buka kurung dan gabungkan: $7y' + SM.term(5 * d, '') + '=' + F + '$, jadi $7y=' + (F - 5 * d) + '$.',
    'Bagi 7: $y=' + b + '$.',
    'Lalu $x=' + b + SM.term(d, '') + '=' + a + '$.',
    'Dari (1): $z=' + t0 + '-2\\times' + a + '-' + b + '=' + c + '$.',
    'Jumlahkan yang ditanya: $' + a + '+' + b + '+' + c + '=' + ans + '$, jadi Rp' + id(ans) + '.']; })(), hints: ['Misalkan tiga variabel.', 'Eliminasi bertahap.'], plot: tb(['Barang', 'Harga (Rp)'], [['buku', id(a)], ['pensil', id(b)], ['penghapus', id(c)]], 'Harga satuan'), check: () => { const d = det3(q), rep = (cc) => q.map((row, i) => row.map((v, j) => (j === cc ? tot[i] : v))); return [0, 1, 2].reduce((s, cc) => s + det3(rep(cc)) / d, 0); } });
    },
    daerah(r, lv) {
      const S = r.int(5, 9), T = r.int(S + 1, S + 5), cands = []; for (let x = 0; x <= 8; x++) for (let y = 0; y <= 8; y++) cands.push([x, y]);
      const inside = ([x, y]) => x >= 0 && y >= 0 && x + y <= S && 2 * x + y <= T, why = ([x, y]) => (x + y > S ? 'Titik $(' + x + ',' + y + ')$ membuat $x+y=' + (x + y) + '>' + S + '$ (melanggar $x+y\\le' + S + '$).' : 2 * x + y > T ? 'Titik $(' + x + ',' + y + ')$ membuat $2x+y=' + (2 * x + y) + '>' + T + '$ (melanggar $2x+y\\le' + T + '$).' : '');
      const good = r.pick(cands.filter(inside).filter(([x, y]) => x > 0 && y > 0)), bad = r.shuffle(cands.filter((p) => !inside(p) && x2(p))).slice(0, 4);
      function x2() { return true; }
      return SM.mcx(r, { stem: 'Daerah penyelesaian sistem $x\\ge0,\\ y\\ge0,\\ x+y\\le' + S + ',\\ 2x+y\\le' + T + '$ memuat titik ….', ok: ['(' + good[0] + ',' + good[1] + ')', 'Benar. $' + good[0] + '+' + good[1] + '=' + (good[0] + good[1]) + '\\le' + S + '$ dan $2(' + good[0] + ')+' + good[1] + '=' + (2 * good[0] + good[1]) + '\\le' + T + '$.'], bad: bad.map((p) => ['(' + p[0] + ',' + p[1] + ')', why(p)]), intuition: 'Daerah penyelesaian sistem pertidaksamaan linear adalah **irisan** setengah-bidang tiap pertidaksamaan. Uji sebuah titik: ia memenuhi sistem hanya bila memenuhi **semua** pertidaksamaan sekaligus.', steps: ['Sebuah titik jadi jawaban kalau **semua** syarat benar. Cek titik $(' + good[0] + ',' + good[1] + ')$, artinya $x=' + good[0] + '$ dan $y=' + good[1] + '$.',
  'Syarat $x\\ge0$ dan $y\\ge0$: keduanya angka positif, lolos.',
  'Syarat pertama: $x+y=' + good[0] + '+' + good[1] + '=' + (good[0] + good[1]) + '$, tidak lebih dari ' + S + ', lolos.',
  'Syarat kedua: $2x+y=2\\times' + good[0] + '+' + good[1] + '=' + (2 * good[0] + good[1]) + '$, tidak lebih dari ' + T + ', lolos.',
  'Pilihan lain melanggar minimal satu syarat, jadi jawabannya $(' + good[0] + ',' + good[1] + ')$.'], hints: ['Uji tiap titik.', 'Semua syarat harus terpenuhi.'], plot: Fig.plane({ xmin: -1, xmax: 10, ymin: -1, ymax: 12, free: true, items: [{ t: 'line', m: -1, b: S, c: 'ln1' }, { t: 'line', m: -2, b: T, c: 'ln3' }, { t: 'pt', x: good[0], y: good[1], label: 'ok', c: 'dot2' }] }), check: () => inside(good) && bad.every((p) => !inside(p)) });
    },
  };
  SD.topic({ id: 'sma10-spltv', cls: 10, title: 'SPLTV dan sistem pertidaksamaan linear', blurb: 'Sistem persamaan linear tiga variabel (eliminasi-substitusi), soal cerita, daerah penyelesaian sistem pertidaksamaan linear dua variabel',
    gen: (r, lv) => SP[r.pick(lv === 1 ? ['sistem', 'daerah'] : lv === 2 ? ['sistem', 'cerita', 'daerah'] : ['sistem', 'sistem', 'cerita', 'daerah'])](r, lv) });
  SD.materi('sma10-spltv', {
    intuisi: R`Satu persamaan linear dua variabel adalah **garis**; tiga persamaan tiga variabel adalah **tiga bidang** di ruang, dan penyelesaiannya adalah titik tempat ketiganya bertemu. Cara menyelesaikannya meniru SPLDV: **eliminasi** satu variabel sehingga sistem menyusut (3 → 2 → 1), lalu substitusi balik. Untuk pertidaksamaan, tiap pertidaksamaan membelah bidang menjadi dua; penyelesaian sistem adalah **irisan** daerah-daerahnya.`,
    konteks: R`Dipakai untuk campuran bahan, harga barang, arus pada rangkaian, dan program linear (optimasi produksi dan biaya). **Prasyarat kalkulus**: menyelesaikan sistem persamaan adalah keterampilan inti untuk titik kritis fungsi dua variabel (kalkulus multivariabel), pecahan parsial pada integral, dan pengali Lagrange.`,
    rumus: [
      [R`\begin{cases}a_1x+b_1y+c_1z=d_1\\a_2x+b_2y+c_2z=d_2\\a_3x+b_3y+c_3z=d_3\end{cases}`, R`Eliminasi: kalikan agar koefisien satu variabel sama, lalu kurangkan/jumlahkan.`],
      [R`\text{3 persamaan}\to\text{2 persamaan}\to\text{1 persamaan}`, R`Substitusi balik untuk mendapatkan variabel lain.`],
      [R`ax+by\le c`, R`Daerah di salah satu sisi garis $ax+by=c$; uji titik $(0,0)$ bila garis tidak melalui titik asal.`],
      [R`\text{sistem}=\text{irisan semua daerah}`, R`Titik harus memenuhi **semua** pertidaksamaan.`],
    ],
    contoh: [
      { judul: 'Eliminasi tiga variabel (pemanasan)', soal: R`Selesaikan $x+y+z=6$; $2x-y+z=3$; $x+2y-z=2$.`,
        grafik: SD.fig(tb(['Langkah', 'Hasil'], [['(1)+(3)', '2x+3y = 8'], ['(2)+(3)', '3x+y = 5'], ['x, y, z', '1, 2, 3']], 'Alur eliminasi'), R`Sistem 3×3 menyusut ke sistem 2×2.`),
        langkah: [
          [R`(1)+(3):\ 2x+3y=8`, 'Jumlahkan (1) dan (3) untuk menghilangkan $z$.'],
          [R`(2)+(3):\ 3x+y=5`, 'Jumlahkan (2) dan (3) untuk menghilangkan $z$.'],
          [R`y=5-3x\Rightarrow 2x+3(5-3x)=8\Rightarrow x=1,\ y=2`, 'Selesaikan SPLDV dengan substitusi.'],
          [R`z=6-1-2=3`, 'Substitusi balik ke (1).'],
          [R`2(1)-2+3=3,\quad 1+4-3=2`, 'Cek di (2) dan (3): keduanya benar.'],
        ], hasil: R`$(x,y,z)=(1,2,3)$.`, cek: () => 1 + 2 + 3 === 6 && 2 - 2 + 3 === 3 && 1 + 4 - 3 === 2 },
      { judul: 'Soal cerita dan daerah penyelesaian (jebakan ujian)', soal: R`Apakah titik $(2,3)$ dan $(4,4)$ berada dalam daerah $x\ge0$, $y\ge0$, $x+y\le6$, $2x+y\le8$?`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 9, ymin: -1, ymax: 9, free: true, items: [{ t: 'line', m: -1, b: 6, c: 'ln1' }, { t: 'line', m: -2, b: 8, c: 'ln3' }, { t: 'pt', x: 2, y: 3, label: '(2,3)', c: 'dot2' }, { t: 'pt', x: 4, y: 4, label: '(4,4)' }] }), R`Titik hijau di dalam, titik lain di luar.`),
        langkah: [
          [R`(2,3):\ 2+3=5\le6,\ 2(2)+3=7\le8`, 'Kedua syarat terpenuhi, dan $x,y\\ge0$: **di dalam**.'],
          [R`(4,4):\ 4+4=8>6`, 'Melanggar $x+y\\le6$.'],
          [R`\text{di luar}`, 'Cukup satu pelanggaran untuk keluar dari irisan.'],
        ], hasil: R`$(2,3)$ di dalam; $(4,4)$ di luar.`, cek: () => 2 + 3 <= 6 && 2 * 2 + 3 <= 8 && 4 + 4 > 6 },
    ],
    jebakan: [
      [R`Menjumlahkan dua persamaan tanpa menyamakan koefisien.`, R`Kalikan dulu agar variabel yang dihilangkan koefisiennya berlawanan/sama.`],
      [R`Mengeliminasi variabel yang berbeda pada tiap pasangan.`, R`Eliminasi **variabel yang sama** dari dua pasangan agar menghasilkan SPLDV.`],
      [R`Tidak mengecek hasil ke persamaan ketiga.`, R`Selalu substitusi ke ketiga persamaan.`],
      [R`Daerah penyelesaian = gabungan daerah.`, R`Irisan: titik harus memenuhi **semua** pertidaksamaan.`],
      [R`Mengarsir sisi yang salah karena tidak menguji titik.`, R`Uji titik $(0,0)$ (bila garis tidak melaluinya).`],
    ],
    pra: ['smp8-spldv', 'smp7-pltv', 'smp8-garis'], lanjut: ['sma11-matriks', 'sma11-induksi', 'mul-lagrange'],
  });
})();

;
