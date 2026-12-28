/* keypad.js: papan ketik matematika untuk layar sentuh (mode Isian). Keyboard fisik tetap bisa dipakai. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, S, store, esc } = U;
  const sentuh = window.matchMedia('(pointer: coarse)');

  // [label, sisipan]; 'hapus' dan 'bersih' adalah perintah
  const ANGKA_SD = [['7'], ['8'], ['9'], ['÷'], ['⌫', 'hapus'], ['4'], ['5'], ['6'], ['×'], ['/'], ['1'], ['2'], ['3'], ['−'], ['%'], ['0'], [','], ['␣', ' '], ['+'], ['(…', '(']];
  // enam kolom supaya keypad pendek: fungsi, lalu huruf, lalu blok angka
  const LENGKAP = [['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['ln', 'ln('], ['√', '√('], ['^'],
    ['x'], ['y'], ['π', 'pi'], ['e'], ['('], [')'],
    ['7'], ['8'], ['9'], ['×'], ['÷'], ['⌫', 'hapus'],
    ['4'], ['5'], ['6'], ['+'], ['−'], ['/'],
    ['1'], ['2'], ['3'], ['0'], ['.'], [',']];

  const aktif = (p) => !!p.typed && p.typed.kind !== 'text' && sentuh.matches && !store.prefs.kbHP;

  function html(p) {
    const t = p.typed;
    if (!t || t.kind === 'text' || !sentuh.matches) return '';
    const ganti = '<button type="button" class="btn sm ghost kp-ganti">' + (store.prefs.kbHP ? '⌨ Pakai keypad matematika' : '⌨ Keyboard HP') + '</button>';
    if (!aktif(p)) return '<div class="kp-kaki">' + ganti + '</div>';
    const vars = t.kind === 'expr' ? t.vars || ['x'] : [];
    const tombol = ([label, ins]) => {
      const k = ins === undefined ? label : ins, mati = (k === 'x' || k === 'y') && !vars.includes(k);
      const jenis = k === 'hapus' ? ' kp-hapus' : /^[0-9.,]$/.test(k) ? ' kp-angka' : '';
      const nama = k === 'hapus' ? ' aria-label="Hapus"' : k === ' ' ? ' aria-label="Spasi"' : '';
      return '<button type="button" class="kp-t' + jenis + '" data-kp="' + esc(k) + '"' + nama + (mati ? ' disabled' : '') + '>' + esc(label) + '</button>';
    };
    const lain = [];
    if (!t.sd) {
      lain.push(['|x|', 'abs('], ['∞', 'inf']);
      vars.filter((v) => v !== 'x' && v !== 'y').forEach((v) => lain.push([v, v]));
      if (t.plusC) lain.push(['+ C', ' + C']);
      if (t.div !== undefined) lain.push(['divergen', 'divergen']);
    }
    return '<div class="kp" role="group" aria-label="Papan ketik matematika"><div class="kp-grid' + (t.sd ? '' : ' kp-6') + '">' + (t.sd ? ANGKA_SD : LENGKAP).map(tombol).join('') + '</div>' +
      '<div class="kp-kaki">' + lain.map(tombol).join('') + '<button type="button" class="kp-t" data-kp="bersih">Bersihkan</button>' + ganti.replace('⌨ Keyboard HP', '⌨ HP').replace('kp-ganti"', 'kp-ganti" aria-label="Keyboard HP"') + '</div></div>';
  }
  // kotak "isi sendiri" pada latihan per langkah: jawabannya selalu angka
  const MINI = [['7'], ['8'], ['9'], ['⌫', 'hapus'], ['4'], ['5'], ['6'], ['−'], ['1'], ['2'], ['3'], ['/'], ['0'], [','], ['.']];
  const pakaiMini = () => sentuh.matches && !store.prefs.kbHP;
  function mini() {
    if (!sentuh.matches) return '';
    const ganti = '<button type="button" class="btn sm ghost kp-ganti">' + (store.prefs.kbHP ? '⌨ Pakai keypad matematika' : '⌨ Keyboard HP') + '</button>';
    if (!pakaiMini()) return '<div class="kp-kaki">' + ganti + '</div>';
    return '<div class="kp kp-mini" role="group" aria-label="Papan ketik angka"><div class="kp-grid">' +
      MINI.map(([label, ins]) => '<button type="button" class="kp-t' + (ins === 'hapus' ? ' kp-hapus' : ' kp-angka') + '" data-kp="' + (ins || label) + '"' + (ins === 'hapus' ? ' aria-label="Hapus"' : '') + '>' + label + '</button>').join('') +
      '</div><div class="kp-kaki">' + ganti + '</div></div>';
  }
  U.keypad = { aktif, html, mini, pakaiMini };

  const UTUH = /(sin\(|cos\(|tan\(|abs\(|ln\(|√\(|divergen|inf|pi| \+ C)$/;
  function tekan(k, el) {
    if (!el || el.disabled) return;
    let a = el.selectionStart == null ? el.value.length : el.selectionStart;
    const z = el.selectionEnd == null ? a : el.selectionEnd;
    let sisip = k;
    if (k === 'bersih') { el.value = ''; a = 0; sisip = ''; }
    else {
      if (k === 'hapus') { sisip = ''; if (a === z && a > 0) { const m = el.value.slice(0, a).match(UTUH); a -= m ? m[0].length : 1; } }
      else if (k === ',' && S.cur && S.cur.typed.kind === 'tuple') sisip = ', '; // "1,2" tanpa spasi terbaca sebagai desimal
      el.value = el.value.slice(0, a) + sisip + el.value.slice(z);
    }
    el.focus(); el.setSelectionRange(a + sisip.length, a + sisip.length);
    if (el.id === 'ans') { S.typed = el.value; U.updatePreview(); }
    else el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // cegah tombol mengambil fokus, supaya kursor tetap di kolom jawaban
  document.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('.kp-t')) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('.kp-t, .kp-ganti'); if (!t) return;
    const latih = t.closest('details.latih');
    if (t.classList.contains('kp-t')) return tekan(t.dataset.kp, latih ? latih.querySelector('.lt-in') : $('#ans'));
    store.prefs.kbHP = !store.prefs.kbHP; U.save(); S.focusAns = !latih; U.render();
  });
})();
