// Módulo de cada cena por ID. Cenas ainda não construídas usam o
// placeholder. Na transição para a V2, cenas que reaproveitam um módulo da
// V1 sob IDs novos passam pela ponte (shared/ponte-v1.js).
import { CATALOG } from './catalog.js'
import { placeholderScene } from './placeholder.js'
import { ponteV1 } from './shared/ponte-v1.js'
import intro from './intro/index.js'
import problem from './problem/index.js'
import validation from './validation/index.js'
import audience from './audience/index.js'
import innovation from './innovation/index.js'
import product from './product/index.js'
import applicability from './applicability/index.js'
import finance from './finance/index.js'

const IMPLEMENTED = {
  intro,
  problem,
  validation,
  audience,
  innovation,
  product,
  applicability,
  finance,
  costs: ponteV1('costs', finance, { 'costs.plan': 'finance.costs' }),
  cashflow: ponteV1('cashflow', finance, { 'cashflow.year1': 'finance.cash' }),
}

export const REGISTRY = Object.fromEntries(
  CATALOG.map((s) => [s.id, IMPLEMENTED[s.id] || placeholderScene(s.id)]),
)
