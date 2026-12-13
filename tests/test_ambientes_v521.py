"""Smoke test of shared V5.21 controls; preserve protected pages' layout."""
from pathlib import Path
import functools,threading,http.server,json,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
def main():
 audit=json.loads((ROOT/'documentos/evidencias-cis/auditoria_cis_paginas.json').read_text())
 routes=[x['pagina'] for x in audit['paginas']]
 assert len(routes)==len(set(routes))==27
 for route in routes:
  assert (ROOT/route).is_file(),route
  if route!='PHP/login.html':
   assert 'cis-enhancements.js' in (ROOT/route).read_text(encoding='utf-8'),route
 print('ROTAS_CONFERIDAS',len(routes))
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{server.server_port}/'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(args=['--no-sandbox'])
   ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) or r.request.url.startswith(('data:','blob:')) else r.abort())
   for route in ('alquimia.html','grimorio.html','jogo.html','legado-v21/teatro.html'):
    p=ctx.new_page();p.goto(base+route,wait_until='domcontentloaded')
    p.wait_for_selector('#cis-access',state='attached')
    btn=p.locator('#cis-access > button')
    btn.evaluate('(e)=>e.click()')
    panel=p.locator('#cis-access-panel')
    assert not panel.evaluate('(e)=>e.hidden'),route
    toggle=panel.locator('[data-cis-action="contrast"]')
    before=toggle.get_attribute('aria-pressed')
    assert before in ('true','false'),route
    toggle.evaluate('(e)=>e.click()')
    p.wait_for_function("(v)=>document.querySelector('[data-cis-action=contrast]').getAttribute('aria-pressed')!==v",arg=before)
    p.evaluate("document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))")
    assert panel.evaluate('(e)=>e.hidden'),route
    print('CONTROLES_APROVADOS',route,flush=True)
    p.close()
   for route in ('textos.html','galeria-classica.html','LOJA%20DE%20PRODUTOS.html'):
    p=ctx.new_page();p.goto(base+route,wait_until='domcontentloaded')
    if route=='textos.html':
     assert p.locator('script[src*="cis-enhancements.js"]').count()==0,route
    else:
     p.wait_for_selector('#cis-access',state='attached')
     assert p.locator('[data-cis-action=contrast]').get_attribute('aria-pressed') is None,route
    print('PAGINA_PRESERVADA',route,flush=True);p.close()
   browser.close()
 finally:server.shutdown()
if __name__=='__main__':main()
