/* pertidaksamaan.js: pertidaksamaan linear, kuadrat, dan rasional beserta notasi selang (Kalkulus pertemuan 1). */
(function () {
  const KC = globalThis.KC, SD = KC.SD, SM = SD.SM, R = String.raw, tb = SM.tb;
  const INF = Infinity;
  // himpunan = daftar selang [kiri, kanan, kiriTertutup, kananTertutup]
  const ang = (v) => (v === INF ? R`\infty` : v === -INF ? R`-\infty` : String(v));
  const sel = (s) => s.map(([a, b, ka, kb]) => (ka ? '[' : '(') + ang(a) + ',\\,' + ang(b) + (kb ? ']' : ')')).join(R`\cup `);
  const ada = (s, x) => s.some(([a, b, ka, kb]) => (x > a || (ka && x === a)) && (x < b || (kb && x === b)));
  const TITIK = Array.from({ length: 161 }, (_, i) => (i - 80) / 2);
  const cocok = (s, f) => TITIK.every((x) => ada(s, x) === f(x));
  const OP = { lt: ['<', (v) => v < 0], le: [R`\le`, (v) => v <= 0], gt: ['>', (v) => v > 0], ge: [R`\ge`, (v) => v >= 0] };
  const suku = (c, v) => (c === 0 ? '' : (c < 0 ? '-' : '+') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v);
  const fak = (p) => (p === 0 ? 'x' : '(x' + suku(-p, '') + ')');
  const duaTitik = (r, a, b) => { const p = r.int(a, b); let q = r.int(a, b); while (q === p) q = r.int(a, b); return [Math.min(p, q), Math.max(p, q)]; };
  // daerah di antara atau di luar dua titik; ujung = [kiri ikut?, kanan ikut?]
  const antara = (p, q, a, b) => [[p, q, a, b]];
  const luar = (p, q, a, b) => [[-INF, p, false, a], [q, INF, b, false]];
  const pilih = (r, o) => SD.mc(r, { stem: o.stem, ok: { tex: o.ok, why: o.benar }, bad: o.bad.map(([tex, why]) => ({ tex, why })), accept: null, intuition: o.intuition, steps: o.steps, hints: o.hints, check: o.check });
  const JARI = 'Pertidaksamaan dijawab dengan **daerah**, bukan satu angka. Cari titik tempat tandanya bisa berubah, lalu uji satu angka di tiap daerah.';

  const PT = {
    selang(r, lv) {
      const [a, b] = duaTitik(r, -9, 12), ka = r.chance(0.5), kb = r.chance(0.5), bentuk = lv === 1 ? 'dua' : r.pick(['dua', 'satu', 'dua']);
      if (bentuk === 'satu') {
        const kanan = r.chance(0.5), s = kanan ? [[a, INF, ka, false]] : [[-INF, a, false, ka]];
        const tanda = kanan ? (ka ? R`\ge` : '>') : (ka ? R`\le` : '<');
        return pilih(r, { stem: 'Himpunan $\\{x\\mid x' + tanda + ' ' + a + '\\}$ dalam notasi selang adalah ….', ok: sel(s), benar: 'Benar. Ujung tak hingga selalu memakai kurung biasa.',
          bad: [[sel(kanan ? [[a, INF, !ka, false]] : [[-INF, a, false, !ka]]), 'Jenis kurung di angka ' + a + ' terbalik.'], [sel(kanan ? [[-INF, a, false, ka]] : [[a, INF, ka, false]]), 'Arahnya terbalik.'], [sel(kanan ? [[-INF, a, false, !ka]] : [[a, INF, !ka, false]]), 'Arah dan kurungnya keliru.'], [sel([[-a, INF, ka, false]]), 'Titik batasnya $' + a + '$.']],
          intuition: 'Kurung siku berarti ujungnya ikut, kurung biasa berarti tidak ikut.', steps: ['Titik batasnya $' + a + '$, ' + (ka ? 'ikut' : 'tidak ikut') + '.', 'Daerahnya ke ' + (kanan ? 'kanan' : 'kiri') + ': $' + sel(s) + '$.'], hints: ['Arah mana yang memenuhi?', 'Tanda $\\le$ dan $\\ge$ memakai kurung siku.'],
          check: () => cocok(s, (x) => (kanan ? (ka ? x >= a : x > a) : (ka ? x <= a : x < a))) });
      }
      const s = antara(a, b, ka, kb);
      return pilih(r, { stem: 'Himpunan $\\{x\\mid ' + a + (ka ? R`\le ` : '<') + 'x' + (kb ? R`\le ` : '<') + b + '\\}$ dalam notasi selang adalah ….', ok: sel(s), benar: 'Benar. Kurungnya mengikuti tanda di tiap ujung.',
        bad: [[sel(antara(a, b, !ka, kb)), 'Kurung di ujung kiri terbalik.'], [sel(antara(a, b, ka, !kb)), 'Kurung di ujung kanan terbalik.'], [sel(antara(a, b, !ka, !kb)), 'Kedua kurungnya terbalik.'], [sel(luar(a, b, !ka, !kb)), 'Itu daerah di luar kedua angka.']],
        intuition: 'Kurung siku berarti ujungnya ikut, kurung biasa berarti tidak ikut.', steps: ['Ujung kiri $' + a + '$ ' + (ka ? 'ikut' : 'tidak ikut') + '.', 'Ujung kanan $' + b + '$ ' + (kb ? 'ikut' : 'tidak ikut') + ', jadi $' + sel(s) + '$.'], hints: ['Periksa tiap ujung sendiri-sendiri.', 'Tanda $\\le$ memakai kurung siku.'],
        check: () => cocok(s, (x) => (ka ? x >= a : x > a) && (kb ? x <= b : x < b)) });
    },
    linear(r, lv) {
      const a = lv === 1 ? r.int(2, 7) * r.sign() : -r.int(2, 9), k = r.int(-8, 8), b = r.int(-12, 12), c = a * k + b, op = r.pick(['lt', 'le', 'gt', 'ge']);
      const balik = { lt: 'gt', le: 'ge', gt: 'lt', ge: 'le' }, hasil = a < 0 ? balik[op] : op;
      const f = (o, t) => 'x' + OP[o][0] + ' ' + t;
      return pilih(r, { stem: 'Penyelesaian dari $' + a + 'x' + suku(b, '') + OP[op][0] + ' ' + c + '$ adalah ….', ok: f(hasil, k), benar: a < 0 ? 'Benar. Membagi dengan bilangan negatif membalik tandanya.' : 'Benar.',
        bad: [[f(balik[hasil], k), a < 0 ? 'Saat membagi dengan bilangan negatif, tanda harus dibalik.' : 'Tandanya tidak perlu dibalik karena pembaginya positif.'], [f(hasil, -k), 'Tanda angkanya keliru.'], [f(balik[hasil], -k), 'Arah dan tanda angkanya keliru.'], [f(hasil, k + 1), 'Periksa pembagiannya.']],
        intuition: 'Caranya mirip persamaan, dengan satu aturan tambahan: kali atau bagi dengan bilangan negatif membalik tanda.',
        steps: ['Pindahkan konstanta: $' + a + 'x' + OP[op][0] + ' ' + (c - b) + '$.', 'Bagi dengan $' + a + '$' + (a < 0 ? ' dan balik tandanya' : '') + ': $' + f(hasil, k) + '$.'], hints: ['Kumpulkan $x$ di satu ruas.', 'Periksa tanda pembaginya.'],
        check: () => TITIK.every((x) => OP[op][1](a * x + b - c) === OP[hasil][1](x - k)) });
    },
    kuadrat(r, lv) {
      const [p, q] = lv === 1 ? duaTitik(r, -5, 6) : duaTitik(r, -8, 9), op = r.pick(['lt', 'le', 'gt', 'ge']), tutup = op === 'le' || op === 'ge', dalam = op === 'lt' || op === 'le';
      const bentuk = lv === 1 ? fak(p) + fak(q) : 'x^2' + suku(-(p + q), 'x') + suku(p * q, '');
      const s = (dalam ? antara : luar)(p, q, tutup, tutup), lawan = (dalam ? luar : antara)(p, q, tutup, tutup);
      return pilih(r, { stem: 'Himpunan penyelesaian $' + bentuk + OP[op][0] + ' 0$ adalah ….', ok: sel(s), benar: 'Benar. Uji satu titik untuk memastikannya.',
        bad: [[sel(lawan), 'Daerahnya terbalik: uji satu angka di antara kedua akar.'], [sel((dalam ? antara : luar)(p, q, !tutup, !tutup)), 'Jenis kurungnya terbalik.'], [sel((dalam ? antara : luar)(-q, -p, tutup, tutup)), 'Tanda akar-akarnya terbalik.'], [sel((dalam ? luar : antara)(p, q, !tutup, !tutup)), 'Daerah dan kurungnya keliru.']],
        intuition: JARI,
        steps: [(lv === 1 ? 'Akar-akarnya' : 'Faktorkan menjadi $' + fak(p) + fak(q) + '$, akarnya') + ' $' + p + '$ dan $' + q + '$.', 'Di antara kedua akar nilainya negatif, di luarnya positif.', 'Yang diminta $' + OP[op][0] + ' 0$, jadi $' + sel(s) + '$.'], hints: ['Cari dulu akarnya.', 'Uji satu angka di tiap daerah.'],
        check: () => cocok(s, (x) => OP[op][1]((x - p) * (x - q))) });
    },
    rasional(r, lv) {
      const [m, n] = duaTitik(r, lv === 1 ? -5 : -9, lv === 1 ? 6 : 9), tukar = r.chance(0.5), p = tukar ? n : m, q = tukar ? m : n, op = r.pick(['lt', 'le', 'gt', 'ge']), tutup = op === 'le' || op === 'ge', dalam = op === 'lt' || op === 'le';
      // pembilang boleh ikut, penyebut tidak pernah
      const ka = tutup && m === p, kb = tutup && n === p;
      const s = (dalam ? antara : luar)(m, n, ka, kb);
      const calon = [[sel((dalam ? antara : luar)(m, n, tutup, tutup)), tutup ? 'Angka $' + q + '$ membuat penyebut nol, jadi tidak boleh ikut.' : 'Kurungnya keliru.'], [sel((dalam ? luar : antara)(m, n, ka, kb)), 'Daerahnya terbalik: uji satu angka di antara kedua titik.'],
        [sel((dalam ? antara : luar)(m, n, tutup && !ka, tutup && !kb)), 'Yang boleh ikut hanya akar pembilang.'], [sel((dalam ? antara : luar)(m, n, !tutup, !tutup)), 'Periksa ujung selangnya.'], [sel((dalam ? antara : luar)(-n, -m, kb, ka)), 'Tanda titik pembuat nolnya terbalik.']];
      return pilih(r, { stem: 'Himpunan penyelesaian $\\dfrac{x' + suku(-p, '') + '}{x' + suku(-q, '') + '}' + OP[op][0] + ' 0$ adalah ….', ok: sel(s), benar: 'Benar. Penyebut tidak pernah boleh nol.', bad: calon,
        intuition: JARI + ' Untuk pecahan, jangan dikali silang karena tanda penyebutnya belum diketahui.',
        steps: ['Pembilang nol di $' + p + '$, penyebut nol di $' + q + '$.', 'Di antara kedua titik nilainya negatif, di luarnya positif.', '$x=' + q + '$ selalu dibuang, jadi $' + sel(s) + '$.'], hints: ['Jangan kali silang.', 'Perhatikan nilai yang membuat penyebut nol.'],
        check: () => cocok(s, (x) => x !== q && OP[op][1]((x - p) / (x - q))) });
    },
    bulat(r, lv) {
      const [p, q] = duaTitik(r, lv === 1 ? -6 : -10, lv === 1 ? 7 : 12), ketat = r.chance(0.5), ans = ketat ? q - p - 1 : q - p + 1;
      return SD.num(r, { stem: 'Banyak bilangan bulat $x$ yang memenuhi $x^2' + suku(-(p + q), 'x') + suku(p * q, '') + (ketat ? '<' : R`\le `) + '0$ adalah ….', ans,
        wrong: [[ketat ? q - p + 1 : q - p - 1, ketat ? 'Akar-akarnya tidak ikut karena tandanya $<$.' : 'Akar-akarnya ikut karena tandanya $\\le$.'], [q - p, 'Hitung anggotanya satu per satu.'], [Math.abs(p + q), 'Itu jumlah akar, bukan banyak bilangan bulat.'], [ans + 2, 'Ada dua angka di luar daerah yang ikut terhitung.']],
        okWhy: 'Benar.', intuition: JARI, steps: ['Akar-akarnya $' + p + '$ dan $' + q + '$.', 'Daerahnya di antara kedua akar' + (ketat ? ', ujung tidak ikut.' : ', ujung ikut.'), 'Banyak bilangan bulatnya $' + ans + '$.'], hints: ['Cari akarnya.', 'Perhatikan apakah ujungnya ikut.'],
        check: () => { let t = 0; for (let x = -100; x <= 100; x++) { const v = (x - p) * (x - q); if (ketat ? v < 0 : v <= 0) t++; } return t; } });
    },
  };

  SD.topic({ id: 'sma10-pertidaksamaan', cls: 10, title: 'Pertidaksamaan dan notasi selang', blurb: 'Notasi selang, pertidaksamaan linear, kuadrat, dan rasional', prereq: true,
    gen: (r, lv) => PT[r.pick(lv === 1 ? ['selang', 'linear', 'kuadrat'] : lv === 2 ? ['selang', 'kuadrat', 'rasional', 'bulat'] : ['kuadrat', 'rasional', 'bulat'])](r, lv) });

  const garis = (m, n, caption) => SD.fig(tb(['daerah', 'x < ' + m, m + ' < x < ' + n, 'x > ' + n], [['tanda', '+', '−', '+']], 'Tabel tanda'), caption);
  SD.materi('sma10-pertidaksamaan', {
    intuisi: R`Persamaan mencari **titik**, pertidaksamaan mencari **daerah**. Tanda sebuah bentuk hanya bisa berubah saat melewati titik yang membuatnya nol atau tak terdefinisi. Jadi tandai titik-titik itu di garis bilangan, lalu uji satu angka di tiap daerah.`,
    konteks: R`Menentukan daerah asal fungsi, selang fungsi naik dan turun, serta selang cekung di Kalkulus.`,
    rumus: [
      [R`[a,b],\ (a,b),\ [a,b),\ (a,\infty)`, R`Kurung siku berarti ujung ikut; tak hingga selalu memakai kurung biasa.`, 'Notasi selang'],
      [R`a<b,\ c<0\ \Rightarrow\ ac>bc`, R`Kali atau bagi dengan bilangan negatif membalik tanda.`, 'Aturan tanda'],
      [R`(x-p)(x-q)<0\iff p<x<q`, R`Berlaku untuk $p<q$: negatif di antara akar.`, 'Kuadrat di antara akar'],
      [R`\frac{x-p}{x-q}\ge0:\ x\ne q`, R`Penyebut tidak pernah boleh nol.`, 'Syarat pecahan'],
    ],
    contoh: [
      { judul: 'Kuadrat', soal: R`Selesaikan $x^2-x-6<0$.`, grafik: garis(-2, 3, R`Negatif hanya di daerah tengah.`),
        langkah: [[R`(x-3)(x+2)<0`, 'Faktorkan.'], [R`x=-2,\ x=3`, 'Titik pembuat nol.'], [R`(-2,3)`, 'Ambil daerah yang negatif.']], hasil: R`$(-2,3)$`, cek: () => cocok([[-2, 3, false, false]], (x) => x * x - x - 6 < 0) },
      { judul: 'Rasional', soal: R`Selesaikan $\dfrac{x-1}{x-4}\le0$.`, grafik: garis(1, 4, R`Ujung 1 ikut, ujung 4 tidak.`),
        langkah: [[R`x=1,\ x=4`, 'Pembuat nol pembilang dan penyebut.'], [R`1<x<4`, 'Daerah bernilai negatif.'], [R`[1,4)`, 'Masukkan 1, buang 4.']], hasil: R`$[1,4)$`, cek: () => cocok([[1, 4, true, false]], (x) => x !== 4 && (x - 1) / (x - 4) <= 0) },
    ],
    jebakan: [[R`$\dfrac{x-1}{x-4}\le0$ dikali silang menjadi $x-1\le0$.`, R`Tanda $x-4$ belum diketahui, jadi pakai tabel tanda.`], [R`$-2x<6$ menjadi $x<-3$.`, R`Tandanya dibalik: $x>-3$.`], [R`Menulis $[3,\infty]$.`, R`Tak hingga bukan angka: $[3,\infty)$.`]],
    pra: ['sma10-real', 'smp9-kuadrat'], lanjut: ['sma10-mutlak', 'sma10-fungsi'],
  });
})();
