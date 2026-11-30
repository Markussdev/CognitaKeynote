// Rio da abertura — mesma técnica do "rio-trilha" do Cognita Hub
// (scripts/brand/gerar-rio-trilha.cjs e js/pages/tutor/hero-trilha.js):
// polígono de largura variável (largo perto, fino longe) em volta de uma
// linha central suave (Catmull-Rom). Aqui o traçado é horizontal, na
// largura do palco, sem marcos nem planeta: só a forma, discreta.
// A referência amazônica fica na forma, não em texto nem em textura.

// Linha central (px de palco): nasce fora do quadro, embaixo à esquerda,
// corre em duas curvas suaves e some fina à direita.
// Meandros reais (curvas alternadas), não uma faixa reta: a leitura tem de
// ser "rio", não "swoosh". Sobe para a direita (perspectiva: longe = alto).
export const PONTOS = [
  [-120, 990], [120, 958], [330, 900], [520, 872], [700, 886],
  [880, 874], [1060, 838], [1250, 812], [1430, 830], [1610, 810],
  [1790, 772], [1960, 752], [2080, 748],
]
export const LARGURA = { perto: 30, longe: 2 }
export const MARGEM = { perto: 12, longe: 2 }

const bez = (p0, p1, p2, p3, t) => {
  const m = 1 - t
  return [
    m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
    m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
  ]
}

function catmullRom(pts, porTrecho) {
  const P = [pts[0], ...pts, pts[pts.length - 1]]
  const out = []
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    for (let k = 0; k < porTrecho; k++) out.push(bez(p1, c1, c2, p2, k / porTrecho))
  }
  out.push(pts[pts.length - 1])
  return out
}

// Polígono em volta da linha central com largura variando de `perto` a `longe`.
export function poligono(pontos = PONTOS, { perto, longe } = LARGURA, extra = 0) {
  const c = catmullRom(pontos, 16)
  const esq = []
  const dir = []
  for (let i = 0; i < c.length; i++) {
    const a = c[Math.max(0, i - 1)]
    const b = c[Math.min(c.length - 1, i + 1)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const t = i / (c.length - 1)
    const w = (perto + (longe - perto) * t) / 2 + extra
    esq.push([c[i][0] + nx * w, c[i][1] + ny * w])
    dir.push([c[i][0] - nx * w, c[i][1] - ny * w])
  }
  const pts = [...esq, ...dir.reverse()]
  return `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')} Z`
}

export function rioSVG(pontos = PONTOS) {
  const leito = poligono(pontos, LARGURA)
  const margem = poligono(pontos, LARGURA, (MARGEM.perto + MARGEM.longe) / 2)
  return `
  <svg class="ab-rio" viewBox="0 0 1920 1080" aria-hidden="true">
    <defs>
      <linearGradient id="ab-rio-ouro" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#FFB62C" stop-opacity=".7"/>
        <stop offset=".5" stop-color="#ffd27a" stop-opacity=".4"/>
        <stop offset="1" stop-color="#ffd27a" stop-opacity=".06"/>
      </linearGradient>
    </defs>
    <path class="ab-rio-margem" d="${margem}"/>
    <path class="ab-rio-leito" d="${leito}" fill="url(#ab-rio-ouro)"/>
  </svg>`
}
