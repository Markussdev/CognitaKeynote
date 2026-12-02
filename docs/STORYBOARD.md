# Cognita Keynote — Storyboard técnico e visual

Versão 0.1. Acompanha `ROTEIRO.md` e `AVALIACAO.md`. Direção de arte proposta, não arte final nem implementação testada.

> **Financeiro v2.3 (01/12/2026):** as linhas `finance.*` da tabela abaixo foram trocadas pelas quatro batidas do bloco financeiro v2.3 (13 cenas, 16 comandos no total). Detalhes: `docs/FINANCEIRO.md` e `docs/IMPLEMENTACAO.md`.
>
> **V2 (30/11/2026):** este storyboard descreve a V1 (8 cenas, 19 batidas). A estrutura agora segue as 12 páginas do deck original — mapeamento, regras de composição e de animação em `docs/V2.md`; IDs e tempos em `ROTEIRO.md` v0.2. O contrato visual e técnico abaixo continua valendo.

## Contrato visual e técnico

- Vanilla JS + Vite + GSAP, projeto independente; não modificar o Cognita Hub de produção.
- Palco 1920×1080, escala uniforme `min(viewportWidth/1920, viewportHeight/1080)`, centralizado com letterboxing. Testar resolução e proporção reais do projetor.
- Extrair tokens e fonte local do produto (Atkinson Hyperlegible se confirmada), não inventar nova marca. Fundo escuro ou claro de acordo com conteúdo; textura regional apenas pontualmente. Área segura sugerida: 96 px. Títulos 72–100 px, corpo 32–44 px, fontes dos dados pelo menos 24 px como ponto de partida; verificar leitura no telão.
- Uma pasta plana de assets é suficiente. Para Vite, usar `public/assets/` se os arquivos forem referenciados por URL em runtime; resolver caminhos com `import.meta.env.BASE_URL` ou convenção única. Usar nomes únicos, descritivos, sem dados pessoais.
- Cada cena tem ID estável e batidas nomeadas, conforme o roteiro. Motor controla índice de cena e batida; avançar/voltar manualmente, com bloqueio contra repetição de tecla. Restaurar estado determinístico; não reexecutar ações destrutivas, requisições ou gravações reais. GSAP timeline pausada, labels como pontos de chegada; validar início/fim, retrocesso, cliques rápidos e retomada. Não depender exclusivamente de `nextLabel()` para determinar estado.
- Animações de 300–700 ms como referência; movimento breve antes da fala-chave, não disputa constante. Vídeos podem rodar dentro da batida; pausar ao sair e reiniciar/sincronizar ao voltar. Sem estrobos ou movimento de fundo persistente.
- Modo apresentador opcional após núcleo funcional: BroadcastChannel, mesma origem localhost, handshake de estado, cronômetro manual, notas e próxima deixa. Sem dependência de CDN, APIs ou internet. Testar `npm run build` + servidor local sem internet, fontes, mídias e janela em tela estendida.
- Backup PDF com estados essenciais, fontes, gráfico financeiro e comparativo completos; vídeos locais; cópia em pendrive. Exportação deve preservar informações que só aparecem em animações, não apenas o estado inicial.

## Cenas e batidas

| Cena / batida | Composição no palco | Movimento / ação | Assets sugeridos (nomes propostos, não caminhos verificados) |
|---|---|---|---|
| intro.origin | Logo central, espaço negativo, origem discreta | Revelação por opacidade; sem intro longa | logo-cognita.svg, mascote.png |
| problem.scope | Número regional grande + rótulo/recorte; faixa de público 5–9 anos | Número aparece uma vez; não animar valor indefinidamente | dados.json com fonte e ano |
| problem.barriers | Duas versões ilustrativas de uma atividade, comparáveis e legíveis | Remover elementos de excesso, destacar foco | exemplo-atividade.webp ou HTML local |
| validation.listen | Fotos autorizadas grandes com legendas breves | Entrada suave em sequência curta | validacao-*.webp |
| validation.learning1 | Evidência de feedback à esquerda; mudança real à direita | Destaque do elemento alterado | feedback-1.json, mudanca-1.webp |
| validation.learning2 | Segundo par + status de validação | Substituição suave, sem carrossel automático | feedback-2.json, mudanca-2.webp |
| innovation.compare | Três alternativas (Matific, Jade, tutoria) com ênfase e méritos, em tipografia legível | Entrada em sequência; nada de X, ranking ou troféu | src/data/concorrentes.js (CONCORRENTES.md) |
| innovation.position | Alternativas recuam para uma faixa; Cognita com três eixos e foco na escola pública | Recuo das alternativas sem escondê-las; eixos entram um a um | src/data/concorrentes.js |
| product.ecosystem | Três superfícies de software, tutor/família/criança | Aproximação do tutor prepara cena seguinte | tutor.webp, familia.webp, crianca.webp |
| applicability.profile | Interface tutor em ~75–85% do palco; marcador de etapa | Zoom moderado no perfil de aprendizagem | tutor-perfil.webp ou clipe local |
| applicability.adapt | Interface de configuração + resultado antes/depois | FLIP somente se houver estados reais demonstráveis; alternativa: vídeo | tutor-adaptacao.mp4, atividade-antes.webp, atividade-depois.webp |
| applicability.child | Dispositivo infantil grande, atividade claramente visível | Troca tutor → criança; reprodução local | crianca-atividade.mp4 |
| applicability.mediate | Área de roteiro pedagógico e registro da sessão | Destaque pontual nos campos usados | tutor-registro.mp4 ou captura |
| applicability.followup | Histórico/família, depois ciclo fechado com três perfis | Linha de conexão discreta; congelar no estado final | familia-acompanhamento.webp, tutor-historico.webp |
| finance.planning *(v2.3)* | Meta de captação em dourado; barra proporcional da captação (bolsas lavanda, estrutura dourado, reserva menta, desenvolvimento marfim, legendas externas); faixa 1 tutor → 4 crianças | Número → barra cresce → destaque da mediação humana → unidade operacional (~2 s) | finance.json v2.3 |
| risks.mitigation *(v2.3)* | Dez barras da matriz v1; R01 e R08 em dourado; respostas v2.3 à direita | Barras entram com o mesmo peso; as oito menores apagam; respostas entram (~1,5 s) | src/data/riscos.js |
| plan-a.funding *(Plano A 02/12)* | Três colunas: Cota Angelim e Cota Floresta (mensais) → Caixa Cognita (protagonista dourado) → bolsas, estrutura, reserva e expansão; UFPA/UEPA tracejadas (estágio remunerado, proposta com repasse); 5 crianças/mês × 12 = 60 crianças + reserva acumulada M1–M12 (R$ 215 → R$ 45.380) | Cotas → caixa → destinos → universidades → ano 1 e gráfico (~2,7 s) | fluxo-plano-a.json |
| plan-b.contingency *(v2.3)* | O MESMO diagrama do Plano A (caixa e destinos na mesma posição e tamanho); pagadores Família com tutor / Família Plus / Cotas do A (tracejado); 50 pontos com 10 em destaque; ressalva em rosa | Entra sobre o Plano A (o que é igual fica parado); só pagadores e faixa animam (~2 s) | finance.json v2.3 |
| closing.purpose | Logo, assinatura, identidade amazônica discreta | Fade final e estado permanente | logo-cognita.svg, mascote.png |

## Cena piloto: applicability

Construir primeiro uma vertical completa: perfil → configuração → atividade → registro → acompanhamento. Validar a existência de cada etapa no produto antes de produzir a mídia. Se a funcionalidade não existir, não encenar como se estivesse implementada: rotular claramente “protótipo”, “simulação” ou “proposta”. Gravação real é preferível a reconstruir o app de produção. Usar interface real com caso fictício e fontes locais.

## Ordem de produção

1. Confirmar roteiro e matriz de avaliação com a equipe; recolher assets reais essenciais e planilha.
2. Construir motor mínimo: palco, navegação, uma cena com cinco batidas, recuperação de estado.
3. Fazer cena piloto de aplicabilidade; validar em ensaio de 85s.
4. Construir finance e validation em seguida (maior risco de lacuna de conteúdo).
5. Implementar problem, innovation, product, intro, closing com componentes simples.
6. Somente depois acrescentar modo apresentador e polimento opcional.
7. Build offline, backup PDF e ensaio em tela estendida; corrigir falhas antes de acrescentar novas animações.

## Definition of done

- 19 batidas manuais (innovation dividida em compare + position no P2), oito cenas, IDs iguais ao roteiro; todos os critérios cobertos com evidências verificadas ou pendências explicitadas.
- Nenhuma chamada de rede externa no pitch; vídeos e fontes locais.
- Navegação reversível e determinística; tela cheia e escala testadas; nenhum recurso ausente.
- Visual legível sem áudio e fala compreensível sem tela; combinação não redundante.
- Ensaio completo abaixo de cinco minutos, com margem planejada, sem automação que force ritmo.
