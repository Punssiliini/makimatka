# Mäkimatkan testibotti: pelaa kokonaisia kausia ja tulostaa tulokset.
# Hypyt hoitaa pelin oma autopilotti (?debug, __auto), ja aika kulkee --nopeus kertaa nopeammin (__fast).
# Useampi kausi pelataan yhtä aikaa omissa selainikkunoissaan (--rinn), joilla on kullakin oma tallennus.
#
#   python tools/bot_kausi.py                    1 kausi, nopeus 6
#   python tools/bot_kausi.py --rinn 4 --kaudet 8 --hajonta 1.5
#   python tools/bot_kausi.py --nopeus 1 --nakyva --kuvat   oikeassa ajassa, ikkuna näkyvissä, kuvakaappaukset
#
# --ponnistus = metriä ennen nokkaa, jolloin botti ponnistaa; --hajonta = ihmismäinen virhe siihen (m, keskihajonta).
# Valmennuskeskuksen kehitys alkaa joka kaudella alusta (uusi selainprofiili), ellei anneta --kehitys-lukua (mainetta käytettäväksi).
import argparse, asyncio, pathlib, statistics, sys, time
import json
# card values from the card analysis (points + stars / 12 per competition); hearts are worth more than the analysis shows
SCORE = json.loads((pathlib.Path(__file__).parent / 'korttiarvot.json').read_text(encoding='utf8'))
PEN = {'Lasikanuuna': -40, 'Pyhä uhkapeli': -15, 'Velkakirja': -5, 'Vaativa valmentaja': -12, 'Neulansilmä': -8}
from playwright.async_api import async_playwright

PAGE = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri() + '?debug'
ROUTE = ['Varustekauppa', 'Kisa', 'Harjoitusleiri', 'Tapahtuma', 'Lepop']  # mieluisin reitti ensin

async def season(br, k, a, out):
    ctx = await br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1 if not a.kuvat else 2)
    pg = await ctx.new_page(); pg.set_default_timeout(20000)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    tag = f'[{k + 1}]'; log = []; res = {'n': k + 1, 'comps': log, 'errs': errs, 'end': None}
    shot = lambda name: pg.screenshot(path=f'k{k + 1}_{name}.png') if a.kuvat else asyncio.sleep(0)
    E = lambda code: pg.evaluate('c => __eval(c)', code)
    await pg.goto(PAGE); await pg.wait_for_timeout(200)
    await E(f"__fast({a.nopeus}); __auto({a.ponnistus}, {a.hajonta}, {a.ohjaus}); SND.musiikki = () => {{}}; 1")
    # --taso 0..1: osuus Valmennuskeskuksen tasoista ja hahmon tasokorteista (0 = ei mitään, 1 = kaikki ostettu)
    if a.taso: await E(f"for (const it of SHOP) meta.lv[it.id] = Math.round(it.max * {a.taso}); const n = Math.round(PERKS.filter(p => p.hl).length * {a.taso}); meta.hu = {{ nuori: heroDeck('nuori').slice(0, n).map(p => p.id) }}; meta.hx = {{ nuori: {{ xp: 0, lvl: n + 1 }} }}; saveMeta(); 1")
    if a.kehitys: await E(f"meta.maine = {a.kehitys}; saveMeta(); 1")
    await pg.click('#bStart')
    try:
        for step in range(a.askeleet):
            on = await pg.evaluate("(document.querySelector('.scr.on') || {}).id || ''")
            res.setdefault('ons', []).append(on)
            if on == '':  # hyppy käynnissä: autopilotti hoitaa
                await pg.wait_for_function("document.querySelector('.scr.on')", timeout=120000); continue
            if on == 'sEnd':
                await shot('end'); res['end'] = (await pg.inner_text('#eKick')) + ' · ' + (await pg.inner_text('#eTitle')) + f" · mainetta {await E('meta.maine')}"; break
            if on in ('sIntro', 'sResult'):
                bag = pg.locator(('#iBag' if on == 'sIntro' else '#rBag') + ' [data-k]:not([disabled])')
                if await bag.count() and await E("comp.round !== 'qual'"): await bag.first.click()
                if on == 'sIntro': await pg.click('#bJump')
                else: await pg.click('#bNext')
            elif on == 'sComp':
                r = await E("(()=>{const T=n=>((comp.res.r1[n]||{}).pts||0)+((comp.res.r2[n]||{}).pts||0),L=Object.keys(comp.res.r1).map(T).sort((a,b)=>b-a);return [hill.def.city, run.ser, comp.pos, Math.round(comp.stars), Math.round(comp.target), run.hearts, run.money, Math.round(100*T(ME)/(L[4]||1))]})()")
                log.append(r); print(tag, f'{r[0]:<22} {r[1]} sija {r[2]:>2}  ★ {r[3]}/{r[4]}  sydämet {r[5]}  {r[6]} mk  ero 5.:een {r[7]} %', flush=True)
                if len(log) == 1: await shot('comp')
                await pg.click('#bComp')
            elif on == 'sCere': await shot('cere'); await pg.click('#bCere')
            elif on == 'sTrip': await pg.click('#bTrip')
            elif on == 'sPress': await pg.click('#bPressNo')
            elif on == 'sScene': await shot('scene'); await pg.click('#bScene')
            elif on == 'sGift': await pg.click('#bGift')
            elif on == 'sLevel': await pg.click('#bLevel' if await pg.is_visible('#bLevel') else '#lvList .opt >> nth=0')
            elif on == 'sCards':
                # a debuff round: pick the mildest one, as a player would
                if (await pg.inner_text('#kCards')).startswith('Heikennys'):
                    k = await pg.evaluate("(()=>{const o=['Sakko','Varkaus','Polvivaiva','Tiukat tuomarit','Huono päivä','Hermostus'],n=[...document.querySelectorAll('#cList .card h3, #cList .card b')].map(e=>e.textContent);for(const w of o){const i=n.findIndex(x=>x.includes(w));if(i>=0)return i}return 0})()")
                    await pg.click(f'#cList .card >> nth={k}')
                else:  # bonus card: the best one by the card analysis (tools/korttiarvot.json), like a sensible player
                    names = await pg.evaluate("[...document.querySelectorAll('#cList .card')].map(c => (c.querySelector('h3, b') || c).textContent.trim())")
                    best = max(range(len(names)), key=lambda i: SCORE.get(names[i], 0) + PEN.get(names[i], 0))
                    await pg.click(f'#cList .card >> nth={best}')
            elif on == 'sMap':
                opts = pg.locator('#mOpts .opt'); n = await opts.count()
                if n:
                    tx = [await opts.nth(i).locator('b').inner_text() for i in range(n)]
                    i = min(range(n), key=lambda i: next((j for j, o in enumerate(ROUTE) if tx[i].startswith(o)), 9))
                    await opts.nth(i).click()
                await pg.click('#bMapGo')
            elif on == 'sNode':
                if await pg.locator('#bNode').is_visible():
                    for q in range(5):  # kaupassa: osta kortteja ja esineitä niin kauan kuin rahat riittävät
                        x = pg.locator('#nCards .card:not([disabled]), #nBag [data-s^=b]')
                        if not await x.count(): break
                        await x.first.click(); await pg.click('#bBuy')
                        if await pg.locator('#sGift.on').count(): await pg.click('#bGift')
                    await pg.click('#bNode')
                else: await pg.locator('#nCards .opt:not([disabled])').first.click()
            else: await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(30)
    except Exception as ex:
        res['end'] = 'VIRHE: ' + str(ex).split('\n')[0][:200]; await shot('virhe')
    if res['end'] is None: res['end'] = 'askeleet loppuivat, viimeiset näkymät: ' + ' '.join(res.get('ons', [])[-8:])
    print(tag, 'LOPPU', res['end'], ('VIRHEET: ' + ' | '.join(errs)) if errs else '', flush=True)
    out.append(res); await ctx.close()

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--rinn', type=int, default=2, help='montako kautta pelataan yhtä aikaa')
    ap.add_argument('--kaudet', type=int, default=0, help='montako kautta yhteensä (oletus = rinn)')
    ap.add_argument('--nopeus', type=float, default=6)
    ap.add_argument('--ponnistus', type=float, default=2.2)
    ap.add_argument('--hajonta', type=float, default=0.0)
    ap.add_argument('--kehitys', type=int, default=0)
    ap.add_argument('--taso', type=float, default=0, help='kehitystaso 0..1 (Valmennuskeskus ja tasokortit)')
    ap.add_argument('--ohjaus', type=float, default=.1, help='asennon korjausväli sekunteina (0,25 = ihmismäisempi)')
    ap.add_argument('--askeleet', type=int, default=3000)
    ap.add_argument('--nakyva', action='store_true'); ap.add_argument('--kuvat', action='store_true')
    a = ap.parse_args(); total = a.kaudet or a.rinn; t0 = time.time(); out = []
    async with async_playwright() as p:
        try: br = await p.chromium.launch(headless=not a.nakyva)
        except Exception: br = await p.chromium.launch(channel='msedge', headless=not a.nakyva)  # Windows voi estää Playwrightin oman selaimen
        q = list(range(total))
        async def worker():
            while q: await season(br, q.pop(0), a, out)
        await asyncio.gather(*[worker() for _ in range(min(a.rinn, total))])
        await br.close()
    full = sum(1 for r in out if r['end'] and 'olympialaisiin' in r['end'])
    print(f'\n== {total} kautta, {time.time() - t0:.0f} s. Olympialaisiin asti: {full}/{total}. Virheitä: {sum(len(r["errs"]) for r in out)}')
    for s, n in (('s', 'Suomen cup'), ('k', 'Kontinental cup'), ('w', 'Maailmancup')):
        c = [r for x in out for r in x['comps'] if r[1] == s]
        if c: print(f'   {n:<16} {len(c):>3} kisaa, sijan mediaani {statistics.median(r[2] or 99 for r in c):>4}, tavoitteeseen {sum(r[3] >= r[4] for r in c) / len(c):.0%}, pisteet / 5. sija {statistics.median(r[7] for r in c)} %')
asyncio.run(main())
