/* silabus.js: tanda materi yang masuk silabus perkuliahan, lengkap dengan nomor pertemuannya.
   Mata kuliah lain tinggal ditambahkan sebagai entri baru di SILABUS. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, $$, esc, S } = U;

  // ids = materi yang sudah ada di aplikasi · kurang = bagian silabus yang belum ada materinya
  const SILABUS = {
    univ: {
      kode: 'TIF-6012', nama: 'Kalkulus',
      pertemuan: [
        { judul: 'Sistem bilangan real, pertidaksamaan, dan nilai mutlak', ids: ['sma10-real', 'sma10-pertidaksamaan', 'sma10-mutlak'] },
        { judul: 'Fungsi, grafik, komposisi, dan invers', ids: ['sma10-fungsi', 'sma10-trigon', 'dk-floor'] },
        { judul: 'Konsep limit, teorema limit, dan limit sepihak', ids: ['lim-substitusi', 'lim-faktor', 'lim-akar', 'lim-satu-sisi', 'lim-trig'] },
        { judul: 'Limit tak hingga dan kekontinuan', ids: ['lim-tak-hingga', 'lim-asimtot', 'lim-kontinu'] },
        { judul: 'Definisi turunan dan aturan dasar', ids: ['tur-definisi', 'tur-pangkat', 'tur-hasilkali', 'tur-hasilbagi', 'tur-trig'] },
        { judul: 'Aturan rantai, turunan implisit, dan tingkat tinggi', ids: ['tur-rantai', 'tur-implisit', 'tur-tingkat-tinggi', 'apl-laju'] },
        { judul: 'Aplikasi turunan dan optimasi', ids: ['apl-ekstrem', 'apl-monoton', 'apl-belok', 'apl-optimasi'] },
        { judul: 'Ujian Tengah Semester', ujian: 'Materi pertemuan 1 sampai 7', dari: 1, sampai: 7 },
        { judul: 'Antiturunan dan integral tak tentu', ids: ['int-dasar', 'pd-dasar'] },
        { judul: 'Jumlah Riemann, integral tentu, dan Teorema Dasar Kalkulus', ids: ['int-sigma', 'int-riemann', 'int-tentu', 'int-tfk'] },
        { judul: 'Luas daerah dan volume benda putar', ids: ['apl-luas', 'apl-luas-y', 'int-mutlak', 'apl-cakram'] },
        { judul: 'Logaritma alami dan eksponensial alami', ids: ['tur-eksplog', 'tur-logaritmik'] },
        { judul: 'Eksponensial dan logaritma umum, trigonometri invers', ids: ['tur-eksplog', 'tur-arc', 'int-arc'] },
        { judul: 'Teknik pengintegralan', ids: ['int-substitusi', 'int-parsial', 'int-rasional', 'int-trig'] },
        { judul: 'Integral tak wajar', ids: ['int-tak-wajar'] },
        { judul: 'Ujian Akhir Semester', ujian: 'Materi pertemuan 9 sampai 15', dari: 9, sampai: 15 },
      ],
    },
    diskrit: {
      kode: 'TIF-6018', nama: 'Matematika Diskrit',
      pertemuan: [
        { judul: 'Logika proposisi dasar', ids: ['dk-proposisi', 'dk-gerbang'] },
        { judul: 'Ekuivalensi, hukum logika, dan logika predikat', ids: ['dk-ekuivalen', 'dk-kuantor', 'dk-inferensi'] },
        { judul: 'Metode pembuktian dan induksi', ids: ['dk-bukti', 'dk-pohon'] },
        { judul: 'Teori himpunan', ids: ['dk-himpunan'] },
        { judul: 'Relasi biner dan sifatnya', ids: ['dk-relasi', 'dk-poset'] },
        { judul: 'Fungsi', ids: ['dk-fungsi', 'dk-floor'] },
        { judul: 'Teori bilangan', ids: ['dk-fpb'] },
        { judul: 'Ujian Tengah Semester', ujian: 'Materi pertemuan 1 sampai 7', dari: 1, sampai: 7 },
        { judul: 'Aritmetika modular dan kriptografi dasar', ids: ['dk-modulo', 'dk-kripto'] },
        { judul: 'Kaidah menghitung, sarang merpati, permutasi dan kombinasi', ids: ['dk-kombinatorika'] },
        { judul: 'Relasi rekurensi', ids: ['dk-rekurens'] },
        { judul: 'Aljabar Boolean dan bentuk kanonik', ids: ['dk-boolean'] },
        { judul: 'Peta Karnaugh dan gerbang logika', ids: ['dk-boolean', 'dk-gerbang'] },
        { judul: 'Teori graf I', ids: ['dk-graf', 'dk-matriksgraf'] },
        { judul: 'Teori graf II dan pohon', ids: ['dk-lintasan', 'dk-graf', 'dk-pohon', 'dk-warna'] },
        { judul: 'Ujian Akhir Semester', ujian: 'Materi pertemuan 9 sampai 15', dari: 9, sampai: 15 },
      ],
    },
  };

  // peta[id] = { mata kuliah: [nomor pertemuan] }; satu materi bisa dipakai dua mata kuliah
  const SINGKAT = { univ: 'Kalkulus', diskrit: 'Matdis' };
  const peta = {};
  Object.entries(SILABUS).forEach(([kunci, mk]) => mk.pertemuan.forEach((p, i) => (p.ids || []).forEach((id) => { const m = (peta[id] = peta[id] || {}); (m[kunci] = m[kunci] || []).push(i + 1); })));
  const tanda = (id) => {
    if (!peta[id]) return '';
    const mk = Object.keys(peta[id]), isi = mk.map((k) => (mk.length > 1 ? SINGKAT[k] + ' ' : '') + 'P' + peta[id][k].join(', '));
    return '<i class="sil" title="Masuk silabus kuliah: ' + mk.map((k) => SILABUS[k].nama + ' pertemuan ' + peta[id][k].join(' dan ')).join('; ') + '">◆ ' + (mk.length > 1 ? '' : 'Silabus · ') + isi.join(' · ') + '</i>';
  };

  const menu = U.renderMenu;
  U.renderMenu = function () {
    menu();
    $$('#menuList .scope.t[data-id]').forEach((b) => { if (peta[b.dataset.id] && !$('.sil', b)) { b.classList.add('has-badge'); b.insertAdjacentHTML('beforeend', tanda(b.dataset.id)); } });
  };

  function daftarHTML(mk, kunci) {
    const baris = mk.pertemuan.map((p, i) => {
      const materi = (p.ids || []).map((id) => (KC.topicById[id] ? '<button class="btn sm" data-act="open-topic" data-id="' + id + '">' + esc(KC.topicById[id].title) + '</button>' : '')).join('');
      return '<li' + (p.ujian ? ' class="uji"' : '') + '><b>' + (i + 1) + '</b><div><span>' + esc(p.judul) + '</span>' + (p.ujian ? '<small>' + esc(p.ujian) + '</small><div class="row"><button class="btn sm primary" data-uj="mulai-sil" data-v="sil:' + kunci + ':' + i + '">Simulasi 20 soal</button></div>' : '') + (materi ? '<div class="row">' + materi + '</div>' : '') +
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
    if (mk) $('#view').insertAdjacentHTML('afterbegin', daftarHTML(mk, S.track));
  };
  document.addEventListener('toggle', (e) => { if (e.target.classList && e.target.classList.contains('sil-daftar')) S.silBuka = e.target.open; }, true);

  // lingkup ujian "sil:<mata kuliah>:<baris UTS/UAS>"; topik digilir per pertemuan supaya semua pertemuan kebagian soal
  function ujian(id) {
    const m = /^sil:(\w+):(\d+)$/.exec(String(id)), mk = m && SILABUS[m[1]], u = mk && mk.pertemuan[Number(m[2])];
    if (!u || !u.ujian) return null;
    const rentang = mk.pertemuan.slice(u.dari - 1, u.sampai).map((p) => (p.ids || []).filter((x) => KC.topicById[x]));
    return { judul: (u.sampai > 8 ? 'UAS ' : 'UTS ') + mk.nama, track: m[1], rentang };
  }

  U.silabus = { SILABUS, peta, ujian };
})();
