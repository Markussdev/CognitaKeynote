// Catálogo das cenas — dados puros (sem DOM), importável pelos testes, pela
// fumaça e, depois, pelo modo apresentador.
//
// V2 (30/11/2026): a sequência segue o deck original da equipe (público-alvo antes da pesquisa)
// (`pagina`), com o orçamento de 265 s (margem de 35 s em 5:00). Plano e
// mapeamento: docs/V2.md. A V1 está na tag local `v1-final`.
// v2.3 (01/12/2026): o bloco financeiro (antes finance/costs/cashflow, 70 s)
// virou quatro cenas — planejamento, riscos, Plano A e Plano B — com os
// mesmos 70 s. 13 cenas, 16 comandos.
//
// `v2: true` = implementação definitiva: uma composição por cena; só a
// Aplicabilidade tem estados internos (quatro).
// `status`: 'pronta' (tem módulo) | 'esboco' (placeholder navegável).
// `seg` = meta de ensaio, nunca autoavanço. `fala` é RASCUNHO (nota do
// apresentador), não fala validada pela equipe.
// closing.purpose é a ÚLTIMA batida: o modo defesa entra só nela.

export const PITCH_SEG = 300
export const META_SEG = 265

export const CATALOG = [
  {
    id: 'intro', pagina: 1, titulo: 'Abertura e equipe', seg: 15, rubrica: ['I2'], status: 'pronta', v2: true,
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
        fala: 'Aprender matemática já é um desafio no Brasil: no PISA 2022, 73% dos estudantes de 15 anos ficaram abaixo do nível básico. Para crianças autistas, outras barreiras podem surgir quando o ensino não as considera. Por isso, o ensino precisa partir de cada criança.' },
    ],
  },
  {
    // Página 3: três indicadores + identidade amazônica.
    id: 'audience', pagina: 3, titulo: 'Dados e identidade', seg: 20, rubrica: ['E3', 'I1', 'I2', 'I4'], status: 'pronta', v2: true,
    beats: [
      { id: 'audience.data', rotulo: 'Dados e identidade', seg: 20,
        fala: 'No Brasil, 2,6% das crianças de cinco a nove anos têm diagnóstico de TEA. No Pará são 91 mil pessoas com diagnóstico, e as matrículas na rede estadual cresceram 231% de 2020 a 2025. Por isso o Cognita nasce com identidade amazônica e foco na escola pública.' },
    ],
  },
  {
    id: 'validation', pagina: 4, titulo: 'Pesquisa com o público', seg: 25, rubrica: ['E1', 'E2', 'E4', 'P2', 'C2'], status: 'pronta', v2: true,
    beats: [
      { id: 'validation.listen', rotulo: 'Quem ouvimos', seg: 25,
        fala: 'Fomos ouvir quem trabalha com esse público. Na Ruaké, da UFPA, uma conversa prevista para meia hora durou mais de três horas. Aprendemos que a pessoa vem antes do diagnóstico e que o adulto faz parte do processo; por isso o perfil parte dos interesses da criança e o adulto ajusta cada atividade. O próximo passo é testar com crianças, em pilotos.' },
    ],
  },
  {
    id: 'solution', pagina: 5, titulo: 'Solução e ODS', seg: 15, rubrica: ['C1', 'I3'], status: 'pronta', v2: true,
    beats: [
      { id: 'solution.overview', rotulo: 'Solução', seg: 15,
        fala: 'O Cognita Hub é uma plataforma educacional de matemática inicial para crianças autistas de cinco a nove anos, pensada para a escola pública e com a mediação humana no centro. Ele se alinha aos ODS 4 e 10.' },
    ],
  },
  {
    id: 'innovation', pagina: 6, titulo: 'Concorrentes', seg: 20, rubrica: ['C1', 'C2', 'C3'], status: 'pronta', v2: true,
    beats: [
      { id: 'innovation.position', rotulo: 'Alternativas e recorte', seg: 20,
        fala: 'Já existem boas soluções: a Matific para matemática, a Jade para educação inclusiva e a tutoria para acompanhamento individual. O nosso recorte junta matemática inicial, crianças autistas de cinco a nove anos, mediação humana e escola pública.' },
    ],
  },
  {
    id: 'product', pagina: 7, titulo: 'Estruturação do projeto', seg: 15, rubrica: ['P1', 'I3'], status: 'pronta', v2: true,
    beats: [
      { id: 'product.ecosystem', rotulo: 'Três experiências', seg: 15,
        fala: 'O Cognita conecta três experiências: o tutor planeja e medeia, a criança explora e aprende, e a família acompanha e participa.' },
    ],
  },
  {
    // Quatro estados de UMA composição (ciclo da página 8 do deck).
    id: 'applicability', pagina: 8, titulo: 'Aplicabilidade', seg: 55, rubrica: ['P1', 'I3', 'C1', 'C2'], status: 'pronta', v2: true,
    beats: [
      { id: 'applicability.know', rotulo: 'Conhecer', seg: 12,
        fala: 'Tudo começa por conhecer a criança. A Lia, de seis anos, gosta de dinossauros e se incomoda com muita coisa na tela.' },
      { id: 'applicability.adapt', rotulo: 'Adaptar', seg: 13,
        fala: 'Com isso, o tutor escolhe uma atividade de contagem com dinossauros e reduz de cinco para três elementos. A tela da criança muda ao vivo.' },
      { id: 'applicability.mediate', rotulo: 'Mediar', seg: 16,
        fala: 'A Lia faz a atividade. O adulto acompanha e, como ela foi bem, decide aumentar a dificuldade: de três para quatro dinossauros. A decisão é de quem media, não do sistema.' },
      { id: 'applicability.learn', rotulo: 'Aprender', seg: 14,
        fala: 'Ao final, a plataforma grava o que aconteceu, o tutor registra como foi, e a família recebe uma devolutiva com o próximo passo.' },
    ],
  },
  {
    // Bloco financeiro (páginas 9–12, 70 s). Páginas 9, 11 e 12 sobre as
    // premissas do Plano A (fluxo-plano-a.json); página 10, matriz de riscos.
    id: 'finance', pagina: 9, titulo: 'Planejamento do projeto', seg: 20, rubrica: ['F1', 'F2', 'F4'], status: 'pronta', v2: true,
    beats: [
      { id: 'finance.planning', rotulo: 'Evolução do planejamento', seg: 20,
        fala: 'Nosso modelo financeiro não nasceu pronto. Desde junho, construímos o termo de abertura, o cronograma, a análise de riscos e o orçamento, acompanhamos o projeto em sete atas de monitoramento e revisamos tudo isso até chegar às premissas atuais: quatrocentos reais por tutor, seis crianças e doze horas semanais.' },
    ],
  },
  {
    id: 'risks', pagina: 10, titulo: 'Análise de riscos', seg: 8, rubrica: ['F1', 'F4'], status: 'pronta', v2: true,
    beats: [
      { id: 'risks.mitigation', rotulo: 'Dois riscos, duas respostas', seg: 8,
        fala: 'Identificamos dois riscos principais: depender de voluntários e depender de um único financiador. Foi por isso que estruturamos dois planos.' },
    ],
  },
  {
    id: 'plan-a', pagina: 11, titulo: 'Plano A · cotas de patrocínio', seg: 25, rubrica: ['F3', 'F4', 'F5', 'I2'], status: 'pronta', v2: true,
    beats: [
      { id: 'plan-a.funding', rotulo: 'Cotas e caixa', seg: 25,
        fala: 'No nosso plano principal, empresas patrocinam uma criança, uma turma ou a estrutura da plataforma. O Cognita administra esses recursos e paga suas próprias bolsas. As universidades entram como possíveis parceiras na seleção e supervisão dos tutores, não como financiadoras. Parte da captação é destinada à reserva e ao desenvolvimento.' },
    ],
  },
  {
    id: 'plan-b', pagina: 12, titulo: 'Plano B · famílias', seg: 17, rubrica: ['F3', 'F4'], status: 'pronta', v2: true,
    beats: [
      { id: 'plan-b.contingency', rotulo: 'Contingência', seg: 17,
        fala: 'Se os patrocínios não forem suficientes, diversificamos as fontes: o Cognita Acompanhado, por cento e vinte reais por mês, e o Cognita Plus, só a plataforma. Vinte famílias com acompanhamento cobrem o custo operacional modelado. Os patrocínios continuam sendo nossa prioridade de inclusão.' },
    ],
  },
  {
    id: 'closing', pagina: 13, titulo: 'Conclusão', seg: 10, rubrica: ['I2', 'I3'], status: 'pronta', v2: true,
    beats: [
      { id: 'closing.purpose', rotulo: 'Propósito', seg: 10,
        fala: 'Desenvolvido na Amazônia, o Cognita Hub existe para colocar a matemática ao alcance de cada mente. Obrigado.' },
    ],
  },
]
