// MÄKIMATKAN ÄÄNET: kaikki musiikki ja tehosteet. Vain tätä tiedostoa tarvitsee muuttaa, kun ääniä vaihtaa.
// Ohjeet: aanet/LUEMINUT.md. Kuuntele kaikki: avaa selaimessa aanet/index.html.
window.AANIDATA = {

  // ---------- 1. OMAT ÄÄNITIEDOSTOT ----------
  // Jos äänelle on tässä tiedosto, se soi alla olevan 8-bittisen version sijasta.
  // Nimi on ryhmä/ääni, esimerkiksi:
  //   'musiikki/valikko': 'valikko.mp3',
  //   'tehoste/ponnistus': 'ponnistus.wav',
  //   'laulu/FIN': 'maamme.mp3',
  // Tiedostot laitetaan tähän samaan aanet-kansioon.
  tiedostot: {
  },

  // ---------- 2. ÄÄNENVOIMAKKUUDET (0–1) ----------
  voima: { musiikki: .5, tehoste: .8 },

  // ---------- 3. MUSIIKKI ----------
  // Nuotti = sävel + oktaavi : pituus kuudestoistaosina. C5:4 on neljäsosa, R:4 on tauko. Ylennys F#4, alennus Bb4.
  // B on suomalainen H ja Bb suomalainen B. Pystyviiva erottaa tahdit.
  // laulu = melodia, soinnut = yksi tai useampi sointu tahtia kohti (niistä syntyvät basso ja säestys).
  // saestys: arpeggio (juokseva) tai iskut (sointuiskut takapotkulle). stemma: true = melodialle toinen ääni alle.
  // rummut: 16 merkkiä = tahti. x = basso, s = virveli, h = hi-hat, - = tauko.
  musiikki: {
    valikko: { // oma sävellys: vauhdikas pelihallihenkinen tunnari
      nimi: 'Mäkimatka', tempo: 150, aani: 'nelio25', kaiku: true, toisto: true,
      laulu: `
        A4:2 A4:2 C5:2 A4:2 D5:2 A4:2 E5:2 D5:2 | G4:2 G4:2 B4:2 G4:2 D5:2 G4:2 B4:2 D5:2 |
        F4:2 F4:2 A4:2 F4:2 C5:2 F4:2 A4:2 C5:2 | E4:2 G#4:2 B4:2 E5:2 G#5:2 B5:2 E6:4 |
        E5:4 A5:6 G5:2 E5:4 | D5:2 E5:2 C5:4 A4:8 | F5:4 A5:6 G5:2 F5:4 | G5:2 D5:2 G5:4 B5:8 |
        C6:4 B5:2 A5:6 E5:4 | D5:2 E5:2 G5:4 E5:8 | F5:3 E5:3 D5:2 G5:3 F5:3 D5:2 | A4:2 E5:2 A5:4 R:8 |
        G5:6 E5:2 C5:4 E5:4 | D5:6 G5:2 B4:4 D5:4 | C5:2 D5:2 E5:4 A5:8 | G5:2 F#5:2 E5:4 B4:8 |
        A5:6 F5:2 C5:4 F5:4 | G5:6 E5:2 C5:4 G4:4 | F5:2 G5:2 A5:4 C6:4 A5:4 | B5:4 G5:4 D6:8 |
        E5:4 A5:6 G5:2 E5:4 | D5:2 E5:2 C5:4 A4:8 | F5:4 A5:6 G5:2 F5:4 | G5:2 D5:2 G5:4 B5:8 |
        C6:4 B5:2 A5:6 E5:4 | D5:2 E5:2 G5:4 E5:8 | F5:3 E5:3 D5:2 G5:3 F5:3 D5:2 | A5:2 A5:2 C6:2 A5:2 E6:4 R:4`,
      soinnut: 'Am | G | F | E | Am | Am | F | G | Am | Am | F G | Am | C | G | Am | Em | F | C | F | G | Am | Am | F | G | Am | Am | F G | Am',
      basso: 'juoksu', saestys: 'arpeggio',
      rummut: 'x-h-s-h-x-x-s-h- | x-h-s-h-x-x-s-ss'
    },
    matka: { // oma sävellys: rauhallisempi kartalle, kauppaan ja tuloksiin
      nimi: 'Matkalla', tempo: 112, aani: 'nelio50', kaiku: true, toisto: true,
      laulu: `
        A4:4 C5:4 F5:6 E5:2 | G5:4 E5:4 C5:8 | D5:4 F5:4 A5:6 G5:2 | F5:4 D5:4 Bb4:8 |
        A4:4 C5:4 F5:4 G5:4 | E5:6 D5:2 C5:8 | D5:4 F5:4 G5:4 F5:4 | E5:8 C5:8 |
        D5:6 E5:2 F5:4 D5:4 | C5:6 D5:2 E5:8 | D5:4 Bb4:4 F5:8 | C5:4 A4:4 C5:8 |
        Bb4:4 D5:4 G5:6 F5:2 | F5:4 D5:4 A4:8 | Bb4:4 D5:4 F5:4 D5:4 | E5:4 G5:4 C6:8`,
      soinnut: 'F | C | Dm | Bb | F | C | Bb | C | Dm | Am | Bb | F | Gm | Dm | Bb | C',
      basso: 'kulku', saestys: 'arpeggio',
      rummut: 'x-h-h-h-s-h-h-h- | x-h-h-x-s-h-h-h-'
    },
    arvokisa: { // oma sävellys: MM-kisat, Mäkiviikko ja lentomäki
      nimi: 'Arvokisa', tempo: 166, aani: 'nelio25', kaiku: true, toisto: true, stemma: true,
      laulu: `
        D5:3 D5:1 F5:2 A5:4 G5:2 F5:4 | E5:3 E5:1 G5:2 C6:4 Bb5:2 A5:4 | Bb5:3 A5:3 G5:2 D5:4 G5:4 | A5:6 E5:2 A5:4 C#6:4 |
        D6:6 C6:2 A5:4 F5:4 | C6:6 Bb5:2 G5:4 E5:4 | Bb5:4 D6:4 F6:4 D6:4 | E6:4 C#6:4 A5:8 |
        F5:2 G5:2 A5:4 D5:2 F5:2 A5:4 | G5:2 A5:2 Bb5:4 D5:2 G5:2 Bb5:4 | E5:2 F5:2 G5:4 C5:2 E5:2 G5:4 | A5:3 G5:3 F5:2 C5:8 |
        Bb4:4 D5:4 F5:4 Bb5:4 | G5:4 Bb5:4 C#6:4 E6:4 | D6:3 C6:3 A5:2 F5:3 G5:3 A5:2 | D6:2 D6:2 D6:4 A5:4 D6:4`,
      soinnut: 'Dm | C | Gm | A | Dm | C | Bb | A | Dm | Gm | C | F | Bb | Gm A | Dm | Dm',
      basso: 'juoksu', saestys: 'iskut',
      rummut: 'x-hxs-hhx-xhs-hs | x-hxs-hhx-xhs-hs | x-hxs-hhx-xhs-hs | xxh-s-hxx-x-ssss'
    },
    kontinental: { // oma sävellys: tirolilaispolkka Kontinental cupin matkoille
      nimi: 'Kontinental-polkka', tempo: 138, aani: 'nelio50', kaiku: true, toisto: true,
      laulu: `
        C5:2 A4:2 C5:2 F5:2 A5:4 F5:4 | G5:2 E5:2 C5:2 E5:2 G5:4 R:4 | Bb5:2 G5:2 E5:2 G5:2 Bb5:4 G5:4 | A5:4 F5:4 C5:8 |
        C5:2 A4:2 C5:2 F5:2 A5:4 C6:4 | D6:2 C6:2 Bb5:2 A5:2 G5:4 F5:4 | E5:2 F5:2 G5:2 A5:2 Bb5:4 E5:4 | F5:4 A5:4 F5:8 |
        D5:2 F5:2 Bb5:4 D6:4 Bb5:4 | C6:2 A5:2 F5:4 A5:4 C6:4 | Bb5:2 A5:2 G5:2 F5:2 E5:4 G5:4 | F5:4 C5:4 A4:8 |
        D5:2 F5:2 Bb5:4 D6:6 C6:2 | A5:2 C6:2 F6:4 C6:4 A5:4 | G5:2 A5:2 Bb5:2 G5:2 E5:4 C5:4 | F5:4 C6:4 F5:4 R:4`,
      soinnut: 'F | C | C | F | F | Bb | C | F | Bb | F | C | F | Bb | F | C | F',
      basso: 'kulku', saestys: 'iskut',
      rummut: 'x---s---x---s--- | x---s---x---s-ss'
    },
    maailmancup: { // oma sävellys: vauhdikas maailmancupin teema
      nimi: 'Maailmancup', tempo: 158, aani: 'nelio25', kaiku: true, toisto: true, stemma: true,
      laulu: `
        E5:2 G5:2 B5:4 E6:4 B5:4 | C6:4 B5:2 G5:2 E5:4 G5:4 | D6:4 B5:2 G5:2 D5:4 B5:4 | A5:6 F#5:2 D5:8 |
        E5:2 G5:2 B5:4 E6:4 G6:4 | E6:4 C6:2 G5:2 E6:8 | C6:4 A5:2 E5:2 A5:4 C6:4 | B5:6 D#6:2 F#6:8 |
        E6:3 D6:3 C6:2 G5:4 C6:4 | D6:3 C6:3 A5:2 F#5:4 A5:4 | B5:4 D6:4 G6:8 | G6:2 F#6:2 E6:4 B5:8 |
        C6:4 E6:4 G6:4 E6:4 | D6:4 F#6:4 A6:4 F#6:4 | D#6:4 F#6:4 B6:4 A6:4 | G6:4 F#6:4 E6:8`,
      soinnut: 'Em | C | G | D | Em | C | Am | B | C | D | G | Em | C | D | B | Em',
      basso: 'juoksu', saestys: 'iskut',
      rummut: 'x-h-s-hxx-h-s-h- | x-h-s-hxx-xhs-ss'
    },
    japani: { // oma sävellys: lempeä 8-bittinen valssi Japanin matkalle, soittorasian tapaan
      nimi: 'Lumilaakson valssi', tempo: 144, aani: 'nelio50', kaiku: true, toisto: true, iskut: 12,
      laulu: `
        D5:4 G5:4 B5:4 | A5:4 G5:4 D5:4 | E5:4 G5:4 C6:4 | B5:8 G5:4 |
        E5:4 G5:2 A5:2 B5:4 | C6:4 B5:4 A5:4 | F#5:4 A5:4 D6:4 | C6:8 A5:4 |
        B5:4 D6:4 B5:4 | A5:2 B5:2 G5:4 D5:4 | E5:4 G5:4 E6:4 | D6:4 C6:4 G5:4 |
        B5:4 G5:4 D5:4 | E5:4 G5:4 B5:4 | A5:4 C6:2 B5:2 F#5:4 | G5:12 |
        E5:2 F5:2 G5:4 C6:4 | E6:4 D6:4 C6:4 | B5:2 C6:2 D6:4 G5:4 | B5:8 D5:4 |
        C6:4 E6:4 C6:4 | A5:4 F#5:4 D5:4 | G5:4 B5:4 D6:4 | D6:8 B5:4 |
        C6:4 E6:4 G6:4 | E6:4 D6:2 C6:2 G5:4 | B5:4 D6:4 G6:4 | E6:4 D6:4 B5:4 |
        C6:4 B5:4 A5:4 | F#5:4 A5:4 C6:4 | B5:6 A5:2 G5:4 | G5:8 D5:4`,
      soinnut: 'G | G | C | G | Em | Am | D | D7 | G | G | C | C | G | Em | Am D7 | G | C | C | G | G | Am | D | G | G | C | C | G | Em | Am | D7 | G | G',
      basso: 'kulku', saestys: 'arpeggio',
      rummut: 'x---h---h--- | x---h---h-h-'
    },
    olympia: { // oma sävellys: juhlava marssi olympiamatkalle ja olympialaisiin
      nimi: 'Olympiamarssi', tempo: 116, aani: 'nelio50', kaiku: true, toisto: true, stemma: true,
      laulu: `
        D5:4 A5:6 G5:2 F#5:4 | G5:4 D5:4 B4:8 | E5:4 B5:6 A5:2 G5:4 | A5:10 A4:2 A4:2 A4:2 |
        D5:4 F#5:4 A5:4 D6:4 | B5:6 A5:2 G5:8 | F#5:4 D6:4 E5:4 C#6:4 | D6:12 R:4 |
        B5:6 C#6:2 D6:4 B5:4 | A5:6 F#5:2 D5:8 | G5:4 B5:4 D6:4 B5:4 | A5:6 B5:2 C#6:8 |
        D6:6 C#6:2 B5:4 F#5:4 | G5:6 A5:2 B5:4 D6:4 | A5:4 D6:4 E6:4 C#6:4 | D6:8 A5:2 A5:2 D6:4`,
      soinnut: 'D | G | Em | A | D | G | D A | D | Bm | D | G | A | Bm | G | D A | D',
      basso: 'kulku', saestys: 'arpeggio',
      rummut: 'x---s-ssx---s-s- | x---s-ssx-x-ssss'
    },
    palkinto: { // oma sävellys: reipas fanfaari palkintojenjakoon ja uran vaiheen vaihtoon (Suomen ja Kontinental cup, joissa ei soiteta kansallislaulua)
      nimi: 'Palkintojenjako', tempo: 132, aani: 'nelio25', kaiku: true, toisto: true, stemma: true,
      laulu: `
        C5:2 C5:1 C5:1 G5:4 E5:2 G5:2 C6:4 | B5:2 A5:2 G5:2 E5:2 G5:8 | F5:2 F5:1 F5:1 A5:4 G5:2 F5:2 E5:4 | D5:2 E5:2 F5:2 D5:2 G5:8 |
        C5:2 C5:1 C5:1 G5:4 E5:2 G5:2 C6:4 | D6:2 C6:2 B5:2 A5:2 G5:4 E5:4 | F5:2 A5:2 C6:2 A5:2 G5:2 E5:2 D5:2 G5:2 | C6:6 G5:2 C6:8`,
      soinnut: 'C | G | F | G | C | Am | F G | C',
      basso: 'kulku', saestys: 'iskut',
      rummut: 'x-h-s-h-x-h-s-hs | x-h-s-h-x-x-ssss'
    },
    porilaiset: { // Porilaisten marssi (perinteinen, vapaa tekijänoikeuksista). Nuotit käyttäjän nuottikuvasta (Es-duuri, sointumerkit mukana),
      // toistot kirjoitettu auki: A A B B trio trio. Oktaavia ylempänä, jotta 8-bittinen ääni soi kirkkaasti.
      // Korvaa halutessasi oikealla tallenteella kohdassa tiedostot, esim. 'musiikki/porilaiset': 'porilaiset.mp3'
      nimi: 'Porilaisten marssi', tempo: 120, aani: 'nelio50', kaiku: true, toisto: true, stemma: true,
      laulu: `
        Eb5:16 | F5:16 | G5:6 F5:2 G5:6 Ab5:2 | Bb5:12 Bb5:4 |
        Bb5:6 Ab5:2 Ab5:4 Ab5:4 | Ab5:6 G5:2 G5:4 G5:4 | G5:6 F5:2 F5:4 F5:4 | F5:4 Bb4:4 C5:4 D5:4 |
        Eb5:16 | F5:16 | G5:6 F5:2 G5:6 Ab5:2 | Bb5:12 Bb5:4 |
        Bb5:6 Ab5:2 Ab5:4 Ab5:4 | Ab5:6 D5:2 D5:4 D5:4 | Eb5:8 Eb5:8 | Eb5:8 R:8 |
        Eb5:16 | F5:16 | G5:6 F5:2 G5:6 Ab5:2 | Bb5:12 Bb5:4 |
        Bb5:6 Ab5:2 Ab5:4 Ab5:4 | Ab5:6 G5:2 G5:4 G5:4 | G5:6 F5:2 F5:4 F5:4 | F5:4 Bb4:4 C5:4 D5:4 |
        Eb5:16 | F5:16 | G5:6 F5:2 G5:6 Ab5:2 | Bb5:12 Bb5:4 |
        Bb5:6 Ab5:2 Ab5:4 Ab5:4 | Ab5:6 D5:2 D5:4 D5:4 | Eb5:8 Eb5:8 | Eb5:8 R:8 |
        G5:8 G5:6 G5:2 | G5:8 B4:8 | C5:12 D5:4 | Eb5:6 D5:2 C5:6 D5:2 |
        A4:8 G5:6 F5:2 | F5:8 A4:8 | D5:12 Bb4:4 | Bb4:6 Bb4:2 C5:4 D5:4 |
        Eb5:16 | F5:16 | G5:6 F5:2 G5:6 Ab5:2 | Bb5:12 Bb5:4 |
        Bb5:6 Ab5:2 Ab5:4 Ab5:4 | Ab5:6 D5:2 D5:4 D5:4 | Eb5:8 Eb5:8 | Eb5:8 R:8 |
        G5:8 G5:6 G5:2 | G5:8 B4:8 | C5:12 D5:4 | Eb5:6 D5:2 C5:6 D5:2 |
        A4:8 G5:6 F5:2 | F5:8 A4:8 | D5:12 Bb4:4 | Bb4:6 Bb4:2 C5:4 D5:4 |
        Eb5:16 | F5:16 | G5:6 F5:2 G5:6 Ab5:2 | Bb5:12 Bb5:4 |
        Bb5:6 Ab5:2 Ab5:4 Ab5:4 | Ab5:6 D5:2 D5:4 D5:4 | Eb5:8 Eb5:8 | Eb5:8 R:8 |
        Bb5:16 | Bb5:8 B5:8 | C6:12 Bb5:4 | Ab5:6 G5:2 F5:6 Eb5:2 |
        D5:8 D5:6 D5:2 | D5:6 Bb4:2 C5:6 D5:2 | Eb5:6 D5:2 Eb5:6 G5:2 | F5:12 R:4 |
        G5:16 | F5:6 Eb5:2 Eb5:6 Eb5:2 | Ab5:6 E5:2 F5:6 G5:2 | Ab5:12 C6:4 |
        Eb6:6 Bb5:2 Bb5:4 Bb5:4 | Bb5:6 D5:2 D5:4 D5:4 | Eb5:8 Eb5:8 | Eb5:8 R:8 |
        Bb5:16 | Bb5:8 B5:8 | C6:12 Bb5:4 | Ab5:6 G5:2 F5:6 Eb5:2 |
        D5:8 D5:6 D5:2 | D5:6 Bb4:2 C5:6 D5:2 | Eb5:6 D5:2 Eb5:6 G5:2 | F5:12 R:4 |
        G5:16 | F5:6 Eb5:2 Eb5:6 Eb5:2 | Ab5:6 E5:2 F5:6 G5:2 | Ab5:12 C6:4 |
        Eb6:6 Bb5:2 Bb5:4 Bb5:4 | Bb5:6 D5:2 D5:4 D5:4 | Eb5:8 Eb5:8 | Eb5:8 R:8`,
      soinnut: 'Eb | Bb | Eb | Eb | Bb7 | Eb | Bb | Bb7 | Eb | Bb | Eb | Eb | Fm | Bb7 | Eb | Eb | Eb | Bb | Eb | Eb | Bb7 | Eb | Bb | Bb7 | Eb | Bb | Eb | Eb | Fm | Bb7 | Eb | Eb | G | G | Cm | Cm | F | F7 | Bb | Bb7 | Eb | Bb | Eb | Eb7 | Fm | Bb7 | Eb | Eb | G | G | Cm | Cm | F | F7 | Bb | Bb7 | Eb | Bb | Eb | Eb7 | Fm | Bb7 | Eb | Eb | Eb | Eb G | Ab | Ab | Bb | Bb7 | Eb | Bb | Eb | Eb | Fm | Fm | Eb | Eb7 | Eb | Eb | Eb | Eb G | Ab | Ab | Bb | Bb7 | Eb | Bb | Eb | Eb | Fm | Fm | Eb | Eb7 | Eb | Eb',
      basso: 'kulku', saestys: 'iskut',
      rummut: 'x---s-s-x---s-ss | x---s-s-x-x-ssss'
    }
  },

  // ---------- 4. KANSALLISLAULUT (voittajan maan mukaan) ----------
  // Vain melodia; soitin keksii basson ja soinnut itse sävellajin mukaan (savel). saestys 'ei' = pelkkä melodia ja oktaavi.
  laulut: {
    FIN: { nimi: 'Maamme', tempo: 96, iskut: 12, savel: 'A', laulu: `
      E4:2 C#4:2 D4:2 | E4:6 A4:2 B4:3 E4:1 | C#5:8 A4:4 | F#4:3 B4:1 A4:4 G#4:4 | A4:8 E4:4 |
      B4:3 A4:1 G#4:2 F#4:2 E4:2 D4:2 | C#4:2 F#4:2 E4:4 E4:4 | B4:3 A4:1 G#4:2 F#4:2 E4:2 D4:2 | C#4:2 F#4:2 E4:6 E4:2 |
      A4:3 E4:1 C#4:2 E4:2 A4:2 B4:2 | C#5:8 A4:4 | F#4:3 B4:1 A4:4 G#4:4 | A4:12` },
    JPN: { nimi: 'Kimi ga yo', tempo: 76, iskut: 16, savel: 'D', saestys: 'ei', laulu: `
      D4:4 C4:4 D4:4 E4:4 | G4:4 E4:4 D4:8 | E4:4 G4:4 A4:4 G4:2 A4:2 | D5:4 B4:4 A4:4 G4:4 | E4:4 G4:4 A4:8 | D5:4 C5:4 D5:4 R:4 |
      E4:4 G4:4 A4:4 G4:4 | E4:6 G4:2 D4:4 R:4 | A4:4 C5:4 D5:8 | C5:4 D5:4 A4:4 G4:4 | A4:4 G4:2 E4:2 D4:8` },
    POL: { nimi: 'Mazurek Dąbrowskiego', tempo: 126, iskut: 12, savel: 'F', laulu: `
      A4:3 Bb4:1 C5:4 C5:4 | C5:3 A4:1 D5:2 C5:2 Bb4:2 A4:2 | G4:3 G4:1 C5:6 Bb4:2 | Bb4:4 A4:4 R:4 |
      A4:3 Bb4:1 C5:4 C5:4 | C5:3 A4:1 D5:2 C5:2 Bb4:2 A4:2 | G4:3 G4:1 C5:6 E4:2 | G4:4 F4:4 R:4 |
      G4:4 G4:6 Bb4:2 | Bb4:2 A4:2 A4:8 | Bb4:3 Bb4:1 Bb4:4 Bb4:2 D5:2 | D5:4 C5:8 |
      A4:2 C5:2 F5:6 E5:2 | E5:2 D5:2 D5:8 | C5:2 C5:2 Bb4:6 E4:2 | G4:4 F4:4 R:4` },
    GER: { nimi: 'Das Lied der Deutschen', tempo: 100, iskut: 16, savel: 'Eb', laulu: `
      Eb4:6 F4:2 | G4:4 F4:4 Ab4:4 G4:4 | F4:2 D4:2 Eb4:4 C5:4 Bb4:4 | Ab4:4 G4:4 F4:4 G4:2 Eb4:2 | Bb4:8 Eb4:6 F4:2 |
      G4:4 F4:4 Ab4:4 G4:4 | F4:2 D4:2 Eb4:4 C5:4 Bb4:4 | Ab4:4 G4:4 F4:4 G4:2 Eb4:2 | Bb4:8 F4:4 G4:4 |
      F4:2 D4:2 Bb3:4 Ab4:4 G4:4 | F4:2 D4:2 Bb3:4 Bb4:4 Ab4:4 | G4:6 G4:2 A4:4 A4:2 Bb4:2 | Bb4:8 Eb5:6 D5:2 |
      D5:2 C5:2 Bb4:4 C5:6 Bb4:2 | Bb4:2 Ab4:2 G4:4 F4:6 G4:1 Ab4:1 | Bb4:2 C5:2 Ab4:2 F4:2 Eb4:4 G4:2 F4:2 | Eb4:12 R:4` },
    AUT: { nimi: 'Land der Berge', tempo: 112, iskut: 12, savel: 'F', laulu: `
      C5:8 Bb4:4 | A4:8 Bb4:2 C5:2 | D5:8 C5:4 | C5:2 Bb4:2 Bb4:4 R:4 | Bb4:8 A4:4 | G4:8 A4:2 Bb4:2 | C5:8 Bb4:4 | Bb4:2 A4:2 A4:4 R:4 |
      B4:8 C5:4 | D5:8 E5:4 | F5:4 D5:4 B4:4 | C5:8 R:4 | G4:8 A4:4 | C5:4 Bb4:4 G4:4 | A4:8 D5:2 Bb4:2 | A4:4 G4:4 R:4 |
      G4:8 A4:4 | C5:4 Bb4:4 G4:4 | A4:8 D5:2 Bb4:2 | A4:4 G4:4 R:4 | Bb4:8 A4:4 | D5:8 C5:4 | C5:2 Bb4:2 A4:4 G4:4 | A4:8 R:4 |
      D5:8 C5:4 | E5:8 F5:2 C5:2 | C5:2 Bb4:2 A4:4 G4:4 | F4:8 R:4` },
    SLO: { nimi: 'Zdravljica', tempo: 116, iskut: 16, savel: 'Bb', laulu: `
      F4:4 | Bb4:3 Bb4:1 A4:2 A4:2 G4:4 A4:2 A4:2 | F4:3 F4:1 G4:2 G4:2 D4:4 Eb4:4 | F4:12 F4:4 | Bb4:6 Bb4:2 C5:4 D5:4 |
      D5:4 C5:4 Bb4:4 A4:4 | A4:2 G4:2 F#4:2 G4:2 C5:4 Bb4:2 G4:2 | F4:12 R:4 | F4:4 G4:4 Eb4:8 | D4:4 F4:4 Bb4:6 Bb4:2 |
      A4:6 A4:2 G4:4 G4:4 | F4:4 E4:4 F4:8 | F4:4 G4:4 Eb4:8 | D4:4 F4:4 Bb4:6 Bb4:2 | Bb4:4 Bb4:4 Bb4:4 Bb4:4 |
      Bb4:8 A4:4 G4:4 | F4:2 Eb5:2 D5:2 C5:2 F5:4 A4:4 | Bb4:12 R:4` },
    SUI: { nimi: 'Schweizerpsalm', tempo: 92, iskut: 12, savel: 'Eb', laulu: `
      Bb4:3 Bb4:1 Bb4:4 Eb5:4 | Eb5:3 D5:1 D5:4 R:4 | Bb4:3 Bb4:1 Bb4:4 F5:4 | F5:3 Eb5:1 Eb5:4 R:4 | G5:6 G5:2 F5:2 F5:2 |
      F5:6 Eb5:2 D5:4 | C5:8 A4:4 | Bb4:8 R:4 | D5:3 D5:1 D5:4 D5:4 | Eb5:6 D5:2 C5:2 Bb4:2 | Bb4:12 | Bb4:8 R:4 |
      D5:3 D5:1 D5:4 D5:4 | Eb5:6 F5:2 G5:4 | F5:8 Eb5:4 | D5:8 R:4 | Bb4:3 Bb4:1 Bb4:4 Eb5:4 | Db5:3 C5:1 C5:4 R:4 |
      C5:3 C5:1 C5:4 F5:4 | Eb5:3 D5:1 D5:4 R:4 | G5:6 G5:2 Ab5:2 F5:2 | Eb5:8 D5:4 | Eb5:8 R:4 |
      G5:6 G5:2 Ab5:2 F5:2 | Eb5:8 Eb5:4 | Eb5:4 D5:2 C5:2 D5:4 | Eb5:8 R:4` },
    NOR: { nimi: 'Ja, vi elsker', tempo: 112, iskut: 16, savel: 'E', laulu: `
      B4:6 A4:2 G#4:4 F#4:4 | E4:4 F#4:4 G#4:4 A4:4 | B4:6 C#5:2 B4:4 A4:4 | G#4:8 R:8 | C#5:6 B4:2 A4:4 G#4:4 | F#4:4 G#4:4 A4:4 B4:4 |
      B4:6 C#5:2 C#5:4 D#5:4 | E5:8 R:8 | E5:6 E5:2 D#5:3 D#5:1 C#5:3 C#5:1 | B4:8 G#4:8 | C#5:6 C#5:2 B4:4 B4:4 | A4:8 R:4 B4:3 B4:1 |
      B4:4 C#5:4 C#5:4 D#5:4 | D#5:8 E5:8 | E5:6 E5:2 D#5:4 E5:4 | F#5:8 R:4 F#5:3 F#5:1 | F#5:4 G#5:4 A5:4 G#5:4 | F#5:8 E5:4 D#5:3 C#5:1 |
      B4:7 C#5:1 C#5:4 D#5:4 | E5:8 R:8` },
    CZE: { nimi: 'Kde domov můj', tempo: 88, iskut: 16, savel: 'E', laulu: `
      R:4 B4:8 C#5:2 B4:2 | F#4:4 A4:8 G#4:2 F#4:2 | E4:8 R:4 E4:2 E4:2 | E4:3 A4:1 A4:8 B4:2 C#5:2 | B4:2 G#4:2 E4:4 R:4 E4:2 E4:2 |
      E4:2 A4:2 A4:2 C#5:2 E5:4 D#5:2 C#5:2 | C#5:4 B4:4 R:4 B4:2 B4:2 | B4:10 C#5:2 B4:2 A4:2 | G#4:8 R:4 B4:2 B4:2 | D#5:10 C#5:2 B4:2 A4:2 |
      G#4:8 R:4 G#4:2 G#4:2 | G#4:6 G#4:2 G#4:4 A#4:2 C5:2 | C5:2 C#5:2 C#5:4 R:4 C#5:2 C#5:2 | C#5:2 B4:2 B4:8 A4:2 B4:2 |
      G#4:4 E5:8 D#5:2 C#5:2 | C#5:4 B4:8 F#4:2 G#4:2 | E4:8 R:8` },
    RUS: { nimi: 'Venäjän hymni', tempo: 84, iskut: 16, savel: 'C', laulu: `
      G4:2 | C5:4 G4:3 A4:1 B4:4 E4:2 E4:2 | A4:4 G4:3 F4:1 G4:4 C4:2 C4:2 | D4:4 D4:3 E4:1 F4:4 F4:3 G4:1 | A4:4 B4:2 C5:2 D5:6 G4:2 |
      E5:4 D5:3 C5:1 D5:4 B4:2 G4:2 | C5:4 B4:3 A4:1 B4:4 E4:2 E4:2 | A4:4 G4:3 F4:1 G4:4 C4:3 C4:1 | C5:4 B4:3 A4:1 G4:8 |
      E5:8 D5:2 C5:2 B4:2 C5:2 | D5:6 G4:2 G4:8 | C5:8 B4:2 A4:2 G4:2 A4:2 | B4:6 E4:2 E4:8 | C5:4 A4:3 B4:1 C5:4 A4:3 B4:1 |
      C5:4 A4:2 C5:2 F5:8 | F5:8 E5:2 D5:2 C5:2 D5:2 | E5:6 C5:2 C5:8 | D5:8 C5:2 B4:2 A4:2 B4:2 | C5:6 A4:2 A4:8 |
      C5:4 B4:3 A4:1 G4:4 C4:3 C4:1 | G4:8 A4:4 B4:4 | C5:12 R:4` },
    USA: { nimi: 'The Star-Spangled Banner', tempo: 104, iskut: 12, savel: 'C', laulu: `
      G4:3 E4:1 | C4:4 E4:4 G4:4 | C5:8 E5:3 D5:1 | C5:4 E4:4 F#4:4 | G4:8 G4:2 G4:2 | E5:6 D5:2 C5:4 | B4:8 A4:3 B4:1 | C5:4 C5:4 G4:4 |
      E4:4 C4:4 G4:3 E4:1 | C4:4 E4:4 G4:4 | C5:8 E5:3 D5:1 | C5:4 E4:4 F#4:4 | G4:8 G4:2 G4:2 | E5:6 D5:2 C5:4 | B4:8 A4:3 B4:1 | C5:4 C5:4 G4:4 |
      E4:4 C4:4 E5:2 E5:2 | E5:4 F5:4 G5:4 | G5:8 F5:2 E5:2 | D5:4 E5:4 F5:4 | F5:8 F5:4 | E5:6 D5:2 C5:4 | B4:8 A4:3 B4:1 | C5:4 E4:4 F#4:4 |
      G4:8 G4:4 | C5:4 C5:4 C5:2 B4:2 | A4:4 A4:4 A4:4 | D5:4 F5:2 E5:2 D5:2 C5:2 | C5:4 B4:4 G4:2 G4:2 | C5:6 D5:2 E5:2 F5:2 | G5:8 C5:2 D5:2 |
      E5:6 F5:2 D5:4 | C5:12` }
  },

  // ---------- 5. TEHOSTEET ----------
  // Tehoste on lista kerroksia, jotka soivat yhtä aikaa tai peräkkäin:
  // aalto: nelio12 | nelio25 | nelio50 | kolmio | kohina, f: [alku, loppu] taajuus hertseinä (kohinalla suotimen taajuus),
  // kesto ja viive sekunteina, voima 0–1, isku = syttymisaika, laatu = kohinan suotimen terävyys
  tehosteet: {
    nappi: [{ aalto: 'nelio25', f: [660, 880], kesto: .05, voima: .16 }],
    taso: [{ aalto: 'nelio25', f: [392], kesto: .06, voima: .2 }, { aalto: 'nelio25', f: [523], viive: .06, kesto: .06, voima: .2 }, { aalto: 'nelio25', f: [659], viive: .12, kesto: .06, voima: .2 }, { aalto: 'nelio25', f: [784], viive: .18, kesto: .06, voima: .2 }, { aalto: 'nelio50', f: [1047], viive: .24, kesto: .3, voima: .18 }],
    haaste: [{ aalto: 'nelio50', f: [523], kesto: .1, voima: .2 }, { aalto: 'nelio50', f: [523], viive: .12, kesto: .06, voima: .2 }, { aalto: 'nelio50', f: [784], viive: .2, kesto: .12, voima: .2 }, { aalto: 'nelio25', f: [1047], viive: .34, kesto: .4, voima: .2 }, { aalto: 'kolmio', f: [262], viive: .34, kesto: .4, voima: .3 }],
    kortti: [{ aalto: 'nelio25', f: [523], kesto: .07, voima: .2 }, { aalto: 'nelio25', f: [784], viive: .07, kesto: .07, voima: .2 }, { aalto: 'nelio25', f: [1047], viive: .14, kesto: .16, voima: .2 }],
    raha: [{ aalto: 'nelio50', f: [988], kesto: .07, voima: .2 }, { aalto: 'nelio50', f: [1319], viive: .07, kesto: .28, voima: .2 }],
    esine: [{ aalto: 'nelio12', f: [440, 1320], kesto: .25, voima: .22 }, { aalto: 'kolmio', f: [220, 660], kesto: .25, voima: .3 }],
    // lähtö
    valo_punainen: [{ aalto: 'nelio50', f: [196], kesto: .14, voima: .22 }, { aalto: 'nelio50', f: [147], viive: .16, kesto: .28, voima: .22 }],
    valo_vihrea: [{ aalto: 'nelio50', f: [784], kesto: .1, voima: .26 }, { aalto: 'nelio50', f: [1175], viive: .11, kesto: .32, voima: .26 }],
    ei_lupaa: [{ aalto: 'nelio50', f: [130], kesto: .2, voima: .24 }],
    lippu: [{ aalto: 'kohina', f: [500, 2400], kesto: .16, voima: .3, isku: .06, laatu: 1.5 }, { aalto: 'kohina', f: [2200, 500], viive: .2, kesto: .18, voima: .3, isku: .05, laatu: 1.5 }],
    aika: [{ aalto: 'nelio50', f: [1047], kesto: .06, voima: .2 }],
    lahto: [{ aalto: 'kolmio', f: [150, 60], kesto: .12, voima: .7 }, { aalto: 'kohina', f: [900, 3000], kesto: .35, voima: .4, isku: .03, laatu: .8 }],
    // hyppy
    ponnistus: [{ aalto: 'kohina', f: [700, 5200], kesto: .3, voima: .6, laatu: .9 }, { aalto: 'nelio25', f: [170, 620], kesto: .2, voima: .3 }, { aalto: 'kolmio', f: [110, 50], kesto: .14, voima: .8 }],
    taydellinen: [{ aalto: 'nelio25', f: [659], viive: .05, kesto: .07, voima: .22 }, { aalto: 'nelio25', f: [880], viive: .12, kesto: .07, voima: .22 }, { aalto: 'nelio25', f: [1319], viive: .19, kesto: .26, voima: .22 }],
    huono: [{ aalto: 'nelio50', f: [330, 160], viive: .05, kesto: .3, voima: .2 }],
    nojaus: [{ aalto: 'kohina', f: [1400, 800], kesto: .07, voima: .16, laatu: 1 }],
    alastulo: [{ aalto: 'kolmio', f: [140, 42], kesto: .2, voima: 1 }, { aalto: 'kohina', f: [2600, 500], kesto: .4, voima: .7, laatu: .6 }],
    telemark: [{ aalto: 'nelio25', f: [784], viive: .12, kesto: .08, voima: .2 }, { aalto: 'nelio25', f: [1047], viive: .2, kesto: .08, voima: .2 }, { aalto: 'nelio25', f: [1568], viive: .28, kesto: .24, voima: .2 }],
    kaatuminen: [{ aalto: 'kolmio', f: [160, 35], kesto: .3, voima: 1 }, { aalto: 'kohina', f: [1800, 250], kesto: .9, voima: .8, laatu: .5 }, { aalto: 'nelio50', f: [520, 90], viive: .05, kesto: .7, voima: .22 }, { aalto: 'kolmio', f: [120, 35], viive: .4, kesto: .2, voima: .8 }, { aalto: 'kolmio', f: [100, 30], viive: .7, kesto: .2, voima: .6 }],
    // yleisö: huojuva kohina ja muutama lehmänkello
    hurraa: [{ aalto: 'kohina', f: [700, 1150], kesto: 2.8, voima: 1, isku: .35, laatu: .8, huojunta: 9 }, { aalto: 'kohina', f: [1500, 2100], kesto: 2.4, voima: .5, isku: .5, laatu: 1.4, huojunta: 13 },
      { aalto: 'nelio50', f: [587], viive: .3, kesto: .06, voima: .05 }, { aalto: 'nelio50', f: [587], viive: .5, kesto: .06, voima: .05 }, { aalto: 'nelio50', f: [554], viive: .62, kesto: .06, voima: .05 }, { aalto: 'nelio50', f: [587], viive: .9, kesto: .06, voima: .05 }, { aalto: 'nelio50', f: [554], viive: 1.1, kesto: .06, voima: .05 }, { aalto: 'nelio50', f: [587], viive: 1.3, kesto: .06, voima: .05 }],
    voihkaisu: [{ aalto: 'kohina', f: [900, 380], kesto: 1.3, voima: .8, isku: .15, laatu: 1.2, huojunta: 7 }],
    raketti: [{ aalto: 'kohina', f: [600, 2600], kesto: .5, voima: .12, isku: .3, laatu: 3 }, { aalto: 'kolmio', f: [120, 40], viive: .6, kesto: .25, voima: .6 }, { aalto: 'kohina', f: [2400, 500], viive: .6, kesto: .9, voima: .35, laatu: .6 }],
    // tuomarit, tähdet ja tulokset
    tuomari: [{ aalto: 'nelio12', f: [523], kesto: .07, voima: .24 }, { aalto: 'kohina', f: [3000], kesto: .04, voima: .25, laatu: 1 }],
    tahti: [{ aalto: 'nelio25', f: [1047], kesto: .05, voima: .2 }, { aalto: 'nelio25', f: [1568], viive: .05, kesto: .12, voima: .2 }],
    tahtisumma: [{ aalto: 'nelio25', f: [784], kesto: .09, voima: .24 }, { aalto: 'nelio25', f: [988], viive: .09, kesto: .09, voima: .24 }, { aalto: 'nelio25', f: [1175], viive: .18, kesto: .09, voima: .24 }, { aalto: 'nelio25', f: [1568], viive: .27, kesto: .4, voima: .24 }, { aalto: 'kolmio', f: [392], viive: .27, kesto: .4, voima: .4 }],
    voitto: [{ aalto: 'nelio25', f: [523], kesto: .12, voima: .24 }, { aalto: 'nelio25', f: [523], viive: .14, kesto: .06, voima: .24 }, { aalto: 'nelio25', f: [523], viive: .21, kesto: .06, voima: .24 }, { aalto: 'nelio25', f: [698], viive: .28, kesto: .2, voima: .24 }, { aalto: 'nelio25', f: [880], viive: .5, kesto: .2, voima: .24 }, { aalto: 'nelio25', f: [1047], viive: .72, kesto: .7, voima: .24 }, { aalto: 'kolmio', f: [175], viive: .28, kesto: .4, voima: .6 }, { aalto: 'kolmio', f: [262], viive: .72, kesto: .7, voima: .6 }],
    tavoite: [{ aalto: 'nelio25', f: [587], kesto: .1, voima: .22 }, { aalto: 'nelio25', f: [740], viive: .11, kesto: .1, voima: .22 }, { aalto: 'nelio25', f: [880], viive: .22, kesto: .35, voima: .22 }],
    sydan_pois: [{ aalto: 'nelio50', f: [392], kesto: .16, voima: .22 }, { aalto: 'nelio50', f: [370], viive: .18, kesto: .16, voima: .22 }, { aalto: 'nelio50', f: [349], viive: .36, kesto: .16, voima: .22 }, { aalto: 'nelio50', f: [330, 250], viive: .54, kesto: .6, voima: .22 }]
  },

  // Jatkuvat äänet: suodatettu kohina, jonka korkeus ja voima seuraavat vauhtia (f ja voima: [hitaana, lujaa])
  jatkuvat: {
    liuku: { f: [320, 2300], voima: [.1, .62], laatu: .9, humina: [45, 95] }, // sukset ladulla
    tuuli: { f: [420, 1250], voima: [.05, .4], laatu: 1.6 },                  // ilmalento
    yleiso: { f: [520, 760], voima: [0, .16], laatu: .7 }                     // katsomon puheensorina
  }
};
