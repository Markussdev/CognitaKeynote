// Abertura (intro.origin, 10 s) — lançamento. Sequência (~4,8 s) e depois
// composição estática até o próximo comando (sem autoavanço):
//   1. emblema da C-FORCE surge no centro, com luz dourada, e a origem
//      (C-FORCE · Belém, Pará);
//   2. o emblema desce e encolhe até virar a assinatura discreta da equipe;
//   3. o rio (forma amazônica) se desenha da esquerda para a direita;
//   4. a logo oficial do Cognita Hub se revela do centro para as bordas;
//   5. a frase, palavra a palavra; "mente" em dourado (igual à home do Hub).
import './intro.css'
import { gsap, MOTION, newTimeline } from '../../engine/timeline.js'
import { asset } from '../../assets.js'
import { rioSVG } from './rio.js'

const FRASE = ['A', 'matemática', 'ao', 'alcance', 'de', 'cada']
const ORIGEM = { equipe: 'C-FORCE', cidade: 'Belém, Pará' }

// Emblema: caixa 218×300 centrada em (960, 430) na entrada; na assinatura,
// 56 px de altura, centrado acima do texto da equipe.
const EMB = { w: 218, h: 300, cx: 960, cy: 430 }
const ASSINA = { cy: 938, h: 56 }
const EMB_FINAL = { x: 0, y: ASSINA.cy - EMB.cy, scale: ASSINA.h / EMB.h }

function create({ root }) {
  const wrap = document.createElement('div')
  wrap.className = 'ab'
  wrap.innerHTML = `
    <div class="ab-luz" data-ref="luz"></div>
    <div class="ab-halo" data-ref="halo"></div>
    <div class="ab-rio-wrap" data-ref="rio">${rioSVG()}</div>
    <div class="ab-emblema" data-ref="emblema"><img src="${asset('cforce-emblema-recorte.webp')}" alt="C-FORCE"></div>
    <p class="ab-cforce" data-ref="cforce"><b>${ORIGEM.equipe}</b><span>${ORIGEM.cidade}</span></p>
    <img class="ab-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">
    <p class="ab-frase" data-ref="frase">${FRASE.map((w) => `<span class="w">${w}</span>`).join(' ')} <span class="w"><span class="mente">mente</span>.</span></p>
    <p class="ab-assina" data-ref="assina">${ORIGEM.equipe} · ${ORIGEM.cidade}</p>`
  const ref = {}
  wrap.querySelectorAll('[data-ref]').forEach((n) => { ref[n.dataset.ref] = n })
  ref.palavras = [...ref.frase.querySelectorAll(':scope > .w')]
  root.appendChild(wrap)

  const todos = () => [ref.luz, ref.halo, ref.rio, ref.emblema, ref.cforce, ref.logo, ref.frase, ref.assina, ...ref.palavras]

  // Estado final (o que fica na tela até o próximo comando).
  function apply(key) {
    gsap.killTweensOf(todos())
    const on = key !== 'pre'
    gsap.set([ref.luz, ref.rio, ref.logo, ref.frase, ref.assina, ...ref.palavras], { autoAlpha: on ? 1 : 0, x: 0, y: 0, scale: 1 })
    gsap.set(ref.rio, { clipPath: 'inset(0% 0% 0% 0%)' })
    gsap.set(ref.logo, { clipPath: 'inset(0% 0% 0% 0%)' })
    gsap.set(ref.halo, { autoAlpha: 0 })
    gsap.set(ref.cforce, { autoAlpha: 0, y: 0 })
    gsap.set(ref.emblema, { autoAlpha: on ? 1 : 0, ...EMB_FINAL })
  }

  return {
    enter(beatId, { animate }) {
      if (beatId !== 'intro.origin') throw new Error(`[intro] batida desconhecida: ${beatId}`)
      if (!animate) { apply('origin'); return null }
      apply('pre')
      const tl = newTimeline(beatId)

      // 1. Origem: a equipe primeiro.
      tl.set(ref.emblema, { x: 0, y: 0, scale: 0.94 }, 0)
      tl.to(ref.emblema, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'power2.out' }, 0.2)
      tl.to(ref.halo, { autoAlpha: 1, duration: 1.2, ease: 'power1.out' }, 0.1)
      tl.fromTo(ref.cforce, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: MOTION.slow }, 0.75)

      // 2. A equipe dá lugar ao produto: o emblema vira assinatura.
      tl.to(ref.cforce, { autoAlpha: 0, y: -8, duration: 0.45, ease: 'power1.in' }, 2.05)
      tl.to(ref.halo, { autoAlpha: 0, duration: 0.8 }, 2.05)
      tl.to(ref.emblema, { ...EMB_FINAL, duration: 1.15, ease: 'power3.inOut' }, 2.15)
      tl.fromTo(ref.assina, { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.slow }, 3.0)

      // 3. O rio se desenha (forma amazônica, discreta).
      tl.fromTo(ref.rio, { autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut' }, 2.45)

      // 4. Revelação da marca: luz sobe, logo abre do centro para as bordas.
      tl.to(ref.luz, { autoAlpha: 1, duration: 1.4, ease: 'power1.out' }, 2.6)
      tl.fromTo(ref.logo,
        { autoAlpha: 0, scale: 1.05, clipPath: 'inset(0% 50% 0% 50%)' },
        { autoAlpha: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.out' }, 2.8)

      // 5. A frase, palavra a palavra.
      tl.set(ref.frase, { autoAlpha: 1 }, 3.7)
      tl.fromTo(ref.palavras, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.09, ease: 'power2.out' }, 3.75)

      tl.call(() => apply('origin'))
      return tl
    },
    destroy() {
      gsap.killTweensOf(todos())
      wrap.remove()
    },
  }
}

export default { id: 'intro', create }
