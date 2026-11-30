// Cena costs (V2 · 20 s) — página 10: custos e planejamento (costs.plan).
// Composição da V1 (criarCustos, partes.js), agora como cena própria:
// custo fixo mensal estimado, composição, variáveis com a receita, reserva
// e ponto de equilíbrio. Números: finance.json. Entrada ~2,5 s.
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarCustos } from './partes.js'

export default cenaUnica('costs', 'costs.plan', () => {
  const wrap = document.createElement('div')
  wrap.className = 'fx stage-night'
  const marcador = criarMarcador({ titulo: 'Custos e planejamento' })
  const cst = criarCustos()
  wrap.append(cst.root, marcador.el)
  const [nFam, ou, nEsc] = cst.eq.querySelectorAll('p')

  return {
    el: wrap,
    animados: () => [
      marcador.el, cst.kicker, cst.total, cst.segWeb, cst.segProv, cst.lblWeb, cst.lblProv,
      cst.varLbl, ...cst.varItems, cst.eqLbl, nFam, ou, nEsc, ...cst.dotItems, ...cst.blockItems,
    ],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      entra(tl, cst.kicker, 0.05)
      entra(tl, cst.total, 0.15, { duration: 0.5 })
      // Composição: web + e-mail, depois a provisão operacional.
      tl.fromTo(cst.segWeb, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'power2.out' }, 0.35)
      entra(tl, cst.lblWeb, 0.55)
      tl.fromTo(cst.segProv, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power2.out' }, 0.7)
      entra(tl, cst.lblProv, 0.95)
      entra(tl, cst.varLbl, 1.1)
      entra(tl, cst.varItems, 1.15, { stagger: 0.12 })
      // Ponto de equilíbrio: 39 famílias ou 4 escolas.
      entra(tl, cst.eqLbl, 1.5)
      entra(tl, nFam, 1.6)
      tl.fromTo(cst.dotItems, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.2, stagger: 0.012 }, 1.65)
      entra(tl, [ou, nEsc], 2.1, { stagger: 0.08 })
      tl.fromTo(cst.blockItems, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.22, stagger: 0.08 }, 2.2)
    },
  }
})
