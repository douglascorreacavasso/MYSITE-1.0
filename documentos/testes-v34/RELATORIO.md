# MYSITE V3.4 — Arcos lunares e relógios mecânicos

Base: V3.3, preservada no ZIP anterior. Autor: Douglas Corrêa Cavasso.

- Jardim: dois arcos floridos construídos na projeção do mundo, flores lunares claras com folhas e movimento, sete mariposas animadas e novas flores clicáveis. Mantidos estufa, caminhos, plantas anteriores, lago, gnomos e morcegos. Plantas estilizadas, não identificação botânica.
- Relógios: planetário com órbitas em velocidades distintas e carrilhão com três sinos animados, som sintetizado acionado por clique quando áudio está ativado. Modelos anteriores mantidos. Não são relógios astronômicos calibrados.
- Catacumbas: quatro tratamentos de piso conforme setor (fragmentos de pedra, fissuras, vegetação e marcas geométricas), gerados em perspectiva, sem replicar imagem completa da parede. Mapa de 35 × 35 mantido.
- Grimório, Herbário, Bestiário: reflexo móvel aplicado apenas à folha independente durante a virada. Livro e páginas de base permanecem imóveis.
- Cache de aplicação 3.4, cache de notícias preservado. As prévias integradas foram sincronizadas; prévias avulsas anteriores permanecem como histórico.
- Textos, Biblioteca, três galerias, Loja, Login, menu e jogo mantidos; alterações de motor limitadas aos ambientes indicados.

## Referências de pesquisa
- https://collection.sciencemuseumgroup.org.uk/objects/co8557990 — relógio planetário com globo celeste.
- https://www.metmuseum.org/exhibitions/listings/2019/making-marvels-science-splendor/art-in-motion — relógios com mecanismos musicais e figuras.
- https://gardeningsolutions.ifas.ufl.edu/design/types-of-gardens/moonlight-gardens/ — flores claras, trepadeiras e polinizadores noturnos.
- https://www.fws.gov/story/2021-10/creating-spellbinding-moon-garden-night-pollinators — jardins noturnos e mariposas.

## Verificação
- 20/20 cenários selecionados no Chromium (10 ambientes em 1280 × 800 e 10 em 390 × 844), zero erros JavaScript registrados nessas execuções. Ver JSON e capturas neste diretório.
- 6/6 testes unitários do leitor. Sintaxe JS aprovada por `node --check`.
- Verificações das novas plantas, dos dois relógios, de clique no carrilhão e da folha independente com reflexo. A interação sonora não foi avaliada auditivamente. A aparência permanece estilizada, os mundos são Canvas com projeção em perspectiva (não WebGL), e a fidelidade artística às referências não é integral.
- Não houve 100 mil novos testes, agentes independentes, homologação de áudio, servidor, autenticação ou coleta externa. GitHub não alterado.
