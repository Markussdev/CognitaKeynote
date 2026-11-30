// Protocolo palco ↔ central de defesa (BroadcastChannel, mesma origem).
// Puro, testado em tests/defesa.test.mjs.
//
// O PALCO é a fonte autoritativa: a central só pede; o palco aplica e
// anuncia o estado. Mensagens:
//
//   central → palco
//     { v, kind: 'hello', from: 'controle', sender }
//         pedido de estado (handshake e batimento a cada ~1,5 s)
//     { v, kind: 'cmd', from: 'controle', sender, cmdId, cmd }
//         cmd = { type: 'enter' | 'exit' | 'rest' | 'show', tela? }
//   palco → central
//     { v, kind: 'state', from: 'palco', sender, rev, state }
//         a cada mudança, na partida e em resposta ao hello
//     { v, kind: 'ack', from: 'palco', sender, cmdId, ok, reason, duplicate }
//     { v, kind: 'bye', from: 'palco', sender }   (palco fechando)
//
// Idempotência: cada comando tem um cmdId único; o palco guarda os últimos
// e responde a uma repetição sem reaplicar. `rev` cresce a cada estado do
// mesmo palco; a central descarta estados antigos (fora de ordem) e aceita
// qualquer `rev` de um palco novo (reload troca o `sender`).

export const CANAL = 'cognita-keynote-defesa'
export const VERSAO = 1
const KINDS = new Set(['hello', 'cmd', 'state', 'ack', 'bye'])
const CMDS = new Set(['enter', 'exit', 'rest', 'show'])

export function novoId(prefixo = '') {
  const rnd = (globalThis.crypto?.randomUUID?.() || `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`)
  return `${prefixo}${rnd}`
}

export function mensagem(kind, from, sender, extra = {}) {
  return { v: VERSAO, kind, from, sender, ...extra }
}

// Aceita só mensagens bem-formadas da versão atual (o canal é da mesma
// origem, mas outra aba antiga aberta não pode confundir o palco).
export function valida(msg) {
  if (!msg || typeof msg !== 'object' || msg.v !== VERSAO || !KINDS.has(msg.kind)) return false
  if (typeof msg.sender !== 'string' || !msg.sender) return false
  if (msg.kind === 'cmd') return typeof msg.cmdId === 'string' && !!msg.cmd && CMDS.has(msg.cmd.type)
  if (msg.kind === 'state') return Number.isInteger(msg.rev) && !!msg.state
  return true
}

// Registro dos comandos já aplicados (limite fixo, os mais antigos saem).
export function criarRegistro(limite = 200) {
  const vistos = new Map()
  return {
    visto: (cmdId) => vistos.get(cmdId),
    anotar(cmdId, resultado) {
      vistos.set(cmdId, resultado)
      if (vistos.size > limite) vistos.delete(vistos.keys().next().value)
    },
    get tamanho() { return vistos.size },
  }
}

// Filtro de estados na central: um palco por vez; `rev` só cresce.
export function criarPortaoDeEstado() {
  let sender = null
  let rev = -1
  return {
    aceita(msg) {
      if (msg.sender !== sender) { sender = msg.sender; rev = msg.rev; return true }
      if (msg.rev <= rev) return false
      rev = msg.rev
      return true
    },
    esquecer() { sender = null; rev = -1 },
  }
}
