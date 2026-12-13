# Atlas dos mundos — expansão do portal 5.20

Entrada: index.html → Explorar o Atlas; o menu orbital preserva os 17 destinos e oferece um atalho separado, inclusive por teclado. Atlas → Masmorra / Observatório / Diário e páginas originais. As catacumbas 3D originais e seus selos foram preservados; a nova masmorra é um jogo 2D independente, sem dependências externas.

## Como jogar
Escolha uma semente (até 64 caracteres) e nível 1–8, gere, use setas/WASD ou controles táteis. Reúna três runas, chegue à saída. O botão reiniciar mantém a semente. O observatório é ficcional e oferece três desafios reproduzíveis. O diário registra até 100 vitórias localmente, sem conta ou sincronização. Não é salvo o progresso parcial. O service worker inclui os novos arquivos para cache opcional.

## Validação
Executado em JavaScript: 1.000 sementes nos oito níveis, determinismo, bordas, itens distintos, paredes, saída bloqueada, caminhos até as runas e vitória. Reproduzir: `node tests/masmorra-procedural.test.cjs`. Navegação: alvos do atlas conferidos contra a árvore do repositório. Não foi executada a suíte Playwright nem verificada publicação GitHub Pages nesta rodada.

## Rollback
Reverter o commit desta expansão. Nenhum ambiente original, imagem ou dado histórico foi removido.