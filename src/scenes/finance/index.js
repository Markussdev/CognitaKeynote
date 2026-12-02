// Cena finance (finance.planning · 20 s) — página 9: evolução do
// planejamento. Mensagem: o modelo financeiro foi construído com
// planejamento, monitoramento, aprendizado e revisões sucessivas.
// Linha do tempo de junho a dezembro (fases sustentadas pelo cronograma da
// equipe, atas na data real) + instrumentos de gestão + premissas atuais do
// Plano A. Dados: src/data/planejamento.js e src/data/plano-a.js.
//
// As outras cenas do bloco ficam nesta pasta: riscos.js (página 10),
// plano-a.js (11) e plano-b.js (12); diagrama.js é o componente do caixa
// compartilhado pelos dois planos. Entrada ~2,6 s, três ações em sequência.
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarPlanejamento } from './partes.js'

export default cenaUnica('finance', 'finance.planning', () => {
  const wrap = document.createElement('div')
  wrap.className = 'pf stage-night'
  const marcador = criarMarcador({ titulo: 'Planejamento do projeto' })
  const c = criarPlanejamento()
  wrap.append(c.root, marcador.el)

  return {
    el: wrap,
    animados: () => [
      marcador.el, c.kLinha, c.linha, ...c.fases, ...c.atas,
      c.kGestao, ...c.instrumentos, c.kPremissas, ...c.premissas, c.nota,
    ],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // 1. A linha do tempo cresce e os meses acendem junto com ela.
      entra(tl, c.kLinha, 0, { duration: 0.3 })
      tl.fromTo(c.linha, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power1.inOut' }, 0.15)
      entra(tl, c.fases, 0.2, { duration: 0.4, stagger: 0.17 })
      // As atas de monitoramento pontuam a linha, na ordem das datas.
      tl.fromTo(c.atas, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.22, stagger: 0.06, ease: 'back.out(2.5)' }, 0.95)
      // 2. Instrumentos de gestão.
      entra(tl, c.kGestao, 1.35, { duration: 0.3 })
      entra(tl, c.instrumentos, 1.42, { duration: 0.38, stagger: 0.09 })
      // 3. Premissas atuais do Plano A.
      entra(tl, c.kPremissas, 1.9, { duration: 0.3 })
      entra(tl, c.premissas, 1.97, { duration: 0.38, stagger: 0.09 })
      tl.fromTo(c.nota, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.4)
    },
  }
})
