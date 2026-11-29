// Molde Contar — CÓPIA ADAPTADA de cognita-hub/js/pages/moldes/contar.js
// (commit cccb0e6). Contrato de montagem preservado:
//   mount(slotEl, { tema, config, onResultado }) => { avaliar }
// Lógica preservada sem alteração: quantidadeParaNivel (clamp 3..8 de
// quantidade + nível − 1), contagem item a item, badge numerado, contador
// "N de M", conclusão quando todos foram tocados.
//
// Mudanças (somente keynote, para demonstração programada):
//  1. imagens do tema vêm do manifesto local (src/assets.js), não do Hub;
//  2. sorteio com `random` injetável (semente fixa → replay idêntico);
//  3. `onResultado` é opcional; o timer de 650 ms fica rastreado e é
//     cancelado por `destroy()` (a cena controla o feedback pela timeline);
//  4. API extra `contarProximo()` / `definirContados(n)` / `itens` para a
//     cena tocar itens e restaurar estado ao voltar;
//  5. estilos movidos para src/demo/casca-crianca.css (mesmos valores).

export function quantidadeParaNivel(config) {
  const base = config.quantidade || 5
  const nivel = config.nivel || 1
  return Math.max(3, Math.min(8, base + (nivel - 1)))
}

export function shuffle(list, random = Math.random) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function mount(slotEl, { tema, config, onResultado, random = Math.random, temas }) {
  const banco = temas[tema] || temas.dinossauros
  const quantidade = quantidadeParaNivel(config)
  const escolhidos = shuffle(banco, random).slice(0, quantidade)
  let contados = 0
  let concluido = false
  let timer = null

  slotEl.innerHTML = ''

  const wrap = document.createElement('div')
  wrap.className = 'molde-contar'

  const contador = document.createElement('p')
  contador.className = 'molde-contar-contador'
  contador.textContent = `0 de ${quantidade}`

  const grade = document.createElement('div')
  grade.className = 'molde-contar-grade'
  grade.setAttribute('role', 'group')
  grade.setAttribute('aria-label', 'Itens para contar')

  const itens = escolhidos.map((src) => {
    const item = document.createElement('button')
    item.type = 'button'
    item.className = 'molde-contar-item'
    item.setAttribute('aria-pressed', 'false')
    item.setAttribute('aria-label', 'Toque para contar')
    item.tabIndex = -1

    const img = document.createElement('img')
    img.src = src
    img.alt = ''
    img.draggable = false
    item.appendChild(img)

    item.addEventListener('click', () => contarItem(item))
    grade.appendChild(item)
    return item
  })

  function marcar(item, numero) {
    item.classList.add('contado')
    item.setAttribute('aria-pressed', 'true')
    const badge = document.createElement('span')
    badge.className = 'molde-contar-badge'
    badge.textContent = String(numero)
    badge.setAttribute('aria-hidden', 'true')
    item.appendChild(badge)
  }

  function atualizarContador() {
    contador.textContent = `${contados} de ${quantidade}`
    contador.classList.toggle('completo', contados === quantidade)
  }

  function contarItem(item) {
    if (concluido || item.classList.contains('contado')) return
    contados += 1
    marcar(item, contados)
    atualizarContador()
    if (contados === quantidade) {
      concluido = true
      if (onResultado) timer = setTimeout(() => onResultado('acerto'), 650)
    }
  }

  wrap.append(contador, grade)
  slotEl.appendChild(wrap)

  return {
    quantidade,
    itens,
    avaliar: () => (concluido ? 'acerto' : 'dificuldade'),
    // Toca o próximo item ainda não contado, na ordem da grade.
    contarProximo() {
      const proximo = itens.find((it) => !it.classList.contains('contado'))
      if (proximo) contarItem(proximo)
      return proximo || null
    },
    // Restaura exatamente n itens contados (os n primeiros da grade), sem
    // animação nem callback — usado ao voltar/saltar para uma batida.
    definirContados(n) {
      clearTimeout(timer)
      itens.forEach((it) => {
        it.classList.remove('contado')
        it.setAttribute('aria-pressed', 'false')
        it.querySelector('.molde-contar-badge')?.remove()
      })
      contados = 0
      concluido = false
      const alvo = Math.max(0, Math.min(n, quantidade))
      for (let i = 0; i < alvo; i += 1) {
        contados += 1
        marcar(itens[i], contados)
      }
      concluido = contados === quantidade
      atualizarContador()
    },
    destroy() {
      clearTimeout(timer)
      slotEl.innerHTML = ''
    },
  }
}
