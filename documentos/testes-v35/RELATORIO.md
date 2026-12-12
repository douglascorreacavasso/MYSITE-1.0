# MYSITE V3.5 — Estufa gótica, câmaras subterrâneas e relógios cinéticos

Base: V3.4. Autor: Douglas Corrêa Cavasso.

- Jardim: frontões com rosáceas coloridas, divisões de vidro e ferragens ao longo da estufa; canteiros, 42 heléboros estilizados e oito plantas-jarro adicionais, com som e resposta luminosa ao toque. A geometria ornamental foi ajustada para permanecer dentro do perfil do telhado. Mantidos o acesso à estufa, lago, plantas, fauna e caminhos anteriores. Os nomes dos novos espécimes são de fantasia, não identificação botânica.
- Catacumbas: 4 câmaras abertas na malha de 35 × 35, com medalhões no piso, cores e decoração diferenciadas. 650 células transitáveis (antes 618); busca em largura confirma conectividade de todas elas. As gravuras de ossuários e estátuas agora são projetadas no plano da parede por dois triângulos texturizados, em vez de painéis voltados para o visitante. Isso evita que os recortes atravessem visualmente o corredor. É uma aproximação afim em Canvas, não renderização WebGL.
- Relógios: dois modelos adicionais, inspirados no relógio de esfera rolante e no relógio de pêndulo oscilante, com estrutura e movimento distintos; clique reproduz resposta sonora quando áudio está ativado. Não são mecanismos calibrados ou simulações físicas.
- Teste de regressão do folheamento nos três livros: somente a folha gira; o spread permanece imóvel. Não reformulados nesta rodada.
- Cache do shell 3.5; acervo de notícias e arquivos próprios de Textos, Biblioteca, galerias, Loja, Login, jogo e menu preservados. As duas prévias integradas foram sincronizadas. As prévias avulsas anteriores não foram regeneradas.

## Referências
- https://www.kew.org/kew-gardens/whats-in-the-gardens/palm-house — estrutura histórica em ferro e vidro.
- https://historicengland.org.uk/images-books/publications/georgian-regency-conservatories/ — história, construção e conservação de estufas.
- https://www.catacombeditalia.va/content/archeologiasacra/en/christian-catacombs.html — galerias, nichos e câmaras funerárias.
- https://collection.sciencemuseumgroup.org.uk/objects/co8558099/rolling-ball-clock-by-e-dent-and-co — referência de relógio de esfera rolante.
- https://www.metmuseum.org/art/collection/search/209245 — relógio em forma de pêndulo oscilante.

## Validação
20/20 cenários selecionados na prévia integrada em Chromium (1280 e 390 px); zero erros JavaScript registrados. 6/6 testes unitários do leitor. Sintaxe do motor JS aprovada por node --check. Conectividade de 650 células validada por busca em largura; isso não equivale a caminhar por todas as células no navegador. Capturas reais nos arquivos deste diretório. Nenhuma execução de agentes independentes ou nova rodada de 100 mil ciclos. A qualidade artística continua estilizada; não há homologação de áudio, autenticação, coleta externa ou servidor integrado. GitHub não alterado.
