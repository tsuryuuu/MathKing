/* coret.js: kertas coret-coretan untuk jari atau stylus. Coretan disimpan sebagai daftar goresan per soal. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, S } = U;
  const WARNA = { tinta: () => getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#000', merah: () => '#e0342b', biru: () => '#2673e8' };
  const NAMA = { tinta: 'Hitam atau putih sesuai tema', merah: 'Merah', biru: 'Biru' };
  let setengah = false, diAtas = false, goresan = [], kode = null, warna = 'tinta', penghapus = false, aktif = null, kotak = null, kanvas, ctx;

  // coretan soal yang belum dijawab disimpan, supaya tidak hilang bila HP memuat ulang halaman
  const SIMPAN = 'mathking.coret', UMUR = 12 * 3600 * 1000;
  let lepasKembali = null;
  function baca() {
    try {
      const d = JSON.parse(localStorage.getItem(SIMPAN));
      return d && typeof d.kode === 'string' && Array.isArray(d.goresan) && d.goresan.every((g) => g && (g.kosong || Array.isArray(g.t))) && Date.now() - d.waktu < UMUR ? d : null;
    } catch (e) { return null; }
  }
  const lupakan = () => { try { localStorage.removeItem(SIMPAN); } catch (e) { /* tanpa penyimpanan */ } };
  function simpan() {
    let mulai = 0; goresan.forEach((g, i) => { if (g.kosong) mulai = i + 1; });
    if (!kode || S.checked || mulai === goresan.length) return lupakan();
    const isi = goresan.slice(mulai).map((g) => ({ warna: g.warna, hapus: g.hapus, t: g.t.map(([x, y]) => [Math.round(x), Math.round(y)]) }));
    let teks = JSON.stringify({ kode, goresan: isi, waktu: Date.now() });
    // coretan sangat panjang: goresan terlama dilepas supaya tidak memenuhi kuota statistik
    while (teks.length > 200000 && isi.length > 1) { isi.splice(0, Math.ceil(isi.length / 10)); teks = JSON.stringify({ kode, goresan: isi, waktu: Date.now() }); }
    try { localStorage.setItem(SIMPAN, teks); } catch (e) { /* kuota penuh: coretan tetap ada di layar */ }
  }
  U.coretKode = () => { const d = baca(); return d ? d.kode : null; };

  function buat() {
    kotak = document.createElement('div');
    kotak.id = 'coret'; kotak.hidden = true; kotak.setAttribute('role', 'dialog'); kotak.setAttribute('aria-modal', 'true'); kotak.setAttribute('aria-label', 'Kertas coretan');
    const alat = (a, label, nama) => '<button type="button" class="btn sm" data-alat="' + a + '" aria-label="' + nama + '" title="' + nama + '">' + label + '</button>';
    const teks = (t) => '<span class="coret-teks"> ' + t + '</span>';
    kotak.innerHTML = '<div class="coret-atas"><b>Coretan</b><span class="sp"></span>' + alat('posisi', '↕', 'Pindah ke atas atau bawah') + alat('ukuran', '', 'Ganti ukuran kertas') + alat('tutup', '✕' + teks('Tutup'), 'Tutup coretan') + '</div><div class="coret-soal"></div><canvas aria-label="Area menggambar"></canvas>' +
      '<div class="coret-alat">' + Object.keys(WARNA).map((w) => '<button type="button" class="coret-warna w-' + w + '" data-warna="' + w + '" aria-label="' + NAMA[w] + '" title="' + NAMA[w] + '"></button>').join('') +
      alat('hapus', '▭' + teks('Penghapus'), 'Penghapus') + alat('undo', '↶' + teks('Undo'), 'Batalkan goresan terakhir') + alat('kosong', '🗑' + teks('Semua'), 'Hapus semua') + '</div>';
    document.body.appendChild(kotak);
    kanvas = kotak.querySelector('canvas'); ctx = kanvas.getContext('2d');

    const titik = (e) => { const r = kanvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    kanvas.addEventListener('pointerdown', (e) => {
      // satu goresan sekaligus; stylus mengalahkan sentuhan telapak tangan
      if (aktif && !(e.pointerType === 'pen' && aktif.jenis === 'touch')) return;
      if (aktif) goresan.pop();
      if (e.button > 0) return;
      e.preventDefault();
      aktif = { id: e.pointerId, jenis: e.pointerType, g: { warna, hapus: penghapus, t: [titik(e)] } };
      goresan.push(aktif.g);
      try { kanvas.setPointerCapture(e.pointerId); } catch (err) { /* peramban lama */ }
      gambarUlang();
    });
    kanvas.addEventListener('pointermove', (e) => {
      if (!aktif || e.pointerId !== aktif.id) return;
      const dulu = aktif.g.t[aktif.g.t.length - 1], kini = titik(e);
      aktif.g.t.push(kini); garis(aktif.g, [dulu, kini]);
    });
    const selesai = (e) => { if (aktif && e.pointerId === aktif.id) { aktif = null; gambarUlang(); simpan(); } };
    kanvas.addEventListener('pointerup', selesai); kanvas.addEventListener('pointercancel', selesai);

    kotak.addEventListener('click', (e) => {
      const t = e.target.closest('[data-alat], [data-warna]'); if (!t) return;
      if (t.dataset.warna) { warna = t.dataset.warna; penghapus = false; }
      else if (t.dataset.alat === 'hapus') penghapus = !penghapus;
      else if (t.dataset.alat === 'undo') { goresan.pop(); gambarUlang(); }
      else if (t.dataset.alat === 'ukuran') { setengah = !setengah; aturUkuran(); }
      else if (t.dataset.alat === 'posisi') { diAtas = !diAtas; aturUkuran(); }
      else if (t.dataset.alat === 'kosong') { if (goresan.length && !goresan[goresan.length - 1].kosong) goresan.push({ kosong: true }); gambarUlang(); }
      else tutup();
      if (t.dataset.alat === 'undo' || t.dataset.alat === 'kosong') simpan();
      tandai();
    });
  }

  function garis(g, t) {
    ctx.globalCompositeOperation = g.hapus ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = g.hapus ? '#000' : WARNA[g.warna]();
    ctx.lineWidth = g.hapus ? 24 : 2.5; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    if (t.length === 1) { ctx.arc(t[0][0], t[0][1], ctx.lineWidth / 2, 0, 2 * Math.PI); ctx.fill(); return; }
    ctx.moveTo(t[0][0], t[0][1]); for (let i = 1; i < t.length; i++) ctx.lineTo(t[i][0], t[i][1]);
    ctx.stroke();
  }
  function gambarUlang() {
    ctx.clearRect(0, 0, kanvas.width, kanvas.height);
    // "hapus semua" tercatat sebagai penanda, jadi bisa di-undo
    let mulai = 0; goresan.forEach((g, i) => { if (g.kosong) mulai = i + 1; });
    goresan.slice(mulai).forEach((g) => garis(g, g.t));
  }
  function ukur() {
    if (!kotak || kotak.hidden) return;
    const r = kanvas.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 2);
    kanvas.width = Math.round(r.width * k); kanvas.height = Math.round(r.height * k);
    ctx.setTransform(k, 0, 0, k, 0, 0); gambarUlang();
  }
  // setengah layar: halaman di belakangnya tetap bisa digulir dan diketuk
  function aturUkuran() {
    kotak.classList.toggle('setengah', setengah); kotak.classList.toggle('atas', setengah && diAtas);
    kotak.setAttribute('aria-modal', String(!setengah));
    const akar = document.documentElement.classList;
    akar.toggle('coret-buka', !setengah); akar.toggle('coret-setengah', setengah && !diAtas); akar.toggle('coret-setengah-atas', setengah && diAtas);
    kotak.querySelector('[data-alat="posisi"]').hidden = !setengah;
    kotak.querySelector('[data-alat="ukuran"]').textContent = setengah ? '⛶ Penuh' : '⬒ Setengah Layar';
    ukur();
  }
  const lepasKelas = () => document.documentElement.classList.remove('coret-buka', 'coret-setengah', 'coret-setengah-atas');
  function tandai() {
    $$('[data-warna]', kotak).forEach((b) => b.setAttribute('aria-pressed', String(!penghapus && b.dataset.warna === warna)));
    kotak.querySelector('[data-alat="hapus"]').setAttribute('aria-pressed', String(penghapus));
  }
  const soalBaru = () => {
    const k = S.cur ? S.cur.code : null; if (k === kode) return;
    const d = baca(); kode = k; aktif = null;
    goresan = d && d.kode === k ? d.goresan : [];
    if (d && d.kode !== k) lupakan();
  };
  function buka() {
    if (!S.cur) return;
    if (!kotak) buat();
    soalBaru();
    const stem = $('#view .prob .stem'), opsi = $('#view .prob .opts');
    const soal = kotak.querySelector('.coret-soal');
    soal.innerHTML = (stem ? stem.innerHTML : '') + (opsi ? '<ul>' + $$('.opt', opsi).map((o) => '<li>' + o.innerHTML + '</li>').join('') + '</ul>' : '');
    kotak.hidden = false;
    if (lepasKembali) lepasKembali();
    lepasKembali = U.tahanKembali(tutup);
    tandai(); aturUkuran(); kotak.querySelector('[data-alat="tutup"]').focus();
  }
  function tutup() {
    if (!kotak || kotak.hidden) return;
    kotak.hidden = true; aktif = null; lepasKelas();
    if (lepasKembali) { lepasKembali(); lepasKembali = null; }
    const b = $('[data-act="coret"]'); if (b) b.focus();
  }

  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-act="coret"]')) buka(); });
  // selama kertas terbuka, pintasan keyboard aplikasi tidak boleh jalan
  window.addEventListener('keydown', (e) => {
    if (!kotak || kotak.hidden) return;
    if (!setengah) e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(); }
  }, true);
  window.addEventListener('resize', ukur);
  window.addEventListener('hashchange', tutup);
  const gambar = U.render;
  U.render = function () { const hasil = gambar.apply(this, arguments); if (S.cur && S.cur.code !== kode) { soalBaru(); tutup(); } if (S.cur && S.checked) lupakan(); return hasil; };
})();
