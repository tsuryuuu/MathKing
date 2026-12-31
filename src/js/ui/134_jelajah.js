/* jelajah.js: kartu "Coba geser" di materi Limit dan Deret. Satu contoh per topik, berdiri sendiri (tidak butuh generator soal). */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, S, math } = U;
  const R = String.raw, sin = Math.sin;
  const deret = (n, suku) => { let s = 0; for (let i = 1; i <= n; i++) s += suku(i); return s; };
  const fakt = (n) => deret(n, (i) => Math.log(i)); // ln n!

  // dekat: x menjepit a dari dua sisi · jauh: x membesar · titik: x berjalan di selang
  // barisan: suku/jumlah parsial sampai N · hampir: kurva hampiran N suku
  const DATA = {
    'lim-substitusi': { jenis: 'dekat', tex: R`\lim_{x\to 2}(x^2-2x+3)=3`, f: (x) => x * x - 2 * x + 3, a: 2, kiri: 3, kanan: 3, x: [-1, 4], y: [0, 9], pesan: 'Fungsinya mulus, jadi limitnya sama dengan nilai di x = 2.' },
    'lim-faktor': { jenis: 'dekat', tex: R`\lim_{x\to 2}\frac{x^2-4}{x-2}=4`, f: (x) => (x * x - 4) / (x - 2), a: 2, kiri: 4, kanan: 4, x: [-1, 5], y: [0, 7], lubang: [4], pesan: 'Di x = 2 fungsinya bolong (0/0), tetapi kedua sisi tetap menuju 4.' },
    'lim-akar': { jenis: 'dekat', tex: R`\lim_{x\to 0}\frac{\sqrt{x+4}-2}{x}=\tfrac14`, f: (x) => (Math.sqrt(x + 4) - 2) / x, a: 0, kiri: 0.25, kanan: 0.25, x: [-3.5, 4], y: [0.15, 0.4], lubang: [0.25], pesan: 'Bentuk 0/0, dan kedua sisi menuju 0,25.' },
    'lim-trig': { jenis: 'dekat', tex: R`\lim_{x\to 0}\frac{\sin x}{x}=1`, f: (x) => sin(x) / x, a: 0, kiri: 1, kanan: 1, x: [-8, 8], y: [-0.4, 1.3], h0: 6, lubang: [1], pesan: 'x = 0 tidak boleh disubstitusi, tetapi nilainya merapat ke 1 (x dalam radian).' },
    'lim-e': { jenis: 'dekat', tex: R`\lim_{x\to 0}(1+x)^{1/x}=e\approx 2{,}71828`, f: (x) => Math.pow(1 + x, 1 / x), a: 0, kiri: Math.E, kanan: Math.E, x: [-0.6, 3], y: [1, 5], h0: 0.5, lubang: [Math.E], pesan: 'Kedua sisi merapat ke bilangan e.' },
    'lim-lhopital': { jenis: 'dekat', tex: R`\lim_{x\to 0}\frac{e^x-1-x}{x^2}=\tfrac12`, f: (x) => (Math.exp(x) - 1 - x) / (x * x), a: 0, kiri: 0.5, kanan: 0.5, x: [-3, 2], y: [0, 1.4], lubang: [0.5], pesan: 'Turunkan atas dan bawah dua kali, hasilnya sama: 0,5.' },
    'lim-kontinu': { jenis: 'dekat', tex: R`f(x)=x+1\ (x\ne 1),\quad f(1)=4`, f: (x) => x + 1, a: 1, kiri: 2, kanan: 2, x: [-2, 4], y: [-1, 5], lubang: [2], isi: 4, pesan: 'Limitnya 2 tetapi f(1) = 4, jadi fungsi ini tidak kontinu di x = 1.' },
    'lim-satu-sisi': { jenis: 'dekat', tex: R`f(x)=\begin{cases}x+1 & x<1\\ 4-x & x\ge 1\end{cases}`, f: (x) => (x < 1 ? x + 1 : 4 - x), a: 1, kiri: 2, kanan: 3, x: [-2, 4], y: [-1, 5], patah: true, lubang: [2], isi: 3, pesan: 'Kiri menuju 2, kanan menuju 3. Karena beda, limit dua sisinya tidak ada.' },
    'lim-apit': { jenis: 'dekat', tex: R`-x^2\le x^2\sin\tfrac1x\le x^2\ \Rightarrow\ \lim_{x\to 0}=0`, f: (x) => x * x * sin(1 / x), a: 0, kiri: 0, kanan: 0, x: [-0.6, 0.6], y: [-0.36, 0.36], h0: 0.5, apit: [(x) => x * x, (x) => -x * x], pesan: 'Kurvanya bergoyang, tetapi terjepit di antara dua parabola yang sama-sama menuju 0.' },
    'lim-asimtot': { jenis: 'dekat', tex: R`f(x)=\frac{1}{x-2}+1`, f: (x) => 1 / (x - 2) + 1, a: 2, x: [-1, 5], y: [-9, 11], patah: true, vl: 2, pesan: 'Kiri terjun ke −∞, kanan melesat ke +∞: garis x = 2 adalah asimtot tegak.' },
    'lim-tak-hingga': { jenis: 'jauh', tex: R`\lim_{x\to\infty}\frac{3x^2+x}{x^2+4}=3`, f: (x) => (3 * x * x + x) / (x * x + 4), L: 3, x: [0, 40], y: [0, 4] },
    'lim-ivt': { jenis: 'titik', tex: R`f(x)=x^3-x-1\ \text{pada}\ [1,2]`, f: (x) => x * x * x - x - 1, x: [1, 2], y: [-1.5, 5.5] },

    'lim-formal': { jenis: 'epsilon', tex: R`\lim_{x\to 1}(2x+1)=3`, f: (x) => 2 * x + 1, a: 1, L: 3, m: 2, x: [-0.5, 2.5], y: [0, 6], pesan: 'Sekecil apa pun ε, selalu ada δ = ε/2 yang menjaga grafik tetap di dalam pita.' },

    'apl-polar': { jenis: 'polar', tex: R`r=1+\cos\theta,\quad A=\tfrac12\int_0^{\theta}r^2\,d\theta`, x: [-2.2, 3.75], y: [-1.7, 1.7], nMax: 72, pesan: 'Daerah berwarna adalah luas yang sudah disapu jari-jari. Satu putaran penuh: 3π/2.' },
    'mul-vektor': { jenis: 'medan', tex: R`\mathbf F=\cos\varphi\,(x,y)+\sin\varphi\,(-y,x)`, x: [-3.5, 3.5], y: [-2, 2], pesan: 'φ = 0°: semua panah memancar (hanya divergensi). φ = 90°: semua panah memutar (hanya curl). Di antaranya, keduanya ada sekaligus.' },
    'pd-euler': { jenis: 'euler', tex: R`y'=y,\ y(0)=1\quad\Rightarrow\quad y=e^x`, f: Math.exp, x: [0, 2.1], y: [0, 8], nMax: 40, pesan: 'Makin banyak langkah (h makin kecil), jalur oranye makin menempel ke kurva asli.' },

    'der-barisan': { jenis: 'barisan', tex: R`a_n=\frac{2n+1}{n+3}\to 2`, suku: (n) => (2 * n + 1) / (n + 3), parsial: false, L: 2, nMax: 40, y: [0, 2.4], nama: 'suku ke-N' },
    'der-geometri': { jenis: 'barisan', tex: R`\sum_{n=1}^{\infty}\left(\tfrac12\right)^n=1`, suku: (n) => Math.pow(0.5, n), L: 1, nMax: 20, y: [0, 1.2] },
    'der-teleskop': { jenis: 'barisan', tex: R`\sum_{n=1}^{\infty}\frac{1}{n(n+1)}=1`, suku: (n) => 1 / (n * (n + 1)), L: 1, nMax: 30, y: [0, 1.2] },
    'der-uji': { jenis: 'barisan', tex: R`\sum\frac1n\ \text{(divergen)}\quad\text{vs}\quad\sum\frac1{n^2}=\frac{\pi^2}{6}`, suku: (n) => 1 / (n * n), L: Math.PI * Math.PI / 6, nMax: 60, y: [0, 5], banding: (n) => 1 / n, pesan: 'Titik oranye (1/n) terus naik tanpa batas, titik biru (1/n²) berhenti di bawah garis.' },
    'der-galat': { jenis: 'barisan', tex: R`\sum_{n=1}^{\infty}\frac{(-1)^{n+1}}{n}=\ln 2`, suku: (n) => (n % 2 ? 1 : -1) / n, L: Math.LN2, nMax: 40, y: [0, 1.1], galat: true },
    'der-rasio': { jenis: 'hampir', tex: R`\sum_{n=0}^{\infty}x^n=\frac{1}{1-x},\ |x|<1`, f: (x) => (x < 1 ? 1 / (1 - x) : NaN), g: (x, n) => 1 + deret(n, (i) => Math.pow(x, i)), x: [-1.6, 1.4], y: [-2, 8], nMax: 20, coba: 0.5, tol: 1e-4, batas: [-1, 1], pesan: 'Di dalam |x| < 1 kurvanya makin menempel; di luar itu malah makin liar. Jari-jarinya R = 1.' },
    'der-operasi': { jenis: 'hampir', tex: R`\sum_{n=1}^{\infty}n x^{n-1}=\frac{1}{(1-x)^2}`, f: (x) => (x < 1 ? 1 / ((1 - x) * (1 - x)) : NaN), g: (x, n) => deret(n, (i) => i * Math.pow(x, i - 1)), x: [-0.9, 0.9], y: [-1, 12], nMax: 20, coba: 0.4, tol: 1e-4, pesan: 'Hasil menurunkan deret geometri suku demi suku.' },
    'der-taylor': { jenis: 'hampir', tex: R`\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots`, f: sin, g: (x, n) => deret(n, (i) => (i % 2 ? 1 : -1) * Math.pow(x, 2 * i - 1) / Math.exp(fakt(2 * i - 1))), x: [-9, 9], y: [-2.5, 2.5], nMax: 10, coba: 2, tol: 1e-6, pesan: 'Tiap suku tambahan membuat polinomnya menempel pada sin x lebih jauh.' },
    'der-fourier': { jenis: 'hampir', tex: R`f(x)=\frac4\pi\sum_{k=1}^{\infty}\frac{\sin(2k-1)x}{2k-1}`, f: (x) => Math.sign(sin(x)), g: (x, n) => (4 / Math.PI) * deret(n, (k) => sin((2 * k - 1) * x) / (2 * k - 1)), x: [-6.3, 6.3], y: [-1.6, 1.6], nMax: 25, coba: Math.PI / 2, tol: 0.03, patahDi: Math.PI, pesan: 'Gelombang kotak tersusun dari sinus. Tonjolan di dekat loncatan tidak hilang (gejala Gibbs).' }
  };

  const fmt = (v, d = 5) => (Math.abs(v) >= 1e4 ? (v < 0 ? '−' : '') + Math.round(Math.abs(v)).toLocaleString('id-ID') : String(Number(v.toFixed(d)) || 0).replace('.', ',').replace('-', '−'));
  // suku (atau jumlah parsial) ke-1..N
  function nilai(d, N, suku = d.suku) { const hasil = []; let s = 0; for (let n = 1; n <= N; n++) { s = d.parsial === false ? suku(n) : s + suku(n); hasil.push(s); } return hasil; }
  U.jelajah = { DATA, nilai };

  function spek(d) {
    const o = { xmin: d.x ? d.x[0] : 0, xmax: d.x ? d.x[1] : d.nMax + 1, ymin: d.y[0], ymax: d.y[1], curves: [] };
    if (d.jenis === 'barisan') { o.xmin = 0; o.xmax = d.nMax + 1; if (d.L !== undefined) o.hlines = [{ y: d.L }]; return o; }
    if (d.jenis === 'polar') { o.curves.push({ param: (t) => [(1 + Math.cos(t)) * Math.cos(t), (1 + Math.cos(t)) * sin(t)], t0: 0, t1: 2 * Math.PI }); return o; }
    if (d.jenis === 'medan') return o;
    // putus di titik loncatan supaya tidak tergambar garis tegak palsu
    const celah = (o.xmax - o.xmin) / 250, patah = (x) => (d.patah && Math.abs(x - d.a) < celah) || (d.patahDi && Math.abs(x / d.patahDi - Math.round(x / d.patahDi)) * d.patahDi < celah);
    o.curves.push({ f: (x) => (patah(x) ? NaN : d.f(x)) });
    (d.apit || []).forEach((g) => o.curves.push({ f: g }));
    if (d.L !== undefined) o.hlines = [{ y: d.L }];
    const garis = d.vl !== undefined ? [d.vl] : d.batas || [];
    if (garis.length) o.vlines = garis.map((x) => ({ x }));
    return o;
  }

  function gambar(kotak) {
    const { d, peta } = kotak.jl, { sx, sy } = peta, k = Number(kotak.input.value);
    const bulat = (x, y, cls, r = 5) => (Number.isFinite(y) && y >= d.y[0] && y <= d.y[1] ? '<circle class="' + cls + '" cx="' + sx(x) + '" cy="' + sy(y) + '" r="' + r + '"/>' : '');
    let lapis = '', teks = '';
    if (d.jenis === 'dekat') {
      const h0 = d.h0 || (d.x[1] - d.x[0]) / 4, h = h0 * Math.pow(1e-4 / h0, k / 100), xl = d.a - h, xr = d.a + h, yl = d.f(xl), yr = d.f(xr);
      (d.lubang || []).forEach((y) => { lapis += bulat(d.a, y, 'jl-bolong'); });
      if (d.isi !== undefined) lapis += bulat(d.a, d.isi, 'gs-titik');
      lapis += bulat(xl, yl, 'gs-titik') + bulat(xr, yr, 'pt');
      teks = 'kiri: x = ' + fmt(xl) + ' → f ≈ ' + fmt(yl) + '\nkanan: x = ' + fmt(xr) + ' → f ≈ ' + fmt(yr);
    } else if (d.jenis === 'epsilon') {
      const eps = 1.6 * Math.pow(0.04 / 1.6, k / 100), dl = eps / d.m, garis = (x1, y1, x2, y2) => '<line class="jl-pita" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
      for (const s of [-1, 1]) lapis += garis(sx(d.x[0]), sy(d.L + s * eps), sx(d.x[1]), sy(d.L + s * eps)) + garis(sx(d.a + s * dl), sy(d.y[0]), sx(d.a + s * dl), sy(d.y[1]));
      lapis += bulat(d.a, d.L, 'gs-titik');
      teks = 'ε = ' + fmt(eps, 4) + ' (pita hasil ' + fmt(d.L) + ' ± ε)\nδ = ε/2 = ' + fmt(dl, 4) + ' (pita masukan ' + fmt(d.a) + ' ± δ)';
    } else if (d.jenis === 'polar') {
      const th = 2 * Math.PI * k / d.nMax, titik = (t) => [(1 + Math.cos(t)) * Math.cos(t), (1 + Math.cos(t)) * sin(t)], ke = (p) => sx(p[0]).toFixed(1) + ' ' + sy(p[1]).toFixed(1);
      let jalur = 'M' + ke([0, 0]);
      for (let i = 0; i <= k * 3; i++) jalur += 'L' + ke(titik(th * i / (k * 3)));
      const ujung = titik(th), r = 1 + Math.cos(th), luas = (1.5 * th + 2 * sin(th) + sin(2 * th) / 4) / 2;
      lapis = '<path class="jl-luas" d="' + jalur + 'Z"/>' + bulat(ujung[0], ujung[1], 'gs-titik');
      teks = 'θ = ' + Math.round(th * 180 / Math.PI) + '° → r = ' + fmt(r, 3) + '\nluas tersapu ≈ ' + fmt(luas, 4);
    } else if (d.jenis === 'medan') {
      const phi = (Math.PI / 2) * k / 100, a = Math.cos(phi), b = sin(phi), skala = 0.16, p = (x, y) => sx(x).toFixed(1) + ' ' + sy(y).toFixed(1);
      let jalur = '';
      for (let x = -3; x <= 3; x++) for (let y = -1.5; y <= 1.5; y += 0.75) {
        if (!x && !y) continue;
        const u = skala * (a * x - b * y), v = skala * (b * x + a * y), ex = x + u, ey = y + v, sudut = Math.atan2(v, u);
        const kepala = (s) => p(ex - 0.11 * Math.cos(sudut + s), ey - 0.11 * sin(sudut + s));
        jalur += 'M' + p(x, y) + 'L' + p(ex, ey) + 'M' + kepala(0.5) + 'L' + p(ex, ey) + 'L' + kepala(-0.5);
      }
      lapis = '<path class="jl-hampir" d="' + jalur + '"/>' + bulat(0, 0, 'gs-titik', 4);
      teks = 'φ = ' + Math.round(phi * 180 / Math.PI) + '°\ndivergensi = 2 cos φ = ' + fmt(2 * a, 2) + '\ncurl (arah z) = 2 sin φ = ' + fmt(2 * b, 2);
    } else if (d.jenis === 'euler') {
      const h = 2 / k; let y = 1, jalur = 'M' + sx(0) + ' ' + sy(1);
      for (let i = 1; i <= k; i++) { y += h * y; jalur += 'L' + sx(i * h).toFixed(1) + ' ' + sy(y).toFixed(1); }
      lapis = '<path class="jl-hampir" d="' + jalur + '"/>' + bulat(2, y, 'gs-titik');
      teks = k + ' langkah, h = ' + fmt(h, 4) + '\ny(2) ≈ ' + fmt(y, 4) + ' (asli ' + fmt(Math.exp(2), 4) + ')\ngalat: ' + fmt(Math.exp(2) - y, 4);
    } else if (d.jenis === 'jauh' || d.jenis === 'titik') {
      const x = d.jenis === 'jauh' ? d.x[1] * k / 100 : d.x[0] + (d.x[1] - d.x[0]) * k / 100, y = d.f(x);
      lapis = bulat(x, y, 'gs-titik');
      teks = 'x = ' + fmt(x, 3) + ' → f(x) ≈ ' + fmt(y) + (d.jenis === 'jauh' ? '\njarak ke ' + fmt(d.L) + ': ' + fmt(Math.abs(y - d.L)) : '\ntandanya ' + (y < 0 ? 'negatif' : y > 0 ? 'positif' : 'nol') + (y < 0 ? ', akar ada di sebelah kanan' : y > 0 ? ', akar ada di sebelah kiri' : ': ini akarnya'));
    } else if (d.jenis === 'barisan') {
      const s = nilai(d, k), akhir = s[k - 1];
      s.forEach((y, i) => { lapis += bulat(i + 1, y, 'gs-titik', d.nMax > 45 ? 3 : 4); });
      teks = 'N = ' + k + ' → ' + (d.nama || 'jumlah N suku') + ' ≈ ' + fmt(akhir);
      if (d.banding) { const t = nilai(d, k, d.banding); t.forEach((y, i) => { lapis += bulat(i + 1, y, 'pt', 3); }); teks = 'N = ' + k + '\nΣ 1/n² ≈ ' + fmt(akhir) + '\nΣ 1/n ≈ ' + fmt(t[k - 1]); }
      else teks += '\njarak ke limit: ' + fmt(Math.abs(d.L - akhir));
      if (d.galat) teks += '\nbatas galat (suku berikutnya): ' + fmt(1 / (k + 1));
    } else {
      let jalur = '', pena = false;
      for (let i = 0; i <= 360; i++) {
        const x = d.x[0] + (d.x[1] - d.x[0]) * i / 360, y = d.g(x, k), luas = d.y[1] - d.y[0];
        if (!(y > d.y[0] - luas && y < d.y[1] + luas)) { pena = false; continue; }
        jalur += (pena ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(y).toFixed(1); pena = true;
      }
      lapis = '<path class="jl-hampir" d="' + jalur + '"/>';
      teks = 'N = ' + k + ' suku\ngaris oranye = hampiran, biru = fungsi asli\ndi x = ' + fmt(d.coba, 3) + ': hampiran ' + fmt(d.g(d.coba, k)) + ', asli ' + fmt(d.f(d.coba));
    }
    kotak.lapis.innerHTML = lapis; kotak.hasil.textContent = teks;
  }

  const LABEL = { medan: 'Geser dari memancar ke berputar', polar: 'Geser untuk memutar sudut θ', euler: 'Geser banyak langkah', epsilon: 'Geser untuk memperkecil ε', dekat: 'Geser untuk mendekatkan x ke titiknya', jauh: 'Geser x makin jauh ke kanan', titik: 'Geser x di dalam selang', barisan: 'Geser banyak suku N', hampir: 'Geser banyak suku N' };

  function pasang(artikel, id) {
    const d = DATA[id], o = spek(d), svg = U.plotSVG(o), nomor = Number((svg.match(/data-plot="(\d+)"/) || [])[1]), peta = U.grafik.get(nomor);
    const suku = ['barisan', 'hampir', 'polar', 'euler'].includes(d.jenis), awal = { hampir: 2, barisan: 4, polar: 24, euler: 4 }[d.jenis] || 20;
    const kotak = document.createElement('div'); kotak.className = 'jelajah';
    const catatan = d.pesan || (d.jenis === 'jauh' ? 'Makin jauh x, kurvanya makin merapat ke garis putus-putus.' : d.jenis === 'titik' ? 'f(1) negatif dan f(2) positif, jadi ada akar di antaranya.' : 'Garis putus-putus adalah limitnya.');
    kotak.innerHTML = '<h3>Coba geser</h3><div class="formula">' + math(d.tex, true) + '</div><div class="plotbox">' + svg + '<div class="geser jl"><label for="jl-' + id + '">' + LABEL[d.jenis] + '</label><input type="range" id="jl-' + id + '" min="' + (suku ? 1 : 0) + '" max="' + (suku ? d.nMax : 100) + '" step="1" value="' + awal + '"><output></output></div></div><p class="cap">' + U.esc(catatan) + '</p>';
    const lead = artikel.querySelector('p.lead'); if (lead) lead.after(kotak); else artikel.prepend(kotak);
    const elSvg = $('svg.plot', kotak), lapis = document.createElementNS('http://www.w3.org/2000/svg', 'g'); lapis.setAttribute('class', 'jl-lapis'); lapis.setAttribute('clip-path', 'url(#' + peta.klip + ')'); elSvg.appendChild(lapis);
    const atur = $('.jl', kotak);
    Object.assign(atur, { jl: { d, peta }, lapis, input: $('input', atur), hasil: $('output', atur) });
    gambar(atur);
  }

  function hias() {
    if (S.view !== 'materi') return;
    const id = S.readTopic || (S.scope.type === 'topic' ? S.scope.id : ''), artikel = $('#view article.card.mat');
    if (DATA[id] && artikel && !$('.jelajah', artikel)) pasang(artikel, id);
  }
  U.kait.jelajah = hias;
  document.addEventListener('input', (e) => { const k = e.target.closest && e.target.closest('.geser.jl'); if (k) gambar(k); });
})();
