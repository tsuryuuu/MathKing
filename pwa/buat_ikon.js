// Membuat ulang ikon PWA (hasilnya ikut di git, jadi cukup dijalankan bila desain ikon berubah).
const { chromium } = require('playwright');
const path = require('path');
const svg = (n, penuh) => {
  const garis = [1, 2, 3].map((i) => `<path d="M${i * 128} 0V512M0 ${i * 128}H512"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${penuh ? 0 : 112}" fill="#1e40af"/>
  <g stroke="#fff" stroke-opacity=".18" stroke-width="6">${garis}</g>
  <path d="M318 118c-52-22-62 30-62 138s-10 160-62 138" fill="none" stroke="#fff" stroke-width="42" stroke-linecap="round"/></svg>`;
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [nama, n, penuh] of [['ikon-192.png', 192], ['ikon-512.png', 512], ['ikon-maskable-512.png', 512, true]]) {
    await p.setViewportSize({ width: n, height: n });
    await p.setContent('<style>body{margin:0}svg{display:block}</style>' + svg(n, penuh));
    await p.screenshot({ path: path.join(__dirname, nama), omitBackground: true });
  }
  await b.close();
})();
