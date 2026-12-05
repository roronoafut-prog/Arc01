#!/usr/bin/env python3
"""Choisit un avatar ARC01 dans Paramètres, vérifie l'état, l'affichage sur Today, puis le retour au personnage de Voie."""
import sys, asyncio, json, os
from playwright.async_api import async_playwright
SRC = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]
SAVED = json.load(open(os.path.join(os.path.dirname(__file__), 'fixture-save.json')))
res = {}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        await ctx.add_init_script("try{if(!sessionStorage.getItem('_s')){localStorage.setItem('winterArc.v3',%s);sessionStorage.setItem('_s','1')}}catch(e){}" % json.dumps(json.dumps(SAVED)))
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/fonts.g*/**', lambda r: r.abort())
        await pg.goto('file://' + SRC); await pg.wait_for_timeout(600)
        await pg.click('[data-gtab="settings"]'); await pg.wait_for_timeout(300)
        res['picker_tiles'] = await pg.locator('.av-tile').count()
        await pg.click('[data-arc01-avatar="urban"]'); await pg.wait_for_timeout(300)
        await pg.locator('.av-grid').scroll_into_view_if_needed(); await pg.screenshot(path=f'{OUT}/settings_avatars.png')
        st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
        res['saved_avatar'] = st.get('arc01', {}).get('avatar') == 'urban'
        res['xp_untouched'] = st['progress']['xp'] == SAVED['progress']['xp']
        await pg.click('[data-gtab="today"]'); await pg.wait_for_timeout(400)
        await pg.wait_for_selector('.v4-ava img', state='attached', timeout=8000); res['today_shows_avatar'] = await pg.evaluate("document.querySelector('.v4-ava img').getAttribute('src')===window.ARC01_AVATARS.items.urban.face")
        await pg.screenshot(path=f'{OUT}/today_urban.png')
        await pg.reload(); await pg.wait_for_timeout(600)
        await pg.wait_for_selector('.v4-ava img', state='attached', timeout=8000); res['persists_after_reload'] = await pg.evaluate("document.querySelector('.v4-ava img').getAttribute('src')===window.ARC01_AVATARS.items.urban.face")
        await pg.click('[data-gtab="settings"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-arc01-avatar=""]'); await pg.wait_for_timeout(300)
        await pg.click('[data-gtab="today"]'); await pg.wait_for_timeout(300)
        res['back_to_path_character'] = await pg.evaluate("document.querySelector('.v4-ava img').getAttribute('src')!==window.ARC01_AVATARS.items.urban.face")
        await pg.click('.v4-mission'); await pg.wait_for_timeout(300)
        res['checkin_overlay_opens'] = await pg.locator('.ci-panel').count() == 1
        res['js_errors'] = errs
        await b.close()
    print(json.dumps(res, indent=1))
    sys.exit(0 if res['picker_tiles'] == 7 and all(v for k, v in res.items() if k not in ('js_errors', 'picker_tiles')) and not errs else 1)
asyncio.run(main())
