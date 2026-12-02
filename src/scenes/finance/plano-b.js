// Cena plan-b (v2.3 · plan-b.contingency · 17 s) — página 12: Plano B,
// famílias. Mensagem: quando uma vaga não recebe patrocínio, muda a fonte de
// financiamento, não o atendimento com tutor. MESMO diagrama do Plano A
// (diagrama.js): Caixa Cognita, destinos e universidades na mesma posição,
// tamanho e texto — só os pagadores (coluna da esquerda) e a faixa inferior
// mudam. Por isso a cena entra SOBRE a anterior (`transicao: 'sobreposta'`,
// presenter.js): o que é igual fica parado; o caixa e os destinos nem animam.
// Família Plus = plataforma com mediação da família, sem tutor.
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarDiagramaCaixa, desenhar, limparTraco } from './diagrama.js'
import { criarFaixaPlanoB, ENTRADAS_B } from './partes.js'

const cena = cenaUnica('plan-b', 'plan-b.contingency', () => {
  const wrap = document.createElement('div')
  wrap.className = 'pf stage-night'
  const marcador = criarMarcador({ titulo: 'Plano B · famílias' })
  const d = criarDiagramaCaixa({ entradas: ENTRADAS_B, cabecalho: 'Famílias · valor por mês' })
  const f = criarFaixaPlanoB()
  wrap.append(d.root, f.root, marcador.el)
  const fios = d.fluxosEntrada

  return {
    el: wrap,
    // Caixa, destinos, fios de saída e universidades: estáticos (iguais ao A).
    animados: () => [marcador.el, d.cabecalho, ...d.entradas, ...fios, f.kEq, ...f.pontos, f.eq, f.eqNota, f.ressalva, f.nota],
    pre: () => limparTraco(fios),
    final: () => limparTraco(fios),
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // Novos pagadores.
      entra(tl, d.cabecalho, 0.1, { duration: 0.3 })
      tl.fromTo(d.entradas, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.12 }, 0.15)
      tl.set(fios, { autoAlpha: 1 }, 0.5)
      desenhar(tl, fios, 0.5, { duracao: 0.4, intervalo: 0.08 })
      // Equilíbrio: 50 vagas, 10 em destaque.
      entra(tl, f.kEq, 0.85, { duration: 0.3 })
      tl.fromTo(f.pontos, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.18, stagger: 0.006 }, 0.9)
      tl.fromTo(f.destacados, { scale: 0.5 }, { scale: 1, duration: 0.3, stagger: 0.03, ease: 'back.out(2)' }, 1.3)
      entra(tl, f.eq, 1.35, { duration: 0.35 })
      tl.fromTo(f.eqNota, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.5)
      // Ressalva.
      entra(tl, f.ressalva, 1.65, { duration: 0.4 })
      tl.fromTo(f.nota, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.8)
    },
  }
})

export default { ...cena, transicao: 'sobreposta' }
