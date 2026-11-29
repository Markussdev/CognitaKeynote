import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CATALOG, META_SEG } from '../src/scenes/catalog.js'

const roteiro = readFileSync(new URL('../docs/ROTEIRO.md', import.meta.url), 'utf8')

test('IDs de batida do catálogo = IDs das tabelas do ROTEIRO.md, na mesma ordem', () => {
  // Linhas de tabela no formato "| scene.beat / 0–12s | ..."
  const doRoteiro = [...roteiro.matchAll(/^\|\s*([a-z]+\.[a-z0-9]+)\s*\//gm)].map((m) => m[1])
  const doCatalogo = CATALOG.flatMap((s) => s.beats.map((b) => b.id))
  assert.deepEqual(doCatalogo, doRoteiro)
})

test('durações: cada cena soma suas batidas e o pitch fecha em 4:40', () => {
  for (const s of CATALOG) {
    const soma = s.beats.reduce((acc, b) => acc + b.seg, 0)
    assert.equal(soma, s.seg, `cena ${s.id}`)
  }
  assert.equal(CATALOG.reduce((acc, s) => acc + s.seg, 0), META_SEG)
})

test('ordem das cenas = cronograma do ROTEIRO.md', () => {
  const ordem = [...roteiro.matchAll(/^\|\s*(intro|problem|validation|innovation|product|applicability|finance|closing)\s*\|\s*\d/gm)].map((m) => m[1])
  assert.deepEqual(CATALOG.map((s) => s.id), ordem)
})
