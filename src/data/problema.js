// Indicadores da cena problem. Fonte: docs/FONTES.md (§1, §2, §7).
// Só entram no palco indicadores com status suficientemente verificado.
// Puro (sem DOM): usado pela cena, pelos testes e, depois, pelo modo defesa.

export const BR_5A9 = {
  id: 'tea-br-age',
  percentual: 2.6,
  recorte: 'das crianças de 5 a 9 anos no Brasil têm diagnóstico declarado de TEA',
  fonte: 'IBGE · Censo Demográfico 2022',
  url: 'https://educa.ibge.gov.br/criancas/voce-sabia/23216-autismo.html',
}

export const PA_TOTAL = {
  id: 'tea-pa',
  valor: 91000,
  rotulo: '91 mil',
  recorte: 'pessoas com diagnóstico de TEA no Pará, todas as idades',
  fonte: 'IBGE · Censo Demográfico 2022',
  url: 'https://www.oliberal.com/para/para-tem-91-mil-pessoas-com-diagnostico-de-autismo-aponta-ibge-1.966964',
}

export const PA_MATRICULAS = {
  ids: ['enrollment-2020', 'enrollment-2025', 'enrollment-growth'],
  rede: 'Rede estadual do Pará',
  recorte: 'Estudantes com TEA matriculados',
  serie: [{ ano: 2020, valor: 1611 }, { ano: 2025, valor: 5345 }],
  // Percentual divulgado pela Seduc (arredondado por ela; o cálculo exato dá 231,8%).
  crescimentoDivulgado: 231,
  fonte: 'Seduc-PA · Agência Pará, 02/04/2026',
  nota: 'rede estadual, estudantes de todas as idades',
  url: 'https://www.agenciapara.com.br/noticia/76040/matriculas-de-alunos-com-autismo-na-rede-estadual-do-para-crescem-231-em-seis-anos',
}

export function crescimentoCalculado() {
  const [a, b] = PA_MATRICULAS.serie
  return ((b.valor - a.valor) / a.valor) * 100
}

export function multiplicador() {
  const [a, b] = PA_MATRICULAS.serie
  return b.valor / a.valor
}

// Fora do palco por decisão de verificação (FONTES.md §1, §5, §7;
// AVALIACAO.md). Registrados para a defesa e para revisão humana.
export const EXCLUIDOS = [
  { id: 'tea-pa-age', motivo: '13.413 de 5 a 9 anos no Pará: reprodução intermediária da tabela SIDRA 10145; FONTES pede conferir antes do palco' },
  { id: 'tea-pa-share', motivo: '~45% do Norte: aproximação de imprensa regional' },
  { id: 'pisa-2025', motivo: 'AVALIACAO.md: não apresentar dados de 2025 sem comprovação da divulgação oficial' },
  { id: 'pisa-2022', motivo: 'Verificado, mas é contexto de estudantes de 15 anos; FONTES marca como opcional — omitido para não diluir o recorte 5–9' },
  { id: 'discalculia', motivo: 'Prevalência não confirmada em estudo primário; TEA e discalculia são condições distintas' },
]

const int = new Intl.NumberFormat('pt-BR')
export const fmt = (n) => int.format(n)
export const pct = (n) => `${String(n).replace('.', ',')}%`
