/* ui2.js */
/* ui2.js: halaman latihan (soal, pilihan/isian, petunjuk, pembahasan) dan alur sesi. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc, math, rich, S, store } = U;
  const LV = KC.levels, A = KC.A;

  U.startSession = function (type) { S.mode = type; S.session = { type, items: [], score: 0, n: 10, lives: 3, streak: 0, run: 0 }; };

  const needsList = (s) => /di antara .{0,60}berikut|(berikut|di bawah)( ini)?,? (yang|manakah)|manakah .{0,90}(berikut|di bawah ini)|(pernyataan|perbandingan) (manakah|yang (benar|tepat|salah))|manakah (pernyataan|perbandingan)|pilih(lah)? (pernyataan|jawaban)/i.test(s);
  U.needsList = needsList;

  const sesiHabis = (s) => !!s && ((s.type === 'kuis' && s.items.length >= s.n) || (s.type === 'maraton' && s.lives <= 0));
  U.newProblem = function (code, tetap) {
    // ganti level/format/kode setelah kuis atau maraton habis = mulai sesi baru
    if (sesiHabis(S.session)) U.startSession(S.mode);
    let cur = null, tid, level, seed;
    if (code) {
      const c = KC.parseCode(code);
      if (!c) { U.toast('Kode soal tidak dikenali'); return false; }
      if (!tetap) { S.scope = { type: 'topic', id: c.topic }; U.syncTrack(c.topic); } // tetap: memulihkan soal tanpa mengubah lingkup
      tid = c.topic; level = c.level; seed = c.seed;
    }
    for (let i = 0; i < 8 && !cur; i++) {
      try {
        if (!code) { const list = U.scopeTopics(); tid = list[Math.floor(Math.random() * list.length)].id; level = S.level === 'auto' ? U.autoLevel(tid) : S.level; seed = KC.randomSeed(); }
        cur = KC.generate(tid, level, seed);
        if (!code && S.format === 'flash' && i < 7 && needsList(cur.stem)) cur = null;
      } catch (e) { if (globalThis.console) console.warn('gagal membuat soal:', e.message); if (code) break; }
    }
    if (!cur) { if (code) U.toast('Soal dari kode itu tidak bisa dibuat'); return false; }
    S.cur = cur; S.picked = null; S.typed = ''; S.checked = null; S.hints = 0; S.revealed = false; S.idea = ''; S.readTopic = null; return true;
  };

  const usingTyped = (p) => S.format === 'typed' && !!p.typed;
  U.usingTyped = usingTyped;

  const seg = (act, cur, items) => '<div class="seg" role="group">' + items.map(([v, label]) => '<button data-act="' + act + '" data-v="' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + label + '</button>').join('') + '</div>';
  // di ponsel pengaturan dilipat supaya soal langsung terlihat; di layar lebar selalu terbuka
  const PONSEL = window.matchMedia('(max-width:900px)');
  const NAMA_MODE = { latihan: 'Latihan', kuis: 'Kuis 10 soal', maraton: 'Maraton' }, NAMA_FMT = { mc: 'Pilihan ganda', flash: 'Flashcard', typed: 'Isian' };
  if (PONSEL.addEventListener) PONSEL.addEventListener('change', () => { const d = $('.ctrl-lipat'); if (d) d.open = !PONSEL.matches || !!S.aturBuka; });
  document.addEventListener('toggle', (e) => { if (PONSEL.matches && e.target.classList && e.target.classList.contains('ctrl-lipat')) S.aturBuka = e.target.open; }, true);
  function controlsHTML() {
    const ringkas = [NAMA_MODE[S.mode], S.level === 'auto' ? 'Otomatis' : LV[S.level], NAMA_FMT[S.format]].join(', ');
    return '<details class="ctrl-lipat"' + (!PONSEL.matches || S.aturBuka ? ' open' : '') + '><summary><b>Atur latihan</b><span>' + ringkas + '</span></summary><div class="ctrl"><div><label>Mode</label>' + seg('mode', S.mode, [['latihan', 'Latihan'], ['kuis', 'Kuis 10 soal'], ['maraton', 'Maraton']]) + '</div>' +
      '<div><label>Tingkat</label>' + seg('level', S.level, [['auto', 'Otomatis'], [1, 'Mudah'], [2, 'Sedang'], [3, 'Sulit']]) + '</div>' +
      '<div><label>Jawaban</label>' + seg('format', S.format, [['mc', 'Pilihan ganda (ABCD)'], ['flash', 'Flashcard Soal'], ['typed', 'Isian']]) + '</div>' +
      '<form class="codeform" id="codeform"><input id="codein" placeholder="Kode soal" aria-label="Kode soal" maxlength="16" autocomplete="off"><button class="btn sm" type="submit">Buka</button></form></div></details>';
  }
  function statusHTML() {
    const s = S.session; if (!s) return '';
    const sc = '<div class="row" style="margin-bottom:10px"><b>' + esc(U.scopeTitle()) + '</b>';
    if (s.type === 'kuis') return sc + '<span class="chip">Soal ' + Math.min(s.items.length + (S.checked ? 0 : 1), s.n) + ' dari ' + s.n + '</span><span class="chip">skor ' + s.score + '</span></div>';
    if (s.type === 'maraton') return sc + '<span class="lives" aria-label="nyawa tersisa ' + s.lives + '">' + [0, 1, 2].map((i) => '<span class="' + (i < s.lives ? 'on' : '') + '">♥</span>').join('') + '</span><span class="chip">benar beruntun ' + s.streak + '</span><span class="chip">rekor ' + store.best.marathon + '</span></div>';
    return sc + (s.run > 1 ? '<span class="chip">benar beruntun ' + s.run + '</span>' : '') + '</div>';
  }
  const optInline = (o) => (o.tex != null ? math(o.tex) : rich(o.text));
  U.optInline = optInline;

  function placeholderFor(p) {
    const k = p.typed.kind; if (p.typed.placeholder) return p.typed.placeholder;
    return k === 'number' ? 'mis. 3/4, pi/2, sqrt(2), 0.75' : k === 'expr' ? (p.typed.plusC ? 'mis. x^3/3 + C (boleh tanpa C)' : 'mis. 3x^2*sin(x)') : k === 'tuple' ? 'mis. (1, -2)' : 'ketik jawabanmu';
  }
  function keysHTML(p) {
    const t = p.typed; if (t.kind === 'text') return '';
    if (t.sd) return '<div class="keys" aria-label="Tombol bantu">' + [['/', '/'], [',', ','], ['%', '%']].map(([l, ins]) => '<button type="button" data-act="ins" data-ins="' + esc(ins) + '">' + esc(l) + '</button>').join('') + '</div>';
    let keys = [];
    if (t.kind === 'expr') (t.vars || ['x']).forEach((v) => keys.push([v, v]));
    keys = keys.concat([['^', '^'], ['√', 'sqrt('], ['π', 'pi'], ['e', 'e'], ['(', '('], [')', ')'], ['/', '/'], ['∞', 'inf']]);
    if (t.kind === 'expr') keys = keys.concat([['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['ln', 'ln('], ['|x|', 'abs(']]);
    if (t.plusC) keys.push(['+ C', ' + C']);
    if (t.kind === 'number') keys.push(['ln', 'ln(']);
    if (t.kind === 'number' && t.div !== undefined) keys.push(['divergen', 'divergen']);
    return '<div class="keys" aria-label="Tombol bantu">' + keys.map(([l, ins]) => '<button type="button" data-act="ins" data-ins="' + esc(ins) + '">' + esc(l) + '</button>').join('') + '</div>';
  }
  function optHTML(o) {
    const done = !!S.checked; let cls = '', tag = '';
    if (done) { if (o.ok) { cls = 'ok'; tag = 'Benar'; } else if (S.checked.via === 'mc' && S.checked.letter === o.letter) { cls = 'bad'; tag = 'Pilihanmu'; } else cls = 'dim'; }
    else if (S.picked === o.letter) cls = 'sel';
    return '<button class="opt ' + cls + '" role="radio" aria-checked="' + (S.picked === o.letter) + '" data-act="pick" data-letter="' + o.letter + '"' + (done ? ' disabled' : '') + '><span class="L">' + o.letter + '</span><span class="T">' + optInline(o) + '</span><span class="tag">' + tag + '</span></button>';
  }
  U.hintsHTML = (p) => p.hints.slice(0, S.hints).map((t, i) => '<div class="hint"><b>Petunjuk ' + (i + 1) + '</b>' + rich(t) + '</div>').join('');
  function actionsHTML(p) {
    const s = S.session, lengket = !S.checked && usingTyped(p); let h = '<div class="actions' + (lengket ? ' lengket' : '') + '">';
    if (!S.checked) {
      h += '<button class="btn primary" data-act="check" id="btnCheck"' + (usingTyped(p) || S.picked ? '' : ' disabled') + '>Periksa jawaban</button>';
      h += '<button class="btn" data-act="hint" id="btnHint"' + (S.hints >= p.hints.length ? ' disabled' : '') + '>Petunjuk (' + S.hints + '/' + p.hints.length + ')</button>';
      // di mode isian, baris pertama menempel di bawah layar HP; tombol sisanya di baris sendiri
      h += lengket ? '</div><div class="actions lain">' : '<span class="sp"></span>';
      if (s.type === 'latihan') h += '<button class="btn ghost" data-act="skip">Lewati</button>';
      h += '<button class="btn ghost" data-act="giveup">Menyerah, lihat pembahasan</button>';
    } else {
      const last = (s.type === 'kuis' && s.items.length >= s.n) || (s.type === 'maraton' && s.lives <= 0);
      h += '<button class="btn primary" data-act="next" id="btnNext">' + (last ? 'Lihat hasil' : 'Soal berikutnya') + '</button>';
      h += '<button class="btn ghost" data-act="read-topic" data-id="' + p.topic + '">Baca materinya</button>';
    }
    return h + '</div>';
  }
  const CORET = '<button type="button" class="btn sm coret-btn" data-act="coret" aria-haspopup="dialog">Coretan</button>';
  // ---------- mode flashcard soal ----------
  function flashHTML(p) {
    const good = p.options.find((o) => o.ok), s = S.session;
    let h = '<article class="card prob">' + U.jejak(p.topic) + '<div class="meta"><span class="chip lv' + p.level + '">' + LV[p.level] + '</span><button class="code" data-act="copycode" title="Salin kode soal untuk dibagikan">' + p.code + '</button>' + CORET + '</div>';
    h += '<div class="stem">' + rich(p.stem) + '</div>';
    if (U.needsList(p.stem)) h += '<p class="cap">Soal ini membandingkan beberapa hal, jadi daftarnya tetap ditampilkan:</p><ul class="flash-list">' + p.options.map((o) => '<li>' + optInline(o) + '</li>').join('') + '</ul>';
    if (!S.revealed) h += '<label class="cap" for="idea">Jelaskan dulu idemu (boleh dilewati): rumus apa yang dipakai, dan kenapa?</label><textarea id="idea" class="idea" rows="3">' + esc(S.idea || '') + '</textarea>';
    else if ((S.idea || '').trim()) h += '<div class="note"><b>Idemu tadi</b><div class="idea-was">' + esc(S.idea) + '</div></div>';
    h += '<div id="hints" class="hints">' + U.hintsHTML(p) + '</div><div class="actions">';
    if (!S.revealed) {
      h += '<button class="btn primary flash-main" data-act="reveal">Lihat Jawaban &amp; Pembahasan</button>';
      h += '<button class="btn" data-act="hint" id="btnHint"' + (S.hints >= p.hints.length ? ' disabled' : '') + '>Petunjuk (' + S.hints + '/' + p.hints.length + ')</button>';
      if (s.type === 'latihan') h += '<button class="btn ghost" data-act="skip">Lewati</button>';
      return h + '</div></article>';
    }
    h += '</div></article><div class="card sec explain" id="flashAns"><div class="flash-key"><span>Jawaban benar</span><div>' + (p.answerTex ? math(p.answerTex) : optInline(good)) + '</div></div>';
    h += '<div class="think"><h3>Cara berpikirnya</h3><div>' + rich(p.intuition) + '</div></div>' + U.tabel(p, p.answerTex ? math(p.answerTex) : optInline(good));
    if (p.plot) h += '<div class="plotbox">' + U.plotSVG(p.plot) + (p.plot.caption ? '<p class="cap">' + rich(p.plot.caption) + '</p>' : '') + '</div>';
    h += '<p class="cap" style="margin-top:14px">Bandingkan dengan jawabanmu, lalu nilai sendiri dengan jujur:</p><div class="actions flash-eval"><button class="btn no" data-act="selfeval" data-v="0">Masih Salah / Perlu Diulang</button><button class="btn yes" data-act="selfeval" data-v="1">Jawaban Saya Benar</button></div>';
    return h + '<div class="actions"><button class="btn ghost sm" data-act="read-topic" data-id="' + p.topic + '">Baca materinya</button></div></div>';
  }
  function problemHTML(p) {
    if (S.format === 'flash' && !S.checked) return flashHTML(p);
    const typed = usingTyped(p), done = !!S.checked;
    let h = '<article class="card prob">' + U.jejak(p.topic) + '<div class="meta"><span class="chip lv' + p.level + '">' + LV[p.level] + '</span><button class="code" data-act="copycode" title="Salin kode soal untuk dibagikan">' + p.code + '</button>' + CORET + '</div>';
    h += '<div class="stem">' + rich(p.stem) + '</div>';
    if (S.format === 'typed' && !p.typed) h += '<p class="cap">Soal ini hanya tersedia dalam pilihan ganda.</p>';
    if (typed) {
      h += '<div class="typed">' + (done || (U.keypad && U.keypad.aktif(p)) ? '' : keysHTML(p)) + '<input id="ans" type="text" inputmode="' + (U.keypad && U.keypad.aktif(p) ? 'none' : 'text') + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + placeholderFor(p) + '" value="' + esc(S.typed) + '"' + (done ? ' disabled' : '') + ' aria-label="Jawabanmu"><div id="prev" class="prev empty">Pratinjau jawabanmu muncul di sini</div>' + (done || !U.keypad ? '' : U.keypad.html(p)) + '</div>';
    } else h += '<div class="opts" role="radiogroup" aria-label="Pilihan jawaban">' + p.options.map(optHTML).join('') + '</div>';
    return h + '<div id="hints" class="hints">' + U.hintsHTML(p) + '</div>' + actionsHTML(p) + U.latih(p) + '</article>';
  }

  function resultHTML(p) {
    const c = S.checked; if (!c) return '';
    const good = p.options.find((o) => o.ok), goodShow = p.answerTex && usingTyped(p) ? math(p.answerTex) : optInline(good);
    let msg;
    if (c.ok) msg = (c.via === 'typed' ? 'Jawabanmu setara dengan kunci yang dihitung mesin.' + (c.note ? ' ' + esc(c.note) : '') : 'Pilihan ' + c.letter + ' tepat.') + (c.hints ? ' Kamu memakai ' + c.hints + ' petunjuk.' : '');
    else if (c.gaveUp) msg = 'Tidak apa-apa, ini pembahasannya. Jawaban yang benar: ' + goodShow + '.';
    else if (c.via === 'typed') { let mine = esc(c.text); try { if (p.typed.kind === 'expr' || p.typed.kind === 'number') mine = math(texKetik(p.typed.kind === 'number' ? c.text : '', p.typed.sd ? KC.SD.normalize(c.text) : c.dibaca || c.text, (s) => KC.parse(s, { vars: p.typed.vars || ['x'], plusC: !!p.typed.plusC })) + (p.typed.plusC && /\+\s*[cC]\s*$/.test(c.text) ? ' + C' : '')); } catch (e) { /* tampilkan apa adanya */ } msg = 'Jawabanmu ' + mine + ' belum sama dengan kunci. Jawaban yang benar: ' + goodShow + '.'; }
    else msg = 'Kamu memilih ' + c.letter + '. Jawaban yang benar adalah ' + good.letter + ': ' + optInline(good) + '.';
    let h = '<div class="sec banner ' + (c.ok ? 'ok' : 'bad') + '" role="status"><div><h2>' + (c.ok ? 'Benar!' : c.gaveUp ? 'Pembahasan' : 'Belum tepat') + '</h2><p>' + msg + '</p>';
    if (c.guess) h += '<p><b>Kemungkinan kesalahanmu:</b> ' + rich(c.guess.why) + '</p>';
    h += '</div></div><div class="card sec explain"><div class="think"><h3>Cara berpikirnya</h3><div>' + rich(p.intuition) + '</div></div>';
    h += U.tabel(p, goodShow);
    if (p.plot) h += '<div class="plotbox">' + U.plotSVG(p.plot) + (p.plot.caption ? '<p class="cap">' + rich(p.plot.caption) + '</p>' : '') + '</div>';
    h += '<h3>Kenapa tiap pilihan benar atau salah</h3><div class="review">' + p.options.map((o) => {
      const mine = c.via === 'mc' && c.letter === o.letter && !o.ok;
      return '<div class="rv ' + (o.ok ? 'ok' : mine ? 'mine' : '') + '"><span class="L">' + o.letter + '</span><div><div class="hd">' + optInline(o) + '<span class="tg">' + (o.ok ? 'Benar' : mine ? 'Pilihanmu' : '') + '</span></div><p>' + rich(o.why) + '</p></div></div>';
    }).join('') + '</div>';
    const konsep = !!(p.verified && p.verified.konsep);
    h += '<details class="verify"><summary>' + (konsep ? 'Soal konsep: kunci dari definisi' : 'Mesin sudah memverifikasi soal ini ✓') + '</summary><p>' + rich((p.verified && p.verified.detail) || (konsep ? 'Jawabannya mengikuti definisi atau aturan di bagian Materi; mesin tidak menghitungnya ulang. Kalau ada yang terasa janggal, cocokkan dengan materinya.' : 'Jawaban dicek ulang dengan perhitungan numerik independen.')) + '</p></details></div>';
    return h;
  }

  // tampilkan titik ribuan persis seperti yang diketik (1.050 jangan jadi 1,05)
  function texKetik(mentah, bersih, baca) {
    const grup = KC.kelompokRibuan(mentah);
    let tex = A.tex(baca(grup.length ? KC.tanpaRibuan(bersih) : bersih));
    for (const g of grup) tex = tex.replace(new RegExp('(?<![\\d.])' + g.replace(/\./g, '') + '(?![\\d.])'), g.replace(/\./g, '{.}'));
    return tex;
  }

  U.updatePreview = function () {
    const el = $('#prev'); if (!el || !S.cur) return;
    const t = S.cur.typed, text = t && t.sd ? KC.SD.normalize(S.typed.trim()) : S.typed.trim();
    if (!text) { el.className = 'prev empty'; el.textContent = 'Pratinjau jawabanmu muncul di sini'; return; }
    try {
      let html;
      if (t.kind === 'text') html = esc(text);
      else if (t.kind === 'tuple') html = KC.parseTuple(KC.tanpaRibuan(text), { vars: [] }).map((a) => A.tex(a)).map((x) => math(KC.kelompokRibuan(S.typed).reduce((h, g) => h.replace(g.replace(/\./g, ''), g.replace(/\./g, '{.}')), x))).join(' ; ');
      else if (t.kind === 'number' && t.div !== undefined && KC.divWord(text)) html = esc(text);
      else if (t.kind === 'number') html = math(texKetik(S.typed.trim(), text, (s) => KC.parse(s, { vars: [] })));
      else html = math(A.tex(KC.parse(text, { vars: t.vars || ['x'], plusC: !!t.plusC })) + (t.plusC && /\+\s*[cC]\s*$/.test(text) ? ' + C' : ''));
      el.className = 'prev'; el.innerHTML = html;
    } catch (e) { el.className = 'prev err'; el.textContent = e.message; }
  };

  U.viewPractice = function () {
    const root = $('#view');
    if (!S.cur) { root.innerHTML = controlsHTML() + '<div class="empty"><p>Belum ada soal.</p><button class="btn primary" data-act="new">Buat soal</button></div>'; return; }
    const p = S.cur;
    root.innerHTML = controlsHTML() + statusHTML() + problemHTML(p) + resultHTML(p);
    if (usingTyped(p) && !S.checked) { U.updatePreview(); if (S.focusAns) { const a = $('#ans'); if (a) { a.focus(); a.setSelectionRange(a.value.length, a.value.length); } } }
  };
})();

;
