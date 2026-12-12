import unittest,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from server import full_gov,parse
class TestFull(unittest.TestCase):
 def setUp(self):
  self.source={'full_prefix':'https://www.gov.br/teste/','source':'Fonte teste'}
  self.url='https://www.gov.br/teste/noticia';self.body='Primeiro parágrafo completo. '*25+'<br>Fim do primeiro parágrafo.';self.last='Último parágrafo preservado.'
  self.html=f'<html><head><meta name="author" content="Autor de teste"></head><div id="parent-fieldname-text"><p>{self.body}</p><p>{self.last}</p></div><footer><a href="https://creativecommons.org/licenses/by-nd/3.0/">Licença</a></footer></html>'
 def test_complete(self):
  a=full_gov(self.html,self.source,self.url);self.assertEqual(a['fullStatus'],'complete');self.assertTrue(a['fullText'].endswith(self.last));self.assertGreater(len(a['fullText']),650);self.assertEqual(a['author'],'Autor de teste')
 def test_no_license(self):self.assertIsNone(full_gov(self.html.replace('by-nd/3.0','by-nc/3.0'),self.source,self.url))
 def test_wrong_site(self):self.assertIsNone(full_gov(self.html,self.source,'https://example.com/news'))
 def test_teaser(self):self.assertIsNone(full_gov(self.html.replace(self.last,'Leia mais…'),self.source,self.url))
 def test_not_closed(self):self.assertIsNone(full_gov(self.html.replace('</div>',''),self.source,self.url))
 def test_third_party(self):self.assertIsNone(full_gov(self.html.replace(self.last,'Agência Reuters'),self.source,self.url))
if __name__=='__main__':unittest.main()
