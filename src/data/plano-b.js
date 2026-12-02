// Plano B no palco (página 12): contingência para quando os patrocínios não
// bastam; pode coexistir com o Plano A. Preços: src/scenes/finance/plano-b.json
// (propostas da equipe, não validadas comercialmente). Custos: premissas do
// Plano A (src/data/plano-a.js). Nada é digitado aqui. Puro (sem DOM).
//
// Custo operacional modelado = capacidade máxima do Plano A (5 tutores com
// bolsa + manutenção da plataforma), sem impostos, encargos nem taxas.
import PB from '../scenes/finance/plano-b.json' with { type: 'json' }
import { PREMISSAS_A, TOTAIS_A } from './plano-a.js'

export { PB }

const precoDe = (id) => PB.precos.find((p) => p.id === id)
export const ACOMPANHADO = precoDe('acompanhado')
export const PLUS = precoDe('plus')

export const CUSTO_B = {
  tutores: TOTAIS_A.tutoresMax,
  bolsa: PREMISSAS_A.bolsaMensal,
  folha: TOTAIS_A.tutoresMax * PREMISSAS_A.bolsaMensal,
  plataforma: PREMISSAS_A.siteMensal,
  operacional: TOTAIS_A.tutoresMax * PREMISSAS_A.bolsaMensal + PREMISSAS_A.siteMensal,
  capacidade: TOTAIS_A.criancasAtivasMax,
}

// Menor número de famílias cuja mensalidade cobre o custo.
export const familiasPara = (custo, precoMes) => Math.ceil(custo / precoMes)

const n1 = familiasPara(CUSTO_B.operacional, ACOMPANHADO.precoMes)
const n2 = familiasPara(CUSTO_B.plataforma, PLUS.precoMes)
export const EQUILIBRIO_B = {
  // Só famílias com acompanhamento: cobrem o custo operacional modelado.
  acompanhado: { familias: n1, receita: n1 * ACOMPANHADO.precoMes, cobre: CUSTO_B.operacional },
  // Só famílias Plus: cobrem exclusivamente a manutenção da plataforma.
  plus: { familias: n2, receita: Math.round(n2 * PLUS.precoMes * 100) / 100, cobre: CUSTO_B.plataforma },
}

export const AVISO_B = 'Preços propostos, ainda não validados comercialmente · simulação sem impostos, encargos nem taxas'
