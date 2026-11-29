// Manifesto central de assets. Estratégia única (CLAUDE.md §7): a pasta
// plana `assets/` na raiz da keynote é importada pelo Vite via
// import.meta.glob — em dev é servida direto; no build cada arquivo vira
// dist/assets/<nome>-<hash>.<ext>. Não existe `public/`; não há fetch
// externo. Para usar um asset: `asset('nome-do-arquivo.ext')`.
//
// Faltando um arquivo exigido, `asset()` lança erro com o nome — o teste
// tests/assets.test.mjs confere a lista REQUIRED contra o disco.

import { REQUIRED } from './assets-required.js'

const files = import.meta.glob('../assets/*', { eager: true, query: '?url', import: 'default' })

const byName = {}
for (const [path, url] of Object.entries(files)) {
  byName[path.slice(path.lastIndexOf('/') + 1)] = url
}

export function asset(name) {
  const url = byName[name]
  if (!url) throw new Error(`[assets] arquivo ausente em assets/: ${name}`)
  return url
}

export function hasAsset(name) {
  return name in byName
}

export { REQUIRED }

export function missingAssets() {
  return REQUIRED.filter((n) => !(n in byName))
}

// Tema "dinossauros" do molde contar, na mesma ordem do Hub
// (dinossauro.png, dinossauro1.png … dinossauro7.png).
export function temasContar() {
  return { dinossauros: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => asset(`atividade-dino-${n}.webp`)) }
}
