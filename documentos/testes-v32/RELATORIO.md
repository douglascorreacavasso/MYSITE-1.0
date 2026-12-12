# MYSITE 3.2 — revisão incremental

Base: arquivo MYSITE_3_1_completo.zip. Autor do projeto: Douglas Corrêa Cavasso.

## Alterações
- Bestiário: seis entradas (incluindo Kraken); cinco pranchas recortadas das referências aprovadas já presentes no projeto, com ajuste de saturação e legenda. A Quimera conserva a gravura SVG anterior. Folheamento independente preservado.
- Autômatos: painel opcional de inspeção, seleção de cinco figuras, controle de velocidade e pausa. Uma manivela de raio 26 e biela de comprimento 105 desloca um cursor horizontal; a posição conduz movimentos estilizados de braços, cabeça, olhos e mandíbula. É um mecanismo ilustrativo, não uma reprodução de um autômato histórico. Os demais personagens conservam seus comportamentos.
- Jardim: 14 grupos de fungos, oito orquídeas suspensas, grades ornamentais e ondulações animadas no lago. Novos espécimes clicáveis; preservados a estufa e os controles.
- Catacumbas: relevos, portões decorativos, vegetação e estandartes distintos conforme os quatro setores, com limite de distância para reduzir carga gráfica. Mapa preservado.
- Relógios: variação de materiais e marcações de mostradores nas caixas já diferenciadas.
- Cache offline do aplicativo atualizado, sem trocar a chave de cache de notícias.

## Referências de pesquisa
- Getty Museum, Book of Beasts: https://www.getty.edu/art/exhibitions/bestiary/inner.html — diversidade de criaturas e pranchas ilustradas.
- Franklin Institute, Maillardet's Automaton: https://fi.edu/en/science-and-education/collection/maillardets-automaton — inspiração para a oficina mecânica.
- Metropolitan Museum, Art in Motion: https://www.metmuseum.org/exhibitions/listings/2019/making-marvels-science-splendor/art-in-motion — relação entre arte, mecanismos e movimento.
As ilustrações utilizadas são recortes dos recursos preexistentes, não imagens copiadas desses museus.

## Validação e limites
- 10 ambientes em 1280×800 e 10 em 390×844, 20/20 cenários aprovados, zero erros JavaScript registrados. Prévia executada com Playwright set_content porque navegação direta file:// bloqueada pelo ambiente de teste. Resultados 1280.json e 390.json.
- Verificações específicas: seis entradas e imagens do Bestiário, folheamento reverso; comprimento da biela e seu movimento, seleção de personagem e pausa; folheamento do Grimório e Herbário sem rotação do livro; abertura do Canvas, contagem de relógios e frascos e hastes de teatro. Não se trata de teste exaustivo de todas as interações.
- Seis testes unitários do leitor aprovados. Node validou os dois scripts alterados.
- Textos, três galerias, loja, login e jogo mantidos byte a byte na prévia; arquivos próprios de Textos, Biblioteca e menu não alterados. As mudanças do motor compartilhado são condicionadas ao ambiente.
- Não foram executados 100 mil novos ciclos nem agentes autônomos. Áudio, percurso integral, servidor real, autenticação e coleta externa ainda não homologados. Canvas continua com projeção em perspectiva; qualidade artística ainda abaixo das referências. Nenhuma publicação no GitHub.
