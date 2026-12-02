import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CATALOG, META_SEG, PITCH_SEG } from '../src/scenes/catalog.js'

const roteiro = readFileSync(new URL('../docs/ROTEIRO.md', import.meta.url), 'utf8')
const IDS_CENAS = CATALOG.map((s) => s.id)

test('IDs de batida do catálogo = IDs das tabelas do ROTEIRO.md, na mesma ordem', () => {
  // Linhas de tabela no formato "| scene.beat / 0–12s | ..."
  const doRoteiro = [...roteiro.matchAll(/^\|\s*([a-z][a-z-]*\.[a-z0-9]+)\s*\//gm)].map((m) => m[1])
  const doCatalogo = CATALOG.flatMap((s) => s.beats.map((b) => b.id))
  assert.deepEqual(doCatalogo, doRoteiro)
})

test('durações: cada cena soma suas batidas e o pitch fecha na meta da V2 (265 s, margem de 35 s)', () => {
  for (const s of CATALOG) {
    const soma = s.beats.reduce((acc, b) => acc + b.seg, 0)
    assert.equal(soma, s.seg, `cena ${s.id}`)
  }
  assert.equal(CATALOG.reduce((acc, s) => acc + s.seg, 0), META_SEG)
  assert.equal(META_SEG, 265)
  assert.equal(PITCH_SEG - META_SEG, 35)
})

test('ordem das cenas = cronograma do ROTEIRO.md', () => {
  const alternativas = IDS_CENAS.join('|')
  const ordem = [...roteiro.matchAll(new RegExp(`^\\|\\s*(${alternativas})\\s*\\|\\s*\\d`, 'gm'))].map((m) => m[1])
  assert.deepEqual(IDS_CENAS, ordem)
})

test('v2.3: treze cenas, uma por página, na mesma ordem; bloco financeiro com 70 s', () => {
  assert.equal(CATALOG.length, 13)
  assert.deepEqual(CATALOG.map((s) => s.pagina), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
  assert.deepEqual(IDS_CENAS, ['intro', 'problem', 'validation', 'audience', 'solution', 'innovation', 'product', 'applicability', 'finance', 'risks', 'plan-a', 'plan-b', 'closing'])
  assert.deepEqual(CATALOG.map((s) => s.seg), [15, 20, 25, 20, 15, 20, 15, 55, 20, 8, 25, 17, 10])
  const financeiro = CATALOG.slice(8, 12)
  assert.deepEqual(financeiro.flatMap((s) => s.beats.map((b) => [b.id, b.seg])), [
    ['finance.planning', 20], ['risks.mitigation', 8], ['plan-a.funding', 25], ['plan-b.contingency', 17],
  ])
  assert.equal(financeiro.reduce((acc, s) => acc + s.seg, 0), 70)
})

test('cenas não financeiras mantêm os IDs da V2', () => {
  const ids = CATALOG.flatMap((s) => s.beats.map((b) => b.id))
  for (const id of ['intro.origin', 'problem.context', 'validation.listen', 'audience.data', 'solution.overview', 'innovation.position', 'product.ecosystem', 'applicability.know', 'applicability.adapt', 'applicability.mediate', 'applicability.learn', 'closing.purpose']) {
    assert.ok(ids.includes(id), id)
  }
  for (const antigo of ['finance.model', 'costs.plan', 'cashflow.year1']) assert.ok(!ids.includes(antigo), `${antigo} saiu do pitch`)
})

test('definitivas: 13 cenas prontas, nenhum placeholder, 16 comandos no total', () => {
  for (const s of CATALOG) {
    assert.equal(s.v2, true, `${s.id}: implementação definitiva`)
    assert.equal(s.status, 'pronta', `${s.id}: sem placeholder`)
    // Uma composição por cena; só a Aplicabilidade tem estados (quatro).
    assert.equal(s.beats.length, s.id === 'applicability' ? 4 : 1, `${s.id}: batidas`)
    for (const b of s.beats) assert.ok(b.fala && b.fala.length > 40, `${b.id}: fala de rascunho`)
  }
  assert.equal(CATALOG.flatMap((s) => s.beats).length, 16)
})

test('Aplicabilidade: os quatro estados do ciclo da página 8, nessa ordem', () => {
  const ap = CATALOG.find((s) => s.id === 'applicability')
  assert.deepEqual(ap.beats.map((b) => b.rotulo), ['Conhecer', 'Adaptar', 'Mediar', 'Aprender'])
  assert.equal(ap.seg, 55)
})

test('encerramento preservado: closing.purpose é a última batida (o modo defesa entra só nela)', () => {
  const ultima = CATALOG.at(-1).beats.at(-1)
  assert.equal(ultima.id, 'closing.purpose')
  assert.equal(CATALOG.at(-1).pagina, 13)
})

test('saltos numéricos alcançam as 13 cenas (dois dígitos + Enter)', () => {
  // bindKeyboard guarda até dois dígitos; 13 cenas cabem.
  assert.ok(CATALOG.length <= 99)
  assert.ok(roteiro.includes('1 a 13'))
})
