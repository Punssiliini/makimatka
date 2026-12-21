"""Kokoaa pelin kansioon julkaisu/ Netlifyä varten.

Kaverikisan tulospalvelu on Netlify-funktio (netlify/functions/tulos.mjs), eikä funktio kulje
raahaamalla, joten julkaise Netlifyn komentorivityökalulla (tarvitsee Node.js:n). PowerShellissä:

  npm install                      (kerran: tulospalvelun riippuvuus)
  npx netlify-cli login            (kerran: avaa selaimen, kirjaudu omalla tililläsi)
  python tools/julkaisu.py         (joka kerta: kokoaa pelin)
  npx netlify-cli deploy --prod    (joka kerta: ensimmäisellä kerralla kysyy, luodaanko uusi sivusto)

Asetukset ovat tiedostossa netlify.toml. Mukaan tulevat vain pelin tiedostot: ei työkaluja,
luonnoksia eikä versiohallintaa. Ilman tulospalvelua (esim. raahaamalla julkaistuna) peli toimii,
mutta kaverikisan tulokset eivät tallennu yhteiseen taulukkoon.
"""
import shutil, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'julkaisu'
FILES = ['index.html', 'tekstit.js', 'manifest.json']
DIRS = ['aanet', 'kohtaukset', 'kuvake']
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir()
for f in FILES: shutil.copy2(ROOT / f, OUT / f)
for d in DIRS: shutil.copytree(ROOT / d, OUT / d, ignore=shutil.ignore_patterns('*.md', '__pycache__'))
# no caching of the game files, so a new version reaches phones at once
(OUT / '_headers').write_text('/*\n  Cache-Control: no-cache\n', encoding='utf8')
n = sum(1 for _ in OUT.rglob('*') if _.is_file())
print(f'Valmis: {OUT} ({n} tiedostoa). Raahaa kansio Netlifyyn.')
