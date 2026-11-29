// CASO DEMONSTRATIVO — DADOS FICTÍCIOS. Nenhuma criança, família ou tutor
// real. Valores escolhidos entre as opções que o produto realmente oferece
// (cadastro-responsavel.html, perfil-crianca.js, moldes-registro.js,
// sessoes.js). Revisar com a equipe: nome, idade e preferências.
//
// Regra do produto (docs/PRODUCT.md): pessoa antes do diagnóstico. O caso
// NÃO tem nível de suporte TEA; as decisões de ajuste partem das
// preferências individuais registradas, e quem decide é o adulto.

import { MOLDES_REGISTRO } from '../../demo/moldes-registro.js'
import { composeFamilySummary, fraseAtividades } from '../../demo/registro-sessao.js'

export const CASO = {
  crianca: {
    nome: 'Lia',
    idade: 6,
    escolaridade: '1º ano',
    atencao: 'Até 5 minutos',                  // ATTENTION_LABEL.short
    focoMatematica: ['Contagem', 'Comparação de quantidades'],
    aprendeMelhor: ['Imagens e desenhos', 'Repetição passo a passo', 'Rotina previsível'],
    motiva: ['Dinossauros', 'Músicas'],        // texto livre no cadastro
    evitar: ['Barulho alto', 'Muitas coisas na tela'],
  },
  tutor: { nome: 'Ana' },

  // Ligações perfil → ajuste que a cena destaca (chips do perfil).
  destaque: {
    tema: 'motiva-0',      // "Dinossauros" → tema Dinossauros
    quantidade: 'evitar-1', // "Muitas coisas na tela" → menos itens
  },

  atividade: {
    molde: 'contar',
    tema: 'dinossauros',
    configPadrao: { quantidade: 5, nivel: 1, rodadas: 3 },  // defaults do molde
    configAjustada: { quantidade: 3, nivel: 1, rodadas: 3 },
    semente: 2026,
  },

  // Mediação: o adulto observou a rodada 1 concluída e decidiu avançar.
  mediacao: { acao: 'mais-dificil' },   // nível 1 → 2 (3 → 4 dinossauros)

  // O que o Hub grava em atividade_execucao ao encerrar (nível 1 do registro).
  execucao: {
    nivelFinal: 2,
    comoEncerrou: 'crianca_concluiu',
    tempoSegundos: 180,
    precisouMaisFacil: false,
  },

  // Passo 2 do "Registrar sessão" + texto do próximo passo.
  registro: {
    participacao: 'bem',
    apoio: 'pouco',
    resultado: 'avancou',
    notaInterna: 'Na próxima, testar comparar dois grupos pequenos.',
    proximoPasso: 'Contar até 5 dinossauros, mantendo poucos elementos na tela.',
    quando: 'hoje',
  },

  // Larguras (px de palco) de cada vista dentro da janela do tutor.
  layout: { perfilW: 1458, wizardW: 790, registroW: 790 },
}

// Devolutiva que a família recebe neste caso: a MESMA composição
// determinística do Hub (sessoes.js → composeFamilySummary). Usada pela
// Aplicabilidade e pela revelação do produto.
export function devolutivaDoCaso() {
  const molde = MOLDES_REGISTRO[CASO.atividade.molde]
  const temaLabel = molde.temas.find((t) => t.id === CASO.atividade.tema)?.label || ''
  return composeFamilySummary({
    nome: CASO.crianca.nome,
    atividadeFrase: fraseAtividades([molde.tituloPadrao(temaLabel)]),
    participacao: CASO.registro.participacao,
    apoio: CASO.registro.apoio,
    resultado: CASO.registro.resultado,
  })
}
