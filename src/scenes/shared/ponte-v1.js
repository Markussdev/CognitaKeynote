// Ponte de transição V1 → V2. Uma cena da V2 que ainda não foi reconstruída
// pode rodar um módulo de cena da V1 sob IDs novos de batida: a ponte só
// traduz `beatId` e `from` para os IDs que o módulo da V1 conhece. Nada de
// estado novo — o contrato (enter/destroy, determinismo) é o do módulo.
//
// Uso: ponteV1('costs', finance, { 'costs.plan': 'finance.costs' })
// Sai do registro quando a cena ganhar o módulo próprio da V2.
export function ponteV1(id, modulo, mapa) {
  const traduz = (beatId) => {
    if (beatId == null) return null
    const v1 = mapa[beatId]
    if (!v1) throw new Error(`[${id}] batida sem correspondência na V1: ${beatId}`)
    return v1
  }
  return {
    id,
    ponte: true,
    create(ctx) {
      const inst = modulo.create(ctx)
      return {
        enter(beatId, opts = {}) { return inst.enter(traduz(beatId), { ...opts, from: traduz(opts.from) }) },
        destroy() { inst.destroy() },
      }
    },
  }
}
