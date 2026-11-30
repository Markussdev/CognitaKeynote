import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { PISA_2022, BARREIRAS, PROBLEMATICA, BR_5A9, PA_TOTAL, PA_MATRICULAS, EXCLUIDOS, crescimentoCalculado, multiplicador } from '../src/data/problema.js'
import { pontosDestacados, MATRIZ, alturaColuna, COLUNAS } from '../src/scenes/audience/partes.js'
import { BARRA, larguraPreenchida, ICONES_IDS } from '../src/scenes/problem/partes.js'

const fontes = readFileSync(new URL('../docs/FONTES.md', import.meta.url), 'utf8')
const semComentarios = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '')
const lerPasta = (rel) => {
  const dir = new URL(rel, import.meta.url)
  return readdirSync(dir).filter((n) => /\.(js|css)$/.test(n)).map((n) => semComentarios(readFileSync(new URL(n, dir), 'utf8'))).join('\n')
}

// ── Cena problem (V2 · página 2): lacuna + barreiras ─────────────────

test('Problemática: PISA 2022 = linha verificada do FONTES.md, com 15 anos e ano no rótulo', () => {
  assert.equal(PISA_2022.percentual, 73)
  assert.ok(fontes.includes('| pisa-2022 | 73% |'))
  assert.equal(PISA_2022.ano, 2022)
  assert.match(PISA_2022.recorte, /15 anos/)
  assert.match(PISA_2022.fonte, /PISA 2022/)
  assert.match(PISA_2022.fonte, /Inep/)
  assert.match(PISA_2022.nivel, /nível 2/)
})

test('Problemática: sem PISA 2025, sem ranking e sem prevalência de discalculia no palco', () => {
  const texto = lerPasta('../src/scenes/problem/') + JSON.stringify({ PISA_2022, BARREIRAS, PROBLEMATICA })
  for (const proibido of [/2025/, /72\s*%/, /posi[çc][ãa]o/i, /\d+ª/, /ranking/i, /13\.?413/, /45\s*%/, /3[–-]6\s*%/]) {
    assert.ok(!proibido.test(texto), String(proibido))
  }
  // V2: "discalculia" saiu da tela; se voltar, só na distinção TEA ≠
  // discalculia. A distinção fica registrada no roteiro.
  const mencoes = texto.match(/[^.:"]*discalculia[^."]*/gi) || []
  for (const m of mencoes) assert.match(m, /condições distintas|uma não implica/, m)
  const roteiro = readFileSync(new URL('../docs/ROTEIRO.md', import.meta.url), 'utf8')
  assert.match(roteiro, /TEA e discalculia são condições distintas/)
})

test('Problemática: texto curto na tela (V2 · seção 1 do pedido)', () => {
  assert.equal(PROBLEMATICA.mensagem.antes + PROBLEMATICA.mensagem.destaque + PROBLEMATICA.mensagem.depois, 'O ensino precisa partir de cada criança.')
  assert.ok(!('barreirasSub' in PROBLEMATICA), 'sem subtítulo repetindo a mensagem')
  const palavras = [PROBLEMATICA.lacuna, PISA_2022.recorte, PROBLEMATICA.barreiras, ...BARREIRAS.map((b) => b.titulo), ...PROBLEMATICA.ressalva, PROBLEMATICA.mensagem.antes + PROBLEMATICA.mensagem.destaque]
    .join(' ').split(/\s+/).filter(Boolean).length
  assert.ok(palavras <= 45, `${palavras} palavras de conteúdo principal`)
})

test('Problemática: cinco barreiras do deck, como possibilidade e não como traço universal', () => {
  assert.deepEqual(BARREIRAS.map((b) => b.id), ['abstracao', 'enunciados', 'funcoes', 'generalizacao', 'sensorial'])
  assert.deepEqual(ICONES_IDS.sort(), BARREIRAS.map((b) => b.id).sort())
  for (const b of BARREIRAS) assert.ok(!/\d/.test(b.titulo + b.desc), `${b.id}: sem números`)
  assert.match(PROBLEMATICA.barreiras, /podem/)
  assert.ok(PROBLEMATICA.ressalva.some((r) => /criança para criança/.test(r)))
  const texto = JSON.stringify({ BARREIRAS, PROBLEMATICA })
  for (const proibido of [/todo[as]? (as )?crian[çc]as? autistas/i, /incapa/i, /sempre/i]) assert.ok(!proibido.test(texto), String(proibido))
})

test('Problemática: a barra "de cada 100" é proporcional ao indicador', () => {
  assert.equal(larguraPreenchida() / BARRA.largura, 0.73)
  assert.equal(BARRA.divisoes, 10)
})

// ── Cena audience (V1 da Problemática, página 4) ─────────────────────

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

test('indicadores não verificados ficam fora (13.413, ~45%, PISA, discalculia) da cena audience', () => {
  const ids = EXCLUIDOS.map((e) => e.id)
  for (const id of ['tea-pa-age', 'tea-pa-share', 'pisa-2025', 'pisa-ranking', 'discalculia']) assert.ok(ids.includes(id), id)
  assert.ok(!ids.includes('pisa-2022'), 'pisa-2022 saiu dos excluídos: está na Problemática')
  const dados = semComentarios(readFileSync(new URL('../src/data/problema.js', import.meta.url), 'utf8'))
  const blocoAudience = dados.split('export const BR_5A9')[1].split('export const EXCLUIDOS')[0]
  const fonte = lerPasta('../src/scenes/audience/') + blocoAudience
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
