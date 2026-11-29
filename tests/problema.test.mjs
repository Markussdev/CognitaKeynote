import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { BR_5A9, PA_TOTAL, PA_MATRICULAS, EXCLUIDOS, crescimentoCalculado, multiplicador } from '../src/data/problema.js'
import { pontosDestacados, MATRIZ, alturaColuna, COLUNAS } from '../src/scenes/problem/partes.js'

const fontes = readFileSync(new URL('../docs/FONTES.md', import.meta.url), 'utf8')

test('indicadores no palco = tabela do FONTES.md (valores e fontes)', () => {
  assert.equal(BR_5A9.percentual, 2.6)
  assert.ok(fontes.includes('| tea-br-age | 2,6% |'))
  assert.equal(PA_TOTAL.valor, 91000)
  assert.ok(fontes.includes('| tea-pa | 91 mil |'))
  assert.deepEqual(PA_MATRICULAS.serie, [{ ano: 2020, valor: 1611 }, { ano: 2025, valor: 5345 }])
  assert.ok(fontes.includes('| enrollment-2020 | 1.611 |') && fontes.includes('| enrollment-2025 | 5.345 |'))
  assert.ok(fontes.includes('| enrollment-growth | 231% |'))
})

test('+231% é o número divulgado pela Seduc; o cálculo confirma (231,8%) e "mais que triplicaram"', () => {
  assert.equal(PA_MATRICULAS.crescimentoDivulgado, 231)
  assert.ok(Math.abs(crescimentoCalculado() - 231.8) < 0.05)
  assert.ok(multiplicador() > 3)
})

test('indicadores não verificados ficam fora (13.413, ~45%, PISA, discalculia)', () => {
  const ids = EXCLUIDOS.map((e) => e.id)
  for (const id of ['tea-pa-age', 'tea-pa-share', 'pisa-2025', 'discalculia']) assert.ok(ids.includes(id), id)
  const dir = new URL('../src/scenes/problem/', import.meta.url)
  const fonte = readdirSync(dir).map((n) => readFileSync(new URL(n, dir), 'utf8')).join('\n') + readFileSync(new URL('../src/data/problema.js', import.meta.url), 'utf8').split('export const EXCLUIDOS')[0]
  for (const proibido of ['13.413', '13413', '45%', 'PISA', 'discalculia']) assert.ok(!fonte.includes(proibido), proibido)
})

test('matriz de 1.000 pontos: 2,6% → exatamente 26 em destaque, sempre os mesmos', () => {
  const total = MATRIZ.cols * MATRIZ.rows
  assert.equal(total, 1000)
  const a = pontosDestacados()
  assert.equal(a.size, 26)
  assert.deepEqual([...a].sort((x, y) => x - y), [...pontosDestacados()].sort((x, y) => x - y))
  for (const i of a) assert.ok(i >= 0 && i < total)
})

test('colunas de matrículas na mesma escala (proporcionais aos valores)', () => {
  const [a, b] = PA_MATRICULAS.serie
  assert.equal(alturaColuna(b.valor), COLUNAS.alturaMax)
  assert.ok(Math.abs(alturaColuna(a.valor) / alturaColuna(b.valor) - a.valor / b.valor) < 0.01)
})
