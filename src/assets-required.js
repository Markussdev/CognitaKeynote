// Assets exigidos pelas cenas já implementadas. Módulo puro (sem Vite)
// para o teste tests/assets.test.mjs conferir contra o disco.
// Manter em sincronia com docs/ASSETS.md.
export const REQUIRED = [
  'cognita-logo-horizontal-trim.png',
  'cognita-icone.webp',
  'rosetas-maracaja (1).svg',
  'cforce-emblema-recorte.webp',
  'mascote-gato-matematico.webp',
  'mascote-gato-plaquinha.webp',
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => `atividade-dino-${n}.webp`),
  // Validação (autorização de imagem PENDENTE; sem o arquivo, ou com
  // ?fotos=off, a cena usa a composição textual equivalente).
  'ruaké.jpg',
  'EspaçoNatividade.jpg',
]
