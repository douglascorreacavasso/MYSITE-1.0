"""Gera evidência real: original histórico, réplica CIS nativa e revisão atual.
Apenas servidores locais; não substitui nenhuma página do site original.
"""
import argparse
import functools
import http.server
import json
import os
import sys
import threading
import traceback
from pathlib import Path
from urllib.parse import quote

from PIL import Image
from playwright.sync_api import sync_playwright

W, H = 1440, 900
BASE = "974fd6cc7cce5c8e75e8dfe28cba7d70e4a1ca77"
CIS = "f1596178d07c30b48116a07520c92e82554aa709"


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def servir(p):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(p)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, "http://127.0.0.1:%d/" % s.server_address[1]


def abrir(browser, url, dest, medidor=None, jogo=False):
    ctx = browser.new_context(viewport={"width": W, "height": H}, device_scale_factor=1,
                              reduced_motion="reduce", service_workers="block")
    page = ctx.new_page()
    erros = []
    page.on("pageerror", lambda ex: erros.append(str(ex)))
    # A comparação não depende de CDNs, APIs ou páginas externas.
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1:", "data:", "blob:")) else r.abort())
    try:
        resp = page.goto(url, wait_until="domcontentloaded", timeout=25000)
        if resp is None or resp.status >= 400:
            raise RuntimeError("HTTP " + str(resp.status if resp else "sem resposta"))
        page.wait_for_load_state("load", timeout=20000)
        page.wait_for_timeout(450)
        if jogo:
            start = page.locator("#start")
            if start.count() and start.first.is_visible():
                start.first.click(timeout=4000)
                page.wait_for_timeout(500)
        if medidor:
            page.add_script_tag(content=medidor)
            page.wait_for_function("document.getElementById('cis-medidas') !== null", timeout=20000)
            med = page.locator("#cis-medidas").evaluate("(e)=>JSON.parse(e.textContent)")
            med["H_foto"] = H
        else:
            med = None
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(dest), timeout=15000)
        return {"url": page.url, "titulo": page.title(), "erros_js": erros,
                "tema_criativo": page.locator("[data-cis-realm]").count()>0, "med": med}
    finally:
        ctx.close()


def capturar(args):
    site_original, site_final, cis = map(lambda p: Path(p).resolve(), (args.original,args.final,args.cis))
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    os.environ["CIS_SAIDAS_DIR"] = str(out / "isolado")
    sys.path.insert(0,str(cis))
    import importar_site as IS
    import analisador as A
    import gerador as G
    import cv2
    # Evita excesso de threads em máquinas de CI.
    cv2.setNumThreads(1)
    audit = json.loads((site_final/"documentos/evidencias-cis/auditoria_cis_paginas.json").read_text(encoding="utf-8"))
    paginas = [p["pagina"] for p in audit["paginas"]]
    assert len(paginas)==27 and len(set(paginas))==27
    medidor = IS.MEDIR.removeprefix("<script>").removesuffix("</script>")
    srv1, original = servir(site_original)
    srv2, final = servir(site_final)
    srv3, clones = servir(out)
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
            for n, route in enumerate(paginas,1):
                if (n-1)%args.shards!=args.shard:
                    continue
                folder=out/f"{n:02d}"
                folder.mkdir(exist_ok=True)
                report={"numero":n,"pagina":route,"original_ref":BASE,"cis_ref":CIS,"revisao_ref":args.ref,"capturas":{}}
                for name,base in (("original",original),("criativa",final)):
                    try:
                        data=abrir(browser,base+quote(route),folder/(name+".png"),
                                   medidor if name=="original" else None,jogo=route=="jogo.html")
                        report["capturas"][name]={k:v for k,v in data.items() if k!="med"}
                        if name=="original":
                            med=data["med"]
                    except Exception as ex:
                        report["capturas"][name]={"erro":str(ex)}
                        traceback.print_exc()
                try:
                    # Mesmos motores do importador do CIS, sem edição manual do HTML produzido.
                    if "erro" in report["capturas"]["original"]:
                        raise RuntimeError("captura original indisponível")
                    replica=folder/"replica"
                    replica.mkdir(exist_ok=True)
                    img=A.ler_imagem(caminho=str(folder/"original.png"))
                    if img.ndim==3 and img.shape[2]==4:
                        img=img[:,:,:3]
                    an=A.analisar(img,usar_visao=False)
                    medidos=IS.elementos_medidos(med)
                    an=IS.juntar(an,medidos)
                    # Classificação dinâmica do documento original; o HTML do clone continua gerado pelo CIS.
                    an.setdefault("avisos",[]).append("Comparativo de viewport: %d elementos medidos."%len(medidos))
                    G.gerar_site(img,an,str(replica),{"titulo":med.get("titulo") or route})
                    data=abrir(browser,clones+f"{n:02d}/replica/index.html",folder/"cis.png")
                    report["capturas"]["cis"]={k:v for k,v in data.items() if k!="med"}
                    report["elementos_cis"]=len(medidos)
                except Exception as ex:
                    report["capturas"]["cis"]={"erro":str(ex)}
                    traceback.print_exc()
                (folder/"manifesto.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
                print("CAPTURA",n,route,{k:"erro" not in v for k,v in report["capturas"].items()},flush=True)
            browser.close()
    finally:
        for s in (srv1,srv2,srv3):
            s.shutdown()


def documento(args):
    from reportlab.pdfgen import canvas
    from reportlab.lib.pagesizes import A3
    from reportlab.lib.colors import HexColor
    from reportlab.lib.utils import ImageReader
    import fitz
    src=Path(args.out)
    output=Path(args.pdf)
    output.parent.mkdir(parents=True,exist_ok=True)
    c=canvas.Canvas(str(output),pagesize=A3)
    c.setTitle("MySite - Comparativo de 27 páginas: original, CIS e revisão")
    c.setAuthor("Douglas Corrêa Cavasso - projeto MySite")
    w,h=A3
    gold=HexColor("#C8A477")
    manifests=[]
    n_imgs=0
    for n in range(1,28):
        files=list(src.rglob(f"{n:02d}/manifesto.json"))
        if len(files)!=1:
            raise RuntimeError(f"manifesto {n}: {len(files)} ocorrências")
        f=files[0]; data=json.loads(f.read_text(encoding="utf-8"));manifests.append(data)
        c.setFillColor(HexColor("#130e20"));c.rect(0,0,w,h,stroke=0,fill=1)
        c.setFillColor(gold);c.setFont("Helvetica-Bold",14);c.drawString(30,h-31,"MYSITE  /  COMPARATIVO DE RESTAURAÇÃO E DESIGN")
        c.setFillColor(HexColor("#F5EBDD"));c.setFont("Helvetica-Bold",21);c.drawString(30,h-59,f"{n:02d} / 27   {data['pagina']}")
        c.setFont("Helvetica",10);c.drawString(30,h-77,"Original histórico  •  réplica automática CIS  •  revisão criativa funcional")
        c.setStrokeColor(gold);c.line(30,h-88,w-30,h-88)
        start=h-101;slot=340
        labels=[("original","01  ORIGINAL - commit anterior à camada CIS"),("cis","02  CIS SOZINHO - saída do motor de reconstrução"),("criativa","03  REVISÃO CRIATIVA - código atual do MySite")]
        for idx,(key,label) in enumerate(labels):
            y=start-idx*slot
            c.setFillColor(gold);c.setFont("Helvetica-Bold",12);c.drawString(30,y-12,label)
            img=f.parent/(key+".png")
            info=data["capturas"].get(key,{})
            if img.exists() and "erro" not in info:
                with Image.open(img) as im:
                    iw,ih=im.size
                    scale=min((w-68)/iw,310/ih)
                    dw,dh=iw*scale,ih*scale
                    c.drawImage(ImageReader(im.convert("RGB")),(w-dw)/2,y-24-dh,dw,dh)
                n_imgs+=1
            else:
                c.setFillColor(HexColor("#322338"));c.rect(30,y-320,w-60,294,fill=1,stroke=0)
                c.setFillColor(HexColor("#F5EBDD"));c.setFont("Helvetica",14);c.drawString(45,y-58,"CAPTURA INDISPONÍVEL - não substituída por imagem simulada")
        c.setFillColor(HexColor("#CDBCC9"));c.setFont("Helvetica",9)
        c.drawString(30,31,"Viewport 1440 x 900. Capturas reais de Chromium; a réplica CIS pode não preservar funções dinâmicas.")
        c.drawString(30,18,"Original "+data["original_ref"][:12]+"  |  CIS "+data["cis_ref"][:12]+"  |  Revisão "+data["revisao_ref"][:12])
        c.showPage()
    c.save()
    # Renderiza e valida as 27 páginas; contabiliza imagens reais, não placeholders.
    doc=fitz.open(output)
    assert len(doc)==27
    preview=output.parent/"preflight"
    preview.mkdir(exist_ok=True)
    for i,p in enumerate(doc):
        assert p.rect.width>0 and p.rect.height>0
        pix=p.get_pixmap(matrix=fitz.Matrix(.55,.55),alpha=False)
        if i in (0,11,24,26):
            pix.save(preview/f"pagina-{i+1:02d}.png")
    summary={"paginas":len(doc),"prints":n_imgs,"previstos":81,"manifestos":manifests}
    (output.parent/"manifesto-completo.json").write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding="utf-8")
    print("TOTAL_PDF",len(doc),"PRINTS_REAIS",n_imgs)
    if n_imgs!=81:
        raise RuntimeError("Documento parcial: faltam capturas; veja manifesto.")


if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("acao",choices=["capturar","documento"])
    p.add_argument("--original")
    p.add_argument("--final")
    p.add_argument("--cis")
    p.add_argument("--out",required=True)
    p.add_argument("--pdf")
    p.add_argument("--ref",default="desconhecido")
    p.add_argument("--shard",type=int,default=0)
    p.add_argument("--shards",type=int,default=1)
    a=p.parse_args()
    (capturar if a.acao=="capturar" else documento)(a)
