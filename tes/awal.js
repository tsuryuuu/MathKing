// Tes lama mengandaikan pengguna sudah memilih jenjang: bila layar pilihan muncul, pilih Universitas
// seperti pengguna sungguhan. Layar pilihannya sendiri diuji di fase5.js.
exports.penggunaLama = (b) => {
  const lewati = async (p) => {
    const diklik = await p.evaluate(() => { const t = document.querySelector('[data-so="pilih"][data-v="univ"]'); if (t) t.click(); return !!t; });
    // tunggu paketnya selesai dimuat, sama seperti saat aplikasi dibuka pengguna lama
    if (diklik) await p.waitForFunction(() => !document.querySelector('#view .loading'));
  };
  const newContext = b.newContext.bind(b);
  b.newContext = async (opsi) => {
    const c = await newContext(opsi), newPage = c.newPage.bind(c);
    c.newPage = async () => {
      const p = await newPage();
      for (const m of ['goto', 'reload']) { const asli = p[m].bind(p); p[m] = async (...a) => { const hasil = await asli(...a); await lewati(p); return hasil; }; }
      return p;
    };
    return c;
  };
  b.newPage = async (opsi) => (await b.newContext(opsi)).newPage();
  return b;
};
