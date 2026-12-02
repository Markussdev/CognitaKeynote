// Painel Financeiro. A tela 1.1 (fluxo do Plano A) vem de src/data/plano-a.js
// (planilha do Plano A, a mesma da página 11); as demais telas, de
// src/data/finance.js (finance.json gerado da planilha v2.3, páginas 9 e 12);
// o cronograma, de src/data/cronograma.js; o histórico v2.2, de
// src/data/finance-legado.js. Nada é digitado aqui. Aviso permanente: sem
// impostos e taxas de pagamento.
import '../../scenes/finance/finance.css'
import {
  FIN, META, COTAS, TAXA, BOLSAS, UNIDADE, CUSTO_POR_CRIANCA_MES, PARTE_TUTOR, PLANO_B, PREMISSAS,
  reais, preco, pct, valor, inteiro, AVISO_SEM_IMPOSTOS,
} from '../../data/finance.js'
import { PREMISSAS_A, MESES_A, TOTAIS_A, COTAS_A, UNIVERSIDADES, AVISO_A } from '../../data/plano-a.js'
import { TRILHAS, linhasDaTrilha, CAL } from '../../data/cronograma.js'
import { criarCaixaLegado } from '../../scenes/finance/legado-v22.js'
import { quadro, esc } from './comum.js'

const P = PREMISSAS
const AVISO = `<b>${AVISO_SEM_IMPOSTOS}</b> · projeção, patrocínios não contratados`
const dec1 = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const cols = (ws) => `<colgroup>${ws.map((w) => `<col style="width:${w}px">`).join('')}</colgroup>`

// 1.1 Fluxo mensal completo do Plano A (planilha do Plano A, página 11).
const rs = (n) => (Number.isInteger(n) ? inteiro(n) : valor(n))
export function fluxo(tela) {
  const t = TOTAIS_A
  const PA = PREMISSAS_A
  const [angelim, floresta] = COTAS_A
  const linhas = MESES_A.map((m) => `
    <tr>
      <td class="mes">${m.rotulo}</td>
      <td>${m.ingressos}</td>
      <td>${m.saidas}</td>
      <td>${m.criancasAtivas}</td>
      <td>${m.tutores}</td>
      <td>${m.cotasEquivalentes}</td>
      <td>${rs(m.entrada)}</td>
      <td>${rs(m.bolsas)}</td>
      <td>${rs(m.site)}</td>
      <td>${rs(m.saida)}</td>
      <td class="${m.saldo < 0 ? 'neg' : ''}">${rs(m.saldo)}</td>
      <td class="saldo reserva">${rs(m.caixaAcumulado)}</td>
    </tr>`).join('')
  const corpo = `
    <table class="dp-tab dp-tab--a">
      ${cols([76, 112, 100, 128, 108, 120, 172, 160, 120, 170, 200, 262])}
      <thead><tr>
        <th>Mês</th><th>Entram</th><th>Saem</th><th>Crianças ativas</th><th>Tutores</th><th>Cotas no mês</th>
        <th>Entrada das cotas</th><th>Bolsas</th><th>Site</th><th>Saída total</th><th>Sobra do mês</th><th>Reserva acumulada</th>
      </tr></thead>
      <tbody>${linhas}
        <tr class="ano">
          <td class="mes">Ano</td><td>${t.criancasNoAno}</td><td>${inteiro(MESES_A.reduce((s, m) => s + m.saidas, 0))}</td><td></td><td></td>
          <td>${t.cotasEquivalentesMes}</td><td>${rs(t.entrada)}</td><td>${rs(t.bolsas)}</td><td>${rs(t.site)}</td><td>${rs(t.saida)}</td>
          <td>${rs(t.saldo)}</td><td class="saldo reserva">${rs(t.caixaFinal)}</td>
        </tr>
      </tbody>
    </table>`
  return quadro(tela, corpo, {
    classe: 'dp--fluxo',
    fonte: `Valores em R$ · ${PA.ingressosPorMes} crianças entram por mês e ficam ${PA.cicloMeses} meses; ${PA.criancasPorTutor} por tutor; bolsa ${preco(PA.bolsaMensal)} · ${angelim.nome} = ${preco(angelim.precoMes)}/mês; 1 ${floresta.nome} = ${floresta.precoMes / angelim.precoMes} Angelim · reserva = soma das sobras<br><b>${AVISO_A}</b> · projeção, patrocínios não contratados · ${esc(tela.fonte)}`,
  })
}

// 1.2 Cotas, meta do ano 1 e destino da taxa Cognita.
export function cotas(tela) {
  const precoLinha = (c) => `
    <tr><td class="mes">${esc(c.nome)}</td><td class="txt">${esc(c.cobre)}</td>
      <td>${valor(c.custoDireto)}</td><td>${valor(c.taxa)}</td><td class="saldo">${valor(c.preco)}</td><td>${valor(c.precoMes)}</td></tr>`
  const metaLinha = (l) => `
    <tr><td class="mes">${esc(l.nome)}</td><td>${l.quantidade}</td><td>${l.criancas || '—'}</td>
      <td>${valor(l.custoDireto)}</td><td>${valor(l.taxa)}</td><td class="saldo">${valor(l.valor)}</td></tr>`
  const corpo = `
    <p class="dp-sub dp-cot-h" style="top:206px">Preço da cota = custo direto + ${pct(TAXA.sobreCustoDireto)} · cota anual, paga em ${P.mesesDaCota} parcelas</p>
    <table class="dp-tab" style="top:248px">
      ${cols([300, 520, 230, 200, 250, 228])}
      <thead><tr><th>Cota</th><th>O que cobre</th><th>Custo direto (ano)</th><th>Taxa Cognita</th><th>Preço (ano)</th><th>Por mês</th></tr></thead>
      <tbody>${COTAS.map(precoLinha).join('')}</tbody>
    </table>
    <p class="dp-sub dp-cot-h" style="top:486px">Meta do ano 1 · projeção, não contratada</p>
    <table class="dp-tab" style="top:528px">
      ${cols([300, 200, 200, 330, 300, 398])}
      <thead><tr><th>Cota</th><th>Quantidade</th><th>Crianças</th><th>Custo direto</th><th>Taxa Cognita</th><th>Valor total</th></tr></thead>
      <tbody>${META.linhas.map(metaLinha).join('')}
        <tr class="ano"><td class="mes">Total a captar</td><td></td><td>${META.criancas}</td><td>${valor(META.custoDireto)}</td><td>${valor(META.taxa)}</td><td class="saldo">${valor(META.valor)}</td></tr>
      </tbody>
    </table>
    <div class="dp-taxa">
      <p class="dp-sub">Para onde vai a taxa Cognita</p>
      <div><b class="reserva">${reais(TAXA.reserva.ano)}</b><span>reserva · ${reais(TAXA.reserva.mes)} por mês</span></div>
      <div><b class="desenv">${reais(TAXA.desenvolvimento.ano)}</b><span>desenvolvimento da plataforma · ${reais(TAXA.desenvolvimento.mes)} por mês</span></div>
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--cotas',
    fonte: `Valores em R$ · taxa = acréscimo de ${pct(TAXA.sobreCustoDireto)} sobre o custo direto, não ${pct(TAXA.sobreCustoDireto)} da captação · a empresa não escolhe criança nem acessa dados individuais<br>${AVISO} · ${esc(tela.fonte)}`,
  })
}

// 1.3 Custo por criança e carga horária dos tutores.
export function tutor(tela) {
  const horasMesCrianca = UNIDADE.sessoesSemana * UNIDADE.horasSessao * P.semanasPorMes
  const corpo = `
    <div class="dp-tut">
      <div class="col">
        <p class="dp-sub">Unidade operacional</p>
        <div class="dp-big"><b>${preco(UNIDADE.bolsa)}<small>por mês</small></b><span>bolsa do tutor · ${UNIDADE.horasSemana} h por semana · ${UNIDADE.criancas} crianças</span></div>
        <div class="dp-big"><b>${UNIDADE.sessoesSemana} × ${UNIDADE.horasSessao} h<small>por semana</small></b><span>sessão online por criança · ≈ ${dec1(horasMesCrianca)} h por mês</span></div>
        <div class="dp-big lav"><b>${reais(UNIDADE.custoPorCrianca)}<small>por criança/mês</small></b><span>custo de tutor · ${reais(UNIDADE.custoHora)} por hora</span></div>
      </div>
      <div class="col">
        <p class="dp-sub">Meta do ano 1</p>
        <div class="dp-big"><b>${BOLSAS.tutores} tutores</b><span>${BOLSAS.integrais} com bolsa integral + ${BOLSAS.parciais} com meia bolsa (${reais(BOLSAS.valorParcial)}, ${BOLSAS.horasParcial} h, ${BOLSAS.criancasNaParcial} crianças)</span></div>
        <div class="dp-big"><b>${reais(BOLSAS.folhaMensal)}<small>por mês</small></b><span>bolsas de ${inteiro(META.criancas)} crianças (${dec1(BOLSAS.equivalentes)} bolsas equivalentes)</span></div>
        <div class="dp-big ouro"><b>${reais(CUSTO_POR_CRIANCA_MES)}<small>por criança/mês</small></b><span>tudo incluído (bolsa, estrutura e taxa) · tutor = ${pct(PARTE_TUTOR)} do custo direto</span></div>
      </div>
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--tutor',
    fonte: `Tutores: estudantes em estágio/extensão (UFPA e UEPA, parceria proposta), com professor orientador; bolsa paga pelo Cognita · 2 h semanais a validar no piloto<br>${AVISO} · ${esc(tela.fonte)}`,
  })
}

// 1.4 Sensibilidade da bolsa: integral, metade, piso do magistério.
export function sensibilidade(tela) {
  const S = FIN.sensibilidade
  const max = Math.max(...S.map((s) => s.totalCaptar))
  const corpo = `
    <div class="dp-sens">
      ${S.map((s) => `
      <section class="${s.id === 'atual' ? 'atual' : ''}">
        <p class="dp-sens-c">${esc(s.cenario)}${s.id === 'atual' ? '<i>usada no plano</i>' : ''}</p>
        <p class="dp-sens-b"><b>${reais(s.bolsa)}</b><span>bolsa mensal · ${reais(s.hora)}/h</span></p>
        <p class="dp-sens-l">Total a captar no ano 1</p>
        <p class="dp-sens-t">${reais(s.totalCaptar)}</p>
        <i class="barra" style="width:${Math.round((s.totalCaptar / max) * 480)}px"></i>
        <p class="dp-sens-l">Cota Turma · por criança/mês</p>
        <p class="dp-sens-v">${reais(s.cotaTurma)} · ${reais(s.porCriancaMes)}</p>
      </section>`).join('')}
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--sens',
    fonte: `Piso do magistério 2026: R$ 5.130,63 por 40 h semanais (${reais(P.pisoMagisterioHora)}/h), só referência · a bolsa é a variável que mais muda o valor a captar<br>${AVISO} · ${esc(tela.fonte)}`,
  })
}

// 1.5 Plano B: preços, equilíbrio e simulação com 50 famílias.
export function planoB(tela) {
  const { comTutor, plus, equilibrioComTutor: eT, equilibrioPlus: eP, simulacao: sim } = PLANO_B
  const linha = (p) => `<tr><td class="mes">${esc(p.plano)}</td><td class="txt">${esc(p.inclui)}</td><td>${valor(p.custoDireto)}</td><td>${valor(p.margem)}</td><td class="saldo">${valor(p.precoMes)}</td></tr>`
  const corpo = `
    <table class="dp-tab" style="top:214px">
      ${cols([360, 650, 230, 230, 258])}
      <thead><tr><th>Plano</th><th>O que inclui</th><th>Custo direto</th><th>Margem Cognita</th><th>Preço por mês</th></tr></thead>
      <tbody>${linha(comTutor)}${linha(plus)}</tbody>
    </table>
    <div class="dp-pb">
      <div>
        <p class="dp-sub">Cobrir a estrutura (${reais(PLANO_B.estruturaMensal)}/mês)</p>
        <p class="dp-pb-n"><b>${eT.familias}</b>famílias com tutor<small>sobra ${reais(eT.sobraPorFamilia)} por família</small></p>
        <p class="dp-pb-ou">ou</p>
        <p class="dp-pb-n"><b>${eP.familias}</b>famílias Plus<small>sobra ${reais(eP.sobraPorFamilia)} por família</small></p>
      </div>
      <div>
        <p class="dp-sub">Com ${sim.familiasComTutor} famílias com tutor</p>
        <p class="dp-pb-l">Receita <b>${reais(sim.receita.mes)}</b>/mês · bolsas <b>${reais(sim.bolsas.mes)}</b> · estrutura <b>${reais(sim.estrutura.mes)}</b></p>
        <p class="dp-pb-l">Sobra <b>${reais(sim.sobra.mes)}</b>/mês (${reais(sim.sobra.ano)} no ano): a mesma do Plano A</p>
        <p class="dp-pb-r">${reais(comTutor.precoMes)} por mês está fora do alcance da maioria das famílias: o Plano B é contingência e pode ser parcial.</p>
      </div>
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--planob',
    fonte: `Equilíbrio = estrutura ÷ sobra por família, para cima; cobre a estrutura, não a operação · gateway do site (${(P.gatewayPercentual * 100).toFixed(2).replace('.', ',')}% + ${reais(P.gatewayFixoPorCobranca)}) não incluído<br>${AVISO} · ${esc(tela.fonte)}`,
  })
}

// 1.6 Limitações tributárias e operacionais (texto dos documentos).
export function limites(tela) {
  const corpo = `
    <div class="dp-lim">
      <section>
        <p class="dp-sub">Tributárias</p>
        <ul>
          <li><b>Sem imposto e sem taxas de pagamento</b> nos Planos A e B. Com CNPJ, somar o imposto do regime escolhido.</li>
          <li>Simples Nacional: SaaS no <b>Anexo V (15,5%)</b>; vai ao <b>Anexo III (6%)</b> só com folha, incluindo pró-labore, de pelo menos 28% do faturamento (Fator R). Confirmar com contador.</li>
          <li>Empresa de software não pode ser MEI.</li>
          <li>Cobrança de famílias pelo site: gateway Stripe ${(P.gatewayPercentual * 100).toFixed(2).replace('.', ',')}% + ${reais(P.gatewayFixoPorCobranca)} por cobrança.</li>
          <li>A planilha não inclui encargos sobre as bolsas: a forma de pagar os tutores precisa de orientação contábil e jurídica.</li>
        </ul>
      </section>
      <section>
        <p class="dp-sub">Operacionais</p>
        <ul>
          <li><b>Patrocínios a captar</b>: a meta é projeção; nenhuma cota vendida.</li>
          <li><b>UFPA e UEPA</b>: estágio remunerado ${esc(UNIVERSIDADES.status.replace('proposta · ', ''))}, ainda proposta (não formalizado).</li>
          <li>O fluxo do Plano A supõe ${PREMISSAS_A.ingressosPorMes} ingressos por mês, ciclo de ${PREMISSAS_A.cicloMeses} meses, cotas previstas mês a mês e caixa inicial zero.</li>
          <li>Na v2.3 (páginas 9 e 12), a estrutura inclui provisão operacional de ${preco(P.estruturaCamadas.provisaoOperacional)}/mês, ainda estimativa a abrir em itens reais.</li>
          <li>Infraestrutura cobrada em dólar (US$ 1 = R$ ${String(P.dolar).replace('.', ',')} em 19/11/2026): revisar todo mês.</li>
          <li>Se 2 h semanais por criança bastam é algo a medir no piloto.</li>
        </ul>
      </section>
    </div>`
  return quadro(tela, corpo, { classe: 'dp--lim', fonte: esc(tela.fonte) })
}

// 1.7 Cronograma do projeto (calendário da equipe).
export function cronograma(tela) {
  const col = (id) => {
    const t = TRILHAS.find((x) => x.id === id)
    return `<section class="dp-cr-${id}"><p class="dp-sub">${esc(t.titulo)}</p><ul>${linhasDaTrilha(id).map((l) => `<li><b>${esc(l.quando)}</b><span>${esc(l.atividade)}</span></li>`).join('')}</ul></section>`
  }
  const escola = linhasDaTrilha('escola').map((l) => `${l.atividade.toLowerCase()} ${l.quando}`).join(' · ')
  const corpo = `<div class="dp-cr">${col('produto')}${col('gestao')}${col('desafio')}</div>`
  return quadro(tela, corpo, {
    classe: 'dp--cron',
    fonte: `Ano ${CAL.ano} · calendário escolar: ${esc(escola)} · datas da planilha da equipe, só grafia corrigida<br>${esc(tela.fonte)}`,
  })
}

// 1.8 Histórico v2.2: cenário B2B/B2C sem tutoria própria.
export function legado(tela) {
  const caixa = criarCaixaLegado()
  const root = quadro(tela, '<div class="fx dp-fx"></div>', { titulo: false })
  root.querySelector('.dp-fx').appendChild(caixa.root)
  return root
}
