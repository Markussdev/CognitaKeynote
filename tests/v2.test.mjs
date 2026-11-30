// V2: configuração da equipe, mapa do Pará e regras de composição que não
// cabem em um teste de dados específico.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { EQUIPE, linhaEquipe } from '../src/config/equipe.js'
import { PARA } from '../src/data/para-mapa.js'
import { CICLO, CICLO_DECK } from '../src/data/ciclo.js'
import { REQUIRED } from '../src/assets-required.js'

test('equipe: nenhum nome inventado; a linha só aparece com nomes cadastrados', () => {
  assert.equal(EQUIPE.nome, 'C-FORCE')
  assert.equal(EQUIPE.agradecimento, 'Obrigada pela atenção!') // página 12 do deck
  assert.deepEqual(EQUIPE.integrantes, [])
  assert.equal(EQUIPE.tecnico, null)
  assert.equal(linhaEquipe(), '')
  const exemplo = { integrantes: [{ nome: 'A' }, { nome: 'B' }], tecnico: { nome: 'C', papel: 'Técnica' } }
  assert.equal(linhaEquipe(exemplo), 'A · B  —  Técnica: C')
  assert.equal(linhaEquipe({ integrantes: [], tecnico: { nome: 'C' } }), 'Técnico: C')
})

test('mapa do Pará: contorno do IBGE embutido (sem busca em tempo de execução) e Belém dentro dele', () => {
  assert.ok(PARA.d.startsWith('M') && PARA.d.endsWith('Z'))
  assert.ok(PARA.d.split('L').length > 100, 'contorno com detalhe suficiente')
  assert.ok(PARA.belem.x > 0 && PARA.belem.x < PARA.w && PARA.belem.y > 0 && PARA.belem.y < PARA.h)
  assert.match(PARA.fonte, /IBGE/)
  const src = readFileSync(new URL('../src/data/para-mapa.js', import.meta.url), 'utf8')
  assert.ok(!/fetch\(|https?:\/\/(?!servicodados)/.test(src.replace(/\/\/.*$/gm, '')))
})

test('ciclo: a Aplicabilidade usa os quatro passos do deck; o ciclo completo do produto continua', () => {
  assert.deepEqual(CICLO_DECK, ['Conhecer', 'Adaptar', 'Mediar', 'Aprender'])
  for (const p of CICLO_DECK) assert.ok(CICLO.includes(p))
  assert.ok(CICLO.includes('Observar'))
})

test('assets da V2 no manifesto e no disco (moldura, ODS, logos, textura)', () => {
  for (const n of ['Pará.jpg', 'Brasil.jpg', 'Selo-DLJ-1.png', 'senai-logo-recorte.webp', 'ODS4.png', 'ODS10.jpg', 'ufpa.png', 'espaco-natividade-logo.webp', 'rosetas-maracaja (1).svg', 'cognita-logo-horizontal-trim.png']) {
    assert.ok(REQUIRED.includes(n), `${n} no manifesto`)
    assert.ok(existsSync(new URL(`../assets/${n}`, import.meta.url)), `${n} no disco`)
  }
})

test('sem placeholder nem ponte de transição no registro da V2', () => {
  const reg = readFileSync(new URL('../src/scenes/registry.js', import.meta.url), 'utf8')
  assert.ok(!/ponteV1/.test(reg))
  assert.ok(!existsSync(new URL('../src/scenes/shared/ponte-v1.js', import.meta.url)))
  const cenas = readdirSync(new URL('../src/scenes/', import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  for (const id of ['intro', 'problem', 'validation', 'audience', 'solution', 'innovation', 'product', 'applicability', 'finance', 'closing']) {
    assert.ok(cenas.includes(id), `pasta da cena ${id}`)
  }
})
