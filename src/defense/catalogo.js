// Catálogo do modo defesa — dados puros (sem DOM), importável pelos testes,
// pelo palco e pela central privada. NÃO faz parte do catálogo das 16
// batidas do pitch (src/scenes/catalog.js) e não tem tempo de roteiro.
//
// Painel = categoria de arguição (Financeiro, Riscos...). Cada painel tem
// telas: a evidência que vai ao telão. `perguntas` e `orientacao` só
// aparecem na central privada (nunca no palco). Toda orientação vem dos
// documentos (FINANCEIRO.md, CONCORRENTES.md, matriz de riscos) — nada de
// dado novo aqui.
//
// `status`: 'pronto' (telas exibíveis) | 'reservado' (aparece na central
// como reservado; nada vai ao telão).

export const PAINEIS = [
  {
    // v2.3 (01/12/2026): Plano A (cotas) e Plano B (famílias) vigentes; os
    // cenários B2B/B2C da v2.2 ficam só na última tela, como histórico.
    // 02/12/2026: a tela 1.1 passou para a planilha do Plano A (cotas mensais
    // Angelim/Floresta, a mesma da página 11); cotas, tutor, bolsa e Plano B
    // seguem na v2.3 (páginas 9 e 12) até a migração — avisado na central.
    id: 'financeiro', n: 1, titulo: 'Financeiro', status: 'pronto',
    telas: [
      {
        id: 'fin.fluxo', rotulo: 'Fluxo A', titulo: 'Plano A · fluxo de caixa do ano 1, mês a mês',
        perguntas: ['De onde vêm os números do caixa?', 'Quanto entra e quanto sai por mês?', 'O que sobra no fim do ano?', 'Por que a reserva acelera no 2º semestre?'],
        orientacao: [
          'Projeção, não receita realizada: as cotas ainda serão captadas (nenhum patrocínio contratado).',
          'Entram 5 crianças por mês e cada uma fica um ciclo de 6 meses: a partir do M6 são 30 ativas e 5 tutores (6 crianças por tutor).',
          'Saem as bolsas (R$ 400 por tutor, estágio remunerado de 12 h semanais) e a manutenção do site (R$ 385/mês). As cotas previstas vão de 1 a 10 Angelim (R$ 1.000/mês cada).',
          'A sobra de cada mês fica no caixa: reserva acumulada de R$ 215 no M1 a R$ 45.380 no M12. No ano entram R$ 70.000 e saem R$ 24.620.',
          'Acelera porque, depois do M6, tutores e custos ficam estáveis enquanto as cotas previstas continuam subindo.',
          'Sem impostos, encargos nem inadimplência.',
        ],
        fonte: "Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx · 'Fluxo de caixa'!A9:N22",
      },
      {
        id: 'fin.cotas', rotulo: 'Cotas', titulo: 'Plano A · cotas, meta do ano 1 e taxa Cognita',
        perguntas: ['Quanto custa patrocinar?', 'Por que 12 Cotas Turma?', 'O que é a taxa Cognita?', 'Para onde vai a reserva?'],
        orientacao: [
          '⚠ Modelo v2.3 (páginas 9 e 12): difere do Plano A da página 11 (planilha de 02/12, cotas Angelim/Floresta).',
          'Preço da cota = custo direto + 20% de taxa Cognita (acréscimo sobre o custo, não 20% da captação).',
          'Cota Criança R$ 8.640/ano; Cota Turma R$ 34.560/ano (1 tutor + 4 crianças); Cota Mantenedora R$ 20.727,73/ano (estrutura).',
          'Meta: 12 Turmas + 2 Crianças + 1 Mantenedora = 50 crianças, R$ 452.727,73.',
          'Taxa: R$ 75.454,62 no ano — R$ 37.727,31 para a reserva e R$ 37.727,31 para o desenvolvimento.',
          'Contrapartidas propostas: selo, logo, relatório agregado e anônimo; a empresa não escolhe criança nem acessa dados.',
        ],
        fonte: "'Plano A - Cotas'!D13:G15, C20:G23, C31:D33 · Escopo v2.3 §6.3 e §13",
      },
      {
        id: 'fin.tutor', rotulo: 'Tutor', titulo: 'Custo por criança e trabalho do tutor',
        perguntas: ['Quanto ganha um tutor?', 'Quantas horas por criança?', 'Quanto custa uma criança?', 'Quem são os tutores?'],
        orientacao: [
          '⚠ Modelo v2.3 (páginas 9 e 12): difere do Plano A da página 11 (planilha de 02/12, cotas Angelim/Floresta).',
          'Bolsa de R$ 2.400/mês por 8 h semanais, 4 crianças, 1 sessão online de 2 h por semana cada: R$ 600 por criança/mês, R$ 69,23 por hora.',
          'Custo por criança com tudo incluído: R$ 754,55/mês; o tutor responde por cerca de 95% do custo direto.',
          '13 tutores: 12 com bolsa integral e 1 com meia bolsa (R$ 1.200, 4 h, 2 crianças).',
          'Tutores: estudantes de Pedagogia, Psicologia e Licenciatura em Matemática via estágio/extensão (UFPA e UEPA, parceria proposta, não formalizada). A bolsa é paga pelo Cognita.',
          'Se 2 h por semana bastam é algo a medir no piloto.',
        ],
        fonte: "Premissas!B36:B51 · 'Plano A - Cotas'!C26:C27 · Escopo v2.3 §13.1–§13.3",
      },
      {
        id: 'fin.sensibilidade', rotulo: 'Bolsa', titulo: 'Sensibilidade · valor da bolsa do tutor',
        perguntas: ['E se a bolsa fosse menor?', 'Por que não pagar o piso?', 'Qual variável mais pesa?'],
        orientacao: [
          '⚠ Modelo v2.3 (páginas 9 e 12): difere do Plano A da página 11 (planilha de 02/12, cotas Angelim/Floresta).',
          'A bolsa é a variável que mais muda o valor a captar.',
          'Metade da bolsa (R$ 1.200): R$ 236.727,73 no ano. Piso do magistério por hora (R$ 25,65 → R$ 889,20/mês): R$ 180.783,73.',
          'O plano usa a bolsa atual; os outros cenários são só comparação.',
        ],
        fonte: "'Plano A - Cotas'!C37:G39 · Declaração de Escopo v2.3 §13.5",
      },
      {
        id: 'fin.planob', rotulo: 'Plano B', titulo: 'Plano B · famílias: preços e equilíbrio',
        perguntas: ['E se não conseguirem patrocínio?', 'Quanto a família paga?', 'Quantas famílias para empatar?', 'Isso é acessível?'],
        orientacao: [
          '⚠ Modelo v2.3 (páginas 9 e 12): difere do Plano A da página 11 (planilha de 02/12, cotas Angelim/Floresta).',
          'Contingência, pode ser parcial: vaga sem cota passa ao Plano B; as com cota seguem no A. Mesmo tutor, mesma bolsa, mesma plataforma.',
          'Família com tutor R$ 754,55/mês (o mesmo valor de uma criança no Plano A); Família Plus R$ 39,90/mês, sem tutor.',
          '10 famílias com tutor ou 37 Plus cobrem a estrutura mensal (R$ 1.439,43), antes de impostos e taxas: não é a operação inteira.',
          'R$ 754,55 está fora do alcance da maioria das famílias: por isso é contingência, não a estratégia de inclusão.',
        ],
        fonte: "'Plano B - Famílias'!D6:F7, C12:D20, C25:D26 · Escopo v2.3 §14",
      },
      {
        id: 'fin.limites', rotulo: 'Limites', titulo: 'Limitações tributárias e operacionais',
        perguntas: ['E os impostos?', 'Vocês têm CNPJ?', 'Os patrocinadores já existem?', 'A universidade já aceitou?'],
        orientacao: [
          'Os Planos A e B não incluem imposto nem taxas de pagamento. Com CNPJ, somar o imposto do regime escolhido.',
          'Simples Anexo III (6%) exige Fator R ≥ 28% (folha com pró-labore); sem isso, Anexo V (15,5%). Confirmar com contador.',
          'Patrocínios a captar; universidades como parceria proposta. Nada disso está contratado ou formalizado.',
          'Provisão operacional de R$ 1.000/mês é estimativa; infraestrutura em dólar (US$ 1 = R$ 5,87 em 19/11/2026).',
        ],
        fonte: 'Declaração de Escopo v2.3 §5, §12, §13.5 e §14.3 · Premissas!B6:B25',
      },
      {
        id: 'fin.cronograma', rotulo: 'Cronograma', titulo: 'Cronograma do projeto · 2026',
        perguntas: ['Como vocês se organizaram?', 'Quando fizeram o modelo financeiro?', 'Quando foi a reunião com a Ruaké?'],
        orientacao: [
          'Início em 02/06; versão 2.0 publicada em 01/09; modelo financeiro em 01–09/09, revisado em 27 e 29/10.',
          'Reunião com a Ruaké em 16/09; banca estadual em 23/09; mentoria nacional em 05/11.',
          'Monitoramento com 7 atas (29/08 a 21/11); revisão da análise de risco em 01/10.',
        ],
        fonte: 'Calendário - CFORCE.xlsx (grade jun–dez/2026) · src/data/cronograma.json',
      },
      {
        id: 'fin.legado', rotulo: 'v2.2', titulo: 'Cenários anteriores · v2.2 (B2B/B2C sem tutoria própria)',
        perguntas: ['E a venda para escolas e famílias?', 'Vocês tinham outro fluxo de caixa?', 'O B2B ainda vale?'],
        orientacao: [
          'Histórico, não é o modelo vigente: na v2.2 a tutoria ficava fora do caixa e o tutor não era pago pelo Cognita.',
          'Projeção v2.2 (web, 6%): R$ 23.443,19 em M12 após reserva; equilíbrio com 39 famílias ou 4 escolas Starter.',
          'Licença B2B e Família Plus seguem como possibilidade futura para plataforma e crescimento, sem pagar tutor.',
          'Na v2.3, com o mobile ligado, a estrutura é R$ 1.439,42/mês (41 famílias ou 5 escolas a 6%).',
        ],
        fonte: 'Fluxo de caixa — Cognita Hub (1).xlsx · Fluxo 12 meses (v2.2) · Declaração de Escopo v2.3 §7–§8',
      },
    ],
  },
  {
    id: 'riscos', n: 2, titulo: 'Riscos', status: 'pronto',
    telas: [
      {
        id: 'risk.matriz', rotulo: 'Matriz', titulo: 'Matriz de riscos · risco inerente',
        perguntas: ['Quais são os maiores riscos?', 'Como avaliaram os riscos?', 'O que significa o índice?'],
        orientacao: [
          'Risco inerente = impacto × probabilidade, de 1 a 100, com escalas adaptadas do TCU.',
          'Notas preliminares da equipe, não probabilidades percentuais.',
          'Maiores: R01 (64), professores voluntários ou parceiros; R08 (63), um único parceiro ou financiador.',
        ],
        fonte: 'matriz de riscos v1.xlsx · Riscos Macroprocesso',
      },
      {
        id: 'risk.dependencias', rotulo: 'Dependências', titulo: 'Principais dependências · plano de ação e resposta v2.3',
        perguntas: ['E se os professores parceiros saírem?', 'E se o patrocinador não vier?', 'Vocês dependiam do Santander?'],
        orientacao: [
          'R01 (64): resposta v2.3 = bolsa própria paga pelo Cognita + tutores captados com universidades (parceria proposta).',
          'R08 (63): resposta v2.3 = vários patrocinadores em cotas + Plano B (famílias), que pode ser parcial.',
          'Índices são os inerentes da matriz v1, preservados: não há nota de risco residual e nenhum risco foi eliminado.',
          'Na v2.3 a equipe deixou de depender de bolsas do Santander, que seriam pagas direto ao estudante, fora da gestão do Cognita.',
        ],
        fonte: 'matriz de riscos v1.xlsx · Plano de Ação · Declaração de Escopo v2.3 §12–§14',
      },
      {
        id: 'risk.operacao', rotulo: 'Impacto máximo', titulo: 'Privacidade, disponibilidade e escala',
        perguntas: ['Como protegem os dados das crianças?', 'E se a plataforma cair?', 'Vocês aguentam crescer?'],
        orientacao: [
          'Os três têm impacto 10 (muito alto) × probabilidade 5 (média) = 50.',
          'São planos de resposta propostos, não incidentes ocorridos.',
          'Práticas de segurança implementadas: responder só o verificado no Hub (painel Segurança ainda reservado).',
          'Capacidade de mil usuários não foi testada.',
        ],
        fonte: 'matriz de riscos v1.xlsx · Plano de Ação',
      },
      {
        id: 'risk.demais', rotulo: 'Demais', titulo: 'Demais riscos da matriz · plano proposto',
        perguntas: ['E se os serviços gratuitos acabarem?', 'E se as escolas não aderirem?', 'E se uma atividade não servir para a criança?'],
        orientacao: [
          'R02 e R03 (40): custos e serviços de infraestrutura. R05 (40): adesão e retenção.',
          'R09 (27): revisar com educadores e testar com grupo reduzido antes de republicar.',
          'R10 (24): priorizar continuidade, segurança e atendimento.',
        ],
        fonte: 'matriz de riscos v1.xlsx · Plano de Ação',
      },
    ],
  },
  {
    id: 'pesquisa', n: 3, titulo: 'Pesquisa', status: 'reservado',
    planejado: 'Evidências, aprendizados da Ruaké, orientação psicopedagógica e status dos pilotos.',
    telas: [],
  },
  {
    id: 'concorrentes', n: 4, titulo: 'Concorrentes', status: 'pronto',
    telas: [
      {
        id: 'comp.alternativas', rotulo: 'Alternativas', titulo: 'Alternativas pesquisadas · capacidades documentadas',
        perguntas: ['Quem são os concorrentes?', 'Isso já não existe?'],
        orientacao: [
          'Reconhecer méritos: Jade e Matific já têm personalização e acompanhamento.',
          'Pesquisa documental em páginas públicas; não testamos os produtos integralmente.',
        ],
        fonte: 'CONCORRENTES.md §2',
      },
      {
        id: 'comp.matriz', rotulo: 'Evidências', titulo: 'Matriz de evidências · não é ranking',
        perguntas: ['O que diferencia vocês da Jade?', 'Por que não usar Matific?', 'O que só vocês fazem?'],
        orientacao: [
          'Jade: referência em aprendizagem inclusiva, já personaliza e acompanha. Nosso recorte: matemática inicial, crianças autistas de 5 a 9 anos, mediação explícita, escola pública.',
          'Matific: excelente para matemática e já adotada em escolas. Precisamos testar se partir do perfil e do mediador gera valor adicional.',
          'NC = não confirmado nesta pesquisa, não quer dizer que não existe. Não contar códigos.',
        ],
        fonte: 'CONCORRENTES.md §3',
      },
      {
        id: 'comp.posicionamento', rotulo: 'Posicionamento', titulo: 'Posicionamento proposto',
        perguntas: ['Qual resultado comprova que vocês são melhores?', 'Por que não contratar um tutor?'],
        orientacao: [
          'Ainda não demonstramos superioridade comparativa: temos pesquisa com especialistas e protótipo.',
          'Pilotos devem medir apoio necessário, habilidades observadas, usabilidade e tempo de planejamento, com autorização e proteção de dados.',
          'Tutoria é parte da solução; assinatura de software não equivale a uma hora de tutoria.',
        ],
        fonte: 'CONCORRENTES.md §4 e §6',
      },
      {
        id: 'comp.fontes', rotulo: 'Fontes', titulo: 'Fontes consultadas',
        perguntas: ['Onde vocês pesquisaram?', 'Como sabem que a Jade faz isso?'],
        orientacao: [
          'Páginas oficiais e lojas de aplicativos, consultadas em 29/11/2026.',
          'Superprof: anúncios de R$ 54–56/h, não média do mercado.',
          'Prêmio OMPI da Jade é reconhecimento externo, não prova de superioridade pedagógica.',
        ],
        fonte: 'CONCORRENTES.md §7',
      },
    ],
  },
  {
    id: 'produto', n: 5, titulo: 'Produto', status: 'reservado',
    planejado: 'Demonstrações complementares dos componentes reais já disponíveis em src/demo/.',
    telas: [],
  },
  {
    id: 'seguranca', n: 6, titulo: 'Segurança', status: 'reservado',
    planejado: 'Somente informações verificadas no Cognita Hub original, separando o implementado do planejado.',
    telas: [],
  },
]

// Telas exibíveis, na ordem de passagem (→/← no palco).
export const TELAS = PAINEIS.filter((p) => p.status === 'pronto')
  .flatMap((p) => p.telas.map((t, i) => ({ ...t, painel: p.id, codigo: `${p.n}.${i + 1}` })))

export const telaPorId = (id) => TELAS.find((t) => t.id === id) || null
export const painelPorId = (id) => PAINEIS.find((p) => p.id === id) || null
export const painelPorNumero = (n) => PAINEIS.find((p) => p.n === n) || null
