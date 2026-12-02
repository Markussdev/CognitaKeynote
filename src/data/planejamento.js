// Evolução do planejamento (página 9). FONTE: src/data/cronograma.json
// (calendário da equipe) — cada fase de junho a novembro é sustentada por
// atividades do próprio calendário (testado em tests/plano-b.test.mjs).
// Dezembro: planilha do Plano A (fluxo-plano-a.json), a estratégia vigente.
// Puro (sem DOM).
import { CAL, quandoDe } from './cronograma.js'
import { RISCOS_POR_NIVEL } from './riscos.js'

const NOME = { '06': 'jun', '08': 'ago', '09': 'set', '10': 'out', '11': 'nov', '12': 'dez' }
const mesDe = (a) => a.inicio.slice(5, 7)
const doCalendario = (re, mes) => CAL.atividades.filter((a) => re.test(a.atividade) && (!mes || mesDe(a) === mes))

export const FASES = [
  { mes: '06', titulo: 'Concepção e início do projeto', evidencia: /Início do Projeto/ },
  { mes: '08', titulo: 'Termo de abertura, cronograma e orçamento inicial', evidencia: /TAP|Orçamento Inicial/ },
  { mes: '09', titulo: 'Construção do modelo financeiro', evidencia: /^Modelo Financeiro$/ },
  { mes: '10', titulo: 'Revisão de riscos, orçamento e modelo financeiro', evidencia: /Revisão da Análise de Risco|Revisão do Orçamento/ },
  { mes: '11', titulo: 'Consolidação e monitoramento', evidencia: /^Ata \d|Últimos Ajustes/ },
  { mes: '12', titulo: 'Estratégia de sustentabilidade atualizada', fonte: 'planilha do Plano A' },
].map((f) => ({ ...f, nome: NOME[f.mes], atividades: f.evidencia ? doCalendario(f.evidencia, f.mes) : [] }))

export const MESES_LINHA = FASES.map((f) => f.mes)

export const ATAS = doCalendario(/^Ata \d/)

// Meses em que cada instrumento foi criado ou revisado, na ordem do calendário.
const mesesDe = (re) => [...new Set(doCalendario(re).map(mesDe))]
const trilha = (meses) => meses.map((m) => NOME[m]).join(' → ')

export const INSTRUMENTOS = [
  { id: 'tap', icone: 'documento', titulo: 'Termo de abertura do projeto', linha: trilha(mesesDe(/TAP/)) },
  { id: 'cronograma', icone: 'calendario', titulo: 'Cronograma', linha: trilha(mesesDe(/Cronograma/)) },
  { id: 'atas', icone: 'ata', titulo: `${ATAS.length} atas de monitoramento`, linha: quandoDe(ATAS, true), atas: true },
  // Matriz de riscos (página 10); o calendário registra a revisão de outubro.
  { id: 'riscos', icone: 'risco', titulo: 'Análise de riscos', linha: `${RISCOS_POR_NIVEL.length} riscos · revisão em ${trilha(mesesDe(/Análise de Risco/))}`, destaque: true },
  // + dezembro: o fluxo de caixa do Plano A.
  { id: 'orcamento', icone: 'fluxo', titulo: 'Orçamento e fluxo de caixa', linha: trilha([...mesesDe(/Orçamento|Modelo Financeiro/), '12']) },
]
