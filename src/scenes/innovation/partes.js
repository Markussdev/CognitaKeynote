// Composições da cena innovation. Dados: src/data/concorrentes.js
// (CONCORRENTES.md). Sem logos de terceiros (nomes em texto bastam, §5).
import { asset } from '../../assets.js'
import { ALTERNATIVAS, FONTES_RODAPE, POSICIONAMENTO } from '../../data/concorrentes.js'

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
