// Trechos PUROS copiados de cognita-hub/js/pages/tutor/sessoes.js
// (commit cccb0e6 + alterações locais não commitadas do humano em
// 29/11/2026 — estes trechos são idênticos nas duas versões).
// A devolutiva para a família no Hub é composta deterministicamente a
// partir das respostas do passo 2 (sem IA) e o tutor revisa. A keynote usa
// a MESMA função, então o texto mostrado é o que o produto geraria.
//
// Limitação real registrada no Hub (TODO wiring:sessions): participação,
// apoio e resultado ainda NÃO são persistidos como colunas — hoje só
// alimentam a composição da devolutiva. A keynote não deve apresentá-los
// como dado estruturado salvo.

export const PARTICIPACAO_OPTS = [
  { val: 'bem', label: 'Participou bem' },
  { val: 'oscilou', label: 'Oscilou durante a atividade' },
  { val: 'incentivo', label: 'Precisou de incentivo' },
  { val: 'nao_quis', label: 'Não quis participar' },
]
export const APOIO_OPTS = [
  { val: 'autonomia', label: 'Fez com autonomia' },
  { val: 'pouco', label: 'Pouco apoio' },
  { val: 'frequente', label: 'Apoio frequente' },
  { val: 'nao_concluiu', label: 'Não foi possível concluir' },
]
export const RESULTADO_OPTS = [
  { val: 'avancou', label: 'Avançou' },
  { val: 'manteve', label: 'Manteve o que já sabia' },
  { val: 'dificuldade', label: 'Teve dificuldade' },
  { val: 'retomar', label: 'Ficou para retomar' },
]

export const COMO_ENCERROU_LABEL = {
  crianca_concluiu: 'Concluída',
  adulto_encerrou: 'Encerrada pelo adulto',
  pausa: 'Pausada',
  recusa: 'Recusada',
}

export function formatDuracaoAprox(segundos) {
  if (!segundos) return null
  if (segundos < 60) return `${segundos}s`
  return `${Math.round(segundos / 60)} min`
}

export function fraseAtividades(titulos) {
  if (!titulos.length) return 'da sessão de hoje'
  if (titulos.length === 1) return `da atividade "${titulos[0]}"`
  if (titulos.length === 2) return `das atividades "${titulos[0]}" e "${titulos[1]}"`
  return `das ${titulos.length} atividades de hoje`
}

export function composeFamilySummary({ nome, atividadeFrase, participacao, apoio, resultado }) {
  const primeira = {
    bem: `${nome} participou bem ${atividadeFrase}.`,
    oscilou: `${nome} participou ${atividadeFrase}, alternando momentos de mais e menos envolvimento.`,
    incentivo: `${nome} precisou de incentivo para participar ${atividadeFrase}.`,
    nao_quis: `${nome} não quis participar ${atividadeFrase} desta vez — tudo bem, isso também faz parte do processo.`,
  }[participacao] || `${nome} participou ${atividadeFrase}.`

  const segunda = participacao === 'nao_quis' ? '' : ({
    autonomia: 'Fez as propostas com autonomia.',
    pouco: 'Precisou de pouco apoio pelo caminho.',
    frequente: 'Contou com apoio frequente do tutor.',
    nao_concluiu: 'Não foi possível concluir a proposta desta vez.',
  }[apoio] || '')

  const terceira = {
    avancou: 'Avançou no que estava sendo trabalhado.',
    manteve: 'Manteve o que já vinha construindo.',
    dificuldade: 'Encontrou dificuldade em alguns pontos, que vamos retomar com calma.',
    retomar: 'A atividade ficou para ser retomada no próximo encontro.',
  }[resultado] || ''

  return [primeira, segunda, terceira].filter(Boolean).join(' ')
}
