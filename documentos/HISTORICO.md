## V5.21 — Publicação consolidada, estabilidade do portal e acervo integral

- A auditoria do GitHub Actions constatou que várias implantações da V5.20 foram canceladas por commits sucessivos. A última implantação do commit `667502cb06addfe3117afb586ba1eeab8db87df0` terminou com sucesso (run 49106197640). A verificação pública anterior, que retornou 404, foi executada antes dessa implantação. Isso não comprova o estado do telefone do usuário.
- Preparação em branch de homologação, preservando o master durante os testes. Portal mantém 17 triângulos nas duas órbitas, sem grade, com primeiro quadro utilizável, relógio de animação único e retomada inicial se houver atraso de callback. O primeiro quadro deixou de ser um conjunto de polígonos de área zero. Cache do lote passa a 5.21; a entrada de emergência `portal-v520.html` continua disponível, sem nova URL a cada rodada.
- Controles dos ambientes: estado acessível de movimento e contraste, fechamento ao tocar fora, sincronização de preferências entre abas, respeito à mudança de preferência do sistema e desativação do botão de tela cheia quando indisponível. Cancelamento de efeitos pendentes ao ocultar a aba. Os motores de salas, jogo e áudio foram mantidos.
- Como a segunda página a excluir não foi nomeada, as galerias e lojas também foram preservadas das novas intervenções visuais por precaução. A página Textos, seu leitor e a folha visual não foram reformulados; somente o coletor de dados foi aperfeiçoado.
- Acervo de notícias: base anterior de 19 artigos elegíveis de duas fontes; nove fontes habilitadas não retornaram artigos. Agora seleção alterna categorias e publicadores, três novos candidatos governamentais, descoberta de URLs de artigos sem ano no caminho quando configurado e validação de data, diagnóstico de falhas de RSS e listagem. Mantém licença por artigo, corpo integral, descarte de teasers e preservação do acervo anterior. Candidatos não significam fontes efetivamente aprovadas.
- Homologação: https://github.com/douglascorreacavasso/MYSITE-1.0/actions/runs/49108535471. Inclui coleta real em checkout isolado, integridade e diversidade, regressão do jogo, Chromium e WebKit. O resultado final depende da execução; nenhuma captura emulada equivale à validação no aparelho físico.
- Verificação pública: compara SHA-256 dos recursos publicados com o checkout e testa o endereço público após a implantação, evitando aprovação com versão anterior ou servidor local.

## V5.20 — Portal unificado e prevenção de versão antiga no celular

- Reprovação do usuário em aparelho real após V5.19. A captura emulada anterior não prova a entrega da versão no endereço público. A causa exata da divergência no aparelho ainda não foi observada; cache antigo ou publicação desatualizada são hipóteses.
- Elimina as diferenças restantes de renderização entre tela compacta e desktop: mesma geometria das duas órbitas, 17 destinos simultâneos, mesma velocidade, proporções de olho e rótulos, prévias com mesma coordenada e iframe desktop escalonado. Mantém preferência explícita de movimento reduzido e navegação por teclado. Sem grade ou paginação.
- Entrada pública nova `portal-v520.html` e recursos físicos `js/portal-v520.js` e `CSS/portal-v520.css`, também usados pelo index. Caminhos inéditos evitam a correspondência com as listas de cache anteriores (não apenas parâmetro de URL). Service worker V5.20 tenta atualizar a rede e distingue recursos essenciais de opcionais durante instalação.
- Regressão verifica proporções normalizadas e inclui viewport 829 × 925, além de desktop, celulares, paisagem e tablet. CI em Chromium, WebKit e execução independente contra endereço público: https://github.com/douglascorreacavasso/MYSITE-1.0/actions/runs/49106142084. Situação no registro: execução iniciada; publicação efetiva e aprovação em dispositivo físico não confirmadas.

## V5.19 — Portal integral do desktop também no celular

- Correção do requisito visual: a V5.18 ainda dividia as páginas em grupos de seis, contrariando a composição solicitada. V5.19 remove a paginação visível e mantém simultaneamente os 17 triângulos do menu em duas órbitas concêntricas contrarrotativas, com os mesmos raios relativos e velocidades da versão desktop. Olho aberto centralizado, proporções adaptadas à menor dimensão da tela. Prévia por imagem no celular evita múltiplos iframes simultâneos; a navegação continua por toque. Preferência de movimento reduzido e navegação por teclado conservam a composição estática. Nenhuma página ou função do jogo foi retirada.
- Cache PWA 5.19: recursos centrais do portal priorizam a rede, com fallback para cache offline. Dispositivos com service worker anterior ainda precisam receber a atualização; não se declara verificação de aparelho físico.
- Regressão atual exige 17 triângulos visíveis simultaneamente, seis na órbita interna e onze na externa, proporções equivalentes ao desktop, rotação, troca de orientação e toque, sem controles de paginação. Execução: https://github.com/douglascorreacavasso/MYSITE-1.0/actions/runs/49068071171. Resultado confirmado: 6/6 configurações aprovadas, 17 triângulos simultâneos em duas órbitas, proporções normalizadas verificadas, movimento orbital medido, rotação do dispositivo e toque. Sete capturas publicadas no artefato 16657360379. Teste com Chromium emulado, não aparelho físico.
- Commits: `fe32703d30583cb2380839d72a545c0c0977ef44`, `0803a4558eec002c6e90fd62ec836b5bfb08e23b`, `efb0b59cc586f4d8d7f641c4f886abb1da4e9abc`, `c345184b9bf5798f752b2b165e06576856a57c6c`.

## V5.18 — Correção do portal triangular no celular

- Causa identificada: a regra `compact52` substituía os polígonos por uma grade retangular e interrompia a animação. A V5.18 retira essa variante e usa geometria triangular em qualquer dispositivo. Desktop conserva as duas órbitas originais com todas as 17 rotas do menu; telas compactas mantêm seis triângulos por grupo, com três grupos, olho central aberto e navegação por toque. O acesso por teclado e a preferência de movimento reduzido preservam a mesma forma, com órbita parada. Dimensões recalculadas ao girar o aparelho; controles de grupo reservam espaço fora da órbita. Não muda o conteúdo das páginas, o jogo ou a trilha V5.17.
- Cache PWA atualizado para 5.18. Teste de regressão Chromium cobre desktop, dois celulares em retrato, paisagem, tablet, movimento reduzido, mudança de orientação, acesso às 17 rotas e toque no interior do triângulo; workflow: https://github.com/douglascorreacavasso/MYSITE-1.0/actions/runs/49067659134. Resultado confirmado: 6/6 configurações aprovadas em Chromium, incluindo movimento orbital medido, troca de grupos, acesso às 17 rotas, rotação e toque real em viewport emulado. Sete capturas publicadas no artefato `prints-reais-portal-mobile-desktop` (ID 16657100973). Movimento reduzido preservou os triângulos estáticos conforme preferência. Homologação em telefone físico e Safari/iOS não realizada.
- Commits: `f35a95a05677f5a7b4815efc2efec28ade32f696`, `e0091da7d928cd9e54524bedd6e2089eec9422cb`, `7229fd868266d911886342ea275984d7d310b80c`, `196bb8835637f1e0fdf09549a258da78a2628848`, `800fb879997eca28cbd348e29b971e73967688fd`.

## V5.17 — Trilha procedural adaptativa do Caçador

- Base mais recente conferida: V5.16 já possui ondas arcanas e estratos de fundo. Preservada integralmente a lógica `js/climb50.js`. Novo `js/climb-audio517.js` gera música original por região com oito escalas, motivos rítmicos, grave, sinos espectrais e pulsação dependente da fase do guardião e da vida baixa. Camadas sintetizadas por Web Audio, sem faixas externas. Mixer de música/efeitos, compressão dinâmica e limite de 12 vozes musicais; sons existentes passam pelo mixer. Trilha respeita mudo, pausa, aba oculta, fim e reinício; prévia não inicia trilha. Não altera texto, galeria nem física. Cache 5.17.
- Testes: {"syntax":"OK","families":8,"plans":32000,"uniquePlans":29417,"notes":64000,"mockAudioFrames":36000,"mockSeconds":600,"voicesCreated":1916,"voicesClosed":1916,"peak":5,"scoreStopped":true,"waveDownRegression":true,"gameLogicUnchanged":true}. Assinaturas correspondem a planos de síntese distintos, não avaliação musical perceptual. Web Audio simulado com relógio e nós falsos; não comprova qualidade sonora ou desempenho em dispositivo real. Limite de 12 aplica-se à música, não ao conjunto de efeitos existentes.

## V5.15 — Estruturas reativas e clima gótico

- Oito climas procedurais determinísticos por região, camada decorativa leve com versão estática em movimento reduzido; plataformas existentes recebem três estruturas interativas opcionais (sinos, elevadores e relicários), pontuação e sons de interação. Projéteis dos guardiões em fases II/III podem energizar temporariamente estruturas não seguras: aviso de 0,8 s, efeito de dano de contato por até 1,35 s, intervalo mínimo global de 0,65 s. A espinha segura não recebe estruturas ou efeitos reativos. Corrigida detecção de pouso em plataformas móveis usando cruzamento vertical relativo; mantidos geradores densos e funcionalidades existentes. Cache 5.15; preservadas melhorias transversais 5.14, Textos e galerias sem alterações nesta rodada.
- Testes: {"syntax":"OK","climates":8,"deterministic":true,"structureSamples":{"bell":2160,"lift":2051,"relic":1896},"reactionTest":true,"forcedBosses":240,"simulationSteps":600000,"before":[{"seed":145,"lost":7,"wins":33,"damage":79,"healed":40,"maxAltMeters":5526,"maxEntities":143,"meanPlatforms":50.8,"reactions":0,"used":0},{"seed":88,"lost":7,"wins":33,"damage":71,"healed":36,"maxAltMeters":5831,"maxEntities":140,"meanPlatforms":50.9,"reactions":0,"used":0},{"seed":217,"lost":8,"wins":33,"damage":77,"healed":35,"maxAltMeters":7155,"maxEntities":147,"meanPlatforms":50.8,"reactions":0,"used":0}],"after":[{"seed":145,"lost":9,"wins":33,"damage":80,"healed":35,"maxAltMeters":6512,"maxEntities":143,"meanPlatforms":50.9,"reactions":101,"used":54},{"seed":88,"lost":5,"wins":33,"damage":71,"healed":43,"maxAltMeters":7733,"maxEntities":147,"meanPlatforms":51,"reactions":121,"used":49},{"seed":217,"lost":8,"wins":32,"damage":81,"healed":39,"maxAltMeters":7049,"maxEntities":147,"meanPlatforms":50.8,"reactions":88,"used":42}]}. Contagens de estruturas são amostras de janelas sucessivas (com possível repetição), não objetos únicos. Simulação de motor com controlador simplificado; climas não alteram física. Sem verificação visual, de áudio ou de desempenho em navegador/aparelho físico.

## V5.14 — Responsividade e acessibilidade transversal

- Portal compartilhado pelas 17 páginas: grade estável até 900 px, altura até 540 px, toque, teclado ou redução de movimento; preservada órbita em desktop amplo. Navegação Tab/Shift+Tab, Alt+P, Escape, indicação da página atual, alvos de toque e margens seguras. Suspensão da órbita quando documento oculto.
- Textos: filtros e atualização acessíveis em painel recolhível, modo de leitura estático ao pausar, animação limitada a faixas visíveis e suspensa enquanto o leitor estiver aberto ou faixa com foco; preservada exigência de notícia integral e fonte autorizada.
- Galerias: visualizador responsivo, controles maiores; galeria original com gesto horizontal e indicadores acionáveis por teclado. Loja: grade fluida, detalhes roláveis. Dez salas: textos legíveis, páginas internas roláveis e alvos táteis. Jogo: HUD e área de controles ajustados para telas pequenas e paisagem curta, sem alterações nas regras, física ou geradores. Controles gerais com foco restaurado e processamento de movimento do ponteiro limitado a mouse. Cache PWA 5.14 inclui arquivos de acessibilidade.
- Validação desta rodada: 17 páginas compartilham portal; 7 blocos JavaScript compilados; 12 cenários de seleção de layout; 10 fluxos simulados de entrada, paginação (6/6/5), teclado, Escape, reabertura e navegação (exceto transição no cenário de movimento reduzido). Simulação DOM e lógica, não renderização real. Sem homologação física de áudio/vibração, navegadores ou aparelhos; publicação GitHub Pages não verificada.

## V5.13 — Despertar do olho e entrada por toque

- Entrada pública sem formulário de login (já existente), botão Iniciar mantido e identificado para acessibilidade. Selo triangular com rotação e convergência, aparição do olho fechado e abertura aos 1,05 s; efeitos sonoros sintetizados em duas fases, pulsos táteis e preferências de som/vibração preservadas. Menu com 17 destinos, grupos de seis no celular e órbita no desktop. Revelação sequencial e transição circular ao selecionar uma página no celular, margens de segurança em paisagem, Escape e restauração ao voltar. Respeita redução de movimento. Cache 5.13. Jogo, textos, demais páginas e arquivos legados preservados.
- Validação: sintaxe JavaScript compilada; revisão de integração estática. Sem homologação audiovisual ou toque em aparelho físico. Vibração depende do navegador e dispositivo.

## V5.12 — Ataques híbridos e coordenação dos inimigos

- Chefões combinam o ataque principal existente com cinco gramáticas secundárias herdadas: fogo cruzado, estilhaços ascendentes, leque curvo, chuva com corredor e lanças alternadas. Quatro variantes por combinação, seleção contextual simples influenciada por acertos, arquivo local de até 96 registros (tentativas/acertos, recompensa única por rajada). Novos ataques após abertura de fase, sinalizados com 1,25 s ou mais, limites de projéteis e distância mínima de surgimento. Inimigos próximos dividem flancos, afastam-se entre si e escalonam avisos de disparo; antecipação limitada da direção do jogador. Efeitos gráficos e sonoros específicos. Mantidos ataques anteriores, densidade e rotas, controles e arquitetura. Cache 5.12. Textos e galeria original intocados.
- Testes: {"syntax":"OK","forcedBosses":240,"hybridFamilies":["lance512","veil512","curve512","rise512","cross512"],"distinctCombinationKeys":200,"forcedVolleys":2872,"maxThreatsPerForcedVolley":9,"archive":96,"restore":true,"rewardOnce":true,"simulationSteps":600000,"before":[{"seed":145,"lost":9,"wins":32,"damage":82,"healed":36,"maxAltMeters":7365,"maxEntities":141,"meanPlatforms":50.8,"hybrid":0,"coord":0,"threatPeak":14},{"seed":88,"lost":7,"wins":34,"damage":67,"healed":32,"maxAltMeters":5863,"maxEntities":142,"meanPlatforms":50.9,"hybrid":0,"coord":0,"threatPeak":14},{"seed":217,"lost":3,"wins":37,"damage":54,"healed":38,"maxAltMeters":6892,"maxEntities":143,"meanPlatforms":50.9,"hybrid":0,"coord":0,"threatPeak":14}],"after":[{"seed":145,"lost":7,"wins":33,"damage":79,"healed":40,"maxAltMeters":5526,"maxEntities":143,"meanPlatforms":50.8,"hybrid":82,"coord":71247,"threatPeak":17},{"seed":88,"lost":7,"wins":33,"damage":71,"healed":36,"maxAltMeters":5831,"maxEntities":140,"meanPlatforms":50.9,"hybrid":66,"coord":32752,"threatPeak":17},{"seed":217,"lost":8,"wins":33,"damage":77,"healed":35,"maxAltMeters":7155,"maxEntities":147,"meanPlatforms":50.8,"hybrid":73,"coord":45406,"threatPeak":17}]}. Sequências forçadas não equivalem a vitórias em partida; combinações usam regras programadas, não uma rede neural ou invenção arbitrária de física. Não há prova formal de esquiva de todas as combinações, nem homologação visual, áudio ou toque em aparelho físico. Comparativo com controlador simplificado.

## V5.11 — Arquiteturas procedurais e combate progressivo

- Oito famílias arquitetônicas decorativas, nove parâmetros de geração determinística por região de altitude, com cache de uma textura Canvas de 960×960 por região. Arcos, vitrais, engrenagens, ruínas, vegetação, estruturas suspensas, desgaste e manchas; camada sem colisão, preservando gerador denso de plataformas. Nome de região aparece na transição. Aviso sonoro de plataforma próxima com limitação de frequência e efeitos de dano de fogo e espinhos. Chamas não atravessam o vão da plataforma dividida. Chefes mais resistentes, ganho de dano após poder 10 desacelerado, cura de guardião a cada quatro vitórias e menos corações de inimigos comuns. Pressão de inimigos ligeiramente maior. Cache 5.11. Textos e galeria original não alterados.
- Testes: {"syntax":"OK","distinctRegionSignatures":1000,"families":8,"mockRenderRegions":160,"drawCalls":174876,"canvasCreations":160,"simulationSteps":600000,"before":[{"seed":145,"lost":13,"wins":31,"damage":89,"healed":23,"maxAltMeters":4366,"maxEntities":141,"meanPlatforms":50.8},{"seed":88,"lost":7,"wins":38,"damage":79,"healed":43,"maxAltMeters":5355,"maxEntities":139,"meanPlatforms":50.8},{"seed":217,"lost":5,"wins":42,"damage":69,"healed":42,"maxAltMeters":7184,"maxEntities":142,"meanPlatforms":50.8}],"after":[{"seed":145,"lost":9,"wins":32,"damage":82,"healed":36,"maxAltMeters":7365,"maxEntities":141,"meanPlatforms":50.8},{"seed":88,"lost":7,"wins":34,"damage":67,"healed":32,"maxAltMeters":5863,"maxEntities":142,"meanPlatforms":50.9},{"seed":217,"lost":3,"wins":37,"damage":54,"healed":38,"maxAltMeters":6892,"maxEntities":143,"meanPlatforms":50.9}],"forcedBosses":240}. Simulação com controlador simplificado e três sementes por versão; sequência de RNG pode divergir devido a novas regras. Assinaturas distintas e Canvas simulado não comprovam realismo perceptual ou desempenho físico. Sem homologação visual/sonora em navegador real nesta rodada.

## V5.10 — Densidade de plataformas com referência ao Amor Explosivo

- Referência real: `JOGO-Amor-explosivo/game.js` commit `c95ae745835fad6ed67f795a597ab9893bc1df89`, função `buildLevel`: faixas, células alternadas, espinha segura e remoção de sobreposição. Executado o trecho real de geração base das cinco fases com 20 sementes por fase; densidade comparada em janela quadrada equivalente à altura relativa do personagem (46 no Amor Explosivo, 38 no MYSITE). Média de referência 49,2 plataformas; totais por fase 162–167, 126–132, 220–226, 275–283, 393–403. O MYSITE é uma escalada infinita com janela de 960×960; a densidade visível é a métrica comparável.
- Quatro ou cinco plataformas por faixa, intervalo vertical de 74–86 unidades, células escalonadas com variação de altura, caminho fixo e apoio seguro alternativo. Mantidos efeitos híbridos, genomas, chefões, inimigos e controles. Frequência dos bônus ajustada à distância vertical, evitando cura excessiva ao densificar. Correção da perda de apoio ao dividir plataforma. Cache 5.10.
- Testes: {"referenceNormalizedMean":49.2,"before":{"min":18,"mean":22.6,"max":26,"maxStored":48,"samples":1000},"after":{"min":42,"mean":50.8,"max":55,"maxStored":107,"samples":1000},"anchors":14607,"maxGap":128,"baseOverlaps":0,"simulationSteps":100000,"lost":7,"wins":39,"damage":66,"healed":31,"maxAltMeters":5856,"maxEntities":141,"forcedBosses":240}. Teste geométrico e simulação, sem inspeção visual real. Página Textos e galeria original não editadas.

## V5.9.1 — Correção da coleta integral da página Textos

- Diagnóstico: a página GitHub Pages não executa o Python de `/api/news`; o filtro ocultava resumos e restava uma única matéria embutida. Removido acervo fixo da página ativa e desativado o seed do servidor (arquivo histórico mantido). Somente itens verificados por coletor v2, com pelo menos 230 palavras, cinco parágrafos substanciais, corpo encerrado, licença e crédito; descarte de teaser, restrições e conteúdo de terceiros. Vários candidatos e fontes são percorridos mesmo diante de falhas. RSS e listagem HTML oficial quando necessário. Deduplicação e acervo limitado a 240 textos, com equilíbrio por categoria. EBC continua sujeita à configuração de uso jornalístico; fontes governamentais verificam licença CC BY-ND por página.
- Servidor local: atualização automática e CLI `python server.py --collect-once`; GitHub Pages: workflow programado a cada 30 minutos, JSON dinâmico em `data/news-live.json`, leitura direta da branch para não depender de novo deploy acionado pelo token. Status explícito, botão Atualizar, cache renovado, leitura integral interna e download TXT. Nenhuma matéria parcial aparece como alternativa. A ausência de coleta válida é mostrada sem inventar textos. Testes sintéticos disponíveis por `python server.py --self-test`. Integralidade é uma heurística conservadora, não prova editorial; fontes candidatas podem falhar. Sem teste real de coleta confirmado no momento da alteração.

## V5.9 — Ecossistema evolutivo e plataformas que se dividem

- Inimigos comuns recebem genoma próprio de dez parâmetros, cruzamento, mutação, arquivo local de até 96 indivíduos e seleção influenciada por dano real. Seis movimentos, dimensões, cores, membros, recortes e texturas; alguns disparam após sinalização. Plataforma recebe nono gene de divisão/reunião física, com vão sem colisão; novos movimentos de aproximação limitada e orbital; apoio seguro exclui divisão e efeitos perigosos. Migração dos genomas anteriores. Sons novos de ataques comuns. Cinco silhuetas de cogumelos no jardim, sem mover estantes ou corredores. Textos e galeria original não editados. Cache 5.9.
- Testes: {"syntax":"OK","splitPlatforms":511,"splitGap":63,"mergeCollision":true,"motions":[null,"still","zigzag","slide","hop","spin","seek","orbit"],"simSteps":100000,"enemyGenomes":164,"enemyModes":6,"minionShotEvents":108,"stepsWithBelowEnemies":61127,"archive":96,"heritageRestored":true,"lost":20,"wins":21,"damage":132,"healed":30,"maxAltMeters":1891,"maxEntities":82,"forcedSuccessions":240}. Genomas distintos não comprovam diversidade visual perceptual; aprendizagem evolutiva leve, não rede neural. Sem navegador ou celular físico nesta rodada.

## V5.8 — Plataformas híbridas e organização botânica

- Genoma de plataforma ampliado de cinco para oito parâmetros, com migração do arquivo anterior; movimento e efeito combináveis, padrões de superfície, distribuição irregular e uma cadeia de apoios fixos com mudança máxima de uma faixa por grupo. A distância de queda antes de resgate foi reduzida para manter o personagem no campo visual. Corações quando a vida está cheia valem pontos; danos e recuperação são contados separadamente. Mais inimigos surgem abaixo. Controles existentes preservados.
- Estufa: 303 espécimes internos alinhados com as 14 estantes externas, três níveis por grupo; oito estantes internas reservadas a cogumelos, ervas e ferramentas; espantalhos e objetos deslocados para fora das estruturas. Cogumelos, ervas e vassouras agora interativos com descrição e registro de descoberta. Mantidos catálogo e IDs de plantas. Cache 5.8. Textos e galeria original não editados.
- Testes: {"syntax":"OK","anchors":1425,"combinations":24,"archive":96,"indoorPlants":303,"allOnShelves":true,"reachable":true,"navCells":7630,"simulationSteps":100000,"lost":24,"wins":17,"damage":149,"healed":29,"maxAltMeters":1496}. Verificação geométrica dos apoios, não prova de passagem em todas as circunstâncias; grade de navegação não é inspeção visual. Sem homologação física de celular ou áudio nesta rodada.

## V5.7.2 — Desafio progressivo e homologação funcional das plataformas

- Uma plataforma fixa por grupo e outra segura fixa ou móvel, mais uma mutante; maior diversidade sem bloquear rota. Vida automática somente a cada terceiro guardião, corações menos frequentes, chefes com resistência progressiva, inimigos mais resistentes/rápidos e ataques mais intensos com avanço. Em paisagem os comandos ficam nas margens laterais reservadas, liberando altura. Spin com face projetada. Cache 5.7.2.
- Comparativo de 100.000 passos com controlador simples, mesma semente, teste funcional dos onze tipos e 240 sucessões forçadas: {"before":{"lost":8,"wins":47,"maxAltMeters":3007,"maxEntities":82},"after":{"lost":14,"wins":39,"maxAltMeters":3457,"maxEntities":85},"behavior":{"still":"OK","slide":"OK","spin":"OK","hop":"OK","vanish":"OK","zigzag":"OK","trap":"OK","spring":"OK","ice":"OK","fire":"OK","thorn":"OK"},"forced":240}. Não equivale a teste físico ou qualidade percebida.

## V5.7.1 — Estufa transitável e envelhecimento de vidro

- Jardim: plantas deslocadas das travessias para estantes laterais, corredores e ligação H preservados; colisão com plantas, estantes, objetos e lago. 22 estantes de madeira com níveis, cogumelos variados, vasos de ervas, ramos secos suspensos e vassouras. Espantalhos redesenhados em tecido, palha, chapéu e travessa, posicionados fora da passagem. Vidros substituem gosma animada por manchas amplas escuras, amarelamento, arranhões e focos de mofo estático. Salas restantes: ganho de som aumentado com compressor, sons de interação e respeito à preferência geral na primeira interação. Plataformas opcionais herdam tipo e parâmetros; centro de rotação acompanha jogador. Cache 5.7.1.
- Testes de sintaxe, conectividade em grade e simulação do jogo: {"syntax":"OK","gardenReachable":[true,true,true,true,true,true],"navCells":7575,"plants":403,"shelves":22,"plantCollision":true,"doorClosed":true,"simulation":100000,"losses":8,"wins":47,"maxAltMeters":3007,"stepsWithBelowEnemies":36737,"types":["still","slide","trap","zigzag","vanish","hop","spring","spin","fire","thorn","ice"]}. Grade é aproximação do movimento e não teste visual; celular e som físico pendentes.

## V5.7 — Ascensão quadrada, plataformas evolutivas e som do portal

- Campo lógico 960×960, três faixas com alturas alternadas, dois apoios estáveis por conjunto e um mutável; câmera acompanha descida limitada, salto diagonal ampliado, disparo para baixo (↓+Espaço ou Abaixo), inimigos também abaixo. Onze tipos, incluindo spin por projeção horizontal, salto vertical, desaparecimento, zigue-zague, alçapão, mola, gelo, fogo e espinhos. Parâmetros herdados em arquivo de 96 genomas, rota segura, maior pressão e menor frequência de vida. Controles fora do campo.
- Portal: ganho maior, compressor, harmônicos e vento filtrado. Jogo: efeitos mais audíveis. Cache 5.7. Textos e galeria original não editados; áudio compartilhado do portal.
- Testes: {"syntax":"OK","square":[960,960],"downward":true,"diagonal":true,"platformKinds":["still","zigzag","slide","spring","spin","trap","hop","thorn","vanish","fire","ice"],"threeLaneRows":203,"forced":240,"platformArchive":96}. Sem homologação de imagem, áudio ou toque em dispositivo.

## V5.6.1 — Recortes de artes ancestrais

- Além das superfícies paramétricas do genoma, dois recortes das artes reais dos dez chefes anteriores são compostos no corpo do descendente, com máscara poligonal ou elíptica e transparência controlada. Deformação radial discreta evolui por fase, e padrões de pontos passam a admitir deslocamento entre linhas. Tudo confinado ao retângulo do chefe. Cache 5.6.1. Sintaxe e execução de desenho com contexto Canvas simulado; não constitui inspeção visual real.

## V5.6 — Oficina evolutiva dos guardiões

- Genoma de 24 parâmetros discretos; dez arquétipos iniciais, cruzamento com descendentes, mutação de 4–12 loci por nascimento, arquivo local móvel de até 128 genomas, seleção por qualidade e exploração aleatória. Identidade serial e linhagem, persistência local sem envio externo. Padrões geométricos, monocromia, sobreposições recortadas, gradientes, deformação radial, membros articulados opcionais e órgãos sensoriais; desenho limitado ao retângulo do chefe, mantendo colisões e controles. As artes anteriores permanecem no código como fallback.
- Aprendizagem de máquina online leve: quatro contextos de comportamento (movimento e permanência no ar), bandit contextual com contagem de ataques e recompensa por dano efetivo, escolha exploratória e aproveitamento de habilidades herdadas. Variação de movimento, velocidade e curvatura. Não é rede neural nem gerador de imagens por IA; não reutiliza todos os pixels/arquivos do site, mas gramáticas paramétricas. Avisos e limites preservados. Textos e galeria original não editados. Cache 5.6.
- Testes: {"syntax":"OK","generated":2000,"distinctGenomes":2000,"zeroLimb":190,"mono":224,"offspring":1999,"archive":128,"restoredSerial":2001,"learnedSelections":322,"selectionTrials":500,"forcedSuccessions":240,"simulationSteps":100000,"lost":18,"wins":28,"maxAltMeters":863,"maxEntities":49,"heritageBytes":2908}. Os genomas distintos foram medidos pela assinatura, não por comparação perceptual de imagens. Teste de recompensa sintético; simulação de jogo independente. Sem homologação visual, sonora, tátil ou de desempenho real em navegador/celular.

## V5.5 — Balanceamento, controles simultâneos e eventos discretos

- Ascensão: plataformas um pouco mais largas e com desníveis menores; bônus de vida com intervalo limitado na geração, recuperação e respiro entre chefes, menor pressão dos inimigos durante a luta, limpeza de projéteis entre fases, tolerância de salto após sair da plataforma (85 ms), botão Acima também no chão e correção angular limitada a 0,19 rad para disparos ascendentes perto do chefe. Controle tátil separado por identificador de ponteiro, sem misturar teclado e toque. Quatro paletas por altitude, sem cobrir o campo de jogo. Teclado e clássico preservados.
- Dez ambientes: aparições temáticas discretas ao fundo, sem interação obrigatória, respeitando redução de movimento; som periódico suspenso durante portal aberto. Galerias alternativas: fallback da miniatura quando imagem completa falha; loja: filtros com estado acessível; entrada: resposta visual ao toque. Textos e galeria original sem alterações diretas. Cache 5.5.
- Testes comparativos (mesmo controlador simples e três sementes, 100.000 passos por versão por semente): {"before":[{"lost":38,"wins":1,"maxAlt":322,"maxEntities":40},{"lost":41,"wins":0,"maxAlt":294,"maxEntities":45},{"lost":37,"wins":1,"maxAlt":347,"maxEntities":41}],"after":[{"lost":20,"wins":27,"maxAlt":966,"maxEntities":48},{"lost":24,"wins":26,"maxAlt":726,"maxEntities":46},{"lost":22,"wins":24,"maxAlt":360,"maxEntities":51}],"forced":240,"syntax":"OK"}. Vitórias forçadas separadas das vitórias simuladas. Sem homologação física, visual ou auditiva nesta rodada.

## V5.4 — Novos guardiões e atmosfera

- Ascensão: quatro novas anatomias (Viúva de Vitral, Leviatã de Névoa, Cálice Invertido e Serpente do Eclipse), total de dez. Novas famílias de ataques, cinco movimentos de chefe, rituais secundários e nomes por geração. Gradientes de materiais, iluminação de fundo e sinais sonoros posicionados em estéreo quando suportado. Vibração distinta no despertar e mudança de fase. Faixas de toque mantidas.
- Dez ambientes: iluminação ambiental por família temática, estéreo opcional na paisagem sonora, vibração de descoberta e redução de partículas/blur em aparelhos de toque. Galerias não originais: acesso direto a categorias e suspensão de troca de miniaturas com portal ou movimento desativado. Loja: filtro Guardados. Entrada: iluminação radial durante despertar. Páginas Textos e galeria original não editadas. Cache 5.4.
- Validação do modelo e sintaxe: {"syntax":"OK","forced":240,"types":10,"attacks":["eye","gear","rain","feather","thread","bell","sigil","mist","chalice","eclipse"],"uniqueNames":240,"simulationSteps":100000,"losses":38,"actualWins":1,"maxAltitudeMeters":322,"maxEntities":40}. Sucessões forçadas não são partidas reais; simulação automatizada usa controlador simples. Não houve teste de navegador, dispositivo, áudio ou implantação Pages nesta rodada. Realismo ainda é estilizado em Canvas 2D.

## V5.3.1 — Ajustes de encaixe

- Reforçada a prioridade CSS da posição dos controles auxiliares nos dez ambientes; painel auxiliar do jogo abre dentro dos limites da tela, e o modo clássico pausa enquanto ele estiver aberto. Cache 5.3.1. Revisão estática e sintaxe, sem homologação visual.

## V5.3 — Campo de jogo livre e interação móvel

- Jogo: campo Canvas separado das faixas de HUD e controles em telas compactas/táteis, botões com rótulos Pular, Atirar e Acima, movimento à esquerda, áreas de toque de pelo menos 48 px. Faixa inferior reorganizada em paisagem. ResizeObserver acompanha a área real do Canvas. Salto com retenção breve do toque e buffer de 120 ms antes do pouso. Teclado e modo clássico mantidos.
- Dez ambientes: controles e mensagens ajustados para toque, painéis de leitura roláveis, vibração discreta em ações, respeitando a preferência existente. Galerias geométrica e prismas: gesto lateral no visualizador, alvos maiores e pausa na troca de miniaturas enquanto o visualizador está aberto. Loja: filtros maiores, detalhes roláveis e proteção contra dados locais inválidos. Entrada: ajustes para telas estreitas e paisagem. Textos e galeria original preservados nesta rodada.
- Validação: sintaxe JS, salto com movimento simultâneo, salto em buffer antes do pouso e 120 sucessões forçadas de guardiões no modelo. Sem navegador ou celular físico nesta rodada: dimensões reais, sobreposições, multitoque, áudio e vibração ainda precisam de homologação. Cache 5.3.

## V5.2 — Navegação tátil e rituais dos guardiões

- Menu compartilhado: em telas compactas, seis prévias triangulares por grupo em uma grade estável, com rótulos maiores, alvos de toque amplos e adaptação à orientação. Órbita original mantida no desktop; entrada Iniciar e autenticação desativada mantidas.
- Ascensão: ataques próprios para cada uma das seis anatomias, com rituais secundários por geração; avisos antes de cada ataque e novas formas de projéteis. Áudio ativado ao despertar quando a preferência do portal permite. Controles táteis ampliados. Cache atualizado para 5.2.
- Teste de sintaxe dos scripts e sucessão forçada de 120 guardiões no modelo; seis famílias de ataques iniciais verificadas. Não equivale a vitórias jogadas. Sem teste físico em celular, renderização, áudio ou implantação Pages nesta rodada. Textos e galeria original não editados; o menu compartilhado é atualizado.

## V5.1 — Portal e Ascensão sem fim

- Entrada principal: botão Iniciar, transformação do triângulo em olho, menu orbital, fundo desfocado, expansão recortada na navegação. Login temporariamente desativado, rota antiga redireciona à entrada; implementação anterior permanece no histórico Git. Página Textos movida integralmente para textos.html (mesmo blob), sem alterar seu conteúdo. 17 destinos incluindo Início. Menu em três grupos (6/6/5) nos celulares; miniaturas estáticas em telas compactas para reduzir custo. Som e vibração configuráveis na entrada; vibração depende da API do navegador e do aparelho. Cache 5.1, preserva notícias e inclui nova entrada.
- Jogo: vitória sobre um guardião não encerra a partida; próximo chefe após avanço de 24 m e intervalo mínimo de 5 s. Seis anatomias-base com variações determinísticas de dimensões, cristas, olhos, membros, símbolos e paletas; nomes por geração. Três barras em cada chefe, ataques dirigidos, chuva de projéteis e varreduras laterais com aviso. Poderes de disparo simples, duplo e triplo, plataformas móveis com transporte do jogador e do bônus. Sons sintetizados, alertas e vibração opcional. Modo clássico preservado.
- Ambientes: dez paisagens sonoras procedurais distintas, ativadas pelo botão de áudio; controles táteis maiores nos ambientes de exploração e ajustes do menu compartilhado. Acessibilidade: armazenamento tolerante a falhas, prévias sem painel auxiliar, controle de movimento preservado.
- Validação executada: 100.000 passos no teste novo (17 guardiões derrotados, 44 derrotas, máximo de dois guardiões vencidos na mesma tentativa; 715,3 m); 100.000 passos na regressão adaptada (18 guardiões derrotados, 44 derrotas, 794,0 m). Teste isolado forçou 120 sucessões de chefes e obteve 120 combinações de parâmetros distintas; não equivale a 120 chefes vencidos em partidas reais. Sintaxe JS validada. Inspeção estática dos 17 destinos confirmou viewport e portal; teste do portal com DOM simulado em quatro resoluções (320×568, 390×844, 844×390, 1280×800) verificou acesso aos 17 destinos por grupos e chamadas de vibração. Nenhuma homologação visual ou auditiva em navegador ou celular físico nesta rodada; toque real, offline, todas as interações internas e implantação Pages ainda precisam de validação. Sem agentes independentes.

## V5.0 — Ascensão do Caçador

- Jogo: plataformas ascendentes geradas sob demanda, câmera vertical, colisões unidirecionais, retorno a uma plataforma com perda de vida em caso de queda. Cinco vidas iniciais. Poder desbloqueado aos 26 m de altura, disparo horizontal com espaço e vertical com seta para cima + espaço no ar; controles de toque. Chefe surge aos 42 m: três barras de 160 pontos, cada barra perdida soma três níveis de dificuldade e intensifica os ataques. Vitória ao esgotar a terceira barra. Inimigos menores têm barras de vida e podem ser eliminados independentemente da progressão do chefe. Bônus de vida e poder em plataformas, com chance básica de 29% e garantia após quatro oportunidades vazias; inimigos derrotados têm chance de 8% de deixar um bônus. Poder limitado a 15 para manter balanceamento inicial. Pontuação e recorde de altura; o modo clássico permanece acessível. Mantidos o menu do olho, as alterações CIS da versão mesclada e as artes anteriores.
- Jardim: IDs distintos para o espécime exterior e o grupo interno da variedade compartilhada, mantendo o mesmo cultivar no catálogo. Biblioteca: fragmento opcional após vitória, com chave própria de descoberta para não desbloquear indevidamente o Livro Sem Nome. Cache shell 5.0, com inclusão do motor e sem apagar o cache de notícias.
- Validação efetivamente executada: 100.000 passos de simulação determinística com estratégia de escalada e disparo, sem invulnerabilidade artificial: 15 vitórias, 42 derrotas, altura máxima de 529,5 m, terceira fase do chefe atingida, até 41 objetos ativos contabilizados (plataformas, inimigos, disparos, ataques e bônus). Testes unitários de bloqueio e direção do disparo, alcance das plataformas iniciais, três barras e vitória, recuperação, poder e derrota. Teste reproduzível: `node tests/climb50.test.cjs`. Sintaxe dos scripts validada. Três testes de inicialização, salto e atualização do estado com DOM e Canvas simulados: escalada em 1280×800 e 390×844 e modo clássico em 1280×800. Não equivalem a testes reais de navegador, renderização visual ou interação tátil. Sem capturas novas, homologação auditiva, teste real do registro da vitória na Biblioteca, regressão completa das outras páginas ou agentes independentes. O balanceamento é inicial.

## V4.9 — Teatro dos impossíveis

- Três novas composições de cenário: rostos suspensos, engrenagens pendulares e flores surrealistas. Seis variantes visuais de inimigos, membros articulados, animações em passos e procissão cenográfica temporária. Mantidas as colisões e mecânicas anteriores. Liberação de nós de áudio; cache 4.9, notícias preservadas.
- Validação: 7/7 verificações de interface em 1280×800 e 7/7 em 390×844; 3/3 mundos renderizados por fixture visual; 6/6 testes do leitor; sintaxe JS aprovada. Simulação de 100.000 passos com cinco estratégias determinísticas, sem invulnerabilidade: 74 mortes, maior duração 26,217 s, nenhuma inconsistência numérica observada; as estratégias não chegaram ao terceiro mundo nem viram a procissão. Um teste separado com invulnerabilidade exclusiva de teste verificou os três tipos de inimigos, relíquia, procissão e reinício. Não equivale a uma partida integral normal. Sem agentes independentes. Áudio físico, balanceamento da dificuldade, servidor e GitHub Pages não homologados.

## V4.8

Recortes, relíquia temporária e acabamentos das flores góticas. [Relatório](testes-v48/RELATORIO.md).

## V3.6

- Jardim: jasmim e nenúfares; relógios de lira e misterioso; mosaicos e nichos nas catacumbas; acabamentos dos livros e cache atualizado. [Relatório](testes-v36/RELATORIO.md).

## V3.4

Arcos floridos, mariposas, planetário e carrilhão, pisos por setor e reflexo de folha. Ver `testes-v34/RELATORIO.md`.

## V3.3

Novas plantas, marionetes articuladas, relógios de água, vela e torre, relevos e névoa. Ver `testes-v33/RELATORIO.md`.

## V3.2

Pranchas do Bestiário, oficina de manivela e biela, novas plantas e detalhes de catacumbas e relógios. Ver `testes-v32/RELATORIO.md`.

## V3.1

Folhas com frente e verso e lombada fixa; novos tipos de relógio; jardim ampliado; detalhes no teatro, catacumbas e alquimia. Pesquisa e resultados em `testes-v31/RELATORIO.md`.

# V3.0 — revisão incremental

Reações de alquimia, folheamento, teatro, relógios, autômatos, detalhes das catacumbas e regressões. Ver testes-v30/RELATORIO.md.

# V2.8 — 11/12/2026
Frascos volumétricos, objetos sobre a bancada, estantes responsivas, ornamentação e efeitos nos ambientes; revisão de entradas e navegação. 20.000 casos automatizados em 20 perfis e 34 cenários Chromium aprovados. Ver README para limites.

# V2.6 — 11/12/2026
Diversidade de relógios e autômatos, labirinto ampliado, três estantes com 36 poções, capas, teatro e jardim enriquecidos. Ver README para testes e limites.

# V2.4 — 11/12/2026
Três galerias independentes no portal compartilhado e login, recuperação da galeria original, melhorias incrementais nos dez ambientes e prévia integral. Ver README para testes e limitações.

## V2.1 — 11/12/2026
- Véu translúcido desfoca a página quando o olho abre; triângulos e brilho continuam nítidos.
- Dez salas SVG/CSS com mecânicas próprias e arquivo de descobertas; navegação compartilhada em 14 triângulos, duas órbitas.
- Prévia portátil dos dez ambientes, 20 cenários de teste e seis testes unitários do leitor. Limitações no README.

## V2.0 — 11/12/2026
- Duas composições de galeria com alternância discreta, 14 prismas em desktop / 7 no celular; layout clássico preservado.
- Carrosséis independentes por categoria, dupla camada pré-carregada com transição suave, molduras facetadas, brilho itinerante e estrelas nos vértices.
- Pirâmide CSS compartilhada, olho maior quando aberto, 52 raios, 22 fragmentos, 12 correntes de luz e 3 ondas; emissão desligada quando fechado; simulação de vento na galeria e nos textos.
- Revisão das prévias autônomas, inclusive base URL de Textos em ambiente de prévia.
- Testes de galeria e menu em desktop/celular e seis testes de regressão do leitor; limitações de integração descritas no README.

## V1.9 — Galeria geométrica
94 imagens originais preservadas, janelas triangulares e hexagonais flutuantes, visualizador e download, fundo violeta gerado. Galeria anterior preservada em galeria-original.html.

## V1.8 — 11/12/2026
- Olho exclusivamente CSS, abertura e partículas radiais.
- Janelas triangulares orbitais no menu compartilhado; plano independente por destino.
- Login preserva giro 3D e recortes automáticos.
- Cache de shell atualizado, cache anterior de notícias mantido.

## V1.7 — 11/12/2026

- Protótipo de login triangular com giro CSS 3D, contração e órbita autônoma de três recortes sobre páginas fixas. Prévia avulsa usa imagens; servidor usa páginas reais quando carregadas. Sem autenticação nesta etapa.
- Matéria fornecida pelo usuário incorporada integralmente ao acervo local; ocultação de matérias incompletas; conector experimental Agência Brasil com opt-in jornalístico `MYSITE_EBC_JORNALISTICO=1`, sujeito a validação de direitos e estrutura HTML.

## V1.5 — 11/12/2026

- Movimento contínuo, órbita de triângulos apontados ao olho e leitor integral com download fiel.
- Adicionados três conectores candidatos de conteúdo licenciado; sem homologação externa.
- Seis testes de extração e testes de interface com dados locais; sem publicação no GitHub.

## V1.4 — 11/12/2026

Movimento contínuo para a direita, retorno aleatório pela esquerda, transparência, sete formas, menu triangular, títulos móveis e capacidade inicial de 400 notícias. 20 notícias iniciais reais; teste de carga com 400 registros sintéticos, coleta externa não homologada.

# V1.2 — 11/12/2026

- Refinamento visual e funcional da página Textos.
- Prévia autônoma e capturas do HTML executado no Chromium.
- Testes da interface em desktop e celular; coleta externa e cache PWA ainda não homologados.

# Histórico
## 1.1 — 11/12/2026
- Nuvem responsiva com tamanhos/cores determinísticos variados, movimento suave e opção de pausa.
- Leitura em tela preta, transição de recorte, download TXT, RSS/Atom, cache local e service worker.
- Portal ocular compartilhado com quatro destinos existentes e transição por recorte.
- Conteúdo original dos textos preservado; login legado inseguro não publicado.
- Testes em ambiente local; rede externa indisponível neste ambiente, portanto fontes candidatas ainda não homologadas individualmente.

## V1.3 — 11/12/2026
Removido cabeçalho, marca e dicas visuais; nuvem livre com movimento aleatório; menu do olho preservado.
