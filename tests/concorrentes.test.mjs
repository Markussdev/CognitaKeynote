import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { ALTERNATIVAS, POSICIONAMENTO, FONTES_RODAPE } from '../src/data/concorrentes.js'
import { CATALOG } from '../src/scenes/catalog.js'

const doc = readFileSync(new URL('../docs/CONCORRENTES.md', import.meta.url), 'utf8')

// V2: a cena de concorrentes (página 6) tem 20 s. Até a reconstrução, ainda
// roda as duas batidas da V1 (compare + position), proporcionalmente.
test('innovation (página 6): compare (9 s) + position (11 s) = 20 s no orçamento da V2', () => {
  const cena = CATALOG.find((s) => s.id === 'innovation')
  assert.equal(cena.pagina, 6)
  assert.deepEqual(cena.beats.map((b) => [b.id, b.seg]), [['innovation.compare', 9], ['innovation.position', 11]])
  assert.equal(cena.seg, 20)
})

test('alternativas e ênfases conforme CONCORRENTES.md §5 (Matific, Jade, tutoria)', () => {
  assert.deepEqual(ALTERNATIVAS.map((a) => a.nome), ['Matific', 'Jade', 'Tutoria particular'])
  assert.ok(doc.includes('Matific — matemática; Jade — aprendizagem inclusiva; tutoria — mediação individual'))
  for (const a of ALTERNATIVAS) assert.ok(a.meritos.length >= 2, `méritos de ${a.nome}`)
  assert.match(FONTES_RODAPE, /ênfases, não limites/)
})

test('posicionamento: três eixos complementares + escola pública + ressalva de proposta', () => {
  assert.equal(POSICIONAMENTO.eixos.length, 3)
  assert.match(POSICIONAMENTO.acesso, /escola pública/)
  assert.match(POSICIONAMENTO.ressalva, /propostos/)
})

test('sem alegação de exclusividade, superioridade ou ataque a concorrente no texto da cena', () => {
  const dir = new URL('../src/scenes/innovation/', import.meta.url)
  // Só o que pode ir à tela: código sem comentários + dados.
  const semComentarios = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  const texto = readdirSync(dir).map((n) => semComentarios(readFileSync(new URL(n, dir), 'utf8'))).join('\n') + JSON.stringify({ ALTERNATIVAS, POSICIONAMENTO })
  for (const proibido of [/únic[oa]/i, /exclusiv/i, /melhor que/i, /superior/i, /só o cognita/i, /ninguém/i, /primeir[oa] (do|no) (brasil|mundo)/i, /ranking/i]) {
    assert.ok(!proibido.test(texto), String(proibido))
  }
})
