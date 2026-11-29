// Cena applicability (85 s) — prova de conceito da linguagem visual.
// Jornada única, dados fictícios: perfil → ajuste → atividade → mediação
// → registro e família. Cada batida tem um ESTADO completo (LAYOUT +
// CASCA); `apply(chave)` coloca a tela exatamente nesse estado. As
// timelines só animam do estado anterior até o próximo e terminam
// chamando `apply` — voltar, saltar e recarregar nunca dependem delas.
import './applicability.css'
import '../../demo/casca-crianca.css'
import '../../demo/produto.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { centerInStage } from '../../engine/viewport.js'
import { asset } from '../../assets.js'
import { createCasca } from '../../demo/casca-crianca.js'
import { buildTutorWindow, buildFamilyPhone } from '../../demo/telas-adulto.js'
import { MOLDES_REGISTRO } from '../../demo/moldes-registro.js'
import { composeFamilySummary, fraseAtividades, COMO_ENCERROU_LABEL, formatDuracaoAprox } from '../../demo/registro-sessao.js'
import { CASO } from './caso.js'

const CYCLE = ['Conhecer', 'Adaptar', 'Mediar', 'Observar', 'Aprender']

// ── Geometria (px do palco 1920×1080) ─────────────────────────────────
const WIN = { left: 96, top: 184, h: 840, wFull: 1728, wSide: 1060 }
const DEV = { w: 996, h: 894 } // tela 952×850 (560×500 × zoom 1.7) + moldura 22
const PH = { left: 1354, top: 184, h: 840 }
const devAt = (cx, cy, scale) => ({ x: cx - DEV.w / 2, y: cy - DEV.h / 2, scale })

const DEV_PREVIEW = devAt(1500, 640, 0.62)
const DEV_CHILD = devAt(960, 600, 0.94)
const DEV_MEDIATE = devAt(720, 600, 0.94)

const LAYOUT = {
  pre: { win: { a: 0, x: 0, y: 40, w: WIN.wFull, view: 'perfil' }, focus: false, from: 0, dev: { a: 0, ...DEV_PREVIEW }, devLabel: 0, decision: 0, exec: 0, ph: 0, flow: 0, cycle: { a: 0, step: 0 } },
  profile: { win: { a: 1, x: 0, y: 0, w: WIN.wFull, view: 'perfil' }, focus: true, from: 0, dev: { a: 0, ...DEV_PREVIEW }, devLabel: 0, decision: 0, exec: 0, ph: 0, flow: 0, cycle: { a: 1, step: 0 } },
  adapt: { win: { a: 1, x: 0, y: 0, w: WIN.wSide, view: 'wizard' }, focus: true, from: 1, dev: { a: 1, ...DEV_PREVIEW }, devLabel: 1, decision: 0, exec: 0, ph: 0, flow: 0, cycle: { a: 1, step: 1 } },
  child: { win: { a: 0, x: -80, y: 0, w: WIN.wSide, view: 'wizard' }, focus: true, from: 0, dev: { a: 1, ...DEV_CHILD }, devLabel: 0, decision: 0, exec: 0, ph: 0, flow: 0, cycle: { a: 1, step: 2 } },
  mediate: { win: { a: 0, x: -80, y: 0, w: WIN.wSide, view: 'registro' }, focus: true, from: 0, dev: { a: 1, ...DEV_MEDIATE }, devLabel: 0, decision: 1, exec: 1, ph: 0, flow: 0, cycle: { a: 1, step: 3 } },
  followup: { win: { a: 1, x: 0, y: 0, w: WIN.wSide, view: 'registro' }, focus: true, from: 0, dev: { a: 0, ...DEV_MEDIATE, scale: 0.8 }, devLabel: 0, decision: 0, exec: 0, ph: 1, flow: 1, cycle: { a: 1, step: 4, loop: true } },
}

// ── Estados da casca por batida ───────────────────────────────────────
const A = CASO.atividade
const BASE = {
  molde: A.molde, tema: A.tema, semente: A.semente,
  instrucao: MOLDES_REGISTRO[A.molde].instrucaoPadrao,
  feedback: 'acerto', sheet: false, escolha: null, segurando: false,
}
const CFG_ADAPT = A.configAjustada
const CFG_MEDIATE = { ...CFG_ADAPT, nivel: CFG_ADAPT.nivel + (CASO.mediacao.acao === 'mais-dificil' ? 1 : -1) }
const CASCA = {
  pre: { ...BASE, tela: 'atividade', config: A.configPadrao, rodada: 0, contados: 0 },
  profile: { ...BASE, tela: 'atividade', config: A.configPadrao, rodada: 0, contados: 0 },
  adapt: { ...BASE, tela: 'atividade', config: CFG_ADAPT, rodada: 0, contados: 0 },
  // Congela no instante "3 de 3" (no Hub, 650 ms depois vem o feedback —
  // ele aparece no início da batida seguinte, mantendo a ordem real).
  child: { ...BASE, tela: 'atividade', config: CFG_ADAPT, rodada: 0, contados: CFG_ADAPT.quantidade },
  mediate: { ...BASE, tela: 'atividade', config: CFG_MEDIATE, rodada: 1, contados: 0 },
  followup: { ...BASE, tela: 'atividade', config: CFG_MEDIATE, rodada: 1, contados: 0 },
}
const SLIDER = { pre: A.configPadrao.quantidade, profile: A.configPadrao.quantidade }
const ACAO_LABEL = { 'mais-dificil': 'Mais difícil', 'mais-facil': 'Mais fácil' }

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function devolutiva() {
  const molde = MOLDES_REGISTRO[A.molde]
  const temaLabel = molde.temas.find((t) => t.id === A.tema)?.label || ''
  return composeFamilySummary({
    nome: CASO.crianca.nome,
    atividadeFrase: fraseAtividades([molde.tituloPadrao(temaLabel)]),
    participacao: CASO.registro.participacao,
    apoio: CASO.registro.apoio,
    resultado: CASO.registro.resultado,
  })
}

function create({ root, stage }) {
  const c = CASO.crianca
  const [tagTemaKey, tagQtdKey] = [CASO.destaque.tema, CASO.destaque.quantidade]
  const e = CASO.execucao
  const temaLabel = MOLDES_REGISTRO[A.molde].temas.find((t) => t.id === A.tema)?.label || ''

  const wrap = document.createElement('div')
  wrap.className = 'ap stage-night'
  wrap.innerHTML = `
    <div class="ap-cycle" data-ref="cycle">
      ${CYCLE.map((s, i) => `${i ? '<span class="sep"></span>' : ''}<span class="st" data-st="${i}">${s}</span>`).join('')}
      <span class="loop" data-ref="loop">↺</span>
    </div>
    <div class="demo-seal">Demonstração local · dados fictícios</div>
    <div class="ap-from" data-ref="from">
      <span class="lbl" data-ref="fromLbl">Do perfil de ${esc(c.nome)}</span>
      <span class="ap-tag" data-ref="tagTema"><i>Motiva</i>${esc(c.motiva[0])}</span>
      <span class="ap-tag" data-ref="tagQtd"><i>Evitar</i>${esc(c.evitar[1])}</span>
    </div>
    <div class="surface-label" data-ref="devLabel">O que a criança vê — <b>ao vivo</b></div>
    <div class="dev" data-ref="dev"><div class="dev-screen"><div data-ref="cascaHost"></div></div></div>
    <div class="ap-decision" data-ref="decision">
      <span class="lbl" data-ref="decLbl">Decisão do adulto</span>
      <span class="ap-tag" data-ref="decTag"><i>${ACAO_LABEL[CASO.mediacao.acao]}</i>nível ${CFG_ADAPT.nivel} → ${CFG_MEDIATE.nivel}</span>
    </div>
    <div class="ap-exec" data-ref="exec">
      <p class="kicker">Salvo ao encerrar a atividade</p>
      <h3>${esc(MOLDES_REGISTRO[A.molde].tituloPadrao(temaLabel))}</h3>
      <dl>
        <div><dt>Nível final</dt><dd class="up">${e.nivelFinal}</dd></div>
        <div><dt>Precisou de “mais fácil”</dt><dd>${e.precisouMaisFacil ? 'Sim' : 'Não'}</dd></div>
        <div><dt>Tempo aproximado</dt><dd>${esc(formatDuracaoAprox(e.tempoSegundos))}</dd></div>
        <div><dt>Como encerrou</dt><dd>${esc(COMO_ENCERROU_LABEL[e.comoEncerrou])}</dd></div>
      </dl>
      <p class="foot">Chega ao tutor em Sessões, aguardando registro.</p>
    </div>
    <div class="ap-flow" data-ref="flow">
      <svg viewBox="0 0 176 40" aria-hidden="true"><path data-ref="flowPath" d="M4 20 H164 M150 8 L166 20 L150 32"/></svg>
      <p data-ref="flowTxt"><b>Devolutiva</b>revisada pelo tutor</p>
    </div>
    <div class="ap-cursor" data-ref="cursor"><svg viewBox="0 0 24 24"><path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11 13.3 L18 13 Z" fill="#fff" stroke="#290B30" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
    <div class="ap-touch" data-ref="touch"></div>`

  const ref = {}
  wrap.querySelectorAll('[data-ref]').forEach((n) => { ref[n.dataset.ref] = n })
  wrap.style.setProperty('--tex-rosetas', `url("${asset('rosetas-maracaja (1).svg')}")`)

  const tw = buildTutorWindow(CASO)
  Object.assign(tw.root.style, { left: `${WIN.left}px`, top: `${WIN.top}px`, height: `${WIN.h}px` })
  ref.cycle.after(tw.root)

  const ph = buildFamilyPhone(CASO, devolutiva())
  Object.assign(ph.root.style, { left: `${PH.left}px`, top: `${PH.top}px`, height: `${PH.h}px` })
  ref.flow.after(ph.root)

  Object.assign(ref.devLabel.style, { left: `${DEV_PREVIEW.x + DEV.w / 2}px`, top: `${DEV_PREVIEW.y + DEV.h * (1 - DEV_PREVIEW.scale) / 2 - 56}px`, transform: 'translateX(-50%)' })

  root.appendChild(wrap)
  const casca = createCasca(ref.cascaHost)
  const flowLen = ref.flowPath.getTotalLength()

  const chipTema = tw.chip(tagTemaKey)
  const chipQtd = tw.chip(tagQtdKey)
  const answerRows = [tw.ref.exec, ...tw.ref.answers.children, tw.ref.note]
  const at = (el) => centerInStage(stage, el)

  function markCycle(step, loop) {
    ref.cycle.querySelectorAll('.st').forEach((n) => {
      const i = Number(n.dataset.st)
      n.classList.toggle('on', loop ? true : i === step)
      n.classList.toggle('done', !loop && i < step)
    })
  }

  function setCycle({ a, step, loop }) {
    gsap.set(ref.cycle, { autoAlpha: a })
    markCycle(step, loop)
    gsap.set(ref.loop, { autoAlpha: loop ? 1 : 0, rotate: 0 })
  }

  function setView(view) {
    Object.entries(tw.views).forEach(([k, v]) => gsap.set(v, { autoAlpha: k === view ? 1 : 0 }))
  }

  // Estado completo de uma batida. Toda propriedade que alguma timeline
  // anima é redefinida aqui (é isso que torna voltar/saltar determinístico).
  const animated = () => [tw.root, ...Object.values(tw.views), tw.ref.temaOpt, ref.from, ref.fromLbl, ref.tagTema, ref.tagQtd, ref.dev, ref.devLabel, ref.decision, ref.decLbl, ref.decTag, ref.exec, ref.flow, ref.flowPath, ref.flowTxt, ph.root, ref.cursor, ref.touch, chipTema, chipQtd, ...answerRows, ref.cycle, ref.loop, casca.el.sheet, casca.el.backdrop]

  function apply(key) {
    const L = LAYOUT[key]
    gsap.killTweensOf(animated())
    setCycle(L.cycle)
    gsap.set([ref.fromLbl, ref.flowTxt], { autoAlpha: 1 })
    gsap.set(tw.ref.temaOpt, { scale: 1 })
    gsap.set(tw.root, { autoAlpha: L.win.a, x: L.win.x, y: L.win.y, width: L.win.w })
    setView(L.win.view)
    chipTema.classList.toggle('is-focus', L.focus)
    chipQtd.classList.toggle('is-focus', L.focus)
    gsap.set([chipTema, chipQtd], { scale: 1 })
    tw.setSlider(SLIDER[key] ?? CFG_ADAPT.quantidade)
    gsap.set(answerRows, { autoAlpha: 1, y: 0 })
    gsap.set(ref.from, { autoAlpha: L.from })
    gsap.set([ref.tagTema, ref.tagQtd], { autoAlpha: 1, x: 0, y: 0, scale: 1 })
    ref.cascaHost.classList.remove('is-live')
    casca.render(CASCA[key])
    gsap.set(ref.dev, { autoAlpha: L.dev.a, x: L.dev.x, y: L.dev.y, scale: L.dev.scale })
    gsap.set(ref.devLabel, { autoAlpha: L.devLabel })
    gsap.set(ref.decision, { autoAlpha: L.decision })
    gsap.set([ref.decLbl, ref.decTag], { autoAlpha: 1, x: 0, y: 0, scale: 1 })
    gsap.set(ref.exec, { autoAlpha: L.exec, x: 0 })
    gsap.set(ph.root, { autoAlpha: L.ph, x: 0 })
    gsap.set(ref.flow, { autoAlpha: L.flow })
    gsap.set(ref.flowPath, { strokeDasharray: flowLen, strokeDashoffset: 0 })
    gsap.set([ref.cursor, ref.touch], { autoAlpha: 0 })
  }

  // ── Micro-ações reutilizáveis ───────────────────────────────────────
  const pulse = (tl, el, pos) => tl.fromTo(el, { scale: 1 }, { scale: 1.09, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.inOut' }, pos)

  function tap(tl, getEl, pos, onTap) {
    tl.set(ref.touch, { x: () => at(getEl()).x, y: () => at(getEl()).y, scale: 0.5, autoAlpha: 0 }, pos)
    tl.to(ref.touch, { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'power2.out' })
    if (onTap) tl.call(onTap)
    tl.to(ref.touch, { autoAlpha: 0, scale: 1.35, duration: 0.3, ease: 'power1.out' })
  }

  function cursorTo(tl, getEl, pos, dur = 0.6) {
    tl.to(ref.cursor, { x: () => at(getEl()).x, y: () => at(getEl()).y, duration: dur, ease: 'power2.inOut' }, pos)
  }

  // ── Transições (do estado anterior para o da batida) ─────────────────
  const BUILD = {
    profile(tl) {
      tl.fromTo(ref.cycle, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0)
      tl.fromTo(tw.root, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: MOTION.slow }, 0.1)
      // As duas preferências que vão orientar o ajuste ganham foco.
      ;[chipTema, chipQtd].forEach((chip, i) => {
        tl.call(() => chip.classList.add('is-focus'), null, 1.3 + i * 0.45)
        pulse(tl, chip, 1.3 + i * 0.45)
      })
    },

    adapt(tl) {
      // Preferências viajam do perfil para a faixa "Do perfil de Lia".
      tl.set(ref.from, { autoAlpha: 1 }, 0)
      ;[[ref.tagTema, chipTema], [ref.tagQtd, chipQtd]].forEach(([tag, chip], i) => {
        const d = () => { const s = at(chip); const t = at(tag); return { x: s.x - t.x, y: s.y - t.y } }
        tl.fromTo(tag, { x: () => d().x, y: () => d().y, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: MOTION.slow, ease: MOTION.easeInOut }, 0.05 + i * 0.12)
      })
      tl.fromTo(ref.fromLbl, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast }, 0.5)
      // Perfil sai e assistente entra em sobreposição (a janela nunca fica vazia).
      tl.to(tw.views.perfil, { autoAlpha: 0, duration: 0.25, ease: 'none' }, 0.1)
      tl.to(tw.root, { width: WIN.wSide, duration: MOTION.slow, ease: MOTION.easeInOut }, 0.15)
      tl.fromTo(tw.views.wizard, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, 0.22)
      // Prévia real do Modo Criança com os padrões do molde (5 itens).
      tl.fromTo(ref.dev, { autoAlpha: 0, scale: DEV_PREVIEW.scale * 0.9 }, { autoAlpha: 1, scale: DEV_PREVIEW.scale, duration: MOTION.slow }, 0.7)
      tl.fromTo(ref.devLabel, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0.9)

      // O tutor escolhe o tema…
      tl.set(ref.cursor, { x: () => at(tw.ref.temaOpt).x + 120, y: () => at(tw.ref.temaOpt).y + 90 }, 1.7)
      tl.to(ref.cursor, { autoAlpha: 1, duration: 0.2 }, 1.7)
      cursorTo(tl, () => tw.ref.temaOpt, 1.9, 0.5)
      pulse(tl, tw.ref.temaOpt, '>')
      pulse(tl, ref.tagTema, '<')

      // …e reduz a quantidade de itens: a prévia acompanha, item a item.
      cursorTo(tl, () => tw.ref.sliderThumb, '+=0.35', 0.6)
      pulse(tl, ref.tagQtd, '>')
      const proxy = { v: A.configPadrao.quantidade }
      let shown = proxy.v
      tl.to(proxy, {
        v: CFG_ADAPT.quantidade,
        duration: 1.3,
        ease: 'power1.inOut',
        onUpdate() {
          tw.setSlider(proxy.v)
          const p = at(tw.ref.sliderThumb)
          gsap.set(ref.cursor, { x: p.x, y: p.y })
          const n = Math.round(proxy.v)
          if (n !== shown) {
            shown = n
            casca.render({ ...CASCA.adapt, config: { ...CFG_ADAPT, quantidade: n } })
          }
        },
      }, '<')
      tl.to(ref.cursor, { autoAlpha: 0, duration: 0.3 }, '+=0.5')
    },

    child(tl) {
      tl.to(tw.root, { autoAlpha: 0, x: -80, duration: MOTION.base }, 0)
      tl.to([ref.from, ref.devLabel], { autoAlpha: 0, duration: MOTION.fast }, 0)
      tl.to(ref.dev, { x: DEV_CHILD.x, y: DEV_CHILD.y, scale: DEV_CHILD.scale, duration: MOTION.slow, ease: MOTION.easeInOut }, 0.1)
      // "Salvar e fazer agora" abre a casca pelo acolhimento (= Hub).
      tl.call(() => {
        ref.cascaHost.classList.add('is-live')
        casca.render({ ...CASCA.adapt, tela: 'acolhimento' })
      }, null, 0.2)
      tap(tl, () => casca.el.btnPrincipal, 1.6, () => casca.render({ ...CASCA.adapt, tela: 'atividade' }))
      for (let i = 0; i < CFG_ADAPT.quantidade; i += 1) {
        tap(tl, () => casca.mold.itens[i], i === 0 ? '+=0.55' : '+=0.15', () => casca.mold.contarProximo())
      }
    },

    mediate(tl) {
      const fb = { ...CASCA.child, tela: 'feedback', rodada: 1, contados: 0 }
      const r2 = { ...CASCA.mediate, config: CFG_ADAPT } // rodada 2 ainda no nível ajustado
      const escolhido = () => casca.el.sheet.querySelector(`[data-adult-action="${CASO.mediacao.acao}"]`)
      tl.to(ref.dev, { x: DEV_MEDIATE.x, y: DEV_MEDIATE.y, scale: DEV_MEDIATE.scale, duration: MOTION.slow, ease: MOTION.easeInOut }, 0)
      tl.call(() => ref.cascaHost.classList.add('is-live'), null, 0)
      // = Hub: depois de concluir, o feedback; "Continuar" abre a rodada 2.
      tl.call(() => casca.render(fb), null, 0.4)
      tap(tl, () => casca.el.btnPrincipal, 1.5, () => casca.render(r2))
      // Adulto toca e segura o botão discreto (trava contra toque acidental).
      tl.set(ref.touch, { x: () => at(casca.el.adultBtn).x, y: () => at(casca.el.adultBtn).y, scale: 0.5, autoAlpha: 0 }, '+=0.8')
      tl.to(ref.touch, { autoAlpha: 1, scale: 1, duration: 0.14 })
      tl.call(() => casca.render({ ...r2, segurando: true }))
      tl.to(ref.touch, { scale: 0.92, duration: 0.55, ease: 'none' })
      tl.call(() => casca.render({ ...r2, segurando: false }))
      tl.to(ref.touch, { autoAlpha: 0, duration: 0.2 })
      tl.to(casca.el.sheet, { yPercent: 0, duration: 0.34, ease: 'power2.out' }, '<')
      tl.to(casca.el.backdrop, { autoAlpha: 1, duration: 0.25 }, '<')
      tl.call(() => casca.render({ ...r2, sheet: true }))
      // Decisão do adulto (avançar): ela sai da folha e fica no palco.
      tap(tl, escolhido, '+=0.7', () => casca.render({ ...r2, sheet: true, escolha: CASO.mediacao.acao }))
      tl.set(ref.decision, { autoAlpha: 1 })
      // Medida no instante em que começa (folha aberta), não na construção.
      tl.fromTo(ref.decTag, {
        x: () => at(escolhido()).x - at(ref.decTag).x,
        y: () => at(escolhido()).y - at(ref.decTag).y,
        autoAlpha: 0, scale: 0.85,
      }, { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: MOTION.slow, ease: MOTION.easeInOut, immediateRender: false }, '<')
      tl.fromTo(ref.decLbl, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast }, '<0.3')
      tl.to(casca.el.sheet, { yPercent: 105, duration: 0.3, ease: 'power2.in' }, '<')
      tl.to(casca.el.backdrop, { autoAlpha: 0, duration: 0.25 }, '<')
      tl.call(() => casca.render(CASCA.mediate))
      // O que fica registrado dessa atividade.
      tl.fromTo(ref.exec, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: MOTION.base }, '+=0.5')
    },

    followup(tl) {
      tl.to(ref.exec, { autoAlpha: 0, x: 40, duration: MOTION.fast }, 0)
      tl.to(ref.decision, { autoAlpha: 0, duration: MOTION.fast }, 0)
      tl.to(ref.dev, { autoAlpha: 0, scale: 0.8, duration: MOTION.base }, 0)
      tl.call(() => setView('registro'), null, 0)
      tl.fromTo(tw.root, { autoAlpha: 0, x: -80 }, { autoAlpha: 1, x: 0, duration: MOTION.slow }, 0.3)
      tl.fromTo(answerRows, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.3 }, 0.8)
      tl.set(ref.flow, { autoAlpha: 1 }, '+=0.2')
      tl.fromTo(ref.flowPath, { strokeDashoffset: flowLen }, { strokeDashoffset: 0, duration: MOTION.base, ease: 'power2.inOut' }, '<')
      tl.fromTo(ref.flowTxt, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast }, '<0.2')
      tl.fromTo(ph.root, { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: MOTION.slow }, '-=0.1')
      tl.call(() => setCycle(LAYOUT.followup.cycle), null, '-=0.2')
      tl.fromTo(ref.loop, { autoAlpha: 0, rotate: -120 }, { autoAlpha: 1, rotate: 0, duration: MOTION.slow }, '<')
    },
  }

  return {
    enter(beatId, { from, animate }) {
      const key = beatId.split('.')[1]
      if (!LAYOUT[key]) throw new Error(`[applicability] batida desconhecida: ${beatId}`)
      if (!animate) { apply(key); return null }
      const fromKey = from ? from.split('.')[1] : 'pre'
      apply(fromKey)
      const tl = newTimeline(beatId)
      // O marcador do ciclo muda junto com o clique, não no fim da animação.
      tl.call(() => markCycle(LAYOUT[key].cycle.step, false), null, 0)
      BUILD[key](tl)
      tl.call(() => apply(key))
      return tl
    },
    destroy() {
      gsap.killTweensOf(animated())
      casca.destroy()
      wrap.remove()
    },
  }
}

export default { id: 'applicability', create }
