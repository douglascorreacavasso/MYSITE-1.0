"""Browser regression: actual canvas, storage and controls, not a fake DOM."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'capturas-masmorra'
KEY = 'mysite-expedicao-ativa-v1'

def saved(page):
    return page.evaluate("(k)=>JSON.parse(localStorage.getItem(k))", KEY)

def main():
    OUT.mkdir(exist_ok=True)
    server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as pw:
            engine=os.environ.get('PORTAL_ENGINE','chromium')
            browser=getattr(pw,engine).launch()
            for name,w,h,touch in [('desktop',1440,900,False),('mobile320',320,568,True),('mobile390',390,844,True),('landscape',844,390,True)]:
                context=browser.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=1,service_workers='block',reduced_motion='reduce')
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.route('**/*',lambda r:r.continue_() if r.request.url.startswith((url,'data:','blob:')) else r.abort())
                page.goto(url+'masmorra.html?seed=browser-'+name+'&level=1&layout=chambers')
                page.wait_for_function("(k)=>!!localStorage.getItem(k)",arg=KEY)
                assert saved(page)['seed']=='browser-'+name
                assert page.locator('#quality').input_value()==('eco' if touch else 'normal')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                def click(selector):
                    element=page.locator(selector)
                    (element.tap if touch else element.click)()
                for _ in range(4):
                    d=page.evaluate("""k=>{const r=JSON.parse(localStorage.getItem(k)),b=Arquitetura.generate(r.seed,r.level,Masmorra.generate,r.layout),m=Segredos.apply(b,Segredos.build(b),r.opened);return Perspectiva.hint(m,r.state)}""",KEY)
                    direction={(0,-1):'up',(0,1):'down',(-1,0):'left',(1,0):'right'}[tuple(d)]
                    before=saved(page)['state']['steps']
                    click('[data-dir="'+direction+'"]')
                    assert saved(page)['state']['steps']==before+1
                click('#mode-3d')
                assert page.locator('#board').get_attribute('data-mode')=='3d'
                assert page.locator('#board').evaluate('(e)=>e.width')==(240 if touch else 480)
                click('#hint')
                assert 'Dica:' in page.locator('#stats').inner_text()
                click('[data-dir="right"]')
                before=saved(page)
                page.reload()
                assert saved(page)['state']==before['state']
                assert saved(page)['heading']==before['heading']
                assert page.locator('#board').get_attribute('data-mode')=='3d'
                page.locator('#board').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/(name+'-3d.png')))
                if name=='mobile390':
                    page.set_viewport_size({'width':844,'height':390})
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                click('#mode-map')
                assert page.locator('#board').get_attribute('data-mode')=='map'
                page.locator('#board').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/(name+'-map.png')))
                page.goto(url+'santuario.html')
                assert page.locator('#shrine-room').is_hidden()
                page.evaluate("""()=>{const raw={};for(const r of Rotas.routes.slice(0,3))for(const t of r.tasks){for(const k of t.keys||[])raw[k]=true;for(let j=0;j<t.total&&t.prefixes;j++)raw[t.prefixes[0]+j]=true}localStorage.setItem('mysite-v22-discoveries',JSON.stringify(raw))}""")
                page.reload()
                assert page.locator('#shrine-room').is_visible()
                assert page.locator('#shrine-reward').is_hidden()
                click('[data-symbol="sun"]')
                assert 'apagou' in page.locator('#shrine-feedback').inner_text()
                for symbol in ('moon','key','sun'):
                    click('[data-symbol="'+symbol+'"]')
                assert page.locator('#shrine-reward').is_visible()
                page.reload()
                assert page.locator('#shrine-reward').is_visible()
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                page.locator('#shrine-reward').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/(name+'-santuario.png')))
                page.goto(url+'codice.html')
                assert page.locator('#route-summary').inner_text().startswith('3/5')
                page.goto(url+'abismo.html')
                assert page.locator('#abyss-down').is_disabled()
                assert page.locator('#abyss-up').is_disabled()
                page.evaluate("""()=>{const B=AbismoFactory(Masmorra,Arquitetura),ms=B.maps('abismo'),s=B.initial('abismo',ms);while(!B.stairs(ms,s).down){const d=Perspectiva.hint(ms[0],s.floors[0]);Object.assign(s,B.move(ms,s,...d))}localStorage.setItem(B.key,JSON.stringify(s))}""")
                page.reload()
                assert page.locator('#abyss-down').is_enabled()
                click('#abyss-down')
                assert 'Pavimento 2/3' in page.locator('#abyss-status').inner_text()
                click('#abyss-up')
                assert 'Pavimento 1/3' in page.locator('#abyss-status').inner_text()
                click('#abyss-down')
                page.reload()
                assert 'Pavimento 2/3' in page.locator('#abyss-status').inner_text()
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                page.locator('#abyss-board').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/(name+'-abismo.png')))
                click('#abyss-3d')
                assert page.locator('#abyss-board').get_attribute('data-mode')=='3d'
                assert page.locator('#abyss-board').evaluate('(e)=>e.width')==(240 if touch else 480)
                before=page.evaluate("JSON.parse(localStorage.getItem('mysite-abismo-v1'))")
                click('[data-dir="right"]')
                after=page.evaluate("JSON.parse(localStorage.getItem('mysite-abismo-v1'))")
                assert after['floors']==before['floors']
                assert after['view']['headings'][1]==(before['view']['headings'][1]+1)%4
                page.reload()
                assert page.locator('#abyss-board').get_attribute('data-mode')=='3d'
                assert page.evaluate("JSON.parse(localStorage.getItem('mysite-abismo-v1'))")['view']==after['view']
                page.locator('#abyss-board').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/(name+'-abismo-3d.png')))
                click('#abyss-up')
                assert 'Pavimento 1/3' in page.locator('#abyss-status').inner_text()
                click('#abyss-down')
                assert 'Pavimento 2/3' in page.locator('#abyss-status').inner_text()
                page.emulate_media(reduced_motion='no-preference')
                click('#abyss-up')
                # The destination is committed before the visual animation, including on reload.
                assert page.evaluate("JSON.parse(localStorage.getItem('mysite-abismo-v1')).floor")==0
                page.wait_for_function("()=>!document.querySelector('#abyss-board').hasAttribute('aria-busy')")
                assert page.locator('#abyss-down').is_enabled()
                click('#abyss-down')
                page.reload()
                assert 'Pavimento 2/3' in page.locator('#abyss-status').inner_text()
                assert not page.locator('#abyss-board').get_attribute('aria-busy')
                click('#abyss-map')
                assert page.locator('#abyss-board').get_attribute('data-mode')=='map'
                page.evaluate("""()=>{const B=AbismoFactory(Masmorra,Arquitetura),I=HabitantesAbismo,s=JSON.parse(localStorage.getItem(B.key)),ms=B.maps(s.seed),g=I.build(ms[s.floor],s.floor).guardian,d=I.distances(ms[s.floor],g.p,Infinity,ms[s.floor].exit);while(s.floors[s.floor].pos!==g.p){const m=ms[s.floor],p=s.floors[s.floor].pos,delta=Perspectiva.axes.find(([dx,dy])=>{const q=p+dx+dy*m.w;return d[q]>=0&&d[q]===d[p]-1});if(!delta)throw Error('no path');Object.assign(s,B.move(ms,s,...delta))}localStorage.setItem(B.key,JSON.stringify(s))}""")
                page.reload()
                assert page.locator('#abyss-encounter').is_visible()
                click('[data-answer="1"]')
                assert 'outra resposta' in page.locator('#abyss-status').inner_text()
                click('[data-answer="0"]')
                assert '1/3' in page.locator('#abyss-inscriptions').inner_text()
                page.reload()
                assert '1/3' in page.locator('#abyss-inscriptions').inner_text()
                assert page.locator('#abyss-encounter button').count()==0
                page.locator('#abyss-encounter').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/(name+'-guardiao.png')))
                before=page.evaluate("JSON.parse(localStorage.getItem('mysite-abismo-v1'))")
                direction=page.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('mysite-abismo-v1')),m=AbismoFactory(Masmorra,Arquitetura).maps(s.seed)[s.floor],p=s.floors[s.floor];return ['up','right','down','left'][Perspectiva.axes.findIndex(d=>Masmorra.move(m,p,...d)!==p)]}""")
                click('[data-dir="'+direction+'"]')
                after=page.evaluate("JSON.parse(localStorage.getItem('mysite-abismo-v1'))")
                assert after['wander'][1]['turn']==before['wander'][1]['turn']+1
                page.reload()
                assert page.evaluate("JSON.parse(localStorage.getItem('mysite-abismo-v1'))")['wander']==after['wander']
                page.goto(url+'codice.html#abismo-conquistas')
                assert page.locator('[data-title="descent"]').inner_text().endswith('Conquistado')
                assert page.locator('#abyss-title-list article').count()==6
                page.locator('#abyss-title-list').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/(name+'-conquistas.png')))
                assert not errors,(name,errors)
                print('APROVADO',engine,name,flush=True)
                context.close()
            browser.close()
    finally:
        server.shutdown()

if __name__=='__main__':
    main()
