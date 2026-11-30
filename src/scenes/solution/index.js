// Cena solution (V2 · 15 s) — página 5: o que é o Cognita Hub, para quem,
// e o alinhamento com os ODS 4 e 10 (alinhamento, não certificação).
// À esquerda, a frase da solução; à direita, o ecossistema organizado: a
// criança no alto, tutor e família na base, ligados pela plataforma. A
// ligação tutor–criança é dourada: a mediação humana no centro. Nada orbita
// a logo e não há setas apontando para ela (diferente do deck).
import './solution.css'
import { asset } from '../../assets.js'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra, refsDe, el } from '../shared/cena-unica.js'

// Ícones de pessoa (viewBox 64): traço lavanda, sem detalhe fino.
const PESSOA = {
  crianca: '<circle cx="32" cy="22" r="10"/><path d="M15 56c0-12 8-19 17-19s17 7 17 19"/>',
  tutor: '<circle cx="32" cy="19" r="12"/><path d="M10 58c0-15 10-24 22-24s22 9 22 24"/>',
  familia: '<circle cx="22" cy="21" r="10"/><path d="M4 56c0-12 8-20 18-20s18 8 18 20"/><circle cx="45" cy="27" r="8"/><path d="M33 56c1-10 6-15 12-15s11 5 12 15"/>',
}
// Centros (px de palco) e raio dos nós do diagrama.
export const NOS = {
  crianca: { x: 1462, y: 286, rotulo: 'Criança' },
  tutor: { x: 1192, y: 664, rotulo: 'Tutor' },
  familia: { x: 1732, y: 664, rotulo: 'Família' },
}
const HUB = { x: 1462, y: 520 }
const R = 74

const linha = (a, b, cls) => `<line class="${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`

export default cenaUnica('solution', 'solution.overview', () => {
  const wrap = document.createElement('div')
  wrap.className = 'so stage-night'
  const marcador = criarMarcador({ titulo: 'Solução' })
  const comp = el('so-comp')
  comp.innerHTML = `
    <img class="so-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">
    <p class="so-frase" data-ref="frase">Matemática inicial<br>para <em>crianças autistas</em><br><em>de 5 a 9 anos</em></p>
    <p class="so-sub" data-ref="sub">Na escola pública, com a mediação humana no centro.</p>
    <div class="so-ods" data-ref="ods">
      <img src="${asset('ODS4.png')}" alt="ODS 4 · Educação de qualidade">
      <img src="${asset('ODS10.jpg')}" alt="ODS 10 · Redução das desigualdades">
      <p>Alinhamento com os Objetivos de Desenvolvimento Sustentável</p>
    </div>
    <svg class="so-rede" data-ref="rede" viewBox="0 0 1920 1080" aria-hidden="true">
      ${linha(NOS.tutor, NOS.crianca, 'so-l so-l--mediacao')}
      ${linha(NOS.familia, NOS.crianca, 'so-l')}
      ${linha(NOS.tutor, HUB, 'so-l so-l--hub')}
      ${linha(NOS.familia, HUB, 'so-l so-l--hub')}
      ${linha(NOS.crianca, HUB, 'so-l so-l--hub')}
    </svg>
    <div class="so-hub" data-ref="hub" style="left:${HUB.x - 62}px;top:${HUB.y - 62}px"><img src="${asset('cognita-icone.webp')}" alt=""></div>
    ${Object.entries(NOS).map(([k, n]) => `
    <div class="so-no so-no--${k}" data-no="${k}" style="left:${n.x - R}px;top:${n.y - R}px">
      <span class="so-circ"><svg viewBox="0 0 64 64" aria-hidden="true">${PESSOA[k]}</svg></span>
      <b>${n.rotulo}</b>
    </div>`).join('')}
    <p class="so-med" data-ref="med" style="left:${(NOS.tutor.x + NOS.crianca.x) / 2 - 250}px;top:${(NOS.tutor.y + NOS.crianca.y) / 2 - 22}px">mediação</p>`
  wrap.append(comp, marcador.el)
  const r = refsDe(comp)
  const nos = [...comp.querySelectorAll('[data-no]')]
  const linhas = [...r.rede.querySelectorAll('line')]

  return {
    el: wrap,
    animados: () => [marcador.el, r.logo, r.frase, r.sub, r.ods, r.rede, r.hub, r.med, ...nos],
    final: () => linhas.forEach((l) => { l.style.strokeDasharray = ''; l.style.strokeDashoffset = '' }),
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      entra(tl, r.logo, 0.05, { duration: 0.5 })
      entra(tl, r.frase, 0.25, { duration: 0.5 })
      entra(tl, r.sub, 0.55)
      // Ecossistema: a criança, depois quem está em volta dela.
      tl.fromTo(nos, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.18, ease: 'back.out(1.6)' }, 0.4)
      tl.set(r.rede, { autoAlpha: 1 }, 0.8)
      linhas.forEach((l, i) => {
        const len = Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value)
        tl.fromTo(l, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 0.8 + i * 0.06)
      })
      tl.fromTo(r.hub, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(1.8)' }, 1.0)
      entra(tl, r.med, 1.3)
      entra(tl, r.ods, 1.4, { duration: 0.5 })
    },
  }
})
