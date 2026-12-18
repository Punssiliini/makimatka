# Mäkimatkan äänet

- `aanet.js`: kaikki musiikki, kansallislaulut ja tehosteet. **Vain tätä tarvitsee muuttaa.**
- `soitin.js`: soitin, joka muuttaa nuotit ja tehosteet ääneksi.
- `index.html`: kuuntelusivu. Avaa puhelimella tai tietokoneella palvelimen osoite ja perään `/aanet/`.

Peli toimii myös ilman tätä kansiota, mutta silloin äänettömänä.

## Oma kappale tai tehoste äänitiedostona

1. Kopioi tiedosto (mp3, m4a tai wav) tähän kansioon.
2. Lisää `aanet.js`:n alkuun kohtaan `tiedostot` rivi, esimerkiksi `'musiikki/valikko': 'valikko.mp3',`.
3. Päivitä pelin sivu. Jos nimi on väärin tai tiedosto puuttuu, peli soittaa 8-bittisen version.

Nimet: `musiikki/valikko`, `musiikki/matka` (Suomen cup), `musiikki/kontinental`, `musiikki/maailmancup`, `musiikki/japani`, `musiikki/arvokisa`, `musiikki/olympia`, `laulu/FIN` (maan tunnus), `tehoste/ponnistus` (nimi `tehosteet`-listasta), `jatkuva/liuku`. Kuuntelusivu näyttää kaikki nimet. Musiikkitiedostot ja jatkuvat äänet toistuvat silmukkana. Omat tiedostot toimivat vain palvelimen kautta, eivät tiedostoa kaksoisklikkaamalla.

## Oma kappale nuotteina

Muuta `aanet.js`:n kohtaa `musiikki`. Nuotti on sävel, oktaavi ja pituus kuudestoistaosina: `A4:4` on neljäsosanuotti, `R:8` on puolitauko. Pystyviiva erottaa tahdit, ja 4/4-tahdin pituus on 16. Huomaa, että `B` on suomalainen H ja `Bb` suomalainen B.

## Nuottien alkuperä

`valikko` ja `matka` on tehty tätä peliä varten. Kansallislaulujen melodiat on kirjoitettu julkisista nuoteista, ja soitin keksii niiden säestyksen. Vanhat laulut ovat vapaita tekijänoikeudesta. Poikkeus voi olla Slovenian Zdravljica, jonka säveltäjä Stanko Premrl kuoli 1965: tarkista asia, jos peli joskus julkaistaan kaupallisesti.
