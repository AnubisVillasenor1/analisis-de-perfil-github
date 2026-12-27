import { randomUUID } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import { canonico, sha256Hex } from './cripto'

/** BookPI local: cadena de eventos con hash SHA-256 enlazado al evento anterior. */

export const HASH_GENESIS = '0'.repeat(64)

export interface EntradaLedger {
  seq: number
  event_id: string
  kind: string
  body: unknown
  previous_hash: string
  hash: string
  creado: number
}

interface FilaLedger {
  seq: number
  event_id: string
  kind: string
  body: string
  previous_hash: string
  hash: string
  creado: number
}

function filaAEntrada(fila: FilaLedger): EntradaLedger {
  let cuerpo: unknown = fila.body
  try {
    cuerpo = JSON.parse(fila.body)
  } catch {
    // se conserva el texto original si no fuera JSON
  }
  return {
    seq: fila.seq,
    event_id: fila.event_id,
    kind: fila.kind,
    body: cuerpo,
    previous_hash: fila.previous_hash,
    hash: fila.hash,
    creado: fila.creado,
  }
}

/** Debe llamarse dentro de una transacción abierta por quien registra el hecho. */
export function registrarEvento(db: DatabaseSync, kind: string, body: Record<string, unknown>): string {
  const ultimo = db.prepare('SELECT hash FROM ledger ORDER BY seq DESC LIMIT 1').get() as
    | { hash: string }
    | undefined
  const previousHash = ultimo?.hash ?? HASH_GENESIS
  const datos = canonico(body)
  const eventId = randomUUID()
  const hash = sha256Hex(`${previousHash}|${kind}|${datos}`)
  const creado = Math.floor(Date.now() / 1000)
  db.prepare(
    'INSERT INTO ledger (event_id, kind, body, previous_hash, hash, creado) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(eventId, kind, datos, previousHash, hash, creado)
  return eventId
}

export function listarEntradas(db: DatabaseSync, limite: number): EntradaLedger[] {
  const filas = db
    .prepare('SELECT seq, event_id, kind, body, previous_hash, hash, creado FROM ledger ORDER BY seq DESC LIMIT ?')
    .all(limite) as unknown as FilaLedger[]
  return filas.map(filaAEntrada)
}

export interface VerificacionLedger {
  valido: boolean
  entradas: number
  cabeza: string
  fallo_seq?: number
}

export function verificarCadena(db: DatabaseSync): VerificacionLedger {
  const filas = db
    .prepare('SELECT seq, event_id, kind, body, previous_hash, hash, creado FROM ledger ORDER BY seq ASC')
    .all() as unknown as FilaLedger[]
  let previousHash = HASH_GENESIS
  let entradas = 0
  for (const fila of filas) {
    const esperado = sha256Hex(`${previousHash}|${fila.kind}|${fila.body}`)
    if (fila.previous_hash !== previousHash || fila.hash !== esperado) {
      return { valido: false, entradas, cabeza: previousHash, fallo_seq: fila.seq }
    }
    previousHash = fila.hash
    entradas += 1
  }
  return { valido: true, entradas, cabeza: previousHash }
}
