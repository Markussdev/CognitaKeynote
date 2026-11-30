// Abertura (V2 · intro.origin · 15 s) — página 1, também TELA DE ESPERA:
// fica parada até o primeiro comando. Composição do hero da landing do
// Hub, simplificada para o palco: à esquerda, "Cognita Hub" + a frase do
// projeto; à direita, a marca completa, grande. Fundo Noite Maracajá
// (rosetas, âmbar assimétrico). Moldura institucional nos cantos.
// Entrada ~1,5 s; depois, nada se mexe.
import './intro.css'
import '../../components/noite.css'
import { gsap } from '../../engine/timeline.js'
import { asset } from '../../assets.js'
import { criarMoldura } from '../../components/moldura.js'
import { cenaUnica, refsDe, el } from '../shared/cena-unica.js'

export default cenaUnica('intro', 'intro.origin', () => {
  const wrap = el('noite')
  wrap.style.setProperty('--tex-rosetas', `url("${asset('rosetas-maracaja (1).svg')}")`)
  wrap.innerHTML = `
    <div class="noite-luz" data-ref="luz" data-sangra style="left:1420px;top:540px"></div>
    <div class="ab-texto">
      <p class="ab-eyebrow" data-ref="eyebrow">Cognita Hub</p>
      <h1 class="ab-titulo" data-ref="titulo"><span class="l">A matemática</span><span class="l">ao alcance de</span><span class="l">cada <span class="mente">mente</span>.</span></h1>
    </div>
    <img class="ab-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">`
  const r = refsDe(wrap)
  const linhas = [...r.titulo.querySelectorAll('.l')]
  const moldura = criarMoldura()
  wrap.append(moldura.el)

  return {
    el: wrap,
    animados: () => [r.luz, r.eyebrow, r.titulo, ...linhas, r.logo, ...moldura.itens],
    final: () => gsap.set(r.logo, { clipPath: 'inset(0% 0% 0% 0%)' }),
    entrada(tl) {
      tl.fromTo(r.luz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: 'none' }, 0)
      tl.fromTo(r.eyebrow, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.1)
      tl.set(r.titulo, { autoAlpha: 1 }, 0.2)
      tl.fromTo(linhas, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.12 }, 0.2)
      // A marca se abre do centro para as bordas.
      tl.fromTo(r.logo, { autoAlpha: 1, clipPath: 'inset(0% 50% 0% 50%)', scale: 0.97 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.7, ease: 'power3.inOut' }, 0.45)
      tl.fromTo(moldura.itens, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.06 }, 0.9)
    },
  }
})
