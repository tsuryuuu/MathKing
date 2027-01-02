#!/usr/bin/env python3
"""Rakit MathKing dari src/ sesuai urutan di src/urutan.json.

dist/app.html   : satu berkas utuh, font tertanam (dipasang sebagai artifact)
dist/index.html : versi web/PWA; materi dipecah per jenjang di dist/paket/, font di dist/fonts/
Nomor versi cache service worker (pwa/versi.json) naik otomatis setiap isi hasil rakitan berubah.
"""
import base64, hashlib, json, pathlib, re, shutil, subprocess

AKAR = pathlib.Path(__file__).resolve().parent
DIST = AKAR / 'dist'

# berkas materi -> paket jenjang (nomor urut di awal nama berkas); sisanya ikut halaman utama
PAKET = {
    'kalkulus': [*range(9, 67), 142, 144, 151],
    'sd': [*range(71, 83), 97, 139, 148],
    'smp': [*range(84, 91), 140, 149],
    'sma': [*range(91, 97), 98, 141, 145, 150],
    'olim': [*range(99, 104), 153],
    'trik': range(107, 109),
    'diskrit': [*range(123, 126), 138, 146, 147, 152],
    'hafal': [200],
}

def baca(p):
    with open(AKAR / p, encoding='utf-8', newline='') as f:
        return f.read()

def tulis(p, teks):
    (AKAR / p).parent.mkdir(parents=True, exist_ok=True)
    with open(AKAR / p, 'w', encoding='utf-8', newline='') as f:
        f.write(teks)

def paket_berkas(p):
    m = re.match(r'src/js/(?:kalkulus|sekolah|trik|diskrit|hafal)/(\d+)_', p)
    return next((nama for nama, no in PAKET.items() if m and int(m.group(1)) in no), None)

def font_data(m):
    isi = (AKAR / 'aset/font' / (m.group(1) + '.woff2')).read_bytes()
    return 'data:font/woff2;base64,' + base64.b64encode(isi).decode()

POLA_FONT = re.compile(r'__FONT:([a-z0-9-]+)__')

# teks lisensi pihak ketiga ikut tertanam di aplikasi (tombol "Lisensi" di kaki halaman)
def teks_lisensi():
    bagian = [baca('NOTICE'), baca('aset/lisensi/KaTeX.txt'), baca('aset/font/LICENSE.txt')]
    return json.dumps('\n\n======================================================================\n\n'.join(b.strip() for b in bagian), ensure_ascii=False).replace('</', '<\\/')
LISENSI = teks_lisensi()

urutan = json.loads(baca('src/urutan.json'))
terdaftar = set(urutan)
lepas = [str(f.relative_to(AKAR)) for f in (AKAR / 'src').rglob('*')
         if f.is_file() and f.name != 'urutan.json' and str(f.relative_to(AKAR)) not in terdaftar]
if lepas:
    raise SystemExit('Berkas belum masuk src/urutan.json: ' + ', '.join(sorted(lepas)))

shutil.rmtree(DIST, ignore_errors=True)
app = POLA_FONT.sub(font_data, ''.join(baca(p) for p in urutan)).replace('__LISENSI__', LISENSI)
tulis('dist/app.html', app)

# ---- versi web ----
evaluasi = [p for p in urutan if re.match(r'src/js/(inti|kalkulus|sekolah|trik|diskrit)/', p)]
katalog = subprocess.run(['node', str(AKAR / 'alat/katalog.js'), *evaluasi], check=True, capture_output=True, text=True, encoding='utf-8').stdout

alamat, isi_paket = {}, {}
for nama in PAKET:
    kode = '\n'.join(baca(p) for p in urutan if paket_berkas(p) == nama) + "\n;(globalThis.KC.paketSelesai = globalThis.KC.paketSelesai || {})['" + nama + "'] = true;\n"
    alamat[nama] = 'paket/%s.%s.js' % (nama, hashlib.sha256(kode.encode()).hexdigest()[:10])
    isi_paket[nama] = kode
    tulis('dist/' + alamat[nama], kode)

# daftar topik disisipkan setelah semua berkas inti/pustaka, sebelum tampilan
utama = [p for p in urutan if not paket_berkas(p)]
sisip = next(i for i, p in enumerate(utama) if p.startswith('src/js/ui/'))
daftar = ('\n;globalThis.KC.PAKET = ' + json.dumps(alamat) + ';\n'
          + katalog.join(['(', ').forEach((t) => { t.stub = true; globalThis.KC.register(t); });\n']))
web = (''.join(baca(p) for p in utama[:sisip]) + daftar + ''.join(baca(p) for p in utama[sisip:]))
web = web.replace('__LISENSI__', LISENSI)
fonts = sorted(set(POLA_FONT.findall(web)))
web = POLA_FONT.sub(lambda m: 'fonts/' + m.group(1) + '.woff2', web)
(DIST / 'fonts').mkdir(parents=True)
for nama in fonts:
    shutil.copyfile(AKAR / 'aset/font' / (nama + '.woff2'), DIST / 'fonts' / (nama + '.woff2'))
shutil.copyfile(AKAR / 'aset/font/LICENSE.txt', DIST / 'fonts/LICENSE.txt')
(DIST / 'lisensi').mkdir()
shutil.copyfile(AKAR / 'aset/lisensi/KaTeX.txt', DIST / 'lisensi/KaTeX.txt')

KEPALA_PWA = ('<link rel="manifest" href="manifest.json">\n'
              '<link rel="icon" href="ikon-192.png">\n<link rel="apple-touch-icon" href="ikon-192.png">\n'
              '<meta name="theme-color" content="#faf9f6">\n')
DAFTAR_SW = ("<script>if ('serviceWorker' in navigator && location.protocol !== 'file:') {\n"
             "  navigator.serviceWorker.register('sw.js').catch(() => {});\n}</script>\n")
index = ('<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n'
         '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
         + KEPALA_PWA + '</head>\n<body>\n' + web + '\n' + DAFTAR_SW + '</body>\n</html>\n')
tulis('dist/index.html', index)
ASET = ('manifest.json', 'ikon-192.png', 'ikon-512.png', 'ikon-maskable-512.png')
for nama in ASET:
    shutil.copyfile(AKAR / 'pwa' / nama, DIST / nama)

# ---- nomor versi cache ----
sidik = hashlib.sha256()
for bagian in [index.encode(), baca('pwa/sw.js').encode(), *(isi_paket[n].encode() for n in PAKET),
               *((DIST / a).read_bytes() for a in ASET), *((DIST / 'fonts' / (n + '.woff2')).read_bytes() for n in fonts)]:
    sidik.update(bagian)
sidik = sidik.hexdigest()[:16]
catatan = json.loads(baca('pwa/versi.json'))
if catatan['sidik'] != sidik:
    catatan = {'versi': catatan['versi'] + 1, 'sidik': sidik}
    tulis('pwa/versi.json', json.dumps(catatan) + '\n')

inti = ['./', 'manifest.json', 'ikon-192.png', 'ikon-512.png', *('fonts/%s.woff2' % n for n in fonts)]
tulis('dist/sw.js', baca('pwa/sw.js').replace('__VERSI__', str(catatan['versi']))
      .replace('__INTI__', json.dumps(inti)).replace('__PAKET__', json.dumps(list(alamat.values()))))

kb = lambda n: '%d KB' % round(n / 1024)
print('dist/app.html', kb(len(app.encode())), '| web: halaman utama', kb(len(index.encode())), '| mathking-v%d' % catatan['versi'])
print('paket:', ', '.join('%s %s' % (n, kb(len(isi_paket[n].encode()))) for n in PAKET))
