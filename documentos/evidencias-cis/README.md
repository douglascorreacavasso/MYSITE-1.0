# Rodada V5.16 — comparativo integral do MySite

A lista de 27 rotas foi recuperada de `auditoria_cis_paginas.json`; inclui dez ambientes históricos em `legado-v21/` e a antiga entrada `PHP/login.html`, que agora redireciona ao portal público. Não são 27 destinos exclusivos do menu. O site ativo continua preservado.

O workflow [MySite - comparativo visual CIS 27 páginas](../../actions/workflows/cis-comparativo.yml) usa três checkouts: original histórico `974fd6cc7cce5c8e75e8dfe28cba7d70e4a1ca77` (pai do commit que adicionou a camada CIS), CIS `f1596178d07c30b48116a07520c92e82554aa709`, e revisão V5.16 `103dd41a5ceabee7e528d6a9492cce81629ab287`. A captura é feita em Chromium 1440 × 900, em servidor local, com recursos externos bloqueados e movimento reduzido. O comparativo usa o medidor DOM nativo, o analisador nativo e o gerador nativo do CIS; o adaptador de captura usa Playwright Python, não o importador de link integral. A réplica gerada não substitui o original e não é declarada funcional em jogos, serviços e interações dinâmicas.

O relatório PDF A3 prevê 27 folhas, cada uma com original, saída automática CIS e revisão criativa real. As réplicas e seus arquivos ficam nos artefatos separados dos três lotes. O PDF é consolidado com manifesto, identificação dos commits e pré-renderização. Se alguma captura não existir, a falta é marcada explicitamente; o workflow não declara 81 prints sem contabilizá-los. Execução: https://github.com/douglascorreacavasso/MYSITE-1.0/actions/runs/49067151414. Situação inicial: execução iniciada, conclusão ainda não confirmada.

## Alterações criativas aplicadas

- Camada compartilhada com identidade por rota: moldura, halo, selo e orientação específica de cada ambiente, galeria, loja e jogo. Selos de visita persistentes, sem bloquear cliques do site. Rotas de legado preservam seus motores e recebem identificação histórica; antiga entrada redirecionada recebe a identidade do portal. Movimento reduzido e viewport estreito continuam respeitados.
- O Caçador: escalada procedural contínua preservada, camadas arquitetônicas com deslocamento vertical acompanhando a câmera; estratos surreais de olhos e círculos com intensidade crescente. Onda arcana desbloqueada aos 70 m exibidos, com alcance crescente, dano efetivo a inimigos e guardião, limite de um acerto por alvo em cada onda e intervalo separado dos disparos normais. Corações e cristais mais frequentes, mantendo recuperação, aumento de poder e controles existentes. Modo clássico preservado.
- O usuário vê a mesma página em três estados distintos. A terceira é uma implementação sobre o site funcional, não uma imagem gerada nem uma réplica estática.
- Limitação: a criatividade nesta rodada usa componentes comuns parametrizados por sala, não 27 motores reescritos individualmente. Teste físico de celular, uso prolongado, áudio e progressão extrema precisam de avaliação complementar.

Commits: `51833054efc289c7da759cfc37cdda79017b975f` (ondas e bônus); `cd04c87c409c90a79d2c92a8ee4d44fb94256b5f` (visual do jogo); `813f0dafa70384e20492c82387e9bf23048e5af4` (cartografia e selos); `baaf40bb6a922644bd890d8e9d3641460dae0990` (CSS); `6148c2f4736e4c78b82a7129cded18f646eea6f5` (portal); `42628335686f1e8c3adec323fb436c85e415857f` (cache); `863d886b2064ae7618f7757897033cc052628406` (comparativo); `103dd41a5ceabee7e528d6a9492cce81629ab287` (workflow). Regressão de jogo e integração de rotas: https://github.com/douglascorreacavasso/MYSITE-1.0/actions/runs/49067235701.

---

## Evidências da primeira execução (registro histórico, 12/12/2026)

# Evidências do teste CIS no MYSITE

Data: 12/12/2026  
Projeto: `C:\Users\Douglas\Documents\GitHub\MYSITE-1.0`  
Ferramenta: `E:\PROJETOS\CIS`

## Escopo preservado

As páginas de textos e a galeria original de seis carrosséis não receberam a camada de melhorias. Os hashes SHA-256 foram conferidos antes e depois e permaneceram iguais:

- `index.html`: `3BE2142B26CCFA40004C05172415E56552E74F6DB4EB6C5294379C46FC509680`
- `textos-original.html`: `5AC7DED7001293D8127D740FDCEAC4B8BFE98395DD79D899172E5E06D6F86883`
- `preview-textos.html`: `CFC7A97BD40E2FD9FAD1E35C88F61E435EAF646702A14DD720334C984DFDB3C9`
- `galeria-original.html`: `EF3B3F328E00040E29E57BC380CD57FD808FF9E60394A9EEA2B57E6DCADD3097`
- `galeria-legado.html`: `A2518A4AF4CB7D33D6CEBC07897CCEBE9F53B477779BF198FAED931E78863FDF`

## O que o CIS fez sozinho

O importador nativo do CIS foi executado sobre `jogo.html`. Ele mediu seis controles e 26 elementos e gerou uma réplica em `cis-gerado/`. O resultado preservou a composição visual e o portal, mas converteu o canvas jogável em uma representação estática. Por esse motivo, o arquivo gerado foi mantido apenas como evidência e não substituiu o site.

`02_depois_cis.png` registra esse resultado automático.

## Revisão aplicada ao site

A camada compartilhada `CSS/cis-enhancements.css` + `js/cis-enhancements.js` foi ligada a 27 páginas editáveis. Ela acrescenta:

- profundidade e resposta ao ponteiro em peças interativas, sem substituir os motores existentes;
- HUD em vidro e melhor separação visual no jogo;
- painel de ambiente com redução de movimento, contraste e tela cheia;
- atalhos Alt+M e Alt+C, foco visível, link para pular ao conteúdo e fechamento de diálogos com Escape;
- respeito a `prefers-reduced-motion`, dispositivos de toque e processamento limitado por `requestAnimationFrame`;
- progresso de leitura em páginas roláveis e revelação progressiva de seções;
- correção das referências locais inexistentes de `loja-legado.html` e inclusão de `favicon.ico` local.

## Homologação

- 27/27 páginas carregaram no Microsoft Edge.
- 27/27 ativaram a camada CIS.
- 0 erros graves no console.
- 0 referências locais quebradas nas páginas alteradas.
- O jogo iniciou, o painel abriu e o modo de contraste alternou corretamente.
- O medidor nativo do CIS abriu 27/27 páginas e catalogou 341 elementos, sem erros.
- 24 arquivos JavaScript passaram em `node --check`.
- `git diff --check` não encontrou erro de espaço em branco.

Os scripts antigos de testes não foram usados como suíte principal porque dependem de Playwright e do caminho Linux `/usr/bin/chromium`. A homologação equivalente para Windows está registrada em `homologacao_windows.json`; a medição do CIS está em `auditoria_cis_paginas.json`.

## Capturas

1. `01_antes.png` — site antes do CIS.
2. `02_depois_cis.png` — réplica automática criada somente pelo CIS.
3. `03_depois_revisao.png` — versão final preservando a jogabilidade e incorporando as melhorias.

As alterações permanecem sem commit e sem envio remoto para revisão do Douglas Corrêa Cavasso.
