// Catálogo das cenas — dados puros (sem DOM), importável pelos testes e,
// depois, pelo modo apresentador. IDs estáveis = docs/ROTEIRO.md.
// `fala` é RASCUNHO sugerido pelos documentos (não fala validada pela
// equipe); serve de nota do apresentador. Versões temáticas mais recentes
// substituem o ROTEIRO quando existem: VALIDACAO.md v0.2 (validation),
// FINANCEIRO.md v0.2 (finance). `seg` = meta de ensaio, nunca autoavanço.
//
// `status`: 'pronta' (cena implementada) | 'esboco' (placeholder).

export const PITCH_SEG = 300
export const META_SEG = 280

export const CATALOG = [
  {
    id: 'intro', titulo: 'Abertura', seg: 10, rubrica: ['I2'], status: 'esboco',
    beats: [
      { id: 'intro.origin', rotulo: 'Origem', seg: 10,
        fala: 'Somos a C-FORCE, de Belém do Pará. Criamos o Cognita Hub porque cada criança merece encontrar um caminho próprio para aprender matemática.' },
    ],
  },
  {
    // Tela e fala seguem FONTES.md §6 (revisão temática mais recente):
    // recorte nacional + Pará (scope) e matrículas da rede estadual (barriers).
    // "Faixa com maior proporção de diagnósticos" (FONTES §6) ficou fora da
    // fala até ser conferida no IBGE.
    id: 'problem', titulo: 'Problema', seg: 30, rubrica: ['E3', 'I1', 'I4'], status: 'pronta',
    beats: [
      { id: 'problem.scope', rotulo: 'Recorte', seg: 12,
        fala: 'O desafio da aprendizagem matemática no Brasil é amplo. Nosso foco está nas crianças autistas de cinco a nove anos, especialmente da escola pública.' },
      { id: 'problem.barriers', rotulo: 'Barreiras', seg: 18,
        fala: 'No Pará, as matrículas de estudantes com TEA na rede estadual mais que triplicaram entre 2020 e 2025. Como apoiar quem ensina essas crianças, respeitando suas diferenças?' },
    ],
  },
  {
    id: 'validation', titulo: 'Validação', seg: 45, rubrica: ['E1', 'E2', 'E3', 'E4', 'P2', 'C2', 'I2'], status: 'pronta',
    beats: [
      { id: 'validation.listen', rotulo: 'Escuta', seg: 15,
        fala: 'Para entender esse público, fomos à UFPA. Uma conversa prevista para meia hora virou mais de três horas de discussão com professores e pesquisadores, que nos fizeram repensar a proposta.' },
      { id: 'validation.learning1', rotulo: 'Aprendizado 1', seg: 15, deixa: 'Avançar em pausa após “repensar a proposta”.',
        fala: 'Aprendemos que o diagnóstico não define como uma criança aprende. Por isso, passamos a colocar suas características e o olhar do mediador no centro da experiência.' },
      { id: 'validation.learning2', rotulo: 'Aprendizado 2', seg: 15, deixa: 'Avançar após “centro da experiência”.',
        fala: 'Também ouvimos uma psicopedagoga sobre clareza, pausas e acompanhamento, e apresentamos o Cognita no Mundo SENAI. Nosso próximo passo é testar esse ciclo com o público-alvo em pilotos acompanhados.' },
    ],
  },
  {
    // Divisão em duas batidas aprovada pela equipe no P2 (CONCORRENTES.md §5).
    id: 'innovation', titulo: 'Inovação', seg: 25, rubrica: ['C1', 'C2', 'C3'], status: 'pronta',
    beats: [
      { id: 'innovation.compare', rotulo: 'Alternativas', seg: 11,
        fala: 'Já existem boas soluções: a Matific para matemática, a Jade para educação inclusiva e a tutoria para acompanhamento individual.' },
      { id: 'innovation.position', rotulo: 'Posicionamento', seg: 14,
        fala: 'Nossa proposta parte de um recorte específico: crianças autistas de cinco a nove anos, sobretudo na escola pública. A partir da escuta de especialistas, construímos um fluxo de matemática em que o mediador decide como apoiar cada criança. Agora vamos mostrar como ele funciona.' },
    ],
  },
  {
    id: 'product', titulo: 'Produto', seg: 15, rubrica: ['P1', 'I3'], status: 'pronta',
    beats: [
      { id: 'product.ecosystem', rotulo: 'Ecossistema', seg: 15,
        fala: 'Essa proposta conecta três experiências: o tutor planeja e medeia, a criança aprende e a família acompanha. Vamos mostrar como esse ciclo acontece.' },
    ],
  },
  {
    id: 'applicability', titulo: 'Aplicabilidade', seg: 85, rubrica: ['P1', 'I3', 'C1', 'C2'], status: 'pronta',
    beats: [
      { id: 'applicability.profile', rotulo: 'Conhecer', seg: 15,
        fala: 'A primeira decisão não é qual exercício oferecer, mas compreender as necessidades e preferências daquela criança.' },
      { id: 'applicability.adapt', rotulo: 'Adaptar', seg: 20,
        fala: 'Com essas informações, o tutor pode selecionar a atividade e ajustar a estratégia de mediação, respeitando o ritmo de aprendizagem.' },
      { id: 'applicability.child', rotulo: 'Criança', seg: 20,
        fala: 'A criança não precisa compreender toda a complexidade do planejamento. Ela encontra uma experiência lúdica, com uma tarefa clara e adequada ao seu momento.' },
      { id: 'applicability.mediate', rotulo: 'Mediar', seg: 15,
        fala: 'A plataforma não substitui o educador. A mediação humana permite observar dificuldades e decidir quando oferecer ajuda ou avançar.' },
      { id: 'applicability.followup', rotulo: 'Acompanhar', seg: 15,
        fala: 'Essas observações devem orientar as próximas decisões pedagógicas e permitir que a família acompanhe a jornada. É assim que conectamos os três perfis.' },
    ],
  },
  {
    id: 'finance', titulo: 'Viabilidade financeira', seg: 60, rubrica: ['F1', 'F2', 'F3', 'F4', 'F5'], status: 'pronta',
    beats: [
      { id: 'finance.learning', rotulo: 'Aprendizado', seg: 13,
        fala: 'Começamos calculando a tecnologia, mas descobrimos que uma hora de tutoria já custa mais do que a licença institucional rende por criança. Por isso, separamos o software da mediação.' },
      { id: 'finance.revenue', rotulo: 'Receitas', seg: 15,
        fala: 'A escola licencia a plataforma e usa seus educadores. Famílias podem assinar recursos avançados, e pretendemos buscar patrocinadores para financiar a tutoria de quem precisa.' },
      { id: 'finance.costs', rotulo: 'Custos', seg: 15,
        fala: 'Projetamos cerca de mil e quatrocentos reais em custos fixos mensais na operação web. Consideramos taxas, impostos e reservamos dez por cento do resultado positivo para imprevistos.' },
      { id: 'finance.cash', rotulo: 'Caixa', seg: 17,
        fala: 'Partindo de uma escola e dez famílias, projetamos resultado mensal positivo no terceiro mês e saldo acumulado positivo no quarto. Ao fim do ano, o cenário aponta vinte e três mil reais após a reserva, condicionado à aquisição prevista e ao custeio externo da tutoria.' },
    ],
  },
  {
    id: 'closing', titulo: 'Encerramento', seg: 10, rubrica: ['I2', 'I3'], status: 'esboco',
    beats: [
      { id: 'closing.purpose', rotulo: 'Propósito', seg: 10,
        fala: 'Desenvolvido na Amazônia, o Cognita Hub existe para aproximar a matemática de cada criança, respeitando sua forma de aprender. Obrigado.' },
    ],
  },
]
