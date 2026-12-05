#!/usr/bin/env python3
"""Test de fumée headless (Chrome) : onboarding, 5 onglets, sauvegarde préservée.
usage: python3 tests/smoke.py <fichier.html> <dossier_captures> [prefix]"""
import sys, asyncio, json, os
from playwright.async_api import async_playwright
SRC, OUT = os.path.abspath(sys.argv[1]), sys.argv[2]
PFX = sys.argv[3] if len(sys.argv) > 3 else 'shot'
os.makedirs(OUT, exist_ok=True)
SAVED = json.load(open(os.path.join(os.path.dirname(__file__), 'fixture-save.json')))
res = {'errors': [], 'checks': {}}
async def page(b, init=None):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    if init is not None:
        await ctx.add_init_script("try{if(!sessionStorage.getItem('_s')){localStorage.setItem('winterArc.v3',%s);sessionStorage.setItem('_s','1')}}catch(e){}" % json.dumps(json.dumps(init)))
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: res['errors'].append(str(e)))
    await pg.route('**/fonts.g*/**', lambda r: r.abort())
    await pg.goto('file://' + SRC); await pg.wait_for_timeout(700)
    return ctx, pg
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # 1. landing, visiteur neuf (sans données démo si build prod)
        ctx, pg = await page(b)
        await pg.screenshot(path=f'{OUT}/{PFX}_landing.png')
        res['checks']['landing_begin_button'] = await pg.locator('[data-action="begin"]').count() == 1
        await ctx.close()
        # 2. onglets avec une sauvegarde existante
        for tab in ['today', 'calendar', 'journal', 'progress', 'settings']:
            ctx, pg = await page(b, SAVED)
            await pg.click(f'[data-gtab="{tab}"]'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'{OUT}/{PFX}_{tab}.png')
            if tab == 'today':
                await pg.screenshot(path=f'{OUT}/{PFX}_today_full.png', full_page=True)
            await ctx.close()
        # 3. la sauvegarde existante n'est ni effacée ni réinitialisée
        ctx, pg = await page(b, SAVED)
        st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
        res['checks']['save_preserved_xp'] = st['progress']['xp'] == SAVED['progress']['xp']
        res['checks']['save_preserved_checkins'] = set(SAVED['checkins']) <= set(st['checkins'])
        res['checks']['save_preserved_health'] = st['health']['daily'] == SAVED['health']['daily']
        res['checks']['save_preserved_contract'] = st['contract']['name'] == SAVED['contract']['name']
        await ctx.close()
        # 4. étapes d'onboarding (reprise via Continue)
        for stp in range(1, 21, 2):
            init = {"version": 3, "lang": "fr", "onboarding": {"step": stp, "complete": False},
                    "draft": {"path": "hunter", "gender": "female", "guide": "wise"}, "character": {"appearance": "female", "path": "hunter"}}
            ctx, pg = await page(b, init)
            try:
                await pg.click('[data-action="continue"]', timeout=2000); await pg.wait_for_timeout(500)
            except Exception:
                res['errors'].append(f'onboarding step {stp}: no continue')
            await pg.screenshot(path=f'{OUT}/{PFX}_onb{stp:02d}.png'); await ctx.close()
        await b.close()
    res['ok'] = not res['errors'] and all(res['checks'].values())
    print(json.dumps(res, indent=1, ensure_ascii=False))
    sys.exit(0 if res['ok'] else 1)
asyncio.run(main())
