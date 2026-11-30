// Cena V2 de uma composição só (uma batida). A cena descreve só o que é
// dela; este módulo garante o contrato da engine (presenter.js):
//   - sem animação (voltar, saltar, recarregar, movimento reduzido): estado
//     final direto;
//   - com animação: estado "pre" (tudo de `animados()` oculto) + timeline
//     pausada que monta a composição e termina reaplicando o final.
//
// montar({ root, stage, scene }) devolve:
//   el          — raiz da composição (anexada ao root aqui);
//   animados()  — elementos que a entrada anima (ocultos no "pre"; no final,
//                 visíveis e sem deslocamento/escala);
//   entrada(tl) — monta a timeline de entrada (fromTo/to);
//   final?()    — restaura o que não é opacidade/transform (texto de
//                 contador, traço de SVG…);
//   destroy?()
import { gsap, newTimeline } from '../../engine/timeline.js'

const NEUTRO = { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0 }

export function cenaUnica(id, beatId, montar) {
  return {
    id,
    create(ctx) {
      const c = montar(ctx)
      ctx.root.appendChild(c.el)
      const lista = () => c.animados()

      function aplicar(chave) {
        gsap.killTweensOf(lista())
        gsap.set(lista(), { autoAlpha: chave === 'pre' ? 0 : 1, ...NEUTRO })
        if (chave === 'pre') c.pre?.()
        else c.final?.()
      }

      return {
        enter(b, { animate }) {
          if (b !== beatId) throw new Error(`[${id}] batida desconhecida: ${b}`)
          if (!animate) { aplicar('final'); return null }
          aplicar('pre')
          const tl = newTimeline(b)
          c.entrada(tl)
          tl.call(() => aplicar('final'))
          return tl
        },
        destroy() {
          gsap.killTweensOf(lista())
          c.destroy?.()
          c.el.remove()
        },
      }
    },
  }
}

// Entrada padrão: sobe 16 px e aparece (0,42 s).
export const entra = (tl, els, pos, vars = {}) => tl.fromTo(els, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.42, ...vars }, pos)

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export function refsDe(root) {
  const r = {}
  root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n })
  return r
}

export function el(cls, html = '') {
  const n = document.createElement('div')
  n.className = cls
  n.innerHTML = html
  return n
}
