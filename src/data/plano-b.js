// Plano B no palco (página 12): contingência com UMA fonte de receita, a
// assinatura Cognita Plus. Preço: src/scenes/finance/plano-b.json (proposta
// da equipe, não validada comercialmente). Custo: manutenção mensal da
// plataforma do Plano A (src/data/plano-a.js). Nada é digitado aqui.
// Puro (sem DOM).
//
// Premissa da simulação: as bolsas dos tutores já têm cobertura separada
// (Plano A) e NÃO entram como despesa das assinaturas. A receita vai para a
// manutenção da plataforma e o excedente para a reserva e expansão.
import PB from '../scenes/finance/plano-b.json' with { type: 'json' }
import { PREMISSAS_A } from './plano-a.js'

export { PB }

export const PLUS = PB.assinatura
export const MANUTENCAO_B = PREMISSAS_A.siteMensal

const centavos = (v) => Math.round(v * 100) / 100
// Menor número de famílias cuja mensalidade cobre o custo.
export const familiasPara = (custo, precoMes) => Math.ceil(custo / precoMes)

// Ponto de equilíbrio da manutenção da plataforma.
const n = familiasPara(MANUTENCAO_B, PLUS.precoMes)
export const EQUILIBRIO_B = { familias: n, receita: centavos(n * PLUS.precoMes), cobre: MANUTENCAO_B }

// Cenário ilustrativo de crescimento: o excedente vai para reserva e expansão.
const f = PB.cenarioIlustrativo.familias
const receita = centavos(f * PLUS.precoMes)
export const CENARIO_B = { familias: f, receita, manutencao: MANUTENCAO_B, excedente: centavos(receita - MANUTENCAO_B) }

export const PREMISSA_BOLSAS = { titulo: 'Bolsas dos tutores', linhas: ['financiadas à parte, no Plano A', 'fora desta simulação'] }
export const RESSALVA_B = 'O equilíbrio cobre a manutenção da plataforma, não a operação inteira se as bolsas deixarem de ser financiadas'
export const AVISO_B = 'Projeções condicionais · preços ainda não validados comercialmente · sem impostos nem taxas'
