from playwright.sync_api import sync_playwright
from pathlib import Path
from inline22 import inline
from urllib.parse import urlparse,unquote
import mimetypes
from PIL import Image,ImageDraw
p=Path(__file__).resolve().parents[2]; out=p/'test-prints-v22';out.mkdir(exist_ok=True)
names=['grimorio','teatro','relogio','herbario','bestiario','catacumbas','alquimia','automatos','jardim','biblioteca']; err=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);
 for w,h in [(1280,800)]:
  ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block');ctx.route('https://mysite.local/**',lambda route: route.fulfill(path=str(p/unquote(urlparse(route.request.url).path.lstrip('/')))) if (p/unquote(urlparse(route.request.url).path.lstrip('/'))).is_file() else route.fulfill(status=404,body='not found'));page=ctx.new_page();page.on('pageerror',lambda e:err.append(str(e)))
  for n in names:
   page.close();page=ctx.new_page();page.set_default_timeout(3500);page.on('pageerror',lambda e:err.append(str(e)));page.set_content(inline(n));page.wait_for_timeout(500);assert page.locator('#eye-toggle').count()==1,n
   if n in ['grimorio','herbario','bestiario']:
    page.locator('.cover').click();page.wait_for_timeout(1250);assert not page.locator('.book').evaluate('e=>e.classList.contains("closed")');page.get_by_role('button',name='Próxima folha').click();page.wait_for_timeout(700);assert '02' in page.locator('.leaf small').inner_text()
   elif n=='teatro':page.get_by_role('button',name='Avançar').click();assert page.locator('.stage').evaluate('e=>e.classList.contains("unveiled")')
   elif n=='relogio':assert page.locator('.clock').count()==10
   elif n=='alquimia':page.locator('.bottle').nth(0).click(force=True);page.locator('.bottle').nth(1).click(force=True);page.get_by_role('button',name='Misturar').click(force=True);assert page.locator('.vessel').evaluate('e=>e.classList.contains("reacting")')
   elif n=='automatos':page.locator('.machine').nth(0).click(force=True);assert page.locator('.machine.awake').count()==1
   elif n=='jardim':page.get_by_role('button',name='Avançar').click();page.wait_for_timeout(900);assert 'jardim3' == page.locator('.gardenview').get_attribute('data-location')
   elif n in ['catacumbas','biblioteca']:
    before=page.locator('canvas').evaluate('c=>c.toDataURL()');page.keyboard.down('ArrowUp');page.wait_for_timeout(350);page.keyboard.up('ArrowUp');page.wait_for_timeout(300);after=page.locator('canvas').evaluate('c=>c.toDataURL()');assert before!=after,n
   page.wait_for_timeout(300);page.screenshot(path=str(out/f'{n}-{w}.jpg'),type='jpeg',quality=90);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),n;print(w,n,'OK',flush=True)
  page.locator('#eye-toggle').click();page.wait_for_timeout(1200);assert page.locator('.portal-link').count()==14;assert page.locator('.portal-veil').evaluate('e=>getComputedStyle(e).backdropFilter')=='blur(11px)';page.screenshot(path=str(out/f'menu-{w}.jpg'),type='jpeg');page.keyboard.press('Escape');ctx.close()
 b.close()
assert not err,err
im=Image.new('RGB',(1280,5*420),'#100b13');d=ImageDraw.Draw(im)
for i,n in enumerate(names):
 s=Image.open(out/f'{n}-1280.jpg');s.thumbnail((630,390));x=i%2*640;y=i//2*420;im.paste(s,(x,y));d.text((x+12,y+393),n.upper(),fill='#dfbd8b')
im.save('/mnt/data/MYSITE_2_2_capturas.jpg',quality=91)
