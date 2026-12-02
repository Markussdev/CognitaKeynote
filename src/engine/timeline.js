// Movimento: GSAP configurado uma vez, tokens de duração/easing e
// respeito a prefers-reduced-motion. As cenas criam timelines PAUSADAS
// (newTimeline) e o presenter decide quando tocar.
import { gsap } from 'gsap'

// Mesmos valores de --dur-* / --ease-out em tokens.css (segundos).
export const MOTION = {
  fast: 0.28,
  base: 0.52,
  slow: 0.7,
  ease: 'power3.out',
  easeInOut: 'power2.inOut',
  // pausa de leitura entre micro-ações dentro de uma batida
  beat: 0.35,
}

gsap.defaults({ ease: MOTION.ease, duration: MOTION.base })
// Sem "lag smoothing" agressivo: no notebook do pitch, prefere-se pular
// quadros a desacelerar a animação inteira.
gsap.ticker.lagSmoothing(500, 33)

const mq = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null

// Padrão (decisão da equipe, 02/12/2026): anima SEMPRE, mesmo com
// prefers-reduced-motion ligado no sistema. O Windows liga essa preferência
// quando "Efeitos de animação" está desligado (Configurações >
// Acessibilidade > Efeitos visuais), o que desligava as animações no
// notebook do pitch. Quem opera o palco não é a plateia. Para o modo
// estático, use explicitamente ?motion=off. `systemReduced` continua
// exposto só como informação.
const forced = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('motion') : null

export const motionPrefs = {
  forced, // 'on' | 'off' | null
  get systemReduced() {
    return !!mq?.matches
  },
  get reduced() {
    return forced === 'off'
  },
}

export function newTimeline(label) {
  const tl = gsap.timeline({ paused: true })
  if (label) tl.addLabel(label, 0)
  return tl
}

export { gsap }
