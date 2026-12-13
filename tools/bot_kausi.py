import asyncio,re,sys,pathlib
PAGE = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri() + '?debug'
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_timeout(300)
        await pg.click('#bStart')
        jumps=0; shots=0
        for step in range(int(sys.argv[2]) if len(sys.argv)>2 else 400):
            on=await pg.evaluate("(document.querySelector('.scr.on')||{}).id||''")
            if on=='sEnd':
                await pg.screenshot(path='end.png'); print('END', (await pg.inner_text('#sEnd'))[:300].replace('\n',' | ')); break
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
                if not globals().get('mapshot'): await pg.wait_for_timeout(1500); await pg.screenshot(path='map.png'); globals()['mapshot']=1
                await pg.click('#bMapGo'); await pg.wait_for_timeout(200); continue
            if on=='sCere':
                await pg.wait_for_timeout(3500); await pg.screenshot(path='cere.png'); await pg.click('#bCere'); await pg.wait_for_timeout(200); continue
            if on=='sCards':
                await pg.click('.card'); await pg.wait_for_timeout(200); continue
            # jump
            jumps+=1
            await pg.wait_for_timeout(300); await pg.keyboard.press('Space')
            tapped=False; landed=False; took=False; last=0
            for i in range(900):
                await pg.wait_for_timeout(15)
                st=await pg.evaluate("[document.getElementById('hint').textContent, document.getElementById('speed').textContent, document.querySelector('#gauge i').style.top, (document.querySelector('.scr.on')||{}).id||'']")
                hint,sp,top,scr=st
                if scr: break
                if not tapped:
                    pass
                if not tapped:
                    # ponnistus, kun matkaa nokalle on enintaan argv[1] metria
                    if sp and await pg.evaluate('__d()')<=float(sys.argv[1]): await pg.keyboard.press('Space'); tapped=True
                    continue
                if jumps==1 and not took and i>25: await pg.screenshot(path='takeoff.png'); took=True
                if jumps==1 and i==60: await pg.screenshot(path='fly.png')
                pv=await pg.evaluate("__p()")
                if i-last>6:
                    if pv>.07: await pg.keyboard.press('ArrowRight'); last=i
                    elif pv<-.07: await pg.keyboard.press('ArrowLeft'); last=i
                if jumps==1 and i in (20,45,70): await pg.screenshot(path=f'n{i}.png')
                if not landed and 'Molemmat' in hint: await pg.keyboard.press('ArrowDown'); landed=True
        print(errs); await b.close()
asyncio.run(main())
