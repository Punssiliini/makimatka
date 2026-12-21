"""Kokoaa pelin kansioon julkaisu/ Netlifyä varten.

Aja: python tools/julkaisu.py
Raahaa sitten julkaisu-kansio Netlifyn sivulle (Sites > Add new site > Deploy manually,
tai olemassa olevan sivun Deploys-välilehdelle). Mukaan tulevat vain pelin tiedostot:
ei työkaluja, luonnoksia eikä versiohallintaa.
"""
import shutil, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'julkaisu'
FILES = ['index.html', 'tekstit.js']
DIRS = ['aanet', 'kohtaukset']
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir()
for f in FILES: shutil.copy2(ROOT / f, OUT / f)
for d in DIRS: shutil.copytree(ROOT / d, OUT / d, ignore=shutil.ignore_patterns('*.md', '__pycache__'))
# no caching of the game files, so a new version reaches phones at once
(OUT / '_headers').write_text('/*\n  Cache-Control: no-cache\n', encoding='utf8')
n = sum(1 for _ in OUT.rglob('*') if _.is_file())
print(f'Valmis: {OUT} ({n} tiedostoa). Raahaa kansio Netlifyyn.')
