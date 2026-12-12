from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,sys,time,json,re,base64
ROOT=Path(__file__).resolve().parents[1]
URL='http://127.0.0.1:8766/'
CASES={'grimorio':[0,1,2,3],'teatro':[0,1,2],'relogio':[1]*3+[2]*6,'herbario':[0,1,2,3],'bestiario':[0,1,2],'catacumbas':[1,2,0],'alquimia':[2,3,4],'automatos':[2,0,1],'jardim':[0,1,2,3],'biblioteca':[0,1,2,3,4,5]}
if __name__=='__main__':
 proc=None
 try:
  time.sleep(.5)
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
   for w,h in [(1280,800),(390,844)]:
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block');page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    for slug,actions in CASES.items():
     page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
     doc=(ROOT/(slug+'.html')).read_text().replace('<html lang=', '<html data-standalone="true" lang=')
     doc=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (ROOT/m[1]).read_text()+'</style>',doc)
     doc=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (ROOT/m[1]).read_text()+'</script>',doc)
     data={f.name:'data:image/'+('png' if f.suffix=='.png' else 'jpeg')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in (ROOT/'imagens/portal-previas').glob('*')}
     doc=doc.replace('</head>','<script>window.portalPreviews='+json.dumps(data)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__testStore?.[k]||null,setItem:(k,v)=>{(window.__testStore ||= {})[k]=v}}});</script></head>')
     page.set_content(doc);page.wait_for_selector('.artifact');assert page.locator('#eye-toggle').count()==1
     if w>600:page.screenshot(path=str(ROOT/'imagens/portal-previas'/f'{slug}.jpg'),type='jpeg',quality=84)
     for i in actions:
      el=page.locator(f'[data-action="{i}"]');el.focus();el.press('Enter');
      if page.locator('#room-dialog').is_visible():page.locator('#room-close').click()
     assert page.locator('body').evaluate("e=>e.classList.contains('solved')"),slug
     page.locator('#room-archive').click();assert 'Arquivo de descobertas' in page.locator('#room-dialog h2').inner_text();page.locator('#room-close').click()
     page.locator('#room-reset').click();assert not page.locator('body').evaluate("e=>e.classList.contains('solved')")
     assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),slug
     print(w,slug,'pass',flush=True)
    page.locator('#eye-toggle').click();page.wait_for_timeout(1100);assert page.locator('.portal-link').count()==14;assert page.locator('.portal-veil').evaluate('e=>getComputedStyle(e).backdropFilter')=='blur(11px)';page.screenshot(path=str(ROOT.parent/f'MYSITE_2_1_menu_{w}.png'));page.keyboard.press('Escape');assert page.locator('#magic-portal').evaluate("e=>!e.classList.contains('open')");assert not errors,errors
    ctx.close()
   b.close()
 finally:pass
