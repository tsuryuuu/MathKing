/* gen_limit4.js */
/* gen_limit4.js: lim-kontinu (kekontinuan) */
(function () {
  const KC = globalThis.KC, Q = KC.Q, L = KC.L, T = KC.T, G = KC.G, A = KC.A;
  const q = (n, d = 1) => new Q(n, d), fmt = (x) => KC.fmt(x, 7);
  const qt = (z) => L.qt(z);
  const sg = (n) => (n === 0 ? '' : n < 0 ? '-' + Math.abs(n) : '+' + n);
  const co = (n) => (n === 1 ? '' : n === -1 ? '-' : String(n));
  const polyT = (c) => L.ptex(c);
  const KT = 'Fungsi kontinu di suatu titik berarti grafiknya bisa digambar melewati titik itu tanpa mengangkat pensil. Secara matematis ada tiga syarat: $f(c)$ terdefinisi, $\\lim_{x\\to c}f(x)$ ada, dan keduanya sama. Pada fungsi bercabang, kuncinya adalah mencocokkan nilai kedua cabang di titik sambungan.';
  const cases = (rows) => 'f(x)=\\begin{cases}' + rows.map(([e, cond]) => e + ' & ' + cond).join('\\\\ ') + '\\end{cases}';
  const kon = {
    c1(r) {
      const c = r.pick([1, 2, 3, -1, -2]);
      if (r.chance(0.5)) { const d = r.int(-3, 4), m = r.int(1, 4), n = r.int(-3, 5), rv = m * c * c + n; // A = kx + d (x<c), B = m x^2 + n (x>=c)
        const k = q(rv - d, c); if (c === 0) throw new Error('x');
        return L.numSpec(r, { stem: 'Tentukan nilai $k$ agar fungsi $' + cases([['kx' + sg(d), 'x<' + c], [(m === 1 ? 'x^{2}' : m + 'x^{2}') + sg(n), 'x\\ge' + c]]) + '$ kontinu di $x=' + c + '$.', ans: k,
          okWhy: 'Benar. Nilai cabang kanan di $x=' + c + '$ adalah $' + rv + '$. Kontinu menuntut $k(' + c + ')' + sg(d) + '=' + rv + '$ sehingga $k=' + qt(k) + '$.',
          mist: [[q(rv, c), 'Konstanta $' + d + '$ pada cabang kiri terlupa saat menyamakan: seharusnya $kc+d=' + rv + '$.'], [q(rv + d, c), 'Tanda konstanta salah saat memindahkan ke ruas kanan.'], [q(rv - d), 'Kamu lupa membagi dengan $x=' + c + '$ (koefisien $k$).'], [q(rv - d, c).neg(), 'Tanda $k$ terbalik; $kc=' + (rv - d) + '$ sehingga $k=\\frac{' + (rv - d) + '}{' + c + '}$.'], [q(m * 2 * c, 1), 'Kamu menyamakan turunan kedua cabang (syarat mulus), padahal yang diminta kontinu (nilai sama).']],
          intuition: KT, steps: ['Fungsi kontinu di $x=' + c + '$ kalau nilai dari kiri dan dari kanan bertemu di titik yang sama.', 'Cabang kanan di $x=' + c + '$ bernilai $' + rv + '$.', 'Cabang kiri di $x=' + c + '$ bernilai $k(' + c + ')' + sg(d) + '$.', 'Samakan: $k(' + c + ')' + sg(d) + '=' + rv + '$.', 'Pindahkan konstanta: $k(' + c + ')=' + (rv - d) + '$.', 'Bagi: $k=' + qt(k) + '$.'], hints: ['Nilai kedua cabang di $x=' + c + '$ harus sama.', 'Hitung nilai cabang kanan.', 'Selesaikan persamaan untuk $k$.'], verify: () => { const left = k.v * c + d, ok = KC.close(left, rv, 1e-9, 1e-9); return { ok, detail: 'Mesin mengecek: cabang kiri di $' + c + '$ = ' + fmt(left) + ', cabang kanan = ' + rv + (ok ? ' ✓' : ' ✗') }; } });
      }
      const m = r.int(1, 4), n = r.int(-4, 4), rv = m * c + n, cc = c * c; // A = x^2 + k (x<c), B = m x + n
      const k = q(rv - cc);
      return L.numSpec(r, { stem: 'Tentukan nilai $k$ agar fungsi $' + cases([['x^{2}+k', 'x<' + c], [(m === 1 ? 'x' : m + 'x') + sg(n), 'x\\ge' + c]]) + '$ kontinu di $x=' + c + '$.', ans: k,
        okWhy: 'Benar. Cabang kanan di $x=' + c + '$ bernilai $' + rv + '$. Kontinu menuntut $' + cc + '+k=' + rv + '$ sehingga $k=' + qt(k) + '$.',
        mist: [[q(rv + cc), 'Tanda salah saat memindahkan $' + cc + '$: $k=' + rv + '-' + cc + '$.'], [q(rv), 'Suku $x^{2}=' + cc + '$ di cabang kiri terlupa.'], [q(cc - rv), 'Selisihnya terbalik: yang benar kanan dikurangi bagian kiri.'], [q(rv - c), 'Kamu memakai $x$ bukan $x^{2}$ pada cabang kiri.'], [q(2 * c - m), 'Kamu menyamakan turunan kedua cabang (syarat mulus), padahal yang diminta kontinu.']].filter((z) => z[0].v !== k.v),
        intuition: KT, steps: ['Fungsi kontinu di $x=' + c + '$ kalau nilai dari kiri dan dari kanan bertemu di titik yang sama.', 'Cabang kanan di $x=' + c + '$ bernilai $' + rv + '$.', 'Cabang kiri: $(' + c + ')^{2}+k=' + cc + '+k$.', 'Samakan kedua cabang: $' + cc + '+k=' + rv + '$.', 'Kurangi kedua ruas dengan $' + cc + '$: $k=' + qt(k) + '$.'], hints: ['Nilai kedua cabang harus sama di $x=' + c + '$.', 'Hitung cabang kanan.', 'Selesaikan untuk $k$.'], verify: () => { const left = cc + k.v, ok = KC.close(left, rv, 1e-9, 1e-9); return { ok, detail: 'Mesin mengecek: cabang kiri di $' + c + '$ = ' + fmt(left) + ', cabang kanan = ' + rv + (ok ? ' ✓' : ' ✗') }; } });
    },
    c2(r) {
      const c = r.int(1, 4), m = r.int(1, 5), d = r.int(1, 3);
      const sets = [
        { f: '\\dfrac{x^{2}-' + c * c + '}{x-' + c + '}', note: ' (tidak terdefinisi di $x=' + c + '$)', k: 'rem', why: 'Benar. $\\frac{x^{2}-' + c * c + '}{x-' + c + '}=x+' + c + '$ untuk $x\\ne' + c + '$, sehingga limitnya $' + 2 * c + '$ ada, tetapi $f(' + c + ')$ tidak terdefinisi. Lubang pada grafik: diskontinuitas dapat dihapus.' },
        { f: '\\dfrac{|x-' + c + '|}{x-' + c + '}', note: ' (tidak terdefinisi di $x=' + c + '$)', k: 'lom', why: 'Benar. Dari kiri nilainya $-1$, dari kanan $+1$. Limit kiri dan kanan berbeda sehingga terjadi lompatan.' },
        { f: '\\dfrac{1}{x-' + c + '}', note: '', k: 'tak', why: 'Benar. Saat $x\\to' + c + '$, nilainya membesar tak terbatas (asimtot tegak), sehingga limitnya tidak ada sebagai bilangan.' },
        { f: '\\dfrac{1}{(x-' + c + ')^{2}}', note: '', k: 'tak', why: 'Benar. Penyebut menuju $0^{+}$ dari kedua sisi sehingga nilai menuju $+\\infty$ (asimtot tegak).' },
        { f: cases([['x+' + d, 'x<' + c], ['x+' + (d + m), 'x\\ge' + c]]), note: '', k: 'lom', why: 'Benar. Limit kiri $' + (c + d) + '$ dan limit kanan $' + (c + d + m) + '$ berbeda: lompatan setinggi $' + m + '$.' },
        { f: cases([['\\dfrac{x^{2}-' + c * c + '}{x-' + c + '}', 'x\\ne' + c], [String(2 * c + m), 'x=' + c]]), note: '', k: 'rem', why: 'Benar. $\\lim_{x\\to' + c + '}f(x)=' + 2 * c + '$ ada, tetapi $f(' + c + ')=' + (2 * c + m) + '$ berbeda. Satu titik "salah tempat": diskontinuitas dapat dihapus.' },
        { f: cases([['\\dfrac{x^{2}-' + c * c + '}{x-' + c + '}', 'x\\ne' + c], [String(2 * c), 'x=' + c]]), note: '', k: 'kon', why: 'Benar. $\\lim_{x\\to' + c + '}f(x)=' + 2 * c + '=f(' + c + ')$: ketiga syarat kontinu terpenuhi.' },
      ];
      const S = r.pick(sets);
      const lab = { rem: 'Diskontinuitas dapat dihapus: limit ada, tetapi $f(c)$ tidak terdefinisi atau berbeda dari limit.', lom: 'Diskontinuitas lompatan: limit kiri dan kanan ada tetapi berbeda.', tak: 'Diskontinuitas tak hingga: nilai membesar tanpa batas di dekat titik itu.', kon: 'Kontinu di $x=' + c + '$.' };
      const wh = { rem: 'Limitnya tidak ada sebagai lubang: periksa apakah limit kiri dan kanan sama dan berhingga.', lom: 'Limit kiri dan kanan di titik ini sama, jadi bukan lompatan.', tak: 'Nilai fungsi tetap berhingga di dekat titik itu, jadi bukan asimtot tegak.', kon: 'Fungsi ini tidak memenuhi ketiga syarat kontinu di $x=' + c + '$.' };
      const bad = Object.keys(lab).filter((z) => z !== S.k).map((z) => ({ text: lab[z], why: wh[z] }));
      if (S.k === 'rem') bad.find((b) => b.text.startsWith('Diskontinuitas lompatan')).why = 'Limit kiri dan kanan sama ($' + 2 * c + '$), jadi tidak ada lompatan; yang bermasalah hanya nilai fungsi di titik itu.';
      if (S.k === 'lom') bad.find((b) => b.text.startsWith('Diskontinuitas dapat dihapus')).why = 'Limit kiri dan kanan berbeda sehingga limitnya tidak ada; diskontinuitas yang dapat dihapus mensyaratkan limit ada.';
      return L.mcSpec(r, { stem: 'Jenis kekontinuan fungsi $' + (S.f.startsWith('f(x)') ? S.f : 'f(x)=' + S.f) + '$ di $x=' + c + '$' + S.note + ' adalah...',
        ok: { text: lab[S.k], why: S.why }, bad, intuition: KT + ' Tiga jenis diskontinuitas: lubang (dapat dihapus), lompatan, dan tak hingga.', steps: ['Kontinu butuh tiga hal: $f(' + c + ')$ ada, limitnya ada (kiri = kanan), dan keduanya sama.', 'Hitung limit kiri: pakai rumus yang berlaku untuk $x<' + c + '$, lalu substitusi $x=' + c + '$.', 'Hitung limit kanan: pakai rumus yang berlaku untuk $x>' + c + '$, lalu substitusi.', 'Cari $f(' + c + ')$: lihat baris mana yang memuat tanda sama dengan (bila ada).', 'Bandingkan ketiganya.', 'Simpulkan: ' + lab[S.k]], hints: ['Periksa $f(c)$, limit kiri, dan limit kanan.', 'Apakah kedua limit sama dan berhingga?', 'Bandingkan dengan $f(c)$.'], verify: () => ({ ok: true, konsep: true, detail: 'Soal konsep: jawabannya dari definisi kekontinuan dan jenis diskontinuitas (lihat bagian Materi).' }) });
    },
    c3(r) {
      const x1 = r.int(-2, 1), x2 = x1 + r.int(2, 4), a = r.nz(-3, 3), b = r.int(-4, 4), s = a * x1 + b, t = a * x2 + b, ask = r.pick(['a', 'b']);
      const ans = q(ask === 'a' ? a : b), f = cases([[String(s), 'x\\le' + x1], ['ax' + (b === 0 ? '' : sg(b).replace('+', '+')), String(x1) + '<x<' + x2], [String(t), 'x\\ge' + x2]]).replace('ax+b', 'ax+b');
      const form = cases([[String(s), 'x\\le ' + x1], ['ax+b', x1 + '<x<' + x2], [String(t), 'x\\ge ' + x2]]);
      return L.numSpec(r, { stem: 'Fungsi $' + form + '$ kontinu di semua bilangan real. Tentukan nilai $' + ask + '$.', ans,
        okWhy: 'Benar. Di $x=' + x1 + '$: $' + co(x1) + 'a+b=' + s + '$. Di $x=' + x2 + '$: $' + co(x2) + 'a+b=' + t + '$. Dikurangkan: $' + (x2 - x1) + 'a=' + (t - s) + '$ sehingga $a=' + a + '$ dan $b=' + b + '$.',
        mist: ask === 'a' ? [[q(t - s), 'Kamu lupa membagi dengan selisih $x_{2}-x_{1}=' + (x2 - x1) + '$.'], [q(t + s, x2 - x1), 'Kedua persamaan harus dikurangkan, bukan dijumlahkan.'], [q(x2 - x1, t - s || 1), 'Pecahan terbalik: $a=\\frac{t-s}{x_{2}-x_{1}}$.'], [q(s, x1 || 1), 'Kamu memakai satu sambungan saja dan mengabaikan $b$.'], [q(-a), 'Tanda terbalik; hitung ulang selisih.']].filter((z) => z[0].v !== a)
          : [[q(s), 'Kamu menyamakan $b$ dengan nilai cabang kiri; padahal $b=s-a x_{1}$.'], [q(s + a * x1), 'Tanda salah: $b=s-ax_{1}$.'], [q(t - a * x1), 'Kamu memakai nilai cabang kanan dengan $x_{1}$; pasangan yang benar adalah ($x_{2}$, kanan) atau ($x_{1}$, kiri).'], [q(-b), 'Tanda terbalik.'], [q(s - t), 'Selisih nilai cabang bukan $b$.']].filter((z) => z[0].v !== b),
        intuition: KT + ' Dengan dua titik sambungan kamu mendapat dua persamaan untuk dua yang tidak diketahui.', steps: ['Fungsi kontinu di seluruh bilangan real berarti potongan-potongannya harus tersambung di $x=' + x1 + '$ dan $x=' + x2 + '$.', 'Sambungan di $x=' + x1 + '$: $' + co(x1) + 'a+b=' + s + '$.', 'Sambungan di $x=' + x2 + '$: $' + co(x2) + 'a+b=' + t + '$.', 'Kurangkan kedua persamaan untuk menghilangkan $b$, sehingga diperoleh $a=' + a + '$.', 'Masukkan kembali ke persamaan pertama: $b=' + b + '$.'], hints: ['Dua sambungan memberi dua persamaan.', 'Kurangkan kedua persamaan untuk mendapat $a$.', 'Substitusi untuk mendapat $b$.'], verify: () => { const ok = a * x1 + b === s && a * x2 + b === t; return { ok, detail: 'Mesin mengecek kedua sambungan: ' + (a * x1 + b) + '=' + s + ' dan ' + (a * x2 + b) + '=' + t + (ok ? ' ✓' : ' ✗') }; } });
    },
  };
  KC.register({
    id: 'lim-kontinu', group: 'limit', title: 'Kekontinuan', blurb: 'Kontinu berarti $\\lim_{x\\to c}f(x)=f(c)$: tanpa lubang, lompatan, atau asimtot',
    materi: { ringkas: '$f$ kontinu di $c$ bila (1) $f(c)$ terdefinisi, (2) $\\lim_{x\\to c}f(x)$ ada, dan (3) keduanya sama. Diskontinuitas dibagi menjadi: dapat dihapus (limit ada tetapi $f(c)$ tidak sesuai), lompatan (limit kiri dan kanan berbeda), dan tak hingga (asimtot tegak). Pada fungsi bercabang, samakan nilai kedua cabang di titik sambungan.', rumus: ['$\\lim_{x\\to c}f(x)=f(c)$', '$\\lim_{x\\to c^{-}}f(x)=\\lim_{x\\to c^{+}}f(x)$'], salah: ['Mencocokkan turunan (syarat mulus) bukan nilai (syarat kontinu)', 'Salah tanda saat menyamakan kedua cabang', 'Menyebut lubang sebagai lompatan atau sebaliknya'] },
    gen(r, lv) { for (let i = 0; i < 30; i++) { try { return lv === 1 ? kon.c1(r) : lv === 2 ? kon.c2(r) : kon.c3(r); } catch (e) { if (e.message !== 'x') throw e; } } throw new Error('gagal'); },
  });
})();

;
