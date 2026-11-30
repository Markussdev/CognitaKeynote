// Moldura comum das telas de defesa: marcador do painel (mesma linguagem
// das cenas), título curto e linha de fonte. Sem controles: o palco só
// mostra a evidência.
import { criarMarcador } from '../../components/marcador.js'
import { painelPorId } from '../catalogo.js'

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// tela: item de TELAS (catalogo.js). corpo: HTML da composição.
// opts.titulo=false quando a composição reutilizada já traz o próprio título.
export function quadro(tela, corpo, { titulo = true, fonte = null, classe = '' } = {}) {
  const painel = painelPorId(tela.painel)
  const root = document.createElement('div')
  root.className = `dp ${classe}`.trim()
  root.dataset.tela = tela.id
  const marcador = criarMarcador({ titulo: painel.titulo, passos: painel.telas.map((t) => t.rotulo) })
  marcador.marcar(painel.telas.findIndex((t) => t.id === tela.id))
  root.innerHTML = `
    ${titulo ? `<h1 class="kicker-cena dp-titulo">${esc(tela.titulo)}</h1>` : ''}
    ${corpo}
    ${fonte ? `<p class="dp-fonte">${fonte}</p>` : ''}`
  root.prepend(marcador.el)
  return root
}
