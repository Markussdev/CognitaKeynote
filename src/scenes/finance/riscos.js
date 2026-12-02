// Cena risks (v2.3 · risks.mitigation · 8 s) — página 10: análise de riscos.
// Mensagem: o modelo financeiro nasceu da análise dos riscos. As dez barras
// da matriz v1 (src/data/riscos.js, índices históricos preservados) entram
// ordenadas; as oito menores perdem destaque e as respostas propostas na
// v2.3 aos dois maiores índices (R01, R08) ficam como protagonistas.
// Sem risco residual inventado; nada é dado como resolvido. Entrada ~1,5 s.
import './finance.css'
import { gsap } from '../../engine/timeline.js'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarRiscos } from './partes.js'

export default cenaUnica('risks', 'risks.mitigation', () => {
  const wrap = document.createElement('div')
  wrap.className = 'pf stage-night'
  const marcador = criarMarcador({ titulo: 'Análise de riscos' })
  const c = criarRiscos()
  wrap.append(c.root, marcador.el)
  // Conteúdo das linhas que perdem destaque (a opacidade final vem do CSS).
  const apagaveis = c.demais.map((l) => l.firstElementChild)
  const limpar = () => gsap.set(apagaveis, { clearProps: 'opacity' })

  return {
    el: wrap,
    animados: () => [marcador.el, c.kMatriz, ...c.linhas, c.rguias, ...c.respostas, c.nota],
    pre: limpar,
    final: limpar,
    destroy: () => gsap.killTweensOf(apagaveis),
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      entra(tl, c.kMatriz, 0, { duration: 0.3 })
      // As dez barras, todas com o mesmo peso, do maior índice ao menor.
      tl.fromTo(c.linhas, { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.28, stagger: 0.035 }, 0.05)
      tl.fromTo(apagaveis, { opacity: 1 }, { opacity: 0.3, duration: 0.3, ease: 'power1.out' }, 0.62)
      // As duas respostas viram protagonistas.
      tl.fromTo(c.rguias, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.8)
      entra(tl, c.respostas, 0.85, { duration: 0.4, stagger: 0.15 })
      tl.fromTo(c.nota, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.2)
    },
  }
})
