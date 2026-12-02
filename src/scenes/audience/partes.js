// Composição da cena audience (V2, página 4 do deck): três indicadores
// lado a lado, cada um com um gráfico de função diferente, e a identidade
// amazônica numa faixa discreta na base. Construtor SEM timeline: devolve o
// estado final, a partir de src/data/problema.js e src/data/para-mapa.js.
// Puro (sem o manifesto do Vite): a URL do mascote vem de quem chama.
//   2,6%   → matriz proporcional (26 de 1.000 pontos acesos);
//   91 mil → destaque tipográfico + contorno do Pará (IBGE), Belém marcada;
//   +231%  → colunas na mesma escala (1.611 → 5.345).
import { BR_5A9, PA_TOTAL, PA_MATRICULAS, fmt, pct } from '../../data/problema.js'
import { PARA } from '../../data/para-mapa.js'
import { mulberry32 } from '../../demo/rng.js'
import { poligono } from '../intro/rio.js'
import { esc, refsDe, el } from '../shared/cena-unica.js'

// Matriz de 1.000 pontos: 2,6% → 26 em destaque, em posições sorteadas com
// semente fixa (a mesma tela sempre; espalhados como numa população).
export const MATRIZ = { cols: 40, rows: 25, dot: 7, gap: 4 }
export function pontosDestacados(total = MATRIZ.cols * MATRIZ.rows, percentual = BR_5A9.percentual, semente = 509) {
  const n = Math.round((total * percentual) / 100)
  const rnd = mulberry32(semente)
  const escolhidos = new Set()
  while (escolhidos.size < n) escolhidos.add(Math.floor(rnd() * total))
  return escolhidos
}

// Colunas de matrículas na mesma escala (altura proporcional ao valor).
export const COLUNAS = { alturaMax: 214, largura: 150, gap: 84 }
export function alturaColuna(valor) {
  const max = Math.max(...PA_MATRICULAS.serie.map((s) => s.valor))
  return Math.round((valor / max) * COLUNAS.alturaMax)
}

// Mapa: altura fixa no palco; largura pela proporção do contorno.
export const MAPA = { h: 272 }

// Anotação de Belém: o ponto fica nas coordenadas reais; o rótulo vai para
// FORA do contorno, acima e à direita (lado do oceano), ligado por uma
// linha guia. GUIA = deslocamento (px) do ponto até a ponta da linha.
export const GUIA = { dx: 34, dy: -70, folga: 10, tique: 10 }
export function anotacaoBelem(k) {
  const bx = PARA.belem.x * k
  const by = PARA.belem.y * k
  const len = Math.hypot(GUIA.dx, GUIA.dy)
  const ux = GUIA.dx / len
  const uy = GUIA.dy / len
  const fim = { x: bx + GUIA.dx, y: by + GUIA.dy }
  return {
    ponto: { x: bx, y: by },
    guia: `M${(bx + ux * GUIA.folga).toFixed(1)},${(by + uy * GUIA.folga).toFixed(1)} L${fim.x.toFixed(1)},${fim.y.toFixed(1)} H${(fim.x + GUIA.tique).toFixed(1)}`,
    rotulo: { x: fim.x + GUIA.tique + 6, y: fim.y },
  }
}

// Rio da faixa de identidade (mesma técnica da abertura, mais discreto).
const RIO = [[60, 872], [380, 858], [700, 866], [1020, 850], [1340, 858], [1660, 842], [1880, 848]]

export function criarPublico({ mascote = '' } = {}) {
  const total = MATRIZ.cols * MATRIZ.rows
  const destaque = pontosDestacados(total)
  const pontos = Array.from({ length: total }, (_, i) => `<span${destaque.has(i) ? ' class="on"' : ''}></span>`).join('')
  const kMapa = MAPA.h / PARA.h
  const wMapa = Math.round(PARA.w * kMapa)
  const anot = anotacaoBelem(kMapa)
  const [antes, depois] = PA_MATRICULAS.serie
  const coluna = (s, i) => {
    const h = alturaColuna(s.valor)
    return `
      <div class="au-col" data-ref="col${i}" style="height:${h}px"><span class="au-col-v">${fmt(s.valor)}</span></div>
      <span class="au-col-a" data-ref="ano${i}">${s.ano}</span>`
  }
  const root = el('au-comp')
  root.innerHTML = `
    <div class="au-regua" data-ref="regua1" style="left:658px"></div>
    <div class="au-regua" data-ref="regua2" style="left:1262px"></div>

    <section class="au-ind au-ind--a" data-ref="indA">
      <p class="au-k" data-ref="kA">Brasil · 5 a 9 anos</p>
      <p class="au-num" data-ref="numA">${pct(BR_5A9.percentual)}</p>
      <p class="au-desc" data-ref="descA">das crianças têm diagnóstico declarado de TEA</p>
      <div class="au-matriz" data-ref="matriz" style="grid-template-columns:repeat(${MATRIZ.cols}, ${MATRIZ.dot}px);gap:${MATRIZ.gap}px">${pontos}</div>
      <p class="au-cap" data-ref="capA"><b>${destaque.size}</b> em cada ${fmt(total)}</p>
      <p class="au-fonte" data-ref="fonteA">${esc(BR_5A9.fonte)}</p>
    </section>

    <section class="au-ind au-ind--b" data-ref="indB">
      <p class="au-k" data-ref="kB">Pará · todas as idades</p>
      <p class="au-num" data-ref="numB"><span data-ref="numBv">91</span> mil</p>
      <p class="au-desc" data-ref="descB">pessoas com diagnóstico de TEA</p>
      <div class="au-mapa-wrap" style="width:${wMapa}px;height:${MAPA.h}px">
        <svg class="au-mapa" data-ref="mapa" viewBox="0 0 ${PARA.w} ${PARA.h}" aria-label="Contorno do Pará">
          <path data-ref="mapaPath" d="${PARA.d}"/>
        </svg>
        <svg class="au-anot" viewBox="0 0 ${wMapa} ${MAPA.h}" style="width:${wMapa}px;height:${MAPA.h}px" aria-hidden="true">
          <path class="au-guia" data-ref="belemGuia" d="${anot.guia}"/>
          <g data-ref="belem"><circle class="au-halo" cx="${anot.ponto.x.toFixed(1)}" cy="${anot.ponto.y.toFixed(1)}" r="13"/><circle class="au-ponto" cx="${anot.ponto.x.toFixed(1)}" cy="${anot.ponto.y.toFixed(1)}" r="6"/></g>
        </svg>
        <p class="au-belem" data-ref="belemLbl" style="left:${Math.round(anot.rotulo.x)}px;top:${Math.round(anot.rotulo.y) - 16}px">Belém</p>
      </div>
      <p class="au-fonte" data-ref="fonteB">${esc(PA_TOTAL.fonte)}</p>
    </section>

    <section class="au-ind au-ind--c" data-ref="indC">
      <p class="au-k" data-ref="kC">${esc(PA_MATRICULAS.rede)}</p>
      <p class="au-num" data-ref="numC">+<span data-ref="numCv">${PA_MATRICULAS.crescimentoDivulgado}</span>%</p>
      <p class="au-desc" data-ref="descC">matrículas de estudantes com TEA, de ${antes.ano} a ${depois.ano}</p>
      <div class="au-cols" data-ref="cols" style="gap:${COLUNAS.gap}px;--au-col-w:${COLUNAS.largura}px">
        <div class="au-coluna">${coluna(antes, 0)}</div>
        <div class="au-coluna">${coluna(depois, 1)}</div>
      </div>
      <p class="au-fonte" data-ref="fonteC">${esc(PA_MATRICULAS.fonte)}</p>
    </section>

    <svg class="au-rio" data-ref="rio" viewBox="0 0 1920 1080" aria-hidden="true"><path d="${poligono(RIO, { perto: 10, longe: 2 })}"/></svg>
    <div class="au-id" data-ref="id">
      <img class="au-mascote" data-ref="mascote" src="${mascote}" alt="">
      <p class="au-id-t" data-ref="idTxt"><b>Mascote gato-maracajá</b> e letras inspiradas nos rios amazônicos</p>
      <span class="tag-ouro au-publica" data-ref="publica">Foco na escola pública</span>
    </div>`
  const r = refsDe(root)
  return { root, ...r, pontosOn: [...r.matriz.querySelectorAll('.on')] }
}
