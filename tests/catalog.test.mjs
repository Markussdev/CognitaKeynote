import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CATALOG, META_SEG, PITCH_SEG } from '../src/scenes/catalog.js'

const roteiro = readFileSync(new URL('../docs/ROTEIRO.md', import.meta.url), 'utf8')
const IDS_CENAS = CATALOG.map((s) => s.id)

test('IDs de batida do catálogo = IDs das tabelas do ROTEIRO.md, na mesma ordem', () => {
  // Linhas de tabela no formato "| scene.beat / 0–12s | ..."
  const doRoteiro = [...roteiro.matchAll(/^\|\s*([a-z]+\.[a-z0-9]+)\s*\//gm)].map((m) => m[1])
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

test('V2: doze cenas, uma por página do deck original, na mesma ordem', () => {
  assert.equal(CATALOG.length, 12)
  assert.deepEqual(CATALOG.map((s) => s.pagina), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  // Orçamento inicial pedido pela equipe (seção 8 do pedido da V2).
  assert.deepEqual(CATALOG.map((s) => s.seg), [15, 20, 25, 20, 15, 20, 15, 55, 25, 20, 25, 10])
})

test('V2 concluída: 12 cenas definitivas, nenhuma em esboço, 15 comandos no total', () => {
  for (const s of CATALOG) {
    assert.equal(s.v2, true, `${s.id}: implementação definitiva`)
    assert.equal(s.status, 'pronta', `${s.id}: sem placeholder`)
    // Uma composição por cena; só a Aplicabilidade tem estados (quatro).
    assert.equal(s.beats.length, s.id === 'applicability' ? 4 : 1, `${s.id}: batidas`)
  }
  assert.equal(CATALOG.flatMap((s) => s.beats).length, 15)
})

test('Aplicabilidade: os quatro estados do ciclo da página 8, nessa ordem', () => {
  const ap = CATALOG.find((s) => s.id === 'applicability')
  assert.deepEqual(ap.beats.map((b) => b.rotulo), ['Conhecer', 'Adaptar', 'Mediar', 'Aprender'])
  assert.equal(ap.seg, 55)
})

test('encerramento preservado: closing.purpose é a última batida (o modo defesa entra só nela)', () => {
  const ultima = CATALOG.at(-1).beats.at(-1)
  assert.equal(ultima.id, 'closing.purpose')
})

test('saltos numéricos alcançam as 12 cenas (dois dígitos + Enter)', () => {
  // bindKeyboard guarda até dois dígitos; 12 cenas cabem.
  assert.ok(CATALOG.length <= 99)
  assert.ok(roteiro.includes('1 a 12'))
})
