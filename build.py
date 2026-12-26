#!/usr/bin/env python3
"""Rakit MathKing dari src/ sesuai urutan di src/urutan.json.

Hasil: dist/app.html (dipasang sebagai artifact) dan dist/index.html (halaman web utuh, mis. GitHub Pages).
"""
import hashlib, json, pathlib, shutil

AKAR = pathlib.Path(__file__).resolve().parent

def baca(p):
    with open(AKAR / p, encoding='utf-8', newline='') as f:
        return f.read()

def tulis(p, teks):
    (AKAR / p).parent.mkdir(exist_ok=True)
    with open(AKAR / p, 'w', encoding='utf-8', newline='') as f:
        f.write(teks)

urutan = json.loads(baca('src/urutan.json'))
terdaftar = set(urutan)
lepas = [str(f.relative_to(AKAR)) for f in (AKAR / 'src').rglob('*')
         if f.is_file() and f.name != 'urutan.json' and str(f.relative_to(AKAR)) not in terdaftar]
if lepas:
    raise SystemExit('Berkas belum masuk src/urutan.json: ' + ', '.join(sorted(lepas)))
app = ''.join(baca(p) for p in urutan)
tulis('dist/app.html', app)
# hanya versi web yang menjadi PWA; dist/app.html (artifact) tidak disentuh
KEPALA_PWA = ('<link rel="manifest" href="manifest.webmanifest">\n'
              '<link rel="icon" href="ikon-192.png">\n<link rel="apple-touch-icon" href="ikon-192.png">\n'
              '<meta name="theme-color" content="#1d5fe0">\n')
DAFTAR_SW = ("<script>if ('serviceWorker' in navigator && location.protocol !== 'file:') {\n"
             "  navigator.serviceWorker.register('sw.js').catch(() => {});\n}</script>\n")
index = ('<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n'
         '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
         + KEPALA_PWA + '</head>\n<body>\n' + app + '\n' + DAFTAR_SW + '</body>\n</html>\n')
tulis('dist/index.html', index)
versi = hashlib.sha256(index.encode()).hexdigest()[:12]
tulis('dist/sw.js', baca('pwa/sw.js').replace('__VERSI__', versi))
for nama in ('manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-maskable-512.png'):
    shutil.copyfile(AKAR / 'pwa' / nama, AKAR / 'dist' / nama)
print('dist/app.html', len(app.encode()), 'byte; versi web', versi)
