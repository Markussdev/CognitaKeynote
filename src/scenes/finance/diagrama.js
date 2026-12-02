// Diagrama do caixa do Plano A (página 11). Três colunas: quem paga
// (esquerda) → Caixa Cognita (centro, protagonista dourado) → destinos
// (direita), mais a parceria universitária (tracejada: proposta de estágio
// remunerado com repasse, não formalizada). Nenhum valor agregado aparece
// nos destinos, só valores unitários.
//
// O Caixa Cognita (caixaHTML) é COMPARTILHADO com o Plano B (página 12), que
// monta o próprio fluxo simplificado: na passagem A → B (transição
// sobreposta) o caixa é a peça que fica parada.
import { asset } from '../../assets.js'
import { UNIVERSIDADES } from '../../data/plano-a.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export const ICON = {
  crianca: '<circle cx="12" cy="5.5" r="3"/><path d="M12 8.5v6.5M7.5 11.5h9M9 21l3-6 3 6"/>',
  turma: '<circle cx="12" cy="5" r="2.6"/><circle cx="5.5" cy="9" r="2.3"/><circle cx="18.5" cy="9" r="2.3"/><path d="M7.5 20a4.5 4.5 0 0 1 9 0"/><path d="M1.5 18.5a4 4 0 0 1 6.5-3"/><path d="M22.5 18.5a4 4 0 0 0-6.5-3"/>',
  estrutura: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  tutor: '<circle cx="9" cy="7" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16.5 11l2 2 4-4"/>',
  reserva: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 11h18"/><path d="M10 15h4"/><path d="M8 6V4h8v2"/>',
  universidade: '<path d="M2 9.5 12 4l10 5.5-10 5.5z"/><path d="M6.5 12v5c3.3 2.3 7.7 2.3 11 0v-5"/><path d="M22 9.5v6"/>',
  familia: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20a6 6 0 0 1 12 0"/><path d="M13.5 20a4 4 0 0 1 8 0"/>',
  plataforma: '<rect x="4" y="2.5" width="16" height="19" rx="3"/><path d="M10 18.5h4"/>',
  patrocinio: '<path d="M12 21s-7-4.4-9.3-9A5 5 0 0 1 12 6.1 5 5 0 0 1 21.3 12C19 16.6 12 21 12 21z"/>',
  arvore: '<path d="M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z"/><path d="M12 19v3"/>',
  floresta: '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  // Página 9: instrumentos de gestão e premissas.
  documento: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
  calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15h3"/>',
  ata: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 13l2 2 4-4"/>',
  fluxo: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pessoa: '<circle cx="12" cy="7.5" r="3.8"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
  risco: '<path d="M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.5M12 17.5v.01"/>',
}
export const ico = (k) => `<span class="pf-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg></span>`

// Geometria (px de palco).
export const DIAG = {
  // Com só duas entradas, elas ficam centradas na coluna (topsDupla).
  esq: { x: 96, w: 570, h: 112, tops: [290, 422, 554], topsDupla: [356, 488] },
  caixa: { x: 820, y: 290, w: 330, h: 376 },
  dir: { x: 1290, w: 534, h: 112, tops: [290, 422, 554] },
  uni: { x: 1290, y: 134, w: 534, h: 118 },
  cabecalhoY: 244,
}
const meioY = (top) => top + DIAG.esq.h / 2
const caixaMeio = DIAG.caixa.y + DIAG.caixa.h / 2
const portas = [-84, 0, 84].map((d) => caixaMeio + d) // entradas/saídas no caixa
const portasDupla = [-50, 50].map((d) => caixaMeio + d)
export const curva = (a, b) => { const mx = (a.x + b.x) / 2; return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}` }

function no({ ref, x, y, w, h, cls = '', icone, titulo, valor = '', detalhe = '' }) {
  const linha2 = [valor && `<em>${esc(valor)}</em>`, detalhe && esc(detalhe)].filter(Boolean).join(' · ')
  return `<div class="pf-no ${cls}" data-ref="${ref}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${ico(icone)}<div><b>${esc(titulo)}</b>${linha2 ? `<span>${linha2}</span>` : ''}</div></div>`
}

// Caixa Cognita: MESMA marcação e posição nos dois planos — na passagem
// A → B (transição sobreposta) é a peça que fica parada.
export function caixaHTML() {
  const { caixa } = DIAG
  return `<div class="pf-caixa" data-ref="caixa" style="left:${caixa.x}px;top:${caixa.y}px;width:${caixa.w}px;height:${caixa.h}px">
      <img src="${asset('cognita-icone.webp')}" alt="">
      <b>Caixa Cognita</b>
      <span>todo recurso passa pelo Cognita</span>
    </div>`
}

/**
 * entradas: 2 ou 3 itens { id, icone, titulo, valor, detalhe, fantasma? }
 * cabecalho: rótulo da coluna da esquerda.
 * destinos: 3 itens { id, icone, titulo, linha, cor } (os dois planos usam DESTINOS_A).
 * Devolve { root, ...refs, entradas[], fluxosEntrada[], fluxosSaida[], destinos[], caixa, uni, uniLinha, cabecalho }.
 */
export function criarDiagramaCaixa({ entradas, cabecalho, destinos }) {
  const { esq, caixa, dir, uni } = DIAG
  const dupla = entradas.length === 2
  const topsEsq = dupla ? esq.topsDupla : esq.tops
  const portasEsq = dupla ? portasDupla : portas
  const fluxosEntrada = entradas.map((e, i) => ({
    id: e.id, fantasma: !!e.fantasma,
    d: curva({ x: esq.x + esq.w, y: meioY(topsEsq[i]) }, { x: caixa.x, y: portasEsq[i] }),
  }))
  const fluxosSaida = destinos.map((d, i) => ({
    id: d.id, cor: d.cor,
    d: curva({ x: caixa.x + caixa.w, y: portas[i] }, { x: dir.x, y: meioY(dir.tops[i]) }),
  }))
  const uniX = uni.x + 150
  const root = document.createElement('div')
  root.className = 'pf-diag'
  root.innerHTML = `
    <p class="pf-h" data-ref="cabecalho" style="left:${esq.x}px;top:${DIAG.cabecalhoY}px">${esc(cabecalho)}</p>
    <svg class="pf-fios" viewBox="0 0 1920 1080" aria-hidden="true">
      ${fluxosEntrada.map((f) => `<path data-ref="fe_${f.id}" class="pf-fio ouro${f.fantasma ? ' fantasma' : ''}" d="${f.d}"/>`).join('')}
      ${fluxosSaida.map((f) => `<path data-ref="fs_${f.id}" class="pf-fio ${f.cor}" d="${f.d}"/>`).join('')}
      <path data-ref="uniLinha" class="pf-fio uni" d="M${uniX},${uni.y + uni.h} L${uniX},${dir.tops[0]}"/>
    </svg>
    ${entradas.map((e, i) => no({
      ref: `en_${e.id}`, x: esq.x, y: topsEsq[i], w: esq.w, h: esq.h, cls: e.fantasma ? 'pf-no--fantasma' : 'pf-no--entrada',
      icone: e.icone, titulo: e.titulo, valor: e.valor, detalhe: e.detalhe,
    })).join('')}
    ${caixaHTML()}
    ${destinos.map((d, i) => no({
      ref: `de_${d.id}`, x: dir.x, y: dir.tops[i], w: dir.w, h: dir.h, cls: `pf-no--destino pf-no--${d.cor}`,
      icone: d.icone, titulo: d.titulo, detalhe: d.linha,
    })).join('')}
    <div class="pf-no pf-no--uni" data-ref="uni" style="left:${uni.x}px;top:${uni.y}px;width:${uni.w}px;height:${uni.h}px">${ico('universidade')}<div><b>${esc(UNIVERSIDADES.titulo)}</b><span class="lav">${esc(UNIVERSIDADES.papel)}</span><span>${esc(UNIVERSIDADES.status)}</span></div></div>`
  const r = {}
  root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n })
  return {
    root,
    ...r,
    entradas: entradas.map((e) => r[`en_${e.id}`]),
    fluxosEntrada: fluxosEntrada.map((f) => r[`fe_${f.id}`]),
    fluxosSaida: fluxosSaida.map((f) => r[`fs_${f.id}`]),
    destinos: destinos.map((d) => r[`de_${d.id}`]),
  }
}

// Traço que "desenha" um caminho SVG (comprimento calculado com o elemento
// já no DOM). O estado final limpa dasharray/offset (fios tracejados voltam
// ao CSS).
export function desenhar(tl, paths, pos, { duracao = 0.45, intervalo = 0.06 } = {}) {
  paths.forEach((p, i) => {
    const len = Math.ceil(p.getTotalLength())
    tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: duracao, ease: 'power2.inOut' }, pos + i * intervalo)
  })
}
export function limparTraco(paths) {
  paths.forEach((p) => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = '' })
}
