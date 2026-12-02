// Cena audience (V2 · 20 s) — página 4: dados do público-alvo e identidade
// amazônica numa composição só (audience.data). Os três indicadores
// terminam juntos na tela; a entrada (~2,3 s) acompanha a fala, da esquerda
// para a direita, e a identidade chega por último, discreta.
import './audience.css'
import { gsap, MOTION } from '../../engine/timeline.js'
import { asset } from '../../assets.js'
import { criarMarcador } from '../../components/marcador.js'
import { PA_MATRICULAS } from '../../data/problema.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarPublico } from './partes.js'

export default cenaUnica('audience', 'audience.data', () => {
  const wrap = document.createElement('div')
  wrap.className = 'au stage-night'
  const marcador = criarMarcador({ titulo: 'Público-alvo' })
  const c = criarPublico({ mascote: asset('logo-icon.webp') })
  wrap.append(c.root, marcador.el)

  const FINAL = { b: 91, c: PA_MATRICULAS.crescimentoDivulgado }
  const n = { ...FINAL }
  let comprimento = 0
  // Sempre os valores finais (uma interrupção no meio da contagem não deixa
  // número parcial na tela).
  const final = () => {
    gsap.killTweensOf(n)
    Object.assign(n, FINAL)
    c.numBv.textContent = String(FINAL.b)
    c.numCv.textContent = String(FINAL.c)
    gsap.set(c.mapaPath, { strokeDasharray: 'none', strokeDashoffset: 0, fillOpacity: 1 })
  }

  return {
    el: wrap,
    animados: () => [
      marcador.el, c.regua1, c.regua2,
      c.kA, c.numA, c.descA, c.matriz, ...c.pontosOn, c.capA, c.fonteA,
      c.kB, c.numB, c.descB, c.mapa, c.belem, c.belemGuia, c.belemLbl, c.fonteB,
      c.kC, c.numC, c.descC, c.col0, c.col1, c.ano0, c.ano1, c.fonteC,
      c.rio, c.mascote, c.idTxt, c.publica,
    ],
    final,
    entrada(tl) {
      comprimento = comprimento || c.mapaPath.getTotalLength()
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      tl.fromTo([c.regua1, c.regua2], { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: MOTION.easeInOut, stagger: 0.12 }, 0.15)

      // A · Brasil: 26 de 1.000 se acendem.
      entra(tl, [c.kA, c.numA], 0.05, { stagger: 0.06 })
      entra(tl, c.descA, 0.25)
      tl.fromTo(c.matriz, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.3)
      tl.fromTo(c.pontosOn, { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.25, stagger: 0.022, ease: 'back.out(2)' }, 0.5)
      entra(tl, [c.capA, c.fonteA], 1.1, { stagger: 0.06 })

      // B · Pará: o contorno se desenha; Belém acende.
      entra(tl, [c.kB, c.numB], 0.35, { stagger: 0.06 })
      tl.fromTo(n, { b: 0 }, { b: 91, duration: 0.7, ease: 'power2.out', onUpdate: () => { c.numBv.textContent = String(Math.round(n.b)) } }, 0.4)
      entra(tl, c.descB, 0.55)
      tl.set(c.mapa, { autoAlpha: 1 }, 0.6)
      tl.fromTo(c.mapaPath, { strokeDasharray: comprimento, strokeDashoffset: comprimento, fillOpacity: 0 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.6)
      tl.to(c.mapaPath, { fillOpacity: 1, duration: 0.4 }, 1.3)
      tl.fromTo(c.belem, { autoAlpha: 0, scale: 0.2, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 1.4)
      tl.fromTo(c.belemGuia, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.55)
      entra(tl, [c.belemLbl, c.fonteB], 1.6, { stagger: 0.06 })

      // C · rede estadual: as colunas crescem na mesma escala.
      entra(tl, [c.kC, c.numC], 0.65, { stagger: 0.06 })
      tl.fromTo(n, { c: 0 }, { c: PA_MATRICULAS.crescimentoDivulgado, duration: 0.8, ease: 'power2.out', immediateRender: false, onUpdate: () => { c.numCv.textContent = String(Math.round(n.c)) } }, 0.7)
      entra(tl, c.descC, 0.85)
      tl.fromTo(c.col0, { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: 'power2.out' }, 0.95)
      tl.fromTo(c.col1, { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: 'power2.out' }, 1.15)
      entra(tl, [c.ano0, c.ano1, c.fonteC], 1.3, { stagger: 0.05 })

      // Identidade: o rio, o mascote e o foco — por último, sem competir.
      tl.fromTo(c.rio, { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' }, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.inOut' }, 1.5)
      entra(tl, [c.mascote, c.idTxt, c.publica], 1.75, { stagger: 0.1 })
    },
  }
})
