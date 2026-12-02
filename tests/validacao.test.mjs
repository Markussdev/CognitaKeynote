import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { RUAKE, EVOLUCAO, NATIVIDADE, MUNDO_SENAI, STATUS, FOTOS, PESQUISA, duracaoMin, formatHora, formatDuracao } from '../src/data/validacao.js'
import { FOTOS_AUTORIZADAS, fotoNoTelao, modoFotos } from '../src/config/equipe.js'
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

test('nenhuma autorização de imagem é presumida: vem só de src/config/equipe.js', () => {
  for (const f of FOTOS) {
    assert.ok(f.arquivo in FOTOS_AUTORIZADAS, `${f.arquivo} listada na configuração`)
    assert.equal(f.autorizacao, FOTOS_AUTORIZADAS[f.arquivo] === true ? 'autorizada' : 'pendente', f.arquivo)
  }
  assert.deepEqual(FOTOS.map((f) => f.arquivo), ['ruaké.jpg', 'EspaçoNatividade.jpg', 'mundosenai.jpg'])
})

test('foto no telão: só autorizada; ?fotos=off nunca; ?fotos=on só para prévia', () => {
  assert.equal(modoFotos('?fotos=off'), 'off')
  assert.equal(modoFotos('?fotos=on'), 'on')
  assert.equal(modoFotos(''), 'autorizadas')
  assert.equal(fotoNoTelao('ruaké.jpg', '?fotos=off'), false)
  assert.equal(fotoNoTelao('ruaké.jpg', '?fotos=on'), true)
  assert.equal(fotoNoTelao('ruaké.jpg', ''), FOTOS_AUTORIZADAS['ruaké.jpg'] === true)
  assert.equal(fotoNoTelao('arquivo-que-nao-esta-na-lista.jpg', ''), false)
  // Autorizações confirmadas pela equipe (02/12/2026): as três fotos da
  // pesquisa aparecem por padrão; ?fotos=off continua desligando todas.
  for (const f of FOTOS) {
    assert.equal(f.autorizacao, 'autorizada', f.arquivo)
    assert.equal(fotoNoTelao(f.arquivo, ''), true, f.arquivo)
    assert.equal(fotoNoTelao(f.arquivo, '?fotos=off'), false, f.arquivo)
  }
})

test('pesquisa (V2): orientação, demonstração e teste com crianças separados; duração derivada dos horários', () => {
  assert.deepEqual(PESQUISA.evidencias.map((e) => e.status), ['feito', 'feito', 'a realizar'])
  assert.match(PESQUISA.evidencias[2].rotulo, /crianças/)
  assert.equal(PESQUISA.frentes[0].detalhe, `${formatDuracao(duracaoMin(RUAKE))} de conversa`)
  // Três frentes: escuta acadêmica, escuta prática, demonstração pública.
  assert.deepEqual(PESQUISA.frentes.map((f) => [f.quem, f.papel]), [
    ['Ruaké · UFPA', 'professores e pesquisadores'],
    ['Espaço Natividade', 'psicopedagoga'],
    ['Mundo SENAI', 'demonstração pública'],
  ])
  assert.deepEqual(PESQUISA.frentes.map((f) => f.foto), FOTOS)
  assert.deepEqual(PESQUISA.pares.map((p) => p.aprendemos), EVOLUCAO.aprendizados)
})

test('recorte do Meet exclui código da sala (topo) e barra de controles (base)', () => {
  const r = NATIVIDADE.foto.recorte
  assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= r.largura && r.y + r.h <= r.altura)
  assert.ok(r.y >= 80, 'barra superior (hora, código da sala) fica fora')
  assert.ok(r.y + r.h <= 760, 'aviso de compartilhamento e controles ficam fora')
  // O recorte do cartão (2:1) também fica dentro da área limpa.
  const c = NATIVIDADE.foto.cartao
  assert.ok(c.y >= 80 && c.y + c.h <= 760 && c.x + c.w <= c.largura)
})

test('cartões: recortes 2:1 dentro de cada foto', () => {
  for (const f of FOTOS) {
    const c = f.cartao
    assert.ok(Math.abs(c.w / c.h - 2) < 0.01, `${f.arquivo}: proporção 2:1`)
    assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= c.largura && c.y + c.h <= c.altura, `${f.arquivo}: dentro da imagem`)
  }
})

test('fotos referenciadas existem na pasta plana assets/', () => {
  for (const f of FOTOS) assert.ok(existsSync(new URL(`../assets/${f.arquivo}`, import.meta.url)), f.arquivo)
})

test('limites de alegação: sem citações literais, Mundo SENAI não mede aprendizagem, pilotos a realizar', () => {
  const texto = JSON.stringify({ RUAKE, EVOLUCAO, NATIVIDADE, MUNDO_SENAI, STATUS, PESQUISA })
  assert.ok(!/[“”]/.test(texto), 'sem aspas de citação')
  assert.ok(!/participantes|crianças atendidas|parceria|eficácia comprovada|validado/i.test(texto))
  assert.match(MUNDO_SENAI.ressalva, /não mede aprendizagem/)
  assert.equal(STATUS.proximoStatus, 'a realizar')
})
