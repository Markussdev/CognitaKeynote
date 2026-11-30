// Indicadores da Problemática (cena problem, V2) e do público-alvo (cena
// audience). Fonte: docs/FONTES.md (§1, §2, §7). Só entram no palco
// indicadores com status suficientemente verificado.
// Puro (sem DOM): usado pelas cenas, pelos testes e pelo modo defesa.

// ── Cena problem (V2) · página 2 do deck original ────────────────────
// Contexto geral da matemática no Brasil. O deck original usava PISA 2025
// (72%) e posições em ranking; AVALIACAO.md veta 2025 sem comprovação da
// divulgação oficial e FONTES.md §5 veta rankings — fica o PISA 2022,
// verificado no Inep. É contexto de estudantes de 15 anos, NÃO resultado do
// público de 5 a 9 anos (FONTES.md §7): o recorte aparece no próprio rótulo.
export const PISA_2022 = {
  id: 'pisa-2022',
  percentual: 73,
  ano: 2022,
  idade: 15,
  recorte: 'dos estudantes de 15 anos no Brasil ficaram abaixo do nível básico em matemática',
  nivel: 'nível básico = nível 2 de proficiência',
  fonte: 'PISA 2022 · Inep/OCDE',
  url: 'https://www.gov.br/inep/pt-br/centrais-de-conteudo/noticias/acoes-internacionais/divulgados-os-resultados-do-pisa-2022',
}

// Barreiras da página 2 do deck, reescritas como barreiras que PODEM surgir
// quando o ensino não considera a criança — não como características
// universais do autismo (FONTES.md §7; ROTEIRO, problem.barriers da V1:
// "enunciados, quantidade de estímulos e nível de abstração podem exigir
// estratégias diferentes de ensino"). Sem números: não há prevalência aqui.
export const BARREIRAS = [
  { id: 'abstracao', titulo: 'Abstração', desc: 'passar do concreto para o símbolo' },
  { id: 'enunciados', titulo: 'Enunciados', desc: 'linguagem longa ou ambígua' },
  { id: 'funcoes', titulo: 'Funções executivas', desc: 'muitas etapas ao mesmo tempo' },
  { id: 'generalizacao', titulo: 'Generalização', desc: 'levar o que aprendeu a outro contexto' },
  { id: 'sensorial', titulo: 'Estímulos sensoriais', desc: 'excesso de som, cor e movimento' },
]

// V2 (30/11): menos texto na tela. As barreiras aparecem como ícone +
// palavra-chave (a `desc` fica para o roteiro e a defesa). A distinção
// TEA ≠ discalculia saiu da tela junto com a palavra "discalculia" e
// ficou no roteiro (ROTEIRO.md, problem.context).
export const PROBLEMATICA = {
  lacuna: 'Lacuna na aprendizagem matemática',
  barreiras: 'Barreiras que podem surgir',
  ressalva: ['Variam de criança para criança.'],
  mensagem: { antes: 'O ensino precisa partir de ', destaque: 'cada criança', depois: '.' },
}

// ── Cena audience · página 4 do deck original ─────────────────────────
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
  { id: 'pisa-2025', motivo: 'AVALIACAO.md: não apresentar dados de 2025 sem comprovação da divulgação oficial (o deck original usava 72% e a 71ª posição)' },
  { id: 'pisa-ranking', motivo: 'FONTES.md §5: posições em ranking (65ª, 71ª) ficam fora sem conferir metodologia e empates' },
  { id: 'discalculia', motivo: 'Prevalência não confirmada em estudo primário; no palco, só a distinção TEA ≠ discalculia, sem números' },
  // pisa-2022 (73%) saiu desta lista na V2: entrou na Problemática como
  // contexto geral, com "15 anos" e o ano no rótulo (pedido da equipe).
]

const int = new Intl.NumberFormat('pt-BR')
export const fmt = (n) => int.format(n)
export const pct = (n) => `${String(n).replace('.', ',')}%`
