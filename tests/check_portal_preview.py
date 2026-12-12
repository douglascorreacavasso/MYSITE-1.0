from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1280,800),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content((Path(__file__).resolve().parents[1]/'preview-textos.html').read_text());page.wait_for_timeout(500);page.locator('#eye-toggle').click();page.wait_for_timeout(1100);a=page.locator('.portal-link').first.evaluate('(e)=>e.style.clipPath');page.screenshot(path=f'portal_menu_{w}.png');page.wait_for_timeout(500);assert a!=page.locator('.portal-link').first.evaluate('(e)=>e.style.clipPath');assert page.locator('.portal-link').count()==14;page.keyboard.press('Escape');assert page.locator('#portal-links').is_hidden();print(w,'text menu',errors);assert not errors
  page.close();page=b.new_page(viewport={'width':w,'height':h});page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((Path(__file__).resolve().parents[1]/'preview-login.html').read_text());page.locator('[data-flip=register]').click();page.wait_for_timeout(950);assert page.locator('#core').evaluate("e=>e.classList.contains('register')");page.locator('[data-flip=login]').click();page.wait_for_timeout(950);page.locator('.front .submit').click();page.wait_for_timeout(1700);assert page.locator('#stage').evaluate("e=>e.classList.contains('entered')");page.screenshot(path=f'portal_login_{w}.png');assert not errors,errors;print(w,'login',errors);page.close()
 b.close()
