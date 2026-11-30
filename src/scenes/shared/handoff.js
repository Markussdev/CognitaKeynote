// Passagem product → applicability. O painel do tutor aparece na revelação
// do produto exatamente nesta posição/escala; a Aplicabilidade começa (estado
// "pre" da entrada animada) daqui e cresce até o painel cheio. Durante o
// crossfade entre as cenas, as duas janelas coincidem — a banca vê o painel
// do tutor "se abrir" em vez de uma troca de slide.
// Janela base da Aplicabilidade: left 96, top 184, 1728×840 (ver applicability/index.js).
// V2: o painel fica à esquerda, na fileira das três experiências.
export const TUTOR_HERO = { left: 96, top: 270, scale: 0.52 }
export const JANELA_TUTOR = { left: 96, top: 184, w: 1728, h: 840 }
