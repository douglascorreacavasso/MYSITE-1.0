# MYSITE V3.6 — jardim vivo e relógios históricos

Base local: V3.5; autor: Douglas Corrêa Cavasso. Atualização cumulativa, preservando os 17 destinos e os arquivos próprios de Textos, Biblioteca, três galerias, Loja, Login e jogo.

- Jardim: 40 grupos de flores de jasmim estilizado em dez vasos e treliças da estufa, nove nenúfares no lago, iluminação ao toque, folhas e pétalas animadas; posições projetadas no mundo, caminho preservado. São representações estilizadas e não identificações botânicas.
- Relógios: lira e relógio misterioso de vidro, dois perfis próprios em SVG; ponteiros atualizados pelo horário local, pêndulo ilustrativo e resposta ao toque. Não são simuladores mecânicos calibrados. A prévia estática das janelas mantém os ponteiros iniciais para reduzir o processamento.
- Catacumbas: novos mosaicos arqueados e nichos de relíquias em quatro paletas, projetados nas superfícies e limitados por distância; mapa anterior preservado.
- Grimório, Herbário e Bestiário: bordas e luz do papel refinadas sem transformar o livro inteiro. Fallback de recorte das gravuras preexistentes quando as pranchas derivadas não estiverem disponíveis.
- Cache de shell 3.6 sem apagar o cache de notícias; prévias portáteis integradas sincronizadas.

## Referências de pesquisa
- https://www.metmuseum.org/art/collection/search/4922 — relógio de lira.
- https://collection.sciencemuseumgroup.org.uk/objects/co1144 — relógio misterioso.
- https://www.kew.org/plants/common-jasmine — jasmim trepador.
- https://www.catacombeditalia.va/content/archeologiasacra/en/catacombs/by-provinces/campania/catacomb-of-st-gaudiosus.html — arcosolia decorados e mosaicos.
As formas foram desenhadas programaticamente, não copiadas dos acervos.

## Validação
- Chromium: 20/20 cenários selecionados nas dimensões 1280×800 e 390×844; zero erros JavaScript registrados. `1280.json`, `390.json` e `tests/test_v36.py` permitem conferir o escopo. Testes de regressão do leitor: 6/6. Node: sintaxe do motor e service worker aprovada.
- Não são testes exaustivos nem agentes de IA independentes. Não foram executados novos 100 mil ciclos. A geometria continua em Canvas com projeção em perspectiva; a homologação sonora, do servidor, da autenticação e da coleta externa ainda não foi realizada.
