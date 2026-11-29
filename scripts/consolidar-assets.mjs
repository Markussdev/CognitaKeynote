// Consolida na pasta plana `assets/` as cópias dos assets do Cognita Hub
// usados pela keynote. Lê SOMENTE de ../cognita-hub e grava SOMENTE em
// ./assets — o Hub não é alterado. Reexecutável: sobrescreve só as cópias
// listadas abaixo; os arquivos que o humano colocou em assets/ (fotos,
// logos originais) não são tocados.
//
// Usa o `sharp` já instalado no Hub (devDependency dele) para não
// adicionar uma dependência nativa pesada à keynote.
//
// Uso: node scripts/consolidar-assets.mjs

import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { existsSync, copyFileSync, statSync } from 'node:fs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '..')
const HUB = resolve(ROOT, '../cognita-hub')
const OUT = resolve(ROOT, 'assets')

const require = createRequire(resolve(HUB, 'package.json'))
const sharp = require('sharp')

// [origem relativa ao Hub, destino em assets/, largura máx. (null = copiar sem alterar)]
const LISTA = [
  // Molde contar (casca infantil real): os 8 dinossauros do tema.
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [
    `assets - Atividades/dinossauro${n === 0 ? '' : n}.png`,
    `atividade-dino-${n}.webp`,
    360,
  ]),
  // Mascotes usados pela casca do Modo Criança (pages/modo-crianca.html).
  ['public/assets/gatomatematico-sem-fundo.png', 'mascote-gato-matematico.webp', 560],
  ['public/assets/gato-plaquinha.png', 'mascote-gato-plaquinha.webp', 560],
  // Marca: ícone do produto (rail do tutor, topo da família).
  ['public/assets/logo-icon-transparent.png', 'cognita-icone.webp', 256],
  // Emblema real do molde contar (card "Experiência" do assistente).
  ['public/assets/trilha/emblemas/contar.webp', 'emblema-contar.webp', null],
]

let total = 0
for (const [src, dst, width] of LISTA) {
  const from = resolve(HUB, src)
  const to = resolve(OUT, dst)
  if (!existsSync(from)) {
    console.error(`FALTA no Hub: ${src}`)
    process.exitCode = 1
    continue
  }
  if (width == null) {
    copyFileSync(from, to)
  } else {
    await sharp(from)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 100, effort: 6 })
      .toFile(to)
  }
  const kb = statSync(to).size / 1024
  total += kb
  console.log(`${src}  →  assets/${dst}  (${kb.toFixed(1)} KB)`)
}
console.log(`\n${LISTA.length} arquivos, ${total.toFixed(0)} KB no total.`)
