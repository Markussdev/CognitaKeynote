// Cena finance (V2 · 25 s) — página 9: modelo de negócio. O aprendizado
// (tutoria × licença) e quem paga cada parte numa composição (finance.model).
// Todos os números vêm de src/data/finance.js (finance.json).
// As outras duas cenas de viabilidade ficam nesta pasta: custos.js (página
// 10) e caixa.js (página 11), com os construtores de partes.js — os mesmos
// que o modo defesa reutiliza.
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarSustentacao } from './partes.js'

export default cenaUnica('finance', 'finance.model', () => {
  const wrap = document.createElement('div')
  wrap.className = 'fx stage-night'
  const marcador = criarMarcador({ titulo: 'Modelo de negócio' })
  const c = criarSustentacao()
  wrap.append(c.root, marcador.el)

  return {
    el: wrap,
    animados: () => [marcador.el, c.hAprendemos, ...c.linhas, ...c.barrasEl, c.concl, c.regua, c.hPagam, ...c.rotTrilhos, ...c.pagPlat, ...c.pagMed, c.fonte],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // Aprendizado: as duas barras na mesma escala.
      entra(tl, c.hAprendemos, 0.05)
      c.linhas.forEach((linha, i) => {
        const t = 0.15 + i * 0.3
        entra(tl, linha, t)
        tl.fromTo(c.barrasEl[i], { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power3.out' }, t + 0.1)
      })
      entra(tl, c.concl, 0.8, { duration: 0.5 })
      // Quem paga: plataforma, depois mediação.
      tl.fromTo(c.regua, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, 1.0)
      entra(tl, c.hPagam, 1.1)
      entra(tl, c.rotTrilhos[0], 1.2)
      tl.fromTo(c.pagPlat, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.12 }, 1.3)
      entra(tl, c.rotTrilhos[1], 1.6)
      tl.fromTo(c.pagMed, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.12 }, 1.7)
      entra(tl, c.fonte, 2.0)
    },
  }
})
