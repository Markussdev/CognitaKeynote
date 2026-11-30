// Moldura institucional da abertura e do encerramento (páginas 1 e 12 do
// deck): bandeiras do Pará e do Brasil, selo do Desafio Liga Jovem, C-FORCE
// (o símbolo C é a logo completa) com a origem, SENAI (versão oficial, caixa
// azul, legível no fundo escuro) e — se houver — a linha da equipe, lida de
// src/config/equipe.js. Sem nomes cadastrados, a linha não aparece.
import './moldura.css'
import { asset } from '../assets.js'
import { EQUIPE, linhaEquipe } from '../config/equipe.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export function criarMoldura({ equipe = EQUIPE } = {}) {
  const linha = linhaEquipe(equipe)
  const el = document.createElement('div')
  el.className = 'md'
  el.innerHTML = `
    <div class="md-bandeiras" data-ref="bandeiras">
      <img src="${asset('Pará.jpg')}" alt="Bandeira do Pará">
      <img src="${asset('Brasil.jpg')}" alt="Bandeira do Brasil">
    </div>
    <img class="md-dlj" data-ref="dlj" src="${asset('Selo-DLJ-1.png')}" alt="Desafio Liga Jovem">
    <div class="md-cforce" data-ref="cforce">
      <img src="${asset('cforce-emblema-recorte.webp')}" alt="C-FORCE">
      <p><b>${esc(equipe.nome)}</b><span>${esc(equipe.cidade)}</span></p>
    </div>
    ${linha ? `<p class="md-equipe" data-ref="equipe">${esc(linha)}</p>` : ''}
    <img class="md-senai" data-ref="senai" src="${asset('senai-logo-recorte.webp')}" alt="SENAI">`
  const r = {}
  el.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n })
  return { el, ...r, itens: [r.bandeiras, r.dlj, r.cforce, ...(r.equipe ? [r.equipe] : []), r.senai] }
}
