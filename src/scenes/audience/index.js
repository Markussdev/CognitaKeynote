// Cena audience — V1 da Problemática, reaproveitada na V2 como cena 04
// (Entendimento do público-alvo · dados e identidade) até a reconstrução:
// recorte nacional 5–9 + Pará, e matrículas na rede estadual paraense.
// Mesmo contrato/disciplina das outras cenas.
import './audience.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { criarMarcador } from '../../components/marcador.js'
import { criarRecorte, criarMatriculas } from './partes.js'

const PASSOS = ['Recorte', 'Rede estadual']
const ORDEM = ['pre', 'scope', 'enrollment']
const GRUPO = { pre: null, scope: 'rec', enrollment: 'mat' }

function create({ root }) {
  const wrap = document.createElement('div')
  wrap.className = 'pb stage-night'
  const marcador = criarMarcador({ titulo: 'Público-alvo · dados', passos: PASSOS })
  const rec = criarRecorte()
  const mat = criarMatriculas()
  const grupos = { rec, mat }
  wrap.append(rec.root, mat.root, marcador.el)
  root.appendChild(wrap)

  const movidos = () => [
    rec.big, ...rec.big.children, rec.matrizLbl, rec.pa, ...rec.pontosOn,
    mat.kicker, mat.col0, mat.col1, mat.val0, mat.val1, mat.ano0, mat.ano1, mat.cresc, ...mat.cresc.children, mat.fonte,
  ]
  const raizes = () => [marcador.el, rec.root, mat.root, rec.matriz]

  function apply(key) {
    gsap.killTweensOf([...raizes(), ...movidos()])
    marcador.marcar(ORDEM.indexOf(key) - 1)
    gsap.set(marcador.el, { autoAlpha: key === 'pre' ? 0 : 1 })
    Object.entries(grupos).forEach(([nome, g]) => gsap.set(g.root, { autoAlpha: GRUPO[key] === nome ? 1 : 0 }))
    gsap.set(rec.matriz, { autoAlpha: 1 })
    gsap.set(movidos(), { autoAlpha: 1, x: 0, y: 0, scale: 1, scaleY: 1 })
  }

  const entra = (tl, els, pos, vars = {}) => tl.fromTo(els, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: MOTION.base, ...vars }, pos)

  const BUILD = {
    scope(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0)
      tl.set(rec.root, { autoAlpha: 1 }, 0)
      const [num, desc, fonte] = rec.big.children
      entra(tl, num, 0.15, { duration: MOTION.slow })
      entra(tl, desc, 0.55)
      entra(tl, fonte, 0.8)
      // 1.000 crianças → 26 se acendem.
      tl.fromTo(rec.matriz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.9)
      tl.fromTo(rec.pontosOn, { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.045, ease: 'back.out(2)' }, 1.4)
      entra(tl, rec.matrizLbl, 2.6)
      // E no Pará.
      entra(tl, rec.pa, 3.3)
    },
    enrollment(tl) {
      tl.to(rec.root, { autoAlpha: 0, duration: 0.35, ease: 'none' }, 0)
      tl.set(mat.root, { autoAlpha: 1 }, 0)
      entra(tl, mat.kicker, 0.3)
      tl.fromTo(mat.col0, { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: 'power2.out' }, 0.7)
      entra(tl, [mat.ano0, mat.val0], 0.9)
      tl.fromTo(mat.col1, { scaleY: 0 }, { scaleY: 1, duration: 1.0, ease: 'power2.out' }, 1.6)
      entra(tl, [mat.ano1, mat.val1], 2.2)
      entra(tl, mat.cresc.children, 2.7, { stagger: 0.25, duration: MOTION.slow })
      entra(tl, mat.fonte, 3.2)
    },
  }

  return {
    enter(beatId, { from, animate }) {
      const key = beatId.split('.')[1]
      if (!GRUPO[key]) throw new Error(`[audience] batida desconhecida: ${beatId}`)
      if (!animate) { apply(key); return null }
      apply(from ? from.split('.')[1] : 'pre')
      const tl = newTimeline(beatId)
      tl.call(() => marcador.marcar(ORDEM.indexOf(key) - 1), null, 0)
      BUILD[key](tl)
      tl.call(() => apply(key))
      return tl
    },
    destroy() {
      gsap.killTweensOf([...raizes(), ...movidos()])
      wrap.remove()
    },
  }
}

export default { id: 'audience', create }
