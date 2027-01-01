/* kalender.js: jadwal jatah belajar sampai ujian sebagai berkas .ics (kalender HP). */
(function () {
  'use strict';
  const KC = globalThis.KC, U = KC.ui;
  const HARI = 864e5, MAKS_HARI = 120, JAM = '190000', SELESAI = '193000';

  const ymd = (ms) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');
  const aman = (s) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1');
  // baris .ics maksimal 75 byte; lanjutannya diawali spasi
  function lipat(baris) {
    const enc = new TextEncoder(); let out = '', isi = '', n = 0;
    for (const h of baris) {
      const b = enc.encode(h).length;
      if (n + b > 74) { out += isi + '\r\n '; isi = ''; n = 0; }
      isi += h; n += b;
    }
    return out + isi;
  }

  // bagi materi ke hari: lebih banyak materi daripada hari -> digabung; lebih sedikit -> diulang bergiliran
  function bagi(materi, hari) {
    if (!materi.length || hari < 1) return [];
    if (materi.length <= hari) return Array.from({ length: hari }, (_, i) => [materi[i % materi.length]]);
    const out = Array.from({ length: hari }, () => []);
    materi.forEach((m, i) => out[Math.floor((i * hari) / materi.length)].push(m));
    return out;
  }

  /* data: { kunci, ujian: 'UTS', mk: 'Matematika Diskrit', mulai: 'YYYY-MM-DD', tanggal: 'YYYY-MM-DD', materi: [judul] } */
  function buat(d) {
    const awal = Date.parse(d.mulai), akhir = Date.parse(d.tanggal);
    if (!Number.isFinite(awal) || !Number.isFinite(akhir) || akhir <= awal) return '';
    const sisa = Math.round((akhir - awal) / HARI), hari = Math.min(MAKS_HARI, sisa), dari = akhir - hari * HARI;
    const cap = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), nama = d.ujian + ' ' + d.mk;
    const acara = (uid, isi) => ['BEGIN:VEVENT', 'UID:' + uid + '@mathking', 'DTSTAMP:' + cap].concat(isi, 'END:VEVENT');
    const uid = (x) => [d.kunci, d.ujian, x].join('-');
    let baris = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MathKing//Jadwal Ujian//ID', 'CALSCALE:GREGORIAN'];
    bagi(d.materi, hari).forEach((m, i) => {
      const t = ymd(dari + i * HARI);
      baris = baris.concat(acara(uid(t), ['DTSTART:' + t + 'T' + JAM, 'DTEND:' + t + 'T' + SELESAI,
        'SUMMARY:' + aman('Belajar ' + nama + ': ' + m[0] + (m.length > 1 ? ' (+' + (m.length - 1) + ')' : '')),
        'DESCRIPTION:' + aman('Materi hari ini:\n- ' + m.join('\n- ') + '\n\nhttps://tsuryuuu.github.io/MathKing/'),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + aman('Waktunya belajar ' + nama), 'TRIGGER:PT0M', 'END:VALARM']));
    });
    baris = baris.concat(acara(uid('ujian'), ['DTSTART;VALUE=DATE:' + ymd(akhir), 'DTEND;VALUE=DATE:' + ymd(akhir + HARI), 'SUMMARY:' + aman(nama)]), 'END:VCALENDAR');
    return baris.map(lipat).join('\r\n') + '\r\n';
  }

  function unduh(nama, teks) {
    const url = URL.createObjectURL(new Blob([teks], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = nama;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // di dalam bingkai (artifact) peramban memblokir unduhan tanpa memberi tahu
  const bisaUnduh = () => window.self === window.top;

  U.kalender = { buat, bagi, unduh, bisaUnduh };
})();
