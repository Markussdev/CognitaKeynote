// Cena plan-b (plan-b.contingency · 17 s) — página 12: Plano B, contingência
// com UMA fonte de receita, a assinatura Cognita Plus (R$ 39,90/mês).
// Fluxo simplificado: Cognita Plus → Caixa Cognita → manutenção da
// plataforma + reserva e expansão. As bolsas dos tutores ficam fora da
// simulação (financiadas à parte, no Plano A). Embaixo: equilíbrio da
// manutenção (10 famílias) e um cenário ilustrativo de 30 famílias.
// Dados: src/data/plano-b.js.
//
// Transição: a cena entra SOBRE o Plano A (`transicao: 'sobreposta'`,
// presenter.js). O Caixa Cognita é a mesma peça, na mesma posição
// (caixaHTML), e não anima: fica parado enquanto o resto troca.
import './finance.css'
import { criarMarcador } from '../../components/marcador.js'
import { cenaUnica, entra } from '../shared/cena-unica.js'
import { desenhar, limparTraco } from './diagrama.js'
import { criarPlanoB } from './partes.js'

const cena = cenaUnica('plan-b', 'plan-b.contingency', () => {
  const wrap = document.createElement('div')
  wrap.className = 'pf stage-night'
  const marcador = criarMarcador({ titulo: 'Plano B · Cognita Plus' })
  const c = criarPlanoB()
  wrap.append(c.root, marcador.el)

  return {
    el: wrap,
    // O caixa NÃO está aqui: fica parado (é a mesma peça do Plano A).
    animados: () => [
      marcador.el, c.kFonte, c.plus, ...c.fios, ...c.destinos, c.bolsas,
      c.kEq, c.eqN, ...c.pessoas, c.eqT, c.kCen, c.cenF, ...c.segs, c.cenLeg, c.ressalva, c.nota,
    ],
    pre: () => limparTraco(c.fios),
    final: () => limparTraco(c.fios),
    entrada(tl) {
      tl.fromTo(marcador.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
      // 1. Cognita Plus, a única fonte, com o preço em destaque.
      entra(tl, c.kFonte, 0.05, { duration: 0.3 })
      tl.fromTo(c.plus, { autoAlpha: 0, x: -28 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power3.out' }, 0.1)
      // 2. Plus → caixa → manutenção + reserva.
      tl.set(c.fios[0], { autoAlpha: 1 }, 0.5)
      desenhar(tl, [c.fios[0]], 0.5, { duracao: 0.35 })
      tl.set(c.fios.slice(1), { autoAlpha: 1 }, 0.8)
      desenhar(tl, c.fios.slice(1), 0.8, { duracao: 0.35, intervalo: 0.08 })
      tl.fromTo(c.destinos, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.1 }, 0.95)
      tl.fromTo(c.bolsas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 1.15)
      // 3. Equilíbrio: 10 famílias, uma a uma.
      entra(tl, c.kEq, 1.3, { duration: 0.3 })
      tl.fromTo(c.eqN, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }, 1.35)
      tl.fromTo(c.pessoas, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.25, stagger: 0.045, ease: 'back.out(2)' }, 1.4)
      entra(tl, c.eqT, 1.75, { duration: 0.35 })
      // 4. Cenário de 30 famílias: manutenção + excedente.
      entra(tl, [c.kCen, c.cenF], 1.85, { duration: 0.3, stagger: 0.06 })
      tl.fromTo(c.segs, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.4, stagger: 0.18, ease: 'power2.out' }, 2.0)
      tl.fromTo(c.cenLeg, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 2.35)
      tl.fromTo([c.ressalva, c.nota], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.08 }, 2.45)
    },
  }
})

export default { ...cena, transicao: 'sobreposta' }
