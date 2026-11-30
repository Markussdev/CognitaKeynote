// Cena problem (V2 · 20 s) — página 2 do deck original: lacuna na
// aprendizagem matemática + barreiras que podem surgir quando o ensino não
// considera a criança. UMA batida (problem.context): a composição se monta
// sozinha em ~2,3 s enquanto quem apresenta já fala; nada espera a
// animação terminar e não há comando interno.
//
// Mesmo contrato das outras cenas: `apply(chave)` redefine toda propriedade
// que a timeline anima; a timeline termina chamando `apply` de novo.
import './problem.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { criarMarcador } from '../../components/marcador.js'
import { PISA_2022 } from '../../data/problema.js'
import { criarProblematica } from './partes.js'

function create({ root }) {
  const wrap = document.createElement('div')
  wrap.className = 'pq stage-night'
  const marcador = criarMarcador({ titulo: 'Problemática' })
  const c = criarProblematica()
  wrap.append(c.root, marcador.el)
  root.appendChild(wrap)

  const textos = () => [
    c.hLacuna, c.numBloco, c.desc, c.barraLbl, c.fonte,
    c.hBarreiras, c.sub, ...c.itens, c.ressalva, c.msg,
  ]
  const formas = () => [c.barra, c.fill, c.divisor, c.rule]
  const todos = () => [marcador.el, ...textos(), ...formas()]
  const contador = { v: PISA_2022.percentual }

  function apply(key) {
    gsap.killTweensOf([...todos(), contador])
    const visivel = key !== 'pre'
    contador.v = PISA_2022.percentual
    c.num.textContent = String(PISA_2022.percentual)
    gsap.set(todos(), { autoAlpha: visivel ? 1 : 0, x: 0, y: 0, scaleX: 1, scaleY: 1 })
  }

  const entra = (tl, els, pos, vars = {}) => tl.fromTo(els, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.42, ...vars }, pos)

  function build(tl) {
    tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
    // Esquerda: o indicador cresce junto com a barra (73 de cada 100).
    entra(tl, c.hLacuna, 0.05)
    tl.call(() => { c.num.textContent = '0' }, null, 0)
    entra(tl, c.numBloco, 0.15, { duration: 0.5 })
    tl.fromTo(contador, { v: 0 }, {
      v: PISA_2022.percentual, duration: 0.8, ease: 'power2.out',
      onUpdate: () => { c.num.textContent = String(Math.round(contador.v)) },
    }, 0.15)
    tl.fromTo(c.barra, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.2)
    tl.fromTo(c.fill, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power2.out' }, 0.15)
    entra(tl, c.desc, 0.45)
    entra(tl, [c.barraLbl, c.fonte], 0.85, { stagger: 0.08 })
    // Direita: as barreiras chegam uma a uma, sem esperar a fala.
    tl.fromTo(c.divisor, { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: MOTION.easeInOut }, 0.3)
    entra(tl, [c.hBarreiras, c.sub], 0.55, { stagger: 0.08 })
    tl.fromTo(c.itens, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.1 }, 0.8)
    entra(tl, c.ressalva, 1.45)
    // Base: a mensagem que leva à solução.
    tl.fromTo(c.rule, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: MOTION.easeInOut }, 1.6)
    entra(tl, c.msg, 1.75, { duration: 0.5 })
  }

  return {
    enter(beatId, { animate }) {
      if (beatId !== 'problem.context') throw new Error(`[problem] batida desconhecida: ${beatId}`)
      if (!animate) { apply('context'); return null }
      apply('pre')
      const tl = newTimeline(beatId)
      build(tl)
      tl.call(() => apply('context'))
      return tl
    },
    destroy() {
      gsap.killTweensOf([...todos(), contador])
      wrap.remove()
    },
  }
}

export default { id: 'problem', create }
