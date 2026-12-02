// Cena plan-a (plan-a.funding · 25 s) — página 11: Plano A, cotas de
// patrocínio mensais (planilha Cognita_Hub_Fluxo_de_Caixa_Plano_A.xlsx, via
// src/data/plano-a.js). Mensagem: empresas financiam tutores por cotas e o
// Cognita administra os recursos. Diagrama compartilhado com o Plano B
// (diagrama.js): cotas Angelim/Floresta → Caixa Cognita → bolsas (estágio
// remunerado), site e reserva; UFPA/UEPA tracejadas (proposta, com repasse).
// Faixa: crianças no ano 1 (projeção, não contratada) e reserva acumulada
// M1–M12 (soma das sobras mensais).
// Ordem: cotas → caixa → destinos → universidades → ano 1 e gráfico (~2,7 s).
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { criarDiagramaCaixa, desenhar, limparTraco } from './diagrama.js'
import { criarFaixaPlanoA, ENTRADAS_A, DESTINOS_A } from './partes.js'

export default cenaUnica('plan-a', 'plan-a.funding', () => {
  const wrap = document.createElement('div')
  wrap.className = 'pf stage-night'
  const marcador = criarMarcador({ titulo: 'Plano A · cotas de patrocínio' })
  const d = criarDiagramaCaixa({ entradas: ENTRADAS_A, destinos: DESTINOS_A, cabecalho: 'Cotas · valor por mês' })
  const f = criarFaixaPlanoA()
  wrap.append(d.root, f.root, marcador.el)
  const fios = [...d.fluxosEntrada, ...d.fluxosSaida]

  return {
    el: wrap,
    animados: () => [
      marcador.el, d.cabecalho, ...d.entradas, ...fios, d.caixa, ...d.destinos, d.uni, d.uniLinha,
      f.kMeta, f.formula, f.igual, f.ciclo, f.kGraf, ...f.barras, f.gmeses, f.gvM1, f.gvM12, f.nota,
    ],
    pre: () => limparTraco(fios),
    final: () => limparTraco(fios),
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // Cotas.
      entra(tl, d.cabecalho, 0.05, { duration: 0.3 })
      tl.fromTo(d.entradas, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.1 }, 0.1)
      tl.set(d.fluxosEntrada, { autoAlpha: 1 }, 0.42)
      desenhar(tl, d.fluxosEntrada, 0.42, { duracao: 0.4 })
      // Caixa Cognita.
      tl.fromTo(d.caixa, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, 0.8)
      // Destinos.
      tl.set(d.fluxosSaida, { autoAlpha: 1 }, 1.15)
      desenhar(tl, d.fluxosSaida, 1.15, { duracao: 0.4 })
      tl.fromTo(d.destinos, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.1 }, 1.3)
      // Parceria universitária (tracejada: proposta, ainda não formalizada).
      entra(tl, d.uni, 1.7, { duration: 0.35 })
      tl.fromTo(d.uniLinha, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.85)
      // Ano 1 e gráfico da reserva acumulada.
      entra(tl, [f.kMeta, f.kGraf], 2.0, { duration: 0.3 })
      entra(tl, f.formula, 2.05, { duration: 0.35 })
      entra(tl, f.igual, 2.2, { duration: 0.35 })
      tl.fromTo(f.ciclo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.35)
      tl.fromTo(f.barras, { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: 0.3, stagger: 0.035, ease: 'power2.out' }, 2.1)
      tl.fromTo(f.gmeses, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.1)
      tl.fromTo(f.gvM1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 2.25)
      tl.fromTo(f.gvM12, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.6)
      tl.fromTo(f.nota, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.5)
    },
  }
})
