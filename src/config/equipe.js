// ─────────────────────────────────────────────────────────────────────
// DADOS DA EQUIPE — ÚNICO LUGAR A EDITAR
// ─────────────────────────────────────────────────────────────────────
// A abertura (e o encerramento) leem daqui. Nenhum nome é inventado: com
// as listas vazias, a abertura simplesmente não mostra a linha da equipe.
//
// Exemplo:
//   integrantes: [{ nome: 'Fulana de Tal' }, { nome: 'Ciclano Silva' }],
//   tecnico: { nome: 'Beltrana Souza', papel: 'Técnica' },

export const EQUIPE = {
  nome: 'C-FORCE',
  cidade: 'Belém, Pará',
  integrantes: [],
  tecnico: null,
  // Encerramento. Texto da página 12 do deck original; troque por
  // 'Obrigado pela atenção!' se for o caso de quem encerra.
  agradecimento: 'Obrigada pela atenção!',
}

// ─────────────────────────────────────────────────────────────────────
// AUTORIZAÇÃO DE IMAGEM DAS FOTOGRAFIAS
// ─────────────────────────────────────────────────────────────────────
// Uma foto só vai ao telão quando estiver marcada `true` aqui (autorização
// confirmada pela equipe). Enquanto estiver `false`, a cena usa a
// composição sem foto. Na URL:
//   ?fotos=off → nunca mostra fotos (contingência);
//   ?fotos=on  → mostra todas, SÓ para prévia de ensaio.
export const FOTOS_AUTORIZADAS = {
  'ruaké.jpg': true,             // foto coletiva, reunião Ruaké/UFPA (16/09)
  'EspaçoNatividade.jpg': true,  // reunião online com a psicopedagoga (19/11)
  'mundosenai.jpg': true,        // equipe na demonstração do Mundo SENAI
}

// Linha da equipe na abertura: "Ana · Bia · Caio — Técnico: Davi".
// Devolve '' quando não há nomes (nada aparece no palco).
export function linhaEquipe(equipe = EQUIPE) {
  const nomes = (equipe.integrantes || []).map((p) => p.nome).filter(Boolean)
  const tec = equipe.tecnico?.nome ? `${equipe.tecnico.papel || 'Técnico'}: ${equipe.tecnico.nome}` : ''
  return [nomes.join(' · '), tec].filter(Boolean).join('  —  ')
}

export function modoFotos(search = typeof location === 'undefined' ? '' : location.search) {
  const v = new URLSearchParams(search).get('fotos')
  return v === 'off' || v === 'on' ? v : 'autorizadas'
}

export function fotoNoTelao(arquivo, search) {
  const modo = modoFotos(search)
  if (modo === 'off') return false
  if (modo === 'on') return true
  return FOTOS_AUTORIZADAS[arquivo] === true
}
