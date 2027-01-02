/* impor.js: ekspor/impor cadangan .json dengan pratinjau dan konfirmasi, serta teks lisensi komponen. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc } = U;
  const LISENSI = __LISENSI__;
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const tgl = (s) => { const [y, m, d] = s.split('-').map(Number); return d + ' ' + BULAN[m - 1] + ' ' + y; };
  const jam = (ms) => { const d = new Date(ms); return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() + ', ' + String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0'); };
  // cap waktu untuk nama berkas, waktu setempat: 2027-01-02_203145
  const cap = (d = new Date()) => U.dayKey(d) + '_' + [d.getHours(), d.getMinutes(), d.getSeconds()].map((v) => String(v).padStart(2, '0')).join('');
  const rb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const JENJANG = { sd: 'SD', smp: 'SMP', sma: 'SMA', univ: 'Universitas' };

  // ---------- dialog ----------
  let pembuka = null, h = null;
  function tutup() {
    const d = $('#dlg'); if (d) d.remove();
    document.removeEventListener('keydown', tombol, true);
    h = null;
    if (pembuka && document.contains(pembuka)) pembuka.focus();
    pembuka = null;
  }
  function tombol(e) {
    if (e.key === 'Escape') { e.preventDefault(); tutup(); return; }
    if (e.key !== 'Tab') return;
    const fokus = [...$('#dlg').querySelectorAll('button,[tabindex="0"]')].filter((x) => !x.disabled);
    if (!fokus.length) return;
    const awal = fokus[0], akhir = fokus[fokus.length - 1];
    if (e.shiftKey && document.activeElement === awal) { e.preventDefault(); akhir.focus(); }
    else if (!e.shiftKey && document.activeElement === akhir) { e.preventDefault(); awal.focus(); }
    else if (!$('#dlg').contains(document.activeElement)) { e.preventDefault(); awal.focus(); }
  }
  function buka(judul, isi, aksi) {
    tutup();
    pembuka = document.activeElement;
    document.body.insertAdjacentHTML('beforeend', '<div id="dlg" class="dlg-latar" data-f="latar"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-jd"><h2 id="dlg-jd">' + esc(judul) + '</h2>' + isi + '<div class="actions dlg-aksi">' + aksi + '</div></div></div>');
    document.addEventListener('keydown', tombol, true);
    const awal = $('#dlg [data-f="batal"]') || $('#dlg [data-f="tutup"]'); if (awal) awal.focus();
  }

  // ---------- pratinjau impor ----------
  const jadwalTeks = (r, kosong) => r.jadwal.length ? r.jadwal.map((j) => esc(j.mk) + ' ' + j.nama + ': ' + tgl(j.tgl)).join('<br>') : kosong;
  const tesTeks = (r, kosong) => r.tes ? esc(JENJANG[r.tes.jenjang] || r.tes.jenjang) + ', ' + tgl(new Date(r.tes.waktu).toISOString().slice(0, 10)) : kosong;
  function tinjau(teks, sumber) {
    const r = U.cad.periksa(teks);
    if (!r.ok) {
      buka('Cadangan tidak bisa dipakai', '<p class="cap">' + esc(sumber) + '</p><ul class="dlg-masalah">' + r.alasan.filter(Boolean).map((a) => '<li>' + esc(a) + '</li>').join('') + '</ul><p><b>Data di perangkat ini tidak diubah.</b></p>', '<button type="button" class="btn primary" data-f="tutup">Tutup</button>');
      return false;
    }
    const a = U.cad.sekarang(), b = r.ringkas;
    const baris = [
      ['Latihan terakhir', a.terakhir ? tgl(a.terakhir) : '–', b.terakhir ? tgl(b.terakhir) : '–'],
      ['Soal dikerjakan', rb(a.soal), rb(b.soal)],
      ['Soal benar', rb(a.benar), rb(b.benar)],
      ['Topik berprogres', a.topik, b.topik],
      ['Hari berlatih', a.hari, b.hari],
      ['Rekor benar beruntun', a.streak, b.streak],
      ['Kartu hafalan', a.kartu, b.kartu],
      ['Catatan salah', a.salah, b.salah],
      ['Riwayat ujian', a.ujian, b.ujian],
      ['Jadwal UTS/UAS', jadwalTeks(a, '–'), jadwalTeks(b, 'Tidak ada di berkas, yang sekarang dipertahankan')],
      ['Tes penempatan', tesTeks(a, '–'), tesTeks(b, 'Tidak ada di berkas, yang sekarang dipertahankan')],
    ];
    const peringatan = [];
    if (b.soal < a.soal) peringatan.push('Berkas ini lebih lama dari data sekarang: soal dikerjakan turun dari ' + rb(a.soal) + ' menjadi ' + rb(b.soal) + '. Progres yang lebih baru akan hilang.');
    if (a.terakhir && b.terakhir && b.terakhir < a.terakhir) peringatan.push('Latihan terakhir di berkas (' + tgl(b.terakhir) + ') lebih lama dari di perangkat ini (' + tgl(a.terakhir) + ').');
    if (!r.bersidik) peringatan.push('Berkas tanpa sidik pemeriksa (dibuat versi lama), jadi keutuhan isinya tidak bisa dipastikan. Bentuknya sudah diperiksa.');
    for (const c of r.catatan) peringatan.push(c.charAt(0).toUpperCase() + c.slice(1) + '.');
    const isi = '<p class="cap">' + esc(sumber) + (r.dibuat ? ', dibuat ' + jam(r.dibuat) : '') + '. Semua progres di perangkat ini akan diganti dengan isi berkas.</p>' +
      '<table class="dlg-tabel"><thead><tr><th scope="col"><span class="sr-only">Data</span></th><th scope="col">Sekarang</th><th scope="col">Isi berkas</th></tr></thead><tbody>' +
      baris.map((x) => '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td><td>' + x[2] + '</td></tr>').join('') + '</tbody></table>' +
      (peringatan.length ? '<ul class="dlg-peringatan">' + peringatan.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '');
    buka('Ganti data dengan cadangan ini?', isi, '<button type="button" class="btn" data-f="batal">Batal</button><button type="button" class="btn primary" data-f="ya">Ganti data</button>');
    h = r; // setelah buka(): buka() menutup dialog lama dan mengosongkan h
    return true;
  }
  U.tinjauImpor = tinjau;

  // ---------- unduh dan impor berkas ----------
  // di dalam Artifact, unduhan biasa diblokir viewer: berkas diserahkan lewat kapabilitas "downloads"
  // dan dicatat sebagai cadangan hanya bila penyimpanannya diterima. Di web/PWA biasa dipakai tautan unduh.
  U.unduhCadangan = async () => {
    const n = U.store.total.n, nama = 'mathking-cadangan-' + cap() + '.json', teks = U.cad.buat();
    const ditaruh = () => { U.cad.tandai(n); U.toast('Cadangan disimpan: ' + nama); };
    const klaim = globalThis.claude, dalamArtifact = !!klaim && typeof klaim.use === 'function';
    if (dalamArtifact) {
      let dl = null; try { dl = await klaim.use('downloads'); } catch (err) { dl = null; }
      if (dl) {
        try { await dl.save({ filename: nama, data: teks }); ditaruh(); }
        catch (err) { U.toast(err && err.code === 'declined' ? 'Penyimpanan dibatalkan, data belum dicadangkan.' : 'Penyimpanan gagal. Pakai Salin teks.'); }
        return;
      }
    }
    try {
      const url = URL.createObjectURL(new Blob([teks], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (dalamArtifact) U.toast('Unduhan belum tentu berhasil di sini. Pakai Salin teks supaya pasti.');
      else { U.cad.tandai(n); U.toast('Cadangan diunduh: ' + nama + '. Kalau tidak muncul, pakai Salin teks.'); }
    } catch (err) { U.toast('Unduhan tidak tersedia di sini. Pakai Salin teks.'); }
  };
  async function bacaBerkas(f) {
    if (f.size > 3 * 1024 * 1024) return tinjau('x'.repeat(3 * 1024 * 1024 + 1), f.name);
    let teks; try { teks = await f.text(); } catch (err) { teks = ''; }
    tinjau(teks, f.name + ' (' + Math.max(1, Math.round(f.size / 1024)) + ' KB)');
  }
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'cadFile') return;
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (f) bacaBerkas(f);
  });

  // ---------- lisensi ----------
  function bukaLisensi() { buka('Lisensi komponen', '<pre class="dlg-lisensi" tabindex="0" aria-label="Teks lisensi">' + esc(LISENSI) + '</pre>', '<button type="button" class="btn primary" data-f="tutup">Tutup</button>'); }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-f]'); if (!t) return;
    const a = t.dataset.f;
    if (a === 'latar') { if (e.target === t) tutup(); return; }
    if (a === 'unduh') U.unduhCadangan();
    else if (a === 'impor') $('#cadFile').click();
    else if (a === 'pulih') { const teks = $('#cad').value.trim(); if (!teks) U.toast('Tempel teks cadangan dulu'); else tinjau(teks, 'Teks yang ditempel'); }
    else if (a === 'lisensi') bukaLisensi();
    else if (a === 'tutup' || a === 'batal') tutup();
    else if (a === 'ya' && h) {
      const ok = U.cad.terapkan(h.h); tutup();
      if (ok) { U.render(); U.toast('Data dipulihkan'); } else U.toast('Pemulihan gagal. Data di perangkat ini tidak diubah.');
    }
  });
})();
