// O que a cena innovation (V2) mostra de cada alternativa e do recorte.
// Puro (sem o manifesto do Vite): usado pela composição e pelos testes.
import { POSICIONAMENTO } from '../../data/concorrentes.js'

// Resumo por alternativa: ênfase em uma linha + o índice do mérito
// documentado que aparece no palco (os outros ficam para a defesa).
export const RESUMO_ALTERNATIVAS = {
  Matific: { icone: 'matematica', enfase: 'Matemática adaptativa', merito: 1 },
  Jade: { icone: 'inclusiva', enfase: null, merito: 2 },
  'Tutoria particular': { icone: 'mediacao', enfase: null, merito: 0 },
}

// Os quatro elementos do recorte (POSICIONAMENTO), com o ícone de cada um.
export function elementosDoRecorte() {
  const [mat, criancas, mediacao] = POSICIONAMENTO.eixos
  return [
    { icone: 'matematica', texto: mat },
    { icone: 'crianca', texto: criancas },
    { icone: 'mediacao', texto: mediacao.replace(/ no centro$/, '') },
    { icone: 'escola', texto: POSICIONAMENTO.acesso },
  ]
}
