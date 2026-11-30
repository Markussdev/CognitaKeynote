// Cena cashflow (V2 · 25 s) — página 11: fluxo de caixa do ano 1
// (cashflow.year1). O gráfico da V1 (criarCaixa, partes.js — também usado
// pelo modo defesa, tela 1.2) preservado: saldo acumulado projetado, meses
// negativos abaixo do zero, resultado mensal positivo em M3, saldo positivo
// em M4, saldo final após a reserva, premissas sempre visíveis.
// Projeção, não resultado realizado. Entrada ~2,8 s, sem esperar a fala.
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarCaixa } from './partes.js'

export default cenaUnica('cashflow', 'cashflow.year1', () => {
  const wrap = document.createElement('div')
  wrap.className = 'fx stage-night'
  const marcador = criarMarcador({ titulo: 'Fluxo de caixa · ano 1' })
  const cash = criarCaixa()
  wrap.append(cash.root, marcador.el)

  return {
    el: wrap,
    animados: () => [
      marcador.el, cash.kicker, cash.legend, cash.resLbl,
      ...cash.gridItems, ...cash.barItems, ...cash.monthItems, ...cash.resItems, ...cash.callouts.flat(),
    ],
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      entra(tl, cash.kicker, 0.05)
      entra(tl, cash.legend, 0.15) // premissas desde o início
      tl.fromTo(cash.gridItems, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.03 }, 0.2)
      entra(tl, cash.resLbl, 0.3)
      // Mês a mês: barra (saldo acumulado) + resultado do mês.
      cash.barItems.forEach((bar, i) => {
        const t = 0.4 + i * 0.08
        tl.fromTo(bar, { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: 0.36, ease: 'power2.out' }, t)
        tl.fromTo(cash.monthItems[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, t)
        tl.fromTo(cash.resItems[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, t + 0.1)
      })
      // Marcos: menor saldo, saldo positivo, saldo final + reserva.
      cash.callouts.forEach(([call, lead], i) => {
        const t = 1.5 + i * 0.4
        tl.fromTo(lead, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, t)
        entra(tl, call, t + 0.08)
      })
    },
  }
})
