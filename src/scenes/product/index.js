// Cena product (V2 · 15 s) — página 7: as três experiências lado a lado,
// com as MESMAS telas da demonstração (src/demo, caso fictício da Lia):
// tutor planeja e medeia, criança explora e aprende, família acompanha e
// participa. Sem sobreposição: cada interface inteira, base alinhada.
// O painel do tutor fica em TUTOR_HERO (scenes/shared/handoff.js): é dali
// que a Aplicabilidade o abre até o tamanho cheio — passagem sem corte.
import './product.css'
import '../../demo/casca-crianca.css'
import '../../demo/produto.css'
import { gsap } from '../../engine/timeline.js'
import { createCasca } from '../../demo/casca-crianca.js'
import { buildTutorWindow, buildFamilyPhone } from '../../demo/telas-adulto.js'
import { MOLDES_REGISTRO } from '../../demo/moldes-registro.js'
import { criarMarcador } from '../../components/marcador.js'
import { CASO, devolutivaDoCaso } from '../applicability/caso.js'
import { TUTOR_HERO, JANELA_TUTOR } from '../shared/handoff.js'
import { cenaUnica } from '../shared/cena-unica.js'

// Geometria (px de palco). Base comum das três superfícies: a base do
// painel do tutor na posição de passagem (fonte única: handoff.js).
export const BASE = TUTOR_HERO.top + JANELA_TUTOR.h * TUTOR_HERO.scale
const DEV = { w: 996, h: 894 } // moldura do tablet (tela 952×850 + 22)
const PH = { w: 470, h: 860 }
const CRIANCA = { scale: 0.47, x: 1046 }
const FAMILIA = { scale: 0.56, x: 1824 - PH.w * 0.56 }

const A = CASO.atividade
const CASCA = {
  molde: A.molde, tema: A.tema, semente: A.semente,
  instrucao: MOLDES_REGISTRO[A.molde].instrucaoPadrao,
  config: A.configAjustada, rodada: 0, contados: 0,
  tela: 'atividade', feedback: 'acerto', sheet: false, escolha: null, segurando: false,
}

// Verbos da página 7 do deck.
export const PAPEIS = [
  { papel: 'Tutor', verbo: 'planejar e mediar' },
  { papel: 'Criança', verbo: 'explorar e aprender' },
  { papel: 'Família', verbo: 'acompanhar e participar' },
]

export default cenaUnica('product', 'product.ecosystem', () => {
  const wrap = document.createElement('div')
  wrap.className = 'pr stage-night'
  const marcador = criarMarcador({ titulo: 'Estruturação do projeto' })

  const tw = buildTutorWindow(CASO)
  tw.root.dataset.interface = 'tutor'
  Object.assign(tw.root.style, { left: `${TUTOR_HERO.left}px`, top: `${TUTOR_HERO.top}px`, width: `${JANELA_TUTOR.w}px`, height: `${JANELA_TUTOR.h}px` })
  Object.entries(tw.views).forEach(([k, v]) => { v.style.visibility = k === 'perfil' ? 'visible' : 'hidden' })

  const dev = document.createElement('div')
  dev.className = 'dev'
  dev.dataset.interface = 'crianca'
  dev.innerHTML = '<div class="dev-screen"><div data-casca></div></div>'
  Object.assign(dev.style, { left: `${CRIANCA.x}px`, top: `${BASE - DEV.h * CRIANCA.scale}px` })

  const ph = buildFamilyPhone(CASO, devolutivaDoCaso())
  ph.root.dataset.interface = 'familia'
  Object.assign(ph.root.style, { left: `${FAMILIA.x}px`, top: `${BASE - PH.h * FAMILIA.scale}px`, height: `${PH.h}px` })

  // Rótulos centralizados sob cada superfície (caixa de 460 px).
  const centros = [
    TUTOR_HERO.left + (JANELA_TUTOR.w * TUTOR_HERO.scale) / 2,
    CRIANCA.x + (DEV.w * CRIANCA.scale) / 2,
    FAMILIA.x + (PH.w * FAMILIA.scale) / 2,
  ]
  const rotulos = PAPEIS.map(({ papel, verbo }, i) => {
    const p = document.createElement('p')
    p.className = 'pr-lbl'
    p.innerHTML = `<b>${papel}</b><span>${verbo}</span>`
    p.style.left = `${Math.min(centros[i] - 230, 1824 - 460)}px`
    p.style.top = `${BASE + 40}px`
    if (centros[i] - 230 > 1824 - 460) p.classList.add('pr-lbl--dir')
    return p
  })

  wrap.append(tw.root, dev, ph.root, ...rotulos, marcador.el)
  const casca = createCasca(dev.querySelector('[data-casca]'))
  casca.render(CASCA)

  // As superfícies têm escala própria: ficam fora de `animados` (que
  // zeraria a escala) e são tratadas em pre/final.
  const superficies = [
    { el: tw.root, s: TUTOR_HERO.scale },
    { el: dev, s: CRIANCA.scale },
    { el: ph.root, s: FAMILIA.scale },
  ]
  const definir = (visivel) => superficies.forEach(({ el, s }) => {
    gsap.killTweensOf(el)
    gsap.set(el, { autoAlpha: visivel ? 1 : 0, x: 0, y: 0, scale: s, transformOrigin: '0 0' })
  })

  return {
    el: wrap,
    animados: () => [marcador.el, ...rotulos],
    pre: () => definir(false),
    final: () => definir(true),
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // Uma de cada vez — quem planeja, quem aprende, quem acompanha — e
      // as três ficam juntas.
      superficies.forEach(({ el, s }, i) => {
        const t = 0.1 + i * 0.4
        tl.fromTo(el, { autoAlpha: 0, y: 48, scale: s }, { autoAlpha: 1, y: 0, scale: s, duration: 0.6, ease: 'power3.out' }, t)
        tl.fromTo(rotulos[i], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4 }, t + 0.3)
      })
    },
    destroy() {
      gsap.killTweensOf(superficies.map((x) => x.el))
      casca.destroy()
    },
  }
})
