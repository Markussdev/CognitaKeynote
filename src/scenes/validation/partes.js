// Composição da cena validation (V2, página 3 do deck): documental, em
// três faixas — quem ouvimos → o que aprendemos → o que mudou — e uma
// régua de evidências que separa orientação de especialistas, demonstração
// pública e teste com crianças (este, a realizar).
// Construtor SEM timeline. Fotos: só as autorizadas em src/config/equipe.js
// (ou ?fotos=on, prévia de ensaio); sem foto, a faixa "Quem ouvimos" usa as
// instituições, identificadas como interlocutores, sem sugerir parceria.
import { asset, hasAsset } from '../../assets.js'
import { fotoNoTelao } from '../../config/equipe.js'
import { RUAKE, PESQUISA } from '../../data/validacao.js'
import { esc, refsDe, el } from '../shared/cena-unica.js'

// Com foto: a primeira faixa vai de 206 a 434 px (a régua fica em 452).
export const FOTO_RUAKE = { w: 540, h: 222 }

export function usaFoto(f) {
  return !!f && hasAsset(f.arquivo) && fotoNoTelao(f.arquivo)
}

const SETA = '<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M4 20 H108 M94 8 L110 20 L94 32"/></svg>'

export function criarPesquisa() {
  const comFoto = usaFoto(RUAKE.foto)
  const root = el(`rs-comp${comFoto ? ' rs-comp--foto' : ''}`)
  root.innerHTML = `
    <p class="rs-h" data-ref="hOuvimos" style="top:160px">Quem ouvimos</p>
    ${comFoto ? `<div class="rs-foto" data-ref="foto" style="width:${FOTO_RUAKE.w}px;height:${FOTO_RUAKE.h}px"><img src="${asset(RUAKE.foto.arquivo)}" alt="${esc(`${RUAKE.foto.descricao} — ${RUAKE.instituicao}`)}"></div>` : ''}
    <div class="rs-quem" data-ref="quem">
      ${PESQUISA.ouvimos.map((o) => `
      <div class="rs-pessoa">
        ${hasAsset(o.logo) ? `<span class="rs-logo"><img src="${asset(o.logo)}" alt=""></span>` : ''}
        <div class="rs-pessoa-t"><b>${esc(o.quem)}</b><span>${esc(o.papel)}</span><em>${esc(o.detalhe)}</em></div>
      </div>`).join('')}
    </div>

    <div class="rs-regua" data-ref="regua1" style="top:452px"></div>
    <p class="rs-h" data-ref="hAprendemos" style="top:500px">O que aprendemos</p>
    <p class="rs-h rs-h--mudou" data-ref="hMudou" style="top:500px">O que mudou no Cognita</p>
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
    comFoto,
    pessoas: [...r.quem.children],
    pares: [...r.pares.children],
    evItens: [...r.evid.children],
  }
}
