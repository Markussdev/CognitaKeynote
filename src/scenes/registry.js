// Módulo de cada cena por ID. Cenas ainda não construídas usam o
// placeholder; trocar pela implementação real quando aprovada.
import { CATALOG } from './catalog.js'
import { placeholderScene } from './placeholder.js'
import applicability from './applicability/index.js'

const IMPLEMENTED = { applicability }

export const REGISTRY = Object.fromEntries(
  CATALOG.map((s) => [s.id, IMPLEMENTED[s.id] || placeholderScene(s.id)]),
)
