// Encerramento (V2 · closing.purpose · 10 s) — página 12: continuação da
// abertura, espelhada. A marca passa para a esquerda; à direita, o
// agradecimento (texto em src/config/equipe.js) e o propósito do projeto.
// Mesmo fundo Noite Maracajá, com os brilhos invertidos. Fica no telão
// depois do pitch: é o repouso do modo defesa (closing.purpose continua a
// última batida). Entrada ~1,4 s; depois, nada se mexe.
import '../intro/intro.css'
import '../../components/noite.css'
import { gsap } from '../../engine/timeline.js'
import { asset } from '../../assets.js'
import { criarMoldura } from '../../components/moldura.js'
import { EQUIPE } from '../../config/equipe.js'
import { cenaUnica, refsDe, el, esc } from '../shared/cena-unica.js'

// "Obrigada pela atenção!" → duas linhas equilibradas no palco.
function linhasDoAgradecimento(texto) {
  const p = texto.trim().split(/\s+/)
  const meio = Math.ceil(p.length / 2)
  return p.length > 2 ? [p.slice(0, meio).join(' '), p.slice(meio).join(' ')] : [texto]
}

export default cenaUnica('closing', 'closing.purpose', () => {
  const wrap = el('noite noite--espelho')
  wrap.style.setProperty('--tex-rosetas', `url("${asset('rosetas-maracaja (1).svg')}")`)
  wrap.innerHTML = `
    <div class="noite-luz" data-ref="luz" data-sangra style="left:486px;top:540px"></div>
    <img class="fe-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">
    <div class="fe-texto">
      <p class="fe-obrigado" data-ref="obrigado">${linhasDoAgradecimento(EQUIPE.agradecimento).map((l) => `<span class="l">${esc(l)}</span>`).join('')}</p>
      <p class="fe-slogan" data-ref="slogan">A matemática ao alcance de cada <span class="mente">mente</span>.</p>
    </div>`
  const r = refsDe(wrap)
  const linhas = [...r.obrigado.querySelectorAll('.l')]
  const moldura = criarMoldura()
  wrap.append(moldura.el)

  return {
    el: wrap,
    animados: () => [r.luz, r.logo, r.obrigado, ...linhas, r.slogan, ...moldura.itens],
    final: () => gsap.set(r.logo, { clipPath: 'inset(0% 0% 0% 0%)' }),
    entrada(tl) {
      tl.fromTo(r.luz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'none' }, 0)
      tl.fromTo(r.logo, { autoAlpha: 1, clipPath: 'inset(0% 50% 0% 50%)', scale: 0.97 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.65, ease: 'power3.inOut' }, 0.1)
      tl.set(r.obrigado, { autoAlpha: 1 }, 0.35)
      tl.fromTo(linhas, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.12 }, 0.35)
      tl.fromTo(r.slogan, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.7)
      tl.fromTo(moldura.itens, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.06 }, 0.9)
    },
  }
})
