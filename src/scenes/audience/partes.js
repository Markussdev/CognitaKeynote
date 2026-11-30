// Composições da cena audience (V1 da Problemática). Dados: src/data/problema.js (só indicadores
// verificados, FONTES.md). Sem timeline — reutilizáveis no modo defesa.
import { BR_5A9, PA_TOTAL, PA_MATRICULAS, fmt, pct } from '../../data/problema.js'
import { mulberry32 } from '../../demo/rng.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const div = (cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; return n }
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }

// Matriz de 1.000 pontos: 2,6% → 26 em destaque, em posições sorteadas com
// semente fixa (a mesma tela sempre; espalhados como numa população, não
// enfileirados como numa barra de progresso).
export const MATRIZ = { cols: 40, rows: 25, dot: 14, gap: 8 }
export function pontosDestacados(total = MATRIZ.cols * MATRIZ.rows, percentual = BR_5A9.percentual, semente = 509) {
  const n = Math.round((total * percentual) / 100)
  const rnd = mulberry32(semente)
  const escolhidos = new Set()
  while (escolhidos.size < n) escolhidos.add(Math.floor(rnd() * total))
  return escolhidos
}

export function criarRecorte() {
  const total = MATRIZ.cols * MATRIZ.rows
  const destaque = pontosDestacados(total)
  const pontos = Array.from({ length: total }, (_, i) => `<span${destaque.has(i) ? ' class="on"' : ''}></span>`).join('')
  const root = div('pb-recorte')
  root.innerHTML = `
    <div class="pb-big" data-ref="big">
      <p class="pb-num">${pct(BR_5A9.percentual)}</p>
      <p class="pb-desc">${esc(BR_5A9.recorte)}</p>
      <p class="pb-fonte">${esc(BR_5A9.fonte)}</p>
    </div>
    <div class="pb-matriz" data-ref="matriz" style="grid-template-columns:repeat(${MATRIZ.cols}, ${MATRIZ.dot}px);gap:${MATRIZ.gap}px">${pontos}</div>
    <p class="pb-matriz-lbl" data-ref="matrizLbl"><b>${destaque.size}</b> em cada ${fmt(total)} crianças de 5 a 9 anos</p>
    <div class="pb-pa" data-ref="pa">
      <span class="pb-pa-k">Pará</span>
      <p class="pb-pa-num">${esc(PA_TOTAL.rotulo)}</p>
      <p class="pb-pa-desc">${esc(PA_TOTAL.recorte)}<span>${esc(PA_TOTAL.fonte)}</span></p>
    </div>`
  const r = refs(root)
  return { root, ...r, pontosOn: [...r.matriz.querySelectorAll('.on')], pontos: [...r.matriz.children] }
}

// Colunas na mesma escala (altura proporcional ao número de matrículas).
export const COLUNAS = { base: 870, alturaMax: 560, largura: 250, x: [150, 520] }
export function alturaColuna(valor) {
  const max = Math.max(...PA_MATRICULAS.serie.map((s) => s.valor))
  return Math.round((valor / max) * COLUNAS.alturaMax)
}

export function criarMatriculas() {
  const root = div('pb-matr')
  root.innerHTML = `
    <p class="kicker-cena pb-k" data-ref="kicker">${esc(PA_MATRICULAS.recorte)} · ${esc(PA_MATRICULAS.rede)}</p>
    ${PA_MATRICULAS.serie.map((s, i) => {
      const h = alturaColuna(s.valor)
      const x = COLUNAS.x[i]
      return `
      <div class="pb-col pb-col--${i ? 'depois' : 'antes'}" data-ref="col${i}" style="left:${x}px;top:${COLUNAS.base - h}px;width:${COLUNAS.largura}px;height:${h}px"></div>
      <p class="pb-col-v" data-ref="val${i}" style="left:${x}px;top:${COLUNAS.base - h - 92}px;width:${COLUNAS.largura}px">${fmt(s.valor)}</p>
      <p class="pb-col-a" data-ref="ano${i}" style="left:${x}px;top:${COLUNAS.base + 18}px;width:${COLUNAS.largura}px">${s.ano}</p>`
    }).join('')}
    <div class="pb-base" style="top:${COLUNAS.base}px"></div>
    <div class="pb-cresc" data-ref="cresc">
      <p class="pb-cresc-n">+${PA_MATRICULAS.crescimentoDivulgado}%</p>
      <p class="pb-cresc-d">de ${PA_MATRICULAS.serie[0].ano} a ${PA_MATRICULAS.serie[1].ano}</p>
    </div>
    <p class="pb-fonte pb-fonte--rodape" data-ref="fonte">${esc(PA_MATRICULAS.fonte)} · ${esc(PA_MATRICULAS.nota)}</p>`
  return { root, ...refs(root) }
}
