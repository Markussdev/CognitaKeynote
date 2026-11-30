// Módulo de cada cena por ID. Cenas ainda não construídas usam o
// placeholder; trocar pela implementação real quando aprovada.
import { CATALOG } from './catalog.js'
import { placeholderScene } from './placeholder.js'
import intro from './intro/index.js'
import problem from './problem/index.js'
import validation from './validation/index.js'
import innovation from './innovation/index.js'
import product from './product/index.js'
import applicability from './applicability/index.js'
import finance from './finance/index.js'

const IMPLEMENTED = { intro, problem, validation, innovation, product, applicability, finance }

export const REGISTRY = Object.fromEntries(
  CATALOG.map((s) => [s.id, IMPLEMENTED[s.id] || placeholderScene(s.id)]),
)
