from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parents[1];out=p/'documentos/testes-v31';results=[];errs=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(3000);page.on('pageerror',lambda e:errs.append(str(e)));page.set_content((p/'preview-completo.html').read_text(),wait_until='domcontentloaded',timeout=60000);f=page.frame_locator('#view')
 for room in ['grimorio','herbario','bestiario','relogio','jardim','catacumbas','teatro','alquimia','automatos']:
  try:
   assert page.evaluate('(r)=>openRoom(r)',room+'.html');f.locator('body').wait_for();
   if room in ['grimorio','herbario','bestiario']:
    f.locator('.cover').click();page.wait_for_timeout(1150);f.get_by_role('button',name='Próxima folha',exact=True).click();assert f.locator('.folio-turn31').count()==1;assert f.locator('.turn-sheet30').count()==0;assert f.locator('.spread').evaluate('e=>getComputedStyle(e).transform')=='none';page.wait_for_timeout(230);page.screenshot(path=str(out/'capturas'/f'{room}-folha-390.jpg'),quality=85);page.wait_for_timeout(800);assert f.locator('.folio-turn31').count()==0;f.get_by_role('button',name='Folha anterior',exact=True).click();assert f.locator('.folio-turn31.backward').count()==1;page.wait_for_timeout(1000);assert f.locator('.book').get_attribute('data-folio')=='1'
   elif room=='relogio':assert f.locator('.case31').count()==10
   elif room in ['jardim','catacumbas']:f.locator('canvas.walk').wait_for()
   elif room=='teatro':assert f.locator('.puppet-rod31').count()==2
   elif room=='alquimia':assert f.locator('.rack26 .bottle').count()==36
   elif room=='automatos':assert f.locator('.machine[data-character]').count()==5
   page.screenshot(path=str(out/'capturas'/f'{room}-390.jpg'),quality=85,timeout=5000);results.append([room,True]);print(room,'PASS',flush=True)
  except Exception as e:results.append([room,False,str(e)[:300]]);print(room,'FAIL',str(e)[:150],flush=True)
  (out/'mobile-final.json').write_text(json.dumps({'results':results,'errors':errs},ensure_ascii=False,indent=2))
 b.close()
