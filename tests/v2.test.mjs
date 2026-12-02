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

// ── Últimos ajustes (30/11): anotação de Belém e síntese dos concorrentes ──
import { anotacaoBelem, MAPA } from '../src/scenes/audience/partes.js'
import { RESUMO_ALTERNATIVAS, elementosDoRecorte } from '../src/scenes/innovation/resumo.js'
import { ALTERNATIVAS, POSICIONAMENTO } from '../src/data/concorrentes.js'

// Contorno do Pará (unidades do mapa) → polígono, para ponto-no-polígono.
function poligonoDoPara() {
  return PARA.d.replace(/[MZ]/g, ' ').trim().split(/\s*L\s*/).map((p) => p.trim().split(',').map(Number))
}
function dentro([x, y], pol) {
  let d = false
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, yi] = pol[i]; const [xj, yj] = pol[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d
  }
  return d
}

test('Belém: ponto nas coordenadas reais (dentro do Pará) e rótulo inteiro FORA do contorno', () => {
  const k = MAPA.h / PARA.h
  const a = anotacaoBelem(k)
  const pol = poligonoDoPara()
  assert.ok(dentro([PARA.belem.x, PARA.belem.y], pol), 'ponto de Belém dentro do contorno')
  assert.equal(a.ponto.x, PARA.belem.x * k)
  // Caixa do rótulo "Belém" (24 px, ~80×32 px no palco), em unidades do mapa.
  const x0 = a.rotulo.x, y0 = a.rotulo.y - 16, x1 = x0 + 80, y1 = y0 + 32
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2]]) {
    assert.ok(!dentro([x / k, y / k], pol), `rótulo fora do contorno em (${x.toFixed(0)}, ${y.toFixed(0)})`)
  }
  // Dentro da coluna do Pará (contêiner do mapa começa 120 px dentro de uma coluna de 520).
  assert.ok(120 + x1 <= 520, 'rótulo dentro da coluna')
})

test('concorrentes (V2): resumo só com méritos documentados; defesa continua com criarPosicionamento', () => {
  for (const a of ALTERNATIVAS) {
    const r = RESUMO_ALTERNATIVAS[a.nome]
    assert.ok(r, `${a.nome} resumido`)
    assert.ok(Number.isInteger(r.merito) && a.meritos[r.merito], `${a.nome}: mérito documentado`)
  }
  assert.equal(RESUMO_ALTERNATIVAS.Matific.enfase, 'Matemática adaptativa')
  assert.deepEqual(elementosDoRecorte().map((e) => e.texto), [POSICIONAMENTO.eixos[0], POSICIONAMENTO.eixos[1], 'Mediação humana', POSICIONAMENTO.acesso])
  const partes = readFileSync(new URL('../src/scenes/innovation/partes.js', import.meta.url), 'utf8')
  assert.match(partes, /export function criarPosicionamento\(\)/)
  assert.match(partes, /export function criarConcorrentes\(\)/)
})
