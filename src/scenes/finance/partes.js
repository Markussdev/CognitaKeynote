// Composições do bloco financeiro (páginas 9 a 12). Cada `criar*`
// devolve { root, ...refs } com o ESTADO FINAL desenhado a partir de
// src/data/finance.js (v2.3: páginas 9, 10 e 12), src/data/plano-a.js
// (página 11) e src/data/riscos.js — nenhum número é digitado aqui.
// Sem timeline: as cenas animam; o modo defesa pode reutilizar as peças.
import {
  FIN, META, TAXA, BOLSAS, UNIDADE, PARTE_TUTOR, PLANO_B,
  reais, preco, pct, mil, AVISO_SEM_IMPOSTOS,
} from '../../data/finance.js'
import {
  PREMISSAS_A, MESES_A, TOTAIS_A, COTAS_A, HORAS_SEMANAIS_A, AVISO_A,
} from '../../data/plano-a.js'
import { RISCOS_POR_NIVEL, DEPENDENCIAS, RESPOSTAS_V23 } from '../../data/riscos.js'
import { ICON, ico } from './diagrama.js'
import {
  BARRA, segmentosDaBarra, LEGENDAS_EXTERNAS, LEGENDA_TOPO, guiaDaLegenda, RISCO_LINHA, GRAF, alturaCaixa,
} from './geometria.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const div = (cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; return n }
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }
const SX = 96

// ── Página 9 · planejamento: meta, composição e unidade operacional ────
export function criarPlanejamento() {
  const segs = segmentosDaBarra()
  const seg = Object.fromEntries(segs.map((s) => [s.id, s]))
  const [bolsas] = segs
  const yB = BARRA.y + BARRA.h
  const cores = { bolsas: 'lav', estrutura: 'ouro', reserva: 'res', desenvolvimento: 'dev' }
  const taxaX0 = seg.reserva.x
  const taxaX1 = seg.desenvolvimento.x + seg.desenvolvimento.w
  // Unidade operacional: tutor à esquerda, quatro crianças num arco.
  const TUTOR = { x: 176, y: 880 }
  const KIDS = [[322, 822], [372, 862], [372, 918], [322, 958]]
  const pontos = Array.from({ length: BOLSAS.tutores }, (_, i) => (i < BOLSAS.integrais ? 'cheia' : 'meia'))
  const root = div('pf-plan')
  root.innerHTML = `
    <p class="pf-h" data-ref="kMeta" style="left:${SX}px;top:150px">Meta de captação · ano 1</p>
    <p class="pf-hero" data-ref="hero">${reais(META.valor)}</p>
    <p class="pf-hero-sub" data-ref="heroSub">para <b>${META.criancas} crianças</b> e <b>${META.tutores} tutores</b> · projeção, não contratada</p>

    <div class="pf-taxa" data-ref="taxa" style="left:${taxaX0}px;width:${taxaX1 - taxaX0}px">
      <p><b>Taxa Cognita</b> · ${pct(TAXA.sobreCustoDireto)} sobre o custo direto</p>
      <i></i>
    </div>

    <div class="pf-barra" data-ref="barra" style="top:${BARRA.y}px;height:${BARRA.h}px">
      ${segs.map((s) => `<div class="pf-seg pf-seg--${cores[s.id]}" data-seg="${s.id}" style="left:${s.x - SX}px;width:${s.w}px"></div>`).join('')}
    </div>
    <div class="pf-med" data-ref="med" style="left:${bolsas.x}px;top:${BARRA.y}px;width:${bolsas.w}px;height:${BARRA.h}px">
      <span>${ico('tutor')}<b>Mediação humana</b> · ${pct(PARTE_TUTOR)} do custo direto</span>
    </div>

    <div class="pf-leg-bolsas" data-ref="legBolsas" style="left:${SX}px;top:${yB + 26}px">
      <b>Bolsas dos tutores</b><span>${preco(bolsas.valor)} por ano</span>
    </div>
    <svg class="pf-guias" data-ref="guias" viewBox="0 0 1920 1080" aria-hidden="true">
      ${LEGENDAS_EXTERNAS.map((l) => `<polyline class="pf-guia" points="${guiaDaLegenda(seg[l.id], l).map((p) => p.join(',')).join(' ')}"/>`).join('')}
    </svg>
    ${LEGENDAS_EXTERNAS.map((l) => `<div class="pf-leg pf-leg--${cores[l.id]}" data-ref="leg_${l.id}" style="left:${l.centro - 130}px;top:${LEGENDA_TOPO}px"><b>${esc(seg[l.id].rotulo)}</b><span>${mil(seg[l.id].valor)}</span></div>`).join('')}

    <p class="pf-h" data-ref="kUnidade" style="left:${SX}px;top:762px">Unidade operacional</p>
    <svg class="pf-rede" data-ref="rede" viewBox="0 0 1920 1080" aria-hidden="true">
      ${KIDS.map(([x, y]) => `<line x1="${TUTOR.x}" y1="${TUTOR.y}" x2="${x}" y2="${y}"/>`).join('')}
    </svg>
    <div class="pf-pessoa pf-pessoa--tutor" data-ref="tutor" style="left:${TUTOR.x - 52}px;top:${TUTOR.y - 52}px"><svg viewBox="0 0 24 24">${ICON.tutor}</svg></div>
    ${KIDS.map(([x, y], i) => `<div class="pf-pessoa pf-pessoa--crianca" data-ref="kid${i}" style="left:${x - 26}px;top:${y - 26}px"><svg viewBox="0 0 24 24">${ICON.crianca}</svg></div>`).join('')}
    <div class="pf-unidade" data-ref="unidade">
      <p class="pf-un-t"><b>1 tutor</b> · ${UNIDADE.criancas} crianças</p>
      <p>Bolsa de <em>${preco(UNIDADE.bolsa)}/mês</em> · ${UNIDADE.horasSemana} h por semana</p>
      <p>${UNIDADE.sessoesSemana} sessão semanal de ${UNIDADE.horasSessao} h por criança</p>
    </div>
    <div class="pf-bolsas" data-ref="bolsasN">
      <div class="pf-pontos">${pontos.map((p) => `<span class="${p}"></span>`).join('')}</div>
      <p><b>${BOLSAS.integrais}</b> bolsas integrais + <b>${BOLSAS.parciais}</b> meia bolsa</p>
      <p class="pf-mini">${BOLSAS.tutores} tutores · a meia bolsa acompanha ${BOLSAS.criancasNaParcial} crianças</p>
    </div>
    <p class="pf-nota" data-ref="nota">${AVISO_SEM_IMPOSTOS} · bolsas e estrutura = custo direto; a taxa Cognita é somada a ele</p>`
  const r = refs(root)
  return {
    root,
    ...r,
    segs: [...r.barra.children],
    legendas: LEGENDAS_EXTERNAS.map((l) => r[`leg_${l.id}`]),
    guias: [...r.guias.children],
    criancas: KIDS.map((_, i) => r[`kid${i}`]),
    linhasRede: [...r.rede.children],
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

// ── Página 12 · faixa do Plano B: equilíbrio da estrutura + ressalva ──
export const MATRIZ_B = { colunas: 25, total: META.criancas }
export function criarFaixaPlanoB() {
  const n = PLANO_B.equilibrioComTutor.familias
  const plus = PLANO_B.equilibrioPlus.familias
  const root = div('pf-faixa pf-faixa--b')
  root.innerHTML = `
    <p class="pf-h" data-ref="kEq" style="left:${SX}px;top:712px">Equilíbrio da estrutura mensal</p>
    <div class="pf-matriz" data-ref="matriz">${Array.from({ length: MATRIZ_B.total }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>
    <p class="pf-eq" data-ref="eq"><b>${n}</b> famílias com tutor <i>ou</i> <b>${plus}</b> famílias Plus cobrem a estrutura mensal</p>
    <p class="pf-eq-nota" data-ref="eqNota">Antes de impostos e taxas de pagamento · cobre a estrutura (${reais(PLANO_B.estruturaMensal)}/mês), não a operação inteira</p>
    <div class="pf-ressalva" data-ref="ressalva">
      <b>Preço de tutoria elevado</b>
      <b>modelo de contingência</b>
      <span>Pode ser parcial: vaga com cota segue no Plano A</span>
    </div>
    <p class="pf-nota" data-ref="nota">Família com tutor = mesmo custo por criança do Plano A (${preco(PLANO_B.comTutor.precoMes)}/mês) · ${AVISO_SEM_IMPOSTOS}</p>`
  const r = refs(root)
  const pontos = [...r.matriz.children]
  return { root, ...r, pontos, destacados: pontos.slice(0, n) }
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
export const ENTRADAS_B = [
  { id: 'tutor', icone: 'familia', titulo: PLANO_B.comTutor.plano, valor: `${preco(PLANO_B.comTutor.precoMes)}/mês`, detalhe: `${FIN.premissas.horasPorSessao} h por semana` },
  { id: 'plus', icone: 'plataforma', titulo: 'Família Plus · sem tutor', valor: `${preco(PLANO_B.plus.precoMes)}/mês`, detalhe: 'a família media' },
  { id: 'cotas', icone: 'patrocinio', titulo: 'Cotas do Plano A', detalhe: 'seguem onde houver patrocínio', fantasma: true },
]
