// Cena applicability (V2 · 55 s) — página 8: UMA composição persistente
// com quatro estados manuais, o ciclo do deck (Conhecer → Adaptar →
// Mediar → Aprender ↺). Fixos durante a cena: o ciclo (topo esquerdo), a
// faixa do caso (perfil da Lia + decisões, que se acumulam) e a marca de
// caso fictício. A área dominante mostra a demo funcional e evolui:
//   know     perfil real do tutor; as preferências viram a faixa do caso;
//   adapt    assistente real + prévia ao vivo: tema Dinossauros, 5 → 3 itens;
//   mediate  Modo Criança real: conta 3, o adulto escolhe "Mais difícil"
//            (nível 1 → 2, 3 → 4 dinossauros) e a decisão vai para a faixa;
//   learn    registro da sessão: o que a plataforma grava × o que o tutor
//            anota → devolutiva à família (composeFamilySummary, real).
// Cada estado é COMPLETO (LAYOUT + CASCA); `apply(chave)` o desenha. As
// timelines só animam do estado anterior até o novo e terminam em `apply`.
import './applicability.css'
import '../../demo/casca-crianca.css'
import '../../demo/produto.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { centerInStage } from '../../engine/viewport.js'
import { asset } from '../../assets.js'
import { createCasca } from '../../demo/casca-crianca.js'
import { buildTutorWindow, buildFamilyPhone } from '../../demo/telas-adulto.js'
import { MOLDES_REGISTRO } from '../../demo/moldes-registro.js'
import { CASO, devolutivaDoCaso } from './caso.js'
import { criarCiclo, marcarCiclo, CICLO_DECK } from '../../components/ciclo.js'
import { TUTOR_HERO, JANELA_TUTOR } from '../shared/handoff.js'

// ── Geometria (px do palco 1920×1080) ─────────────────────────────────
const WIN = { left: JANELA_TUTOR.left, top: JANELA_TUTOR.top, h: JANELA_TUTOR.h, wFull: JANELA_TUTOR.w, wSide: 1060 }
const DEV = { w: 996, h: 894 } // tela 952×850 (560×500 × zoom 1.7) + moldura 22
const PH = { left: 1824 - 470 * 0.88, top: 214, h: 860, scale: 0.88 } // borda direita na margem
const devAt = (cx, cy, scale) => ({ x: cx - DEV.w / 2, y: cy - DEV.h / 2, scale })

const DEV_PREVIEW = devAt(1500, 640, 0.62)
const DEV_MEDIAR = devAt(960, 612, 0.94)
const DEV_SAI = { ...DEV_MEDIAR, scale: 0.8 }

const ORDEM = ['pre', 'know', 'adapt', 'mediate', 'learn']
const LAYOUT = {
  // pre: o painel na posição/escala em que a Estruturação o deixou
  // (scenes/shared/handoff.js) — a entrada o faz crescer até cheio.
  pre: { win: { a: 1, x: TUTOR_HERO.left - WIN.left, y: TUTOR_HERO.top - WIN.top, s: TUTOR_HERO.scale, w: WIN.wFull, view: 'perfil' }, focus: false, caso: 0, dev: { a: 0, ...DEV_PREVIEW }, devLabel: 0, ajuste: 0, decisao: 0, notas: 0, ph: 0, cycle: { a: 0, step: 0 } },
  know: { win: { a: 1, x: 0, y: 0, w: WIN.wFull, view: 'perfil' }, focus: true, caso: 1, dev: { a: 0, ...DEV_PREVIEW }, devLabel: 0, ajuste: 0, decisao: 0, notas: 0, ph: 0, cycle: { a: 1, step: 0 } },
  adapt: { win: { a: 1, x: 0, y: 0, w: WIN.wSide, view: 'wizard' }, focus: true, caso: 1, dev: { a: 1, ...DEV_PREVIEW }, devLabel: 1, ajuste: 1, decisao: 0, notas: 0, ph: 0, cycle: { a: 1, step: 1 } },
  mediate: { win: { a: 0, x: -80, y: 0, w: WIN.wSide, view: 'wizard' }, focus: true, caso: 1, dev: { a: 1, ...DEV_MEDIAR }, devLabel: 0, ajuste: 1, decisao: 1, notas: 0, ph: 0, cycle: { a: 1, step: 2 } },
  learn: { win: { a: 1, x: 0, y: 0, w: WIN.wSide, view: 'registro' }, focus: true, caso: 1, dev: { a: 0, ...DEV_SAI }, devLabel: 0, ajuste: 1, decisao: 1, notas: 1, ph: 1, cycle: { a: 1, step: 3, loop: true } },
}

// ── Estados da casca por estado da cena ────────────────────────────────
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
  know: { ...BASE, tela: 'atividade', config: A.configPadrao, rodada: 0, contados: 0 },
  adapt: { ...BASE, tela: 'atividade', config: CFG_ADAPT, rodada: 0, contados: 0 },
  // Depois da decisão: rodada 2 já no nível novo (4 dinossauros).
  mediate: { ...BASE, tela: 'atividade', config: CFG_MEDIATE, rodada: 1, contados: 0 },
  learn: { ...BASE, tela: 'atividade', config: CFG_MEDIATE, rodada: 1, contados: 0 },
}
const SLIDER = { pre: A.configPadrao.quantidade, know: A.configPadrao.quantidade }
const ACAO_LABEL = { 'mais-dificil': 'Mais difícil', 'mais-facil': 'Mais fácil' }

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function create({ root, stage }) {
  const c = CASO.crianca
  const [tagTemaKey, tagQtdKey] = [CASO.destaque.tema, CASO.destaque.quantidade]

  const wrap = document.createElement('div')
  wrap.className = 'ap stage-night'
  wrap.innerHTML = `
    <p class="ap-ficticio" data-ref="ficticio">Caso fictício · demonstração local</p>
    <div class="ap-caso" data-ref="caso">
      <span class="lbl" data-ref="casoLbl">Do perfil de ${esc(c.nome)}</span>
      <span class="ap-tag" data-ref="tagTema"><i>Motiva</i>${esc(c.motiva[0])}</span>
      <span class="ap-tag" data-ref="tagQtd"><i>Evitar</i>${esc(c.evitar[1])}</span>
      <span class="ap-sep" data-ref="decSep"></span>
      <span class="lbl" data-ref="decLbl">Decisões</span>
      <span class="ap-tag" data-ref="ajusteTag"><i>Ajuste</i>${A.configPadrao.quantidade} → ${CFG_ADAPT.quantidade} itens</span>
      <span class="ap-tag" data-ref="decTag"><i>${ACAO_LABEL[CASO.mediacao.acao]}</i>nível ${CFG_ADAPT.nivel} → ${CFG_MEDIATE.nivel}</span>
    </div>
    <div class="surface-label" data-ref="devLabel">O que a criança vê — <b>ao vivo</b></div>
    <div class="dev" data-ref="dev" data-interface="crianca"><div class="dev-screen"><div data-ref="cascaHost"></div></div></div>
    <div class="ap-notas" data-ref="notas">
      <p class="ap-nota ap-nota--sistema" data-ref="notaSistema"><b>Gravado pela plataforma</b>ao encerrar a atividade</p>
      <p class="ap-nota ap-nota--tutor" data-ref="notaTutor"><b>Anotado pelo tutor</b>como foi a sessão</p>
      <div class="ap-flow" data-ref="flow">
        <svg viewBox="0 0 150 40" aria-hidden="true"><path data-ref="flowPath" d="M4 20 H138 M124 8 L140 20 L124 32"/></svg>
        <p data-ref="flowTxt"><b>Devolutiva</b>a partir do registro</p>
      </div>
    </div>
    <div class="ap-cursor" data-ref="cursor"><svg viewBox="0 0 24 24"><path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11 13.3 L18 13 Z" fill="#fff" stroke="#290B30" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
    <div class="ap-touch" data-ref="touch"></div>`

  const ref = {}
  wrap.querySelectorAll('[data-ref]').forEach((n) => { ref[n.dataset.ref] = n })
  wrap.style.setProperty('--tex-rosetas', `url("${asset('rosetas-maracaja (1).svg')}")`)
  const ciclo = criarCiclo({ tamanho: 'faixa', className: 'ap-cycle', passos: CICLO_DECK })
  wrap.prepend(ciclo.el)
  ref.cycle = ciclo.el
  ref.loop = ciclo.loop

  const tw = buildTutorWindow(CASO)
  tw.root.dataset.interface = 'tutor'
  Object.assign(tw.root.style, { left: `${WIN.left}px`, top: `${WIN.top}px`, height: `${WIN.h}px` })
  ref.cycle.after(tw.root)

  const ph = buildFamilyPhone(CASO, devolutivaDoCaso())
  ph.root.dataset.interface = 'familia'
  Object.assign(ph.root.style, { left: `${PH.left}px`, top: `${PH.top}px`, height: `${PH.h}px` })
  ref.notas.after(ph.root)

  Object.assign(ref.devLabel.style, { left: `${DEV_PREVIEW.x + DEV.w / 2}px`, top: `${DEV_PREVIEW.y + DEV.h * (1 - DEV_PREVIEW.scale) / 2 - 56}px` })
  gsap.set(ref.devLabel, { xPercent: -50 })

  root.appendChild(wrap)
  const casca = createCasca(ref.cascaHost)
  const flowLen = ref.flowPath.getTotalLength()

  const chipTema = tw.chip(tagTemaKey)
  const chipQtd = tw.chip(tagQtdKey)
  const answerRows = [tw.ref.exec, ...tw.ref.answers.children, tw.ref.note]
  const casoTags = [ref.tagTema, ref.tagQtd]
  const decisoes = [ref.decSep, ref.decLbl, ref.ajusteTag]
  const at = (el) => centerInStage(stage, el)

  const markCycle = (step, loop) => marcarCiclo(ciclo, step, loop)

  function setCycle({ a, step, loop }) {
    gsap.set(ref.cycle, { autoAlpha: a })
    markCycle(step, loop)
    gsap.set(ref.loop, { autoAlpha: loop ? 1 : 0, rotate: 0 })
  }

  function setView(view) {
    Object.entries(tw.views).forEach(([k, v]) => gsap.set(v, { autoAlpha: k === view ? 1 : 0 }))
  }

  // Estado completo. Toda propriedade que alguma timeline anima é
  // redefinida aqui (é isso que torna voltar/saltar determinístico).
  const animated = () => [tw.root, ...Object.values(tw.views), tw.ref.temaOpt, ref.ficticio, ref.caso, ref.casoLbl, ...casoTags, ...decisoes, ref.decTag, ref.dev, ref.devLabel, ref.notas, ref.notaSistema, ref.notaTutor, ref.flow, ref.flowPath, ref.flowTxt, ph.root, ref.cursor, ref.touch, chipTema, chipQtd, ...answerRows, ref.cycle, ref.loop, casca.el.sheet, casca.el.backdrop]

  function apply(key) {
    const L = LAYOUT[key]
    gsap.killTweensOf(animated())
    setCycle(L.cycle)
    gsap.set(ref.ficticio, { autoAlpha: L.cycle.a })
    gsap.set(tw.ref.temaOpt, { scale: 1 })
    gsap.set(tw.root, { autoAlpha: L.win.a, x: L.win.x, y: L.win.y, width: L.win.w, scale: L.win.s ?? 1, transformOrigin: '0 0' })
    setView(L.win.view)
    chipTema.classList.toggle('is-focus', L.focus)
    chipQtd.classList.toggle('is-focus', L.focus)
    gsap.set([chipTema, chipQtd], { scale: 1 })
    tw.setSlider(SLIDER[key] ?? CFG_ADAPT.quantidade)
    gsap.set(answerRows, { autoAlpha: 1, y: 0 })
    gsap.set(ref.caso, { autoAlpha: L.caso })
    gsap.set([ref.casoLbl, ...casoTags], { autoAlpha: 1, x: 0, y: 0, scale: 1 })
    gsap.set(decisoes, { autoAlpha: L.ajuste, x: 0, y: 0, scale: 1 })
    gsap.set(ref.decTag, { autoAlpha: L.decisao, x: 0, y: 0, scale: 1 })
    ref.cascaHost.classList.remove('is-live')
    casca.render(CASCA[key])
    gsap.set(ref.dev, { autoAlpha: L.dev.a, x: L.dev.x, y: L.dev.y, scale: L.dev.scale })
    gsap.set(ref.devLabel, { autoAlpha: L.devLabel })
    gsap.set(ref.notas, { autoAlpha: L.notas })
    gsap.set([ref.notaSistema, ref.notaTutor, ref.flow, ref.flowTxt], { autoAlpha: 1, x: 0 })
    gsap.set(ph.root, { autoAlpha: L.ph, x: 0, scale: PH.scale, transformOrigin: '0 0' })
    gsap.set(ref.flowPath, { strokeDasharray: flowLen, strokeDashoffset: 0 })
    // Ocultos E na origem: sem resíduo de posição da última animação.
    gsap.set([ref.cursor, ref.touch], { autoAlpha: 0, x: 0, y: 0, scale: 1 })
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

  // ── Transições (do estado anterior para o novo) ─────────────────────
  const BUILD = {
    know(tl) {
      // O painel do tutor da Estruturação se abre até o tamanho cheio
      // (começa depois do crossfade entre as cenas).
      tl.to(tw.root, { x: 0, y: 0, scale: 1, duration: MOTION.slow + 0.1, ease: MOTION.easeInOut }, 0.35)
      tl.fromTo([ref.cycle, ref.ficticio], { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0.7)
      // As duas preferências que vão orientar o ajuste ganham foco…
      ;[chipTema, chipQtd].forEach((chip, i) => {
        tl.call(() => chip.classList.add('is-focus'), null, 1.2 + i * 0.3)
        pulse(tl, chip, 1.2 + i * 0.3)
      })
      // …e sobem para a faixa do caso, que fica até o fim da cena.
      tl.set(ref.caso, { autoAlpha: 1 }, 1.9)
      casoTags.forEach((tag, i) => {
        const chip = i ? chipQtd : chipTema
        const d = () => { const s = at(chip); const t = at(tag); return { x: s.x - t.x, y: s.y - t.y } }
        tl.fromTo(tag, { x: () => d().x, y: () => d().y, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: MOTION.slow, ease: MOTION.easeInOut }, 1.9 + i * 0.12)
      })
      tl.fromTo(ref.casoLbl, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast }, 2.3)
    },

    adapt(tl) {
      // Perfil sai e assistente entra em sobreposição (a janela nunca fica vazia).
      tl.to(tw.views.perfil, { autoAlpha: 0, duration: 0.25, ease: 'none' }, 0.05)
      tl.to(tw.root, { width: WIN.wSide, duration: MOTION.slow, ease: MOTION.easeInOut }, 0.1)
      tl.fromTo(tw.views.wizard, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, 0.17)
      // Prévia real do Modo Criança com os padrões do molde (5 itens).
      tl.fromTo(ref.dev, { autoAlpha: 0, scale: DEV_PREVIEW.scale * 0.9 }, { autoAlpha: 1, scale: DEV_PREVIEW.scale, duration: MOTION.slow }, 0.5)
      tl.fromTo(ref.devLabel, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0.7)

      // O tutor escolhe o tema (que veio do perfil)…
      tl.set(ref.cursor, { x: () => at(tw.ref.temaOpt).x + 120, y: () => at(tw.ref.temaOpt).y + 90 }, 1.3)
      tl.to(ref.cursor, { autoAlpha: 1, duration: 0.2 }, 1.3)
      cursorTo(tl, () => tw.ref.temaOpt, 1.5, 0.5)
      pulse(tl, tw.ref.temaOpt, '>')
      pulse(tl, ref.tagTema, '<')

      // …e reduz de 5 para 3 itens: a prévia acompanha, item a item.
      cursorTo(tl, () => tw.ref.sliderThumb, '+=0.3', 0.6)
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
      tl.to(ref.cursor, { autoAlpha: 0, duration: 0.3 }, '+=0.2')
      // O ajuste vai para a faixa do caso (decisão do tutor, fica até o fim).
      tl.fromTo([ref.decSep, ref.decLbl], { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast }, '<')
      tl.fromTo(ref.ajusteTag, {
        x: () => at(tw.ref.qtdNum).x - at(ref.ajusteTag).x,
        y: () => at(tw.ref.qtdNum).y - at(ref.ajusteTag).y,
        autoAlpha: 0, scale: 0.85,
      }, { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: MOTION.slow, ease: MOTION.easeInOut, immediateRender: false }, '<')
    },

    mediate(tl) {
      const r1 = { ...CASCA.adapt }
      const fb = { ...r1, tela: 'feedback', rodada: 1, contados: 0 }
      const r2 = { ...CASCA.mediate, config: CFG_ADAPT } // rodada 2 ainda no nível ajustado
      const escolhido = () => casca.el.sheet.querySelector(`[data-adult-action="${CASO.mediacao.acao}"]`)
      // A prévia vira a experiência da criança, ampliada no centro.
      tl.to(tw.root, { autoAlpha: 0, x: -80, duration: MOTION.base }, 0)
      tl.to(ref.devLabel, { autoAlpha: 0, duration: MOTION.fast }, 0)
      tl.to(ref.dev, { x: DEV_MEDIAR.x, y: DEV_MEDIAR.y, scale: DEV_MEDIAR.scale, duration: MOTION.slow, ease: MOTION.easeInOut }, 0.1)
      // "Salvar e fazer agora" abre a casca pelo acolhimento (= Hub).
      tl.call(() => {
        ref.cascaHost.classList.add('is-live')
        casca.render({ ...r1, tela: 'acolhimento' })
      }, null, 0.2)
      tap(tl, () => casca.el.btnPrincipal, 1.3, () => casca.render({ ...r1, tela: 'atividade' }))
      // A criança conta os 3 dinossauros.
      for (let i = 0; i < CFG_ADAPT.quantidade; i += 1) {
        tap(tl, () => casca.mold.itens[i], i === 0 ? '+=0.45' : '+=0.12', () => casca.mold.contarProximo())
      }
      // = Hub: feedback; "Continuar" abre a rodada 2.
      tl.call(() => casca.render(fb), null, '+=0.5')
      tap(tl, () => casca.el.btnPrincipal, '+=0.8', () => casca.render(r2))
      // O adulto toca e segura o botão discreto (trava contra toque acidental).
      tl.set(ref.touch, { x: () => at(casca.el.adultBtn).x, y: () => at(casca.el.adultBtn).y, scale: 0.5, autoAlpha: 0 }, '+=0.6')
      tl.to(ref.touch, { autoAlpha: 1, scale: 1, duration: 0.14 })
      tl.call(() => casca.render({ ...r2, segurando: true }))
      tl.to(ref.touch, { scale: 0.92, duration: 0.5, ease: 'none' })
      tl.call(() => casca.render({ ...r2, segurando: false }))
      tl.to(ref.touch, { autoAlpha: 0, duration: 0.2 })
      tl.to(casca.el.sheet, { yPercent: 0, duration: 0.34, ease: 'power2.out' }, '<')
      tl.to(casca.el.backdrop, { autoAlpha: 1, duration: 0.25 }, '<')
      tl.call(() => casca.render({ ...r2, sheet: true }))
      // Decisão do adulto: sai da folha e entra na faixa do caso.
      tap(tl, escolhido, '+=0.6', () => casca.render({ ...r2, sheet: true, escolha: CASO.mediacao.acao }))
      tl.set(ref.decTag, { autoAlpha: 0 })
      tl.fromTo(ref.decTag, {
        x: () => at(escolhido()).x - at(ref.decTag).x,
        y: () => at(escolhido()).y - at(ref.decTag).y,
        autoAlpha: 0, scale: 0.85,
      }, { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: MOTION.slow, ease: MOTION.easeInOut, immediateRender: false })
      tl.to(casca.el.sheet, { yPercent: 105, duration: 0.3, ease: 'power2.in' }, '<')
      tl.to(casca.el.backdrop, { autoAlpha: 0, duration: 0.25 }, '<')
      // A rodada continua no nível novo: 4 dinossauros.
      tl.call(() => casca.render(CASCA.mediate))
    },

    learn(tl) {
      tl.to(ref.dev, { autoAlpha: 0, scale: DEV_SAI.scale, duration: MOTION.base }, 0)
      tl.call(() => setView('registro'), null, 0)
      tl.fromTo(tw.root, { autoAlpha: 0, x: -80 }, { autoAlpha: 1, x: 0, duration: MOTION.slow }, 0.25)
      tl.set(ref.notas, { autoAlpha: 1 }, 0.25)
      // Primeiro o que a plataforma gravou sozinha…
      tl.fromTo(tw.ref.exec, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.7)
      tl.fromTo(ref.notaSistema, { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.4 }, 0.8)
      // …depois o que o tutor anotou.
      tl.fromTo(answerRows.slice(1), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.2 }, 1.2)
      tl.fromTo(ref.notaTutor, { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.4 }, 1.4)
      // A devolutiva chega à família.
      tl.set(ref.flow, { autoAlpha: 1 }, 2.1)
      tl.fromTo(ref.flowPath, { strokeDashoffset: flowLen }, { strokeDashoffset: 0, duration: MOTION.base, ease: 'power2.inOut' }, 2.1)
      tl.fromTo(ref.flowTxt, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast }, 2.3)
      tl.fromTo(ph.root, { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: MOTION.slow }, 2.4)
      tl.call(() => setCycle(LAYOUT.learn.cycle), null, 2.8)
      tl.fromTo(ref.loop, { autoAlpha: 0, rotate: -120 }, { autoAlpha: 1, rotate: 0, duration: MOTION.slow }, 2.8)
    },
  }

  return {
    enter(beatId, { from, animate }) {
      const key = beatId.split('.')[1]
      if (!LAYOUT[key] || key === 'pre') throw new Error(`[applicability] batida desconhecida: ${beatId}`)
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

export const ESTADOS = ORDEM.slice(1)
export default { id: 'applicability', create }
