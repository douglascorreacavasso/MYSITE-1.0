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
