// Central de defesa (janela privada do operador, controle.html). Nunca vai
// ao telão. Selecionar uma tela só muda a PRÉVIA local; o telão só muda ao
// clicar em "Exibir no telão". O palco é a fonte autoritativa: a central
// pede (cmd) e desenha o estado que o palco anuncia (state).
import '../styles/tokens.css'
import '../styles/typography.css'
import '../styles/components.css'
import './controle.css'
import { PAINEIS, TELAS, telaPorId, painelPorId } from './catalogo.js'
import { CANAL, mensagem, valida, novoId, criarPortaoDeEstado } from './protocolo.js'
import { criarTela } from './paineis/index.js'

const sender = novoId('controle-')
const portao = criarPortaoDeEstado()
const HELLO_MS = 1500
const OFFLINE_MS = 4000
const RETRY_MS = 1200
const RETRIES = 2

let remoto = null        // último estado anunciado pelo palco
let vistoEm = -Infinity  // performance.now() do último estado
let painelSel = 'financeiro'
let telaSel = 'fin.fluxo'
let busca = ''
const pendentes = new Map() // cmdId → { msg, tentativas, timer, rotulo }

let canal = null
try { canal = new BroadcastChannel(CANAL) } catch { canal = null }

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const conectado = () => performance.now() - vistoEm < OFFLINE_MS && !!remoto
const ativa = () => conectado() && !!remoto?.defense?.active
const aoVivo = () => (ativa() ? remoto.defense.live : null)

// ── Estrutura fixa ──────────────────────────────────────────────────
const app = document.getElementById('app')
app.innerHTML = `
  <header class="ctl-top">
    <div class="ctl-marca"><b>Central de defesa</b><span>privada · não aparece no telão</span></div>
    <div class="ctl-status" data-ref="status"></div>
    <div class="ctl-acoes" data-ref="acoes"></div>
  </header>
  <main class="ctl-main">
    <nav class="ctl-nav">
      <label class="ctl-busca"><span>Buscar pergunta ou assunto</span><input type="search" data-ref="busca" placeholder="ex.: imposto, Jade" autocomplete="off" spellcheck="false"></label>
      <div class="ctl-paineis" data-ref="paineis"></div>
    </nav>
    <section class="ctl-lista" data-ref="lista" aria-live="polite"></section>
    <aside class="ctl-lado">
      <div class="ctl-bloco">
        <p class="ctl-rot">No telão agora</p>
        <div class="ctl-tv ctl-tv--live" data-ref="tvLive"></div>
        <p class="ctl-tv-nome" data-ref="liveNome"></p>
        <button type="button" class="ctl-btn" data-ref="recolher">Recolher · voltar ao encerramento</button>
      </div>
      <div class="ctl-bloco">
        <p class="ctl-rot">Prévia da seleção <i>(só nesta janela)</i></p>
        <div class="ctl-tv" data-ref="tvSel"></div>
        <p class="ctl-tv-nome" data-ref="selNome"></p>
        <button type="button" class="ctl-btn ctl-btn--exibir" data-ref="exibir">Exibir no telão</button>
        <p class="ctl-dica" data-ref="dica"></p>
      </div>
    </aside>
  </main>
  <footer class="ctl-rodape">
    <b>Sem esta janela?</b> No telão, no encerramento: <kbd>D</kbd> entra · <kbd>1</kbd> Financeiro · <kbd>2</kbd> Riscos · <kbd>4</kbd> Concorrentes · <kbd>→</kbd> <kbd>←</kbd> telas · <kbd>Esc</kbd> encerramento · <kbd>D</kbd> sai.
    Exibe na hora, sem prévia.
  </footer>
  <div class="ctl-aviso" data-ref="aviso" role="status"></div>`
const ref = {}
app.querySelectorAll('[data-ref]').forEach((n) => { ref[n.dataset.ref] = n })

// ── Prévias: a mesma peça do palco, em escala ───────────────────────
function criarTV(host) {
  const palco = document.createElement('div')
  palco.className = 'ctl-tv-palco'
  host.appendChild(palco)
  let chave = null
  const ajustar = () => { palco.style.transform = `scale(${host.clientWidth / 1920})` }
  new ResizeObserver(ajustar).observe(host)
  ajustar()
  return {
    // Reconstrói só quando muda o que é mostrado (tela ou texto de vazio).
    mostrar(id, vazio = '') {
      const nova = id ? `tela:${id}` : `vazio:${vazio}`
      if (nova === chave) return
      chave = nova
      palco.replaceChildren()
      if (id) palco.appendChild(criarTela(id))
      else palco.innerHTML = `<div class="ctl-tv-vazio">${esc(vazio)}</div>`
    },
  }
}
const tvLive = criarTV(ref.tvLive)
const tvSel = criarTV(ref.tvSel)

// ── Busca nas perguntas, títulos e orientações ──────────────────────
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const INDICE = TELAS.map((t) => ({ id: t.id, texto: norm([t.titulo, t.rotulo, painelPorId(t.painel).titulo, ...t.perguntas, ...t.orientacao].join(' ')) }))
function resultados(q) {
  const termos = norm(q).split(/\s+/).filter(Boolean)
  return INDICE.filter((x) => termos.every((t) => x.texto.includes(t))).map((x) => telaPorId(x.id))
}

// ── Desenho ─────────────────────────────────────────────────────────
function desenharStatus() {
  const on = conectado()
  const p = remoto?.pitch
  const onde = !on ? 'Abra o telão (index.html) nesta mesma máquina e navegador.'
    : ativa() ? 'Defesa ativa' : p?.atEnd ? 'Pitch no encerramento' : `Pitch em andamento · ${esc(p?.beatId || '')}`
  ref.status.innerHTML = `<span class="ctl-led ${on ? 'on' : ''}"></span><b>${on ? 'Telão conectado' : 'Telão sem conexão'}</b><span>${onde}</span>`
  ref.status.dataset.estado = !on ? 'off' : ativa() ? 'defesa' : 'pitch'
  const podeEntrar = on && !ativa() && !!p?.atEnd && remoto.enabled
  const motivo = !on ? '' : !remoto.enabled ? 'Defesa desligada no telão (?defesa=off)' : !p?.atEnd ? 'Disponível no encerramento (End no telão)' : ''
  ref.acoes.innerHTML = ativa()
    ? '<button type="button" class="ctl-btn" data-acao="sair">Sair da defesa · voltar ao pitch</button>'
    : `<button type="button" class="ctl-btn ctl-btn--entrar" data-acao="entrar" ${podeEntrar ? '' : 'disabled'}>Entrar na defesa</button>${motivo ? `<span class="ctl-motivo">${esc(motivo)}</span>` : ''}`
}

function desenharPaineis() {
  ref.paineis.innerHTML = PAINEIS.map((p) => `
    <button type="button" class="ctl-painel${p.id === painelSel && !busca ? ' sel' : ''}${p.status !== 'pronto' ? ' reservado' : ''}" data-painel="${p.id}">
      <span class="n">${p.n}</span><b>${esc(p.titulo)}</b>
      <small>${p.status === 'pronto' ? `${p.telas.length} telas` : 'reservado'}</small>
    </button>`).join('')
}

function cartao(t) {
  const live = aoVivo() === t.id
  return `
    <article class="ctl-tela${t.id === telaSel ? ' sel' : ''}${live ? ' live' : ''}" data-tela="${t.id}" tabindex="0">
      <header><span class="cod">${t.codigo}</span><h3>${esc(t.titulo)}</h3>${live ? '<span class="ctl-nolive">no telão</span>' : ''}</header>
      <div class="ctl-tela-corpo">
        <div><p class="ctl-rot">Perguntas prováveis</p><ul class="perg">${t.perguntas.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div>
        <div><p class="ctl-rot">Orientação</p><ul class="ori">${t.orientacao.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div>
      </div>
      <p class="ctl-fonte">Fonte: ${esc(t.fonte)}</p>
    </article>`
}

function desenharLista() {
  if (busca.trim()) {
    const r = resultados(busca)
    ref.lista.innerHTML = `<h2 class="ctl-h2">${r.length} tela${r.length === 1 ? '' : 's'} para “${esc(busca.trim())}”</h2>${r.map(cartao).join('') || '<p class="ctl-vazio">Nada encontrado. Responder verbalmente.</p>'}`
    return
  }
  const p = painelPorId(painelSel)
  if (p.status !== 'pronto') {
    ref.lista.innerHTML = `
      <h2 class="ctl-h2">${p.n} · ${esc(p.titulo)} <small>reservado</small></h2>
      <div class="ctl-reservado"><p><b>Ainda não preparado.</b> Nada deste painel vai ao telão.</p><p>Previsto: ${esc(p.planejado)}</p><p>Responder verbalmente.</p></div>`
    return
  }
  ref.lista.innerHTML = `<h2 class="ctl-h2">${p.n} · ${esc(p.titulo)} <small>${p.telas.length} telas</small></h2>${TELAS.filter((t) => t.painel === p.id).map(cartao).join('')}`
}

function desenharLado() {
  const live = aoVivo()
  tvLive.mostrar(live, !conectado() ? 'sem conexão com o telão' : ativa() ? 'Encerramento do pitch (repouso)' : 'Pitch · a defesa não está ativa')
  ref.liveNome.textContent = live ? `${telaPorId(live).codigo} · ${telaPorId(live).titulo}` : ''
  ref.recolher.disabled = !live
  const t = telaPorId(telaSel)
  tvSel.mostrar(t?.id || null, 'Selecione uma tela')
  ref.selNome.textContent = t ? `${t.codigo} · ${t.titulo}` : ''
  const jaNoTelao = !!t && live === t.id
  ref.exibir.disabled = !t || !ativa() || jaNoTelao
  ref.dica.textContent = !conectado() ? 'Telão sem conexão.' : !ativa() ? 'Entre na defesa para exibir.' : jaNoTelao ? 'Esta tela já está no telão.' : 'O telão só muda ao clicar.'
}

function desenhar() { desenharStatus(); desenharPaineis(); desenharLista(); desenharLado() }

let avisoTimer = null
function avisar(texto) {
  ref.aviso.textContent = texto
  ref.aviso.classList.add('on')
  clearTimeout(avisoTimer)
  avisoTimer = setTimeout(() => ref.aviso.classList.remove('on'), 3500)
}

// ── Canal ───────────────────────────────────────────────────────────
function enviar(cmd, rotulo) {
  if (!canal) { avisar('Este navegador não tem BroadcastChannel: use as teclas no telão.'); return }
  const cmdId = novoId('cmd-')
  const msg = mensagem('cmd', 'controle', sender, { cmdId, cmd })
  const p = { msg, tentativas: 0, rotulo, timer: null }
  // Sem resposta? Reenvia o MESMO cmdId: o palco aplica uma vez só.
  const tentar = () => {
    if (!pendentes.has(cmdId)) return
    if (p.tentativas > RETRIES) { pendentes.delete(cmdId); avisar(`Sem resposta do telão: ${rotulo}.`); return }
    p.tentativas += 1
    canal.postMessage(msg)
    p.timer = setTimeout(tentar, RETRY_MS)
  }
  pendentes.set(cmdId, p)
  tentar()
}

if (canal) {
  canal.onmessage = (ev) => {
    const msg = ev.data
    if (!valida(msg) || msg.from !== 'palco') return
    if (msg.kind === 'state') {
      if (!portao.aceita(msg)) return
      const mudou = JSON.stringify(msg.state) !== JSON.stringify(remoto)
      const voltou = !conectado()
      remoto = msg.state
      vistoEm = performance.now()
      // O batimento repete o mesmo estado: só redesenha se algo mudou (não
      // rouba o foco nem a rolagem da lista a cada 1,5 s).
      if (mudou || voltou) desenhar()
    } else if (msg.kind === 'ack') {
      const p = pendentes.get(msg.cmdId)
      if (!p) return
      clearTimeout(p.timer)
      pendentes.delete(msg.cmdId)
      if (!msg.ok) avisar(msg.motivo || 'O telão recusou o comando.')
    } else if (msg.kind === 'bye') {
      vistoEm = -Infinity
      portao.esquecer()
      desenhar()
    }
  }
  const ola = () => canal.postMessage(mensagem('hello', 'controle', sender))
  ola()
  setInterval(ola, HELLO_MS)
}
// Queda de conexão aparece mesmo sem mensagens novas.
let estavaConectado = false
setInterval(() => { if (conectado() !== estavaConectado) { estavaConectado = conectado(); desenhar() } }, 500)

// ── Interação ───────────────────────────────────────────────────────
function selecionar(id) {
  const t = telaPorId(id)
  if (!t) return
  telaSel = id
  // Fora da busca, a lista acompanha o painel da tela escolhida (perguntas e
  // orientação dela ficam visíveis).
  if (!busca.trim()) painelSel = t.painel
  desenharPaineis()
  desenharLista()
  desenharLado()
  ref.lista.querySelector(`[data-tela="${id}"]`)?.scrollIntoView({ block: 'nearest' })
}

ref.paineis.addEventListener('click', (e) => {
  const b = e.target.closest('[data-painel]')
  if (!b) return
  painelSel = b.dataset.painel
  busca = ''
  ref.busca.value = ''
  const primeira = TELAS.find((t) => t.painel === painelSel)
  if (primeira) telaSel = primeira.id
  desenhar()
})
ref.lista.addEventListener('click', (e) => {
  const c = e.target.closest('[data-tela]')
  if (c) selecionar(c.dataset.tela)
})
ref.lista.addEventListener('keydown', (e) => {
  const c = e.target.closest('[data-tela]')
  if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selecionar(c.dataset.tela) }
})
ref.busca.addEventListener('input', () => {
  busca = ref.busca.value
  const r = busca.trim() ? resultados(busca) : []
  if (r.length && !r.some((t) => t.id === telaSel)) telaSel = r[0].id
  desenhar()
})
ref.busca.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { ref.busca.value = ''; busca = ''; desenhar() }
})
// ↑/↓ percorrem as telas da lista atual (também com o cursor na busca).
document.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
  const ids = [...ref.lista.querySelectorAll('[data-tela]')].map((n) => n.dataset.tela)
  if (!ids.length) return
  e.preventDefault()
  const i = ids.indexOf(telaSel)
  selecionar(ids[Math.max(0, Math.min(ids.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))] || ids[0])
})
ref.exibir.addEventListener('click', () => {
  const t = telaPorId(telaSel)
  if (t) enviar({ type: 'show', tela: t.id }, `exibir ${t.codigo}`)
})
ref.recolher.addEventListener('click', () => enviar({ type: 'rest' }, 'recolher'))
ref.acoes.addEventListener('click', (e) => {
  const a = e.target.closest('[data-acao]')?.dataset.acao
  if (a === 'entrar') enviar({ type: 'enter' }, 'entrar na defesa')
  if (a === 'sair') enviar({ type: 'exit' }, 'sair da defesa')
})

desenhar()

// Ganchos para o teste de fumaça (sem efeito na operação).
window.__controle = {
  get remoto() { return remoto },
  get conectado() { return conectado() },
  get selecionada() { return telaSel },
  selecionar,
  enviar,
  get pendentes() { return pendentes.size },
}
