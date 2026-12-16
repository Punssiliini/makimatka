import asyncio,re,sys,pathlib
PAGE = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri() + '?debug'
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        try: b=await p.chromium.launch()
        except Exception: b=await p.chromium.launch(channel='msedge') # Windows voi estää Playwrightin oman selaimen
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(300)
        await pg.click('#bStart')
        jumps=0; shots=0
        globals()['PG']=pg
        pg.set_default_timeout(15000)
        try:
            for step in range(int(sys.argv[2]) if len(sys.argv)>2 else 400):
                on=await pg.evaluate("(document.querySelector('.scr.on')||{}).id||''")
                if on=='sEnd':
                    await pg.screenshot(path='end.png'); print('END', (await pg.inner_text('#sEnd'))[:300].replace('\n',' | ')); break
                if on in('sIntro','sResult'):
                    x=pg.locator(('#iBag' if on=='sIntro' else '#rBag')+' button:not([disabled])')
                    if await x.count() and await pg.evaluate("__state().comp.round!=='qual'"): await x.first.click()
                if on=='sIntro':
                    if shots<1: await pg.screenshot(path='intro.png')
                    await pg.click('#bJump'); await pg.wait_for_timeout(300); continue
                if on=='sResult':
                    if jumps<=3: await pg.screenshot(path=f'res{jumps}.png')
                    print('R', (await pg.inner_text('#rKick')), (await pg.inner_text('#rDist')), (await pg.inner_text('#rVerdict')))
                    await pg.click('#bNext'); await pg.wait_for_timeout(200); continue
                if on=='sComp':
                    print('C', (await pg.inner_text('#cVerdict')).replace('\n',' ')); await pg.screenshot(path='comp.png'); await pg.click('#bComp'); await pg.wait_for_timeout(200); continue
                if on=='sMap':
                    n=await pg.locator('#mOpts .opt').count()
                    if n:
                        tx=[await pg.locator('#mOpts .opt b').nth(i).inner_text() for i in range(n)]
                        order=['Varustekauppa','Kisa','Harjoitusleiri','Tapahtuma','Lepop']; i=min(range(n),key=lambda i:next(k for k,o in enumerate(order) if tx[i].startswith(o)))
                        await pg.locator('#mOpts .opt').nth(i).click(); print('REITTI',tx,'->',tx[i])
                    await pg.click('#bMapGo'); await pg.wait_for_timeout(200); continue
                if on=='sNode':
                    if await pg.locator('#bNode').is_visible():
                        for q in range(5):
                            x=pg.locator('#nCards .card:not([disabled]), #nBag [data-s^=b]')
                            if not await x.count(): break
                            await x.first.click(); await pg.click('#bBuy'); await pg.wait_for_timeout(100)
                            if await pg.locator('#sGift.on').count(): await pg.click('#bGift')
                        print('SOLMU',(await pg.inner_text('#nTitle')),await pg.evaluate("[__state().run.money,__state().run.bag.join()]")); await pg.click('#bNode')
                    else: await pg.locator('#nCards .opt:not([disabled])').first.click()
                    await pg.wait_for_timeout(200); continue
                if on=='sCere':
                    await pg.wait_for_timeout(3500); await pg.screenshot(path='cere.png'); await pg.click('#bCere'); await pg.wait_for_timeout(200); continue
                if on=='sTrip': await pg.wait_for_timeout(1000); await pg.click('#bTrip'); await pg.wait_for_timeout(200); continue
                if on=='sGift': await pg.click('#bGift'); await pg.wait_for_timeout(200); continue
                if on=='sCards':
                    await pg.click('#cList .card'); await pg.wait_for_timeout(200); continue
                # jump
                jumps+=1
                await pg.wait_for_function("__J()&&(__J().light==='green'||__state().phase!=='ready')",timeout=60000); await pg.keyboard.press('Space'); await pg.evaluate("d=>{const f=()=>{const J=__J();if(!J||J.q>=0||__state().phase==='flight')return;if(__state().phase==='inrun'&&__d()<=d){dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));return}requestAnimationFrame(f)};f()}", float(sys.argv[1])) # ponnistus sivun sisällä, ettei yhteysviive myöhästytä sitä
                tapped=False; landed=False; took=False; last=0
                for i in range(900):
                    await pg.wait_for_timeout(15)
                    st=await pg.evaluate("[document.getElementById('hint').textContent, __state().phase==='inrun', document.querySelector('#gauge i').style.top, (document.querySelector('.scr.on')||{}).id||'']")
                    hint,sp,top,scr=st
                    if scr: break
                    if not tapped:
                        pass
                    if not tapped:
                        # ponnistus, kun matkaa nokalle on enintaan argv[1] metria
                        if sp and await pg.evaluate('__J()&&__J().q>=0'): tapped=True
                        continue
                    if jumps==1 and not took and i>25: await pg.screenshot(path='takeoff.png'); took=True
                    if jumps==1 and i==60: await pg.screenshot(path='fly.png')
                    pv=await pg.evaluate("__p()")
                    if i-last>6:
                        if pv>.07: await pg.keyboard.press('ArrowRight'); last=i
                        elif pv<-.07: await pg.keyboard.press('ArrowLeft'); last=i
                    if jumps==1 and i in (20,45,70): await pg.screenshot(path=f'n{i}.png')
                    if not landed and 'Molemmat' in hint: await pg.keyboard.press('ArrowDown'); landed=True
        except Exception as ex:
            print('FAIL',str(ex)[:1500]); print(await pg.evaluate("[[...document.querySelectorAll('.scr.on')].map(e=>e.id),__state().phase,__state().run&&__state().run.i,document.getElementById('jOv').style.display,document.getElementById('pause').className,document.querySelectorAll('.card').length,JSON.stringify(__state().run.perks.map(p=>p.id))]")); await pg.screenshot(path='fail.png')
        print(errs); await b.close()
asyncio.run(main())
