import { abrirDb, verificarLedger } from './core'

interface FilaLedger {
  seq: number
  event_id: string
  kind: string
  body: string
  previous_hash: string
  hash: string
  created: number
}

export function listarEntradas(limiteCrudo: number) {
  const limite = Math.max(1, Math.min(Number.isFinite(limiteCrudo) ? Math.trunc(limiteCrudo) : 100, 500))
  const filas = abrirDb()
    .prepare('SELECT * FROM ledger ORDER BY seq DESC LIMIT ?')
    .all(limite) as unknown as FilaLedger[]
  return filas.map((fila) => {
    let body: unknown = fila.body
    try {
      body = JSON.parse(fila.body)
    } catch {
      // Se conserva la cadena almacenada si no es JSON válido.
    }
    return {
      seq: Number(fila.seq),
      event_id: fila.event_id,
      kind: fila.kind,
      body,
      previous_hash: fila.previous_hash,
      hash: fila.hash,
      created: Number(fila.created),
    }
  })
}

export function verificarCadena() {
  return verificarLedger(abrirDb())
}
