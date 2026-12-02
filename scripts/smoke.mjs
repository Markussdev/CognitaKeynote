// Teste de fumaça do build (dist) num navegador real, sem dependências:
// Edge/Chrome headless + Chrome DevTools Protocol (WebSocket nativo do Node).
//
//   npm run build && npm run smoke [-- --out <pasta>] [-- --no-shots]
//
// Verifica: carregamento sem erros de console; nenhuma requisição fora de
// 127.0.0.1; assets e fontes carregados; ida/volta/saltos/replay/cliques
// rápidos/reload caem no MESMO estado que o salto direto (determinismo);
// escala do palco em 1920×1080, 1366×768 e 1024×768; modo defesa numa
// janela (teclas de emergência) e em duas (central ↔ palco, BroadcastChannel).
// Salva screenshots.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CATALOG } from '../src/scenes/catalog.js'
import { FOTOS_AUTORIZADAS } from '../src/config/equipe.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const OUT = resolve(args.includes('--out') ? args[args.indexOf('--out') + 1] : join(tmpdir(), 'cognita-keynote-smoke'))
const SHOTS = !args.includes('--no-shots')
const PORT = 4187
const CDP_PORT = 9337
const ORIGIN = `http://127.0.0.1:${PORT}/`
// Movimento forçado: o teste precisa exercitar o caminho animado mesmo em
// máquinas com "Efeitos de animação" do Windows desligados.
const BASE = `${ORIGIN}?motion=on`

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const failures = []
const check = (cond, msg) => { if (!cond) failures.push(msg); console.log(`${cond ? '  ok ' : '  FALHA'}  ${msg}`) }

async function waitHttp(url, ms = 15000) {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(url); if (r.ok) return true } catch {}
    await sleep(200)
  }
  throw new Error(`timeout esperando ${url}`)
}

function cdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl)
  let id = 0
  const pending = new Map()
  const handlers = new Map()
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve: ok, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? reject(new Error(msg.error.message)) : ok(msg.result)
    } else if (msg.method && handlers.has(msg.method)) {
      handlers.get(msg.method).forEach((h) => h(msg.params))
    }
  }
  return {
    ready: new Promise((r, j) => { ws.onopen = r; ws.onerror = j }),
    send(method, params = {}) {
      const msgId = ++id
      ws.send(JSON.stringify({ id: msgId, method, params }))
      return new Promise((ok, reject) => pending.set(msgId, { resolve: ok, reject }))
    },
    on(method, h) { if (!handlers.has(method)) handlers.set(method, []); handlers.get(method).push(h) },
    close() { ws.close() },
  }
}

// Assinatura GENÉRICA do estado visível: cada elemento da camada de cena
// ativa com classe, retângulo (px, arredondado), opacidade, visibilidade,
// traço de SVG e texto próprio. Serve para qualquer cena: se o avanço
// animado, o salto, o replay e o reload produzirem o mesmo DOM visível,
// a navegação é determinística.
const SIGNATURE = `(() => {
  const s = window.__keynote.presenter.state
  const layers = document.querySelectorAll('.scene-layer')
  const layer = layers[layers.length - 1]
  const out = ['beat:' + s.beatId + ' layers:' + layers.length]
  for (const el of layer.querySelectorAll('*')) {
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('').slice(0, 40)
    out.push([
      el.tagName.toLowerCase() + '.' + String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).trim().replace(/\\s+/g, '.'),
      Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height),
      Math.round(parseFloat(cs.opacity) * 100), cs.visibility[0],
      el instanceof SVGPathElement ? Math.round(parseFloat(cs.strokeDashoffset) || 0) : '',
      own,
    ].join('|'))
  }
  return JSON.stringify(out)
})()`

function diffSig(a, b) {
  const x = JSON.parse(a); const y = JSON.parse(b)
  const linhas = []
  for (let i = 0; i < Math.max(x.length, y.length) && linhas.length < 4; i += 1) {
    if (x[i] !== y[i]) linhas.push(`       #${i}\n         esperado ${x[i]}\n         obtido   ${y[i]}`)
  }
  return linhas.join('\n')
}

async function main() {
  const browser = BROWSERS.find((p) => existsSync(p))
  if (!browser) throw new Error('Edge/Chrome não encontrado')
  if (!existsSync(join(ROOT, 'dist/index.html'))) throw new Error('rode `npm run build` antes')
  mkdirSync(OUT, { recursive: true })

  const vite = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { cwd: ROOT, stdio: 'ignore' })
  const profile = join(tmpdir(), `ck-smoke-profile-${Date.now()}`)
  const edge = spawn(browser, [
    '--headless=new', `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--window-size=1920,1080',
    '--force-device-scale-factor=1', 'about:blank',
  ], { stdio: 'ignore' })

  let cdp
  try {
    await waitHttp(ORIGIN)
    await waitHttp(`http://127.0.0.1:${CDP_PORT}/json/version`)
    const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json()
    cdp = cdpClient(target.webSocketDebuggerUrl)
    await cdp.ready

    const consoleErrors = []
    const external = []
    const failed = []
    cdp.on('Runtime.exceptionThrown', (p) => consoleErrors.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text))
    cdp.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') consoleErrors.push(p.args.map((a) => a.value ?? a.description).join(' ')) })
    cdp.on('Network.requestWillBeSent', (p) => { if (!/^(http:\/\/127\.0\.0\.1:|data:|blob:|about:)/.test(p.request.url)) external.push(p.request.url) })
    cdp.on('Network.loadingFailed', (p) => failed.push(p.errorText))
    await cdp.send('Runtime.enable'); await cdp.send('Network.enable'); await cdp.send('Page.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })

    const evaluate = async (expr) => {
      const r = await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result.value
    }
    const viewport = (w, h) => cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
    const navigate = async (url) => {
      await cdp.send('Page.navigate', { url })
      for (let i = 0; i < 100; i += 1) {
        await sleep(100)
        if (await evaluate('!!(window.__keynote && document.fonts && document.fonts.status === "loaded" && [...document.images].every((i) => i.complete))').catch(() => false)) break
      }
      await sleep(250)
    }
    const shot = async (name) => {
      if (!SHOTS) return
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
      writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'))
    }
    const dispatch = (cmd) => evaluate(`window.__keynote.presenter.dispatch(${JSON.stringify(cmd)})`)
    const settle = () => evaluate('window.__keynote.presenter.settle()')
    const waitIdle = async (max = 15000) => {
      const t0 = Date.now()
      while (Date.now() - t0 < max) { if (!(await evaluate('window.__keynote.presenter.busy'))) return; await sleep(100) }
      throw new Error('animação não terminou')
    }
    const sig = () => evaluate(SIGNATURE)
    // Dentro do palco: nenhum texto ou bloco VISÍVEL de `sel` sai dos
    // 1920×1080. Fora da conta: o que está dentro de uma interface real do
    // produto ([data-interface], recortada pela própria tela do aparelho) e
    // a sangria intencional ([data-sangra], ex.: o rio da abertura).
    const foraDoPalco = (sel) => evaluate(`(() => { const s = document.getElementById('stage').getBoundingClientRect(); const k = s.width / 1920; const out = []; for (const el of document.querySelectorAll(${JSON.stringify(sel + ' *')})) { if (el.closest('[data-interface],[data-sangra]')) continue; if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue; const x0 = (r.left - s.left) / k, y0 = (r.top - s.top) / k, x1 = (r.right - s.left) / k, y1 = (r.bottom - s.top) / k; if (x0 < -1 || y0 < -1 || x1 > 1921 || y1 > 1081) out.push(el.tagName + '.' + el.className + ' ' + [x0, y0, x1, y1].map(Math.round).join(',')) } return out.slice(0, 4) })()`)
    // Textos que se atropelam: compara a TINTA de cada nó de texto — caixa
    // da linha (Range.getClientRects) recortada pelas métricas reais dos
    // glifos (canvas measureText, mesma fonte computada). A caixa de conteúdo
    // da Baloo é bem mais alta que as letras; a tinta não.
    const sobrepostos = (sel) => evaluate(`(() => {
      const ctx = document.createElement('canvas').getContext('2d')
      const caixas = []
      const w = document.createTreeWalker(document.querySelector(${JSON.stringify(sel)}), NodeFilter.SHOW_TEXT)
      for (let n = w.nextNode(), i = 0; n; n = w.nextNode(), i += 1) {
        const txt = n.textContent.trim()
        if (!txt) continue
        if (n.parentElement.closest('[data-interface]')) continue // UI real do produto
        const cs = getComputedStyle(n.parentElement)
        if (cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue
        ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily
        const m = ctx.measureText(cs.textTransform === 'uppercase' ? txt.toUpperCase() : txt)
        const r = document.createRange(); r.selectNodeContents(n)
        for (const c of r.getClientRects()) {
          if (c.width <= 1 || c.height <= 1) continue
          const base = c.top + m.fontBoundingBoxAscent
          caixas.push({ i, t: txt.slice(0, 24), l: c.left, r: c.right, top: base - m.actualBoundingBoxAscent, bot: base + m.actualBoundingBoxDescent })
        }
      }
      const out = []
      for (let a = 0; a < caixas.length; a += 1) for (let b = a + 1; b < caixas.length; b += 1) {
        const x = caixas[a], y = caixas[b]
        if (x.i === y.i) continue
        const ow = Math.min(x.r, y.r) - Math.max(x.l, y.l)
        const oh = Math.min(x.bot, y.bot) - Math.max(x.top, y.top)
        if (ow > 3 && oh > 2) out.push('"' + x.t + '" × "' + y.t + '"')
      }
      return out.slice(0, 4)
    })()`)

    // ── 1. Carga e recursos ───────────────────────────────────────────
    console.log('\n1. Carga inicial (1920×1080)')
    await viewport(1920, 1080)
    await navigate(BASE)
    const beats = await evaluate('window.__keynote.presenter.nav.beats.map((b) => b.beatId)')
    const esperadas = CATALOG.flatMap((s) => s.beats.map((b) => b.id))
    check(beats.length === esperadas.length && beats.join() === esperadas.join(), `palco com as ${esperadas.length} batidas do catálogo, na ordem (${beats.length})`)
    check(await evaluate('window.__keynote.catalog.length') === 13, 'V2 + financeiro v2.3: 13 cenas (uma por página)')
    check(await evaluate('window.__keynote.presenter.state.beatId') === 'intro.origin', 'sem hash abre em intro.origin')
    check(await evaluate('document.documentElement.dataset.motion') === 'full', '?motion=on força movimento completo')
    const fonts = await evaluate(`Promise.all([document.fonts.load('700 30px "Baloo 2"'), document.fonts.load('400 20px "Atkinson Hyperlegible"')]).then(() => [document.fonts.check('700 30px "Baloo 2"'), document.fonts.check('400 20px "Atkinson Hyperlegible"')])`)
    check(fonts.every(Boolean), 'fontes locais Baloo 2 e Atkinson Hyperlegible carregadas')

    const prontas = await evaluate(`window.__keynote.catalog.filter((s) => s.status === 'pronta').map((s) => s.id)`)
    const pronta = (id) => prontas.includes(id.split('.')[0])
    const beatAtual = () => evaluate('window.__keynote.presenter.state.beatId')
    const confere = async (id, msg) => {
      const s = await sig()
      check(s === ref[id], msg)
      if (s !== ref[id]) console.log(diffSig(ref[id], s))
    }
    console.log(`   cenas prontas: ${prontas.join(', ')}`)

    // ── 2. Estado de referência: salto direto para cada batida ─────────
    console.log('\n2. Salto direto para cada batida (referência + screenshots)')
    const ref = {}
    for (const id of beats) {
      await dispatch({ type: 'goto', beatId: id })
      await sleep(pronta(id) ? 350 : 60)
      ref[id] = await sig()
      if (pronta(id) || id === 'intro.origin') await shot(`beat-${id}`)
    }
    const imgs = await evaluate(`[...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)`)
    check(imgs.length === 0, `todas as imagens carregadas (${imgs.join(', ') || 'nenhuma quebrada'})`)

    // ── 2b. Cenas V2: legibilidade no palco ────────────────────────────
    console.log('\n2b. Cenas da V2: nada fora do palco, nenhum texto sobre outro, nada abaixo de 22 px (fora das interfaces reais do produto)')
    const cenasV2 = CATALOG.filter((s) => s.v2)
    for (const cena of cenasV2) {
      for (const b of cena.beats) {
        await dispatch({ type: 'goto', beatId: b.id }); await settle(); await sleep(200)
        const fora = await foraDoPalco('.scene-layer:last-of-type')
        check(fora.length === 0, `${b.id}: nada fora do palco${fora.length ? ' · ' + fora.join(' | ') : ''}`)
        const sob = await sobrepostos('.scene-layer:last-of-type')
        check(sob.length === 0, `${b.id}: nenhum texto sobre outro${sob.length ? ' · ' + sob.join(' | ') : ''}`)
        const miudos = await evaluate(`(() => { const out = []; const w = document.createTreeWalker(document.querySelector('.scene-layer:last-of-type'), NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim() || n.parentElement.closest('[data-interface]')) continue; const px = parseFloat(getComputedStyle(n.parentElement).fontSize); if (px < 22) out.push(n.textContent.trim().slice(0, 24) + ' ' + px + 'px') } return out.slice(0, 4) })()`)
        check(miudos.length === 0, `${b.id}: nenhum texto abaixo de 22 px${miudos.length ? ' · ' + miudos.join(' | ') : ''}`)
      }
    }

    // ── 3. Avanço animado = mesmo estado do salto ──────────────────────
    console.log('\n3. Avanço animado do início ao fim (cada batida termina no estado de referência)')
    await dispatch({ type: 'first' })
    for (let i = 1; i < beats.length; i += 1) {
      await dispatch({ type: 'next' })
      const id = beats[i]
      if (pronta(id)) {
        check(await evaluate('window.__keynote.presenter.busy'), `animação de fato em curso logo após avançar para ${id}`)
        const t0 = Date.now()
        for (const ms of [500, 1600, 3000]) {
          await sleep(Math.max(0, ms - (Date.now() - t0)))
          if (await evaluate('window.__keynote.presenter.busy')) await shot(`anim-${id}-${ms}ms`)
        }
      }
      await waitIdle()
      await sleep(80)
      await confere(id, `avanço animado → ${id}`)
    }

    // ── 4. Volta = mesmo estado ────────────────────────────────────────
    console.log('\n4. Voltar batida a batida')
    for (let i = beats.length - 2; i >= 0; i -= 1) {
      await dispatch({ type: 'prev' })
      await sleep(40)
      await confere(beats[i], `voltar → ${beats[i]}`)
    }

    // ── 5. Cliques rápidos durante transições ──────────────────────────
    console.log('\n5. Comandos durante transições (interrupção)')
    for (const [inicio, n] of [['intro.origin', 3], ['product.ecosystem', 4], ['applicability.know', 3], ['finance.planning', 3], ['validation.listen', 3]]) {
      await dispatch({ type: 'goto', beatId: inicio })
      for (let k = 0; k < n; k += 1) { await dispatch({ type: 'next' }); await sleep(120) }
      await settle(); await waitIdle(); await sleep(80)
      const st = await beatAtual()
      await confere(st, `${n} avanços rápidos (120 ms) a partir de ${inicio} terminam limpos em ${st}`)
    }
    // Voltar e saltar no meio de cada transição das cenas prontas.
    for (const id of beats.filter((b) => pronta(b))) {
      const i = beats.indexOf(id)
      if (i === 0 || !pronta(beats[i - 1])) continue
      await dispatch({ type: 'goto', beatId: beats[i - 1] })
      await dispatch({ type: 'next' }); await sleep(900)
      await dispatch({ type: 'prev' }); await sleep(60)
      await confere(beats[i - 1], `voltar no meio da animação de ${id} → ${beats[i - 1]} íntegro`)
    }
    for (const [a, b] of [['intro.origin', 'applicability.mediate'], ['applicability.adapt', 'applicability.learn'], ['applicability.mediate', 'applicability.know'], ['finance.planning', 'plan-b.contingency'], ['plan-a.funding', 'risks.mitigation'], ['validation.listen', 'solution.overview'], ['plan-b.contingency', 'problem.context']]) {
      await dispatch({ type: 'goto', beatId: a })
      await dispatch({ type: 'next' }); await sleep(400)
      await dispatch({ type: 'goto', beatId: b }); await sleep(60)
      await confere(b, `salto para ${b} no meio da animação de ${a} → íntegro`)
    }

    // ── 6. Replay ──────────────────────────────────────────────────────
    console.log('\n6. Replay (R) de cada batida das cenas prontas')
    for (const id of beats.filter((b) => pronta(b))) {
      await dispatch({ type: 'goto', beatId: id })
      await dispatch({ type: 'replay' })
      // A abertura é a única entrada de cena que nenhum avanço exercita (é a
      // primeira batida): registra a sequência em quadros, para avaliação.
      if (id === 'intro.origin') {
        const t0 = Date.now()
        for (const s of [0.5, 1.3, 2.3, 2.9, 3.4, 4.0, 4.6]) {
          await sleep(Math.max(0, t0 + s * 1000 - Date.now()))
          await shot(`seq-intro-${String(s).replace('.', '_')}s`)
        }
      }
      await waitIdle(); await sleep(80)
      await confere(id, `replay ${id}`)
    }

    // ── 7. Repetição de tecla segurada e teclado real ──────────────────
    console.log('\n7. Teclado (eventos reais)')
    await dispatch({ type: 'goto', beatId: 'applicability.know' }); await sleep(250)
    const key = async (k, code, extra = {}) => {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: extra.vk, ...extra })
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: extra.vk })
    }
    await key('PageDown', 'PageDown', { vk: 34 }); await settle(); await waitIdle(); await sleep(250)
    check(await beatAtual() === 'applicability.adapt', 'PageDown avança uma batida')
    await key('ArrowRight', 'ArrowRight', { vk: 39, autoRepeat: true }); await sleep(250)
    check(await beatAtual() === 'applicability.adapt', 'tecla segurada (autoRepeat) não avança')
    await key('PageUp', 'PageUp', { vk: 33 }); await sleep(250)
    check(await beatAtual() === 'applicability.know', 'PageUp volta')
    await key('7', 'Digit7', { vk: 55, text: '7' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'product.ecosystem', '7 + Enter salta para a cena 7 (product, página 7)')
    await key('3', 'Digit3', { vk: 51, text: '3' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'audience.data', '3 + Enter salta para a cena 3 (audience)')
    await key('4', 'Digit4', { vk: 52, text: '4' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'validation.listen', '4 + Enter salta para a cena 4 (validation)')
    await key('1', 'Digit1', { vk: 49, text: '1' }); await key('1', 'Digit1', { vk: 49, text: '1' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'plan-a.funding', '1 1 + Enter salta para a cena 11 (dois dígitos: Plano A)')
    await key('2', 'Digit2', { vk: 50, text: '2' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'problem.context', '2 + Enter salta para a cena 2 (problem)')
    await key('1', 'Digit1', { vk: 49, text: '1' }); await key('3', 'Digit3', { vk: 51, text: '3' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'closing.purpose', '1 3 + Enter salta para a cena 13 (encerramento)')
    await key('9', 'Digit9', { vk: 57, text: '9' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'finance.planning', '9 + Enter salta para a cena 9 (planejamento financeiro)')
    await key('1', 'Digit1', { vk: 49, text: '1' }); await key('2', 'Digit2', { vk: 50, text: '2' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'plan-b.contingency', '1 2 + Enter salta para a cena 12 (Plano B)')
    // Plano A → Plano B: a cena nova entra SOBRE a anterior (o que é igual fica parado).
    await dispatch({ type: 'goto', beatId: 'plan-a.funding' }); await sleep(300)
    await dispatch({ type: 'next' }); await sleep(90)
    const camadasAB = await evaluate(`[...document.querySelectorAll('.scene-layer')].map((l) => [l.dataset.scene, +getComputedStyle(l).opacity])`)
    check(camadasAB.length === 2 && camadasAB[0][0] === 'plan-a' && camadasAB[0][1] === 1 && camadasAB[1][0] === 'plan-b' && camadasAB[1][1] < 1, `A → B sobreposta: Plano A inteiro por baixo durante a entrada (${JSON.stringify(camadasAB)})`)
    await settle(); await waitIdle(); await sleep(150)
    await confere('plan-b.contingency', 'A → B termina no estado de referência, só com a camada do Plano B')
    await key('Home', 'Home', { vk: 36 }); await sleep(250)
    check(await beatAtual() === 'intro.origin', 'Home vai ao início')
    await key('End', 'End', { vk: 35 }); await sleep(250)
    check(await beatAtual() === 'closing.purpose', 'End vai ao fim')
    await key('b', 'KeyB', { vk: 66, text: 'b' }); await sleep(350)
    check(await evaluate('document.getElementById("blackout").classList.contains("on")'), 'B liga a tela preta')
    await key('Escape', 'Escape', { vk: 27 }); await sleep(350)
    check(!(await evaluate('document.getElementById("blackout").classList.contains("on")')), 'Esc desliga a tela preta')

    // ── 8. Reload com hash ─────────────────────────────────────────────
    console.log('\n8. Reload')
    for (const id of ['problem.context', 'applicability.mediate', 'applicability.learn', 'finance.planning', 'risks.mitigation', 'plan-a.funding', 'plan-b.contingency', 'audience.data']) {
      await navigate(`${BASE}#${id}`)
      await confere(id, `reload em #${id} reconstrói o mesmo estado`)
    }

    // ── 9. Escala / letterbox ──────────────────────────────────────────
    console.log('\n9. Escala do palco')
    await dispatch({ type: 'goto', beatId: 'plan-a.funding' }); await sleep(200)
    for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720], [1024, 768], [1280, 1024]]) {
      await viewport(w, h); await sleep(200)
      const r = await evaluate(`(() => { const b = document.getElementById('stage').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight } })()`)
      const k = Math.min(w / 1920, h / 1080)
      const ok = Math.abs(r.w - 1920 * k) < 1 && Math.abs(r.h - 1080 * k) < 1 && r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5 && r.sw <= w && r.sh <= h
      check(ok, `${w}×${h}: palco ${Math.round(r.w)}×${Math.round(r.h)} em (${Math.round(r.x)},${Math.round(r.y)}), sem scroll`)
      await shot(`viewport-${w}x${h}`)
    }

    // ── 10. Modo estático (?motion=off / sistema com movimento reduzido) ──
    console.log('\n10. Modo estático')
    await viewport(1920, 1080)
    await navigate(`${ORIGIN}?motion=off#intro.origin`)
    check(await evaluate('document.documentElement.dataset.motion') === 'reduced', '?motion=off marca modo reduzido')
    for (const id of beats.slice(1)) {
      await dispatch({ type: 'next' }); await sleep(30)
      const busy = await evaluate('window.__keynote.presenter.busy')
      const s = await sig()
      check(!busy && s === ref[id], `avanço estático instantâneo e idêntico → ${id}`)
      if (s !== ref[id]) console.log(diffSig(ref[id], s))
    }

    // ── 10b. Fotos da pesquisa (autorização em src/config/equipe.js) ──
    console.log('\n10b. Fotos da pesquisa: só autorizadas; ?fotos=on é prévia; ?fotos=off desliga')
    const fotosNaCena = () => evaluate(`document.querySelectorAll('.scene-layer .rs-foto > img').length`)
    const FOTOS_PESQUISA = ['ruaké.jpg', 'EspaçoNatividade.jpg', 'mundosenai.jpg']
    const esperadoPadrao = FOTOS_PESQUISA.filter((f) => FOTOS_AUTORIZADAS[f] === true).length
    for (const [q, esperado, rotulo] of [['', esperadoPadrao, 'padrão (configuração)'], ['&fotos=on', FOTOS_PESQUISA.length, '?fotos=on (prévia de ensaio)'], ['&fotos=off', 0, '?fotos=off']]) {
      await navigate(`${BASE}${q}#validation.listen`)
      const n = await fotosNaCena()
      check(n === esperado, `${rotulo}: ${n} foto(s) na pesquisa (esperado ${esperado})`)
      const sob = await sobrepostos('.scene-layer:last-of-type')
      const fora = await foraDoPalco('.scene-layer:last-of-type')
      check(sob.length === 0 && fora.length === 0, `${rotulo}: composição íntegra${sob.length || fora.length ? ' · ' + [...sob, ...fora].join(' | ') : ''}`)
      await shot(`fotos-${q ? q.slice(7) : 'padrao'}-validation.listen`)
    }

    // ── 10c. Projeção de resolução menor (1280×720) ─────────────────────
    console.log('\n10c. Todas as batidas em 1280×720')
    await viewport(1280, 720)
    await navigate(BASE)
    for (const id of beats) {
      await dispatch({ type: 'goto', beatId: id }); await settle(); await sleep(150)
      const r = await evaluate(`(() => { const b = document.getElementById('stage').getBoundingClientRect(); return { w: b.width, h: b.height, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight } })()`)
      check(Math.abs(r.w - 1280) < 1 && Math.abs(r.h - 720) < 1 && r.sw <= 1280 && r.sh <= 720, `1280×720 · ${id}: palco inteiro, sem scroll`)
      await shot(`720p-${id}`)
    }
    await viewport(1920, 1080)

    // ── 12. Modo defesa numa janela (teclas de emergência) ─────────────
    console.log('\n12. Modo defesa: uma janela')
    const ids = await evaluate(`document.querySelectorAll('#defense-layer').length`)
    check(ids === 1, 'camada da defesa montada uma vez no palco')
    const defState = () => evaluate('JSON.stringify(window.__keynote.defense.state)')
    const camada = () => evaluate(`(() => { const l = document.getElementById('defense-layer'); return { filhos: l.children.length, vis: getComputedStyle(l).visibility, tela: l.lastElementChild?.dataset.tela || null } })()`)
    // foraDoPalco/sobrepostos: definidos no início, agora com seletor.
    const DP = '#defense-layer .dp'
    const tecla = async (k, code, vk, extra = {}) => { await key(k, code, { vk, text: k.length === 1 ? k : undefined, ...extra }); await sleep(60) }
    const waitDef = async () => { await evaluate('window.__keynote.defense.settle()'); await sleep(60) }

    await viewport(1920, 1080)
    await navigate(`${BASE}#plan-b.contingency`)
    await tecla('d', 'KeyD', 68)
    check(!(await evaluate('window.__keynote.defense.active')) && await beatAtual() === 'plan-b.contingency', 'D no meio do pitch não faz nada (só no encerramento)')
    await key('End', 'End', { vk: 35 }); await sleep(300)
    const sigFim = await sig()
    check(sigFim === ref['closing.purpose'], 'encerramento íntegro antes da defesa')
    await tecla('d', 'KeyD', 68)
    const c0 = await camada()
    check(await evaluate('window.__keynote.defense.active') && c0.filhos === 0 && c0.vis === 'hidden', 'D no encerramento entra na defesa em repouso (camada vazia)')
    check(await sig() === sigFim, 'entrar na defesa não muda nada no telão (encerramento continua)')
    await shot('defesa-repouso')
    await tecla('1', 'Digit1', 49); await waitDef()
    check((await camada()).tela === 'fin.fluxo', '1 abre o painel Financeiro (1.1 fluxo de caixa)')
    const todas = ['fin.fluxo', 'fin.cotas', 'fin.tutor', 'fin.sensibilidade', 'fin.planob', 'fin.limites', 'fin.cronograma', 'fin.legado', 'risk.matriz', 'risk.dependencias', 'risk.operacao', 'risk.demais', 'comp.alternativas', 'comp.matriz', 'comp.posicionamento', 'comp.fontes']
    for (let i = 0; i < todas.length; i += 1) {
      if (i > 0) { await sleep(200); await tecla('ArrowRight', 'ArrowRight', 39); await waitDef() }
      const c = await camada()
      const fora = await foraDoPalco(DP)
      check(c.tela === todas[i] && c.filhos === 1 && c.vis === 'visible', `→ ${todas[i]} no telão (uma tela só)`)
      check(fora.length === 0, `${todas[i]}: nada fora do palco${fora.length ? ' · ' + fora.join(' | ') : ''}`)
      const sob = await sobrepostos(DP)
      check(sob.length === 0, `${todas[i]}: nenhum texto sobre outro${sob.length ? ' · ' + sob.join(' | ') : ''}`)
      check(await beatAtual() === 'closing.purpose', `${todas[i]}: pitch parado no encerramento`)
      await shot(`defesa-${todas[i]}`)
    }
    await sleep(200); await tecla('ArrowRight', 'ArrowRight', 39); await waitDef()
    check((await camada()).tela === 'comp.fontes', '→ na última tela fica nela (sem dar a volta)')
    await tecla('3', 'Digit3', 51); await waitDef()
    check((await camada()).tela === 'comp.fontes', '3 (Pesquisa, reservado) não exibe nada')
    await tecla('2', 'Digit2', 50); await waitDef()
    check((await camada()).tela === 'risk.matriz', '2 abre o painel Riscos')
    // Troca no meio do fade (0,28 s): termina limpa, com uma tela só. Toques
    // a menos de 180 ms são o passador repetindo e são ignorados de propósito.
    await sleep(200); await tecla('ArrowRight', 'ArrowRight', 39); await sleep(140); await tecla('ArrowRight', 'ArrowRight', 39); await sleep(40)
    await waitDef(); await sleep(400)
    const cr = await camada()
    check(cr.tela === 'risk.operacao' && cr.filhos === 1, `dois → rápidos durante o fade terminam limpos (${cr.tela}, ${cr.filhos} tela)`)
    await sleep(200); await tecla('ArrowLeft', 'ArrowLeft', 37, { autoRepeat: true }); await waitDef()
    check((await camada()).tela === 'risk.operacao', 'tecla segurada (autoRepeat) não troca de tela')
    await tecla('b', 'KeyB', 66); await sleep(200)
    check(await evaluate('document.getElementById("blackout").classList.contains("on")'), 'B liga a tela preta também na defesa')
    await tecla('Escape', 'Escape', 27); await waitDef(); await sleep(350)
    const ce = await camada()
    check(!(await evaluate('document.getElementById("blackout").classList.contains("on")')) && ce.filhos === 0 && ce.vis === 'hidden', 'Esc tira a tela preta e volta ao repouso (encerramento)')
    check(await sig() === sigFim, 'repouso = encerramento idêntico ao do pitch')
    // Reload no meio da arguição: volta à mesma tela.
    await tecla('4', 'Digit4', 52); await waitDef()
    await navigate(`${BASE}#closing.purpose`)
    check(await defState() === '{"active":true,"live":"comp.alternativas"}' && (await camada()).tela === 'comp.alternativas', 'reload do palco restaura a defesa na mesma tela')
    await tecla('d', 'KeyD', 68); await waitDef(); await sleep(350)
    const cs = await camada()
    check(!(await evaluate('window.__keynote.defense.active')) && cs.filhos === 0 && await beatAtual() === 'closing.purpose', 'D sai da defesa e volta ao encerramento')
    check(await sig() === sigFim, 'após sair: encerramento idêntico')
    await key('ArrowLeft', 'ArrowLeft', { vk: 37 }); await sleep(300)
    check(await beatAtual() === 'plan-b.contingency', 'teclado do pitch volta a funcionar ao sair (← vai para plan-b.contingency)')
    await confere('plan-b.contingency', 'plan-b.contingency íntegro depois da defesa')
    await navigate(`${BASE}#closing.purpose`)
    check(!(await evaluate('window.__keynote.defense.active')), 'reload depois de sair não reabre a defesa')
    await navigate(`${BASE}&defesa=off#closing.purpose`)
    await tecla('d', 'KeyD', 68)
    check(!(await evaluate('window.__keynote.defense.active')), '?defesa=off: D não entra')
    await navigate(`${ORIGIN}?motion=off#closing.purpose`)
    await tecla('d', 'KeyD', 68); await tecla('1', 'Digit1', 49)
    check(!(await evaluate('window.__keynote.defense.busy')) && (await camada()).tela === 'fin.fluxo', 'movimento reduzido: troca de tela instantânea')
    await tecla('d', 'KeyD', 68)

    // ── 13. Duas janelas: central privada ↔ palco ─────────────────────
    console.log('\n13. Modo defesa: central privada (segunda janela)')
    await navigate(`${BASE}#closing.purpose`)
    const alvo2 = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json()
    const ctl = cdpClient(alvo2.webSocketDebuggerUrl)
    await ctl.ready
    ctl.on('Runtime.exceptionThrown', (p) => consoleErrors.push('[central] ' + (p.exceptionDetails?.exception?.description || p.exceptionDetails?.text)))
    ctl.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') consoleErrors.push('[central] ' + p.args.map((a) => a.value ?? a.description).join(' ')) })
    ctl.on('Network.requestWillBeSent', (p) => { if (!/^(http:\/\/127\.0\.0\.1:|data:|blob:|about:)/.test(p.request.url)) external.push(p.request.url) })
    await ctl.send('Runtime.enable'); await ctl.send('Network.enable'); await ctl.send('Page.enable')
    const cev = async (expr) => {
      const r = await ctl.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result.value
    }
    const cshot = async (name) => { if (!SHOTS) return; const { data } = await ctl.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64')) }
    const ate = async (expr, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await cev(expr).catch(() => false)) return true; await sleep(100) } return false }
    const abrirCentral = async () => {
      await ctl.send('Page.navigate', { url: `${ORIGIN}controle.html` })
      await ate('!!window.__controle && document.fonts.status === "loaded"')
    }
    await ctl.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await abrirCentral()
    check(await ate('window.__controle.conectado'), 'central conecta ao palco (handshake hello → state)')
    check(await cev('window.__controle.remoto.pitch.beatId') === 'closing.purpose', 'central vê o pitch no encerramento')
    await cev(`window.__controle.selecionar('fin.limites')`); await sleep(300)
    check(await defState() === '{"active":false,"live":null}', 'selecionar na central não muda o telão (defesa inativa)')
    await cev(`document.querySelector('[data-acao="entrar"]').click()`)
    check(await ate('window.__controle.remoto.defense.active') && await evaluate('window.__keynote.defense.active'), 'botão Entrar liga a defesa no palco')
    check(await sig() === sigFim && (await camada()).filhos === 0, 'entrar pela central: telão continua no encerramento')
    await cev(`window.__controle.selecionar('comp.matriz')`); await sleep(400)
    check((await camada()).filhos === 0, 'selecionar com a defesa ativa: telão não muda até confirmar')
    check(await cev(`document.querySelector('.ctl-tela.sel')?.dataset.tela`) === 'comp.matriz', 'a lista da central acompanha o painel da tela selecionada')
    await cev(`(() => { const i = document.querySelector('[data-ref="busca"]'); i.value = 'imposto'; i.dispatchEvent(new Event('input')) })()`); await sleep(150)
    const achados = await cev(`[...document.querySelectorAll('.ctl-lista [data-tela]')].map((n) => n.dataset.tela)`)
    check(achados.includes('fin.limites') && (await camada()).filhos === 0, `busca "imposto" encontra fin.limites sem tocar o telão (${achados.join(', ')})`)
    await cev(`(() => { const i = document.querySelector('[data-ref="busca"]'); i.value = ''; i.dispatchEvent(new Event('input')) })()`)
    await cev(`window.__controle.selecionar('comp.matriz')`); await sleep(150)
    await cshot('central-selecao')
    await cev(`document.querySelector('[data-ref="exibir"]').click()`)
    check(await ate(`window.__controle.remoto.defense.live === 'comp.matriz'`), 'Exibir no telão: central recebe o novo estado')
    await waitDef()
    check((await camada()).tela === 'comp.matriz', 'Exibir no telão: palco mostra comp.matriz')
    await cshot('central-exibindo')
    // Idempotência: o mesmo cmdId reenviado não reaplica.
    await cev(`(() => { const c = new BroadcastChannel('cognita-keynote-defesa'); const m = (id, tela) => ({ v: 1, kind: 'cmd', from: 'controle', sender: 'teste', cmdId: id, cmd: { type: 'show', tela } }); c.postMessage(m('dup-1', 'fin.fluxo')); setTimeout(() => c.postMessage(m('dup-2', 'risk.matriz')), 150); setTimeout(() => { c.postMessage(m('dup-1', 'fin.fluxo')); c.close() }, 300) })()`)
    await sleep(900); await waitDef()
    check((await camada()).tela === 'risk.matriz', 'comando repetido (mesmo cmdId) é ignorado: telão fica em risk.matriz')
    // Mensagem de outra versão ou malformada é ignorada.
    await cev(`(() => { const c = new BroadcastChannel('cognita-keynote-defesa'); c.postMessage({ v: 99, kind: 'cmd', from: 'controle', sender: 'x', cmdId: 'z', cmd: { type: 'exit' } }); c.postMessage({ kind: 'cmd', cmd: { type: 'exit' } }); c.close() })()`)
    await sleep(400)
    check(await evaluate('window.__keynote.defense.active'), 'mensagens malformadas ou de outra versão não mexem no palco')
    // Reload do palco: a central reconecta e vê a mesma tela.
    await navigate(`${BASE}#closing.purpose`)
    check((await camada()).tela === 'risk.matriz', 'reload do palco mantém risk.matriz')
    check(await ate(`window.__controle.conectado && window.__controle.remoto.defense.live === 'risk.matriz'`), 'central reconecta após reload do palco')
    // Reload da central: handshake devolve o estado atual.
    await abrirCentral()
    check(await ate(`window.__controle.conectado && window.__controle.remoto.defense.live === 'risk.matriz'`), 'reload da central recupera o estado do palco')
    await cev(`document.querySelector('[data-ref="recolher"]').click()`)
    check(await ate(`window.__controle.remoto.defense.live === null`), 'Recolher volta ao repouso')
    await waitDef(); await sleep(350)
    check(await sig() === sigFim && (await camada()).filhos === 0, 'Recolher: telão no encerramento')
    await cev(`document.querySelector('[data-acao="sair"]').click()`)
    check(await ate(`window.__controle.remoto.defense.active === false`) && !(await evaluate('window.__keynote.defense.active')), 'Sair pela central desliga a defesa')
    check(await beatAtual() === 'closing.purpose' && await sig() === sigFim, 'após sair pela central: pitch no encerramento, íntegro')
    // Fora do encerramento a central não consegue entrar.
    await dispatch({ type: 'goto', beatId: 'plan-a.funding' }); await sleep(300)
    check(await ate(`window.__controle.remoto.pitch.beatId === 'plan-a.funding'`), 'central acompanha a batida do pitch')
    check(await cev(`document.querySelector('[data-acao="entrar"]').disabled`), 'Entrar desabilitado fora do encerramento')
    await cev(`window.__controle.enviar({ type: 'enter' }, 'teste')`); await sleep(500)
    check(!(await evaluate('window.__keynote.defense.active')), 'comando de entrar fora do encerramento é recusado pelo palco')
    await confere('plan-a.funding', 'pitch intacto após a recusa')
    await cshot('central-pitch')
    // Palco fechado: a central mostra a queda.
    await cdp.send('Page.navigate', { url: 'about:blank' }); await sleep(300)
    check(await ate('!window.__controle.conectado', 6000), 'central mostra "sem conexão" quando o palco fecha')
    await cshot('central-sem-conexao')
    ctl.close()
    await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${alvo2.id}`).catch(() => {})

    // ── 11. Console e rede ─────────────────────────────────────────────
    console.log('\n11. Console e rede')
    check(consoleErrors.length === 0, `sem erros de console (${consoleErrors.length})`)
    consoleErrors.slice(0, 5).forEach((e) => console.log('     ', e))
    check(external.length === 0, `nenhuma requisição fora do localhost (${external.length})`)
    external.slice(0, 5).forEach((u) => console.log('     ', u))
    check(failed.length === 0, `nenhuma requisição falhou (${failed.join(', ') || '0'})`)
  } finally {
    cdp?.close()
    edge.kill()
    vite.kill()
    await sleep(400)
    try { rmSync(profile, { recursive: true, force: true }) } catch {}
  }

  console.log(`\nScreenshots: ${SHOTS ? OUT : '(desligados)'}`)
  if (failures.length) {
    console.log(`\n${failures.length} FALHA(S).`)
    process.exit(1)
  }
  console.log('\nTudo certo.')
}

main().catch((err) => { console.error(err); process.exit(1) })
