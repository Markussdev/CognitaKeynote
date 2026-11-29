// Cena innovation (25 s) — alternativas (11 s) → posicionamento (14 s).
// Mesmo contrato/disciplina das outras cenas. Dados: src/data/concorrentes.js.
import './innovation.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { criarMarcador } from '../../components/marcador.js'
import { criarAlternativas, criarPosicionamento } from './partes.js'

const PASSOS = ['Alternativas', 'Posicionamento']
const ORDEM = ['pre', 'compare', 'position']
const GRUPO = { pre: null, compare: 'alt', position: 'pos' }

function create({ root }) {
  const wrap = document.createElement('div')
  wrap.className = 'in stage-night'
  const marcador = criarMarcador({ titulo: 'Inovação', passos: PASSOS })
  const alt = criarAlternativas()
  const pos = criarPosicionamento()
  const grupos = { alt, pos }
  wrap.append(alt.root, pos.root, marcador.el)
  root.appendChild(wrap)
  gsap.set(pos.acesso, { xPercent: -50 })

  const partesColuna = (c) => [c.querySelector('h2'), c.querySelector('.in-enfase'), ...c.querySelectorAll('li')]
  const movidos = () => [
    alt.kicker, alt.rodape, ...alt.colunas, ...alt.colunas.flatMap(partesColuna),
    pos.faixa, ...pos.faixaItens, pos.logo, ...pos.eixos, pos.acesso, pos.ressalva,
  ]
  const raizes = () => [marcador.el, alt.root, pos.root]

  function apply(key) {
    gsap.killTweensOf([...raizes(), ...movidos()])
    marcador.marcar(ORDEM.indexOf(key) - 1)
    gsap.set(marcador.el, { autoAlpha: key === 'pre' ? 0 : 1 })
    Object.entries(grupos).forEach(([nome, g]) => gsap.set(g.root, { autoAlpha: GRUPO[key] === nome ? 1 : 0 }))
    gsap.set(movidos(), { autoAlpha: 1, x: 0, y: 0, scale: 1 })
  }

  const entra = (tl, els, p, vars = {}) => tl.fromTo(els, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: MOTION.base, ...vars }, p)

  const BUILD = {
    compare(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.base }, 0)
      tl.set(alt.root, { autoAlpha: 1 }, 0)
      entra(tl, alt.kicker, 0.15)
      // Uma alternativa de cada vez: nome, ênfase, méritos.
      alt.colunas.forEach((c, i) => {
        const t = 0.5 + i * 0.6
        const [nome, enfase, ...meritos] = partesColuna(c)
        entra(tl, nome, t, { duration: MOTION.slow })
        entra(tl, enfase, t + 0.15)
        entra(tl, meritos, t + 0.3, { stagger: 0.08 })
      })
      entra(tl, alt.rodape, 2.4)
    },
    position(tl) {
      // As alternativas recuam para uma faixa — continuam visíveis.
      tl.to(alt.colunas, { autoAlpha: 0, y: -40, scale: 0.94, duration: 0.45, stagger: 0.06, ease: 'power2.in' }, 0)
      tl.to([alt.kicker, alt.rodape], { autoAlpha: 0, duration: 0.3 }, 0)
      tl.set(pos.root, { autoAlpha: 1 }, 0)
      tl.set(alt.root, { autoAlpha: 0 }, 0.7)
      tl.fromTo(pos.faixaItens, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: MOTION.base, stagger: 0.08 }, 0.35)
      tl.fromTo(pos.logo, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: MOTION.slow, ease: 'power3.out' }, 0.8)
      entra(tl, pos.eixos, 1.4, { stagger: 0.3, duration: MOTION.slow })
      entra(tl, pos.acesso, 2.5)
      entra(tl, pos.ressalva, 2.9)
    },
  }

  return {
    enter(beatId, { from, animate }) {
      const key = beatId.split('.')[1]
      if (!GRUPO[key]) throw new Error(`[innovation] batida desconhecida: ${beatId}`)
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

export default { id: 'innovation', create }
