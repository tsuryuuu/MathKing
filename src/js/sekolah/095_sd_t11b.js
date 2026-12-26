/* sd_t11b.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  // polinom: koefisien tinggi -> rendah
  const P = (c) => { let s = ''; const n = c.length - 1; c.forEach((a, i) => { const p = n - i; if (a === 0) return; const m = Math.abs(a), body = (m === 1 && p > 0 ? '' : String(m)) + (p === 0 ? '' : p === 1 ? 'x' : 'x^{' + p + '}'); s += (a < 0 ? '-' : s ? '+' : '') + body; }); return s || '0'; };
  const ev = (c, x) => c.reduce((s, a) => s * x + a, 0);
  const rc = (r, n, lo, hi) => { const c = [r.nz(-3, 4)]; for (let i = 1; i <= n; i++) c.push(r.int(lo, hi)); return c; };
  const uq = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { if (!valid(p[0]) || seen.has(p[0])) continue; seen.add(p[0]); o.push(p); } return o; };

  // ======================================================= sma11-polinom
  const PL = {
    sisa(r, lv) {
      const c = rc(r, 3, -6, 7), k = r.nz(-3, 4), ans = ev(c, k);
      return SD.num(r, { stem: 'Sisa pembagian $f(x)=' + P(c) + '$ oleh $(x' + (k > 0 ? '-' + k : '+' + -k) + ')$ adalah ….', ans, allowNeg: true, wrong: uq([[ev(c, -k), 'Teorema sisa: pembagi $(x-k)$ memberi sisa $f(k)$, bukan $f(-k)$.'], [c[c.length - 1], 'Itu suku konstan $f(0)$, bukan $f(k)$.'], [ans + k, 'Sisa langsung $f(k)$; tidak ditambah $k$.'], [ans - 1, 'Hitungan meleset; substitusi $x=' + k + '$ dengan teliti.'], [c.reduce((s, a) => s + a, 0), 'Itu $f(1)$ (jumlah koefisien).']], ans), okWhy: 'Benar. $f(' + k + ')=' + ans + '$.', intuition: '**Teorema sisa**: $f(x)=(x-k)H(x)+S$. Substitusi $x=k$ membuat suku pertama nol, jadi $S=f(k)$. Tak perlu pembagian bersusun. Untuk pembagi $(x+k)$, substitusi $x=-k$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const n3 = c.length - 1, terms = c.map((a, i) => a * Math.pow(k, n3 - i));
  return ['Teorema sisa: sisa pembagian oleh $(x-k)$ sama dengan $f(k)$, jadi tidak perlu membagi.',
    'Pembaginya nol saat $x=' + k + '$.',
    'Ganti semua $x$ dengan $' + k + '$, hitung suku per suku.',
    ...c.map((a, i) => { const e = n3 - i; return e === 0 ? 'Suku konstan: $' + a + '$.' : 'Suku $x' + (e > 1 ? '^' + e : '') + '$: $' + kr(a) + '\\times' + kr(k) + (e > 1 ? '^' + e : '') + '=' + terms[i] + '$.'; }),
    'Jumlahkan: $' + terms.map((t, i) => i ? '+' + kr(t) : t).join('') + '=' + ans + '$.']; })(), hints: ['Substitusi akar pembagi.', 'Bukan lawan tandanya.'], plot: tb(['x', 'f(x)'], [[k, ans], [0, c[c.length - 1]]], 'Nilai fungsi'), check: () => { let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * Math.pow(k, c.length - 1 - i); return s; } });
    },
    faktor(r, lv) {
      const a = r.nz(-3, 3), b = r.nz(-3, 3), cc = r.nz(-3, 3); if (new Set([a, b, cc]).size < 3) return PL.faktor(r, lv);
      const co = [1, -(a + b + cc), a * b + a * cc + b * cc, -a * b * cc], roots = [a, b, cc], ask = r.pick(['jumlah', 'hasil', 'terbesar']), ans = ask === 'jumlah' ? a + b + cc : ask === 'hasil' ? a * b * cc : Math.max(...roots);
      const nm = { jumlah: 'jumlah semua akar', hasil: 'hasil kali semua akar', terbesar: 'akar terbesar' }[ask];
      return SD.num(r, { stem: 'Polinomial $f(x)=' + P(co) + '$ memiliki $(x-' + (a > 0 ? a : '(' + a + ')') + ')$ sebagai faktor. ' + 'Nilai ' + nm + ' persamaan $f(x)=0$ adalah ….', ans, allowNeg: true, wrong: uq([[-ans, ask === 'jumlah' ? 'Tanda terbalik: jumlah akar $=-\\frac{b}{a}$ (koefisien $x^2$ dengan tanda diubah).' : 'Tanda terbalik; periksa hubungan akar dan koefisien (Vieta).'], [ask === 'jumlah' ? co[1] : ask === 'hasil' ? co[3] : Math.min(...roots), ask === 'terbesar' ? 'Itu akar terkecil.' : 'Itu koefisien mentah, bukan hasil Vieta: tanda dan bentuk perlu diperhatikan.'], [co[2], 'Itu koefisien $x$, bukan besaran yang diminta.'], [ans + 1, 'Hitungan meleset.']], ans), okWhy: 'Benar. Akar-akar: ' + roots.join(', ') + '; ' + nm + ' = ' + ans + '.', intuition: 'Bila $(x-k)$ faktor maka $f(k)=0$ (**teorema faktor**). Faktorkan sisanya, atau pakai **Vieta** untuk kubik $x^3+px^2+qx+s$: jumlah akar $=-p$, jumlah hasil kali berpasangan $=q$, hasil kali akar $=-s$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const q1 = -(b + cc), q0 = b * cc, sgn = (v) => v > 0 ? '-' + v : '+' + -v;
  return ['Kalau $(x-' + kr(a) + ')$ faktor, maka $x=' + a + '$ adalah akar. Bagi $f(x)$ dengan faktor itu (bisa pakai Horner).',
    'Hasil baginya kuadrat: $' + P([1, q1, q0]) + '$.',
    'Faktorkan kuadratnya: cari dua angka yang hasil kalinya $' + q0 + '$ dan jumlahnya $' + q1 + '$.',
    'Faktornya $(x' + sgn(b) + ')(x' + sgn(cc) + ')$.',
    'Akar-akarnya: $' + a + '$, $' + b + '$, $' + cc + '$.',
    ask === 'jumlah' ? 'Jumlahkan: $' + a + '+' + kr(b) + '+' + kr(cc) + '=' + ans + '$.' : ask === 'hasil' ? 'Kalikan: $' + kr(a) + '\\times' + kr(b) + '\\times' + kr(cc) + '=' + ans + '$.' : 'Akar yang paling besar adalah $' + ans + '$.']; })(), hints: ['Teorema faktor.', 'Vieta untuk kubik.'], plot: tb(['Akar', 'Nilai'], roots.map((v, i) => ['x' + (i + 1), v]), 'Akar'), check: () => { const rts = roots.filter((x) => ev(co, x) === 0); return rts.length === 3 ? (ask === 'jumlah' ? rts.reduce((s, v) => s + v, 0) : ask === 'hasil' ? rts.reduce((s, v) => s * v, 1) : Math.max(...rts)) : NaN; } });
    },
    horner(r, lv) {
      const c = rc(r, 3, -5, 6), k = r.nz(-3, 3), row = [c[0]]; for (let i = 1; i < c.length; i++) row.push(c[i] + row[i - 1] * k); const q = row.slice(0, -1), s = row[row.length - 1], ask = r.pick(['hasil', 'sisa']);
      return SD.num(r, { stem: 'Dengan skema Horner, pembagian $' + P(c) + '$ oleh $(x' + (k > 0 ? '-' + k : '+' + -k) + ')$ menghasilkan hasil bagi $' + P(q) + '$ ' + (ask === 'hasil' ? 'dengan sisa $S$. Koefisien konstanta hasil bagi (suku tanpa $x$) adalah ….' : 'dan sisa $S$. Nilai $S$ adalah ….'), ans: ask === 'hasil' ? q[q.length - 1] : s, allowNeg: true, wrong: ask === 'hasil' ? uq([[c[c.length - 2], 'Itu koefisien asli, bukan hasil Horner (setelah dikali $k$ dan dijumlahkan).'], [s, 'Itu sisa (angka paling kanan), bukan koefisien hasil bagi.'], [c[c.length - 2] - q[q.length - 2] * k, 'Tanda: pada Horner koefisien berikutnya = koefisien + (hasil sebelumnya × $k$).']], q[q.length - 1]) : uq([[q[q.length - 1], 'Itu koefisien hasil bagi terakhir, bukan sisa.'], [-s, 'Tanda terbalik.'], [c[c.length - 1], 'Itu konstanta asli; sisa memakai proses Horner.'], [ev(c, -k), 'Sisa adalah $f(k)$, bukan $f(-k)$.']], s), okWhy: 'Benar. Baris Horner dengan $k=' + k + '$: ' + row.join(', ') + ' (sisa ' + s + ').', intuition: '**Horner**: tulis koefisien, turunkan yang pertama, lalu ulangi: kalikan dengan $k$, tambahkan ke koefisien berikutnya. Baris terakhir = koefisien hasil bagi, angka paling kanan = sisa $f(k)$. Ini pembagian bersusun yang diringkas.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Horner: tulis koefisiennya berurutan: ' + c.join(', ') + '. Angka pengalinya $k=' + k + '$.',
    'Angka pertama turun langsung: ' + row[0] + '.',
    ...c.slice(1).map((a, i) => 'Kalikan $' + kr(row[i]) + '\\times' + kr(k) + '=' + row[i] * k + '$, lalu tambah koefisien berikutnya: $' + a + '+' + kr(row[i] * k) + '=' + row[i + 1] + '$.'),
    'Angka terakhir adalah sisa ($S=' + s + '$). Angka sebelumnya adalah koefisien hasil bagi: $' + P(q) + '$.',
    ...(ask === 'hasil' ? ['Konstanta hasil bagi adalah angka terakhir sebelum sisa: $' + q[q.length - 1] + '$.'] : [])]; })(), hints: ['Kalikan $k$, jumlahkan.', 'Angka terakhir = sisa.'], plot: tb(['Langkah', 'Nilai'], row.map((v, i) => [i < row.length - 1 ? 'koef ' + (i + 1) : 'sisa', v]), 'Baris Horner'), check: () => { const f = ev(c, k); return ask === 'hasil' ? ev(c, k) === s ? q[q.length - 1] : NaN : f; } });
    },
    rasional(r, lv) {
      const a = r.pick([1, 2, 3]), p = r.pick([-3, -2, 2, 3, 1, -1]), q = r.pick([1, 2, 3]); if (p === 0 || q === 0) return PL.rasional(r, lv);
      const root = p / q, co = [q, -(root * q * 0 + 0), 0, 0]; const c3 = [q, r.int(-3, 3), r.int(-3, 3), 0]; c3[3] = -(c3[0] * root ** 3 + c3[1] * root ** 2 + c3[2] * root); if (!Number.isInteger(Math.round(c3[3] * 1e6) / 1e6) || Math.abs(c3[3] - Math.round(c3[3])) > 1e-9) return PL.rasional(r, lv); c3[3] = Math.round(c3[3]); if (c3[3] === 0) return PL.rasional(r, lv);
      const cands = []; const divs = (n) => { const o = []; for (let d = 1; d <= Math.abs(n); d++) if (Math.abs(n) % d === 0) o.push(d); return o; }; for (const pp of divs(c3[3])) for (const qq of divs(c3[0])) { cands.push(pp / qq, -pp / qq); } const set = [...new Set(cands.map((x) => Math.round(x * 1e6) / 1e6))]; const ans = set.length;
      return SD.num(r, { stem: 'Menurut teorema akar rasional, banyaknya kandidat akar rasional dari $' + P(c3) + '=0$ adalah …. (Hitung semua $\\pm\\frac{p}{q}$ dengan $p\\mid' + Math.abs(c3[3]) + '$, $q\\mid' + c3[0] + '$, tanpa duplikat.)', ans, wrong: uq([[divs(c3[3]).length + divs(c3[0]).length, 'Itu jumlah pembagi, bukan banyak kandidat $\\pm\\frac pq$.'], [(ans + 1) / 2, 'Kandidat bertanda $\\pm$, jadi dua kali.'], [divs(c3[3]).length * 2, 'Penyebut $q$ juga membentuk pecahan baru.'], [ans + 2, 'Hitungan meleset; cek duplikat (mis. $\\frac22=1$).'], [ans - 1, 'Hitungan meleset.']], ans), okWhy: 'Benar. $p\\in\\{' + divs(c3[3]).join(',') + '\\}$, $q\\in\\{' + divs(c3[0]).join(',') + '\\}$ → ' + ans + ' kandidat berbeda.', intuition: '**Akar rasional** $\\frac pq$ (pecahan paling sederhana) dari $a_nx^n+\\cdots+a_0$ berkoefisien bulat harus memenuhi $p\\mid a_0$ dan $q\\mid a_n$. Ini memangkas kandidat; lalu uji dengan Horner. Kandidat hanyalah kemungkinan, belum tentu akar.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Teorema akar rasional: kandidat akar berbentuk $\\frac{p}{q}$.',
    '$p$ = pembagi suku konstan ' + Math.abs(c3[3]) + ': ' + divs(c3[3]).join(', ') + '.',
    '$q$ = pembagi koefisien depan ' + Math.abs(c3[0]) + ': ' + divs(c3[0]).join(', ') + '.',
    'Buat semua pecahan $\\frac{p}{q}$, lalu buang yang nilainya sama.',
    'Yang positif dan berbeda: ' + set.filter((x) => x > 0).sort((x, y) => x - y).map((x) => '$' + ftn(x) + '$').join(', ') + '. Ada ' + ans / 2 + ' buah.',
    'Masing-masing bisa plus atau minus, jadi $2\\times' + ans / 2 + '=' + ans + '$.']; })(), hints: ['Pembagi konstanta dan koefisien utama.', 'Hapus duplikat.'], plot: tb(['Besaran', 'Nilai'], [['a₀', c3[3]], ['aₙ', c3[0]], ['kandidat', ans]], 'Akar rasional'), check: () => { const s = new Set(); for (let pp = 1; pp <= Math.abs(c3[3]); pp++) if (Math.abs(c3[3]) % pp === 0) for (let qq = 1; qq <= c3[0]; qq++) if (c3[0] % qq === 0) { s.add(Math.round((pp / qq) * 1e6)); s.add(Math.round((-pp / qq) * 1e6)); } return s.size; } });
    },
  };
  SD.topic({ id: 'sma11-polinom', cls: 11, title: 'Polinomial (suku banyak)', blurb: 'Teorema sisa dan faktor, skema Horner, akar rasional', prereq: true,
    gen: (r, lv) => PL[r.pick(lv === 1 ? ['sisa', 'faktor', 'horner'] : ['sisa', 'faktor', 'horner', 'rasional'])](r, lv) });
  SD.materi('sma11-polinom', {
    intuisi: R`**Polinomial** $f(x)=a_nx^n+\cdots+a_0$ dibagi $(x-k)$ menghasilkan $f(x)=(x-k)H(x)+S$. Substitusi $x=k$ langsung memberi **sisa** $S=f(k)$ (**teorema sisa**). Jika $S=0$, $(x-k)$ adalah **faktor** dan $k$ adalah **akar** (**teorema faktor**). Skema **Horner** meringkas pembagian bersusun menjadi "kali, jumlah, ulangi". Hubungan akar dan koefisien (**Vieta**) memberi jumlah dan hasil kali akar tanpa mencarinya satu-satu.`,
    konteks: R`Dipakai pada interpolasi, kode koreksi galat, pemodelan kurva, dan faktorisasi. **Prasyarat kalkulus**: **membatalkan faktor $(x-a)$** pada limit bentuk $\frac00$ ($\lim\frac{x^3-8}{x-2}$), pecahan parsial pada integral fungsi rasional, deret **Taylor** (polinomial pendekatan), dan menentukan titik kritis dari akar $f'(x)=0$.`,
    rumus: [
      [R`f(x)=(x-k)H(x)+f(k)`, R`Teorema sisa; untuk $(ax-b)$ sisa $f(\frac ba)$.`],
      [R`(x-k)\ \text{faktor}\iff f(k)=0`, R`Teorema faktor.`],
      [R`\text{Horner: }b_0=a_n,\ b_i=a_{n-i}+kb_{i-1}`, R`Koefisien hasil bagi $b_0..b_{n-1}$, sisa $b_n=f(k)$.`],
      [R`x_1+x_2+x_3=-\frac{a_2}{a_3},\ \ x_1x_2x_3=-\frac{a_0}{a_3}`, R`Vieta untuk kubik $a_3x^3+a_2x^2+a_1x+a_0$.`],
      [R`x=\frac pq,\ p\mid a_0,\ q\mid a_n`, R`Akar rasional (pecahan sederhana, koefisien bulat).`],
    ],
    contoh: [
      { judul: 'Sisa dan faktor (pemanasan)', soal: R`Sisa $f(x)=x^3-4x^2+x+6$ dibagi $(x-2)$, dan apakah $(x+1)$ faktor?`,
        grafik: SD.fig(Fig.plane({ xmin: -3, xmax: 5, ymin: -8, ymax: 10, free: true, items: [{ t: 'fn', f: (x) => x ** 3 - 4 * x ** 2 + x + 6, c: 'ln1' }, { t: 'pt', x: -1, y: 0, label: '(-1,0)' }, { t: 'pt', x: 2, y: 0, c: 'dot2', label: '(2,0)' }, { t: 'pt', x: 3, y: 0 }] }), R`Grafik memotong sumbu $x$ di $-1$, $2$, $3$.`),
        langkah: [
          [R`f(2)=8-16+2+6=0`, 'Sisa pembagian oleh $(x-2)$ adalah $f(2)$.'],
          [R`f(-1)=-1-4-1+6=0`, 'Sisa nol → $(x+1)$ **faktor**.'],
          [R`\text{Horner }k=2:\ 1,-2,-3,0`, 'Hasil bagi $x^2-2x-3$.'],
          [R`x^2-2x-3=(x-3)(x+1)`, 'Jadi $f=(x-2)(x-3)(x+1)$ dan akar $-1,2,3$.'],
        ], hasil: R`Sisa 0; $(x+1)$ faktor; akar $-1,2,3$.`, cek: () => [-1, 2, 3].every((x) => ev([1, -4, 1, 6], x) === 0) },
      { judul: 'Vieta dan sisa dua pembagi (jebakan ujian)', soal: R`Akar $x^3-6x^2+11x-6=0$ dijumlahkan dan dikalikan. Lalu sisa $f(x)=2x^3-3x+1$ oleh $(x+2)$.`,
        grafik: SD.fig(tb(['Besaran', 'Rumus', 'Nilai'], [['Σ akar', '-b/a', '6'], ['Π akar', '-d/a', '6']], 'Vieta'), R`Akar-akarnya 1, 2, 3.`),
        langkah: [
          [R`x_1+x_2+x_3=-\frac{-6}{1}=6`, 'Koefisien $x^2$ bertanda minus pada rumus.'],
          [R`x_1x_2x_3=-\frac{-6}{1}=6`, 'Konstanta $-6$, rumus $-\\frac{d}{a}$.'],
          [R`f(-2)=2(-8)-3(-2)+1=-9`, 'Pembagi $(x+2)=(x-(-2))$ → substitusi $x=-2$.'],
          [R`\text{cek: }1\cdot2\cdot3=6,\ 1+2+3=6`, 'Akar 1,2,3 cocok.'],
        ], hasil: R`Jumlah 6, hasil kali 6; sisa $-9$.`, cek: () => ev([1, -6, 11, -6], 1) === 0 && ev([1, -6, 11, -6], 2) === 0 && ev([1, -6, 11, -6], 3) === 0 && ev([2, 0, -3, 1], -2) === -9 },
    ],
    jebakan: [
      [R`Sisa pembagian oleh $(x+2)$ adalah $f(2)$.`, R`Pembagi nol di $x=-2$: sisa $f(-2)$.`],
      [R`Jumlah akar $=\frac{b}{a}$.`, R`Jumlah akar $=-\frac ba$ (ada tanda minus).`],
      [R`Setiap kandidat akar rasional pasti akar.`, R`Itu hanya kemungkinan; uji dengan substitusi atau Horner.`],
      [R`Horner tanpa memberi $0$ untuk suku yang hilang.`, R`Tulis koefisien $0$ pada pangkat yang kosong (mis. $x^3+1$ → 1,0,0,1).`],
    ],
    pra: ['smp9-kuadrat', 'sma10-fungsi', 'smp8-pola'], lanjut: ['lim-faktor', 'int-rasional', 'der-taylor'],
  });

  // ======================================================= sma11-lingkaran
  const LK = {
    pusat(r, lv) {
      const a = r.int(-6, 6), b = r.int(-6, 6), rr = r.int(2, 9), A = -2 * a, B = -2 * b, C = a * a + b * b - rr * rr, ask = r.pick(['pusat', 'jari']);
      const eq = 'x^2+y^2' + (A ? (A > 0 ? '+' : '-') + (Math.abs(A) === 1 ? '' : Math.abs(A)) + 'x' : '') + (B ? (B > 0 ? '+' : '-') + Math.abs(B) + 'y' : '') + (C ? (C > 0 ? '+' : '-') + Math.abs(C) : '') + '=0';
      if (ask === 'jari') return SD.num(r, { stem: 'Jari-jari lingkaran $' + eq + '$ adalah ….', ans: rr, wrong: uq([[rr * rr, 'Itu $r^2$; akarkan.'], [Math.abs(C), 'Itu konstanta, bukan jari-jari: $r^2=a^2+b^2-C$.'], [Math.sqrt(a * a + b * b + C) || 0.5, 'Tanda: $r^2=a^2+b^2-C$ (konstanta dikurangkan).'], [rr + 1, 'Hitungan meleset.']].map((p) => [Math.round(p[0] * 100) / 100, p[1]]), rr), okWhy: 'Benar. Pusat $(' + a + ',' + b + ')$; $r^2=' + a * a + '+' + b * b + '-(' + C + ')=' + rr * rr + '$, $r=' + rr + '$.', intuition: 'Ubah ke bentuk baku dengan **melengkapkan kuadrat**: $x^2+y^2+Ax+By+C=0\\iff(x+\\frac A2)^2+(y+\\frac B2)^2=\\frac{A^2}4+\\frac{B^2}4-C$. Pusat $(-\\frac A2,-\\frac B2)$, $r^2=$ ruas kanan.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Bentuk umum lingkaran: $x^2+y^2+Ax+By+C=0$. Di sini $A=' + A + '$, $B=' + B + '$, $C=' + C + '$.',
    'Pusat = setengah dari $A$ dan $B$ dengan tanda dibalik: $(' + a + ',' + b + ')$.',
    'Rumus jari-jari: $r^2=a^2+b^2-C$.',
    'Hitung kuadratnya: $' + kr(a) + '^2=' + a * a + '$ dan $' + kr(b) + '^2=' + b * b + '$.',
    'Masukkan: $r^2=' + a * a + '+' + b * b + '-' + kr(C) + '=' + rr * rr + '$.',
    'Akarkan: $r=\\sqrt{' + rr * rr + '}=' + rr + '$.']; })(), hints: ['Lengkapkan kuadrat.', '$r^2$ lalu akar.'], plot: Fig.plane({ xmin: Math.min(-1, a - rr - 1), xmax: Math.max(1, a + rr + 1), ymin: Math.min(-1, b - rr - 1), ymax: Math.max(1, b + rr + 1), free: true, items: [{ t: 'pt', x: a, y: b, c: 'dot2' }, { t: 'pt', x: a + rr, y: b }, { t: 'seg', x1: a, y1: b, x2: a + rr, y2: b }] }), check: () => Math.sqrt((A * A) / 4 + (B * B) / 4 - C) });
      return SD.num(r, { stem: 'Pusat lingkaran $' + eq + '$ adalah $(a,b)$. Nilai $a+b$ adalah ….', ans: a + b, allowNeg: true, wrong: uq([[A + B, 'Koefisien $x,y$ dibagi 2 dan tandanya dibalik: pusat $(-\\frac A2,-\\frac B2)$.'], [-(a + b), 'Tanda terbalik: pusat $(-\\frac A2,-\\frac B2)$ untuk koefisien $A,B$ di persamaan.'], [(A + B) / 2, 'Tanda: pusat memakai $-\\frac A2$, $-\\frac B2$.'], [a * b, 'Yang diminta penjumlahan.']], a + b), okWhy: 'Benar. $a=-\\frac{' + A + '}2=' + a + '$, $b=-\\frac{' + B + '}2=' + b + '$.', intuition: 'Pusat dari bentuk umum: $(-\\frac A2,-\\frac B2)$. Alasannya: $(x-a)^2=x^2-2ax+a^2$ sehingga koefisien $x$ adalah $-2a$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Bentuk umum: $x^2+y^2+Ax+By+C=0$. Di sini $A=' + A + '$ dan $B=' + B + '$.',
    'Pusatnya $a=-\\frac{A}{2}=-\\frac{' + A + '}{2}=' + a + '$.',
    'Begitu juga $b=-\\frac{B}{2}=-\\frac{' + B + '}{2}=' + b + '$.',
    'Jumlahkan: $a+b=' + a + '+' + kr(b) + '=' + (a + b) + '$.']; })(), hints: ['Lengkapkan kuadrat.', 'Setengah koefisien, tanda dibalik.'], plot: tb(['Koef', 'Pusat'], [['x', a], ['y', b]], 'Pusat'), check: () => -A / 2 + -B / 2 });
    },
    singgung(r, lv) {
      const trip = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]), sx = r.pick([1, -1]), sy = r.pick([1, -1]), x1 = trip[0] * sx, y1 = trip[1] * sy, R2 = trip[2] * trip[2], ask = r.pick(['b', 'c']);
      const m = -x1 / y1, c = R2 / y1;
      return SD.num(r, { stem: 'Garis singgung lingkaran $x^2+y^2=' + R2 + '$ di titik $(' + x1 + ',' + y1 + ')$ ditulis $' + x1 + 'x' + (y1 > 0 ? '+' : '-') + Math.abs(y1) + 'y=k$. Nilai $k$ adalah ….', ans: R2, wrong: uq([[trip[2], 'Itu $r$; ruas kanan adalah $r^2$.'], [x1 * x1 + y1 * y1 + 1, 'Hitungan meleset.'], [R2 / 2, 'Tidak ada pembagian 2; rumus $x_1x+y_1y=r^2$.'], [x1 + y1, 'Itu jumlah koordinat, bukan $r^2$.']], R2), okWhy: 'Benar. Singgung di $(x_1,y_1)$: $x_1x+y_1y=r^2=' + R2 + '$.', intuition: 'Garis singgung tegak lurus jari-jari. Vektor jari-jari $(x_1,y_1)$ jadi normal garis: $x_1(x-x_1)+y_1(y-y_1)=0\\Rightarrow x_1x+y_1y=x_1^2+y_1^2=r^2$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Garis singgung lingkaran $x^2+y^2=r^2$ di titik $(x_1,y_1)$ punya rumus $x_1x+y_1y=r^2$.',
    'Di sini $x_1=' + x1 + '$ dan $y_1=' + y1 + '$.',
    'Cek titiknya ada di lingkaran: $' + kr(x1) + '^2+' + kr(y1) + '^2=' + x1 * x1 + '+' + y1 * y1 + '=' + R2 + '$.',
    'Jadi ruas kanannya $k=r^2=' + R2 + '$.']; })(), hints: ['Singgung ⟂ jari-jari.', 'Titik ada pada lingkaran.'], plot: Fig.plane({ xmin: -trip[2] - 2, xmax: trip[2] + 2, ymin: -trip[2] - 2, ymax: trip[2] + 2, free: true, items: [{ t: 'pt', x: 0, y: 0 }, { t: 'pt', x: x1, y: y1, c: 'dot2' }, { t: 'seg', x1: 0, y1: 0, x2: x1, y2: y1 }] }), check: () => x1 * x1 + y1 * y1 });
    },
    elips(r, lv) {
      const a = r.pick([5, 4, 13, 10]), b = r.pick([3, 4, 5, 12]); if (b >= a) return LK.elips(r, lv); const c = Math.sqrt(a * a - b * b); if (!Number.isInteger(c)) return LK.elips(r, lv);
      const kind = r.pick(['fokus', 'panjang']);
      return SD.num(r, { stem: 'Elips $\\frac{x^2}{' + a * a + '}+\\frac{y^2}{' + b * b + '}=1$ memiliki fokus $(\\pm c,0)$. Nilai ' + (kind === 'fokus' ? '$c$' : 'panjang sumbu mayor $2a$') + ' adalah ….', ans: kind === 'fokus' ? c : 2 * a, wrong: uq(kind === 'fokus' ? [[Math.sqrt(a * a + b * b) % 1 === 0 ? Math.sqrt(a * a + b * b) : a + b, 'Untuk elips $c^2=a^2-b^2$ (dikurangi), bukan dijumlah (itu hiperbola).'], [a * a - b * b, 'Itu $c^2$; akarkan.'], [a - b, 'Bukan selisih langsung; $c=\\sqrt{a^2-b^2}$.'], [b, 'Itu setengah sumbu minor.']] : [[a, 'Itu setengah sumbu mayor $a$; panjangnya $2a$.'], [a * a, 'Penyebut 25 dst. adalah $a^2$; ambil akar lalu kali 2.'], [2 * b, 'Itu sumbu minor.'], [2 * c, 'Itu jarak antar fokus.']], kind === 'fokus' ? c : 2 * a), okWhy: 'Benar. $a=' + a + '$, $b=' + b + '$, $c=\\sqrt{' + a * a + '-' + b * b + '}=' + c + '$.', intuition: 'Elips $\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1$ ($a>b$): jumlah jarak ke dua fokus tetap $=2a$; fokus $(\\pm c,0)$ dengan $c^2=a^2-b^2$. Hiperbola memakai $c^2=a^2+b^2$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Pada elips ini $a^2=' + a * a + '$ (penyebut yang lebih besar) dan $b^2=' + b * b + '$.',
    ...(kind === 'fokus' ? ['Jarak fokus: $c^2=a^2-b^2$.', 'Hitung: $' + a * a + '-' + b * b + '=' + c * c + '$.', 'Akarkan: $c=\\sqrt{' + c * c + '}=' + c + '$.']
      : ['Akarkan $a^2$: $a=\\sqrt{' + a * a + '}=' + a + '$.', 'Sumbu mayor panjangnya $2a=2\\times' + a + '=' + 2 * a + '$.'])]; })(), hints: ['Tentukan $a^2$ dan $b^2$.', 'Elips: $c^2=a^2-b^2$.'], plot: Fig.plane({ xmin: -a - 1, xmax: a + 1, ymin: -a - 1, ymax: a + 1, free: true, items: [{ t: 'pt', x: a, y: 0 }, { t: 'pt', x: -a, y: 0 }, { t: 'pt', x: 0, y: b }, { t: 'pt', x: 0, y: -b }, { t: 'pt', x: c, y: 0, c: 'dot2' }, { t: 'pt', x: -c, y: 0, c: 'dot2' }] }), check: () => (kind === 'fokus' ? Math.sqrt(a * a - b * b) : 2 * a) });
    },
    jarak(r, lv) {
      const rr = r.pick([5, 10, 13]), tri = rr === 5 ? [3, 4] : rr === 10 ? [6, 8] : [5, 12], p = r.pick([[1, 1], [-1, 1], [-1, -1]]), x0 = tri[0] * p[0] * 2, y0 = tri[1] * p[1] * 2, d = Math.hypot(x0, y0) - rr, ans = Math.round(d * 1000) / 1000;
      return SD.num(r, { stem: 'Jarak terdekat titik $(' + x0 + ',' + y0 + ')$ ke lingkaran $x^2+y^2=' + rr * rr + '$ adalah ….', ans, wrong: uq([[Math.hypot(x0, y0), 'Itu jarak ke **pusat**; kurangi jari-jari.'], [Math.hypot(x0, y0) + rr, 'Itu jarak ke titik terjauh pada lingkaran.'], [Math.abs(x0 * x0 + y0 * y0 - rr * rr), 'Itu "kuasa titik", bukan jarak; jarak $=\\sqrt{x_0^2+y_0^2}-r$.'], [Math.abs(x0) + Math.abs(y0) - rr, 'Jarak memakai akar jumlah kuadrat (Pythagoras), bukan jumlah mutlak.']].map((q) => [Math.round(q[0] * 1000) / 1000, q[1]]), ans), okWhy: 'Benar. Jarak ke pusat $=\\sqrt{' + x0 * x0 + '+' + y0 * y0 + '}=' + Math.hypot(x0, y0) + '$; jarak ke lingkaran $=' + Math.hypot(x0, y0) + '-' + rr + '=' + ans + '$.', intuition: 'Titik di luar lingkaran: jarak terdekat ke lingkaran = jarak ke pusat − jari-jari (sepanjang garis lurus pusat–titik). Jarak terjauh = jarak ke pusat + jari-jari.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const D = Math.hypot(x0, y0);
  return ['Jarak terdekat ke lingkaran = jarak ke pusat dikurangi jari-jari.',
    'Pusatnya $(0,0)$ dan $r=' + rr + '$.',
    'Kuadratkan koordinat: $' + kr(x0) + '^2=' + x0 * x0 + '$ dan $' + kr(y0) + '^2=' + y0 * y0 + '$.',
    'Jumlahkan lalu akarkan: $\\sqrt{' + x0 * x0 + '+' + y0 * y0 + '}=\\sqrt{' + (x0 * x0 + y0 * y0) + '}=' + D + '$.',
    'Kurangi jari-jari: $' + D + '-' + rr + '=' + ans + '$.']; })(), hints: ['Lewat pusat.', 'Kurangi jari-jari.'], plot: tb(['Besaran', 'Nilai'], [['jarak ke pusat', Math.hypot(x0, y0)], ['jari-jari', rr]], 'Jarak'), check: () => Math.round((Math.sqrt(x0 * x0 + y0 * y0) - rr) * 1000) / 1000 });
    },
  };
  LK.kedudukan = function (r, lv) {
    const rr = r.pick([5, 10, 13]), tri = rr === 5 ? [3, 4] : rr === 10 ? [6, 8] : [5, 12], kind = r.pick(['dalam', 'pada', 'luar']), f = { dalam: 0.5, pada: 1, luar: 1.5 }[kind]; let x0, y0;
    if (kind === 'pada') { x0 = tri[0]; y0 = tri[1]; } else if (kind === 'dalam') { x0 = r.int(0, Math.max(1, Math.floor(rr / 2))); y0 = r.int(0, Math.max(1, Math.floor(rr / 2))); } else { x0 = tri[0] + r.int(1, 4); y0 = tri[1] + r.int(1, 4); }
    const val = x0 * x0 + y0 * y0 - rr * rr, truth = val < 0 ? 'dalam' : val === 0 ? 'pada' : 'luar', nm = { dalam: 'di dalam lingkaran', pada: 'pada lingkaran', luar: 'di luar lingkaran' };
    return SD.mc(r, { stem: 'Titik $(' + x0 + ',\\ ' + y0 + ')$ terhadap lingkaran $x^2+y^2=' + rr * rr + '$ berada ….', ok: { text: nm[truth], why: 'Benar. $x_0^2+y_0^2-r^2=' + x0 * x0 + '+' + y0 * y0 + '-' + rr * rr + '=' + val + '$ ' + (val < 0 ? '(negatif → di dalam)' : val === 0 ? '(nol → pada lingkaran)' : '(positif → di luar)') + '.' }, bad: ['dalam', 'pada', 'luar'].filter((k) => k !== truth).map((k) => ({ text: nm[k], why: 'Bukan; nilai $x_0^2+y_0^2-r^2=' + val + '$ ' + (val < 0 ? 'negatif' : val === 0 ? 'nol' : 'positif') + ', menandakan titik ' + nm[truth] + '.' })).concat([{ text: 'tepat di pusat lingkaran', why: 'Pusat adalah $(0,0)$; titik ini bukan pusat.' }]), accept: null, intuition: 'Kedudukan titik: bandingkan **jarak ke pusat** dengan jari-jari. Setara dengan tanda $x_0^2+y_0^2-r^2$: negatif → di dalam; nol → pada; positif → di luar.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Bandingkan jarak titik ke pusat dengan jari-jari. Supaya tanpa akar, bandingkan kuadratnya.',
    'Kuadratkan koordinat: $' + x0 + '^2=' + x0 * x0 + '$ dan $' + y0 + '^2=' + y0 * y0 + '$.',
    'Jumlahkan: $' + x0 * x0 + '+' + y0 * y0 + '=' + (x0 * x0 + y0 * y0) + '$.',
    'Jari-jari kuadratnya $r^2=' + rr * rr + '$.',
    (x0 * x0 + y0 * y0) + (val < 0 ? ' lebih kecil dari ' : val === 0 ? ' sama dengan ' : ' lebih besar dari ') + rr * rr + ', jadi titiknya **' + nm[truth] + '**.']; })(), hints: ['Bandingkan jarak dan jari-jari.', 'Tanda $x^2+y^2-r^2$.'], plot: tb(['Besaran', 'Nilai'], [['x²+y²', x0 * x0 + y0 * y0], ['r²', rr * rr]], 'Kedudukan'), check: () => (Math.hypot(x0, y0) < rr ? 'dalam' : Math.hypot(x0, y0) === rr ? 'pada' : 'luar') === truth });
  };
  SD.topic({ id: 'sma11-lingkaran', cls: 11, title: 'Persamaan dan garis singgung lingkaran', blurb: 'Persamaan pusat (0,0) dan (a,b), bentuk umum, kedudukan titik, garis singgung', prereq: true,
    gen: (r, lv) => LK[r.pick(lv === 1 ? ['pusat', 'singgung', 'kedudukan'] : ['pusat', 'singgung', 'kedudukan', 'jarak'])](r, lv) });
  SD.materi('sma11-lingkaran', {
    intuisi: R`**Lingkaran** adalah himpunan titik yang berjarak sama ($r$) dari pusat $(a,b)$: Pythagoras memberi $(x-a)^2+(y-b)^2=r^2$. Bentuk umum $x^2+y^2+Ax+By+C=0$ diubah dengan **melengkapkan kuadrat** (pusat $(-\frac A2,-\frac B2)$). **Kedudukan titik**: bandingkan jaraknya ke pusat dengan $r$. **Garis singgung** menyentuh lingkaran di satu titik dan selalu **tegak lurus jari-jari** di titik itu — itulah kunci rumusnya.`,
    konteks: R`Dipakai pada GPS (perpotongan lingkaran), roda gigi, lintasan, dan grafika komputer. **Prasyarat kalkulus**: **garis singgung** sebagai turunan (turunan implisit $x^2+y^2=r^2$), **kurva level** dan koordinat polar, optimasi dengan kendala lingkaran (**Lagrange**), dan **luas lingkaran** lewat integral.`,
    rumus: [
      [R`x^2+y^2=r^2\quad\text{(pusat }O\text{)},\qquad (x-a)^2+(y-b)^2=r^2`, R`$r>0$.`],
      [R`x^2+y^2+Ax+By+C=0:\ \text{pusat}\left(-\tfrac A2,-\tfrac B2\right),\ r^2=\tfrac{A^2}4+\tfrac{B^2}4-C`, R`Syarat $r^2>0$ agar lingkaran nyata.`],
      [R`x_0^2+y_0^2-r^2\ \begin{cases}<0&\text{di dalam}\\=0&\text{pada}\\>0&\text{di luar}\end{cases}`, R`Kedudukan titik terhadap lingkaran berpusat $O$.`],
      [R`x_1x+y_1y=r^2`, R`Singgung lingkaran berpusat $(0,0)$ di titik $(x_1,y_1)$ **pada** lingkaran; pusat $(a,b)$: $(x_1-a)(x-a)+(y_1-b)(y-b)=r^2$.`],
      [R`d(\text{titik},\text{lingkaran})=\sqrt{x_0^2+y_0^2}-r`, R`Jarak terdekat titik di luar lingkaran.`],
    ],
    contoh: [
      { judul: 'Bentuk umum ke baku (pemanasan)', soal: R`Tentukan pusat dan jari-jari $x^2+y^2-6x+4y-12=0$, lalu periksa apakah $(3,3)$ pada lingkaran dan tentukan singgungnya.`,
        grafik: SD.fig(Fig.plane({ xmin: -4, xmax: 10, ymin: -9, ymax: 5, free: true, items: [{ t: 'pt', x: 3, y: -2, c: 'dot2', label: 'pusat (3,-2)' }, { t: 'pt', x: 8, y: -2 }, { t: 'seg', x1: 3, y1: -2, x2: 8, y2: -2 }] }), R`Pusat $(3,-2)$, $r=5$.`),
        langkah: [
          [R`(x-3)^2+(y+2)^2=12+9+4=25`, 'Lengkapkan kuadrat: tambah $9$ dan $4$ pada kedua ruas.'],
          [R`\text{pusat }(3,-2),\ r=5`, 'Baca langsung dari bentuk baku.'],
          [R`(3,2)\ \text{di lingkaran?}\ 0^2+4^2=16\ne25`, 'Titik $(3,2)$ **tidak** pada lingkaran: rumus singgung titik tidak langsung berlaku.'],
          [R`(3,3)\ \to\ 0+25=25\ \checkmark`, 'Titik $(3,3)$ pada lingkaran; singgungnya mendatar $y=3$ (tegak lurus jari-jari vertikal).'],
        ], hasil: R`Pusat $(3,-2)$, $r=5$; singgung di $(3,3)$: $y=3$.`, cek: () => 9 + 4 + (-12) * -1 === 25 && 0 + 25 === 25 },
      { judul: 'Kedudukan dan jarak titik (jebakan ujian)', soal: R`Titik $(6,8)$ terhadap $x^2+y^2=25$: di mana kedudukannya, dan berapa jarak terdekat ke lingkaran? Singgung di $(3,4)$?`,
        grafik: SD.fig(Fig.plane({ xmin: -7, xmax: 9, ymin: -7, ymax: 10, free: true, items: [{ t: 'pt', x: 0, y: 0 }, { t: 'pt', x: 3, y: 4, c: 'dot2', label: '(3,4)' }, { t: 'pt', x: 6, y: 8, label: '(6,8)' }, { t: 'seg', x1: 0, y1: 0, x2: 6, y2: 8 }] }), R`Titik $(6,8)$ jauh di luar lingkaran berjari-jari 5.`),
        langkah: [
          [R`6^2+8^2-25=75>0`, 'Positif → titik **di luar** lingkaran.'],
          [R`\sqrt{6^2+8^2}=10`, 'Jarak ke pusat.'],
          [R`10-5=5`, 'Jarak terdekat ke lingkaran = jarak ke pusat dikurangi jari-jari.'],
          [R`3x+4y=25`, 'Singgung di $(3,4)$ memakai $x_1x+y_1y=r^2$. Cek: titik $(3,4)$: $9+16=25$ ✓.'],
        ], hasil: R`Di luar; jarak terdekat $5$; singgung $3x+4y=25$.`, cek: () => 36 + 64 - 25 === 75 && Math.hypot(6, 8) - 5 === 5 && 9 + 16 === 25 },
    ],
    jebakan: [
      [R`Pusat dari $x^2+y^2-6x+\cdots$ adalah $(-6,\cdot)$.`, R`Pusat $(-\frac A2,\cdot)=(3,\cdot)$: setengah dan balik tanda.`],
      [R`$r^2=a^2+b^2+C$.`, R`$r^2=a^2+b^2-C$ (konstanta dikurangkan).`],
      [R`Rumus $x_1x+y_1y=r^2$ untuk titik sembarang.`, R`Hanya jika titik **pada** lingkaran; di luar lingkaran itu garis kutub.`],
      [R`Titik dengan $x_0^2+y_0^2=r^2$ berada di dalam.`, R`Sama dengan $r^2$ berarti **pada** lingkaran.`],
    ],
    pra: ['smp8-pythagoras', 'smp9-kuadrat', 'sma10-vektor'], lanjut: ['sma11-kerucut', 'mul-lagrange', 'tur-implisit'],
  });

  // ======================================================= sma11-kerucut (irisan kerucut)
  const KR = {
    elips: LK.elips,
    parabola(r, lv) {
      const p = r.int(1, 6), orient = r.pick(['x', 'y']), ask = r.pick(['fokus', 'latus']), eqn = orient === 'x' ? 'y^2=' + 4 * p + 'x' : 'x^2=' + 4 * p + 'y';
      if (ask === 'fokus') return SD.num(r, { stem: 'Parabola $' + eqn + '$ berbentuk $' + (orient === 'x' ? 'y^2=4px' : 'x^2=4py') + '$. Nilai $p$ (jarak puncak ke fokus) adalah ….', ans: p, wrong: [[4 * p, 'Itu koefisien $4p$; bagi 4 untuk mendapat $p$.'], [2 * p, 'Koefisien adalah $4p$, bukan $2p$.'], [p * p, 'Itu $p^2$, bukan $p$.'], [p + 1, 'Hitungan meleset; $4p=' + 4 * p + '$.']], okWhy: 'Benar. $4p=' + 4 * p + '\\Rightarrow p=' + p + '$; fokus di $' + (orient === 'x' ? '(' + p + ',0)' : '(0,' + p + ')') + '$, direktriks $' + (orient === 'x' ? 'x=-' + p : 'y=-' + p) + '$.', intuition: '**Parabola** = titik yang berjarak sama ke **fokus** dan ke **garis arah (direktriks)**. Untuk puncak $(0,0)$: $y^2=4px$ (membuka ke kanan, fokus $(p,0)$, direktriks $x=-p$).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const v = orient === 'x' ? 'x' : 'y';
  return ['Bentuk baku parabola ini: $' + (orient === 'x' ? 'y^2=4px' : 'x^2=4py') + '$.',
    'Bandingkan dengan soal $' + eqn + '$: angka di depan $' + v + '$ harus sama.',
    'Jadi $4p=' + 4 * p + '$.',
    'Bagi 4: $p=\\frac{' + 4 * p + '}{4}=' + p + '$.']; })(), hints: ['Koefisien $=4p$.', 'Bagi 4.'], plot: tb(['Unsur', 'Nilai'], [['p', p], ['fokus', orient === 'x' ? '(' + p + ',0)' : '(0,' + p + ')'], ['direktriks', orient === 'x' ? 'x = −' + p : 'y = −' + p]], 'Parabola'), check: () => (4 * p) / 4 });
      return SD.num(r, { stem: 'Panjang latus rectum (tali busur lewat fokus yang tegak lurus sumbu) parabola $' + eqn + '$ adalah $4p$. Nilainya adalah ….', ans: 4 * p, wrong: [[p, 'Itu jarak fokus ke puncak, bukan panjang latus rectum.'], [2 * p, 'Itu setengah latus rectum; panjang penuh $4p$.'], [8 * p, 'Terlalu besar; panjangnya $4p$.'], [p * p, 'Bukan $p^2$.']], okWhy: 'Benar. $4p=' + 4 * p + '$ (koefisien persamaan itu sendiri).', intuition: 'Di fokus $(p,0)$ pada $y^2=4px$: $y^2=4p\\cdot p=4p^2$, $y=\\pm2p$. Panjang tali busur $=2p-(-2p)=4p$, sama dengan koefisien.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const v = orient === 'x' ? 'x' : 'y', o = orient === 'x' ? 'y' : 'x';
  return ['Dari $' + eqn + '$ didapat $4p=' + 4 * p + '$, jadi $p=' + p + '$.',
    'Fokusnya berada di $' + v + '=' + p + '$.',
    'Masukkan $' + v + '=' + p + '$ ke persamaan: $' + o + '^2=' + 4 * p + '\\times' + p + '=' + 4 * p * p + '$.',
    'Akarkan: $' + o + '=\\pm' + 2 * p + '$, yaitu dua ujung tali busurnya.',
    'Panjangnya dari $-' + 2 * p + '$ sampai $' + 2 * p + '$: $' + 2 * p + '+' + 2 * p + '=' + 4 * p + '$.']; })(), hints: ['Substitusi $x=p$.', 'Jarak dua titik.'], plot: tb(['Besaran', 'Nilai'], [['p', p], ['4p', 4 * p]], 'Latus rectum'), check: () => 2 * (2 * p) });
    },
    hiperbola(r, lv) {
      const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [12, 5, 13]]), ask = r.pick(['fokus', 'asimtot']);
      if (ask === 'fokus') return SD.num(r, { stem: 'Hiperbola $\\frac{x^2}{' + a * a + '}-\\frac{y^2}{' + b * b + '}=1$ memiliki fokus $(\\pm c,0)$. Nilai $c$ adalah ….', ans: c, wrong: [[Math.sqrt(Math.abs(a * a - b * b)) % 1 === 0 ? Math.sqrt(Math.abs(a * a - b * b)) : a - b, 'Untuk hiperbola $c^2=a^2+b^2$ (dijumlah), bukan dikurangi (itu elips).'], [a * a + b * b, 'Itu $c^2$; akarkan.'], [a + b, 'Bukan penjumlahan langsung; $c=\\sqrt{a^2+b^2}$.'], [a, 'Itu setengah sumbu real.']].filter((w) => w[0] !== c && w[0] > 0), okWhy: 'Benar. $c^2=' + a * a + '+' + b * b + '=' + c * c + '$ → $c=' + c + '$.', intuition: '**Hiperbola**: **selisih** jarak ke dua fokus tetap $=2a$. Fokus $(\\pm c,0)$ dengan $c^2=a^2+b^2$ (selalu $c>a$), sedangkan elips memakai $c^2=a^2-b^2$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Pada hiperbola ini $a^2=' + a * a + '$ dan $b^2=' + b * b + '$.',
    'Untuk hiperbola, $c^2$ didapat dengan **menjumlahkan**: $c^2=a^2+b^2$.',
    'Jumlahkan: $' + a * a + '+' + b * b + '=' + c * c + '$.',
    'Akarkan: $c=\\sqrt{' + c * c + '}=' + c + '$.']; })(), hints: ['Hiperbola: dijumlah.', 'Akarkan.'], plot: tb(['Besaran', 'Nilai'], [['a', a], ['b', b], ['c', c]], 'Hiperbola'), check: () => Math.sqrt(a * a + b * b) });
      return SM.mcx(r, { stem: 'Persamaan asimtot hiperbola $\\frac{x^2}{' + a * a + '}-\\frac{y^2}{' + b * b + '}=1$ adalah ….', ok: ['y=\\pm\\frac{' + b + '}{' + a + '}x', 'Benar. Asimtot $y=\\pm\\frac bax$ (dari $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=0$).'], bad: [['y=\\pm\\frac{' + a + '}{' + b + '}x', 'Terbalik: kemiringan adalah $\\frac ba$ untuk hiperbola membuka ke kanan-kiri.'], ['y=\\pm' + b + 'x', 'Kemiringan $\\frac ba$, bukan $b$ saja.'], ['y=\\pm\\frac{' + c + '}{' + a + '}x', 'Itu memakai $c$ bukan $b$.'], ['y=\\pm\\frac{' + b * b + '}{' + a * a + '}x', 'Kemiringan memakai $b$ dan $a$, bukan kuadratnya.']].filter((x) => x[0] !== 'y=\\pm\\frac{' + b + '}{' + a + '}x'), intuition: 'Jauh dari pusat, hiperbola mendekati dua garis lurus: **asimtot**. Dapatkan dari mengganti $1$ dengan $0$: $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=0\\Rightarrow y=\\pm\\frac bax$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Asimtot adalah garis yang makin didekati hiperbola saat menjauh dari pusat.',
    'Cara mencarinya: ganti angka 1 di ruas kanan dengan 0: $\\frac{x^2}{' + a * a + '}-\\frac{y^2}{' + b * b + '}=0$.',
    'Pindahkan suku $y$: $\\frac{y^2}{' + b * b + '}=\\frac{x^2}{' + a * a + '}$.',
    'Kalikan dengan ' + b * b + ': $y^2=\\frac{' + b * b + '}{' + a * a + '}x^2$.',
    'Akarkan kedua ruas, ingat ada plus dan minus: $y=\\pm\\frac{' + b + '}{' + a + '}x$.']; })(), hints: ['Ganti 1 dengan 0.', 'Akar kedua ruas.'], plot: tb(['Besaran', 'Nilai'], [['a', a], ['b', b], ['kemiringan', b + '/' + a]], 'Asimtot'), check: () => true });
    },
  };
  SD.topic({ id: 'sma11-kerucut', cls: 11, title: 'Irisan kerucut: parabola, elips, dan hiperbola', blurb: 'Unsur-unsur, fokus, direktriks, asimtot, dan grafik masing-masing kurva',
    gen: (r, lv) => KR[r.pick(lv === 1 ? ['parabola', 'elips', 'hiperbola'] : ['parabola', 'elips', 'hiperbola', 'hiperbola'])](r, lv) });
  SD.materi('sma11-kerucut', {
    intuisi: R`Iris sebuah kerucut dengan bidang pada sudut berbeda dan muncul empat kurva: **lingkaran**, **elips**, **parabola**, **hiperbola**. Masing-masing punya definisi jarak: **elips** — jumlah jarak ke dua fokus tetap ($2a$); **hiperbola** — selisih jarak ke dua fokus tetap ($2a$); **parabola** — jarak ke fokus sama dengan jarak ke garis arah (direktriks). Parameter kunci: $c^2=a^2-b^2$ (elips) dan $c^2=a^2+b^2$ (hiperbola).`,
    konteks: R`Dipakai pada orbit planet (elips, Hukum Kepler), antena parabola dan lampu sorot (fokus memantulkan sinar), navigasi LORAN (hiperbola), dan lengkung jembatan. **Prasyarat kalkulus**: **luas elips** $\pi ab$ dan volume putaran parabola lewat integral, **panjang busur**, dan **koordinat polar** untuk orbit.`,
    rumus: [
      [R`y^2=4px:\ F(p,0),\ \text{direktriks }x=-p;\qquad x^2=4py:\ F(0,p)`, R`Puncak $(0,0)$; latus rectum $=4p$.`],
      [R`\frac{x^2}{a^2}+\frac{y^2}{b^2}=1,\quad c^2=a^2-b^2,\quad e=\frac ca<1`, R`Elips ($a>b$): fokus $(\pm c,0)$, sumbu mayor $2a$, minor $2b$.`],
      [R`\frac{x^2}{a^2}-\frac{y^2}{b^2}=1,\quad c^2=a^2+b^2,\quad e=\frac ca>1`, R`Hiperbola membuka ke kiri-kanan: fokus $(\pm c,0)$, puncak $(\pm a,0)$.`],
      [R`y=\pm\frac bax`, R`Asimtot hiperbola $\frac{x^2}{a^2}-\frac{y^2}{b^2}=1$.`],
    ],
    contoh: [
      { judul: 'Elips dan fokus (pemanasan)', soal: R`Elips $\frac{x^2}{25}+\frac{y^2}9=1$: tentukan fokus dan panjang sumbu mayor.`,
        grafik: SD.fig(Fig.plane({ xmin: -6, xmax: 6, ymin: -5, ymax: 5, free: true, items: [{ t: 'pt', x: 5, y: 0 }, { t: 'pt', x: -5, y: 0 }, { t: 'pt', x: 0, y: 3 }, { t: 'pt', x: 0, y: -3 }, { t: 'pt', x: 4, y: 0, c: 'dot2', label: 'F' }, { t: 'pt', x: -4, y: 0, c: 'dot2' }] }), R`Fokus $(\pm4,0)$.`),
        langkah: [[R`a^2=25,\ b^2=9`, 'Penyebut terbesar adalah $a^2$ (sumbu mayor di sumbu-$x$).'], [R`c^2=25-9=16,\ c=4`, 'Elips: **kurangi**.'], [R`F=(\pm4,0),\quad 2a=10`, 'Fokus dan panjang sumbu mayor.']], hasil: R`Fokus $(\pm4,0)$; sumbu mayor $10$.`, cek: () => Math.sqrt(25 - 9) === 4 && 2 * Math.sqrt(25) === 10 },
      { judul: 'Parabola dan hiperbola (jebakan ujian)', soal: R`Parabola $y^2=12x$ dan hiperbola $\frac{x^2}{9}-\frac{y^2}{16}=1$: tentukan fokus dan asimtot.`,
        grafik: SD.fig(tb(['Kurva', 'Unsur', 'Nilai'], [['parabola', 'p, fokus', '3, (3,0)'], ['hiperbola', 'c, fokus', '5, (±5,0)'], ['hiperbola', 'asimtot', 'y = ±4x/3']], 'Hasil'), R`Kedua kurva memiliki fokus di sumbu-$x$.`),
        langkah: [[R`4p=12\Rightarrow p=3`, 'Parabola: $F(3,0)$, direktriks $x=-3$.'], [R`c^2=9+16=25,\ c=5`, 'Hiperbola: **jumlahkan**.'], [R`F=(\pm5,0)`, 'Fokus hiperbola.'], [R`y=\pm\frac43x`, 'Asimtot dari $\\frac{x^2}9-\\frac{y^2}{16}=0$. Cek: kemiringan $\\frac ba=\\frac43$ ✓.']], hasil: R`Parabola $F(3,0)$; hiperbola $F(\pm5,0)$, asimtot $y=\pm\frac43x$.`, cek: () => 12 / 4 === 3 && Math.sqrt(9 + 16) === 5 && 4 / 3 === 16 ** 0.5 / 9 ** 0.5 },
    ],
    jebakan: [
      [R`Elips memakai $c^2=a^2+b^2$.`, R`Elips $a^2-b^2$; hiperbola $a^2+b^2$.`],
      [R`Panjang sumbu mayor elips adalah $a$.`, R`Panjang penuh $2a$ ($a$ hanya setengahnya).`],
      [R`Asimtot hiperbola $y=\pm\frac abx$.`, R`Untuk $\frac{x^2}{a^2}-\frac{y^2}{b^2}=1$ kemiringan $\frac ba$.`],
      [R`Koefisien $12$ pada $y^2=12x$ adalah $p$.`, R`Koefisien adalah $4p$; $p=3$.`],
    ],
    pra: ['sma11-lingkaran', 'smp9-fungsikuadrat', 'sma10-fungsi'], lanjut: ['apl-luas', 'mul-lagrange', 'sma11-kalkulus'],
  });

  // ======================================================= sma11-kalkulus
  const KL = {
    limit(r, lv) {
      const a = r.nz(-4, 5), b = r.nz(-4, 5); if (a === b) return KL.limit(r, lv); const k = r.int(1, 4), ans = (a * a - b * b === 0) ? NaN : 0; // x^2 - (a+b)x + ab / (x - a) -> a - b
      const val = a - b;
      return SD.num(r, { stem: '$\\displaystyle\\lim_{x\\to' + a + '}\\frac{x^2-' + (a + b < 0 ? '(' + (a + b) + ')' : a + b) + 'x+' + (a * b < 0 ? '(' + a * b + ')' : a * b) + '}{x-' + (a < 0 ? '(' + a + ')' : a) + '}=$ ….', ans: val, allowNeg: true, wrong: uq([[0, 'Substitusi langsung memberi $\\frac00$ (bentuk tak tentu), bukan 0. Faktorkan dulu.'], [-val, 'Tanda terbalik: setelah $(x-a)$ dicoret tersisa $(x-b)$.'], [a, 'Itu nilai $x$ yang didekati; sisa faktor $(x-b)$ di $x=a$.'], [a + b, 'Setelah pencoretan, substitusi $x=a$ ke $(x-b)$.'], [a * b, 'Itu konstanta pembilang, bukan hasil limit.']], val), okWhy: 'Benar. Pembilang $=(x-' + a + ')(x-' + b + ')$; dicoret $(x-' + a + ')$, sisa $(x-' + b + ')\\to' + a + '-' + b + '=' + val + '$.', intuition: '**Limit** adalah nilai yang *didekati* $f(x)$ saat $x\\to a$, bukan nilai di $a$. Bila substitusi memberi $\\frac00$, faktorkan agar $(x-a)$ bisa dicoret (boleh, karena $x\\ne a$ selama mendekati), baru substitusi.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Coba ganti $x$ dengan $' + a + '$ dulu: atas dan bawah sama-sama 0, jadi belum ketahuan hasilnya.',
    'Faktorkan pembilang: cari dua angka yang hasil kalinya $' + a * b + '$ dan jumlahnya $' + (a + b) + '$, yaitu $' + a + '$ dan $' + b + '$.',
    'Jadi pembilangnya $(x-' + kr(a) + ')(x-' + kr(b) + ')$.',
    'Coret $(x-' + kr(a) + ')$ di atas dan bawah (boleh, karena $x$ hanya mendekati ' + a + '). Sisanya $x-' + kr(b) + '$.',
    'Sekarang masukkan $x=' + a + '$: $' + a + '-' + kr(b) + '=' + val + '$.']; })(), hints: ['Bentuk $0/0$ → faktorkan.', 'Coret faktor sama.'], plot: tb(['x', 'f(x)'], [a - 0.1, a - 0.01, a + 0.01, a + 0.1].map((x) => [Math.round(x * 100) / 100, Math.round(((x - b)) * 100) / 100]), 'Mendekati ' + val), check: () => { const x = a + 1e-6; return Math.round((x * x - (a + b) * x + a * b) / (x - a)); } });
    },
    turunan(r, lv) {
      const c = [r.nz(-3, 4), r.int(-4, 5), r.int(-5, 6), r.int(-5, 6)], x0 = r.int(-2, 3), d = [3 * c[0], 2 * c[1], c[2]], ans = d[0] * x0 * x0 + d[1] * x0 + d[2];
      return SD.num(r, { stem: 'Gradien garis singgung kurva $f(x)=' + P(c) + '$ di titik $x=' + x0 + '$ adalah ….', ans, allowNeg: true, wrong: uq([[ev(c, x0), 'Itu nilai fungsi $f(' + x0 + ')$, bukan gradien $f\'(' + x0 + ')$.'], [c[0] * x0 ** 3 * 3 + 2 * c[1] * x0 * x0 + c[2] * x0, 'Pangkat setelah diturunkan berkurang 1.'], [d[0] * x0 * x0 + d[1] * x0, 'Turunan suku $c_2x$ adalah $c_2$ (konstanta tidak hilang).'], [d[0] * x0 * x0 + d[1] * x0 + d[2] + c[3], 'Turunan konstanta adalah 0.'], [-ans, 'Tanda terbalik.']], ans), okWhy: 'Benar. $f\'(x)=' + P(d) + '$; $f\'(' + x0 + ')=' + ans + '$.', intuition: '**Turunan** adalah gradien garis singgung: $f\'(x)=\\lim_{h\\to0}\\frac{f(x+h)-f(x)}h$. Aturan pangkat: $\\frac d{dx}x^n=nx^{n-1}$; konstanta → 0. Gradien di $x_0$ adalah $f\'(x_0)$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const t = [d[0] * x0 * x0, d[1] * x0, d[2]];
  return ['Gradien garis singgung = nilai turunan $f\'(x)$ di titik itu.',
    'Aturan turunan: pangkat turun jadi pengali, lalu pangkatnya dikurangi 1. Angka tanpa $x$ hilang.',
    'Suku $x^3$: $3\\times' + kr(c[0]) + '=' + d[0] + '$, menjadi $' + d[0] + 'x^2$. Suku $x^2$: $2\\times' + kr(c[1]) + '=' + d[1] + '$, menjadi $' + d[1] + 'x$. Suku $x$: menjadi $' + d[2] + '$.',
    'Jadi $f\'(x)=' + P(d) + '$.',
    'Ganti $x$ dengan $' + x0 + '$. Suku pertama: $' + d[0] + '\\times' + kr(x0) + '^2=' + t[0] + '$.',
    'Suku kedua: $' + kr(d[1]) + '\\times' + kr(x0) + '=' + t[1] + '$.',
    'Jumlahkan: $' + t[0] + '+' + kr(t[1]) + '+' + kr(t[2]) + '=' + ans + '$.']; })(), hints: ['Aturan pangkat.', 'Substitusi $x_0$.'], plot: tb(['x', 'f(x)', "f'(x)"], [[x0, ev(c, x0), ans]], 'Di titik'), check: () => { const h = 1e-5; return Math.round((ev(c, x0 + h) - ev(c, x0 - h)) / (2 * h)); } });
    },
    ekstrem(r, lv) {
      const a = r.int(1, 4), m = r.int(-5, 6), n0 = r.int(-6, 8), c = [a, -2 * a * m, n0]; const ymin = ev(c, m), kind = r.pick(['x', 'nilai']);
      return SD.num(r, { stem: 'Fungsi $f(x)=' + P(c) + '$ mencapai nilai minimum. ' + (kind === 'x' ? 'Minimum dicapai di $x=$ ….' : 'Nilai minimum fungsi itu adalah ….'), ans: kind === 'x' ? m : ymin, allowNeg: true, wrong: kind === 'x' ? uq([[-m, 'Tanda: $f\'(x)=2ax+b=0\\Rightarrow x=-\\frac b{2a}$.'], [ymin, 'Itu nilai minimum, bukan letaknya.'], [m * 2, 'Tidak dikali 2; selesaikan $f\'(x)=0$.'], [n0, 'Itu konstanta $f(0)$.']], m) : uq([[m, 'Itu letak minimum ($x$), bukan nilainya.'], [n0, 'Itu $f(0)$, bukan nilai minimum.'], [ev(c, -m), 'Substitusikan $x$ minimum, bukan lawannya.'], [-ymin, 'Tanda terbalik.']], ymin), okWhy: 'Benar. $f\'(x)=' + 2 * a + 'x' + (-2 * a * m < 0 ? '' : '+') + -2 * a * m + '=0\\Rightarrow x=' + m + '$; $f(' + m + ')=' + ymin + '$ ($a>0$ → minimum).', intuition: 'Ekstrem terjadi di **titik stasioner** $f\'(x)=0$ (garis singgung mendatar). Uji turunan kedua: $f\'\'>0$ → minimum, $f\'\'<0$ → maksimum. Itulah dasar **optimasi**.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Di titik paling rendah, kurva datar, artinya turunannya nol: $f\'(x)=0$.',
    'Turunannya: $f\'(x)=' + P([2 * a, c[1]]) + '$.',
    'Samakan dengan nol lalu pindahkan angkanya: $' + 2 * a + 'x=' + (-c[1]) + '$.',
    'Bagi ' + 2 * a + ': $x=\\frac{' + (-c[1]) + '}{' + 2 * a + '}=' + m + '$.',
    'Koefisien $x^2$ positif, jadi grafiknya terbuka ke atas dan titik ini memang minimum.',
    ...(kind === 'x' ? [] : ['Nilai minimumnya adalah $f(' + m + ')$.',
      'Hitung tiap suku: $' + a + '\\times' + kr(m) + '^2=' + a * m * m + '$ dan $' + kr(c[1]) + '\\times' + kr(m) + '=' + c[1] * m + '$.',
      'Jumlahkan: $' + a * m * m + '+' + kr(c[1] * m) + '+' + kr(n0) + '=' + ymin + '$.'])]; })(), hints: ['Turunan = 0.', 'Uji $f\'\'$.'], plot: Fig.plane({ xmin: m - 4, xmax: m + 4, ymin: Math.floor(ymin) - 2, ymax: Math.floor(ymin) + 20, free: true, items: [{ t: 'fn', f: (x) => ev(c, x), c: 'ln1' }, { t: 'pt', x: m, y: ymin, c: 'dot2' }] }), check: () => { let best = Infinity, bx = 0; for (let x = m - 5; x <= m + 5; x += 0.5) { const y = ev(c, x); if (y < best) { best = y; bx = x; } } return kind === 'x' ? bx : best; } });
    },
    integral(r, lv) {
      const c = [r.nz(-3, 4), r.int(-4, 5), r.int(-5, 6)], x1 = r.int(1, 3), x0 = r.int(-2, 0), F = (x) => (c[0] * x ** 3) / 3 + (c[1] * x ** 2) / 2 + c[2] * x, f3 = [c[0] * 3, c[1] * 2, c[2] * 1]; // use integral of c0 x^2 + c1 x + c2
      const g = [c[0], c[1], c[2]], ans = F(x1) - F(x0), sim = Math.round(ans * 1000) / 1000;
      if (Math.abs(ans * 6 - Math.round(ans * 6)) > 1e-9) return KL.integral(r, lv);
      return SD.num(r, { stem: '$\\displaystyle\\int_{' + x0 + '}^{' + x1 + '}(' + P(g) + ')\\,dx=$ ….', ans: sim, tex: ftn, allowNeg: true, wrong: uq([[F(x1), 'Teorema dasar: $F(b)-F(a)$; batas bawah ikut dihitung.'], [F(x0) - F(x1), 'Urutan terbalik: $F(\\text{atas})-F(\\text{bawah})$.'], [(c[0] * x1 ** 3 + c[1] * x1 ** 2 + c[2] * x1) - (c[0] * x0 ** 3 + c[1] * x0 ** 2 + c[2] * x0), 'Anti-turunan pangkat dibagi pangkat baru: $\\int x^n=\\frac{x^{n+1}}{n+1}$.'], [(g[0] * x1 ** 2 + g[1] * x1 + g[2]) - (g[0] * x0 ** 2 + g[1] * x0 + g[2]), 'Itu selisih $f(b)-f(a)$, bukan integral.']].map((q) => [Math.round(q[0] * 1000) / 1000, q[1]]), sim), okWhy: 'Benar. $F(x)=' + ftn(c[0] / 3) + 'x^3+' + ftn(c[1] / 2) + 'x^2+' + c[2] + 'x$; $F(' + x1 + ')-F(' + x0 + ')=' + ftn(sim) + '$.', intuition: '**Integral tentu** = luas bertanda di bawah kurva. **Teorema dasar kalkulus**: cari anti-turunan $F$ ($F\'=f$), lalu $\\int_a^bf=F(b)-F(a)$. Aturan: $\\int x^n dx=\\frac{x^{n+1}}{n+1}+C$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const tm = (x) => [g[0] * x ** 3 / 3, g[1] * x ** 2 / 2, g[2] * x];
  const hit = (x) => 'Ganti $x=' + x + '$: ' + ['$\\frac{' + kr(g[0]) + '\\times' + kr(x) + '^3}{3}=' + ftn(tm(x)[0]) + '$', '$\\frac{' + kr(g[1]) + '\\times' + kr(x) + '^2}{2}=' + ftn(tm(x)[1]) + '$', '$' + kr(g[2]) + '\\times' + kr(x) + '=' + tm(x)[2] + '$'].join(', ') + '. Jumlahnya $F(' + x + ')=' + ftn(F(x)) + '$.';
  return ['Integral adalah kebalikan turunan: pangkat **ditambah 1**, lalu **dibagi** pangkat baru itu.',
    'Hasilnya $F(x)$: suku $x^2$ menjadi $\\frac{' + g[0] + '}{3}x^3$, suku $x$ menjadi $\\frac{' + g[1] + '}{2}x^2$, angka menjadi $' + kr(g[2]) + 'x$.',
    'Lalu hitung $F(\\text{batas atas})-F(\\text{batas bawah})$.',
    hit(x1), hit(x0),
    'Kurangkan: $' + ftn(F(x1)) + '-(' + ftn(F(x0)) + ')=' + ftn(sim) + '$.']; })(), hints: ['Naikkan pangkat, bagi.', 'Atas dikurangi bawah.'], plot: tb(['x', 'F(x)'], [[x0, ftn(F(x0))], [x1, ftn(F(x1))]], 'Anti-turunan'), check: () => { let s = 0; const n = 20000, h = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * h; s += (c[0] * x * x + c[1] * x + c[2]) * h; } return Math.round(s * 1000) / 1000; } });
    },
  };
  SD.topic({ id: 'sma11-kalkulus', cls: 11, title: 'Pengantar kalkulus SMA', blurb: 'Limit aljabar, turunan dan aplikasi, integral tak tentu dan tentu dasar', prereq: true,
    gen: (r, lv) => KL[r.pick(lv === 1 ? ['limit', 'turunan', 'ekstrem'] : ['limit', 'turunan', 'ekstrem', 'integral'])](r, lv) });
  SD.materi('sma11-kalkulus', {
    intuisi: R`Kalkulus dibangun dari satu gagasan: **mendekati**. **Limit** menanyakan ke mana $f(x)$ menuju saat $x$ mendekati $a$ (tanpa harus sampai). **Turunan** adalah limit laju perubahan: gradien garis singgung $f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}h$. **Integral** adalah kebalikannya: luas di bawah kurva, dan lewat **teorema dasar kalkulus** dihitung dari anti-turunan: $\int_a^bf=F(b)-F(a)$.`,
    konteks: R`Dipakai pada kecepatan dan percepatan, optimasi biaya dan laba, laju pertumbuhan, dan luas atau volume. Bab ini adalah **pintu masuk langsung ke kuliah Kalkulus**: seluruh topik limit, turunan, aplikasi turunan, dan integral dalam aplikasi ini berpijak pada tiga gagasan ini.`,
    rumus: [
      [R`\lim_{x\to a}\frac{x^2-(a+b)x+ab}{x-a}=a-b`, R`Bentuk $\frac00$: faktorkan dan coret $(x-a)$.`],
      [R`\frac d{dx}x^n=nx^{n-1},\ \ (u\pm v)'=u'\pm v',\ \ (cu)'=cu'`, R`Aturan dasar; $(c)'=0$.`],
      [R`f'(x)=0\Rightarrow\text{titik stasioner};\ f''>0\ \text{minimum},\ f''<0\ \text{maksimum}`, R`Uji turunan kedua.`],
      [R`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\quad(n\ne-1)`, R`Integral tak tentu; $C$ konstanta.`],
      [R`\int_a^bf(x)\,dx=F(b)-F(a)`, R`$F'=f$, $f$ kontinu pada $[a,b]$.`],
    ],
    contoh: [
      { judul: 'Limit, turunan, integral (pemanasan)', soal: R`Hitung $\lim_{x\to2}\frac{x^2-4}{x-2}$, $f'(1)$ untuk $f=x^3-3x$, dan $\int_0^2(3x^2+1)dx$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 4, ymin: -1, ymax: 6, free: true, items: [{ t: 'fn', f: (x) => x + 2, c: 'ln1' }, { t: 'pt', x: 2, y: 4, c: 'dot2', label: 'lubang' }] }), R`$\frac{x^2-4}{x-2}=x+2$ untuk $x\ne2$: mendekati $4$.`),
        langkah: [
          [R`\frac{(x-2)(x+2)}{x-2}=x+2\to4`, 'Faktorkan dan coret.'],
          [R`f'(x)=3x^2-3\Rightarrow f'(1)=0`, 'Aturan pangkat; gradien nol → titik stasioner.'],
          [R`F(x)=x^3+x`, 'Anti-turunan $3x^2+1$.'],
          [R`F(2)-F(0)=10-0=10`, 'Teorema dasar kalkulus.'],
        ], hasil: R`Limit $4$; $f'(1)=0$; integral $10$.`, cek: () => { const h = 1e-6; const x = 2 + h; return Math.abs((x * x - 4) / (x - 2) - 4) < 1e-4 && 3 - 3 === 0 && 8 + 2 === 10; } },
      { judul: 'Optimasi dan luas (jebakan ujian)', soal: R`Cari minimum $f(x)=x^2-6x+10$, dan hitung $\int_1^3(x^2-4x+3)dx$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 7, ymin: -1, ymax: 12, free: true, items: [{ t: 'fn', f: (x) => x * x - 6 * x + 10, c: 'ln1' }, { t: 'pt', x: 3, y: 1, c: 'dot2', label: '(3,1)' }] }), R`Titik terendah $(3,1)$.`),
        langkah: [
          [R`f'(x)=2x-6=0\Rightarrow x=3`, 'Titik stasioner.'],
          [R`f''(x)=2>0\Rightarrow f(3)=1\ \text{minimum}`, 'Uji turunan kedua.'],
          [R`F(x)=\tfrac{x^3}3-2x^2+3x`, 'Anti-turunan suku demi suku.'],
          [R`F(3)-F(1)=0-\tfrac43=-\tfrac43`, 'Hasil **negatif** karena kurva di bawah sumbu $x$ pada $[1,3]$ (luas bertanda; luasnya $\\frac43$).'],
        ], hasil: R`Minimum $1$ di $x=3$; integral $-\frac43$ (luas $\frac43$).`, cek: () => { const F = (x) => x ** 3 / 3 - 2 * x * x + 3 * x; return 9 - 18 + 10 === 1 && Math.abs(F(3) - F(1) + 4 / 3) < 1e-12; } },
    ],
    jebakan: [
      [R`$\lim_{x\to a}f(x)=f(a)$ selalu.`, R`Hanya jika kontinu; limit boleh ada walau $f(a)$ tak terdefinisi.`],
      [R`Turunan konstanta adalah konstanta itu.`, R`Turunan konstanta $=0$.`],
      [R`$f'(x_0)=0$ pasti maksimum atau minimum.`, R`Bisa titik belok ($x^3$ di 0); uji turunan kedua/tanda.`],
      [R`Integral tentu selalu positif.`, R`Luas bertanda: di bawah sumbu $x$ bernilai negatif.`],
      [R`Lupa $+C$ pada integral tak tentu.`, R`Anti-turunan tak tunggal: tambahkan $C$.`],
    ],
    pra: ['sma10-fungsi', 'sma11-polinom', 'sma11-barisan'], lanjut: ['lim-substitusi', 'tur-pangkat', 'int-dasar'],
  });
})();

;
