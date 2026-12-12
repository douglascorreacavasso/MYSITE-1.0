# V3.1 — pesquisa de referências e correção do folheamento

Base: MYSITE V3.0. Escopo desta rodada: corrigir os livros e diversificar relógios e jardim, sem remover as páginas anteriores. As referências são inspirações de desenho e funcionamento, não reprodução de obras nem alegações de magia real.

| Tema | Referência pesquisada | Aplicação / estado |
|---|---|---|
| Relógios | [Science Museum Group](https://collection.sciencemuseumgroup.org.uk/search/objects/object_type/clocks); [Met, relógio lanterna](https://www.metmuseum.org/art/collection/search/4751) | Dez construções SVG diferenciadas além do relógio central: caixa longa, lanterna, viagem, cuco, esqueleto, lareira, regulador, ampulheta, solar e bolso. Pêndulos, roda, pássaro e materiais próprios. São representações artísticas, não simuladores horológicos fiéis. |
| Jardim | [Kew, carnívoras](https://www.kew.org/read-and-watch/carnivorous-plants); [RHS, plantas perfumadas](https://www.rhs.org.uk/plants/for-places/for-scent-fragrance) | 24 samambaias, 8 luminárias, 24 novas plantas interativas (incluindo as quatro aquáticas), lago decorativo e 24 pontos luminosos adicionais. Estruturas de jarro, orvalho, flor noturna, flores pendentes e flores ornamentais. Plantas estilizadas, não atlas botânico. |
| Folheamento | [MDN, transform-origin](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-origin); [MDN, backface-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backface-visibility) | Removida rotação do spread e a folha vazia V3.0. Folha com frente e verso, dobradiça na lombada, suporte imóvel, proteção contra cliques repetidos, virada reversível. |
| Grimório | [Wellcome Collection, Grimoire ou la magie naturelle](https://wellcomecollection.org/works/f7ugtf4g) | Dois selos fictícios adicionais; mantidos cenário e capa. |
| Herbário | [Kew, coleção do herbário](https://www.kew.org/read-and-watch/herbarium-collection) | Etiqueta de prancha ilustrativa, sem inventar coletor ou proveniência. |
| Bestiário | [Getty, Book of Beasts](https://www.getty.edu/art/exhibitions/bestiary/inner.html); [Getty, Making a Medieval Manuscript](https://www.getty.edu/exhibitions/making-medieval-manuscript/) | Preservada a estrutura ilustrada; corrigido folheamento. Ainda falta substituir gravuras simplificadas por ilustrações mais detalhadas. |
| Teatro | [UNESCO, Chinese shadow puppetry](https://ich.unesco.org/en/RL/chinese-shadow-puppetry-00421) | Hastes visíveis nas figuras; preservadas as quatro cenas e cortinas. |
| Catacumbas | [International Catacomb Society, estruturas](https://www.catacombsociety.org/the-structures-of-the-catacombs/) | Loculi horizontais e nichos arqueados, além da decoração existente. |
| Alquimia | [Science History Institute, retortas e alambiques](https://digital.sciencehistory.org/works/wh246s773) | Retorta decorativa de vidro com recipiente coletor; preservadas as 36 poções fictícias. Nenhuma receita química real. |
| Autômatos | [Franklin Institute, Maillardet](https://fi.edu/en/science-and-education/collection/maillardets-automaton) | Revisão da referência mecânica (cames e bielas); nesta versão não foi acrescentada uma nova mecânica aos cinco personagens. |
| Estética gótica | [V&A](https://www.vam.ac.uk/articles/the-gothic-style-an-introduction) | Referência transversal para arcos e ornamentos, sem transformar as páginas em um mesmo cenário. |

As páginas aprovadas (Textos, Biblioteca, galeria original), as duas outras galerias e o menu foram preservados; arquivos próprios comparados com V3.0. Loja, login e jogo foram mantidos, não redesenhados nesta rodada. O script de ambientes compartilhado possui mudanças condicionadas à sala; a prévia portátil da biblioteca permanece igual.

## Testes
- Chromium: 9 ambientes em 1280×800 e 9 em 390×844, 18 verificações aprovadas na versão final. Nos três livros, verificada a ausência de rotação do spread e de folha vazia antiga, presença de folha independente, retorno e limpeza da animação. Nos outros ambientes, testes de abertura e presença de elementos. Não equivalem a homologação de todas as interações.
- Teste preliminar: deslocamento no jardim e nas catacumbas em desktop passou; execução completa interrompida pelo limite de tempo após 13 verificações aprovadas. A bateria final mais curta foi concluída.
- Seis testes unitários do leitor aprovados. Sintaxe JavaScript validada com Node.
- Resultados: `desktop-final.json`, `mobile-final.json`; capturas em `capturas/`.
- Não executados: 100 mil casos novos, agentes independentes, avaliação sonora, testes completos de percurso e todas as reações, autenticação, coleta externa e publicação. Motor explorável ainda usa projeção Canvas; frascos não são WebGL/PBR.
