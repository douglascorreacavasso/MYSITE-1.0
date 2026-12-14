"""Regressão do portal: mesmas formas no desktop e no celular, sem grade."""
import math
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("PORTAL_CAPTURAS","capturas-portal"))
OUT.mkdir(parents=True,exist_ok=True)


def snapshot(page):
    return page.evaluate("""() => {
      const nav=document.querySelector('#magic-portal'), eye=document.querySelector('#eye-toggle');
      const r=eye.getBoundingClientRect(), p=nav.getBoundingClientRect();
      return {w:p.width,h:p.height,x:r.x+r.width/2,y:r.y+r.height/2,
        revision:nav.dataset.portalRevision,version:nav.dataset.portalVersion,compact:nav.classList.contains('orbit-compact518'),eyeW:r.width,eyeH:r.height,font:parseFloat(getComputedStyle(nav.querySelector('.portal-label')).fontSize),planeW:parseFloat(nav.querySelector('.portal-plane').style.width),planeH:parseFloat(nav.querySelector('.portal-plane').style.height),
        layout:getComputedStyle(document.querySelector('#portal-links')).display,
        pagination:getComputedStyle(document.querySelector('.portal-pages51')).display,
        aberto:!eye.querySelector('.css-eye').classList.contains('is-closed'),
        outline:getComputedStyle(document.querySelector('#portal-outline')).display,
        links:[...nav.querySelectorAll('.portal-link:not([hidden])')].map(e=>({
          clip:getComputedStyle(e).clipPath,href:e.href
        })),
        polys:[...nav.querySelectorAll('#portal-outline polygon')].filter(e=>e.style.display!=='none').map(e=>e.getAttribute('points').split(' ').map(q=>q.split(',').map(Number)))};
    }""")


def check(s, compact, expected):
    assert s["version"]=="5.20" and s["revision"]=="mobile16" and not s["compact"],s
    m=min(s["w"],s["h"])
    assert abs(s["eyeW"]/m-.2)<.005 and abs(s["eyeH"]/m-.18333333)<.005,s
    assert (7<=s["font"]<=11.1) if compact else abs(s["font"]/m-.01333333)<.001,s
    assert abs(s["planeW"]/m-2.16)<.005 and abs(s["planeH"]/m-1.35)<.005,s
    assert s["layout"]=="block" and s["outline"]!="none" and s["pagination"]=="none",s
    assert s["aberto"],s
    assert abs(s["x"]-s["w"]/2)<2 and abs(s["y"]-s["h"]/2)<2,s
    assert len(s["links"])==len(s["polys"])==expected,s
    assert all(q["clip"].startswith("polygon(") for q in s["links"]),s
    for pts in s["polys"]:
        assert len(pts)==3,pts
        assert all(-1<=x<=s["w"]+1 and -1<=y<=s["h"]+1 for x,y in pts),pts
        area=abs(sum(pts[i][0]*pts[(i+1)%3][1]-pts[(i+1)%3][0]*pts[i][1] for i in range(3)))/2
        assert area>0.006*min(s['w'],s['h'])**2,pts
        cx=sum(p[0] for p in pts)/3;cy=sum(p[1] for p in pts)/3
        assert math.hypot(cx-s["x"],cy-s["y"])>0.20*min(s['w'],s['h']),pts


def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/"
    url=os.environ.get("PORTAL_BASE_URL",url).rstrip("/")+"/"
    try:
        with sync_playwright() as pw:
            engine=os.environ.get("PORTAL_ENGINE","chromium")
            browser=getattr(pw,engine).launch(args=["--no-sandbox"] if engine=="chromium" else [])
            for name,w,h,touch,reduce in [
                ("desktop",1440,900,False,False),
                ("celular-320",320,568,True,False),
                ("celular-390",390,844,True,False),
                ("celular-paisagem",844,390,True,False),
                ("tablet",768,1024,True,False),
                ("retrato-829",829,925,True,False),
                ("movimento-reduzido",390,844,True,True),
            ]:
                context=browser.new_context(viewport={"width":w,"height":h},is_mobile=touch,has_touch=touch,device_scale_factor=1,service_workers="block",reduced_motion="reduce" if reduce else "no-preference")
                page=context.new_page()
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.route("**/*",lambda r:r.continue_() if r.request.url.startswith((url,"data:","blob:")) else r.abort())
                page.goto(url+"portal-v520.html",wait_until="domcontentloaded",timeout=30000)
                assert page.locator('meta[name="mysite-version"]').get_attribute("content")=="5.20"
                assert page.locator('script[src^="js/portal-v520.js"]').count()==1
                page.evaluate("""()=>{localStorage.setItem('mysite-portal-sound51','off');localStorage.setItem('mysite-haptic51','off')}""")
                page.locator("#start51").click()
                page.wait_for_selector("#magic-portal.open")
                s=snapshot(page);check(s,touch,17)
                page.wait_for_timeout(500)
                s=snapshot(page);check(s,touch,17)
                # Measure movement before screenshot: WebKit capture can throttle animation frames.
                if not reduce:
                    page.wait_for_function("""p=>{const a=document.querySelector('#portal-outline polygon').getAttribute('points').split(' ')[0].split(',').map(Number);return Math.hypot(a[0]-p[0],a[1]-p[1])>1}""",arg=s["polys"][0][0],polling=100,timeout=3000)
                else:
                    page.wait_for_timeout(450)
                s2=snapshot(page);check(s2,touch,17)
                page.screenshot(path=str(OUT/(name+".png")))
                distance=math.dist(s["polys"][0][0],s2["polys"][0][0])
                assert distance<.1 if reduce else distance>1,(name,distance)
                # Same normalized inner/outer radii as the desktop composition.
                radii=[]
                for pts in s2["polys"]:
                    x=sum(p[0] for p in pts)/3
                    y=sum(p[1] for p in pts)/3
                    radii.append(math.hypot(x-s2["x"],y-s2["y"])/min(w,h))
                assert all(abs(r-.235-.073*.1066666667)<.006 for r in radii[:6]),radii
                assert all(abs(r-.40-.085*.1066666667)<.006 for r in radii[6:]),radii
                assert len({q["href"] for q in s2["links"]})==17
                assert page.locator("#portal-links iframe").count()==0
                if touch:
                    page.locator(".portal-pause").click()
                    before=snapshot(page)
                    page.wait_for_timeout(250)
                    after=snapshot(page)
                    assert math.dist(before["polys"][0][0],after["polys"][0][0])<.1
                    hits=page.evaluate("""()=>[...document.querySelectorAll(\'#portal-outline polygon\')].map((p,i)=>{const q=p.getAttribute(\'points\').split(\' \').map(s=>s.split(\',\').map(Number));const x=q.reduce((a,b)=>a+b[0],0)/3,y=q.reduce((a,b)=>a+b[1],0)/3;return document.elementFromPoint(x,y)?.closest(\'.portal-link\')===document.querySelectorAll(\'.portal-link\')[i]})""")
                    assert all(hits),(name,hits)
                    page.locator(".portal-pause").click()
                if name=="celular-390":
                    page.set_viewport_size({"width":844,"height":390})
                    page.wait_for_timeout(300)
                    check(snapshot(page),True,17)
                    page.screenshot(path=str(OUT/"celular-rotacao.png"))
                if touch:
                    page.locator(".portal-pause").click()
                    q=snapshot(page);pts=q["polys"][0]
                    x=sum(a[0] for a in pts)/3;y=sum(a[1] for a in pts)/3
                    page.touchscreen.tap(x,y)
                    page.wait_for_url("**/textos.html",timeout=10000)
                assert not errors,(name,errors)
                print("APROVADO",name,"movimento_px",round(distance,2),flush=True)
                context.close()
            browser.close()
    finally:
        server.shutdown()

if __name__=="__main__":
    main()
