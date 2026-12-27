// Menjalankan berkas inti dan materi lalu mencetak daftar topik tanpa isi (dipakai build.py untuk versi web).
const fs = require('fs'), vm = require('vm'), path = require('path');
const akar = path.resolve(__dirname, '..');
const g = { console }; g.globalThis = g; vm.createContext(g);
for (const f of process.argv.slice(2)) vm.runInContext(fs.readFileSync(path.join(akar, f), 'utf8'), g, { filename: f });
process.stdout.write(JSON.stringify(g.KC.topics.map((t) => {
  const meta = {};
  for (const [k, v] of Object.entries(t)) if (!['index', 'code3', 'materi', 'gen', 'stub'].includes(k) && typeof v !== 'function') meta[k] = v;
  meta.materi = { ringkas: (t.materi && t.materi.ringkas) || t.blurb, rumus: [], salah: [] };
  // prasyarat ikut daftar awal supaya peta fondasi utuh sebelum paket jenjang dimuat
  if (t.materi && t.materi.v2 && t.materi.v2.pra) meta.pra = t.materi.v2.pra;
  return meta;
})).replace(/</g, '\\u003c'));
