// Dados financeiros da keynote. FONTE ÚNICA: src/scenes/finance/finance.json
// (gerado da planilha "Fluxo de caixa — Cognita Hub (1).xlsx"; ver
// docs/FINANCEIRO.md). Este módulo NÃO altera números: só lê, deriva o que
// o FINANCEIRO.md manda derivar e formata. Puro (sem DOM) — usado pela cena
// finance, pelos testes e, depois, pelo modo defesa.
import FIN from '../scenes/finance/finance.json' with { type: 'json' }

export { FIN }

// Capacidade dos planos B2B. NÃO está no finance.json; vem do FINANCEIRO.md
// ("Starter R$ 399/mês (até 20 crianças), Growth R$ 699/mês (até 50)"),
// que cita a Declaração de Escopo v2.2. Pendência: incluir no JSON na
// próxima regeneração da planilha.
export const CAPACIDADE_PLANOS = { starter: 20, growth: 50 }

const A = FIN.assumptions

// Receita líquida por criança, por mês, no Starter lotado: preço menos
// gateway (percentual + fixo por cobrança) e imposto, dividido pela
// capacidade. FINANCEIRO.md: R$ 17,94.
export function receitaLiquidaPorCriancaStarter() {
  const preco = A.schoolStarterMonthlyPrice
  const liquido = preco * (1 - A.gatewayPercent / 100 - A.taxPercentScenario / 100) - A.gatewayFixedPerCharge
  return round2(liquido / CAPACIDADE_PLANOS.starter)
}

export const CUSTO_HORA_TUTOR = FIN.costs.tutorHourlyReferenceExcludingCharges

// Ponto de equilíbrio recalculado (o JSON traz o resultado; o teste confere
// que a fórmula do FINANCEIRO.md reproduz o mesmo número).
export function equilibrioFamilias() {
  const porFamilia = A.familyMonthlyPrice * (1 - A.gatewayPercent / 100 - A.taxPercentScenario / 100) - A.gatewayFixedPerCharge
  return Math.ceil(FIN.costs.monthlyTotal / porFamilia)
}
export function equilibrioEscolas() {
  const porEscola = A.schoolStarterMonthlyPrice * (1 - A.gatewayPercent / 100 - A.taxPercentScenario / 100) - A.gatewayFixedPerCharge
  return Math.ceil(FIN.costs.monthlyTotal / porEscola)
}

// Série mensal (sem suavizar, sem trocar de campo — FINANCEIRO.md §Implementação).
export const MESES = FIN.months.map((m) => ({
  mes: m.month,
  rotulo: `M${m.month}`,
  escolas: m.schools,
  familias: m.families,
  resultado: m.monthlyResult,
  saldo: m.accumulatedBalance,
  reserva: m.reserve,
}))

export const MARCOS = {
  menorSaldo: MESES.reduce((min, m) => (m.saldo < min.saldo ? m : min), MESES[0]),
  primeiroResultadoPositivo: MESES.find((m) => m.resultado > 0),
  primeiroSaldoPositivo: MESES.find((m) => m.saldo > 0),
  final: MESES[MESES.length - 1],
  reservaAnual: FIN.annual.reserve,
}

// ── Formatação (pt-BR) ─────────────────────────────────────────────────
function round2(n) { return Math.round(n * 100) / 100 }

const brl = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const int = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })

// "R$ 1.384,88" com espaço comum (não NBSP) para medir/compar texto fácil.
export function reais(n, { sinal = false } = {}) {
  const s = brl.format(Math.abs(n))
  const prefixo = n < 0 ? '−R$ ' : sinal && n > 0 ? '+R$ ' : 'R$ '
  return prefixo + s
}
// "R$ 39,90" mas "R$ 399" quando inteiro (preços de tabela).
export function preco(n) {
  return Number.isInteger(n) ? `R$ ${int.format(n)}` : reais(n)
}
export function porcento(n) {
  return `${String(n).replace('.', ',')}%`
}
// Versão curta para o eixo: "R$ 5 mil".
export function milhares(n) {
  if (n === 0) return 'R$ 0'
  return `${n < 0 ? '−' : ''}R$ ${int.format(Math.abs(n) / 1000)} mil`
}
// Versão compacta para a linha de resultados mensais: "+1.321", "−671".
export function compacto(n) {
  const s = int.format(Math.round(Math.abs(n)))
  return `${n < 0 ? '−' : '+'}${s}`
}

// ── Modo defesa ─────────────────────────────────────────────────────────
// Margem de uma cobrança mensal depois do gateway e do imposto. Com o
// imposto do cenário (6%) reproduz equilibrioFamilias/equilibrioEscolas; com
// 15,5% reproduz os pontos de equilíbrio da sensibilidade do JSON (testado).
export function margemPorCobranca(precoMensal, impostoPercent = A.taxPercentScenario) {
  return precoMensal * (1 - A.gatewayPercent / 100 - impostoPercent / 100) - A.gatewayFixedPerCharge
}
export function equilibrio(precoMensal, impostoPercent = A.taxPercentScenario) {
  return Math.ceil(FIN.costs.monthlyTotal / margemPorCobranca(precoMensal, impostoPercent))
}

// Os dois cenários tributários como o JSON os registra (separados). O de
// 15,5% é sensibilidade ILUSTRATIVA: o JSON só traz o resumo, então não se
// fabrica uma série mensal para ele.
const S = FIN.sensitivityIllustrative
export const CENARIOS = [
  {
    imposto: A.taxPercentScenario,
    saldoFinal: FIN.annual.accumulatedBalanceAfterReserve,
    reserva: FIN.annual.reserve,
    mesSaldoPositivo: FIN.breakEven.cumulativePositiveMonth,
    familias: FIN.breakEven.familiesOnly,
    escolas: FIN.breakEven.schoolsOnly,
  },
  {
    imposto: S.flatTaxPercent,
    saldoFinal: S.accumulatedBalanceAfterReserve,
    reserva: S.reserve,
    mesSaldoPositivo: S.cumulativePositiveMonth,
    familias: S.familiesOnlyBreakEven,
    escolas: S.schoolsOnlyBreakEven,
  },
]

// Célula de tabela em R$ sem o prefixo (o cabeçalho diz a unidade): "−670,89".
export function valor(n) {
  return `${n < 0 ? '−' : ''}${brl.format(Math.abs(n))}`
}
