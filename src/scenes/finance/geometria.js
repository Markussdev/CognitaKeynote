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
// Capacidade simultânea em 3 fileiras de 10: o equilíbrio (20) ocupa as
// duas primeiras inteiras, e a chave liga essas fileiras ao número.
export const MATRIZ_B = { x: SX, y: 764, colunas: 10, ponto: 46, gap: 14 }
export function chaveDaMatriz(destacados, m = MATRIZ_B) {
  const fileiras = Math.ceil(destacados / m.colunas)
  const passo = m.ponto + m.gap
  const x = m.x + m.colunas * passo - m.gap + 18
  const y0 = m.y
  const y1 = m.y + fileiras * passo - m.gap
  return { x, y0, y1, meio: (y0 + y1) / 2, fileiras }
}
