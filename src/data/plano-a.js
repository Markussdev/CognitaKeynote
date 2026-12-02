// Plano A no palco (página 11) e no fluxo da defesa (tela 1.1): cotas
// mensais Angelim e Floresta. FONTE: src/scenes/finance/fluxo-plano-a.json,
// gerado de Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx (02/12/2026) por
// scripts/extrair-financeiro.mjs. Nada é digitado aqui.
//
// As páginas 9 e 12 e as demais telas financeiras da defesa seguem no modelo
// v2.3 (src/data/finance.js) até serem migradas — divergência registrada em
// docs/FINANCEIRO.md. Puro (sem DOM).
import PA from '../scenes/finance/fluxo-plano-a.json' with { type: 'json' }
import { PREMISSAS as P23 } from './finance.js'

export { PA }
export const PREMISSAS_A = PA.premissas
export const MESES_A = PA.meses.map((m) => ({ ...m, rotulo: `M${m.mes}` }))
export const TOTAIS_A = PA.totais
export const CAIXA_FINAL_A = PA.totais.caixaFinal

// Carga semanal do tutor: 6 crianças × 1 sessão × 2 h por semana (formato
// de sessão da v2.3) = 12 h.
export const HORAS_SEMANAIS_A = PREMISSAS_A.criancasPorTutor * P23.sessoesPorSemana * P23.horasPorSessao

// Cota Floresta = 4 Angelim em receita e 4 tutores ⇒ 1 Angelim = 1 tutor
// (é também o cenário "uma Angelim por tutor ativo" da planilha).
const ANGELIM_POR_FLORESTA = PREMISSAS_A.cotaFloresta / PREMISSAS_A.cotaAngelim
export const COTAS_A = [
  { id: 'angelim', nome: 'Cota Angelim', precoMes: PREMISSAS_A.cotaAngelim, tutores: PREMISSAS_A.tutoresPorFloresta / ANGELIM_POR_FLORESTA },
  { id: 'floresta', nome: 'Cota Floresta', precoMes: PREMISSAS_A.cotaFloresta, tutores: PREMISSAS_A.tutoresPorFloresta, criancas: PREMISSAS_A.criancasPorFloresta },
]

// Universidades: estágio remunerado com repasse financeiro, ainda proposta
// (não formalizada). Texto único para o diagrama dos Planos A e B.
export const UNIVERSIDADES = {
  titulo: 'UFPA · UEPA',
  papel: 'tutores em estágio remunerado',
  status: 'proposta · com repasse financeiro',
}

// Premissas!A22 da planilha.
export const AVISO_A = 'Sem impostos, encargos nem inadimplência'
