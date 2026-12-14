# Atlas dos mundos — expansão do portal 5.20

Entrada: index.html → Explorar o Atlas; o menu orbital preserva os 17 destinos e oferece um atalho separado, inclusive por teclado. Atlas → Masmorra / Observatório / Diário e páginas originais. As catacumbas 3D originais e seus selos foram preservados; a nova masmorra é um jogo independente com mapa 2D e perspectiva 3D, sem dependências externas.

## Como jogar
Escolha uma semente (até 64 caracteres) e nível 1–8, gere, use setas/WASD ou controles táteis. Reúna três runas, chegue à saída. O botão reiniciar mantém a semente. O observatório é ficcional e oferece três desafios reproduzíveis. O diário registra até 100 vitórias localmente, sem conta ou sincronização. O progresso parcial é salvo localmente e restaurado ao abrir a masmorra sem parâmetros. Abrir uma semente explícita ou gerar outra substitui a expedição ativa. O service worker inclui os novos arquivos para cache opcional.

## Validação
Executado em JavaScript: 1.000 sementes nos oito níveis, determinismo, bordas, itens distintos, paredes, saída bloqueada, caminhos até as runas e vitória. Reproduzir: `node tests/masmorra-procedural.test.cjs`. Navegação: alvos do atlas conferidos contra a árvore do repositório. Não foi executada a suíte Playwright nem verificada publicação GitHub Pages nesta rodada.

## Rollback
Reverter o commit desta expansão. Nenhum ambiente original, imagem ou dado histórico foi removido.

## Segunda evolução — perspectiva e continuidade
Modo 3D por raycasting em primeira pessoa, com o mesmo mapa e posição do modo 2D. Setas esquerda/direita giram; acima/abaixo avançam/recuam. Renderização somente ao interagir, sem loop contínuo, com oclusão de runas e porta pelo buffer de profundidade. Dica opcional orienta ao objetivo mais próximo por busca em largura. Compartilhamento usa apenas a semente e o nível, não o progresso. O diário mantém seu formato original.

Validação executada: 1000 sementes, 164000 raios contra paredes e 174032 movimentos guiados; teste de restauração, rejeição de posição inválida e runas duplicadas. Reproduzir com `node tests/masmorra-perspectiva.test.cjs`. A validação visual em navegador continua pendente.

## Terceira evolução — encontros e exploração
Encontros determinísticos por semente, independentes do gerador original: nichos com relíquia (preferência por becos sem saída), altar com enigma de três alternativas, guardião estático que concede selo, armadilhas que reduzem a luz e tocha que recupera a luz. A lanterna nunca fica abaixo de 25%; encontros não bloqueiam a rota principal. Inventário e exploração são salvos junto ao progresso; os registros antigos são migrados sem perder posição ou runas. Mapa oculto opcional revela células próximas ao jogador; pode ser desativado a qualquer momento. A perspectiva escurece conforme a luz. Não há combate, IA de criaturas nem novas salas geométricas nesta versão.

Testes executados: 2000 sementes, 12250 eventos, 346594 movimentos até a vitória; determinismo, posições distintas, respostas erradas, idempotência, limites de luz, restauração e sanitização. Comando: `node tests/masmorra-encontros.test.cjs`. Homologação em navegador e publicação Pages ainda pendentes.

## Quarta evolução — mundos interligados
Dois portais por semente levam a páginas reais do site; a travessia é voluntária e o progresso permanece salvo localmente. Para retornar, use o menu orbital → Atlas → Masmorra. Um espectro não bloqueante patrulha corredores por turnos e procura o jogador por busca limitada a quatro passos; o contato reduz 8 pontos de luz, respeitando o mínimo de 25%. Não altera a geometria nem as posições anteriores. A busca do Atlas filtra os destinos sem distinguir acentos. Testes: 2500 sementes, 5000 portais, 435232 turnos simulados e 24791 contatos; colisão, restauração e vitória. Comando: `node tests/masmorra-mundos.test.cjs`. Teste de renderização em navegador e verificação do Pages pendentes.

## Quinta evolução — arquitetura procedural
Seletor Corredores clássicos / Câmaras e corredores. O modo clássico mantém a geometria e sementes anteriores; o novo modo abre salas 3×3 conectadas ao piso existente, sem alterar runas, saída ou bordas. Quatro temas de materiais (âmbar, lunar, obsidiana, jade) com textura de alvenaria calculada no raycasting, sem arquivos externos. O diário, compartilhamento e salvamento registram a arquitetura; registros antigos continuam clássicos. Testes executados: 2000 sementes, 6250 câmaras, 37604 células de parede abertas, 25000 raios e 249112 movimentos com espectro. Comando: `node tests/masmorra-arquitetura.test.cjs`. Não são modelos 3D de malha: a perspectiva usa raycasting. Homologação visual pendente.

## Sexta evolução — passagens secretas
Portas determinísticas em paredes internas com piso nos dois lados, abrindo atalhos físicos opcionais. Aproxime-se da parede (e olhe para ela em 3D); o botão Investigar parede fica disponível. Uma runa é necessária, mas não é consumida. As portas abertas alteram a mesma grade usada por colisão, dicas, espectro e raycasting; o diário registra a quantidade descoberta. Posições de encontros e portais são calculadas sobre a geometria original para preservar salvamentos. As portas nunca são obrigatórias e não modificam o entorno da saída. Testes: 2000 sementes, 6250 aberturas, 12500 raios e 246538 movimentos; bloqueio, orientação, restauração sobre a porta e vitória. Comando: `node tests/masmorra-segredos.test.cjs`. Homologação visual em navegador pendente.

## Sétima evolução — missões e conquistas
Painel de cinco objetivos, com três runas e saída obrigatórias e artefatos, segredos e portais opcionais. A travessia é registrada ao acionar o link de um portal válido, uma vez por destino, e persistida antes da navegação. O diário calcula sete conquistas e estatísticas a partir das últimas 100 vitórias; não há conta ou ranking global. Dados antigos permanecem legíveis; atributos ausentes não concedem conquistas retroativas de artefatos ou portais. Corrigido o avanço de nível para usar a semente e arquitetura ativas, não edições não confirmadas no formulário. Testes: 2500 cenários, 128920 registros processados e 10000 verificações de visita. Comando: `node tests/masmorra-progresso.test.cjs`. Homologação visual e Pages pendentes.

## Oitava evolução — áudio e desempenho
Som opcional sintetizado via Web Audio: ambiência contínua suave, nove efeitos para passos, paredes, runas, portas, espectro, vitória, encontros, portais e giro. O efeito do espectro usa panorâmica estéreo relativa à orientação. Ativação explícita a cada abertura, volume e qualidade armazenados; áudio desligado quando a aba fica oculta. Qualidade econômica reduz a resolução interna de 480×300 para 240×150 (75% menos pixels e metade dos raios por quadro), sem modificar o mapa. Controles de movimento recuperam foco do mapa, e teclas não são interceptadas em campos editáveis ou resumo de detalhes. Teste executado: 8000 verificações de panorâmica, 2000 cenários de preferências, 9 tipos de efeitos usando contexto de áudio simulado. Comando: `node tests/masmorra-audio.test.cjs`. Não foi medido desempenho em hardware real nem ouvido áudio no navegador.