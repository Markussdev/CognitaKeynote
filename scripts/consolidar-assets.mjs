// Consolida na pasta plana `assets/` as cópias dos assets do Cognita Hub
// usados pela keynote. Lê SOMENTE de ../cognita-hub e grava SOMENTE em
// ./assets — o Hub não é alterado. Reexecutável: sobrescreve só as cópias
// listadas abaixo; os arquivos que o humano colocou em assets/ (fotos,
// logos originais) não são tocados.
//
// Usa o `sharp` já instalado no Hub (devDependency dele) para não
// adicionar uma dependência nativa pesada à keynote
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

// [origem relativa ao Hub (ou `keynote:` + caminho na keynote), destino em
//  assets/, largura máx. (null = copiar sem alterar), opções]
const LISTA = [
  // Molde contar (casca infantil real): os 8 dinossauros do tema
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [
    `assets - Atividades/dinossauro${n === 0 ? '' : n}.png`,
    `atividade-dino-${n}.webp`,
    360,
  ]),
  // Mascotes usados pela casca do Modo Criança (pages/modo-crianca.html)
  ['public/assets/gatomatematico-sem-fundo.png', 'mascote-gato-matematico.webp', 560],
  ['public/assets/gato-plaquinha.png', 'mascote-gato-plaquinha.webp', 560],
  // Marca: ícone do produto (rail do tutor, topo da família)
  ['public/assets/logo-icon-transparent.png', 'cognita-icone.webp', 256],
  // Emblema real do molde contar (card "Experiência" do assistente)
  ['public/assets/trilha/emblemas/contar.webp', 'emblema-contar.webp', null],
  // Emblema da C-FORCE recortado (sem a margem transparente) em alta
  // resolução, para a abertura. O original 1254×1254 continua em assets/
  ['public/assets/brand/cforce-emblema.png', 'cforce-emblema-recorte.webp', 640, { trim: true }],
  // V2: logos que a equipe colocou em assets/ (originais preservados)
  // SENAI oficial (caixa azul, letras brancas) sem a margem transparente
  ['keynote:assets/senai1.png', 'senai-logo-recorte.webp', 520, { trim: true }],
  // Espaço Natividade: o original tem 2428 px e 920 KB
  ['keynote:assets/Espaco_Natividade.png', 'espaco-natividade-logo.webp', 640, { trim: true }],
  // Mundo SENAI: o PNG tem margem transparente larga (selo da Pesquisa)
  ['keynote:assets/logo-mundosenai.png', 'logo-mundosenai-recorte.webp', 400, { trim: true }],
  // UFPA: brasão sem a margem transparente (selo da Pesquisa)
  ['keynote:assets/ufpa.png', 'ufpa-recorte.webp', 240, { trim: true }],
]

let total = 0
for (const [src, dst, width, opts = {}] of LISTA) {
  const from = src.startsWith('keynote:') ? resolve(ROOT, src.slice(8)) : resolve(HUB, src)
  const to = resolve(OUT, dst)
  if (!existsSync(from)) {
    console.error(`FALTA na origem: ${src}`)
    process.exitCode = 1
    continue
  }
  if (width == null) {
    copyFileSync(from, to)
  } else {
    let img = sharp(from)
    if (opts.trim) {
      // Recorte pela transparência (o trim do sharp compara cor, não alfa).
      const { data, info } = await sharp(from).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
      let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1
      for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
          if (data[(y * info.width + x) * 4 + 3] > 8) {
            if (x < x0) x0 = x
            if (x > x1) x1 = x
            if (y < y0) y0 = y
            if (y > y1) y1 = y
          }
        }
      }
      img = sharp(from).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    }
    await img
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 100, effort: 6 })
      .toFile(to)
  }
  const kb = statSync(to).size / 1024
  total += kb
  console.log(`${src}  →  assets/${dst}  (${kb.toFixed(1)} KB)`)
}
console.log(`\n${LISTA.length} arquivos, ${total.toFixed(0)} KB no total.`)
