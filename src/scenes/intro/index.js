// Abertura (V2 · intro.origin · 15 s) — página 1: composição institucional
// que também serve de TELA DE ESPERA (fica parada até o primeiro comando).
// Centro: a marca do produto e o slogan; o rio (forma amazônica, mesma
// técnica do Hub) passa entre eles e a base. Cantos: a moldura institucional
// (bandeiras, Liga Jovem, C-FORCE, SENAI e, se houver, a equipe — de
// src/config/equipe.js). Entrada ~2,2 s; depois, nada se mexe.
import './intro.css'
import { gsap } from '../../engine/timeline.js'
import { asset } from '../../assets.js'
import { criarMoldura } from '../../components/moldura.js'
import { cenaUnica, refsDe, el } from '../shared/cena-unica.js'
import { rioSVG } from './rio.js'

const FRASE = ['A', 'matemática', 'ao', 'alcance', 'de', 'cada']
// Rio mais alto que na V1: corre entre o slogan e a moldura, sem passar
// atrás de nenhum texto.
const RIO = [
  [-120, 900], [140, 866], [380, 812], [600, 800], [820, 816],
  [1040, 800], [1260, 770], [1480, 782], [1700, 760], [1960, 722], [2080, 716],
]

export default cenaUnica('intro', 'intro.origin', () => {
  const wrap = el('ab')
  wrap.innerHTML = `
    <div class="ab-luz" data-ref="luz"></div>
    <div class="ab-rio-wrap" data-ref="rio" data-sangra>${rioSVG(RIO)}</div>
    <img class="ab-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">
    <p class="ab-frase" data-ref="frase">${FRASE.map((w) => `<span class="w">${w}</span>`).join(' ')} <span class="w"><span class="mente">mente</span>.</span></p>`
  const r = refsDe(wrap)
  const palavras = [...r.frase.querySelectorAll(':scope > .w')]
  const moldura = criarMoldura()
  wrap.append(moldura.el)

  const final = () => gsap.set([r.rio, r.logo], { clipPath: 'inset(0% 0% 0% 0%)' })

  return {
    el: wrap,
    animados: () => [r.luz, r.rio, r.logo, r.frase, ...palavras, ...moldura.itens],
    final,
    entrada(tl) {
      tl.fromTo(r.luz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: 'none' }, 0)
      // A marca se abre do centro para as bordas.
      tl.fromTo(r.logo, { autoAlpha: 1, clipPath: 'inset(0% 50% 0% 50%)', scale: 0.97 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.75, ease: 'power3.inOut' }, 0.1)
      // O slogan, palavra a palavra; "mente" em dourado.
      tl.set(r.frase, { autoAlpha: 1 }, 0.6)
      tl.fromTo(palavras, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.32, stagger: 0.07 }, 0.6)
      // O rio corre da esquerda para a direita.
      tl.fromTo(r.rio, { autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power2.inOut' }, 0.8)
      // A moldura institucional chega por último, discreta.
      tl.fromTo(moldura.itens, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, stagger: 0.08 }, 1.4)
    },
  }
})
