// Módulo de cada cena por ID. Na V2 (com o financeiro v2.3), todas as 13
// cenas têm módulo próprio; o placeholder só aparece se uma cena nova entrar no
// catálogo antes de ser construída.
import { CATALOG } from './catalog.js'
import { placeholderScene } from './placeholder.js'
import intro from './intro/index.js'
import problem from './problem/index.js'
import validation from './validation/index.js'
import audience from './audience/index.js'
import solution from './solution/index.js'
import innovation from './innovation/index.js'
import product from './product/index.js'
import applicability from './applicability/index.js'
import finance from './finance/index.js'
import risks from './finance/riscos.js'
import planA from './finance/plano-a.js'
import planB from './finance/plano-b.js'
import closing from './closing/index.js'

const IMPLEMENTED = { intro, problem, validation, audience, solution, innovation, product, applicability, finance, risks, 'plan-a': planA, 'plan-b': planB, closing }

export const REGISTRY = Object.fromEntries(
  CATALOG.map((s) => [s.id, IMPLEMENTED[s.id] || placeholderScene(s.id)]),
)
