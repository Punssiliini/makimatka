# Välikohtaukset (lisäosa)

Tämä kansio sisältää pelin välikohtaukset 16-bittisellä "urheilijatyylillä":

- **Palkintojenjaot** mäkistadionilla: Suomen cup (pieni puinen mäki, aurinkoinen päivä), Kontinental cup (lumisade, pieni katsomo), maailmancup ja MM-kisat (iso mäki, katsomo, valomastot, liput, valokuvaajat), olympialaiset (illalla, valonheittimet, olympiatuli, ilotulitus; avustajat seisovat tulen alla ja jakaja hakee mitalit heiltä).
- **Vaiheen vaihto**: hyppy katsomosta nähtynä, ja sen jälkeen Kontinental cupiin noustessa lehtiartikkeli (kuvana sama hyppy), maailmancupiin noustessa maajoukkueen liivi ja olympialaisiin noustessa lehtiartikkeli olympiajoukkueesta. Jatkuu itsestään, ja sen voi ohittaa napauttamalla.
- **Lopputekstit**: kun voitat olympiakullan, kauden lopuksi näytetään revontulet, olympiatuli ja rullaavat tekstit. Taustalla soi Porilaisten marssi.

## Poistaminen

Peli toimii ilman tätä kansiota. Jos poistat kansion `kohtaukset` (tai rivin `<script src="kohtaukset/kohtaukset.js">` tiedostosta `index.html`), peli käyttää vanhaa, yksinkertaisempaa palkintojenjakoa. Vaiheen vaihto ja lopputekstit jäävät silloin pois. Mikään muu ei muutu.

Jos lisäosa kaatuu kesken, peli käyttää samoin vanhaa palkintojenjakoa.

## Muokkaaminen

Kaikki piirtäminen on tiedostossa `kohtaukset.js`. Peli antaa sille vain tavallisia tietoja (kuka voitti, mistä maasta, mikä palkinto, millainen sää), joten tiedostoa voi muuttaa vapaasti rikkomatta peliä.

- `SAA`: säät ja värit (paiva, lumisade, ilta, yo).
- `TIER`: palkintojenjaon tasot (korokkeen korkeus, mäen koko, katsomo, liput, valokuvaajat).
- `FONT`: pikselifontti, `jumpHill`: mäki, `skier`: hyppääjä sivulta, `figure`: ihmiset edestä.
- `SUIT`: puvun värit maittain.
- `seremonia`, `vaihe`, `lopputekstit`: itse kohtaukset. Lopputekstien rivit ovat listassa `lines`.

Musiikki on kansiossa `aanet/aanet.js`: `palkinto` (palkintojenjaot ilman kansallislaulua ja vaiheen vaihto) ja `porilaiset` (lopputekstit).
