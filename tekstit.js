// Mäkimatka – pelin repliikit. Tätä tiedostoa voi muokata vapaasti tekstieditorilla.
//
// - Jokainen rivi on yksi repliikki lainausmerkeissä, ja rivin lopussa on pilkku.
// - Peli arpoo repliikin sopivasta ryhmästä. Uusia rivejä voi lisätä mihin ryhmään tahansa.
// - Merkinnät tekstin sisällä: {paikka} = kisapaikka, {nimi} = pelaajan hahmon nimi,
//   {rivaali} = rivaalin nimi, {tilanne} = keskinäiset (esim. 3–1).
// - Jos tiedosto puuttuu tai siinä on virhe, peli käyttää muutamaa sisäänrakennettua repliikkiä.

window.TEKSTIT = {
  rivaali: {
    // Suomen cup: kotimaan kisat, rivaali on vielä tuntematon nuori
    suomi: [
      'Tänään näytän, kuka on Suomen paras.',
      'Sinun ponnistuksesi on kuin märkä rätti.',
      'Minä en jännitä. Sinä jännität.',
      'Hyppäsin tämän mäen ennätyksen harjoituksissa. Kahdesti.',
      '{paikka} on minun kotimäkeni. Tai ainakin tuntuu siltä.',
      'Mummo neuloi minulle uudet villasukat. Ne ovat aerodynaamiset.',
      'Kunnanjohtaja tuntee minut jo nimeltä.',
      'Sinä hyppäät. Minä lennän.',
      'Valmentajani sanoi, että minusta tulee vielä legenda.',
      'Toivottavasti makkarakioski on auki, kun jäät karsintaan.',
    ],
    // Kontinental cup: ensimmäiset ulkomaanmatkat
    kontinental: [
      'Ulkomailla ei ole sinun kotiyleisöäsi. Minulla on oma fanikerho. Äiti.',
      'Opettelin tervehtimään kuudella kielellä. Voittajan puheeseen.',
      'Täällä tuulee eri tavalla. Minä tiedän miten.',
      'Puvustani löytyy lisää vauhtia. Sinun puvustasi taskuja.',
      'Bussimatka oli pitkä. Sinulle tämä kisa tulee tuntumaan vielä pidemmältä.',
      'Kontinental cup on vain välietappi. Sinulle päätepysäkki.',
      'Söin aamupalaksi kolme pullaa. Energiaa riittää.',
    ],
    // maailmancup: isot mäet ja kova taso
    maailmancup: [
      'Tervetuloa maailmancupiin. Täällä ei armoa anneta.',
      'Toivottavasti tuuli on sinulle reilu. Minulle se on aina.',
      'Televisio kuvaa tänään vain parhaita. Eli minua.',
      'Allekirjoitin juuri sponsorisopimuksen makkaratehtaan kanssa.',
      'Funaki kysyi minulta vinkkejä. Minä kieltäydyin.',
      'Isot mäet sopivat isoille hyppääjille.',
      '{paikka}? Olen hypännyt täällä unissani sata kertaa.',
      'Katsotaan, kumpi on edellä tuloslistalla.',
    ],
    // MM-kisat, Mäkiviikko ja olympialaiset
    arvokisa: [
      'Mitalit jaetaan tänään. Varaa paikka katsomosta.',
      'Tähän kisaan olen valmistautunut koko ikäni. Sinä viime viikon.',
      'Kansallislaulu soi tänään. Minun kunniakseni.',
      'Paineet? Ne ovat sinulle. Minulle tämä on tavallinen tiistai.',
      'Harjoittelin tätä hetkeä peilin edessä. Myös palkintopallilla.',
    ],
    // rivaali on keskinäisissä edellä ({tilanne})
    johtaa: [
      'Keskinäiset {tilanne}. Numerot eivät valehtele.',
      'Joko alkaa tuntua siltä, että olet aina toinen?',
      'Pidän kirjaa voitoistani. Tarvitsen jo toisen vihon.',
      'Muistatko viime kisan? Minä muistan.',
    ],
    // pelaaja on keskinäisissä edellä
    perassa: [
      'Keskinäiset {tilanne}, mutta tänään se muuttuu.',
      'Viime kerta oli tuuria. Tänään ei ole.',
      'Olen treenannut joka päivä sinun takiasi. Kiitos motivaatiosta.',
      'Nautit nyt, kun vielä ehdit.',
      'Valmentaja kielsi puhumasta sinusta. Siksi en puhu. Paljon.',
    ],
  },

  lehdisto: {
    // toimittajat ja lehdet: peli arpoo yhden
    toimittajat: [
      'Mäkiuutisten toimittaja',
      'Mäkisanomien urheilutoimittaja',
      'Lumilehden reportteri',
      'Radio Hyppyrin selostaja',
      'Paikallislehden kesätoimittaja',
    ],
    // kysymys ennen kisaa
    kysymykset: [
      'Mikä on tavoitteesi tämän päivän kisassa?',
      'Miltä kunto tuntuu ennen kisaa?',
      'Kuinka pitkälle aiot tänään lentää?',
      'Rivaalisi {rivaali} lupasi voittaa sinut. Mitä vastaat?',
      'Lukijat haluavat tietää: onko voitto tänään mahdollinen?',
    ],
  },
};
