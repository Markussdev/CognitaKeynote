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
  // Pesquisa: fotos só com autorização (src/config/equipe.js); sem ela, a
  // cena usa as instituições, identificadas como interlocutores.
  'ruaké.jpg',
  'EspaçoNatividade.jpg',
  'ufpa.png',
  'ufpa-recorte.webp',
  'espaco-natividade-logo.webp',
  'mundosenai.jpg',
  'logo-mundosenai-recorte.webp',
  // V2: moldura institucional (abertura e encerramento) e solução.
  'Pará.jpg',
  'Brasil.jpg',
  'Selo-DLJ-1.png',
  'senai-logo-recorte.webp',
  'ODS4.png',
  'ODS10.jpg',
  // Faixa de identidade da cena audience.
  'logo-icon.webp',
]
