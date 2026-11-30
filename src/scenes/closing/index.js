// Encerramento (V2 · closing.purpose · 10 s) — página 12: curto e
// institucional. O mascote acena, a marca e o slogan ficam como a última
// imagem; a moldura repete a da abertura (fecha o ciclo). Fica no telão
// depois do pitch: é o repouso do modo defesa (closing.purpose continua a
// última batida). Entrada ~1,6 s; depois, nada se mexe.
import '../intro/intro.css'
import { asset } from '../../assets.js'
import { criarMoldura } from '../../components/moldura.js'
import { cenaUnica, refsDe, el } from '../shared/cena-unica.js'

export default cenaUnica('closing', 'closing.purpose', () => {
  const wrap = el('ab')
  wrap.innerHTML = `
    <div class="ab-luz" data-ref="luz"></div>
    <img class="fe-mascote" data-ref="mascote" src="${asset('mascote-aceno.webp')}" alt="">
    <img class="fe-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">
    <p class="fe-frase" data-ref="frase"><span class="l">A matemática ao alcance</span><br><span class="l">de cada <span class="mente">mente</span>.</span></p>`
  const r = refsDe(wrap)
  const linhas = [...r.frase.querySelectorAll('.l')]
  const moldura = criarMoldura()
  wrap.append(moldura.el)

  return {
    el: wrap,
    animados: () => [r.luz, r.mascote, r.logo, r.frase, ...linhas, ...moldura.itens],
    entrada(tl) {
      tl.fromTo(r.luz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'none' }, 0)
      tl.fromTo(r.mascote, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.05)
      tl.fromTo(r.logo, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.25)
      tl.set(r.frase, { autoAlpha: 1 }, 0.4)
      tl.fromTo(linhas, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.2 }, 0.4)
      tl.fromTo(moldura.itens, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.06 }, 1.0)
    },
  }
})
