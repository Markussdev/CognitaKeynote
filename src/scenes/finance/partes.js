// Composições da cena finance. Cada `criar*` devolve { root, ...refs } com o
// ESTADO FINAL desenhado a partir de src/data/finance.js — nenhum número é
// digitado aqui. Sem timeline: a cena (index.js) anima; o modo defesa pode
// reutilizar as mesmas peças estáticas.
import {
  FIN, MESES, MARCOS, CAPACIDADE_PLANOS, CUSTO_HORA_TUTOR,
  receitaLiquidaPorCriancaStarter, equilibrioFamilias, equilibrioEscolas,
  reais, preco, porcento, milhares, compacto,
} from '../../data/finance.js'

const A = FIN.assumptions
const C = FIN.costs
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const div = (cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; return n }
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }

const ICON = {
  patrocinio: '<path d="M12 21s-7-4.4-9.3-9A5 5 0 0 1 12 6.1 5 5 0 0 1 21.3 12C19 16.6 12 21 12 21z"/>',
  escola: '<path d="M3 10l9-6 9 6"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/>',
  familia: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20a6 6 0 0 1 12 0"/><path d="M13.5 20a4 4 0 0 1 8 0"/>',
  mediacao: '<circle cx="9" cy="7" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 11l2 2 4-4"/>',
  plataforma: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  crianca: '<circle cx="12" cy="6" r="3"/><path d="M12 9v6M8 12h8M9 21l3-6 3 6"/>',
}
const ico = (k) => `<span class="fx-ico"><svg viewBox="0 0 24 24">${ICON[k]}</svg></span>`

// ── 1. Aprendizado: hora de tutoria × receita líquida da licença ────────
export function criarComparativo() {
  const liquido = receitaLiquidaPorCriancaStarter()
  const MAX_W = 1180
  const k = MAX_W / Math.max(liquido, CUSTO_HORA_TUTOR)
  const root = div('fx-cmp')
  root.innerHTML = `
    <p class="kicker-cena fx-k" data-ref="kicker">Custo da mediação × receita da licença</p>
    <div class="fx-row" data-ref="rowTutor" style="top:330px">
      <p class="fx-row-lbl"><b>Tutoria</b> · 1 hora de tutor</p>
      <div class="fx-line">
        <div class="fx-bar fx-bar--lavanda" data-ref="barTutor" style="width:${Math.round(CUSTO_HORA_TUTOR * k)}px"></div>
        <p class="fx-val" data-ref="valTutor"><b>${reais(CUSTO_HORA_TUTOR)}</b> por hora</p>
      </div>
      <p class="fx-row-note" data-ref="noteTutor">Referência do escopo, sem encargos</p>
    </div>
    <div class="fx-row" data-ref="rowLic" style="top:650px">
      <p class="fx-row-lbl"><b>Licença Starter</b> · receita líquida por criança</p>
      <div class="fx-line">
        <div class="fx-bar fx-bar--ouro" data-ref="barLic" style="width:${Math.round(liquido * k)}px"></div>
        <p class="fx-val" data-ref="valLic"><b>${reais(liquido)}</b> por mês</p>
      </div>
      <p class="fx-row-note" data-ref="noteLic">${preco(A.schoolStarterMonthlyPrice)}/mês ÷ ${CAPACIDADE_PLANOS.starter} crianças, depois do gateway (${porcento(A.gatewayPercent)} + ${reais(A.gatewayFixedPerCharge)}) e do imposto (${porcento(A.taxPercentScenario)})</p>
    </div>`
  return { root, ...refs(root) }
}

// ── 2. Modelo: quem paga o quê ──────────────────────────────────────────
// Geometria fixa (px de palco). Ordem escolhida para não cruzar fluxos:
// patrocinador→mediação no alto, família→plataforma embaixo, escola no meio
// alimentando os dois. Mediação no alto = continuação da barra de tutoria.
const NOS = {
  patroc: { x: 96, y: 222, w: 440, h: 128 },
  escola: { x: 96, y: 476, w: 440, h: 128 },
  familia: { x: 96, y: 730, w: 440, h: 128 },
  mediacao: { x: 840, y: 296, w: 500, h: 140 },
  plataforma: { x: 840, y: 644, w: 500, h: 140 },
  crianca: { x: 1520, y: 470, w: 304, h: 140 },
}
const dir = (n, dy = 0) => ({ x: n.x + n.w, y: n.y + n.h / 2 + dy })
const esq = (n, dy = 0) => ({ x: n.x, y: n.y + n.h / 2 + dy })
const curva = (a, b) => { const mx = (a.x + b.x) / 2; return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}` }

export function criarModelo() {
  const fluxos = [
    { id: 'p1', de: dir(NOS.patroc), para: esq(NOS.mediacao, -18), tipo: 'lavanda proposta', l1: 'Tutoria de uma turma', l2: 'proposta' },
    { id: 'p2', de: dir(NOS.escola, -16), para: esq(NOS.mediacao, 18), tipo: 'lavanda', l1: 'Educadores da escola', l2: 'mediação própria' },
    { id: 'p3', de: dir(NOS.escola, 16), para: esq(NOS.plataforma, -18), tipo: 'ouro', l1: 'Licença', l2: `${preco(A.schoolStarterMonthlyPrice)} a ${preco(A.schoolGrowthMonthlyPrice).replace('R$ ', '')}/mês` },
    { id: 'p4', de: dir(NOS.familia), para: esq(NOS.plataforma, 18), tipo: 'ouro', l1: 'Família Plus', l2: `${preco(A.familyMonthlyPrice)}/mês` },
    { id: 'p5', de: dir(NOS.mediacao), para: esq(NOS.crianca, -18), tipo: 'lavanda' },
    { id: 'p6', de: dir(NOS.plataforma), para: esq(NOS.crianca, 18), tipo: 'ouro' },
  ]
  const no = (id, cls, icon, titulo, sub) => {
    const n = NOS[id]
    return `<div class="fx-node ${cls}" data-ref="no_${id}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px">${ico(icon)}<div><b>${esc(titulo)}</b><span>${esc(sub)}</span></div></div>`
  }
  const root = div('fx-mod')
  root.innerHTML = `
    <p class="kicker-cena fx-k" data-ref="kicker">Quem paga o quê</p>
    <svg class="fx-flows" viewBox="0 0 1920 1080" aria-hidden="true">
      ${fluxos.map((f) => `<path data-ref="f_${f.id}" class="fx-flow ${f.tipo}" d="${curva(f.de, f.para)}"/>`).join('')}
    </svg>
    ${fluxos.filter((f) => f.l1).map((f) => {
      const mx = (f.de.x + f.para.x) / 2
      const my = (f.de.y + f.para.y) / 2
      return `<div class="fx-flow-lbl ${f.tipo}" data-ref="l_${f.id}" style="left:${mx}px;top:${my}px"><b>${esc(f.l1)}</b><span>${esc(f.l2)}</span></div>`
    }).join('')}
    ${no('patroc', 'fx-node--proposta', 'patrocinio', 'Patrocinador', 'proposta · não contratado')}
    ${no('escola', 'fx-node--escola', 'escola', 'Escola ou clínica', 'cliente institucional')}
    ${no('familia', '', 'familia', 'Família', 'assinatura opcional')}
    ${no('mediacao', 'fx-node--lavanda', 'mediacao', 'Mediação humana', 'tutores e educadores')}
    ${no('plataforma', 'fx-node--ouro', 'plataforma', 'Plataforma Cognita', 'software')}
    ${no('crianca', 'fx-node--crianca', 'crianca', 'Criança', 'aprende com mediação')}
    <div class="fx-notes" data-ref="notes">
      <span class="tag-ouro"><i>Preços</i>em validação</span>
      <span>Starter até ${CAPACIDADE_PLANOS.starter} crianças · Growth até ${CAPACIDADE_PLANOS.growth}</span>
      <span>Poder público (B2G): perspectiva de expansão</span>
    </div>`
  const r = refs(root)
  return {
    root,
    ...r,
    nos: Object.keys(NOS).map((k) => r[`no_${k}`]),
    fluxos: fluxos.map((f) => ({ ...f, path: r[`f_${f.id}`], lbl: r[`l_${f.id}`] || null })),
  }
}

// ── 3. Custos e ponto de equilíbrio ────────────────────────────────────
export function criarCustos() {
  const LARG = 1728
  const web = C.webAndEmail
  const prov = C.operatingProvisionEstimate
  const wWeb = Math.round((web / C.monthlyTotal) * LARG)
  const fam = equilibrioFamilias()
  const esc_ = equilibrioEscolas()
  const root = div('fx-cst')
  root.innerHTML = `
    <p class="kicker-cena fx-k" data-ref="kicker">Custos fixos mensais · cenário web</p>
    <p class="fx-total" data-ref="total"><b>${reais(C.monthlyTotal)}</b> por mês</p>
    <div class="fx-stack" data-ref="stack">
      <div class="fx-seg fx-seg--ouro" data-ref="segWeb" style="width:${wWeb}px"></div>
      <div class="fx-seg fx-seg--lavanda" data-ref="segProv" style="width:${LARG - wWeb}px"></div>
    </div>
    <div class="fx-seg-lbls">
      <div data-ref="lblWeb" style="width:${wWeb}px"><b>Web + e-mail · ${reais(web)}</b><span>Supabase, Vercel, Resend e domínio</span></div>
      <div data-ref="lblProv"><b>Provisão operacional · ${preco(prov)}</b><span>estimativa</span></div>
    </div>
    <p class="fx-sub" data-ref="varLbl" style="top:590px">Variam com a receita</p>
    <div class="fx-vars" data-ref="vars">
      <div><b>${porcento(A.gatewayPercent)} + ${reais(A.gatewayFixedPerCharge)}</b><span>gateway, por cobrança</span></div>
      <div><b>${porcento(A.taxPercentScenario)}</b><span>imposto · cenário condicional</span></div>
      <div><b>${porcento(A.reservePercentOfPositiveOperatingResult)}</b><span>reserva do resultado positivo</span></div>
    </div>
    <p class="fx-sub" data-ref="eqLbl" style="top:812px">Ponto de equilíbrio · sem tutoria paga pelo Cognita</p>
    <div class="fx-eq" data-ref="eq">
      <p class="fx-eq-n"><b>${fam}</b> famílias</p>
      <div class="fx-dots" data-ref="dots">${'<span></span>'.repeat(fam)}</div>
      <p class="fx-eq-ou">ou</p>
      <p class="fx-eq-n"><b>${esc_}</b> escolas Starter</p>
      <div class="fx-blocks" data-ref="blocks">${'<span></span>'.repeat(esc_)}</div>
    </div>`
  const r = refs(root)
  return { root, ...r, varItems: [...r.vars.children], dotItems: [...r.dots.children], blockItems: [...r.blocks.children] }
}

// ── 4. Fluxo de caixa: saldo acumulado M1–M12 ──────────────────────────
// Barras = months[].accumulatedBalance (FINANCEIRO.md §Implementação).
// Linha abaixo = monthlyResult, separada, para não confundir as séries.
export const PLOT = { left: 262, right: 1824, top: 236, bottom: 760, min: -2500, max: 25000 }
export function yDe(v) {
  return PLOT.top + ((PLOT.max - v) / (PLOT.max - PLOT.min)) * (PLOT.bottom - PLOT.top)
}
export function slotX(i) {
  const w = (PLOT.right - PLOT.left) / MESES.length
  return PLOT.left + w * (i + 0.5)
}

export function criarCaixa() {
  const BAR_W = 76
  const y0 = yDe(0)
  const grade = [0, 5000, 10000, 15000, 20000, 25000]
  const { menorSaldo, primeiroResultadoPositivo, primeiroSaldoPositivo, final, reservaAnual } = MARCOS
  // Legendas: posição vertical fixa, âncora horizontal no mês do marco.
  const CALL = { min: { top: 520, h: 118 }, pos: { top: 372, h: 118 } }
  const xMin = slotX(menorSaldo.mes - 1)
  const xPos = slotX(primeiroSaldoPositivo.mes - 1)
  const yFinal = yDe(final.saldo)
  const finalRight = slotX(final.mes - 2) - BAR_W / 2 - 28 // à esquerda da barra do mês anterior
  const root = div('fx-cash')
  root.innerHTML = `
    <p class="kicker-cena fx-k" data-ref="kicker">Saldo acumulado projetado · 12 meses</p>
    <div class="fx-axis" data-ref="axis">
      ${grade.map((v) => `<div class="fx-grid${v === 0 ? ' zero' : ''}" style="top:${yDe(v)}px"><span>${milhares(v)}</span></div>`).join('')}
    </div>
    <div class="fx-bars" data-ref="bars">
      ${MESES.map((m, i) => {
        const h = Math.max(2, Math.abs(yDe(m.saldo) - y0))
        const neg = m.saldo < 0
        return `<div class="fx-mbar ${neg ? 'neg' : 'pos'}" data-mes="${m.mes}" style="left:${slotX(i) - BAR_W / 2}px;width:${BAR_W}px;top:${neg ? y0 : y0 - h}px;height:${h}px"></div>`
      }).join('')}
    </div>
    <div class="fx-months" data-ref="months">
      ${MESES.map((m, i) => `<span style="left:${slotX(i)}px">${m.rotulo}</span>`).join('')}
    </div>
    <p class="fx-rowlbl" data-ref="resLbl">Resultado<br>do mês</p>
    <div class="fx-res" data-ref="res">
      ${MESES.map((m, i) => `<span class="${m.resultado < 0 ? 'neg' : 'pos'}${m === primeiroResultadoPositivo ? ' first' : ''}" style="left:${slotX(i)}px">${compacto(m.resultado)}</span>`).join('')}
    </div>
    <div class="fx-call fx-call--neg" data-ref="callMin" style="left:${xMin - 150}px;top:${CALL.min.top}px;height:${CALL.min.h}px">
      <b>${reais(menorSaldo.saldo)}</b><span>${menorSaldo.rotulo}: menor saldo, capital de giro mínimo no modelo</span>
    </div>
    <div class="fx-lead fx-lead--neg" data-ref="leadMin" style="left:${xMin}px;top:${CALL.min.top + CALL.min.h + 8}px;height:${y0 - 6 - (CALL.min.top + CALL.min.h + 8)}px"></div>
    <div class="fx-call fx-call--pos" data-ref="callPos" style="left:${xPos - 70}px;top:${CALL.pos.top}px;height:${CALL.pos.h}px">
      <b>${reais(primeiroSaldoPositivo.saldo, { sinal: true })}</b><span>${primeiroSaldoPositivo.rotulo}: saldo acumulado fica positivo</span>
    </div>
    <div class="fx-lead fx-lead--pos" data-ref="leadPos" style="left:${xPos}px;top:${CALL.pos.top + CALL.pos.h + 8}px;height:${y0 - 6 - (CALL.pos.top + CALL.pos.h + 8)}px"></div>
    <div class="fx-call fx-call--final" data-ref="callFinal" style="right:${1920 - finalRight}px;top:${yFinal - 18}px">
      <b>${reais(final.saldo)}</b><span>${final.rotulo}: saldo projetado, após a reserva</span><span class="res">+ ${reais(reservaAnual)} separados como reserva</span>
    </div>
    <div class="fx-lead fx-lead--h" data-ref="leadFinal" style="left:${finalRight + 8}px;top:${yFinal + 10}px;width:${slotX(final.mes - 1) - BAR_W / 2 - 10 - (finalRight + 8)}px"></div>
    <p class="fx-legend" data-ref="legend">
      <span><b>Projeção</b> · cenário web · saldo inicial zero · começa com ${A.initialSchools} escola e ${A.initialFamilies} famílias · +${A.netNewFamiliesPerMonth} famílias líquidas/mês · +1 escola a cada ${A.newSchoolEveryMonths} meses</span>
      <span>Imposto ${porcento(A.taxPercentScenario)} (condicional) · gateway ${porcento(A.gatewayPercent)} + ${reais(A.gatewayFixedPerCharge)} · <b>tutoria fora do caixa</b> · ${final.rotulo}: ${final.escolas} escolas e ${final.familias} famílias são metas, não clientes</span>
    </p>`
  const r = refs(root)
  return {
    root,
    ...r,
    barItems: [...r.bars.children],
    resItems: [...r.res.children],
    monthItems: [...r.months.children],
    gridItems: [...r.axis.children],
    callouts: [[r.callMin, r.leadMin], [r.callPos, r.leadPos], [r.callFinal, r.leadFinal]],
  }
}

// ── V2 · página 9: aprendizado + quem paga, numa composição ─────────────
// Em cima, POR QUE a mediação precisa de financiamento próprio (mesma
// escala: 1 hora de tutor × receita líquida da licença por criança/mês).
// Embaixo, dois trilhos sem fios cruzados: quem paga a plataforma e quem
// sustenta a mediação. Patrocínio = proposta, não contratado; B2G =
// perspectiva de expansão; preços em validação.
export function criarSustentacao() {
  const liquido = receitaLiquidaPorCriancaStarter()
  const MAX_W = 760
  const k = MAX_W / Math.max(liquido, CUSTO_HORA_TUTOR)
  const pagador = (nome, detalhe, cls = '') => `<div class="fm-pag ${cls}"><b>${esc(nome)}</b><span>${esc(detalhe)}</span></div>`
  const root = div('fm')
  root.innerHTML = `
    <p class="fm-h" data-ref="hAprendemos" style="top:160px">O que aprendemos</p>
    <div class="fm-barras" data-ref="barras">
      <div class="fm-linha"><p class="fm-lbl">1 hora de tutor</p><div class="fm-row"><div class="fm-bar fm-bar--lavanda" style="width:${Math.round(CUSTO_HORA_TUTOR * k)}px"></div><p class="fm-val">${reais(CUSTO_HORA_TUTOR)}</p></div></div>
      <div class="fm-linha"><p class="fm-lbl">Licença por criança, por mês</p><div class="fm-row"><div class="fm-bar fm-bar--ouro" style="width:${Math.round(liquido * k)}px"></div><p class="fm-val">${reais(liquido)}</p></div></div>
    </div>
    <p class="fm-concl" data-ref="concl">Por isso, separamos a <em class="ouro">plataforma</em> da <em class="lav">mediação</em>.</p>

    <div class="fm-regua" data-ref="regua"></div>
    <p class="fm-h" data-ref="hPagam" style="top:546px">Quem paga</p>
    <div class="fm-trilho fm-trilho--ouro" data-ref="trilhoPlat" style="top:606px">
      <p class="fm-t"><b>Plataforma</b><span>software</span></p>
      ${pagador('Escolas e clínicas · B2B', `${preco(A.schoolStarterMonthlyPrice)} a ${preco(A.schoolGrowthMonthlyPrice)}/mês`)}
      ${pagador('Famílias · B2C', `${preco(A.familyMonthlyPrice)}/mês`)}
      ${pagador('Poder público · B2G', 'perspectiva de expansão', 'fm-pag--futuro')}
    </div>
    <div class="fm-trilho fm-trilho--lavanda" data-ref="trilhoMed" style="top:782px">
      <p class="fm-t"><b>Mediação</b><span>humana</span></p>
      ${pagador('Educadores da escola', 'mediação própria')}
      ${pagador('Patrocínio de turmas', 'proposta · não contratado', 'fm-pag--futuro')}
    </div>
    <p class="fm-fonte" data-ref="fonte">Preços em validação · Starter até ${CAPACIDADE_PLANOS.starter} crianças, Growth até ${CAPACIDADE_PLANOS.growth} · receita líquida após gateway e imposto de ${porcento(A.taxPercentScenario)}</p>`
  const r = refs(root)
  return {
    root,
    ...r,
    linhas: [...r.barras.children],
    barrasEl: [...r.barras.querySelectorAll('.fm-bar')],
    pagPlat: [...r.trilhoPlat.querySelectorAll('.fm-pag')],
    pagMed: [...r.trilhoMed.querySelectorAll('.fm-pag')],
    rotTrilhos: [r.trilhoPlat.querySelector('.fm-t'), r.trilhoMed.querySelector('.fm-t')],
  }
}
