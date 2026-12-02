// Cronograma do projeto (modo defesa, tela 1.7). FONTE: src/data/cronograma.json,
// gerado de "Calendário - CFORCE.xlsx" por scripts/extrair-financeiro.mjs
// (só grafia corrigida, registrada no JSON). Este módulo só agrupa as
// atividades em trilhas para leitura — não cria datas nem atividades.
// Puro (sem DOM).
import CAL from './cronograma.json' with { type: 'json' }

export { CAL }

// Trilhas por palavra-chave do texto da planilha. Ordem importa: a primeira
// que casar vence.
export const TRILHAS = [
  { id: 'escola', titulo: 'Calendário escolar', re: /^(Férias|Provas Escolares|Retorno das aulas)$/ },
  { id: 'desafio', titulo: 'Pesquisa e desafio', re: /Mentoria|Banca|Ruaké|Apresenta|Falas|Entregas|Viagem|Pós-feedback/ },
  { id: 'gestao', titulo: 'Gestão e planejamento', re: /Ata \d|TAP|Cronograma|Orçamento|Modelo Financeiro|Risco|^Revisão$|Últimos Ajustes/ },
  { id: 'produto', titulo: 'Produto', re: /./ },
]
export const trilhaDe = (atividade) => TRILHAS.find((t) => t.re.test(atividade)).id

const dm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
// "02/06" · "03–08/06" · "19/06–03/08"
export function periodo({ inicio, fim }) {
  if (inicio === fim) return dm(inicio)
  return inicio.slice(5, 7) === fim.slice(5, 7) ? `${inicio.slice(8, 10)}–${dm(fim)}` : `${dm(inicio)}–${dm(fim)}`
}

// Junta ocorrências da mesma atividade (ex.: "Revisão do TAP" em 06 e 08/10)
// numa linha, e as atas de monitoramento numa linha só.
export function linhasDaTrilha(id, atividades = CAL.atividades) {
  const itens = atividades.filter((a) => trilhaDe(a.atividade) === id)
  const atas = itens.filter((a) => /^Ata \d/.test(a.atividade))
  const out = []
  for (const a of itens) {
    if (atas.includes(a)) continue
    const igual = out.find((o) => o.atividade === a.atividade)
    if (igual) { igual.periodos.push(a); continue }
    out.push({ atividade: a.atividade, inicio: a.inicio, periodos: [a] })
  }
  if (atas.length) {
    out.push({ atividade: `Atas de monitoramento 1 a ${atas.length}`, inicio: atas[0].inicio, periodos: atas, intervalo: true })
  }
  return out
    .sort((x, y) => x.inicio.localeCompare(y.inicio))
    .map((o) => ({ atividade: o.atividade, inicio: o.inicio, quando: quandoDe(o.periodos, o.intervalo) }))
}

// "06 e 08/10" (mesmo mês) · "22/09 e 25–26/11" · "29/08 a 21/11" (atas).
export function quandoDe(periodos, intervalo = false) {
  if (intervalo) return `${dm(periodos[0].inicio)} a ${dm(periodos.at(-1).fim)}`
  if (periodos.length === 1) return periodo(periodos[0])
  const mes = periodos[0].inicio.slice(5, 7)
  if (periodos.every((p) => p.inicio.slice(5, 7) === mes && p.fim.slice(5, 7) === mes)) {
    const dias = periodos.map((p) => (p.inicio === p.fim ? p.inicio.slice(8, 10) : `${p.inicio.slice(8, 10)}–${p.fim.slice(8, 10)}`))
    return `${dias.slice(0, -1).join(', ')} e ${dias.at(-1)}/${mes}`
  }
  return periodos.map(periodo).join(' e ')
}

export const MARCOS = {
  inicio: CAL.atividades[0],
  fim: CAL.atividades.at(-1),
}
