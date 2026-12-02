// Geometria pura do bloco financeiro (px de palco 1920×1080), sem DOM e sem
// assets: importável pelos testes (tests/finance-cenas.test.mjs).
import { CAIXA_FINAL_A } from '../../data/plano-a.js'

const SX = 96
const LARG = 1728

// ── Página 9 ───────────────────────────────────────────────────────────
// Linha do tempo: uma faixa igual por mês do planejamento (julho = férias,
// sem atividade de gestão, fica de fora). O marco do mês fica no centro da
// faixa; as atas de monitoramento caem na posição do dia dentro do mês.
export const LINHA = { x: SX, w: LARG, y: 290, marco: 28, marcoAtual: 44, ata: 15 }
export const faixaDoMes = (n) => LINHA.w / n
export const xDoMarco = (i, n) => LINHA.x + faixaDoMes(n) * (i + 0.5)
const diasNoMes = (iso) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7), 0)).getUTCDate()
export function xDaData(iso, meses) {
  const i = meses.indexOf(iso.slice(5, 7))
  if (i < 0) throw new Error(`mês fora da linha do tempo: ${iso}`)
  return LINHA.x + faixaDoMes(meses.length) * (i + (+iso.slice(8, 10) - 0.5) / diasNoMes(iso))
}
// Colunas da faixa de instrumentos (5) e da faixa de premissas (4).
export const COLUNAS_INST = { n: 5, w: LARG / 5 }
export const COLUNAS = { n: 4, w: LARG / 4 }
export const xDaColuna = (i, c = COLUNAS) => SX + c.w * i

// ── Página 10 ──────────────────────────────────────────────────────────
export const RISCO_LINHA = { y0: 216, h: 62, barraX: 700, barraMax: 320 }

// ── Página 11 ──────────────────────────────────────────────────────────
// Reserva (caixa) acumulada M1–M12, proporcional ao M12. Piso visual de 4 px
// para o M1 (R$ 215 ≈ 0,7 px na escala) continuar visível.
export const GRAF = { x: 1080, w: 744, base: 920, alt: 150, barra: 40, piso: 4 }
export function alturaCaixa(v, max = CAIXA_FINAL_A) { return Math.max(GRAF.piso, (v / max) * GRAF.alt) }

// ── Página 12 ──────────────────────────────────────────────────────────
// Fluxo simplificado: Cognita Plus → Caixa Cognita (mesma posição do Plano
// A: x 820, y 290, 330×376, meio em 478) → manutenção + reserva. A nota das
// bolsas ocupa o lugar do bloco UFPA/UEPA do Plano A.
export const PLANO_B_GEO = {
  plus: { x: SX, y: 196, w: 570, h: 470 },
  caixa: { x: 820, y: 290, w: 330, h: 376 },
  dest: { x: 1250, w: 574, h: 150, tops: [312, 494] },
  bolsas: { x: 1250, y: 134, w: 574, h: 118 },
  pessoas: { x: 290, y: 764, d: 52, gap: 10 },
  barra: { x: 1010, y: 822, w: 814, h: 56, gap: 6 },
}
// Cenário ilustrativo: receita = manutenção + excedente, na mesma escala.
export function segmentosCenarioB(manutencao, excedente, b = PLANO_B_GEO.barra) {
  const util = b.w - b.gap
  const w1 = (util * manutencao) / (manutencao + excedente)
  return [
    { id: 'manutencao', x: b.x, w: w1, valor: manutencao },
    { id: 'excedente', x: b.x + w1 + b.gap, w: util - w1, valor: excedente },
  ]
}
