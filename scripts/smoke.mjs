// Teste de fumaça do build (dist) num navegador real, sem dependências:
// Edge/Chrome headless + Chrome DevTools Protocol (WebSocket nativo do Node).
//
//   npm run build && npm run smoke [-- --out <pasta>] [-- --no-shots]
//
// Verifica: carregamento sem erros de console; nenhuma requisição fora de
// 127.0.0.1; assets e fontes carregados; ida/volta/saltos/replay/cliques
// rápidos/reload caem no MESMO estado que o salto direto (determinismo);
// escala do palco em 1920×1080, 1366×768 e 1024×768. Salva screenshots.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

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

  const vite = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore' })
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

    // ── 1. Carga e recursos ───────────────────────────────────────────
    console.log('\n1. Carga inicial (1920×1080)')
    await viewport(1920, 1080)
    await navigate(BASE)
    const beats = await evaluate('window.__keynote.presenter.nav.beats.map((b) => b.beatId)')
    check(beats.length === 18, `catálogo com 18 batidas (${beats.length})`)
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
    for (const [inicio, n] of [['product.ecosystem', 6], ['validation.listen', 3], ['finance.learning', 3], ['innovation.compare', 3]]) {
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
    for (const [a, b] of [['applicability.adapt', 'applicability.followup'], ['finance.revenue', 'finance.cash'], ['validation.listen', 'validation.learning2'], ['finance.costs', 'validation.learning1']]) {
      await dispatch({ type: 'goto', beatId: a })
      await dispatch({ type: 'next' }); await sleep(400)
      await dispatch({ type: 'goto', beatId: b }); await sleep(60)
      await confere(b, `salto para ${b} no meio da animação de ${a} → íntegro`)
    }

    // ── 6. Replay ──────────────────────────────────────────────────────
    console.log('\n6. Replay (R) de cada batida das cenas prontas')
    for (const id of beats.filter((b) => pronta(b))) {
      await dispatch({ type: 'goto', beatId: id })
      await dispatch({ type: 'replay' }); await waitIdle(); await sleep(80)
      await confere(id, `replay ${id}`)
    }

    // ── 7. Repetição de tecla segurada e teclado real ──────────────────
    console.log('\n7. Teclado (eventos reais)')
    await dispatch({ type: 'goto', beatId: 'applicability.profile' }); await sleep(250)
    const key = async (k, code, extra = {}) => {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: extra.vk, ...extra })
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: extra.vk })
    }
    await key('PageDown', 'PageDown', { vk: 34 }); await settle(); await waitIdle(); await sleep(250)
    check(await beatAtual() === 'applicability.adapt', 'PageDown avança uma batida')
    await key('ArrowRight', 'ArrowRight', { vk: 39, autoRepeat: true }); await sleep(250)
    check(await beatAtual() === 'applicability.adapt', 'tecla segurada (autoRepeat) não avança')
    await key('PageUp', 'PageUp', { vk: 33 }); await sleep(250)
    check(await beatAtual() === 'applicability.profile', 'PageUp volta')
    await key('7', 'Digit7', { vk: 55, text: '7' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'finance.learning', '7 + Enter salta para a cena 7 (finance)')
    await key('3', 'Digit3', { vk: 51, text: '3' }); await key('Enter', 'Enter', { vk: 13 }); await sleep(250)
    check(await beatAtual() === 'validation.listen', '3 + Enter salta para a cena 3 (validation)')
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
    for (const id of ['applicability.mediate', 'finance.cash', 'validation.learning1']) {
      await navigate(`${BASE}#${id}`)
      await confere(id, `reload em #${id} reconstrói o mesmo estado`)
    }

    // ── 9. Escala / letterbox ──────────────────────────────────────────
    console.log('\n9. Escala do palco')
    await dispatch({ type: 'goto', beatId: 'finance.cash' }); await sleep(200)
    for (const [w, h] of [[1920, 1080], [1366, 768], [1024, 768], [1280, 1024]]) {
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
    for (const inicio of ['validation.listen', 'applicability.profile', 'finance.learning']) {
      await navigate(`${ORIGIN}?motion=off#${inicio}`)
      check(await evaluate('document.documentElement.dataset.motion') === 'reduced', `?motion=off marca modo reduzido (${inicio.split('.')[0]})`)
      const cena = inicio.split('.')[0]
      for (const id of beats.filter((b) => b.startsWith(`${cena}.`)).slice(1)) {
        await dispatch({ type: 'next' }); await sleep(30)
        const busy = await evaluate('window.__keynote.presenter.busy')
        const s = await sig()
        check(!busy && s === ref[id], `avanço estático instantâneo e idêntico → ${id}`)
        if (s !== ref[id]) console.log(diffSig(ref[id], s))
      }
    }

    // ── 10b. Validação sem fotos (?fotos=off) ──────────────────────────
    console.log('\n10b. Validação sem fotos (contingência de autorização)')
    for (const id of ['validation.listen', 'validation.learning2']) {
      await navigate(`${BASE}&fotos=off#${id}`)
      const r = await evaluate(`(() => { const l = document.querySelector('.scene-layer'); return { imgs: l.querySelectorAll('.vx-foto img').length, textos: l.querySelectorAll('.vx-foto--texto').length } })()`)
      check(r.imgs === 0 && r.textos === 2, `${id}: nenhuma foto, composição textual no lugar (${r.textos})`)
      await shot(`fotos-off-${id}`)
    }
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
