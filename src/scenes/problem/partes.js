// Composição da Problemática (V2, página 2 do deck original). Construtor
// SEM timeline: devolve o DOM no estado final, a partir dos dados de
// src/data/problema.js — reutilizável no modo defesa.
//
// Uma composição dividida, sem os dois cards do Canva:
//   esquerda  — lacuna: um indicador (PISA 2022) + uma barra de 100;
//   direita   — cinco barreiras que PODEM surgir, com ícones vetoriais;
//   base      — a mensagem que liga o problema à solução.
import { PISA_2022, BARREIRAS, PROBLEMATICA } from '../../data/problema.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }

// Barra "de cada 100 estudantes": largura do trilho e divisões de 10 em 10.
export const BARRA = { largura: 720, divisoes: 10 }
export const larguraPreenchida = (percentual = PISA_2022.percentual) => (BARRA.largura * percentual) / 100

// Ícones de traço (viewBox 64×64). Lavanda = estrutura; ouro = o ponto da
// barreira. Desenhados para ler a ~6 m, sem detalhe fino.
const ICONES = {
  // Do concreto ao símbolo: três objetos → o numeral 3.
  abstracao: `
    <circle class="f" cx="11" cy="18" r="5"/><circle class="f" cx="11" cy="32" r="5"/><circle class="f" cx="11" cy="46" r="5"/>
    <path class="s" d="M23 32h14M31 25.5l6.5 6.5-6.5 6.5"/>
    <text class="t" x="52" y="43">3</text>`,
  // Enunciado: texto longo + dúvida.
  enunciados: `
    <rect class="s" x="5" y="7" width="40" height="46" rx="7"/>
    <path class="s" d="M14 19h22M14 28h22M14 37h13"/>
    <circle class="a" cx="48" cy="46" r="12.5"/><text class="t t-escuro" x="48" y="54">?</text>`,
  // Muitas etapas ao mesmo tempo.
  funcoes: `
    <rect class="s" x="5" y="8" width="12" height="12" rx="3"/><path class="s" d="M25 14h33"/>
    <rect class="s" x="5" y="26" width="12" height="12" rx="3"/><path class="s" d="M25 32h33"/>
    <rect class="s" x="5" y="44" width="12" height="12" rx="3"/><path class="s" d="M25 50h33"/>
    <path class="s-a" d="M7.5 14.5l2.8 2.8 4.6-5.6"/>`,
  // O mesmo "3" em outro arranjo: transferir para um novo contexto.
  generalizacao: `
    <rect class="s" x="3" y="15" width="22" height="34" rx="5"/>
    <circle class="f" cx="14" cy="23" r="3.4"/><circle class="f" cx="14" cy="32" r="3.4"/><circle class="f" cx="14" cy="41" r="3.4"/>
    <path class="s-a" d="M29 32h6M32 28.5l3.5 3.5-3.5 3.5"/>
    <rect class="s" x="39" y="15" width="22" height="34" rx="5"/>
    <circle class="f" cx="50" cy="24" r="3.4"/><circle class="f" cx="44.5" cy="39" r="3.4"/><circle class="f" cx="55.5" cy="39" r="3.4"/>`,
  // Som/luz em excesso.
  sensorial: `
    <path class="s" d="M6 25h9l12-10v34L15 39H6z"/>
    <path class="s-a" d="M35 25c3.2 4.2 3.2 9.8 0 14M42.5 19c6.4 7.6 6.4 18.4 0 26M50 13c9.5 11 9.5 27 0 38"/>`,
}

export const ICONES_IDS = Object.keys(ICONES)

export function criarProblematica() {
  const root = document.createElement('div')
  root.className = 'pq-comp'
  const { mensagem: m } = PROBLEMATICA
  const divisoes = Array.from({ length: BARRA.divisoes - 1 }, (_, i) => `<i style="left:${((i + 1) * 100) / BARRA.divisoes}%"></i>`).join('')
  root.innerHTML = `
    <section class="pq-lacuna" data-ref="lacuna">
      <h2 class="pq-h" data-ref="hLacuna">${esc(PROBLEMATICA.lacuna)}</h2>
      <p class="pq-num" data-ref="numBloco"><span data-ref="num">${PISA_2022.percentual}</span><span class="pq-pct">%</span></p>
      <p class="pq-desc" data-ref="desc">${esc(PISA_2022.recorte)}</p>
      <div class="pq-barra" data-ref="barra" style="width:${BARRA.largura}px" role="img" aria-label="${PISA_2022.percentual} em cada 100 estudantes">
        <div class="pq-barra-fill" data-ref="fill" style="width:${larguraPreenchida()}px"></div>
        <div class="pq-barra-div">${divisoes}</div>
      </div>
      <p class="pq-barra-lbl" data-ref="barraLbl"><b>${PISA_2022.percentual}</b> em cada 100 estudantes</p>
      <p class="pq-fonte" data-ref="fonte">${esc(PISA_2022.fonte)} · ${esc(PISA_2022.nivel)}</p>
    </section>
    <div class="pq-div" data-ref="divisor"></div>
    <section class="pq-barreiras" data-ref="barreiras">
      <h2 class="pq-h" data-ref="hBarreiras">${esc(PROBLEMATICA.barreiras)}</h2>
      <p class="pq-sub" data-ref="sub">${esc(PROBLEMATICA.barreirasSub)}</p>
      <ul class="pq-lista" data-ref="lista">
        ${BARREIRAS.map((b) => `
        <li class="pq-item" data-barreira="${b.id}">
          <span class="pq-ico"><svg viewBox="0 0 64 64" aria-hidden="true">${ICONES[b.id]}</svg></span>
          <span class="pq-txt"><b>${esc(b.titulo)}</b><span>${esc(b.desc)}</span></span>
        </li>`).join('')}
      </ul>
      <p class="pq-ressalva" data-ref="ressalva">${PROBLEMATICA.ressalva.map((r) => `<span>${esc(r)}</span>`).join('')}</p>
    </section>
    <div class="pq-rule" data-ref="rule"></div>
    <p class="pq-msg" data-ref="msg">${esc(m.antes)}<em>${esc(m.destaque)}</em>${esc(m.depois)}</p>`
  const r = refs(root)
  return { root, ...r, itens: [...r.lista.children] }
}
