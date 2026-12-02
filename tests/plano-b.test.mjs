// Páginas 9 e 12 sobre as premissas do Plano A: evolução do planejamento
// (fases sustentadas pelo cronograma da equipe) e Plano B (ponto de
// equilíbrio com as mensalidades propostas). Geometria em finance-cenas.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PB, ACOMPANHADO, PLUS, CUSTO_B, EQUILIBRIO_B, familiasPara, AVISO_B } from '../src/data/plano-b.js'
import { FASES, ATAS, INSTRUMENTOS } from '../src/data/planejamento.js'
import { PREMISSAS_A, TOTAIS_A, HORAS_SEMANAIS_A } from '../src/data/plano-a.js'
import { preco } from '../src/data/finance.js'
// partes.js importa assets.js (Vite): aqui se lê o código-fonte.
import { readFileSync } from 'node:fs'
const partes = readFileSync(new URL('../src/scenes/finance/partes.js', import.meta.url), 'utf8')
const trecho = (ini) => partes.slice(partes.indexOf(ini), partes.indexOf(']', partes.indexOf(ini)))

test('Plano B: preços propostos (não validados), coexistindo com o Plano A', () => {
  assert.equal(PB.status, 'proposta_nao_validada_comercialmente')
  assert.equal(PB.semImpostosEncargosNemTaxas, true)
  assert.equal(PB.podeCoexistirComPlanoA, true)
  assert.deepEqual([ACOMPANHADO.plano, preco(ACOMPANHADO.precoMes)], ['Cognita Acompanhado', 'R$ 120'])
  assert.deepEqual([PLUS.plano, preco(PLUS.precoMes)], ['Cognita Plus', 'R$ 39,90'])
  assert.match(AVISO_B, /não validados comercialmente/)
  assert.match(AVISO_B, /impostos, encargos nem taxas/)
})

test('custo operacional modelado = 5 tutores × R$ 400 + R$ 385 = R$ 2.385; capacidade 30', () => {
  assert.equal(CUSTO_B.tutores, TOTAIS_A.tutoresMax)
  assert.equal(CUSTO_B.tutores, 5)
  assert.equal(CUSTO_B.bolsa, PREMISSAS_A.bolsaMensal)
  assert.equal(CUSTO_B.folha, 2000)
  assert.equal(CUSTO_B.plataforma, PREMISSAS_A.siteMensal)
  assert.equal(CUSTO_B.operacional, 2385)
  assert.equal(CUSTO_B.capacidade, TOTAIS_A.criancasAtivasMax)
  assert.equal(CUSTO_B.capacidade, CUSTO_B.tutores * PREMISSAS_A.criancasPorTutor)
})

test('equilíbrio: 20 famílias com acompanhamento cobrem o custo; 10 Plus cobrem só a plataforma', () => {
  const a = EQUILIBRIO_B.acompanhado
  assert.equal(a.familias, 20)
  assert.equal(a.receita, 2400)
  assert.ok(a.receita >= CUSTO_B.operacional && (a.familias - 1) * ACOMPANHADO.precoMes < CUSTO_B.operacional, 'menor número que cobre')
  assert.ok(a.familias <= CUSTO_B.capacidade)
  const p = EQUILIBRIO_B.plus
  assert.equal(p.familias, 10)
  assert.equal(preco(p.receita), 'R$ 399')
  assert.ok(p.receita >= CUSTO_B.plataforma && (p.familias - 1) * PLUS.precoMes < CUSTO_B.plataforma)
  assert.equal(familiasPara(100, 50), 2)
})

test('palco do Plano B: fontes novas + cotas remanescentes; nada da v2.3', () => {
  const ent = trecho('export const ENTRADAS_B')
  assert.deepEqual([...ent.matchAll(/id: '(\w+)'/g)].map((m) => m[1]), ['acompanhado', 'plus', 'cotas'])
  assert.ok(ent.includes('ACOMPANHADO.precoMes') && ent.includes('PLUS.precoMes') && ent.includes('fantasma: true'))
  const des = trecho('export const DESTINOS_A')
  assert.ok(des.includes('PREMISSAS_A.bolsaMensal') && des.includes('PREMISSAS_A.siteMensal'))
  for (const velho of ['754', '2.400', '452', 'Família com tutor', 'taxa Cognita', 'meia bolsa']) assert.ok(!partes.includes(velho), velho)
})

test('planejamento: fases de junho a novembro sustentadas pelo cronograma; dezembro = Plano A', () => {
  assert.deepEqual(FASES.map((f) => f.nome), ['jun', 'ago', 'set', 'out', 'nov', 'dez'])
  for (const f of FASES.slice(0, -1)) assert.ok(f.atividades.length > 0, `${f.nome}: sem atividade no cronograma`)
  assert.deepEqual(FASES[0].atividades.map((a) => a.inicio), ['2026-06-02'])
  assert.ok(FASES[1].atividades.some((a) => /TAP/.test(a.atividade)) && FASES[1].atividades.some((a) => /Orçamento Inicial/.test(a.atividade)))
  assert.ok(FASES[3].atividades.some((a) => /Análise de Risco/.test(a.atividade)) && FASES[3].atividades.some((a) => /Orçamento e Modelo/.test(a.atividade)))
  assert.equal(FASES.at(-1).atividades.length, 0)
  assert.equal(FASES.at(-1).fonte, 'planilha do Plano A')
})

test('instrumentos de gestão: TAP, cronograma, 7 atas, análise de riscos e orçamento, com as revisões do calendário', () => {
  assert.equal(ATAS.length, 7)
  assert.deepEqual(INSTRUMENTOS.map((i) => [i.titulo, i.linha]), [
    ['Termo de abertura do projeto', 'ago → out'],
    ['Cronograma', 'ago → out'],
    ['7 atas de monitoramento', '29/08 a 21/11'],
    ['Análise de riscos', '10 riscos · revisão em out'],
    ['Orçamento e fluxo de caixa', 'ago → set → out → dez'],
  ])
})

test('premissas da página 9 vêm do Plano A (R$ 400, R$ 385, 6 crianças, 12 h)', () => {
  const prem = trecho('export const PREMISSAS_PLAN')
  for (const ref of ['preco(PREMISSAS_A.bolsaMensal)', 'preco(PREMISSAS_A.siteMensal)', 'PREMISSAS_A.criancasPorTutor', 'HORAS_SEMANAIS_A']) assert.ok(prem.includes(ref), ref)
  assert.deepEqual([preco(PREMISSAS_A.bolsaMensal), preco(PREMISSAS_A.siteMensal), PREMISSAS_A.criancasPorTutor, HORAS_SEMANAIS_A], ['R$ 400', 'R$ 385', 6, 12])
})
