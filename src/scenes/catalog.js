// Catálogo das cenas — dados puros (sem DOM), importável pelos testes, pela
// fumaça e, depois, pelo modo apresentador.
//
// V2 (30/11/2026): a sequência segue as 12 páginas do deck original da
// equipe (`pagina`), com o orçamento de 265 s (margem de 35 s em 5:00).
// Plano e mapeamento: docs/V2.md. A V1 está na tag local `v1-final`.
//
// Transição: cada cena diz de onde vem o que está no palco hoje.
//   v2: true  → reconstruída na V2 (composição única, poucas batidas);
//   v2: false → módulo da V1 reaproveitado até a reconstrução — as batidas
//               ainda são as da V1, e a fala é rascunho da V1 a encurtar.
// `status`: 'pronta' (tem módulo) | 'esboco' (placeholder navegável).
// `seg` = meta de ensaio, nunca autoavanço. `fala` é RASCUNHO (nota do
// apresentador), não fala validada pela equipe.
// closing.purpose é a ÚLTIMA batida: o modo defesa entra só nela.

export const PITCH_SEG = 300
export const META_SEG = 265

export const CATALOG = [
  {
    id: 'intro', pagina: 1, titulo: 'Abertura e equipe', seg: 15, rubrica: ['I2'], status: 'pronta', v2: false,
    beats: [
      { id: 'intro.origin', rotulo: 'Abertura', seg: 15,
        fala: 'Somos a C-FORCE, de Belém do Pará. Criamos o Cognita Hub porque cada criança merece encontrar um caminho próprio para aprender matemática.' },
    ],
  },
  {
    // Página 2: lacuna (PISA 2022, 15 anos) + barreiras. FONTES.md §5–§7.
    id: 'problem', pagina: 2, titulo: 'Problemática', seg: 20, rubrica: ['E3', 'I1'], status: 'pronta', v2: true,
    beats: [
      { id: 'problem.context', rotulo: 'Lacuna e barreiras', seg: 20,
        fala: 'Aprender matemática já é um desafio no Brasil: no PISA 2022, 73% dos estudantes de 15 anos ficaram abaixo do nível básico. Para crianças autistas, outras barreiras podem surgir quando o ensino não as considera. Por isso, a experiência precisa partir de cada criança.' },
    ],
  },
  {
    id: 'validation', pagina: 3, titulo: 'Pesquisa com o público', seg: 25, rubrica: ['E1', 'E2', 'E4', 'P2', 'C2'], status: 'pronta', v2: false,
    beats: [
      { id: 'validation.listen', rotulo: 'Escuta', seg: 9,
        fala: 'Para entender esse público, fomos à UFPA. Uma conversa prevista para meia hora virou mais de três horas de discussão com professores e pesquisadores, que nos fizeram repensar a proposta.' },
      { id: 'validation.learning1', rotulo: 'Aprendizado 1', seg: 8, deixa: 'Avançar em pausa após “repensar a proposta”.',
        fala: 'Aprendemos que o diagnóstico não define como uma criança aprende. Por isso, passamos a colocar suas características e o olhar do mediador no centro da experiência.' },
      { id: 'validation.learning2', rotulo: 'Aprendizado 2', seg: 8, deixa: 'Avançar após “centro da experiência”.',
        fala: 'Também ouvimos uma psicopedagoga sobre clareza, pausas e acompanhamento, e apresentamos o Cognita no Mundo SENAI. Nosso próximo passo é testar esse ciclo com o público-alvo em pilotos acompanhados.' },
    ],
  },
  {
    // Página 4. Hoje: a Problemática da V1 (recorte 5–9 + Pará; matrículas).
    id: 'audience', pagina: 4, titulo: 'Dados e identidade', seg: 20, rubrica: ['E3', 'I1', 'I2', 'I4'], status: 'pronta', v2: false,
    beats: [
      { id: 'audience.scope', rotulo: 'Recorte', seg: 8,
        fala: 'Nosso foco são as crianças autistas de cinco a nove anos, especialmente da escola pública.' },
      { id: 'audience.enrollment', rotulo: 'Rede estadual', seg: 12,
        fala: 'No Pará, as matrículas de estudantes com TEA na rede estadual mais que triplicaram entre 2020 e 2025. Como apoiar quem ensina essas crianças, respeitando suas diferenças?' },
    ],
  },
  {
    id: 'solution', pagina: 5, titulo: 'Solução e ODS', seg: 15, rubrica: ['C1', 'I3'], status: 'esboco', v2: false,
    beats: [
      { id: 'solution.overview', rotulo: 'Solução', seg: 15,
        fala: 'O Cognita Hub é uma plataforma educacional digital de matemática inicial para crianças autistas de cinco a nove anos, com foco na escola pública. Ele conecta tutor, criança e família, com a mediação humana no centro, em linha com os ODS 4 e 10.' },
    ],
  },
  {
    id: 'innovation', pagina: 6, titulo: 'Concorrentes', seg: 20, rubrica: ['C1', 'C2', 'C3'], status: 'pronta', v2: false,
    beats: [
      { id: 'innovation.compare', rotulo: 'Alternativas', seg: 9,
        fala: 'Já existem boas soluções: a Matific para matemática, a Jade para educação inclusiva e a tutoria para acompanhamento individual.' },
      { id: 'innovation.position', rotulo: 'Posicionamento', seg: 11,
        fala: 'Nossa proposta parte de um recorte específico: crianças autistas de cinco a nove anos, sobretudo na escola pública, com o mediador decidindo como apoiar cada criança.' },
    ],
  },
  {
    id: 'product', pagina: 7, titulo: 'Estruturação do projeto', seg: 15, rubrica: ['P1', 'I3'], status: 'pronta', v2: false,
    beats: [
      { id: 'product.ecosystem', rotulo: 'Três experiências', seg: 15,
        fala: 'Essa proposta conecta três experiências: o tutor planeja e medeia, a criança explora e aprende, e a família acompanha e participa.' },
    ],
  },
  {
    id: 'applicability', pagina: 8, titulo: 'Aplicabilidade', seg: 55, rubrica: ['P1', 'I3', 'C1', 'C2'], status: 'pronta', v2: false,
    beats: [
      { id: 'applicability.profile', rotulo: 'Conhecer', seg: 11,
        fala: 'A primeira decisão não é qual exercício oferecer, mas compreender as necessidades e preferências daquela criança.' },
      { id: 'applicability.adapt', rotulo: 'Adaptar', seg: 11,
        fala: 'Com essas informações, o tutor seleciona a atividade e ajusta a estratégia, respeitando o ritmo de aprendizagem.' },
      { id: 'applicability.child', rotulo: 'Criança', seg: 11,
        fala: 'A criança encontra uma experiência lúdica, com uma tarefa clara e adequada ao seu momento.' },
      { id: 'applicability.mediate', rotulo: 'Mediar', seg: 11,
        fala: 'A plataforma não substitui o educador: é ele quem observa e decide quando ajudar ou avançar.' },
      { id: 'applicability.followup', rotulo: 'Acompanhar', seg: 11,
        fala: 'Essas observações orientam as próximas decisões e permitem que a família acompanhe a jornada.' },
    ],
  },
  {
    id: 'finance', pagina: 9, titulo: 'Modelo de negócio', seg: 25, rubrica: ['F1', 'F3'], status: 'pronta', v2: false,
    beats: [
      { id: 'finance.learning', rotulo: 'Aprendizado', seg: 12,
        fala: 'Começamos calculando a tecnologia, mas descobrimos que uma hora de tutoria já custa mais do que a licença institucional rende por criança. Por isso, separamos o software da mediação.' },
      { id: 'finance.revenue', rotulo: 'Receitas', seg: 13,
        fala: 'A escola licencia a plataforma e usa seus educadores. Famílias podem assinar recursos avançados, e pretendemos buscar patrocinadores para financiar a tutoria de quem precisa.' },
    ],
  },
  {
    // Ponte: a batida 'costs' do Financeiro da V1 (scenes/shared/ponte-v1.js).
    id: 'costs', pagina: 10, titulo: 'Custos e planejamento', seg: 20, rubrica: ['F2', 'F4'], status: 'pronta', v2: false,
    beats: [
      { id: 'costs.plan', rotulo: 'Custos', seg: 20,
        fala: 'Projetamos cerca de mil e quatrocentos reais em custos fixos mensais na operação web. Consideramos taxas, impostos e reservamos dez por cento do resultado positivo para imprevistos.' },
    ],
  },
  {
    // Ponte: a batida 'cash' do Financeiro da V1.
    id: 'cashflow', pagina: 11, titulo: 'Fluxo de caixa', seg: 25, rubrica: ['F4', 'F5'], status: 'pronta', v2: false,
    beats: [
      { id: 'cashflow.year1', rotulo: 'Ano 1', seg: 25,
        fala: 'Partindo de uma escola e dez famílias, projetamos resultado mensal positivo no terceiro mês e saldo acumulado positivo no quarto. Ao fim do ano, o cenário aponta vinte e três mil reais após a reserva, condicionado à aquisição prevista e ao custeio externo da tutoria.' },
    ],
  },
  {
    id: 'closing', pagina: 12, titulo: 'Conclusão', seg: 10, rubrica: ['I2', 'I3'], status: 'esboco', v2: false,
    beats: [
      { id: 'closing.purpose', rotulo: 'Propósito', seg: 10,
        fala: 'Desenvolvido na Amazônia, o Cognita Hub existe para aproximar a matemática de cada criança, respeitando sua forma de aprender. Obrigado.' },
    ],
  },
]
