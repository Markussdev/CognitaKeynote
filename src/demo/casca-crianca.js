// Casca do Modo Criança para a keynote. Estrutura e textos de
// cognita-hub/pages/modo-crianca.html + js/pages/modo-crianca.js
// (commit cccb0e6), com UMA diferença de arquitetura: no Hub a classe
// ModoCrianca muda de estado por clique; aqui `render(estado)` aplica um
// estado completo e explícito — é o que permite voltar/saltar/recarregar
// e cair sempre na mesma tela (CLAUDE.md §6). As regras de exibição são as
// do Hub (ver comentários "= Hub").
import { gsap } from '../engine/timeline.js'
import { asset, temasContar } from '../assets.js'
import { buildContractFromParts } from './moldes-registro.js'
import { mount as montarContar } from './moldes/contar.js'
import { mulberry32 } from './rng.js'

const MOLDES = { contar: montarContar }

const ICON_ACERTO = '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>'
const ICON_DIFICULDADE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v5"/><circle cx="12" cy="16.3" r=".4" fill="currentColor"/></svg>'

function template() {
  const plaquinha = asset('mascote-gato-plaquinha.webp')
  const matematico = asset('mascote-gato-matematico.webp')
  return `
  <div class="stage" data-ref="stage">
    <header class="stage-top">
      <div class="mascote-mini" aria-hidden="true"><img src="${plaquinha}" alt="" /></div>
      <p class="mission-badge" data-ref="missionBadge" hidden></p>
      <button type="button" class="adult-btn" data-ref="adultBtn" tabindex="-1" aria-label="Controles do adulto. Toque e segure para abrir.">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>
        <svg class="adult-btn-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/></svg>
      </button>
    </header>
    <p class="stage-instruction" data-ref="instruction"></p>
    <main class="stage-center">
      <section class="panel" data-panel="acolhimento">
        <div class="panel-mascote"><img src="${matematico}" alt="" /></div>
        <h1 class="panel-title" data-ref="acolhimentoTitulo"></h1>
        <p class="mission-pill" data-ref="acolhimentoMissao"></p>
        <p class="panel-fala panel-fala-sm" data-ref="acolhimentoFala"></p>
      </section>
      <section class="panel" data-panel="atividade">
        <div class="mold-slot" data-ref="moldSlot"></div>
      </section>
      <section class="panel" data-panel="feedback">
        <div class="feedback-icon" data-ref="feedbackIcon" aria-hidden="true"></div>
        <p class="panel-title panel-title-sm" data-ref="feedbackTexto"></p>
      </section>
      <section class="panel" data-panel="encerramento">
        <div class="panel-mascote"><img src="${plaquinha}" alt="" /></div>
        <h1 class="panel-title" data-ref="encerramentoTitulo"></h1>
        <p class="panel-fala" data-ref="encerramentoResumo"></p>
      </section>
      <section class="panel" data-panel="pausado">
        <div class="panel-mascote panel-mascote-rest"><img src="${plaquinha}" alt="" /></div>
        <h1 class="panel-title">Pausado</h1>
        <p class="panel-fala">Sem pressa. Toque em Retomar quando quiser continuar.</p>
      </section>
    </main>
    <footer class="stage-footer">
      <button type="button" class="btn-secondary" data-ref="btnPausar" tabindex="-1">Pausar</button>
      <button type="button" class="btn-primary" data-ref="btnPrincipal" tabindex="-1">Começar</button>
    </footer>
  </div>
  <div class="sheet-backdrop" data-ref="backdrop"></div>
  <aside class="adult-sheet" data-ref="sheet" aria-label="Controles do adulto">
    <div class="sheet-handle" aria-hidden="true"></div>
    <h2 class="sheet-title">Controles do adulto</h2>
    <p class="sheet-sub" data-ref="sheetSub"></p>
    <div class="sheet-actions">
      <button type="button" class="sheet-action" data-adult-action="mais-facil" tabindex="-1">
        <svg viewBox="0 0 24 24"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
        Mais fácil
      </button>
      <button type="button" class="sheet-action" data-adult-action="mais-dificil" tabindex="-1">
        <svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
        Mais difícil
      </button>
      <button type="button" class="sheet-action" data-adult-action="repetir" tabindex="-1">
        <svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 1 3 6.7"/><path d="M3 21v-6h6"/></svg>
        Repetir instrução
      </button>
      <div class="sheet-sep"></div>
      <button type="button" class="sheet-action" data-adult-action="pausar" tabindex="-1">
        <svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        Pausar atividade
      </button>
      <button type="button" class="sheet-action sheet-action-bad" data-adult-action="encerrar" tabindex="-1">
        <svg viewBox="0 0 24 24"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>
        Encerrar atividade
      </button>
    </div>
    <button type="button" class="sheet-close" tabindex="-1">Fechar</button>
  </aside>`
}

// Estado completo da casca (tudo que a tela mostra):
// { tela, molde, tema, config:{quantidade,nivel,rodadas}, instrucao, titulo,
//   semente, rodada (rodadas já acertadas = this.round do Hub), contados,
//   feedback ('acerto'|'dificuldade'), sheet (bool), escolha (ação
//   destacada na folha ou null), segurando (anel do botão do adulto) }
export function createCasca(host) {
  host.classList.add('casca')
  host.innerHTML = template()
  const el = {}
  host.querySelectorAll('[data-ref]').forEach((n) => { el[n.dataset.ref] = n })
  el.panels = host.querySelectorAll('.panel')
  el.actions = host.querySelectorAll('[data-adult-action]')
  const temas = temasContar()

  let mold = null
  let moldKey = null

  // Sorteio por rodada com semente: a mesma rodada sempre mostra os mesmos
  // dinossauros. Mesmo embaralhamento para quantidades diferentes ⇒ ao
  // reduzir de 5 para 3 itens, ficam os 3 primeiros (a mudança é legível).
  function ensureMold(st) {
    const key = [st.molde, st.tema, st.config.quantidade, st.config.nivel, st.semente, st.rodada].join('|')
    if (mold && key === moldKey) return mold
    mold?.destroy()
    const montar = MOLDES[st.molde]
    mold = montar
      ? montar(el.moldSlot, { tema: st.tema, config: st.config, temas, random: mulberry32(st.semente + st.rodada * 7919) })
      : null
    moldKey = key
    return mold
  }

  function contrato(st) {
    return buildContractFromParts({ molde: st.molde, tema: st.tema, config: st.config, instrucao: st.instrucao, titulo: st.titulo })
  }

  // = Hub: proximoPasso() (rótulo do botão principal)
  function rotuloPrincipal(st) {
    const rodadas = st.config.rodadas || 3
    switch (st.tela) {
      case 'acolhimento': return 'Começar'
      case 'atividade': return 'Pronto'
      case 'feedback': return st.rodada >= rodadas ? 'Ver resumo' : 'Continuar'
      case 'pausado': return 'Retomar'
      case 'encerramento': return 'Voltar para o tutor'
      default: return ''
    }
  }

  function render(st) {
    const c = contrato(st)
    const rodadas = st.config.rodadas || 3
    el.stage.dataset.state = st.tela

    el.panels.forEach((p) => p.toggleAttribute('data-active', p.dataset.panel === st.tela))
    el.btnPausar.hidden = st.tela === 'pausado' || st.tela === 'encerramento'
    el.btnPrincipal.textContent = rotuloPrincipal(st)

    // = Hub: instrução só durante a atividade, sempre no mesmo lugar
    el.instruction.textContent = st.tela === 'atividade' ? c.instrucao : ''

    // = Hub: "Missão X de Y" visível na atividade e no feedback dela
    const mostrarMissao = st.tela === 'atividade' || st.tela === 'feedback'
    el.missionBadge.hidden = !mostrarMissao
    if (mostrarMissao) el.missionBadge.textContent = `Missão ${Math.min(st.rodada + 1, rodadas)} de ${rodadas}`

    el.acolhimentoTitulo.textContent = c.acolhimento.titulo
    el.acolhimentoMissao.textContent = `Missão: ${c.missao || c.tema || ''}`
    el.acolhimentoFala.textContent = c.acolhimento.fala

    // Hub sorteia a frase; a keynote usa sempre a primeira (determinístico).
    const acerto = st.feedback !== 'dificuldade'
    el.feedbackTexto.textContent = (acerto ? c.feedback_acerto : c.feedback_dificuldade)[0]
    el.feedbackIcon.className = `feedback-icon ${acerto ? 'acerto' : 'dificuldade'}`
    el.feedbackIcon.innerHTML = acerto ? ICON_ACERTO : ICON_DIFICULDADE

    el.encerramentoTitulo.textContent = c.encerramento.titulo
    el.encerramentoResumo.textContent = c.encerramento.resumo

    el.adultBtn.hidden = st.tela === 'encerramento'
    el.adultBtn.classList.toggle('holding', !!st.segurando)

    // Molde: montado para a rodada corrente; contagem restaurada exatamente.
    const m = ensureMold(st)
    m?.definirContados(st.contados || 0)

    // = Hub: abrirSheet() — "Nível atual: X de 5"
    el.sheetSub.textContent = `Nível atual: ${st.config.nivel} de 5`
    el.actions.forEach((b) => b.classList.toggle('is-chosen', b.dataset.adultAction === st.escolha))
    gsap.set(el.sheet, { yPercent: st.sheet ? 0 : 105 })
    gsap.set(el.backdrop, { autoAlpha: st.sheet ? 1 : 0 })
  }

  return {
    el,
    render,
    get mold() { return mold },
    destroy() {
      mold?.destroy()
      gsap.killTweensOf([el.sheet, el.backdrop])
      host.innerHTML = ''
    },
  }
}
