import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import {
  FIN, MESES, MARCOS, CAPACIDADE_PLANOS, CUSTO_HORA_TUTOR,
  receitaLiquidaPorCriancaStarter, equilibrioFamilias, equilibrioEscolas,
  reais, preco, porcento, milhares, compacto,
} from '../src/data/finance.js'
import { PLOT, yDe, slotX } from '../src/scenes/finance/partes.js'

const perto = (a, b, tol = 0.05) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`)
const doc = readFileSync(new URL('../docs/FINANCEIRO.md', import.meta.url), 'utf8')

test('o JSON se declara projeção condicional, com patrocínio não confirmado e tutoria fora do caixa', () => {
  assert.equal(FIN.status, 'conditional_projection_not_actual')
  assert.equal(FIN.assumptions.sponsorshipConfirmed, false)
  assert.equal(FIN.assumptions.tutorCostOutsideCashFlow, true)
  assert.equal(FIN.assumptions.webOnly, true)
})

test('aprendizado: R$ 17,94 líquidos por criança (Starter lotado) × R$ 25,65 por hora de tutor', () => {
  assert.equal(receitaLiquidaPorCriancaStarter(), 17.94)
  assert.equal(CUSTO_HORA_TUTOR, 25.65)
  assert.ok(doc.includes('R$ 17,94') && doc.includes('R$ 25,65/h'))
  // Capacidade fora do JSON: tem de bater com o FINANCEIRO.md.
  assert.ok(doc.includes(`até ${CAPACIDADE_PLANOS.starter} crianças`) && doc.includes(`até ${CAPACIDADE_PLANOS.growth}`))
})

test('ponto de equilíbrio recalculado = JSON = FINANCEIRO.md (39 famílias ou 4 escolas)', () => {
  assert.equal(equilibrioFamilias(), FIN.breakEven.familiesOnly)
  assert.equal(equilibrioEscolas(), FIN.breakEven.schoolsOnly)
  assert.equal(FIN.breakEven.familiesOnly, 39)
  assert.equal(FIN.breakEven.schoolsOnly, 4)
})

test('custos fixos: web + e-mail (4 serviços) + provisão = R$ 1.384,88', () => {
  const c = FIN.costs
  perto(c.supabase + c.vercel + c.resend + c.domainMonthlyEquivalent, c.webAndEmail, 0.01)
  perto(c.webAndEmail + c.operatingProvisionEstimate, c.monthlyTotal, 0.01)
  assert.equal(c.monthlyTotal, 1384.88)
})

test('série mensal coerente: receita, gateway, imposto, reserva, resultado e saldo', () => {
  const A = FIN.assumptions
  let acumulado = 0
  for (const m of FIN.months) {
    perto(m.gateway, m.grossRevenue * A.gatewayPercent / 100 + A.gatewayFixedPerCharge * (m.schools + m.families), 0.02)
    perto(m.tax, m.grossRevenue * A.taxPercentScenario / 100, 0.01)
    const operacional = m.grossRevenue - m.gateway - m.tax - m.fixedCosts
    perto(m.reserve, operacional > 0 ? operacional * A.reservePercentOfPositiveOperatingResult / 100 : 0, 0.02)
    perto(m.monthlyResult, operacional - m.reserve, 0.02)
    acumulado += m.monthlyResult
    perto(m.accumulatedBalance, acumulado) // centavos de arredondamento da planilha
  }
  assert.equal(FIN.months.reduce((s, m) => s + m.grossRevenue, 0), FIN.annual.grossRevenue)
  perto(FIN.months.reduce((s, m) => s + m.reserve, 0), FIN.annual.reserve, 0.01)
})

test('marcos do gráfico vêm da série e batem com o JSON e o FINANCEIRO.md', () => {
  assert.equal(MARCOS.menorSaldo.rotulo, 'M2')
  assert.equal(-MARCOS.menorSaldo.saldo, FIN.breakEven.minimumFundingForModeledDeficit)
  assert.equal(MARCOS.primeiroResultadoPositivo.mes, FIN.breakEven.monthlyPositiveMonth)
  assert.equal(MARCOS.primeiroSaldoPositivo.mes, FIN.breakEven.cumulativePositiveMonth)
  assert.equal(MARCOS.primeiroSaldoPositivo.saldo, 50.17)
  assert.equal(MARCOS.final.saldo, FIN.annual.accumulatedBalanceAfterReserve)
  assert.equal(MARCOS.reservaAnual, 2714.42)
  // As barras usam o saldo acumulado, nunca o resultado mensal.
  assert.deepEqual(MESES.map((m) => m.saldo), FIN.months.map((m) => m.accumulatedBalance))
})

test('geometria do gráfico: zero dentro do plot, negativos abaixo, todos os meses cabem', () => {
  const y0 = yDe(0)
  assert.ok(y0 > PLOT.top && y0 < PLOT.bottom)
  for (const m of MESES) {
    assert.ok(m.saldo >= PLOT.min && m.saldo <= PLOT.max, m.rotulo)
    if (m.saldo < 0) assert.ok(yDe(m.saldo) > y0, `${m.rotulo} abaixo do zero`)
    if (m.saldo > 0) assert.ok(yDe(m.saldo) < y0, `${m.rotulo} acima do zero`)
  }
  assert.ok(slotX(0) > PLOT.left && slotX(MESES.length - 1) < PLOT.right)
})

test('formatação pt-BR', () => {
  assert.equal(reais(-986.55), '−R$ 986,55')
  assert.equal(reais(23443.19), 'R$ 23.443,19')
  assert.equal(reais(50.17, { sinal: true }), '+R$ 50,17')
  assert.equal(preco(39.9), 'R$ 39,90')
  assert.equal(preco(399), 'R$ 399')
  assert.equal(porcento(3.99), '3,99%')
  assert.equal(milhares(25000), 'R$ 25 mil')
  assert.equal(compacto(-670.89), '−671')
  assert.equal(compacto(1320.81), '+1.321')
})

test('texto da cena: sem Santander, patrocínio como proposta, preços em validação, tutoria fora do caixa', () => {
  const dir = new URL('../src/scenes/finance/', import.meta.url)
  const fonte = readdirSync(dir).filter((n) => n.endsWith('.js')).map((n) => readFileSync(new URL(n, dir), 'utf8')).join('\n')
  assert.ok(!/santander/i.test(fonte), 'Santander não aparece')
  for (const t of ['não contratado', 'proposta', 'em validação', 'tutoria fora do caixa', 'Projeção', 'metas, não clientes', 'estimativa']) {
    assert.ok(fonte.includes(t), t)
  }
  assert.ok(!/receita (realizada|alcançada|obtida)/i.test(fonte))
})
