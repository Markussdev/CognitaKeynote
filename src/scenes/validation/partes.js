// Composições da cena validation. Dados: src/data/validacao.js.
// Fotos: usadas quando o arquivo existe e `?fotos=off` não foi pedido;
// senão, composição textual equivalente (mesmas legendas). Autorização de
// imagem continua PENDENTE (docs/ASSETS.md) — não é presumida.
import { asset, hasAsset } from '../../assets.js'
import { criarCiclo } from '../../components/ciclo.js'
import {
  RUAKE, EVOLUCAO, NATIVIDADE, MUNDO_SENAI, STATUS,
  duracaoMin, formatHora, formatDuracao,
} from '../../data/validacao.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const div = (cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; return n }
const refs = (root) => { const r = {}; root.querySelectorAll('[data-ref]').forEach((n) => { r[n.dataset.ref] = n }); return r }

export function fotosLiberadas() {
  return typeof location === 'undefined' || new URLSearchParams(location.search).get('fotos') !== 'off'
}

// Moldura de foto com recorte opcional (px da imagem original).
function foto({ arquivo, recorte }, { w, h }, alt) {
  if (!recorte) {
    return `<div class="vx-foto" style="width:${w}px;height:${h}px"><img src="${asset(arquivo)}" alt="${esc(alt)}" style="width:100%;height:100%;object-fit:cover"></div>`
  }
  const s = w / recorte.w
  return `<div class="vx-foto" style="width:${w}px;height:${Math.round(recorte.h * s)}px"><img src="${asset(arquivo)}" alt="${esc(alt)}" style="position:absolute;width:${recorte.largura * s}px;height:${recorte.altura * s}px;left:${-recorte.x * s}px;top:${-recorte.y * s}px"></div>`
}

// Substituto textual da foto (mesmo tamanho, mesmas informações da legenda,
// que então fica oculta para não repetir).
function semFoto(titulo, linhas, { w, h }) {
  return `<div class="vx-foto vx-foto--texto" style="width:${w}px;height:${h}px"><b>${esc(titulo)}</b>${linhas.map((l) => `<span>${esc(l)}</span>`).join('')}</div>`
}

const usaFoto = (f) => f && hasAsset(f.arquivo) && fotosLiberadas()

// ── 1. Escuta: Ruaké/UFPA, 30 min previstos → 3h20 ──────────────────────
export const LINHA = { x0: 96, x1: 1824, y: 900 }
export function criarEscuta() {
  const total = duracaoMin(RUAKE)
  const k = (LINHA.x1 - LINHA.x0) / total
  const wPrev = Math.round(RUAKE.previstoMin * k)
  const FOTO = { w: 1120, h: 522 }
  const fimPrevisto = { h: RUAKE.inicio.h + Math.floor((RUAKE.inicio.m + RUAKE.previstoMin) / 60), m: (RUAKE.inicio.m + RUAKE.previstoMin) % 60 }
  const ticks = []
  for (let h = RUAKE.inicio.h + 1; h <= RUAKE.fim.h; h += 1) ticks.push({ h, m: 0 })
  const minDe = (t) => t.h * 60 + t.m - (RUAKE.inicio.h * 60 + RUAKE.inicio.m)

  const root = div('vx-escuta')
  root.innerHTML = `
    <div class="vx-foto-wrap" data-ref="foto" style="left:96px;top:150px">
      ${usaFoto(RUAKE.foto)
        ? foto(RUAKE.foto, FOTO, `${RUAKE.foto.descricao} — ${RUAKE.instituicao}`)
        : semFoto(RUAKE.instituicao, [RUAKE.interlocutores, `${RUAKE.formato} · ${RUAKE.data}`], FOTO)}
    </div>
    <div class="vx-legenda${usaFoto(RUAKE.foto) ? '' : ' vx-legenda--oculta'}" data-ref="legenda" style="left:96px;top:${150 + FOTO.h + 26}px">
      <b>${esc(RUAKE.instituicao)}</b>
      <span>${esc(RUAKE.interlocutores)} · ${esc(RUAKE.formato.toLowerCase())} · ${esc(RUAKE.data)}</span>
    </div>
    <div class="vx-duracao" data-ref="duracao">
      <p class="vx-duracao-n"><b>${formatDuracao(total)}</b>de diálogo</p>
      <p class="vx-duracao-prev">previstos: <b>${RUAKE.previstoMin} min</b></p>
    </div>
    <div class="vx-linha" data-ref="linha">
      <div class="vx-trilho"></div>
      <div class="vx-seg vx-seg--real" data-ref="segReal" style="left:${LINHA.x0}px;width:${LINHA.x1 - LINHA.x0}px"></div>
      <div class="vx-seg vx-seg--prev" data-ref="segPrev" style="left:${LINHA.x0}px;width:${wPrev}px"></div>
      <p class="vx-seg-lbl vx-seg-lbl--prev" data-ref="lblPrev" style="left:${LINHA.x0}px">Previsto · ${RUAKE.previstoMin} min</p>
      <p class="vx-seg-lbl vx-seg-lbl--real" data-ref="lblReal" style="right:${1920 - LINHA.x1}px">Realizado · ${formatHora(RUAKE.inicio)} às ${formatHora(RUAKE.fim)}</p>
      <div class="vx-ticks" data-ref="ticks">
        <span style="left:${LINHA.x0}px">${formatHora(RUAKE.inicio)}</span>
        <span class="prev" style="left:${LINHA.x0 + wPrev}px">${formatHora(fimPrevisto)}</span>
        ${ticks.filter((t) => minDe(t) > RUAKE.previstoMin + 15 && minDe(t) < total - 15).map((t) => `<span style="left:${LINHA.x0 + minDe(t) * k}px">${formatHora(t)}</span>`).join('')}
        <span style="left:${LINHA.x1}px">${formatHora(RUAKE.fim)}</span>
      </div>
    </div>`
  return { root, ...refs(root) }
}

// ── 2. Aprendizado: de atividades padronizadas ao ciclo ───────────────
export function criarEvolucao() {
  const ciclo = criarCiclo({ tamanho: 'palco', className: 'vx-ciclo' })
  const root = div('vx-evolucao')
  root.innerHTML = `
    <p class="kicker-cena vx-k" data-ref="kicker">${esc(EVOLUCAO.titulo)}</p>
    <div class="vx-antes" data-ref="antes">
      <p class="vx-rot"><b>${esc(EVOLUCAO.antes.rotulo)}</b> · ${esc(EVOLUCAO.antes.descricao)}</p>
      <div class="vx-cadeia" data-ref="cadeia">
        ${EVOLUCAO.antes.passos.map((p, i) => `${i ? '<span class="vx-seta">→</span>' : ''}<span class="vx-elo">${esc(p)}</span>`).join('')}
      </div>
    </div>
    <div class="vx-depois" data-ref="depois">
      <p class="vx-rot vx-rot--ouro" data-ref="depoisRot"><b>${esc(EVOLUCAO.depois.rotulo)}</b> · ${esc(EVOLUCAO.depois.descricao)}</p>
    </div>
    <div class="vx-aprendi" data-ref="aprendi">
      <span class="vx-aprendi-lbl">O que aprendemos</span>
      ${EVOLUCAO.aprendizados.map((a) => `<span class="tag-ouro">${esc(a)}</span>`).join('')}
    </div>
    <p class="vx-fonte" data-ref="fonte">${esc(EVOLUCAO.fonte)}</p>`
  root.querySelector('[data-ref="depois"]').appendChild(ciclo.el)
  const r = refs(root)
  return { root, ...r, ciclo, elos: [...r.cadeia.children], tags: [...r.aprendi.querySelectorAll('.tag-ouro')] }
}

// ── 3. Orientação: Espaço Natividade + Mundo SENAI + status ───────────
export function criarOrientacao() {
  const FOTO = { w: 1080, h: 441 }
  const f = NATIVIDADE.foto
  const altura = usaFoto(f) ? Math.round(f.recorte.h * (FOTO.w / f.recorte.w)) : FOTO.h
  const root = div('vx-orient')
  root.innerHTML = `
    <div class="vx-foto-wrap" data-ref="foto" style="left:96px;top:150px">
      ${usaFoto(f)
        ? foto(f, FOTO, `${f.descricao} — ${NATIVIDADE.instituicao}`)
        : semFoto(NATIVIDADE.instituicao, [NATIVIDADE.interlocutor, `${NATIVIDADE.formato} · ${NATIVIDADE.data}`], { w: FOTO.w, h: altura })}
    </div>
    <div class="vx-legenda${usaFoto(f) ? '' : ' vx-legenda--oculta'}" data-ref="legenda" style="left:96px;top:${150 + altura + 26}px">
      <b>${esc(NATIVIDADE.instituicao)}</b>
      <span>${esc(NATIVIDADE.interlocutor)} · ${esc(NATIVIDADE.formato.toLowerCase())} · ${esc(NATIVIDADE.data)}</span>
    </div>
    <div class="vx-recs" data-ref="recs">
      <p class="vx-recs-lbl">Orientações · síntese</p>
      ${NATIVIDADE.recomendacoes.map((x) => `<p class="vx-rec">${esc(x)}</p>`).join('')}
    </div>
    <div class="vx-senai" data-ref="senai">
      <p class="vx-senai-t"><b>${esc(MUNDO_SENAI.evento)}</b><span>${esc(MUNDO_SENAI.data)}</span></p>
      <p class="vx-senai-d">${esc(MUNDO_SENAI.natureza)}</p>
      <span class="vx-ressalva">${esc(MUNDO_SENAI.ressalva)}</span>
    </div>
    <div class="vx-status" data-ref="status">
      <p><span>Até aqui</span>${esc(STATUS.feito)}</p>
      <p class="prox"><span>Próximo passo · ${esc(STATUS.proximoStatus)}</span>${esc(STATUS.proximo)}</p>
    </div>`
  const r = refs(root)
  return { root, ...r, recItems: [...r.recs.querySelectorAll('.vx-rec')] }
}
