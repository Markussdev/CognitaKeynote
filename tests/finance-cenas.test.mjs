// Cenas do bloco financeiro (páginas 9–12): geometria pura e textos
// que vão ao palco. O resto (legibilidade, sobreposição, 1920×1080) fica na
// fumaça (scripts/smoke.mjs, seção 2b).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MESES_A, CAIXA_FINAL_A, UNIVERSIDADES } from '../src/data/plano-a.js'
import { RISCOS_POR_NIVEL, RESPOSTAS_V23, riscoPorId } from '../src/data/riscos.js'
import { EQUILIBRIO_B, CENARIO_B } from '../src/data/plano-b.js'
import { FASES, MESES_LINHA, ATAS, INSTRUMENTOS } from '../src/data/planejamento.js'
import {
  LINHA, faixaDoMes, xDoMarco, xDaData, COLUNAS, COLUNAS_INST, xDaColuna, PLANO_B_GEO, segmentosCenarioB, GRAF, alturaCaixa,
} from '../src/scenes/finance/geometria.js'

const fonteDe = (...arqs) => arqs.map((a) => readFileSync(new URL(`../src/scenes/finance/${a}`, import.meta.url), 'utf8')).join('\n')
const semComentarios = (s) => s.replace(/^\s*\/\/.*$/gm, '')

test('página 9: marcos da linha do tempo nas faixas dos meses; atas na data, sem tocar os marcos', () => {
  const n = FASES.length
  const xs = FASES.map((_, i) => xDoMarco(i, n))
  assert.ok(xs[0] > LINHA.x && xs.at(-1) < LINHA.x + LINHA.w, 'marcos dentro da linha')
  for (let i = 1; i < n; i += 1) assert.ok(Math.abs(xs[i] - xs[i - 1] - faixaDoMes(n)) < 1e-9, 'faixas iguais')
  assert.ok(faixaDoMes(n) >= 280, 'faixa larga o bastante para 3 linhas de 27 px')
  const xa = ATAS.map((a) => xDaData(a.inicio, MESES_LINHA))
  for (let i = 1; i < xa.length; i += 1) assert.ok(xa[i] > xa[i - 1], 'atas em ordem de data')
  const folga = LINHA.marco / 2 + (LINHA.ata * Math.SQRT2) / 2 + 4
  for (const x of xa) {
    assert.ok(x > LINHA.x && x < LINHA.x + LINHA.w)
    for (const m of xs) assert.ok(Math.abs(x - m) > folga, `ata em ${x.toFixed(0)} encosta no marco ${m.toFixed(0)}`)
  }
  assert.throws(() => xDaData('2026-07-15', MESES_LINHA), /fora da linha/)
  // Instrumentos (5) e premissas (4): colunas exatas na área segura.
  assert.equal(INSTRUMENTOS.length, COLUNAS_INST.n)
  for (const c of [COLUNAS, COLUNAS_INST]) {
    assert.ok(Math.abs(c.n * c.w - 1728) < 1e-6)
    assert.equal(xDaColuna(0, c), 96)
  }
})

test('página 12: Plus → caixa → destinos sem sobreposição; caixa na posição do Plano A; barra proporcional', () => {
  const { plus, caixa, dest, bolsas, pessoas, barra } = PLANO_B_GEO
  // O caixa é a mesma peça do Plano A (DIAG.caixa em diagrama.js).
  assert.match(fonteDe('diagrama.js'), /caixa: \{ x: 820, y: 290, w: 330, h: 376 \}/)
  assert.deepEqual(caixa, { x: 820, y: 290, w: 330, h: 376 })
  assert.ok(plus.x + plus.w < caixa.x - 60 && caixa.x + caixa.w < dest.x - 60, 'colunas com espaço para os fios')
  assert.ok(dest.x + dest.w <= 1824 && bolsas.x + bolsas.w <= 1824, 'área segura')
  assert.ok(bolsas.y + bolsas.h < dest.tops[0] && dest.tops[0] + dest.h < dest.tops[1], 'nota e destinos empilhados')
  assert.ok(dest.tops[1] + dest.h <= caixa.y + caixa.h && plus.y + plus.h <= caixa.y + caixa.h, 'fluxo termina antes da faixa')
  // Dez pessoas numa fileira que termina antes do cenário ilustrativo.
  const fim = pessoas.x + EQUILIBRIO_B.familias * (pessoas.d + pessoas.gap) - pessoas.gap
  assert.ok(fim < barra.x - 40, `fileira até ${fim}`)
  // Barra do cenário: manutenção + excedente na mesma escala, ocupando a largura.
  const [m, e] = segmentosCenarioB(CENARIO_B.manutencao, CENARIO_B.excedente)
  assert.ok(Math.abs(m.w / m.valor - e.w / e.valor) < 1e-9, 'mesma escala')
  assert.ok(Math.abs(e.x + e.w - (barra.x + barra.w)) < 1e-9)
  assert.ok(m.w >= 200, 'cabe o rótulo R$ 385')
})

test('página 10: dez riscos ordenados; R01 e R08 em destaque, com as respostas da v2.3', () => {
  assert.equal(RISCOS_POR_NIVEL.length, 10)
  assert.deepEqual(RISCOS_POR_NIVEL.slice(0, 2).map((r) => [r.id, r.nivel]), [['R01', 64], ['R08', 63]])
  for (let i = 1; i < 10; i += 1) assert.ok(RISCOS_POR_NIVEL[i - 1].nivel >= RISCOS_POR_NIVEL[i].nivel)
  assert.deepEqual(Object.keys(RESPOSTAS_V23), ['R01', 'R08'])
  assert.match(RESPOSTAS_V23.R01.resposta, /[Bb]olsa própria/)
  assert.match(RESPOSTAS_V23.R01.complemento, /universidades/)
  assert.match(RESPOSTAS_V23.R08.resposta, /patrocinadores/)
  assert.match(RESPOSTAS_V23.R08.complemento, /Plano B/)
  // A matriz histórica continua com o plano de ação original.
  assert.ok(riscoPorId('R01').medidas.length === 3 && riscoPorId('R08').medidas.length === 3)
  const texto = JSON.stringify(RESPOSTAS_V23).toLowerCase()
  for (const p of ['resolvid', 'eliminad', 'residual']) assert.ok(!texto.includes(p), p)
})

test('página 11: barras da reserva acumulada proporcionais à série da planilha do Plano A', () => {
  assert.equal(alturaCaixa(CAIXA_FINAL_A), GRAF.alt)
  const h = MESES_A.map((m) => alturaCaixa(m.caixaAcumulado))
  for (let i = 1; i < h.length; i += 1) assert.ok(h[i] >= h[i - 1], 'não decresce')
  // Acima do piso visual, a altura é exatamente proporcional ao valor.
  MESES_A.forEach((m, i) => {
    const prop = (m.caixaAcumulado / CAIXA_FINAL_A) * GRAF.alt
    assert.ok(prop >= GRAF.piso ? Math.abs(h[i] - prop) < 1e-9 : h[i] === GRAF.piso, m.rotulo)
  })
  assert.equal(h[0], GRAF.piso, 'M1 (R$ 215) fica no piso visual, ainda visível')
  // Série convexa: o 2º semestre sobe mais que o 1º (custos estáveis, cotas subindo).
  assert.ok(MESES_A[11].caixaAcumulado - MESES_A[5].caixaAcumulado > MESES_A[5].caixaAcumulado)
})

test('textos do palco: ressalvas obrigatórias, sem Santander, sem lucro nem receita realizada', () => {
  const f = semComentarios(fonteDe('index.js', 'riscos.js', 'plano-a.js', 'plano-b.js', 'partes.js', 'diagrama.js'))
  assert.ok(!/santander/i.test(f))
  for (const t of [
    'planejar, monitorar, revisar', 'Instrumentos de gestão', 'COLUNAS_INST', 'Premissas atuais · Plano A', 'cronograma da equipe',
    'projeção, não contratada',
    'avaliações preliminares da equipe, não probabilidades percentuais', 'riscos não eliminados',
    'Caixa Cognita', 'Reserva acumulada', 'sobra de cada mês', 'patrocínios não contratados', 'Reserva e expansão',
    'crianças por mês', 'em cotas no ano', 'ao mesmo tempo', 'AVISO_A',
    'Única fonte de receita', 'por mês, por família', 'a família faz a mediação', 'Manutenção da plataforma',
    'o excedente de cada mês', 'Ponto de equilíbrio da plataforma', 'famílias assinantes', 'cobrem a manutenção',
    'Cenário ilustrativo', 'excedente → reserva e expansão', 'PREMISSA_BOLSAS', 'RESSALVA_B', 'AVISO_B',
  ]) assert.ok(f.includes(t), t)
  assert.ok(!/receita (realizada|alcançada|obtida)|lucro líquido|parceria (firmada|assinada)/i.test(f))
  // Páginas 9 e 12 sem nada do modelo v2.3 (bolsa de R$ 2.400, R$ 754,55 por
  // família, meta de R$ 452 mil): nenhum dado v2.3 é importado pelas cenas.
  assert.ok(!/\b(META|TAXA|BOLSAS|UNIDADE|PLANO_B|PARTE_TUTOR|COMPOSICAO|FIN)\b/.test(f), 'cenas sem dados da v2.3')
  assert.ok(!fonteDe('diagrama.js').includes("data/finance.js"), 'diagrama sem dados da v2.3')
  // Universidades: estágio remunerado com repasse, ainda PROPOSTA (borda tracejada).
  assert.equal(UNIVERSIDADES.papel, 'tutores em estágio remunerado')
  assert.match(UNIVERSIDADES.status, /^proposta · com repasse financeiro$/)
  assert.ok(f.includes('UNIVERSIDADES.status') && !/sem repasse/.test(f))
})

test('Plano A e Plano B compartilham o Caixa Cognita; o B entra sobre o A e o caixa fica parado', () => {
  const a = fonteDe('plano-a.js')
  const b = fonteDe('plano-b.js')
  const partes = fonteDe('partes.js')
  assert.ok(a.includes('criarDiagramaCaixa(') && a.includes('destinos: DESTINOS_A'))
  assert.ok(fonteDe('diagrama.js').includes('${caixaHTML()}'), 'o Plano A desenha o caixa pela peça compartilhada')
  const planoB = partes.slice(partes.indexOf('export function criarPlanoB'), partes.indexOf('\n}\n', partes.indexOf('export function criarPlanoB')))
  assert.ok(planoB.includes('${caixaHTML()}'), 'o Plano B usa a MESMA peça')
  assert.ok(b.includes("transicao: 'sobreposta'"))
  const animadosB = b.slice(b.indexOf('animados:'), b.indexOf('],', b.indexOf('animados:')))
  assert.ok(!/caixa/.test(animadosB), 'o caixa não anima no B')
  // Plano B: só o Plus como receita; sem universidades, sem bolsas como destino.
  for (const fora of ['UNIVERSIDADES', 'DESTINOS_A', 'bolsaMensal', 'ACOMPANHADO', 'Cotas']) assert.ok(!planoB.includes(fora), fora)
  assert.ok(!fonteDe('diagrama.js').includes('export const DESTINOS'), 'sem destinos v2.3 no componente')
  const destinosA = partes.slice(partes.indexOf('export const DESTINOS_A'), partes.indexOf(']', partes.indexOf('export const DESTINOS_A')))
  assert.ok(destinosA.length > 0 && !/TOTAIS_A|MESES_A|caixaFinal/.test(destinosA))
})

test('nenhum valor monetário digitado nos componentes do palco', () => {
  const f = semComentarios(fonteDe('index.js', 'riscos.js', 'plano-a.js', 'plano-b.js', 'partes.js', 'diagrama.js', 'geometria.js'))
  assert.ok(!/R\$\s?\d/.test(f), 'valores em R$ vêm de src/data/finance.js')
})
