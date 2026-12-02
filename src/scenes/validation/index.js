// Cena validation (V2 · 25 s) — página 3: pesquisa com o público
// (validation.listen). Entrada ~2,3 s, por blocos e na ordem da fala:
// três cartões de evidência → o que aprendemos → o que mudou → régua.
import './validation.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarPesquisa } from './partes.js'

export default cenaUnica('validation', 'validation.listen', () => {
  const wrap = document.createElement('div')
  wrap.className = 'rs stage-night'
  const marcador = criarMarcador({ titulo: 'Pesquisa com o público' })
  const c = criarPesquisa()
  wrap.append(c.root, marcador.el)

  const partesPar = c.pares.map((p) => [...p.children])

  return {
    el: wrap,
    animados: () => [
      marcador.el, c.hFrentes, ...c.cartoes,
      c.hAprendemos, c.hMudou, ...partesPar.flat(), ...c.evItens,
    ],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // 1. Os três cartões, da esquerda para a direita.
      entra(tl, c.hFrentes, 0.05, { duration: 0.3 })
      tl.fromTo(c.cartoes, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.16, ease: 'power3.out' }, 0.1)
      // 2. Cada aprendizado leva à mudança correspondente.
      entra(tl, [c.hAprendemos, c.hMudou], 0.8, { stagger: 0.1 })
      partesPar.forEach(([aprendi, seta, mudou], i) => {
        const t = 0.95 + i * 0.45
        entra(tl, aprendi, t)
        tl.fromTo(seta, { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.35 }, t + 0.2)
        entra(tl, mudou, t + 0.3)
      })
      // 3. Régua: orientação, demonstração e o próximo passo.
      entra(tl, c.evItens, 1.95, { stagger: 0.12 })
    },
  }
})
