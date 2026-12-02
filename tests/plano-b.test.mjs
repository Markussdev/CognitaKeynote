// Páginas 9 e 12 sobre as premissas do Plano A: evolução do planejamento
// (fases sustentadas pelo cronograma da equipe) e Plano B (ponto de
// equilíbrio com as mensalidades propostas). Geometria em finance-cenas.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PB, PLUS, MANUTENCAO_B, EQUILIBRIO_B, CENARIO_B, familiasPara, PREMISSA_BOLSAS, RESSALVA_B, AVISO_B } from '../src/data/plano-b.js'
import { FASES, ATAS, INSTRUMENTOS } from '../src/data/planejamento.js'
import { PREMISSAS_A, HORAS_SEMANAIS_A } from '../src/data/plano-a.js'
import { preco } from '../src/data/finance.js'
// partes.js importa assets.js (Vite): aqui se lê o código-fonte.
import { readFileSync } from 'node:fs'
const partes = readFileSync(new URL('../src/scenes/finance/partes.js', import.meta.url), 'utf8')
const trecho = (ini) => partes.slice(partes.indexOf(ini), partes.indexOf(']', partes.indexOf(ini)))

test('Plano B: só a assinatura Cognita Plus (R$ 39,90), bolsas financiadas à parte, projeção condicional', () => {
  assert.equal(PB.status, 'projecao_condicional_preco_nao_validado')
  assert.equal(PB.semImpostosNemTaxas, true)
  assert.equal(PB.bolsasFinanciadasAParte, true)
  assert.ok(!('precos' in PB), 'uma única fonte de receita')
  assert.deepEqual([PLUS.plano, preco(PLUS.precoMes)], ['Cognita Plus', 'R$ 39,90'])
  assert.deepEqual(PB.destinos, ['manutenção da plataforma', 'reserva e expansão'])
  assert.match(AVISO_B, /Projeções condicionais/)
  assert.match(AVISO_B, /não validados comercialmente/)
  assert.match(AVISO_B, /sem impostos nem taxas/)
  assert.match(RESSALVA_B, /manutenção da plataforma, não a operação inteira/)
  assert.match(PREMISSA_BOLSAS.linhas.join(' '), /financiadas à parte/)
})

test('equilíbrio da manutenção: R$ 385 ÷ R$ 39,90 → 10 famílias = R$ 399/mês', () => {
  assert.equal(MANUTENCAO_B, PREMISSAS_A.siteMensal)
  assert.equal(MANUTENCAO_B, 385)
  assert.equal(EQUILIBRIO_B.familias, 10)
  assert.equal(EQUILIBRIO_B.receita, 399)
  assert.equal(preco(EQUILIBRIO_B.receita), 'R$ 399')
  assert.ok((EQUILIBRIO_B.familias - 1) * PLUS.precoMes < MANUTENCAO_B, 'menor número que cobre')
  assert.equal(familiasPara(100, 50), 2)
})

test('cenário ilustrativo: 30 famílias = R$ 1.197; R$ 385 de manutenção e R$ 812 para reserva e expansão', () => {
  assert.equal(CENARIO_B.familias, 30)
  assert.equal(preco(CENARIO_B.receita), 'R$ 1.197')
  assert.equal(CENARIO_B.manutencao, 385)
  assert.equal(CENARIO_B.excedente, 812)
  assert.equal(CENARIO_B.manutencao + CENARIO_B.excedente, CENARIO_B.receita)
})

test('palco do Plano B: nada do modelo anterior (Acompanhado, cotas, bolsas como despesa)', () => {
  const b = partes.slice(partes.indexOf('export function criarPlanoB'), partes.indexOf('\n}\n', partes.indexOf('export function criarPlanoB')))
  for (const velho of ['120', '754', '2.385', 'Acompanhado', 'Cotas remanescentes', 'custo operacional', 'bolsaMensal']) assert.ok(!b.includes(velho), velho)
  assert.ok(!partes.includes('ENTRADAS_B'))
  assert.deepEqual([...trecho('export const DESTINOS_B').matchAll(/id: '(\w+)'/g)].map((m) => m[1]), ['manutencao', 'reserva'])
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
