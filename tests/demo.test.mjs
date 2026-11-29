import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { quantidadeParaNivel, shuffle } from '../src/demo/moldes/contar.js'
import { mulberry32 } from '../src/demo/rng.js'
import { composeFamilySummary, fraseAtividades } from '../src/demo/registro-sessao.js'
import { MOLDES_REGISTRO, buildContractFromParts } from '../src/demo/moldes-registro.js'
import { CASO } from '../src/scenes/applicability/caso.js'

const HUB = new URL('../../cognita-hub/', import.meta.url)
const hubDisponivel = existsSync(new URL('package.json', HUB))

test('quantidade do molde contar = regra do Hub (clamp 3..8 de quantidade + nível − 1)', () => {
  assert.equal(quantidadeParaNivel({ quantidade: 5, nivel: 1 }), 5)
  assert.equal(quantidadeParaNivel({ quantidade: 3, nivel: 1 }), 3)
  assert.equal(quantidadeParaNivel({ quantidade: 3, nivel: 2 }), 4)
  assert.equal(quantidadeParaNivel({ quantidade: 1, nivel: 1 }), 3)
  assert.equal(quantidadeParaNivel({ quantidade: 10, nivel: 5 }), 8)
  assert.equal(quantidadeParaNivel({}), 5)
})

test('sorteio com semente é reprodutível e reduzir a quantidade mantém o prefixo', () => {
  const banco = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const x = shuffle(banco, mulberry32(2026))
  const y = shuffle(banco, mulberry32(2026))
  assert.deepEqual(x, y)
  assert.deepEqual(x.slice(0, 3), shuffle(banco, mulberry32(2026)).slice(0, 5).slice(0, 3))
  assert.notDeepEqual(x, shuffle(banco, mulberry32(7)))
  assert.deepEqual([...x].sort(), banco)
})

test('caso demonstrativo: ajuste e mediação resultam nas quantidades mostradas', () => {
  const { configPadrao, configAjustada } = CASO.atividade
  assert.equal(quantidadeParaNivel(configPadrao), 5)
  assert.equal(quantidadeParaNivel(configAjustada), 3)
  assert.equal(CASO.mediacao.acao, 'mais-dificil')
  assert.equal(quantidadeParaNivel({ ...configAjustada, nivel: configAjustada.nivel + 1 }), 4)
  assert.equal(CASO.execucao.nivelFinal, configAjustada.nivel + 1)
  // Valores do ajuste dentro dos limites reais dos campos do molde.
  for (const campo of MOLDES_REGISTRO.contar.campos) {
    const v = configAjustada[campo.key]
    assert.ok(v >= campo.min && v <= campo.max, `${campo.key}=${v}`)
  }
})

test('caso demonstrativo não carrega nível de suporte nem diagnóstico', () => {
  const texto = JSON.stringify(CASO).toLowerCase()
  for (const termo of ['nível de suporte', 'nivel de suporte', 'suporte 1', 'suporte 2', 'suporte 3', 'diagnóstico', 'cid', 'laudo']) {
    assert.ok(!texto.includes(termo), termo)
  }
})

test('devolutiva para a família = composição determinística do Hub', () => {
  const titulo = MOLDES_REGISTRO.contar.tituloPadrao('Dinossauros')
  assert.equal(titulo, 'Contar dinossauros')
  const texto = composeFamilySummary({
    nome: CASO.crianca.nome,
    atividadeFrase: fraseAtividades([titulo]),
    participacao: CASO.registro.participacao,
    apoio: CASO.registro.apoio,
    resultado: CASO.registro.resultado,
  })
  assert.equal(texto, 'Lia participou bem da atividade "Contar dinossauros". Precisou de pouco apoio pelo caminho. Avançou no que estava sendo trabalhado.')
  assert.ok(!texto.includes(CASO.registro.notaInterna), 'nota interna nunca entra na devolutiva')
})

test('contrato da casca vem do registro de moldes (textos reais)', () => {
  const c = buildContractFromParts({ molde: 'contar', tema: 'dinossauros', config: CASO.atividade.configAjustada, instrucao: MOLDES_REGISTRO.contar.instrucaoPadrao })
  assert.equal(c.missao, 'Contar dinossauros')
  assert.equal(c.acolhimento.titulo, 'Oi! Vamos fazer uma missão curtinha?')
  assert.equal(c.instrucao, 'Toque em cada dinossauro para contar.')
  assert.equal(c.feedback_acerto[0], 'Isso mesmo! Você contou certinho.')
})

test('cópia verbatim de moldes-registro.js não divergiu do Hub', { skip: !hubDisponivel && 'cognita-hub ausente' }, () => {
  const hub = readFileSync(new URL('js/data/moldes-registro.js', HUB), 'utf8').replace(/\r\n/g, '\n')
  const copia = readFileSync(new URL('../src/demo/moldes-registro.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
  const corpo = copia.slice(copia.indexOf('// Fonte única de verdade'))
  assert.equal(corpo, hub)
})

test('trechos copiados do registro de sessão não divergiram do Hub', { skip: !hubDisponivel && 'cognita-hub ausente' }, () => {
  const hub = readFileSync(new URL('js/pages/tutor/sessoes.js', HUB), 'utf8').replace(/\r\n/g, '\n')
  const copia = readFileSync(new URL('../src/demo/registro-sessao.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
  const trecho = (src, inicio, fim) => {
    const a = src.indexOf(inicio)
    assert.ok(a >= 0, `marcador ausente: ${inicio}`)
    const b = src.indexOf(fim, a)
    assert.ok(b > a, `fim ausente: ${fim}`)
    return src.slice(a, b)
  }
  for (const [ini, fim] of [
    ['function composeFamilySummary', "return [primeira, segunda, terceira]"],
    ['function fraseAtividades', 'return `das ${titulos.length}'],
    ["{ val: 'bem', label: 'Participou bem' }", ']'],
  ]) {
    assert.equal(trecho(copia, ini, fim).replace(/^export /, ''), trecho(hub, ini, fim), ini)
  }
})
