// Dados do modo defesa conferidos contra as fontes (JSON, documentos e a
// própria aritmética das premissas).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { FIN, CENARIOS, margemPorCobranca, equilibrio, equilibrioFamilias, equilibrioEscolas } from '../src/data/finance-legado.js'
import { valor } from '../src/data/finance.js'
import { CAL, TRILHAS, trilhaDe, linhasDaTrilha, quandoDe } from '../src/data/cronograma.js'
import { RISCOS, RISCOS_POR_NIVEL, DEPENDENCIAS, IMPACTO_MAXIMO, DEMAIS, ESCALA } from '../src/data/riscos.js'
import { MATRIZ, COLUNAS, LEGENDA, PESQUISADAS, FONTES } from '../src/data/concorrentes.js'

const perto = (a, b, tol = 0.05) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`)
const fin = readFileSync(new URL('../docs/FINANCEIRO.md', import.meta.url), 'utf8')
const conc = readFileSync(new URL('../docs/CONCORRENTES.md', import.meta.url), 'utf8')
const A = FIN.assumptions

// ── Financeiro · histórico v2.2 (tela fin.legado) ──────────────────────
test('tabela do fluxo: colunas mensais somam o total anual do JSON', () => {
  const soma = (k) => FIN.months.reduce((s, m) => s + m[k], 0)
  perto(soma('grossRevenue'), FIN.annual.grossRevenue)
  perto(soma('gateway'), FIN.annual.gateway)
  perto(soma('tax'), FIN.annual.tax)
  perto(soma('fixedCosts'), FIN.annual.fixedCosts)
  perto(soma('reserve'), FIN.annual.reserve)
  perto(soma('monthlyResult'), FIN.annual.accumulatedBalanceAfterReserve)
  assert.equal(FIN.months.at(-1).accumulatedBalance, FIN.annual.accumulatedBalanceAfterReserve)
})

test('cada linha do fluxo fecha: receita − gateway − imposto − fixos − reserva = resultado', () => {
  for (const m of FIN.months) {
    perto(m.schoolRevenue + m.familyRevenue, m.grossRevenue, 0.01)
    perto(m.grossRevenue - m.gateway - m.tax - m.fixedCosts - m.reserve, m.monthlyResult, 0.02)
    // gateway = % da receita + fixo por cobrança (escolas + famílias).
    perto(m.grossRevenue * A.gatewayPercent / 100 + A.gatewayFixedPerCharge * (m.schools + m.families), m.gateway, 0.01)
    perto(m.grossRevenue * A.taxPercentScenario / 100, m.tax, 0.01)
  }
})

test('custos: itens somam web + e-mail e o total mensal', () => {
  const C = FIN.costs
  perto(C.supabase + C.vercel + C.resend + C.domainMonthlyEquivalent, C.webAndEmail, 0.01)
  perto(C.webAndEmail + C.operatingProvisionEstimate, C.monthlyTotal, 0.01)
})

test('margem e equilíbrio: 6% reproduz o cenário; 15,5% reproduz a sensibilidade do JSON', () => {
  assert.equal(equilibrio(A.familyMonthlyPrice), equilibrioFamilias())
  assert.equal(equilibrio(A.schoolStarterMonthlyPrice), equilibrioEscolas())
  const S = FIN.sensitivityIllustrative
  assert.equal(equilibrio(A.familyMonthlyPrice, S.flatTaxPercent), S.familiesOnlyBreakEven)
  assert.equal(equilibrio(A.schoolStarterMonthlyPrice, S.flatTaxPercent), S.schoolsOnlyBreakEven)
  perto(margemPorCobranca(A.familyMonthlyPrice), 35.52, 0.005)
  perto(margemPorCobranca(A.schoolStarterMonthlyPrice), 358.75, 0.005)
})

test('sensibilidade 15,5%: recalcular o fluxo com as mesmas premissas chega ao resumo do JSON', () => {
  // Mesma regra da planilha: reserva = 10% do resultado operacional positivo.
  let saldo = 0
  let reserva = 0
  let mesPositivo = null
  for (const m of FIN.months) {
    const op = m.grossRevenue - m.gateway - m.grossRevenue * 0.155 - m.fixedCosts
    const r = op > 0 ? op * A.reservePercentOfPositiveOperatingResult / 100 : 0
    reserva += r
    saldo += op - r
    if (mesPositivo === null && saldo > 0) mesPositivo = m.month
  }
  const S = FIN.sensitivityIllustrative
  perto(saldo, S.accumulatedBalanceAfterReserve, 0.1)
  perto(reserva, S.reserve, 0.1)
  assert.equal(mesPositivo, S.cumulativePositiveMonth)
})

test('cenários da tela = JSON = FINANCEIRO.md', () => {
  const [a, b] = CENARIOS
  assert.deepEqual([a.imposto, b.imposto], [6, 15.5])
  assert.deepEqual([a.mesSaldoPositivo, b.mesSaldoPositivo, a.familias, a.escolas, b.familias, b.escolas], [4, 5, 39, 4, 44, 5])
  for (const s of ['R$ 19.330,50', 'R$ 2.278,51', '44 famílias ou 5 escolas', 'R$ 23.443,19']) assert.ok(fin.includes(s), s)
  assert.equal(valor(-986.55), '−986,55')
  assert.equal(valor(23443.19), '23.443,19')
})

// ── Riscos ──────────────────────────────────────────────────────────────
test('matriz: nível = impacto × probabilidade nos dez riscos, códigos R01–R10', () => {
  assert.deepEqual(RISCOS.map((r) => r.id), ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10'])
  for (const r of RISCOS) {
    assert.equal(r.impacto * r.probabilidade, r.nivel, r.id)
    assert.ok(r.nivel >= 1 && r.nivel <= 100)
    for (const k of ['descricao', 'acaoImediata', 'reducao', 'responsavel', 'indicador', 'rotulo']) assert.ok(r[k], `${r.id}.${k}`)
    assert.ok(r.medidas.length >= 1)
  }
  assert.deepEqual(ESCALA.map((e) => e.valor), [1, 2, 5, 8, 10])
})

test('matriz bate com o FINANCEIRO.md e com os riscos registrados no JSON v2.2', () => {
  const nivel = Object.fromEntries(RISCOS.map((r) => [r.id, r.nivel]))
  assert.deepEqual(nivel, { R01: 64, R02: 40, R03: 40, R04: 50, R05: 40, R06: 50, R07: 50, R08: 63, R09: 27, R10: 24 })
  for (const r of FIN.risks) assert.equal(nivel[r.id], r.score, r.id)
  assert.ok(fin.includes('R01 (dependência de professores voluntários/parceiros) 64') && fin.includes('R08 (dependência de parceiro/financiador) 63'))
  assert.ok(fin.includes('R09 (adequação de atividades) 27') && fin.includes('R10 (recursos para expansão/imprevistos) 24'))
})

test('agrupamentos das telas de risco cobrem os dez, sem repetir', () => {
  assert.deepEqual(DEPENDENCIAS.map((r) => r.id), ['R01', 'R08'])
  assert.deepEqual(IMPACTO_MAXIMO.map((r) => r.id), ['R04', 'R06', 'R07'])
  assert.deepEqual(DEMAIS.map((r) => r.id), ['R02', 'R03', 'R05', 'R09', 'R10'])
  assert.deepEqual(RISCOS_POR_NIVEL.slice(0, 2).map((r) => r.id), ['R01', 'R08'])
  const todos = [...DEPENDENCIAS, ...IMPACTO_MAXIMO, ...DEMAIS].map((r) => r.id).sort()
  assert.deepEqual(todos, RISCOS.map((r) => r.id))
  for (const r of DEPENDENCIAS) assert.ok(r.seAcontecer && r.acompanhar)
})

test('a matriz não carrega nomes de pessoas (só papéis)', () => {
  const texto = JSON.stringify(RISCOS)
  assert.ok(!/Ana Lucia|João Victor|Jardim|Nogueira/.test(texto))
})

// ── Concorrentes ────────────────────────────────────────────────────────
test('matriz de evidências = tabela §3 do CONCORRENTES.md, célula a célula (código)', () => {
  const sec = conc.split('## 3.')[1].split('## 4.')[0]
  const linhas = sec.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Dimensão') && !l.startsWith('|---'))
  assert.equal(linhas.length, MATRIZ.length)
  linhas.forEach((l, i) => {
    const cels = l.split('|').slice(2, -1).map((c) => c.trim())
    assert.equal(cels.length, COLUNAS.length)
    cels.forEach((c, j) => {
      const codigo = c.match(/^(NC|D|P|V)\b/)?.[1]
      assert.equal(MATRIZ[i].cel[j].c, codigo, `linha ${i + 1}, coluna ${COLUNAS[j]}: "${c}"`)
    })
  })
})

test('concorrentes: legenda completa, cinco alternativas do §2, dezesseis fontes do §7', () => {
  assert.deepEqual(LEGENDA.map((l) => l.c), ['D', 'P', 'V', 'NC'])
  assert.deepEqual(PESQUISADAS.map((p) => p.nome), ['Jade ND', 'Matific', 'Otsimo', 'Khan Academy Kids', 'Tutoria particular'])
  const fontesDoc = (conc.split('## 7.')[1].split('## 8.')[0].match(/^- /gm) || []).length
  assert.equal(FONTES.flatMap((g) => g.itens).length, fontesDoc)
  // Nenhum texto de alegação de exclusividade ou superioridade.
  const texto = JSON.stringify({ MATRIZ, PESQUISADAS, FONTES }).toLowerCase()
  for (const p of ['único', 'exclusiv', 'melhor', 'superior ']) assert.ok(!texto.includes(p), p)
})

// ── Cronograma (tela fin.cronograma) ───────────────────────────────────
test('cronograma: datas do calendário da equipe, em 2026, em ordem, sem atividade inventada', () => {
  assert.equal(CAL.ano, 2026)
  assert.equal(CAL.fonte.calendario, 'Calendário - CFORCE.xlsx')
  for (const a of CAL.atividades) {
    assert.match(a.inicio, /^2026-\d\d-\d\d$/)
    assert.ok(a.inicio <= a.fim, a.atividade)
  }
  const ordenadas = [...CAL.atividades].sort((x, y) => x.inicio.localeCompare(y.inicio))
  assert.deepEqual(CAL.atividades.map((a) => a.inicio), ordenadas.map((a) => a.inicio))
  const achar = (t) => CAL.atividades.find((a) => a.atividade === t)
  assert.deepEqual([achar('Reunião com a Ruaké').inicio, achar('Banca Estadual Profissional').inicio, achar('Mentoria Nacional').inicio], ['2026-09-16', '2026-09-23', '2026-11-05'])
  assert.deepEqual([achar('Banca Nacional').inicio, achar('Banca Nacional').fim], ['2026-12-01', '2026-12-04'])
  assert.deepEqual([achar('Modelo Financeiro').inicio, achar('Modelo Financeiro').fim], ['2026-09-01', '2026-09-09'])
  // Só grafia corrigida, e registrada.
  assert.equal(CAL.fonte.correcoesDeGrafia['Reunião com a Ruak'], 'Reunião com a Ruaké')
})

test('cronograma: toda atividade cai numa trilha; atas viram uma linha; datas compactas', () => {
  for (const a of CAL.atividades) assert.ok(TRILHAS.some((t) => t.id === trilhaDe(a.atividade)))
  assert.equal(trilhaDe('Ata 3 - Monitoramento'), 'gestao')
  assert.equal(trilhaDe('Banca Nacional'), 'desafio')
  assert.equal(trilhaDe('Férias'), 'escola')
  assert.equal(trilhaDe('Interface infantil'), 'produto')
  const gestao = linhasDaTrilha('gestao')
  const atas = gestao.find((l) => l.atividade.startsWith('Atas de monitoramento'))
  assert.equal(atas.atividade, 'Atas de monitoramento 1 a 7')
  assert.equal(atas.quando, '29/08 a 21/11')
  assert.equal(gestao.find((l) => l.atividade === 'Revisão do TAP').quando, '06 e 08/10')
  assert.equal(quandoDe([{ inicio: '2026-09-22', fim: '2026-09-22' }, { inicio: '2026-11-25', fim: '2026-11-26' }]), '22/09 e 25–26/11')
  const total = TRILHAS.reduce((n, t) => n + linhasDaTrilha(t.id).length, 0)
  assert.ok(total < CAL.atividades.length, 'agrupamento só junta, não cria linhas')
})
