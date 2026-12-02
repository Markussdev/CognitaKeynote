// Presenter — FONTE ÚNICA DE VERDADE da posição {sceneId, beatId}.
//
// Contrato de cena (src/scenes/*/index.js):
//   create({ root, stage, scene, motion }) => instância com
//     enter(beatId, { from, animate }) => Timeline pausada | null
//       - SEMPRE deixa o DOM no estado exato de beatId ao final;
//       - animate=false: aplica o estado final na hora (voltar, salto,
//         reload, reduced-motion) — nada depende de callback de timeline;
//       - animate=true: aplica primeiro o estado de `from` (ou o estado
//         "antes da cena" se from=null) e anima até beatId.
//     destroy() — remove listeners, tweens, timers e DOM.
//
// Regras de navegação:
//   - avançar uma batida = anima (se o movimento estiver liberado);
//   - voltar, saltar, reload = estado final direto, determinístico;
//   - comando durante transição: a transição em curso é interrompida e o
//     novo destino é reconstruído do zero (sem estado intermediário);
//   - replay (R): reconstrói a batida anterior e anima até a atual.
import { gsap, motionPrefs, MOTION } from './timeline.js'
import { createNavModel, beatFromHash } from './navigation.js'

export function createPresenter({ stage, catalog, registry, layerHost, onChange, syncHash = true }) {
  const nav = createNavModel(catalog)
  const sceneById = new Map(catalog.map((s) => [s.id, s]))

  let pos = -1
  let active = null        // { sceneId, instance, layer }
  let outgoing = null      // cena saindo durante crossfade
  let tl = null            // timeline da batida em curso
  let fade = null          // tween de crossfade

  function emit() {
    const b = nav.beats[pos]
    const state = { index: pos, total: nav.count, sceneId: b.sceneId, beatId: b.beatId, sceneIndex: b.sceneIndex, beatIndex: b.beatIndex }
    onChange?.(state)
    if (syncHash && location.hash !== `#${b.beatId}`) {
      history.replaceState(null, '', `#${b.beatId}`)
    }
  }

  function stopMotion() {
    if (tl) { tl.kill(); tl = null }
    if (fade) { fade.kill(); fade = null }
    if (outgoing) { destroyScene(outgoing); outgoing = null }
    if (active) gsap.set(active.layer, { autoAlpha: 1 })
  }

  function destroyScene(entry) {
    gsap.killTweensOf(entry.layer)
    try { entry.instance.destroy() } catch (err) { console.error('[presenter] destroy falhou', entry.sceneId, err) }
    entry.layer.remove()
  }

  function mountScene(sceneId) {
    const def = registry[sceneId]
    if (!def) throw new Error(`[presenter] cena sem módulo registrado: ${sceneId}`)
    const layer = document.createElement('section')
    layer.className = 'scene-layer'
    layer.dataset.scene = sceneId
    layerHost.appendChild(layer)
    const instance = def.create({ root: layer, stage, scene: sceneById.get(sceneId), motion: motionPrefs })
    return { sceneId, instance, layer }
  }

  function go(target, { animate = true, replay = false } = {}) {
    target = nav.clamp(target)
    if (target === pos && !replay) return
    const prevPos = pos
    const next = nav.beats[target]
    const canAnimate = animate && !motionPrefs.reduced
    const forwardStep = prevPos >= 0 && target === prevPos + 1

    stopMotion()

    if (!active || active.sceneId !== next.sceneId) {
      const old = active
      active = mountScene(next.sceneId)
      // Entrada de cena anima só quando chega pelo avanço normal (ou replay)
      // na primeira batida; salto/volta montam o estado final direto.
      const enterAnimated = canAnimate && (forwardStep || replay) && next.beatIndex === 0
      tl = active.instance.enter(next.beatId, { from: null, animate: enterAnimated })
      if (old) {
        if (canAnimate && forwardStep) {
          outgoing = old
          gsap.set(active.layer, { autoAlpha: 0 })
          fade = gsap.timeline({ onComplete: () => { if (outgoing) { destroyScene(outgoing); outgoing = null } fade = null } })
          // `transicao: 'sobreposta'` (opt-in da cena): a nova camada surge
          // SOBRE a anterior, que fica inteira por baixo — o que as duas têm
          // em comum fica parado (Plano A → Plano B). Padrão: crossfade.
          if (registry[next.sceneId]?.transicao === 'sobreposta') {
            fade.to(active.layer, { autoAlpha: 1, duration: MOTION.fast, ease: 'none' })
          } else {
            fade.to(old.layer, { autoAlpha: 0, duration: MOTION.fast, ease: 'none' })
              .to(active.layer, { autoAlpha: 1, duration: MOTION.fast, ease: 'none' }, '<0.1')
          }
        } else {
          destroyScene(old)
        }
      }
    } else {
      const from = replay ? nav.prevInScene(target) : (forwardStep ? nav.beats[prevPos].beatId : null)
      const animated = canAnimate && (forwardStep || replay)
      tl = active.instance.enter(next.beatId, { from, animate: animated })
    }

    pos = target
    if (tl) {
      tl.eventCallback('onComplete', () => { tl = null })
      tl.play(0)
    }
    emit()
  }

  function dispatch(cmd) {
    switch (cmd.type) {
      case 'next': return go(nav.next(pos))
      case 'prev': return go(nav.prev(pos), { animate: false })
      case 'first': return go(0, { animate: false })
      case 'last': return go(nav.last, { animate: false })
      case 'replay': return go(pos, { replay: true })
      case 'goto': {
        const i = typeof cmd.index === 'number' ? cmd.index : nav.indexOf(cmd.beatId)
        if (i >= 0) go(i, { animate: false })
        return
      }
      case 'scene': {
        const i = nav.sceneStart(cmd.sceneIndex)
        if (i >= 0) go(i, { animate: false })
        return
      }
      default:
        console.warn('[presenter] comando desconhecido', cmd)
    }
  }

  function start(initialBeatId) {
    const fromHash = beatFromHash(initialBeatId ?? location.hash)
    const i = fromHash ? nav.indexOf(fromHash) : -1
    go(i >= 0 ? i : 0, { animate: false })
  }

  return {
    nav,
    dispatch,
    start,
    get state() {
      const b = nav.beats[pos]
      return b ? { index: pos, sceneId: b.sceneId, beatId: b.beatId } : null
    },
    // Para testes/fumaça: termina a transição em curso imediatamente.
    settle() {
      if (tl) tl.progress(1)
      if (fade) fade.progress(1)
    },
    // Verdadeiro desde o comando até o fim da transição (tl/fade são
    // anulados no onComplete ou ao serem interrompidos). Não usa
    // isActive(): ele só vira true depois do primeiro tick do GSAP.
    get busy() { return !!(tl || fade) },
  }
}
