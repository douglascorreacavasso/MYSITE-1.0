from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
p=Path(__file__).resolve().parents[1]; out=p/'documentos/testes-v36'; size=int(sys.argv[1]); results=[]; errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(viewport={'width':size,'height':800 if size>600 else 844});page.set_default_timeout(4000); page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((p/'preview-completo.html').read_text(),wait_until='domcontentloaded',timeout=60000);f=page.frame_locator('#view')
 for r in ['jardim','catacumbas','relogio','teatro','grimorio','herbario','bestiario','alquimia','automatos','biblioteca']:
  try:
   assert page.evaluate('(r)=>openRoom(r+".html")',r);f.locator('body[data-room="'+r+'"]').wait_for();page.wait_for_timeout(420)
   if r in ['jardim','catacumbas','biblioteca']:
    cv=f.locator('canvas.walk'); assert cv.get_attribute('data-position'); old=cv.get_attribute('data-position'); box=f.get_by_role('button',name='Andar para frente',exact=True).bounding_box();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.wait_for_timeout(400);page.mouse.up(); assert cv.get_attribute('data-position')!=old
    if r=='catacumbas': assert cv.get_attribute('data-chambers35')=='4'; assert cv.get_attribute('data-wall-projection35')=='true'; assert cv.get_attribute('data-mosaics36')=='true'
    if r=='jardim': assert cv.get_attribute('data-moon-garden')=='true'; assert cv.get_attribute('data-ironwork35')=='true'; assert cv.get_attribute('data-botanical36')=='49'
   elif r=='relogio':
    assert f.locator('.time36').count()==2; assert f.locator('.hour36').first.get_attribute('transform').startswith('rotate('); f.get_by_role('button',name='Relógio de lira',exact=True).evaluate('e=>e.click()'); assert 'Relógio de lira' in f.locator('.note').inner_text(); assert f.locator('.time35').count()==2; f.get_by_role('button',name='Relógio de esfera rolante',exact=True).evaluate('e=>e.click()'); assert f.locator('.note').inner_text()=='Relógio de esfera rolante'; assert f.locator('.rail35 animateMotion').count()==1; assert f.locator('.osc35').count()==1
    assert f.locator('.time34').count()==2; f.get_by_role('button',name='Relógio de carrilhão',exact=True).click(); assert f.locator('.note').inner_text()=='Relógio de carrilhão'; assert f.locator('.time33').count()==3; assert f.locator('.case31').count()==10; f.get_by_role('button',name='Clepsidra',exact=True).click();assert f.locator('.note').inner_text()=='Clepsidra'
   elif r=='teatro':
    assert f.locator('.actor33').count()==2; assert f.locator('.limb33').count()==4; old=f.locator('.stage').get_attribute('data-story'); f.locator('.stage').evaluate("e=>e.dataset.story='2'");page.wait_for_timeout(150);assert f.locator('.actor33').first.get_attribute('aria-label')=='Sombra alada'
   elif r in ['grimorio','herbario','bestiario']:
    f.locator('.cover').click();page.wait_for_timeout(1200);f.get_by_role('button',name='Próxima folha',exact=True).click();assert f.locator('.folio-turn31').count()==1; assert f.locator('.folio-glint34').count()==1;assert f.locator('.spread').evaluate('e=>getComputedStyle(e).transform')=='none';page.wait_for_timeout(1100);assert f.locator('.folio-turn31').count()==0
   elif r=='alquimia':assert f.locator('.rack26 .bottle').count()==36
   elif r=='automatos':assert f.locator('.machine[data-character]').count()==5
   if r in ['jardim','catacumbas','relogio','teatro']:page.screenshot(path=str(out/'capturas'/f'{r}-{size}.jpg'),quality=85,timeout=10000)
   results.append([r,True]);print(r,'PASS',flush=True)
  except Exception as e:results.append([r,False,str(e)[:650]]);print(r,'FAIL',str(e)[:180],flush=True)
  (out/f'{size}.json').write_text(json.dumps({'results':results,'errors':errors},ensure_ascii=False,indent=2))
 b.close()
