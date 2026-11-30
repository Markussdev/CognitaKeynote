// Modo defesa no PALCO. Fonte autoritativa do estado da defesa; o pitch
// (presenter) continua sendo a fonte única de {sceneId, beatId} e nunca é
// alterado daqui, exceto ao sair (garante o encerramento).
//
//   - Camada própria (#defense-layer) acima das cenas e abaixo da tela
//     preta. Em repouso fica vazia e transparente: o telão continua no
//     encerramento — entrar na defesa não muda nada que a banca veja.
//   - Teclado: fora da defesa só o D (no encerramento); dentro, o teclado
//     do pitch é suspenso (main.js) e valem as teclas de emergência
//     (teclas.js).
//   - Central privada (controle.html) por BroadcastChannel: o palco
//     responde ao hello, aplica comandos uma vez só (cmdId) e anuncia cada
//     mudança. Sem canal (navegador antigo, file://), a navegação direta
//     pelo teclado continua funcionando.
//   - sessionStorage guarda {active, live} desta aba: reload do palco volta
//     à mesma tela.
import './defense.css'
import { gsap, motionPrefs, MOTION } from '../engine/timeline.js'
import { reduce, restaurar, INICIAL, MOTIVOS } from './modelo.js'
import { comandoDaTecla, TECLAS_DE_PASSO } from './teclas.js'
import { CANAL, mensagem, valida, criarRegistro, novoId } from './protocolo.js'
import { criarTela } from './paineis/index.js'

const CHAVE = 'cognita-keynote:defesa'
const MIN_GAP_MS = 180 // passadores que disparam duas vezes seguidas

function lerArmazenado(storage) {
  try { return restaurar(storage?.getItem(CHAVE)) } catch { return INICIAL }
}
function gravar(storage, state) {
  try { storage?.setItem(CHAVE, JSON.stringify(state)) } catch {}
}

export function mountDefense({
  stage, presenter, blackout, toggleFullscreen,
  enabled = true,
  win = window,
  storage = (() => { try { return win.sessionStorage } catch { return null } })(),
  now = () => performance.now(),
}) {
  const layer = document.createElement('div')
  layer.id = 'defense-layer'
  layer.setAttribute('aria-live', 'polite')
  stage.insertBefore(layer, blackout.el)

  const sender = novoId('palco-')
  const registro = criarRegistro()
  let state = INICIAL
  let rev = 0
  let atual = null    // { id, el } tela no telão
  let saindo = null   // tela em fade-out
  let fade = null
  let lastNav = -Infinity

  let canal = null
  try { canal = typeof BroadcastChannel === 'function' ? new BroadcastChannel(CANAL) : null } catch { canal = null }

  const ctx = () => {
    const p = presenter.state
    return { atEnd: !!p && p.index === presenter.nav.last, enabled }
  }

  function snapshot() {
    const p = presenter.state
    return {
      enabled,
      defense: { ...state },
      pitch: p ? { beatId: p.beatId, index: p.index, total: presenter.nav.count, atEnd: p.index === presenter.nav.last } : null,
    }
  }

  function anunciar() {
    rev += 1
    try { canal?.postMessage(mensagem('state', 'palco', sender, { rev, state: snapshot() })) } catch {}
  }

  // ── Render: só a tela ao vivo; repouso = camada vazia ──────────────
  function pararMovimento() {
    if (fade) { fade.kill(); fade = null }
    if (saindo) { saindo.el.remove(); saindo = null }
    if (atual) gsap.set(atual.el, { autoAlpha: 1 })
  }

  function render(animate) {
    const alvo = state.active ? state.live : null
    if ((atual?.id ?? null) === alvo) return
    pararMovimento()
    const anterior = atual
    atual = alvo ? { id: alvo, el: criarTela(alvo) } : null
    if (atual) layer.appendChild(atual.el)
    layer.classList.toggle('on', !!atual)
    const anima = animate && !motionPrefs.reduced
    if (!anima) { anterior?.el.remove(); return }
    saindo = anterior
    fade = gsap.timeline({ onComplete: () => { saindo?.el.remove(); saindo = null; fade = null } })
    if (atual) {
      fade.fromTo(atual.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast, ease: 'none' })
    } else if (anterior) {
      // Recolher: a camada continua visível até o fade terminar.
      layer.classList.add('on')
      fade.to(anterior.el, { autoAlpha: 0, duration: MOTION.fast, ease: 'none' })
      fade.eventCallback('onComplete', () => { saindo?.el.remove(); saindo = null; fade = null; if (!atual) layer.classList.remove('on') })
    }
  }

  // ── Comandos (teclado, central, testes) ────────────────────────────
  function dispatch(cmd, { animate = true } = {}) {
    const antes = state
    const res = reduce(state, cmd, ctx())
    if (!res.ok) {
      if (cmd.type === 'enter' && res.reason === 'fora-do-encerramento') console.info('[defesa] D só funciona no encerramento do pitch.')
      return res
    }
    if (!res.changed) return res
    state = res.state
    render(animate)
    gravar(storage, state)
    // Saída segura: o pitch continua (ou volta) no encerramento.
    if (antes.active && !state.active && !ctx().atEnd) presenter.dispatch({ type: 'last' })
    anunciar()
    return res
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const cmd = comandoDaTecla(e.key, { active: state.active })
    if (!cmd) return
    if (!state.active && cmd.type === 'enter' && !ctx().atEnd) return // D fora do encerramento: nada acontece
    e.preventDefault()
    if (e.repeat) return // tecla segurada nunca alterna nem navega
    if (cmd.type === 'blackout') { blackout.toggle(); return }
    if (cmd.type === 'fullscreen') { toggleFullscreen?.(); return }
    if (TECLAS_DE_PASSO.has(e.key)) {
      const t = now()
      if (t - lastNav < MIN_GAP_MS) return
      lastNav = t
    }
    if (cmd.clearBlackout) blackout.clear()
    dispatch(cmd)
  }

  function onMessage(ev) {
    const msg = ev.data
    if (!valida(msg) || msg.from !== 'controle') return
    if (msg.kind === 'hello') { anunciar(); return }
    if (msg.kind !== 'cmd') return
    const ja = registro.visto(msg.cmdId)
    const res = ja || dispatch(msg.cmd)
    if (!ja) registro.anotar(msg.cmdId, { ok: res.ok, reason: res.reason || null })
    try {
      canal.postMessage(mensagem('ack', 'palco', sender, {
        cmdId: msg.cmdId, ok: res.ok, reason: res.reason || null, motivo: res.reason ? MOTIVOS[res.reason] : null, duplicate: !!ja,
      }))
    } catch {}
    if (ja) anunciar() // a central pode ter perdido o estado
  }

  function onHide() {
    try { canal?.postMessage(mensagem('bye', 'palco', sender)) } catch {}
  }

  // Estado salvo desta aba (reload no meio da arguição). Só vale se o pitch
  // estiver no encerramento — é onde a defesa sempre começa.
  const salvo = lerArmazenado(storage)
  if (salvo.active && ctx().atEnd && enabled) {
    state = salvo
    render(false)
  } else if (salvo.active) {
    gravar(storage, INICIAL)
  }

  win.addEventListener('keydown', onKey)
  win.addEventListener('pagehide', onHide)
  if (canal) canal.onmessage = onMessage
  anunciar()

  return {
    get active() { return state.active },
    get state() { return { ...state } },
    get busy() { return !!fade },
    get canal() { return !!canal },
    snapshot,
    dispatch,
    // O pitch mudou de batida: a central mostra onde o telão está.
    pitchChanged() { anunciar() },
    settle() { if (fade) fade.progress(1) },
    destroy() {
      pararMovimento()
      win.removeEventListener('keydown', onKey)
      win.removeEventListener('pagehide', onHide)
      try { canal?.close() } catch {}
      layer.remove()
    },
  }
}
