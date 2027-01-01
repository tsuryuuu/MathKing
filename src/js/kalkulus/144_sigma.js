/* sigma.js: latihan khusus notasi sigma sebagai bekal jumlah Riemann (Kalkulus pertemuan 10). */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, R = String.raw, tb = SM.tb;
  const jumlah = (a, b, f) => { let t = 0; for (let k = a; k <= b; k++) t += f(k); return t; };
  const sig = (a, b, isi, k = 'k') => R`\sum_{` + k + '=' + a + '}^{' + b + '}' + isi;
  const suku = (c, v) => (c === 0 ? '' : (c < 0 ? '-' : '+') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v);
  const lin = (m, c, k = 'k') => (m === 1 ? '' : m === -1 ? '-' : m) + k + suku(c, '');
  const IN = 'Notasi $\\sum$ hanyalah perintah singkat: **ganti** $k$ dengan setiap bilangan dari batas bawah sampai batas atas, lalu **jumlahkan** semuanya.';
  const IDX = ['k', 'i', 'j'];

  const SG = {
    hitung(r, lv) {
      const k = r.pick(IDX), a = lv === 1 ? 1 : r.int(0, 4), b = a + r.int(3, lv === 1 ? 5 : 7), m = r.nz(lv === 1 ? 1 : -4, 6), c = r.int(-6, 8), ans = jumlah(a, b, (x) => m * x + c);
      const isi = Array.from({ length: b - a + 1 }, (_, i) => m * (a + i) + c);
      return SD.num(r, { stem: 'Nilai dari $' + sig(a, b, '(' + lin(m, c, k) + ')', k) + '$ adalah ….', ans, allowNeg: true,
        wrong: [[ans - (m * b + c), 'Suku terakhir belum ikut dijumlahkan.'], [m * b + c, 'Itu hanya suku terakhir.'], [ans - c * (b - a), 'Konstanta dijumlahkan di setiap suku, bukan sekali saja.'], [ans + m * (a - 1) + c, 'Batas bawahnya $' + a + '$, periksa suku pertama.']],
        okWhy: 'Benar.', intuition: IN, steps: ['Sukunya: $' + isi.map((v) => (v < 0 ? '(' + v + ')' : v)).join('+') + '$.', 'Jumlahnya $' + ans + '$.'], hints: ['Tulis dulu suku-sukunya.', 'Banyak sukunya $' + b + '-' + a + '+1$.'],
        check: () => { const n = b - a + 1; return (n * (isi[0] + isi[n - 1])) / 2; } });
    },
    rumus(r, lv) {
      const p = r.pick(lv === 1 ? [1] : lv === 2 ? [1, 2] : [2, 3]), n = r.int(p === 1 ? 10 : 5, p === 1 ? 100 : p === 2 ? 45 : 30);
      const s1 = (n * (n + 1)) / 2, ans = p === 1 ? s1 : p === 2 ? (n * (n + 1) * (2 * n + 1)) / 6 : s1 * s1;
      const f = p === 1 ? R`\dfrac{n(n+1)}{2}` : p === 2 ? R`\dfrac{n(n+1)(2n+1)}{6}` : R`\left(\dfrac{n(n+1)}{2}\right)^{2}`;
      return SD.num(r, { stem: 'Nilai dari $' + sig(1, n, p === 1 ? 'k' : 'k^{' + p + '}') + '$ adalah ….', ans,
        wrong: [[p === 1 ? n * (n + 1) : p === 2 ? s1 * s1 : (n * (n + 1) * (2 * n + 1)) / 6, p === 1 ? 'Lupa dibagi dua.' : 'Itu rumus untuk pangkat lain.'], [p === 1 ? (n * n) / 2 : p === 2 ? s1 : s1, 'Rumusnya tidak sesuai pangkat.'], [ans - n ** p, 'Suku terakhir belum ikut.'], [ans + (n + 1) ** p, 'Kelebihan satu suku.']],
        okWhy: 'Benar.', intuition: 'Untuk $n$ besar tidak perlu menjumlahkan satu per satu: ada rumus tertutupnya.', steps: ['Pakai $' + f + '$ dengan $n=' + n + '$.', 'Hasilnya $' + ans + '$.'], hints: ['Perhatikan pangkat $k$.', 'Masukkan $n=' + n + '$ ke rumus.'],
        check: () => jumlah(1, n, (x) => x ** p) });
    },
    sifat(r, lv) {
      const n = r.int(5, 30), A = r.int(-20, 60), B = r.int(-20, 60), p = r.nz(-4, 5), q = r.nz(-4, 5), c = lv === 1 ? 0 : r.nz(-6, 8), ans = p * A + q * B + c * n;
      const isi = (p === 1 ? '' : p === -1 ? '-' : p) + 'a_k' + suku(q, 'b_k') + suku(c, '');
      return SD.num(r, { stem: 'Diketahui $' + sig(1, n, 'a_k') + '=' + A + '$ dan $' + sig(1, n, 'b_k') + '=' + B + '$. Nilai $' + sig(1, n, '(' + isi + ')') + '$ adalah ….', ans, allowNeg: true,
        wrong: [[p * A + q * B + c, 'Konstanta dijumlahkan sebanyak $' + n + '$ kali.'], [p * A - q * B + c * n, 'Periksa tanda di depan $b_k$.'], [A + B + c * n, 'Koefisiennya belum dikalikan.'], [(p + q) * (A + B) + c * n, 'Tiap sigma dikalikan koefisiennya sendiri.']],
        okWhy: 'Benar.', intuition: 'Sigma bisa dipecah per suku, dan pengali tetap boleh dikeluarkan.',
        steps: ['Pecah: $' + p + R`\sum a_k` + suku(q, R`\sum b_k`) + suku(c, R`\sum 1`) + '$.', R`$\sum_{k=1}^{` + n + '}1=' + n + '$.', 'Hasilnya $' + ans + '$.'], hints: ['Keluarkan pengalinya.', 'Menjumlahkan konstanta $c$ sebanyak $n$ kali memberi $cn$.'],
        check: () => { const a = (k) => (k === 1 ? A : 0), b = (k) => (k === n ? B : 0); return jumlah(1, n, (k) => p * a(k) + q * b(k) + c); } });
    },
    bentuk(r, lv) {
      const n = r.int(4, lv === 1 ? 6 : 9), kuadrat = lv === 3 && r.chance(0.6), m = kuadrat ? 1 : r.int(2, 7), c = r.nz(-1, lv === 1 ? 5 : 9);
      const f = (k) => (kuadrat ? k * k + c : m * k + c), isi = kuadrat ? 'k^2' + suku(c, '') : lin(m, c);
      const deret = [f(1), f(2), f(3)].join('+') + R`+\dots+` + f(n);
      const bad = [[sig(1, n, '(' + (kuadrat ? 'k' + suku(c, '') : lin(c === 0 ? 1 : c, m)) + ')'), 'Coba masukkan $k=1$ dan $k=2$, hasilnya tidak cocok.'], [sig(1, n - 1, '(' + isi + ')'), 'Suku terakhir belum tercakup.'], [sig(0, n, '(' + isi + ')'), 'Ada satu suku tambahan di depan.'], [sig(1, f(n), '(' + isi + ')'), 'Batas atas adalah nomor suku terakhir, bukan nilainya.']];
      return SD.mc(r, { stem: 'Deret $' + deret + '$ dalam notasi sigma adalah ….', ok: { tex: sig(1, n, '(' + isi + ')'), why: 'Benar. Suku pertama, kedua, dan terakhirnya cocok.' }, bad: bad.map(([tex, why]) => ({ tex, why })), accept: null,
        intuition: IN + ' Untuk arah sebaliknya, cari pola suku ke-$k$.', steps: ['Suku ke-$k$ adalah $' + isi + '$.', 'Suku terakhir $' + f(n) + '$ terjadi saat $k=' + n + '$.'], hints: ['Lihat selisih antar suku.', 'Cek $k=1$ pada tiap pilihan.'],
        check: () => jumlah(1, n, f) === (kuadrat ? (n * (n + 1) * (2 * n + 1)) / 6 : (m * n * (n + 1)) / 2) + c * n });
    },
    riemann(r, lv) {
      const n = r.pick(lv < 3 ? [2, 4, 5] : [4, 5, 8, 10]), dx = r.pick([1, 2, 3]), b = n * dx, m = r.int(1, 5), c = r.int(0, 6), kanan = r.chance(0.5), kuad = lv === 3 && r.chance(0.5);
      const f = (x) => (kuad ? x * x + c : m * x + c), fx = kuad ? 'x^2' + suku(c, '') : lin(m, c, 'x');
      const total = (geser) => jumlah(1, n, (i) => f((i - geser) * dx) * dx), ans = total(kanan ? 0 : 1);
      return SD.num(r, { stem: 'Jumlah Riemann ' + (kanan ? '**ujung kanan**' : '**ujung kiri**') + ' untuk $f(x)=' + fx + '$ pada $[0,' + b + ']$ dengan $n=' + n + '$ selang sama lebar adalah ….', ans,
        wrong: [[total(kanan ? 1 : 0), 'Ujung yang dipakai tertukar.'], [ans / dx, 'Lebar selang $\\Delta x=' + dx + '$ belum dikalikan.'], [f(b) * b, 'Itu satu persegi panjang besar.'], [ans + f(0) * dx, 'Banyak persegi panjangnya tepat $' + n + '$.']],
        okWhy: 'Benar.', intuition: 'Luas di bawah kurva didekati dengan deretan persegi panjang: tinggi dikali lebar, lalu dijumlahkan.',
        steps: [R`$\Delta x=\dfrac{` + b + '}{' + n + '}=' + dx + '$.', 'Titik sampel: $x_i=' + (kanan ? dx + 'i' : dx + '(i-1)') + '$.', R`$\sum_{i=1}^{` + n + R`}f(x_i)\,\Delta x=` + ans + '$.'], hints: ['Hitung lebar tiap selang.', 'Ujung kiri mulai dari $x=0$.'],
        check: () => { let t = 0; for (let x = kanan ? dx : 0; x <= (kanan ? b : b - dx); x += dx) t += f(x); return t * dx; } });
    },
  };

  KC.register({ id: 'int-sigma', group: 'integral', title: 'Notasi sigma', blurb: 'Membaca, menulis, dan menghitung $\\sum$ sebagai bekal jumlah Riemann', materi: { ringkas: 'Notasi $\\sum$ menyingkat penjumlahan panjang.' },
    gen: (r, lv) => SG[r.pick(lv === 1 ? ['hitung', 'rumus', 'sifat', 'bentuk'] : lv === 2 ? ['hitung', 'rumus', 'sifat', 'bentuk', 'riemann'] : ['rumus', 'sifat', 'bentuk', 'riemann'])](r, lv) });

  SD.materi('int-sigma', {
    intuisi: R`**Sigma** ($\sum$) adalah perintah "jumlahkan". Angka di bawah menyatakan mulai dari mana, angka di atas sampai mana, dan rumus di kanannya bentuk tiap suku. Mirip perulangan $\texttt{for}$ yang menambahkan ke satu penampung.`,
    konteks: R`Jumlah Riemann dan definisi integral tentu, deret tak hingga, statistika, serta analisis perulangan pada algoritma.`,
    rumus: [
      [R`\sum_{k=1}^{n}k=\frac{n(n+1)}{2}`, R`Jumlah bilangan asli pertama.`, 'Pangkat satu'],
      [R`\sum_{k=1}^{n}k^2=\frac{n(n+1)(2n+1)}{6}`, R`Jumlah kuadrat.`, 'Pangkat dua'],
      [R`\sum_{k=1}^{n}k^3=\left(\frac{n(n+1)}{2}\right)^{2}`, R`Kuadrat dari jumlah pangkat satu.`, 'Pangkat tiga'],
      [R`\sum (p\,a_k+c)=p\sum a_k+cn`, R`Sigma bisa dipecah dan pengali dikeluarkan.`, 'Sifat linear'],
    ],
    contoh: [
      { judul: 'Membaca sigma', soal: R`Hitung $\sum_{k=1}^{4}(2k+1)$.`, grafik: SD.fig(tb(['k', '1', '2', '3', '4'], [['2k+1', 3, 5, 7, 9]], 'Tiap kolom satu suku'), R`Jumlahkan baris bawah.`),
        langkah: [[R`k=1,2,3,4`, 'Daftar nilai k.'], [R`3+5+7+9`, 'Masukkan ke rumus suku.'], [R`24`, 'Jumlahkan.']], hasil: R`$24$`, cek: () => jumlah(1, 4, (k) => 2 * k + 1) === 24 },
      { judul: 'Memakai rumus', soal: R`Hitung $\sum_{k=1}^{10}(k^2+2)$.`, grafik: SD.fig(tb(['bagian', 'nilai'], [['jumlah k²', 385], ['jumlah 2', 20]], 'Dipecah menjadi dua'), R`Totalnya 405.`),
        langkah: [[R`\sum k^2+\sum 2`, 'Pecah sigma.'], [R`\frac{10\cdot11\cdot21}{6}+2\cdot10`, 'Pakai rumus.'], [R`385+20=405`, 'Jumlahkan.']], hasil: R`$405$`, cek: () => jumlah(1, 10, (k) => k * k + 2) === 405 },
    ],
    jebakan: [[R`$\sum_{k=1}^{n}5=5$.`, R`Konstanta dijumlahkan $n$ kali: $5n$.`], [R`$\sum a_kb_k=\sum a_k\sum b_k$.`, R`Sigma tidak bisa dipecah pada perkalian.`], [R`Banyak suku dari $k=a$ sampai $b$ adalah $b-a$.`, R`Yang benar $b-a+1$.`]],
    pra: ['sma11-barisan'], lanjut: ['int-riemann'],
  });
})();
