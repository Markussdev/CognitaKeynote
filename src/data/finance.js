// Dados financeiros VIGENTES da keynote — modelo v2.3 (cotas de patrocínio +
// Plano B famílias). FONTE ÚNICA: src/scenes/finance/finance.json, gerado
// por scripts/extrair-financeiro.mjs a partir de
// docs/fontes/Fluxo_de_caixa_Cognita_Hub_v2.3.xlsx (ver docs/FINANCEIRO.md).
// Este módulo NÃO digita números: lê o JSON, deriva o que a planilha deriva
// e formata. Puro (sem DOM): cenas, modo defesa e testes.
//
// Os cenários B2B/B2C da v2.2 (sem tutoria própria) ficam separados em
// src/data/finance-legado.js — referência histórica, nunca o modelo vigente.
import FIN from '../scenes/finance/finance.json' with { type: 'json' }

export { FIN }

const P = FIN.premissas
export const PREMISSAS = P

// Os números dos Planos A e B não incluem impostos nem taxas de pagamento
// (planilha, abas Plano A e Plano B). Aviso obrigatório nos slides e painéis.
export const AVISO_SEM_IMPOSTOS = 'Sem impostos e sem taxas de pagamento'

// ── Plano A · meta do ano 1 ────────────────────────────────────────────
export const META = {
  valor: FIN.meta.total.valor,
  custoDireto: FIN.meta.total.custoDireto,
  taxa: FIN.meta.total.taxa,
  criancas: FIN.meta.total.criancas,
  tutores: P.tutoresNaMeta,
  linhas: FIN.meta.linhas,
}

export const cotaPorId = (id) => FIN.cotas.find((c) => c.id === id)
// Ordem de leitura do palco: da menor unidade de impacto para a estrutura.
export const COTAS = ['crianca', 'turma', 'mantenedora'].map(cotaPorId)

// Barra da captação anual (slide 9): para onde vai cada real da meta.
// Bolsas e estrutura = custo direto; reserva e desenvolvimento = taxa Cognita.
export const COMPOSICAO = [
  { id: 'bolsas', rotulo: 'Bolsas dos tutores', valor: FIN.fluxoA.totais.bolsas },
  { id: 'estrutura', rotulo: 'Estrutura', valor: FIN.fluxoA.totais.estrutura },
  { id: 'reserva', rotulo: 'Reserva', valor: FIN.destinoDaTaxa.reserva.ano },
  { id: 'desenvolvimento', rotulo: 'Desenvolvimento', valor: FIN.destinoDaTaxa.desenvolvimento.ano },
]

// Taxa Cognita: ACRÉSCIMO de 20% sobre o custo direto (não é 20% da
// captação). Metade reserva, metade desenvolvimento.
export const TAXA = {
  sobreCustoDireto: P.taxaCognita,
  valor: FIN.destinoDaTaxa.total.ano,
  reserva: FIN.destinoDaTaxa.reserva,
  desenvolvimento: FIN.destinoDaTaxa.desenvolvimento,
}

// Unidade operacional: 1 tutor, 4 crianças, 1 sessão semanal de 2 h cada.
// A meta de 50 crianças não fecha em turmas de 4: 12 tutores com bolsa
// integral e 1 com meia bolsa (2 crianças, metade das horas).
export function bolsasDaMeta(meta = P.metaCriancas, porTutor = P.criancasPorTutor) {
  const integrais = Math.floor(meta / porTutor)
  const resto = meta % porTutor
  const fracao = resto / porTutor
  return {
    integrais,
    parciais: resto ? 1 : 0,
    tutores: integrais + (resto ? 1 : 0),
    criancasNaParcial: resto,
    fracaoParcial: fracao,
    valorParcial: P.bolsaMensal * fracao,
    horasParcial: P.horasSemanaisPorTutor * fracao,
    equivalentes: meta / porTutor,
    folhaMensal: (integrais + fracao) * P.bolsaMensal,
  }
}
export const BOLSAS = bolsasDaMeta()

export const UNIDADE = {
  bolsa: P.bolsaMensal,
  horasSemana: P.horasSemanaisPorTutor,
  criancas: P.criancasPorTutor,
  sessoesSemana: P.sessoesPorSemana,
  horasSessao: P.horasPorSessao,
  custoPorCrianca: P.custoTutorPorCriancaMes,
  custoHora: P.custoHoraTutor,
}

export const CUSTO_POR_CRIANCA_MES = FIN.custoPorCriancaMes
export const PARTE_TUTOR = FIN.parteDoTutorNoCustoDireto

// ── Plano A · fluxo do ano 1 (reserva acumulada) ────────────────────────
// A reserva acumulada é a metade da taxa Cognita guardada mês a mês: não é
// lucro líquido nem saldo total do negócio.
export const FLUXO_A = FIN.fluxoA.meses.map((m) => ({ ...m, rotulo: `M${m.mes}` }))
export const RESERVA_FINAL = FIN.fluxoA.totais.reservaAcumulada

// ── Plano B · famílias (contingência) ──────────────────────────────────
const precoB = (id) => FIN.planoB.precos.find((p) => p.id === id)
const eqB = (id) => FIN.planoB.equilibrio.find((e) => e.id === id)
export const PLANO_B = {
  comTutor: precoB('tutor'),
  plus: precoB('plus'),
  equilibrioComTutor: eqB('tutor'),
  equilibrioPlus: eqB('plus'),
  simulacao: FIN.planoB.simulacao,
  estruturaMensal: P.estruturaMensal,
}

// Equilíbrio do Plano B: famílias necessárias para cobrir a ESTRUTURA mensal
// (o tutor de cada família é pago pela própria família). Antes de impostos e
// de taxas de pagamento; não cobre a operação inteira.
export function familiasParaEstrutura(sobraPorFamilia, estrutura = P.estruturaMensal) {
  return Math.ceil(estrutura / sobraPorFamilia)
}

// ── Formatação (pt-BR) ─────────────────────────────────────────────────
const brl = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const int = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
const dec1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

// "R$ 1.384,88" com espaço comum (não NBSP) para medir/comparar texto fácil.
export function reais(n, { sinal = false } = {}) {
  const s = brl.format(Math.abs(n))
  const prefixo = n < 0 ? '−R$ ' : sinal && n > 0 ? '+R$ ' : 'R$ '
  return prefixo + s
}
// "R$ 39,90" mas "R$ 399" quando inteiro (preços de tabela).
export function preco(n) {
  const r = Math.round(n * 100) / 100
  return Number.isInteger(r) ? `R$ ${int.format(r)}` : reais(r)
}
// Percentual já em pontos (3.99 → "3,99%").
export function porcento(n) {
  return `${String(n).replace('.', ',')}%`
}
// Fração → percentual inteiro (0.2 → "20%"; 0.954 → "95%").
export function pct(fracao) {
  return `${int.format(Math.round(fracao * 100))}%`
}
// "R$ 452,7 mil" · "R$ 3,1 mil" (só apresentação; o JSON guarda o exato).
export function mil(n) {
  return `R$ ${dec1.format(Math.round(n / 100) / 10)} mil`
}
// Versão curta para eixo: "R$ 5 mil".
export function milhares(n) {
  if (n === 0) return 'R$ 0'
  return `${n < 0 ? '−' : ''}R$ ${int.format(Math.abs(n) / 1000)} mil`
}
// Versão compacta para linha de resultados mensais: "+1.321", "−671".
export function compacto(n) {
  const s = int.format(Math.round(Math.abs(n)))
  return `${n < 0 ? '−' : '+'}${s}`
}
// Célula de tabela em R$ sem o prefixo (o cabeçalho diz a unidade): "−670,89".
export function valor(n) {
  return `${n < 0 ? '−' : ''}${brl.format(Math.abs(n))}`
}
// Número inteiro pt-BR: "12.804".
export function inteiro(n) {
  return int.format(n)
}
