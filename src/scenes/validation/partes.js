// Composição da cena validation (V2, página 3 do deck): três cartões de
// evidência — escuta acadêmica (Ruaké/UFPA), escuta prática (Espaço
// Natividade) e demonstração pública (Mundo SENAI) — com a FOTO como
// evidência principal e a logo como selo; abaixo, o que aprendemos → o que
// mudou, e a régua que separa orientação, demonstração e teste com crianças
// (este, a realizar).
// Construtor SEM timeline. Fotos: só as autorizadas em src/config/equipe.js
// (ou ?fotos=on, prévia de ensaio); sem foto, o cartão mostra a logo da
// instituição no lugar, identificada como interlocutora, sem sugerir parceria.
import { asset, hasAsset } from '../../assets.js'
import { fotoNoTelao } from '../../config/equipe.js'
import { PESQUISA } from '../../data/validacao.js'
import { esc, refsDe, el } from '../shared/cena-unica.js'

// Três cartões na área segura (96–1824): 3 × 552 + 2 × 36.
export const CARTAO = { top: 172, w: 552, gap: 36, fotoH: 274 }
export const xDoCartao = (i) => 96 + i * (CARTAO.w + CARTAO.gap)

export function usaFoto(f) {
  return !!f && hasAsset(f.arquivo) && fotoNoTelao(f.arquivo)
}

// Recorte do cartão (px da imagem) → tamanho e posição da <img> dentro da
// moldura de w×h px (object-fit não basta: o recorte do Meet é deslocado).
export function enquadrar(c, w, h) {
  const s = Math.max(w / c.w, h / c.h)
  return { width: c.largura * s, height: c.altura * s, left: -c.x * s, top: -c.y * s }
}

const SETA = '<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M4 20 H108 M94 8 L110 20 L94 32"/></svg>'

function cartao(f, i) {
  const comFoto = usaFoto(f.foto)
  const larguraFoto = CARTAO.w - 4 // borda de 2 px
  const selo = hasAsset(f.logo) ? `<span class="rs-selo"><img src="${asset(f.logo)}" alt=""></span>` : ''
  let topo
  if (comFoto) {
    const e = enquadrar(f.foto.cartao, larguraFoto, CARTAO.fotoH)
    topo = `<div class="rs-foto" style="height:${CARTAO.fotoH}px"><img src="${asset(f.foto.arquivo)}" alt="${esc(`${f.foto.descricao} — ${f.quem}`)}" style="width:${e.width}px;height:${e.height}px;left:${e.left}px;top:${e.top}px">${selo}</div>`
  } else {
    topo = `<div class="rs-sem-foto" style="height:${CARTAO.fotoH}px">${selo}</div>`
  }
  return `
    <div class="rs-cartao" data-ref="cartao${i}" data-frente="${f.id}" style="left:${xDoCartao(i)}px;top:${CARTAO.top}px;width:${CARTAO.w}px">
      ${topo}
      <div class="rs-cartao-t"><b>${esc(f.quem)}</b><span>${esc(f.papel)}</span><em>${esc(f.detalhe)}</em></div>
    </div>`
}

export function criarPesquisa() {
  const root = el('rs-comp')
  root.innerHTML = `
    <p class="rs-h" data-ref="hFrentes" style="top:126px">Quem ouvimos e onde mostramos</p>
    ${PESQUISA.frentes.map(cartao).join('')}

    <p class="rs-h" data-ref="hAprendemos" style="top:652px">O que aprendemos</p>
    <p class="rs-h rs-h--mudou" data-ref="hMudou" style="top:652px">O que mudou no Cognita</p>
    <div class="rs-pares" data-ref="pares">
      ${PESQUISA.pares.map((p) => `
      <div class="rs-par">
        <p class="rs-aprendi">${esc(p.aprendemos)}</p>
        <span class="rs-seta">${SETA}</span>
        <p class="rs-mudou">${esc(p.mudou)}</p>
      </div>`).join('')}
    </div>

    <div class="rs-evid" data-ref="evid">
      ${PESQUISA.evidencias.map((e) => `<span class="rs-ev rs-ev--${e.status === 'feito' ? 'feito' : 'proximo'}">${esc(e.rotulo)}${e.status === 'feito' ? '' : `<i>${esc(e.status === 'a realizar' ? 'próximo passo' : e.status)}</i>`}</span>`).join('')}
    </div>`
  const r = refsDe(root)
  return {
    root,
    ...r,
    cartoes: PESQUISA.frentes.map((_, i) => r[`cartao${i}`]),
    fotos: PESQUISA.frentes.filter((f) => usaFoto(f.foto)).length,
    pares: [...r.pares.children],
    evItens: [...r.evid.children],
  }
}
