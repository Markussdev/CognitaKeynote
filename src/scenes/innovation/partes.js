// Composições da cena innovation. Dados: src/data/concorrentes.js
// (CONCORRENTES.md). Sem logos de terceiros (nomes em texto bastam, §5).
import { asset } from '../../assets.js'
import { ALTERNATIVAS, FONTES_RODAPE, POSICIONAMENTO } from '../../data/concorrentes.js'
import { RESUMO_ALTERNATIVAS, elementosDoRecorte } from './resumo.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const div = (cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; return n }
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }

// ── 1. Alternativas: ênfase + méritos documentados, lado a lado ─────────
export function criarAlternativas() {
  const root = div('in-alt')
  root.innerHTML = `
    <p class="kicker-cena in-k" data-ref="kicker">Soluções que já existem</p>
    <div class="in-cols" data-ref="cols">
      ${ALTERNATIVAS.map((a) => `
      <section class="in-col">
        <h2>${esc(a.nome)}</h2>
        <p class="in-enfase">${esc(a.enfase)}</p>
        <ul>${a.meritos.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      </section>`).join('')}
    </div>
    <p class="in-rodape" data-ref="rodape">${esc(FONTES_RODAPE)}</p>`
  const r = refs(root)
  return { root, ...r, colunas: [...r.cols.children] }
}

// ── 2. Posicionamento: alternativas recuam (continuam visíveis), Cognita
// com três eixos complementares e o foco de acesso. Centralizado.
export function criarPosicionamento() {
  const root = div('in-pos')
  root.innerHTML = `
    <div class="in-faixa" data-ref="faixa">
      ${ALTERNATIVAS.map((a) => `<span><b>${esc(a.nome)}</b>${esc(a.enfase)}</span>`).join('')}
    </div>
    <img class="in-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">
    <div class="in-eixos" data-ref="eixos">
      ${POSICIONAMENTO.eixos.map((e) => `<p class="in-eixo">${esc(e)}</p>`).join('')}
    </div>
    <span class="tag-ouro in-acesso" data-ref="acesso">${esc(POSICIONAMENTO.acesso)}</span>
    <p class="in-ressalva" data-ref="ressalva">${esc(POSICIONAMENTO.ressalva)}</p>`
  const r = refs(root)
  return { root, ...r, eixos: [...r.eixos.children], faixaItens: [...r.faixa.children] }
}

// ── V2 · página 6: síntese da pesquisa competitiva ───────────────────
// Em cima, as três alternativas com o mesmo peso visual: ícone, ênfase e UM
// mérito documentado (CONCORRENTES.md §5; os demais méritos seguem nos
// dados e no modo defesa). Embaixo, a marca do Cognita e os quatro
// elementos do recorte. A ligação é uma rima visual: os mesmos desenhos
// (ábaco, criança, adulto com criança) voltam em dourado no recorte.
// Sem tabela de SIM/NÃO e sem linhas de integração entre produtos.
// (criarPosicionamento, acima, segue igual para o modo defesa.)

// Ícones de traço (viewBox 64), na linguagem dos ícones da Problemática.
const ICONES_CC = {
  matematica: `
    <rect class="s" x="6" y="10" width="52" height="44" rx="7"/>
    <path class="s" d="M6 23h52M6 32h52M6 41h52"/>
    <circle class="f" cx="16" cy="23" r="4"/><circle class="f" cx="25" cy="23" r="4"/><circle class="a" cx="46" cy="23" r="4"/>
    <circle class="f" cx="16" cy="32" r="4"/><circle class="f" cx="25" cy="32" r="4"/><circle class="f" cx="34" cy="32" r="4"/>
    <circle class="f" cx="16" cy="41" r="4"/><circle class="a" cx="40" cy="41" r="4"/><circle class="a" cx="49" cy="41" r="4"/>`,
  inclusiva: `
    <circle class="s" cx="32" cy="25" r="7"/><path class="s" d="M21 48c0-8 5-12 11-12s11 4 11 12"/>
    <circle class="f" cx="32" cy="4" r="3"/><circle class="f" cx="53" cy="20" r="3"/><circle class="a" cx="47" cy="52" r="3.4"/>
    <circle class="f" cx="17" cy="52" r="3"/><circle class="f" cx="11" cy="20" r="3"/>`,
  mediacao: `
    <circle class="s" cx="22" cy="17" r="8"/><path class="s" d="M8 55c0-13 6-20 14-20s14 7 14 20"/>
    <circle class="s" cx="46" cy="29" r="6"/><path class="s" d="M36 55c0-9 4.5-14 10-14s10 5 10 14"/>
    <path class="s-a" d="M31 43c3-3 6-3 8 0"/>`,
  crianca: `
    <circle class="s" cx="32" cy="20" r="9"/><path class="s" d="M17 55c0-11 6.5-18 15-18s15 7 15 18"/>
    <path class="s-a" d="M48 10l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z"/>`,
  escola: `
    <path class="s" d="M7 28L32 11l25 17"/><path class="s" d="M13 26v28h38V26"/>
    <path class="s" d="M27 54V41h10v13"/><circle class="a" cx="32" cy="27" r="4"/>`,
}
const icone = (k, cls = '') => `<span class="cc-ico ${cls}"><svg viewBox="0 0 64 64" aria-hidden="true">${ICONES_CC[k]}</svg></span>`

export function criarConcorrentes() {
  const recorte = elementosDoRecorte()
  const root = div('cc')
  root.innerHTML = `
    <p class="cc-h" data-ref="hAlt">Soluções que já existem</p>
    <div class="cc-alts" data-ref="alts">
      ${ALTERNATIVAS.map((a) => {
        const r = RESUMO_ALTERNATIVAS[a.nome]
        return `
      <section class="cc-alt">
        ${icone(r.icone)}
        <div class="cc-alt-t">
          <h2>${esc(a.nome)}</h2>
          <p class="cc-enfase">${esc(r.enfase || a.enfase)}</p>
          <p class="cc-merito">${esc(a.meritos[r.merito])}</p>
        </div>
      </section>`
      }).join('')}
    </div>
    <div class="cc-fio" data-ref="fio"></div>
    <p class="cc-h cc-h--nosso" data-ref="hNosso">Nosso recorte</p>
    <img class="cc-logo" data-ref="logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="Cognita Hub">
    <div class="cc-recorte" data-ref="recorte">
      ${recorte.map((x, i) => `${i ? '<span class="cc-mais" aria-hidden="true">+</span>' : ''}
      <div class="cc-item">${icone(x.icone, 'cc-ico--ouro')}<p>${esc(x.texto)}</p></div>`).join('')}
    </div>
    <p class="cc-fonte" data-ref="fonte">${esc(FONTES_RODAPE)}</p>`
  const r = refs(root)
  return {
    root,
    ...r,
    colunas: [...r.alts.children],
    itensRecorte: [...r.recorte.querySelectorAll('.cc-item')],
    mais: [...r.recorte.querySelectorAll('.cc-mais')],
  }
}
