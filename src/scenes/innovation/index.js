// Cena innovation (V2 · 20 s) — página 6: síntese da pesquisa competitiva
// numa composição (innovation.position). As alternativas entram primeiro,
// com o mesmo peso; depois o recorte do Cognita: a marca e os quatro
// elementos. Tudo na tela em ~1,7 s. Sem matriz SIM/NÃO, sem logos de
// terceiros; a matriz completa fica no modo defesa.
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
    animados: () => [marcador.el, c.hAlt, ...c.colunas, c.fonte, c.fio, c.hNosso, c.logo, ...c.itensRecorte, ...c.mais],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // O que já existe, com o mesmo peso.
      entra(tl, c.hAlt, 0.05)
      entra(tl, c.colunas, 0.12, { stagger: 0.15 })
      entra(tl, c.fonte, 0.5)
      // O nosso recorte: a marca e os quatro elementos.
      tl.fromTo(c.fio, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: MOTION.easeInOut }, 0.6)
      entra(tl, c.hNosso, 0.75)
      tl.fromTo(c.logo, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, 0.8)
      entra(tl, c.itensRecorte, 1.0, { stagger: 0.12 })
      tl.fromTo(c.mais, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.12 }, 1.12)
    },
  }
})
