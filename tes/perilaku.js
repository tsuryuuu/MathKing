// Uji perilaku: data rusak, keyboard, kode soal, akhir sesi, dan klik acak.
const { chromium } = require('playwright');
const path = require('path');
const URL_ = 'file://' + path.resolve(__dirname, '../dist/index.html');
const KEY = 'kalkulus-tanpa-batas.v1';
(async () => {
  const b = require('./awal').penggunaLama(await chromium.launch()); let gagal = 0;
  const cek = (nama, ok, info) => { if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok || !info ? '' : ' :: ' + info)); };
  const buka = async (simpanan) => {
    const ctx = await b.newContext({ viewport: { width: 375, height: 800 } }); const p = await ctx.newPage();
    await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    if (simpanan !== undefined) await ctx.addInitScript(([k, v]) => { if (!sessionStorage.getItem('x')) { localStorage.setItem(k, v); sessionStorage.setItem('x', 1); } }, [KEY, simpanan]);
    await p.goto(URL_); await p.waitForTimeout(250);
    await p.evaluate(() => window.KC && KC.muatSemua && KC.muatSemua()).catch(() => {});
    return { p, errs, ctx };
  };
  // 1. data simpanan rusak tidak boleh mematikan aplikasi
  for (const [nama, v] of Object.entries({ 'bukan JSON': '{rusak', 'null': 'null', 'angka': '7', 'total null': '{"total":null,"best":null,"days":null,"topics":null}', 'topik aneh': '{"topics":{"lim-substitusi":null},"prefs":{"scope":null},"salah":{"a":null},"cards":{"x":null},"log":{"2026-12-26":null}}', 'jenis salah': '{"total":"x","days":[],"prefs":"y","cards":5}' })) {
    const { p, errs, ctx } = await buka(v);
    let ok = false;
    try {
      ok = await p.evaluate(() => { if (!KC.ui.S.cur) return false; KC.ui.S.scope = { type: 'topic', id: 'lim-substitusi' }; KC.ui.newProblem(); KC.ui.render(); document.querySelector('[data-act="giveup"]').click();
        for (const v of ['statistik', 'belajar', 'hafalan', 'latihan']) document.querySelector('#tabs a[data-view="' + v + '"]').click(); return !!document.querySelector('#view').children.length && Number.isFinite(KC.ui.store.total.n); });
    } catch (e) { errs.push(e.message); }
    cek('data rusak: ' + nama, ok && !errs.length, errs[0]); await ctx.close();
  }
  { // 2. Enter pada ringkasan lipat tidak ikut memeriksa jawaban
    const { p, ctx } = await buka();
    await p.keyboard.press('a');
    await p.evaluate(() => { document.querySelector('#view').insertAdjacentHTML('beforeend', '<details id="ujiLipat"><summary id="ujiSum">x</summary>y</details>'); });
    await p.focus('#ujiSum'); await p.keyboard.press('Enter');
    cek('Enter pada lipatan membuka lipatan, bukan memeriksa', await p.evaluate(() => !KC.ui.S.checked)); await ctx.close();
  }
  { // 3. membuka kode soal menyesuaikan jalur menu
    const { p, ctx } = await buka();
    const r = await p.evaluate(() => { const c = KC.generate('sd4-pecahan', 2, 99).code; document.querySelector('#codein').value = c; document.querySelector('#codeform').requestSubmit(); return [KC.ui.S.track, KC.ui.S.cur.topic]; });
    cek('kode soal sekolah memindahkan menu ke jalur sekolah', r[0] === 'sekolah' && r[1] === 'sd4-pecahan', r.join()); await ctx.close();
  }
  for (const [mode, habis] of [['kuis', 10], ['maraton', 3]]) { // 4. sesi yang sudah selesai tidak boleh berlanjut lewat ganti level
    const { p, ctx } = await buka();
    const r = await p.evaluate(([mode, habis]) => { const klik = (s) => document.querySelector(s).click(); klik('[data-act="mode"][data-v="' + mode + '"]');
      for (let i = 0; i < habis; i++) { klik('[data-act="giveup"]'); if (i < habis - 1) klik('[data-act="next"]'); }
      klik('[data-act="level"][data-v="1"]'); const s = KC.ui.S.session; return [s.items.length, s.lives, KC.ui.S.view]; }, [mode, habis]);
    cek(mode + ': ganti level setelah habis memulai sesi baru', r[0] === 0 && r[1] === 3, r.join()); await ctx.close();
  }
  { // 5. klik acak
    const { p, errs, ctx } = await buka();
    await p.evaluate(async () => { let s = 7; const acak = (n) => (s = (s * 48271) % 2147483647) % n; window.confirm = () => true;
      for (let i = 0; i < 4000; i++) {
        const els = [...document.querySelectorAll('button, summary, #tabs a, select')].filter((e) => e.offsetParent && e.id !== 'btnTheme' && !(e.dataset.act === 'reset-yes'));
        if (!els.length) { document.querySelector('#tabs a[data-view="latihan"]').click(); continue; }
        const e = els[acak(els.length)];
        if (e.tagName === 'SELECT') { e.selectedIndex = acak(e.options.length); e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click();
        if (i % 9 === 0) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: ['Enter', '1', '2', 'h', 'a', ' '][acak(6)], bubbles: true }));
        if (i % 50 === 0) await new Promise((r) => setTimeout(r, 0));
      } });
    cek('4000 klik acak tanpa galat', !errs.length, [...new Set(errs)].slice(0, 4).join(' | ')); await ctx.close();
  }
  console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LULUS');
  await b.close(); process.exit(gagal ? 1 : 0);
})();
