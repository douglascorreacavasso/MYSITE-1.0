"""Real Chromium browser check of Atlas; no internet or stored user profile."""
import pathlib,unittest,os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
if not (ROOT/'atlas.html').exists(): ROOT=pathlib.Path(__file__).resolve().parent
class Atlas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p=sync_playwright().start()
        cls.browser=getattr(cls.p,os.getenv('PORTAL_ENGINE','chromium')).launch(headless=True)
    @classmethod
    def tearDownClass(cls):
        cls.browser.close();cls.p.stop()
    def setUp(self):
        self.page=self.browser.new_page(viewport={'width':1280,'height':900})
        self.addCleanup(self.page.close)
        self.page.goto((ROOT/'atlas.html').as_uri())
        self.search=self.page.locator('#destination-search')
    def visible(self):return self.page.locator('.directory a:visible')
    def test_initial(self):
        self.assertEqual(self.visible().count(),24)
    def test_single_and_accents(self):
        self.search.fill('SANTUARIO');self.assertEqual(self.visible().count(),1);self.assertIn('Santuário',self.visible().first.inner_text())
    def test_and_words(self):
        self.search.fill('galeria original');self.assertEqual(self.visible().count(),1)
    def test_or_via_comma(self):
        self.search.fill('biblioteca, galeria');self.assertEqual(self.visible().count(),4)
    def test_punctuation_and_noop(self):
        self.search.fill('...');self.assertEqual(self.visible().count(),24)
        self.search.fill('catacumbas-3d');self.assertEqual(self.visible().count(),1)
    def test_empty_feedback(self):
        self.search.fill('xyz-nao-existe');self.assertEqual(self.visible().count(),0);self.assertTrue(self.page.locator('#destination-empty').is_visible())
    def test_clear(self):
        self.search.fill('biblioteca');self.page.locator('#destination-clear').click();self.assertEqual(self.search.input_value(),'');self.assertEqual(self.visible().count(),24);self.assertTrue(self.search.evaluate('(e)=>e===document.activeElement'))
    def test_mobile(self):
        self.page.set_viewport_size({'width':390,'height':844});self.search.fill('herbario');self.assertEqual(self.visible().count(),1);self.assertTrue(self.page.locator('#destination-clear').is_visible());self.assertEqual(self.page.evaluate('document.documentElement.scrollWidth'),390)
if __name__=='__main__':unittest.main()
