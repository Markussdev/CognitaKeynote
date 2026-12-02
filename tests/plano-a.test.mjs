// Plano A da página 11 (cotas mensais Angelim/Floresta): fluxo-plano-a.json
// conferido contra a própria aritmética da planilha
// Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx e contra o que vai ao palco e à
// defesa. O modelo v2.3 (páginas 9 e 12) fica em finance.test.mjs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  PA, PREMISSAS_A as P, MESES_A, TOTAIS_A, CAIXA_FINAL_A, HORAS_SEMANAIS_A, COTAS_A, UNIVERSIDADES, AVISO_A,
} from '../src/data/plano-a.js'
import { preco } from '../src/data/finance.js'
import { PAINEIS } from '../src/defense/catalogo.js'
import { RESPOSTAS_V23 } from '../src/data/riscos.js'

const doc = readFileSync(new URL('../docs/FINANCEIRO.md', import.meta.url), 'utf8')

test('JSON gerado da planilha do Plano A, projeção não contratada, sem impostos nem encargos', () => {
  assert.equal(PA.fonte.planilha, 'Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx')
  assert.equal(PA.fonte.geradoPor, 'scripts/extrair-financeiro.mjs')
  assert.equal(PA.status, 'projecao_condicional_nao_contratada')
  assert.equal(PA.patrocinioContratado, false)
  assert.equal(PA.semImpostosEncargosNemInadimplencia, true)
  assert.match(AVISO_A, /impostos/)
})

test('premissas informadas: bolsa R$ 400, 12 h semanais (6 crianças × 2 h), site R$ 385', () => {
  assert.equal(P.bolsaMensal, 400)
  assert.equal(preco(P.bolsaMensal), 'R$ 400')
  assert.equal(P.criancasPorTutor, 6)
  assert.equal(HORAS_SEMANAIS_A, 12)
  assert.equal(P.siteMensal, 385)
  assert.deepEqual(COTAS_A.map((c) => [c.id, c.precoMes, c.tutores]), [['angelim', 1000, 1], ['floresta', 4000, 4]])
})

test('ciclo: 5 entram por mês, saem depois de 6 meses; tutores = ⌈ativas ÷ 6⌉', () => {
  let ativas = 0
  MESES_A.forEach((m, i) => {
    assert.equal(m.ingressos, P.ingressosPorMes)
    assert.equal(m.saidas, m.mes > P.cicloMeses ? MESES_A[m.mes - P.cicloMeses - 1].ingressos : 0)
    ativas += m.ingressos - m.saidas
    assert.equal(m.criancasAtivas, ativas, m.rotulo)
    assert.equal(m.tutores, Math.ceil(ativas / P.criancasPorTutor))
    assert.equal(m.rotulo, `M${i + 1}`)
  })
  assert.equal(TOTAIS_A.criancasNoAno, 60)
  assert.equal(TOTAIS_A.criancasAtivasMax, 30)
  assert.equal(TOTAIS_A.tutoresMax, 5)
})

test('mês a mês: entra − sai = sobra; reserva acumulada R$ 215 (M1) → R$ 45.380 (M12)', () => {
  let caixa = P.saldoInicial
  for (const m of MESES_A) {
    assert.equal(m.angelim, Math.max(0, m.cotasEquivalentes - m.floresta * P.tutoresPorFloresta))
    assert.equal(m.entrada, m.angelim * P.cotaAngelim + m.floresta * P.cotaFloresta)
    assert.equal(m.bolsas, m.tutores * P.bolsaMensal)
    assert.equal(m.site, P.siteMensal)
    assert.equal(m.saida, m.bolsas + m.site)
    assert.equal(m.saldo, m.entrada - m.saida)
    caixa += m.saldo
    assert.equal(m.caixaAcumulado, caixa, m.rotulo)
  }
  assert.equal(preco(MESES_A[0].caixaAcumulado), 'R$ 215')
  assert.equal(preco(CAIXA_FINAL_A), 'R$ 45.380')
})

test('totais do ano: R$ 70.000 entram, R$ 24.620 saem, R$ 45.380 no caixa', () => {
  const soma = (k) => MESES_A.reduce((s, m) => s + m[k], 0)
  for (const k of ['entrada', 'bolsas', 'site', 'saida', 'saldo']) assert.equal(soma(k), TOTAIS_A[k], k)
  assert.equal(TOTAIS_A.entrada, 70000)
  assert.equal(TOTAIS_A.saida, 24620)
  assert.equal(CAIXA_FINAL_A, TOTAIS_A.saldo + P.saldoInicial)
  assert.equal(CAIXA_FINAL_A, 45380)
  assert.equal(TOTAIS_A.cotasEquivalentesMes, soma('cotasEquivalentes'))
})

test('universidades: estágio remunerado com repasse, ainda proposta (slides 10–12 e defesa)', () => {
  assert.equal(UNIVERSIDADES.status, 'proposta · com repasse financeiro')
  assert.match(RESPOSTAS_V23.R01.status, /com repasse financeiro/)
  assert.match(RESPOSTAS_V23.R01.detalhe, /estágio remunerado/)
  assert.ok(RESPOSTAS_V23.R01.detalhe.includes(preco(P.bolsaMensal)))
  assert.ok(!/sem repasse/.test(JSON.stringify(RESPOSTAS_V23)))
  assert.match(RESPOSTAS_V23.R08.detalhe, /Angelim e Floresta/)
})

test('defesa 1.1: orientação da central bate com a planilha do Plano A', () => {
  const tela = PAINEIS.find((p) => p.id === 'financeiro').telas.find((t) => t.id === 'fin.fluxo')
  const txt = tela.orientacao.join(' ')
  for (const v of [MESES_A[0].caixaAcumulado, CAIXA_FINAL_A, TOTAIS_A.entrada, TOTAIS_A.saida, P.bolsaMensal, P.siteMensal]) {
    assert.ok(txt.includes(preco(v)), preco(v))
  }
  assert.ok(txt.includes(`${HORAS_SEMANAIS_A} h`))
  assert.match(tela.fonte, /Cognita_Hub_Fluxo_de_Caixa_Plano_A\.xlsx/)
})

test('FINANCEIRO.md registra o Plano A da página 11 e a divergência com a v2.3', () => {
  for (const s of ['Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx', 'R$ 45.380', 'R$ 215', 'Cota Angelim', 'Cota Floresta', 'estágio remunerado', 'com repasse financeiro']) {
    assert.ok(doc.includes(s), s)
  }
})
