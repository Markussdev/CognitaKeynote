// Cena provisória para temas ainda não implementados (P1). Mostra só o
// tema e a batida — serve para ensaiar a navegação completa e o tempo,
// sem fingir conteúdo. Nada aqui deve ir ao telão no pitch final.
import { gsap, MOTION, newTimeline } from '../engine/timeline.js'

export function placeholderScene(sceneId) {
  return {
    id: sceneId,
    create({ root, scene }) {
      const wrap = document.createElement('div')
      wrap.className = 'wip-scene stage-night'
      const n = scene.beats.length
      wrap.innerHTML = `
        <p class="wip-kicker">Cena em construção · ${scene.seg} s${scene.pagina ? ` · página ${scene.pagina} do deck` : ''}</p>
        <h1 class="wip-title">${scene.titulo}</h1>
        <p class="wip-beat" data-ref="beat"></p>
        <div class="wip-dots">${scene.beats.map((b) => `<span data-dot="${b.id}"></span>`).join('')}</div>
        <p class="wip-note">${n} batida${n > 1 ? 's' : ''} no roteiro · a construir na V2 (docs/V2.md)</p>`
      root.appendChild(wrap)
      const beatEl = wrap.querySelector('[data-ref="beat"]')
      const dots = wrap.querySelectorAll('[data-dot]')

      function apply(beatId) {
        const b = scene.beats.find((x) => x.id === beatId)
        beatEl.textContent = `${b.rotulo} · ${b.id}`
        dots.forEach((d) => d.classList.toggle('on', d.dataset.dot === beatId))
        gsap.set(wrap.children, { autoAlpha: 1, y: 0 })
      }

      return {
        enter(beatId, { animate }) {
          apply(beatId)
          if (!animate) return null
          const tl = newTimeline(beatId)
          tl.from(wrap.children, { autoAlpha: 0, y: 18, stagger: 0.06, duration: MOTION.base })
          tl.call(() => apply(beatId))
          return tl
        },
        destroy() {
          gsap.killTweensOf(wrap.children)
          wrap.remove()
        },
      }
    },
  }
}
