// Cena product (15 s) — revelação: tutor, criança e família, com as MESMAS
// telas da demonstração (componentes de src/demo, caso fictício da Lia).
// O painel do tutor fica em TUTOR_HERO (scenes/shared/handoff.js): é dali
// que a Aplicabilidade o abre até o tamanho cheio — transição sem corte.
import './product.css'
import '../../demo/casca-crianca.css'
import '../../demo/produto.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { asset } from '../../assets.js'
import { createCasca } from '../../demo/casca-crianca.js'
import { buildTutorWindow, buildFamilyPhone } from '../../demo/telas-adulto.js'
import { MOLDES_REGISTRO } from '../../demo/moldes-registro.js'
import { CASO, devolutivaDoCaso } from '../applicability/caso.js'
import { TUTOR_HERO, JANELA_TUTOR } from '../shared/handoff.js'

// Geometria (px de palco). Aparelho e celular com origem no canto.
const DEV = { w: 996, h: 894 } // mesma moldura da Aplicabilidade (tela 952×850 + 22)
const CRIANCA = { x: 944, y: 436, scale: 0.55 }
const FAMILIA = { x: 1514, y: 292, scale: 0.66, h: 860 }

const A = CASO.atividade
const CASCA = {
  molde: A.molde, tema: A.tema, semente: A.semente,
  instrucao: MOLDES_REGISTRO[A.molde].instrucaoPadrao,
  config: A.configAjustada, rodada: 0, contados: 0,
  tela: 'acolhimento', feedback: 'acerto', sheet: false, escolha: null, segurando: false,
}

function create({ root }) {
  const wrap = document.createElement('div')
  wrap.className = 'pr stage-night'
  wrap.style.setProperty('--tex-rosetas', `url("${asset('rosetas-maracaja (1).svg')}")`)

  const logo = document.createElement('img')
  logo.className = 'pr-logo'
  logo.src = asset('cognita-logo-horizontal-trim.png')
  logo.alt = 'Cognita Hub'

  const tw = buildTutorWindow(CASO)
  Object.assign(tw.root.style, { left: `${TUTOR_HERO.left}px`, top: `${TUTOR_HERO.top}px`, width: `${JANELA_TUTOR.w}px`, height: `${JANELA_TUTOR.h}px` })
  Object.entries(tw.views).forEach(([k, v]) => { v.style.visibility = k === 'perfil' ? 'visible' : 'hidden' })

  const dev = document.createElement('div')
  dev.className = 'dev'
  dev.innerHTML = '<div class="dev-screen"><div data-casca></div></div>'
  Object.assign(dev.style, { left: `${CRIANCA.x}px`, top: `${CRIANCA.y}px` })

  const ph = buildFamilyPhone(CASO, devolutivaDoCaso())
  Object.assign(ph.root.style, { left: `${FAMILIA.x}px`, top: `${FAMILIA.y}px`, height: `${FAMILIA.h}px` })

  const rotulo = (papel, verbo, left, top) => {
    const p = document.createElement('p')
    p.className = 'pr-lbl'
    p.innerHTML = `<b>${papel}</b>${verbo}`
    Object.assign(p.style, { left: `${left}px`, top: `${top}px` })
    return p
  }
  const lblTutor = rotulo('Tutor', 'planeja e medeia', TUTOR_HERO.left, TUTOR_HERO.top + JANELA_TUTOR.h * TUTOR_HERO.scale + 26)
  const lblCrianca = rotulo('Criança', 'aprende', CRIANCA.x + 22, CRIANCA.y + DEV.h * CRIANCA.scale + 18)
  const lblFamilia = rotulo('Família', 'acompanha', FAMILIA.x + 18, FAMILIA.y + FAMILIA.h * FAMILIA.scale + 18)

  // Ordem de empilhamento: tutor ao fundo, criança e família à frente.
  wrap.append(logo, tw.root, dev, ph.root, lblTutor, lblCrianca, lblFamilia)
  root.appendChild(wrap)

  const casca = createCasca(dev.querySelector('[data-casca]'))
  casca.render(CASCA)

  const superficies = [
    { el: tw.root, s: TUTOR_HERO.scale, lbl: lblTutor },
    { el: dev, s: CRIANCA.scale, lbl: lblCrianca },
    { el: ph.root, s: FAMILIA.scale, lbl: lblFamilia },
  ]
  const animados = () => [logo, ...superficies.flatMap((x) => [x.el, x.lbl])]

  function apply(key) {
    gsap.killTweensOf(animados())
    const on = key !== 'pre'
    gsap.set(logo, { autoAlpha: on ? 1 : 0, y: 0 })
    superficies.forEach(({ el, s, lbl }) => {
      gsap.set(el, { autoAlpha: on ? 1 : 0, x: 0, y: 0, scale: s, transformOrigin: '0 0' })
      gsap.set(lbl, { autoAlpha: on ? 1 : 0, y: 0 })
    })
  }

  return {
    enter(beatId, { from, animate }) {
      if (beatId !== 'product.ecosystem') throw new Error(`[product] batida desconhecida: ${beatId}`)
      if (!animate) { apply('ecosystem'); return null }
      apply(from ? 'ecosystem' : 'pre')
      const tl = newTimeline(beatId)
      tl.fromTo(logo, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: MOTION.base }, 0)
      // Um de cada vez: quem planeja, quem aprende, quem acompanha.
      superficies.forEach(({ el, lbl }, i) => {
        const t = 0.25 + i * 0.55
        tl.fromTo(el, { autoAlpha: 0, y: 56 }, { autoAlpha: 1, y: 0, duration: MOTION.slow, ease: 'power3.out' }, t)
        tl.fromTo(lbl, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: MOTION.base }, t + 0.35)
      })
      tl.call(() => apply('ecosystem'))
      return tl
    },
    destroy() {
      gsap.killTweensOf(animados())
      casca.destroy()
      wrap.remove()
    },
  }
}

export default { id: 'product', create }
