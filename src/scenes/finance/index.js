// Cena finance (60 s) — aprendizado → modelo → custos → caixa.
// Mesmo contrato e disciplina da Aplicabilidade: `apply(chave)` desenha o
// estado completo de uma batida; as timelines só animam do estado anterior
// até o novo e terminam chamando `apply`. Todos os números vêm de
// src/data/finance.js (que lê finance.json).
import './finance.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { centerInStage } from '../../engine/viewport.js'
import { criarMarcador } from '../../components/marcador.js'
import { criarComparativo, criarModelo, criarCustos, criarCaixa } from './partes.js'

const PASSOS = ['Aprendizado', 'Modelo', 'Custos', 'Caixa']
const ORDEM = ['pre', 'learning', 'revenue', 'costs', 'cash']
const GRUPO = { pre: null, learning: 'cmp', revenue: 'mod', costs: 'cst', cash: 'cash' }

function create({ root, stage }) {
  const wrap = document.createElement('div')
  wrap.className = 'fx stage-night'
  const marcador = criarMarcador({ titulo: 'Viabilidade financeira', passos: PASSOS })
  const cmp = criarComparativo()
  const mod = criarModelo()
  const cst = criarCustos()
  const cash = criarCaixa()
  const grupos = { cmp, mod, cst, cash }
  wrap.append(cmp.root, mod.root, cst.root, cash.root, marcador.el)
  root.appendChild(wrap)

  const at = (el) => centerInStage(stage, el)
  const caminhos = mod.fluxos.filter((f) => !f.tipo.includes('proposta'))
  caminhos.forEach((f) => { f.len = f.path.getTotalLength() })
  const rotulosFluxo = mod.fluxos.map((f) => f.lbl).filter(Boolean)
  gsap.set(rotulosFluxo, { xPercent: -50, yPercent: -50 })

  // Elementos que alguma timeline DESLOCA/ESCALA (transform redefinido no apply).
  const movidos = () => [
    cmp.kicker, cmp.barTutor, cmp.barLic, cmp.valTutor, cmp.valLic, cmp.noteTutor, cmp.noteLic,
    ...cmp.root.querySelectorAll('.fx-row-lbl'),
    mod.kicker, mod.notes, ...mod.nos, ...rotulosFluxo,
    cst.kicker, cst.total, cst.segWeb, cst.segProv, cst.lblWeb, cst.lblProv, cst.varLbl, cst.eqLbl, ...cst.varItems, ...cst.dotItems, ...cst.blockItems, ...cst.eq.querySelectorAll('p'),
    cash.kicker, cash.legend, cash.resLbl, ...cash.barItems, ...cash.callouts.flat(),
  ]
  // Elementos que só têm a opacidade animada (alguns têm translate em CSS).
  const esmaecidos = () => [
    ...mod.fluxos.map((f) => f.path), ...cash.gridItems, ...cash.monthItems, ...cash.resItems,
  ]
  const raizes = () => [marcador.el, ...Object.values(grupos).map((g) => g.root)]

  function apply(key) {
    gsap.killTweensOf([...raizes(), ...movidos(), ...esmaecidos()])
    marcador.marcar(ORDEM.indexOf(key) - 1)
    gsap.set(marcador.el, { autoAlpha: key === 'pre' ? 0 : 1 })
    Object.entries(grupos).forEach(([nome, g]) => gsap.set(g.root, { autoAlpha: GRUPO[key] === nome ? 1 : 0 }))
    // Estado final de cada composição: visível, sem deslocamento/escala.
    gsap.set(movidos(), { autoAlpha: 1, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1 })
    gsap.set(esmaecidos(), { autoAlpha: 1 })
    caminhos.forEach((f) => gsap.set(f.path, { strokeDasharray: f.len, strokeDashoffset: 0 }))
  }

  const entra = (tl, els, pos, vars = {}) => tl.fromTo(els, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: MOTION.base, ...vars }, pos)
  const sai = (tl, el, pos = 0) => tl.to(el, { autoAlpha: 0, duration: 0.35, ease: 'none' }, pos)
  // Traço que se desenha. Oculto antes de começar: com ponta redonda, um
  // traço de comprimento zero ainda mostraria um ponto.
  const desenha = (tl, f, pos, dur = 0.55) => {
    tl.fromTo(f.path, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, pos)
    tl.fromTo(f.path, { strokeDashoffset: f.len }, { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut' }, pos)
  }

  const BUILD = {
    learning(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0)
      tl.set(cmp.root, { autoAlpha: 1 }, 0)
      entra(tl, cmp.kicker, 0.1)
      // Uma hora de tutoria…
      entra(tl, cmp.rowTutor.querySelector('.fx-row-lbl'), 0.5)
      tl.fromTo(cmp.barTutor, { scaleX: 0 }, { scaleX: 1, duration: MOTION.slow + 0.1, ease: 'power3.out' }, 0.8)
      entra(tl, cmp.valTutor, 1.35)
      entra(tl, cmp.noteTutor, 1.5)
      // …custa mais do que a licença rende por criança, no mês.
      entra(tl, cmp.rowLic.querySelector('.fx-row-lbl'), 2.1)
      tl.fromTo(cmp.barLic, { scaleX: 0 }, { scaleX: 1, duration: MOTION.slow + 0.1, ease: 'power3.out' }, 2.4)
      entra(tl, cmp.valLic, 2.95)
      entra(tl, cmp.noteLic, 3.1)
    },

    revenue(tl) {
      // As duas barras viram as duas trilhas do modelo: a hora de tutoria
      // vira "Mediação humana"; a licença vira "Plataforma Cognita".
      sai(tl, [cmp.kicker, cmp.valTutor, cmp.valLic, cmp.noteTutor, cmp.noteLic, ...cmp.root.querySelectorAll('.fx-row-lbl')], 0)
      tl.set(mod.root, { autoAlpha: 1 }, 0)
      ;[[cmp.barTutor, mod.no_mediacao], [cmp.barLic, mod.no_plataforma]].forEach(([barra, no]) => {
        const morph = () => {
          const b = at(barra); const n = at(no)
          return { x: n.x - n.w / 2 - (b.x - b.w / 2), y: n.y - b.y, scaleX: n.w / b.w, scaleY: n.h / b.h }
        }
        tl.to(barra, { x: () => morph().x, y: () => morph().y, scaleX: () => morph().scaleX, scaleY: () => morph().scaleY, duration: MOTION.slow, ease: MOTION.easeInOut }, 0.15)
        tl.to(barra, { autoAlpha: 0, duration: 0.3, ease: 'none' }, 0.65)
        tl.fromTo(no, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0.6)
      })
      tl.set(cmp.root, { autoAlpha: 0 }, 1.0)
      entra(tl, mod.kicker, 0.7)
      const [p1, p2, p3, p4, p5, p6] = mod.fluxos
      // Escola: licença da plataforma + mediação pela própria equipe.
      entra(tl, mod.no_escola, 1.2, { y: 0 })
      desenha(tl, p2, 1.45); desenha(tl, p3, 1.45)
      entra(tl, [p2.lbl, p3.lbl], 1.8, { y: 0 })
      // Família: assinatura opcional.
      entra(tl, mod.no_familia, 2.4, { y: 0 })
      desenha(tl, p4, 2.65)
      entra(tl, p4.lbl, 2.95, { y: 0 })
      // Patrocinador: proposta (tracejado, nunca desenhado como contrato).
      entra(tl, mod.no_patroc, 3.5, { y: 0 })
      tl.fromTo(p1.path, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 3.75)
      entra(tl, p1.lbl, 4.0, { y: 0 })
      // Tudo chega à criança.
      desenha(tl, p5, 4.5); desenha(tl, p6, 4.5)
      entra(tl, mod.no_crianca, 4.85, { y: 0 })
      entra(tl, mod.notes, 5.3)
    },

    costs(tl) {
      sai(tl, mod.root, 0)
      tl.set(cst.root, { autoAlpha: 1 }, 0)
      entra(tl, cst.kicker, 0.3)
      entra(tl, cst.total, 0.5)
      tl.fromTo(cst.segWeb, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.out' }, 0.9)
      entra(tl, cst.lblWeb, 1.2)
      tl.fromTo(cst.segProv, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.out' }, 1.45)
      entra(tl, cst.lblProv, 1.9)
      entra(tl, cst.varLbl, 2.5)
      entra(tl, cst.varItems, 2.6, { stagger: 0.28 })
      entra(tl, cst.eqLbl, 3.7)
      const [nFam, ou, nEsc] = cst.eq.querySelectorAll('p')
      entra(tl, nFam, 3.8)
      tl.fromTo(cst.dotItems, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.2, stagger: 0.02 }, 3.95)
      entra(tl, ou, 4.9)
      entra(tl, nEsc, 5.05)
      tl.fromTo(cst.blockItems, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.25, stagger: 0.12 }, 5.2)
    },

    cash(tl) {
      sai(tl, cst.root, 0)
      tl.set(cash.root, { autoAlpha: 1 }, 0)
      entra(tl, cash.kicker, 0.3)
      entra(tl, cash.legend, 0.45) // premissas desde o início
      tl.fromTo(cash.gridItems, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, stagger: 0.05 }, 0.6)
      entra(tl, cash.resLbl, 0.8)
      // Mês a mês: barra (saldo acumulado) + valor do resultado do mês.
      cash.barItems.forEach((bar, i) => {
        const t = 1.0 + i * 0.13
        tl.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: 0.42, ease: 'power2.out' }, t)
        tl.fromTo(cash.monthItems[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, t)
        tl.fromTo(cash.resItems[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, t + 0.15)
      })
      // Marcos: menor saldo, saldo positivo, saldo final + reserva.
      cash.callouts.forEach(([call, lead], i) => {
        const t = 3.0 + i * 0.6
        tl.fromTo(lead, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t)
        entra(tl, call, t + 0.1)
      })
    },
  }

  return {
    enter(beatId, { from, animate }) {
      const key = beatId.split('.')[1]
      if (!GRUPO[key]) throw new Error(`[finance] batida desconhecida: ${beatId}`)
      if (!animate) { apply(key); return null }
      const fromKey = from ? from.split('.')[1] : 'pre'
      apply(fromKey)
      const tl = newTimeline(beatId)
      tl.call(() => marcador.marcar(ORDEM.indexOf(key) - 1), null, 0)
      BUILD[key](tl)
      tl.call(() => apply(key))
      return tl
    },
    destroy() {
      gsap.killTweensOf([...raizes(), ...movidos(), ...esmaecidos()])
      wrap.remove()
    },
  }
}

export default { id: 'finance', create }
