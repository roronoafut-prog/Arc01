#!/usr/bin/env python3
"""Export puis import réel via l'UI Paramètres ; vérifie la copie de sécurité et le rejet d'un fichier invalide."""
import sys, asyncio, json, os, tempfile
from playwright.async_api import async_playwright
SRC = os.path.abspath(sys.argv[1]); OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
SAVED = json.load(open(os.path.join(os.path.dirname(__file__), 'fixture-save.json')))
res = {}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, accept_downloads=True)
        await ctx.add_init_script("try{if(!sessionStorage.getItem('_s')){localStorage.setItem('winterArc.v3',%s);sessionStorage.setItem('_s','1')}}catch(e){}" % json.dumps(json.dumps(SAVED)))
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/fonts.g*/**', lambda r: r.abort())
        await pg.goto('file://' + SRC); await pg.wait_for_timeout(600)
        await pg.click('[data-gtab="settings"]'); await pg.wait_for_timeout(400)
        await pg.locator('.arc01-backup').scroll_into_view_if_needed()
        await pg.screenshot(path=f'{OUT}/backup_section.png')
        async with pg.expect_download() as dl:
            await pg.click('[data-arc01-export]')
        d = await dl.value; path = await d.path()
        exp = json.load(open(path)); res['export_filename'] = d.suggested_filename
        res['export_matches_state'] = exp['data']['progress']['xp'] == SAVED['progress']['xp'] and exp['app'] == 'ARC01'
        # modifie l'état puis réimporte l'export → doit revenir à l'identique
        await pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('winterArc.v3'));s.progress.xp=1;localStorage.setItem('winterArc.v3',JSON.stringify(s))})()")
        pg.on('dialog', lambda dg: asyncio.ensure_future(dg.accept()))
        await pg.set_input_files('#arc01-bk-file', path); await pg.wait_for_timeout(1800)
        st = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
        res['import_restores_xp'] = st['progress']['xp'] == SAVED['progress']['xp']
        keys = await pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('arc01.backup.'))")
        res['pre_import_copy_kept'] = len(keys) == 1 and json.loads(await pg.evaluate(f"localStorage.getItem('{keys[0]}')"))['progress']['xp'] == 1
        # fichier invalide → refusé, état inchangé
        await pg.click('[data-gtab="settings"]'); await pg.wait_for_timeout(300)
        bad = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); bad.write('{"hello":1}'); bad.close()
        await pg.set_input_files('#arc01-bk-file', bad.name); await pg.wait_for_timeout(500)
        res['invalid_rejected'] = 'err' in (await pg.get_attribute('#arc01-bk-msg', 'class') or '')
        st2 = json.loads(await pg.evaluate("localStorage.getItem('winterArc.v3')"))
        res['invalid_left_state_intact'] = st2['progress']['xp'] == SAVED['progress']['xp']
        res['js_errors'] = errs
        await b.close()
    print(json.dumps(res, indent=1, ensure_ascii=False))
    sys.exit(0 if all(v for k, v in res.items() if k not in ('js_errors', 'export_filename')) and not res['js_errors'] else 1)
asyncio.run(main())
