"""MYSITE RSS/Atom aggregator. Python 3.10+, standard library only."""
import os, concurrent.futures, datetime, email.utils, html, http.server, json, pathlib, re, threading, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parent
SOURCES=json.loads((ROOT/'data/sources.json').read_text(encoding='utf-8'))
SEED=json.loads((ROOT/'data/seed.json').read_text(encoding='utf-8'))
CACHE=ROOT/'data/news-cache.json'; LOCK=threading.Lock(); DATA={'items':SEED,'live':False,'updated':'','sources':[]}
class Plain(HTMLParser):
 def __init__(self): super().__init__(convert_charrefs=True); self.out=[]; self.skip=0
 def handle_starttag(self,t,a):
  if t in ('script','style'): self.skip+=1
  elif t in ('p','br','div','li'): self.out.append(' ')
 def handle_endtag(self,t):
  if t in ('script','style'): self.skip=max(0,self.skip-1)
  elif t in ('p','div','li'): self.out.append(' ')
 def handle_data(self,d):
  if not self.skip:self.out.append(d)
def plain(s,limit):
 p=Plain();p.feed(s or '');out=' '.join(''.join(p.out).split());return out if len(out)<=limit else out[:limit].rsplit(' ',1)[0]+'…'
def tag(e):return e.tag.split('}')[-1].lower()
def field(e,*names):
 for name in names:
  for c in e:
   if tag(c)==name:
    val=''.join(c.itertext()).strip()
    if val:return val
 return ''
def canonical(u):
 p=urllib.parse.urlsplit(u)
 if p.scheme not in ('http','https') or not p.hostname:return ''
 return urllib.parse.urlunsplit((p.scheme,p.netloc,p.path,urllib.parse.urlencode([(k,v) for k,v in urllib.parse.parse_qsl(p.query,keep_blank_values=True) if not k.startswith('utm_') and k not in ('fbclid','gclid')]),''))
def parse(raw,source):
 if b'<!DOCTYPE' in raw.upper() or b'<!ENTITY' in raw.upper():raise ValueError('DTD/entity rejected')
 root=ET.fromstring(raw); out=[]
 for e in root.iter():
  if tag(e) not in ('entry','item'):continue
  title=plain(field(e,'title'),400);link=field(e,'link')
  for c in e:
   if tag(c)=='link' and c.attrib.get('rel','alternate')=='alternate' and c.attrib.get('href'):link=c.attrib['href'];break
  url=canonical(urllib.parse.urljoin(source['feed'],link)) if link else ''
  if not title or not url:continue
  date=field(e,'pubdate','published','updated','date'); day=''
  try:day=email.utils.parsedate_to_datetime(date).date().isoformat()
  except (ValueError,TypeError,OverflowError):
   try:day=datetime.datetime.fromisoformat(date.replace('Z','+00:00')).date().isoformat()
   except ValueError:pass
  # only publisher-provided descriptions, not full scraped articles
  desc=plain(field(e,'description','summary'),650)
  out.append(dict(category=source['category'],source=source['source'],date=day,title=title,summary=desc,url=url))
  # Only publisher-supplied RSS/Atom image URLs (not enclosures for audio/video).
  for child in e.iter():
   kind=tag(child); typ=child.attrib.get('type',''); medium=child.attrib.get('medium','')
   if kind=='thumbnail' or (kind in ('content','enclosure','link') and (typ.startswith('image/') or medium=='image')):
    image=urllib.parse.urljoin(source['feed'],child.attrib.get('url') or child.attrib.get('href') or '')
    if image.startswith('https://') and urllib.parse.urlsplit(image).hostname and image!=source['feed']:
     out[-1]['image']=image;break
  if len(out)>=100:break
 return out
# Only explicitly permitted, original government editorial text is ingested here.
# No paywall bypass; fail closed if the article body or licence cannot be identified.
GOV_LICENSE='https://creativecommons.org/licenses/by-nd/3.0/'
class ArticleBody(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True);self.stack=[];self.capture=False;self.finished=False;self.parts=[];self.license=False;self.author='';self.skip=0;self.ab=False
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='a' and 'creativecommons.org/licenses/by-nd/3.0' in a.get('href',''):self.license=True
  if t=='meta' and a.get('name','').lower()=='author':self.author=a.get('content','')
  if t in ('br','img','meta','link','input','hr','source','wbr','area','base','embed','param','track','col'):
   if self.capture and t in ('br','hr'):self.parts.append('\n')
   return
  if not self.capture and not self.finished and (a.get('id')=='parent-fieldname-text' or a.get('itemprop')=='articleBody' or (self.ab and ('field-name-body' in a.get('class','').split() or 'noticia-conteudo' in a.get('class','').split() or 'article-body' in a.get('class','').split()))):
   self.capture=True;self.stack=[]
  if self.capture:
   self.stack.append(t)
   if t in ('script','style','iframe','button','noscript'):self.skip+=1
   elif not self.skip and t in ('p','h2','h3','h4','li','blockquote','div'):self.parts.append('\n\n')
 def handle_startendtag(self,t,attrs):
  if t in ('br','img','meta','link','input','hr','source','wbr','area','base','embed','param','track','col'):self.handle_starttag(t,attrs)
  else:self.handle_starttag(t,attrs);self.handle_endtag(t)
 def handle_endtag(self,t):
  if not self.capture or t not in self.stack:return
  if t in ('script','style','iframe','button','noscript'):self.skip=max(0,self.skip-1)
  elif not self.skip and t in ('p','h2','h3','h4','li','blockquote','div'):self.parts.append('\n\n')
  i=len(self.stack)-1-self.stack[::-1].index(t);self.stack=self.stack[:i]
  if not self.stack:self.capture=False;self.finished=True
 def handle_data(self,d):
  if self.capture and not self.skip:self.parts.append(d)
 def text(self):
  return '\n\n'.join(' '.join(p.split()) for p in re.split(r'\n\s*\n',''.join(self.parts)) if p.strip())

def full_gov(raw,source,url):
 if not source.get('full_prefix') or not url.startswith(source['full_prefix']):return None
 parser=ArticleBody();parser.feed(raw);body=parser.text()
 # The complete selected body must close, carry the source's explicit licence and not be a teaser.
 if not parser.finished or not parser.license or len(body)<350 or len(body)>250000 or body.rstrip().endswith(('…','...')):return None
 if re.search(r'\b(?:Agência Reuters|Associated Press|France-Presse|Agência EFE|Reuters|conteúdo de terceiros|direitos reservados)\b',body,re.I):return None
 return {'fullText':body,'fullStatus':'complete','rights':'Texto da fonte original, CC BY-ND 3.0: '+GOV_LICENSE,'author':parser.author or source['source']}

def full_agencia(raw,source,url):
 if not url.startswith('https://agenciabrasil.ebc.com.br/') or '/noticia/' not in url:return None
 if re.search(r'proibid[ao]\s+(?:a\s+)?reprodu[cç][aã]o\s+(?:deste|desse)\s+conte[uú]do',plain(raw,4000000),re.I):return None
 parser=ArticleBody();parser.ab=True;parser.feed(raw);body=parser.text()
 if not parser.finished or len(body)<350 or body.endswith(('…','...')):return None
 if not parser.author or re.search(r'Reuters|Associated Press|France-Presse|Agência EFE|Lusa|Sputnik',parser.author,re.I):return None
 if re.search(r'Agência Reuters|Associated Press|France-Presse|Agência EFE',body,re.I):return None
 return {'fullText':body,'fullStatus':'complete','author':parser.author,'rights':'Agência Brasil — reprodução jornalística com crédito: https://agenciabrasil.ebc.com.br/sobre'}

def fetch_full(a,source):
 ab=source.get('source','').startswith('Agência Brasil')
 if ab and os.environ.get('MYSITE_EBC_JORNALISTICO')!='1':return a
 prefix='https://agenciabrasil.ebc.com.br/' if ab else source.get('full_prefix','')
 if not prefix or not a['url'].startswith(prefix):return a
 try:
  # Restrict redirection to the configured publisher; no arbitrary proxy.
  class RestrictedRedirect(urllib.request.HTTPRedirectHandler):
   def redirect_request(self,req,fp,code,msg,headers,newurl):
    if not newurl.startswith(prefix):raise ValueError('redirect outside publisher')
    return super().redirect_request(req,fp,code,msg,headers,newurl)
  opener=urllib.request.build_opener(RestrictedRedirect())
  req=urllib.request.Request(a['url'],headers={'User-Agent':'MYSITE/1.5 licensed news reader','Accept':'text/html'})
  with opener.open(req,timeout=8) as f:
   if not f.geturl().startswith(prefix):return a
   raw=f.read(3_000_001)
   if len(raw)>3_000_000:return a
   result=(full_agencia if ab else full_gov)(raw.decode(f.headers.get_content_charset() or 'utf-8',errors='strict'),source,a['url'])
  if result:a.update(result)
 except Exception:pass
 return a

def collect(s):
 try:
  req=urllib.request.Request(s['feed'],headers={'User-Agent':'MYSITE/1.1 RSS reader (public feed; no paywall bypass)','Accept':'application/rss+xml, application/atom+xml, application/xml, text/xml'})
  with urllib.request.urlopen(req,timeout=8) as f:raw=f.read(2_000_001)
  if len(raw)>2_000_000:raise ValueError('feed too large')
  a=parse(raw,s)
  if s.get('full_prefix') or s.get('source','').startswith('Agência Brasil'):
   # Fetch a bounded batch per refresh; keep permitted texts cached.
   with LOCK: previous={x['url']:x for x in DATA['items'] if x.get('fullStatus')=='complete'}
   for item in a[:20]:
    old=previous.get(item['url'])
    if old:item.update({k:old[k] for k in ('fullText','fullStatus','rights','author') if k in old})
    else:fetch_full(item,s)
  return a,{'source':s['source'],'count':len(a),'full':sum(x.get('fullStatus')=='complete' for x in a),'status':'ok' if a else 'empty'}
 except Exception as e:return [],{'source':s['source'],'count':0,'status':type(e).__name__}
def refresh():
 global DATA
 while True:
  with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool: results=list(pool.map(collect,SOURCES))
  new=[a for items,_ in results for a in items]; stats=[s for _,s in results]
  with LOCK:
   merged={a['url']:a for a in DATA['items']};
   for a in new:
    old=merged.get(a['url'],{})
    if old.get('fullStatus')=='complete' and not a.get('fullText'):a={**a,**{k:old[k] for k in ('fullText','fullStatus','rights','author') if k in old}}
    merged[a['url']]=a
   DATA={'items':sorted(merged.values(),key=lambda a:a.get('date',''),reverse=True)[:1800],'live':bool(new),'updated':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sources':stats}
   try:tmp=CACHE.with_suffix('.tmp');tmp.write_text(json.dumps(DATA,ensure_ascii=False),encoding='utf-8');tmp.replace(CACHE)
   except OSError:pass
  time.sleep(900)
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(ROOT),**k)
 def do_GET(self):
  p=urllib.parse.urlsplit(self.path).path
  if p=='/api/news':
   with LOCK:body=json.dumps(DATA,ensure_ascii=False).encode()
   self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(body);return
  if p=='/PHP/login.php':self.path='/PHP/login.html'
  if p in ('/server.py','/data/news-cache.json') or p.startswith('/.'):self.send_error(404);return
  super().do_GET()
if __name__=='__main__':
 import argparse
 a=argparse.ArgumentParser();a.add_argument('--port',type=int,default=8000);a.add_argument('--host',default='127.0.0.1');a.add_argument('--no-refresh',action='store_true');args=a.parse_args()
 try:
  saved=json.loads(CACHE.read_text(encoding='utf-8'));DATA=saved;DATA['live']=False;known={x['url']:x for x in DATA['items']};known.update({x['url']:x for x in SEED if x.get('fullStatus')=='complete' and not known.get(x['url'],{}).get('fullText')});DATA['items']=list(known.values())
 except (OSError,ValueError):pass
 if not args.no_refresh:threading.Thread(target=refresh,daemon=True).start()
 print(f'MYSITE: http://{args.host}:{args.port}',flush=True);http.server.ThreadingHTTPServer((args.host,args.port),Handler).serve_forever()
