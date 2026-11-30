// Cena innovation (V2 · 20 s) — página 6: alternativas e recorte do
// Cognita numa composição (innovation.position). As alternativas entram
// primeiro, com seus méritos; o recorte do Cognita chega à parte, depois
// do fio dourado, embaixo. Sem matriz SIM/NÃO, sem ranking, sem logos de
// terceiros.
import './innovation.css'
import { MOTION } from '../../engine/timeline.js'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarConcorrentes } from './partes.js'

export default cenaUnica('innovation', 'innovation.position', () => {
  const wrap = document.createElement('div')
  wrap.className = 'in stage-night'
  const marcador = criarMarcador({ titulo: 'Concorrentes' })
  const c = criarConcorrentes()
  wrap.append(c.root, marcador.el)

  return {
    el: wrap,
    animados: () => [marcador.el, c.hAlt, ...c.colunas, c.fio, c.hNosso, c.logo, ...c.itensRecorte, c.fonte],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      entra(tl, c.hAlt, 0.05)
      entra(tl, c.colunas, 0.15, { stagger: 0.2 })
      entra(tl, c.fonte, 0.6)
      tl.fromTo(c.fio, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: MOTION.easeInOut }, 0.9)
      entra(tl, [c.hNosso, c.logo], 1.1, { stagger: 0.1 })
      entra(tl, c.itensRecorte, 1.35, { stagger: 0.12 })
    },
  }
})
