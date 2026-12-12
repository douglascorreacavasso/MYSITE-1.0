# MYSITE V3.3 — noite botânica e teatro articulado

Base: V3.2 (versão anterior mantida no pacote original). Autor do projeto: Douglas Corrêa Cavasso.

- Jardim: 28 flores de quatro pétalas inspiradas na onagra, dez grupos de flores pendentes inspirados em dedaleiras, nervuras, folhas, movimento, descoberta por clique e névoa baixa. Ilustrações estilizadas, não identificação científica de espécies. Caminhos e estufa mantidos.
- Teatro: quatro personagens redesenhados em SVG, cada figura tem dois braços articulados, dois cotovelos e hastes de controle. As quatro cenas e as imagens de referência continuam disponíveis; iluminação de contraluz variável.
- Relógios: clepsidra com água e gota animadas, relógio de vela com marcas e chama, torre com sino. São representações decorativas, não instrumentos calibrados. Os dez modelos anteriores, o relógio central e os efeitos de movimento permanecem. Corrigida a instabilidade do alvo de clique dos novos modelos, deixando o movimento no SVG interno.
- Catacumbas: relevos geométricos diferenciados por setor, iluminação oscilante e névoa. Mantido o mapa 35 × 35.
- Cache: chave do aplicativo atualizada para 3.3; chave de notícias preservada.

## Pesquisa aplicada
- Kew: https://www.kew.org/plants/evening-primrose (quatro pétalas e florescimento noturno).
- UNESCO: https://ich.unesco.org/en/RL/wayang-kulit-javanese-and-balinese-shadow-puppet-theatre-00063 (articulações e hastes).
- UNESCO: https://ich.unesco.org/en/RL/chinese-shadow-puppetry-00421 (silhuetas e contraluz).
- Science Museum Group: https://collection.sciencemuseumgroup.org.uk/search/gallery/clockmakers%27-museum-gallery/museum/science-museum (diversidade de instrumentos, inclusive relógio de água e de torre).
- Met: https://www.metmuseum.org/pt/essays/european-clocks-in-the-seventeenth-and-eighteenth-century (contexto histórico; não foi implementado um novo escapamento nesta versão).

## Testes e limites
10 ambientes em 1280×800 e 10 em 390×844, 20/20 aprovados na prévia portátil em Chromium, sem erros JavaScript na execução final. Testes com movimento por botões reais; três livros com página separada; contagens de frascos, relógios, autômatos, membros articulados e clique da clepsidra. Seis testes unitários do leitor aprovados. A primeira execução detectou instabilidade de clique dos novos relógios e uso incorreto de eventos de ponteiro no teste; ambos corrigidos antes da nova execução. Resultados JSON e capturas no mesmo diretório.

Arquivos próprios dos Textos, Biblioteca, galeria original, menu, Loja e Login mantidos. Mudanças de motor compartilhado condicionadas ao ambiente. A aparência dos outros ambientes não foi reformulada. Não houve novos 100 mil ciclos ou agentes independentes. Sem homologação do áudio, servidor integrado, autenticação ou coleta externa. As cenas continuam em Canvas 2.5D e as figuras são estilizadas, abaixo do detalhamento das referências artísticas. GitHub inalterado.
