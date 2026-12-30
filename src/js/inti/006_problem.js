/* problem.js */
/* problem.js: registri materi, pembuat soal berbenih, validasi pilihan, penyusun teks. */
(function () {
  const KC = globalThis.KC, A = KC.A, Q = KC.Q;

  KC.groups = [
    { id: 'limit', title: 'Limit & Kekontinuan', short: 'Limit' },
    { id: 'turunan', title: 'Turunan', short: 'Turunan' },
    { id: 'aplturunan', title: 'Aplikasi Turunan', short: 'Apl. Turunan' },
    { id: 'integral', title: 'Integral', short: 'Integral' },
    { id: 'aplintegral', title: 'Aplikasi Integral', short: 'Apl. Integral' },
    { id: 'deret', title: 'Barisan & Deret', short: 'Deret' },
    { id: 'multi', title: 'Kalkulus Multivariabel', short: 'Multivariabel' },
    { id: 'pd', title: 'Persamaan Diferensial', short: 'PD' },
  ];
  KC.levels = [null, 'Mudah', 'Sedang', 'Sulit'];
  KC.topics = [];
  KC.topicById = {};
  KC.topicByCode = {};
  KC.register = (t) => {
    // versi web: daftar topik (stub) sudah ada; paket jenjang mengisi isinya di tempat yang sama
    const lama = KC.topicById[t.id];
    if (lama && lama.stub && !t.stub) { delete lama.stub; Object.assign(lama, t, { index: lama.index, code3: lama.code3 }); return; }
    if (lama) throw new Error('materi ganda: ' + t.id);
    t.index = KC.topics.length; KC.topics.push(t); KC.topicById[t.id] = t;
    t.code3 = (KC.hash(t.id) % 46656).toString(36).toUpperCase().padStart(3, '0');
    if (KC.topicByCode[t.code3]) throw new Error('kode materi bentrok: ' + t.id + ' vs ' + KC.topicByCode[t.code3].id);
    KC.topicByCode[t.code3] = t;
  };

  // ---------- pembantu teks ----------
  KC.T = A.tex;                          // AST -> LaTeX
  KC.M = (n) => '$' + A.tex(n) + '$';    // AST -> $LaTeX$
  KC.$ = (s) => '$' + s + '$';
  // pasang materi lengkap (v2) ke topik; dipakai paket semua jenjang, jadi harus ada di inti
  KC.lampirMateri = (id, d) => {
    const t = KC.topicById[id]; if (!t) throw new Error('materi lengkap: topik tak dikenal ' + id);
    t.materi.v2 = d;
  };
  KC.qtex = (q) => A.texQ(q);
  // bilangan desimal ramah-baca (untuk jawaban bukan eksak)
  KC.dec = (x, d = 3) => { const s = String(Number(x.toFixed(d))); return s.replace('.', '{,}'); };
  KC.mathSegments = (str) => {
    const out = []; const re = /\$\$([^$]+)\$\$|\$([^$]+)\$/g; let m;
    while ((m = re.exec(String(str)))) out.push(m[1] || m[2]);
    return out;
  };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  KC.hash = hash;

  // ---------- pembuat soal ----------
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  function optKey(o) { return o.tex != null ? 'T' + o.tex : 'X' + o.text; }

  function finalize(spec, r, topic, level) {
    if (!spec || !spec.options) throw new Error('spec tanpa pilihan');
    const opts = spec.options.map((o) => {
      const c = Object.assign({}, o);
      if (c.ast) { c.tex = A.tex(c.ast) + (spec.plusC ? ' + C' : ''); if (c.v === undefined && !spec.plusC && A.isConst(c.ast)) { try { c.v = A.constVal(c.ast); } catch (e) { /* abaikan */ } } }
      else if (c.q !== undefined) { c.tex = A.texQ(c.q); c.v = c.v ?? Q.c(c.q).v; }
      else if (c.v !== undefined && c.tex === undefined && c.text === undefined) c.tex = String(c.v);
      if (c.tex === undefined && c.text === undefined) throw new Error('pilihan tanpa isi');
      return c;
    });
    const good = opts.filter((o) => o.ok);
    if (good.length !== 1) throw new Error('harus tepat satu jawaban benar, ada ' + good.length);
    const seen = new Set();
    for (const o of opts) { const k = optKey(o); if (seen.has(k)) throw new Error('pilihan kembar: ' + k); seen.add(k); }
    // kesetaraan numerik antar pilihan
    const ref = good[0];
    for (const o of opts) {
      if (o === ref) continue;
      if (ref.ast && o.ast) {
        const vars = spec.vars || ['x']; const f = A.compile(ref.ast, vars), g = A.compile(o.ast, vars); let same = true, n = 0, d0 = null;
        for (let i = 0; i < 9; i++) {
          const pt = vars.map((_, j) => 0.37 + 0.41 * i + 0.13 * j); const a = f(...pt), b = g(...pt);
          if (!Number.isFinite(a) || !Number.isFinite(b)) continue; n++;
          if (spec.plusC) { const d = a - b; if (d0 === null) d0 = d; else if (Math.abs(d - d0) > 1e-9 * Math.max(1, Math.abs(a), Math.abs(d0))) same = false; } // integral: beda konstanta = antiturunan yang sama
          else if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a))) same = false;
        }
        if (same && n >= 3) throw new Error('pengecoh setara dengan jawaban benar: ' + o.tex);
      } else if (ref.v !== undefined && o.v !== undefined && KC.close(ref.v, o.v, 1e-9, 1e-12)) throw new Error('pengecoh bernilai sama: ' + o.tex);
    }
    // pilih paling banyak 5 pilihan: 1 benar + 4 salah
    let wrong = opts.filter((o) => !o.ok);
    if (wrong.length < 3) throw new Error('pengecoh kurang dari 3');
    wrong = wrong.slice(0, 4);
    const final = r.shuffle([ref].concat(wrong)).map((o, i) => Object.assign({ letter: LETTERS[i] }, o));
    return Object.assign({}, spec, { options: final });
  }

  // ---------- perapi tampilan (tidak mengubah nilai) ----------
  const ANGKA = String.raw`(\d*\\[dt]?frac\{\d+\}\{\d+\}|\d+(?:\{,\}\d+|[.,]\d+)?[a-z]?|[a-z])`;
  const DUA_MINUS = new RegExp(String.raw`(?<![\\{^_=,\s-])-\s*-` + ANGKA, 'g');
  const rapikanTex = (tex, soalSaja, koefisien) => {
    let t = tex.replace(/\+\s*-(?!-)\s*(?=[\d\\a-z({])/g, '-').replace(DUA_MINUS, '-(-$1)');
    if (koefisien) {
      // \frac1x dkk. disimpan utuh; perintah lain (\times, \cos) diberi pembatas agar 1x sesudahnya tetap terbaca
      const simpan = [];
      t = t.replace(/\\[dt]?frac\s*(?:\d|[a-z])\s*(?:\d|[a-z])|\\[dt]?frac\s*(?:\d|[a-z])(?=\\|\{)/g, (m) => '\u0003' + (simpan.push(m) - 1) + '\u0003')
        .replace(/(\\[a-zA-Z]+)/g, '$1\u0002').replace(/(?<![\d.,{}^_\\a-zA-Z])1(?=[a-z](?![a-z]))/g, '')
        .replace(/\u0002(?=[a-zA-Z])/g, ' ').replace(/\u0002/g, '').replace(/\u0003(\d+)\u0003/g, (_, i) => simpan[i]);
    }
    t = t.replace(/\^\{-1(?=[a-z]\})/g, '^{-'); // e^{-1t} -> e^{-t}
    if (soalSaja) t = t.replace(/[+-]\s*0x(?![\^_a-z0-9])/g, '').replace(/(?<!_\{?\\?[a-z]*)(?<=[a-z])\^\{1\}|(?<!_\{?\\?[a-z]*)(?<=[a-z])\^1(?!\d)/g, '').replace(/\^\{1(?=[a-z]\})/g, '^{').replace(/\)\^\{1\}/g, ')');
    return t;
  };
  KC.rapikan = (str, soalSaja = false) => {
    if (typeof str !== 'string') return str;
    // "x = 1x" sengaja ditulis saat menjelaskan koefisien
    const koefisien = !/koefisien/i.test(str);
    return str.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map((bagian, i) => (i % 2 ? rapikanTex(bagian, soalSaja, koefisien) : bagian.replace(/\+ -(\d+)/g, '+ (−$1)'))).join('');
  };
  const rapikanSoal = (s) => Object.assign(s, {
    stem: KC.rapikan(s.stem, true), intuition: KC.rapikan(s.intuition),
    steps: (s.steps || []).map((x) => KC.rapikan(x)), hints: (s.hints || []).map((x) => KC.rapikan(x)),
    answerTex: s.answerTex && rapikanTex(s.answerTex, true, true),
    options: s.options.map((o) => Object.assign(o, { why: KC.rapikan(o.why) }, o.tex != null ? { tex: rapikanTex(o.tex, true, true) } : { text: KC.rapikan(o.text) })),
  });

  const mixSeed = (seed, topic, level) => (hash(topic.id) ^ Math.imul(seed >>> 0, 2654435761) ^ Math.imul(level, 40503)) >>> 0;

  KC.generate = function (topicId, level, seed) {
    const topic = KC.topicById[topicId]; if (!topic) throw new Error('materi tak dikenal: ' + topicId);
    if (!(level >= 1 && level <= 3)) level = 2;
    seed = seed >>> 0; let lastErr = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const r = new KC.RNG(mixSeed(seed + attempt * 7919, topic, level));
      try {
        const spec = topic.gen(r, level);
        const fin = finalize(spec, r, topic, level);
        let vr = { ok: true, konsep: true, detail: '' };
        if (fin.verify) vr = fin.verify();
        if (!vr || !vr.ok) throw new Error('verifikasi gagal: ' + (vr && vr.detail));
        return Object.assign(rapikanSoal(fin), { topic: topic.id, topicTitle: topic.title, group: topic.group, level, seed, attempt, code: KC.makeCode(topic, level, seed), verified: vr });
      } catch (e) { lastErr = e; if (e && e.fatal) throw e; }
    }
    const err = new Error('gagal membuat soal ' + topicId + ' L' + level + ' seed ' + seed + ': ' + (lastErr && lastErr.message));
    err.cause = lastErr; throw err;
  };
  KC.makeCode = (topic, level, seed) => topic.code3 + level + '-' + seed.toString(36).toUpperCase();
  KC.parseCode = (code) => {
    const m = /^([0-9A-Z]{3})([123])-([0-9A-Z]+)$/.exec(String(code).trim().toUpperCase());
    if (!m) return null; const topic = KC.topicByCode[m[1]]; if (!topic) return null;
    return { topic: topic.id, level: Number(m[2]), seed: parseInt(m[3], 36) };
  };
  KC.randomSeed = () => Math.floor(Math.random() * 4294967295);

  // ---------- pembantu pembuat pengecoh numerik ----------
  // mengembalikan daftar kandidat nilai salah yang masuk akal di sekitar nilai benar (Q)
  KC.nearQ = (q, r, extra = []) => {
    q = Q.c(q); const c = [q.add(1), q.sub(1), q.neg(), q.mul(2), q.div(2), q.add(new Q(1, 2)), q.sub(new Q(1, 2)), q.add(2), q.sub(2), q.mul(3)].concat(extra.map(Q.c));
    return r.shuffle(c.filter((x) => !x.eq(q)));
  };
  // gabungkan pengecoh unik; setiap pengecoh = {q|ast|tex, why}
  KC.uniq = (list, avoid = []) => {
    const seen = new Set(avoid); const out = [];
    for (const o of list) {
      const k = o.ast ? A.key(A.S(o.ast)) : o.q !== undefined ? 'q' + Q.c(o.q).toString() : o.tex !== undefined ? 't' + o.tex : 'x' + o.text;
      if (seen.has(k)) continue; seen.add(k); out.push(o);
    }
    return out;
  };
})();

;
