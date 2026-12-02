// Modelo financeiro VIGENTE (v2.3): finance.json conferido contra a própria
// aritmética da planilha, contra a Declaração de Escopo (docs) e contra o que
// vai ao palco. O histórico v2.2 fica em finance-legado.test.mjs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import {
  FIN, META, COTAS, COMPOSICAO, TAXA, BOLSAS, UNIDADE, CUSTO_POR_CRIANCA_MES, PARTE_TUTOR, FLUXO_A, RESERVA_FINAL,
  PLANO_B, PREMISSAS as P, bolsasDaMeta, familiasParaEstrutura, cotaPorId, reais, preco, pct, mil,
} from '../src/data/finance.js'
import { FIN as V22 } from '../src/data/finance-legado.js'

const perto = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`)
const doc = readFileSync(new URL('../docs/FINANCEIRO.md', import.meta.url), 'utf8')

test('v2.3: JSON gerado da planilha v2.3, projeção não contratada, sem impostos nem taxas', () => {
  assert.equal(FIN.versao, '2.3')
  assert.equal(FIN.status, 'projecao_condicional_nao_contratada')
  assert.equal(FIN.fonte.planilha, 'Fluxo_de_caixa_Cognita_Hub_v2.3.xlsx')
  assert.equal(FIN.fonte.geradoPor, 'scripts/extrair-financeiro.mjs')
  assert.equal(FIN.semImpostosNemTaxasDePagamento, true)
  assert.equal(FIN.patrocinioContratado, false)
  assert.equal(FIN.parceriaUniversitariaFormalizada, false)
  // v2.2 separado, nunca como modelo vigente.
  assert.notEqual(V22.status, FIN.status)
  assert.equal(V22.assumptions.tutorCostOutsideCashFlow, true)
})

test('reconciliação da captação anual: cotas × quantidades = R$ 452.727,73 = composição da barra', () => {
  const soma = META.linhas.reduce((s, l) => s + l.quantidade * cotaPorId(l.cota).preco, 0)
  perto(soma, META.valor)
  perto(META.valor, 452727.726)
  assert.equal(reais(META.valor), 'R$ 452.727,73')
  perto(COMPOSICAO.reduce((s, c) => s + c.valor, 0), META.valor)
  // Entradas do fluxo do ano = total a captar.
  perto(FIN.fluxoA.totais.entrada, META.valor)
  perto(META.custoDireto + META.taxa, META.valor)
  assert.ok(doc.includes('R$ 452.727,73'))
})

test('quantidade de crianças e tutores: 12 Turmas + 2 Crianças + 1 Mantenedora = 50 crianças, 13 tutores', () => {
  const q = Object.fromEntries(META.linhas.map((l) => [l.cota, l.quantidade]))
  assert.deepEqual(q, { turma: 12, crianca: 2, mantenedora: 1 })
  assert.equal(META.criancas, 50)
  assert.equal(q.turma * P.criancasPorTutor + q.crianca, META.criancas)
  assert.equal(META.tutores, 13)
  assert.equal(META.tutores, Math.ceil(META.criancas / P.criancasPorTutor))
  assert.deepEqual(COTAS.map((c) => c.preco), [8640, 34560, 20727.726])
})

test('meia bolsa: 12 integrais + 1 meia (R$ 1.200, 4 h, 2 crianças); folha = bolsas do fluxo', () => {
  assert.equal(BOLSAS.integrais, 12)
  assert.equal(BOLSAS.parciais, 1)
  assert.equal(BOLSAS.tutores, 13)
  assert.equal(BOLSAS.criancasNaParcial, 2)
  assert.equal(BOLSAS.valorParcial, 1200)
  assert.equal(BOLSAS.horasParcial, 4)
  assert.equal(BOLSAS.equivalentes, 12.5)
  perto(BOLSAS.folhaMensal, FLUXO_A[0].bolsas)
  perto(BOLSAS.folhaMensal * 12, FIN.fluxoA.totais.bolsas)
  // Meta múltipla de 4: nenhuma meia bolsa.
  assert.equal(bolsasDaMeta(48).parciais, 0)
  assert.ok(doc.includes('meia bolsa'))
})

test('unidade operacional: bolsa ÷ 4 crianças = R$ 600; 8 h = 4 crianças × 1 sessão × 2 h', () => {
  assert.equal(UNIDADE.bolsa, 2400)
  assert.equal(UNIDADE.custoPorCrianca, UNIDADE.bolsa / UNIDADE.criancas)
  assert.equal(UNIDADE.horasSemana, UNIDADE.criancas * UNIDADE.sessoesSemana * UNIDADE.horasSessao)
  perto(UNIDADE.custoHora, 69.23)
  perto(CUSTO_POR_CRIANCA_MES, META.valor / META.criancas / 12)
  perto(PARTE_TUTOR, FIN.fluxoA.totais.bolsas / META.custoDireto, 1e-6)
  assert.equal(pct(PARTE_TUTOR), '95%')
})

test('taxa Cognita: 20% SOBRE o custo direto (não 20% da captação)', () => {
  assert.equal(TAXA.sobreCustoDireto, 0.2)
  for (const c of COTAS) perto(c.preco, c.custoDireto * (1 + TAXA.sobreCustoDireto))
  perto(TAXA.valor, META.custoDireto * TAXA.sobreCustoDireto)
  // Como fração da captação, a taxa é 1/6 (≈16,7%), não 20%.
  perto(TAXA.valor / META.valor, 1 / 6, 1e-9)
  assert.notEqual(Math.round((TAXA.valor / META.valor) * 100), 20)
})

test('divisão da taxa: metade reserva, metade desenvolvimento (ano e mês)', () => {
  perto(TAXA.reserva.ano, TAXA.valor * P.parteDaTaxaParaReserva)
  perto(TAXA.reserva.ano + TAXA.desenvolvimento.ano, TAXA.valor)
  perto(TAXA.reserva.ano, TAXA.desenvolvimento.ano)
  perto(TAXA.reserva.mes * 12, TAXA.reserva.ano)
  perto(TAXA.reserva.mes, 3143.94)
})

test('série mensal do Plano A: entra − sai = sobra; reserva acumula até R$ 37,7 mil', () => {
  assert.equal(FLUXO_A.length, 12)
  let acumulada = 0
  for (const m of FLUXO_A) {
    perto(m.saida, m.bolsas + m.estrutura)
    perto(m.sobra, m.entrada - m.saida)
    perto(m.reserva + m.desenvolvimento, Math.max(0, m.sobra))
    acumulada += m.reserva
    perto(m.reservaAcumulada, acumulada)
  }
  perto(RESERVA_FINAL, TAXA.reserva.ano)
  assert.equal(mil(FLUXO_A[0].reservaAcumulada), 'R$ 3,1 mil')
  assert.equal(mil(FLUXO_A.at(-1).reservaAcumulada), 'R$ 37,7 mil')
  for (const k of ['entrada', 'bolsas', 'estrutura', 'saida', 'sobra', 'reserva', 'desenvolvimento']) {
    perto(FLUXO_A.reduce((s, m) => s + m[k], 0), FIN.fluxoA.totais[k])
  }
})

test('sensibilidade da bolsa: integral, metade e piso do magistério recalculam o total a captar', () => {
  const [atual, metade, piso] = FIN.sensibilidade
  assert.deepEqual(FIN.sensibilidade.map((s) => s.id), ['atual', 'metade', 'piso'])
  perto(atual.totalCaptar, META.valor)
  assert.equal(metade.bolsa, P.bolsaMensal / 2)
  perto(piso.hora, P.pisoMagisterioHora)
  for (const s of FIN.sensibilidade) {
    perto(s.totalCaptar, (META.criancas * s.bolsa / P.criancasPorTutor * 12 + cotaPorId('mantenedora').custoDireto) * (1 + P.taxaCognita))
  }
  assert.ok(atual.totalCaptar > metade.totalCaptar && metade.totalCaptar > piso.totalCaptar)
})

test('equilíbrio do Plano B: 10 famílias com tutor ou 37 Plus cobrem a estrutura mensal', () => {
  const { comTutor, plus, equilibrioComTutor, equilibrioPlus } = PLANO_B
  perto(comTutor.precoMes, CUSTO_POR_CRIANCA_MES) // mesmo valor de uma criança no Plano A
  assert.equal(preco(comTutor.precoMes), 'R$ 754,55')
  assert.equal(preco(plus.precoMes), 'R$ 39,90')
  perto(equilibrioComTutor.sobraPorFamilia, comTutor.precoMes - P.custoTutorPorCriancaMes)
  assert.equal(familiasParaEstrutura(equilibrioComTutor.sobraPorFamilia), 10)
  assert.equal(familiasParaEstrutura(equilibrioPlus.sobraPorFamilia), 37)
  assert.equal(equilibrioComTutor.familias, 10)
  assert.equal(equilibrioPlus.familias, 37)
  // 9 famílias com tutor não bastam (o arredondamento é para cima).
  assert.ok(9 * equilibrioComTutor.sobraPorFamilia < P.estruturaMensal)
  // Com 50 famílias com tutor, a sobra é a mesma do Plano A.
  perto(PLANO_B.simulacao.sobra.ano, TAXA.valor)
})

test('FINANCEIRO.md registra a v2.3 e mantém o histórico v2.2 separado', () => {
  for (const s of ['v2.3', 'R$ 754,55', '10 famílias com tutor', '37 famílias Plus', 'R$ 37.727,31', 'com repasse financeiro', 'Histórico v2.2']) {
    assert.ok(doc.includes(s), s)
  }
})
