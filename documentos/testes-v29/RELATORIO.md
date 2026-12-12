# MYSITE 2.9 — revisão parcial, 100.000 casos automatizados

## Escopo e limitação

A solicitação foi de 20 agentes de IA independentes, ou pelo menos cinco, com especialidades artísticas e de jogos e 100 mil ciclos de crítica/correção. Não havia recurso disponível para iniciar esses agentes. Nenhum agente de IA independente foi executado; a revisão foi realizada por um único assistente. Não se atribuem os resultados a agentes fictícios. Os 100.000 casos são verificações parametrizadas de propriedades e dados em código real, 5.000 por perfil, e não ciclos de IA ou 100.000 alterações. A mesma bateria foi executada antes e depois das mudanças, com a mesma semente para regressão; ambas passaram. As mudanças surgiram de inspeção direta do código e das capturas, não de falhas apontadas pela bateria de propriedades.

## Alterações

- Grimório, Herbário e Bestiário: textura de capa e papel, relevo e sombras.
- Teatro: profundidade da moldura e sombras de silhueta.
- Relógios: diferenciação material em quatro estilos (madeira, marítimo, industrial, vidro violeta).
- Alquimia: sombreamento dos frascos e armários; realce ao foco; escolha, despejo e retorno pelo teclado; tratamento de perda da captura do ponteiro.
- Autômatos: piso com textura e profundidade.
- Jardim: proteção contra fechar a porta quando o personagem está na passagem.
- Compartilhado: tolerância a armazenamento nulo/malformado, áudio não iniciado em página oculta, reinício de ambiente na prévia sem recarregar página externa; atualização do cache estático. Textos, galeria original e aparência da biblioteca mantidos. A prévia antiga dos mistérios foi sincronizada com a prévia integral e abre no Grimório.

## Resultados

- 100.000/100.000 propriedades após correções, 20 grupos de 5.000; relatório auditoria.json e fonte tests/auditoria_v29.cjs.
- 34/34 cenários Chromium, 17 destinos em 2 tamanhos de tela, sem erros de JavaScript registrados; relatório ui.json.
- 3/3 regressões adicionais de interação, incluindo armazenamento simulado, reinício e teclado; regressoes.json.
- 6/6 testes unitários do leitor.

## Limitações restantes

Não houve crítica artística independente. Não houve reconstrução WebGL com materiais físicos, nem validação auditiva em hardware real, nem teste de toda a extensão do labirinto, nem homologação de servidor/autenticação/coleta online. A abertura direta por file:// foi bloqueada pela política do navegador do ambiente; os testes da prévia foram executados por set_content no Chromium. Não houve publicação GitHub.
