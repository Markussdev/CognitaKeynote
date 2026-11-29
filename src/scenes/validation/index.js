// Cena validation (45 s) — escuta → aprendizado → orientação.
// Mesmo contrato e disciplina das outras cenas (apply por batida; timelines
// só animam do estado anterior para o novo). Dados: src/data/validacao.js.
// O ciclo desta cena é o MESMO componente do marcador da Aplicabilidade.
import './validation.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { criarMarcador } from '../../components/marcador.js'
import { marcarCiclo } from '../../components/ciclo.js'
import { criarEscuta, criarEvolucao, criarOrientacao } from './partes.js'

const PASSOS = ['Escuta', 'Aprendizado', 'Orientação']
const ORDEM = ['pre', 'listen', 'learning1', 'learning2']
const GRUPO = { pre: null, listen: 'escuta', learning1: 'evolucao', learning2: 'orient' }
const ANTES_ESMAECIDO = 0.42

function create({ root }) {
  const wrap = document.createElement('div')
  wrap.className = 'vx stage-night'
  const marcador = criarMarcador({ titulo: 'Validação', passos: PASSOS })
  const escuta = criarEscuta()
  const evolucao = criarEvolucao()
  const orient = criarOrientacao()
  const grupos = { escuta, evolucao, orient }
  wrap.append(escuta.root, evolucao.root, orient.root, marcador.el)
  root.appendChild(wrap)

  const { ciclo } = evolucao
  const ticks = [...escuta.ticks.children]

  const movidos = () => [
    escuta.foto, escuta.legenda, escuta.duracao, escuta.segPrev, escuta.segReal, escuta.lblPrev, escuta.lblReal,
    evolucao.kicker, evolucao.antes, evolucao.depoisRot, ...evolucao.antes.querySelectorAll('.vx-rot'), ...evolucao.elos,
    ...ciclo.passos, ...ciclo.separadores, ciclo.loop, evolucao.aprendi, ...evolucao.tags, evolucao.fonte,
    orient.foto, orient.legenda, orient.recs, ...orient.recItems, orient.recs.querySelector('.vx-recs-lbl'), orient.senai, orient.status, ...orient.status.children,
  ]
  const raizes = () => [marcador.el, ...Object.values(grupos).map((g) => g.root)]

  function apply(key) {
    gsap.killTweensOf([...raizes(), ...movidos(), ...ticks])
    marcador.marcar(ORDEM.indexOf(key) - 1)
    gsap.set(marcador.el, { autoAlpha: key === 'pre' ? 0 : 1 })
    Object.entries(grupos).forEach(([nome, g]) => gsap.set(g.root, { autoAlpha: GRUPO[key] === nome ? 1 : 0 }))
    gsap.set(movidos(), { autoAlpha: 1, x: 0, y: 0, scale: 1, scaleX: 1, rotate: 0 })
    gsap.set(ticks, { autoAlpha: 1 })
    // Estado final do aprendizado: o "antes" fica visível, mas recuado.
    gsap.set(evolucao.antes, { autoAlpha: ANTES_ESMAECIDO })
    marcarCiclo(ciclo, 0, true)
  }

  const entra = (tl, els, pos, vars = {}) => tl.fromTo(els, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: MOTION.base, ...vars }, pos)
  const sai = (tl, el, pos = 0) => tl.to(el, { autoAlpha: 0, duration: 0.4, ease: 'none' }, pos)

  const BUILD = {
    listen(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0)
      tl.set(escuta.root, { autoAlpha: 1 }, 0)
      tl.fromTo(escuta.foto, { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, 0.1)
      entra(tl, escuta.legenda, 0.6)
      // Linha do tempo: primeiro os 30 minutos previstos…
      tl.fromTo(escuta.segPrev, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.out' }, 1.1)
      tl.fromTo([ticks[0], ticks[1]], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.2)
      entra(tl, escuta.lblPrev, 1.3)
      // …depois o que de fato aconteceu: a conversa até 17h50.
      const proporcao = escuta.segPrev.offsetWidth / escuta.segReal.offsetWidth
      tl.fromTo(escuta.segReal, { scaleX: proporcao }, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, 2.0)
      tl.set(escuta.segReal, { autoAlpha: 1 }, 2.0)
      tl.fromTo(ticks.slice(2), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.25 }, 2.3)
      entra(tl, escuta.lblReal, 3.0)
      entra(tl, escuta.duracao, 3.1, { duration: MOTION.slow })
      // O trecho "realizado" só aparece quando começa a crescer.
      tl.set(escuta.segReal, { autoAlpha: 0 }, 0)
    },

    learning1(tl) {
      sai(tl, escuta.root, 0)
      tl.set(evolucao.root, { autoAlpha: 1 }, 0)
      entra(tl, evolucao.kicker, 0.35)
      // Antes: uma sequência fechada, igual para todos.
      tl.set(evolucao.antes, { autoAlpha: 1 }, 0)
      entra(tl, evolucao.antes.querySelector('.vx-rot'), 0.6)
      entra(tl, evolucao.elos, 0.8, { stagger: 0.18 })
      tl.to(evolucao.antes, { autoAlpha: ANTES_ESMAECIDO, duration: 0.5 }, 2.0)
      // Depois: o ciclo (o mesmo que aparece na demonstração).
      entra(tl, evolucao.depoisRot, 2.2)
      ciclo.passos.forEach((p, i) => {
        entra(tl, p, 2.45 + i * 0.22, { duration: 0.4 })
        if (i) tl.fromTo(ciclo.separadores[i - 1], { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1, duration: 0.25, transformOrigin: '0 50%' }, 2.35 + i * 0.22)
      })
      tl.fromTo(ciclo.loop, { autoAlpha: 0, rotate: -150 }, { autoAlpha: 1, rotate: 0, duration: MOTION.slow }, 3.55)
      entra(tl, evolucao.aprendi, 4.0, { y: 0 })
      entra(tl, evolucao.tags, 4.1, { stagger: 0.22 })
      entra(tl, evolucao.fonte, 4.6)
    },

    learning2(tl) {
      sai(tl, evolucao.root, 0)
      tl.set(orient.root, { autoAlpha: 1 }, 0)
      tl.fromTo(orient.foto, { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, 0.35)
      entra(tl, orient.legenda, 0.85)
      entra(tl, orient.recs.querySelector('.vx-recs-lbl'), 1.2)
      entra(tl, orient.recItems, 1.4, { stagger: 0.35 })
      entra(tl, orient.senai, 2.7)
      entra(tl, [...orient.status.children], 3.3, { stagger: 0.3 })
    },
  }

  return {
    enter(beatId, { from, animate }) {
      const key = beatId.split('.')[1]
      if (!GRUPO[key]) throw new Error(`[validation] batida desconhecida: ${beatId}`)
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
      gsap.killTweensOf([...raizes(), ...movidos(), ...ticks])
      wrap.remove()
    },
  }
}

export default { id: 'validation', create }
