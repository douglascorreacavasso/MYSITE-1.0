from playwright.sync_api import sync_playwright
from pathlib import Path
import json
p=Path(__file__).resolve().parents[1];out=p/'documentos/testes-v29/capturas';out.mkdir(exist_ok=True)
rooms=['index.html','LOJA DE PRODUTOS.html','galeria-prismas.html','galeria-classica.html','galeria-original.html','PHP/login.html','grimorio.html','teatro.html','relogio.html','herbario.html','bestiario.html','catacumbas.html','alquimia.html','automatos.html','jardim.html','biblioteca.html','jogo.html'];results=[];errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1280,'height':800});page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((p/'preview-completo.html').read_text(),wait_until='domcontentloaded',timeout=60000)
 for width,height in [(1280,800),(390,844)]:
  page.set_viewport_size({'width':width,'height':height})
  for room in rooms:
   label=room.split('/')[-1].removesuffix('.html');frame=page.frame_locator('#view');prior=len(errors)
   try:
    assert page.evaluate('(r)=>openRoom(r)',room);page.wait_for_timeout(200);frame.locator('body').wait_for(timeout=5000)
    if room in ['grimorio.html','herbario.html','bestiario.html']:
     frame.locator('.cover').click(timeout=4000);assert not frame.locator('.book').evaluate("e=>e.classList.contains('closed')");frame.get_by_role('button',name='Próxima folha',exact=True).click(timeout=3000);assert frame.locator('.book').get_attribute('data-folio')=='2'
    if room=='alquimia.html':
     assert frame.locator('.rack26 .bottle[data-mesh27]').count()==36;page.wait_for_timeout(300);page.screenshot(path=str(out/f'alquimia-{width}.jpg'),quality=88)
     frame.locator('.rack26.back .bottle').nth(2).click(timeout=5000);page.wait_for_timeout(730);assert frame.locator('.carried25 canvas').count()==1
     if width>600:page.screenshot(path=str(out/'frasco-em-3d.jpg'),quality=90)
     frame.locator('.vessel').click(timeout=5000);page.wait_for_timeout(1550);assert frame.locator('.vessel').get_attribute('data-essences')=='1';assert frame.locator('.carried25').count()==0
     frame.locator('.rack26.right .bottle').nth(3).click(timeout=5000);page.wait_for_timeout(650);page.keyboard.press('Escape');page.wait_for_timeout(700);assert frame.locator('.carried25').count()==0
    if room=='catacumbas.html':
     canvas=frame.locator('canvas.walk');canvas.click(position={'x':15,'y':15});a=canvas.get_attribute('data-position');page.keyboard.down('ArrowUp');page.wait_for_timeout(700);page.keyboard.up('ArrowUp');assert canvas.get_attribute('data-position')!=a
    if room=='teatro.html':assert frame.locator('.stage-lantern28').count()==1
    if room=='automatos.html':assert frame.locator('.machine[data-character]').count()==5
    if room=='relogio.html':assert frame.locator('.clock[data-clock-style]').count()>=10
    if room in ['jardim.html','biblioteca.html']:assert frame.locator('canvas.walk').count()==1
    if width>600 and room!='alquimia.html':page.screenshot(path=str(out/f'{label}.jpg'),quality=86)
    if len(errors)>prior:raise AssertionError(errors[prior:])
    results.append({'page':room,'width':width,'pass':True});print(width,room,'PASS',flush=True)
   except Exception as e:results.append({'page':room,'width':width,'pass':False,'error':str(e)[:300]});print(width,room,'FAIL',str(e)[:200],flush=True)
 b.close()
(p/'documentos/testes-v29/ui.json').write_text(json.dumps({'results':results,'pageerrors':errors},ensure_ascii=False,indent=2));print('UI:',sum(r['pass'] for r in results),'/',len(results),'errors',errors,flush=True)
