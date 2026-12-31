/* dk_lib.js: jalur Matematika Diskrit & Logika. Ikut halaman utama; isi topiknya ada di paket 'diskrit'. */
(function () {
  const KC = globalThis.KC, SD = KC.SD, Fig = KC.Fig;
  const DK = (KC.DK = {});

  KC.tracks.push({ id: 'diskrit', title: 'Jalur Matematika Diskrit & Logika', short: 'Diskrit & Logika', label: 'Diskrit', sub: '& Logika' });
  [['dkA', 'Diskrit A · Logika', 'Logika'], ['dkB', 'Diskrit B · Himpunan, Relasi & Fungsi', 'Himpunan'], ['dkC', 'Diskrit C · Bilangan, Graf & Algoritma', 'Graf & Algoritma']]
    .forEach(([id, title, short]) => { const g = { id, title, short, track: 'diskrit' }; KC.groups.push(g); KC.groupById[id] = g; });

  // d: {id, grp:'A'|'B'|'C', title, blurb, jenis:{nama: (r,lv)=>spec}, level:[[nama..] x3]}
  DK.topik = (d) => {
    for (const nama of [].concat(...d.level)) if (typeof d.jenis[nama] !== 'function') throw new Error('DK.topik ' + d.id + ': jenis ' + nama + ' tidak ada');
    KC.register({ id: d.id, group: 'dk' + d.grp, title: d.title, blurb: d.blurb, track: 'diskrit', cls: 14, materi: { ringkas: d.blurb, rumus: [], salah: [] },
      gen: (r, lv) => d.jenis[r.pick(d.level[lv - 1])](r, lv) });
  };

  // pilihan ganda: ok/bad berupa [isi, alasan]; isi dibungkus oleh pembuat (tex atau text)
  const mc = (kunci) => (r, o) => SD.mc(r, Object.assign({}, o, { ok: { [kunci]: o.ok[0], why: o.ok[1] }, bad: o.bad.map(([v, why]) => ({ [kunci]: v, why })), accept: null }));
  DK.tex = mc('tex');
  // pembahasan menambahkan titik sendiri, jadi titik di akhir pilihan kalimat dibuang
  const teks = mc('text'), tanpaTitik = ([v, why]) => [v.replace(/\.$/, ''), why];
  DK.teks = (r, o) => teks(r, Object.assign({}, o, { ok: tanpaTitik(o.ok), bad: o.bad.map(tanpaTitik) }));

  // daftar di dalam kurung kurawal; tiap anggota rumus sendiri supaya bisa pindah baris di HP
  DK.daftar = (isi) => (isi.length ? isi.map((x, i) => '$' + (i ? '' : '\\{') + x + (i < isi.length - 1 ? ',' : '\\}') + '$').join(' ') : '$\\varnothing$');
  DK.set = (a) => (a.length ? '\\{' + a.join(',') + '\\}' : '\\varnothing');

  // ---------- gambar ----------
  // simpul disusun melingkar; sisi = [[i,j],...]
  DK.graf = (nama, sisi, caption) => {
    const n = nama.length, pos = nama.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [180 + 110 * Math.cos(a), 108 + 82 * Math.sin(a)]; });
    const it = sisi.map(([i, j]) => ({ k: 'line', x1: pos[i][0], y1: pos[i][1], x2: pos[j][0], y2: pos[j][1], c: 'ln1' }));
    pos.forEach(([x, y], i) => it.push({ k: 'circle', x, y, r: 14, c: 'a1' }, { k: 'text', x, y: y + 5, t: nama[i], c: 'tx' }));
    return Fig.scene(360, 216, it, { alt: 'Graf dengan ' + n + ' simpul dan ' + sisi.length + ' sisi', caption });
  };
  // pohon berakar: simpul = [[x,y,label]], sisi = [[i,j]]
  DK.pohon = (simpul, sisi, tinggi, caption) => {
    const it = sisi.map(([i, j]) => ({ k: 'line', x1: simpul[i][0], y1: simpul[i][1], x2: simpul[j][0], y2: simpul[j][1], c: 'ln' }));
    simpul.forEach(([x, y, t]) => it.push({ k: 'circle', x, y, r: 13, c: 'a1' }, { k: 'text', x, y: y + 5, t: String(t), c: 'tx' }));
    return Fig.scene(360, tinggi, it, { alt: 'Diagram pohon', caption });
  };
  // diagram panah: peta[i] = indeks kawan dari anggota ke-i
  DK.panah = (kiri, kanan, peta, caption) => {
    const n = Math.max(kiri.length, kanan.length), H = 34 * n + 20, y = (i, k) => 10 + ((H - 20) * (i + 0.5)) / k, it = [];
    it.push({ k: 'ell', x: 90, y: H / 2, rx: 42, ry: H / 2 - 4, c: 'a1' }, { k: 'ell', x: 270, y: H / 2, rx: 42, ry: H / 2 - 4, c: 'a3' });
    peta.forEach((j, i) => it.push({ k: 'arrow', x1: 104, y1: y(i, kiri.length), x2: 254, y2: y(j, kanan.length), c: 'ln2' }));
    kiri.forEach((t, i) => it.push({ k: 'text', x: 86, y: y(i, kiri.length) + 5, t: String(t), c: 'tx' }));
    kanan.forEach((t, i) => it.push({ k: 'text', x: 274, y: y(i, kanan.length) + 5, t: String(t), c: 'tx' }));
    return Fig.scene(360, H, it, { alt: 'Diagram panah', caption });
  };
})();
