// Cena plan-b (plan-b.contingency · 17 s) — página 12: Plano B, contingência
// para quando a captação de patrocínios não basta (coexiste com o Plano A).
// Mensagem: diversificar as fontes de receita para garantir a continuidade,
// com os patrocínios como estratégia prioritária de inclusão.
// MESMO diagrama do Plano A (diagrama.js), com os MESMOS destinos
// (DESTINOS_A): Caixa Cognita, destinos e universidades na mesma posição,
// tamanho e texto — só as fontes de receita (coluna da esquerda) e a faixa
// inferior mudam. Por isso a cena entra SOBRE a anterior
// (`transicao: 'sobreposta'`, presenter.js): o caixa e os destinos nem animam.
// Faixa: ponto de equilíbrio sobre as premissas do Plano A
// (src/data/plano-b.js).
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarDiagramaCaixa, desenhar, limparTraco } from './diagrama.js'
import { criarFaixaPlanoB, ENTRADAS_B, DESTINOS_A } from './partes.js'

const cena = cenaUnica('plan-b', 'plan-b.contingency', () => {
  const wrap = document.createElement('div')
  wrap.className = 'pf stage-night'
  const marcador = criarMarcador({ titulo: 'Plano B · famílias' })
  const d = criarDiagramaCaixa({ entradas: ENTRADAS_B, destinos: DESTINOS_A, cabecalho: 'Fontes de receita · por mês' })
  const f = criarFaixaPlanoB()
  wrap.append(d.root, f.root, marcador.el)
  const fios = d.fluxosEntrada

  return {
    el: wrap,
    // Caixa, destinos, fios de saída e universidades: estáticos (iguais ao A).
    animados: () => [marcador.el, f.msg, d.cabecalho, ...d.entradas, ...fios, f.kEq, ...f.pontos, f.chave, f.custo, f.eqA, f.eqP, f.nota],
    pre: () => limparTraco(fios),
    final: () => limparTraco(fios),
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // Mensagem e novas fontes de receita.
      entra(tl, f.msg, 0.05, { duration: 0.4 })
      entra(tl, d.cabecalho, 0.2, { duration: 0.3 })
      tl.fromTo(d.entradas, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.12 }, 0.25)
      tl.set(fios, { autoAlpha: 1 }, 0.6)
      desenhar(tl, fios, 0.6, { duracao: 0.4, intervalo: 0.08 })
      // Equilíbrio: 30 vagas; as 20 com acompanhamento acendem.
      entra(tl, f.kEq, 1.0, { duration: 0.3 })
      tl.fromTo(f.pontos, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.2, stagger: 0.012 }, 1.05)
      tl.fromTo(f.destacados, { scale: 0.6 }, { scale: 1, duration: 0.3, stagger: 0.025, ease: 'back.out(2)' }, 1.55)
      tl.fromTo(f.chave, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.85)
      entra(tl, f.eqA, 1.9, { duration: 0.4 })
      entra(tl, f.custo, 2.0, { duration: 0.35 })
      entra(tl, f.eqP, 2.2, { duration: 0.4 })
      tl.fromTo(f.nota, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.4)
    },
  }
})

export default { ...cena, transicao: 'sobreposta' }
