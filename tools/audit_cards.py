import sys, asyncio, json, os
from playwright.async_api import async_playwright
SRC=os.path.abspath(sys.argv[1]); SAVED=json.load(open('/home/claude/arc01-repo/tests/fixture-save.json'))
JS="""()=>{const out=[];document.querySelectorAll('.disc,.dash-hero,.dash-sec,.prog-hero,.arc-sum,.a-card,.cal-occ,.langpill,.choice,.tile,section,[class*="seg"],[class*="tabs"]').forEach(el=>{const cs=getComputedStyle(el);const r=el.getBoundingClientRect();if(r.width<40||r.height<20)return;
const bg=cs.backgroundImage!=='none'||cs.backgroundColor!=='rgba(0, 0, 0, 0)';const bd=parseFloat(cs.borderTopWidth)>0;
if((bg||bd)&&(parseFloat(cs.paddingLeft)<10||parseFloat(cs.paddingTop)<8))out.push(el.tagName+'.'+[...el.classList].join('.')+' pad='+cs.padding+' w='+Math.round(r.width));});
const fonts={};document.querySelectorAll('body *').forEach(el=>{if(!el.childNodes.length)return;const t=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!t)return;const cs=getComputedStyle(el);const k=cs.fontFamily.split(',')[0]+'|'+cs.textTransform+'|'+(parseFloat(cs.letterSpacing)>2?'spaced':'');fonts[k]=(fonts[k]||0)+1});
return {cards:[...new Set(out)],fonts}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844})
    await ctx.add_init_script("try{if(!sessionStorage.getItem('_s')){localStorage.setItem('winterArc.v3',%s);sessionStorage.setItem('_s','1')}}catch(e){}"%json.dumps(json.dumps(SAVED)))
    pg=await ctx.new_page(); await pg.route('**/fonts.g*/**',lambda r:r.abort())
    await pg.goto('file://'+SRC); await pg.wait_for_timeout(600)
    views=[('today',None),('calendar',None),('journal',None),('journal','sante'),('journal','marches'),('journal','vision'),('progress',None),('settings',None)]
    for tab,sub in views:
      await pg.click(f'[data-gtab="{tab}"]'); await pg.wait_for_timeout(300)
      if sub:
        btns=pg.locator('[data-jtab]'); n=await btns.count()
        idx={'sante':1,'marches':2,'vision':3}[sub]
        if n>idx: await btns.nth(idx).click(); await pg.wait_for_timeout(300)
      r=await pg.evaluate(JS); print('==',tab,sub); print(' cards no pad:',r['cards']); print(' fonts:',r['fonts'])
      await pg.screenshot(path=f'/tmp/aud_{tab}_{sub}.png',full_page=True)
    await b.close()
asyncio.run(main())
