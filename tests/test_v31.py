from playwright.sync_api import sync_playwright
from pathlib import Path
import json
p=Path(__file__).resolve().parents[1];out=p/'documentos/testes-v31';(out/'capturas').mkdir(parents=True,exist_ok=True)
results=[];errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1280,'height':800});page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((p/'preview-completo.html').read_text(),wait_until='domcontentloaded',timeout=60000);f=page.frame_locator('#view')
 for width,height in [(1280,800),(390,844)]:
  page.set_viewport_size({'width':width,'height':height})
  for room in ['grimorio','herbario','bestiario','relogio','jardim','catacumbas','teatro','alquimia','automatos']:
   try:
    assert page.evaluate('(r)=>openRoom(r)',room+'.html');f.locator('body').wait_for();page.wait_for_timeout(100)
    if room in ['grimorio','herbario','bestiario']:
     f.locator('.cover').click(timeout=3000);page.wait_for_timeout(1200);spread=f.locator('.spread');box=spread.bounding_box();assert spread.evaluate('e=>getComputedStyle(e).transform')=='none';f.get_by_role('button',name='Próxima folha',exact=True).click(timeout=3000);turn=f.locator('.folio-turn31');assert turn.count()==1 and turn.locator('.front .leaf').count()==1 and turn.locator('.back .leaf').count()==1;assert spread.evaluate('e=>getComputedStyle(e).transform')=='none';assert abs(spread.bounding_box()['x']-box['x'])<1;page.wait_for_timeout(250);page.screenshot(path=str(out/'capturas'/f'{room}-folha-{width}.jpg'),quality=85);page.wait_for_timeout(800);assert turn.count()==0;assert f.locator('.book').get_attribute('data-folio')=='2';f.get_by_role('button',name='Folha anterior',exact=True).click(timeout=3000);assert f.locator('.folio-turn31.backward').count()==1;page.wait_for_timeout(1100);assert f.locator('.book').get_attribute('data-folio')=='1'
    elif room=='relogio':assert f.locator('.clock[data-case31]').count()==9;assert f.locator('.clock-extra31').count()==1;assert len(set(f.locator('.case31').evaluate_all('es=>es.map(e=>e.innerHTML)')))==10
    elif room in ['jardim','catacumbas']:assert f.locator('canvas.walk').count()==1;can=f.locator('canvas.walk');can.click(position={'x':20,'y':20});a=can.get_attribute('data-position');page.keyboard.down('ArrowUp');page.wait_for_timeout(450);page.keyboard.up('ArrowUp');assert can.get_attribute('data-position')!=a
    elif room=='teatro':assert f.locator('.puppet-rod31').count()==2
    elif room=='alquimia':assert f.locator('.retort31').count()==1;assert f.locator('.rack26 .bottle').count()==36
    elif room=='automatos':assert f.locator('.machine[data-character]').count()==5
    page.screenshot(path=str(out/'capturas'/f'{room}-{width}.jpg'),quality=85);results.append({'page':room,'width':width,'pass':True});print('PASS',room,width,flush=True)
   except Exception as e:results.append({'page':room,'width':width,'pass':False,'error':str(e)[:600]});print('FAIL',room,width,str(e)[:250],flush=True)
 b.close()
(out/'resultados.json').write_text(json.dumps({'results':results,'pageerrors':errors},ensure_ascii=False,indent=2));print('RESULTADOS',sum(r['pass'] for r in results),len(results),'ERROS',errors,flush=True)
