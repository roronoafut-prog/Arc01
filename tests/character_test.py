#!/usr/bin/env python3
"""Parcours personnage : intro, choix masculin/féminin (sans présélection), archétype, tableaux de bord de 5 profils, changement d'apparence."""
import sys, asyncio, json, os, copy
from playwright.async_api import async_playwright
SRC = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
BASE = json.load(open(os.path.join(os.path.dirname(__file__), 'fixture-save.json')))
res = {'errors': []}
async def page(b, init=None, w=390, h=844):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2)
    if init is not None:
        await ctx.add_init_script("try{if(!sessionStorage.getItem('_s')){localStorage.setItem('winterArc.v3',%s);sessionStorage.setItem('_s','1')}}catch(e){}" % json.dumps(json.dumps(init)))
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: res['errors'].append(str(e)))
    await pg.route('**/fonts.g*/**', lambda r: r.abort())
    await pg.goto('file://' + SRC); await pg.wait_for_timeout(1900)
    return ctx, pg
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx, pg = await page(b); await pg.screenshot(path=f'{OUT}/01_intro.png'); await ctx.close()
        for g in ['female', 'male']:
            init = {"version": 3, "lang": "fr", "onboarding": {"step": 5, "complete": False}, "draft": {}, "character": {"appearance": None, "path": None}}
            ctx, pg = await page(b, init)
            await pg.click('[data-action="continue"]'); await pg.wait_for_timeout(600)
            res[f'{g}_no_preselection'] = await pg.locator('.appcard.on').count() == 0 and await pg.locator('[data-nav="1"][disabled]').count() == 1
            if g == 'female': await pg.screenshot(path=f'{OUT}/02_choix_personnage.png')
            await pg.click(f'[data-appear="{g}"]'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'{OUT}/03_choix_{g}.png')
            st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
            res[f'{g}_saved'] = st['character']['appearance'] == g
            res[f'{g}_art_shown'] = await pg.locator(f'[data-appear="{g}"] img.arc01-gender-img').count() == 1
            nxt = pg.locator('[data-nav="1"]')
            await nxt.click(); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'{OUT}/04_archetype_{g}.png')
            await ctx.close()
        profiles = [('adam', 'male', 'strategist', 'Adam'), ('sofia', 'female', 'ascendant', 'Sofia'), ('yasmine', 'female', 'rebel', 'Yasmine'),
                    ('thomas', 'male', 'hunter', 'Thomas'), ('anonyme', 'female', 'strategist', '')]
        for key, g, path, name in profiles:
            d = copy.deepcopy(BASE); d['character'].update({'appearance': g, 'path': path}); d['contract']['name'] = name; d['game']['tab'] = 'today'
            ctx, pg = await page(b, d)
            txt = await pg.locator('.v4-hello').inner_text()
            res[f'greet_{key}'] = (name in txt) if name else (',' not in txt)
            res[f'no_example_name_{key}'] = 'Ali' not in (await pg.locator('#screen').inner_text())
            await pg.screenshot(path=f'{OUT}/10_today_{key}.png')
            await ctx.close()
        d = copy.deepcopy(BASE); d['character'].update({'appearance': 'male', 'path': 'strategist'}); d['game']['tab'] = 'settings'
        ctx, pg = await page(b, d)
        await pg.click('[data-arc01-appear="female"]'); await pg.wait_for_timeout(400)
        st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
        res['switch_appearance'] = st['character']['appearance'] == 'female' and st['character']['path'] == 'strategist'
        res['switch_keeps_xp'] = st['progress']['xp'] == BASE['progress']['xp'] and st['checkins'].keys() == BASE['checkins'].keys()
        await pg.locator('.arc01-pz').scroll_into_view_if_needed(); await pg.screenshot(path=f'{OUT}/20_personnalisation.png')
        await ctx.close()
        d = copy.deepcopy(BASE); d['character'].update({'appearance': 'female', 'path': 'strategist'}); d['game']['tab'] = 'today'; d['contract']['name'] = 'Sarah'
        ctx, pg = await page(b, d, 1440, 900); await pg.screenshot(path=f'{OUT}/30_desktop_today.png'); await ctx.close()
        await b.close()
    print(json.dumps(res, indent=1, ensure_ascii=False))
    sys.exit(0 if not res['errors'] and all(v for k, v in res.items() if k != 'errors') else 1)
asyncio.run(main())
