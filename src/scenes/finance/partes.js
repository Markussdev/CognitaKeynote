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
import {
  PLUS, MANUTENCAO_B, EQUILIBRIO_B, CENARIO_B, PREMISSA_BOLSAS, RESSALVA_B, AVISO_B,
} from '../../data/plano-b.js'
import { FASES, MESES_LINHA, ATAS, INSTRUMENTOS } from '../../data/planejamento.js'
import { RISCOS_POR_NIVEL, DEPENDENCIAS, RESPOSTAS_V23 } from '../../data/riscos.js'
import { ICON, ico, caixaHTML, curva } from './diagrama.js'
import {
  LINHA, faixaDoMes, xDoMarco, xDaData, COLUNAS, COLUNAS_INST, xDaColuna, PLANO_B_GEO, segmentosCenarioB,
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

// ── Página 12 · Plano B: Cognita Plus → Caixa → manutenção + reserva ──
// Uma fonte de receita (a assinatura). O Caixa Cognita é a MESMA peça do
// Plano A (caixaHTML), na mesma posição: fica parado na transição. As bolsas
// ficam fora da simulação (financiadas à parte), numa nota discreta onde o
// Plano A mostra a parceria universitária.
export const DESTINOS_B = [
  { id: 'manutencao', icone: 'estrutura', titulo: 'Manutenção da plataforma', cor: 'ouro' },
  { id: 'reserva', icone: 'reserva', titulo: 'Reserva e expansão', linha: 'o excedente de cada mês', cor: 'res' },
]
export function criarPlanoB() {
  const { plus, caixa, dest, bolsas, pessoas, barra } = PLANO_B_GEO
  const cMeio = caixa.y + caixa.h / 2
  const fioPlus = curva({ x: plus.x + plus.w, y: plus.y + plus.h / 2 }, { x: caixa.x, y: cMeio })
  const fiosDest = DESTINOS_B.map((d, i) => ({
    ...d,
    d: curva({ x: caixa.x + caixa.w, y: cMeio + (i ? 60 : -60) }, { x: dest.x, y: dest.tops[i] + dest.h / 2 }),
  }))
  const segs = segmentosCenarioB(CENARIO_B.manutencao, CENARIO_B.excedente)
  const E = EQUILIBRIO_B
  const linhaDest = (d) => (d.id === 'manutencao' ? `<em>${preco(MANUTENCAO_B)}</em> por mês` : esc(d.linha))
  const root = div('pf-planob')
  root.innerHTML = `
    <p class="pf-h" data-ref="kFonte" style="left:${SX}px;top:150px">Única fonte de receita</p>
    <svg class="pf-fios" viewBox="0 0 1920 1080" aria-hidden="true">
      <path data-ref="fioPlus" class="pf-fio ouro" d="${fioPlus}"/>
      ${fiosDest.map((f) => `<path data-ref="fio_${f.id}" class="pf-fio ${f.cor}" d="${f.d}"/>`).join('')}
    </svg>
    <div class="pf-plus" data-ref="plus" style="left:${plus.x}px;top:${plus.y}px;width:${plus.w}px;height:${plus.h}px">
      <div class="pf-plus-cab">${ico('plataforma')}<b>${esc(PLUS.plano)}</b></div>
      <p class="pf-plus-preco">${preco(PLUS.precoMes)}</p>
      <p class="pf-plus-por">por mês, por família</p>
      <p class="pf-plus-inclui">só a plataforma · a família faz a mediação</p>
    </div>
    ${caixaHTML()}
    ${DESTINOS_B.map((d, i) => `<div class="pf-no pf-no--destino pf-no--${d.cor} pf-no--b" data-ref="dest_${d.id}" style="left:${dest.x}px;top:${dest.tops[i]}px;width:${dest.w}px;height:${dest.h}px">${ico(d.icone)}<div><b>${esc(d.titulo)}</b><span>${linhaDest(d)}</span></div></div>`).join('')}
    <div class="pf-no pf-no--bolsas" data-ref="bolsas" style="left:${bolsas.x}px;top:${bolsas.y}px;width:${bolsas.w}px;height:${bolsas.h}px">${ico('tutor')}<div><b>${esc(PREMISSA_BOLSAS.titulo)}</b>${PREMISSA_BOLSAS.linhas.map((l) => `<span>${esc(l)}</span>`).join('')}</div></div>

    <p class="pf-h" data-ref="kEq" style="left:${SX}px;top:712px">Ponto de equilíbrio da plataforma · por mês</p>
    <p class="pf-eq-n" data-ref="eqN" style="left:${SX}px;top:748px">${E.familias}</p>
    <div class="pf-pessoas" data-ref="pessoasBox">${Array.from({ length: E.familias }, (_, i) => `<span style="left:${pessoas.x + i * (pessoas.d + pessoas.gap)}px;top:${pessoas.y}px;width:${pessoas.d}px;height:${pessoas.d}px"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.pessoa}</svg></span>`).join('')}</div>
    <div class="pf-eq-t" data-ref="eqT" style="left:${pessoas.x}px;top:${pessoas.y + pessoas.d + 18}px">
      <p><b>famílias assinantes</b> cobrem a manutenção</p>
      <span>${E.familias} × ${preco(PLUS.precoMes)} = <em>${preco(E.receita)}/mês</em> · manutenção ${preco(E.cobre)}/mês</span>
    </div>

    <p class="pf-h" data-ref="kCen" style="left:${barra.x}px;top:712px">Cenário ilustrativo · ${CENARIO_B.familias} famílias</p>
    <p class="pf-cen-f" data-ref="cenF" style="left:${barra.x}px;top:752px">${CENARIO_B.familias} × ${preco(PLUS.precoMes)} = <b>${preco(CENARIO_B.receita)}</b> por mês</p>
    <div class="pf-cen-barra" data-ref="cenBarra">${segs.map((s) => `<div class="pf-cen-seg pf-cen-seg--${s.id}" style="left:${s.x}px;top:${barra.y}px;width:${s.w}px;height:${barra.h}px"><b>${preco(s.valor)}</b></div>`).join('')}</div>
    <div class="pf-cen-leg" data-ref="cenLeg">
      <span class="ouro" style="left:${segs[0].x}px;top:${barra.y + barra.h + 12}px">manutenção</span>
      <span class="res" style="left:${segs[1].x}px;top:${barra.y + barra.h + 12}px">excedente → reserva e expansão</span>
    </div>

    <p class="pf-ressalva-b" data-ref="ressalva" style="left:${SX}px;top:950px">${esc(RESSALVA_B)}</p>
    <p class="pf-nota" data-ref="nota">${AVISO_B}</p>`
  const r = refs(root)
  return {
    root,
    ...r,
    fios: [r.fioPlus, ...DESTINOS_B.map((d) => r[`fio_${d.id}`])],
    destinos: DESTINOS_B.map((d) => r[`dest_${d.id}`]),
    pessoas: [...r.pessoasBox.children],
    segs: [...r.cenBarra.children],
  }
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
