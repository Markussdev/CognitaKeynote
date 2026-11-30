// Painel Concorrentes. Dados: src/data/concorrentes.js (CONCORRENTES.md).
// Regras do documento: reconhecer capacidades das alternativas; matriz não
// é ranking (sem contagem nem pontuação); nada de troféu ou X vermelho;
// nomes em texto, sem logos de terceiros. "Posicionamento" reutiliza a
// composição estática da cena innovation.
import '../../scenes/innovation/innovation.css'
import { criarPosicionamento } from '../../scenes/innovation/partes.js'
import { PESQUISADAS, MATRIZ, COLUNAS, LEGENDA, FONTES, FONTES_CONSULTA } from '../../data/concorrentes.js'
import { quadro, esc } from './comum.js'

const PESQUISA = `Pesquisa documental em páginas públicas e materiais dos fornecedores, consultados em ${FONTES_CONSULTA}; sem teste integral dos produtos`

// 4.1 Cada alternativa com o tipo e as capacidades documentadas.
export function alternativas(tela) {
  const corpo = `
    <div class="dp-alt">
      ${PESQUISADAS.map((a) => `
      <div class="dp-alt-row">
        <div class="dp-alt-nome"><h2>${esc(a.nome)}</h2><span>${esc(a.tipo)}</span></div>
        <ul>${a.capacidades.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </div>`).join('')}
    </div>`
  return quadro(tela, corpo, { classe: 'dp--comp', fonte: `${esc(PESQUISA)}<br>CONCORRENTES.md §2` })
}

// 4.2 Matriz de evidências com a legenda sempre visível.
export function matriz(tela) {
  const celula = ({ c, n }) => `<td><span class="dp-cod dp-cod--${c.toLowerCase()}">${c}</span>${n ? `<small>${esc(n)}</small>` : ''}</td>`
  const corpo = `
    <table class="dp-mx">
      <colgroup><col style="width:420px">${COLUNAS.map(() => '<col style="width:218px">').join('')}</colgroup>
      <thead><tr><th></th>${COLUNAS.map((c, i) => `<th${i === COLUNAS.length - 1 ? ' class="nos"' : ''}>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${MATRIZ.map((r) => `<tr><th>${esc(r.dim)}</th>${r.cel.map(celula).join('')}</tr>`).join('')}</tbody>
    </table>
    <div class="dp-leg">${LEGENDA.map((l) => `<span><span class="dp-cod dp-cod--${l.c.toLowerCase()}">${l.c}</span>${esc(l.t)}</span>`).join('')}</div>`
  return quadro(tela, corpo, { classe: 'dp--comp', fonte: `Compara produtos, não categorias · não é ranking de qualidade · páginas públicas consultadas em ${FONTES_CONSULTA}, sem teste integral dos produtos<br>CONCORRENTES.md §3` })
}

// 4.3 Posicionamento: a composição final da cena innovation.position.
export function posicionamento(tela) {
  const pos = criarPosicionamento()
  pos.acesso.style.transform = 'translateX(-50%)' // na cena o GSAP centraliza
  const root = quadro(tela, '<div class="in dp-in"></div>', { titulo: false })
  root.querySelector('.dp-in').appendChild(pos.root)
  return root
}

// 4.4 Fontes, como texto (nenhuma navegação web na arguição).
export function fontes(tela) {
  const corpo = `
    <div class="dp-fontes">
      ${FONTES.map((g) => `
      <section>
        <h2>${esc(g.grupo)}</h2>
        ${g.itens.map((i) => `<p><b>${esc(i.site)}</b><span>${esc(i.apoia)}</span></p>`).join('')}
      </section>`).join('')}
    </div>`
  return quadro(tela, corpo, { classe: 'dp--comp', fonte: `Consultadas em ${FONTES_CONSULTA} · endereços completos em CONCORRENTES.md §7 · sem teste integral dos produtos` })
}
