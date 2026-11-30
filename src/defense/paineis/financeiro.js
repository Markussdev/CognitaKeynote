// Painel Financeiro. Todos os números vêm de src/data/finance.js (que lê
// finance.json); nada é digitado aqui. "Saldo" reutiliza a composição
// estática do pitch (scenes/finance/partes.js).
import '../../scenes/finance/finance.css'
import { criarCaixa } from '../../scenes/finance/partes.js'
import {
  FIN, MESES, MARCOS, CAPACIDADE_PLANOS, CENARIOS,
  reais, preco, porcento, valor, margemPorCobranca,
} from '../../data/finance.js'
import { quadro, esc } from './comum.js'

const A = FIN.assumptions
const C = FIN.costs
const CAVEAT = '<b>Projeção condicional, não receita realizada</b> · cenário web · saldo inicial zero · imposto ' +
  `${porcento(A.taxPercentScenario)} condicional · tutoria fora do caixa`

// 1.1 Tabela completa do fluxo (meses nas linhas; valores em R$).
export function fluxo(tela) {
  const { primeiroResultadoPositivo: r1, primeiroSaldoPositivo: s1, menorSaldo } = MARCOS
  const sinal = (n) => (n < 0 ? ' neg' : '')
  const linhas = FIN.months.map((m) => `
    <tr>
      <td class="mes">M${m.month}</td>
      <td>${m.schools}</td>
      <td>${m.families}</td>
      <td>${valor(m.grossRevenue)}</td>
      <td>${valor(m.gateway)}</td>
      <td>${valor(m.tax)}</td>
      <td>${valor(m.fixedCosts)}</td>
      <td>${valor(m.reserve)}</td>
      <td class="res${sinal(m.monthlyResult)}">${m.month === r1.mes ? `<span class="marco">${valor(m.monthlyResult)}</span>` : valor(m.monthlyResult)}</td>
      <td class="saldo${sinal(m.accumulatedBalance)}${m.month === menorSaldo.mes ? ' min' : ''}">${m.month === s1.mes ? `<span class="marco">${valor(m.accumulatedBalance)}</span>` : valor(m.accumulatedBalance)}</td>
    </tr>`).join('')
  const an = FIN.annual
  const corpo = `
    <table class="dp-tab">
      <colgroup>${[96, 136, 146, 190, 160, 160, 190, 170, 230, 250].map((w) => `<col style="width:${w}px">`).join('')}</colgroup>
      <thead><tr>
        <th>Mês</th><th>Escolas</th><th>Famílias</th><th>Receita bruta</th><th>Gateway</th>
        <th>Imposto ${porcento(A.taxPercentScenario)}</th><th>Custos fixos</th><th>Reserva ${porcento(A.reservePercentOfPositiveOperatingResult)}</th>
        <th>Resultado do mês</th><th>Saldo acumulado</th>
      </tr></thead>
      <tbody>${linhas}
        <tr class="ano">
          <td class="mes">Ano</td><td></td><td></td>
          <td>${valor(an.grossRevenue)}</td><td>${valor(an.gateway)}</td><td>${valor(an.tax)}</td>
          <td>${valor(an.fixedCosts)}</td><td>${valor(an.reserve)}</td><td></td>
          <td class="saldo">${valor(an.accumulatedBalanceAfterReserve)}</td>
        </tr>
      </tbody>
    </table>`
  return quadro(tela, corpo, {
    classe: 'dp--fluxo',
    fonte: `Valores em R$ · contorno dourado: primeiro resultado mensal positivo (M${r1.mes}) e primeiro saldo acumulado positivo (M${s1.mes})<br>${CAVEAT} · ${esc(tela.fonte)}`,
  })
}

// 1.2 Gráfico do pitch, estado final (mesma peça da cena finance).
export function saldo(tela) {
  const caixa = criarCaixa()
  const root = quadro(tela, '<div class="fx dp-fx"></div>', { titulo: false })
  root.querySelector('.dp-fx').appendChild(caixa.root)
  return root
}

// 1.3 Custos: fixos itemizados (barras proporcionais) + variáveis + fora do caixa.
export function custos(tela) {
  const ESCALA = 360 / C.operatingProvisionEstimate // px por real (provisão = barra cheia)
  const linha = (nome, v, { cls = '', nota = '' } = {}) => `
    <div class="dp-linha ${cls}">
      <span class="nome">${esc(nome)}${nota ? `<small>${esc(nota)}</small>` : ''}</span>
      <i style="width:${Math.max(3, Math.round(v * ESCALA))}px"></i>
      <b>${valor(v)}</b>
    </div>`
  const corpo = `
    <div class="dp-cst-fixos">
      <p class="dp-sub">Fixos mensais · R$</p>
      ${linha('Supabase', C.supabase)}
      ${linha('Vercel', C.vercel)}
      ${linha('Resend', C.resend)}
      ${linha('Domínio', C.domainMonthlyEquivalent, { nota: 'equivalente mensal' })}
      ${linha('Web + e-mail', C.webAndEmail, { cls: 'sub' })}
      ${linha('Provisão operacional', C.operatingProvisionEstimate, { cls: 'lav', nota: 'estimativa' })}
      <div class="dp-linha total"><span class="nome">Total</span><b>${reais(C.monthlyTotal)}<small>por mês</small></b></div>
    </div>
    <div class="dp-cst-var">
      <p class="dp-sub">Variam com a receita</p>
      <div class="dp-big"><b>${porcento(A.gatewayPercent)} + ${reais(A.gatewayFixedPerCharge)}</b><span>gateway, por cobrança</span></div>
      <div class="dp-big"><b>${porcento(A.taxPercentScenario)}</b><span>imposto · condicional ao enquadramento</span></div>
      <div class="dp-big"><b>${porcento(A.reservePercentOfPositiveOperatingResult)}</b><span>reserva do resultado positivo</span></div>
      <p class="dp-sub">Fora do caixa</p>
      <div class="dp-big lav"><b>${reais(C.tutorHourlyReferenceExcludingCharges)}</b><span>por hora de tutoria · referência sem encargos</span></div>
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--custos',
    fonte: `Custos mobile desativados neste cenário · câmbio adotado US$ 1 = R$ ${String(A.fxBRLPerUSD).replace('.', ',')} (${A.fxReferenceDate.split('-').reverse().join('/')}) · valores de fornecedores adotados nos documentos, não verificados hoje<br>${esc(tela.fonte)}`,
  })
}

// 1.4 Ponto de equilíbrio com a conta explícita e os marcos da projeção.
export function equilibrio(tela) {
  const [c6] = CENARIOS
  const mf = margemPorCobranca(A.familyMonthlyPrice)
  const me = margemPorCobranca(A.schoolStarterMonthlyPrice)
  const { menorSaldo, primeiroResultadoPositivo: r1, primeiroSaldoPositivo: s1 } = MARCOS
  const corpo = `
    <div class="dp-eq">
      <div class="dp-eq-bloco">
        <p class="dp-eq-n"><b>${c6.familias}</b>famílias</p>
        <div class="dp-dots">${'<span></span>'.repeat(c6.familias)}</div>
        <p class="dp-eq-conta">${reais(C.monthlyTotal)} ÷ ${reais(mf)} de margem por família</p>
        <p class="dp-eq-preco">Família Plus · ${preco(A.familyMonthlyPrice)}/mês</p>
      </div>
      <p class="dp-eq-ou">ou</p>
      <div class="dp-eq-bloco">
        <p class="dp-eq-n"><b>${c6.escolas}</b>escolas Starter</p>
        <div class="dp-blocks">${'<span></span>'.repeat(c6.escolas)}</div>
        <p class="dp-eq-conta">${reais(C.monthlyTotal)} ÷ ${reais(me)} de margem por escola</p>
        <p class="dp-eq-preco">Starter · ${preco(A.schoolStarterMonthlyPrice)}/mês, até ${CAPACIDADE_PLANOS.starter} crianças</p>
      </div>
    </div>
    <p class="dp-sub dp-eq-sub">Na projeção</p>
    <div class="dp-marcos">
      <div><span class="m">${menorSaldo.rotulo}</span><b class="neg">${reais(menorSaldo.saldo)}</b><span>menor saldo · capital de giro mínimo no modelo</span></div>
      <div><span class="m">${r1.rotulo}</span><b class="pos">${reais(r1.resultado, { sinal: true })}</b><span>primeiro resultado mensal positivo</span></div>
      <div><span class="m">${s1.rotulo}</span><b class="pos">${reais(s1.saldo, { sinal: true })}</b><span>saldo acumulado fica positivo</span></div>
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--equilibrio',
    fonte: `Margem = preço × (1 − ${porcento(A.gatewayPercent)} − ${porcento(A.taxPercentScenario)}) − ${reais(A.gatewayFixedPerCharge)} por cobrança, arredondando para cima · cenário web · sem tutoria paga pelo Cognita<br>${esc(tela.fonte)}`,
  })
}

// 1.5 Sensibilidade tributária: os dois cenários lado a lado, como o JSON registra.
export function cenarios(tela) {
  const [a, b] = CENARIOS
  const MAX = 520
  const w = (v) => Math.round((v / Math.max(a.saldoFinal, b.saldoFinal)) * MAX)
  const corpo = `
    <div class="dp-cen">
      <div class="dp-cen-h"></div>
      <div class="dp-cen-h ouro"><b>${porcento(a.imposto)}</b><span>cenário de referência · condicional ao enquadramento</span></div>
      <div class="dp-cen-h lav"><b>${porcento(b.imposto)}</b><span>sensibilidade ilustrativa · mesmas premissas</span></div>

      <p class="dp-cen-l">Saldo acumulado em M12, após a reserva</p>
      <div class="dp-cen-v"><b>${reais(a.saldoFinal)}</b><i class="ouro" style="width:${w(a.saldoFinal)}px"></i></div>
      <div class="dp-cen-v"><b>${reais(b.saldoFinal)}</b><i class="lav" style="width:${w(b.saldoFinal)}px"></i><span>${reais(b.saldoFinal - a.saldoFinal)} em relação a ${porcento(a.imposto)}</span></div>

      <p class="dp-cen-l">Reserva separada no ano</p>
      <div class="dp-cen-v"><b class="m">${reais(a.reserva)}</b></div>
      <div class="dp-cen-v"><b class="m">${reais(b.reserva)}</b></div>

      <p class="dp-cen-l">Saldo acumulado fica positivo</p>
      <div class="dp-cen-v"><b class="m">M${a.mesSaldoPositivo}</b></div>
      <div class="dp-cen-v"><b class="m">M${b.mesSaldoPositivo}</b></div>

      <p class="dp-cen-l">Ponto de equilíbrio</p>
      <div class="dp-cen-v"><b class="m">${a.familias} famílias<small>ou ${a.escolas} escolas</small></b></div>
      <div class="dp-cen-v"><b class="m">${b.familias} famílias<small>ou ${b.escolas} escolas</small></b></div>
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--cenarios',
    fonte: `Alíquota fixa de ${porcento(b.imposto)}, demais premissas iguais · não é orientação fiscal · ${porcento(a.imposto)} depende do Fator R (folha não demonstrada no fluxo); confirmar com contador<br>${esc(tela.fonte)}`,
  })
}
