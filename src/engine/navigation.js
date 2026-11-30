// Navegação. Duas partes:
//  1. Modelo PURO (sem DOM): achata o catálogo em uma lista de batidas e
//     responde próximo/anterior/salto. Testado em tests/navigation.test.mjs.
//  2. bindKeyboard(): traduz teclas e passadores em comandos para o
//     presenter. Nunca navega sozinho por tempo.

export function flattenBeats(catalog) {
  const beats = []
  catalog.forEach((scene, sceneIndex) => {
    scene.beats.forEach((beat, beatIndex) => {
      beats.push({
        index: beats.length,
        sceneId: scene.id,
        sceneIndex,
        beatId: beat.id,
        beatIndex,
        isSceneStart: beatIndex === 0,
      })
    })
  })
  return beats
}

export function createNavModel(catalog) {
  const beats = flattenBeats(catalog)
  const ids = new Map(beats.map((b) => [b.beatId, b.index]))
  if (ids.size !== beats.length) throw new Error('[nav] IDs de batida duplicados no catálogo')
  const last = beats.length - 1
  const clamp = (i) => Math.max(0, Math.min(last, i))
  return {
    beats,
    count: beats.length,
    last,
    clamp,
    indexOf: (beatId) => (ids.has(beatId) ? ids.get(beatId) : -1),
    next: (i) => clamp(i + 1),
    prev: (i) => clamp(i - 1),
    sceneStart: (sceneIndex) => {
      const b = beats.find((x) => x.sceneIndex === sceneIndex && x.isSceneStart)
      return b ? b.index : -1
    },
    // Batida anterior DENTRO da mesma cena (ou null) — usada no replay.
    prevInScene: (i) => {
      const b = beats[i]
      return b && b.beatIndex > 0 ? beats[i - 1].beatId : null
    },
  }
}

// Lê/escreve a batida atual no hash (#applicability.adapt) — reload e
// links de ensaio voltam ao mesmo ponto.
export function beatFromHash(hash) {
  const id = decodeURIComponent(String(hash || '').replace(/^#/, '')).trim()
  return id || null
}

// ── Teclado / passador ─────────────────────────────────────────────────
// Passadores comuns enviam PageDown/PageUp (alguns ArrowRight/Left) e "b"
// ou "." para tela preta. F5/Esc de alguns modelos são ignorados aqui.
const NEXT = new Set(['ArrowRight', 'PageDown', ' ', 'Spacebar'])
const PREV = new Set(['ArrowLeft', 'PageUp'])
const MIN_GAP_MS = 180 // passadores que disparam duas vezes seguidas

function isTypingTarget(el) {
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

// `suspended()`: quando verdadeiro (modo defesa ativo), o teclado do pitch
// não age — a defesa trata as teclas e o pitch fica parado onde está.
export function bindKeyboard({ dispatch, toggleBlackout, toggleFullscreen, onEscape, suspended = () => false, win = window, now = () => performance.now() }) {
  let lastNav = -Infinity
  // Salto controlado: dígito(s) da cena (1–12 na V2) + Enter em até 2 s.
  let pendingDigits = ''
  let pendingTimer = null

  const clearPending = () => {
    pendingDigits = ''
    clearTimeout(pendingTimer)
  }

  const nav = (cmd) => {
    const t = now()
    if (t - lastNav < MIN_GAP_MS) return
    lastNav = t
    dispatch(cmd)
  }

  function onKey(e) {
    if (suspended()) { clearPending(); return }
    if (isTypingTarget(e.target)) return
    if (e.ctrlKey || e.metaKey || e.altKey) return
    // Repetição por tecla segurada nunca navega.
    if (e.repeat && (NEXT.has(e.key) || PREV.has(e.key))) {
      e.preventDefault()
      return
    }

    if (NEXT.has(e.key)) { e.preventDefault(); clearPending(); nav({ type: 'next' }); return }
    if (PREV.has(e.key)) { e.preventDefault(); clearPending(); nav({ type: 'prev' }); return }

    switch (e.key) {
      case 'Home': e.preventDefault(); nav({ type: 'first' }); return
      case 'End': e.preventDefault(); nav({ type: 'last' }); return
      case 'f': case 'F': toggleFullscreen?.(); return
      case 'b': case 'B': case '.': toggleBlackout?.(); return
      case 'r': case 'R': nav({ type: 'replay' }); return
      case 'Escape': clearPending(); onEscape?.(); return
      case 'Enter':
        if (pendingDigits) {
          e.preventDefault()
          const n = Number(pendingDigits)
          clearPending()
          nav({ type: 'scene', sceneIndex: n - 1 })
        }
        return
      default:
        if (/^[0-9]$/.test(e.key)) {
          pendingDigits = (pendingDigits + e.key).slice(-2)
          clearTimeout(pendingTimer)
          pendingTimer = setTimeout(clearPending, 2000)
        }
    }
  }

  win.addEventListener('keydown', onKey)
  return () => {
    clearPending()
    win.removeEventListener('keydown', onKey)
  }
}
