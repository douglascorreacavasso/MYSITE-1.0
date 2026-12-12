from playwright.sync_api import sync_playwright
from pathlib import Path
import json
p=Path(__file__).resolve().parents[1];out=p/'documentos/testes-v30';results=[];errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1280,'height':800});page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((p/'preview-completo.html').read_text(),wait_until='domcontentloaded',timeout=60000);f=page.frame_locator('#view')
 def check(name,fn):
  try:fn();results.append({'name':name,'pass':True})
  except Exception as e:results.append({'name':name,'pass':False,'error':str(e)[:500]})
 def alchemy():
  page.evaluate("openRoom('alquimia.html')");f.locator('.rack26 .bottle').first.wait_for(); assert f.locator('.rack26 .bottle').count()==36
  # Reset each mixture so each of the four effects is isolated.
  for i in range(4):
   f.locator('.rack26 .bottle').nth(i).click();page.wait_for_timeout(650);f.locator('.vessel').click();page.wait_for_timeout(790)
   assert f.locator('.reaction30').get_attribute('data-kind')==str(i)
   assert f.locator('.reaction30 i').count()==24
   assert f.locator('.vessel').get_attribute('data-essences')=='1'
   if i==3:page.screenshot(path=str(out/'capturas/reacao-alquimia.jpg'),quality=90)
   page.wait_for_timeout(700);f.locator('.mixbuttons button').last.click();assert f.locator('.reaction30 i').count()==0
 def books():
  for room in ['grimorio','herbario','bestiario']:
   page.evaluate('(r)=>openRoom(r)',room+'.html');f.locator('.cover').click();f.get_by_role('button',name='Próxima folha',exact=True).click();assert f.locator('.turn-sheet30').count()>=1;page.wait_for_timeout(950);assert f.locator('.turn-sheet30').count()==0
 def theater():
  page.evaluate("openRoom('teatro.html')");f.locator('.stage-cut30').wait_for();assert f.locator('.story-fade30').count()==1
 def clocks():
  page.evaluate("openRoom('relogio.html')");f.locator('.clock-detail30').first.wait_for();assert f.locator('.clock-detail30').count()>=10
 def puppets():
  page.evaluate("openRoom('automatos.html')");m=f.locator('.machine[data-character]').nth(2);m.click();assert m.evaluate("e=>e.classList.contains('awake')");assert m.locator('.head').evaluate('e=>e.getAnimations().length>0')
 for name,fn in [('Quatro reações e limpeza dos efeitos',alchemy),('Folhas transitórias dos três livros',books),('Camada do teatro',theater),('Mostradores distintos',clocks),('Resposta do autômato ao toque',puppets)]:check(name,fn)
 b.close()
(out/'features.json').write_text(json.dumps({'results':results,'pageerrors':errors},ensure_ascii=False,indent=2));print(results,errors)
