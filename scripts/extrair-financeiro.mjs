// Extração reproduzível do modelo financeiro (DESENVOLVIMENTO, nunca na
// apresentação):
//   planilha v2.3        → src/scenes/finance/finance.json   (páginas 9, 10, 12)
//   planilha do Plano A  → src/scenes/finance/fluxo-plano-a.json (página 11)
//   calendário           → src/data/cronograma.json
//
//   npm run extrair:financeiro
//   npm run extrair:financeiro -- --planilha <xlsx> --plano-a <xlsx> --calendario <xlsx>
//   npm run extrair:financeiro -- --verificar   (só confere; não grava)
//
// Fontes de autoridade dos valores (cópias em docs/fontes/):
// Fluxo_de_caixa_Cognita_Hub_v2.3.xlsx e Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx
// (cotas mensais Angelim/Floresta, 02/12/2026). Lê os resultados gravados
// pelas planilhas (sem recálculo pelo Excel) e VALIDA cada um recalculando-o
// a partir das premissas com as mesmas fórmulas. Qualquer diferença acima de
// meio centavo interrompe a extração. Precisão original preservada:
// arredondar só na apresentação

import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { resolve, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerPlanilha } from './lib/ooxml.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const arg = (k, padrao) => (args.includes(k) ? args[args.indexOf(k) + 1] : padrao)
const PLANILHA = resolve(ROOT, arg('--planilha', 'docs/fontes/Fluxo_de_caixa_Cognita_Hub_v2.3.xlsx'))
const PLANILHA_A = resolve(ROOT, arg('--plano-a', 'docs/fontes/Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx'))
const CALENDARIO = resolve(ROOT, arg('--calendario', 'docs/fontes/Calendário - CFORCE.xlsx'))
const SO_VERIFICAR = args.includes('--verificar')
const SAIDA_FIN = resolve(ROOT, 'src/scenes/finance/finance.json')
const SAIDA_A = resolve(ROOT, 'src/scenes/finance/fluxo-plano-a.json')
const SAIDA_CAL = resolve(ROOT, 'src/data/cronograma.json')

const erros = []
const confere = (rotulo, lido, esperado, tol = 0.005) => {
  const ok = typeof lido === 'number' && Math.abs(lido - esperado) <= tol
  if (!ok) erros.push(`${rotulo}: planilha ${lido} × recalculado ${esperado}`)
  return lido
}
const igual = (rotulo, lido, esperado) => { if (lido !== esperado) erros.push(`${rotulo}: "${lido}" × "${esperado}"`); return lido }

// ── Planilha financeira ────────────────────────────────────────────────
const P = lerPlanilha(PLANILHA)
const PR = 'Premissas'
const CO = 'Plano A - Cotas'
const FL = 'Plano A - Fluxo ano 1'
const PB = 'Plano B - Famílias'
const c = (aba, ref) => P.celula(aba, ref)
const linhas = (aba, faixa) => P.intervalo(aba, faixa)

// Premissas!B36:B51 — modelo de cotas.
const [bolsa, horasSem, criancasPorTutor, sessoesSem, horasSessao, meta, taxa, parteReserva, meses, pisoHora, semanasMes, horasAgenda, custoTutorCrianca, custoHora, tutores, estrutura] =
  linhas(PR, 'B36:B51').map((l) => l[0])
const rotulosPremissas = linhas(PR, 'A36:A51').map((l) => l[0])
igual('Premissas!A36', rotulosPremissas[0], 'Bolsa mensal do tutor (R$/mês)')
igual('Premissas!A51', rotulosPremissas[15], 'Estrutura mensal (site, servidor e operação)')
confere('Premissas!B46 semanas/mês', semanasMes, 52 / 12, 1e-6)
confere('Premissas!B47 horas da agenda', horasAgenda, criancasPorTutor * sessoesSem * horasSessao)
igual('Premissas!C47 conferência da agenda', c(PR, 'C47'), 'Bate com as horas semanais')
confere('Premissas!B48 custo de tutor por criança', custoTutorCrianca, bolsa / criancasPorTutor)
confere('Premissas!B49 custo por hora', custoHora, bolsa / (horasSem * semanasMes))
confere('Premissas!B50 tutores', tutores, Math.ceil(meta / criancasPorTutor))
// Estrutura = camadas de custo (Premissas!B29:B32), com o mobile ligado na v2.3.
const dolar = c(PR, 'B9')
const mobileAtivo = c(PR, 'B15')
igual('Premissas!B15 mobile ativo na v2.3', mobileAtivo, true)
const camadas = {
  infraWeb: confere('Premissas!B29', c(PR, 'B29'), (c(PR, 'B10') + c(PR, 'B11')) * dolar + c(PR, 'B16') / 12),
  comEmail: confere('Premissas!B30', c(PR, 'B30'), c(PR, 'B29') + c(PR, 'B12') * dolar),
  comMobile: confere('Premissas!B31', c(PR, 'B31'), c(PR, 'B30') + (mobileAtivo ? c(PR, 'B13') * dolar / 12 + c(PR, 'B14') * dolar / 24 : 0)),
  provisaoOperacional: c(PR, 'B17'),
}
confere('Premissas!B32/B51 estrutura mensal', estrutura, camadas.comMobile + camadas.provisaoOperacional)

const premissas = {
  bolsaMensal: bolsa,
  horasSemanaisPorTutor: horasSem,
  criancasPorTutor,
  sessoesPorSemana: sessoesSem,
  horasPorSessao: horasSessao,
  metaCriancas: meta,
  taxaCognita: taxa,
  parteDaTaxaParaReserva: parteReserva,
  mesesDaCota: meses,
  pisoMagisterioHora: pisoHora,
  semanasPorMes: semanasMes,
  horasDaAgendaPorTutor: horasAgenda,
  custoTutorPorCriancaMes: custoTutorCrianca,
  custoHoraTutor: custoHora,
  tutoresNaMeta: tutores,
  estruturaMensal: estrutura,
  estruturaCamadas: camadas,
  operacaoMobileAtiva: mobileAtivo,
  dolar,
  dataDolar: '2026-11-19',
  familiaPlusMensal: c(PR, 'B4'),
  gatewayPercentual: c(PR, 'B6'),
  gatewayFixoPorCobranca: c(PR, 'B7'),
}
igual('Premissas!C9 data do câmbio', c(PR, 'C9'), 'Fechamento de 19/11/2026; revisar todo mês')

// Plano A - Cotas!D13:G15 — composição e preços
const ids = ['crianca', 'turma', 'mantenedora']
const criancasDaCota = { crianca: 1, turma: criancasPorTutor, mantenedora: 0 }
const nomes = linhas(CO, 'B13:C15')
const cotas = linhas(CO, 'D13:G15').map(([custoDireto, taxaCota, preco, precoMes], i) => ({
  id: ids[i],
  nome: nomes[i][0],
  cobre: nomes[i][1],
  criancas: criancasDaCota[ids[i]],
  custoDireto,
  taxa: taxaCota,
  preco,
  precoMes,
}))
igual('Plano A - Cotas!B13:B15', cotas.map((x) => x.nome).join('|'), 'Cota Criança|Cota Turma|Cota Mantenedora')
const custoDiretoEsperado = { crianca: custoTutorCrianca * meses, turma: bolsa * meses, mantenedora: estrutura * meses }
for (const x of cotas) {
  confere(`${x.nome} custo direto`, x.custoDireto, custoDiretoEsperado[x.id])
  confere(`${x.nome} taxa`, x.taxa, x.custoDireto * taxa)
  confere(`${x.nome} preço`, x.preco, x.custoDireto + x.taxa)
  confere(`${x.nome} por mês`, x.precoMes, x.preco / meses)
}
const cota = Object.fromEntries(cotas.map((x) => [x.id, x]))

// Plano A - Cotas!C20:G23 — meta anual
const metaLinhas = linhas(CO, 'B20:G22').map(([nome, quantidade, valor, custoDireto, taxaMeta, criancas], i) => ({
  cota: ['turma', 'crianca', 'mantenedora'][i], nome, quantidade, valor, custoDireto, taxa: taxaMeta, criancas: criancas ?? 0,
}))
const [totValor, totCusto, totTaxa, totCriancas] = linhas(CO, 'D23:G23')[0]
confere('meta: Cotas Turma', metaLinhas[0].quantidade, Math.floor(meta / criancasPorTutor))
confere('meta: Cotas Criança', metaLinhas[1].quantidade, meta % criancasPorTutor)
for (const l of metaLinhas) {
  confere(`meta ${l.nome} valor`, l.valor, l.quantidade * cota[l.cota].preco)
  confere(`meta ${l.nome} custo direto`, l.custoDireto, l.quantidade * cota[l.cota].custoDireto)
  confere(`meta ${l.nome} taxa`, l.taxa, l.quantidade * cota[l.cota].taxa)
}
confere('meta: total a captar', totValor, metaLinhas.reduce((s, l) => s + l.valor, 0))
confere('meta: custo direto', totCusto, metaLinhas.reduce((s, l) => s + l.custoDireto, 0))
confere('meta: taxa Cognita', totTaxa, metaLinhas.reduce((s, l) => s + l.taxa, 0))
confere('meta: crianças cobertas', totCriancas, meta)
igual('Plano A - Cotas!C25', c(CO, 'C25'), 'Bate')

// C26:C27 — custo por criança e participação dos tutores
const custoPorCriancaMes = confere('Plano A - Cotas!C26', c(CO, 'C26'), totValor / meta / meses)
const parteTutor = confere('Plano A - Cotas!C27', c(CO, 'C27'), (metaLinhas[0].custoDireto + metaLinhas[1].custoDireto) / totCusto, 1e-6)

// C31:D33 — reserva e desenvolvimento
const [[resAno, resMes], [devAno, devMes], [taxAno, taxMes]] = linhas(CO, 'C31:D33')
confere('reserva/ano', resAno, totTaxa * parteReserva)
confere('desenvolvimento/ano', devAno, totTaxa - resAno)
confere('taxa total/ano', taxAno, totTaxa)
confere('reserva/mês', resMes, resAno / meses)
confere('desenvolvimento/mês', devMes, devAno / meses)

// C37:G39 — sensibilidade da bolsa.
const cenarioIds = ['atual', 'metade', 'piso']
const sensibilidade = linhas(CO, 'B37:G39').map(([cenario, bolsaC, hora, cotaTurma, total, porCrianca], i) => {
  const s = { id: cenarioIds[i], cenario, bolsa: bolsaC, hora, cotaTurma, totalCaptar: total, porCriancaMes: porCrianca }
  confere(`sensibilidade ${cenario} por hora`, hora, bolsaC / (horasSem * semanasMes))
  confere(`sensibilidade ${cenario} Cota Turma`, cotaTurma, bolsaC * meses * (1 + taxa))
  confere(`sensibilidade ${cenario} total`, total, (meta * bolsaC / criancasPorTutor * meses + cota.mantenedora.custoDireto) * (1 + taxa))
  confere(`sensibilidade ${cenario} por criança`, porCrianca, total / meta / meses)
  return s
})
confere('sensibilidade: metade', sensibilidade[1].bolsa, bolsa / 2)
confere('sensibilidade: piso', sensibilidade[2].bolsa, pisoHora * horasSem * semanasMes)
igual('Plano A - Cotas!B41', c(CO, 'B41'), 'A meia bolsa e o piso são só comparação; o plano usa a bolsa atual.')

// Plano A - Fluxo ano 1!B6:L17 e E18:L18 — série mensal
let acumulada = 0
const mesesFluxo = linhas(FL, 'B6:L17').map(([mes, criancas, tutoresEq, entrada, bolsas, estr, saida, sobra, reserva, desenvolvimento, reservaAcumulada]) => {
  confere(`M${mes} entrada`, entrada, totValor / meses)
  confere(`M${mes} bolsas`, bolsas, criancas * custoTutorCrianca)
  confere(`M${mes} estrutura`, estr, estrutura)
  confere(`M${mes} saída`, saida, bolsas + estr)
  confere(`M${mes} sobra`, sobra, entrada - saida)
  confere(`M${mes} reserva`, reserva, Math.max(0, sobra) * parteReserva)
  confere(`M${mes} desenvolvimento`, desenvolvimento, Math.max(0, sobra) - reserva)
  acumulada += reserva
  confere(`M${mes} reserva acumulada`, reservaAcumulada, acumulada)
  return { mes, criancas, tutoresEquivalentes: tutoresEq, entrada, bolsas, estrutura: estr, saida, sobra, reserva, desenvolvimento, reservaAcumulada }
})
igual('Fluxo: 12 meses', mesesFluxo.map((m) => m.mes).join(','), '1,2,3,4,5,6,7,8,9,10,11,12')
const [tEntrada, tBolsas, tEstrutura, tSaida, tSobra, tReserva, tDesenv, tAcum] = linhas(FL, 'E18:L18')[0]
const soma = (k) => mesesFluxo.reduce((s, m) => s + m[k], 0)
const totaisFluxo = {
  entrada: confere('Fluxo E18', tEntrada, soma('entrada')),
  bolsas: confere('Fluxo F18', tBolsas, soma('bolsas')),
  estrutura: confere('Fluxo G18', tEstrutura, soma('estrutura')),
  saida: confere('Fluxo H18', tSaida, soma('saida')),
  sobra: confere('Fluxo I18', tSobra, soma('sobra')),
  reserva: confere('Fluxo J18', tReserva, soma('reserva')),
  desenvolvimento: confere('Fluxo K18', tDesenv, soma('desenvolvimento')),
  reservaAcumulada: confere('Fluxo L18', tAcum, acumulada),
}
confere('Fluxo: entradas do ano = total a captar', totaisFluxo.entrada, totValor)
igual('Plano A - Fluxo ano 1!H20', c(FL, 'H20'), 'Bate')

// Plano B - Famílias!D6:F7 — preços.
const precosB = linhas(PB, 'B6:F7').map(([plano, inclui, custoDireto, margem, precoMes], i) => ({
  id: ['tutor', 'plus'][i], plano, inclui, custoDireto, margem, precoMes,
}))
confere('Plano B com tutor: custo direto', precosB[0].custoDireto, custoTutorCrianca + estrutura / meta)
confere('Plano B com tutor: margem', precosB[0].margem, precosB[0].custoDireto * taxa)
confere('Plano B com tutor: preço', precosB[0].precoMes, precosB[0].custoDireto + precosB[0].margem)
confere('Plano B com tutor = custo por criança do Plano A', precosB[0].precoMes, custoPorCriancaMes)
confere('Plano B Plus: custo direto', precosB[1].custoDireto, estrutura / meta)
confere('Plano B Plus: preço', precosB[1].precoMes, premissas.familiaPlusMensal)
confere('Plano B Plus: margem', precosB[1].margem, precosB[1].precoMes - precosB[1].custoDireto)

// Plano B - Famílias!C12:D20 — simulação anual.
const simRows = linhas(PB, 'C12:D20')
const [famTutor, famPlus, tutB] = [simRows[0][0], simRows[1][0], simRows[2][0]]
const par = (i) => ({ mes: simRows[i][0], ano: simRows[i][1] })
const simulacao = {
  familiasComTutor: famTutor,
  familiasPlus: famPlus,
  tutores: confere('Plano B tutores', tutB, Math.ceil(famTutor / criancasPorTutor)),
  receita: par(3), bolsas: par(4), estrutura: par(5), sobra: par(6), reserva: par(7), desenvolvimento: par(8),
}
confere('Plano B receita/mês', simulacao.receita.mes, famTutor * precosB[0].precoMes + famPlus * precosB[1].precoMes)
confere('Plano B bolsas/mês', simulacao.bolsas.mes, famTutor * custoTutorCrianca)
confere('Plano B estrutura/mês', simulacao.estrutura.mes, estrutura)
confere('Plano B sobra/mês', simulacao.sobra.mes, simulacao.receita.mes - simulacao.bolsas.mes - simulacao.estrutura.mes)
confere('Plano B reserva/mês', simulacao.reserva.mes, Math.max(0, simulacao.sobra.mes) * parteReserva)
for (const k of ['receita', 'bolsas', 'estrutura', 'sobra', 'reserva', 'desenvolvimento']) confere(`Plano B ${k}/ano`, simulacao[k].ano, simulacao[k].mes * 12)

// Plano B - Famílias!C25:D26 — equilíbrio da estrutura.
const equilibrioB = linhas(PB, 'B25:D26').map(([situacao, sobraPorFamilia, familias], i) => ({
  id: ['tutor', 'plus'][i], situacao, sobraPorFamilia, familias,
}))
confere('equilíbrio com tutor: sobra por família', equilibrioB[0].sobraPorFamilia, precosB[0].precoMes - custoTutorCrianca)
confere('equilíbrio com tutor: famílias', equilibrioB[0].familias, Math.ceil(estrutura / equilibrioB[0].sobraPorFamilia))
confere('equilíbrio Plus: sobra por família', equilibrioB[1].sobraPorFamilia, precosB[1].precoMes)
confere('equilíbrio Plus: famílias', equilibrioB[1].familias, Math.ceil(estrutura / equilibrioB[1].sobraPorFamilia))

const fin = {
  versao: '2.3',
  status: 'projecao_condicional_nao_contratada',
  fonte: {
    planilha: basename(PLANILHA),
    escopo: 'Declaracao_de_Escopo_Cognita_Hub_v2.3 (1).docx',
    intervalos: {
      premissas: 'Premissas!B36:B51',
      cotas: "'Plano A - Cotas'!D13:G15",
      meta: "'Plano A - Cotas'!C20:G23",
      custoPorCrianca: "'Plano A - Cotas'!C26:C27",
      reservaDesenvolvimento: "'Plano A - Cotas'!C31:D33",
      sensibilidade: "'Plano A - Cotas'!C37:G39",
      fluxo: "'Plano A - Fluxo ano 1'!B6:L17",
      fluxoTotais: "'Plano A - Fluxo ano 1'!E18:L18",
      planoBPrecos: "'Plano B - Famílias'!D6:F7",
      planoBSimulacao: "'Plano B - Famílias'!C12:D20",
      planoBEquilibrio: "'Plano B - Famílias'!C25:D26",
    },
    geradoPor: 'scripts/extrair-financeiro.mjs',
  },
  // Planilha (Plano A - Cotas!B2 e Plano B - Famílias!B2): "Sem imposto e
  // sem taxas de pagamento nesta versão"
  semImpostosNemTaxasDePagamento: true,
  patrocinioContratado: false,
  parceriaUniversitariaFormalizada: false,
  premissas,
  cotas,
  meta: { linhas: metaLinhas, total: { valor: totValor, custoDireto: totCusto, taxa: totTaxa, criancas: totCriancas } },
  custoPorCriancaMes,
  parteDoTutorNoCustoDireto: parteTutor,
  destinoDaTaxa: {
    reserva: { ano: resAno, mes: resMes },
    desenvolvimento: { ano: devAno, mes: devMes },
    total: { ano: taxAno, mes: taxMes },
  },
  sensibilidade,
  fluxoA: { meses: mesesFluxo, totais: totaisFluxo },
  planoB: { precos: precosB, simulacao, equilibrio: equilibrioB },
}

// ── Plano A · cotas mensais (página 11) ─────────────────────────────────
// Planilha própria (Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx): cotas Angelim
// e Floresta pagas por mês, 5 ingressos por mês, ciclo de 6 meses, 6 crianças
// por tutor, bolsa e site fixos. "Caixa acumulado" = soma das sobras mensais
// (é o que o palco chama de reserva acumulada). As colunas O e P da planilha
// são cenários de referência ("receita-alvo", "1 cota por tutor") e não vão
// ao palco.
const A = lerPlanilha(PLANILHA_A)
const FA = 'Fluxo de caixa'
const PA = 'Premissas'
const ROTULOS_A = [
  'Bolsa mensal por tutor', 'Manutenção mensal do site', 'Cota Angelim', 'Cota Floresta', 'Crianças por tutor',
  'Novos ingressos por mês', 'Ciclo de aprendizagem (meses)', 'Margem de referência por tutor', 'Saldo inicial',
  'Tutores por cota Floresta', 'Crianças por cota Floresta',
]
A.intervalo(PA, 'A4:A14').forEach(([r], i) => igual(`Plano A · Premissas!A${4 + i}`, r, ROTULOS_A[i]))
const [bolsaA, siteA, angelimA, florestaA, criancasTutorA, ingressosA, cicloA, margemA, saldoInicialA, tutoresFlorestaA, criancasFlorestaA] =
  A.intervalo(PA, 'B4:B14').map((l) => l[0])
const CABECALHO_A = [
  'Mês', 'Ingressos', 'Saídas', 'Crianças ativas', 'Tutores', 'Cotas eq. previstas', 'Angelim', 'Floresta',
  'Entradas (R$)', 'Tutores (R$)', 'Site (R$)', 'Saídas (R$)', 'Saldo do mês (R$)', 'Caixa acumulado (R$)',
]
A.intervalo(FA, 'A8:N8')[0].forEach((r, i) => igual(`Plano A · '${FA}'!${String.fromCharCode(65 + i)}8`, r, CABECALHO_A[i]))
const linhasA = A.intervalo(FA, 'A9:N20')
const ingressosPorMes = linhasA.map((l) => l[1])
let ativasAnt = 0
let caixaAnt = saldoInicialA
const mesesA = linhasA.map((l, i) => {
  const [mes, ingressos, saidas, ativas, tutoresMes, cotasEq, angelim, floresta, entrada, bolsasMes, site, saida, saldo, caixaAc] = l
  const ref = (col) => `Plano A · '${FA}'!${col}${9 + i}`
  confere(ref('A'), mes, i + 1)
  confere(ref('B'), ingressos, ingressosA)
  confere(ref('C'), saidas, mes > cicloA ? ingressosPorMes[Math.max(1, mes - cicloA) - 1] : 0)
  confere(ref('D'), ativas, ingressos - saidas + ativasAnt)
  confere(ref('E'), tutoresMes, Math.ceil(ativas / criancasTutorA))
  // Floresta conta como 4 Angelim (Premissas!B13, como na fórmula da planilha).
  confere(ref('G'), angelim, Math.max(0, cotasEq - floresta * tutoresFlorestaA))
  confere(ref('I'), entrada, angelim * angelimA + floresta * florestaA)
  confere(ref('J'), bolsasMes, tutoresMes * bolsaA)
  confere(ref('K'), site, siteA)
  confere(ref('L'), saida, bolsasMes + site)
  confere(ref('M'), saldo, entrada - saida)
  confere(ref('N'), caixaAc, saldo + caixaAnt)
  ativasAnt = ativas
  caixaAnt = caixaAc
  return {
    mes, ingressos, saidas, criancasAtivas: ativas, tutores: tutoresMes, cotasEquivalentes: cotasEq, angelim, floresta,
    entrada, bolsas: bolsasMes, site, saida, saldo, caixaAcumulado: caixaAc,
  }
})
const somaA = (k) => mesesA.reduce((s, m) => s + m[k], 0)
const totaisA = {
  entrada: somaA('entrada'), bolsas: somaA('bolsas'), site: somaA('site'), saida: somaA('saida'), saldo: somaA('saldo'),
  caixaFinal: mesesA.at(-1).caixaAcumulado,
  cotasEquivalentesMes: somaA('cotasEquivalentes'),
  criancasNoAno: somaA('ingressos'),
  criancasAtivasMax: Math.max(...mesesA.map((m) => m.criancasAtivas)),
  tutoresMax: Math.max(...mesesA.map((m) => m.tutores)),
}
// Quadro-resumo do topo e linha "12 meses" da planilha.
;[['A4', 'RECEITA ANUAL'], ['E4', 'DESPESAS ANUAIS'], ['I4', 'CAIXA AO FIM DO ANO'], ['M4', 'CRIANÇAS NO ANO'], ['A22', '12 meses']]
  .forEach(([r, t]) => igual(`Plano A · '${FA}'!${r}`, A.celula(FA, r), t))
confere(`Plano A · '${FA}'!A5 receita anual`, A.celula(FA, 'A5'), totaisA.entrada)
confere(`Plano A · '${FA}'!E5 despesas anuais`, A.celula(FA, 'E5'), totaisA.saida)
confere(`Plano A · '${FA}'!I5 caixa no fim do ano`, A.celula(FA, 'I5'), totaisA.caixaFinal)
confere(`Plano A · '${FA}'!M5 crianças no ano`, A.celula(FA, 'M5'), totaisA.criancasNoAno)
confere(`Plano A · '${FA}'!I22`, A.celula(FA, 'I22'), totaisA.entrada)
confere(`Plano A · '${FA}'!J22`, A.celula(FA, 'J22'), totaisA.bolsas)
confere(`Plano A · '${FA}'!K22`, A.celula(FA, 'K22'), totaisA.site)
confere(`Plano A · '${FA}'!L22`, A.celula(FA, 'L22'), totaisA.saida)
confere(`Plano A · '${FA}'!M22`, A.celula(FA, 'M22'), totaisA.saldo)
confere(`Plano A · '${FA}'!F22`, A.celula(FA, 'F22'), totaisA.cotasEquivalentesMes)
confere('Plano A · caixa final = soma das sobras + saldo inicial', totaisA.caixaFinal, totaisA.saldo + saldoInicialA)

const planoA = {
  modelo: 'Plano A · cotas mensais Angelim e Floresta',
  status: 'projecao_condicional_nao_contratada',
  fonte: { planilha: basename(PLANILHA_A), geradoPor: 'scripts/extrair-financeiro.mjs' },
  // Premissas!A22: "Sem impostos, encargos, inadimplência, investimentos ou
  // outros custos; recebimento e pagamento no mesmo mês".
  semImpostosEncargosNemInadimplencia: true,
  patrocinioContratado: false,
  premissas: {
    bolsaMensal: bolsaA,
    siteMensal: siteA,
    cotaAngelim: angelimA,
    cotaFloresta: florestaA,
    criancasPorTutor: criancasTutorA,
    ingressosPorMes: ingressosA,
    cicloMeses: cicloA,
    margemReferenciaPorTutor: margemA,
    saldoInicial: saldoInicialA,
    tutoresPorFloresta: tutoresFlorestaA,
    criancasPorFloresta: criancasFlorestaA,
  },
  meses: mesesA,
  totais: totaisA,
}

// ── Calendário do projeto ───────────────────────────────────────────────
// Grade mensal: data (número serial) numa linha, atividade na linha de
// baixo. Dias de outros meses que aparecem na grade são ignorados.
// Atividades com ";" são duas no mesmo dia. Correções só de grafia:
const CORRECOES = {
  'Reunião com a Ruak': 'Reunião com a Ruaké',
  'VIagem para Brasilia': 'Viagem para Brasília',
  'Revisão da Analise de Risco': 'Revisão da Análise de Risco',
  'Reestruturação e otimização da arquitetura do sistema.': 'Reestruturação e otimização da arquitetura do sistema',
}
let cronograma = null
if (existsSync(CALENDARIO)) {
  const K = lerPlanilha(CALENDARIO)
  const MESES_PT = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
  igual('calendário: abas', K.abas.join('|'), MESES_PT.join('|'))
  const ano = K.celula('Janeiro', 'K5')
  const serial = (n) => new Date(Date.UTC(1899, 11, 30) + n * 864e5)
  const porDia = []
  K.abas.forEach((aba, mi) => {
    const cel = K.celulas(aba)
    for (const [ref, x] of cel) {
      const m = ref.match(/^([B-H])(\d+)$/)
      if (!m || typeof x.valor !== 'number' || x.valor < 40000) continue
      const d = serial(x.valor)
      if (d.getUTCMonth() !== mi || d.getUTCFullYear() !== ano) continue
      const t = cel.get(m[1] + (Number(m[2]) + 1))?.valor
      if (typeof t !== 'string' || !t.trim()) continue
      for (const parte of t.split(';').map((s) => s.trim()).filter(Boolean)) {
        porDia.push({ dia: d.toISOString().slice(0, 10), atividade: CORRECOES[parte] ?? parte })
      }
    }
  })
  porDia.sort((a, b) => a.dia.localeCompare(b.dia) || a.atividade.localeCompare(b.atividade))
  // Junta dias consecutivos da mesma atividade em um intervalo.
  const abertos = new Map()
  const atividades = []
  const proximo = (iso) => new Date(Date.parse(iso) + 864e5).toISOString().slice(0, 10)
  for (const { dia, atividade } of porDia) {
    const a = abertos.get(atividade)
    if (a && proximo(a.fim) === dia) { a.fim = dia; continue }
    const novo = { atividade, inicio: dia, fim: dia }
    abertos.set(atividade, novo)
    atividades.push(novo)
  }
  atividades.sort((a, b) => a.inicio.localeCompare(b.inicio) || a.atividade.localeCompare(b.atividade))
  cronograma = {
    fonte: { calendario: basename(CALENDARIO), geradoPor: 'scripts/extrair-financeiro.mjs', correcoesDeGrafia: CORRECOES },
    ano,
    atividades,
  }
} else {
  console.log(`calendário ausente (${CALENDARIO}): cronograma.json mantido como está`)
}

// ── Resultado ──────────────────────────────────────────────────────────
if (erros.length) {
  console.error(`\nA planilha não reconcilia (${erros.length}):\n - ${erros.join('\n - ')}`)
  process.exit(1)
}
const json = (o) => JSON.stringify(o, null, 2) + '\n'
const saidas = [[SAIDA_FIN, json(fin)], [SAIDA_A, json(planoA)], ...(cronograma ? [[SAIDA_CAL, json(cronograma)]] : [])]
if (SO_VERIFICAR) {
  const diferentes = saidas.filter(([p, t]) => !existsSync(p) || readFileSync(p, 'utf8') !== t).map(([p]) => p)
  if (diferentes.length) { console.error(`desatualizado: ${diferentes.join(', ')}`); process.exit(1) }
  console.log(`${saidas.map(([p]) => basename(p)).join(', ')} conferem com as fontes.`)
} else {
  for (const [p, t] of saidas) writeFileSync(p, t)
  console.log(`ok · ${saidas.map(([p]) => p.replace(ROOT, '.')).join(' · ')}`)
  console.log(`v2.3: meta ${totValor} · equilíbrio B ${equilibrioB.map((e) => e.familias).join('/')}`)
  console.log(`Plano A: receita ${totaisA.entrada} · despesas ${totaisA.saida} · caixa M1 ${mesesA[0].caixaAcumulado} → M12 ${totaisA.caixaFinal} · ${totaisA.criancasNoAno} crianças no ano`)
}
