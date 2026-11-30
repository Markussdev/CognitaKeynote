// Cena validation (V2 · 25 s) — página 3: pesquisa com o público numa
// composição documental (validation.listen). Entrada ~2,3 s, na ordem da
// fala: quem ouvimos → o que aprendemos → o que mudou → evidências.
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
      marcador.el, c.hOuvimos, ...(c.foto ? [c.foto] : []), ...c.pessoas,
      c.regua1, c.hAprendemos, c.hMudou, ...partesPar.flat(), ...c.evItens,
    ],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      entra(tl, c.hOuvimos, 0.05)
      if (c.foto) tl.fromTo(c.foto, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, 0.1)
      entra(tl, c.pessoas, 0.2, { stagger: 0.18 })
      tl.fromTo(c.regua1, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, 0.55)
      entra(tl, [c.hAprendemos, c.hMudou], 0.7, { stagger: 0.1 })
      // Cada aprendizado leva à mudança correspondente.
      partesPar.forEach(([aprendi, seta, mudou], i) => {
        const t = 0.85 + i * 0.45
        entra(tl, aprendi, t)
        tl.fromTo(seta, { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.35 }, t + 0.2)
        entra(tl, mudou, t + 0.3)
      })
      entra(tl, c.evItens, 1.9, { stagger: 0.12 })
    },
  }
})
