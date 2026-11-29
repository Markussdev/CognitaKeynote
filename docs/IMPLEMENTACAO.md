# Cognita Keynote — Implementação

Primeira entrega (P0), 29/11/2026. Inclui o motor, os assets essenciais, a cena de aplicabilidade completa e a execução offline. As outras sete cenas são placeholders navegáveis e serão construídas depois da aprovação visual desta.

## Arquitetura

```
index.html              palco #stage (1920×1080) + #layers + #blackout
src/main.js             ponto de entrada: viewport, presenter, teclado, data-motion
src/engine/
  viewport.js           escala min(w/1920, h/1080), letterbox, centerInStage()
  navigation.js         modelo PURO de navegação + bindKeyboard()
  presenter.js          fonte única de verdade {sceneId, beatId}; monta/desmonta cenas
  timeline.js           GSAP, tokens de movimento, decisão de movimento (sistema / ?motion=)
src/scenes/
  catalog.js            8 cenas, 18 batidas, IDs = ROTEIRO.md, fala/deixa/tempo (dados puros)
  registry.js           id → módulo de cena (placeholder até ser implementada)
  placeholder.js        cena provisória (só título/batida)
  applicability/        cena piloto: index.js (estados + transições), caso.js (dados fictícios), CSS
src/demo/               peças do produto, separadas da produção
  moldes-registro.js    CÓPIA VERBATIM do Hub (testada contra o original)
  moldes/contar.js      cópia adaptada do molde contar (sorteio com semente)
  casca-crianca.js/.css casca do Modo Criança dirigida por estado
  registro-sessao.js    trechos puros de sessoes.js (devolutiva determinística)
  telas-adulto.js       perfil, assistente, registro e família em escala de palco
  produto.css           vocabulário visual Noite Maracajá em px de palco
  rng.js                mulberry32
src/styles/             tokens.css (extraídos do Hub), typography.css, stage.css, components.css
src/assets.js           manifesto único de assets (import.meta.glob de assets/)
scripts/                consolidar-assets.mjs, smoke.mjs, iniciar-keynote.ps1
tests/                  node:test: navegação, catálogo × ROTEIRO, demo × Hub, assets
```

### Contrato de cena

`create({ root, stage, scene, motion })` devolve `{ enter(beatId, { from, animate }), destroy() }`.

- `enter` **sempre** termina com o DOM no estado exato da batida.
  - Com `animate=false` (voltar, saltar, recarregar, movimento reduzido), aplica o estado final na hora.
  - Com `animate=true`, aplica primeiro o estado de `from` e devolve uma timeline GSAP **pausada**, que o presenter toca. A última ação da timeline é aplicar o estado final de novo.
- Na aplicabilidade, cada batida tem um estado completo: `LAYOUT[batida]` (posições e opacidades) + `CASCA[batida]` (tela da casca, rodada, contagem, folha do adulto). `apply()` redefine **toda** propriedade que alguma timeline anima. É isso que deixa voltar e interromper sem resíduo.

### Regras de navegação

- Avançar uma batida anima. Voltar, Home/End, salto e reload vão direto ao estado final.
- Um comando no meio de uma transição interrompe a transição e reconstrói o destino do zero.
- Tecla segurada (autoRepeat) é ignorada. Dois comandos com menos de 180 ms entre eles também (passadores que disparam duas vezes).
- Não há autoavanço. A posição fica no hash (`#applicability.adapt`), então recarregar volta ao mesmo ponto.
- Não aparece nenhuma interface de operação no palco (o cursor do mouse fica oculto). `?debug` mostra um HUD com a batida e o modo de movimento.

### Teclas

| Tecla | Ação |
|---|---|
| → · PageDown · Espaço | avança uma batida |
| ← · PageUp | volta uma batida (sem animação) |
| Home / End | início / fim |
| 1–8 e depois Enter (em até 2 s) | salta para o início da cena N |
| R | refaz a animação da batida atual |
| F | tela cheia |
| B ou . | tela preta (liga/desliga) · Esc desliga |
| D | reservada para o modo defesa (P3, não implementado) |

### Movimento

O padrão respeita `prefers-reduced-motion`. **O notebook do pitch (Acer Nitro ANV15-51) está com "Efeitos de animação" do Windows desligados**, e com isso o Edge informa movimento reduzido e a keynote roda **estática**. Por isso o operador pode escolher explicitamente:

- `?motion=on` anima sempre. É o padrão do `iniciar-keynote.cmd`.
- `?motion=off` deixa tudo estático: contingência, exportação e ensaio de fala.

A decisão vale para o JS e para o CSS (`<html data-motion>`). **A decisão é sua** (ver "Para validar").

## A demo: o que é real e o que é representação

| Batida | O que a tela mostra | Fonte no Hub | Natureza |
|---|---|---|---|
| profile | Perfil pedagógico: faixa, Idade/Escolaridade/Tempo de atenção, "Perfil de aprendizagem", "Dificuldades e preferências" | `js/pages/perfil-crianca.js`, `css/ws-perfil.css` | Representação fiel ampliada. Mesmos rótulos e estrutura; valores fictícios escolhidos entre as opções reais do cadastro. |
| adapt | Assistente "Criar atividade · Passo 2 de 3": tema, slider "Quantos itens", Nível, Rodadas; ao lado, a prévia "O que a criança vê — ao vivo" | `js/pages/tutor/atividades.js` (`renderStep2`, prévia via iframe `?preview=1`), campos de `MOLDES_REGISTRO` | Assistente: representação fiel. **Prévia: casca + molde contar reais** (cópia), com a regra real de quantidade. |
| child | Modo Criança: acolhimento → "Começar" → contagem 1, 2, 3 → "3 de 3" | `pages/modo-crianca.html`, `js/pages/modo-crianca.js`, `js/pages/moldes/contar.js` | **Componente real** (estrutura, CSS, textos e regras), dirigido por estado em vez de clique. |
| mediate | Feedback → "Continuar" → toque e segure no botão do adulto → "Controles do adulto · Nível atual: 1 de 5" → "Mais difícil" → 4 dinossauros; card do que `atividade_execucao` grava | `modo-crianca.js` (`onAdultAction`, `bindLongPress`, `montarAtividadeExecucao`) | **Fluxo real.** O card usa os campos reais (`nivel_final`, `precisou_mais_facil`, `tempo_aproximado_segundos`, `como_encerrou`) com os rótulos reais de `sessoes.js`. |
| followup | "Registrar sessão · Passo 2 de 3 · Como foi" + nota interna; a família vê a "Última devolutiva do tutor" e "O que vem agora" | `js/pages/tutor/sessoes.js`, `js/pages/responsavel.js` (`renderDevolutivaCard`) | Representação fiel. **O texto da devolutiva é gerado pela função real `composeFamilySummary`.** |

Marcações de palco, **que não são do produto**: o ciclo CONHECER → … → APRENDER ↺ no topo, a faixa "Do perfil de Lia", a etiqueta "Decisão do adulto", a seta "Devolutiva revisada pelo tutor", o ponteiro do mouse, o círculo de toque e o realce dourado dos chips. Todas ficam no palco escuro, fora das telas do produto, e o selo "Demonstração local · dados fictícios" fica visível a cena toda.

### Liberdades assumidas (para validar)

1. **Sorteio com semente.** No Hub, cada mudança de configuração e cada rodada sorteia dinossauros novos (`Math.random`). Na keynote, o sorteio usa semente fixa e o mesmo embaralhamento. Assim, ao reduzir de 5 para 3 ficam os 3 primeiros, e o "Mais difícil" acrescenta 1 aos mesmos 3. Isso deixa a causa e o efeito legíveis.
2. **"3 de 3" congelado.** No Hub, o feedback aparece 650 ms depois da última contagem. A batida `child` para no "3 de 3", e o feedback abre a batida `mediate`, na mesma ordem do produto.
3. **Feedback determinístico.** O Hub sorteia a frase de acerto; a keynote usa sempre a primeira ("Isso mesmo! Você contou certinho.").
4. **Salto de tempo na mediação.** O card "Salvo ao encerrar a atividade" mostra o registro de uma atividade que, na cena, ainda está na rodada 2. O título deixa claro que ele é salvo ao encerrar.
5. **Assistente e registro no passo 2.** Mostramos o passo que carrega a decisão (Ajustar / Como foi). Os passos 1 e 3 aparecem só como marcadores.

## Divergências e conflitos encontrados

| # | Onde | O quê | Tratamento |
|---|---|---|---|
| 1 | Memória/briefing antigo × CLAUDE.md | Uma nota anterior dizia React + TS; o CLAUDE.md e o pedido atual definem vanilla JS + Vite + GSAP | Segui o CLAUDE.md |
| 2 | STORYBOARD.md ("18 batidas") × CONCORRENTES.md | O CONCORRENTES sugere `innovation.position` como 2ª batida, o que daria 19 | **Não incluída.** O catálogo tem as 18 do ROTEIRO. Decidir na construção da cena innovation e atualizar ROTEIRO e STORYBOARD juntos |
| 3 | `sessoes.js` (TODO wiring:sessions) | Participação, apoio e resultado **não são persistidos** como colunas; só compõem a devolutiva | A keynote mostra as perguntas (que existem na UI) mas não as chama de "dado salvo" |
| 4 | `public-shots/*.png` × código | As capturas de marketing mostram campos que não existem (ex.: "O que ajudou durante a atividade?") | Não uso as capturas como prova; a demo segue o código |
| 5 | Hub `CLAUDE.md` | Aponta `docs/ARCHITECTURE.md`, que está **deletado no working tree** do Hub (existe no HEAD) | Li pelo `git show HEAD:`. Não mexi no Hub |
| 6 | VALIDACAO.md §5 | Cita `validacao-ruake-grupo.png` etc. "incluídos no ZIP"; no disco existem `ruaké.jpg`, `equiep.jpg` e `EspaçoNatividade.jpg` | Registrado em ASSETS.md. Confirmar o mapeamento antes da cena validation |
| 7 | Hub `ROADMAP.md` | Termos de Uso falam em 5 a 11 anos; PRODUCT, README e o pitch falam em 5 a 9 | Fora do escopo da keynote. A keynote usa 5 a 9, conforme CLAUDE.md e PRODUCT.md |
| 8 | Hub × keynote | O Hub está em `redesign/noite-maracaja`, com alterações locais não commitadas (`ws-perfil.css`, `ws-familia.css` etc.) | Os tokens e o visual seguem esse checkout local (autoridade, conforme CLAUDE.md §1). Os arquivos copiados como código (`moldes-registro.js`, `contar.js`, trechos de `sessoes.js`) estão iguais no HEAD `cccb0e6` e no working tree |

## Testes executados

- `npm test`: 21 testes (node:test). Cobrem o modelo de navegação; o catálogo contra o ROTEIRO.md (IDs, ordem e tempos, com soma de 280 s); a regra de quantidade do molde; o sorteio com semente; o caso sem diagnóstico ou nível de suporte; a devolutiva igual à do Hub e sem a nota interna; a cópia verbatim igual ao arquivo do Hub; e os assets.
- `npm run smoke`: Edge headless + CDP sobre o `dist`, com movimento forçado. Verifica:
  - fontes locais carregadas;
  - todas as imagens carregadas;
  - avanço animado por todas as batidas, provando que a animação roda e termina no mesmo estado do salto direto;
  - voltar por todas as batidas;
  - 6 avanços com 120 ms de intervalo;
  - voltar e saltar no meio de uma animação;
  - replay de cada batida;
  - teclado real: PageDown/PageUp, autoRepeat, "7 + Enter", Home/End, B/Esc;
  - reload com hash;
  - escala em 1920×1080, 1366×768, 1024×768 e 1280×1024 sem scroll;
  - modo estático;
  - console sem erros;
  - **zero requisições fora de 127.0.0.1**.
- `iniciar-keynote.cmd -Verificar`: sobe o servidor do `dist`, responde e encerra.

Ainda **não** testado e exigindo teste manual: projetor real, escala do Windows em 125/150%, tela estendida (`Win+P`), passador físico, modo avião com cache frio na máquina do evento e leitura a 5–8 m de distância.

## Limitações conhecidas

- Sete cenas são placeholders (P1).
- O modo apresentador (BroadcastChannel), o PDF de contingência e o modo defesa ainda não foram feitos (P2/P3). O motor já recebe todos os comandos por `presenter.dispatch(cmd)`; o canal do apresentador vai usar essa mesma API, acrescentando IDs de sequência para não duplicar avanços.
- O fluxo da família mostra só o card de devolutiva. Histórico e jornada da família ficaram de fora para não poluir.
- O caso usa a ação "Mais difícil". O "Mais fácil" com nível 1 não muda a quantidade (a regra mínima de 3 itens), então não seria visível. Trocar exige começar no nível 2 (ver `caso.js`).
