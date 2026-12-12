from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,math
p=Path(__file__).resolve().parents[1];out=p/'documentos/testes-v32'; size=int(sys.argv[1]);res=[];err=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':size,'height':800 if size>600 else 844});page.set_default_timeout(3500);page.on('pageerror',lambda e:err.append(str(e)));page.set_content((p/'preview-completo.html').read_text(),wait_until='domcontentloaded',timeout=60000);f=page.frame_locator('#view')
 for r in ['bestiario','automatos','jardim','catacumbas','relogio','grimorio','herbario','teatro','alquimia','biblioteca']:
  try:
   assert page.evaluate('(r)=>openRoom(r+".html")',r);f.locator('body[data-room="'+r+'"]').wait_for();page.wait_for_timeout(400)
   if r=='bestiario':
    f.locator('.cover').click();page.wait_for_timeout(1150);assert f.locator('.beast-plate32').evaluate('e=>e.complete&&e.naturalWidth>0');assert f.locator('.book').get_attribute('data-total')=='6';f.get_by_role('button',name='Folha anterior',exact=True).click();page.wait_for_timeout(1100);assert f.locator('.book').get_attribute('data-folio')=='6';assert f.locator('.beast-plate32').evaluate('e=>e.complete&&e.naturalWidth>0')
   elif r=='automatos':
    f.get_by_role('button',name='Examinar mecanismo').click();assert f.locator('.mechanism32').is_visible(); rod=f.locator('.mech-rod32');point=lambda:rod.evaluate('e=>[... ["x1","y1","x2","y2"].map(a=>+e.getAttribute(a))]');a=point();page.wait_for_timeout(280);c=point();assert a!=c;assert abs(math.hypot(c[2]-c[0],c[3]-c[1])-105)<1e-4;f.locator('.mech-select32').select_option('2');page.wait_for_timeout(100);assert f.locator('.machine[data-character="2"]').evaluate('e=>e.classList.contains("mechanical32")');f.locator('.mech-play32').click();page.wait_for_timeout(80);a=point();page.wait_for_timeout(200);assert point()==a
   elif r in ['jardim','catacumbas','biblioteca']:
    f.locator('canvas.walk').wait_for();assert f.locator('canvas.walk').get_attribute('data-position')
   elif r in ['grimorio','herbario']:
    f.locator('.cover').click();page.wait_for_timeout(1200);f.get_by_role('button',name='Próxima folha',exact=True).click();assert f.locator('.folio-turn31').count()==1;assert f.locator('.spread').evaluate('e=>getComputedStyle(e).transform')=='none';page.wait_for_timeout(1100);assert f.locator('.folio-turn31').count()==0
   elif r=='relogio':assert f.locator('.case31').count()==10
   elif r=='teatro':assert f.locator('.puppet-rod31').count()==2
   elif r=='alquimia':assert f.locator('.rack26 .bottle').count()==36
   page.screenshot(path=str(out/'capturas'/f'{r}-{size}.jpg'),quality=85,timeout=6000);res.append([r,True]);print(r,'PASS',flush=True)
  except Exception as e:res.append([r,False,str(e)[:500]]);print(r,'FAIL',str(e)[:200],flush=True)
  (out/f'{size}.json').write_text(json.dumps({'results':res,'errors':err},ensure_ascii=False,indent=2))
 b.close()
