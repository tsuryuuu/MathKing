// Service worker MathKing. VERSI diisi build.py dari isi halaman, jadi tiap rakitan baru mengganti cache.
const AWALAN = 'mathking-';
const CACHE = AWALAN + '__VERSI__';
const INTI = ['./', './manifest.webmanifest', './ikon-192.png', './ikon-512.png'];
const HOST_FONT = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(INTI)).then(() => self.skipWaiting()));
});

// hanya cache milik MathKing yang dibersihkan: alamat github.io dipakai bersama proyek lain
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith(AWALAN) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const simpan = async (req, res) => {
  if (res.ok || res.type === 'opaque') {
    try { await (await caches.open(CACHE)).put(req, res.clone()); } catch (e) { /* kuota penuh: tetap tampilkan */ }
  }
  return res;
};
const tersimpan = async (req) => (await caches.open(CACHE)).match(req, { ignoreSearch: true });

// halaman: ambil yang terbaru, jatuh ke simpanan bila offline
const jaringanDulu = async (req) => {
  try {
    const res = await fetch(req);
    if (res.ok) return simpan(req, res);
    return (await tersimpan(req)) || res;
  } catch (e) {
    return (await tersimpan(req)) || (await tersimpan('./')) || Response.error();
  }
};
const simpananDulu = async (req) => (await tersimpan(req)) || simpan(req, await fetch(req));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const punyaSendiri = url.href.startsWith(self.registration.scope);
  if (e.request.mode === 'navigate' && punyaSendiri) e.respondWith(jaringanDulu(e.request));
  else if (punyaSendiri || HOST_FONT.includes(url.hostname)) e.respondWith(simpananDulu(e.request));
});
