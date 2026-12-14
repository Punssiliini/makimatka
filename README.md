# Mäkimatka

Roguelike-mäkihyppypeli kännykälle. Peli on tiedostossa `index.html` ja sen äänet kansiossa `aanet`. Avaa `index.html` selaimessa ja pelaa.

## Näin jatkat kehitystä Claude Codessa

1. Avaa Claude-työpöytäsovellus ja valitse ylhäältä **Code**-välilehti.
2. Valitse kansioksi tämä `Makimatka`-kansio.
3. Kirjoita ensimmäiseksi viestiksi esimerkiksi:
   > Lue CLAUDE.md. Porras 2 on valmis. Aloitetaan porras 3: kokemustasot ja haasteet. Tee ensin suunnitelma ja kysy, jos jokin on epäselvää.
4. Claude lukee `CLAUDE.md`:n, jossa on pelin kuvaus, koodin rakenne ja seuraavat portaat.

## Äänet

Musiikki ja tehosteet ovat kansiossa `aanet`. Ohje niiden vaihtamiseen on tiedostossa `aanet/LUEMINUT.md`.

## Pelin testaaminen

- **Tietokoneella:** kaksoisklikkaa `index.html`, tai avaa `index.html?debug` testikoukuilla.
- **Puhelimella samassa Wi-Fi-verkossa:** käynnistä palvelin tässä kansiossa (`python -m http.server 8000 --bind 0.0.0.0`, tai pyydä Claude Codea käynnistämään se: asetukset ovat tiedostossa `.claude/launch.json`). Avaa sitten iPhonen Safarissa `http://192.168.68.55:8000` (tietokoneen osoite WLANissa; tarkista komennolla `ipconfig`, jos se vaihtuu). Jos sivu ei aukea, salli Pythonin yhteydet Windowsin palomuurissa (yksityinen verkko). Huom: localStorage-tallennus on laitekohtainen, joten puhelimella on oma Maine.
- **Testibotti:** `tools/bot_kausi.py` pelaa kautta automaattisesti. Pyydä Claude Codea asentamaan tarvittavat työkalut ja ajamaan botti.

## Jatkaminen kännykällä

Voit jatkaa myös alkuperäisessä Claude.ai-keskustelussa. Jos teet muutoksia molemmissa, kerro Claudelle, kumpi versio on uusin, ja kopioi tarvittaessa `index.html` toiseen paikkaan.
