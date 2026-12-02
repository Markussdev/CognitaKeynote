// Cena finance (v2.3 · finance.planning · 20 s) — página 9: planejamento do
// projeto. Mensagem: o principal custo da operação é humano, não
// tecnológico. Meta de captação do ano 1 + composição proporcional (bolsas,
// estrutura, reserva, desenvolvimento) + unidade operacional (1 tutor, 4
// crianças). Números: src/data/finance.js (finance.json v2.3).
//
// As outras cenas do bloco ficam nesta pasta: riscos.js (página 10),
// plano-a.js (11) e plano-b.js (12); diagrama.js é o componente do caixa
// compartilhado pelos dois planos. Entrada ~2 s, quatro ações em sequência.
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
      marcador.el, c.kMeta, c.hero, c.heroSub, c.barra, c.taxa, c.legBolsas, c.guias, ...c.legendas, c.med,
      c.kUnidade, c.rede, c.tutor, ...c.criancas, c.unidade, c.bolsasN, c.nota,
    ],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // 1. Número protagonista.
      entra(tl, c.kMeta, 0)
      tl.fromTo(c.hero, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.05)
      entra(tl, c.heroSub, 0.25)
      // 2. A barra cresce da esquerda (proporções reais da meta).
      tl.fromTo(c.barra, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.out' }, 0.45)
      entra(tl, c.legBolsas, 0.8, { duration: 0.35 })
      tl.fromTo(c.guias, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.9)
      entra(tl, c.legendas, 0.92, { duration: 0.35, stagger: 0.06 })
      entra(tl, c.taxa, 1.0, { duration: 0.35 })
      // 3. Destaque da mediação humana.
      tl.fromTo(c.med, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out' }, 1.15)
      // 4. Unidade operacional: tutor ligado a quatro crianças.
      entra(tl, c.kUnidade, 1.35, { duration: 0.3 })
      tl.fromTo(c.tutor, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.7)' }, 1.4)
      tl.fromTo(c.rede, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 1.55)
      tl.fromTo(c.criancas, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.22, stagger: 0.05, ease: 'back.out(1.7)' }, 1.58)
      entra(tl, c.unidade, 1.65, { duration: 0.35 })
      entra(tl, c.bolsasN, 1.75, { duration: 0.35 })
      tl.fromTo(c.nota, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.85)
    },
  }
})
