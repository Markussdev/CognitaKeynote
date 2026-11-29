// Telas adultas em escala de palco. Rótulos e estrutura = código do Hub:
//  - perfil:   js/pages/perfil-crianca.js (faixa, indicadores, 2 cards)
//  - wizard:   js/pages/tutor/atividades.js (renderStep2, "Ajustar para X")
//  - registro: js/pages/tutor/sessoes.js (renderStep2, "Como foi")
//  - família:  js/pages/responsavel.js (renderDevolutivaCard)
// Os dados vêm do caso fictício (src/scenes/applicability/caso.js).
import { asset } from '../assets.js'
import { MOLDES_REGISTRO } from './moldes-registro.js'
import { PARTICIPACAO_OPTS, APOIO_OPTS, RESULTADO_OPTS, COMO_ENCERROU_LABEL, formatDuracaoAprox } from './registro-sessao.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const ICON = {
  idade: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  escola: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  atencao: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/>',
  aprender: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
  preferencias: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
}
const ico = (name, tone = '') => `<span class="k-ico ${tone}"><svg viewBox="0 0 24 24">${ICON[name]}</svg></span>`
const chips = (list, key) => list.map((t, i) => `<span class="k-chip" data-chip="${key}-${i}">${esc(t)}</span>`).join('')

function rail(caso) {
  return `
  <aside class="win-rail">
    <img class="rail-logo" src="${asset('cognita-logo-horizontal-trim.png')}" alt="" />
    <span class="rail-ws">Workspace do tutor</span>
    <div class="rail-group">Painel</div>
    <div class="rail-link">Início</div>
    <div class="rail-group">Acompanhamento</div>
    <div class="rail-link active">${esc(caso.crianca.nome)}</div>
    <div class="rail-group">Recursos</div>
    <div class="rail-link">Biblioteca</div>
    <div class="rail-link">Sessões</div>
  </aside>`
}

function viewPerfil(caso) {
  const c = caso.crianca
  return `
  <div class="win-view" data-view="perfil" style="width:${caso.layout.perfilW}px">
    <header class="k-band">
      <div class="k-avatar" aria-hidden="true">${esc(c.nome[0])}</div>
      <div>
        <p class="kicker">Perfil pedagógico</p>
        <h1>${esc(c.nome)}</h1>
        <p class="sub">Resumo pedagógico para orientar tutor, família e equipe.</p>
        <div class="k-meta"><span><i class="dot"></i>Em acompanhamento</span><span>Tutor: ${esc(caso.tutor.nome)}</span></div>
      </div>
    </header>
    <section class="k-stats">
      <div class="k-card k-stat">${ico('idade')}<div><div class="lbl">Idade</div><div class="val">${c.idade} anos</div></div></div>
      <div class="k-card k-stat">${ico('escola', 'ouro')}<div><div class="lbl">Escolaridade</div><div class="val">${esc(c.escolaridade)}</div></div></div>
      <div class="k-card k-stat">${ico('atencao', 'rosa')}<div><div class="lbl">Tempo de atenção</div><div class="val">${esc(c.atencao)}</div></div></div>
    </section>
    <section class="k-cols">
      <div class="k-card">
        <div class="k-card-h">${ico('aprender')}<h3>Perfil de aprendizagem</h3></div>
        <dl class="k-kv">
          <div><dt>Foco em matemática</dt><dd>${chips(c.focoMatematica, 'foco')}</dd></div>
          <div><dt>Aprende melhor com</dt><dd>${chips(c.aprendeMelhor, 'aprende')}</dd></div>
        </dl>
      </div>
      <div class="k-card">
        <div class="k-card-h">${ico('preferencias', 'rosa')}<h3>Dificuldades e preferências</h3></div>
        <dl class="k-kv">
          <div><dt>O que motiva</dt><dd>${chips(c.motiva, 'motiva')}</dd></div>
          <div><dt>O que evitar</dt><dd>${chips(c.evitar, 'evitar')}</dd></div>
        </dl>
      </div>
    </section>
  </div>`
}

function pills(min, max, selected, key) {
  let out = ''
  for (let n = min; n <= max; n += 1) out += `<span class="k-pill${n === selected ? ' selected' : ''}" data-pill="${key}-${n}">${n}</span>`
  return `<div class="k-pills" data-pills="${key}">${out}</div>`
}

function viewWizard(caso) {
  const c = caso.crianca
  const molde = MOLDES_REGISTRO[caso.atividade.molde]
  const campos = Object.fromEntries(molde.campos.map((f) => [f.key, f]))
  const tema = molde.temas.find((t) => t.id === caso.atividade.tema)
  const cfg = caso.atividade.configPadrao
  return `
  <div class="win-view" data-view="wizard" style="width:${caso.layout.wizardW}px">
    <div class="k-head">
      <h2>Criar atividade</h2>
      <p>para ${esc(c.nome)} · ${c.idade} anos · Passo 2 de 3</p>
    </div>
    <div class="k-steps">
      <span class="k-step done"><span class="dot">✓</span>Experiência</span>
      <span class="k-step current"><span class="dot">2</span>Ajustar</span>
      <span class="k-step"><span class="dot">3</span>Revisar</span>
    </div>
    <div class="k-block">
      <p class="k-q">Qual será o tema?</p>
      <span class="k-option selected" data-ref="temaOpt"><span class="odot"></span>${esc(tema.label)}</span>
    </div>
    <div class="k-block">
      <p class="k-q">Ajustar para ${esc(c.nome)}</p>
      <div class="k-field">
        <div class="k-field-h"><label>${esc(campos.quantidade.label)}</label><span class="k-num" data-ref="qtdNum">${cfg.quantidade}</span></div>
        <div class="k-slider" data-ref="slider" data-min="${campos.quantidade.min}" data-max="${campos.quantidade.max}">
          <span class="track"></span><span class="fill" data-ref="sliderFill"></span><span class="thumb" data-ref="sliderThumb"></span>
        </div>
      </div>
      <div class="k-row2">
        <div class="k-field"><label>${esc(campos.nivel.label)}</label>${pills(campos.nivel.min, campos.nivel.max, cfg.nivel, 'nivel')}</div>
        <div class="k-field"><label>${esc(campos.rodadas.label)}</label>${pills(campos.rodadas.min, campos.rodadas.max, cfg.rodadas, 'rodadas')}</div>
      </div>
    </div>
  </div>`
}

function opcaoLabel(opts, val) {
  return opts.find((o) => o.val === val)?.label ?? '—'
}

function viewRegistro(caso) {
  const c = caso.crianca
  const r = caso.registro
  const e = caso.execucao
  const molde = MOLDES_REGISTRO[caso.atividade.molde]
  const temaLabel = molde.temas.find((t) => t.id === caso.atividade.tema)?.label || ''
  const titulo = molde.tituloPadrao(temaLabel)
  // = Hub renderExecCard(): "Nível N · Concluída · 3 min · precisou de mais fácil"
  const detalhes = [
    `Nível ${e.nivelFinal}`,
    COMO_ENCERROU_LABEL[e.comoEncerrou],
    formatDuracaoAprox(e.tempoSegundos),
    e.precisouMaisFacil ? 'precisou de mais fácil' : null,
  ].filter(Boolean).join(' · ')
  const linha = (q, opts, val) => `
    <div class="k-answer"><p class="k-q">${esc(q)}</p><span class="k-option selected"><span class="odot"></span>${esc(opcaoLabel(opts, val))}</span></div>`
  return `
  <div class="win-view" data-view="registro" style="width:${caso.layout.registroW}px">
    <div class="k-head">
      <h2>Registrar sessão de ${esc(c.nome)}</h2>
      <p>Passo 2 de 3</p>
    </div>
    <div class="k-steps">
      <span class="k-step done"><span class="dot">✓</span>O que aconteceu</span>
      <span class="k-step current"><span class="dot">2</span>Como foi</span>
      <span class="k-step"><span class="dot">3</span>Família</span>
    </div>
    <div class="k-exec" data-ref="exec"><span class="chk">✓</span><div><strong>${esc(titulo)}</strong><span>${esc(detalhes)}</span></div></div>
    <div data-ref="answers">
      ${linha(`Como ${c.nome} participou?`, PARTICIPACAO_OPTS, r.participacao)}
      ${linha('Quanto apoio foi necessário?', APOIO_OPTS, r.apoio)}
      ${linha('Como a atividade terminou?', RESULTADO_OPTS, r.resultado)}
    </div>
    <div class="k-note" data-ref="note">
      <p>${esc(r.notaInterna)}</p>
      <div class="lock"><svg viewBox="0 0 24 24">${ICON.lock}</svg>Nota interna — a família nunca vê o que você escrever aqui.</div>
    </div>
  </div>`
}

export function buildTutorWindow(caso) {
  const root = document.createElement('div')
  root.className = 'win'
  root.innerHTML = `${rail(caso)}<div class="win-main">${viewPerfil(caso)}${viewWizard(caso)}${viewRegistro(caso)}</div>`
  const ref = {}
  root.querySelectorAll('[data-ref]').forEach((n) => { ref[n.dataset.ref] = n })
  const views = {}
  root.querySelectorAll('[data-view]').forEach((n) => { views[n.dataset.view] = n })
  const chip = (key) => root.querySelector(`[data-chip="${key}"]`)

  const sMin = Number(ref.slider.dataset.min)
  const sMax = Number(ref.slider.dataset.max)
  // Posição do slider (0..1) para um valor; aceita fração durante o arraste.
  const frac = (v) => (v - sMin) / (sMax - sMin)
  function setSlider(v) {
    const p = `${frac(v) * 100}%`
    ref.sliderFill.style.width = p
    ref.sliderThumb.style.left = p
    ref.qtdNum.textContent = String(Math.round(v))
  }
  function setPill(key, n) {
    root.querySelectorAll(`[data-pills="${key}"] .k-pill`).forEach((p) => p.classList.toggle('selected', p.dataset.pill === `${key}-${n}`))
  }
  return { root, ref, views, chip, setSlider, setPill }
}

export function buildFamilyPhone(caso, devolutiva) {
  const root = document.createElement('div')
  root.className = 'ph'
  const iniciais = caso.tutor.nome.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase()
  root.innerHTML = `
  <div class="ph-screen">
    <div class="ph-top"><img src="${asset('cognita-icone.webp')}" alt="" /><b>Olá, família.</b></div>
    <article class="ph-card" data-ref="card">
      <p class="ph-kicker">Última devolutiva do tutor</p>
      <p class="ph-quote">${esc(devolutiva)}</p>
      <div class="ph-who"><span class="av">${esc(iniciais)}</span>${esc(caso.tutor.nome)} · ${esc(caso.registro.quando)}</div>
      <div class="ph-next"><b>O que vem agora</b><p>${esc(caso.registro.proximoPasso)}</p></div>
    </article>
  </div>`
  const ref = {}
  root.querySelectorAll('[data-ref]').forEach((n) => { ref[n.dataset.ref] = n })
  return { root, ref }
}
