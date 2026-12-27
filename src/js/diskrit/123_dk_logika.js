/* dk_logika.js: proposisi, ekuivalensi, kuantor. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, DK = KC.DK, R = String.raw, tb = SM.tb, cap = SD.cap;

  // ---------- mesin logika kecil ----------
  const V = (v) => ({ v });
  const N = (a) => (a.op === 'not' ? a.a : { op: 'not', a });
  const AND = (a, b) => ({ op: 'and', a, b }), OR = (a, b) => ({ op: 'or', a, b }), IMP = (a, b) => ({ op: 'imp', a, b }), IFF = (a, b) => ({ op: 'iff', a, b });
  const SIM = { and: R`\wedge`, or: R`\vee`, imp: R`\to`, iff: R`\leftrightarrow` };
  const LBL = { and: '∧', or: '∨', imp: '→', iff: '↔' };
  const tex = (f, dalam) => (f.v ? f.v : f.op === 'not' ? R`\neg ` + tex(f.a, true) : (dalam ? '(' : '') + tex(f.a, true) + SIM[f.op] + ' ' + tex(f.b, true) + (dalam ? ')' : ''));
  const lbl = (f, dalam) => (f.v ? f.v : f.op === 'not' ? '¬' + lbl(f.a, true) : (dalam ? '(' : '') + lbl(f.a, true) + LBL[f.op] + lbl(f.b, true) + (dalam ? ')' : ''));
  const nilai = (f, e) => {
    if (f.v) return e[f.v];
    if (f.op === 'not') return !nilai(f.a, e);
    const a = nilai(f.a, e), b = nilai(f.b, e);
    return f.op === 'and' ? a && b : f.op === 'or' ? a || b : f.op === 'imp' ? !a || b : a === b;
  };
  const varDari = (f, s = new Set()) => { if (f.v) s.add(f.v); else { varDari(f.a, s); if (f.b) varDari(f.b, s); } return [...s].sort(); };
  // urutan baris baku Indonesia: BB, BS, SB, SS
  const baris = (vars) => Array.from({ length: 1 << vars.length }, (_, i) => Object.fromEntries(vars.map((v, j) => [v, !((i >> (vars.length - 1 - j)) & 1)])));
  const kolom = (f, vars) => baris(vars).map((e) => nilai(f, e));
  // cara kedua untuk verifikasi: tabel kebenaran sebagai topeng bit
  const topeng = (f, vars) => {
    const n = 1 << vars.length, penuh = (1 << n) - 1;
    if (f.v) { const j = vars.indexOf(f.v); let m = 0; for (let i = 0; i < n; i++) if (!((i >> (vars.length - 1 - j)) & 1)) m |= 1 << i; return m; }
    const a = topeng(f.a, vars);
    if (f.op === 'not') return penuh & ~a;
    const b = topeng(f.b, vars);
    return f.op === 'and' ? a & b : f.op === 'or' ? a | b : f.op === 'imp' ? penuh & (~a | b) : penuh & ~(a ^ b);
  };
  const setara = (f, g) => { const vars = [...new Set([...varDari(f), ...varDari(g)])].sort(); return topeng(f, vars) === topeng(g, vars); };
  const BS = (x) => (x ? 'B' : 'S');
  const barisTeks = (vars) => baris(vars).map((e) => vars.map((v) => BS(e[v])).join(''));
  const tabelF = (vars, daftar, caption) => tb(vars.concat(daftar.map((f) => lbl(f))), baris(vars).map((e) => vars.map((v) => BS(e[v])).concat(daftar.map((f) => BS(nilai(f, e))))), caption);
  const PASANG = [['p', 'q'], ['q', 'r'], ['r', 's'], ['a', 'b'], ['m', 'n']];
  const literal = (r, v, lv) => (lv > 1 && r.chance(0.35) ? N(V(v)) : V(v));
  const ARTI = 'B = benar, S = salah';
  DK.logika = { V, N, AND, OR, IMP, IFF, lbl, nilai, baris }; // dipakai latihan isi tabel (ui/tabel.js)

  const KALIMAT = [
    ['hujan turun', 'hujan tidak turun', 'jalanan basah', 'jalanan tidak basah'],
    ['Budi rajin belajar', 'Budi tidak rajin belajar', 'Budi lulus ujian', 'Budi tidak lulus ujian'],
    ['listrik padam', 'listrik tidak padam', 'server mati', 'server tidak mati'],
    ['kata sandi benar', 'kata sandi salah', 'akun terbuka', 'akun tidak terbuka'],
    ['program dikompilasi', 'program tidak dikompilasi', 'berkas keluaran dibuat', 'berkas keluaran tidak dibuat'],
    ['Sari punya tiket', 'Sari tidak punya tiket', 'Sari boleh masuk', 'Sari tidak boleh masuk'],
    ['baterai habis', 'baterai tidak habis', 'ponsel mati', 'ponsel tidak mati'],
    ['jaringan putus', 'jaringan tersambung', 'data gagal terkirim', 'data berhasil terkirim'],
  ];

  // ======================================================= dk-proposisi
  const NAMA_UBAH = { konvers: 'konvers', invers: 'invers', kontraposisi: 'kontraposisi', negasi: 'negasi (ingkaran)' };
  const CARA = { konvers: 'Konvers: tukar tempat sebab dan akibat.', invers: 'Invers: ingkarkan keduanya tanpa menukar tempat.', kontraposisi: 'Kontraposisi: tukar tempat lalu ingkarkan keduanya.', negasi: 'Negasi implikasi: sebabnya terjadi, tetapi akibatnya tidak.' };
  const PROP = {
    nilai(r, lv) {
      const [x, y] = r.pick(PASANG), e = { [x]: r.chance(0.5), [y]: r.chance(0.5) }, p = V(x), q = V(y);
      const calon = lv === 1 ? [AND(p, q), OR(p, q), IMP(p, q), IMP(q, p), IFF(p, q), AND(N(p), q), AND(p, N(q)), OR(N(p), N(q)), AND(N(p), N(q))]
        : [IMP(N(p), q), IMP(p, N(q)), N(OR(p, q)), N(AND(p, q)), IFF(p, N(q)), IMP(OR(p, q), AND(p, q)), AND(IMP(p, q), q), OR(IFF(p, q), N(p)), N(IMP(p, q))];
      const acak = r.shuffle(calon), ok = acak.find((f) => nilai(f, e)), bad = acak.filter((f) => !nilai(f, e)).slice(0, 4);
      const idx = baris([x, y]).findIndex((z) => z[x] === e[x] && z[y] === e[y]);
      const kata = (v) => (e[v] ? 'benar' : 'salah');
      return DK.tex(r, { stem: 'Diketahui $' + x + '$ bernilai **' + kata(x) + '** dan $' + y + '$ bernilai **' + kata(y) + '**. Pernyataan yang bernilai **benar** adalah ….',
        ok: [tex(ok), 'Benar. Dengan nilai tersebut, pernyataan ini bernilai benar.'], bad: bad.map((f) => [tex(f), 'Dengan $' + x + '$ ' + kata(x) + ' dan $' + y + '$ ' + kata(y) + ', pernyataan ini bernilai salah.']),
        intuition: 'Ganti tiap huruf dengan nilainya, lalu kerjakan dari dalam kurung ke luar. Ingat: $\\wedge$ butuh dua-duanya benar, $\\vee$ cukup satu, dan $\\to$ hanya salah saat benar menuju salah.',
        steps: ['Catat nilainya: $' + x + '$ = ' + BS(e[x]) + ', $' + y + '$ = ' + BS(e[y]) + '.', 'Hitung negasi lebih dulu (kalau ada), karena negasi menempel paling erat.'].concat([ok].concat(bad.slice(0, 3)).map((f) => '$' + tex(f) + '$ bernilai ' + BS(nilai(f, e)) + '.')),
        hints: ['Implikasi hanya salah kalau kiri benar dan kanan salah.', 'Biimplikasi benar kalau kedua sisi nilainya sama.'],
        plot: tabelF([x, y], [ok], ARTI), check: () => ((topeng(ok, [x, y]) >> idx) & 1) === 1 && bad.every((f) => ((topeng(f, [x, y]) >> idx) & 1) === 0) });
    },
    konversi(r, lv) {
      const [x, y] = r.pick(PASANG), a = literal(r, x, lv), b = literal(r, y, lv), minta = r.pick(['konvers', 'invers', 'kontraposisi', 'negasi']), asal = IMP(a, b);
      const semua = { konvers: IMP(b, a), invers: IMP(N(a), N(b)), kontraposisi: IMP(N(b), N(a)), negasi: AND(a, N(b)) };
      return DK.tex(r, { stem: 'Tentukan **' + NAMA_UBAH[minta] + '** dari $' + tex(asal) + '$.',
        ok: [tex(semua[minta]), 'Benar. ' + CARA[minta]],
        bad: Object.keys(semua).filter((k) => k !== minta).map((k) => [tex(semua[k]), 'Itu ' + NAMA_UBAH[k] + ', bukan ' + NAMA_UBAH[minta] + '.']),
        intuition: 'Dari satu kalimat "jika sebab maka akibat" ada tiga kerabatnya: konvers (ditukar), invers (diingkar), kontraposisi (ditukar dan diingkar). Hanya kontraposisi yang nilainya selalu sama dengan aslinya.',
        steps: ['Sebabnya $' + tex(a) + '$ dan akibatnya $' + tex(b) + '$.', CARA[minta], 'Hasilnya $' + tex(semua[minta]) + '$.'],
        hints: ['Tentukan dulu mana sebab, mana akibat.', 'Ingkaran ganda saling meniadakan.'],
        plot: tabelF([x, y], [asal, semua[minta]], ARTI),
        check: () => (minta === 'kontraposisi' ? setara(asal, semua[minta]) : minta === 'negasi' ? setara(N(asal), semua[minta]) : minta === 'konvers' ? setara(semua.konvers, IMP(b, a)) && !setara(asal, semua.konvers) : setara(semua.invers, IMP(b, a))) });
    },
    kalimat(r) {
      const [a, na, b, nb] = r.pick(KALIMAT), minta = r.pick(['konvers', 'invers', 'kontraposisi', 'negasi']);
      const semua = { konvers: 'Jika ' + b + ', maka ' + a + '.', invers: 'Jika ' + na + ', maka ' + nb + '.', kontraposisi: 'Jika ' + nb + ', maka ' + na + '.', negasi: cap(a) + ', tetapi ' + nb + '.' };
      return DK.teks(r, { stem: 'Pernyataan: "Jika ' + a + ', maka ' + b + '." Manakah **' + NAMA_UBAH[minta] + '**-nya?',
        ok: [semua[minta], 'Benar. ' + CARA[minta]], bad: Object.keys(semua).filter((k) => k !== minta).map((k) => [semua[k], 'Itu ' + NAMA_UBAH[k] + ', bukan ' + NAMA_UBAH[minta] + '.']),
        intuition: 'Beri nama dulu: $p$ untuk sebab, $q$ untuk akibat. Setelah jadi huruf, tinggal ditukar atau diingkar sesuai aturannya.',
        steps: ['Misalkan $p$: ' + a + ', dan $q$: ' + b + '.', CARA[minta], 'Kembalikan ke kalimat: "' + semua[minta] + '"'],
        hints: ['Tulis kalimatnya sebagai $p\\to q$.', 'Negasi implikasi tidak memakai kata "jika" lagi.'], check: () => new Set(Object.values(semua)).size === 4 });
    },
    tabel(r, lv) {
      const vars = lv === 3 ? ['p', 'q', 'r'] : ['p', 'q'], ops = [AND, OR, IMP, IFF], p = literal(r, 'p', lv), q = literal(r, 'q', lv);
      let f = r.pick(ops)(p, q);
      if (lv === 3) f = r.pick(ops)(f, literal(r, 'r', lv));
      else if (lv === 2) f = r.pick(ops)(f, r.pick([p, q, N(p), N(q)]));
      const k = kolom(f, vars), teks = (a) => a.map(BS).join(', ');
      if (k.every(Boolean) || !k.some(Boolean)) return PROP.tabel(r, lv);
      const calon = [k.map((x) => !x)];
      for (const i of r.shuffle(k.map((_, j) => j))) calon.push(k.map((x, j) => (j === i ? !x : x)));
      calon.splice(1, 0, k.slice().reverse());
      const seen = new Set([teks(k)]), bad = [];
      for (const c of calon) { const t = teks(c); if (!seen.has(t) && bad.length < 4) { seen.add(t); bad.push(t); } }
      return DK.teks(r, { stem: 'Kolom nilai kebenaran $' + tex(f) + '$, dibaca dengan urutan baris $(' + vars.join(',') + ')$ = ' + barisTeks(vars).join(', ') + ', adalah …. (' + ARTI + ')',
        ok: [teks(k), 'Benar. Cocok dengan tabel kebenaran baris demi baris.'], bad: bad.map((t) => [t, 'Ada baris yang nilainya tidak cocok. Hitung ulang tiap baris di tabel.']),
        intuition: 'Tabel kebenaran adalah cara paling jujur: coba semua kemungkinan nilai, lalu catat hasilnya per baris.',
        steps: ['Buat ' + (1 << vars.length) + ' baris untuk semua kemungkinan nilai.', 'Hitung bagian dalam kurung dulu, baru operator paling luar.'].concat(baris(vars).map((e, i) => 'Baris ' + barisTeks(vars)[i] + ': hasilnya ' + BS(nilai(f, e)) + '.')),
        hints: ['Mulai dari baris yang semuanya benar.', 'Implikasi salah hanya saat benar menuju salah.'],
        plot: tabelF(vars, [f], ARTI), check: () => { const m = topeng(f, vars); return k.every((x, i) => x === !!((m >> i) & 1)) && !bad.includes(teks(k)); } });
    },
    hitung(r) {
      const ops = [AND, OR, IMP, IFF], vars = ['p', 'q', 'r'];
      const f = r.pick(ops)(r.pick(ops)(literal(r, 'p', 3), literal(r, 'q', 3)), r.pick(ops)(literal(r, 'q', 3), literal(r, 'r', 3)));
      const k = kolom(f, vars), ans = k.filter(Boolean).length;
      return SD.num(r, { stem: 'Dari $8$ baris tabel kebenaran, berapa baris yang membuat $' + tex(f) + '$ bernilai **benar**?', ans,
        wrong: [[8 - ans, 'Itu banyak baris yang bernilai salah.'], [ans + 1, 'Ada satu baris salah yang ikut terhitung.'], [ans - 1, 'Ada satu baris benar yang terlewat.'], [ans + 2, 'Periksa lagi baris yang melibatkan implikasi.']].filter((w) => w[0] >= 0 && w[0] <= 8),
        okWhy: 'Benar, ada ' + ans + ' baris bernilai benar.', intuition: 'Tiga variabel berarti $2^3=8$ kemungkinan. Hitung dua kurungnya dulu, baru gabungkan.',
        steps: ['Susun 8 baris nilai untuk $p$, $q$, $r$.', 'Hitung tiap kurung, lalu gabungkan.'].concat(baris(vars).map((e, i) => 'Baris ' + barisTeks(vars)[i] + ': ' + BS(k[i]) + '.')).concat('Banyak huruf B: ' + ans + '.'),
        hints: ['Kerjakan kurung kiri dan kanan di kolom terpisah.', 'Jumlah baris selalu $2^3=8$.'], plot: tabelF(vars, [f], ARTI),
        check: () => { let m = topeng(f, vars), n = 0; while (m) { n += m & 1; m >>= 1; } return n; } });
    },
  };
  DK.topik({ id: 'dk-proposisi', grp: 'A', title: 'Logika Proposisional & Tabel Kebenaran', blurb: 'Negasi, konjungsi, disjungsi, implikasi, biimplikasi, dan kontraposisi',
    jenis: PROP, level: [['nilai', 'konversi', 'kalimat'], ['tabel', 'kalimat', 'nilai'], ['hitung', 'tabel', 'konversi']] });

  // ======================================================= dk-ekuivalen
  // [level, nama hukum, pembuat (A,B,C) -> [soal, jawaban, pengecoh[]]]
  const HUKUM = [
    [1, 'Hukum De Morgan', (A, B) => [N(AND(A, B)), OR(N(A), N(B)), [AND(N(A), N(B)), OR(A, B), OR(N(A), B), AND(N(A), B)]]],
    [1, 'Hukum De Morgan', (A, B) => [N(OR(A, B)), AND(N(A), N(B)), [OR(N(A), N(B)), AND(A, B), AND(N(A), B), OR(N(A), B)]]],
    [1, 'Bentuk disjungsi dari implikasi', (A, B) => [IMP(A, B), OR(N(A), B), [OR(A, N(B)), AND(N(A), B), IMP(B, A), IMP(N(A), N(B))]]],
    [2, 'Negasi implikasi', (A, B) => [N(IMP(A, B)), AND(A, N(B)), [IMP(N(A), N(B)), AND(N(A), B), OR(A, N(B)), OR(N(A), B)]]],
    [2, 'Hukum kontraposisi', (A, B) => [IMP(A, B), IMP(N(B), N(A)), [IMP(B, A), IMP(N(A), N(B)), AND(A, N(B)), OR(A, N(B))]]],
    [2, 'Hukum penyerapan (absorpsi)', (A, B) => [OR(A, AND(A, B)), A, [B, OR(A, B), AND(A, B), N(A)]]],
    [2, 'Hukum penyerapan (absorpsi)', (A, B) => [AND(A, OR(A, B)), A, [B, OR(A, B), AND(A, B), N(B)]]],
    [2, 'Hukum distributif lalu komplemen', (A, B) => [OR(AND(A, B), AND(A, N(B))), A, [B, AND(A, B), OR(A, B), N(A)]]],
    [3, 'Distributif dengan komplemen', (A, B) => [AND(A, OR(N(A), B)), AND(A, B), [A, B, OR(A, B), AND(N(A), B)]]],
    [3, 'Distributif dengan komplemen', (A, B) => [OR(A, AND(N(A), B)), OR(A, B), [A, B, AND(A, B), OR(N(A), B)]]],
    [3, 'Gabungan dua implikasi', (A, B, C) => [AND(IMP(A, C), IMP(B, C)), IMP(OR(A, B), C), [IMP(AND(A, B), C), IMP(C, OR(A, B)), OR(A, IMP(B, C)), AND(IMP(A, B), C)]]],
    [3, 'Hukum eksportasi', (A, B, C) => [IMP(A, IMP(B, C)), IMP(AND(A, B), C), [IMP(IMP(A, B), C), IMP(OR(A, B), C), AND(A, IMP(B, C)), IMP(C, AND(A, B))]]],
    [3, 'Negasi biimplikasi', (A, B) => [N(IFF(A, B)), IFF(A, N(B)), [IFF(N(A), N(B)), AND(A, N(B)), OR(N(A), N(B)), IMP(A, N(B))]]],
  ];
  const TIGA = [['p', 'q', 'r'], ['q', 'r', 's'], ['a', 'b', 'c'], ['r', 's', 't']];
  const TAUT = [(A, B) => OR(A, N(A)), (A, B) => IMP(AND(A, B), A), (A, B) => IMP(A, OR(A, B)), (A, B) => IMP(AND(A, IMP(A, B)), B), (A, B) => IMP(N(N(A)), A), (A, B) => IFF(IMP(A, B), IMP(N(B), N(A))), (A, B) => IMP(B, IMP(A, B))];
  const KONTRA = [(A, B) => AND(A, N(A)), (A, B) => AND(AND(A, B), N(A)), (A, B) => AND(N(OR(A, B)), A), (A, B) => IFF(A, N(A)), (A, B) => AND(IMP(A, B), AND(A, N(B)))];
  const KONTINGEN = [(A, B) => IMP(A, B), (A, B) => IMP(OR(A, B), A), (A, B) => IMP(A, AND(A, B)), (A, B) => AND(IMP(A, B), B), (A, B) => IFF(A, B), (A, B) => OR(N(A), B), (A, B) => IMP(IMP(A, B), A), (A, B) => AND(A, OR(B, N(B)))];
  const MORGAN = [['membeli buku', 'membeli pensil'], ['bisa Python', 'bisa Java'], ['membawa payung', 'membawa jaket'], ['lulus teori', 'lulus praktik'], ['mengikuti kuliah', 'mengerjakan tugas'], ['punya laptop', 'punya kuota']];
  const EK = {
    hukum(r, lv) {
      const [, nama, buat] = r.pick(HUKUM.filter((h) => h[0] === lv || (lv === 3 && h[0] === 2)));
      const [x, y, z] = r.pick(TIGA), lit = (v) => (lv > 1 && r.chance(0.3) ? N(V(v)) : V(v)), A = lit(x), B = lit(y), C = lit(z);
      const [soal, jawab, salah] = buat(A, B, C), vars = [...new Set([...varDari(soal), ...varDari(jawab)])].sort();
      const bad = salah.filter((f) => !setara(f, soal));
      return DK.tex(r, { stem: 'Pernyataan yang **ekuivalen** dengan $' + tex(soal) + '$ adalah ….',
        ok: [tex(jawab), 'Benar. ' + nama + ': tabel kebenarannya sama di semua baris.'], bad: bad.map((f) => [tex(f), 'Tidak ekuivalen: ada baris tabel kebenaran yang nilainya berbeda.']),
        intuition: 'Ekuivalen artinya nilai kebenarannya sama di **semua** kemungkinan. Hukum logika adalah jalan pintas supaya tidak perlu membuat tabel setiap kali.',
        steps: ['Kenali bentuknya: ini memakai ' + nama.toLowerCase() + '.', '$' + tex(soal) + R` \equiv ` + tex(jawab) + '$.', 'Periksa dengan tabel: kolom keduanya, urut baris ' + barisTeks(vars).join(', ') + ', sama-sama ' + kolom(soal, vars).map(BS).join(' ') + '.'],
        hints: ['Ingat De Morgan: ingkaran membalik $\\wedge$ menjadi $\\vee$ dan sebaliknya.', 'Ubah dulu implikasi menjadi bentuk $\\neg$ dan $\\vee$.'],
        plot: tabelF(vars, [soal, jawab], ARTI), check: () => setara(soal, jawab) && bad.every((f) => !setara(soal, f)) });
    },
    kalimat(r) {
      const n = r.pick(SD.NAMES), [a, b] = r.pick(MORGAN), dan = r.chance(0.5), s = dan ? 'dan' : 'atau', t = dan ? 'atau' : 'dan';
      const ok = n + ' tidak ' + a + ' ' + t + ' tidak ' + b + '.';
      return DK.teks(r, { stem: 'Negasi dari "' + n + ' ' + a + ' ' + s + ' ' + b + '." adalah ….',
        ok: [ok, 'Benar. Hukum De Morgan: tiap bagian diingkar dan "' + s + '" berubah menjadi "' + t + '".'],
        bad: [[n + ' tidak ' + a + ' ' + s + ' tidak ' + b + '.', 'Kata penghubungnya harus ikut berubah menjadi "' + t + '".'], [n + ' tidak ' + a + ' ' + t + ' ' + b + '.', 'Bagian kedua juga harus diingkar.'], [n + ' ' + a + ' ' + t + ' ' + b + '.', 'Ini hanya mengganti penghubung tanpa mengingkar.']],
        intuition: 'Lawan dari "dua-duanya" adalah "ada yang tidak". Lawan dari "salah satu" adalah "dua-duanya tidak".',
        steps: ['Misalkan $p$: ' + a + ', $q$: ' + b + '.', '$' + (dan ? R`\neg(p\wedge q)\equiv\neg p\vee\neg q` : R`\neg(p\vee q)\equiv\neg p\wedge\neg q`) + '$.', 'Jadi: "' + ok + '"'],
        hints: ['Ingkaran mengubah "dan" menjadi "atau", dan sebaliknya.', 'Kedua bagian diberi "tidak".'], check: () => setara(N((dan ? AND : OR)(V('p'), V('q'))), (dan ? OR : AND)(N(V('p')), N(V('q')))) });
    },
    jenis(r, lv) {
      const [x, y] = r.pick(PASANG), A = V(x), B = lv === 3 && r.chance(0.5) ? N(V(y)) : V(y), taut = r.chance(0.6);
      const ok = r.pick(taut ? TAUT : KONTRA)(A, B), bad = r.sample(KONTINGEN, 3).map((f) => f(A, B)).concat(r.pick(taut ? KONTRA : TAUT)(A, B));
      const target = taut ? 'tautologi' : 'kontradiksi';
      const cocok = (f) => { const k = kolom(f, [x, y]); return taut ? k.every(Boolean) : !k.some(Boolean); };
      return DK.tex(r, { stem: 'Manakah yang merupakan **' + target + '**?', ok: [tex(ok), 'Benar. Nilainya selalu ' + (taut ? 'benar' : 'salah') + ' di semua baris.'],
        bad: bad.map((f) => { const k = kolom(f, [x, y]); return [tex(f), k.every(Boolean) ? 'Ini tautologi (selalu benar).' : !k.some(Boolean) ? 'Ini kontradiksi (selalu salah).' : 'Ini kontingensi: kadang benar, kadang salah.']; }),
        intuition: 'Tautologi selalu benar, kontradiksi selalu salah, sisanya disebut kontingensi. Cukup satu baris yang berbeda untuk menggugurkan.',
        steps: ['Uji tiap pilihan dengan 4 baris nilai.', 'Untuk $' + tex(ok) + '$, hasil baris ' + barisTeks([x, y]).join(', ') + ' adalah ' + kolom(ok, [x, y]).map(BS).join(' ') + '.', 'Semuanya ' + (taut ? 'B' : 'S') + ', jadi ini ' + target + '.'],
        hints: ['Cari baris yang bisa menggagalkan.', 'Untuk implikasi, coba buat kiri benar dan kanan salah.'], plot: tabelF([x, y], [ok], ARTI),
        check: () => topeng(ok, [x, y]) === (taut ? 15 : 0) && bad.every((f) => !cocok(f)) });
    },
  };
  DK.topik({ id: 'dk-ekuivalen', grp: 'A', title: 'Ekuivalensi Logis & Hukum De Morgan', blurb: 'Menyamakan dan menyederhanakan pernyataan, tautologi, kontradiksi',
    jenis: EK, level: [['hukum', 'kalimat', 'hukum'], ['hukum', 'jenis', 'hukum'], ['hukum', 'jenis', 'hukum']] });

  // ======================================================= dk-kuantor
  const RUAS = [['x^2', (x) => x * x], ['2x+1', (x) => 2 * x + 1], ['x+3', (x) => x + 3], ['x^2-4', (x) => x * x - 4], ['3x-2', (x) => 3 * x - 2], ['x^2+x', (x) => x * x + x]];
  const REL = { '>': (a, b) => a > b, '<': (a, b) => a < b, [R`\ge`]: (a, b) => a >= b, [R`\le`]: (a, b) => a <= b, '=': (a, b) => a === b, [R`\ne`]: (a, b) => a !== b };
  const LAWAN = { '>': R`\le`, '<': R`\ge`, [R`\ge`]: '<', [R`\le`]: '>', '=': R`\ne`, [R`\ne`]: '=' };
  const BALIK = { '>': '<', '<': '>', [R`\ge`]: R`\le`, [R`\le`]: R`\ge`, '=': R`\ge`, [R`\ne`]: R`\le` };
  const Q = { A: R`\forall`, E: R`\exists` }, QL = { A: 'E', E: 'A' };
  const SUBJ = [['mahasiswa', 'lulus ujian'], ['programmer', 'suka kopi'], ['komputer di lab', 'tersambung internet'], ['siswa', 'memakai seragam'], ['bilangan prima', 'ganjil'], ['dosen', 'mengajar pagi'], ['berkas di folder itu', 'terenkripsi'], ['anggota tim', 'hadir rapat']];
  const gandaNilai = (q1, q2, P, n) => { const d = Array.from({ length: n }, (_, i) => i); const dalam = (x) => (q2 === 'A' ? d.every((y) => P(x, y)) : d.some((y) => P(x, y))); return q1 === 'A' ? d.every(dalam) : d.some(dalam); };
  const KU = {
    simbol(r) {
      const [lt, f] = r.pick(RUAS), rel = r.pick(Object.keys(REL)), x0 = r.pick([-3, -2, 2, 3, 4, 5]), k = f(x0), q = r.pick(['A', 'E']);
      const tulis = (qq, rr) => Q[qq] + R` x,\; ` + lt + ' ' + rr + ' ' + k;
      const benar = (qq, rr, dom) => (qq === 'A' ? dom.every((x) => REL[rr](f(x), k)) : dom.some((x) => REL[rr](f(x), k)));
      const calon = [[q, LAWAN[rel], 'Kuantornya belum diganti. Negasi mengubah $\\forall$ menjadi $\\exists$ dan sebaliknya.'], [QL[q], rel, 'Predikatnya belum diingkar.'], [QL[q], BALIK[rel], 'Lawan dari $' + rel + '$ adalah $' + LAWAN[rel] + '$, bukan $' + BALIK[rel] + '$.'], [q, rel, 'Itu pernyataan aslinya, belum diingkar sama sekali.']];
      const pasangan = []; for (let i = -12; i <= 12; i++) for (let j = i; j <= 12; j++) pasangan.push(i === j ? [i] : [i, j]);
      return DK.tex(r, { stem: 'Negasi dari $' + tulis(q, rel) + '$ adalah ….', ok: [tulis(QL[q], LAWAN[rel]), 'Benar. Kuantor diganti dan predikatnya diingkar.'],
        bad: calon.map(([qq, rr, why]) => [tulis(qq, rr), why]),
        intuition: 'Untuk membantah "semua begini" cukup temukan satu yang tidak. Untuk membantah "ada yang begini" harus ditunjukkan semuanya tidak.',
        steps: ['Ganti kuantornya: $' + Q[q] + R`\;\to\;` + Q[QL[q]] + '$.', 'Ingkarkan predikatnya: lawan $' + rel + '$ adalah $' + LAWAN[rel] + '$.', 'Hasilnya $' + tulis(QL[q], LAWAN[rel]) + '$.'],
        hints: ['Negasi membalik $\\forall$ dan $\\exists$.', 'Lawan "lebih dari" adalah "kurang dari atau sama dengan".'],
        check: () => pasangan.every((d) => benar(QL[q], LAWAN[rel], d) === !benar(q, rel, d)) && calon.every(([qq, rr]) => pasangan.some((d) => benar(qq, rr, d) === benar(q, rel, d))) });
    },
    kalimat(r) {
      const [s, p] = r.pick(SUBJ), semua = r.chance(0.5);
      const asal = semua ? 'Semua ' + s + ' ' + p + '.' : 'Ada ' + s + ' yang ' + p + '.';
      const ok = semua ? 'Ada ' + s + ' yang tidak ' + p + '.' : 'Semua ' + s + ' tidak ' + p + '.';
      const bad = semua ? [['Semua ' + s + ' tidak ' + p + '.', 'Terlalu kuat. Membantah "semua" cukup dengan satu contoh yang tidak.'], ['Ada ' + s + ' yang ' + p + '.', 'Kalimat ini masih bisa benar bersamaan dengan aslinya.'], ['Tidak ada ' + s + ' yang tidak ' + p + '.', 'Ini justru sama artinya dengan kalimat aslinya.']]
        : [['Ada ' + s + ' yang tidak ' + p + '.', 'Ini masih bisa benar bersamaan dengan aslinya.'], ['Semua ' + s + ' ' + p + '.', 'Predikatnya belum diingkar.'], ['Tidak semua ' + s + ' ' + p + '.', 'Ini negasi dari "semua", bukan dari "ada".']];
      return DK.teks(r, { stem: 'Negasi dari "' + asal + '" adalah ….', ok: [ok, 'Benar. Kuantor diganti dan predikatnya diingkar.'], bad,
        intuition: 'Negasi adalah kalimat yang pasti salah saat aslinya benar, dan pasti benar saat aslinya salah.',
        steps: ['Tulis dalam simbol: $' + (semua ? R`\forall x,\;P(x)` : R`\exists x,\;P(x)`) + '$.', 'Negasinya: $' + (semua ? R`\exists x,\;\neg P(x)` : R`\forall x,\;\neg P(x)`) + '$.', 'Dalam kalimat: "' + ok + '"'],
        hints: ['"Semua" berpasangan dengan "ada yang tidak".', '"Ada" berpasangan dengan "semua tidak".'], check: () => bad.every((b) => b[0] !== ok) });
    },
    nilai(r) {
      const n = r.int(4, 5), mulai = r.int(-3, 1), D = Array.from({ length: n }, (_, i) => mulai + i);
      const P = [['x>' , (k) => (x) => x > k], ['x<', (k) => (x) => x < k], ['x^2>', (k) => (x) => x * x > k], ['x^2=', (k) => (x) => x * x === k], ['x+2>', (k) => (x) => x + 2 > k], ['2x=', (k) => (x) => 2 * x === k]];
      const calon = [];
      for (let i = 0; i < 40; i++) { const [t, buat] = r.pick(P), k = r.int(-3, 9), q = r.pick(['A', 'E']), f = buat(k); calon.push({ t: Q[q] + R` x\in D,\; ` + t + k, benar: q === 'A' ? D.every(f) : D.some(f), q, f }); }
      const unik = calon.filter((c, i) => calon.findIndex((d) => d.t === c.t) === i);
      const ok = unik.find((c) => c.benar), bad = unik.filter((c) => !c.benar).slice(0, 4);
      return DK.tex(r, { stem: 'Diketahui $D=' + DK.set(D) + '$. Pernyataan yang bernilai **benar** adalah ….', ok: [ok.t, 'Benar. ' + (ok.q === 'A' ? 'Semua anggota $D$ memenuhinya.' : 'Ada anggota $D$ yang memenuhinya.')],
        bad: bad.map((c) => [c.t, c.q === 'A' ? 'Ada anggota $D$ yang tidak memenuhi.' : 'Tidak ada satu pun anggota $D$ yang memenuhi.']),
        intuition: '$\\forall$ harus lolos di setiap anggota, $\\exists$ cukup satu saksi. Karena $D$ kecil, semua bisa dicoba.',
        steps: ['Anggota yang diuji: $' + DK.set(D) + '$.', ok.q === 'A' ? 'Untuk $\\forall$, semua anggota dicoba dan semuanya cocok.' : 'Untuk $\\exists$, cukup temukan satu: $x=' + D.find(ok.f) + '$.', 'Jadi $' + ok.t + '$ benar.'],
        hints: ['Cari contoh penyangkal untuk $\\forall$.', 'Cari satu saksi untuk $\\exists$.'],
        check: () => { const uji = (c) => { let n2 = 0; for (const x of D) if (c.f(x)) n2++; return c.q === 'A' ? n2 === D.length : n2 > 0; }; return uji(ok) && bad.every((c) => !uji(c)); } });
    },
    ganda(r) {
      const k = r.int(-4, 12), pred = r.pick([['x+y', '='], ['x-y', '='], ['x\\cdot y', '='], ['x+y', '>'], ['x-y', '<'], ['x+2y', '=']]), q1 = r.pick(['A', 'E']), q2 = QL[q1];
      const [ruas, rel] = pred, tulis = (a, b, rr, urut = 'xy') => Q[a] + ' ' + urut[0] + R`\,` + Q[b] + ' ' + urut[1] + R`,\; ` + ruas + rr + k;
      const calon = [[q1, q2, LAWAN[rel], 'Kedua kuantor juga harus diganti.'], [QL[q1], QL[q2], rel, 'Predikatnya belum diingkar.'], [QL[q1], q2, LAWAN[rel], 'Kuantor yang kedua belum diganti.'], [q1, QL[q2], LAWAN[rel], 'Kuantor yang pertama belum diganti.']];
      return DK.tex(r, { stem: 'Negasi dari $' + tulis(q1, q2, rel) + '$ adalah ….', ok: [tulis(QL[q1], QL[q2], LAWAN[rel]), 'Benar. Negasi menembus kuantor satu per satu, lalu mengingkar predikat.'],
        bad: calon.map(([a, b, rr, why]) => [tulis(a, b, rr), why]),
        intuition: 'Negasi berjalan dari kiri ke kanan: setiap kuantor yang dilewati berubah jenis, urutan variabelnya tetap.',
        steps: ['Ganti $' + Q[q1] + ' x$ menjadi $' + Q[QL[q1]] + ' x$.', 'Ganti $' + Q[q2] + ' y$ menjadi $' + Q[QL[q2]] + ' y$.', 'Ingkarkan predikat: $' + rel + R`\;\to\;` + LAWAN[rel] + '$.'],
        hints: ['Jangan menukar urutan $x$ dan $y$.', 'Ubah semua kuantor, bukan hanya yang pertama.'],
        // uji pada semua relasi 2x2: negasi yang benar harus selalu berkebalikan dengan aslinya
        check: () => {
          const semua = Array.from({ length: 16 }, (_, m) => (x, y) => !!((m >> (x * 2 + y)) & 1));
          const lawanAsli = (a, b, ingkar) => semua.every((P) => gandaNilai(a, b, ingkar ? (x, y) => !P(x, y) : P, 2) === !gandaNilai(q1, q2, P, 2));
          return lawanAsli(QL[q1], QL[q2], true) && calon.every(([a, b, rr]) => !lawanAsli(a, b, rr !== rel));
        } });
    },
  };
  DK.topik({ id: 'dk-kuantor', grp: 'A', title: 'Kuantor & Logika Predikat', blurb: 'Pernyataan "untuk semua" dan "ada", beserta negasinya',
    jenis: KU, level: [['simbol', 'kalimat'], ['simbol', 'nilai', 'kalimat'], ['ganda']] });

  // ---------- materi ----------
  const P = V('p'), q = V('q'), cekSetara = (f, g) => () => setara(f, g);
  SD.materi('dk-proposisi', {
    intuisi: R`**Proposisi** adalah kalimat yang pasti benar atau salah, tidak bisa keduanya. "Jakarta di Pulau Jawa" proposisi; "Tutup pintunya!" bukan. Logika memberi lima alat untuk merangkai proposisi, mirip operator pada kode program: tidak, dan, atau, jika-maka, dan jika-hanya-jika.`,
    konteks: R`Syarat $\texttt{if}$ di program, rangkaian gerbang logika, filter pencarian basis data, dan dasar semua pembuktian matematika.`,
    rumus: [
      [R`p\wedge q`, R`Konjungsi ("dan"): benar hanya jika **keduanya** benar.`, 'Konjungsi (dan)'],
      [R`p\vee q`, R`Disjungsi ("atau"): salah hanya jika keduanya salah. Keduanya benar tetap benar.`, 'Disjungsi (atau)'],
      [R`p\to q`, R`Implikasi: salah **hanya** saat $p$ benar tetapi $q$ salah.`, 'Implikasi (jika maka)'],
      [R`p\leftrightarrow q`, R`Biimplikasi: benar saat nilai keduanya sama.`, 'Biimplikasi (jika dan hanya jika)'],
      [R`p\to q\;\equiv\;\neg q\to\neg p`, R`Kontraposisi selalu senilai dengan implikasi asli.`, 'Kontraposisi'],
    ],
    contoh: [
      { judul: 'Membaca implikasi', soal: R`"Jika nilai $\ge 80$, maka dapat A." Kapan janji ini dilanggar?`, grafik: SD.fig(tabelF(['p', 'q'], [IMP(P, q)], ARTI), R`Hanya baris BS yang bernilai salah.`),
        langkah: [[R`p:\ \text{nilai}\ge80,\quad q:\ \text{dapat A}`, 'Beri nama sebab dan akibat.'], [R`p\to q \text{ salah} \iff p=B,\ q=S`, 'Janji dilanggar hanya jika syaratnya terpenuhi tetapi hadiahnya tidak diberi.'], [R`p=S\Rightarrow p\to q=B`, 'Kalau nilai di bawah 80, janji tidak diuji, jadi dianggap benar.']], hasil: R`Hanya saat nilai $\ge 80$ tetapi tidak dapat A.`, cek: () => kolom(IMP(P, q), ['p', 'q']).join() === 'true,false,true,true' },
      { judul: 'Tabel gabungan', soal: R`Buat tabel untuk $\neg p\vee q$ dan bandingkan dengan $p\to q$.`, grafik: SD.fig(tabelF(['p', 'q'], [OR(N(P), q), IMP(P, q)], ARTI), R`Dua kolom terakhir identik.`),
        langkah: [[R`\neg p:\ S,S,B,B`, 'Balik kolom p.'], [R`\neg p\vee q:\ B,S,B,B`, 'Benar jika salah satu benar.'], [R`\neg p\vee q\equiv p\to q`, 'Kolomnya sama di keempat baris.']], hasil: R`Keduanya ekuivalen.`, cek: cekSetara(OR(N(P), q), IMP(P, q)) },
    ],
    jebakan: [[R`$p\to q$ salah saat $p$ salah.`, R`Saat $p$ salah, implikasi selalu **benar**.`], [R`Konvers $q\to p$ sama dengan $p\to q$.`, R`Yang senilai hanya kontraposisi $\neg q\to\neg p$.`], [R`"Atau" berarti salah satu saja.`, R`Di logika, "atau" mencakup kemungkinan keduanya benar.`]],
    pra: ['sma11-logika', 'smp7-himpunan'], lanjut: ['dk-ekuivalen', 'dk-kuantor'],
  });
  SD.materi('dk-ekuivalen', {
    intuisi: R`Dua pernyataan **ekuivalen** kalau selalu bernilai sama, walau ditulis berbeda. Seperti $2(x+1)$ dan $2x+2$ di aljabar. Dengan hukum-hukum logika, syarat yang berbelit bisa dipendekkan tanpa mengubah maknanya.`,
    konteks: R`Menyederhanakan kondisi $\texttt{if}$ yang panjang, menghemat gerbang pada rangkaian digital, dan mengubah soal pembuktian menjadi bentuk yang lebih mudah.`,
    rumus: [
      [R`\neg(p\wedge q)\equiv\neg p\vee\neg q`, R`Ingkaran "dan" menjadi "atau".`, 'Hukum De Morgan untuk konjungsi'],
      [R`\neg(p\vee q)\equiv\neg p\wedge\neg q`, R`Ingkaran "atau" menjadi "dan".`, 'Hukum De Morgan untuk disjungsi'],
      [R`p\to q\equiv\neg p\vee q`, R`Implikasi bisa ditulis tanpa panah.`, 'Bentuk disjungsi implikasi'],
      [R`\neg(p\to q)\equiv p\wedge\neg q`, R`Negasi implikasi: sebab terjadi, akibat tidak.`, 'Negasi implikasi'],
      [R`p\vee(p\wedge q)\equiv p`, R`Bagian tambahan "terserap".`, 'Hukum penyerapan'],
    ],
    contoh: [
      { judul: 'Menyederhanakan kondisi', soal: R`Sederhanakan $\neg(\neg p\vee q)$.`, grafik: SD.fig(tabelF(['p', 'q'], [N(OR(N(P), q)), AND(P, N(q))], ARTI), R`Kolomnya sama.`),
        langkah: [[R`\neg(\neg p\vee q)\equiv\neg\neg p\wedge\neg q`, 'De Morgan: ingkarkan tiap suku, ganti atau menjadi dan.'], [R`\neg\neg p\equiv p`, 'Ingkaran ganda hilang.'], [R`p\wedge\neg q`, 'Bentuk paling ringkas.']], hasil: R`$p\wedge\neg q$`, cek: cekSetara(N(OR(N(P), q)), AND(P, N(q))) },
      { judul: 'Membuktikan tautologi', soal: R`Tunjukkan $(p\wedge q)\to p$ tautologi.`, grafik: SD.fig(tabelF(['p', 'q'], [AND(P, q), IMP(AND(P, q), P)], ARTI), R`Kolom terakhir semuanya B.`),
        langkah: [[R`(p\wedge q)\to p\equiv\neg(p\wedge q)\vee p`, 'Ubah implikasi.'], [R`\equiv(\neg p\vee\neg q)\vee p`, 'De Morgan.'], [R`\equiv(\neg p\vee p)\vee\neg q\equiv B`, 'Ada sesuatu atau lawannya, pasti benar.']], hasil: R`Tautologi.`, cek: () => topeng(IMP(AND(P, q), P), ['p', 'q']) === 15 },
    ],
    jebakan: [[R`$\neg(p\wedge q)\equiv\neg p\wedge\neg q$.`, R`Penghubungnya berubah: $\neg p\vee\neg q$.`], [R`$\neg(p\to q)$ adalah implikasi juga.`, R`Negasinya konjungsi: $p\wedge\neg q$.`], [R`Cukup cek dua baris tabel.`, R`Ekuivalen berarti sama di **semua** baris.`]],
    pra: ['dk-proposisi', 'sma11-logika'], lanjut: ['dk-kuantor'],
  });
  const dom = [1, 2, 3, 4];
  SD.materi('dk-kuantor', {
    intuisi: R`"$x>3$" belum bisa dinilai sebelum $x$ diisi. **Kuantor** mengubahnya jadi pernyataan utuh: $\forall x$ berarti "untuk semua x", $\exists x$ berarti "ada x". Membantah "semua angsa putih" cukup dengan memperlihatkan satu angsa hitam.`,
    konteks: R`Spesifikasi program ("semua elemen array positif"), kueri SQL dengan $\texttt{EXISTS}$, definisi limit, dan hampir semua teorema.`,
    rumus: [
      [R`\neg\,\forall x\,P(x)\equiv\exists x\,\neg P(x)`, R`Tidak semua berarti ada yang tidak.`, 'Negasi kuantor universal'],
      [R`\neg\,\exists x\,P(x)\equiv\forall x\,\neg P(x)`, R`Tidak ada berarti semuanya tidak.`, 'Negasi kuantor eksistensial'],
      [R`\neg\,\forall x\,\exists y\,P\equiv\exists x\,\forall y\,\neg P`, R`Negasi menembus kuantor satu per satu.`, 'Negasi kuantor bertingkat'],
    ],
    contoh: [
      { judul: 'Negasi simbol', soal: R`Tentukan negasi $\forall x,\;x^2>0$.`, grafik: SD.fig(tb(['x', 'x²', 'x² > 0'], [[-1, 1, 'B'], [0, 0, 'S'], [1, 1, 'B']], ARTI), R`$x=0$ adalah contoh penyangkal.`),
        langkah: [[R`\neg\forall x\,(x^2>0)`, 'Tulis negasinya.'], [R`\exists x\,\neg(x^2>0)`, 'Kuantor universal menjadi eksistensial.'], [R`\exists x,\;x^2\le0`, 'Lawan lebih dari adalah kurang dari atau sama dengan.']], hasil: R`$\exists x,\;x^2\le0$ (benar, yaitu $x=0$).`, cek: () => [-1, 0, 1].some((x) => x * x <= 0) },
      { judul: 'Urutan kuantor penting', soal: R`Pada $D=\{1,2,3,4\}$, bandingkan $\forall x\exists y\,(x+y=5)$ dan $\exists y\forall x\,(x+y=5)$.`, grafik: SD.fig(tb(['x', 'y pasangannya', 'x + y'], dom.map((x) => [x, 5 - x, 5]), 'Tiap x punya pasangan sendiri'), R`Pasangan $y$ berganti mengikuti $x$.`),
        langkah: [[R`\forall x\,\exists y:\ y=5-x`, 'Untuk tiap x boleh memilih y yang berbeda: benar.'], [R`\exists y\,\forall x:\ y \text{ harus tetap}`, 'Satu y dipakai untuk semua x.'], [R`y=4 \text{ gagal untuk } x=2`, 'Tidak ada y yang cocok untuk semua: salah.']], hasil: R`Yang pertama benar, yang kedua salah.`, cek: () => gandaNilai('A', 'E', (i, j) => dom[i] + dom[j] === 5, 4) && !dom.some((y) => dom.every((x) => x + y === 5)) },
    ],
    jebakan: [[R`Negasi "semua lulus" adalah "semua tidak lulus".`, R`Negasinya "ada yang tidak lulus".`], [R`$\forall x\exists y$ sama dengan $\exists y\forall x$.`, R`Urutan kuantor berbeda bisa mengubah nilai kebenaran.`], [R`Lawan $>$ adalah $<$.`, R`Lawan $>$ adalah $\le$.`]],
    pra: ['dk-ekuivalen', 'sma11-logika'], lanjut: ['dk-himpunan'],
  });
})();
