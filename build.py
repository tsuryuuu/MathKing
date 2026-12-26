#!/usr/bin/env python3
"""Rakit MathKing dari src/ sesuai urutan di src/urutan.json.

Hasil: dist/app.html (dipasang sebagai artifact) dan dist/index.html (halaman web utuh, mis. GitHub Pages).
"""
import json, os, pathlib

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
tulis('dist/index.html', '<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n'
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n</head>\n<body>\n'
      + app + '\n</body>\n</html>\n')
print('dist/app.html', len(app.encode()), 'byte')
