/* sd_lib.js */
(function () {
  const KC = globalThis.KC, Q = KC.Q;
  const SD = (KC.SD = {});

  // ---------- jalur & kelompok ----------
  KC.tracks = [
    { id: 'sekolah', title: 'Jalur Sekolah (SD - SMA)', short: 'Jalur Sekolah', label: 'Sekolah', sub: 'SD – SMA' },
    { id: 'olim', title: 'Jalur Pengayaan & Olimpiade', short: 'Pengayaan & Olimpiade', label: '🏆 Olimpiade', sub: 'Pengayaan' },
    { id: 'univ', title: 'Jalur Universitas (Kalkulus - Expert)', short: 'Jalur Universitas', label: 'Universitas', sub: 'Kalkulus – Expert' },
  ];
  KC.groups.forEach((g) => { g.track = 'univ'; });
  KC.schoolLevels = [
    { id: 'sd', title: 'SD Kelas 1–6', classes: [1, 2, 3, 4, 5, 6] },
    { id: 'smp', title: 'SMP Kelas 7–9', classes: [7, 8, 9] },
    { id: 'sma', title: 'SMA Kelas 10–12', classes: [10, 11, 12] },
  ];
  for (let k = 1; k <= 6; k++) KC.groups.push({ id: 'sd' + k, title: 'Kelas ' + k + ' SD', short: 'SD ' + k, track: 'sekolah', level: 'sd', cls: k });
  for (let k = 10; k <= 12; k++) KC.groups.push({ id: 'sma' + k, title: 'Kelas ' + k + ' SMA', short: 'SMA ' + k, track: 'sekolah', level: 'sma', cls: k });
  for (let k = 7; k <= 9; k++) KC.groups.push({ id: 'smp' + k, title: 'Kelas ' + k + ' SMP', short: 'SMP ' + k, track: 'sekolah', level: 'smp', cls: k });
  KC.olimGroups = [
    { id: 'olA', title: 'Kelompok A · Teori Bilangan', short: 'Olim A' },
    { id: 'olB', title: 'Kelompok B · Aljabar & Ketaksamaan', short: 'Olim B' },
    { id: 'olC', title: 'Kelompok C · Geometri Olimpiade', short: 'Olim C' },
    { id: 'olD', title: 'Kelompok D · Kombinatorika Lanjutan', short: 'Olim D' },
    { id: 'olE', title: 'Kelompok E · Bilangan Kompleks', short: 'Olim E' },
  ];
  KC.olimGroups.forEach((g) => KC.groups.push(Object.assign({ track: 'olim', level: 'olim' }, g)));
  KC.groupById = {}; KC.groups.forEach((g) => { KC.groupById[g.id] = g; });

  // ---------- format angka Indonesia ----------
  SD.id = (n, dec) => {
    const neg = n < 0; let s = dec === undefined ? String(Math.round(Math.abs(n) * 1e6) / 1e6) : Math.abs(n).toFixed(dec);
    let [i, f] = s.split('.'); if (i.length >= 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : '') + i + (f ? ',' + f : '');
  };
  SD.rp = (n) => 'Rp' + SD.id(n);
  // TeX: bilangan dengan koma desimal dan titik ribuan
  SD.dtex = (n, dec) => SD.id(n, dec).replace(',', '{,}').replace(/\./g, '{.}');
  SD.frac = (n, d) => '\\frac{' + n + '}{' + d + '}';
  SD.mix = (w, n, d) => String(w) + '\\frac{' + n + '}{' + d + '}';
  SD.qtex = (q) => KC.qtex(Q.c(q));
  // pecahan campuran dari Q (positif)
  SD.qmix = (q) => { q = Q.c(q); if (q.d === 1 || Math.abs(q.n) < q.d) return KC.qtex(q); const w = Math.trunc(q.n / q.d), n = Math.abs(q.n) - Math.abs(w) * q.d; return n === 0 ? String(w) : (q.n < 0 ? '-' : '') + SD.mix(Math.abs(w), n, q.d); };
  SD.gcd = KC.gcd; SD.lcm = KC.lcm;
  SD.NAMES = ['Budi', 'Sari', 'Dina', 'Rani', 'Andi', 'Wati', 'Joko', 'Siti', 'Bayu', 'Nina', 'Raka', 'Maya', 'Dewi', 'Tono', 'Lina', 'Agus', 'Putri', 'Fajar', 'Citra', 'Dimas'];
  SD.pickNames = (r, k) => r.sample(SD.NAMES, k);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  SD.cap = cap;

  // ---------- jawaban isian: normalisasi ----------
  // "1.250" -> 1250, "0,75" -> 0.75, "Rp1.500" -> 1500, "35 cm" -> 35, "25%" -> 25, "2 1/2" -> (5/2)
  SD.normalize = (s) => {
    let t = String(s).trim().toLowerCase().replace(/−/g, '-').replace(/^rp\.?\s*/, '').replace(/%\s*$/, '');
    const mm = t.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)(\s*[a-z²³/]*)$/); if (mm) return (mm[1] ? '-' : '') + '(' + (+mm[2] * +mm[4] + +mm[3]) + '/' + mm[4] + ')';
    const um = t.match(/^(-?[\d.,/\s]*\d)\s*[a-z²³/]+\s*$/); if (um) t = um[1];
    t = t.replace(/\s+/g, '');
    if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
    return t.replace(',', '.');
  };
  const baseCheck = KC.checkTyped;
  KC.checkTyped = function (typed, text) { return baseCheck(typed, typed && typed.sd && typed.kind === 'number' ? SD.normalize(text) : text); };

  // ---------- pendaftaran topik ----------
  SD.list = [];
  SD.topic = (d) => {
    if (!(d.cls >= 1 && d.cls <= 12)) throw new Error('SD.topic: cls tidak sah untuk ' + d.id);
    if (typeof d.gen !== 'function') throw new Error('SD.topic: gen wajib untuk ' + d.id);
    KC.register({ id: d.id, group: (d.cls <= 6 ? 'sd' : d.cls <= 9 ? 'smp' : 'sma') + d.cls, title: d.title, blurb: d.blurb, prereq: !!d.prereq, track: 'sekolah', cls: d.cls, materi: { ringkas: d.blurb, rumus: [], salah: [] }, gen: d.gen });
    SD.list.push(d.id);
  };

  // topik jalur Pengayaan & Olimpiade. d: {id, grp:'A'..'E', title, blurb, prereq?, gen}
  SD.otopic = (d) => {
    if (!/^[A-E]$/.test(d.grp)) throw new Error('SD.otopic: grp harus A-E untuk ' + d.id);
    if (typeof d.gen !== 'function') throw new Error('SD.otopic: gen wajib untuk ' + d.id);
    KC.register({ id: d.id, group: 'ol' + d.grp, title: d.title, blurb: d.blurb, prereq: !!d.prereq, track: 'olim', cls: 13, materi: { ringkas: d.blurb, rumus: [], salah: [] }, gen: d.gen });
    SD.list.push(d.id);
  };

  // ---------- validasi dan pemasangan materi 5 bagian ----------
  const nonEmpty = (s) => typeof s === 'string' && s.trim().length > 0;
  SD.materi = (id, d) => {
    const t = KC.topicById[id]; if (!t) throw new Error('SD.materi: topik tak dikenal ' + id);
    const E = (m) => { throw new Error('SD.materi ' + id + ': ' + m); };
    if (!nonEmpty(d.intuisi) || d.intuisi.length < 120) E('intuisi terlalu pendek');
    if (!nonEmpty(d.konteks)) E('konteks (Kapan dipakai?) kosong');
    if (!Array.isArray(d.rumus) || d.rumus.length < 2 || !d.rumus.every((x) => Array.isArray(x) && nonEmpty(x[0]) && nonEmpty(x[1]))) E('rumus minimal 2 pasang [tex, penjelasan]');
    if (!Array.isArray(d.contoh) || d.contoh.length < 2) E('contoh minimal 2');
    d.contoh.forEach((c, i) => {
      if (!nonEmpty(c.judul) || !nonEmpty(c.soal) || !nonEmpty(c.hasil)) E('contoh ' + (i + 1) + ' judul/soal/hasil kosong');
      if (!c.grafik || !c.grafik.fig) E('contoh ' + (i + 1) + ' wajib grafik SVG (KC.Fig.*)');
      if (!Array.isArray(c.langkah) || c.langkah.length < 3 || !c.langkah.every((l) => Array.isArray(l) && nonEmpty(l[0]) && nonEmpty(l[1]))) E('contoh ' + (i + 1) + ' langkah minimal 3 pasang [tex, alasan]');
      if (typeof c.cek !== 'function') E('contoh ' + (i + 1) + ' wajib punya cek()'); let ok = false; try { ok = c.cek() === true; } catch (e) { E('cek contoh ' + (i + 1) + ' error: ' + e.message); } if (!ok) E('cek contoh ' + (i + 1) + ' GAGAL (hasil hitung tidak cocok)');
    });
    if (!Array.isArray(d.jebakan) || d.jebakan.length < 3 || !d.jebakan.every((x) => Array.isArray(x) && nonEmpty(x[0]) && nonEmpty(x[1]))) E('jebakan minimal 3 pasang [salah, benar]');
    if (!Array.isArray(d.pra) || !Array.isArray(d.lanjut)) E('pra dan lanjut wajib array');
    KC.lampirMateri(id, d);
  };

  // ---------- pembuat soal ----------
  const optText = (o, v) => (o.tex ? { tex: o.tex(v), v } : { text: o.fmt ? o.fmt(v) : SD.id(v) + (o.unit ? ' ' + o.unit : ''), v });
  const GENERIC = 'Hasil ini tidak sesuai hitungan yang benar. Hitung ulang tiap langkah dan periksa apakah operasinya sudah tepat.';
  // soal jawaban bilangan. o: {stem, ans, wrong:[[nilai, alasan],...], okWhy, fmt|tex|unit, intuition, steps[], hints[], plot, check:()=>bilangan, typed?:false|obj}
  SD.num = (r, o) => {
    if (typeof o.check !== 'function') throw new Error('SD.num: check() wajib (hitung ulang dengan cara berbeda)');
    for (const k of ['stem', 'okWhy', 'intuition']) if (!nonEmpty(o[k])) throw new Error('SD.num: ' + k + ' kosong');
    if (!Array.isArray(o.steps) || o.steps.length < 2) throw new Error('SD.num: steps minimal 2'); if (!Array.isArray(o.hints) || o.hints.length < 2) throw new Error('SD.num: hints minimal 2');
    const seen = new Set([optText(o, o.ans).tex || optText(o, o.ans).text]); const bad = []; let padded = false;
    for (const [v, why] of o.wrong || []) { if (!Number.isFinite(v) || Math.abs(v - o.ans) < 1e-9) continue; const op = optText(o, v), k = op.tex || op.text; if (seen.has(k)) continue; seen.add(k); if (!nonEmpty(why)) throw new Error('SD.num: alasan pengecoh kosong'); bad.push(Object.assign(op, { why })); }
    if (bad.length < 3) { padded = true; for (const dlt of [1, -1, 10, -10, 2, -2, 100, -100, 5, -5]) { const v = o.ans + dlt * (Number.isInteger(o.ans) ? 1 : 0.5); if (bad.length >= 4) break; if (v < 0 && o.ans >= 0 && !o.allowNeg) continue; const op = optText(o, v), k = op.tex || op.text; if (seen.has(k)) continue; seen.add(k); bad.push(Object.assign(op, { why: GENERIC })); } }
    if (bad.length < 3) throw new Error('SD.num: pengecoh kurang dari 3');
    const good = Object.assign(optText(o, o.ans), { ok: true, why: o.okWhy });
    const typed = o.typed === undefined ? { kind: 'number', value: o.ans, sd: true, placeholder: 'ketik angkanya saja, mis. 125, 3/4, atau 0,75' } : o.typed;
    return { stem: o.stem, options: [good].concat(r.shuffle(bad.map((b) => Object.assign(b, { ok: false }))).slice(0, 4)), typed, intuition: o.intuition, steps: o.steps, hints: o.hints, plot: o.plot, padded,
      verify: () => { let c; try { c = o.check(); } catch (e) { return { ok: false, detail: 'check error: ' + e.message }; } return KC.close(c, o.ans, 1e-9, 1e-9) ? { ok: true, detail: o.verifyNote || 'Jawaban dihitung ulang lewat cara kedua dan hasilnya sama persis.' } : { ok: false, detail: 'check ' + c + ' != ' + o.ans }; } };
  };
  // soal pilihan teks/TeX. o: {stem, ok:{text|tex,why}, bad:[{text|tex,why}], accept:[...]|null, check:()=>true, intuition, steps, hints, plot}
  SD.mc = (r, o) => {
    if (typeof o.check !== 'function') throw new Error('SD.mc: check() wajib');
    for (const k of ['stem', 'intuition']) if (!nonEmpty(o[k])) throw new Error('SD.mc: ' + k + ' kosong');
    if (!Array.isArray(o.steps) || o.steps.length < 2 || !Array.isArray(o.hints) || o.hints.length < 2) throw new Error('SD.mc: steps/hints minimal 2');
    const key = (z) => (z.tex != null ? 'T' + z.tex.replace(/\s+/g, '') : 'X' + z.text); const seen = new Set([key(o.ok)]), bad = [];
    for (const b of o.bad) { const k = key(b); if (seen.has(k)) continue; if (!nonEmpty(b.why)) throw new Error('SD.mc: alasan pengecoh kosong'); seen.add(k); bad.push(b); }
    if (bad.length < 3) throw new Error('SD.mc: pengecoh kurang dari 3'); if (!nonEmpty(o.ok.why)) throw new Error('SD.mc: alasan jawaban benar kosong');
    const typed = o.accept ? { kind: 'text', accept: o.accept } : null;
    const konsep = /^(\(\)=>true|function\(\)\{returntrue;?\})$/.test(String(o.check).replace(/\s/g, '')); // tidak ada yang bisa dihitung
    return { stem: o.stem, options: [Object.assign({}, o.ok, { ok: true })].concat(r.shuffle(bad).slice(0, 4).map((b) => Object.assign({}, b, { ok: false }))), typed, intuition: o.intuition, steps: o.steps, hints: o.hints, plot: o.plot,
      verify: () => { let c; try { c = o.check(); } catch (e) { return { ok: false, detail: 'check error: ' + e.message }; } return c === true ? { ok: true, konsep, detail: o.verifyNote || (konsep ? '' : 'Jawaban dicek ulang lewat aturan/hitungan kedua dan hasilnya sama.') } : { ok: false, detail: 'check mengembalikan ' + c }; } };
  };
})();

;
