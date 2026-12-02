// Painel Riscos. Dados: src/data/riscos.js (matriz de riscos v1.xlsx).
import {
  RISCOS_POR_NIVEL, DEPENDENCIAS, IMPACTO_MAXIMO, DEMAIS, RESPOSTAS_V23,
  FONTE_RISCOS, ESCALA_FONTE, AVISO_RISCOS, ESCALA,
} from '../../data/riscos.js'
import { quadro, esc } from './comum.js'

const nomeEscala = (v, eixo) => ESCALA.find((e) => e.valor === v)?.[eixo]?.toLowerCase()
const ixp = (r) => `impacto ${r.impacto} × probabilidade ${r.probabilidade}`
const PLANO = 'Plano de ação proposto · medidas iniciais, a ajustar aos responsáveis, parceiros e recursos disponíveis'

// 2.1 Os dez riscos ordenados pelo risco inerente (trilho = escala 1–100).
export function matriz(tela) {
  const topo = new Set(DEPENDENCIAS.map((r) => r.id))
  const corpo = `
    <div class="dp-rm">
      <div class="dp-rm-head"><span>Risco</span><span></span><span>Impacto × probabilidade</span><span>Risco inerente · 1 a 100</span><span></span></div>
      ${RISCOS_POR_NIVEL.map((r) => `
      <div class="dp-rm-row${topo.has(r.id) ? ' topo' : ''}">
        <b class="cod">${r.id}</b>
        <span class="nome">${esc(r.rotulo)}</span>
        <span class="ixp">${r.impacto} × ${r.probabilidade}</span>
        <span class="trilho"><i style="width:${r.nivel}%"></i></span>
        <b class="nivel">${r.nivel}</b>
      </div>`).join('')}
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--riscos',
    fonte: `Risco inerente = impacto × probabilidade · ${esc(ESCALA_FONTE)} · <b>${esc(AVISO_RISCOS)}</b><br>${esc(FONTE_RISCOS)}`,
  })
}

// 2.2 R01 e R08: descrição integral, plano de ação original (matriz v1) e a
// resposta proposta na v2.3. Índice preservado; nada de risco residual.
export function dependencias(tela) {
  const corpo = `
    <div class="dp-dep">
      ${DEPENDENCIAS.map((r) => {
        const v = RESPOSTAS_V23[r.id]
        return `
      <section>
        <p class="dp-dep-n"><b>${r.nivel}</b><span><i>${r.id} · ${esc(r.macroprocesso)}</i>${ixp(r)}</span></p>
        <h2>${esc(r.descricao)}</h2>
        <p class="dp-sub">Resposta proposta na v2.3</p>
        <p class="dp-txt dp-v23"><b>${esc(v.resposta)} + ${esc(v.complemento)}</b> · ${esc(v.detalhe)}</p>
        <p class="dp-sub">Plano de ação da matriz</p>
        <ul>${r.medidas.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        <p class="dp-txt soft">Acompanhar: ${esc(r.acompanhar)}</p>
      </section>`
      }).join('')}
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--riscos',
    fonte: `Índices inerentes da matriz v1, sem nota de risco residual · patrocínio e parceria universitária são propostas, não contratos<br>${esc(FONTE_RISCOS)} · Escopo v2.3 §12–§14`,
  })
}

// 2.3 Os três riscos de impacto 10 (muito alto).
export function operacao(tela) {
  const corpo = `
    <div class="dp-op">
      ${IMPACTO_MAXIMO.map((r) => `
      <section>
        <p class="dp-dep-n"><b>${r.nivel}</b><span><i>${r.id}</i>impacto ${nomeEscala(r.impacto, 'impacto')} × probabilidade ${nomeEscala(r.probabilidade, 'probabilidade')}</span></p>
        <h2>${esc(r.rotulo)}</h2>
        <p class="dp-sub">Para reduzir</p>
        <ul>${r.medidas.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      </section>`).join('')}
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--riscos',
    fonte: `${PLANO} · planos de resposta, não incidentes ocorridos<br>${esc(FONTE_RISCOS)}`,
  })
}

// 2.4 Demais riscos (nível 40 ou menos), uma linha de medida cada.
export function demais(tela) {
  const corpo = `
    <div class="dp-dm">
      ${DEMAIS.map((r) => `
      <div class="dp-dm-row">
        <p class="dp-dm-n"><b>${r.nivel}</b><span>${r.id}</span></p>
        <h2>${esc(r.rotulo)}</h2>
        <p>${esc(r.medidas[0])}</p>
      </div>`).join('')}
    </div>`
  return quadro(tela, corpo, {
    classe: 'dp--riscos',
    fonte: `${PLANO}<br>${esc(FONTE_RISCOS)}`,
  })
}
