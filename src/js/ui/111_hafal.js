/* hafal.js: menu Hafalan — kartu nilai istimewa dan kartu rumus dari semua topik. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc, math, rich, S, store } = U;
  const cards = () => (store.cards = store.cards || {});

  // ---------- paket nilai istimewa ----------
  const mk = (id, cat, front, back, trik, soal, langkah, hasil) => ({ id, cat, front, back, trik, ex: { soal, langkah, hasil } });
  const R = (n) => Array.from({ length: n }, (_, i) => i + 1);
  function kuadrat() {
    const out = [];
    for (const n of R(25)) {
      const q = n * n;
      out.push(mk('k' + n, 'Kuadrat', 'Berapa nilai dari $' + n + '^2$?', '$' + n + '^2=' + q + '$',
        (n > 1 ? 'Naik dari kuadrat sebelumnya: $' + n + '^2=' + (n - 1) + '^2+' + (n - 1) + '+' + n + '=' + (n - 1) * (n - 1) + '+' + (2 * n - 1) + '$. ' : '') + 'Cek angka satuan: $' + (n % 10) + '\\times' + (n % 10) + '$ berakhir $' + (q % 10) + '$, sama dengan akhiran $' + q + '$.',
        'Luas persegi bersisi $' + n + '$ cm?', ['L=s\\times s=' + n + '\\times' + n, 'L=' + q], '$' + q + '$ cm²'));
      const tens = Math.floor(n / 10) * 10, ends = { 0: '0', 1: '1 atau 9', 4: '2 atau 8', 5: '5', 6: '4 atau 6', 9: '3 atau 7' }[q % 10];
      out.push(mk('ak' + n, 'Akar kuadrat', 'Berapa nilai dari $\\sqrt{' + q + '}$?', '$\\sqrt{' + q + '}=' + n + '$',
        'Angka satuan $' + (q % 10) + '$ → akarnya berakhiran ' + ends + '. Lalu jepit: $' + tens + '^2=' + tens * tens + '\\le ' + q + '<' + (tens + 10) + '^2=' + (tens + 10) * (tens + 10) + '$.',
        'Persegi luasnya $' + q + '$ cm². Panjang sisinya?', ['s=\\sqrt{' + q + '}', n + '\\times' + n + '=' + q + '\\ \\Rightarrow\\ s=' + n], '$' + n + '$ cm'));
    }
    const ap = [[2, '1{,}414', 'Ingat tanggal 14 bulan 14: **1,414**.', '1{,}414\\times10=14{,}14'], [3, '1{,}732', 'Ingat **1,732** sebagai “17-32”.', '1{,}732\\times10=17{,}32'], [5, '2{,}236', '“**2,23**, lalu 6”: 2,236.', '2{,}236\\times10=22{,}36']];
    for (const [a, v, t, x] of ap) out.push(mk('apx' + a, 'Akar hampiran', 'Berapa kira-kira nilai $\\sqrt{' + a + '}$?', '$\\sqrt{' + a + '}\\approx ' + v + '$', t + ' Cek: $' + v + '^2\\approx ' + a + '$.', 'Taksir $10\\sqrt{' + a + '}$.', ['10\\sqrt{' + a + '}\\approx10\\times' + v, x], '$\\approx' + x.split('=')[1] + '$'));
    return out;
  }
  function kubik() {
    const out = [];
    for (const n of R(15)) {
      const c = n * n * n, d = n % 10;
      const pola = d === 2 || d === 8 ? 'satuan 2 dan 8 saling bertukar' : d === 3 || d === 7 ? 'satuan 3 dan 7 saling bertukar' : 'satuan 0, 1, 4, 5, 6, 9 tetap sama';
      out.push(mk('p3_' + n, 'Kubik', 'Berapa nilai dari $' + n + '^3$?', '$' + n + '^3=' + c + '$', 'Hitung sebagai $' + n + '^2\\times' + n + '=' + n * n + '\\times' + n + '$. Pola satuan: ' + pola + '.',
        'Volume kubus bersisi $' + n + '$ cm?', ['V=s^3=' + n * n + '\\times' + n, 'V=' + c], '$' + c + '$ cm³'));
      const last = c % 10;
      out.push(mk('a3_' + n, 'Akar kubik', 'Berapa nilai dari $\\sqrt[3]{' + c + '}$?', '$\\sqrt[3]{' + c + '}=' + n + '$', 'Angka satuan kubik menentukan satuan akarnya: berakhir $' + last + '$ → akar berakhir $' + d + '$ (' + pola + ').',
        'Kubus bervolume $' + c + '$ cm³. Panjang rusuknya?', ['s=\\sqrt[3]{' + c + '}', n + '^3=' + c + '\\ \\Rightarrow\\ s=' + n], '$' + n + '$ cm'));
    }
    return out;
  }
  function pangkat() {
    const out = [];
    for (const [b, max] of [[2, 10], [3, 5], [5, 4]]) for (const n of R(max)) {
      const v = Math.pow(b, n);
      const trik = b === 2 ? 'Pangkat 2 = gandakan terus: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024.' : b === 3 ? 'Kalikan 3 terus: 3, 9, 27, 81, 243.' : 'Kalikan 5 terus: 5, 25, 125, 625. Selalu berakhiran 5.';
      out.push(mk('pg' + b + '_' + n, 'Bilangan berpangkat', 'Berapa nilai dari $' + b + '^{' + n + '}$?', '$' + b + '^{' + n + '}=' + v + '$', trik,
        'Sederhanakan $' + b + '^{' + (n + 1) + '}\\div' + b + '$.', [b + '^{' + (n + 1) + '}\\div' + b + '^{1}=' + b + '^{' + (n + 1) + '-1}=' + b + '^{' + n + '}', '=' + v], '$' + v + '$'));
    }
    return out;
  }
  const s2 = Math.SQRT2, s3 = Math.sqrt(3);
  const V = { z: ['0', 0], h: ['\\tfrac12', 0.5], r2: ['\\tfrac{\\sqrt2}{2}', s2 / 2], r3: ['\\tfrac{\\sqrt3}{2}', s3 / 2], 1: ['1', 1], 2: ['2', 2], s2: ['\\sqrt2', s2], s3: ['\\sqrt3', s3], t3: ['\\tfrac{\\sqrt3}{3}', s3 / 3], c3: ['\\tfrac{2\\sqrt3}{3}', (2 * s3) / 3], u: ['\\text{tidak terdefinisi}', Infinity] };
  const SUDUT = [[0, '0'], [30, '\\tfrac{\\pi}{6}'], [45, '\\tfrac{\\pi}{4}'], [60, '\\tfrac{\\pi}{3}'], [90, '\\tfrac{\\pi}{2}']];
  const TRIG = { sin: ['z', 'h', 'r2', 'r3', 1], cos: [1, 'r3', 'r2', 'h', 'z'], tan: ['z', 't3', 1, 's3', 'u'], csc: ['u', 2, 's2', 'c3', 1], sec: [1, 'c3', 's2', 2, 'u'], cot: ['u', 's3', 1, 't3', 'z'] };
  const TRIGNOTE = {
    sin: 'Jembatan keledai: $\\sin=\\tfrac{\\sqrt0}{2},\\tfrac{\\sqrt1}{2},\\tfrac{\\sqrt2}{2},\\tfrac{\\sqrt3}{2},\\tfrac{\\sqrt4}{2}$ untuk $0^\\circ$ sampai $90^\\circ$.',
    cos: 'Cos adalah sin yang dibaca terbalik: $\\cos\\theta=\\sin(90^\\circ-\\theta)$.',
    tan: '$\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}$. Penyebut 0 berarti tidak terdefinisi.',
    csc: '$\\csc\\theta=\\dfrac{1}{\\sin\\theta}$: balik nilai sin, lalu rasionalkan.',
    sec: '$\\sec\\theta=\\dfrac{1}{\\cos\\theta}$: balik nilai cos, lalu rasionalkan.',
    cot: '$\\cot\\theta=\\dfrac{\\cos\\theta}{\\sin\\theta}$: kebalikan tan.' };
  function trig() {
    const out = [];
    for (const f of Object.keys(TRIG)) SUDUT.forEach(([deg, rad], i) => {
      const [tex, num] = V[TRIG[f][i]], a = deg + '^\\circ', rs = V[TRIG.sin[i]][0], rc = V[TRIG.cos[i]][0];
      const ratio = { sin: null, cos: null, tan: [rs, rc], csc: ['1', rs], sec: ['1', rc], cot: [rc, rs] }[f];
      let soal, l, h;
      if (f === 'sin' || f === 'cos') { soal = 'Sisi miring $10$, sudut $' + a + '$. Panjang sisi ' + (f === 'sin' ? 'depan' : 'samping') + '?'; h = num === 0 ? '0' : num === 1 ? '10' : num === 0.5 ? '5' : TRIG[f][i] === 'r2' ? '5\\sqrt2' : '5\\sqrt3'; l = ['\\text{sisi}=10\\cdot\\' + f + ' ' + a, '=10\\cdot' + tex + '=' + h]; h = '$' + h + '$'; }
      else { soal = 'Hitung $\\' + f + ' ' + a + '$ dari nilai sin dan cos.'; l = ['\\' + f + ' ' + a + '=\\dfrac{' + ratio[0] + '}{' + ratio[1] + '}', num === Infinity ? '\\text{penyebut }0\\ \\Rightarrow\\ \\text{tidak terdefinisi}' : '=' + tex]; h = '$' + tex + '$'; }
      const c = mk('t_' + f + deg, 'Sudut istimewa', 'Berapa nilai $\\' + f + ' ' + a + '$ $\\left(\\' + f + ' ' + rad + '\\right)$?', '$\\' + f + ' ' + a + '=' + tex + '$', TRIGNOTE[f], soal, l, h);
      c.cek = { f, deg, num }; out.push(c);
    });
    const Q = [['I', 'semua (sin, cos, tan) positif', '45', '\\sin45^\\circ=+\\tfrac{\\sqrt2}{2}'], ['II', 'hanya sin (dan csc) positif', '150', '\\sin150^\\circ=\\sin30^\\circ=+\\tfrac12'], ['III', 'hanya tan (dan cot) positif', '225', '\\tan225^\\circ=\\tan45^\\circ=+1'], ['IV', 'hanya cos (dan sec) positif', '300', '\\cos300^\\circ=\\cos60^\\circ=+\\tfrac12']];
    for (const [k, v, d, ex] of Q) out.push(mk('kw' + k, 'Tanda kuadran', 'Di kuadran ' + k + ', fungsi trigonometri apa yang bernilai positif?', 'Kuadran ' + k + ': ' + v + '.', 'Urutan I–IV: **Se**mua, **Sin**, **Tan**, **Cos**.', 'Tentukan tanda dan nilai di sudut $' + d + '^\\circ$.', ['\\text{kuadran ' + k + ', pakai sudut acuan}', ex], '$' + ex + '$'));
    const ID = [
      ['id1', 'Identitas Pythagoras yang memuat $\\sin$ dan $\\cos$', '$\\sin^2\\theta+\\cos^2\\theta=1$', 'Dari segitiga dengan sisi miring 1: $a^2+b^2=c^2$.', 'Jika $\\sin\\theta=\\tfrac35$ (lancip), $\\cos\\theta$?', ['\\cos^2\\theta=1-\\tfrac{9}{25}=\\tfrac{16}{25}', '\\cos\\theta=\\tfrac45'], '$\\tfrac45$'],
      ['id2', 'Identitas yang memuat $\\tan^2\\theta$', '$1+\\tan^2\\theta=\\sec^2\\theta$', 'Bagi $\\sin^2+\\cos^2=1$ dengan $\\cos^2$.', 'Jika $\\tan\\theta=2$, $\\sec^2\\theta$?', ['\\sec^2\\theta=1+2^2', '=5'], '$5$'],
      ['id3', 'Identitas yang memuat $\\cot^2\\theta$', '$1+\\cot^2\\theta=\\csc^2\\theta$', 'Bagi $\\sin^2+\\cos^2=1$ dengan $\\sin^2$.', 'Jika $\\cot\\theta=3$, $\\csc^2\\theta$?', ['\\csc^2\\theta=1+3^2', '=10'], '$10$'],
      ['id4', 'Rumus sudut ganda $\\sin 2\\theta$', '$\\sin2\\theta=2\\sin\\theta\\cos\\theta$', 'Dari $\\sin(A+B)$ dengan $A=B$.', '$\\sin\\theta=\\tfrac35,\\ \\cos\\theta=\\tfrac45$. $\\sin2\\theta$?', ['2\\cdot\\tfrac35\\cdot\\tfrac45', '=\\tfrac{24}{25}'], '$\\tfrac{24}{25}$'],
      ['id5', 'Tiga bentuk rumus $\\cos 2\\theta$', '$\\cos2\\theta=\\cos^2\\theta-\\sin^2\\theta=2\\cos^2\\theta-1=1-2\\sin^2\\theta$', 'Tukar $\\sin^2$ atau $\\cos^2$ memakai identitas Pythagoras.', '$\\sin\\theta=\\tfrac35$. $\\cos2\\theta$?', ['1-2\\cdot\\tfrac{9}{25}', '=\\tfrac{7}{25}'], '$\\tfrac{7}{25}$'],
      ['id6', 'Rumus sudut ganda $\\tan 2\\theta$', '$\\tan2\\theta=\\dfrac{2\\tan\\theta}{1-\\tan^2\\theta}$', 'Dari $\\tan(A+B)$ dengan $A=B$; syarat penyebut $\\ne0$.', '$\\tan\\theta=\\tfrac12$. $\\tan2\\theta$?', ['\\dfrac{2\\cdot\\tfrac12}{1-\\tfrac14}', '=\\tfrac43'], '$\\tfrac43$']];
    for (const [id, f, b, t, so, l, h] of ID) out.push(mk(id, 'Identitas trigonometri', f, b, t, so, l, h));
    return out;
  }
  function konversi() {
    const L = [[1, 2], [1, 4], [3, 4], [1, 8], [3, 8], [5, 8], [7, 8], [1, 3], [2, 3], [1, 6], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [1, 20], [1, 25]];
    return L.map(([a, b]) => {
      const rep = b === 3 || b === 6, v = a / b, fmt = (x) => String(Math.round(x * 1000) / 1000).replace('.', '{,}');
      const d = fmt(v), pc = fmt(v * 100), eq = rep ? '\\approx' : '=', fr = '\\tfrac{' + a + '}{' + b + '}';
      const pct = rep ? String(Math.round(v * 1000) / 10).replace('.', '{,}') : pc;
      const trik = b === 8 ? '$\\tfrac18=0{,}125$, jadi $\\tfrac{' + a + '}{8}=' + a + '\\times0{,}125$.' : b === 4 ? 'Seperempat = 25%. Ingat uang: seperempat dari 100 adalah 25.' : b === 2 ? 'Setengah = 50%.' : rep ? 'Desimalnya berulang: $\\tfrac13=0{,}333\\ldots$ dan $\\tfrac16$ adalah setengahnya, $0{,}1666\\ldots$' : 'Ubah penyebut menjadi 100: $100\\div' + b + '=' + 100 / b + '$.';
      const base = b * 120;
      return mk('f' + a + '_' + b, 'Pecahan–desimal–persen', 'Ubah $' + fr + '$ ke desimal dan persen.', '$' + fr + eq + d + eq + pct + '\\%$', trik,
        'Berapa $' + fr + '$ dari $' + base + '$?', [base + '\\div' + b + '=120', '120\\times' + a + '=' + 120 * a], '$' + 120 * a + '$');
    });
  }
  const PAKET = [['semua', 'Semua nilai istimewa'], ['diskrit', 'Logika & Matematika Diskrit'], ['kuadrat', 'Kuadrat & akar kuadrat'], ['kubik', 'Kubik & akar kubik'], ['pangkat', 'Pangkat 2, 3, 5'], ['trig', 'Trigonometri'], ['konversi', 'Pecahan, desimal, persen'], ['kali', 'Perkalian 1–100'], ['bagi', 'Pembagian 1–100']];
  const GEN = { kuadrat, kubik, pangkat, trig, konversi };
  // paket Diskrit berdiri sendiri: tidak ikut "Semua nilai istimewa", tetapi ikut "Jatuh Tempo"
  const kartuDiskrit = () => U.KARTU_DK.map(([id, cat, nama, tanya, tex, trik, soal, langkah, hasil]) => mk('dk_' + id, cat, '**' + nama + '**. ' + tanya, '**' + nama + '**: $' + tex + '$', trik, soal, langkah, hasil));
  // perkalian & pembagian: 100 angka × 100 baris, dibuat per angka agar dek tidak kebanjiran (tidak ikut "semua")
  function kartuKali(n, k) {
    const h = n * k, puluh = k - (k % 10), satu = k % 10;
    const trik = k === 1 ? 'Angka dikali 1 tetap angka itu sendiri.'
      : k < 10 ? 'Tambah $' + n + '$ dari hasil sebelumnya: $' + n + '\\times' + (k - 1) + '+' + n + '=' + n * (k - 1) + '+' + n + '=' + h + '$.'
        : satu === 0 ? 'Kalikan dulu dengan $' + k / 10 + '$, lalu dengan 10: $' + (n * k) / 10 + '\\times10=' + h + '$.'
          : 'Pecah $' + k + '$ jadi $' + puluh + '+' + satu + '$: $' + n * puluh + '+' + n * satu + '=' + h + '$.';
    return mk('kl' + n + '_' + k, 'Perkalian ' + n, 'Berapa nilai dari $' + n + '\\times' + k + '$?', '$' + n + '\\times' + k + '=' + h + '$', trik,
      'Ada ' + k + ' kotak, tiap kotak berisi ' + n + ' kelereng. Berapa semuanya?', [k + '\\times' + n + '=' + h], '$' + h + '$ kelereng');
  }
  function kartuBagi(n, k) {
    const h = n * k;
    return mk('bg' + n + '_' + k, 'Pembagian ' + n, 'Berapa nilai dari $' + h + '\\div' + n + '$?', '$' + h + '\\div' + n + '=' + k + '$',
      'Pembagian itu kebalikan perkalian. Cari: $' + n + '\\times\\,?=' + h + '$. Karena $' + n + '\\times' + k + '=' + h + '$, jawabannya $' + k + '$.',
      h + ' kelereng dibagi rata ke ' + n + ' kotak. Berapa isi tiap kotak?', [h + '\\div' + n + '=' + k], '$' + k + '$ kelereng');
  }
  const KALIBAGI = { kali: kartuKali, bagi: kartuBagi };
  // kartu kali/bagi yang sudah pernah dijawab, supaya bisa muncul di "Jatuh Tempo"
  const kartuTersimpan = () => Object.keys(cards()).map((id) => /^(kl|bg)(\d+)_(\d+)$/.exec(id))
    .filter((m) => m && m[2] >= 1 && m[2] <= 100 && m[3] >= 1 && m[3] <= 100)
    .map((m) => (m[1] === 'kl' ? kartuKali : kartuBagi)(Number(m[2]), Number(m[3])));
  const special = (pack, angka) => (pack === 'semua' ? Object.values(GEN).flatMap((g) => g())
    : pack === 'diskrit' ? kartuDiskrit()
    : KALIBAGI[pack] ? R(100).map((k) => KALIBAGI[pack](angka || 1, k)) : GEN[pack]());

  // ---------- kartu rumus dari materi tiap topik ----------
  function scan(tex, tokens) { // cari token pertama di kedalaman 0
    let depth = 0;
    for (let i = 0; i < tex.length; i++) {
      if (depth === 0) for (const k of tokens) if (tex.startsWith(k, i) && !(k[0] === '\\' && /[a-zA-Z]/.test(tex[i + k.length] || '') && /[a-zA-Z]$/.test(k))) return [i, k];
      const m = /^\\(begin|end|left|right)(?![a-zA-Z])/.exec(tex.slice(i, i + 7));
      if (m) { depth += m[1] === 'begin' || m[1] === 'left' ? 1 : -1; i += m[1].length + (m[1] === 'left' || m[1] === 'right' ? 1 : 0); continue; }
      if (tex[i] === '\\') { i++; continue; }
      if ('{(['.includes(tex[i])) depth++; else if ('})]'.includes(tex[i])) depth = Math.max(0, depth - 1);
    }
    return null;
  }
  const valid = (t) => { try { katex.renderToString(t, { throwOnError: true, strict: 'ignore' }); return true; } catch (e) { return false; } };
  function soalRumus(tex) {
    const parts = []; let rest = tex, hit;
    while ((hit = scan(rest, ['\\qquad', '\\quad']))) { parts.push(rest.slice(0, hit[0])); rest = rest.slice(hit[0] + hit[1].length); }
    parts.push(rest);
    const out = [];
    for (const p of parts) {
      const h = scan(p, ['\\Longrightarrow', '\\Rightarrow', '\\iff', '\\Longleftrightarrow']) || scan(p, ['=', '\\approx', '\\equiv']) || scan(p, [':']) || scan(p, ['\\le', '\\ge', '\\ne', '\\to', '<', '>']);
      if (!h) continue;
      const lhs = p.slice(0, h[0]).replace(/(\\[ ,;:!]|\s|,)+$/, '').trim();
      if (!lhs || lhs.length > 90) continue;
      const q = lhs + (h[1] === ':' ? ':' : ' ' + h[1]) + '\\ \\ldots?';
      if (valid(q)) out.push(q);
      if (out.length === 2) break;
    }
    return out;
  }
  const tok = (s) => new Set(String(s).match(/\\[a-zA-Z]+|[a-zA-Z]/g) || []);
  function pickContoh(tex, list) {
    const a = tok(tex); let best = list[0], top = -1;
    for (const c of list) { const b = tok(c.langkah.map((l) => l[0]).join(' ')); let n = 0; a.forEach((x) => { if (b.has(x)) n += x[0] === '\\' ? 3 : 1; }); if (n > top) { top = n; best = c; } }
    return best;
  }
  // ---------- kartu tanpa ruas kiri: nama, pertanyaan, dan contoh ditulis khusus ----------
  const T = String.raw;
  const N = (nama, tanya, soal, langkah, hasil) => ({ nama, tanya, ex: { soal, langkah, hasil, pas: true } });
  const KHUSUS = {
    'r_apl-pusat-massa_4': N('Centroid daerah yang simetris', T`Jika daerah simetris terhadap suatu garis, di mana letak centroid-nya?`, T`Tentukan centroid daerah di antara $y=4-x^2$ dan sumbu-$x$.`, [T`\text{simetris terhadap sumbu-}y\Rightarrow\bar x=0`, T`\bar y=\dfrac{\frac12\int_{-2}^{2}(4-x^2)^2dx}{\int_{-2}^{2}(4-x^2)\,dx}=\dfrac{256/15}{32/3}=\dfrac85`], T`$(0,\ \tfrac85)$`),
    'r_apl-surplus_4': N('Arah kurva permintaan dan penawaran', T`Kurva permintaan $D$ dan penawaran $S$ masing-masing naik atau turun?`, T`Periksa $D(x)=20-2x$ dan $S(x)=2+x$, lalu cari titik setimbangnya.`, [T`D'(x)=-2<0\ (\text{turun}),\quad S'(x)=1>0\ (\text{naik})`, T`20-2x=2+x\Rightarrow x=6,\ p=8`], T`Setimbang di $(6,8)$.`),
    'r_apl-jarak_3': N('Memilih jarak terdekat dari beberapa titik kritis', T`Jika titik kritisnya lebih dari satu, apa yang harus dibandingkan?`, T`Cari jarak terdekat titik $(0,2)$ ke kurva $y=x^2$.`, [T`d^2=x^2+(x^2-2)^2,\quad (d^2)'=4x^3-6x=0`, T`x=0:\ d^2=4;\qquad x=\pm\sqrt{1{,}5}:\ d^2=\tfrac74`], T`Jarak terdekat $\tfrac{\sqrt7}{2}$.`),
    'r_der-rasio_0': N('Bentuk umum deret pangkat berpusat di x = a', T`Tuliskan bentuk umumnya dengan koefisien $c_n$.`, T`Tentukan pusat dan jari-jari kekonvergenan $\sum\dfrac{(x-2)^n}{3^n}$.`, [T`a=2,\quad c_n=\dfrac1{3^n}`, T`\left|\dfrac{x-2}{3}\right|<1\Rightarrow|x-2|<3`], T`Pusat $2$, $R=3$.`),
    'r_int-tak-wajar_3': N('Uji-p integral tak wajar sampai tak hingga', T`Kapan $\int_1^{\infty}\frac{dx}{x^p}$ konvergen, dan berapa nilainya?`, T`Hitung $\int_1^{\infty}\dfrac{dx}{x^3}$.`, [T`p=3>1\Rightarrow\text{konvergen}`, T`\dfrac{1}{p-1}=\dfrac12`], T`$\tfrac12$`),
    'r_int-tak-wajar_4': N('Uji-p integral tak wajar di titik 0', T`Kapan $\int_0^{1}\frac{dx}{x^p}$ konvergen, dan berapa nilainya?`, T`Hitung $\int_0^{1}\dfrac{dx}{\sqrt x}$.`, [T`p=\tfrac12<1\Rightarrow\text{konvergen}`, T`\dfrac{1}{1-p}=2`], T`$2$`),
    'r_lim-substitusi_4': N('Pengaruh nilai f(c) terhadap limit', T`Apakah $\lim_{x\to c}f(x)$ bergantung pada nilai $f(c)$?`, T`$f(x)=x+1$ untuk $x\ne2$ dan $f(2)=10$. Berapa $\lim_{x\to2}f(x)$?`, [T`\text{dekat }2\ (x\ne2):\ f(x)=x+1`, T`\lim_{x\to2}(x+1)=3`], T`$3$, bukan $10$.`),
    'r_lim-e_4': N('Bentuk pangkat: basis menuju 1, pangkat menuju tak hingga', T`Apakah bentuk ini pasti bernilai $1$? Apa sebutannya?`, T`Hitung $\lim_{x\to\infty}\left(1+\dfrac2x\right)^{x}$.`, [T`u=\tfrac x2:\ \left[\left(1+\tfrac1u\right)^{u}\right]^{2}`, T`\to e^2`], T`$e^2$, bukan $1$.`),
    'r_lim-kontinu_4': N('Hubungan kontinu dan terdiferensialkan', T`Sifat mana yang menjamin sifat yang lain?`, T`Periksa $f(x)=|x|$ di $x=0$.`, [T`\lim_{x\to0}|x|=0=f(0)\ (\text{kontinu})`, T`\text{turunan kiri }-1\ne\text{turunan kanan }1`], T`Kontinu tetapi tidak terdiferensialkan.`),
    'r_lim-ivt_4': N('Syarat wajib Teorema Nilai Antara', T`Sifat apa yang harus dimiliki $f$ pada $[a,b]$?`, T`Tunjukkan $x^3+x-1=0$ punya akar di $(0,1)$.`, [T`f\ \text{polinom, jadi kontinu pada }[0,1]`, T`f(0)=-1<0<f(1)=1`], T`Ada $c\in(0,1)$ dengan $f(c)=0$.`),
    'r_der-fourier_0': N('Bentuk umum deret Fourier periode 2π', T`Tuliskan deretnya dengan koefisien $a_0$, $a_n$, $b_n$.`, T`Baca koefisien dari $f(x)=3+2\cos x-5\sin3x$.`, [T`\dfrac{a_0}{2}=3\Rightarrow a_0=6`, T`a_1=2,\quad b_3=-5,\quad \text{lainnya }0`], T`$a_0=6,\ a_1=2,\ b_3=-5$`),
    'r_tur-invers_4': N('Arti notasi invers f pangkat −1', T`Apakah $f^{-1}(x)$ sama dengan $\dfrac1{f(x)}$?`, T`Untuk $f(x)=2x+3$, bandingkan $f^{-1}(7)$ dan $\dfrac1{f(7)}$.`, [T`f^{-1}(x)=\dfrac{x-3}{2}\Rightarrow f^{-1}(7)=2`, T`\dfrac{1}{f(7)}=\dfrac1{17}`], T`Berbeda: $2\ne\tfrac1{17}$.`),
    'r_tur-arc_5': N('Arti notasi arcsin dan arctan', T`Apakah $\arcsin x$ sama dengan $\dfrac1{\sin x}$?`, T`Bandingkan $\arcsin\tfrac12$ dengan $\dfrac1{\sin\frac12}$.`, [T`\arcsin\tfrac12=\dfrac\pi6\approx0{,}52`, T`\dfrac1{\sin0{,}5}\approx2{,}09`], T`Berbeda: arcsin menghasilkan sudut.`),
    'r_sd1-cacah_3': N('Cara membandingkan dua bilangan dua angka', T`Angka mana yang dibandingkan lebih dulu?`, T`Mana yang lebih besar, $47$ atau $52$?`, [T`\text{puluhan: }4<5`, T`47<52`], T`$52$ lebih besar.`),
    'r_sd1-cacah_4': N('Pola bilangan loncat sampai 100', T`Mulai dari $n$ dengan loncatan $k$, bagaimana urutan bilangannya?`, T`Lanjutkan: $5,\ 10,\ 15,\ \dots$`, [T`k=10-5=5`, T`15+5=20,\quad 20+5=25`], T`$20,\ 25$`),
    'r_sd2-cacah_3': N('Pola loncat bilangan tiga angka', T`Mulai dari $n$ dengan loncatan $k$, bagaimana urutan bilangannya?`, T`Lanjutkan: $150,\ 175,\ 200,\ \dots$`, [T`k=175-150=25`, T`200+25=225,\quad 225+25=250`], T`$225,\ 250$`),
    'r_sd5-ruang_4': N('Banyak sisi, rusuk, dan titik sudut kubus/balok', T`Berapa masing-masing jumlahnya?`, T`Kawat yang dibutuhkan untuk kerangka kubus berusuk $5$ cm?`, [T`\text{kubus punya }12\text{ rusuk}`, T`12\times5=60`], T`$60$ cm`),
    'r_sma10-trigon_2': N('Tabel sin dan cos sudut istimewa', T`Sebutkan nilai untuk $0^\circ, 30^\circ, 45^\circ, 60^\circ, 90^\circ$.`, T`Hitung $2\sin30^\circ+\cos60^\circ$.`, [T`2\cdot\tfrac12+\tfrac12`, T`=\tfrac32`], T`$\tfrac32$`),
    'r_sma11-lingkaran_2': N('Uji kedudukan titik terhadap lingkaran berpusat O', T`Bagaimana tahu titik $(x_0,y_0)$ di dalam, pada, atau di luar lingkaran?`, T`Di mana titik $(3,4)$ terhadap $x^2+y^2=36$?`, [T`3^2+4^2-36=-11`, T`-11<0`], T`Di dalam lingkaran.`),
    'r_sma10-real_0': N('Hubungan himpunan bilangan asli, bulat, rasional, real', T`Susun dengan lambang himpunan bagian $\subset$.`, T`Bilangan $-3$ termasuk himpunan yang mana?`, [T`-3\notin\mathbb N`, T`-3\in\mathbb Z\subset\mathbb Q\subset\mathbb R`], T`Bulat, rasional, dan real.`),
    'r_sma12-bayes_4': N('Kesalahan Tipe I dan Tipe II', T`Apa bedanya, dan mana yang dilambangkan $\alpha$ dan $\beta$?`, T`$H_0$: obat baru tidak berkhasiat. Sebutkan kedua kesalahannya.`, [T`\text{Tipe I: disimpulkan berkhasiat, padahal tidak}`, T`\text{Tipe II: khasiatnya ada, tetapi tidak terdeteksi}`], T`Tipe I $=\alpha$, Tipe II $=\beta$.`),
    'r_olC-koordinat_2': N('Rotasi 90° dan pencerminan terhadap garis y = x', T`Ke mana titik $(x,y)$ berpindah pada masing-masing transformasi?`, T`Tentukan bayangan $(2,5)$.`, [T`\text{rotasi }90^\circ:\ (-5,\ 2)`, T`\text{cermin }y=x:\ (5,\ 2)`], T`$(-5,2)$ dan $(5,2)$.`),
    'r_trik-desimal_0': N('Aturan tambah dan kurang bilangan desimal', T`Bagaimana posisi komanya saat disusun ke bawah?`, T`Hitung $12{,}5+3{,}75$.`, [T`12{,}50+3{,}75\ (\text{koma lurus})`, T`=16{,}25`], T`$16{,}25$`),
  };
  function rumusCards(topics) {
    const out = [], NAMA = KC.NAMA_HAFAL || {};
    for (const t of topics) {
      const v = t.materi && t.materi.v2; if (!v) continue;
      v.rumus.forEach((r, i) => {
        const id = 'r_' + t.id + '_' + i, k = KHUSUS[id], q = k || r[2] ? [] : soalRumus(r[0]), clue = k || r[2] || (!k && NAMA[id]) || /[$=]/.test(r[1]) ? '' : r[1], m = !k && NAMA[id], c = k || m ? null : pickContoh(r[0], v.contoh);
        out.push({ id, cat: t.title, topik: t.id, rumus: true, tanya: k ? k.tanya : '',
          front: k ? '**' + k.nama + '**' : m ? '**' + m[0] + '**' : r[2] ? '**' + r[2] + '**' : '**Rumus ' + esc(t.title) + '** (' + (i + 1) + ' dari ' + v.rumus.length + ')',
          q, clue: q.length ? '' : clue, back: r[0], trik: r[1],
          ex: k ? k.ex : m ? { soal: m[1], langkah: m[2], hasil: m[3], pas: true } : { soal: c.soal, langkah: c.langkah.slice(-3).map((l) => l[0]), hasil: c.hasil } });
      });
    }
    return out;
  }

  // ---------- keadaan dek ----------
  const JEDA = [1, 3, 7, 14, 30];
  const hari = (tambah) => { const d = new Date(); d.setDate(d.getDate() + (tambah || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const rekam = (id) => { const r = cards()[id]; if (r && !r.due) { r.box = r.ok ? 1 : 0; r.due = hari(0); } return r; };
  const jatuhTempo = (id) => { const r = rekam(id); return !!r && r.due <= hari(0); };
  U.dueCount = () => Object.keys(cards()).filter(jatuhTempo).length;
  const H = { urut: 'jadwal', scope: 'paket', pack: 'semua', topic: 'tur-hasilbagi', group: 'g:trik', angka: 1, deck: null, queue: [], seen: null, known: 0, flipped: false, fresh: false };
  const byGroup = (v) => {
    const i = v.indexOf(':'), k = v.slice(0, i), id = v.slice(i + 1);
    if (k === 'lvl') return KC.topics.filter((t) => (KC.groupById[t.group] || {}).level === id);
    if (k === 'trk') return KC.topics.filter((t) => (KC.groupById[t.group] || {}).track === id);
    return KC.topics.filter((t) => t.group === id);
  };
  const allCards = () => (H.scope === 'tempo' ? special('semua').concat(kartuDiskrit(), kartuTersimpan(), rumusCards(KC.topics)).filter((c) => jatuhTempo(c.id)) : H.scope === 'paket' ? special(H.pack, H.angka) : H.scope === 'silabus' ? rumusCards(H.sil.ids.map((id) => KC.topicById[id]).filter(Boolean)) : rumusCards(H.scope === 'topik' ? [KC.topicById[H.topic]].filter(Boolean) : byGroup(H.group)));
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function build() {
    let list = allCards(); const total = list.length;
    if (H.scope === 'tempo' || H.urut === 'semua') shuffle(list);
    else {
      shuffle(list);
      const tempo = list.filter((c) => jatuhTempo(c.id)).sort((x, y) => cards()[x.id].box - cards()[y.id].box);
      list = tempo.concat(list.filter((c) => !cards()[c.id]).slice(0, 10));
    }
    H.deck = list.length; H.totalAll = total; H.queue = list; H.seen = new Set(); H.known = 0; H.flipped = false;
  }
  function answer(ok) {
    const c = H.queue[0]; if (!c || !H.flipped) return;
    const baru = !cards()[c.id], tempo = baru || jatuhTempo(c.id), r = (cards()[c.id] = cards()[c.id] || { ok: 0, n: 0, box: 0 }); r.n++; r.ok = ok ? 1 : 0;
    if (!ok) { r.box = 0; r.due = hari(0); r.salah = (r.salah || 0) + 1; }
    else if (tempo) { r.box = Math.min((r.box || 0) + 1, JEDA.length); r.due = hari(JEDA[r.box - 1]); }
    U.save();
    H.queue.shift();
    if (ok) H.known++; else H.queue.splice(Math.min(3, H.queue.length), 0, c);
    H.flipped = false; view(true);
  }
  U.bukaTempo = () => { H.scope = 'tempo'; H.deck = null; };
  U.hafalSilabus = (judul, ids) => { Object.assign(H, { scope: 'silabus', sil: { judul, ids }, deck: null }); };
  U.hafalScope = (sc) => {
    if (sc.type === 'topic') { H.scope = 'topik'; H.topic = sc.id; }
    else { H.scope = 'bab'; H.group = sc.type === 'group' ? 'g:' + sc.id : sc.type === 'level' ? 'lvl:' + sc.id : 'trk:' + S.track; }
    H.deck = null;
  };

  // ---------- tampilan ----------
  const btn = (h, label, cls, v, pressed) => '<button class="' + cls + '" data-h="' + h + '"' + (v !== undefined ? ' data-v="' + v + '"' : '') + (pressed !== undefined ? ' aria-pressed="' + pressed + '"' : '') + '>' + label + '</button>';
  const opt = (v, label, cur) => '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>';
  // ---------- pencarian materi pada Per Sub-Topik ----------
  const cocokCari = (q) => {
    const kata = q.toLowerCase().split(/\s+/).filter(Boolean), out = [];
    if (!kata.length) return out;
    const ada = (s) => kata.every((k) => s.toLowerCase().includes(k));
    const NAMA = KC.NAMA_HAFAL || {};
    for (const g of KC.groups) for (const t of KC.topics.filter((x) => x.group === g.id)) {
      const v = t.materi && t.materi.v2; if (!v) continue;
      const nama = v.rumus.map((r, i) => { const id = 'r_' + t.id + '_' + i; return (KHUSUS[id] && KHUSUS[id].nama) || (NAMA[id] && NAMA[id][0]) || r[2] || ''; }).filter(Boolean);
      const judul = ada(t.title);
      if (judul || ada([t.title, g.title, t.blurb].concat(nama).join(' '))) out.push({ t, g, judul, rumus: judul ? '' : nama.find(ada) || '' });
    }
    return out.sort((a, b) => b.judul - a.judul);
  };
  function hasilCari() {
    if (!(H.cari || '').trim()) return '';
    const hit = cocokCari(H.cari);
    if (!hit.length) return '<p class="cap" style="margin:6px 0">Materi tidak ditemukan. Coba kata lain, misalnya "limit" atau "pecahan".</p>';
    return '<p class="cap" style="margin:6px 0">' + hit.length + ' materi ditemukan' + (hit.length > 8 ? ', menampilkan 8 teratas. Tambah kata agar lebih spesifik.' : '. Ketuk untuk membuka kartunya.') + '</p>' +
      hit.slice(0, 8).map((x) => '<button class="btn sm" data-h="buka" data-v="' + x.t.id + '" style="display:block;width:100%;text-align:left;white-space:normal;margin-bottom:6px">' + esc(x.t.title) + '<small style="display:block;opacity:.7">' + esc(x.g.title + (x.rumus ? ' · ' + x.rumus : '')) + '</small></button>').join('');
  }
  const cariHTML = () => '<div style="flex:1 1 100%;min-width:0"><input id="hfCari" class="side-search" type="search" placeholder="Cari materi…" aria-label="Cari materi hafalan" autocomplete="off" value="' + esc(H.cari || '') + '" style="width:100%;box-sizing:border-box"><div id="hfHasil" aria-live="polite">' + hasilCari() + '</div></div>';
  const bukaMateri = (id) => { H.topic = id; H.cari = ''; build(); view(true); };
  function selectHTML() {
    if (H.scope === 'tempo') return '';
    if (H.scope === 'silabus') return '<span class="chip">Cakupan ' + esc(H.sil.judul) + '</span>';
    if (H.scope === 'paket') return '<select id="hfPick" aria-label="Pilih paket">' + PAKET.map(([v, l]) => opt(v, l, H.pack)).join('') + '</select>' + (KALIBAGI[H.pack] ? '<select id="hfAngka" aria-label="Pilih angka">' + R(100).map((i) => opt(i, 'Angka ' + i, H.angka)).join('') + '</select>' : '');
    if (H.scope === 'topik') return cariHTML() + '<select id="hfPick" aria-label="Pilih sub-topik">' + KC.groups.map((g) => '<optgroup label="' + esc(g.title) + '">' + KC.topics.filter((t) => t.group === g.id).map((t) => opt(t.id, t.title, H.topic)).join('') + '</optgroup>').join('') + '</select>';
    return '<select id="hfPick" aria-label="Pilih bab">' + KC.groups.map((g) => opt('g:' + g.id, g.title, H.group)).join('') +
      '<optgroup label="Gabungan besar">' + KC.schoolLevels.filter((l) => !l.soon).map((l) => opt('lvl:' + l.id, 'Semua ' + l.title, H.group)).join('') + KC.tracks.map((t) => opt('trk:' + t.id, 'Seluruh jalur ' + t.label, H.group)).join('') + '</optgroup></select>';
  }
  const exHTML = (ex) => '<div class="hf-ex"><h3>' + (H.scope === 'paket' ? 'Contoh singkat' : ex.pas ? 'Contoh untuk rumus ini' : 'Contoh soal dari topik ini') + '</h3><p>' + rich(ex.soal) + '</p>' + ex.langkah.map((l) => '<div class="hf-line">' + math(l) + '</div>').join('') + '<p class="hf-res"><b>Hasil:</b> ' + rich(ex.hasil) + '</p></div>';
  function cardHTML(c) {
    const q = c.rumus ? '<p class="hf-name">' + rich(c.front) + '</p>' + c.q.map((t) => '<div class="hf-q">' + math(t, true) + '</div>').join('') + (c.tanya ? '<p>' + rich(c.tanya) + '</p>' : c.clue ? '<p class="cap">Petunjuk: ' + rich(c.clue) + '</p>' : c.q.length ? '' : '<p class="cap">Sebutkan rumusnya, lalu balik kartu.</p>')
      : '<div class="hf-front">' + rich(c.front) + '</div>';
    if (!H.flipped) return '<article class="card hf">' + '' + (c.topik ? U.jejak(c.topik) : '<span class="chip">' + esc(c.cat) + '</span>') + '' + q + '<div class="actions hf-act">' + btn('flip', 'Balik Kartu untuk Lihat Jawaban &amp; Contoh', 'btn primary') + '</div></article>';
    const ans = c.rumus ? '<div class="formula">' + math(c.back, true) + '</div><p>' + rich(c.trik) + '</p>' : '<div class="hf-ans">' + rich(c.back) + '</div><p><b>Trik ingat:</b> ' + rich(c.trik) + '</p>';
    return '<article class="card hf' + (H.fresh ? ' flip' : '') + '">' + (c.topik ? U.jejak(c.topik) : '<span class="chip">' + esc(c.cat) + '</span>') + '<div class="hf-small">' + q + '</div>' + ans + exHTML(c.ex) + '<div class="actions hf-act">' + btn('no', 'Tandai Belum Hafal (Ulangi Nanti)', 'btn') + btn('yes', 'Sudah Hafal → Kartu Berikutnya', 'btn primary') + '</div></article>';
  }
  // ---------- tabel ringkas: semua isi pilihan yang sedang aktif ----------
  const judulGrup = (c) => { if (!c.topik) return c.cat; const t = KC.topicById[c.topik]; return KC.groupById[t.group].short + ' · ' + t.title; };
  const isiTabel = (list) => (list[0].rumus
    ? '<dl class="tr-rumus">' + list.map((c) => '<div><dt>' + rich(c.front) + '</dt><dd>' + math(c.back, true) + '</dd></div>').join('') + '</dl>'
    : '<ul class="tr-grid' + (list.some((c) => c.back.length > 48) ? ' lebar' : '') + '">' + list.map((c) => '<li>' + rich(c.back) + '</li>').join('') + '</ul>');
  // ---------- tabel perkalian & pembagian 1–100 (hanya dilihat, tidak masuk jadwal hafalan) ----------
  const KB = { buka: false, op: 'kali', n: 1 };
  const batasAngka = (x) => Math.min(100, Math.max(1, Math.round(Number(x)) || 1));
  const barisKB = (op, n) => Array.from({ length: 100 }, (_, i) => { const k = i + 1; return '<li>' + (op === 'kali' ? n + ' × ' + k + ' = <b>' + n * k + '</b>' : n * k + ' ÷ ' + n + ' = <b>' + k + '</b>') + '</li>'; }).join('');
  const isiKB = () => '<div class="seg" role="group" aria-label="Jenis tabel">' + btn('kbop', 'Perkalian', '', 'kali', KB.op === 'kali') + btn('kbop', 'Pembagian', '', 'bagi', KB.op === 'bagi') + '</div>' +
    '<div class="kb-nav">' + btn('kbgeser', '◀', 'btn sm', -1) + '<label>Angka <select id="kbN">' + Array.from({ length: 100 }, (_, i) => opt(i + 1, i + 1, KB.n)).join('') + '</select></label>' + btn('kbgeser', '▶', 'btn sm', 1) + '</div>' +
    '<p class="cap">' + (KB.op === 'kali' ? 'Perkalian ' + KB.n + ', dari × 1 sampai × 100' : 'Pembagian dengan ' + KB.n + ', hasilnya 1 sampai 100') + '</p>' +
    '<ul class="tr-grid kb-grid" tabindex="0" aria-label="Isi tabel">' + barisKB(KB.op, KB.n) + '</ul>';
  const kbHTML = () => '<details class="card kb"' + (KB.buka ? ' open' : '') + '><summary>Perkalian &amp; Pembagian 1–100</summary><div id="kbBox">' + isiKB() + '</div></details>';
  function gambarKB(fokus) {
    const box = $('#kbBox'); if (!box) return;
    box.innerHTML = isiKB();
    const el = box.querySelector(fokus); if (el) el.focus({ preventScroll: true });
  }
  function tabelHTML() {
    const list = allCards(), map = new Map();
    for (const c of list) { const k = c.topik || c.cat; if (!map.has(k)) map.set(k, []); map.get(k).push(c); }
    H.grup = [...map.values()];
    if (!list.length) return '<div class="card hf"><p>' + (H.scope === 'tempo' ? 'Tidak ada kartu yang jatuh tempo hari ini.' : 'Belum ada kartu untuk pilihan ini.') + '</p></div>';
    return '<p class="hf-prog"><b>' + list.length + ' hafalan</b><span class="chip">' + H.grup.length + ' materi</span></p>' + H.grup.map((g, i) => {
      const buka = i === 0 || list.length <= 60;
      return '<details class="card tr" data-g="' + i + '"' + (buka ? ' open' : '') + '><summary>' + esc(judulGrup(g[0])) + ' <span class="cap">' + g.length + '</span></summary><div class="tr-isi">' + (buka ? isiTabel(g) : '') + '</div></details>';
    }).join('');
  }
  function view(focus) {
    if (H.deck === null) build();
    const root = $('#view'), c = H.queue[0];
    let h = '<h1 class="hf-title">Hafalan Rumus &amp; Nilai Istimewa (Flashcard)</h1><div class="card hf-ctrl">' +
      '<div class="seg" role="group" aria-label="Cakupan kartu">' + [['tempo', 'Jatuh Tempo (' + U.dueCount() + ')'], ['paket', 'Paket Nilai Istimewa'], ['topik', 'Per Sub-Topik'], ['bab', 'Acak 1 Bab Penuh']].map(([v, l]) => btn('scope', l, '', v, H.scope === v)).join('') + '</div>' +
      '<div class="seg" role="group" aria-label="Tampilan hafalan">' + btn('mode', 'Kartu', '', 'kartu', !H.tabel) + btn('mode', 'Tabel Ringkas', '', 'tabel', !!H.tabel) + '</div>' +
      '<div class="row">' + selectHTML() + (H.tabel ? '' : btn('shuffle', 'Acak Ulang Kartu', 'btn sm')) + (H.tabel || H.scope === 'tempo' ? '' : '<select id="hfUrut" class="hf-urut" aria-label="Urutan kartu">' + opt('jadwal', 'Jadwal pintar (jatuh tempo + 10 baru)', H.urut) + opt('semua', 'Semua kartu di dek', H.urut) + '</select>') + '</div></div>';
    if (H.tabel) h += kbHTML() + tabelHTML();
    else if (c) {
      const isNew = !H.seen.has(c.id); H.seen.add(c.id);
      if (isNew) H.first = c.id;
      const pos = H.seen.size;
      h += '<div class="hf-prog"><b>Kartu ' + pos + ' dari ' + H.deck + '</b>' + (H.first !== c.id ? '<span class="chip">ulangan</span>' : '') + '<span class="chip">hafal ' + H.known + '</span><span class="chip">antrean ' + H.queue.length + '</span></div>' + cardHTML(c);
    } else h += '<div class="card hf"><h2>' + (H.deck ? 'Dek selesai 🎉' : 'Tidak ada kartu yang perlu diulang hari ini.') + '</h2><p>' + (H.deck ? 'Kamu menandai ' + H.known + ' kartu sebagai hafal.' : 'Pilih "Semua kartu di dek" bila tetap ingin berlatih.') + '</p><div class="actions hf-act">' + btn('shuffle', 'Ulangi dek ini', 'btn primary') + '</div></div>';
    root.innerHTML = h; H.fresh = false;
    if (focus) { const b = root.querySelector('.hf-act .primary'); if (b) b.focus({ preventScroll: true }); }
  }
  U.viewHafalan = () => view(false);
  const flip = () => { if (H.queue.length && !H.flipped) { H.flipped = true; H.fresh = true; view(true); } };
  U.hafalKey = (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (H.tabel || tag === 'input' || tag === 'select' || tag === 'summary') return;
    if ((e.key === 'Enter' || e.key === ' ') && tag !== 'button' && tag !== 'a') { e.preventDefault(); flip(); }
    else if (e.key === '1') answer(false); else if (e.key === '2') answer(true);
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-h]'); if (!t || S.view !== 'hafalan') return;
    const a = t.dataset.h;
    if (a === 'flip') flip();
    else if (a === 'yes') answer(true);
    else if (a === 'no') answer(false);
    else if (a === 'shuffle') { build(); view(false); }
    else if (a === 'mode') { H.tabel = t.dataset.v === 'tabel'; view(false); }
    else if (a === 'kbop') { KB.op = t.dataset.v === 'bagi' ? 'bagi' : 'kali'; gambarKB('[data-h="kbop"][data-v="' + KB.op + '"]'); }
    else if (a === 'kbgeser') { KB.n = batasAngka(KB.n + Number(t.dataset.v)); gambarKB('[data-h="kbgeser"][data-v="' + t.dataset.v + '"]'); }
    else if (a === 'buka') bukaMateri(t.dataset.v);
    else if (a === 'scope') { H.scope = t.dataset.v; build(); view(false); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'hfPick') { H[H.scope === 'paket' ? 'pack' : H.scope === 'topik' ? 'topic' : 'group'] = e.target.value; build(); view(false); }
    else if (e.target.id === 'kbN') { KB.n = batasAngka(e.target.value); gambarKB('#kbN'); }
    else if (e.target.id === 'hfAngka') { H.angka = batasAngka(e.target.value); build(); view(false); }
    else if (e.target.id === 'hfUrut') { H.urut = e.target.value; build(); view(false); }
  });
  // isi grup tabel baru digambar saat dibuka, agar pilihan besar tetap ringan
  document.addEventListener('toggle', (e) => { const d = e.target; if (!d.matches || !d.matches('details.tr') || !d.open) return; const isi = d.querySelector('.tr-isi'); if (!isi.firstChild) isi.innerHTML = isiTabel(H.grup[d.dataset.g]); }, true);
  document.addEventListener('toggle', (e) => { const d = e.target; if (d.matches && d.matches('details.kb')) KB.buka = d.open; }, true);
  // hanya daftar hasil yang digambar ulang, supaya kursor tetap di kotak cari
  document.addEventListener('input', (e) => { if (e.target.id === 'hfCari') { H.cari = e.target.value; $('#hfHasil').innerHTML = hasilCari(); } });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'hfCari' && e.key === 'Enter') { e.preventDefault(); const hit = cocokCari(H.cari || ''); if (hit.length) bukaMateri(hit[0].t.id); } });
  U.hafal = { special, rumusCards, H };
})();

;
