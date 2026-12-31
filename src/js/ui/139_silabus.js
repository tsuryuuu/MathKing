/* silabus.js: tanda materi yang masuk silabus perkuliahan, lengkap dengan nomor pertemuannya.
   Mata kuliah lain tinggal ditambahkan sebagai entri baru di SILABUS. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, esc, S } = U;

  // ids = materi yang sudah ada di aplikasi · kurang = bagian silabus yang belum ada materinya
  const SILABUS = {
    diskrit: {
      kode: 'TIF-6018', nama: 'Matematika Diskrit',
      pertemuan: [
        { judul: 'Logika proposisi dasar', ids: ['dk-proposisi'], kurang: 'perangkai XOR' },
        { judul: 'Ekuivalensi, hukum logika, dan logika predikat', ids: ['dk-ekuivalen', 'dk-kuantor'], kurang: 'penarikan kesimpulan (inferensi)' },
        { judul: 'Metode pembuktian dan induksi', ids: ['dk-pohon'], kurang: 'bukti langsung, kontraposisi, kontradiksi, dan induksi kuat' },
        { judul: 'Teori himpunan', ids: ['dk-himpunan'] },
        { judul: 'Relasi biner dan sifatnya', ids: ['dk-relasi'] },
        { judul: 'Fungsi', ids: ['dk-fungsi'], kurang: 'fungsi floor dan ceiling' },
        { judul: 'Teori bilangan', ids: [], kurang: 'keterbagian, bilangan prima, FPB, algoritma Euclidean, kombinasi lanjar' },
        { judul: 'Ujian Tengah Semester', ujian: 'Materi pertemuan 1 sampai 7' },
        { judul: 'Aritmetika modular dan kriptografi dasar', ids: ['dk-modulo'], kurang: 'invers modulo, Teorema Sisa Tiongkok, Caesar cipher, RSA' },
        { judul: 'Kaidah menghitung, sarang merpati, permutasi dan kombinasi', ids: ['dk-kombinatorika'] },
        { judul: 'Relasi rekurensi', ids: ['dk-rekurens'] },
        { judul: 'Aljabar Boolean dan bentuk kanonik', ids: ['dk-boolean'] },
        { judul: 'Peta Karnaugh dan gerbang logika', ids: ['dk-boolean'], kurang: 'gerbang logika (AND, OR, NOT, NAND, NOR, XOR)' },
        { judul: 'Teori graf I', ids: ['dk-graf'], kurang: 'graf berarah dan berbobot, matriks ketetanggaan dan insidensi' },
        { judul: 'Teori graf II dan pohon', ids: ['dk-graf', 'dk-pohon'], kurang: 'lintasan terpendek, pohon berakar, spanning tree' },
        { judul: 'Ujian Akhir Semester', ujian: 'Materi pertemuan 9 sampai 15' },
      ],
    },
  };

  const peta = {};
  Object.values(SILABUS).forEach((mk) => mk.pertemuan.forEach((p, i) => (p.ids || []).forEach((id) => (peta[id] = peta[id] || []).push(i + 1))));
  const tanda = (id) => (peta[id] ? '<i class="sil" title="Masuk silabus kuliah, pertemuan ' + peta[id].join(' dan ') + '">◆ Silabus · P' + peta[id].join(', ') + '</i>' : '');

  const menu = U.renderMenu;
  U.renderMenu = function () {
    menu();
    $$('#menuList .scope.t[data-id]').forEach((b) => { if (peta[b.dataset.id] && !$('.sil', b)) { b.classList.add('has-badge'); b.insertAdjacentHTML('beforeend', tanda(b.dataset.id)); } });
  };

  function daftarHTML(mk) {
    const baris = mk.pertemuan.map((p, i) => {
      const materi = (p.ids || []).map((id) => (KC.topicById[id] ? '<button class="btn sm" data-act="open-topic" data-id="' + id + '">' + esc(KC.topicById[id].title) + '</button>' : '')).join('');
      return '<li' + (p.ujian ? ' class="uji"' : '') + '><b>' + (i + 1) + '</b><div><span>' + esc(p.judul) + '</span>' + (p.ujian ? '<small>' + esc(p.ujian) + '</small>' : '') + (materi ? '<div class="row">' + materi + '</div>' : '') +
        (p.kurang ? '<small class="kurang">Belum ada di aplikasi: ' + esc(p.kurang) + '.</small>' : '') + '</div></li>';
    }).join('');
    return '<details class="card sec sil-daftar"' + (S.silBuka ? ' open' : '') + '><summary><b>Silabus kuliah: ' + esc(mk.nama) + '</b><small>' + esc(mk.kode) + ', 16 pertemuan</small></summary><ol>' + baris + '</ol></details>';
  }

  const materi = U.viewMateri;
  U.viewMateri = function () {
    materi();
    const id = S.readTopic || (S.scope.type === 'topic' ? S.scope.id : ''), artikel = $('#view article.card.mat');
    if (artikel) {
      if (peta[id] && !$('.sil', artikel)) artikel.querySelector('h1').insertAdjacentHTML('beforebegin', '<div class="row">' + tanda(id) + '</div>');
      return;
    }
    $$('#view .tile[data-id]').forEach((t) => { const nama = $('b', t); if (nama && peta[t.dataset.id]) nama.insertAdjacentHTML('afterend', tanda(t.dataset.id)); });
    const mk = S.scope.type === 'all' && SILABUS[S.track];
    if (mk) $('#view').insertAdjacentHTML('afterbegin', daftarHTML(mk));
  };
  document.addEventListener('toggle', (e) => { if (e.target.classList && e.target.classList.contains('sil-daftar')) S.silBuka = e.target.open; }, true);

  U.silabus = { SILABUS, peta };
})();
