# Cognita Keynote — Financeiro | v2.3 + Plano A de 02/12

Versão vigente desde 01/12/2026; a página 11 (Plano A) passou para a planilha do Plano A em 02/12/2026. **Autoridades:**

- Valores da página 11 e da tela 1.1 da defesa: `Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx`, abas Fluxo de caixa e Premissas (ver "Plano A da página 11" abaixo).
- Valores das páginas 9, 10 e 12 e das demais telas: `Fluxo_de_caixa_Cognita_Hub_v2.3.xlsx`, abas Premissas, Plano A - Cotas, Plano A - Fluxo ano 1 e Plano B - Famílias.
- Há cópia das duas planilhas em `docs/fontes/`.
- Modelo operacional: `Declaracao_de_Escopo_Cognita_Hub_v2.3 (1).docx`, §6.3 e §12–§14.
- Planejamento do projeto: `Calendário - CFORCE.xlsx`.

Esta é uma conferência interna dos documentos, sem auditoria contábil nem validação comercial externa. Os documentos originais não são modificados.

## Dados: extração reproduzível

`npm run extrair:financeiro` (só em desenvolvimento, nunca durante a apresentação):

1. Lê a planilha e grava `src/scenes/finance/finance.json`.
2. Lê o calendário, quando o arquivo existe, e grava `src/data/cronograma.json`. O calendário não está em `docs/fontes/`: passe `-- --calendario <caminho>`.
3. `-- --verificar` só confere se os JSONs estão em dia com as fontes.

Intervalos lidos:

| Intervalo | Conteúdo |
|---|---|
| `Premissas!B36:B51` | Bolsa, carga horária, capacidade, sessões, meta, taxa e estrutura |
| `Plano A - Cotas!D13:G15` | Composição e preço das cotas |
| `Plano A - Cotas!C20:G23` | Meta anual |
| `Plano A - Cotas!C26:C27` | Custo por criança e parte do tutor |
| `Plano A - Cotas!C31:D33` | Reserva e desenvolvimento |
| `Plano A - Cotas!C37:G39` | Sensibilidade da bolsa |
| `Plano A - Fluxo ano 1!B6:L17` e `E18:L18` | Série mensal e totais |
| `Plano B - Famílias!D6:F7` | Preços |
| `Plano B - Famílias!C12:D20` | Simulação anual |
| `Plano B - Famílias!C25:D26` | Equilíbrio da estrutura |

**Validação:** cada valor lido é **recalculado a partir das premissas**, com as fórmulas da planilha. Qualquer diferença acima de meio centavo interrompe a extração. Também são conferidas as células de controle da própria planilha ("Bate").

**Precisão:** o JSON guarda a precisão original (por exemplo, 452727,726). Só a apresentação arredonda.

**Onde ficam os números:** nenhum valor em R$ é digitado nos componentes. As cenas e a defesa leem `src/data/finance.js`, e um teste reprova `R$ <número>` no código das cenas.

Se a equipe mudar qualquer premissa: atualizar a planilha, rodar `npm run extrair:financeiro`, `npm test` e `npm run build`.

## Plano A da página 11 · cotas mensais (desde 02/12/2026)

Fonte: `Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx` → `src/scenes/finance/fluxo-plano-a.json` (mesma extração: `npm run extrair:financeiro`, que recalcula cada mês e cada total). Vale para a página 11 e para a tela 1.1 da defesa. As páginas 9 e 12 e as telas Cotas, Tutor, Bolsa e Plano B da defesa **seguem no modelo v2.3** (seção seguinte) até serem migradas. Ver a divergência 6.

- **Cotas mensais:**
  - **Cota Angelim**: R$ 1.000/mês, 1 tutor;
  - **Cota Floresta**: R$ 4.000/mês, 4 tutores, vale 4 Angelim em receita; capacidade anunciada de 20 crianças.
  - Na projeção, todas as cotas são Angelim (Floresta = 0): de 1 cota no M1 a 10 no M11 e no M12, 70 cotas-mês no ano.
- **Tutor:** bolsa de **estágio remunerado de R$ 400/mês**, **12 h semanais** (6 crianças × 1 sessão de 2 h), 6 crianças por tutor.
- **Estrutura:** manutenção do site, R$ 385/mês.
- **Crianças:** entram 5 por mês e ficam um ciclo de 6 meses. São **60 crianças no ano**; a partir do M6, 30 ao mesmo tempo, com 5 tutores.
- **Ano 1 (projeção, não contratada):** entram **R$ 70.000** e saem **R$ 24.620** (bolsas R$ 20.000 + site R$ 4.620).
- **Reserva acumulada** = soma das sobras mensais (cotas − bolsas − site), com caixa inicial zero: **R$ 215** no M1 → **R$ 45.380** no M12.
  - É o "caixa acumulado" da planilha.
  - Acelera no 2º semestre porque tutores e custos estabilizam enquanto as cotas previstas sobem.
- Sem impostos, encargos, inadimplência, investimentos ou outros custos (Premissas!A22).
- **Universidades:** UFPA e UEPA entram com tutores em **estágio remunerado, com repasse financeiro**. Ainda é **proposta**, não formalizada (borda tracejada no diagrama).

As colunas O e P da planilha ("receita-alvo" e "uma Angelim por tutor") são cenários de referência e não vão ao palco.

## Modelo v2.3 (páginas 9, 10 e 12)

O custo que pesa é o **tempo humano**. A estrutura dilui com a escala; o tutor, não.

**O tutor.** Recebe **bolsa própria do Cognita**: R$ 2.400/mês por 8 h semanais, 4 crianças, 1 sessão online de 2 h por semana para cada uma. Isso dá R$ 600 por criança/mês e R$ 69,23 por hora. O tutor responde por cerca de 95% do custo direto.

**Plano A (principal): cotas de patrocínio.** A empresa compra uma unidade concreta de impacto. **Todo o dinheiro entra no caixa do Cognita**, que paga as bolsas e mantém a plataforma.

- Preço da cota = custo direto + **taxa Cognita de 20% sobre o custo direto**.
- A taxa é um acréscimo: **não** são 20% da captação, que na meta equivalem a cerca de 16,7%.
- Metade da taxa vai para a reserva e metade para o desenvolvimento.

| Cota | Cobre | Preço (ano) | Por mês |
|---|---|---:|---:|
| Criança | 1 criança | R$ 8.640,00 | R$ 720,00 |
| Turma | 1 tutor + 4 crianças | R$ 34.560,00 | R$ 2.880,00 |
| Mantenedora | site, servidor, e-mail, lojas e operação | R$ 20.727,73 | R$ 1.727,31 |

**Meta do ano 1 (projeção, não contratada).**

- 12 Cotas Turma + 2 Cotas Criança + 1 Cota Mantenedora = **50 crianças e 13 tutores**: 12 com bolsa integral e 1 com **meia bolsa** (R$ 1.200, 4 h, 2 crianças).
- Total a captar: **R$ 452.727,73**:
  - bolsas R$ 360.000;
  - estrutura R$ 17.273,11;
  - reserva R$ 37.727,31;
  - desenvolvimento R$ 37.727,31.
- Custo por criança, com tudo incluído: **R$ 754,55/mês**.

**Fluxo do ano 1.**

- Entram R$ 37.727,31/mês, as cotas em 12 parcelas iguais.
- Saem R$ 30.000 de bolsas e R$ 1.439,43 de estrutura.
- A sobra, R$ 6.287,89/mês, é a taxa.
- A **reserva acumulada** vai de R$ 3.143,94 (M1) a **R$ 37.727,31** (M12). Ela **não é lucro nem saldo total do negócio**.
- A planilha supõe as 50 crianças ativas desde o M1.

**Universidades** (atualizado em 02/12/2026). UFPA e UEPA: proposta de **estágio remunerado com repasse financeiro**, ainda não formalizada:

- entram com estudantes de Pedagogia, Psicologia e Licenciatura em Matemática, como estagiários, e com supervisão de um professor orientador;
- a bolsa é paga pelo caixa Cognita;
- o texto anterior ("sem repasse financeiro") deixou de valer em todos os slides.

**Sensibilidade da bolsa (só comparação).** O plano usa a bolsa atual.

| Bolsa mensal | Total a captar |
|---|---:|
| R$ 2.400,00 (atual) | R$ 452.727,73 |
| R$ 1.200,00 (metade) | R$ 236.727,73 |
| R$ 889,20 (piso do magistério, R$ 25,65/h) | R$ 180.783,73 |

**Plano B (contingência): as famílias pagam.**

- Entra quando as cotas não cobrem as crianças ativas. Pode ser **parcial**: a vaga sem cota passa ao B; as com cota seguem no A.
- Mesmo tutor, mesma bolsa, mesma plataforma: muda só quem paga.
- Família com tutor: **R$ 754,55/mês**, o mesmo valor de uma criança no Plano A.
- Família Plus: R$ 39,90/mês, **sem tutor**. A própria família faz a mediação, e a assinatura **não** financia tutoria individual.
- **10 famílias com tutor ou 37 famílias Plus** cobrem a estrutura mensal (R$ 1.439,43).
  - O cálculo é antes de impostos e taxas de pagamento.
  - Cobre a estrutura, não a operação inteira com 50 crianças.
- Com 50 famílias com tutor, a sobra é a mesma do Plano A.
- R$ 754,55 está fora do alcance da maioria das famílias. Por isso é contingência, não a estratégia de inclusão.

**Ressalva permanente.** Os números dos Planos A e B **não incluem imposto nem taxas de pagamento**. Com CNPJ, somar o imposto do regime escolhido:

- Simples Anexo III (6%) exige Fator R ≥ 28%;
- sem isso, o SaaS fica no Anexo V (15,5%);
- confirmar com contador.

A cobrança de famílias pelo site teria gateway (Stripe 3,99% + R$ 0,39 por cobrança).

## Roteiro fala | tela (70 segundos, avanço manual)

| ID / tempo | Fala sugerida | Tela / evidência |
|---|---|---|
| finance.planning / 0–20s | Nosso planejamento mostrou que o maior custo não está na tecnologia, mas na mediação humana. Para acompanhar cinquenta crianças durante um ano, projetamos captar cerca de quatrocentos e cinquenta e três mil reais, principalmente para financiar as bolsas dos tutores. | R$ 452.727,73 em dourado; "50 crianças e 13 tutores · projeção, não contratada"; barra proporcional (bolsas em lavanda com "Mediação humana · 95% do custo direto", estrutura em dourado, reserva em menta, desenvolvimento em marfim, legendas externas); "Taxa Cognita · 20% sobre o custo direto" sobre a reserva + desenvolvimento; 1 tutor ligado a 4 crianças, bolsa R$ 2.400/mês, 8 h, 1 sessão semanal de 2 h; 12 bolsas integrais + 1 meia bolsa. |
| risks.mitigation / 20–28s | Identificamos dois riscos principais: depender de voluntários e depender de um único financiador. Foi por isso que estruturamos dois planos. | As dez barras da matriz v1 por índice; R01 (64) e R08 (63) em dourado, as outras apagadas; respostas v2.3: bolsa própria + tutores captados com universidades; vários patrocinadores em cotas + Plano B. "Avaliações preliminares da equipe, não probabilidades percentuais". |
| plan-a.funding / 28–53s | ⚠ **Fala a revisar** (ainda descreve as cotas da v2.3): No nosso plano principal, empresas patrocinam uma criança, uma turma ou a estrutura da plataforma. O Cognita administra esses recursos e paga suas próprias bolsas. As universidades entram como possíveis parceiras na seleção e supervisão dos tutores, não como financiadoras. Parte da captação é destinada à reserva e ao desenvolvimento. | Cota Angelim R$ 1.000/mês (1 tutor) e Cota Floresta R$ 4.000/mês (4 tutores) → Caixa Cognita → bolsas (R$ 400/mês · 12 h), estrutura (site R$ 385/mês), reserva e expansão; UFPA · UEPA tracejadas ("tutores em estágio remunerado · proposta · com repasse financeiro"); 5 crianças por mês × 12 meses = 60 crianças, R$ 70.000 em cotas no ano (projeção, não contratada); ciclo de 6 meses, até 30 ao mesmo tempo, 5 tutores; reserva acumulada M1–M12 (R$ 215 → R$ 45.380). |
| plan-b.contingency / 53–70s | Se uma vaga não receber patrocínio, a família poderá contratar o acompanhamento ou utilizar somente a plataforma. Dez famílias com tutor já cobrem a estrutura no modelo projetado. Mas, pelo preço da tutoria, essa é uma contingência, não nossa principal estratégia de inclusão. | O mesmo diagrama: só os pagadores mudam (Família com tutor R$ 754,55/mês; Família Plus · sem tutor R$ 39,90/mês; Cotas do Plano A tracejadas, "seguem onde houver patrocínio"); 50 pontos com 10 em destaque; "10 famílias com tutor ou 37 famílias Plus cobrem a estrutura mensal"; em rosa: "Preço de tutoria elevado · modelo de contingência". |

**No palco:**

- Não colocar a fala inteira na tela.
- As entradas terminam em ~1,5–2,7 s, enquanto a pessoa já fala.
- Sem avanço automático.

**Na arguição:** o detalhamento vai para o modo defesa, painel 1:

| Tela | Conteúdo |
|---|---|
| 1.1 | Fluxo mensal do Plano A (planilha do Plano A) |
| 1.2 | Cotas, meta e taxa |
| 1.3 | Custo por criança e tutor |
| 1.4 | Sensibilidade da bolsa |
| 1.5 | Plano B |
| 1.6 | Limitações |
| 1.7 | Cronograma |
| 1.8 | Histórico v2.2 |

## Riscos e arguição

A matriz de riscos v1 é preservada, com os índices inerentes históricos, avaliações preliminares da equipe e não probabilidades percentuais:

| Risco | Índice |
|---|---:|
| R01 (dependência de professores voluntários/parceiros) | 64 |
| R08 (dependência de parceiro/financiador) | 63 |
| R04 (privacidade), R06 (indisponibilidade), R07 (escala) | 50 cada |
| R02 (custos), R03 (serviços gratuitos), R05 (adesão) | 40 cada |
| R09 (adequação de atividades) | 27 |
| R10 (recursos para expansão/imprevistos) | 24 |

Formas abreviadas usadas pelos testes: R01 (dependência de professores voluntários/parceiros) 64 · R08 (dependência de parceiro/financiador) 63 · R09 (adequação de atividades) 27 · R10 (recursos para expansão/imprevistos) 24.

**Respostas propostas na v2.3** aos dois maiores índices (Declaração de Escopo §12–§14):

- **R01:** bolsa própria paga pelo Cognita + tutores captados com universidades (estágio remunerado com repasse financeiro, proposta).
- **R08:** diversificação de patrocinadores em cotas (Angelim e Floresta) + Plano B (famílias, parcial).

Limites dessas respostas:

- Não há nota de risco residual e nenhum risco é dado como resolvido.
- O plano de ação original da matriz continua valendo.

## Divergências encontradas

1. **Aba legada da planilha v2.3.** As abas "Fluxo 12 meses" e "Fluxo de caixa" usam a fórmula `LET`. Os resultados em cache dessas células estão gravados como **zero**: imposto, reserva, resultado e saldo. Por isso:
   - os cenários B2B/B2C antigos vêm do JSON da v2.2 (`finance-v22-legado.json`), não da v2.3;
   - as abas do Plano A, do Plano B e das Premissas não usam `LET` e reconciliam.
2. **Estrutura mensal.** Na v2.3 o mobile está ligado (`Premissas!B15 = TRUE`): R$ 1.439,43/mês, contra R$ 1.384,88 da v2.2 só web. O escopo §7 traz a mesma camada (41 famílias ou 5 escolas a 6%).
3. **Escopo §2 × §6.3.** A tabela de canais chama o B2B de "principal motor de receita", e a de patrocínio diz "principal fonte do ano 1". Na keynote vale o §13: as cotas são o Plano A.
4. **Escopo §12.** "Vagas com tutor só abrem com cota cobrindo o custo (R$ 720/mês por criança, já com a taxa)". R$ 720 é a Cota Criança mensal; o custo por criança com tudo incluído é R$ 754,55. Mostramos os dois com o rótulo correto.
5. **Calendário.** Correções só de grafia, registradas em `cronograma.json`: "Ruak" → "Ruaké", "VIagem para Brasilia" → "Viagem para Brasília", "Analise" → "Análise".
6. **Plano A de 02/12 × v2.3 (aberta).** A página 11 usa a planilha do Plano A: bolsa R$ 400, 6 crianças por tutor, cotas mensais Angelim/Floresta, 60 crianças no ano e R$ 70.000. As páginas 9 e 12 continuam na v2.3: R$ 452.727,73, bolsa R$ 2.400, 4 crianças por tutor, 13 tutores e Família com tutor R$ 754,55. A nota da página 12 ("mesmo custo por criança do Plano A") deixa de bater com a página 11. Pendente: decidir a migração das páginas 9 e 12 e das telas 1.2–1.5. A planilha nova não tem taxa Cognita nem Plano B.
7. **Planilha do Plano A, capacidade da Floresta.** 4 tutores × 6 crianças = 24, mas a capacidade anunciada é de 20 crianças (Premissas!B14). No palco, a Floresta aparece só com "4 tutores". A Angelim = 1 tutor é derivada da própria planilha: a Floresta vale 4 Angelim e tem 4 tutores, e a coluna P é o "cenário de uma Angelim por tutor ativo".
8. **Planilha do Plano A, horas.** A planilha não traz as horas. As 12 h semanais vêm da equipe (02/12) e batem com 6 crianças × 1 sessão de 2 h.

## Histórico v2.2 (referência, não é o modelo vigente)

Antes da v2.3, o modelo separava a licença de software da mediação.

- **Tutoria fora do caixa.** A tutoria era paga por patrocínio ou pela equipe da instituição.
- **Aprendizado que motivou o modelo.** A licença Starter rendia R$ 17,94 líquidos por criança/mês (R$ 399/mês, até 20 crianças; Growth até 50), contra uma hora de tutor a R$ 25,65/h, referência do piso, sem encargos.

Esses cenários B2B/B2C ficam **só no modo defesa** (tela 1.8, `fin.legado`), sempre marcados "Histórico v2.2 · não é o modelo vigente". Neles, a licença B2B e a Família Plus aparecem como possibilidade futura para plataforma e crescimento, **sem tutoria própria**.

Números da projeção v2.2 (web, mobile desligado, saldo inicial zero):

- receita bruta anual R$ 47.880;
- M2 −R$ 986,55 (menor saldo);
- M3 primeiro resultado positivo;
- M4 +R$ 50,17;
- M12 R$ 23.443,19 após a reserva de R$ 2.714,42;
- equilíbrio com 39 famílias ou 4 escolas Starter (custo fixo R$ 1.384,88).

Sensibilidade ilustrativa com 15,5% de imposto:

- saldo final R$ 19.330,50;
- reserva R$ 2.278,51;
- saldo positivo no M5;
- 44 famílias ou 5 escolas.

Fonte da v2.2: "Fluxo de caixa — Cognita Hub (1).xlsx", aba Fluxo 12 meses, B14:M26. Dados em `src/scenes/finance/finance-v22-legado.json`, módulo `src/data/finance-legado.js`.
