# Cognita Keynote — Implementação

| Checkpoint | Data | Conteúdo |
|---|---|---|
| P0 | 29/11/2026 | Motor, assets essenciais, cena **Aplicabilidade** completa, execução offline (aprovada visualmente). |
| P1a | 29/11/2026 | Cenas **Validação** (45 s) e **Viabilidade financeira** (60 s) completas (aprovadas como V1). Ciclo do produto virou componente compartilhado. Dados e peças das duas cenas prontos para reuso no modo defesa. |
| P2 | 29/11/2026 | Cenas **Problema** (30 s), **Inovação** (25 s, agora em duas batidas) e **Produto** (15 s) completas. Passagem contínua Produto → Aplicabilidade. |
| Abertura | 29/11/2026 | **`intro.origin`** (10 s) implementada para validação visual isolada. |
| P3a | 29/11/2026 | **Modo defesa**: infraestrutura, central privada (`controle.html`) e três painéis (Financeiro, Riscos, Concorrentes; 13 telas). Pesquisa, Produto e Segurança reservados. |
| **V2 · A** | 30/11/2026 | **Reestruturação V2** pelas 12 páginas do deck original (`docs/V2.md`): catálogo com 12 cenas e 265 s, ponte V1 → V2, Problemática da V1 movida para a cena `audience`, **nova Problemática** (`problem.context`, página 2). Checkpoint da V1: tag `v1-final` + `backups/keynote-v1-f1b2104-dist.zip`. |
| **V2 · B** | 30/11/2026 | **V2 completa**: as 12 cenas definitivas (15 comandos), sem placeholder; texto reduzido; configuração central da equipe e das fotos (`src/config/equipe.js`); moldura institucional; contorno do Pará (IBGE); checagem de legibilidade no smoke para todas as cenas; capturas em `backups/keynote-v2-capturas.pdf` e `backups/keynote-v2-visao-geral.png`. |

**V2 completa.** Plano, mapa das 12 cenas, regras de ritmo e de direção visual, configuração e pendências: `docs/V2.md`. Falas e tempos: `ROTEIRO.md` v0.3. As seções "Decisões visuais (P1a/P2)", "Cena Validação", "Cena Problema da V1" e a tabela da demo abaixo descrevem a V1 e ficam como histórico; o que vale para a V2 está em `docs/V2.md`.

## Arquitetura

```
index.html              palco #stage (1920×1080) + #layers + #blackout
controle.html           central privada do modo defesa (2ª página do build)
src/main.js             ponto de entrada: viewport, presenter, teclado, data-motion, modo defesa
src/engine/
  viewport.js           escala min(w/1920, h/1080), letterbox, centerInStage()
  navigation.js         modelo PURO de navegação + bindKeyboard()
  presenter.js          fonte única de verdade {sceneId, beatId}; monta/desmonta cenas
  timeline.js           GSAP, tokens de movimento, decisão de movimento (sistema / ?motion=)
src/data/               DADOS PUROS (sem DOM) — reutilizáveis no modo defesa
  finance.js            lê finance.json; deriva 17,94 / equilíbrio / marcos; formata pt-BR
  validacao.js          evidências da Validação (datas, durações, recortes, status, fotos)
  problema.js           indicadores verificados da Problemática + lista dos excluídos e motivo
  concorrentes.js       alternativas (ênfase + méritos) e posicionamento
  ciclo.js              passos do ciclo do produto (fonte única)
  riscos.js             matriz de riscos (planilha): níveis, plano de ação, sínteses
src/config/equipe.js    o que a equipe edita: integrantes, técnico, autorização das fotos
src/components/         peças visuais compartilhadas entre cenas (marcador, ciclo, moldura)
  ciclo.js/.css         ciclo CONHECER → … → APRENDER ↺ (faixa na Aplicabilidade, palco na Validação)
  marcador.js           marcador de cena (topo esquerdo) + selo de honestidade (topo direito)
src/scenes/
  catalog.js            V2: 12 cenas, 15 batidas (pagina, v2), IDs = ROTEIRO.md, fala/tempo (dados puros)
  registry.js           id → módulo de cena (12 módulos; placeholder só para cena nova)
  placeholder.js        cena provisória (só título/batida)
  intro/ · closing/      abertura (tela de espera) e encerramento; moldura institucional compartilhada
  problem/              Problemática (PISA 2022 + barreiras)
  validation/           Pesquisa (quem ouvimos → aprendemos → mudou + evidências)
  audience/             Dados e identidade (2,6% · Pará · +231% + identidade)
  solution/             Solução e ODS (ecossistema)
  innovation/           Concorrentes (alternativas + recorte; criarPosicionamento segue na defesa)
  innovation/           index.js, partes.js (alternativas, posicionamento), CSS
  product/              index.js (as três telas da demo em composição), CSS
  shared/handoff.js     posição do painel do tutor compartilhada por product e applicability
  shared/cena-unica.js  contrato de cena de uma batida (pre/final/entrada) para as cenas da V2
  finance/              index.js (modelo de negócio), custos.js, caixa.js; partes.js = construtores (também da defesa)
  applicability/        index.js (estados + transições), caso.js (dados fictícios + devolutiva), CSS
  validation/           index.js (estados + transições), partes.js (construtores sem timeline), CSS
  finance/              index.js, partes.js, CSS, finance.json (gerado da planilha, não editar)
src/demo/               peças do produto (Aplicabilidade), separadas da produção
src/defense/            modo defesa: estado próprio, central, telas (ver "Modo defesa")
src/styles/             tokens.css (extraídos do Hub), typography.css, stage.css, components.css
src/assets.js           manifesto único de assets (import.meta.glob de assets/)
scripts/                consolidar-assets.mjs, smoke.mjs, iniciar-keynote.ps1
tests/                  node:test: navegação, catálogo × ROTEIRO, demo × Hub, finanças × JSON/FINANCEIRO, validação × VALIDACAO, problema × FONTES, concorrentes × CONCORRENTES, assets
```

### Contrato de cena (todas as cenas prontas seguem)

`create({ root, stage, scene, motion })` devolve `{ enter(beatId, { from, animate }), destroy() }`.

- `enter` **sempre** termina com o DOM no estado exato da batida.
  - Com `animate=false` (voltar, saltar, recarregar, movimento reduzido), aplica o estado final na hora.
  - Com `animate=true`, aplica primeiro o estado de `from` e devolve uma timeline GSAP **pausada**, que o presenter toca. A última ação da timeline é aplicar o estado final de novo.
- Cada cena tem um `apply(chave)` que redefine **toda** propriedade que alguma timeline anima. É isso que deixa voltar e interromper sem resíduo.
- Validação e Financeiro separam **construtores** (`partes.js`: DOM no estado final, a partir dos dados, sem timeline) de **cena** (`index.js`: estados e transições). O modo defesa pode reutilizar os construtores sem a narrativa animada.

### Regras de navegação

- Avançar uma batida anima. Voltar, Home/End, salto e reload vão direto ao estado final.
- Um comando no meio de uma transição interrompe a transição e reconstrói o destino do zero.
- Tecla segurada (autoRepeat) é ignorada. Dois comandos com menos de 180 ms entre eles também.
- Não há autoavanço. A posição fica no hash (`#finance.cash`), então recarregar volta ao mesmo ponto.
- Nenhuma interface de operação no palco. `?debug` mostra um HUD.

### Teclas

| Tecla | Ação |
|---|---|
| → · PageDown · Espaço | avança uma batida |
| ← · PageUp | volta uma batida (sem animação) |
| Home / End | início / fim |
| 1–12 e depois Enter (em até 2 s) | salta para o início da cena N, uma por página do deck (2 = Problemática, 8 = Aplicabilidade, 11 = Fluxo de caixa) |
| R | refaz a animação da batida atual |
| F | tela cheia |
| B ou . | tela preta (liga/desliga) · Esc desliga |
| D | modo defesa: entra **só no encerramento**; dentro dele, sai e volta ao encerramento. Teclas da defesa em "Modo defesa" |

### Parâmetros de URL

- `?motion=on` / `?motion=off`: anima sempre / estático. O padrão segue o sistema. **O notebook do pitch está com "Efeitos de animação" do Windows desligados**, então sem parâmetro a keynote roda estática. O `iniciar-keynote.cmd` usa `?motion=on`.
- `?fotos=off`: troca as fotos da Validação pela composição textual equivalente (contingência se a autorização de imagem não vier).
- `?debug`: HUD com a batida e o modo de movimento.
- `?defesa=off`: desliga o modo defesa (D não faz nada; a central mostra "desligada").

## Decisões visuais (P1a)

1. **A mesma gramática de palco nas três cenas.**
   - Topo esquerdo: um *marcador* da cena (título em dourado + passos, com o atual em branco).
   - Etiquetas douradas carregam decisões e preferências de um lugar para outro.
   - **Selos do topo direito removidos** em 29/11/2026, por decisão do Marcus ("tenho planos pro futuro"): "Demonstração local · dados fictícios", "Projeção condicional · não é resultado" e "Pesquisa qualitativa com especialistas". O componente `criarSelo` (src/components/marcador.js) e a classe `.demo-seal` continuam no código para a volta.
   - Isso diverge do CLAUDE.md §8, que pede informar "Demonstração local · dados fictícios" quando apropriado. Hoje, a honestidade fica nos rótulos dentro das composições: "Projeção" e "tutoria fora do caixa" na legenda do caixa, "proposta · não contratado", "Preços em validação", "não mede aprendizagem" e "Próximo passo · a realizar". Na Aplicabilidade, nada na tela diz mais que os dados são fictícios.
2. **O ciclo é um único componente.** Na Validação, ele nasce grande ("Depois") a partir da sequência fechada "Antes". Na Aplicabilidade, é o marcador do topo. Mesma fonte, mesmos pontos dourados, mesma seta ↺. A banca vê na demo o ciclo que viu na pesquisa. A troca para o componente compartilhado não mudou nenhum pixel da Aplicabilidade (diferença máxima 0 nos cinco quadros).
3. **Cor com significado constante no Financeiro.**
   - Ouro: software, licença, valor positivo.
   - Lavanda: mediação humana.
   - Rosa: negativo.

   A hora de tutoria (lavanda) e a licença (ouro) do primeiro gráfico *viram* as duas trilhas do modelo ("Mediação humana" e "Plataforma Cognita"). O aprendizado "separamos o software da mediação" aparece como movimento, não como texto.
4. **Nenhuma grade de cards.** Cada batida tem uma forma própria:
   - barras comparativas;
   - diagrama de fluxo;
   - barra empilhada + números tipográficos + 39 pontos × 4 blocos;
   - gráfico de barras com linha zero;
   - foto + linha do tempo;
   - sequência → ciclo;
   - foto + palavras-chave.
5. **Escala.** Números de destaque com 76–184 px. Texto essencial com 26–40 px. Rótulos e premissas com 21–25 px, abaixo do alvo de 32 px do CLAUDE.md. Isso foi escolhido para as premissas caberem e continuarem visíveis o tempo todo, e precisa ser confirmado no projetor (ver "Para validar").

## Cena Validação (45 s)

| Batida | Tela | Fonte | Limite respeitado |
|---|---|---|---|
| `validation.listen` | Foto coletiva da Ruaké/UFPA (protagonista) + legenda (instituição, interlocutores, formato, 16/09/2026); "3h20 de diálogo · previstos: 30 min"; linha do tempo 14h30→17h50, em que os 30 min previstos ocupam 15% | VALIDACAO.md §1, §3 | Sem contagem de participantes; o número é estável (sem cronômetro animado) |
| `validation.learning1` | "Evolução da concepção pedagógica": **Antes** (Atividade pronta → Resposta → Progresso, recuado) → **Depois** (o ciclo ↺); "O que aprendemos": *Pessoa antes do diagnóstico* · *O adulto faz parte do processo*; rodapé "Síntese do registro… · representação conceitual" | VALIDACAO.md §2–§4; PRODUCT.md | Aprendizados como síntese, **não citação**; o antes/depois é conceitual, não a interface |
| `validation.learning2` | Captura do Meet **recortada** (sem código da sala, hora, aviso de compartilhamento e controles) + legenda; "Orientações · síntese": Clareza · Pausas · Acompanhamento; caixa tracejada **Mundo SENAI 2026 · 5 e 6/11/2026 · demonstração pública do protótipo · "não mede aprendizagem"**; "Até aqui / Próximo passo · a realizar: pilotos acompanhados com o público-alvo" | VALIDACAO.md §3, §7 | Mundo SENAI sem foto: composição textual provisória, explicitamente não é evidência de aprendizagem |

Fotos: autorização **pendente** em todas (registrada em `src/data/validacao.js` e no `ASSETS.md`). Com `?fotos=off` ou sem o arquivo, a moldura vira texto com as mesmas informações. O teste de fumaça cobre esse modo.

## Cena Viabilidade financeira (60 s)

Todos os números vêm de `finance.json` via `src/data/finance.js`. Nada é digitado no CSS ou na timeline (FINANCEIRO.md §Implementação).

| Batida | Tela | Dados |
|---|---|---|
| `finance.learning` | "Custo da mediação × receita da licença": barra **Tutoria · 1 hora de tutor R$ 25,65 por hora** ("referência do escopo, sem encargos") acima de **Licença Starter · receita líquida por criança R$ 17,94 por mês** (premissa: R$ 399/mês ÷ 20 crianças, depois do gateway 3,99% + R$ 0,39 e do imposto 6%). Barras na mesma escala | `costs.tutorHourlyReferenceExcludingCharges`; 17,94 **derivado** de `assumptions` + capacidade Starter |
| `finance.revenue` | "Quem paga o quê" (diagrama sem cruzamentos). **Patrocinador** (tracejado, "proposta · não contratado") → "Tutoria de uma turma · proposta" → Mediação humana. **Escola ou clínica** → "Educadores da escola · mediação própria" → Mediação, e → "Licença R$ 399 a 699/mês" → Plataforma. **Família** → "Família Plus R$ 39,90/mês" → Plataforma. Ambas as trilhas → **Criança**. Rodapé: **Preços em validação** · Starter até 20 crianças · Growth até 50 · Poder público (B2G): perspectiva de expansão | `assumptions.*Price`; `sponsorshipConfirmed: false` |
| `finance.costs` | **R$ 1.384,88 por mês** (cenário web) = barra empilhada Web + e-mail R$ 384,88 (Supabase, Vercel, Resend e domínio) + Provisão operacional R$ 1.000 (estimativa). "Variam com a receita": 3,99% + R$ 0,39 gateway por cobrança · 6% imposto (cenário condicional) · 10% reserva do resultado positivo. "Ponto de equilíbrio · sem tutoria paga pelo Cognita": **39 famílias** (39 pontos) **ou 4 escolas Starter** (4 blocos) | `costs`, `assumptions`, `breakEven` (recalculado e conferido no teste) |
| `finance.cash` | "Saldo acumulado projetado · 12 meses". Barras = `accumulatedBalance`, com os negativos (M1–M3) **abaixo da linha R$ 0**. Linha separada "Resultado do mês" = `monthlyResult` (M3, primeiro positivo, circulado). Marcos: −R$ 986,55 (M2, menor saldo, capital de giro mínimo no modelo) · +R$ 50,17 (M4, saldo acumulado fica positivo) · R$ 23.443,19 (M12, após a reserva) + R$ 2.714,42 separados como reserva. Legenda permanente com as premissas, "tutoria fora do caixa" e "M12: 6 escolas e 120 famílias são metas, não clientes" | `months[]`, `annual.reserve` |

Escala do gráfico: linear de −R$ 2.500 a R$ 25.000, sem eixo quebrado. As barras negativas são pequenas porque o déficit é pequeno diante do saldo final, e isso é verdade. Os valores aparecem escritos ao lado.

## Decisões visuais (P2)

1. **Uma distribuição espacial diferente para cada batida.**
   - Problema: número gigante à esquerda + matriz de 1.000 pontos (a população) + faixa do Pará embaixo; depois, colunas verticais + percentual gigante.
   - Inovação: três colunas tipográficas alinhadas pela base do nome; depois, a **única composição simétrica e centralizada** do pitch (posicionamento).
   - Produto: composição em profundidade (fundo/frente) com as três telas.
2. **Produto sem marcador de cena.** Só a logo e as três telas: o produto é o protagonista.
3. **Passagem Produto → Aplicabilidade sem corte.**
   - A posição do painel do tutor na revelação (`TUTOR_HERO`, `scenes/shared/handoff.js`) é o estado "pre" da Aplicabilidade.
   - Na entrada animada, o painel cresce dali até o tamanho cheio, começando depois do crossfade, em ~0,4 s. Os chips de foco aparecem depois.
   - Os estados finais da Aplicabilidade não mudaram. A comparação de pixels deu 0 nas batidas sem o painel do tutor. Nas outras, a única diferença é a reamostragem subpixel da logo do rail, vinda da correção de `aspect-ratio` do P1a, imperceptível.
4. **Mesma história em todas as telas.** O Produto usa o mesmo caso fictício (Lia), o mesmo molde e a mesma devolutiva (`devolutivaDoCaso()` em `caso.js`) da Aplicabilidade.

## Problemática V2 (20 s) — `problem.context`

Ver `docs/V2.md` ("Decisões da Problemática"). Composição dividida sem cards: 73% (PISA 2022, 15 anos, Inep/OCDE) + barra de 100 à esquerda; cinco barreiras com ícones à direita, com as ressalvas; mensagem na base. Uma batida, entrada de ~2,3 s.

## Cena Problema da V1 (hoje cena `audience`, página 4)

Tela e fala seguem o **FONTES.md §6** (revisão temática mais recente). Na V2, as batidas viraram `audience.scope` (8 s) e `audience.enrollment` (12 s).

| Batida | Tela | Dados (FONTES.md) |
|---|---|---|
| `problem.scope` (12 s) | **2,6%** "das crianças de 5 a 9 anos no Brasil têm diagnóstico declarado de TEA" · IBGE, Censo 2022. Matriz de 1.000 pontos com **26** acesos ("26 em cada 1.000 crianças de 5 a 9 anos"), espalhados por semente fixa. Faixa **Pará · 91 mil** pessoas com diagnóstico de TEA, todas as idades · IBGE, Censo 2022 | `tea-br-age`, `tea-pa` |
| `problem.barriers` (18 s) | "Estudantes com TEA matriculados · Rede estadual do Pará": colunas na mesma escala, **1.611** (2020) e **5.345** (2025); **+231%** "de 2020 a 2025"; rodapé "Seduc-PA · Agência Pará, 02/04/2026 · rede estadual, estudantes de todas as idades" | `enrollment-2020/2025/growth` |

**Fora do palco** (`EXCLUIDOS` em `src/data/problema.js`; o teste garante que não aparecem na cena):
- 13.413 (5–9 no Pará, aguardando conferência no SIDRA);
- ~45% do Norte (aproximação de imprensa);
- PISA 2025 (AVALIACAO.md veta sem confirmação);
- PISA 2022 (verificado, mas trata de estudantes de 15 anos; opcional no FONTES; omitido para não diluir o recorte 5–9);
- discalculia.

O Censo mede diagnóstico declarado, não incidência; matrícula não é prevalência. Os rótulos dizem exatamente o recorte.

## Cena Inovação (25 s = 11 + 14)

| Batida | Tela | Fonte |
|---|---|---|
| `innovation.compare` (11 s) | "Soluções que já existem": **Matific** · Matemática (aprendizagem adaptativa; painéis para professor e família; uso em redes públicas) · **Jade** · Aprendizagem inclusiva (atividades adaptativas; relatórios e planejamento individual; uso na escola e em casa) · **Tutoria particular** · Mediação individual (acompanhamento humano; estratégia do profissional; presencial ou online). Rodapé: "Páginas oficiais dos fornecedores, consultadas em 29/11/2026 · ênfases, não limites" | CONCORRENTES.md §2, §5, §7 |
| `innovation.position` (14 s) | As alternativas recuam para uma faixa no topo e **continuam visíveis**. No centro, a logo Cognita e três eixos: Matemática inicial · Crianças autistas de 5 a 9 anos · Mediação humana no centro. Selo "Foco na escola pública". Rodapé "Recorte e posicionamento propostos · resultados a medir em pilotos" | CONCORRENTES.md §4, §5 |

O que não aparece, por regra:
- logos de terceiros;
- capturas de concorrentes;
- Venn, X, ranking ou troféu;
- os termos "único", "exclusivo", "melhor" ou "superior" (verificado por teste).

## Cena Produto (15 s)

`product.ecosystem` mostra, em composição de profundidade:
- **ao fundo:** o painel real do tutor (perfil da Lia), na posição de passagem;
- **à frente:** o tablet com a casca real do Modo Criança na tela de acolhimento ("Oi! Vamos fazer uma missão curtinha?" · Missão: Contar dinossauros);
- **à direita:** o celular da família com a devolutiva real.

Rótulos: **Tutor** planeja e medeia · **Criança** aprende · **Família** acompanha. As três telas sobem uma de cada vez. São os mesmos componentes de `src/demo/`; a natureza (real × representação fiel) é a descrita para a Aplicabilidade.

## A demo da Aplicabilidade: o que é real e o que é representação

| Batida | O que a tela mostra | Fonte no Hub | Natureza |
|---|---|---|---|
| profile | Perfil pedagógico: faixa, Idade/Escolaridade/Tempo de atenção, "Perfil de aprendizagem", "Dificuldades e preferências" | `js/pages/perfil-crianca.js`, `css/ws-perfil.css` | Representação fiel ampliada; valores fictícios entre as opções reais do cadastro |
| adapt | Assistente "Criar atividade · Passo 2 de 3" + prévia "O que a criança vê — ao vivo" | `js/pages/tutor/atividades.js`, `MOLDES_REGISTRO` | Assistente fiel; **prévia: casca + molde contar reais** |
| child | Modo Criança: acolhimento → "Começar" → 1, 2, 3 → "3 de 3" | `pages/modo-crianca.html`, `modo-crianca.js`, `moldes/contar.js` | **Componente real**, dirigido por estado |
| mediate | Feedback → "Continuar" → toque e segure → "Controles do adulto" → "Mais difícil" → 4 dinossauros; o que `atividade_execucao` grava | `modo-crianca.js` | **Fluxo real** com campos e rótulos reais |
| followup | "Registrar sessão · Como foi" + nota interna; família vê a devolutiva | `sessoes.js`, `responsavel.js` | Representação fiel; devolutiva gerada pela função real `composeFamilySummary` |

Liberdades assumidas na Aplicabilidade:

1. O sorteio usa semente fixa.
2. A batida `child` congela no "3 de 3".
3. A frase de feedback é sempre a mesma.
4. A mediação salta no tempo para mostrar o card do registro.
5. Mostramos só o passo 2 do assistente e do registro.

## Abertura (10 s) — `intro.origin`

Implementada à parte, para validação visual isolada (aguarda aprovação). Sequência de ~4,8 s e depois composição estática até o próximo comando, sem autoavanço:

1. O emblema da C-FORCE surge no centro, com luz dourada, e "C-FORCE / Belém, Pará".
2. O emblema desce e encolhe até virar a assinatura discreta "C-FORCE · Belém, Pará".
3. O rio se desenha da esquerda para a direita. Usa a técnica do rio-trilha do Hub: polígono de largura variável em volta de uma curva Catmull-Rom. A referência amazônica fica na forma, não em texto nem em textura.
4. A logo oficial do Cognita Hub se abre do centro para as bordas.
5. "A matemática ao alcance de cada mente." entra palavra a palavra, só "mente" em dourado (igual à home do Hub).

Sem marcador, cards, selos ou textura de maracajá. Arquivos: `src/scenes/intro/{index.js,intro.css,rio.js}`. Asset novo: `cforce-emblema-recorte.webp` (recorte pela transparência, 576×791). A fumaça grava a sequência em quadros (`seq-intro-*`).

## Modo defesa (P3a)

**Ideia:** o avaliador escolhe o assunto, o integrante responde e a tela mostra a evidência. Fica fora do pitch: não está no catálogo das 19 batidas, não tem tempo de roteiro e não altera o estado do pitch.

### Como usar

1. Leve o pitch ao encerramento (`End`).
2. **Com a central (duas janelas):**
   - Abra `controle.html` no notebook, no mesmo endereço do palco (ex.: `http://127.0.0.1:4180/controle.html`), ou use `iniciar-keynote.cmd -Controle`.
   - O palco vai para o projetor em tela estendida (Win+P).
   - Na central: **Entrar na defesa** → escolher painel e tela (ou buscar pela pergunta) → conferir a prévia → **Exibir no telão**.
   - **Recolher** volta ao encerramento. **Sair da defesa** volta ao pitch.
3. **Sem a central (emergência, uma janela):** no telão, `D` entra; `1` Financeiro, `2` Riscos, `4` Concorrentes; `→`/`←` passam as telas; `Esc` volta ao encerramento; `D` sai. Exibe na hora, sem prévia.

Entrar na defesa **não muda nada no telão**. Em repouso, a camada da defesa fica vazia e a banca continua vendo o encerramento. O telão só muda quando o operador confirma uma tela.

### Arquitetura

```
controle.html            central privada (2ª entrada do build)
src/defense/
  catalogo.js            painéis, telas, perguntas prováveis, orientação, fonte (puro)
  modelo.js              estado {active, live}, separado do pitch (puro)
  protocolo.js           mensagens do BroadcastChannel, idempotência, ordem (puro)
  teclas.js              teclas de emergência (puro)
  palco.js / defense.css camada #defense-layer, teclado, canal, sessionStorage
  controle.js/.css       central: busca, lista, prévias, Entrar/Exibir/Recolher/Sair
  paineis/               construtores estáticos das telas + paineis.css
src/data/riscos.js       matriz de riscos (planilha), puro
```

- **Estado separado.** O palco é a fonte autoritativa da defesa (`{active, live}`). O presenter continua a fonte única do pitch, e a defesa só o aciona ao sair, para garantir o encerramento.
- **Regras** (`modelo.js`):
  - entrar só na última batida e com a defesa habilitada;
  - sair sempre;
  - exibir só telas de painéis prontos;
  - repetir um comando não muda nada.
- **Teclado.** `bindKeyboard` ganhou a opção `suspended()`. Com a defesa ativa, o teclado do pitch não age (nem dígitos de salto, nem Home/End). A defesa trata as próprias teclas, inclusive B, F e Esc.
- **Canal** (`cognita-keynote-defesa`):
  - A central manda `hello` a cada 1,5 s; o palco responde com `state` (batida do pitch + estado da defesa).
  - Cada comando leva um `cmdId` único. Sem resposta em 1,2 s, a central reenvia o **mesmo** `cmdId` (até 2 vezes) e o palco aplica uma vez só.
  - `rev` crescente descarta estado fora de ordem. O reload do palco troca o remetente, e a central o aceita de novo.
  - Ao fechar o palco, ele manda `bye` e a central mostra "sem conexão" na hora (sem `bye`, em 4 s).
  - A central só pede `enter`, `exit`, `rest` e `show`; não navega o pitch.
- **Reload.** O palco guarda `{active, live}` no sessionStorage da aba e volta à mesma tela, se o pitch estiver no encerramento. A central recupera tudo pelo handshake.
- **Transição.** Crossfade de 0,28 s entre telas; com movimento reduzido, troca instantânea. Interromper no meio termina com uma tela só.
- **Offline.** Tudo local. O BroadcastChannel só funciona em http na mesma origem, não em `file://`. Sem canal, a navegação de emergência continua.
- `?defesa=off` desliga o modo (se a organização não permitir material extra).

### Telas

| Código | ID | Conteúdo | Fonte dos números |
|---|---|---|---|
| 1.1 | `fin.fluxo` | Tabela M1–M12 + Ano: escolas, famílias, receita, gateway, imposto, fixos, reserva, resultado, saldo; marcos M3/M4 e déficit de M2 | finance.json |
| 1.2 | `fin.saldo` | Gráfico de saldo do pitch no estado final (reuso de `criarCaixa`) | finance.json |
| 1.3 | `fin.custos` | Fixos itemizados (Supabase, Vercel, Resend, domínio, provisão) com barras proporcionais; variáveis; tutoria fora do caixa | finance.json |
| 1.4 | `fin.equilibrio` | 39 famílias ou 4 escolas com a conta (custo fixo ÷ margem); marcos M2/M3/M4 | finance.json, `margemPorCobranca` |
| 1.5 | `fin.cenarios` | 6% × 15,5%: saldo final, reserva, mês de saldo positivo, equilíbrio | finance.json (`sensitivityIllustrative`) |
| 2.1 | `risk.matriz` | Os dez riscos por risco inerente (impacto × probabilidade, trilho de 1 a 100) | matriz de riscos v1.xlsx |
| 2.2 | `risk.dependencias` | R01 e R08: descrição integral, se acontecer, para reduzir, como acompanhar | idem, aba Plano de Ação |
| 2.3 | `risk.operacao` | R04, R06 e R07 (impacto muito alto): medidas | idem |
| 2.4 | `risk.demais` | R02, R03, R05, R09 e R10: uma medida cada | idem |
| 4.1 | `comp.alternativas` | Jade, Matific, Otsimo, Khan Kids e tutoria: tipo e capacidades documentadas | CONCORRENTES.md §2 |
| 4.2 | `comp.matriz` | Matriz de evidências D/P/V/NC com legenda | CONCORRENTES.md §3 |
| 4.3 | `comp.posicionamento` | Composição final de `innovation.position` (reuso) | CONCORRENTES.md §4 |
| 4.4 | `comp.fontes` | As 16 fontes do §7, como texto (sem navegação) | CONCORRENTES.md §7 |

**Reservados:** 3 Pesquisa, 5 Produto e 6 Segurança aparecem na central como reservados, com o que está previsto. Nada deles vai ao telão.

### Decisões

1. **Matriz de riscos lida da planilha original.**
   - `matriz de riscos v1.xlsx` (em Downloads, citada no FINANCEIRO.md) foi lida localmente; o arquivo não foi copiado.
   - Impacto, probabilidade, nível e plano de ação estão transcritos em `src/data/riscos.js`. Os nomes dos autores do modelo da planilha não entram.
   - `rotulo`, `medidas`, `seAcontecer` e `acompanhar` são sínteses curtas para o palco; o texto integral fica nos dados.
   - A aba "Orientações" chama as notas de preliminares, e isso está no rodapé das telas.
2. **Sensibilidade de 15,5% sem série mensal.** O JSON só traz o resumo, e a tela mostra só o resumo. O teste recalcula o fluxo a 15,5% com as premissas e chega aos números do JSON (saldo, reserva, M5, 44 famílias e 5 escolas).
3. **Matriz de concorrentes sem ranking.**
   - Sem contagem de códigos.
   - "P" tracejado (proposta); "NC" pontilhado, com a ressalva "não equivale a inexistente".
   - A coluna Cognita tem só um fundo leve para ser encontrada, sem destaque de vencedora.
   - O rótulo da última linha foi encurtado para "Ciclo integrado, do perfil ao acompanhamento"; o texto do §3 fica no comentário dos dados.
4. **Linguagem do palco.** Mesmo marcador das cenas (painel + telas, a atual em branco), título curto e rodapé de fonte em toda tela. Nenhum botão, cursor ou indicador de operação no telão.
5. **Central escura e privada.**
   - Perguntas prováveis e orientação curta, tiradas dos documentos, aparecem só na janela do operador.
   - Busca sem acento por pergunta ou assunto.
   - Selecionar só muda a prévia local; a prévia usa a mesma peça do palco, em escala.

## Divergências e conflitos encontrados

| # | Onde | O quê | Tratamento |
|---|---|---|---|
| 1 | Memória antiga × CLAUDE.md | Uma nota dizia React + TS; o CLAUDE.md define vanilla + Vite + GSAP | Segui o CLAUDE.md |
| 2 | STORYBOARD ("18 batidas") × CONCORRENTES | `innovation.position` daria 19 batidas | **Resolvido no P2**: divisão aprovada pela equipe; ROTEIRO e STORYBOARD atualizados juntos (compare 11 s + position 14 s) |
| 3 | `sessoes.js` (TODO wiring) | Participação, apoio e resultado não são persistidos | Não chamamos de "dado salvo" |
| 4 | `public-shots` × código | As capturas mostram campos que não existem | A demo segue o código |
| 5 | Hub `CLAUDE.md` | `docs/ARCHITECTURE.md` está deletado no working tree do Hub | Lido via `git show HEAD:` |
| 6 | VALIDACAO.md §5 × disco | O doc cita `validacao-ruake-apresentacao.png` (principal), `-grupo.png`, `validacao-espaco-natividade.png` e `validacao-site-demonstracao.png`. No disco: `ruaké.jpg` (**foto coletiva**), `EspaçoNatividade.jpg` (Meet), `equiep.jpg` | Usei `ruaké.jpg` como foto da escuta (a foto da apresentação presencial **não existe** no disco) e `EspaçoNatividade.jpg` recortada. **`equiep.jpg` não foi usada**: parece ser da mesma sala da Ruaké, mas isso não está confirmado. A captura do site não existe; o Mundo SENAI ficou em composição textual |
| 7 | Termos de Uso do Hub × pitch | 5 a 11 anos × 5 a 9 | A keynote usa 5 a 9 |
| 8 | Hub × keynote | O Hub está em `redesign/noite-maracaja` com WIP local | Tokens do checkout local; código copiado igual no HEAD e no WT |
| 9 | FINANCEIRO.md × finance.json | A capacidade dos planos (Starter 20, Growth 50), necessária para os R$ 17,94, **não está no JSON** | Constante em `src/data/finance.js` com a fonte citada; o teste confere contra o FINANCEIRO.md. **Incluir no JSON na próxima regeneração** |
| 10 | finance.json | `accumulatedBalance` difere da soma de `monthlyResult` em até R$ 0,02 (M7, M12) | Arredondamento da planilha, previsto no FINANCEIRO.md. O gráfico usa `accumulatedBalance` sem ajuste |
| 11 | VALIDACAO.md × Hub | O VALIDACAO diz não haver datas detalhadas do Mundo SENAI; o `ARCHITECTURE.md` do Hub (HEAD) registra 5 e 6/11/2026 | Usei a data do Hub, com a fonte anotada em `validacao.js`. Confirmar |
| 12 | VALIDACAO.md §3 | Sugere captura da página institucional para o Mundo SENAI | Composição textual com a ressalva "não mede aprendizagem", porque a captura não existe e o texto é mais honesto que um print do site |
| 13 | ROTEIRO (`problem.barriers` = exemplo didático "atividade de alta demanda × versão simplificada") × FONTES §6 (matrículas 2020→2025 nos 18–30 s) | Duas propostas para a mesma batida | Segui o FONTES §6, que é a revisão temática mais recente e atende ao pedido de estatísticas ligadas ao Pará. A ilustração didática das barreiras **não foi feita**. Fala do catálogo atualizada |
| 14 | FONTES §6 (fala) | "Justamente a faixa com maior proporção de diagnósticos no Censo" não está na tabela de indicadores | Retirado da fala do catálogo até ser conferido no IBGE |
| 15 | Seduc-PA × cálculo | A Seduc divulga +231%; o cálculo exato dá 231,8% | Mostrado o número divulgado, com fonte. O teste confere que o cálculo bate e que o número "mais que triplicou" |
| 16 | STORYBOARD (`problem.scope`: "dados.json com fonte e ano") | O formato sugerido era JSON | Ficou em `src/data/problema.js` (módulo puro, com fonte, URL e status), no mesmo padrão de `validacao.js` |
| 17 | ASSETS.md ("matriz de riscos faltando") × disco | A planilha existe em Downloads, fora do workspace | Lida localmente e transcrita em `src/data/riscos.js` com a fonte; a planilha não foi copiada para a keynote |
| 18 | FINANCEIRO.md (R03 "serviços gratuitos", R09 "adequação de atividades") × planilha | O FINANCEIRO resume os rótulos; a planilha tem a descrição completa | Telas usam a descrição da planilha quando há espaço e sínteses curtas (`rotulo`) na matriz. Níveis idênticos, conferidos em teste |
| 19 | CLAUDE.md §9 ("retorno à tela final") × closing ainda placeholder | O repouso da defesa mostra o encerramento atual | Hoje aparece o placeholder "Cena em construção". Quando o closing for implementado, o repouso passa a mostrá-lo sem mudar nada na defesa |

## Testes executados

- **V2 · B (30/11/2026):**
  - `npm test` passou nos **89 testes**. Novos ou revistos:
    - catálogo com 12 cenas definitivas e 15 batidas, Aplicabilidade em Conhecer, Adaptar, Mediar e Aprender;
    - Problemática com no máximo 45 palavras de conteúdo principal e mensagem curta; discalculia fora da tela e a distinção no roteiro;
    - foto só com autorização da configuração (`?fotos=off` e `?fotos=on`);
    - pesquisa separando orientação, demonstração e teste com crianças, com a duração derivada dos horários;
    - equipe sem nomes inventados;
    - mapa do Pará embutido, com Belém dentro do contorno;
    - assets da V2 no manifesto;
    - sem ponte nem placeholder no registro.
  - `npm run smoke` passou nas **291 checagens**:
    - a seção 2b vale para **todas** as cenas: nada fora do palco (exceto a sangria marcada `data-sangra` e o que fica dentro das interfaces reais), nenhum texto sobre outro e nada abaixo de 22 px fora das interfaces do produto. Ela levou os rótulos financeiros de 18–21 px para 22 px;
    - avanço estático por todas as 15 batidas;
    - fotos no padrão, com `?fotos=on` e com `?fotos=off`;
    - **todas as batidas em 1280×720**, com captura;
    - interrupções, saltos, replay, teclado (incluindo dois dígitos), reload e o modo defesa completo, em uma e em duas janelas.

- **V2 · A (30/11/2026):**
  - `npm test` passou nos **80 testes**. Mudaram (sem perder a intenção):
    - catálogo: IDs = ROTEIRO v0.2; 12 cenas, uma por página, na ordem; orçamento 15/20/25/20/15/20/15/55/25/20/25/10 = 265 s, margem de 35 s; cenas V2 com composição única; `closing.purpose` como última batida; saltos de 1 a 12;
    - problema: PISA 2022 = FONTES; sem PISA 2025, ranking, 13.413, 45% ou prevalência de discalculia na Problemática; "discalculia" só na frase da distinção; cinco barreiras sem números e sem generalização ("todas as crianças autistas", "incapaz", "sempre"); barra proporcional. A cena `audience` mantém as proibições da V1;
    - concorrentes: 9 + 11 = 20 s;
    - defesa: telas fora do pitch e `closing.purpose` como última batida (no lugar de "19 batidas").
  - `npm run smoke` passou nas **246 checagens**. Mudanças:
    - a contagem de batidas vem do catálogo;
    - IDs fixos da V1 trocados (`finance.cash` → `cashflow.year1`, `finance.costs` → `costs.plan`, 7 + Enter → `product.ecosystem`);
    - entraram: interrupção e salto a partir da abertura (entrada da Problemática), salto de dois dígitos (1 1 + Enter → cena 11), reload em `#problem.context` e avanço estático para a Problemática.
    - **Nova seção 2b (legibilidade das cenas V2):** nada fora do palco, nenhum texto sobre outro (tinta real dos glifos, a mesma checagem da defesa, agora parametrizada) e **nenhum texto abaixo de 22 px**. Ela reprovou o marcador de cena (20 px), que passou a usar `--t-meta` (22 px) em todas as cenas.

- **P3a (modo defesa):**
  - `npm test` passou para **72 testes**. Os novos:
    - `tests/defesa.test.mjs`: catálogo fora das 19 batidas; painéis 1–6; reservados sem telas; regras de entrar, sair, exibir e passar; restauração do estado salvo; protocolo (validação, idempotência, ordem); teclas; teclado do pitch suspenso durante a defesa; documentação.
    - `tests/defesa-dados.test.mjs`: o fluxo fecha linha a linha e soma o anual; os custos somam; margens e equilíbrios a 6% e 15,5%; recálculo da sensibilidade a 15,5% igual ao JSON; matriz de riscos × FINANCEIRO.md × finance.json; matriz de evidências célula a célula × CONCORRENTES.md §3; as 16 fontes do §7; nenhum nome de pessoa nos riscos.
  - `npm run smoke` passou para **232 checagens**. As do pitch continuam iguais: com o modo defesa montado, nenhuma batida muda. Novas:
    - **Uma janela:**
      - D no meio do pitch não faz nada; no encerramento, entra sem mudar o telão;
      - as 13 telas passam por →, cada uma sozinha na camada, sem nada fora do palco e **sem texto sobre texto** (medido pela tinta real dos glifos; a checagem foi validada injetando colisões);
      - o pitch fica parado no encerramento o tempo todo;
      - painel reservado não exibe; dois → durante o fade terminam limpos; tecla segurada não troca de tela;
      - B e Esc; reload restaura a tela; D sai e o encerramento fica idêntico; o teclado do pitch volta;
      - `?defesa=off`; movimento reduzido.
    - **Duas janelas (BroadcastChannel):**
      - handshake; seleção e busca não mudam o telão; Entrar, Exibir, Recolher e Sair pela central;
      - comando repetido com o mesmo `cmdId` é ignorado, e mensagens malformadas ou de outra versão também;
      - reload do palco e da central recuperam o estado;
      - fora do encerramento, Entrar fica desabilitado e o palco recusa;
      - a central mostra "sem conexão" quando o palco fecha.
  - A fumaça agora sobe o `vite preview` com `--bypass-lock`: um servidor de desenvolvimento aberto no mesmo projeto travava o Vite 8.
- **P2:**
  - `npm test` passou para **46 testes**. Os novos verificam:
    - indicadores do Problema iguais à tabela do FONTES.md;
    - +231% divulgado × 231,8% calculado;
    - os excluídos (13.413, 45%, PISA, discalculia) não aparecem no código da cena;
    - matriz com exatamente 26/1.000 e sempre igual;
    - colunas proporcionais;
    - Inovação com 11 + 14 = 25 s e 19 batidas no total;
    - alternativas e ênfases conforme o CONCORRENTES §5;
    - nenhum termo de exclusividade ou superioridade na tela (comentários ignorados).
  - `npm run smoke` passou para **132 checagens**: as 19 batidas, todas as transições das cenas prontas (inclusive a passagem Produto → Aplicabilidade, em que a tela coincide no início do crossfade), interrupções, replay, reload e modo estático.
- Histórico, P1a: `npm test` com **37 testes**. Além dos do P0:
  - `finance.json` se declara projeção condicional, com patrocínio não confirmado e tutoria fora do caixa.
  - 17,94 e 25,65; 39 famílias e 4 escolas recalculados iguais ao JSON e ao FINANCEIRO.md.
  - Composição dos custos fixos.
  - Coerência mês a mês: gateway, imposto, reserva, resultado e saldo.
  - Marcos M2, M3, M4 e M12 e a reserva.
  - O gráfico usa `accumulatedBalance`, com negativos abaixo do zero.
  - Formatação pt-BR.
  - O texto da cena não cita Santander e contém "proposta", "em validação" e "tutoria fora do caixa".
  - Datas e durações da Validação (16/09, 14h30–17h50 = 3h20, 30 min previstos; 19/11).
  - As três palavras-chave.
  - O ciclo é idêntico ao do PRODUCT.md.
  - Todas as fotos estão com autorização pendente.
  - O recorte do Meet exclui o código da sala e os controles.
  - Sem citações literais nem contagens; Mundo SENAI "não mede aprendizagem"; pilotos "a realizar".
- `npm run smoke`: **114 checagens** no Edge headless sobre o `dist`, com movimento forçado. A assinatura de estado agora é **genérica**: uma impressão do DOM inteiro da camada ativa, com posição, opacidade, traço SVG e texto de cada elemento. Ela vale para qualquer cena e é mais estrita que a anterior. Verifica:
  - avanço animado por todas as batidas, provando que a animação roda e termina igual ao salto;
  - volta por todas;
  - rajadas de avanço em quatro pontos;
  - voltar no meio de **cada** transição das cenas prontas;
  - saltos no meio de animações (inclusive entre cenas);
  - replay de cada batida pronta;
  - teclado real ("3 + Enter", "7 + Enter");
  - reload em `#applicability.mediate`, `#finance.cash` e `#validation.learning1`;
  - escala em quatro resoluções;
  - modo estático nas três cenas;
  - `?fotos=off`;
  - console limpo e **zero requisições fora de 127.0.0.1**.

  A assinatura mais estrita encontrou um resíduo invisível na Aplicabilidade: o ponteiro e o círculo de toque ficavam ocultos, mas fora da origem. Foi corrigido no `apply`, sem mudança visual.
- Comparação de pixels da Aplicabilidade antes e depois do P1a: idêntica (diferença máxima 0).

Ainda **não** testado e exigindo teste manual: projetor real, escala do Windows em 125/150%, tela estendida, passador físico, modo avião com cache frio na máquina do evento e leitura a 5–8 m.

## Limitações conhecidas

- closing é placeholder (a abertura aguarda aprovação visual).
- Modo apresentador e PDF de contingência: pendentes.
- Modo defesa: Pesquisa, Produto e Segurança reservados. A tela estendida real (Win+P) com projetor não foi testada; a sincronização foi testada em duas abas do mesmo navegador.
- Problema: sem mapa do Pará. Não há contorno vetorial verificado no disco e desenhar um à mão arriscaria imprecisão. A ilustração didática de "barreiras" do ROTEIRO não foi feita (ver divergência 13).
- Produto: o tablet cobre parte do card "Dificuldades e preferências" do painel do tutor. É escolha de composição; o card aparece inteiro logo em seguida, na Aplicabilidade.
- Refinamento artístico de Modelo de negócio, Validação e das cenas do P2 fica para a segunda rodada de direção de arte, cena a cena.
- Validação: sem foto da apresentação presencial na Ruaké e sem foto do Mundo SENAI (composição textual).
- Financeiro: riscos (R01/R08), sensibilidade de 15,5% e avisos do JSON ficaram de fora do pitch, conforme o FINANCEIRO.md ("reservar detalhamento para arguição"). Estão prontos nos dados para a defesa.

## Para validar com o humano

1. **Fotos:** autorização de uso das imagens da Ruaké (adultos e equipe) e do Espaço Natividade (a psicopedagoga aparece). Sem autorização, apresentar com `?fotos=off`.
2. **`equiep.jpg`:** é da reunião Ruaké de 16/09? Se for, pode virar a foto "da conversa" ao lado da coletiva.
3. **Data do Mundo SENAI** (5 e 6/11/2026, vinda do Hub) e a frase "Exposição do produto, não mede aprendizagem".
4. **Aprendizados em síntese** ("Pessoa antes do diagnóstico", "O adulto faz parte do processo") e "Antes: atividades relativamente padronizadas" como representação justa do registro da Ruaké.
5. **Financeiro:** a capacidade Starter 20 / Growth 50 deve entrar no JSON. O tutor como "Tutoria de uma turma · proposta" e o rótulo "Escola ou clínica" estão de acordo com a equipe?
6. **Tamanho dos rótulos** de premissa (21–25 px) no projetor real.
7. Os pontos do P0 ainda abertos: `?motion=on` como padrão, ação "Mais difícil", nome "Lia".
8. **Problema:**
   - Trocar a ilustração de "barreiras" do ROTEIRO pelas matrículas do FONTES está de acordo?
   - Conferir 13.413 (5–9 no Pará) no SIDRA. Se confirmado, ele substitui ou complementa os 91 mil.
   - Conferir no IBGE se 5–9 é "a faixa com maior proporção", para a fala.
   - Incluir ou não o PISA 2022 (73%, 15 anos).
9. **Inovação:**
   - Os três méritos de cada alternativa e os três eixos estão como a equipe quer falar?
   - "Tutoria particular" ou só "Tutoria"?
10. **Produto:** os rótulos "planeja e medeia / aprende / acompanha", a sobreposição do tablet sobre o painel e o tempo da passagem para a Aplicabilidade (~0,4 s depois do clique).
11. **Modo defesa:**
    - D só no encerramento e ligado por padrão (`?defesa=off` desliga): de acordo? A organização permite material extra na arguição?
    - As sínteses dos riscos (`rotulo`, `medidas`) representam bem a aba Plano de Ação?
    - As perguntas prováveis e a orientação de cada tela estão como a equipe quer responder?
    - Testar a central no notebook com o projetor em tela estendida.
