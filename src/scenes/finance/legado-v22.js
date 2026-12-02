// HISTÓRICO v2.2 — gráfico do saldo acumulado do cenário B2B/B2C sem tutoria
// própria (antiga cena cashflow.year1). Saiu do pitch na v2.3; fica só no
// modo defesa (painel Financeiro, "Cenários anteriores"), com a faixa
// "Histórico v2.2 · não é o modelo vigente". Dados: src/data/finance-legado.js.
import { FIN, MESES, MARCOS, ROTULO_LEGADO } from '../../data/finance-legado.js'
import { reais, porcento, milhares, compacto } from '../../data/finance.js'

const A = FIN.assumptions
const div = (cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; return n }
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }

// Barras = months[].accumulatedBalance; linha abaixo = monthlyResult.
export const PLOT = { left: 262, right: 1824, top: 236, bottom: 760, min: -2500, max: 25000 }
export function yDe(v) {
  return PLOT.top + ((PLOT.max - v) / (PLOT.max - PLOT.min)) * (PLOT.bottom - PLOT.top)
}
export function slotX(i) {
  const w = (PLOT.right - PLOT.left) / MESES.length
  return PLOT.left + w * (i + 0.5)
}

export function criarCaixaLegado() {
  const BAR_W = 76
  const y0 = yDe(0)
  const grade = [0, 5000, 10000, 15000, 20000, 25000]
  const { menorSaldo, primeiroResultadoPositivo, primeiroSaldoPositivo, final, reservaAnual } = MARCOS
  const CALL = { min: { top: 520, h: 118 }, pos: { top: 372, h: 118 } }
  const xMin = slotX(menorSaldo.mes - 1)
  const xPos = slotX(primeiroSaldoPositivo.mes - 1)
  const yFinal = yDe(final.saldo)
  const finalRight = slotX(final.mes - 2) - BAR_W / 2 - 28
  const root = div('fx-cash')
  root.innerHTML = `
    <p class="kicker-cena fx-k" data-ref="kicker">Saldo acumulado projetado · cenário v2.2</p>
    <p class="fx-legado" data-ref="selo">${ROTULO_LEGADO}</p>
    <div class="fx-axis" data-ref="axis">
      ${grade.map((v) => `<div class="fx-grid${v === 0 ? ' zero' : ''}" style="top:${yDe(v)}px"><span>${milhares(v)}</span></div>`).join('')}
    </div>
    <div class="fx-bars" data-ref="bars">
      ${MESES.map((m, i) => {
        const h = Math.max(2, Math.abs(yDe(m.saldo) - y0))
        const neg = m.saldo < 0
        return `<div class="fx-mbar ${neg ? 'neg' : 'pos'}" data-mes="${m.mes}" style="left:${slotX(i) - BAR_W / 2}px;width:${BAR_W}px;top:${neg ? y0 : y0 - h}px;height:${h}px"></div>`
      }).join('')}
    </div>
    <div class="fx-months" data-ref="months">
      ${MESES.map((m, i) => `<span style="left:${slotX(i)}px">${m.rotulo}</span>`).join('')}
    </div>
    <p class="fx-rowlbl" data-ref="resLbl">Resultado<br>do mês</p>
    <div class="fx-res" data-ref="res">
      ${MESES.map((m, i) => `<span class="${m.resultado < 0 ? 'neg' : 'pos'}${m === primeiroResultadoPositivo ? ' first' : ''}" style="left:${slotX(i)}px">${compacto(m.resultado)}</span>`).join('')}
    </div>
    <div class="fx-call fx-call--neg" data-ref="callMin" style="left:${xMin - 150}px;top:${CALL.min.top}px;height:${CALL.min.h}px">
      <b>${reais(menorSaldo.saldo)}</b><span>${menorSaldo.rotulo}: menor saldo, capital de giro mínimo no modelo</span>
    </div>
    <div class="fx-lead fx-lead--neg" data-ref="leadMin" style="left:${xMin}px;top:${CALL.min.top + CALL.min.h + 8}px;height:${y0 - 6 - (CALL.min.top + CALL.min.h + 8)}px"></div>
    <div class="fx-call fx-call--pos" data-ref="callPos" style="left:${xPos - 70}px;top:${CALL.pos.top}px;height:${CALL.pos.h}px">
      <b>${reais(primeiroSaldoPositivo.saldo, { sinal: true })}</b><span>${primeiroSaldoPositivo.rotulo}: saldo acumulado fica positivo</span>
    </div>
    <div class="fx-lead fx-lead--pos" data-ref="leadPos" style="left:${xPos}px;top:${CALL.pos.top + CALL.pos.h + 8}px;height:${y0 - 6 - (CALL.pos.top + CALL.pos.h + 8)}px"></div>
    <div class="fx-call fx-call--final" data-ref="callFinal" style="right:${1920 - finalRight}px;top:${yFinal - 18}px">
      <b>${reais(final.saldo)}</b><span>${final.rotulo}: saldo projetado, após a reserva</span><span class="res">+ ${reais(reservaAnual)} separados como reserva</span>
    </div>
    <div class="fx-lead fx-lead--h" data-ref="leadFinal" style="left:${finalRight + 8}px;top:${yFinal + 10}px;width:${slotX(final.mes - 1) - BAR_W / 2 - 10 - (finalRight + 8)}px"></div>
    <p class="fx-legend" data-ref="legend">
      <span><b>Projeção v2.2</b> · cenário web · saldo inicial zero · começa com ${A.initialSchools} escola e ${A.initialFamilies} famílias · +${A.netNewFamiliesPerMonth} famílias líquidas/mês · +1 escola a cada ${A.newSchoolEveryMonths} meses</span>
      <span>Imposto ${porcento(A.taxPercentScenario)} (condicional) · gateway ${porcento(A.gatewayPercent)} + ${reais(A.gatewayFixedPerCharge)} · <b>sem tutoria própria</b> · ${final.rotulo}: ${final.escolas} escolas e ${final.familias} famílias são metas, não clientes</span>
    </p>`
  return { root, ...refs(root) }
}
