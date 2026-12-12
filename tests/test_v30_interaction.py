from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]; results=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1280,'height':800});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.add_init_script("Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:()=> 'null',setItem:()=>{}}})");p.set_content((root/'preview-completo.html').read_text(),wait_until='domcontentloaded',timeout=60000);f=p.frame_locator('#view')
 def case(name,fn):
  try:fn();results.append({'name':name,'pass':True})
  except Exception as e:results.append({'name':name,'pass':False,'error':str(e)[:600]})
 def storage():
  p.evaluate("openRoom('grimorio.html')");f.locator('.cover').click();assert f.locator('.book').get_attribute('data-folio')=='1';p.wait_for_timeout(100);assert not errors,errors
 def reset():
  f.locator('#reset').click();f.locator('.book.closed').wait_for(timeout=4000)
 def keyboard():
  p.evaluate("openRoom('alquimia.html')");btn=f.locator('.rack26.back .bottle').nth(1);btn.focus();p.keyboard.press('Enter');f.locator('.carried25').wait_for();assert f.locator('.carried25').evaluate('e=>e===document.activeElement');p.wait_for_timeout(650);p.keyboard.press('Enter');p.wait_for_timeout(1550);assert f.locator('.vessel').get_attribute('data-essences')=='1';assert btn.evaluate('e=>e===document.activeElement')
 for name,fn in [('abertura com armazenamento nulo simulado',storage),('reinício dentro da prévia',reset),('selecionar, despejar e devolver foco pelo teclado',keyboard)]:case(name,fn)
 b.close()
print(results,errors);(root/'documentos/testes-v30/regressoes.json').write_text(json.dumps({'results':results,'pageerrors':errors},ensure_ascii=False,indent=2))
