// Composições do bloco financeiro (páginas 9 a 12). Cada `criar*`
// devolve { root, ...refs } com o ESTADO FINAL desenhado a partir de
// src/data/planejamento.js + cronograma (página 9), src/data/riscos.js
// (página 10), src/data/plano-a.js (páginas 9 e 11) e src/data/plano-b.js
// (página 12) — nenhum número é digitado aqui.
// Sem timeline: as cenas animam; o modo defesa pode reutilizar as peças.
import { preco } from '../../data/finance.js'
import {
  PREMISSAS_A, MESES_A, TOTAIS_A, COTAS_A, HORAS_SEMANAIS_A, AVISO_A,
} from '../../data/plano-a.js'
import { ACOMPANHADO, PLUS, CUSTO_B, EQUILIBRIO_B, AVISO_B } from '../../data/plano-b.js'
import { FASES, MESES_LINHA, ATAS, INSTRUMENTOS } from '../../data/planejamento.js'
import { RISCOS_POR_NIVEL, DEPENDENCIAS, RESPOSTAS_V23 } from '../../data/riscos.js'
import { ICON, ico, DIAG } from './diagrama.js'
import {
  LINHA, faixaDoMes, xDoMarco, xDaData, COLUNAS, COLUNAS_INST, xDaColuna, MATRIZ_B, chaveDaMatriz,
  RISCO_LINHA, GRAF, alturaCaixa,
} from './geometria.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const div = (cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; return n }
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }
const SX = 96

// ── Página 9 · evolução do planejamento ────────────────────────────────
// Linha do tempo (fases do cronograma + atas na data real), instrumentos de
// gestão (incluindo a análise de riscos, tema da página 10) e premissas
// atuais do Plano A.
export const PREMISSAS_PLAN = [
  { id: 'bolsa', icone: 'tutor', valor: preco(PREMISSAS_A.bolsaMensal), rotulo: 'por mês, por tutor' },
  { id: 'plataforma', icone: 'estrutura', valor: preco(PREMISSAS_A.siteMensal), rotulo: 'por mês, manutenção da plataforma' },
  { id: 'criancas', icone: 'turma', valor: String(PREMISSAS_A.criancasPorTutor), rotulo: 'crianças por tutor' },
  { id: 'horas', icone: 'relogio', valor: `${HORAS_SEMANAIS_A} h`, rotulo: 'semanais por tutor' },
]
const TOPO_FASE = 196
const TOPO_INST = 522
const TOPO_PREM = 792
export function criarPlanejamento() {
  const n = FASES.length
  const larg = faixaDoMes(n)
  const marcoY = (m) => LINHA.y - TOPO_FASE - m / 2
  const root = div('pf-plan')
  root.innerHTML = `
    <p class="pf-h" data-ref="kLinha" style="left:${SX}px;top:150px">Junho a dezembro · planejar, monitorar, revisar</p>
    <div class="pf-linha" data-ref="linha" style="left:${LINHA.x}px;top:${LINHA.y - 2}px;width:${LINHA.w}px"></div>
    ${FASES.map((f, i) => {
      const atual = i === n - 1
      const m = atual ? LINHA.marcoAtual : LINHA.marco
      return `
    <div class="pf-fase${atual ? ' atual' : ''}" data-ref="fase${i}" data-mes="${f.mes}" style="left:${xDoMarco(i, n) - larg / 2}px;top:${TOPO_FASE}px;width:${larg}px">
      <b class="pf-fase-mes">${f.nome}</b>
      <i class="pf-fase-marco" style="top:${marcoY(m)}px;width:${m}px;height:${m}px;margin-left:${-m / 2}px"></i>
      <p class="pf-fase-t" style="top:${LINHA.y - TOPO_FASE + 40}px">${esc(f.titulo)}</p>
    </div>`
    }).join('')}
    ${ATAS.map((a, i) => `<i class="pf-ata" data-ref="ata${i}" data-data="${a.inicio}" style="left:${xDaData(a.inicio, MESES_LINHA) - LINHA.ata / 2}px;top:${LINHA.y - LINHA.ata / 2}px;width:${LINHA.ata}px;height:${LINHA.ata}px"></i>`).join('')}

    <p class="pf-h" data-ref="kGestao" style="left:${SX}px;top:${TOPO_INST - 50}px">Instrumentos de gestão</p>
    ${INSTRUMENTOS.map((t, i) => `
    <div class="pf-inst${t.destaque ? ' destaque' : ''}" data-ref="inst${i}" style="left:${xDaColuna(i, COLUNAS_INST)}px;top:${TOPO_INST}px;width:${COLUNAS_INST.w - 24}px">${ico(t.icone)}<div><b>${esc(t.titulo)}</b><span>${t.atas ? '<i class="pf-ata-mini"></i>' : ''}${esc(t.linha)}</span></div></div>`).join('')}

    <p class="pf-h" data-ref="kPremissas" style="left:${SX}px;top:${TOPO_PREM - 50}px">Premissas atuais · Plano A</p>
    ${PREMISSAS_PLAN.map((p, i) => `
    <div class="pf-prem" data-ref="prem${i}" style="left:${xDaColuna(i)}px;top:${TOPO_PREM}px;width:${COLUNAS.w - 32}px">${ico(p.icone)}<div><b>${esc(p.valor)}</b><span>${esc(p.rotulo)}</span></div></div>`).join('')}
    <p class="pf-nota" data-ref="nota">Fases e instrumentos: cronograma da equipe · premissas: planilha do Plano A · ${AVISO_A}</p>`
  const r = refs(root)
  return {
    root,
    ...r,
    fases: FASES.map((_, i) => r[`fase${i}`]),
    atas: ATAS.map((_, i) => r[`ata${i}`]),
    instrumentos: INSTRUMENTOS.map((_, i) => r[`inst${i}`]),
    premissas: PREMISSAS_PLAN.map((_, i) => r[`prem${i}`]),
  }
}

// ── Página 10 · riscos: dez barras, duas respostas ──────────────────────
export function criarRiscos() {
  const topo = new Set(DEPENDENCIAS.map((r) => r.id))
  const { y0, h, barraX, barraMax } = RISCO_LINHA
  const linhaY = (i) => y0 + i * h
  const RESP = [{ id: 'R01', y: 210 }, { id: 'R08', y: 520 }]
  const respX = 1160
  // Guias das duas maiores barras até as respostas.
  const guias = RESP.map(({ id, y }) => {
    const i = RISCOS_POR_NIVEL.findIndex((r) => r.id === id)
    const ya = linhaY(i) + h / 2
    const xa = barraX + (RISCOS_POR_NIVEL[i].nivel / 100) * barraMax + 90
    const yb = y + 46
    const mx = (xa + respX - 24) / 2
    return `M${xa},${ya} C${mx},${ya} ${mx},${yb} ${respX - 24},${yb}`
  })
  const root = div('pf-risk')
  root.innerHTML = `
    <p class="pf-h" data-ref="kMatriz" style="left:${SX}px;top:150px">Índice de risco · 1 a 100</p>
    <div class="pf-rlinhas" data-ref="linhas">
      ${RISCOS_POR_NIVEL.map((r, i) => `
      <div class="pf-rl${topo.has(r.id) ? ' topo' : ''}" data-risco="${r.id}" style="top:${linhaY(i)}px;height:${h}px">
        <div class="pf-rl-in">
          <b class="cod">${r.id}</b>
          <span class="nome">${esc(r.rotulo)}</span>
          <i style="left:${barraX - SX}px;width:${(r.nivel / 100) * barraMax}px"></i>
          <b class="n" style="left:${barraX - SX + (r.nivel / 100) * barraMax + 18}px">${r.nivel}</b>
        </div>
      </div>`).join('')}
    </div>
    <svg class="pf-rguias" data-ref="rguias" viewBox="0 0 1920 1080" aria-hidden="true">
      ${guias.map((d) => `<path class="pf-rguia" d="${d}"/>`).join('')}
    </svg>
    ${RESP.map(({ id, y }) => {
      const r = DEPENDENCIAS.find((x) => x.id === id)
      const v = RESPOSTAS_V23[id]
      return `
    <div class="pf-resp" data-ref="resp_${id}" style="left:${respX}px;top:${y}px">
      <p class="pf-resp-r"><b>${id} · ${r.nivel}</b> ${esc(v.risco)}</p>
      <p class="pf-resp-t">${esc(v.resposta)}</p>
      <p class="pf-resp-m">+ ${esc(v.complemento)}</p>
      ${v.status ? `<p class="pf-resp-s">${esc(v.status)}</p>` : ''}
    </div>`
    }).join('')}
    <p class="pf-nota pf-nota--risco" data-ref="nota">Impacto × probabilidade · avaliações preliminares da equipe, não probabilidades percentuais · matriz v1 preservada; respostas propostas na v2.3, riscos não eliminados</p>`
  const r = refs(root)
  const linhas = [...r.linhas.children]
  return {
    root,
    ...r,
    linhas,
    topo: linhas.filter((l) => l.classList.contains('topo')),
    demais: linhas.filter((l) => !l.classList.contains('topo')),
    respostas: RESP.map(({ id }) => r[`resp_${id}`]),
    guias: [...r.rguias.children],
  }
}

// ── Página 11 · faixa do Plano A: ano 1 + reserva acumulada ───────────
// Planilha do Plano A: 5 crianças entram por mês e ficam um ciclo de 6
// meses; a reserva é a soma das sobras mensais (cotas − bolsas − site).
export function criarFaixaPlanoA() {
  const slot = GRAF.w / MESES_A.length
  const m1 = MESES_A[0]
  const m12 = MESES_A.at(-1)
  const P = PREMISSAS_A
  const T = TOTAIS_A
  const root = div('pf-faixa')
  root.innerHTML = `
    <p class="pf-h" data-ref="kMeta" style="left:${SX}px;top:712px">Ano 1 · projeção, não contratada</p>
    <p class="pf-formula" data-ref="formula"><span class="pf-f-item"><b>${P.ingressosPorMes}</b> crianças por mês</span><i>×</i><span class="pf-f-item"><b>${MESES_A.length}</b> meses</span></p>
    <p class="pf-igual" data-ref="igual"><b>= ${T.criancasNoAno} crianças</b><span>${preco(T.entrada)} em cotas no ano</span></p>
    <p class="pf-ciclo" data-ref="ciclo">ciclo de ${P.cicloMeses} meses · até ${T.criancasAtivasMax} crianças ao mesmo tempo · ${T.tutoresMax} tutores</p>

    <p class="pf-h" data-ref="kGraf" style="left:${GRAF.x}px;top:712px">Reserva acumulada · 12 meses</p>
    <div class="pf-graf" data-ref="graf">
      ${MESES_A.map((m, i) => {
        const h = alturaCaixa(m.caixaAcumulado)
        return `<div class="pf-gb" data-mes="${m.mes}" style="left:${GRAF.x + slot * i + (slot - GRAF.barra) / 2}px;top:${GRAF.base - h}px;width:${GRAF.barra}px;height:${h}px"></div>`
      }).join('')}
    </div>
    <div class="pf-gmeses" data-ref="gmeses">${MESES_A.map((m, i) => `<span style="left:${GRAF.x + slot * (i + 0.5)}px">${m.rotulo}</span>`).join('')}</div>
    <p class="pf-gv" data-ref="gvM1" style="left:${GRAF.x}px;top:${GRAF.base - alturaCaixa(m1.caixaAcumulado) - 54}px">${preco(m1.caixaAcumulado)}</p>
    <p class="pf-gv pf-gv--fim" data-ref="gvM12" style="right:${1920 - (GRAF.x + GRAF.w)}px;top:708px">${preco(m12.caixaAcumulado)}</p>
    <p class="pf-nota" data-ref="nota">Reserva = sobra de cada mês (cotas − bolsas − site), somada mês a mês · patrocínios não contratados · ${AVISO_A}</p>`
  const r = refs(root)
  return { root, ...r, barras: [...r.graf.children], meses: [...r.gmeses.children], termos: [...r.formula.children] }
}

// ── Página 12 · faixa do Plano B: ponto de equilíbrio ─────────────────
// Capacidade simultânea do Plano A (30 crianças); as 20 famílias com
// acompanhamento que cobrem o custo operacional modelado ficam em destaque.
// As famílias Plus cobrem só a plataforma: cenário à parte (ícone, sem
// número gigante nem chave), para não ser lido como as 10 vagas restantes.
export function criarFaixaPlanoB() {
  const eA = EQUILIBRIO_B.acompanhado
  const eP = EQUILIBRIO_B.plus
  const C = CUSTO_B
  const { x, y, colunas, ponto, gap } = MATRIZ_B
  const passo = ponto + gap
  const fileiras = Math.ceil(C.capacidade / colunas)
  const ch = chaveDaMatriz(eA.familias)
  const xr = DIAG.caixa.x // alinhado ao Caixa Cognita
  const root = div('pf-faixa pf-faixa--b')
  root.innerHTML = `
    <div class="pf-msg" data-ref="msg" style="left:${SX}px;top:118px">
      <b>Diversificar a receita para garantir a continuidade</b>
      <span>patrocínios seguem como estratégia prioritária de inclusão</span>
    </div>

    <p class="pf-h" data-ref="kEq" style="left:${SX}px;top:712px">Ponto de equilíbrio · capacidade de ${C.capacidade} crianças</p>
    <div class="pf-vagas" data-ref="matriz">${Array.from({ length: C.capacidade }, (_, i) => `<span class="${i < eA.familias ? 'on' : ''}" style="left:${x + (i % colunas) * passo}px;top:${y + Math.floor(i / colunas) * passo}px;width:${ponto}px;height:${ponto}px"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.crianca}</svg></span>`).join('')}</div>
    <svg class="pf-chave" data-ref="chave" viewBox="0 0 1920 1080" aria-hidden="true"><path d="M${ch.x},${ch.y0} h14 V${ch.y1} h-14 M${ch.x + 14},${ch.meio} H${xr - 20}"/></svg>
    <p class="pf-custo" data-ref="custo" style="left:${SX}px;top:${y + fileiras * passo + 2}px">custo modelado: <b>${C.tutores}</b> tutores × <b>${preco(C.bolsa)}</b> + plataforma <b>${preco(C.plataforma)}</b></p>

    <div class="pf-eqb pf-eqb--a" data-ref="eqA" style="left:${xr}px;top:${ch.meio - 56}px">
      <b class="n">${eA.familias}</b>
      <div><p><b>famílias com acompanhamento</b> cobrem o custo operacional</p><span>${eA.familias} × ${preco(ACOMPANHADO.precoMes)} = <em>${preco(eA.receita)}/mês</em> · custo modelado ${preco(eA.cobre)}/mês</span></div>
    </div>
    <div class="pf-eqb pf-eqb--plus" data-ref="eqP" style="left:${xr}px;top:${ch.meio + 72}px">
      ${ico('plataforma')}
      <div><p>Só Plus: <b>${eP.familias} famílias</b> cobrem apenas a manutenção da plataforma</p><span>${eP.familias} × ${preco(PLUS.precoMes)} = <em>${preco(eP.receita)}/mês</em> · plataforma ${preco(eP.cobre)}/mês</span></div>
    </div>
    <p class="pf-nota" data-ref="nota">${AVISO_B}</p>`
  const r = refs(root)
  const pontos = [...r.matriz.children]
  return { root, ...r, pontos, destacados: pontos.slice(0, eA.familias) }
}

// Usado pelos testes: entradas e destinos do Plano A vêm da planilha do
// Plano A (src/data/plano-a.js).
export const ENTRADAS_A = COTAS_A.map((c) => ({
  id: c.id,
  icone: c.id === 'angelim' ? 'arvore' : 'floresta',
  titulo: c.nome,
  valor: `${preco(c.precoMes)}/mês`,
  detalhe: `${c.tutores} ${c.tutores === 1 ? 'tutor' : 'tutores'}`,
}))
export const DESTINOS_A = [
  { id: 'bolsas', icone: 'tutor', titulo: 'Bolsas dos tutores', linha: `${preco(PREMISSAS_A.bolsaMensal)} por mês · ${HORAS_SEMANAIS_A} h semanais`, cor: 'lav' },
  { id: 'estrutura', icone: 'estrutura', titulo: 'Estrutura', linha: `manutenção do site · ${preco(PREMISSAS_A.siteMensal)} por mês`, cor: 'ouro' },
  { id: 'reserva', icone: 'reserva', titulo: 'Reserva e expansão', linha: 'o que sobra no mês fica no caixa', cor: 'res' },
]
// Plano B: mensalidades propostas (src/data/plano-b.js) + as cotas que
// continuam financiando as vagas patrocinadas (os dois planos coexistem).
export const ENTRADAS_B = [
  { id: 'acompanhado', icone: 'familia', titulo: ACOMPANHADO.plano, valor: `${preco(ACOMPANHADO.precoMes)}/mês`, detalhe: 'por criança · com tutor' },
  { id: 'plus', icone: 'plataforma', titulo: PLUS.plano, valor: `${preco(PLUS.precoMes)}/mês`, detalhe: 'só a plataforma' },
  { id: 'cotas', icone: 'patrocinio', titulo: 'Cotas remanescentes', detalhe: 'seguem nas vagas patrocinadas', fantasma: true },
]
