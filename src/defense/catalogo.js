// Catálogo do modo defesa — dados puros (sem DOM), importável pelos testes,
// pelo palco e pela central privada. NÃO faz parte do catálogo das 19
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
    id: 'financeiro', n: 1, titulo: 'Financeiro', status: 'pronto',
    telas: [
      {
        id: 'fin.fluxo', rotulo: 'Fluxo', titulo: 'Fluxo de caixa projetado · 12 meses',
        perguntas: ['De onde vêm os números do caixa?', 'Quanto vocês faturam por mês?', 'Quantos clientes no fim do ano?', 'Qual é a receita anual?'],
        orientacao: [
          'Projeção condicional, não receita realizada. Escolas e famílias são metas, não clientes atuais.',
          'Receita bruta anual projetada R$ 47.880; saldo após a reserva R$ 23.443,19 em M12.',
          'Premissas: começa com 1 escola e 10 famílias; +10 famílias líquidas/mês; +1 escola a cada 2 meses.',
          'Tutoria paga fica fora do caixa: mediação da instituição ou patrocínio.',
        ],
        fonte: 'Fluxo de caixa — Cognita Hub (1).xlsx · Fluxo 12 meses (B14:M26)',
      },
      {
        id: 'fin.saldo', rotulo: 'Saldo', titulo: 'Saldo acumulado · gráfico do pitch',
        perguntas: ['Quando o projeto se paga?', 'Quanto capital de giro vocês precisam?'],
        orientacao: [
          'M2 é o menor saldo (−R$ 986,55): capital de giro mínimo no modelo, mais margem para imprevistos.',
          'M3: primeiro resultado mensal positivo (+R$ 358,50). M4: saldo acumulado positivo (+R$ 50,17).',
          'Saldo inicial zero na planilha: não chamar de investimento recebido nem recuperado.',
        ],
        fonte: 'finance.json · months[].accumulatedBalance',
      },
      {
        id: 'fin.custos', rotulo: 'Custos', titulo: 'Custos fixos e variáveis · cenário web',
        perguntas: ['Quais são os custos?', 'Por que R$ 1.000 de provisão?', 'E o aplicativo mobile?', 'Quanto custa a tutoria?'],
        orientacao: [
          'Web + e-mail R$ 384,88 (Supabase, Vercel, Resend, domínio) + provisão estimada R$ 1.000 = R$ 1.384,88/mês.',
          'A provisão é estimativa, não custo contratado.',
          'Mobile é outro cenário do escopo (R$ 1.439,42/mês; 41 famílias ou 5 escolas a 6%). Não misturar.',
          'Tutoria: R$ 25,65/h é referência sem encargos; 1 h/mês para 50 crianças = R$ 1.282,50 só em horas.',
        ],
        fonte: 'finance.json · costs, assumptions · FINANCEIRO.md',
      },
      {
        id: 'fin.equilibrio', rotulo: 'Equilíbrio', titulo: 'Ponto de equilíbrio · sem tutoria paga pelo Cognita',
        perguntas: ['Quantos clientes para empatar?', 'Qual é a margem por cliente?'],
        orientacao: [
          '39 famílias OU 4 escolas Starter, no cenário web.',
          'Margem = preço × (1 − 3,99% − 6%) − R$ 0,39 por cobrança, arredondando para cima.',
          'R$ 1,38 por usuário é só rateio de fixos em mil usuários: não é custo por criança nem capacidade testada.',
        ],
        fonte: 'Fluxo de caixa — Cognita Hub (1).xlsx · Ponto de equilíbrio',
      },
      {
        id: 'fin.cenarios', rotulo: 'Cenários', titulo: 'Cenários tributários · 6% × 15,5%',
        perguntas: ['E se não se enquadrarem nos 6%?', 'Como chegaram à alíquota?', 'Qual o impacto de pagar mais imposto?'],
        orientacao: [
          '6% depende do Fator R; a folha exigida não está demonstrada no fluxo. Confirmar com contador.',
          'Com 15,5% fixos: saldo final R$ 19.330,50, saldo positivo no M5, equilíbrio com 44 famílias ou 5 escolas.',
          'Sensibilidade ilustrativa, não orientação fiscal nem garantia de enquadramento.',
        ],
        fonte: 'finance.json · sensitivityIllustrative',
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
        id: 'risk.dependencias', rotulo: 'Dependências', titulo: 'Principais dependências · plano proposto',
        perguntas: ['E se os professores parceiros saírem?', 'Vocês dependem do Santander?', 'E se o patrocinador não vier?'],
        orientacao: [
          'Mitigação: diversificar parceiros, manter substitutos, limitar novas vagas à capacidade financiada, acompanhar a concentração por parceiro.',
          'Patrocínio (Santander ou outros) é proposta não negociada. Sem ele: mediação da instituição, oferta separada ou vagas subsidiadas limitadas.',
          'Não prometer tutoria gratuita universal.',
        ],
        fonte: 'matriz de riscos v1.xlsx · Plano de Ação · FINANCEIRO.md',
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
