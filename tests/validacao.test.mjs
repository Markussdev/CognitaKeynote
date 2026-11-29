import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { RUAKE, EVOLUCAO, NATIVIDADE, MUNDO_SENAI, STATUS, FOTOS, duracaoMin, formatHora, formatDuracao } from '../src/data/validacao.js'
import { CICLO } from '../src/data/ciclo.js'

const doc = readFileSync(new URL('../docs/VALIDACAO.md', import.meta.url), 'utf8')
const product = readFileSync(new URL('../docs/PRODUCT.md', import.meta.url), 'utf8')

test('Ruaké/UFPA: 16/09/2026, 14h30–17h50 = 3h20, frente a 30 min previstos (VALIDACAO.md)', () => {
  assert.equal(RUAKE.data, '16/09/2026')
  assert.equal(duracaoMin(RUAKE), 200)
  assert.equal(formatDuracao(duracaoMin(RUAKE)), '3h20')
  assert.equal(formatDuracao(RUAKE.previstoMin), '30 min')
  assert.equal(`${formatHora(RUAKE.inicio)}–${formatHora(RUAKE.fim)}`.replace(/h/g, 'h'), '14h30–17h50')
  assert.ok(doc.includes('16/09/2026, 14h30–17h50') && doc.includes('30 min'))
})

test('Espaço Natividade: 19/11/2026, recomendações em três palavras-chave', () => {
  assert.equal(NATIVIDADE.data, '19/11/2026')
  assert.deepEqual(NATIVIDADE.recomendacoes, ['Clareza', 'Pausas', 'Acompanhamento'])
  assert.ok(doc.includes('Clareza · Pausas · Acompanhamento'))
})

test('o ciclo da Validação é o ciclo do produto (mesma fonte da Aplicabilidade)', () => {
  assert.ok(product.includes(CICLO.map((s) => s.toUpperCase()).join(' → ')))
  assert.equal(EVOLUCAO.titulo, 'Evolução da concepção pedagógica')
})

test('nenhuma autorização de imagem é presumida', () => {
  for (const f of FOTOS) assert.equal(f.autorizacao, 'pendente', f.arquivo)
  assert.equal(MUNDO_SENAI.foto, null)
})

test('recorte do Meet exclui código da sala (topo) e barra de controles (base)', () => {
  const r = NATIVIDADE.foto.recorte
  assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= r.largura && r.y + r.h <= r.altura)
  assert.ok(r.y >= 80, 'barra superior (hora, código da sala) fica fora')
  assert.ok(r.y + r.h <= 760, 'aviso de compartilhamento e controles ficam fora')
})

test('fotos referenciadas existem na pasta plana assets/', () => {
  for (const f of FOTOS) assert.ok(existsSync(new URL(`../assets/${f.arquivo}`, import.meta.url)), f.arquivo)
})

test('limites de alegação: sem citações literais, Mundo SENAI não mede aprendizagem, pilotos a realizar', () => {
  const texto = JSON.stringify({ RUAKE, EVOLUCAO, NATIVIDADE, MUNDO_SENAI, STATUS })
  assert.ok(!/[“”]/.test(texto), 'sem aspas de citação')
  assert.ok(!/participantes|crianças atendidas|parceria|eficácia comprovada|validado/i.test(texto))
  assert.match(MUNDO_SENAI.ressalva, /não mede aprendizagem/)
  assert.equal(STATUS.proximoStatus, 'a realizar')
})
