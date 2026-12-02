// Modo defesa: catálogo, modelo de estado, protocolo e teclas (sem DOM).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PAINEIS, TELAS, telaPorId, painelPorNumero } from '../src/defense/catalogo.js'
import { reduce, restaurar, INICIAL, MOTIVOS } from '../src/defense/modelo.js'
import { valida, mensagem, criarRegistro, criarPortaoDeEstado, VERSAO } from '../src/defense/protocolo.js'
import { comandoDaTecla } from '../src/defense/teclas.js'
import { CATALOG } from '../src/scenes/catalog.js'
import { bindKeyboard } from '../src/engine/navigation.js'

const FIM = { atEnd: true, enabled: true }
const MEIO = { atEnd: false, enabled: true }

test('catálogo da defesa fica fora das batidas do pitch (e o pitch termina em closing.purpose)', () => {
  const batidas = CATALOG.flatMap((s) => s.beats.map((b) => b.id))
  // V2: a contagem de batidas muda a cada cena reconstruída; o que a defesa
  // exige é estar fora do pitch e entrar só na última batida.
  assert.equal(batidas.at(-1), 'closing.purpose')
  for (const t of TELAS) assert.ok(!batidas.includes(t.id), `${t.id} colide com uma batida`)
  assert.ok(!CATALOG.some((s) => s.id === 'defense' || s.id === 'defesa'))
})

test('painéis 1–6 na ordem pedida; só Financeiro, Riscos e Concorrentes prontos', () => {
  assert.deepEqual(PAINEIS.map((p) => [p.n, p.id]), [[1, 'financeiro'], [2, 'riscos'], [3, 'pesquisa'], [4, 'concorrentes'], [5, 'produto'], [6, 'seguranca']])
  assert.deepEqual(PAINEIS.filter((p) => p.status === 'pronto').map((p) => p.id), ['financeiro', 'riscos', 'concorrentes'])
  for (const p of PAINEIS.filter((x) => x.status !== 'pronto')) {
    assert.equal(p.telas.length, 0, `${p.id} reservado não pode ter telas`)
    assert.ok(p.planejado, `${p.id} reservado precisa dizer o que está previsto`)
  }
  assert.ok(TELAS.every((t) => t.painel !== 'pesquisa' && t.painel !== 'produto' && t.painel !== 'seguranca'))
})

test('cada tela tem ID único, código, perguntas, orientação e fonte', () => {
  const ids = TELAS.map((t) => t.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const t of TELAS) {
    assert.match(t.codigo, /^[1-6]\.\d$/)
    assert.ok(t.perguntas.length >= 2 && t.orientacao.length >= 2 && t.fonte && t.titulo && t.rotulo, t.id)
  }
  assert.deepEqual(PAINEIS.find((p) => p.id === 'financeiro').telas.map((t) => t.id), ['fin.fluxo', 'fin.cotas', 'fin.tutor', 'fin.sensibilidade', 'fin.planob', 'fin.limites', 'fin.cronograma', 'fin.legado'])
  // O histórico v2.2 é a ÚLTIMA tela e se declara histórico.
  assert.match(telaPorId('fin.legado').titulo, /v2\.2/)
  assert.ok(telaPorId('fin.legado').orientacao.some((o) => /não é o modelo vigente/.test(o)))
})

test('as orientações não usam linguagem de resultado comprovado nem de parceria fechada', () => {
  const texto = TELAS.flatMap((t) => [t.titulo, ...t.orientacao]).join(' ').toLowerCase()
  for (const proibido of ['comprovad', 'garantid', 'parceria firmada', 'contratado com', 'clientes atuais pagantes', 'melhor que']) {
    assert.ok(!texto.includes(proibido), `"${proibido}" na orientação`)
  }
})

test('entrar: só no encerramento e com a defesa habilitada', () => {
  assert.deepEqual(reduce(INICIAL, { type: 'enter' }, MEIO), { ok: false, state: INICIAL, changed: false, reason: 'fora-do-encerramento' })
  assert.equal(reduce(INICIAL, { type: 'enter' }, { atEnd: true, enabled: false }).reason, 'desabilitada')
  const r = reduce(INICIAL, { type: 'enter' }, FIM)
  assert.ok(r.ok && r.changed)
  assert.deepEqual(r.state, { active: true, live: null }) // repouso: o telão segue no encerramento
  // Repetir é inofensivo.
  assert.deepEqual(reduce(r.state, { type: 'enter' }, FIM), { ok: true, state: r.state, changed: false })
})

test('exibir, recolher e sair; painel reservado e tela inexistente nunca vão ao telão', () => {
  let s = reduce(INICIAL, { type: 'enter' }, FIM).state
  s = reduce(s, { type: 'show', tela: 'risk.matriz' }, FIM).state
  assert.deepEqual(s, { active: true, live: 'risk.matriz' })
  assert.equal(reduce(s, { type: 'show', tela: 'risk.matriz' }, FIM).changed, false)
  assert.equal(reduce(s, { type: 'show', tela: 'pesquisa.ruake' }, FIM).reason, 'tela-indisponivel')
  assert.equal(reduce(s, { type: 'painel', n: 3 }, FIM).reason, 'painel-reservado')
  assert.equal(reduce(s, { type: 'painel', n: 9 }, FIM).reason, 'painel-inexistente')
  assert.equal(reduce(s, { type: 'painel', n: 4 }, FIM).state.live, 'comp.alternativas')
  assert.deepEqual(reduce(s, { type: 'rest' }, FIM).state, { active: true, live: null })
  // Sair é sempre permitido (mesmo se o contexto mudasse) e zera a defesa.
  assert.deepEqual(reduce(s, { type: 'exit' }, MEIO).state, INICIAL)
  // Sem entrar, nada é exibido.
  assert.equal(reduce(INICIAL, { type: 'show', tela: 'fin.fluxo' }, FIM).reason, 'inativa')
})

test('passo →/← percorre as telas prontas em ordem, sem dar a volta', () => {
  let s = reduce(INICIAL, { type: 'enter' }, FIM).state
  const vistos = []
  for (let i = 0; i < TELAS.length + 3; i += 1) { s = reduce(s, { type: 'step', delta: 1 }, FIM).state; vistos.push(s.live) }
  assert.deepEqual(vistos.slice(0, TELAS.length), TELAS.map((t) => t.id))
  assert.equal(s.live, TELAS.at(-1).id) // preso no fim
  s = reduce({ active: true, live: TELAS[0].id }, { type: 'step', delta: -1 }, FIM).state
  assert.equal(s.live, null) // antes da primeira: repouso
  assert.equal(reduce(s, { type: 'step', delta: -1 }, FIM).changed, false)
})

test('restaurar estado salvo valida o conteúdo', () => {
  assert.deepEqual(restaurar(JSON.stringify({ active: true, live: 'fin.cotas' })), { active: true, live: 'fin.cotas' })
  assert.deepEqual(restaurar(JSON.stringify({ active: true, live: 'nao.existe' })), { active: true, live: null })
  assert.deepEqual(restaurar('{quebrado'), INICIAL)
  assert.deepEqual(restaurar(null), INICIAL)
  assert.deepEqual(restaurar(JSON.stringify({ active: false, live: 'fin.cotas' })), INICIAL)
  // Telas antigas (v2.2) salvas no navegador não voltam ao telão.
  assert.deepEqual(restaurar(JSON.stringify({ active: true, live: 'fin.custos' })), { active: true, live: null })
  for (const k of ['desabilitada', 'fora-do-encerramento', 'painel-reservado']) assert.ok(MOTIVOS[k])
})

test('protocolo: só mensagens bem-formadas da versão atual', () => {
  const cmd = mensagem('cmd', 'controle', 'c1', { cmdId: 'x', cmd: { type: 'show', tela: 'fin.fluxo' } })
  assert.equal(cmd.v, VERSAO)
  assert.ok(valida(cmd))
  assert.ok(valida(mensagem('hello', 'controle', 'c1')))
  assert.ok(valida(mensagem('state', 'palco', 'p1', { rev: 3, state: {} })))
  assert.ok(!valida({ ...cmd, v: 0 }))
  assert.ok(!valida({ ...cmd, cmd: { type: 'next' } })) // a central não navega o pitch
  assert.ok(!valida({ ...cmd, cmdId: undefined }))
  assert.ok(!valida(mensagem('state', 'palco', 'p1', { rev: 1.5, state: {} })))
  assert.ok(!valida(null) && !valida('oi') && !valida({ v: 1, kind: 'hello' }))
})

test('protocolo: comando repetido é reconhecido; registro tem limite', () => {
  const r = criarRegistro(3)
  assert.equal(r.visto('a'), undefined)
  r.anotar('a', { ok: true }); r.anotar('b', { ok: true }); r.anotar('c', { ok: false, reason: 'inativa' })
  assert.deepEqual(r.visto('c'), { ok: false, reason: 'inativa' })
  r.anotar('d', { ok: true })
  assert.equal(r.tamanho, 3)
  assert.equal(r.visto('a'), undefined) // o mais antigo saiu
})

test('protocolo: a central descarta estado antigo e aceita palco recarregado', () => {
  const p = criarPortaoDeEstado()
  assert.ok(p.aceita({ sender: 'palco-1', rev: 5 }))
  assert.ok(!p.aceita({ sender: 'palco-1', rev: 4 }))
  assert.ok(!p.aceita({ sender: 'palco-1', rev: 5 }))
  assert.ok(p.aceita({ sender: 'palco-1', rev: 6 }))
  assert.ok(p.aceita({ sender: 'palco-2', rev: 1 })) // reload: novo palco, rev recomeça
  p.esquecer()
  assert.ok(p.aceita({ sender: 'palco-2', rev: 1 }))
})

test('teclas: fora da defesa só o D; dentro, navegação de emergência', () => {
  assert.deepEqual(comandoDaTecla('d', { active: false }), { type: 'enter' })
  assert.equal(comandoDaTecla('ArrowRight', { active: false }), null)
  assert.equal(comandoDaTecla('1', { active: false }), null)
  assert.deepEqual(comandoDaTecla('D', { active: true }), { type: 'exit' })
  assert.deepEqual(comandoDaTecla('PageDown', { active: true }), { type: 'step', delta: 1 })
  assert.deepEqual(comandoDaTecla('ArrowLeft', { active: true }), { type: 'step', delta: -1 })
  assert.deepEqual(comandoDaTecla('2', { active: true }), { type: 'painel', n: 2 })
  assert.deepEqual(comandoDaTecla('Escape', { active: true }), { type: 'rest', clearBlackout: true })
  assert.deepEqual(comandoDaTecla('b', { active: true }), { type: 'blackout' })
  assert.equal(comandoDaTecla('x', { active: true }), null)
  assert.equal(painelPorNumero(1).id, 'financeiro')
  assert.ok(telaPorId('comp.matriz'))
})

test('teclado do pitch fica suspenso durante a defesa (e volta ao sair)', () => {
  const handlers = []
  const win = { addEventListener: (_, h) => handlers.push(h), removeEventListener() {} }
  const cmds = []
  let suspenso = true
  bindKeyboard({ dispatch: (c) => cmds.push(c.type), suspended: () => suspenso, win, now: (() => { let t = 0; return () => (t += 1000) })() })
  const tecla = (key) => handlers[0]({ key, target: null, preventDefault() {}, repeat: false })
  tecla('ArrowRight'); tecla('Home'); tecla('3'); tecla('Enter')
  assert.deepEqual(cmds, [])
  suspenso = false
  tecla('ArrowRight')
  assert.deepEqual(cmds, ['next'])
})

test('documentação: modo defesa registrado no IMPLEMENTACAO.md', () => {
  const doc = readFileSync(new URL('../docs/IMPLEMENTACAO.md', import.meta.url), 'utf8')
  assert.ok(doc.includes('## Modo defesa'), 'seção do modo defesa')
  for (const t of TELAS) assert.ok(doc.includes(t.id), `${t.id} documentada`)
})
