// Estado do modo defesa — SEPARADO do estado do pitch. Puro (sem DOM),
// testado em tests/defesa.test.mjs.
//
//   { active: boolean, live: telaId | null }
//     active=false  → pitch normal (a defesa não interfere em nada);
//     active=true, live=null → "repouso": o telão mostra o encerramento;
//     active=true, live=id   → a tela `id` cobre o palco.
//
// O pitch nunca é alterado por este modelo. Regras:
//   - entrar só no encerramento (última batida) e se a defesa estiver
//     habilitada (?defesa=off desliga);
//   - sair é sempre permitido e volta ao encerramento;
//   - exibir só telas de painéis prontos; painéis reservados nunca vão ao
//     telão;
//   - comandos repetidos são inofensivos (mesmo estado → changed=false).
import { TELAS, painelPorNumero } from './catalogo.js'

export const INICIAL = Object.freeze({ active: false, live: null })

const ok = (prev, state) => ({ ok: true, state, changed: prev.active !== state.active || prev.live !== state.live })
const recusa = (state, reason) => ({ ok: false, state, changed: false, reason })

export function reduce(state, cmd, { atEnd = false, enabled = true } = {}) {
  const ordem = TELAS.map((t) => t.id)
  switch (cmd?.type) {
    case 'enter':
      if (state.active) return ok(state, state)
      if (!enabled) return recusa(state, 'desabilitada')
      if (!atEnd) return recusa(state, 'fora-do-encerramento')
      return ok(state, { active: true, live: null })
    case 'exit':
      return ok(state, INICIAL)
    case 'rest':
      if (!state.active) return recusa(state, 'inativa')
      return ok(state, { active: true, live: null })
    case 'show': {
      if (!state.active) return recusa(state, 'inativa')
      if (!ordem.includes(cmd.tela)) return recusa(state, 'tela-indisponivel')
      return ok(state, { active: true, live: cmd.tela })
    }
    case 'step': {
      if (!state.active) return recusa(state, 'inativa')
      const i = state.live ? ordem.indexOf(state.live) : -1
      const j = cmd.delta > 0 ? Math.min(ordem.length - 1, i + 1) : i - 1
      // Voltar da primeira tela (ou do repouso) leva ao repouso; nunca dá a volta.
      return ok(state, { active: true, live: j >= 0 ? ordem[j] : null })
    }
    case 'painel': {
      if (!state.active) return recusa(state, 'inativa')
      const p = painelPorNumero(cmd.n)
      if (!p) return recusa(state, 'painel-inexistente')
      if (p.status !== 'pronto' || !p.telas.length) return recusa(state, 'painel-reservado')
      return ok(state, { active: true, live: p.telas[0].id })
    }
    default:
      return recusa(state, 'comando-desconhecido')
  }
}

export const MOTIVOS = {
  'desabilitada': 'Modo defesa desligado nesta sessão (?defesa=off).',
  'fora-do-encerramento': 'Disponível só no encerramento do pitch. No telão: End.',
  'inativa': 'Entre no modo defesa primeiro.',
  'tela-indisponivel': 'Tela não disponível.',
  'painel-inexistente': 'Painel inexistente.',
  'painel-reservado': 'Painel reservado: ainda não vai ao telão.',
  'comando-desconhecido': 'Comando desconhecido.',
}

// Estado persistido por aba (sessionStorage) para sobreviver a um reload do
// palco. Valida o que lê: dado corrompido ou tela que não existe mais volta
// ao estado inicial.
export function restaurar(raw) {
  try {
    const s = JSON.parse(raw)
    if (!s || s.active !== true) return INICIAL
    const live = TELAS.some((t) => t.id === s.live) ? s.live : null
    return { active: true, live }
  } catch {
    return INICIAL
  }
}
