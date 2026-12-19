# Välikohtaukset (lisäosa)

Tämä kansio sisältää pelin välikohtaukset 16-bittisellä "urheilijatyylillä":

- **Palkintojenjaot**: Suomen cup (puinen koroke, aurinkoinen päivä), Kontinental cup (lumisade), maailmancup ja MM-kisat (iltavalaistus, liput, valokuvaajat), olympialaiset (mäkistadion illalla, valonheittimet, olympiatuli, ilotulitus).
- **Vaiheen vaihto**: kun nouset Suomen cupista Kontinental cupiin, maailmancupiin tai olympialaisiin, näytetään lento ja uran etenemispalkki ("NOUSU!").
- **Lopputekstit**: kun voitat olympiakullan, kauden lopuksi näytetään revontulet, olympiatuli ja rullaavat tekstit. Taustalla soi Porilaisten marssi.

## Poistaminen

Peli toimii ilman tätä kansiota. Jos poistat kansion `kohtaukset` (tai rivin `<script src="kohtaukset/kohtaukset.js">` tiedostosta `index.html`), peli käyttää vanhaa, yksinkertaisempaa palkintojenjakoa. Vaiheen vaihto ja lopputekstit jäävät silloin pois. Mikään muu ei muutu.

Jos lisäosa kaatuu kesken, peli käyttää samoin vanhaa palkintojenjakoa.

## Muokkaaminen

Kaikki piirtäminen on tiedostossa `kohtaukset.js`. Peli antaa sille vain tavallisia tietoja (kuka voitti, mistä maasta, mikä palkinto, millainen sää), joten tiedostoa voi muuttaa vapaasti rikkomatta peliä.

- `SAA`: säät ja värit (paiva, lumisade, ilta, yo).
- `TIER`: palkintojenjaon tasot (korokkeen korkeus, yleisörivit, liput, valokuvaajat).
- `SUIT`: puvun värit maittain.
- `seremonia`, `vaihe`, `lopputekstit`: itse kohtaukset. Lopputekstien rivit ovat listassa `lines`.

Musiikki on kansiossa `aanet/aanet.js`: `palkinto` (palkintojenjaot ilman kansallislaulua ja vaiheen vaihto) ja `porilaiset` (lopputekstit).
