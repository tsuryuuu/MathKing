/* ui3.js */
/* ui3.js: grafik SVG, ringkasan sesi, alur periksa/lanjut, peristiwa, router, inisialisasi. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, esc, rich, S, store } = U, A = KC.A;
  const reduceMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  // ---------- grafik ----------
  const cleanLabel = (s) => esc(String(s).replace(/\$/g, '').replace(/\\pi/g, 'π').replace(/\\theta/g, 'θ').replace(/\\left|\\right/g, '').replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, ''));
  // grafik yang baru digambar, supaya geser.js bisa menambah lapisan di atas skala yang sama
  U.grafik = new Map(); let nPlot = 0;
  U.plotSVG = function (spec) {
    if (spec && spec.fig) return KC.figSVG(spec);
    const W = 560, H = 330, ml = 42, mr = 14, mt = 14, mb = 28, xmin = spec.xmin, xmax = spec.xmax;
    const curves = (spec.curves || []).map((c, idx) => {
      const pts = [], n = 360;
      if (c.F) return { c, pts, idx }; // kurva implisit digambar setelah jendela diketahui
      for (let i = 0; i <= n; i++) {
        if (c.f) { const x = xmin + ((xmax - xmin) * i) / n; let y; try { y = c.f(x); } catch (e) { y = NaN; } pts.push([x, Number.isFinite(y) ? y : NaN]); }
        else { const t = c.t0 + ((c.t1 - c.t0) * i) / n; let p; try { p = c.param(t); } catch (e) { p = [NaN, NaN]; } pts.push(p); }
      }
      return { c, pts, idx };
    });
    let ymin = spec.ymin, ymax = spec.ymax;
    if (ymin == null || ymax == null) {
      const sa = spec.shade ? Math.min(spec.shade.a, spec.shade.b) - 1e-9 : -Infinity, sb = spec.shade ? Math.max(spec.shade.a, spec.shade.b) + 1e-9 : Infinity; // rentang y mengikuti daerah yang diarsir
      const ys = []; curves.forEach((k) => k.pts.forEach((p) => { if (Number.isFinite(p[1]) && p[0] >= sa && p[0] <= sb) ys.push(p[1]); }));
      (spec.points || []).forEach((p) => ys.push(p.y)); (spec.hlines || []).forEach((h) => ys.push(h.y)); if (spec.shade) ys.push(0);
      ys.sort((a, b) => a - b);
      let lo = -1, hi = 1; if (ys.length) { lo = ys[Math.floor(ys.length * 0.02)]; hi = ys[Math.ceil(ys.length * 0.98) - 1]; }
      if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
      const pad = (hi - lo) * 0.08; if (ymin == null) ymin = lo - pad; if (ymax == null) ymax = hi + pad;
    }
    const sx = (x) => ml + ((x - xmin) / (xmax - xmin)) * (W - ml - mr), sy = (y) => mt + ((ymax - y) / (ymax - ymin)) * (H - mt - mb);
    const cy = (y) => Math.max(ymin - (ymax - ymin), Math.min(ymax + (ymax - ymin), y));
    const nice = (span, target) => { const raw = span / target, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; };
    const fmt = (v) => String(Number(v.toFixed(6))).replace('-', '−');
    const id = ++nPlot, klip = 'plotclip' + id;
    U.grafik.set(id, { spec, sx, sy, xmin, xmax, klip }); if (U.grafik.size > 40) U.grafik.delete(U.grafik.keys().next().value);
    let g = '';
    const stx = nice(xmax - xmin, 7), sty = nice(ymax - ymin, 6);
    for (let x = Math.ceil(xmin / stx) * stx; x <= xmax + 1e-9; x += stx) g += '<line class="gr" x1="' + sx(x) + '" x2="' + sx(x) + '" y1="' + mt + '" y2="' + (H - mb) + '"/><text x="' + sx(x) + '" y="' + (H - mb + 15) + '" text-anchor="middle">' + fmt(x) + '</text>';
    for (let y = Math.ceil(ymin / sty) * sty; y <= ymax + 1e-9; y += sty) g += '<line class="gr" x1="' + ml + '" x2="' + (W - mr) + '" y1="' + sy(y) + '" y2="' + sy(y) + '"/><text x="' + (ml - 6) + '" y="' + (sy(y) + 4) + '" text-anchor="end">' + fmt(y) + '</text>';
    const ax = xmin < 0 && xmax > 0 ? sx(0) : ml, ay = ymin < 0 && ymax > 0 ? sy(0) : H - mb;
    g += '<line class="ax" x1="' + ml + '" x2="' + (W - mr) + '" y1="' + ay + '" y2="' + ay + '"/><line class="ax" x1="' + ax + '" x2="' + ax + '" y1="' + mt + '" y2="' + (H - mb) + '"/>';
    g += '<clipPath id="' + klip + '"><rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '"/></clipPath><g clip-path="url(#' + klip + ')">';
    if (spec.shade) {
      const sh = spec.shade, n = 200, top = [], bot = [];
      for (let i = 0; i <= n; i++) { const x = sh.a + ((sh.b - sh.a) * i) / n; const yt = sh.f(x), yb = sh.g ? sh.g(x) : 0; top.push([x, yt]); bot.push([x, yb]); }
      const poly = top.concat(bot.reverse()).filter((p) => Number.isFinite(p[1])).map((p) => sx(p[0]).toFixed(1) + ',' + sy(cy(p[1])).toFixed(1)).join(' ');
      g += '<polygon class="sh" points="' + poly + '"/>';
    }
    (spec.vlines || []).forEach((v) => { g += '<line class="vl" x1="' + sx(v.x) + '" x2="' + sx(v.x) + '" y1="' + mt + '" y2="' + (H - mb) + '"/>' + (v.label ? '<text x="' + (sx(v.x) + 4) + '" y="' + (mt + 11) + '">' + cleanLabel(v.label) + '</text>' : ''); });
    (spec.hlines || []).forEach((v) => { g += '<line class="vl" x1="' + ml + '" x2="' + (W - mr) + '" y1="' + sy(v.y) + '" y2="' + sy(v.y) + '"/>' + (v.label ? '<text x="' + (W - mr - 4) + '" y="' + (sy(v.y) - 4) + '" text-anchor="end">' + cleanLabel(v.label) + '</text>' : ''); });
    // potongan-potongan garis F(x,y)=0 pada kisi 112 x 64
    const implisit = (F) => {
      const nx = 112, ny = 64, X = (i) => xmin + ((xmax - xmin) * i) / nx, Y = (j) => ymin + ((ymax - ymin) * j) / ny;
      const v = []; for (let j = 0; j <= ny; j++) { v.push([]); for (let i = 0; i <= nx; i++) v[j].push(F(X(i), Y(j))); }
      let d = '';
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const sudut = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], potong = [];
        for (let s = 0; s < 4; s++) {
          const [a, b] = sudut[s], [c, e] = sudut[(s + 1) % 4], p = v[b][a], q = v[e][c];
          if (!Number.isFinite(p) || !Number.isFinite(q) || p > 0 === q > 0) continue;
          const u = p / (p - q);
          potong.push(sx(X(a + (c - a) * u)).toFixed(1) + ' ' + sy(Y(b + (e - b) * u)).toFixed(1));
        }
        for (let s = 0; s + 1 < potong.length; s += 2) d += 'M' + potong[s] + 'L' + potong[s + 1];
      }
      return d;
    };
    curves.forEach((k) => {
      if (k.c.F) { g += '<path class="c' + (k.idx % 3 + 1) + '" d="' + implisit(k.c.F) + '"/>'; return; }
      let d = '', pen = false, prev = null; const jump = (H - mt - mb) * 0.7;
      k.pts.forEach((p) => {
        if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || p[1] > ymax + 3 * (ymax - ymin) || p[1] < ymin - 3 * (ymax - ymin)) { pen = false; prev = null; return; }
        const X = sx(p[0]), Y = sy(p[1]);
        if (prev !== null && Math.abs(Y - prev) > jump) pen = false;
        d += (pen ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1); pen = true; prev = Y;
      });
      g += '<path class="c' + (k.idx % 3 + 1) + '" d="' + d + '"/>';
    });
    g += '</g>';
    (spec.points || []).forEach((p) => { g += '<circle class="pt" cx="' + sx(p.x) + '" cy="' + sy(p.y) + '" r="4.5"/>' + (p.label ? '<text x="' + (sx(p.x) + 7) + '" y="' + (sy(p.y) - 7) + '">' + cleanLabel(p.label) + '</text>' : ''); });
    const labels = curves.filter((k) => k.c.label);
    labels.forEach((k, i) => { g += '<line class="c' + (k.idx % 3 + 1) + '" x1="' + (ml + 8) + '" x2="' + (ml + 28) + '" y1="' + (mt + 10 + i * 15) + '" y2="' + (mt + 10 + i * 15) + '"/><text x="' + (ml + 34) + '" y="' + (mt + 14 + i * 15) + '">' + cleanLabel(k.c.label) + '</text>'; });
    return '<svg class="plot" data-plot="' + id + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik pembantu pembahasan">' + g + '</svg>';
  };

  // ---------- ringkasan kuis / maraton ----------
  U.viewSummary = function () {
    const s = S.session, root = $('#view'), n = s.items.length, ok = s.items.filter((i) => i.ok).length;
    let h = '<div class="stats">' + (s.type === 'kuis'
      ? '<div class="stat"><b>' + s.score + ' / ' + s.n + '</b><span>skor (soal dengan petunjuk dihitung setengah)</span></div><div class="stat"><b>' + Math.round((100 * ok) / Math.max(1, n)) + '%</b><span>jawaban benar</span></div>'
      : '<div class="stat"><b>' + s.streak + '</b><span>jawaban benar beruntun</span></div><div class="stat"><b>' + store.best.marathon + '</b><span>rekor maraton</span></div>') + '</div>';
    h += '<div class="card sec"><h2 style="font-size:17px;margin-bottom:8px">Rekap soal</h2>' + s.items.map((i, k) => '<div class="bar" style="grid-template-columns:28px minmax(0,1fr) auto"><span>' + (i.ok ? '<b style="color:var(--good)">✓</b>' : '<b style="color:var(--bad)">✗</b>') + '</span><span>' + (k + 1) + '. ' + esc(i.title) + ' <span class="chip lv' + i.level + '">' + KC.levels[i.level] + '</span></span><em>' + i.code + '</em></div>').join('') + '</div>';
    h += '<div class="actions"><button class="btn primary" data-act="restart">Main lagi</button><button class="btn" data-act="mode" data-v="latihan">Kembali ke latihan bebas</button></div>';
    root.innerHTML = h;
  };

  // ---------- pencocokan jawaban ketikan dengan pengecoh ----------
  function matchDistractor(p, text) {
    try {
      const t = p.typed;
      if (t.kind === 'number') { if (t.div !== undefined && KC.divWord(text) === 'div') return p.options.find((o) => !o.ok && o.div) || null; const v = A.constVal(KC.parse(text, { vars: [] })); return p.options.find((o) => !o.ok && o.v !== undefined && KC.close(o.v, v, 1e-6, 1e-9)) || null; }
      if (t.kind === 'expr') {
        const vars = t.vars || ['x'], uf = A.compile(KC.parse(text, { vars, plusC: !!t.plusC }), vars);
        for (const o of p.options) {
          if (o.ok || !o.ast) continue; const cf = A.compile(o.ast, vars); let same = true, n = 0, d0 = null;
          for (let i = 0; i < 8; i++) {
            const pt = vars.map((_, j) => 0.37 + 0.41 * i + 0.13 * j), a = uf(...pt), b = cf(...pt); if (!Number.isFinite(a) || !Number.isFinite(b)) continue; n++;
            if (t.plusC) { const d = a - b; if (d0 === null) d0 = d; else if (Math.abs(d - d0) > 1e-6 * Math.max(1, Math.abs(b))) same = false; }
            else if (Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(b))) same = false;
          }
          if (same && n >= 3) return o;
        }
      }
    } catch (e) { /* tidak cocok */ }
    return null;
  }

  // ---------- alur ----------
  function sessionAfter(p, ok) {
    const s = S.session; s.items.push({ code: p.code, title: p.topicTitle, level: p.level, ok, hints: S.hints });
    if (s.type === 'kuis' && ok) s.score += S.hints ? 0.5 : 1;
    if (ok) { s.run = (s.run || 0) + 1; store.best.streak = Math.max(store.best.streak, s.run); if (s.type === 'maraton') { s.streak++; store.best.marathon = Math.max(store.best.marathon, s.streak); } }
    else { s.run = 0; if (s.type === 'maraton') s.lives--; }
    U.save();
  }
  function doCheck(giveUp) {
    const p = S.cur; if (!p || S.checked) return; let res;
    if (giveUp) res = { ok: false, gaveUp: true, via: 'mc' };
    else if (U.usingTyped(p)) {
      const text = S.typed.trim(); if (!text) { U.toast('Tulis jawabanmu dulu'); return; }
      const r = KC.checkTyped(p.typed, text);
      if (r.parseError) { U.toast(r.msg); return; }
      const tebak = r.ok ? null : matchDistractor(p, text) || matchDistractor(p, KC.tanpaRibuan(text));
      res = { ok: !!r.ok, via: 'typed', text, dibaca: r.dibaca, note: r.note, guess: tebak };
    } else {
      if (!S.picked) { U.toast('Pilih salah satu jawaban dulu'); return; }
      res = { ok: !!p.options.find((o) => o.letter === S.picked).ok, via: 'mc', letter: S.picked };
    }
    res.hints = S.hints; S.checked = res; U.record(p, res.ok); sessionAfter(p, res.ok); U.render();
    const b = $('.banner'); if (b) b.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }
  function doNext() {
    const s = S.session;
    if ((s.type === 'kuis' && s.items.length >= s.n) || (s.type === 'maraton' && s.lives <= 0)) { S.view = 'ringkasan'; U.render(); window.scrollTo(0, 0); return; }
    U.newProblem(); S.focusAns = !!S.cur && U.usingTyped(S.cur); U.render(); window.scrollTo(0, 0);
  }
  function selfEval(ok) {
    const p = S.cur; if (!p || !S.revealed) return;
    S.revealed = false; U.record(p, ok); sessionAfter(p, ok);
    U.toast(ok ? 'Dicatat: benar' : 'Dicatat: perlu diulang'); doNext();
  }
  function doHint() {
    const p = S.cur; if (!p || S.checked || S.hints >= p.hints.length) return;
    const wadah = $('#hints'); if (!wadah) return; // layar lain sedang menutupi soal
    S.hints++; wadah.innerHTML = U.hintsHTML(p); const b = $('#btnHint'); if (b) { b.textContent = 'Petunjuk (' + S.hints + '/' + p.hints.length + ')'; if (S.hints >= p.hints.length) b.disabled = true; }
  }
  // lapisan tambahan diisi modul lain; urutan jalannya ditentukan di 136_render.js
  U.kait = {};
  U.render = function () {
    $$('#tabs a').forEach((a) => { if (a.dataset.view === (S.view === 'ringkasan' ? 'latihan' : S.view)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    U.renderMenu();
    if (S.view === 'belajar') U.viewBelajar(); else if (S.view === 'materi') U.viewMateri(); else if (S.view === 'statistik') U.viewStats(); else if (S.view === 'hafalan') U.viewHafalan(); else if (S.view === 'ringkasan') U.viewSummary(); else U.viewPractice();
  };
  const setHash = (v) => { try { if (location.hash !== '#' + v) location.hash = v; } catch (e) { /* abaikan */ } };
  const closeDrawer = () => { $('#side').classList.remove('open'); $('#scrim').hidden = true; };
  function goView(v) { S.view = v; S.readTopic = null; setHash(v); U.render(); window.scrollTo(0, 0); }
  function restartPractice() { U.startSession(S.mode); U.newProblem(); S.view = 'latihan'; setHash('latihan'); U.render(); }

  document.addEventListener('click', (e) => {
    const tab = e.target.closest('#tabs a'); if (tab) { e.preventDefault(); goView(tab.dataset.view); return; }
    if (e.target.closest('#scrim')) { closeDrawer(); return; }
    if (e.target.closest('#btnMenu')) { const open = $('#side').classList.toggle('open'); $('#scrim').hidden = !open; return; }
    if (e.target.closest('#btnTheme')) {
      const root = document.documentElement, cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), next = cur === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next; store.prefs.theme = next; U.save(); return;
    }
    const t = e.target.closest('[data-act]'); if (!t) return;
    const d = t.dataset;
    switch (d.act) {
      case 'scope':
        S.scope = d.type === 'all' ? { type: 'all' } : { type: d.type, id: d.id }; S.readTopic = null; if (d.type === 'topic') U.syncTrack(d.id); else if (d.type === 'group') { const gg = KC.groupById[d.id]; if (gg && gg.track !== 'trik') S.track = gg.track; } else if (d.type === 'level') S.track = 'sekolah'; U.savePrefs(); closeDrawer();
        if (S.view === 'hafalan') { U.hafalScope(S.scope); U.render(); window.scrollTo(0, 0); } else if (S.view === 'materi') U.render(); else restartPractice();
        break;
      case 'track': S.track = d.v; S.scope = { type: 'all' }; S.readTopic = null; U.savePrefs(); if (S.view === 'materi' || S.view === 'statistik' || S.view === 'hafalan') U.render(); else restartPractice(); break;
      case 'open-topic': U.syncTrack(d.id); S.scope = { type: 'topic', id: d.id }; U.savePrefs(); U.render(); window.scrollTo(0, 0); break;
      case 'practice-topic': U.syncTrack(d.id); S.scope = { type: 'topic', id: d.id }; S.readTopic = null; U.savePrefs(); restartPractice(); window.scrollTo(0, 0); break;
      case 'read-topic': U.syncTrack(d.id); S.readTopic = d.id; S.view = 'materi'; setHash('materi'); U.render(); window.scrollTo(0, 0); break;
      case 'mode': U.startSession(d.v); U.savePrefs(); U.newProblem(); S.view = 'latihan'; setHash('latihan'); U.render(); break;
      case 'level': S.level = d.v === 'auto' ? 'auto' : Number(d.v); U.savePrefs(); U.newProblem(); U.render(); break;
      case 'reveal': S.revealed = true; U.render(); { const b = $('#flashAns'); if (b) b.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' }); } break;
      case 'selfeval': selfEval(d.v === '1'); break;
      case 'format': if (S.format !== d.v && (S.format === 'flash' || d.v === 'flash')) { S.format = d.v; U.newProblem(); } S.format = d.v; U.savePrefs(); S.focusAns = d.v === 'typed'; U.render(); break;
      case 'pick': if (!S.checked) { S.picked = d.letter; U.render(); } break;
      case 'check': doCheck(false); break;
      case 'giveup': doCheck(true); break;
      case 'hint': doHint(); break;
      case 'skip': U.newProblem(); S.focusAns = !!S.cur && U.usingTyped(S.cur); U.render(); break;
      case 'new': U.newProblem(); U.render(); break;
      case 'next': doNext(); break;
      case 'restart': restartPractice(); break;
      case 'ins': {
        const inp = $('#ans'); if (!inp) break; const s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, en = inp.selectionEnd == null ? s : inp.selectionEnd;
        inp.value = inp.value.slice(0, s) + d.ins + inp.value.slice(en); const pos = s + d.ins.length; inp.focus(); inp.setSelectionRange(pos, pos); S.typed = inp.value; U.updatePreview(); break;
      }
      case 'copycode': {
        const code = S.cur && S.cur.code; if (!code) break;
        try { navigator.clipboard.writeText(code).then(() => U.toast('Kode ' + code + ' disalin. Tempel di kolom "Kode soal" untuk membuka soal yang sama.'), () => U.toast('Salin manual: ' + code)); } catch (err) { U.toast('Salin manual: ' + code); }
        break;
      }
      case 'reset-ask': S.confirmReset = true; U.render(); break;
      case 'reset-no': S.confirmReset = false; U.render(); break;
      case 'reset-yes': U.resetStats(); S.confirmReset = false; U.toast('Statistik dihapus'); U.render(); break;
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'ans') { S.typed = e.target.value; U.updatePreview(); }
    else if (e.target.id === 'q') { S.query = e.target.value; U.renderMenu(); }
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'codeform') return; e.preventDefault();
    const v = ($('#codein').value || '').trim(); if (!v) return;
    if (U.newProblem(v)) { U.savePrefs(); S.view = 'latihan'; setHash('latihan'); U.render(); }
  });
  document.addEventListener('toggle', (e) => { const el = e.target; if (el && el.classList && el.classList.contains('grp')) S.openGroups[el.dataset.g] = el.open; }, true);
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'textarea' || tag === 'select' || tag === 'summary') return;
    if (tag === 'input') { if (e.key === 'Enter' && e.target.id === 'ans') { e.preventDefault(); doCheck(false); } return; }
    if (S.view === 'hafalan') { U.hafalKey(e); return; }
    if (S.view !== 'latihan' || !S.cur) return;
    if (S.format === 'flash' && !S.checked) {
      if (e.key === 'Enter' && tag !== 'button' && tag !== 'a' && !S.revealed) { e.preventDefault(); S.revealed = true; U.render(); }
      else if (S.revealed && (e.key === '1' || e.key === '2')) selfEval(e.key === '2');
      else if (e.key === 'h' || e.key === 'H') doHint();
      return;
    }
    if (e.key === 'Enter') { if (tag === 'button' || tag === 'a') return; e.preventDefault(); if (S.checked) doNext(); else doCheck(false); return; }
    if (!S.checked && !U.usingTyped(S.cur)) {
      let idx = 'ABCDE'.indexOf(e.key.toUpperCase()); if (idx < 0) idx = '12345'.indexOf(e.key);
      if (idx >= 0 && idx < S.cur.options.length) { S.picked = S.cur.options[idx].letter; U.render(); return; }
    }
    if (e.key === 'h' || e.key === 'H') doHint();
  });
  window.addEventListener('hashchange', () => {
    const v = location.hash.slice(1);
    if (['latihan', 'materi', 'statistik', 'hafalan', 'belajar'].includes(v) && v !== S.view && !(v === 'latihan' && S.view === 'ringkasan')) { S.view = v; S.readTopic = null; U.render(); }
  });

  // tinggi bilah atas yang menempel (0 bila tidak menempel), dipakai untuk scroll-margin dan menu samping
  const setHdr = () => { const h = $('.top'); if (!h) return; const sticky = getComputedStyle(h).position === 'sticky'; document.documentElement.style.setProperty('--hdr', (sticky ? Math.ceil(h.getBoundingClientRect().height) : 0) + 'px'); };
  setHdr(); window.addEventListener('resize', setHdr); window.addEventListener('load', setHdr);
})();
