// Registro das telas de defesa: id → construtor estático. Usado pelo palco
// e pela prévia da central (a mesma peça nos dois lugares).
import './paineis.css'
import { TELAS, telaPorId } from '../catalogo.js'
import * as fin from './financeiro.js'
import * as risk from './riscos.js'
import * as comp from './concorrentes.js'

const CONSTRUTORES = {
  'fin.fluxo': fin.fluxo,
  'fin.cotas': fin.cotas,
  'fin.tutor': fin.tutor,
  'fin.sensibilidade': fin.sensibilidade,
  'fin.planob': fin.planoB,
  'fin.limites': fin.limites,
  'fin.cronograma': fin.cronograma,
  'fin.legado': fin.legado,
  'risk.matriz': risk.matriz,
  'risk.dependencias': risk.dependencias,
  'risk.operacao': risk.operacao,
  'risk.demais': risk.demais,
  'comp.alternativas': comp.alternativas,
  'comp.matriz': comp.matriz,
  'comp.posicionamento': comp.posicionamento,
  'comp.fontes': comp.fontes,
}

// Toda tela do catálogo precisa de construtor (e vice-versa).
const faltando = TELAS.filter((t) => !CONSTRUTORES[t.id]).map((t) => t.id)
const sobrando = Object.keys(CONSTRUTORES).filter((id) => !telaPorId(id))
if (faltando.length || sobrando.length) console.error('[defesa] catálogo e construtores divergem', { faltando, sobrando })

export function criarTela(id) {
  const tela = telaPorId(id)
  const construir = CONSTRUTORES[id]
  if (!tela || !construir) throw new Error(`[defesa] tela desconhecida: ${id}`)
  return construir(tela)
}

export const IDS_CONSTRUIDOS = Object.keys(CONSTRUTORES)
