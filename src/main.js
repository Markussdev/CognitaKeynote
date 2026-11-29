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

const stage = document.getElementById('stage')
const layers = document.getElementById('layers')
const blackout = document.getElementById('blackout')
const params = new URLSearchParams(location.search)
const debug = params.has('debug')

const missing = missingAssets()
if (missing.length) console.error('[keynote] assets ausentes:', missing)

// Decisão única de movimento (JS e CSS leem a mesma). Ver engine/timeline.js.
document.documentElement.dataset.motion = motionPrefs.reduced ? 'reduced' : 'full'
if (motionPrefs.reduced && !motionPrefs.forced) {
  console.info('[keynote] sistema pede movimento reduzido → modo estático. Use ?motion=on para animar.')
}

mountViewport(stage)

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
})

// Reload com hash volta para a mesma batida; links de ensaio também.
window.addEventListener('hashchange', () => {
  const id = decodeURIComponent(location.hash.slice(1))
  if (id && id !== presenter.state?.beatId) presenter.dispatch({ type: 'goto', beatId: id })
})

presenter.start()

// Ganchos para testes de fumaça/automação (sem efeito na apresentação).
window.__keynote = { presenter, catalog: CATALOG }
