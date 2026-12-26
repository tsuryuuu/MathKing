/* sd_t12.js */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, Fig = KC.Fig, R = String.raw;
  const tb = SM.tb, ftn = SM.ftn, valid = SM.valid;
  const uq = (arr, ok) => { const seen = new Set([ok]), o = []; for (const p of arr) { if (!valid(p[0]) || seen.has(p[0])) continue; seen.add(p[0]); o.push(p); } return o; };
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1)), perm = (n, k) => fact(n) / fact(n - k), comb = (n, k) => fact(n) / (fact(k) * fact(n - k));
  const rd = (x) => Math.round(x * 1e10) / 1e10;

  // ======================================================= sma12-ruang
  const RU = {
    diag(r, lv) {
      const [p, q, t, d] = r.pick([[2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11], [2, 10, 11, 15]]), ask = r.pick(['ruang', 'bidang']);
      const [a, b] = r.shuffle([p, q, t]).slice(0, 2), bd = Math.sqrt(a * a + b * b);
      if (ask === 'bidang') return SD.num(r, { stem: 'Balok berukuran $' + p + '\\times' + q + '\\times' + t + '$. Kuadrat panjang diagonal bidang pada sisi berukuran $' + a + '\\times' + b + '$ adalah ….', ans: a * a + b * b, wrong: uq([[a + b, 'Diagonal memakai Pythagoras: $a^2+b^2$, bukan $a+b$.'], [p * p + q * q + t * t, 'Itu kuadrat diagonal **ruang** (tiga rusuk).'], [(a + b) * (a + b), 'Kuadrat jumlah memuat suku silang $2ab$ yang tak ada pada Pythagoras.'], [a * b, 'Itu luas sisi, bukan kuadrat diagonal.']], a * a + b * b), okWhy: 'Benar. $d^2=' + a + '^2+' + b + '^2=' + (a * a + b * b) + '$.', intuition: 'Diagonal bidang adalah sisi miring segitiga siku-siku yang kedua sisi tegaknya adalah dua rusuk sisi itu: $d^2=a^2+b^2$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Diagonal bidang adalah sisi miring segitiga siku-siku pada sisi balok itu.',
    'Kedua sisi penyikunya ' + a + ' dan ' + b + '. Pythagoras: $d^2=a^2+b^2$.',
    'Kuadratkan: $' + a + '^2=' + a * a + '$ dan $' + b + '^2=' + b * b + '$.',
    'Jumlahkan: $' + a * a + '+' + b * b + '=' + (a * a + b * b) + '$. Yang ditanya kuadratnya, jadi tidak perlu diakar.']; })(), hints: ['Segitiga siku-siku pada sisi.', 'Pythagoras.'], plot: tb(['Rusuk', 'Nilai'], [['a', a], ['b', b]], 'Sisi'), check: () => a * a + b * b });
      return SD.num(r, { stem: 'Panjang diagonal ruang balok berukuran $' + p + '\\times' + q + '\\times' + t + '$ adalah ….', ans: d, wrong: uq([[p + q + t, 'Itu jumlah rusuk; diagonal ruang $=\\sqrt{p^2+q^2+t^2}$.'], [p * p + q * q + t * t, 'Itu kuadrat diagonal; akarkan.'], [Math.round(Math.sqrt(p * p + q * q) * 100) / 100, 'Itu diagonal bidang alas, bukan diagonal ruang.'], [d + 1, 'Hitungan meleset.']], d), okWhy: 'Benar. $\\sqrt{' + p + '^2+' + q + '^2+' + t + '^2}=\\sqrt{' + d * d + '}=' + d + '$.', intuition: 'Diagonal ruang = Pythagoras dua kali: diagonal alas $\\sqrt{p^2+q^2}$ lalu tegak $t$: $d=\\sqrt{p^2+q^2+t^2}$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Diagonal ruang dicari dua kali Pythagoras: dulu di alas, lalu naik ke atas.',
    'Diagonal alas dikuadratkan: $' + p + '^2+' + q + '^2=' + p * p + '+' + q * q + '=' + (p * p + q * q) + '$.',
    'Kuadratkan tinggi: $' + t + '^2=' + t * t + '$.',
    'Jumlahkan: $d^2=' + (p * p + q * q) + '+' + t * t + '=' + d * d + '$.',
    'Akarkan: $d=\\sqrt{' + d * d + '}=' + d + '$.']; })(), hints: ['Pythagoras dua kali.', 'Jumlah tiga kuadrat.'], plot: tb(['Rusuk', 'Nilai'], [['p', p], ['q', q], ['t', t]], 'Balok'), check: () => Math.sqrt(p * p + q * q + t * t) });
    },
    limas(r, lv) {
      const [a, tt, e] = r.pick([[3, 4, 5], [5, 12, 13], [4, 3, 5], [6, 8, 10]]), kind = r.pick(['tinggi', 'volume']);
      // alas persegi diagonal setengah = a*? use half-diagonal = a => rusuk tegak e, tinggi tt
      const sisi = Math.sqrt(2) * a, vol = (2 * a * a * tt) / 3;
      if (kind === 'tinggi') return SD.num(r, { stem: 'Limas $T.ABCD$ beralas persegi; jarak titik pusat alas ke tiap titik sudut alas adalah ' + a + ' dan rusuk tegak ' + e + '. Tinggi limas adalah ….', ans: tt, wrong: uq([[Math.sqrt(e * e + a * a), 'Tinggi tegak lurus alas: $t^2=e^2-a^2$ (dikurangi).'], [e - a, 'Bukan selisih panjang; pakai Pythagoras.'], [e * e - a * a, 'Itu $t^2$; akarkan.'], [e, 'Itu rusuk tegak (miring).']], tt), okWhy: 'Benar. $t=\\sqrt{' + e + '^2-' + a + '^2}=' + tt + '$.', intuition: 'Tinggi limas (dari puncak tegak lurus ke pusat alas), setengah diagonal alas, dan rusuk tegak membentuk segitiga siku-siku dengan rusuk tegak sebagai sisi miring.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Tinggi, jarak pusat ke sudut (' + a + '), dan rusuk tegak (' + e + ') membentuk segitiga siku-siku. Rusuk tegak adalah sisi miringnya.',
    'Jadi $t^2=' + e + '^2-' + a + '^2$.',
    'Kuadratkan: $' + e * e + '-' + a * a + '=' + (e * e - a * a) + '$.',
    'Akarkan: $t=\\sqrt{' + (e * e - a * a) + '}=' + tt + '$.']; })(), hints: ['Rusuk tegak = sisi miring.', 'Kurangi.'], plot: tb(['Sisi', 'Panjang'], [['setengah diagonal', a], ['rusuk tegak', e]], 'Segitiga'), check: () => Math.sqrt(e * e - a * a) });
      return SD.num(r, { stem: 'Limas beralas persegi dengan setengah diagonal alas ' + a + ' dan tinggi ' + tt + '. Volume limas adalah ….', ans: vol, tex: ftn, wrong: uq([[2 * a * a * tt, 'Volume limas memuat faktor $\\frac13$.'], [(a * a * tt) / 3, 'Luas alas persegi $=\\frac12d^2=2a^2$ (diagonal $d=2a$), bukan $a^2$.'], [(sisi * sisi * tt) / 2, 'Faktor limas $\\frac13$, bukan $\\frac12$.'], [2 * a * a + tt, 'Volume adalah perkalian, bukan penjumlahan.']].map((q) => [rd(q[0]), q[1]]), rd(vol)), okWhy: 'Benar. Diagonal alas $=' + 2 * a + '$, luas alas $=\\frac12(' + 2 * a + ')^2=' + 2 * a * a + '$; $V=\\frac13\\cdot' + 2 * a * a + '\\cdot' + tt + '=' + ftn(vol) + '$.', intuition: 'Luas persegi dari diagonal: $L=\\frac12d^2$. Volume limas $=\\frac13\\times$ luas alas $\\times$ tinggi (sepertiga prisma).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Setengah diagonal ' + a + ', jadi diagonal penuhnya $2\\times' + a + '=' + 2 * a + '$.',
    'Luas persegi dari diagonalnya: $\\frac{d\\times d}{2}$.',
    'Hitung: $\\frac{' + 2 * a + '\\times' + 2 * a + '}{2}=\\frac{' + 4 * a * a + '}{2}=' + 2 * a * a + '$.',
    'Volume limas = $\\frac13\\times$ luas alas $\\times$ tinggi.',
    'Kalikan luas dengan tinggi: $' + 2 * a * a + '\\times' + tt + '=' + 2 * a * a * tt + '$.',
    'Bagi 3: $\\frac{' + 2 * a * a * tt + '}{3}=' + ftn(vol) + '$.']; })(), hints: ['Luas dari diagonal.', 'Faktor $\\frac13$.'], plot: tb(['Besaran', 'Nilai'], [['luas alas', 2 * a * a], ['tinggi', tt]], 'Limas'), check: () => (1 / 3) * (0.5 * (2 * a) * (2 * a)) * tt });
    },
    jarak(r, lv) {
      const k = r.int(1, 4), s = 3 * k, ans = k * Math.sqrt(6), tex = k === 1 ? '\\sqrt6' : k + '\\sqrt6';
      return SM.mcx(r, { stem: 'Pada kubus $ABCD.EFGH$ dengan rusuk $' + s + '$, jarak titik $B$ ke garis $EC$ (diagonal ruang) adalah ….', ok: [tex, 'Benar. Jarak $=\\frac{s\\sqrt6}{3}=\\frac{' + s + '\\sqrt6}3=' + tex + '$ (titik ke diagonal ruang).'], bad: [[k + '\\sqrt3', 'Itu $\\frac s3\\sqrt3$, jarak titik pusat ke titik sudut; bukan jarak $B$ ke $EC$.'], [k + '\\sqrt2', 'Itu setengah diagonal bidang; segitiga $BEC$ tak sama.'], [s + '\\sqrt2', 'Itu diagonal bidang $BE$/$BG$, bukan jarak ke garis $EC$.'], [s + '\\sqrt3', 'Itu panjang diagonal ruang $EC$ itu sendiri.']], intuition: 'Jarak titik ke garis = **tinggi** segitiga dari titik itu. Segitiga $BEC$: $BE=BC\\cdot$ ... gunakan luas: $\\frac12\\cdot BE\\cdot BC=\\frac12\\cdot EC\\cdot h$ (siku di $B$ karena $BC\\perp$ bidang $ABFE$): $h=\\frac{BE\\cdot BC}{EC}=\\frac{s\\sqrt2\\cdot s}{s\\sqrt3}=\\frac{s\\sqrt6}3$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Lihat segitiga $BEC$. $BC$ adalah rusuk: $' + s + '$.',
    '$BE$ diagonal sisi: $' + s + '\\sqrt2$. $EC$ diagonal ruang: $' + s + '\\sqrt3$.',
    'Segitiga ini siku-siku di $B$, jadi jarak $B$ ke $EC$ adalah tinggi ke sisi miring.',
    'Luasnya bisa dihitung dua cara, sehingga $h=\\frac{BE\\times BC}{EC}$.',
    'Masukkan: $h=\\frac{' + s + '\\sqrt2\\times' + s + '}{' + s + '\\sqrt3}$.',
    'Coret $' + s + '$: $h=\\frac{' + s + '\\sqrt2}{\\sqrt3}$.',
    'Kalikan atas dan bawah dengan $\\sqrt3$: $h=\\frac{' + s + '\\sqrt6}{3}=' + tex + '$.']; })(), hints: ['Cari segitiga $BEC$.', 'Tinggi dari luas.'], plot: tb(['Ruas', 'Panjang'], [['BE', s + '√2'], ['BC', s], ['EC', s + '√3']], 'Segitiga BEC'), check: () => { const A = [0, 0, 0], B = [s, 0, 0], E = [0, 0, s], C = [s, s, 0]; const u = [C[0] - E[0], C[1] - E[1], C[2] - E[2]], w = [B[0] - E[0], B[1] - E[1], B[2] - E[2]], cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; return Math.hypot(...cr) / Math.hypot(...u) - ans < 1e-9; } });
    },
  };
  SD.topic({ id: 'sma12-ruang', cls: 12, title: 'Geometri ruang (dimensi tiga)', blurb: 'Diagonal bidang dan ruang, limas, jarak titik ke garis dalam kubus',
    gen: (r, lv) => RU[r.pick(lv === 1 ? ['diag', 'limas'] : ['diag', 'limas', 'jarak'])](r, lv) });
  SD.materi('sma12-ruang', {
    intuisi: R`Hampir semua soal dimensi tiga diselesaikan dengan satu trik: **temukan segitiga siku-siku** di dalam bangun lalu pakai Pythagoras. Diagonal bidang = sisi miring pada satu sisi; diagonal ruang = Pythagoras dua kali. **Jarak** titik ke garis atau bidang adalah ruas **tegak lurus**, dan dihitung sebagai tinggi segitiga (lewat luas). Vektor memberi cara alternatif yang sistematis.`,
    konteks: R`Dipakai pada arsitektur, grafika 3D, rekayasa struktur, dan robotika. **Prasyarat kalkulus**: **integral rangkap tiga** dan volume benda ruang, **bidang dan garis di ruang** (vektor normal, jarak titik ke bidang), serta koordinat tabung dan bola.`,
    rumus: [
      [R`d_{\text{bidang}}=\sqrt{a^2+b^2},\quad d_{\text{ruang}}=\sqrt{p^2+q^2+t^2}`, R`Balok $p\times q\times t$; kubus rusuk $s$: $s\sqrt2$ dan $s\sqrt3$.`],
      [R`V_{\text{limas}}=\tfrac13L_{\text{alas}}\,t`, R`$t$ tegak lurus alas; persegi: $L=\frac12d^2$.`],
      [R`t^2=e^2-\left(\tfrac d2\right)^2`, R`Limas persegi beraturan; $e$ rusuk tegak, $d$ diagonal alas.`],
      [R`h=\frac{\text{sisi}\times\text{sisi}}{\text{sisi miring}}`, R`Tinggi ke sisi miring segitiga siku-siku.`],
    ],
    contoh: [
      { judul: 'Diagonal ruang dan limas (pemanasan)', soal: R`Hitung diagonal ruang balok $2\times3\times6$ dan tinggi limas persegi dengan setengah diagonal alas 3 dan rusuk tegak 5.`,
        grafik: SD.fig(tb(['Rusuk', 'Kuadrat'], [['2', 4], ['3', 9], ['6', 36], ['jumlah', 49]], 'Diagonal ruang'), R`$\sqrt{49}=7$.`),
        langkah: [[R`d=\sqrt{4+9+36}=7`, 'Pythagoras dua kali.'], [R`t^2=5^2-3^2=16`, 'Segitiga siku: puncak, pusat alas, titik sudut alas.'], [R`t=4`, 'Akarkan hasilnya.']], hasil: R`Diagonal ruang 7; tinggi limas 4.`, cek: () => Math.sqrt(49) === 7 && Math.sqrt(25 - 9) === 4 },
      { judul: 'Jarak titik ke garis pada kubus (jebakan ujian)', soal: R`Kubus rusuk 3. Jarak $B$ ke diagonal ruang $EC$?`,
        grafik: SD.fig(tb(['Ruas', 'Panjang'], [['BE', '3√2'], ['BC', 3], ['EC', '3√3']], 'Segitiga BEC siku di B'), R`Tinggi dari $B$ ke $EC$.`),
        langkah: [[R`BE=3\sqrt2,\ BC=3,\ EC=3\sqrt3`, 'Siku di $B$ karena $BC$ tegak lurus bidang $ABFE$.'], [R`h=\frac{3\sqrt2\cdot3}{3\sqrt3}=\sqrt6`, 'Dua cara luas segitiga sama.'], [R`h\approx2{,}449`, 'Cek: kurang dari $BC=3$ dan $BE\approx4{,}24$ ✓.']], hasil: R`$\sqrt6$.`, cek: () => Math.abs((3 * Math.SQRT2 * 3) / (3 * Math.sqrt(3)) - Math.sqrt(6)) < 1e-12 },
    ],
    jebakan: [[R`Diagonal ruang $=a+b+c$.`, R`$\sqrt{a^2+b^2+c^2}$.`], [R`Jarak ke garis = jarak ke sembarang titik pada garis.`, R`Harus ruas **tegak lurus** (terpendek).`], [R`Volume limas $=L\cdot t$.`, R`Ada faktor $\frac13$.`], [R`Tinggi limas = rusuk tegak dikurangi sesuatu.`, R`Pythagoras: $t^2=e^2-(\frac d2)^2$.`]],
    pra: ['smp8-pythagoras', 'sma10-vektor', 'sd6-ruang'], lanjut: ['mul-bidang', 'mul-triple', 'mul-garis'],
  });

  // ======================================================= sma12-peluang
  const PE = {
    hitung(r, lv) {
      const kind = r.pick(['perm', 'comb', 'sama', 'melingkar']);
      if (kind === 'perm') { const n = r.int(5, 9), k = r.int(2, 4), ans = perm(n, k); return SD.num(r, { stem: 'Dari ' + n + ' siswa akan dipilih ketua, sekretaris, dan bendahara... bila hanya ' + k + ' jabatan berbeda, banyak susunan pengurus adalah ….', ans, wrong: uq([[comb(n, k), 'Jabatan berbeda → urutan penting (permutasi), bukan kombinasi.'], [Math.pow(n, k), 'Satu orang tak boleh rangkap jabatan; kurangi pilihan tiap langkah.'], [fact(n), 'Hanya ' + k + ' jabatan, bukan seluruh siswa.'], [n * k, 'Itu bukan perkalian bertahap $n(n-1)\\cdots$.']], ans), okWhy: 'Benar. $P(' + n + ',' + k + ')=\\frac{' + n + '!}{' + (n - k) + '!}=' + ans + '$.', intuition: 'Bila **urutan penting** (jabatan berbeda), pakai permutasi: pilihan berkurang satu tiap langkah: $n(n-1)\\cdots(n-k+1)=\\frac{n!}{(n-k)!}$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const f = Array.from({ length: k }, (_, i) => n - i);
  return ['Jabatannya berbeda, jadi **urutan penting**: tertukar posisi berarti susunan lain.',
    'Ada ' + k + ' kursi yang diisi satu per satu dari ' + n + ' siswa.',
    'Pilihan tiap kursi berkurang satu: ' + f.join(', ') + '.',
    'Kalikan: $' + f.join('\\times') + '=' + ans + '$.']; })(), hints: ['Apakah urutan penting?', 'Pilihan berkurang.'], plot: tb(['n', 'k', 'P'], [[n, k, ans]], 'Permutasi'), check: () => { let s = 1; for (let i = 0; i < k; i++) s *= n - i; return s; } }); }
      if (kind === 'comb') { const n = r.int(6, 12), k = r.int(2, 4), ans = comb(n, k); return SD.num(r, { stem: 'Dari ' + n + ' orang dipilih ' + k + ' orang untuk menjadi tim (tanpa jabatan). Banyak cara memilih adalah ….', ans, wrong: uq([[perm(n, k), 'Urutan tak penting; bagi dengan $k!$ (kombinasi).'], [Math.pow(n, k), 'Pemilihan tanpa pengulangan dan tanpa urutan.'], [ans * 2, 'Hitungan meleset.'], [n * k, 'Itu bukan $\\binom nk$.']], ans), okWhy: 'Benar. $\\binom{' + n + '}{' + k + '}=' + ans + '$.', intuition: '**Kombinasi**: urutan tidak penting. Mulai dari permutasi $P(n,k)$ lalu bagi $k!$ karena $k!$ urutan menghasilkan tim yang sama: $\\binom nk=\\frac{n!}{k!(n-k)!}$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const f = Array.from({ length: k }, (_, i) => n - i), g = Array.from({ length: k }, (_, i) => k - i), P0 = f.reduce((s, v) => s * v, 1), kf = g.reduce((s, v) => s * v, 1);
  return ['Tim tanpa jabatan, jadi **urutan tidak penting**.',
    'Hitung dulu seolah urutan penting: $' + f.join('\\times') + '=' + P0 + '$.',
    'Tiap tim terhitung berkali-kali, sebanyak cara menyusun ' + k + ' orang: $' + g.join('\\times') + '=' + kf + '$.',
    'Bagi supaya tiap tim dihitung sekali: $\\frac{' + P0 + '}{' + kf + '}=' + ans + '$.']; })(), hints: ['Bagi urutan.', 'Kombinasi.'], plot: tb(['n', 'k', 'C'], [[n, k, ans]], 'Kombinasi'), check: () => { let s = 1; for (let i = 1; i <= k; i++) s = (s * (n - k + i)) / i; return Math.round(s); } }); }
      if (kind === 'sama') { const a = r.int(2, 3), b = r.int(2, 3), c = r.int(1, 2), n = a + b + c, ans = fact(n) / (fact(a) * fact(b) * fact(c)); return SD.num(r, { stem: 'Banyak susunan huruf berbeda dari ' + n + ' kartu yang terdiri atas ' + a + ' kartu A, ' + b + ' kartu B, dan ' + c + ' kartu C (kartu sejenis tak dibedakan) adalah ….', ans, wrong: uq([[fact(n), 'Kartu sejenis tak dibedakan; bagi dengan $a!\\,b!\\,c!$.'], [fact(n) / fact(a), 'Semua kelompok sejenis dibagi, bukan satu kelompok.'], [fact(n) / (a + b + c), 'Bagi dengan faktorial tiap kelompok, bukan banyaknya.'], [comb(n, a) * comb(n - a, b) + 1, 'Hitungan meleset.']], ans), okWhy: 'Benar. $\\frac{' + n + '!}{' + a + '!\\,' + b + '!\\,' + c + '!}=' + ans + '$.', intuition: '$n!$ menghitung seolah semua kartu berbeda; setiap susunan nyata terhitung $a!\\,b!\\,c!$ kali (menukar kartu sejenis). Bagi untuk mengoreksi.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kalau semua ' + n + ' kartu berbeda, susunannya $' + n + '!=' + fact(n) + '$.',
    'Tanda seru artinya dikali terus turun sampai 1.',
    'Kartu yang sama kalau ditukar tidak menghasilkan susunan baru, jadi harus dibagi.',
    'Hitung: $' + a + '!=' + fact(a) + '$, $' + b + '!=' + fact(b) + '$, $' + c + '!=' + fact(c) + '$.',
    'Kalikan pembaginya: $' + fact(a) + '\\times' + fact(b) + '\\times' + fact(c) + '=' + fact(a) * fact(b) * fact(c) + '$.',
    'Bagi: $\\frac{' + fact(n) + '}{' + fact(a) * fact(b) * fact(c) + '}=' + ans + '$.']; })(), hints: ['Anggap berbeda dulu.', 'Koreksi dengan faktorial.'], plot: tb(['Kartu', 'Banyak'], [['A', a], ['B', b], ['C', c]], 'Kartu'), check: () => comb(n, a) * comb(n - a, b) }); }
      const n = r.int(4, 8), ans = fact(n - 1);
      return SD.num(r, { stem: 'Banyak cara ' + n + ' orang duduk mengelilingi meja bundar adalah ….', ans, wrong: uq([[fact(n), 'Pada meja bundar rotasi dianggap sama; tetapkan satu orang, sisanya $(n-1)!$.'], [fact(n - 2), 'Hanya satu orang yang ditetapkan.'], [fact(n) / 2, 'Pembagi 2 hanya untuk kalung yang boleh dibalik.'], [n * (n - 1), 'Itu bukan permutasi siklis.']], ans), okWhy: 'Benar. $(' + n + '-1)!=' + ans + '$.', intuition: 'Memutar semua orang satu kursi tak mengubah susunan. Ada $n$ rotasi yang sama, jadi $\\frac{n!}n=(n-1)!$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const f = Array.from({ length: n - 1 }, (_, i) => n - 1 - i);
  return ['Duduk melingkar: kalau semua orang bergeser bersama, susunannya dianggap sama.',
    'Caranya: satu orang dipatok diam sebagai patokan.',
    'Tersisa $' + n + '-1=' + (n - 1) + '$ orang yang diatur: $' + (n - 1) + '!$.',
    'Hitung: $' + f.join('\\times') + '=' + ans + '$.']; })(), hints: ['Rotasi dianggap sama.', '$(n-1)!$.'], plot: tb(['n', '(n-1)!'], [[n, ans]], 'Siklis'), check: () => { let s = 1; for (let i = 2; i < n; i++) s *= i; return s; } });
    },
    bersyarat(r, lv) {
      const m = r.int(3, 7), p = r.int(2, 6), tot = m + p, kind = r.pick(['dua', 'bersyarat']);
      if (kind === 'dua') { const ans = (m * (m - 1)) / (tot * (tot - 1)); return SD.num(r, { stem: 'Kotak berisi ' + m + ' bola merah dan ' + p + ' bola biru. Dua bola diambil berurutan **tanpa pengembalian**. Peluang keduanya merah adalah ….', ans, tex: ftn, wrong: uq([[(m / tot) ** 2, 'Tanpa pengembalian: isi kotak berkurang, peluang kedua $\\frac{m-1}{n-1}$.'], [(m / tot) * ((m - 1) / tot), 'Jumlah bola total juga berkurang pada pengambilan kedua.'], [(m + m - 1) / (tot + tot - 1), 'Peluang dikalikan, bukan dijumlahkan.'], [m / tot, 'Itu peluang bola pertama saja.']].map((q) => [rd(q[0]), q[1]]), rd(ans)), okWhy: 'Benar. $\\frac{' + m + '}{' + tot + '}\\cdot\\frac{' + (m - 1) + '}{' + (tot - 1) + '}=' + ftn(ans) + '$.', intuition: 'Peluang berurutan dikalikan: $P(A\\cap B)=P(A)\\,P(B\\mid A)$. Tanpa pengembalian, pengambilan pertama mengubah isi kotak.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Total bola: $' + m + '+' + p + '=' + tot + '$.',
    'Ambilan pertama merah: $\\frac{' + m + '}{' + tot + '}$.',
    'Bola itu **tidak dikembalikan**, jadi merah tinggal ' + (m - 1) + ' dan total tinggal ' + (tot - 1) + '.',
    'Ambilan kedua merah: $\\frac{' + (m - 1) + '}{' + (tot - 1) + '}$.',
    '"Keduanya" berarti dikalikan. Atas: $' + m + '\\times' + (m - 1) + '=' + m * (m - 1) + '$. Bawah: $' + tot + '\\times' + (tot - 1) + '=' + tot * (tot - 1) + '$.',
    'Sederhanakan: $\\frac{' + m * (m - 1) + '}{' + tot * (tot - 1) + '}=' + ftn(ans) + '$.']; })(), hints: ['Kalikan peluang bertahap.', 'Isi kotak berkurang.'], plot: tb(['Tahap', 'Peluang'], [['pertama', m + '/' + tot], ['kedua', m - 1 + '/' + (tot - 1)]], 'Bertahap'), check: () => (comb(m, 2) / comb(tot, 2)) }); }
      const ans = (m - 1) / (tot - 1);
      return SD.num(r, { stem: 'Kotak berisi ' + m + ' bola merah dan ' + p + ' bola biru. Satu bola merah telah diambil dan tidak dikembalikan. Peluang bola kedua yang diambil juga merah adalah ….', ans, tex: ftn, wrong: uq([[m / tot, 'Isi kotak sudah berubah: ' + (tot - 1) + ' bola, ' + (m - 1) + ' merah.'], [(m - 1) / tot, 'Penyebut juga berkurang menjadi ' + (tot - 1) + '.'], [m / (tot - 1), 'Pembilang juga berkurang (satu merah terambil).'], [(m - 1) / p, 'Penyebut adalah seluruh sisa bola, bukan hanya biru.']].map((q) => [rd(q[0]), q[1]]), rd(ans)), okWhy: 'Benar. Sisa ' + (tot - 1) + ' bola dengan ' + (m - 1) + ' merah: $\\frac{' + (m - 1) + '}{' + (tot - 1) + '}$.', intuition: '**Peluang bersyarat** $P(B\\mid A)=\\frac{P(A\\cap B)}{P(A)}$: ruang sampel menyusut menjadi kejadian $A$ yang sudah terjadi.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kita sudah tahu bola pertama merah, jadi satu bola merah sudah keluar.',
    'Total bola tadinya $' + m + '+' + p + '=' + tot + '$, sekarang $' + tot + '-1=' + (tot - 1) + '$.',
    'Merah tersisa $' + m + '-1=' + (m - 1) + '$.',
    'Peluang = yang diinginkan dibagi semua: $\\frac{' + (m - 1) + '}{' + (tot - 1) + '}=' + ftn(ans) + '$.']; })(), hints: ['Ruang sampel baru.', 'Hitung sisa.'], plot: tb(['Warna', 'Sisa'], [['merah', m - 1], ['biru', p]], 'Isi sekarang'), check: () => ((m * (m - 1)) / (tot * (tot - 1))) / (m / tot) });
    },
    binomial(r, lv) {
      const n = r.int(4, 6), k = r.int(1, n - 1), ans = comb(n, k) / Math.pow(2, n);
      return SD.num(r, { stem: 'Sebuah koin seimbang dilempar ' + n + ' kali. Peluang muncul tepat ' + k + ' Angka adalah ….', ans, tex: ftn, wrong: uq([[1 / Math.pow(2, n), 'Itu peluang satu urutan tertentu; ada $\\binom nk$ urutan.'], [k / n, 'Itu proporsi, bukan peluang binomial.'], [Math.pow(0.5, k), 'Sisa lemparan juga harus bukan Angka: $(\\frac12)^n$ total.'], [comb(n, k) / Math.pow(2, k), 'Pangkat dua adalah $n$, banyak seluruh lemparan.']].map((q) => [rd(q[0]), q[1]]), rd(ans)), okWhy: 'Benar. $\\binom{' + n + '}{' + k + '}(\\frac12)^{' + n + '}=\\frac{' + comb(n, k) + '}{' + Math.pow(2, n) + '}=' + ftn(ans) + '$.', intuition: 'Distribusi **binomial**: tiap percobaan berhasil (peluang $p$) atau gagal ($1-p$). Ada $\\binom nk$ urutan yang memberi $k$ sukses, masing-masing berpeluang $p^k(1-p)^{n-k}$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Setiap lemparan punya 2 hasil, jadi semua kemungkinan ' + n + ' lemparan: $2^{' + n + '}=' + Math.pow(2, n) + '$.',
    'Yang diinginkan: memilih ' + k + ' lemparan (dari ' + n + ') yang jadi sisi itu.',
    'Banyaknya pilihan: $\\binom{' + n + '}{' + k + '}=' + comb(n, k) + '$.',
    'Peluang = diinginkan dibagi semua: $\\frac{' + comb(n, k) + '}{' + Math.pow(2, n) + '}=' + ftn(ans) + '$.']; })(), hints: ['Berapa urutan?', 'Peluang tiap urutan.'], plot: tb(['k', 'P'], [0, 1, 2].map((j) => [j, ftn(comb(n, j) / Math.pow(2, n))]), 'Distribusi'), check: () => { let c = 0; for (let m = 0; m < 1 << n; m++) { let b = 0; for (let i = 0; i < n; i++) if (m & (1 << i)) b++; if (b === k) c++; } return c / (1 << n); } });
    },
  };
  PE.aturan = function (r, lv) {
    const kind = r.pick(['kode', 'jalur', 'atau']);
    if (kind === 'kode') { const h = r.int(3, 6), d = r.int(3, 6), ans = h * (h - 1) * d; return SD.num(r, { stem: 'Sebuah kode terdiri atas 2 huruf berbeda yang dipilih dari ' + h + ' huruf, diikuti 1 angka dari ' + d + ' angka (boleh sama dengan sebelumnya). Banyak kode yang mungkin adalah ….', ans, wrong: uq([[h * h * d, 'Huruf harus berbeda: pilihan huruf kedua berkurang satu menjadi ' + (h - 1) + '.'], [h + (h - 1) + d, 'Tahap yang berurutan **dikalikan**, bukan dijumlahkan.'], [h * (h - 1) / 2 * d, 'Urutan huruf penting pada kode, jadi jangan dibagi 2.'], [h * (h - 1) * d + d, 'Tidak ada tambahan; kalikan hanya tiga tahap.']], ans), okWhy: 'Benar. $' + h + '\\times' + (h - 1) + '\\times' + d + '=' + ans + '$.', intuition: '**Aturan perkalian**: bila suatu pekerjaan terdiri atas beberapa **tahap berurutan** dengan $n_1,n_2,\\dots$ cara, total cara $=n_1\\times n_2\\times\\cdots$. Pilihan berikutnya bisa dipengaruhi pilihan sebelumnya (tanpa pengulangan).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Isi tempatnya satu per satu, lalu kalikan banyak pilihannya.',
    'Huruf pertama: ' + h + ' pilihan.',
    'Huruf kedua harus beda: tinggal $' + h + '-1=' + (h - 1) + '$ pilihan.',
    'Angka: ' + d + ' pilihan.',
    'Kalikan: $' + h + '\\times' + (h - 1) + '=' + h * (h - 1) + '$, lalu $' + h * (h - 1) + '\\times' + d + '=' + ans + '$.']; })(), hints: ['Tahap berurutan → kali.', 'Pilihan huruf kedua berkurang.'], plot: tb(['Tahap', 'Cara'], [['huruf 1', h], ['huruf 2', h - 1], ['angka', d]], 'Aturan perkalian'), check: () => h * (h - 1) * d }); }
    if (kind === 'jalur') { const a1 = r.int(2, 4), a2 = r.int(2, 4), b1 = r.int(2, 4), ans = a1 * a2 + b1; return SD.num(r, { stem: 'Dari kota A ke kota C ada dua pilihan: lewat B (A→B ada ' + a1 + ' jalur, B→C ada ' + a2 + ' jalur) atau lewat D dengan ' + b1 + ' jalur total. Banyak cara bepergian dari A ke C adalah ….', ans, wrong: uq([[a1 + a2 + b1, 'Dua ruas A→B dan B→C **berurutan** (dikalikan); baru dijumlahkan dengan alternatif.'], [a1 * a2 * b1, 'Dua alternatif besar saling meniadakan: **dijumlahkan**, bukan dikalikan.'], [a1 * (a2 + b1), 'Lewat D tidak melalui B; jangan digabung dengan ruas B→C.'], [(a1 + b1) * a2, 'Kelompokkan: lewat B = $a_1\\times a_2$, lewat D = $b_1$.']], ans), okWhy: 'Benar. Lewat B: $' + a1 + '\\times' + a2 + '=' + a1 * a2 + '$; lewat D: ' + b1 + '; jumlah ' + ans + '.', intuition: '**Aturan penjumlahan**: bila dua pilihan **saling lepas** (hanya salah satu dipilih) dengan $m$ dan $n$ cara, totalnya $m+n$. Gabungan dengan aturan perkalian untuk rute bertahap.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Lewat B ada dua tahap berurutan (A ke B **lalu** B ke C), jadi dikali: $' + a1 + '\\times' + a2 + '=' + a1 * a2 + '$.',
    'Lewat D ada ' + b1 + ' cara.',
    'Lewat B **atau** lewat D adalah pilihan terpisah, jadi ditambah.',
    'Total: $' + a1 * a2 + '+' + b1 + '=' + ans + '$.']; })(), hints: ['Berurutan = kali.', 'Alternatif = jumlah.'], plot: tb(['Rute', 'Cara'], [['via B', a1 * a2], ['via D', b1]], 'Dua alternatif'), check: () => a1 * a2 + b1 }); }
    const n = r.int(6, 12), k = r.int(2, 3), ans = k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2);
    return SD.num(r, { stem: 'Hasil dari $\\frac{' + n + '!}{' + (n - k) + '!}$ adalah ….', ans, wrong: uq([[Math.pow(n, k), 'Faktorial tidak menjadi pangkat; hanya sisa faktor di atas $' + (n - k) + '!$ yang tersisa.'], [n - (n - k), 'Itu selisih bilangan, bukan hasil bagi faktorial.'], [ans / (k === 2 ? 2 : 6), 'Tidak ada pembagi tambahan; itu kombinasi.'], [n * (n - k), 'Faktor yang tersisa: $' + n + '\\times' + (n - 1) + (k === 3 ? '\\times' + (n - 2) : '') + '$.']], ans), okWhy: 'Benar. ' + n + '! = ' + n + '·' + (n - 1) + (k === 3 ? '·' + (n - 2) : '') + '·' + (n - k) + '!; $' + (n - k) + '!$ dicoret.', intuition: '$n!=n(n-1)(n-2)\\cdots1$. Pada hasil bagi faktorial, **tulis yang besar sampai bagian yang sama dengan penyebut lalu coret**: $\\frac{n!}{(n-k)!}=n(n-1)\\cdots(n-k+1)$ (dasar permutasi).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const f = Array.from({ length: k }, (_, i) => n - i);
  return ['Arti faktorial: $' + n + '!=' + n + '\\times' + (n - 1) + '\\times' + (n - 2) + '\\times\\cdots\\times1$.',
    'Tulis $' + n + '!$ sebagai $' + f.join('\\times') + '\\times' + (n - k) + '!$.',
    'Bagian $' + (n - k) + '!$ ada di atas dan di bawah, jadi dicoret.',
    'Sisanya: $' + f.join('\\times') + '=' + ans + '$.']; })(), hints: ['Tulis faktor besar dulu.', 'Coret yang sama.'], plot: tb(['n', 'k', 'n!/(n−k)!'], [[n, k, ans]], 'Faktorial'), check: () => { let s = 1; for (let i = 0; i < k; i++) s *= n - i; return s; } });
  };
  PE.majemuk = function (r, lv) {
    const kind = r.pick(['lepas', 'tidakLepas', 'bebas']);
    if (kind === 'lepas') { const a = r.int(1, 3), b = r.int(1, 3), n = 12, ans = (a + b) / n; return SD.num(r, { stem: 'Sebuah dadu 12 sisi dilempar. Peluang muncul bilangan kurang dari ' + (a + 1) + ' **atau** bilangan ' + (n - b + 1) + ' sampai ' + n + ' (dua kejadian saling lepas) adalah ….', ans, tex: ftn, wrong: uq([[(a * b) / (n * n), 'Saling lepas → **dijumlahkan**, bukan dikalikan.'], [a / n, 'Itu peluang kejadian pertama saja.'], [(a + b) / (n * n), 'Penyebut tetap $n$, bukan $n^2$.'], [(a + b + 1) / n, 'Hitung banyak titik sampel tiap kejadian dengan teliti.']].map((q) => [Math.round(q[0] * 1e10) / 1e10, q[1]]), Math.round(ans * 1e10) / 1e10), okWhy: 'Benar. $P=\\frac{' + a + '}{12}+\\frac{' + b + '}{12}=' + ftn(ans) + '$.', intuition: 'Dua kejadian **saling lepas** tidak bisa terjadi bersamaan: $P(A\\cup B)=P(A)+P(B)$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Dadu punya 12 sisi, jadi ada 12 kemungkinan.',
    'Kejadian A (kurang dari ' + (a + 1) + '): ada ' + a + ' angka, peluangnya $\\frac{' + a + '}{12}$.',
    'Kejadian B (' + (n - b + 1) + ' sampai ' + n + '): ada ' + b + ' angka, peluangnya $\\frac{' + b + '}{12}$.',
    'Keduanya tidak mungkin terjadi bersamaan, jadi peluang "atau" tinggal dijumlahkan.',
    'Jumlahkan pembilangnya: $\\frac{' + a + '+' + b + '}{12}=\\frac{' + (a + b) + '}{12}=' + ftn(ans) + '$.']; })(), hints: ['Bisa terjadi bersamaan?', 'Saling lepas → jumlah.'], plot: tb(['Kejadian', 'Peluang'], [['A', a + '/12'], ['B', b + '/12']], 'Saling lepas'), check: () => (a + b) / 12 }); }
    if (kind === 'tidakLepas') { const pa = r.pick([0.5, 0.4, 0.6]), pb = r.pick([0.3, 0.4, 0.5]), pab = r.pick([0.1, 0.2]), ans = Math.round((pa + pb - pab) * 100) / 100; return SD.num(r, { stem: 'Diketahui $P(A)=' + String(pa).replace('.', ',') + '$, $P(B)=' + String(pb).replace('.', ',') + '$, dan $P(A\\cap B)=' + String(pab).replace('.', ',') + '$. Nilai $P(A\\cup B)$ adalah ….', ans, typed: false, wrong: uq([[Math.round((pa + pb) * 100) / 100, 'Irisan $A\\cap B$ terhitung dua kali; kurangi $P(A\\cap B)$.'], [Math.round((pa + pb + pab) * 100) / 100, 'Irisan **dikurangi**, bukan ditambah.'], [Math.round(pa * pb * 100) / 100, 'Itu $P(A)P(B)$ (bila bebas), bukan gabungan.'], [Math.round((pa - pab) * 100) / 100, 'Itu peluang $A$ saja tanpa $B$.']], ans), okWhy: 'Benar. $' + pa + '+' + pb + '-' + pab + '=' + String(ans).replace('.', ',') + '$.', intuition: 'Bila dua kejadian **tidak saling lepas** (bisa terjadi bersamaan), daerah irisan terhitung dua kali bila hanya dijumlahkan. Koreksi: $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$ (diagram Venn).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const c = (v) => String(Math.round(v * 100) / 100).replace('.', '{,}');
  return ['Rumus "A atau B": $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$.',
    'Irisan dikurangi karena sudah terhitung dua kali, di A dan di B.',
    'Jumlahkan: $' + c(pa) + '+' + c(pb) + '=' + c(pa + pb) + '$.',
    'Kurangi irisan: $' + c(pa + pb) + '-' + c(pab) + '=' + c(ans) + '$.']; })(), hints: ['Irisan terhitung dua kali.', 'Kurangi sekali.'], plot: Fig.venn({ n: 2, names: ['A', 'B'], shade: ['A', 'AB', 'B'], counts: { A: String(Math.round((pa - pab) * 100) / 100).replace('.', ','), AB: String(pab).replace('.', ','), B: String(Math.round((pb - pab) * 100) / 100).replace('.', ',') } }), check: () => Math.round((pa + pb - pab) * 100) / 100 }); }
    const pa = r.pick([[1, 2], [1, 3], [2, 3], [1, 4]]), pb = r.pick([[1, 2], [1, 3], [3, 4], [2, 5]]), ans = (pa[0] * pb[0]) / (pa[1] * pb[1]);
    return SD.num(r, { stem: 'Kejadian $A$ dan $B$ saling bebas dengan $P(A)=\\frac{' + pa[0] + '}{' + pa[1] + '}$ dan $P(B)=\\frac{' + pb[0] + '}{' + pb[1] + '}$. Nilai $P(A\\cap B)$ adalah ….', ans, tex: ftn, wrong: uq([[pa[0] / pa[1] + pb[0] / pb[1], 'Saling bebas → **kali**: $P(A\\cap B)=P(A)P(B)$, bukan jumlah.'], [pa[0] / pa[1] + pb[0] / pb[1] - ans, 'Itu $P(A\\cup B)$, bukan irisan.'], [pa[0] / pa[1], 'Itu hanya $P(A)$.'], [(pa[0] + pb[0]) / (pa[1] + pb[1]), 'Pecahan tidak dijumlahkan pembilang dan penyebutnya.']].map((q) => [Math.round(q[0] * 1e10) / 1e10, q[1]]), Math.round(ans * 1e10) / 1e10), okWhy: 'Benar. $\\frac{' + pa[0] + '}{' + pa[1] + '}\\times\\frac{' + pb[0] + '}{' + pb[1] + '}=' + ftn(ans) + '$.', intuition: 'Dua kejadian **saling bebas** bila terjadinya satu tidak mengubah peluang yang lain: $P(B|A)=P(B)$. Maka $P(A\\cap B)=P(A)P(B)$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Saling bebas artinya kejadian yang satu tidak mengubah peluang yang lain.',
    'Untuk "keduanya terjadi", peluangnya dikalikan.',
    'Pecahannya $\\frac{' + pa[0] + '}{' + pa[1] + '}$ dan $\\frac{' + pb[0] + '}{' + pb[1] + '}$.',
    'Atas kali atas: $' + pa[0] + '\\times' + pb[0] + '=' + pa[0] * pb[0] + '$. Bawah kali bawah: $' + pa[1] + '\\times' + pb[1] + '=' + pa[1] * pb[1] + '$.',
    'Hasilnya $' + ftn(ans) + '$.']; })(), hints: ['Bebas → kali.', 'Kalikan pecahan.'], plot: tb(['Kejadian', 'Peluang'], [['A', pa[0] + '/' + pa[1]], ['B', pb[0] + '/' + pb[1]]], 'Saling bebas'), check: () => (pa[0] / pa[1]) * (pb[0] / pb[1]) });
  };
  SD.topic({ id: 'sma12-pencacahan', cls: 12, title: 'Kaidah pencacahan, permutasi, dan kombinasi', blurb: 'Aturan penjumlahan dan perkalian, faktorial, permutasi (unsur sama, siklis), kombinasi',
    gen: (r, lv) => PE[r.pick(lv === 1 ? ['aturan', 'hitung', 'faktorial'.replace('faktorial', 'aturan')] : ['aturan', 'hitung', 'hitung'])](r, lv) });
  SD.materi('sma12-pencacahan', {
    intuisi: R`Menghitung banyak cara tanpa mendaftar satu per satu. **Aturan perkalian**: tahap berurutan → kalikan. **Aturan penjumlahan**: alternatif yang saling lepas → jumlahkan. Bila **urutan penting**, pakai **permutasi** $P(n,k)=\frac{n!}{(n-k)!}$; bila tidak, **kombinasi** $\binom nk=\frac{P(n,k)}{k!}$ (bagi urutan yang sama). Unsur sama dikoreksi dengan membagi faktorial; susunan melingkar memakai $(n-1)!$ karena rotasi dianggap sama.`,
    konteks: R`Dipakai pada kriptografi (ruang kunci), kata sandi, pengujian perangkat lunak, jadwal, dan genetika. **Prasyarat kalkulus**: **teorema binomial** $(a+b)^n=\sum\binom nka^{n-k}b^k$, faktorial pada **deret Taylor** ($e^x=\sum\frac{x^n}{n!}$), dan peluang diskret yang kelak menjadi peluang kontinu.`,
    rumus: [
      [R`n_1\times n_2\times\cdots\times n_k\qquad m+n`, R`Aturan perkalian (tahap berurutan) dan penjumlahan (alternatif saling lepas).`],
      [R`n!=n(n-1)\cdots1,\qquad 0!=1,\qquad \frac{n!}{(n-k)!}=n(n-1)\cdots(n-k+1)`, R`Faktorial; coret bagian yang sama.`],
      [R`P(n,k)=\frac{n!}{(n-k)!},\qquad \binom nk=\frac{n!}{k!(n-k)!}`, R`$0\le k\le n$; permutasi bila urutan penting, kombinasi bila tidak.`],
      [R`\frac{n!}{n_1!\,n_2!\cdots},\qquad (n-1)!`, R`Unsur sama; permutasi siklis (melingkar).`],
      [R`\binom nk=\binom n{n-k},\qquad \binom nk+\binom n{k+1}=\binom{n+1}{k+1}`, R`Sifat kombinasi (segitiga Pascal).`],
    ],
    contoh: [
      { judul: 'Permutasi dan kombinasi (pemanasan)', soal: R`Dari 6 orang: (a) ketua dan wakil, (b) tim 2 orang. Berapa cara?`,
        grafik: SD.fig(tb(['Kasus', 'Rumus', 'Hasil'], [['ketua+wakil', 'P(6,2)', 30], ['tim 2', 'C(6,2)', 15]], 'Urutan'), R`Tim = ketua+wakil dibagi $2!$.`),
        langkah: [[R`P(6,2)=6\cdot5=30`, 'Urutan penting (jabatan berbeda).'], [R`\binom62=\frac{30}2=15`, 'Urutan tak penting: bagi $2!$.'], [R`30=2\times15`, 'Cek: tiap tim menghasilkan 2 susunan jabatan.']], hasil: R`30 cara; 15 cara.`, cek: () => perm(6, 2) === 30 && comb(6, 2) === 15 },
      { judul: 'Unsur sama dan melingkar (jebakan ujian)', soal: R`Susunan huruf kata "BAKSO"? Huruf kata "AYAM"? 5 orang duduk melingkar?`,
        grafik: SD.fig(tb(['Kasus', 'Rumus', 'Hasil'], [['BAKSO', '5!', 120], ['AYAM', '4!/2!', 12], ['melingkar 5', '4!', 24]], 'Tiga kasus'), R`Koreksi unsur sama dan rotasi.`),
        langkah: [[R`5!=120`, 'BAKSO: 5 huruf berbeda.'], [R`\frac{4!}{2!}=12`, 'AYAM: huruf A muncul dua kali → bagi $2!$.'], [R`(5-1)!=24`, 'Melingkar: rotasi dianggap sama.'], [R`\frac{120}5=24`, 'Cek: $n!$ dibagi $n$ rotasi ✓.']], hasil: R`120; 12; 24.`, cek: () => fact(5) === 120 && fact(4) / fact(2) === 12 && fact(4) === fact(5) / 5 },
    ],
    jebakan: [[R`Memakai permutasi padahal urutan tak penting.`, R`Tanya dulu: apakah menukar urutan mengubah hasil?`], [R`Tahap berurutan dijumlahkan.`, R`Berurutan → **kali**; alternatif → **jumlah**.`], [R`$\frac{n!}{(n-k)!}=\frac{n}{n-k}$.`, R`Faktorial tidak dicoret seperti pecahan biasa; tulis sampai bagian yang sama.`], [R`Meja bundar: $n!$ cara.`, R`$(n-1)!$ karena rotasi dianggap sama.`]],
    pra: ['smp8-statpeluang', 'sd6-bulat', 'sma11-barisan'], lanjut: ['sma12-peluang', 'sma12-inferensial', 'der-taylor'],
  });

  SD.topic({ id: 'sma12-peluang', cls: 12, title: 'Peluang kejadian majemuk dan bersyarat', blurb: 'Kejadian saling lepas, tidak saling lepas, saling bebas, peluang bersyarat, binomial',
    gen: (r, lv) => PE[r.pick(lv === 1 ? ['majemuk', 'bersyarat', 'binomial'] : ['majemuk', 'bersyarat', 'binomial', 'majemuk'])](r, lv) });
  SD.materi('sma12-peluang', {
    intuisi: R`Peluang $=\frac{\text{kejadian}}{\text{ruang sampel}}$. Kejadian gabungan "A **atau** B": bila **saling lepas** (tidak bisa bersamaan) peluangnya dijumlahkan; bila **tidak saling lepas**, irisan terhitung dua kali sehingga dikurangi. Kejadian "A **dan** B": bila **saling bebas** dikalikan; bila tidak, memakai **peluang bersyarat** $P(A\cap B)=P(A)P(B|A)$ (ruang sampel menyusut karena $A$ sudah terjadi). Percobaan sukses/gagal berulang menghasilkan distribusi **binomial**.`,
    konteks: R`Dipakai pada asuransi, genetika, pengujian mutu, kecerdasan buatan, dan permainan. **Prasyarat kalkulus**: peluang kontinu sebagai **integral** kerapatan, nilai harapan sebagai integral, dan limit binomial → normal (teorema limit pusat).`,
    rumus: [
      [R`P(A\cup B)=P(A)+P(B)-P(A\cap B),\qquad P(A^c)=1-P(A)`, R`Jika saling lepas, $P(A\cap B)=0$.`],
      [R`P(A\cap B)=P(A)P(B)`, R`Hanya bila $A$ dan $B$ **saling bebas**.`],
      [R`P(A\cap B)=P(A)P(B|A),\qquad P(B|A)=\frac{P(A\cap B)}{P(A)}`, R`Peluang bersyarat, $P(A)>0$.`],
      [R`P(X=k)=\binom nkp^k(1-p)^{n-k}`, R`Binomial: $n$ percobaan bebas, peluang sukses $p$ tetap.`],
    ],
    contoh: [
      { judul: 'Peluang gabungan (pemanasan)', soal: R`Kartu 1–10 diambil acak: peluang kelipatan 2 atau kelipatan 3.`,
        grafik: SD.fig(Fig.venn({ n: 2, names: ['K2', 'K3'], shade: ['K2', 'K2K3', 'K3'], counts: { K2: '4', K2K3: '1', K3: '2' } }), R`K2 = kelipatan 2, K3 = kelipatan 3; angka 6 berada di irisan.`),
        langkah: [[R`P(2)=\frac5{10},\ P(3)=\frac3{10}`, 'Kelipatan 2: 5 bilangan; kelipatan 3: 3 bilangan.'], [R`P(2\cap3)=\frac1{10}`, 'Hanya 6 yang kelipatan keduanya.'], [R`P=\frac5{10}+\frac3{10}-\frac1{10}=\frac7{10}`, 'Irisan dikurangi agar 6 tidak terhitung dua kali.']], hasil: R`$\frac7{10}$.`, cek: () => { let c = 0; for (let i = 1; i <= 10; i++) if (i % 2 === 0 || i % 3 === 0) c++; return c === 7; } },
      { judul: 'Bersyarat dan binomial (jebakan ujian)', soal: R`Kotak: 4 merah, 3 biru. Ambil dua bola tanpa pengembalian; peluang keduanya merah? Lalu peluang tepat 2 Angka dari 4 lemparan koin.`,
        grafik: SD.fig(tb(['Pengambilan', 'Peluang'], [['pertama merah', '4/7'], ['kedua merah|pertama merah', '3/6']], 'Bertahap'), R`Kalikan: $\frac47\cdot\frac36=\frac27$.`),
        langkah: [[R`\frac47\cdot\frac36=\frac{12}{42}=\frac27`, 'Isi kotak berkurang setelah pengambilan pertama.'], [R`\binom42(\tfrac12)^4=\frac6{16}=\frac38`, 'Ada 6 urutan dengan 2 Angka.'], [R`\frac{\binom42}{\binom72}=\frac6{21}=\frac27`, 'Cek lewat kombinasi: hasil sama ✓.']], hasil: R`$\frac27$; $\frac38$.`, cek: () => Math.abs(comb(4, 2) / comb(7, 2) - 2 / 7) < 1e-12 && comb(4, 2) / 16 === 0.375 },
    ],
    jebakan: [[R`$P(A\cup B)=P(A)+P(B)$ selalu.`, R`Hanya jika saling lepas; kurangi $P(A\cap B)$.`], [R`Peluang tanpa pengembalian dihitung seperti dengan pengembalian.`, R`Isi berkurang: $\frac{m}{n}\cdot\frac{m-1}{n-1}$.`], [R`Binomial lupa $\binom nk$.`, R`Banyak urutan sukses harus dikalikan.`], [R`Saling lepas sama dengan saling bebas.`, R`Saling lepas: tidak bisa bersamaan ($P(A\cap B)=0$); saling bebas: $P(A\cap B)=P(A)P(B)$. Keduanya berbeda.`]],
    pra: ['sma12-pencacahan', 'smp8-statpeluang', 'sd5-pecahan'], lanjut: ['sma12-inferensial', 'sma12-bayes', 'int-tentu'],
  });

  // ======================================================= sma12-inferensial
  const phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const IF = {
    z(r, lv) {
      const mu = r.pick([60, 70, 75, 80, 100]), sd = r.pick([4, 5, 8, 10]), z = r.pick([-2, -1, 1, 2, 1.5, -1.5]), x = mu + z * sd, ask = r.pick(['z', 'x']);
      if (ask === 'z') return SD.num(r, { stem: 'Nilai ujian berdistribusi normal dengan rataan ' + mu + ' dan simpangan baku ' + sd + '. Skor-$z$ untuk nilai ' + x + ' adalah ….', ans: z, tex: ftn, allowNeg: true, wrong: uq([[-z, 'Tanda terbalik: $z=\\frac{x-\\mu}{\\sigma}$ (nilai dikurangi rataan).'], [x - mu, 'Bagi dengan $\\sigma$.'], [(x - mu) / (sd * sd), 'Pembagi adalah $\\sigma$, bukan $\\sigma^2$.'], [x / sd, 'Kurangi rataan lebih dulu.']].map((q) => [rd(q[0]), q[1]]), z), okWhy: 'Benar. $z=\\frac{' + x + '-' + mu + '}{' + sd + '}=' + ftn(z) + '$.', intuition: 'Skor-$z$ mengukur **berapa simpangan baku** suatu nilai dari rataan: $z=\\frac{x-\\mu}\\sigma$. Dengan itu semua distribusi normal dibandingkan pada skala yang sama (normal baku).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Nilai $z$ menyatakan: data ini berjarak berapa simpangan baku dari rata-rata.',
    'Rumusnya: $z=\\frac{x-\\mu}{\\sigma}$.',
    'Jarak dari rata-rata: $' + x + '-' + mu + '=' + (x - mu) + '$.',
    'Bagi dengan simpangan baku: $\\frac{' + (x - mu) + '}{' + sd + '}=' + ftn(z) + '$.']; })(), hints: ['Selisih dari rataan.', 'Dalam satuan simpangan baku.'], plot: tb(['Besaran', 'Nilai'], [['x', x], ['μ', mu], ['σ', sd]], 'Data'), check: () => (x - mu) / sd });
      return SD.num(r, { stem: 'Tinggi badan berdistribusi normal dengan rataan ' + mu + ' dan simpangan baku ' + sd + '. Nilai $x$ yang memiliki skor-$z$ ' + ftn(z) + ' adalah ….', ans: x, allowNeg: true, wrong: uq([[mu + z, 'Skor-$z$ dikali $\\sigma$ dulu: $x=\\mu+z\\sigma$.'], [mu - z * sd, 'Tanda: $x=\\mu+z\\sigma$.'], [z * sd, 'Tambahkan rataan $\\mu$.'], [mu + z / sd, 'Dikali $\\sigma$, bukan dibagi.']], x), okWhy: 'Benar. $x=\\mu+z\\sigma=' + mu + '+(' + ftn(z) + ')(' + sd + ')=' + x + '$.', intuition: 'Kebalikan standarisasi: $x=\\mu+z\\sigma$ — mulai dari rataan, geser sejauh $z$ simpangan baku.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['$z$ artinya banyaknya simpangan baku dari rata-rata. Kita balik rumusnya: $x=\\mu+z\\sigma$.',
    'Kalikan: $' + kr(z).replace('.', '{,}') + '\\times' + sd + '=' + z * sd + '$.',
    'Tambahkan ke rata-rata: $' + mu + '+' + kr(z * sd) + '=' + x + '$.']; })(), hints: ['Balik rumus $z$.', 'Mulai dari rataan.'], plot: tb(['Besaran', 'Nilai'], [['z', ftn(z)], ['σ', sd], ['μ', mu]], 'Data'), check: () => mu + z * sd });
    },
    empiris(r, lv) {
      const n = r.pick([200, 400, 500, 1000, 2000]), kind = r.pick([[1, 68, 'satu'], [2, 95, 'dua']]), ans = (n * kind[1]) / 100;
      return SD.num(r, { stem: 'Berat ' + n + ' paket berdistribusi normal. Berdasarkan aturan empiris, banyak paket yang beratnya berada dalam ' + kind[2] + ' simpangan baku dari rataan sekitar … paket.', ans, wrong: uq([[(n * (kind[1] === 68 ? 95 : 99.7)) / 100, 'Itu persentase untuk rentang simpangan yang lebih lebar.'], [n * 0.5, 'Itu separuh (di bawah rataan), bukan rentang $\\pm$.'], [(n * kind[1]) / 200, 'Rentang $\\pm$ mencakup kedua sisi rataan; jangan dibagi dua.'], [n - ans, 'Itu yang berada **di luar** rentang.']], ans), okWhy: 'Benar. $\\pm' + kind[0] + '\\sigma$ mencakup $' + kind[1] + '\\%$ → $' + kind[1] + '\\%\\times' + n + '=' + ans + '$.', intuition: '**Aturan empiris 68–95–99,7**: pada distribusi normal, sekitar 68% data dalam $\\pm1\\sigma$, 95% dalam $\\pm2\\sigma$, dan 99,7% dalam $\\pm3\\sigma$ dari rataan.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Aturan empiris data normal: sekitar 68% ada dalam 1 simpangan baku, dan 95% dalam 2 simpangan baku.',
    'Rentang di soal adalah ' + kind[2] + ' simpangan baku, jadi persentasenya ' + kind[1] + '%.',
    '"Persen" artinya per 100: $' + kind[1] + '\\%=\\frac{' + kind[1] + '}{100}$.',
    'Kalikan dengan banyak data: $\\frac{' + kind[1] + '\\times' + n + '}{100}=\\frac{' + kind[1] * n + '}{100}=' + ans + '$.']; })(), hints: ['68–95–99,7.', 'Persen dikali jumlah.'], plot: tb(['Rentang', 'Persen'], [['±1σ', '68%'], ['±2σ', '95%'], ['±3σ', '99,7%']], 'Aturan empiris'), check: () => Math.round(phi(kind[0]) * 0 + (n * kind[1]) / 100) });
    },
    uji(r, lv) {
      const mu0 = r.pick([50, 60, 100, 120]), sigma = r.pick([6, 10, 12, 15]), n = r.pick([4, 9, 16, 25, 36]), se = sigma / Math.sqrt(n), xb = mu0 + r.pick([-2, 2, 3, -3, 1.5]) * se, z = (xb - mu0) / se, crit = r.pick([1.96, 1.645]), tail = crit === 1.96 ? 'dua arah, $\\alpha=5\\%$' : 'satu arah, $\\alpha=5\\%$', ask = r.pick(['z', 'putus']);
      if (ask === 'z') return SD.num(r, { stem: 'Uji $H_0:\\mu=' + mu0 + '$ dengan $\\sigma=' + sigma + '$ dan sampel $n=' + n + '$ memberi rataan sampel $\\bar x=' + xb + '$. Statistik uji $z$ adalah ….', ans: rd(z), tex: ftn, allowNeg: true, wrong: uq([[(xb - mu0) / sigma, 'Pembagi adalah galat baku $\\frac\\sigma{\\sqrt n}$, bukan $\\sigma$.'], [((xb - mu0) / sigma) * n, 'Kalikan $\\sqrt n$, bukan $n$.'], [-z, 'Tanda terbalik: $\\bar x-\\mu_0$.'], [(xb - mu0) / (sigma / n), 'Galat baku memakai $\\sqrt n$.']].map((q) => [rd(q[0]), q[1]]), rd(z)), okWhy: 'Benar. $z=\\frac{\\bar x-\\mu_0}{\\sigma/\\sqrt n}=\\frac{' + xb + '-' + mu0 + '}{' + rd(se) + '}=' + ftn(rd(z)) + '$.', intuition: 'Rataan sampel punya penyebaran lebih kecil daripada data tunggal: simpangannya (**galat baku**) $\\frac{\\sigma}{\\sqrt n}$. Statistik uji menghitung berapa galat baku rataan sampel menyimpang dari nilai $H_0$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const c = (v) => String(rd(v)).replace('.', '{,}');
  return ['Galat baku = simpangan baku dibagi akar banyak sampel.',
    'Akar sampel: $\\sqrt{' + n + '}=' + Math.sqrt(n) + '$.',
    'Galat baku: $\\frac{' + sigma + '}{' + Math.sqrt(n) + '}=' + c(se) + '$.',
    'Selisih rata-rata sampel dengan dugaan: $' + c(xb) + '-' + mu0 + '=' + c(xb - mu0) + '$.',
    'Bagi selisih dengan galat baku: $z=' + ftn(rd(z)) + '$.']; })(), hints: ['Galat baku dulu.', 'Selisih dibagi galat baku.'], plot: tb(['Besaran', 'Nilai'], [['n', n], ['σ/√n', rd(se)], ['x̄−μ0', rd(xb - mu0)]], 'Uji z'), check: () => rd((xb - mu0) / (sigma / Math.sqrt(n))) });
      const tolak = Math.abs(z) > crit || (crit === 1.645 && z > crit);
      return SM.mcx(r, { stem: 'Hasil uji $z=' + ftn(rd(z)) + '$ (' + tail + ', nilai kritis $' + String(crit).replace('.', '{,}') + '$; ' + (crit === 1.96 ? 'tolak jika $|z|>1{,}96$' : 'tolak jika $z>1{,}645$') + '). Keputusan yang benar adalah ….', ok: [(tolak ? 'tolak ' : 'gagal menolak ') + 'H_0', tolak ? 'Benar. Statistik uji jatuh di daerah penolakan.' : 'Benar. Statistik uji tidak melampaui nilai kritis.'], bad: [[(tolak ? 'gagal menolak ' : 'tolak ') + 'H_0', tolak ? 'Bandingkan $z$ dengan nilai kritis: ia melampauinya.' : 'Bandingkan $z$ dengan nilai kritis: ia belum melampauinya.'], ['\\text{terima } H_0 \\text{ pasti benar}', 'Kita hanya "gagal menolak"; tidak membuktikan $H_0$ benar.'], ['\\text{tolak } H_1', '$H_0$ yang diuji (ditolak atau tidak), bukan $H_1$.'], ['\\text{sampel perlu diperbesar tanpa keputusan}', 'Keputusan uji dibuat dari perbandingan $z$ dan nilai kritis.']], intuition: '**Uji hipotesis**: anggap $H_0$ benar, lihat seberapa jarang data seperti ini muncul. Jika $z$ berada di **daerah penolakan** (lebih ekstrem dari nilai kritis pada tingkat $\\alpha$), tolak $H_0$; jika tidak, **gagal menolak** (bukan membuktikan $H_0$ benar).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const c = (v) => String(rd(v)).replace('.', '{,}');
  return ['Hitung galat baku: $\\frac{' + sigma + '}{\\sqrt{' + n + '}}=' + c(se) + '$.',
    'Hitung selisih: $' + c(xb) + '-' + mu0 + '=' + c(xb - mu0) + '$.',
    'Statistik uji: $z=' + ftn(rd(z)) + '$.',
    'Bandingkan dengan nilai kritis ' + String(crit).replace('.', ',') + '. Nilai $z$ ' + (tolak ? '**melewati**' : '**tidak melewati**') + ' batas itu.',
    'Keputusan: ' + (tolak ? 'tolak' : 'gagal menolak') + ' $H_0$.']; })(), hints: ['Bandingkan dengan kritis.', 'Perhatikan arah uji.'], plot: tb(['Besaran', 'Nilai'], [['z', rd(z)], ['kritis', crit]], 'Keputusan'), check: () => (crit === 1.96 ? Math.abs(z) > 1.96 : z > 1.645) === tolak });
    },
  };
  SD.topic({ id: 'sma12-inferensial', cls: 12, title: 'Statistika inferensial dan distribusi peluang', blurb: 'Skor-z, distribusi normal, aturan empiris, uji hipotesis dasar',
    gen: (r, lv) => IF[r.pick(lv === 1 ? ['z', 'empiris', 'uji'] : ['z', 'empiris', 'uji', 'uji'])](r, lv) });
  SD.materi('sma12-inferensial', {
    intuisi: R`**Inferensi** menarik kesimpulan tentang populasi dari sampel. **Distribusi normal** berbentuk lonceng; skor-$z$ $=\frac{x-\mu}\sigma$ menyatakan jarak dari rataan dalam satuan simpangan baku sehingga semua normal bisa dibandingkan. Rataan sampel kurang menyebar: galat bakunya $\frac\sigma{\sqrt n}$. **Uji hipotesis**: anggap $H_0$ benar, hitung $z$; bila terlalu ekstrem (melewati nilai kritis) maka data **tidak cocok** dengan $H_0$ dan kita menolaknya.`,
    konteks: R`Dipakai pada uji A/B produk, kontrol kualitas pabrik, penelitian medis, survei, dan data science. **Prasyarat kalkulus**: peluang kontinu sebagai **luas di bawah kurva** (integral kerapatan normal), nilai harapan dan varians sebagai integral, serta limit (teorema limit pusat).`,
    rumus: [
      [R`z=\frac{x-\mu}{\sigma},\qquad x=\mu+z\sigma`, R`Standarisasi normal.`],
      [R`P(|Z|\le1)\approx68\%,\ P(|Z|\le2)\approx95\%,\ P(|Z|\le3)\approx99{,}7\%`, R`Aturan empiris untuk distribusi normal.`],
      [R`\mu_X=np,\qquad \sigma_X^2=np(1-p)`, R`Binomial; pendekatan normal bila $np$ dan $n(1-p)$ besar.`],
      [R`z=\frac{\bar x-\mu_0}{\sigma/\sqrt n}`, R`Uji rataan dengan $\sigma$ diketahui; tolak $H_0$ bila $|z|>z_{\alpha/2}$ (dua arah).`],
      [R`z_{0{,}05}=1{,}645\ (\text{satu arah}),\quad z_{0{,}025}=1{,}96\ (\text{dua arah})`, R`Nilai kritis untuk $\alpha=5\%$.`],
    ],
    contoh: [
      { judul: 'Skor-z dan aturan empiris (pemanasan)', soal: R`Nilai $\sim N(70,\ 10^2)$. Skor-$z$ untuk 85? Kira-kira berapa persen berada di antara 60 dan 80?`,
        grafik: SD.fig(tb(['Rentang', 'Nilai', 'Persen'], [['±1σ', '60–80', '68%'], ['±2σ', '50–90', '95%']], 'Aturan empiris'), R`60 dan 80 berjarak $1\sigma$.`),
        langkah: [[R`z=\frac{85-70}{10}=1{,}5`, '85 berada 1,5 simpangan baku di atas rataan.'], [R`60=70-10,\ 80=70+10`, 'Rentang $\\mu\\pm1\\sigma$.'], [R`\approx68\%`, 'Aturan empiris.']], hasil: R`$z=1{,}5$; sekitar 68%.`, cek: () => (85 - 70) / 10 === 1.5 && Math.abs(phi(1) - phi(-1) - 0.6827) < 0.001 },
      { judul: 'Uji hipotesis (jebakan ujian)', soal: R`$H_0:\mu=100$, $\sigma=15$, $n=36$, $\bar x=105{,}5$. Uji dua arah $\alpha=5\%$.`,
        grafik: SD.fig(tb(['Besaran', 'Nilai'], [['σ/√n', '2,5'], ['x̄−μ0', '5,5'], ['z', '2,2'], ['kritis', '1,96']], 'Uji z'), R`$z=2{,}2>1{,}96$.`),
        langkah: [[R`\frac{15}{\sqrt{36}}=2{,}5`, 'Galat baku rataan (bukan 15).'], [R`z=\frac{5{,}5}{2{,}5}=2{,}2`, 'Selisih dibagi galat baku.'], [R`|2{,}2|>1{,}96`, 'Melampaui nilai kritis.'], [R`\text{tolak }H_0`, 'Rataan berbeda signifikan dari 100 pada $\\alpha=5\\%$.']], hasil: R`$z=2{,}2$ → tolak $H_0$.`, cek: () => Math.abs(5.5 / (15 / 6) - 2.2) < 1e-12 && 2.2 > 1.96 },
    ],
    jebakan: [[R`Membagi dengan $\sigma$ bukan $\sigma/\sqrt n$ pada uji rataan.`, R`Rataan sampel punya galat baku $\sigma/\sqrt n$.`], [R`"Menerima $H_0$" berarti $H_0$ benar.`, R`Hanya gagal menolak; bukti tak cukup.`], [R`Aturan 68–95–99,7 berlaku untuk semua distribusi.`, R`Hanya untuk (kira-kira) normal.`], [R`Uji dua arah memakai nilai kritis 1,645.`, R`Dua arah $\alpha=5\%$ → 1,96.`]],
    pra: ['sma12-peluang', 'sma10-statkel', 'smp8-statpeluang'], lanjut: ['sma12-kalkulus', 'int-tentu', 'int-riemann'],
  });

  // ======================================================= sma12-kalkulus
  const KX = {
    limtrig(r, lv) {
      const a = r.int(2, 9), b = r.int(2, 9); if (a === b) return KX.limtrig(r, lv); const ans = a / b, kind = r.pick(['sin', 'tan']);
      return SD.num(r, { stem: '$\\displaystyle\\lim_{x\\to0}\\frac{\\' + kind + '\\,' + a + 'x}{' + b + 'x}=$ ….', ans, tex: ftn, wrong: uq([[1, 'Rumus $\\frac{\\sin x}{x}\\to1$ hanya bila argumen sama dengan penyebut; di sini ada faktor $\\frac ab$.'], [b / a, 'Terbalik: $\\frac{a x}{bx}=\\frac ab$.'], [0, 'Bentuk $\\frac00$, bukan nol; pakai $\\frac{\\sin ax}{ax}\\to1$.'], [a * b, 'Faktor yang muncul adalah pecahan $\\frac ab$, bukan hasil kali.']].map((q) => [rd(q[0]), q[1]]), rd(ans)), okWhy: 'Benar. $\\frac{\\' + kind + ' ' + a + 'x}{' + b + 'x}=\\frac{' + a + '}{' + b + '}\\cdot\\frac{\\' + kind + ' ' + a + 'x}{' + a + 'x}\\to\\frac{' + a + '}{' + b + '}\\cdot1$.', intuition: 'Limit istimewa: $\\lim_{u\\to0}\\frac{\\sin u}{u}=1$ (juga $\\tan$). Untuk $\\frac{\\sin ax}{bx}$ atur agar argumen sin sama dengan penyebut: kalikan-bagi $a$ → faktor $\\frac ab$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Kalau $x=0$ langsung dimasukkan, hasilnya $\\frac00$, jadi belum bisa disimpulkan.',
    'Pakai fakta: $\\frac{\\' + kind + ' u}{u}$ mendekati 1 saat $u$ mendekati 0.',
    'Di sini $u=' + a + 'x$. Supaya penyebutnya juga $' + a + 'x$, kalikan atas dan bawah dengan ' + a + '.',
    'Jadinya $\\frac{\\' + kind + ' ' + a + 'x}{' + a + 'x}\\times\\frac{' + a + 'x}{' + b + 'x}$.',
    'Bagian pertama mendekati 1. Bagian kedua: $x$ dicoret, tersisa $\\frac{' + a + '}{' + b + '}$.',
    'Hasilnya $1\\times\\frac{' + a + '}{' + b + '}=' + ftn(ans) + '$.']; })(), hints: ['Samakan argumen dan penyebut.', '$\\frac{\\sin u}u\\to1$.'], plot: tb(['x', 'nilai'], [0.1, 0.01, 0.001].map((x) => [x, rd((Math[kind](a * x)) / (b * x)).toFixed(4)]), 'Mendekati ' + ftn(rd(ans))), check: () => { const x = 1e-8; return Math[kind](a * x) / (b * x); } });
    },
    turunan(r, lv) {
      const a = r.int(2, 5), n = r.int(2, 4), x0 = r.pick([0, 1, -1]), b = r.int(-3, 4), kind = r.pick(['rantai', 'trig']);
      if (kind === 'rantai') { const ans = n * a * Math.pow(a * x0 + b, n - 1); return SD.num(r, { stem: 'Turunan $f(x)=(' + a + 'x' + (b >= 0 ? '+' : '') + b + ')^{' + n + '}$ di $x=' + x0 + '$ adalah ….', ans, allowNeg: true, wrong: uq([[n * Math.pow(a * x0 + b, n - 1), 'Aturan rantai: kalikan juga dengan turunan bagian dalam $' + a + '$.'], [n * a * Math.pow(a * x0 + b, n), 'Pangkat turun satu: $(\\cdots)^{n-1}$.'], [Math.pow(a * x0 + b, n), 'Itu nilai fungsi, bukan turunannya.'], [a * Math.pow(a * x0 + b, n - 1), 'Pangkat $n$ turun menjadi faktor pengali.']], ans), okWhy: 'Benar. $f\'(x)=' + n + '\\cdot' + a + '(' + a + 'x' + (b >= 0 ? '+' : '') + b + ')^{' + (n - 1) + '}$; di $x=' + x0 + '$: ' + ans + '.', intuition: '**Aturan rantai**: turunan fungsi bertingkat = turunan luar (di titik dalam) × turunan dalam. Untuk $(u)^n$: $n\\,u^{n-1}\\cdot u\'$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const inside = a * x0 + b, pw = Math.pow(inside, n - 1);
  return ['Ini fungsi di dalam kurung yang dipangkatkan, pakai **aturan rantai**: turunkan luar, lalu kalikan turunan dalam.',
    'Turunan luar: pangkat ' + n + ' turun ke depan, pangkatnya jadi ' + (n - 1) + '.',
    'Turunan dalam ($' + a + 'x' + (b >= 0 ? '+' : '') + b + '$) adalah $' + a + '$.',
    'Ganti $x=' + x0 + '$ pada isi kurung: $' + a + '\\times' + kr(x0) + '+' + kr(b) + '=' + inside + '$.',
    'Pangkatkan: $' + kr(inside) + '^{' + (n - 1) + '}=' + pw + '$.',
    'Kalikan semuanya: $' + n + '\\times' + kr(pw) + '\\times' + a + '=' + ans + '$.']; })(), hints: ['Turunan luar kali dalam.', 'Faktor $u\'$.'], plot: tb(['Bagian', 'Nilai'], [['u di x0', a * x0 + b], ["u'", a]], 'Rantai'), check: () => { const f = (x) => Math.pow(a * x + b, n), h = 1e-5; return Math.round((f(x0 + h) - f(x0 - h)) / (2 * h)); } }); }
      const ans = a;
      return SD.num(r, { stem: 'Gradien garis singgung $y=\\sin(' + a + 'x)$ di titik $x=0$ adalah ….', ans, wrong: uq([[1, 'Aturan rantai: turunan $\\sin(ax)$ adalah $a\\cos(ax)$; faktor $a$ ikut.'], [0, '$\\cos0=1$, bukan 0 (itu untuk $\\sin0$).'], [a * a, 'Faktor $a$ muncul sekali.'], [-a, 'Turunan $\\sin$ adalah $+\\cos$, bukan $-\\cos$.']], ans), okWhy: 'Benar. $y\'=' + a + '\\cos(' + a + 'x)$; di $0$: $' + a + '\\cdot1=' + a + '$.', intuition: '$(\\sin u)\'=\\cos u\\cdot u\'$ (rantai). Di $x=0$: $\\cos0=1$, sehingga gradien sama dengan koefisien $a$ (sinus mendekati garis $y=ax$ dekat 0).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Turunan $\\sin u$ adalah $\\cos u$ dikali turunan $u$.',
    'Di sini $u=' + a + 'x$, turunannya $' + a + '$.',
    'Jadi $y\'=' + a + '\\cos(' + a + 'x)$.',
    'Masukkan $x=0$: $\\cos 0=1$, sehingga $' + a + '\\times1=' + ans + '$.']; })(), hints: ['Rantai.', '$\\cos0=1$.'], plot: tb(['x', 'sin(ax)'], [0.001, 0.01].map((x) => [x, rd(Math.sin(a * x)).toFixed(5)]), 'Dekat nol'), check: () => { const h = 1e-6; return Math.round((Math.sin(a * h) - Math.sin(-a * h)) / (2 * h)); } });
    },
    substitusi(r, lv) {
      const n = r.int(2, 4), k = r.int(1, 2), up = r.int(1, 2), ans = (Math.pow(up * up + k, n + 1) - Math.pow(k, n + 1)) / (n + 1);
      return SD.num(r, { stem: '$\\displaystyle\\int_0^{' + up + '}2x\\,(x^2+' + k + ')^{' + n + '}\\,dx=$ ….', ans: rd(ans), tex: ftn, wrong: uq([[Math.pow(up * up + k, n + 1) / (n + 1), 'Batas bawah juga dihitung: kurangi nilai di $x=0$.'], [Math.pow(up * up + k, n) - Math.pow(k, n), 'Pangkat naik satu dan dibagi $n+1$ (anti-turunan).'], [(Math.pow(up * up + k, n + 1) - Math.pow(k, n + 1)) / ((n + 1) * 2), '$2x\\,dx=du$ sudah habis dipakai; tidak ada pembagi 2 tambahan.'], [(Math.pow(up * up + k, n + 1) - Math.pow(k, n + 1)), 'Bagi dengan $n+1$ setelah menaikkan pangkat.']].map((q) => [rd(q[0]), q[1]]), rd(ans)), okWhy: 'Benar. $u=x^2+' + k + '$, $du=2x\\,dx$; $\\int u^n du=\\frac{u^{n+1}}{n+1}$ dari $u=' + k + '$ ke $u=' + (up * up + k) + '$ → ' + ftn(rd(ans)) + '.', intuition: '**Substitusi**: bila integran berbentuk $f(g(x))\\,g\'(x)$, misalkan $u=g(x)$ sehingga $du=g\'(x)dx$. Integral berubah menjadi $\\int f(u)\\,du$ — ini kebalikan aturan rantai. Ubah juga **batas** ke $u$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; const hi = up * up + k, ph = Math.pow(hi, n + 1), pl = Math.pow(k, n + 1);
  return ['Turunan isi kurung $x^2+' + k + '$ adalah $2x$, dan $2x$ sudah ada di soal. Jadi pakai **substitusi**.',
    'Misalkan $u=x^2+' + k + '$, maka $du=2x\\,dx$.',
    'Batas ikut diganti: $x=0$ jadi $u=' + k + '$, dan $x=' + up + '$ jadi $u=' + up + '^2+' + k + '=' + hi + '$.',
    'Integralnya jadi $\\int u^{' + n + '}du=\\frac{u^{' + (n + 1) + '}}{' + (n + 1) + '}$.',
    'Hitung pangkat: $' + hi + '^{' + (n + 1) + '}=' + ph + '$ dan $' + k + '^{' + (n + 1) + '}=' + pl + '$.',
    'Kurangkan: $' + ph + '-' + pl + '=' + (ph - pl) + '$.',
    'Bagi ' + (n + 1) + ': $\\frac{' + (ph - pl) + '}{' + (n + 1) + '}=' + ftn(rd(ans)) + '$.']; })(), hints: ['Misalkan bagian dalam.', 'Ubah batas.'], plot: tb(['x', 'u'], [[0, k], [up, up * up + k]], 'Batas baru'), check: () => { let s = 0; const m = 40000, h = up / m; for (let i = 0; i < m; i++) { const x = (i + 0.5) * h; s += 2 * x * Math.pow(x * x + k, n) * h; } return rd(Math.round(s * 1e4) / 1e4) - 0 === rd(ans) || Math.abs(s - ans) < 1e-3 ? rd(ans) : NaN; } });
    },
    luas(r, lv) {
      const k = r.pick([2, 3, 4, 5, 6]), ans = (k * k * k) / 6;
      return SD.num(r, { stem: 'Luas daerah yang dibatasi kurva $y=x^2$ dan garis $y=' + k + 'x$ adalah ….', ans: rd(ans), tex: ftn, wrong: uq([[(k * k * k) / 3, 'Selisih $\\int(kx-x^2)dx=\\frac{k^3}2-\\frac{k^3}3$, bukan hanya satu suku.'], [(k * k * k) / 2, 'Itu luas di bawah garis saja; kurangi luas di bawah parabola.'], [(k * k * k) / 4, 'Anti-turunan $x^2$ adalah $\\frac{x^3}3$ dan $kx$ adalah $\\frac{kx^2}2$; selisih pecahannya $\\frac16$, bukan $\\frac14$.'], [(k * k * k) / 6 + k, 'Hitungan meleset; hitung $\\int_0^k(kx-x^2)dx$ dengan teliti.'], [(k * k * k) / 12, 'Faktor $\\frac12-\\frac13=\\frac16$, bukan $\\frac1{12}$.']].map((q) => [rd(q[0]), q[1]]), rd(ans)), okWhy: 'Benar. Perpotongan di $x=0$ dan $x=' + k + '$; $\\int_0^{' + k + '}(' + k + 'x-x^2)dx=\\frac{' + k + '^3}{2}-\\frac{' + k + '^3}{3}=' + ftn(rd(ans)) + '$.', intuition: 'Luas antara dua kurva $=\\int_a^b(\\text{atas}-\\text{bawah})\\,dx$ dengan $a,b$ titik potong. Cari titik potong dengan menyamakan kedua persamaan, tentukan kurva yang di atas, lalu integralkan selisihnya.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Cari titik potong: $x^2=' + k + 'x$, sehingga $x(x-' + k + ')=0$. Jadi $x=0$ atau $x=' + k + '$.',
    'Di antara kedua titik itu, garis berada di atas parabola.',
    'Luas = integral (atas dikurangi bawah): $\\int_0^{' + k + '}(' + k + 'x-x^2)\\,dx$.',
    'Integralkan: $\\frac{' + k + 'x^2}{2}-\\frac{x^3}{3}$.',
    'Masukkan $x=' + k + '$: $\\frac{' + k * k * k + '}{2}-\\frac{' + k * k * k + '}{3}$.',
    'Samakan penyebut jadi 6: $\\frac{' + 3 * k * k * k + '-' + 2 * k * k * k + '}{6}=\\frac{' + k * k * k + '}{6}$.',
    'Hasilnya $' + ftn(rd(ans)) + '$ (bagian $x=0$ bernilai nol).']; })(), hints: ['Titik potong dulu.', 'Atas dikurangi bawah.'], plot: Fig.plane({ xmin: -1, xmax: k + 1, ymin: -1, ymax: k * k + 1, free: true, items: [{ t: 'fn', f: (x) => x * x, c: 'ln1' }, { t: 'line', m: k, b: 0, c: 'ln3' }, { t: 'pt', x: 0, y: 0 }, { t: 'pt', x: k, y: k * k }] }), check: () => { let s = 0; const m = 40000, h = k / m; for (let i = 0; i < m; i++) { const x = (i + 0.5) * h; s += (k * x - x * x) * h; } return rd(Math.abs(s - ans) < 1e-3 ? ans : NaN); } });
    },
  };
  KX.limInf = function (r, lv) {
    const a = r.int(1, 8), c = r.pick([1, 2, 3, 4, 5, 6]), b = r.int(-5, 6), d = r.int(1, 9), ans = a / c;
    return SD.num(r, { stem: '$\\displaystyle\\lim_{x\\to\\infty}\\frac{' + a + 'x^2' + (b >= 0 ? '+' : '') + b + 'x}{' + c + 'x^2+' + d + '}=$ ….', ans, tex: ftn, wrong: [[0, 'Pangkat tertinggi pembilang dan penyebut sama ($x^2$), jadi limit berhingga tak nol: rasio koefisien.'], [c / a, 'Terbalik: pembilang di atas, penyebut di bawah: $\\frac ac$.'], [a, 'Itu hanya koefisien pembilang; bagi dengan koefisien penyebut.'], [(a + b) / (c + d), 'Hanya suku berpangkat tertinggi yang menentukan saat $x\\to\\infty$.']].filter((w) => Math.abs(w[0] - ans) > 1e-12), okWhy: 'Benar. Bagi pembilang dan penyebut dengan $x^2$: $\\frac{' + a + '+' + b + '/x}{' + c + '+' + d + '/x^2}\\to\\frac{' + a + '}{' + c + '}=' + ftn(ans) + '$.', intuition: 'Saat $x\\to\\infty$, suku berpangkat tertinggi **mendominasi**. Bagi pembilang dan penyebut dengan pangkat tertinggi penyebut; suku $\\frac1x$ dan seterusnya menuju 0. Hasil: sama pangkat → rasio koefisien; pembilang lebih rendah → 0; lebih tinggi → tak hingga.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Saat $x$ sangat besar, atas dan bawah sama-sama membesar, jadi bagi semuanya dengan $x^2$ (pangkat tertinggi).',
    'Atas menjadi $' + a + '+\\frac{' + b + '}{x}$, bawah menjadi $' + c + '+\\frac{' + d + '}{x^2}$.',
    'Angka dibagi bilangan yang sangat besar mendekati 0, jadi dua pecahan kecil itu hilang.',
    'Tersisa $\\frac{' + a + '}{' + c + '}=' + ftn(ans) + '$.']; })(), hints: ['Bagi dengan $x^2$.', '$\\frac1x\\to0$.'], plot: tb(['x', 'nilai'], [10, 100, 1000].map((x) => [x, ((a * x * x + b * x) / (c * x * x + d)).toFixed(4)]), 'Menuju ' + ftn(ans)), check: () => { const x = 1e8; return (a * x * x + b * x) / (c * x * x + d); } });
  };
  KX.cekung = function (r, lv) {
    const a = r.pick([1, 2, 3]), b = r.pick([-6, -3, 3, 6, 9, -9]), x0 = -b / (3 * a), c = r.int(-4, 4); if (!Number.isInteger(x0)) return KX.cekung(r, lv);
    return SD.num(r, { stem: 'Kurva $f(x)=' + (a === 1 ? '' : a) + 'x^3' + (b >= 0 ? '+' : '') + (b === 1 ? '' : b) + 'x^2' + (c >= 0 ? '+' : '') + c + 'x$ memiliki titik belok di $x=$ ….', ans: x0, allowNeg: true, wrong: [[-x0, 'Titik belok di $f\'\'(x)=0$: $6ax+2b=0$, tanda $-\\frac b{3a}$.'], [-b / (2 * a), 'Itu titik ekstrem fungsi kuadrat; titik belok dari $f\'\'(x)=0$ pada kubik: $-\\frac b{3a}$.'], [b / (3 * a) * 1 === x0 ? x0 + 1 : b / (3 * a), 'Tanda: $x=-\\frac b{3a}$.'], [0, 'Titik belok tidak selalu di $x=0$; selesaikan $f\'\'(x)=0$.']].filter((w) => w[0] !== x0), okWhy: 'Benar. $f\'(x)=' + 3 * a + 'x^2+' + 2 * b + 'x+' + c + '$, $f\'\'(x)=' + 6 * a + 'x+' + 2 * b + '=0\\Rightarrow x=' + x0 + '$ (tanda $f\'\'$ berubah).', intuition: '**Kecekungan**: $f\'\'>0$ → cekung ke atas (bentuk "∪"); $f\'\'<0$ → cekung ke bawah ("∩"). **Titik belok** terjadi di tempat $f\'\'$ berubah tanda; cari lewat $f\'\'(x)=0$ lalu periksa perubahan tanda.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Titik belok ada di tempat turunan **kedua** bernilai nol dan lengkungannya berganti arah.',
    'Turunan pertama: $f\'(x)=' + P([3 * a, 2 * b, c]) + '$.',
    'Turunkan sekali lagi: $f\'\'(x)=' + P([6 * a, 2 * b]) + '$.',
    'Samakan dengan nol: $' + 6 * a + 'x=' + (-2 * b) + '$.',
    'Bagi ' + 6 * a + ': $x=\\frac{' + (-2 * b) + '}{' + 6 * a + '}=' + x0 + '$.']; })(), hints: ['Turunkan dua kali.', 'Samakan dengan nol.'], plot: tb(['x', "f''(x)"], [x0 - 1, x0, x0 + 1].map((x) => [x, 6 * a * x + 2 * b]), 'Tanda berubah'), check: () => { for (let x = -10; x <= 10; x += 0.5) { if (Math.abs(6 * a * x + 2 * b) < 1e-9) return x; } return NaN; } });
  };
  SD.topic({ id: 'sma12-kalkulus', cls: 12, title: 'Limit dan turunan trigonometri lanjutan', blurb: 'Limit trigonometri, limit tak hingga, turunan trigonometri dan aturan rantai, kecekungan kurva', prereq: true,
    gen: (r, lv) => KX[r.pick(lv === 1 ? ['limtrig', 'turunan', 'limInf'] : ['limtrig', 'turunan', 'limInf', 'cekung'])](r, lv) });
  SD.materi('sma12-kalkulus', {
    intuisi: R`Tiga alat naik tingkat. **Limit trigonometri** $\lim_{u\to0}\frac{\sin u}u=1$ — sinus hampir sama dengan sudutnya (radian) di dekat nol. **Limit tak hingga**: saat $x\to\infty$, suku berpangkat tertinggi mendominasi. **Aturan rantai** — fungsi di dalam fungsi diturunkan "luar × dalam", termasuk $\sin(ax)$ dan $(ax+b)^n$. Turunan kedua mengukur **kecekungan**: $f''>0$ cekung ke atas, $f''<0$ cekung ke bawah, dan titik belok ada di tempat $f''$ berubah tanda.`,
    konteks: R`Dipakai pada gelombang dan getaran (turunan sinus dan kosinus), kecepatan dan percepatan, serta sketsa kurva (kecekungan menentukan bentuk grafik). **Prasyarat kalkulus**: bab limit trigonometri, limit di tak hingga dan asimtot, aturan rantai, dan uji turunan kedua yang sama persis dipakai dalam aplikasi ini; gradien dan turunan parsial memakai aturan rantai yang sama.`,
    rumus: [
      [R`\lim_{x\to0}\frac{\sin ax}{bx}=\frac ab,\qquad \lim_{x\to0}\frac{\tan ax}{bx}=\frac ab`, R`$x$ dalam radian.`],
      [R`\lim_{x\to\infty}\frac{a_nx^n+\cdots}{c_nx^n+\cdots}=\frac{a_n}{c_n}`, R`Pangkat tertinggi sama; pembilang lebih rendah → 0; lebih tinggi → tak hingga.`],
      [R`(\sin u)'=u'\cos u,\ \ (\cos u)'=-u'\sin u,\ \ (u^n)'=nu^{n-1}u'`, R`Aturan rantai.`],
      [R`f''>0\Rightarrow\text{cekung ke atas},\quad f''<0\Rightarrow\text{cekung ke bawah}`, R`Titik belok: $f''(x_0)=0$ **dan** $f''$ berubah tanda di $x_0$.`],
    ],
    contoh: [
      { judul: 'Limit dan rantai (pemanasan)', soal: R`Hitung $\lim_{x\to0}\frac{\sin3x}{2x}$ dan turunan $(2x+1)^3$ di $x=1$.`,
        grafik: SD.fig(tb(['x', 'sin3x/2x'], [['0,1', '1,4776'], ['0,01', '1,4998'], ['0,001', '1,5000']], 'Mendekati 1,5'), R`Nilai mendekati $\frac32$.`),
        langkah: [[R`\frac{\sin3x}{2x}=\frac32\cdot\frac{\sin3x}{3x}\to\frac32`, 'Samakan argumen dengan penyebut.'], [R`f'(x)=3(2x+1)^2\cdot2=6(2x+1)^2`, 'Luar × dalam.'], [R`f'(1)=6\cdot9=54`, 'Substitusi $x=1$.']], hasil: R`$\frac32$; $54$.`, cek: () => Math.abs(Math.sin(3e-6) / 2e-6 - 1.5) < 1e-6 && 6 * 9 === 54 },
      { judul: 'Limit tak hingga dan kecekungan (jebakan ujian)', soal: R`Hitung $\lim_{x\to\infty}\frac{3x^2+5x}{2x^2+1}$ dan cari titik belok $f(x)=x^3-6x^2+9x$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 5, ymin: -2, ymax: 6, free: true, items: [{ t: 'fn', f: (x) => x ** 3 - 6 * x * x + 9 * x, c: 'ln1' }, { t: 'pt', x: 2, y: 2, c: 'dot2', label: 'belok (2,2)' }] }), R`Titik belok di $x=2$; cekung berganti dari ∩ ke ∪.`),
        langkah: [[R`\frac{3+5/x}{2+1/x^2}\to\frac32`, 'Bagi dengan $x^2$; $\\frac1x\\to0$.'], [R`f'(x)=3x^2-12x+9,\quad f''(x)=6x-12`, 'Turunkan dua kali.'], [R`f''(x)=0\Rightarrow x=2`, 'Calon titik belok.'], [R`f''(1)=-6<0,\ f''(3)=6>0`, 'Tanda berubah → benar titik belok; $f(2)=8-24+18=2$.']], hasil: R`$\frac32$; titik belok $(2,2)$.`, cek: () => { const x = 1e9; return Math.abs((3 * x * x + 5 * x) / (2 * x * x + 1) - 1.5) < 1e-6 && 8 - 24 + 18 === 2 && 6 * 1 - 12 < 0 && 6 * 3 - 12 > 0; } },
    ],
    jebakan: [[R`$\frac{\sin 3x}{2x}\to1$.`, R`Faktor $\frac32$: argumen dan penyebut berbeda.`], [R`$(2x+1)^3$ diturunkan menjadi $3(2x+1)^2$ saja.`, R`Kalikan turunan dalam $2$.`], [R`$\lim_{x\to\infty}\frac{3x^2+5x}{2x^2+1}=\frac{8}{3}$.`, R`Hanya suku pangkat tertinggi: $\frac32$.`], [R`$f''(x_0)=0$ pasti titik belok.`, R`Harus ada perubahan tanda $f''$ ($x^4$ di 0 bukan titik belok).`]],
    pra: ['sma11-trigan', 'sma11-kalkulus', 'sma11-polinom'], lanjut: ['sma12-integral', 'lim-trig', 'tur-rantai'],
  });

  // ======================================================= sma12-integral
  KX.sifat = function (r, lv) {
    const A = r.int(2, 9), B = r.int(2, 9), C = r.int(1, 5), kind = r.pick(['sambung', 'linear', 'balik']);
    if (kind === 'sambung') return SD.num(r, { stem: 'Diketahui $\\int_0^2f(x)\\,dx=' + A + '$ dan $\\int_2^5f(x)\\,dx=' + B + '$. Nilai $\\int_0^5f(x)\\,dx$ adalah ….', ans: A + B, wrong: [[A * B, 'Interval yang bersambung **dijumlahkan**, bukan dikalikan.'], [Math.abs(A - B), 'Interval bersambung dijumlahkan.'], [A + B + 2, 'Tidak ada tambahan; hanya jumlahkan kedua bagian.'], [B, 'Itu hanya bagian $[2,5]$.']].filter((w) => w[0] !== A + B), okWhy: 'Benar. $\\int_0^5=\\int_0^2+\\int_2^5=' + A + '+' + B + '=' + (A + B) + '$.', intuition: 'Luas bertanda dapat **dipecah** di titik tengah: $\\int_a^bf=\\int_a^cf+\\int_c^bf$. Bayangkan memotong daerah menjadi dua bagian lalu menjumlahkan lagi.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Integral bisa dibayangkan sebagai luas. Luas dari 0 ke 5 bisa dipotong di $x=2$.',
    'Potongan pertama (0 sampai 2) bernilai ' + A + '.',
    'Potongan kedua (2 sampai 5) bernilai ' + B + '.',
    'Gabungkan: $' + A + '+' + B + '=' + (A + B) + '$.']; })(), hints: ['Sifat penjumlahan interval.', 'Titik tengah 2.'], plot: tb(['Interval', 'Nilai'], [['[0,2]', A], ['[2,5]', B], ['[0,5]', A + B]], 'Penjumlahan interval'), check: () => A + B });
    if (kind === 'linear') return SD.num(r, { stem: 'Diketahui $\\int_1^4f(x)\\,dx=' + A + '$. Nilai $\\int_1^4\\big(' + C + 'f(x)+2\\big)\\,dx$ adalah ….', ans: C * A + 6, wrong: [[C * A + 2, 'Konstanta $2$ diintegralkan terhadap lebar interval: $2\\times(4-1)=6$.'], [C * A, 'Suku konstanta $+2$ juga menyumbang $2\\cdot3=6$.'], [C * (A + 2), 'Konstanta tidak ikut dikali $C$; hitung terpisah.'], [A + 6, 'Faktor $' + C + '$ pada $f$ harus dikeluarkan.']].filter((w) => w[0] !== C * A + 6), okWhy: 'Benar. $' + C + '\\int f+\\int2\\,dx=' + C + '\\cdot' + A + '+2\\cdot3=' + (C * A + 6) + '$.', intuition: 'Integral bersifat **linear**: konstanta keluar, penjumlahan dipecah. $\\int_a^bc\\,dx=c(b-a)$ (luas persegi panjang).', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Integral penjumlahan boleh dipecah: $\\int(' + C + 'f+2)=' + C + '\\int f+\\int 2$.',
    'Bagian pertama: $' + C + '\\times' + A + '=' + C * A + '$.',
    'Bagian kedua: angka 2 sepanjang interval 1 sampai 4 (lebarnya $4-1=3$), jadi $2\\times3=6$.',
    'Jumlahkan: $' + C * A + '+6=' + (C * A + 6) + '$.']; })(), hints: ['Integral linear.', 'Konstanta × lebar.'], plot: tb(['Bagian', 'Nilai'], [['C∫f', C * A], ['∫2 dx', 6]], 'Linearitas'), check: () => C * A + 2 * (4 - 1) });
    return SD.num(r, { stem: 'Diketahui $\\int_2^7f(x)\\,dx=' + A + '$. Nilai $\\int_7^2f(x)\\,dx$ adalah ….', ans: -A, allowNeg: true, wrong: [[A, 'Menukar batas atas dan bawah **mengubah tanda**.'], [0, 'Itu hanya bila kedua batas sama.'], [1 / A, 'Bukan kebalikan; hanya tanda yang berubah.'], [A - 1, 'Hitungan meleset; hanya tanda yang berubah.']].filter((w) => w[0] !== -A), okWhy: 'Benar. $\\int_b^af=-\\int_a^bf=-' + A + '$.', intuition: 'Arah integral penting: menukar batas membalik tanda karena $F(a)-F(b)=-(F(b)-F(a))$.', steps: (() => { const kr = (v) => v < 0 ? '(' + v + ')' : '' + v; return ['Perhatikan batasnya terbalik: yang diketahui dari 2 ke 7, yang ditanya dari 7 ke 2.',
    'Aturannya: menukar batas atas dan bawah **mengubah tanda** integral.',
    'Jadi hasilnya $-' + A + '$.']; })(), hints: ['Sifat batas terbalik.', 'Hanya tanda.'], plot: tb(['Integral', 'Nilai'], [['∫₂⁷ f', A], ['∫₇² f', -A]], 'Batas terbalik'), check: () => -A });
  };
  SD.topic({ id: 'sma12-integral', cls: 12, title: 'Integral tentu, substitusi, dan luas daerah', blurb: 'Sifat integral tentu, teknik substitusi, luas daerah di antara kurva', prereq: true,
    gen: (r, lv) => KX[r.pick(lv === 1 ? ['sifat', 'luas', 'substitusi'] : ['sifat', 'luas', 'substitusi', 'substitusi'])](r, lv) });
  SD.materi('sma12-integral', {
    intuisi: R`**Integral tentu** $\int_a^bf$ adalah **luas bertanda** di bawah kurva: bagian di atas sumbu-$x$ positif, di bawah negatif. Ia bersifat linear, dapat dipecah di titik tengah, dan membalik tanda bila batas ditukar. Dihitung dengan **teorema dasar kalkulus** $\int_a^bf=F(b)-F(a)$. **Substitusi** adalah kebalikan aturan rantai: misalkan $u=g(x)$ sehingga $f(g(x))g'(x)dx=f(u)du$ (ubah juga batas). **Luas antara kurva** $=\int(\text{atas}-\text{bawah})dx$ di antara titik potong.`,
    konteks: R`Dipakai pada luas, volume, jarak dari kecepatan, kerja, dan peluang kontinu. **Prasyarat kalkulus**: seluruh bab **teknik integrasi** (substitusi, parsial), **aplikasi integral** (luas, volume), dan **jumlah Riemann**; substitusi di sini identik dengan yang dipakai di tingkat universitas.`,
    rumus: [
      [R`\int_a^bf=\int_a^cf+\int_c^bf,\qquad \int_b^af=-\int_a^bf`, R`Sifat penjumlahan interval dan batas terbalik.`],
      [R`\int_a^b\big(kf+g\big)=k\int_a^bf+\int_a^bg,\qquad \int_a^bc\,dx=c(b-a)`, R`Linearitas; $k$ konstanta.`],
      [R`\int f(g(x))g'(x)\,dx=\int f(u)\,du,\ u=g(x)`, R`Untuk integral tentu, ubah batas ke $u$.`],
      [R`L=\int_a^b\big(f_{\text{atas}}-f_{\text{bawah}}\big)dx`, R`$a,b$ titik potong; atas/bawah diperiksa pada $[a,b]$.`],
    ],
    contoh: [
      { judul: 'Sifat integral tentu (pemanasan)', soal: R`Diketahui $\int_0^2f=5$ dan $\int_2^6f=3$. Hitung $\int_0^6f$ dan $\int_0^6(2f+1)dx$.`,
        grafik: SD.fig(tb(['Interval', 'Nilai'], [['[0,2]', 5], ['[2,6]', 3], ['[0,6]', 8]], 'Penjumlahan interval'), R`Dipecah di $x=2$.`),
        langkah: [[R`\int_0^6f=5+3=8`, 'Pecah di titik tengah.'], [R`\int_0^6(2f+1)=2\cdot8+1\cdot(6-0)`, 'Linear: konstanta keluar; $\\int1\\,dx$ = lebar interval.'], [R`=16+6=22`, 'Jumlahkan kedua hasil bagian tersebut.']], hasil: R`$8$; $22$.`, cek: () => 5 + 3 === 8 && 2 * 8 + 6 === 22 },
      { judul: 'Substitusi dan luas (jebakan ujian)', soal: R`Hitung $\int_0^1 2x(x^2+1)^3dx$ dan luas antara $y=x^2$ dan $y=4x$.`,
        grafik: SD.fig(Fig.plane({ xmin: -1, xmax: 5, ymin: -1, ymax: 17, free: true, items: [{ t: 'fn', f: (x) => x * x, c: 'ln1' }, { t: 'line', m: 4, b: 0, c: 'ln3' }, { t: 'pt', x: 0, y: 0 }, { t: 'pt', x: 4, y: 16 }] }), R`Perpotongan di $x=0$ dan $x=4$.`),
        langkah: [[R`u=x^2+1,\ du=2x\,dx,\ u:1\to2`, 'Ubah batas bersamaan dengan variabel.'], [R`\int_1^2u^3du=\frac{2^4-1}4=\frac{15}4`, 'Anti-turunan lalu atas dikurangi bawah.'], [R`\int_0^4(4x-x^2)dx=32-\frac{64}3=\frac{32}3`, 'Atas dikurangi bawah di antara titik potong.'], [R`\frac{4^3}{6}=\frac{32}3`, 'Cek lewat rumus $\\frac{k^3}6$ ✓.']], hasil: R`$\frac{15}4$; $\frac{32}3$.`, cek: () => 15 / 4 === (16 - 1) / 4 && Math.abs(32 - 64 / 3 - 32 / 3) < 1e-12 },
    ],
    jebakan: [[R`Substitusi tanpa mengubah batas atau membalik ke $x$.`, R`Ubah batas ke $u$ atau kembalikan ke $x$.`], [R`Luas = $\int$(bawah − atas).`, R`Atas − bawah agar positif; periksa titik potong.`], [R`$\int_a^bc\,dx=c$.`, R`$c(b-a)$: konstanta kali lebar interval.`], [R`Menukar batas tidak mengubah nilai.`, R`$\int_b^af=-\int_a^bf$.`]],
    pra: ['sma12-kalkulus', 'sma11-kalkulus', 'sma11-polinom'], lanjut: ['int-substitusi', 'int-tentu', 'apl-luas'],
  });
})();

;
