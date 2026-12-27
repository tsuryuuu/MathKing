/* tabel.js: latihan mengisi sel B/S pada tabel kebenaran, diperiksa per baris (materi dk-proposisi). */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, S, esc } = U;
  const TOPIK = 'dk-proposisi', NAMA = ['', 'Mudah', 'Sedang', 'Sulit'];
  // mesin logika ada di paket diskrit, jadi diambil saat dipakai
  const logika = () => KC.DK && KC.DK.logika;
  const soal = (L, lv) => {
    const { V, N, AND, OR, IMP, IFF } = L, p = V('p'), q = V('q'), r = V('r');
    return [
      [AND(p, q), OR(p, q), IMP(p, q), IFF(p, q), AND(N(p), q), OR(p, N(q)), IMP(q, p), IMP(N(p), q)],
      [N(AND(p, q)), N(OR(p, q)), N(IMP(p, q)), AND(IMP(p, q), N(p)), IMP(AND(p, q), p), OR(N(p), AND(p, q)), IFF(IMP(p, q), q), IMP(N(q), N(p))],
      [IMP(AND(p, q), r), OR(AND(p, q), r), AND(IMP(p, q), IMP(q, r)), IFF(OR(p, q), r), IMP(p, OR(q, r)), AND(OR(p, N(q)), r)],
    ][lv - 1];
  };
  // kolom yang diisi: tiap bagian majemuk dari dalam ke luar, tanpa kembar
  const bagian = (L, f, hasil = []) => {
    if (f.v) return hasil;
    bagian(L, f.a, hasil); if (f.b) bagian(L, f.b, hasil);
    if (!hasil.some((g) => L.lbl(g) === L.lbl(f))) hasil.push(f);
    return hasil;
  };

  let T = null, level = 1;
  function baru() {
    const L = logika(), daftar = soal(L, level).filter((f) => !T || L.lbl(f) !== T.rumus);
    const f = daftar[Math.floor(Math.random() * daftar.length)], vars = level === 3 ? ['p', 'q', 'r'] : ['p', 'q'], kolom = bagian(L, f);
    const baris = L.baris(vars).map((e) => ({ tetap: vars.map((v) => e[v]), kunci: kolom.map((g) => L.nilai(g, e)), isi: kolom.map(() => null), cek: null }));
    T = { rumus: L.lbl(f), judul: vars.concat(kolom.map((g) => L.lbl(g))), baris, pesan: 'Ketuk sel untuk memilih B (benar) atau S (salah), lalu tekan Cek pada barisnya.' };
  }
  const BS = (x) => (x === null ? '·' : x ? 'B' : 'S');
  function isiKartu() {
    let h = '<h2>✍️ Latihan isi tabel kebenaran</h2>';
    if (!T) return h + '<p class="cap">Isi sendiri sel B/S, diperiksa baris demi baris. Tidak memengaruhi statistik.</p><button type="button" class="btn primary" data-tk="mulai">Mulai latihan tabel</button>';
    h += '<div class="seg" role="group" aria-label="Tingkat tabel">' + [1, 2, 3].map((v) => '<button type="button" data-tk="level" data-v="' + v + '" aria-pressed="' + (v === level) + '">' + NAMA[v] + '</button>').join('') + '</div>';
    h += '<p class="tk-rumus">' + esc(T.rumus) + '</p><div class="tk-gulir"><table><thead><tr>' + T.judul.map((j) => '<th scope="col">' + esc(j) + '</th>').join('') + '<th scope="col">Cek</th></tr></thead><tbody>';
    h += T.baris.map((b, i) => '<tr>' + b.tetap.map((x) => '<td class="tetap">' + BS(x) + '</td>').join('') + b.isi.map((x, j) => {
      const tanda = b.cek ? (x === b.kunci[j] ? ' benar' : ' salah') : '', beres = b.cek === 'benar';
      return '<td><button type="button" class="tk-sel' + tanda + '" data-tk="sel" data-b_="' + i + '" data-k="' + j + '"' + (beres ? ' disabled' : '') + ' aria-label="Baris ' + (i + 1) + ', ' + esc(T.judul[b.tetap.length + j]) + ': ' + (x === null ? 'kosong' : x ? 'benar' : 'salah') + (b.cek ? (x === b.kunci[j] ? ', tepat' : ', keliru') : '') + '">' + BS(x) + '</button></td>';
    }).join('') + '<td>' + (b.cek === 'benar' ? '<b style="color:var(--good)" aria-label="baris benar">✓</b>' : '<button type="button" class="btn sm tk-cek" data-tk="cek" data-b_="' + i + '" aria-label="Cek baris ' + (i + 1) + '">' + (b.cek ? '✕' : 'Cek') + '</button>') + '</td></tr>').join('');
    const beres = T.baris.filter((b) => b.cek === 'benar').length;
    h += '</tbody></table></div><p role="status">' + esc(T.pesan) + '</p><p class="cap">' + (beres === T.baris.length ? '🎉 Semua baris benar.' : beres + ' dari ' + T.baris.length + ' baris benar.') + '</p>';
    return h + '<button type="button" class="btn" data-tk="baru">Tabel baru</button>';
  }
  function segarkan(fokus) {
    const k = $('#view .tk'); if (!k) return;
    k.innerHTML = isiKartu();
    const el = fokus && k.querySelector(fokus); if (el) el.focus({ preventScroll: true });
  }
  const sel = (i, j) => '[data-tk="sel"][data-b_="' + i + '"][data-k="' + j + '"]';
  function isi(i, j, nilai) {
    const b = T.baris[i]; if (b.cek === 'benar') return;
    b.isi[j] = nilai; b.cek = null; segarkan(sel(i, j));
  }

  function hias() {
    const id = S.view === 'materi' ? S.readTopic || (S.scope.type === 'topic' ? S.scope.id : '') : S.view === 'latihan' && S.cur ? S.cur.topic : '';
    if (id !== TOPIK || !logika() || $('#view .tk')) return;
    const k = document.createElement('section'); k.className = 'card sec tk'; k.innerHTML = isiKartu();
    $('#view').appendChild(k);
  }
  const render = U.render;
  U.render = function () { const hasil = render.apply(this, arguments); hias(); return hasil; };

  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-tk]'); if (!t) return;
    const a = t.dataset.tk, i = Number(t.dataset.b_), j = Number(t.dataset.k);
    if (a === 'mulai' || a === 'baru') { baru(); segarkan('[data-tk="sel"]'); }
    else if (a === 'level') { level = Number(t.dataset.v); baru(); segarkan('[data-tk="level"][data-v="' + level + '"]'); }
    else if (a === 'sel') isi(i, j, T.baris[i].isi[j] !== true); // kosong -> B -> S -> B
    else if (a === 'cek') {
      const b = T.baris[i], kosong = b.isi.filter((x) => x === null).length;
      if (kosong) { T.pesan = 'Baris ' + (i + 1) + ': masih ada ' + kosong + ' sel kosong.'; return segarkan('[data-tk="cek"][data-b_="' + i + '"]'); }
      const salah = b.isi.filter((x, n) => x !== b.kunci[n]).length;
      b.cek = salah ? 'salah' : 'benar';
      T.pesan = 'Baris ' + (i + 1) + (salah ? ': ' + salah + ' sel masih keliru (bertanda merah). Perbaiki lalu cek lagi.' : ' benar!');
      segarkan(salah ? sel(i, b.isi.findIndex((x, n) => x !== b.kunci[n])) : '[data-tk="cek"]');
    }
  });
  // ketik B atau S pada sel; dihentikan di sini supaya tidak ikut memilih opsi soal (fase capture)
  window.addEventListener('keydown', (e) => {
    const t = e.target.closest && e.target.closest('.tk'); if (!t || e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    const k = e.key.toLowerCase();
    if (e.target.dataset.tk === 'sel' && (k === 'b' || k === 's')) { e.preventDefault(); isi(Number(e.target.dataset.b_), Number(e.target.dataset.k), k === 'b'); }
  }, true);
})();
