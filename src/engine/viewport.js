// Palco lógico 1920×1080 com escala uniforme
// min(largura/1920, altura/1080), centralizado com letterbox. Sem scroll,
// corte ou estiramento. Recalcula em resize e ao entrar/sair de tela cheia.

export const STAGE_W = 1920
export const STAGE_H = 1080

export function fitStage(viewportW, viewportH) {
  const scale = Math.min(viewportW / STAGE_W, viewportH / STAGE_H)
  return {
    scale,
    x: Math.round((viewportW - STAGE_W * scale) / 2),
    y: Math.round((viewportH - STAGE_H * scale) / 2),
  }
}

export function mountViewport(stageEl, win = window) {
  let current = { scale: 1, x: 0, y: 0 }
  const apply = () => {
    current = fitStage(win.innerWidth, win.innerHeight)
    stageEl.style.transform = `translate(${current.x}px, ${current.y}px) scale(${current.scale})`
  }
  apply()
  win.addEventListener('resize', apply)
  win.document.addEventListener('fullscreenchange', apply)
  return {
    get scale() { return current.scale },
    refresh: apply,
    destroy() {
      win.removeEventListener('resize', apply)
      win.document.removeEventListener('fullscreenchange', apply)
    },
  }
}

// Centro de um elemento em coordenadas do palco (considera a escala do
// palco e qualquer transform intermediário — usa o retângulo renderizado).
export function centerInStage(stageEl, el) {
  const s = stageEl.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const k = s.width / STAGE_W
  return {
    x: (r.left - s.left + r.width / 2) / k,
    y: (r.top - s.top + r.height / 2) / k,
    w: r.width / k,
    h: r.height / k,
  }
}
