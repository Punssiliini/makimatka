# Mäkimatka – projektin muisti Claude Codelle

Lue tämä ensin. Tämä tiedosto kertoo, mikä peli on, miten koodi on rakennettu, missä vaiheessa ollaan ja mitä tehdään seuraavaksi.

## Mikä peli on

Kännykällä (iPhone, Safari) pelattava **roguelike-mäkihyppypeli** Deluxe Ski Jump 2:n hengessä, pikselitaidetyylillä (Sword of Convallaria -tyyppinen valaistus ja syvyys). Kieli: **suomi** (kaikki käyttöliittymätekstit). Kehitetty alun perin Claude.ai-keskustelussa; peli on siellä julkaistu artifactina. Tämä kansio on nyt pelin "virallinen" lähde.

- **Uramoodi:** yksi kausi = yksi roguelike-kierros, jossa noustaan sarjasta toiseen: Suomen cup (3 kisaa, vain tuntemattomampia suomalaisia) → Kontinental cup (3) → maailmancup (2, joista 1 valinnainen) → Mäkiviikko (4) → maailmancup 1 → vuoden arvokisa → maailmancup 1 (valinnainen) → (olympialaiset) → maailmancupin finaali lentomäessä. Parittomina kausina hiihdon MM-kisat, parillisina lentomäen MM-kisat, ja joka neljäs kausi lisäksi olympialaiset. Kisapaikat arvotaan joka kaudelle. Kisassa karsinta (top 30) → 1. kierros (top 20) → 2. kierros. Kilpailijoilla on humoristiset nimet (esim. Takanoku Funaki, Veikko Telemarkki), kisapaikat ovat satiiriversioita (Hollola = Lahti, Karmis-Parttenkinker jne.).
- **Roguelike:** 3 sydäntä. Jokaisella kisalla on **tähtitavoite** (★). Tähdet = (hypyn FIS-pisteet + bonukset) × kerroin, vain kierroksilta (ei karsinnasta), ja lisäksi sijoituksesta osuus tavoitteesta: voitto 30 %, 2. 20 %, 3. 15 %, 4.–6. 10 % (`placeStars`). Jos kisan tähtisumma jää alle tavoitteen → −1 sydän. Kisojen välissä valitaan 1/3 korteista (tavallinen/harvinainen/haaste/sattuma; fysiikkakortit ja tähtikortit).
- **Reitti ja raha (porras 2):** kisojen välissä valitaan reitti 2–3 pysähdyspaikasta: lisäkisa, varustekauppa, harjoitusleiri, tapahtuma tai lepo. Palkintorahat ovat markkoja (mk). Repussa on 3 paikkaa kertakäyttöesineille, jotka pelaaja ottaa itse käyttöön kisan esittelyssä tai kierrosten välissä.
- **Meta:** Maine (valuutta kauden lopussa) (myös 1 maine / 20 säästettyä markkaa) → Valmennuskeskus: varusteet (sukset, puku, monot), harjoitukset ja korttien avaaminen. Tallennus localStorageen avaimella `makimatka-meta`.
- **Harjoittelu:** vapaa mäen ja olosuhteiden valinta, mäkikohtaiset ennätykset.
- **Visuaalit:** kartta kisojen välillä (pikselikartta, liikkuva merkki), tuomarianimaatio hypyn jälkeen (laput nousevat, tähtirivit ponnahtavat), palkintojenjako (palli, liput, konfetti) arvokisoissa ja kiertueiden kokonaiskilpailuissa.

## Ohjaus (tärkeä, pitkään hiottu – älä muuta ilman pyyntöä)

1. Odota vihreää valoa, napauta → lähtö (hyppääjä istuu lähtöpuomilla, ponnistaa liikkeelle). Punaisella napautus ei tee mitään (summeri). Ks. Lähtövalot.
2. Napauta juuri ennen nokkaa → ponnistus (ajoitus → `J.q` 0..1). Hyppääjä irtoaa radalta heti (~0,1 s napautuksesta, `J.jumpS`), ei vasta nokalta. Huono `q` vie kantovoimaa koko lennolta (`penOf`). Yli 8 m liian aikaisin → `J.doomed`: kaatuu kummulle tai jo vauhtimäkeen ja kierii reunan yli. Alle 0,13 s nokan jälkeen napautus on vielä heikko ponnistus (`lateTakeoff`). (Pyydetty 2026-12-13.)
3. Lennossa: **oikea alakulman pyöreä nappi = nojaa eteen, vasen = taakse**. Naputtelu (impulssi `J.pv ±1.45`, vaimenee exp(−8·dt); horjunnan vastainen napautus vaimentaa myös ajelehtimista `J.n *= 0,5`). Hyppääjän piirtokulma = lentorata + 0,58 rad + p·0,32 (säädetty 2026-12-12, jotta ihanneasento ei näytä nokalleen kallistuneelta). Asento luetaan hyppääjästä ja värillisestä lentojäljestä (vihreä/keltainen/punainen). Ei mittaria.
4. **Molemmat napit yhtä aikaa** (toinen sormi vielä painettuna, alle 150 ms) → alastulo. Ajoissa = telemark, myöhään (alle 0,18 s ennen maata) tai yli TM-rajan (1,2 × K) = tasajalka.
5. Huono asento ei kaada ilmassa, vaan lyhentää hyppyä (kantovoima 1−0,4p², vastus 1+0,7p²).

## Tiedostot

- `aanet/` – äänet omana lisänään: `aanet.js` (kaikki musiikki, kansallislaulut ja tehosteet datana; **vain tätä muutetaan**, omat äänitiedostot kohtaan `tiedostot`), `soitin.js` (Web Audio -soitin), `index.html` (kuuntelusivu), `LUEMINUT.md` (ohje käyttäjälle). Peli toimii äänettömänä, jos kansio puuttuu.
- `index.html` – **koko peli yhdessä tiedostossa** (~2 400 riviä, HTML + CSS + JS). Ei riippuvuuksia, ei build-vaihetta. Avaa selaimessa sellaisenaan. Fontti Pixelify Sans Google Fontsista.
- `tools/bot_kausi.py` – Playwright-botti, joka pelaa kokonaisia kausia ja tulostaa tulokset sarjoittain. Hypyt hoitaa pelin oma autopilotti (`__auto(ponnistus, hajonta)`), ja aika kulkee nopeutettuna (`__fast(k)`; tuomarianimaatio ohitetaan). Usea kausi yhtä aikaa omissa selainkonteksteissaan: `python tools/bot_kausi.py --rinn 4 --kaudet 8 --hajonta 1.5` (neljä kautta noin 2 min). `--nopeus 1 --nakyva --kuvat` = oikea aika, näkyvä ikkuna ja kuvakaappaukset. Vaatii `pip install playwright`.
- `tools/palvelin.py` – paikallinen palvelin (portti 8000, kaikki osoitteet) ilman välimuistia, jotta puhelin saa aina uusimmat tiedostot. `.claude/launch.json` käyttää sitä.
- `index.html?debug` avaa debug-koukut: `__goto(i)` (hyppää kisaan i), `__p()` (asento), `__perk(id)` (lisää kortti), `__state()`.

## Koodin rakenne (`index.html` <script>, ylhäältä alas)

1. **Fysiikka:** `buildHill(K,HS)` (mäen profiili + vauhtimäki), `calibrate(h)` (bisektio: täydellinen hyppy ilman bonuksia = 0,90·HS), `stepFlight(h, st, p, mods, dt)`, `takeoff`, `simulate`. v0 = (21,5 + 0,04·K)·1,05. Nostovoima/vastus KL=0,005, KD=0,006.
2. **Sisältö:** `EVENTS`, `COMPS` (kisat: city, hill, c=maa, K, HS, sky, ev, en, mx/my karttakoordinaatit, ramp-tyyli), `RIVALS` (nimi, maa, taito), `WCP`, `MODS` (olosuhteet), `PERKS` (kortit: `f` = fysiikkavaikutus, `sc` = tähtivaikutus, `r` = 1 tavallinen, 2 harvinainen, 3 haaste, 4 sattuma, `max`, `lock` = Maine-hinta), `SHOP` (Valmennuskeskus, `cat:'gear'` = varusteet).
3. **Tila:** `meta` (pysyvä), `run` (kausi: stats, hearts, perks, wc-pisteet, tour, medals, bonus), `comp` (kisa: round, res, target, stars, out), `hill`, `J` (hyppääjä).
4. **AI ja kisat:** `aiJump(r)` (taito + kauden kunto `run.i*0,0045` + arvokisoissa +0,015; heikommat ovat alkukaudesta huonossa kunnossa, `rust`), `newComp`, `prepRound`, `needLine`, `leader`.
5. **Hyppy:** `newJump`, `startInrun`, `tapTakeoff`, `launch`, `updateFlight` (asentodynamiikka: lam 0,05, OU-kohina sig 0,38, vaimennus 0,67), `landInput`, `nudge`, `touchdown`, `land`, `crash`.
6. **Pisteytys:** `judge()` (5 tuomaria, FIS-pisteet), `starCalc(r)` ja `compTarget(i, hill)` = 2·(base+55)·0,84·1,06^i (·1,15 arvokisoissa). AI:n kauden kunto `run.i*0,0045`.
7. **Syöte, HUD, `update(dt)`** (muuttuva dt, tasajakoiset alaaskeleet).
8. **Pikselirenderöijä:** `PAL` (day, dusk, night, dawn, overcast, clear, golden), `SKYC`, `RAMPS` (steel, wood, concrete, modern, ground), `SCENES` (paikkakohtaiset vuoret ja maamerkit), `FEATS` (maamerkkien piirtofunktiot: puijo, lahti, kota, fuji, torii, mine, torch…), `buildLayers()` (taivas/kaukovuoret/lähivuoret valmiiksi), `render()` (maasto pikseleittäin ImageDatana, puut spriteinä, hyppyrirakenne, merkit, katsomo; hyppääjä piirretään suoraan ruudulle subpikselitarkasti, etupuut omalle puskurilleen).
   - Pikselimittakaava `PX` ≈ ruutu / 215. Kamera lukittuu pikseliruudukkoon ja koko puskuri siirretään subpikselisiirrolla → sulava liike. **Älä riko tätä** (aiempi mikronykiminen korjattiin näin).
9. **Hyppääjä:** luustopoosit `POSES` (sit, push, tuck, load, ext, fly, prepT, telDeep, tel, two, glide…), `drawJumperTo`, `crispJumper` (alfa-kynnys + ääriviiva).
10. **Näkymät:** `introComp`, `startRound`, `jumpDone → showJudges → jumpDoneAfter`, `compResults` (tavoitteen tarkistus, kiertueet, mitalit), `showCards`, `endSeason`, Valmennuskeskus, harjoittelu, kartta (`buildMapBase`, `drawMap`, `showMap`), tuomarit (`showJudges`), palkintojenjako (`showCeremony`).

## Tyyli ja periaatteet

- Mobiili ensin (pystyasento, iPhone). Kosketusalueet vähintään 44 px. `env(safe-area-inset-*)`.
- Näkymien rakenne: `.scr` = vierivä sisältö `.wrap` + kiinteä alapalkki `.foot` (`.foot.duo` = kaksi nappia rinnakkain). **Päänappi kuuluu aina `.foot`-palkkiin**, jotta se on painettavissa ilman vieritystä. `show()` palauttaa vierityksen alkuun.
- Pikselitaide: kaikki maailmassa piirretään matalaresoluutioiseen puskuriin, ei antialiasointia maailman kohteissa. UI-paneeleissa pikselireunat ja porrastetut varjot, fontti Pixelify Sans.
- Värit: tummansininen `#0b2342`, punainen `#e63946`, kulta `#ffc53d`.
- Kaikki pelaajalle näkyvä teksti suomeksi.
- Testaa muutokset: avaa `index.html?debug` selaimessa ja aja botti. Tarkista myös 390×844 pystynäkymä.

## Missä mennään

**Porras 2 on valmis (2026-12-13):** haarautuva reitti, palkintorahat, kauppa, reppu, leiri, tapahtumat ja lepo. Käyttäjä on testannut sen iPhonella: "vaikuttaa ihan hyvältä". Sen jälkeen lisättiin äänet, lähtövalot ja valmentaja, loivemmat tähtitavoitteet ja kiihtyvä vauhtimäki (2026-12-14); näitä ei ole vielä testattu puhelimella.

**Porras 1 on valmis:** tähtitavoitteet ja kertoimet, 12 uutta tähtikorttia, korttien painotettu arvonta ja enimmäismäärät, 12×12 pikselikuvakkeet (`PXI`).

## Seuraavat portaat (sovittu käyttäjän kanssa)

Tehdään portaittain ja testataan välissä.

**Porras 2: haarautuva kartta + palkintorahat ja kauppa – tehty.** Rakenne:
- `makePath()` arpoo kauden reitin kerrokset (`run.path[kerros] = [{t:'comp',i}|{t:'shop'|'camp'|'event'|'rest',x,y}]`). Kiinteät kisat ovat yksin kerroksessaan. Lillehamari ja Sakkopane ovat valinnaisia, joten kaudessa on 12–14 kisaa (olympiakaudella 13–15). Kahta valintaa ei saa tulla peräkkäin: valinnan jälkeen on aina kisa (käyttäjän toive 2026-12-14). `run.L` = seuraava kerros, `run.trail` = valitut sarakkeet, `openCols()`/`linked()` = mihin pääsee.
- `run.i` on yhä `COMPS`-indeksi (kisakalenterin paikka), joten tavoite ja AI:n kunto kasvavat kalenterin mukaan, vaikka kisoja jäisi väliin. Hypättyjen kisojen määrä on `run.jumped`. Väliin jätetty kisa simuloidaan (`simSkipped`), ja muut saavat siitä cup-pisteet; `run.cal` = montako kalenterin kisaa on pidetty.
- Näkymät: `showMap` (karttaikkuna 300×176 px, `drawStrip` = koko kauden reittinauha, vaihtoehdot), `enterNode`, `showNode` (kaikki muut pysähdykset samassa `#sNode`-näkymässä), `renderStore`.
- Esineet `ITEMS`: käyttö `useItem` → `run.fx` (voimassa seuraavan hypyn, tyhjenee `jumpDoneAfter`issa), kysytään `fx('id')`-funktiolla. `CAMPS` = leirin vaihtoehdot, `EVTS` = tapahtumat, `run.quests` = seuraavassa kisassa ratkeavat lupaukset. Kortti, jolla on `ev:1`, tulee vain tapahtumasta.
- Kauppa: napautus vain valitsee (`N.sel`, "Valittu"), ja alapalkin punainen `#bBuy` ostaa. Myydä voi vain repussa olevia esineitä (käyttäjän toive).
- Raha: sijoitus 10–80 mk + tähtibonus enintään 30 mk. Kaupan hinnat (`PRICE`, `cost`) nousevat 4 % jokaisesta pidetystä kisasta.

**Porras 3: kokemustasot + haasteet – tehty (2026-12-18), ei vielä testattu puhelimella.**
- Kokemus: `jumpXp(r)` (ehjä hyppy 2, nappiponnistus 8 / hyvä 4, telemark 5, yli K 4 / yli HS 8) ja kisan lopussa `gainXp` (voitto 25, palli 12, top 10 5, tähtitavoite 8). Taso vaatii `xpNeed(l) = 30 + 20·l`. `run.xp`, `run.lvl`, `run.lvUp` (odottavat palkinnot). Tasonnousun palkinto valitaan heti: kierrosten välissä `#bNext` muuttuu tekstiksi "Taso N! Valitse palkinto", kisan jälkeen `afterComp` näyttää sen ennen kortteja. Näkymä `#sLevel` (`showLevel`), palkinnot `LVLS` (pieniä, noin puolet leirin tehosta; `run.lvMult` lisää kertoimeen). Lompakossa näkyy taso ja palkki.
- Haasteet `CHALS` (k = jump, comp, tour, level, season; tarkistus `chal(k, c)`), tehdyt `meta.ch`. Palkinto: maine, lukitun kortin avaus (`r.card`), sekä hahmot `HEROES` ja puvut `SUITS`, joilla on `ch` = avaava haaste. Ilmoitus `toast()` (`#toast`). Kauden laskurit: `run.cnt.tel`, `comp.perf`, `run.hurt`, `run.mvBad`.
- Valmennuskeskuksessa valitaan hahmo (`meta.hero`, vaikuttaa `newRun`issa) ja puku (`meta.suit`, `suitC()` värittää hyppääjän), ja siellä on haastelista.

**Porras 4: panostasot, rivaali ja lehdistö – tehty (2026-12-18), ei vielä testattu puhelimella.**
- Panostasot `STAKES` (0–5, kasautuvat): 1 kovempi AI (`stakeAi`), 2 tavoitteet +12 % (`stakeTgt`), 3 kaksi sydäntä, 4 puuskaisempi tuuli (`windVar` ×1,35), 5 Legenda. Loppuun hypätty kausi avaa seuraavan (`meta.stakeMax`), valinta päävalikossa (`#tStake`, `meta.stake`), kausi tallentaa `run.stake`. Mainetta +25 % tasoa kohden.
- Rivaali `run.rival` (nimi `RIVAL_N`, taito alkaa 0,8 ja kasvaa joka kisa, enemmän kun pelaaja voittaa hänet), mukana kaikissa sarjoissa (`fieldOf`), `rival(n)` löytää hänet. Keskinäiset `run.duel`, rivaalin rivi näkyy aina tuloslistassa (`.riv`), heitot `RIVAL_Q` esittelyssä. Haaste `rivaali`.
- Lehdistö `PRESS` (voitto, palli, rivaali, ei): noin 35 % kisoista ensimmäisen jälkeen (`comp.pressQ`), valinta `comp.press` esittelyssä ennen 1. kierrosta; kerroin tähtiin, seuraukset `compResults`issa.

## Versiohallinta ja testaus

- Git otettu käyttöön 2026-12-12 (haara `main`). Tee commit jokaisen toimivan välivaiheen jälkeen, suomeksi kirjoitetuin viestein.
- `.claude/launch.json`: paikallinen palvelin `tools/palvelin.py` portissa 8000 (kaikki osoitteet, jotta iPhone samassa Wi-Fi-verkossa pääsee siihen; ei välimuistia).
- Botti: Playwright asennettu käyttäjäkohtaisesti (`python -m pip install --user playwright`). Windowsin sovellusten hallinta voi estää Playwrightin oman Chromiumin; käytä silloin Edgeä (`channel='msedge'`), botti vaihtaa siihen itse. Aja botti scratch-kansiossa, koska se tallentaa kuvakaappaukset nykyiseen kansioon.

## Kausikalenteri ja kierros 2026-12-18

- `seasonPlan(y)` arpoo kauden (siemen `y` ja `meta.salt`) altaista `POOL` (s, k, w, fly, mm, ol) ja `MV`. Plan tallennetaan `run.plan`iin, ja `fromPlan` rakentaa siitä `COMPS`in (myös `loadRun`issa). `season(y)` ja `goalOf(y)` käyttävät samaa. Valinnaiset kisat `opt`. Viimeinen on aina maailmancupin finaali (`ev: 'fin'`) lentomäessä.
- `makePath()` on yleinen: pysähdys kahden kisan välein, valinnainen kisa on oma valintakerroksensa, ei kahta valintaa peräkkäin, kauppa vähintään joka toisessa pysähdyksessä, lepo lopussa.
- Uudet mäet: Rovaniemmi, Örnsköldsviikki, Otepäätä (EST), Villinki, Titityy-Neustadt, Kilinkenthal, Paha Mitterndorf (lentomäki), Viisla, Sankt Moritsi, Hakupaa. Uusi mäki tarvitsee `HILLS`-rivin, `SCENES`-rivin ja tarvittaessa lipun (`FLAGS` + `flagPx`).
- Palkintojenjako tyyppiä `local` (Suomen ja Kontinental cup): ei lippuja eikä kansallislaulua, kunnanjohtaja (`drawMayor`) jakaa mitalit.
- Kauppa: `N.sel` on lista, useamman voi valita, jos rahat ja reppu riittävät, ja `#bBuy` ostaa kaikki kerralla (uusi valikoima viimeisenä).
- **Vaikeus kovenee kauden mittaan:** `aiJump`in `form` = `run.i·0,0045` + sarja (k 0,007, w 0,018) + `0,0035·max(0, i−6)` + arvokisa 0,015 + panos. Ennen tätä pelaaja (kortit, tasot) karkasi loppukaudella, ja botin maailmancupin mediaanisija oli 1. Nyt botilla (hajonta 1,5) sija on alussa 1–2, Mäkiviikossa 4–7 ja maailmancupin kokonaissija tavallisesti 3.–7. Herkkä: maailmancupin luvun muuttaminen 0,004:llä vie sijan 1:stä 10:een. Botti tulostaa myös `pisteet / 5. sija` -suhteen.

## Avoimia huomioita

- Käyttäjän mukaan peli helpottui loppua kohti (2026-12-18); korjattu yllä. Hienosäätö jatkuu puhelintestien perusteella.

- Tasapaino: botti näkee asennon tarkasti (`__p()`), joten se ohjaa ihmistä paremmin eikä kuvaa ihmisen vaikeutta. Käytä bottia virheiden etsimiseen ja suuntaa-antavasti.
- Lumisade piirretään kameraan sidottuna kerroksena (`drawSnowfall`), ei partikkeleina. Hypyn jälkeen hyppääjä liukuu katsomon eteen (`glideV`), yleisön määrä `crowdLevel()` 0–4 kisan arvon mukaan.
- **Grafiikkauudistus (2026-12-13):** tornit (rakennetyypeittäin `RAMPS`), katsomo (`fan` = yksi katsoja, `drawCrowd`), puut (`pineInto`, `birchInto`), vuoret ja metsärinteet (`mountains`), lumikinokset (`DRIFT`). Puut piirretään aina hyppääjän taakse, eikä katsomon eteen tule isoja kuusia.
- **Suorituskyky:** torni ja katsomo piirretään `stillLayer`illa kerran ja kopioidaan joka ruudulla (`blitLayer`); hurraavassa katsomossa on 4 esipiirrettyä ruutua. Älä piirrä näitä pikseleittäin joka ruudulla: betonitorni vei niin 7× nykyisen ajan.
- **Kamera:** zoomaus on vakio koko hypyn ajan ja kamera lukittu hyppääjään; vain katseen siirtymä pehmennetään (`cam.lx/ly`). Älä palauta zoomausta, hidastusta tai tärähdystä ponnistukseen: ne nykivät iPhonella.
- **Maasto:** lumi piirretään 128 px laattoina (`drawTerrain`, `TILE`) puiden ja tornin PÄÄLLE, joten rakenteiden jalat ulotetaan lumen alle. Maan korkeus haetaan aina `ground(x)`/`TOP(sx)`-funktiolla, ei ruudun reunaan rajattuna (muuten puut liukuvat paikoilleen reunalla).
- **Tauko ja tallennus:** `#bMenu` (kisanäkymissä ja hypyssä) avaa tauon. Kausi tallentuu avaimella `makimatka-run` (`saveRun('map'|'round'|'results'|'cards')`, `resumeRun`); kesken jäänyt hyppy hypätään uudelleen. Kausi tallentuu vasta ensimmäisen hypyn jälkeen, ja päättynyt mutta kuittaamaton kausi (`runOver`) näkyy valikossa nappina "Kauden tulokset". Valmennuskeskuksen lopussa on "Poista kehitys…" (`#wipe`): varmistusikkuna ja 3 s:n odotus, sitten `meta` ja kesken oleva kausi nollataan. Uudet `run`/`comp`-kentät pitää olla JSON-kelpoisia.
- Reitin debug-koukut: `__map(kerros)`, `__node('shop'|'camp'|'event'|'rest', tapahtuman id)`, `__finish(metrit, 'tel'|'two'|'crash')` (ohittaa hypyn, kun hyppynäkymä on auki).
- **Vauhtimäki** (2026-12-14): nopeus `vT·(0,46 + 0,54·u^1,5)` (u = kuljettu osuus) ja alussa 0,6 s:n kiihdytys. Vauhti kasvaa selvästi nokalle asti, ja vauhtiviivat ja lumipöly kasvavat sen mukana. Lasku **näytetään** 1,4-kertaisella nopeudella (`RUSH`, `tempo()` kertoo simulaation ajan; palautuu yhteen 0,7 s:ssa nokan jälkeen), joten Hollola kestää noin 3,7 s. Kun käyttäjä pyytää lisää vauhtia mäkeen, muuta `RUSH`ia, älä `v0`:aa: hypyn pituus ei saa muuttua. Ponnistusikkunat on kerrottu `RUSH`illa, jotta ajoitus pysyy millisekunneissa samana. Nopeus nokalla on yhä `vT`, joten pituudet ja ajoitus pysyivät samoina. Nopeusmittari poistettiin pyynnöstä.
- **Pituuden rajat** (2026-12-14): käyttäjän mielestä hypyt olivat liian pitkiä heti kauden alussa. Syy oli pysyvien varusteiden ja korttien kasautuminen. Nyt vauhti-, kanto- ja ponnistusbonukset menevät `gain(x, katto)`-funktion läpi (väheneviä hyötyjä, lentomäessä puolet) ja varusteiden tehot on noin puolitettu. Nykyiset luvut kohdassa Vaikeus. Käytä aina `speedMul()`, `liftMul()` ja `powerMul()`, älä `run.speed`iä suoraan.
- **Vaikeus** (2026-12-14, toinen kierros): käyttäjä voitti yhä ensimmäiset kisat liian helposti. Tavoite: ilman kehitystä palkintopalli vaatii nappiponnistuksen ja hyvän vastatuulen (Kuusamaa: noin 131 m), nappi tyynessä on noin 7. sija (127 m), ja tavallinenkin hyppy pääsee alussa karsinnasta ja tähtitavoitteeseen, jotta peli ei tunnu mahdottomalta. Huono ponnistus maksaa enemmän (`penOf`: 0,5·(1−q)^1,8, lentomäessä 0,2), täydellisen ponnistuksen ikkuna on 2 m (oli 2,4) ja myöhäinen ponnistus antaa q:ksi enintään 0,65. Pienemmät korttien askeleet, mutta korkeammat katot (`gain`), jotta kehitys ratkaisee loppukauden. **Asennon säätöä ei saa vaikeuttaa** (käyttäjän toive).
- **Kortit ja kertoimet** (2026-12-14): tähtikorttien kertoimet **lasketaan yhteen** (`a.mult(.5)` = +0,5), ei kerrota keskenään; `a.half()` puolittaa. Aiemmin ne kertautuivat, ja loppukaudella tuli monikymmenkertaisia tähtiä. Fysiikkakortteja saa vain yhden kutakin (`max: 1`), ja huono ponnistus saa vain osan voima- ja kantobonuksista (`merit`). Haastekortit (r 3) ja sattumakortit (r 4); joskus koko tarjous on niitä (`comp.dare`, haastekierros). `run.tm` = korttien korotus tähtitavoitteeseen, `run.note` = viesti, joka näytetään seuraavassa näkymässä. Tavoite jyrkkenee 6. kisasta alkaen. Tasapaino tarkistettiin simuloimalla kausia pelin omalla koodilla (`__eval`-koukku).
- **Liput:** `flagPx`/`flagCv(maa, w, h)` piirtää oikeat kuviot (ristit, pallo, kolmio). `FLAGS` on enää värit puvuille. Uusi maa lisätään molempiin.
- **Olympialaiset:** `showTrip` (lento ja avajaiset, ohitettavissa) ennen viimeistä kisaa. `fireworks()` laskee raketit suoraan ajasta, ei tallennettua tilaa. Olympialaisten palkintojenjako näytetään aina, ja kauden lopuksi vielä maailmancupin palkintojenjako.
- Esineen käytön voi perua ennen hyppyä (`undoItem`). Korttien nimet ovat painettavia ja avaavat selityksen (`perkTags`).
- **Lähtövalot** (`startLight`, `WIND_MAX` = 2 m/s): alussa punainen, vihreä kun tuuli on pysynyt rajan alla 0,9 s. Puuska vaihtaa valon punaiseksi ja pysäyttää lähtöajan. Lähdön jälkeen tuuli rajataan ±2,4 m/s:iin. Valmentaja ja valo piirretään `#coach`-kankaalle (`drawCoach`), joka näkyy vain ennen lähtöä. Olosuhde `storm` (Myrskytuuli): valo punaisella noin puolet ajasta, odotus enintään muutaman sekunnin.
- **Tähtitavoite** (2026-12-14): kolmessa ensimmäisessä kisassa riittää ehjä hyppy ilman palkintosijaa, sen jälkeen tarvitaan sijoitustähtiä ja tähtikortteja. Aiemmin (1,12^i, ei sijoitustähtiä) voitto antoi keskikaudella vain kaksi kolmasosaa tavoitteesta.
- **Äänet:** peli kutsuu `SND.soi(id)`, `SND.musiikki(id)`, `SND.laulu(maa)` ja `SND.jatkuva(id, 0–1)`. Musiikki valitaan näkymän mukaan (`MUSIC`, `show`), hypyissä ei ole musiikkia. Jatkuvat äänet päivittää `loopSounds`. Asetukset avaimella `makimatka-aani`, napit `[data-snd]` päävalikossa ja tauolla. iPhone sallii äänen vasta ensimmäisen kosketuksen jälkeen. Näytön sammutuksen jälkeen soitin luo seuraavasta kosketuksesta uuden äänikontekstin (`stale`, `rebuild`). Käyttäjän mukaan äänet eivät silti aina palaa iPhonella; hän hyväksyi tämän toistaiseksi.
- `__eval('koodi')` ajaa koodia pelin sisällä (kaikki funktiot ja tila).
- Muut debug-koukut: `__d()` (metriä nokalle), `__J()` (hyppääjä), `__cam()`.
- `?debug`-koukku `__hill()` palauttaa mäen (esim. `__hill().mod="snow"`).
- Numerot: Google Fontsin VT323 ladataan vain numeroille (`text=0123456789`) ja on fonttipinossa ennen Pixelify Sansia, koska Pixelifyn 2/5/8/9 sekoittuvat.

- **Kausirakenne** (2026-12-16, käyttäjän toive): `HILLS` = kaikki mäet (myös harjoittelussa), `season(vuosi)` tekee niistä kauden kisat muuttujaan `COMPS` (`let`; vaihtuu `newRun`issa ja `loadRun`issa, joten älä tallenna viittauksia siihen). Vuosi on `run.year = meta.seasons + 1`, ja se vaihtuu jokaisen päättyneen kauden jälkeen, myös katkenneen. Kisan `ser` = sarja (`SERIES`: s, k, w), `ev` = tapahtuma (`EVENTS`: sc, kc, mv, mm, lm, ol). Kilpailijan `l` kertoo sarjat: 12 parasta Suomen cupin hyppääjää on myös Kontinental cupissa, samoin maailmancupin heikompi osa (taito alle 0,8). `fieldOf(sarja)` = osallistujat. Cup-pisteet ovat sarjoittain (`run.cup[sarja]`, `run.ser` = nykyinen), ja arvokisoista ei saa cup-pisteitä. Taso kovenee sarja sarjalta. Vanhan kalenterin tallennus suljetaan ja sen maine maksetaan.
- **Kartta** (2026-12-16): kolme aluetta, `GEO` (p = Pohjola, j = Japani, a = Keski-Eurooppa). Rannikot ja rajat ovat oikeita koordinaatteja (`ARCS`, `LANDS`), vuoristot `RANGES`. Maiden nimiä ei näytetä, ja kaupungeista näkyvät vain jo käydyt ja seuraavat (käyttäjän toive). `regionMap(r)` piirtää alueen kerran ja tallettaa sen; kartat piirretään valmiiksi valikon aikana, joten uusi kausi alkaa heti (vanha kartta vei puhelimella sekunteja). Kisan paikka = `g`, `mx`, `my`. Alueelta toiselle lennetään (`travel`, `GATE`, `mapPos`). Pysähdykset sijoittaa `placeStops`. Karttanäkymän pitää mahtua ruutuun ilman vieritystä myös 390×664-koossa (Safarin palkit); kortit saavat jäädä alle.
- **Tähtien katto** (2026-12-16): `soft(x, vapaa, tila)` tasaa kertoimet (yli +0,8 hidastuu, enintään noin ×2,6) ja lisätähdet (yli 60 hidastuu, enintään 110). Syy: yhdeksän kerroinkorttia antoi noin kuusinkertaiset tähdet.
- **Valmentaja** (2026-12-16): vihreä valo antaa luvan, mutta valmentaja nostaa lipun vasta hyvässä tuuliraossa (`coachPlan`, `J.go`, `J.goAt`). Pelaaja saa lähteä jo vihreällä. `run.coach` 0–3 (Valmennuskeskus, `val`) parantaa hetken valintaa. `windAhead(s)` = tuuli lennon aikana, jos lähtee s sekunnin päästä.
- **Kisan esittely:** laatikossa näkyvät vain erikoisolosuhteet. Tähtitavoitetta painamalla aukeaa `showTarget` (sijojen lisätähdet ja riittävä pituus). Yllätyspaketin kortit näytetään `#sGift`-näkymässä (`openGift`). Sattumakortti (r 4) tarjotaan vain kerran kaudessa (`run.luck`, `offer`).
- **Musiikki:** `musicFor(näkymä)` ja `worldSong(kisa)`: kartalla, pysähdyksissä ja korttivalinnassa soi seuraavan kisan maailman kappale (vaihtuu heti kartalla, käyttäjän toive 2026-12-18), kisan näkymissä oman kisan kappale: Suomen cup `matka`, Kontinental cup `kontinental`, maailmancup `maailmancup`, Japani `japani`, Mäkiviikko ja MM-kisat `arvokisa`, olympialaiset `olympia`. Hypyn aikana ei soi musiikkia, mutta toistuva kappale jatkuu taustalla (`clocks` soitin.js:ssä): palatessa se häivytetään sisään siitä kohdasta, johon se olisi ehtinyt, eikä aloiteta alusta (käyttäjän toive). Kappaleita voi kuunnella sivulla `aanet/index.html`.
- iPhone-testaus: aja kansiossa paikallinen palvelin (esim. `npx serve` tai `python -m http.server 8000`) ja avaa puhelimella `http://<tietokoneen IP>:8000` samassa Wi-Fi-verkossa.
