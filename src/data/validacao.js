// Evidências da cena validation. Fonte: docs/VALIDACAO.md v0.2 (§1–§5).
// Puro (sem DOM): usado pela cena, pelos testes e, depois, pelo modo defesa.
//
// Regras (VALIDACAO.md §7): nenhuma citação literal atribuída a entrevistado;
// nenhuma contagem de participantes; orientação de especialistas ≠ teste
// com crianças; Mundo SENAI = demonstração pública, não evidência de
// aprendizagem. Autorização de imagem: PENDENTE para todas as fotos (não
// presumida) — `?fotos=off` troca as fotos pela composição textual.

export const RUAKE = {
  instituicao: 'Ruaké · UFPA',
  interlocutores: 'Professores e pesquisadores',
  formato: 'Reunião presencial',
  data: '16/09/2026',
  inicio: { h: 14, m: 30 },
  fim: { h: 17, m: 50 },
  previstoMin: 30,
  foto: {
    arquivo: 'ruaké.jpg',
    descricao: 'Foto coletiva da reunião',
    autorizacao: 'pendente',
  },
}

export function duracaoMin({ inicio, fim }) {
  return fim.h * 60 + fim.m - (inicio.h * 60 + inicio.m)
}

export function formatHora({ h, m }) {
  return `${h}h${String(m).padStart(2, '0')}`
}

export function formatDuracao(min) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`
}

// learning1 — evolução da concepção (representação conceitual do registro
// estratégico da reunião; não é a interface do produto).
export const EVOLUCAO = {
  titulo: 'Evolução da concepção pedagógica',
  antes: { rotulo: 'Antes', descricao: 'Atividades relativamente padronizadas', passos: ['Atividade pronta', 'Resposta', 'Progresso'] },
  depois: { rotulo: 'Depois', descricao: 'Ciclo centrado na criança, com o adulto mediador' },
  aprendizados: ['Pessoa antes do diagnóstico', 'O adulto faz parte do processo'],
  fonte: 'Síntese do registro da reunião Ruaké/UFPA · representação conceitual',
}

export const NATIVIDADE = {
  instituicao: 'Espaço Natividade',
  interlocutor: 'Psicopedagoga',
  formato: 'Reunião online',
  data: '19/11/2026',
  fonte: 'Relato da equipe',
  // Síntese em palavras-chave, não citação (VALIDACAO.md §3).
  recomendacoes: ['Clareza', 'Pausas', 'Acompanhamento'],
  foto: {
    arquivo: 'EspaçoNatividade.jpg',
    descricao: 'Captura da reunião online',
    // Recorte (px da imagem 1600×899): mantém a tela compartilhada e os
    // dois participantes; exclui o código da sala, a hora, o aviso
    // "meet.google.com está a partilhar" e a barra de controles.
    recorte: { x: 16, y: 92, w: 1572, h: 642, largura: 1600, altura: 899 },
    autorizacao: 'pendente',
  },
}

export const MUNDO_SENAI = {
  evento: 'Mundo SENAI 2026',
  data: '5 e 6/11/2026', // cognita-hub docs/ARCHITECTURE.md (HEAD), seção Mundo SENAI
  natureza: 'Demonstração pública do protótipo',
  ressalva: 'Exposição do produto — não mede aprendizagem',
  foto: null, // nenhuma foto do evento no disco (pendência em docs/ASSETS.md)
}

export const STATUS = {
  feito: 'Orientação de especialistas e demonstrações públicas',
  proximo: 'Pilotos acompanhados com o público-alvo',
  proximoStatus: 'a realizar',
}

// Lista de fotos para o inventário/teste (autorização pendente em todas).
export const FOTOS = [RUAKE.foto, NATIVIDADE.foto]
