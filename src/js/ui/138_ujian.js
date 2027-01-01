/* ujian.js: simulasi UTS/UAS satu bab. Soal pilihan ganda disiapkan di awal, ada timer, kunci baru dibuka di rapor.
   Ujian yang sedang berjalan disimpan di kunci terpisah supaya muat ulang halaman tidak menghapusnya. */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui, { $, esc, rich, S } = U;
  const SIMPAN = 'mathking.ujian', DETIK_PER_SOAL = 120, JUMLAH = [10, 15, 20], POLA_LEVEL = [1, 2, 2, 3, 2];
  let uj = null, jam = null, pilihan = { bab: '', n: 10 }, sibuk = false;

  const aktif = () => !!uj;
  const berjalan = () => aktif() && !uj.hasil;
  // yang diujikan: satu bab, atau rentang pertemuan UTS/UAS dari silabus
  function info(id) {
    const g = KC.groupById[id];
    if (g) { const topik = KC.topics.filter((t) => t.group === id); return { judul: g.title, track: g.track, topik, lingkup: { type: 'group', id }, urutan: () => acak(topik.slice()) }; }
    const s = U.silabus && U.silabus.ujian(id); if (!s) return null;
    const ids = [...new Set(s.rentang.flat())]; if (!ids.length) return null;
    // satu topik dari tiap pertemuan bergiliran, baru topik kedua, dan seterusnya
    const urutan = () => { const antre = s.rentang.map((x) => acak(x.slice())), hasil = new Set(); while (antre.some((x) => x.length)) antre.forEach((x) => { if (x.length) hasil.add(x.pop()); }); return [...hasil].map((x) => KC.topicById[x]); };
    return { judul: s.judul, track: s.track, topik: ids.map((x) => KC.topicById[x]), lingkup: { type: 'lemah', ids }, urutan };
  }
  const acak = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const waktu = (dtk) => Math.floor(dtk / 60) + ':' + String(dtk % 60).padStart(2, '0');
  const sisa = () => Math.max(0, Math.ceil((uj.akhir - Date.now()) / 1000));
  const keTab = (v) => $('#tabs a[data-view="' + v + '"]').click();

  // ---------- simpan & pulihkan ----------
  function simpan() {
    try {
      if (!berjalan()) return localStorage.removeItem(SIMPAN);
      localStorage.setItem(SIMPAN, JSON.stringify({ bab: uj.bab, kode: uj.soal.map((q) => q.code), jawab: uj.jawab, ke: uj.ke, mulai: uj.mulai, akhir: uj.akhir, asal: uj.asal }));
    } catch (e) { /* tanpa penyimpanan: ujian tetap jalan selama halaman terbuka */ }
  }
  const baca = () => {
    try {
      const d = JSON.parse(localStorage.getItem(SIMPAN));
      const sah = d && info(d.bab) && Array.isArray(d.kode) && d.kode.length && d.kode.every((k) => typeof k === 'string' && KC.parseCode(k)) && Array.isArray(d.jawab) && Number.isFinite(d.mulai) && Number.isFinite(d.akhir);
      return sah ? d : null;
    } catch (e) { return null; }
  };
  const buang = () => { try { localStorage.removeItem(SIMPAN); } catch (e) { /* abaikan */ } };
  const muat = (topik) => Promise.all([...new Set(topik.map(KC.paketTopik))].map(KC.muatPaket));
  const buatDariKode = (kode) => { const c = KC.parseCode(kode); return KC.generate(c.topic, c.level, c.seed); };

  // ---------- susun soal: sub-materi bergiliran supaya sebarannya rata ----------
  function susun(bab, n) {
    const x = info(bab), daftar = x ? x.urutan() : [], soal = [], sudah = new Set();
    for (let i = 0; soal.length < n && i < n * 6 && daftar.length; i++) {
      const t = daftar[soal.length % daftar.length];
      try {
        const q = KC.generate(t.id, POLA_LEVEL[soal.length % POLA_LEVEL.length], KC.randomSeed());
        const sidik = q.stem + '|' + q.options.map((o) => o.tex != null ? o.tex : o.text).sort().join('|');
        if (!sudah.has(sidik) || i > n * 3) { sudah.add(sidik); soal.push(q); }
      } catch (e) { if (globalThis.console) console.warn('soal ujian gagal dibuat:', t.id, e.message); }
    }
    return acak(soal);
  }

  function pasang(data) {
    uj = data;
    clearInterval(jam); jam = null;
    if (berjalan()) jam = setInterval(detak, 1000);
    uj.lingkup = info(uj.bab).lingkup;
    Object.assign(S, { salahMode: false, readTopic: null, cur: null, checked: null, scope: uj.lingkup, track: info(uj.bab).track });
  }

  function mulai(bab, n) {
    const x = info(bab), topik = x ? x.topik : [];
    if (sibuk || !topik.length) return;
    sibuk = true;
    muat(topik).then(() => {
      const soal = susun(bab, JUMLAH.includes(n) ? n : JUMLAH[0]);
      if (!soal.length) { U.toast('Soal ujian belum bisa dibuat'); return; }
      const asal = aktif() ? uj.asal : { scope: S.scope, track: S.track }, kini = Date.now();
      if (S.session && S.session.type === 'ulas') U.startSession(S.mode);
      pasang({ bab, soal, jawab: soal.map(() => null), ke: 0, mulai: kini, akhir: kini + soal.length * DETIK_PER_SOAL * 1000, asal, hasil: null });
      simpan(); keTab('latihan'); window.scrollTo(0, 0);
    }, () => U.toast('Materi bab ini belum bisa dimuat. Cek internet, lalu coba lagi.')).then(() => { sibuk = false; });
  }

  // lingkup latihan sebelum ujian dikembalikan
  function tutup() {
    if (!uj) return;
    clearInterval(jam); jam = null;
    // lingkup yang sudah diganti pemanggil lain jangan ditimpa
    if (uj.asal && S.scope === uj.lingkup) { S.scope = uj.asal.scope; S.track = uj.asal.track; }
    uj = null; buang(); S.cur = null;
  }

  function selesai(habis) {
    if (!berjalan()) return;
    // tab lain sudah mengumpulkan ujian yang sama: jangan dicatat dua kali
    let dicatat = false;
    try { const d = baca(); dicatat = !d && localStorage.getItem(SIMPAN + '.selesai') === String(uj.mulai); } catch (e) { /* abaikan */ }
    uj.hasil = { habis: !!habis, lama: Math.round((Math.min(Date.now(), uj.akhir) - uj.mulai) / 1000) };
    clearInterval(jam); jam = null; simpan();
    if (dicatat) return;
    try { localStorage.setItem(SIMPAN + '.selesai', String(uj.mulai)); } catch (e) { /* abaikan */ }
    // yang tidak dijawab dihitung salah di rapor, tetapi tidak masuk statistik latihan
    uj.soal.forEach((q, i) => { if (uj.jawab[i]) U.record(q, benar(i)); });
    catat();
  }

  // ---------- riwayat nilai: satu entri per ujian, berkunci waktu mulai supaya aman digabung antartab ----------
  const SIMPAN_MAKS = 60;
  function catat() {
    if (!uj.jawab.some(Boolean)) return; // ujian yang ditinggal kosong tidak ikut riwayat
    const store = U.store, semua = store.ujian || (store.ujian = {});
    semua[uj.mulai] = { b: uj.bab, j: info(uj.bab).judul, n: uj.soal.length, ok: uj.soal.filter((_, i) => benar(i)).length, t: uj.hasil.lama };
    Object.keys(semua).sort((a, b) => a - b).slice(0, -SIMPAN_MAKS).forEach((k) => delete semua[k]);
    U.save();
  }
  const nilaiDari = (e) => Math.round((100 * e.ok) / e.n);
  // terbaru di atas; selisih dibandingkan dengan ujian sebelumnya pada bab yang sama
  function riwayat(bab) {
    const semua = U.store.ujian || {}, lalu = {};
    return Object.keys(semua).sort((a, b) => a - b).map((k) => {
      const e = semua[k], nilai = nilaiDari(e), beda = e.b in lalu ? nilai - lalu[e.b] : null;
      lalu[e.b] = nilai;
      return { waktu: Number(k), bab: e.b, judul: e.j, n: e.n, ok: e.ok, nilai, beda };
    }).filter((x) => !bab || x.bab === bab).reverse();
  }
  const barisRiwayat = (x, judul) => {
    const kapan = new Date(x.waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    const arah = x.beda === null ? '' : x.beda > 0 ? '<span class="naik">▲ naik ' + x.beda + '</span>' : x.beda < 0 ? '<span class="turun">▼ turun ' + -x.beda + '</span>' : '<span>sama</span>';
    return '<li><div><b>' + (judul ? esc(x.judul) : esc(kapan)) + '</b><small>' + (judul ? esc(kapan) + ', ' : '') + x.ok + ' dari ' + x.n + ' benar</small></div><i aria-hidden="true"><u style="width:' + x.nilai + '%"></u></i><div class="uj-angka"><b>' + x.nilai + '</b>' + arah + '</div></li>';
  };
  const benar = (i) => !!uj.soal[i].options.find((o) => o.ok && o.letter === uj.jawab[i]);

  function detak() {
    if (!berjalan()) return;
    if (sisa() > 0) { const el = $('#ujWaktu'); if (el) { el.textContent = waktu(sisa()); el.classList.toggle('mepet', sisa() <= 60); } return; }
    selesai(true);
    if (S.view === 'latihan') { U.render(); window.scrollTo(0, 0); } else U.toast('Waktu ujian habis. Rapornya ada di tab Latihan.');
  }

  // ---------- tampilan ----------
  function soalHTML() {
    const q = uj.soal[uj.ke], n = uj.soal.length, isi = uj.jawab.filter(Boolean).length;
    let h = '<div class="card ingat uj-kepala"><span><b>Ujian ' + esc(info(uj.bab).judul) + '</b> · terjawab ' + isi + ' dari ' + n + '</span><b id="ujWaktu" role="timer" aria-label="Sisa waktu" class="uj-waktu' + (sisa() <= 60 ? ' mepet' : '') + '">' + waktu(sisa()) + '</b></div>';
    h += '<article class="card prob"><div class="meta"><span class="chip">Soal ' + (uj.ke + 1) + ' dari ' + n + '</span></div><div class="stem">' + rich(q.stem) + '</div>';
    h += '<div class="opts" role="radiogroup" aria-label="Pilihan jawaban">' + q.options.map((o) => {
      const pilih = uj.jawab[uj.ke] === o.letter;
      return '<button class="opt' + (pilih ? ' sel' : '') + '" role="radio" aria-checked="' + pilih + '" data-uj="pilih" data-v="' + o.letter + '"><span class="L">' + o.letter + '</span><span class="T">' + U.optInline(o) + '</span><span class="tag"></span></button>';
    }).join('') + '</div>';
    h += '<div class="actions"><button class="btn" data-uj="ke" data-v="' + (uj.ke - 1) + '"' + (uj.ke ? '' : ' disabled') + '>Sebelumnya</button><button class="btn" data-uj="ke" data-v="' + (uj.ke + 1) + '"' + (uj.ke < n - 1 ? '' : ' disabled') + '>Berikutnya</button></div></article>';
    h += '<div class="card sec"><div class="uj-nomor" aria-label="Lompat ke soal">' + uj.soal.map((_, i) => '<button data-uj="ke" data-v="' + i + '" class="' + (uj.jawab[i] ? 'isi' : '') + '"' + (i === uj.ke ? ' aria-current="true"' : '') + ' aria-label="Soal ' + (i + 1) + (uj.jawab[i] ? ', sudah dijawab' : ', belum dijawab') + '">' + (i + 1) + '</button>').join('') + '</div>';
    if (uj.tanya) h += '<p class="uj-tanya" role="alert">' + (uj.tanya === 'batal' ? 'Batalkan ujian? Jawabanmu tidak disimpan.' : (n - isi ? 'Masih ada ' + (n - isi) + ' soal kosong. Kumpulkan sekarang?' : 'Kumpulkan dan lihat rapor?')) + '</p><div class="actions"><button class="btn primary" data-uj="' + (uj.tanya === 'batal' ? 'batal-ya' : 'kumpul-ya') + '">' + (uj.tanya === 'batal' ? 'Ya, batalkan' : 'Ya, kumpulkan') + '</button><button class="btn ghost" data-uj="tidak">Lanjut mengerjakan</button></div>';
    else h += '<div class="actions"><button class="btn primary" data-uj="kumpul">Kumpulkan ujian</button><span class="sp"></span><button class="btn ghost" data-uj="batal">Batalkan</button></div>';
    return h + '</div>';
  }

  function raporHTML() {
    const n = uj.soal.length, ok = uj.soal.filter((_, i) => benar(i)).length;
    const per = new Map();
    uj.soal.forEach((q, i) => { const x = per.get(q.topic) || [0, 0]; x[0] += benar(i) ? 1 : 0; x[1]++; per.set(q.topic, x); });
    const urut = [...per].sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
    let h = '<h1 class="hf-title">Rapor ujian ' + esc(info(uj.bab).judul) + '</h1>' + (uj.hasil.habis ? '<p class="cap">Waktu habis, jawaban yang sudah terisi dikumpulkan otomatis.</p>' : '');
    h += '<div class="stats"><div class="stat"><b>' + Math.round((100 * ok) / n) + '</b><span>nilai (skala 100)</span></div><div class="stat"><b>' + ok + ' / ' + n + '</b><span>jawaban benar</span></div><div class="stat"><b>' + waktu(uj.hasil.lama) + '</b><span>waktu terpakai</span></div></div>';
    h += '<div class="card sec"><h2 style="font-size:17px;margin-bottom:8px">Per sub-materi, yang terlemah di atas</h2>' + urut.map(([id, [b, t]]) => '<div class="bar"><span>' + esc(KC.topicById[id].title) + '</span><i><u style="width:' + Math.round((100 * b) / t) + '%"></u></i><em>' + b + '/' + t + '</em></div>').join('') + '</div>';
    const dulu = riwayat(uj.bab);
    if (dulu.length > 1) h += '<div class="card sec"><h2 style="font-size:17px;margin-bottom:8px">Riwayat nilai ujian ini</h2><ul class="uj-riwayat">' + dulu.slice(0, 6).map((x) => barisRiwayat(x, false)).join('') + '</ul></div>';
    h += '<div class="card sec uj-bahas"><h2 style="font-size:17px;margin-bottom:8px">Pembahasan</h2>' + uj.soal.map((q, i) => {
      const good = q.options.find((o) => o.ok), mine = q.options.find((o) => o.letter === uj.jawab[i]), betul = benar(i);
      return '<details class="' + (betul ? 'ok' : 'bad') + '"><summary><b aria-hidden="true">' + (betul ? '✓' : '✗') + '</b> Soal ' + (i + 1) + ' · ' + esc(q.topicTitle) + (betul ? '' : mine ? ' (salah)' : ' (kosong)') + '</summary><div class="stem">' + rich(q.stem) + '</div>' +
        (mine && !betul ? '<p>Jawabanmu ' + mine.letter + ': ' + U.optInline(mine) + '. ' + rich(mine.why || '') + '</p>' : '') +
        '<p><b>Kunci ' + good.letter + ':</b> ' + U.optInline(good) + '</p>' + (q.steps && q.steps.length ? '<ol>' + q.steps.map((s) => '<li>' + rich(s) + '</li>').join('') + '</ol>' : '<p>' + rich(good.why || '') + '</p>') + '</details>';
    }).join('') + '</div>';
    const lemah = urut.filter(([, [b, t]]) => b < t).map(([id]) => id);
    return h + '<div class="actions"><button class="btn primary" data-uj="lagi">Ujian lagi dengan soal baru</button>' + (lemah.length ? '<button class="btn" data-u="mulai" data-ids="' + lemah.join(' ') + '">Latih yang salah</button>' : '') + '<button class="btn ghost" data-uj="selesai">Selesai</button></div>';
  }

  const latihan = U.viewPractice;
  U.viewPractice = function () {
    if (!aktif()) return latihan();
    $('#view').innerHTML = uj.hasil ? raporHTML() : soalHTML();
  };

  // jalan apa pun menuju soal latihan baru ditahan selama ujian berjalan; sesudah rapor, rapornya ditutup
  const buat = U.newProblem;
  U.newProblem = (kode, tetap) => {
    if (berjalan()) { S.salahMode = false; S.cur = null; U.toast('Ujian masih berjalan. Kumpulkan atau batalkan dulu.'); return false; }
    if (aktif()) tutup();
    return buat(kode, tetap);
  };

  // kartu pembuka di tab Belajar > Rute
  function kartuHTML() {
    if (berjalan()) return '<div class="card sec uj-mulai"><h2>Ujian sedang berjalan</h2><p class="cap">' + esc(info(uj.bab).judul) + '</p><div class="actions"><button class="btn primary" data-uj="lanjut">Lanjutkan ujian</button></div></div>';
    const bab = KC.groups.filter((g) => g.track !== 'trik' && g.id !== 'trik' && KC.topics.some((t) => t.group === g.id));
    if (!bab.some((g) => g.id === pilihan.bab)) pilihan.bab = (bab.find((g) => (g.track || 'kalkulus') === S.track) || bab[0] || {}).id;
    const jalur = KC.tracks.map((tr) => { const isi = bab.filter((g) => (g.track || 'kalkulus') === tr.id); return isi.length ? '<optgroup label="' + esc(tr.label) + '">' + isi.map((g) => '<option value="' + g.id + '"' + (g.id === pilihan.bab ? ' selected' : '') + '>' + esc(g.title) + '</option>').join('') + '</optgroup>' : ''; }).join('');
    return '<div class="card sec uj-mulai"><h2>Ujian per bab</h2><p class="cap">Simulasi UTS/UAS: soal campuran satu bab, pakai timer (2 menit per soal), kunci baru dibuka di rapor.</p><div class="row"><select id="ujBab" aria-label="Bab yang diujikan">' + jalur + '</select><select id="ujN" aria-label="Jumlah soal">' + JUMLAH.map((n) => '<option value="' + n + '"' + (n === pilihan.n ? ' selected' : '') + '>' + n + ' soal</option>').join('') + '</select><button class="btn primary" data-uj="mulai">Mulai ujian</button></div>' + riwayatHTML() + '</div>';
  }
  function riwayatHTML() {
    const semua = riwayat();
    if (!semua.length) return '';
    return '<details class="uj-riwayat-buka"' + (S.ujBuka ? ' open' : '') + '><summary>Riwayat nilai (' + semua.length + ' ujian)</summary><ul class="uj-riwayat">' + semua.slice(0, 10).map((x) => barisRiwayat(x, true)).join('') + '</ul></details>';
  }
  document.addEventListener('toggle', (e) => { if (e.target.classList && e.target.classList.contains('uj-riwayat-buka')) S.ujBuka = e.target.open; }, true);
  const belajar = U.viewBelajar;
  U.viewBelajar = function () {
    belajar();
    if ((S.belajar || 'rute') === 'rute') $('#view .bj') && $('#view .bj').insertAdjacentHTML('beforebegin', kartuHTML());
  };

  document.addEventListener('change', (e) => { if (e.target.id === 'ujBab') pilihan.bab = e.target.value; else if (e.target.id === 'ujN') pilihan.n = Number(e.target.value); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-uj]'); if (!t) return;
    const a = t.dataset.uj, v = t.dataset.v;
    if (a === 'mulai') return mulai(pilihan.bab, pilihan.n);
    if (a === 'mulai-sil') return berjalan() ? U.toast('Ujian masih berjalan. Kumpulkan atau batalkan dulu di tab Latihan.') : mulai(v, 20);
    if (!aktif()) return;
    if (a === 'lanjut') return keTab('latihan');
    if (a === 'lagi') return mulai(uj.bab, pilihan.n = uj.soal.length);
    if (a === 'selesai' || a === 'batal-ya') { tutup(); S.belajar = 'rute'; return keTab('belajar'); }
    if (!berjalan()) return;
    let atas = false;
    if (a === 'pilih') uj.jawab[uj.ke] = v;
    else if (a === 'ke') { const i = Number(v); if (i >= 0 && i < uj.soal.length) { uj.ke = i; uj.tanya = null; atas = true; } }
    else if (a === 'kumpul' || a === 'batal') uj.tanya = a;
    else if (a === 'tidak') uj.tanya = null;
    else if (a === 'kumpul-ya') { selesai(false); atas = true; }
    simpan(); U.render();
    if (atas) window.scrollTo(0, 0);
  });

  // selama ujian berjalan, menu lain tidak boleh menggantinya tanpa sengaja; sesudah rapor, memilih latihan lain menutup rapor
  const jaga = (e) => {
    if (!aktif()) return;
    if (!berjalan()) return tutup();
    e.preventDefault(); e.stopPropagation(); U.toast('Ujian masih berjalan. Kumpulkan atau batalkan dulu di tab Latihan.');
  };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-act="scope"],[data-act="track"],[data-act="mode"],[data-act="practice-topic"],[data-act="restart"],[data-b="ulang"],[data-h="lemah"],[data-u="mulai"]')) jaga(e); }, true);
  document.addEventListener('submit', (e) => { if (e.target.id === 'codeform') jaga(e); }, true);
  document.addEventListener('keydown', (e) => {
    if (!berjalan() || S.view !== 'latihan' || e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select|summary)$/i.test(e.target.tagName || '')) return;
    const q = uj.soal[uj.ke], i = e.key.length === 1 ? 'ABCDE'.indexOf(e.key.toUpperCase()) : -1;
    if (i >= 0 && i < q.options.length) uj.jawab[uj.ke] = q.options[i].letter;
    else if (e.key === 'ArrowRight' && uj.ke < uj.soal.length - 1) uj.ke++;
    else if (e.key === 'ArrowLeft' && uj.ke > 0) uj.ke--;
    else return;
    e.preventDefault(); simpan(); U.render();
  });

  // pulihkan ujian yang terpotong muat ulang
  const lama = baca();
  if (lama) muat(info(lama.bab).topik).then(() => {
    if (aktif()) return;
    let soal; try { soal = lama.kode.map(buatDariKode); } catch (e) { buang(); return; }
    pasang({ bab: lama.bab, soal, jawab: soal.map((q, i) => (q.options.some((o) => o.letter === lama.jawab[i]) ? lama.jawab[i] : null)), ke: Math.min(soal.length - 1, Math.max(0, lama.ke | 0)), mulai: lama.mulai, akhir: lama.akhir, asal: lama.asal, hasil: null });
    if (sisa() <= 0) selesai(true);
    U.render();
  }, () => { /* paket belum bisa dimuat: simpanan dibiarkan untuk percobaan berikutnya */ });
  else buang();

  U.ujian = { mulai, susun, aktif, data: () => uj, detak };
})();
