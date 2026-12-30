// Service worker MathKing. build.py mengisi nomor versi (naik tiap rakitan berubah) dan daftar berkas.
const AWALAN = 'mathking-';
const CACHE = AWALAN + 'v__VERSI__';
const INTI = __INTI__;
const PAKET = __PAKET__; // materi per jenjang, disimpan saat dipakai (atau semuanya bila aplikasi dipasang)

// cache: 'no-cache' selalu bertanya ke server, jadi versi baru tidak terisi salinan lama; berkas yang
// belum berubah (baru saja diunduh halaman) cukup dijawab 304 dan tidak diunduh dua kali
const baru = (u) => new Request(u, { cache: 'no-cache' });
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(INTI.map(baru))));
});

self.addEventListener('message', (e) => {
  const d = e.data;
  // pengguna menekan "Muat ulang" pada banner versi baru
  if (d && d.tipe === 'aktifkan') { self.skipWaiting(); return; }
  // tombol "Simpan semua materi offline": unduh satu per satu dan laporkan kemajuannya
  if (d && d.tipe === 'unduh') {
    const lapor = e.ports && e.ports[0], semua = INTI.concat(PAKET);
    e.waitUntil(caches.open(CACHE).then(async (c) => {
      let n = 0, gagal = 0;
      for (const u of semua) {
        try { if (!(await c.match(u))) await c.add(baru(u)); } catch (err) { gagal++; }
        n++;
        if (lapor) lapor.postMessage({ n, total: semua.length, gagal });
      }
    }));
    return;
  }
  if (!d || d.tipe !== 'simpan') return;
  const daftar = d.semua ? PAKET : (Array.isArray(d.daftar) ? d.daftar : []).filter((u) => PAKET.includes(u));
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(daftar.map((u) => c.match(u).then((ada) => ada || c.add(u).catch(() => {}))))));
});

// paket materi yang tidak berubah dipindahkan ke cache baru, supaya offline tidak hilang setelah pembaruan
const pindahkan = async (lama) => {
  const c = await caches.open(CACHE);
  for (const u of PAKET) {
    if (await c.match(u)) continue;
    for (const k of lama) { const r = await (await caches.open(k)).match(u); if (r) { await c.put(u, r); break; } }
  }
};
// hanya cache milik MathKing yang dibersihkan: alamat github.io dipakai bersama proyek lain
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(async (ks) => {
    const lama = ks.filter((k) => k.startsWith(AWALAN) && k !== CACHE);
    try { await pindahkan(lama); } catch (err) { /* kuota penuh: paket diunduh lagi nanti */ }
    await Promise.all(lama.map((k) => caches.delete(k)));
    await self.clients.claim();
  }));
});

const simpan = async (req, res) => {
  if (res.ok || res.type === 'opaque') {
    try { await (await caches.open(CACHE)).put(req, res.clone()); } catch (e) { /* kuota penuh: tetap tampilkan */ }
  }
  return res;
};
const tersimpan = async (req, opsi) => (await caches.open(CACHE)).match(req, opsi);

// halaman: ambil yang terbaru, jatuh ke simpanan bila offline
const jaringanDulu = async (req) => {
  try {
    const res = await fetch(req);
    if (res.ok) return simpan(req, res);
    return (await tersimpan(req, { ignoreSearch: true })) || res;
  } catch (e) {
    return (await tersimpan(req, { ignoreSearch: true })) || (await tersimpan('./')) || Response.error();
  }
};
const simpananDulu = async (req) => (await tersimpan(req)) || simpan(req, await fetch(req));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const punyaSendiri = url.href.startsWith(self.registration.scope);
  if (e.request.mode === 'navigate' && punyaSendiri) e.respondWith(jaringanDulu(e.request));
  else if (punyaSendiri) e.respondWith(simpananDulu(e.request));
});
