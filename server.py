"""MYSITE RSS/Atom aggregator. Python 3.10+, standard library only."""
import os, concurrent.futures, datetime, email.utils, html, http.server, json, pathlib, re, threading, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parent
SOURCES=json.loads((ROOT/'data/sources.json').read_text(encoding='utf-8'))
SEED=json.loads((ROOT/'data/seed.json').read_text(encoding='utf-8'))
CACHE=ROOT/'data/news-cache.json'; SNAPSHOT=ROOT/'data/news-live.json'; LOCK=threading.Lock(); REFRESH_LOCK=threading.Lock(); DATA={'items':[],'live':False,'updated':'','sources':[],'collecting':False}; VERSION=2; MIN_WORDS=230; MIN_PARAGRAPHS=5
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
  super().__init__(convert_charrefs=True);self.stack=[];self.capture=False;self.finished=False;self.parts=[];self.license=False;self.author='';self.skip=0;self.ab=False;self.subtitle='';self.published='';self.excluded=[]
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t in ('a','link') and re.match(r'^https?://creativecommons\.org/licenses/by-nd/3\.0(?:/|$)',a.get('href','')):self.license=True
  if t=='meta':
   key=(a.get('name') or a.get('property') or '').lower()
   if key in ('author','article:author'):self.author=a.get('content','')
   if key in ('article:published_time','datepublished','date'):self.published=a.get('content','')
   if key in ('description','og:description'):self.subtitle=a.get('content','')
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

def complete_body(body,summary=''):
 paragraphs=[p for p in body.split('\n\n') if len(p.split())>=12]
 if len(body.split())<MIN_WORDS or len(paragraphs)<MIN_PARAGRAPHS or len(body)>90000:return False
 if body.rstrip().endswith(('…','...','[...]','[…]')):return False
 if re.search(r'(?:continue (?:a )?ler|leia (?:a matéria|o artigo|a notícia) (?:complet[ao]|na íntegra)|assine para (?:ler|continuar)|conteúdo exclusivo para assinantes|read (?:the full|more)|subscribe to continue)\s*[.!…]*$',body,re.I):return False
 if re.search(r'\b(?:Agência Reuters|Associated Press|France-Presse|Agência EFE|Reuters|conteúdo de terceiros|direitos reservados)\b',body,re.I):return False
 if summary and ' '.join(summary.split())==' '.join(body.split()):return False
 return True

def full_gov(raw,source,url):
 if not source.get('full_prefix') or not url.startswith(source['full_prefix']):return None
 parser=ArticleBody();parser.feed(raw);body=parser.text()
 if not parser.finished or not parser.license or not complete_body(body):return None
 if re.search(r'\b(?:reprodução proibida|proibida a reprodução|proibida reprodução)\b',body,re.I):return None
 return {'fullText':body,'fullStatus':'complete','rights':'CC BY-ND 3.0 — '+GOV_LICENSE,'author':parser.author or source['source'],'verified':VERSION,'articleDate':parser.published[:10]}

def full_agencia(raw,source,url):
 if not url.startswith('https://agenciabrasil.ebc.com.br/') or '/noticia/' not in url:return None
 parser=ArticleBody();parser.ab=True;parser.feed(raw);body=parser.text()
 if not parser.finished or not complete_body(body):return None
 if not parser.author or re.search(r'Reuters|Associated Press|France-Presse|Agência EFE|Lusa|Sputnik',parser.author,re.I):return None
 if re.search(r'proibid[ao]\s+(?:a\s+)?reprodu[cç][aã]o',body,re.I):return None
 return {'fullText':body,'fullStatus':'complete','author':parser.author,'rights':'Agência Brasil — reprodução jornalística com crédito: https://agenciabrasil.ebc.com.br/sobre','verified':VERSION,'articleDate':parser.published[:10]}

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
  if result and source.get('slug_articles') and not a.get('date') and not re.fullmatch(r'\d{4}-\d{2}-\d{2}',result.get('articleDate','')) and not re.search(r'/20\d{2}/',a['url']):return a
  if result and complete_body(result['fullText'],a.get('summary','')):
   a.update(result)
   if not a.get('date') and re.fullmatch(r'\d{4}-\d{2}-\d{2}',result.get('articleDate','')):a['date']=result['articleDate']
   if not a.get('summary'):a['summary']=' '.join(a['fullText'].split()[:24])+'…'
 except Exception:pass
 return a

def eligible(a):
 return isinstance(a,dict) and a.get('verified')==VERSION and a.get('fullStatus')=='complete' and isinstance(a.get('fullText'),str) and complete_body(a['fullText']) and bool(a.get('rights')) and bool(a.get('title')) and bool(a.get('url'))

def enabled_source(s):
 return bool(s.get('full_prefix')) or (s.get('source','').startswith('Agência Brasil') and os.environ.get('MYSITE_EBC_JORNALISTICO')=='1')

def relevant(a,s):
 if s.get('topic')!='lgbtqia':return True
 return bool(re.search(r'\b(?:lgbt\w*|transgêner\w*|travesti\w*|transexu\w*|homofobia|transfobia|homossexu\w*|diversidade sexual|orientação sexual|identidade de gênero|população trans)\b',a.get('title','')+' '+a.get('summary','')+' '+a.get('fullText',''),re.I))

class Listing(HTMLParser):
 def __init__(self,source):super().__init__(convert_charrefs=True);self.source=source;self.href='';self.parts=[];self.results=[]
 def handle_starttag(self,t,attrs):
  if t=='a':
   self.href=urllib.parse.urljoin(self.source['list'],dict(attrs).get('href',''));self.parts=[]
 def handle_data(self,d):
  if self.href:self.parts.append(d)
 def handle_endtag(self,t):
  if t!='a' or not self.href:return
  url=canonical(self.href);title=' '.join(''.join(self.parts).split());self.href=''
  prefix=self.source['full_prefix']
  slug=urllib.parse.urlsplit(url).path.rstrip('/').split('/')[-1]
  article_path=bool(re.search(r'/20\d{2}/',url)) or bool(self.source.get('slug_articles') and len(slug)>=24 and slug.count('-')>=3)
  if url.startswith(prefix) and article_path and len(title)>=25 and len(title)<=400 and not url.endswith(('.pdf','.jpg','.png','.zip')) and '@@' not in url:
   self.results.append(dict(category=self.source['category'],source=self.source['source'],date='',title=title,summary='',url=url))

def request_bytes(url,accept,limit=3_000_000):
 req=urllib.request.Request(url,headers={'User-Agent':'MYSITE/2.0 news reader; public licensed sources','Accept':accept})
 with urllib.request.urlopen(req,timeout=8) as response:
  raw=response.read(limit+1)
  if len(raw)>limit:raise ValueError('response too large')
  return raw

def discover(s):
 candidates=[]
 try:candidates=parse(request_bytes(s['feed'],'application/rss+xml, application/atom+xml, application/xml, text/xml',2_000_000),s)
 except Exception as exc:print('RSS',s['source'],type(exc).__name__,str(exc)[:160],flush=True)
 if s.get('list') and len(candidates)<16:
  try:
   p=Listing(s);p.feed(request_bytes(s['list'],'text/html').decode('utf-8',errors='strict'));candidates+=p.results
  except Exception as exc:print('LISTA',s['source'],type(exc).__name__,str(exc)[:160],flush=True)
 return list({a['url']:a for a in reversed(candidates)}.values())[::-1][:40]

def collect(s,previous=None):
 previous=previous or {};accepted=[];candidates=discover(s);attempted=0
 # A per-publisher budget avoids hammering an unavailable site. Every rejection advances to the next candidate.
 for item in candidates:
  if len(accepted)>=12 or attempted>=24:break
  attempted+=1
  old=previous.get(item['url'])
  if old and eligible(old):item=dict(old,category=s['category'])
  else:fetch_full(item,s)
  if eligible(item) and relevant(item,s):accepted.append(item)
 return accepted,{'source':s['source'],'category':s['category'],'count':len(candidates),'attempted':attempted,'full':len(accepted),'status':'ok' if accepted else 'sem texto integral validado'}

def merge_news(items):
 by_url={};titles=set()
 for item in sorted((a for a in items if eligible(a)),key=lambda a:a.get('date',''),reverse=True):
  key=' '.join(re.findall(r'\w+',item['title'].lower()))
  if item['url'] in by_url or key in titles:continue
  by_url[item['url']]=item;titles.add(key)
 # Balance categories and retain a bounded collection.
 groups={}
 for item in by_url.values():
  groups.setdefault(item['category'],{}).setdefault(item['source'],[]).append(item)
 result=[]
 # Round-robin categories AND publishers: one prolific publisher cannot
 # crowd every other source out of the bounded collection.
 cursors={category:0 for category in groups}
 while len(result)<240:
  progressed=False
  for category,publishers in groups.items():
   names=list(publishers)
   for _ in names:
    i=cursors[category]%len(names);cursors[category]+=1
    group=publishers[names[i]]
    if group:
     result.append(group.pop(0));progressed=True;break
   if len(result)>=240:break
  if not progressed:break
 return result

def load_collection():
 for path in (SNAPSHOT,CACHE):
  try:
   d=json.loads(path.read_text(encoding='utf-8'))
   if isinstance(d,dict) and isinstance(d.get('items'),list):
    return dict(d,items=merge_news(d['items']),live=False,collecting=False)
  except (OSError,ValueError,TypeError):pass
 return {'items':[],'live':False,'updated':'','sources':[],'collecting':False}

def write_collection(path,data):
 tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8');tmp.replace(path)

def refresh_once(snapshot=False):
 global DATA
 with REFRESH_LOCK:
  with LOCK:
   old=dict(DATA);DATA=dict(DATA,collecting=True)
  active=[s for s in SOURCES if enabled_source(s)]
  previous={a['url']:a for a in old['items'] if eligible(a)}
  with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
   results=list(pool.map(lambda s:collect(s,previous),active))
  new=[a for items,_ in results for a in items];stats=[s for _,s in results]
  now=datetime.datetime.now(datetime.timezone.utc).isoformat()
  data={'items':merge_news(new+old['items']),'live':bool(new),'updated':now if new else old.get('updated',''),'checked':now,'sources':stats,'collecting':False,'version':VERSION,'attempted':sum(s['attempted'] for s in stats),'rejected':sum(s['attempted']-s['full'] for s in stats)}
  with LOCK:
   DATA=data
   try:
    write_collection(SNAPSHOT if snapshot else CACHE,data)
   except OSError:pass
  print(json.dumps({'accepted':len(new),'available':len(data['items']),'sources':stats},ensure_ascii=False),flush=True)
  return data

def refresh():
 while True:
  try:refresh_once()
  except Exception as e:
   with LOCK:DATA['collecting']=False
   print(type(e).__name__,flush=True)
  time.sleep(900)

def self_test():
 source={'source':'Fonte teste','category':'Ciência','full_prefix':'https://www.gov.br/teste/noticias/'}
 para='Este é um parágrafo sintético de teste do coletor contendo uma sequência de palavras para verificar a integridade estrutural do conteúdo sem publicar notícias falsas. '
 body=''.join('<p>'+para*2+str(i)+'</p>' for i in range(6))
 html_text='<html><head><meta name="author" content="Autor de teste"></head><body><div id="parent-fieldname-text">'+body+'</div><a href="https://creativecommons.org/licenses/by-nd/3.0/">Licença</a></body></html>'
 url=source['full_prefix']+'2026/teste'
 good=full_gov(html_text,source,url)
 assert good and good['verified']==VERSION and good['fullText'].endswith('5')
 assert full_gov(html_text.replace(body,'<p>Resumo breve...</p>'),source,url) is None
 assert full_gov(html_text.replace('</div>',''),source,url) is None
 assert full_gov(html_text.replace('creativecommons.org','example.org'),source,url) is None
 assert full_gov(html_text.replace('5</p>','5 Leia a matéria completa</p>'),source,url) is None
 assert not eligible({'fullStatus':'complete','fullText':'fixo','rights':'teste'})
 original_discover,original_fetch=globals()['discover'],globals()['fetch_full']
 try:
  globals()['discover']=lambda s:[dict(title='Falha',url=url+'-1',summary='',source=s['source'],category=s['category']),dict(title='Completa',url=url+'-2',summary='',source=s['source'],category=s['category'])]
  globals()['fetch_full']=lambda item,s:item.update(good) if item['url'].endswith('-2') else None
  accepted,stats=collect(source)
  assert len(accepted)==1 and stats['attempted']==2
  assert len(merge_news(accepted+accepted))==1
 finally:
  globals()['discover'],globals()['fetch_full']=original_discover,original_fetch
 print('OK: artigo completo, teaser, corpo aberto, licença, continuação, texto fixo, avanço de candidato, duplicação.')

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
 a=argparse.ArgumentParser();a.add_argument('--port',type=int,default=8000);a.add_argument('--host',default='127.0.0.1');a.add_argument('--no-refresh',action='store_true');a.add_argument('--collect-once',action='store_true');a.add_argument('--self-test',action='store_true');args=a.parse_args()
 if args.self_test:self_test();raise SystemExit(0)
 DATA=load_collection()
 if args.collect_once:refresh_once(snapshot=True);raise SystemExit(0)
 if not args.no_refresh:threading.Thread(target=refresh,daemon=True).start()
 print(f'MYSITE: http://{args.host}:{args.port}',flush=True);http.server.ThreadingHTTPServer((args.host,args.port),Handler).serve_forever()
