// Geometria pura do bloco financeiro (px de palco 1920×1080), sem DOM e sem
// assets: importável pelos testes (tests/finance-cenas.test.mjs).
import { COMPOSICAO } from '../../data/finance.js'
import { CAIXA_FINAL_A } from '../../data/plano-a.js'

const SX = 96
const LARG = 1728

// ── Página 9 ───────────────────────────────────────────────────────────
// Barra proporcional à captação anual (sem distorcer segmentos pequenos):
// as legendas de estrutura, reserva e desenvolvimento ficam FORA, com guias
// em degrau que não se cruzam (testado em tests/finance-cenas.test.mjs).
export const BARRA = { y: 452, h: 88, gap: 6 }
export function segmentosDaBarra(itens = COMPOSICAO, x0 = SX, largura = LARG, gap = BARRA.gap) {
  const total = itens.reduce((s, i) => s + i.valor, 0)
  const util = largura - gap * (itens.length - 1)
  let x = x0
  return itens.map((i) => {
    const w = (i.valor / total) * util
    const seg = { ...i, x, w, fracao: i.valor / total }
    x += w + gap
    return seg
  })
}
// Legendas externas dos três segmentos pequenos: âncora (centro da legenda)
// e altura do degrau, da esquerda para a direita, com degraus crescentes.
export const LEGENDAS_EXTERNAS = [
  { id: 'estrutura', centro: 1110, degrau: 584 },
  { id: 'reserva', centro: 1410, degrau: 606 },
  { id: 'desenvolvimento', centro: 1694, degrau: 626 },
]
export const LEGENDA_TOPO = 648
export function guiaDaLegenda(seg, leg, yBarra = BARRA.y + BARRA.h) {
  const cx = seg.x + seg.w / 2
  return [[cx, yBarra + 4], [cx, leg.degrau], [leg.centro, leg.degrau], [leg.centro, LEGENDA_TOPO - 8]]
}

// ── Página 10 ──────────────────────────────────────────────────────────
export const RISCO_LINHA = { y0: 216, h: 62, barraX: 700, barraMax: 320 }

// ── Página 11 ──────────────────────────────────────────────────────────
// Reserva (caixa) acumulada M1–M12, proporcional ao M12. Piso visual de 4 px
// para o M1 (R$ 215 ≈ 0,7 px na escala) continuar visível.
export const GRAF = { x: 1080, w: 744, base: 920, alt: 150, barra: 40, piso: 4 }
export function alturaCaixa(v, max = CAIXA_FINAL_A) { return Math.max(GRAF.piso, (v / max) * GRAF.alt) }
