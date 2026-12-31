# Atlas — busca acessível 31/12/2026
Todos os 24 destinos e links originais preservados. Busca sem acentos,
hífens e pontuação, termos conjuntos por espaço, alternativas por vírgula
ou ponto e vírgula. Contador de resultados, aviso de vazio, botão Limpar
e Escape com retorno de foco. Refiltra ao restaurar a página do cache.
CSS mantém identidade. Cache shell recebe nova versão, cache de notícias intacto;
nenhuma alteração na automação ou no acervo de notícias.

Testes locais Node 24 com DOM simulado derivado da marcação original:
base 3/11; candidato 11/11. `node tests/atlas-busca.test.cjs`.
Teste browser preparado (`python tests/test_atlas_busca_browser.py`).
Cloud sem binário Chromium; download oficial retornou 403, portanto teste
visual/mobile real não realizado localmente, e o PR mantém a homologação
pendente até CI. Nenhuma publicação Pages/instalação realizada.
