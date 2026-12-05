#!/usr/bin/env python3
"""4 profils (entrepreneur, étudiante, créatrice, sportif) : activités, Today, Arcs, Lieux, Parcours, Archétypes, Profil.
Vérifie : contenu propre à chacun, aucun contenu d'exemple, quête acceptée = 1 événement (anti double-clic), archivage non destructif, XP inchangée."""
import sys, asyncio, json, os, copy
from playwright.async_api import async_playwright
SRC = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
BASE = json.load(open(os.path.join(os.path.dirname(__file__), 'fixture-save.json')))
P = [('entrepreneur', 'male', 'strategist', 'Adam', ['trading', 'ecommerce', 'finance'], ['physical', 'intellect', 'career']),
     ('etudiante', 'female', 'ascendant', 'Sofia', ['studies', 'medicine', 'sport'], ['physical', 'intellect', 'health']),
     ('creatrice', 'female', 'rebel', 'Yasmine', ['fashion', 'content', 'entrepreneur'], ['creativity', 'career', 'spiritual']),
     ('sportif', 'male', 'hunter', 'Thomas', ['sport', 'combat', 'nutrition'], ['physical', 'health', 'spiritual']),
     ('artisan', 'male', 'rebel', 'Hugo', ['craft'], ['creativity', 'career', 'physical']),
     ('restaurateur', 'female', 'strategist', 'Ines', ['food', 'entrepreneur'], ['career', 'health', 'physical']),
     ('architecte', 'male', 'ascendant', 'Leo', ['architecture'], ['creativity', 'intellect', 'spiritual']),
     ('modeuse', 'female', 'hunter', 'Nora', ['fashion', 'ecommerce'], ['creativity', 'career', 'physical'])]
res = {'errors': []}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for key, g, path, name, cats, areas in P:
            d = copy.deepcopy(BASE); d['character'].update({'appearance': g, 'path': path}); d['contract']['name'] = name
            d['game']['tab'] = 'activities'; d['arcAreas'] = areas
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
            await ctx.add_init_script("try{if(!sessionStorage.getItem('_s')){localStorage.setItem('winterArc.v3',%s);sessionStorage.setItem('_s','1')}}catch(e){}" % json.dumps(json.dumps(d)))
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: res['errors'].append(str(e)))
            await pg.route('**/fonts.g*/**', lambda r: r.abort())
            await pg.goto('file://' + SRC); await pg.wait_for_timeout(1500)
            for c in cats:
                await pg.click(f'[data-ax-cat="{c}"]'); await pg.wait_for_timeout(150)
            if key in ('creatrice', 'architecte'):
                await pg.fill('#ax-name', 'Atelier bijoux'); await pg.select_option('#ax-catsel', 'craft'); await pg.click('[data-ax-addcustom]'); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'{OUT}/{key}_1_activites.png')
            acc = pg.locator('[data-ax-accept]')
            if await acc.count():
                before = len(json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')")).get('calEvents', []))
                await acc.first.dblclick(); await pg.wait_for_timeout(300)
                st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
                evs = st.get('calEvents', [])
                res[f'{key}_accept_one_event'] = len(evs) == before + 1 and bool(evs[-1].get('arc01Activity'))
                res[f'{key}_accept_no_xp_yet'] = st['progress']['xp'] == BASE['progress']['xp']
            st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
            res[f'{key}_activities'] = sorted(x['category'] for x in st['arc01']['activities'] if not x['custom']) == sorted(cats)
            shots = [('today', '2_today'), ('arcs', '3_arcs'), ('arc:' + areas[0], '4_arc'), ('places', '5_lieux'), ('journey', '7_parcours'), ('archetypes', '8_archetypes'), ('profile', '9_profil')]
            for tab, nm in shots:
                await pg.evaluate("t=>{const s=window.ARC01App.getState();s.game.tab=t;window.ARC01App.render();window.scrollTo(0,0)}", tab); await pg.wait_for_timeout(350)
                await pg.screenshot(path=f'{OUT}/{key}_{nm}.png')
                await pg.wait_for_timeout(250)
                broken = await pg.evaluate("[...document.querySelectorAll('#screen img')].filter(i=>i.complete && i.naturalWidth===0).map(i=>i.src.slice(0,80))")
                if broken: res['errors'].append(f'{key}/{tab}: images cassées {broken[:3]}')
                txt = await pg.locator('#screen').inner_text()
                for bad in ['Ali', 'AMARA', 'Gaia', 'Villeurbanne', 'Hajj']:
                    if bad in txt: res['errors'].append(f'{key}/{tab}: contenu exemple "{bad}"')
            first = st['arc01']['activities'][0]['id']
            await pg.evaluate("t=>{const s=window.ARC01App.getState();s.game.tab=t;window.ARC01App.render()}", 'place:' + first); await pg.wait_for_timeout(350)
            await pg.screenshot(path=f'{OUT}/{key}_6_lieu.png')
            res[f'{key}_perfume_img_absent'] = 'perfume' in cats or not await pg.evaluate("[...document.querySelectorAll('#screen img')].some(i=>i.src===window.ARC01_ASSETS.locations.parfums)")
            await pg.evaluate("t=>{const s=window.ARC01App.getState();s.game.tab=t;window.ARC01App.render()}", 'activities'); await pg.wait_for_timeout(300)
            await pg.click(f'[data-ax-archive="{first}"]'); await pg.wait_for_timeout(200)
            st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
            a0 = [x for x in st['arc01']['activities'] if x['id'] == first][0]
            res[f'{key}_archive_keeps'] = a0['status'] == 'archived' and len(st['arc01']['activities']) >= len(cats)
            res[f'{key}_xp_intact'] = st['progress']['xp'] == BASE['progress']['xp']
            await ctx.close()
        await b.close()
    print(json.dumps(res, indent=1, ensure_ascii=False))
    sys.exit(0 if not res['errors'] and all(v for k, v in res.items() if k != 'errors') else 1)
asyncio.run(main())
