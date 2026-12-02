// HISTÓRICO v2.2 — cenários B2B/B2C SEM tutoria própria. NÃO é o modelo
// vigente: desde a v2.3 (01/12/2026) os tutores recebem bolsa paga pelo
// Cognita com o dinheiro das cotas (src/data/finance.js). Fica só para a
// arguição (modo defesa, painel "Cenários anteriores"), sempre identificado
// como referência histórica / possibilidade futura sem tutoria própria.
//
// FONTE: src/scenes/finance/finance-v22-legado.json, gerado da planilha
// "Fluxo de caixa — Cognita Hub (1).xlsx" (aba Fluxo 12 meses, operação web,
// mobile desligado). Na planilha v2.3 essa aba tem células calculadas
// gravadas como zero (fórmula LET sem resultado em cache): não usar como
// fonte; ver docs/FINANCEIRO.md §Divergências.
import FIN from '../scenes/finance/finance-v22-legado.json' with { type: 'json' }

export { FIN }
export const VERSAO_LEGADO = '2.2'
export const ROTULO_LEGADO = 'Histórico v2.2 · cenário B2B/B2C sem tutoria própria · não é o modelo vigente'

// Capacidade dos planos B2B (Declaração de Escopo, §6.2): Starter até 20
// crianças, Growth até 50.
export const CAPACIDADE_PLANOS = { starter: 20, growth: 50 }

const A = FIN.assumptions

// Receita líquida por criança, por mês, no Starter lotado (R$ 17,94).
export function receitaLiquidaPorCriancaStarter() {
  const preco = A.schoolStarterMonthlyPrice
  const liquido = preco * (1 - A.gatewayPercent / 100 - A.taxPercentScenario / 100) - A.gatewayFixedPerCharge
  return round2(liquido / CAPACIDADE_PLANOS.starter)
}

// Referência v2.2 (piso do magistério por hora, sem encargos). Na v2.3 a
// hora do tutor é R$ 69,23 (bolsa de R$ 2.400 ÷ 8 h semanais).
export const CUSTO_HORA_TUTOR = FIN.costs.tutorHourlyReferenceExcludingCharges

export function margemPorCobranca(precoMensal, impostoPercent = A.taxPercentScenario) {
  return precoMensal * (1 - A.gatewayPercent / 100 - impostoPercent / 100) - A.gatewayFixedPerCharge
}
export function equilibrio(precoMensal, impostoPercent = A.taxPercentScenario) {
  return Math.ceil(FIN.costs.monthlyTotal / margemPorCobranca(precoMensal, impostoPercent))
}
export const equilibrioFamilias = () => equilibrio(A.familyMonthlyPrice)
export const equilibrioEscolas = () => equilibrio(A.schoolStarterMonthlyPrice)

// Série mensal (sem suavizar, sem trocar de campo).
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

// Os dois cenários tributários como o JSON os registra (separados). O de
// 15,5% é sensibilidade ILUSTRATIVA.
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

function round2(n) { return Math.round(n * 100) / 100 }
