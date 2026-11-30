// Ciclo do produto (docs/PRODUCT.md): CONHECER → ADAPTAR → MEDIAR →
// OBSERVAR → APRENDER ↺. Componente ÚNICO usado pela Validação (onde o
// ciclo nasce, grande) e pela Aplicabilidade (onde ele vira o marcador do
// topo) — mesma fonte, mesmos pontos dourados, mesma seta de retorno: a
// banca reconhece na demo o ciclo que viu na pesquisa.
import './ciclo.css'
import { CICLO, CICLO_DECK } from '../data/ciclo.js'

export { CICLO, CICLO_DECK }

// tamanho: 'faixa' (marcador de topo, 30 px) | 'palco' (protagonista, 60 px)
// passos: por padrão, o ciclo do produto; a Aplicabilidade da V2 usa os
// quatro passos do deck original (CICLO_DECK).
export function criarCiclo({ tamanho = 'faixa', className = '', passos = CICLO } = {}) {
  const el = document.createElement('div')
  el.className = `ciclo ciclo--${tamanho} ${className}`.trim()
  el.innerHTML = `${passos.map((s, i) => `${i ? '<span class="sep" data-sep="' + i + '"></span>' : ''}<span class="st" data-st="${i}">${s}</span>`).join('')}<span class="loop">↺</span>`
  return {
    el,
    passos: [...el.querySelectorAll('.st')],
    separadores: [...el.querySelectorAll('.sep')],
    loop: el.querySelector('.loop'),
  }
}

// step: índice do passo ativo; loop=true acende todos (ciclo fechado).
// Só classes — opacidade/posição ficam com quem anima.
export function marcarCiclo(ciclo, step, loop = false) {
  ciclo.passos.forEach((n, i) => {
    n.classList.toggle('on', loop ? true : i === step)
    n.classList.toggle('done', !loop && i < step)
  })
}
