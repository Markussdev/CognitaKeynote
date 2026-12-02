// Cenas do bloco financeiro (páginas 9–12): geometria pura e textos
// que vão ao palco. O resto (legibilidade, sobreposição, 1920×1080) fica na
// fumaça (scripts/smoke.mjs, seção 2b).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COMPOSICAO } from '../src/data/finance.js'
import { MESES_A, CAIXA_FINAL_A, UNIVERSIDADES } from '../src/data/plano-a.js'
import { RISCOS_POR_NIVEL, RESPOSTAS_V23, riscoPorId } from '../src/data/riscos.js'
import { segmentosDaBarra, LEGENDAS_EXTERNAS, LEGENDA_TOPO, guiaDaLegenda, BARRA, GRAF, alturaCaixa } from '../src/scenes/finance/geometria.js'

const fonteDe = (...arqs) => arqs.map((a) => readFileSync(new URL(`../src/scenes/finance/${a}`, import.meta.url), 'utf8')).join('\n')
const semComentarios = (s) => s.replace(/^\s*\/\/.*$/gm, '')

test('página 9: barra proporcional à captação, sem distorcer os segmentos pequenos', () => {
  const segs = segmentosDaBarra()
  assert.deepEqual(segs.map((s) => s.id), ['bolsas', 'estrutura', 'reserva', 'desenvolvimento'])
  const k = segs[0].w / segs[0].valor
  for (const s of segs) assert.ok(Math.abs(s.w / s.valor - k) < 1e-9, `${s.id}: mesma escala`)
  const fim = segs.at(-1).x + segs.at(-1).w
  assert.ok(Math.abs(segs[0].x - 96) < 1e-9 && Math.abs(fim - 1824) < 1e-6, 'ocupa exatamente 96–1824')
  assert.ok(segs[0].fracao > 0.75, 'bolsas dominam a barra')
  assert.equal(COMPOSICAO.length, 4)
})

test('página 9: legendas externas não se sobrepõem e as guias em degrau não se cruzam', () => {
  const segs = Object.fromEntries(segmentosDaBarra().map((s) => [s.id, s]))
  const guias = LEGENDAS_EXTERNAS.map((l) => guiaDaLegenda(segs[l.id], l))
  // Cada guia sai do meio do seu segmento, abaixo da barra.
  LEGENDAS_EXTERNAS.forEach((l, i) => {
    const s = segs[l.id]
    assert.ok(guias[i][0][0] > s.x && guias[i][0][0] < s.x + s.w)
    assert.ok(guias[i][0][1] > BARRA.y + BARRA.h && guias[i].at(-1)[1] < LEGENDA_TOPO)
  })
  // Segmentos de reta (horizontais/verticais) de guias diferentes não se tocam.
  const trechos = guias.map((g) => g.slice(1).map((p, i) => [g[i], p]))
  const cruza = ([a, b], [c, d]) => {
    const [x1, x2] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])]
    const [y1, y2] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])]
    const [x3, x4] = [Math.min(c[0], d[0]), Math.max(c[0], d[0])]
    const [y3, y4] = [Math.min(c[1], d[1]), Math.max(c[1], d[1])]
    return x1 <= x4 && x3 <= x2 && y1 <= y4 && y3 <= y2
  }
  for (let i = 0; i < trechos.length; i += 1) {
    for (let j = i + 1; j < trechos.length; j += 1) {
      for (const t of trechos[i]) for (const u of trechos[j]) assert.ok(!cruza(t, u), `guias ${LEGENDAS_EXTERNAS[i].id} × ${LEGENDAS_EXTERNAS[j].id}`)
    }
  }
  // Caixas das legendas (260 px) lado a lado, dentro da área segura.
  const caixas = LEGENDAS_EXTERNAS.map((l) => [l.centro - 130, l.centro + 130])
  caixas.forEach(([a, b], i) => {
    assert.ok(a >= 96 && b <= 1824, 'dentro da área segura')
    if (i) assert.ok(a >= caixas[i - 1][1], 'sem sobreposição')
  })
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
    'projeção, não contratada', 'Taxa Cognita', 'sobre o custo direto', 'Mediação humana', 'meia bolsa',
    'avaliações preliminares da equipe, não probabilidades percentuais', 'riscos não eliminados',
    'Caixa Cognita', 'Reserva acumulada', 'sobra de cada mês', 'patrocínios não contratados', 'Reserva e expansão',
    'crianças por mês', 'em cotas no ano', 'ao mesmo tempo', 'AVISO_A',
    'Preço de tutoria elevado', 'modelo de contingência', 'sem tutor', 'a família media', 'cobrem a estrutura mensal',
    'Antes de impostos e taxas de pagamento', 'não a operação inteira', 'Pode ser parcial',
  ]) assert.ok(f.includes(t), t)
  assert.ok(!/receita (realizada|alcançada|obtida)|lucro líquido|parceria (firmada|assinada)/i.test(f))
  // O aviso de impostos vem de uma constante única (data/finance.js).
  assert.ok(f.includes('AVISO_SEM_IMPOSTOS'))
  // Universidades: estágio remunerado com repasse, ainda PROPOSTA (borda tracejada).
  assert.equal(UNIVERSIDADES.papel, 'tutores em estágio remunerado')
  assert.match(UNIVERSIDADES.status, /^proposta · com repasse financeiro$/)
  assert.ok(f.includes('UNIVERSIDADES.status') && !/sem repasse/.test(f))
})

test('Plano A e Plano B usam o MESMO componente de diagrama; o B entra sobre o A', () => {
  const a = fonteDe('plano-a.js')
  const b = fonteDe('plano-b.js')
  for (const s of [a, b]) assert.ok(s.includes("from './diagrama.js'") && s.includes('criarDiagramaCaixa('))
  assert.ok(b.includes("transicao: 'sobreposta'"))
  // A usa os destinos da planilha do Plano A; B segue com os da v2.3 (padrão).
  assert.ok(a.includes('destinos: DESTINOS_A') && !b.includes('destinos:'))
  // No B, caixa e destinos não animam (ficam parados na troca de pagadores).
  const animadosB = b.slice(b.indexOf('animados:'), b.indexOf('\n', b.indexOf('animados:')))
  for (const ref of ['d.caixa', 'd.destinos', 'd.fluxosSaida', 'd.uni']) assert.ok(!animadosB.includes(ref), ref)
  // Os destinos não carregam valores agregados do Plano A.
  const diag = fonteDe('diagrama.js')
  const destinos = diag.slice(diag.indexOf('export const DESTINOS'), diag.indexOf(']', diag.indexOf('export const DESTINOS')))
  assert.ok(!/META|totais|valor\b/.test(destinos))
  const partes = fonteDe('partes.js')
  const destinosA = partes.slice(partes.indexOf('export const DESTINOS_A'), partes.indexOf(']', partes.indexOf('export const DESTINOS_A')))
  assert.ok(destinosA.length > 0 && !/TOTAIS_A|MESES_A|caixaFinal/.test(destinosA))
})

test('nenhum valor monetário digitado nos componentes do palco', () => {
  const f = semComentarios(fonteDe('index.js', 'riscos.js', 'plano-a.js', 'plano-b.js', 'partes.js', 'diagrama.js', 'geometria.js'))
  assert.ok(!/R\$\s?\d/.test(f), 'valores em R$ vêm de src/data/finance.js')
})
