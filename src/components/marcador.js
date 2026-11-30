// Marcador de cena (topo esquerdo) + selo de honestidade (topo direito).
// O marcador usa caixa-alta pequena em Atkinson — de propósito diferente do
// ciclo (Baloo, pontos dourados), para nunca competir com ele.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// V2: cena de uma composição só (sem passos) mostra apenas o título.
export function criarMarcador({ titulo, passos = [] }) {
  const el = document.createElement('div')
  el.className = 'marcador'
  el.innerHTML = `<span class="marcador-titulo">${esc(titulo)}</span>${passos.length ? `<span class="marcador-passos">${passos.map((p, i) => `<span data-p="${i}">${esc(p)}</span>`).join('')}</span>` : ''}`
  const itens = [...el.querySelectorAll('[data-p]')]
  return {
    el,
    marcar(i) {
      itens.forEach((n, k) => {
        n.classList.toggle('on', k === i)
        n.classList.toggle('done', k < i)
      })
    },
  }
}

export function criarSelo(texto) {
  const el = document.createElement('div')
  el.className = 'demo-seal'
  el.textContent = texto
  return el
}
