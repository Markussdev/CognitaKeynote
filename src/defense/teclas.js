// Teclas do palco quando a defesa está em jogo. Puro (testado).
//
// Fora da defesa só o D importa (entrar, se estiver no encerramento); todas
// as outras teclas continuam com o pitch. Dentro da defesa o teclado do
// pitch fica suspenso e vale esta tabela — é também a NAVEGAÇÃO DE
// EMERGÊNCIA quando a segunda janela (central) não está disponível: exibe
// na hora, sem prévia.
//
//   D            sai da defesa (volta ao encerramento)
//   1 2 4        primeira tela do painel (3, 5 e 6 estão reservados)
//   → PageDown   próxima tela          ← PageUp  tela anterior
//   Esc 0 Home   repouso (encerramento visível); Esc também tira a tela preta
//   B .          tela preta            F         tela cheia

export function comandoDaTecla(key, { active }) {
  if (key === 'd' || key === 'D') return { type: active ? 'exit' : 'enter' }
  if (!active) return null
  switch (key) {
    case 'ArrowRight': case 'PageDown': case ' ': case 'Spacebar': return { type: 'step', delta: 1 }
    case 'ArrowLeft': case 'PageUp': return { type: 'step', delta: -1 }
    case 'Escape': return { type: 'rest', clearBlackout: true }
    case 'Home': case '0': return { type: 'rest' }
    case 'b': case 'B': case '.': return { type: 'blackout' }
    case 'f': case 'F': return { type: 'fullscreen' }
    default:
      if (/^[1-9]$/.test(key)) return { type: 'painel', n: Number(key) }
      return null
  }
}

// Teclas que um passador repete (tecla segurada nunca navega).
export const TECLAS_DE_PASSO = new Set(['ArrowRight', 'PageDown', ' ', 'Spacebar', 'ArrowLeft', 'PageUp'])
