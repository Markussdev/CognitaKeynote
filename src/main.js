// Ponto de entrada do palco.
import './styles/tokens.css'
import './styles/typography.css'
import './styles/stage.css'
import './styles/components.css'
import { mountViewport } from './engine/viewport.js'
import { createPresenter } from './engine/presenter.js'
import { bindKeyboard } from './engine/navigation.js'
import { CATALOG } from './scenes/catalog.js'
import { REGISTRY } from './scenes/registry.js'
import { missingAssets } from './assets.js'
import { motionPrefs } from './engine/timeline.js'
import { mountDefense } from './defense/palco.js'

const stage = document.getElementById('stage')
const layers = document.getElementById('layers')
const blackout = document.getElementById('blackout')
const params = new URLSearchParams(location.search)
const debug = params.has('debug')

const missing = missingAssets()
if (missing.length) console.error('[keynote] assets ausentes:', missing)

// Decisão única de movimento (JS e CSS leem a mesma). Ver engine/timeline.js.
document.documentElement.dataset.motion = motionPrefs.reduced ? 'reduced' : 'full'
if (motionPrefs.systemReduced && !motionPrefs.forced) {
  console.info('[keynote] o sistema pede movimento reduzido; a keynote anima mesmo assim. Use ?motion=off para o modo estático.')
}

mountViewport(stage)

// Modo defesa (src/defense/): estado próprio, montado depois do pitch.
// ?defesa=off desliga (se a organização não permitir material extra).
let defense = null

let hud = null
if (debug) {
  hud = document.createElement('div')
  hud.className = 'debug-hud'
  stage.appendChild(hud)
  stage.classList.add('show-cursor')
}

const presenter = createPresenter({
  stage,
  catalog: CATALOG,
  registry: REGISTRY,
  layerHost: layers,
  onChange(state) {
    document.title = `${state.beatId} · Cognita Keynote`
    if (hud) hud.textContent = `${state.index + 1}/${state.total} · ${state.beatId} · movimento ${document.documentElement.dataset.motion}`
    defense?.pitchChanged()
  },
})

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.()
  else document.documentElement.requestFullscreen?.().catch(() => {})
}

bindKeyboard({
  dispatch: (cmd) => presenter.dispatch(cmd),
  toggleBlackout: () => blackout.classList.toggle('on'),
  toggleFullscreen,
  onEscape: () => blackout.classList.remove('on'),
  suspended: () => !!defense?.active,
})

// Reload com hash volta para a mesma batida; links de ensaio também.
window.addEventListener('hashchange', () => {
  if (defense?.active) return // a defesa não mexe no pitch (e vice-versa)
  const id = decodeURIComponent(location.hash.slice(1))
  if (id && id !== presenter.state?.beatId) presenter.dispatch({ type: 'goto', beatId: id })
})

presenter.start()

defense = mountDefense({
  stage,
  presenter,
  blackout: { el: blackout, toggle: () => blackout.classList.toggle('on'), clear: () => blackout.classList.remove('on') },
  toggleFullscreen,
  enabled: params.get('defesa') !== 'off',
})

// Ganchos para testes de fumaça/automação (sem efeito na apresentação).
window.__keynote = { presenter, catalog: CATALOG, defense }
