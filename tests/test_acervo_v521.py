"""Regression of full-content collection, independent of the page layout."""
import json,sys,unittest
from pathlib import Path
from collections import Counter
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server as s
class TestAcervo(unittest.TestCase):
 def article(self,i,source,category='Ciência'):
  text='\n\n'.join(('Parágrafo sintético para validar integridade do leitor e não publicar notícias fictícias ou incompletas. '*4)+str(j) for j in range(6))
  return dict(title=f'Título sintético {i} {source}',source=source,category=category,date='2026-12-13',url=f'https://example.com/{source}/{i}',fullStatus='complete',fullText=text,rights='teste',verified=s.VERSION)
 def test_diversidade(self):
  items=[self.article(i,'A') for i in range(250)]+[self.article(i,'B') for i in range(5)]+[self.article(i,'C','Saúde') for i in range(5)]
  out=s.merge_news(items)
  self.assertEqual(len(out),240)
  self.assertEqual({x['source'] for x in out[:3]},{'A','B','C'})
  self.assertEqual(Counter(x['source'] for x in out)['B'],5)
 def test_rejeita_resumo(self):
  item=self.article(1,'A')
  self.assertTrue(s.eligible(item))
  self.assertFalse(s.eligible(dict(item,fullText='Resumo curto.')))
  self.assertFalse(s.eligible(dict(item,fullText=item['fullText']+' Leia a matéria completa')))
  self.assertFalse(s.eligible(dict(item,rights='')))
 def test_slug(self):
  source=dict(source='Teste',category='Ciência',list='https://example.com/noticias/',full_prefix='https://example.com/noticias/',slug_articles=True)
  p=s.Listing(source)
  p.feed('<a href="artigo-com-varias-palavras-no-titulo">Título de notícia com mais de vinte e cinco caracteres</a><a href="noticias">Lista genérica sem artigo individual</a>')
  self.assertEqual(len(p.results),1)
 def test_snapshot(self):
  d=s.load_collection()
  self.assertGreaterEqual(len(d['items']),2)
  self.assertGreaterEqual(len({a['source'] for a in d['items']}),2)
  self.assertTrue(all(s.eligible(a) for a in d['items']))
  print('ACERVO',len(d['items']),dict(Counter(a['source'] for a in d['items'])))
if __name__=='__main__':unittest.main()
