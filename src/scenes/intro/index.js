// Abertura (V2 · intro.origin · 15 s) — página 1, também TELA DE ESPERA:
// fica parada até o primeiro comando. Minimalista: só a marca completa do
// Cognita Hub, centralizada, sobre o fundo Noite Maracajá do site (rosetas,
// âmbar assimétrico, luz dourada suave atrás da marca). Sem texto e sem
// moldura: a equipe se apresenta pela fala; a identificação institucional
// fica no encerramento. Entrada ~0,9 s (fade + leve escala); depois, nada
// se mexe.
import './intro.css'
import '../../components/noite.css'
import { asset } from '../../assets.js'
import { cenaUnica, refsDe, el } from '../shared/cena-unica.js'

export default cenaUnica('intro', 'intro.origin', () => {
  const wrap = el('noite')
  wrap.style.setProperty('--tex-rosetas', `url("${asset('rosetas-maracaja (1).svg')}")`)
  wrap.innerHTML = `
    <div class="noite-luz" data-ref="luz" data-sangra style="left:960px;top:540px"></div>
    <img class="ab-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">`
  const r = refsDe(wrap)

  return {
    el: wrap,
    animados: () => [r.luz, r.logo],
    entrada(tl) {
      tl.fromTo(r.luz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: 'none' }, 0)
      tl.fromTo(r.logo, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, 0.05)
    },
  }
})
