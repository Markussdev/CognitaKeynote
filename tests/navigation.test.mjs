import { test } from 'node:test'
import assert from 'node:assert/strict'
import { flattenBeats, createNavModel, beatFromHash, bindKeyboard } from '../src/engine/navigation.js'
import { fitStage } from '../src/engine/viewport.js'
import { CATALOG } from '../src/scenes/catalog.js'

const MINI = [
  { id: 'a', beats: [{ id: 'a.1' }, { id: 'a.2' }] },
  { id: 'b', beats: [{ id: 'b.1' }] },
  { id: 'c', beats: [{ id: 'c.1' }, { id: 'c.2' }, { id: 'c.3' }] },
]

test('achata o catálogo em batidas com índices globais', () => {
  const beats = flattenBeats(MINI)
  assert.equal(beats.length, 6)
  assert.deepEqual(beats.map((b) => b.beatId), ['a.1', 'a.2', 'b.1', 'c.1', 'c.2', 'c.3'])
  assert.deepEqual(beats.map((b) => b.isSceneStart), [true, false, true, true, false, false])
  assert.equal(beats[4].sceneIndex, 2)
  assert.equal(beats[4].beatIndex, 1)
})

test('próximo/anterior ficam presos nos limites (sem volta ao início)', () => {
  const nav = createNavModel(MINI)
  assert.equal(nav.next(5), 5)
  assert.equal(nav.prev(0), 0)
  assert.equal(nav.next(2), 3)
  assert.equal(nav.prev(3), 2)
  assert.equal(nav.clamp(-10), 0)
  assert.equal(nav.clamp(99), 5)
})

test('salto por ID, por cena e batida anterior na mesma cena', () => {
  const nav = createNavModel(MINI)
  assert.equal(nav.indexOf('c.2'), 4)
  assert.equal(nav.indexOf('nao-existe'), -1)
  assert.equal(nav.sceneStart(2), 3)
  assert.equal(nav.sceneStart(9), -1)
  assert.equal(nav.prevInScene(4), 'c.1')
  assert.equal(nav.prevInScene(3), null)
})

test('IDs duplicados no catálogo são erro', () => {
  assert.throws(() => createNavModel([{ id: 'x', beats: [{ id: 'x.1' }, { id: 'x.1' }] }]))
})

test('hash da URL vira ID de batida', () => {
  assert.equal(beatFromHash('#applicability.adapt'), 'applicability.adapt')
  assert.equal(beatFromHash(''), null)
  assert.equal(beatFromHash('#'), null)
})

test('escala uniforme com letterbox centralizado', () => {
  assert.deepEqual(fitStage(1920, 1080), { scale: 1, x: 0, y: 0 })
  const a = fitStage(1024, 768)
  assert.equal(a.scale, 1024 / 1920)
  assert.equal(a.x, 0)
  assert.equal(a.y, 96)
  const b = fitStage(2560, 1080) // ultrawide: barras laterais
  assert.equal(b.scale, 1)
  assert.equal(b.x, 320)
  assert.equal(b.y, 0)
})

test('catálogo real navega do início ao fim sem buracos', () => {
  const nav = createNavModel(CATALOG)
  let i = 0
  const visitados = [nav.beats[0].beatId]
  while (nav.next(i) !== i) { i = nav.next(i); visitados.push(nav.beats[i].beatId) }
  assert.equal(visitados.length, nav.count)
  assert.equal(visitados.at(-1), 'closing.purpose')
})

test('catálogo real: navegação reversa visita as 16 batidas na ordem inversa', () => {
  const nav = createNavModel(CATALOG)
  let i = nav.last
  const volta = [nav.beats[i].beatId]
  while (nav.prev(i) !== i) { i = nav.prev(i); volta.push(nav.beats[i].beatId) }
  assert.equal(volta.length, 16)
  assert.deepEqual(volta.reverse(), CATALOG.flatMap((s) => s.beats.map((b) => b.id)))
})

test('catálogo real: salto por cena (1 a 13) cai na primeira batida de cada página', () => {
  const nav = createNavModel(CATALOG)
  const esperado = ['intro.origin', 'problem.context', 'audience.data', 'validation.listen', 'solution.overview', 'innovation.position', 'product.ecosystem', 'applicability.know', 'finance.planning', 'risks.mitigation', 'plan-a.funding', 'plan-b.contingency', 'closing.purpose']
  assert.deepEqual(esperado.map((_, k) => nav.beats[nav.sceneStart(k)].beatId), esperado)
  assert.equal(nav.sceneStart(13), -1) // "14" não existe
  // Replay numa cena de uma batida reconstrói do zero (não há batida anterior na cena).
  for (const id of ['finance.planning', 'risks.mitigation', 'plan-a.funding', 'plan-b.contingency', 'closing.purpose']) {
    assert.equal(nav.prevInScene(nav.indexOf(id)), null, id)
  }
  assert.equal(nav.prevInScene(nav.indexOf('applicability.adapt')), 'applicability.know')
  // Hash com hífen (plan-a.funding) também vira ID.
  assert.equal(beatFromHash('#plan-a.funding'), 'plan-a.funding')
})

test('teclado: 1 1 + Enter e 1 3 + Enter saltam para as cenas 11 e 13', () => {
  const handlers = []
  const win = { addEventListener: (_, h) => handlers.push(h), removeEventListener() {} }
  const cmds = []
  let t = 0
  bindKeyboard({ dispatch: (c) => cmds.push(c), win, now: () => (t += 1000) })
  const tecla = (key) => handlers[0]({ key, target: null, preventDefault() {}, repeat: false })
  for (const k of ['1', '1', 'Enter', '1', '3', 'Enter', '9', 'Enter']) tecla(k)
  assert.deepEqual(cmds.map((c) => c.sceneIndex), [10, 12, 8])
  const nav = createNavModel(CATALOG)
  assert.deepEqual(cmds.map((c) => nav.beats[nav.sceneStart(c.sceneIndex)].beatId), ['plan-a.funding', 'closing.purpose', 'finance.planning'])
})
