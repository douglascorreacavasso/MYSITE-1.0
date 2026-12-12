from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT.parent
if __name__=="__main__":
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  for w,h in [(1440,900),(390,844)]:
   page=b.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content((ROOT/'preview-galeria.html').read_text());page.wait_for_timeout(1600)
   cards=page.locator('.piece');assert cards.count()==(14 if w>600 else 7)
   first=cards.first;idx=first.get_attribute('data-index');cat=first.get_attribute('data-category');pos=first.evaluate('e=>getComputedStyle(e).transform');page.wait_for_timeout(400);assert pos!=first.evaluate('e=>getComputedStyle(e).transform')
   page.screenshot(path=str(OUT/f'MYSITE_2_1_prisma_{w}.png'))
   # At least one opaque layer remains throughout crossfade and category stays fixed.
   page.wait_for_timeout(600);assert first.evaluate("e=>[...e.querySelectorAll('.image')].some(i=>Number(getComputedStyle(i).opacity)>.98)");page.wait_for_timeout(1500);assert idx!=first.get_attribute('data-index');assert cat==first.get_attribute('data-category')
   first.click(force=True);assert page.locator('#viewer').is_visible();src=page.locator('#viewer img').get_attribute('src');page.locator('#next').click();assert src!=page.locator('#viewer img').get_attribute('src');page.locator('#close').click()
   page.locator('#gallery-mode').click();assert page.locator('body').get_attribute('data-gallery-mode')=='classic';assert cards.count()==(12 if w>600 else 7);page.wait_for_timeout(1250);page.screenshot(path=str(OUT/f'MYSITE_2_1_classica_{w}.png'))
   assert page.locator('.radiance').evaluate("e=>getComputedStyle(e).visibility")=='hidden'
   page.locator('#eye-toggle').click();page.wait_for_timeout(1350);assert page.locator('body').evaluate("e=>e.classList.contains('mystic-wind')");assert page.locator('.radiance').evaluate("e=>getComputedStyle(e).visibility")=='visible';assert page.locator('.portal-link').count()==14;assert page.locator('.piece svg').first.evaluate('e=>getComputedStyle(e).animationName')=='paper-wind';page.screenshot(path=str(OUT/f'MYSITE_2_1_olho_{w}.png'))
   page.keyboard.press('Escape');assert page.locator('.radiance').evaluate("e=>getComputedStyle(e).visibility")=='hidden';assert not page.locator('body').evaluate("e=>e.classList.contains('mystic-wind')");assert not errors,errors;print(w,'gallery pass',flush=True);page.close()
  for w,h in [(1280,800),(390,844)]:
   page=b.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((ROOT/'preview-login.html').read_text());page.locator('[data-flip=register]').click();page.wait_for_timeout(1000);assert page.locator('#core').evaluate("e=>e.classList.contains('register')");page.locator('[data-flip=login]').click();page.wait_for_timeout(950);page.locator('.front .submit').click();page.wait_for_timeout(1600);assert page.locator('#stage').evaluate("e=>e.classList.contains('entered')");assert page.locator('.pyramid').is_visible();page.screenshot(path=str(OUT/f'MYSITE_2_1_login_{w}.png'));assert not errors,errors;print(w,'login pass',flush=True);page.close()
  b.close()
