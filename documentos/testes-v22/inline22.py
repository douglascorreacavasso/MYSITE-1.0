from pathlib import Path
import re,json,base64
p=Path(__file__).resolve().parents[2]; names=['grimorio','teatro','relogio','herbario','bestiario','catacumbas','alquimia','automatos','jardim','biblioteca']
def data(f):return 'data:image/'+({'webp':'webp','jpg':'jpeg','png':'png'}[f.suffix[1:]])+';base64,'+base64.b64encode(f.read_bytes()).decode()
assets={f.stem:data(f) for f in (p/'imagens/misterios-v22').glob('*.webp')};prev={f.name:data(f) for f in (p/'imagens/portal-previas').glob('*') if f.suffix in ['.jpg','.png']};
def inline(n,standalone=False):
 s=(p/(n+'.html')).read_text().replace('<html lang=', '<html data-standalone="true" lang=')
 s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (p/m[1]).read_text()+'</style>',s)
 s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (p/m[1]).read_text().replace("asset=n=>root+n+'.webp'", "asset=n=>window.roomAssets[n]||root+n+'.webp'")+'</script>',s)
 if standalone:
  setup='window.roomAssets=parent.roomAssets;window.portalPreviews=parent.portalPreviews;window.portalPaths=parent.portalPaths;window.mysiteNavigate=path=>parent.openRoom(path);'
 else:setup='window.roomAssets='+json.dumps({k:v for k,v in assets.items() if k.startswith(n) or k=='grimorio-fundo'})+';window.portalPreviews='+json.dumps({k:v for k,v in prev.items() if k==n+'.jpg'})+';'
 s=s.replace('</head>','<script>'+setup+'</script></head>')
 if standalone:s=s.replace('href="legado-v21/'+n+'.html"','href="#" onclick="return false"').replace('aria-label="Versão anterior"','aria-label="Versão anterior disponível no ZIP"')
 return s
if __name__=='__main__':
 labels=['Grimório','Teatro','Relógio','Herbário','Bestiário','Catacumbas','Alquimia','Autômatos','Jardim','Biblioteca']
 docs={n+'.html':inline(n,True) for n in names}; pack=json.dumps(docs,ensure_ascii=False).replace('</','<\\/')
 html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Os mistérios — V2.2</title><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block;background:#100b13;overflow:hidden}</style><iframe id="view" title="Ambiente interativo" allow="autoplay"></iframe><script>window.roomAssets='+json.dumps(assets)+';window.portalPreviews='+json.dumps(prev)+';window.portalPaths='+json.dumps([[l,n+'.html',n+'.jpg'] for l,n in zip(labels,names)],ensure_ascii=False)+';const docs='+pack+';window.openRoom=function(path){if(!docs[path])return false;document.querySelector("#view").srcdoc=docs[path];return true};openRoom("grimorio.html");</script></html>'
 (p/'preview-misterios.html').write_text(html);Path('/mnt/data/MYSITE_Misterios_2_2.html').write_text(html)
