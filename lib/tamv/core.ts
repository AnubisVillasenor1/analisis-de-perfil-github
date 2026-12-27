import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { HttpError } from './errores'

export const CONTRATO = 'especificado ≠ implementado ≠ probado ≠ en producción'

const CERO = '0'.repeat(64)

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  owner TEXT NOT NULL,
  payload TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ledger (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT UNIQUE NOT NULL,
  kind TEXT NOT NULL,
  body TEXT NOT NULL,
  previous_hash TEXT NOT NULL,
  hash TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS consent (
  subject TEXT NOT NULL,
  purpose TEXT NOT NULL,
  granted INTEGER NOT NULL,
  version TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (subject, purpose)
);
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  skill TEXT NOT NULL,
  input_hash TEXT NOT NULL,
  result TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sonic_jobs (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  request TEXT NOT NULL,
  backend TEXT NOT NULL,
  status TEXT NOT NULL,
  reason TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sonic_assets (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  filename TEXT NOT NULL,
  request TEXT NOT NULL,
  sample_rate INTEGER NOT NULL,
  samples INTEGER NOT NULL,
  channels INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  metadata TEXT NOT NULL,
  wav BLOB NOT NULL,
  created INTEGER NOT NULL
);
`

type Conexion = { clave: string; db: DatabaseSync }

// El servidor de desarrollo recarga módulos; la conexión sobrevive en globalThis.
const cache = globalThis as unknown as { __tamvDb?: Conexion }

export function dbConfigurada(): boolean {
  return Boolean((process.env.TAMV_DB ?? '').trim())
}

function ubicacionDb(): string {
  const crudo = (process.env.TAMV_DB ?? '').trim()
  if (!crudo) throw new HttpError(503, 'TAMV_DB no configurado')
  if (/^postgres(ql)?:\/\//i.test(crudo) || /^https?:\/\//i.test(crudo)) {
    throw new HttpError(
      503,
      'TAMV_DB apunta a un motor distinto de SQLite; este adaptador sólo abre archivos SQLite',
    )
  }
  if (crudo.startsWith('file:')) {
    const ruta = crudo.slice('file:'.length)
    if (!ruta) throw new HttpError(503, 'TAMV_DB: falta la ruta después de file:')
    return ruta
  }
  return crudo
}

export function abrirDb(): DatabaseSync {
  const ruta = ubicacionDb()
  if (cache.__tamvDb?.clave === ruta) return cache.__tamvDb.db

  let db: DatabaseSync
  try {
    db = new DatabaseSync(ruta)
    db.exec('PRAGMA busy_timeout = 5000')
    if (ruta !== ':memory:') db.exec('PRAGMA journal_mode = WAL')
    db.exec(ESQUEMA)
  } catch (error) {
    if (error instanceof HttpError) throw error
    console.error('[tamv] no se pudo abrir TAMV_DB', error)
    throw new HttpError(503, 'No se pudo abrir la base de datos TAMV_DB')
  }

  cache.__tamvDb = { clave: ruta, db }
  return db
}

export function enTransaccion<T>(fn: (db: DatabaseSync) => T): T {
  const db = abrirDb()
  db.exec('BEGIN IMMEDIATE')
  try {
    const resultado = fn(db)
    db.exec('COMMIT')
    return resultado
  } catch (error) {
    try {
      db.exec('ROLLBACK')
    } catch {
      // La transacción ya pudo haberse revertido por SQLite.
    }
    throw error
  }
}

export function autenticar(authorization: string | null): void {
  const secreto = (process.env.TAMV_ADMIN_TOKEN ?? '').trim()
  if (!secreto) throw new HttpError(503, 'TAMV_ADMIN_TOKEN no configurado')
  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new HttpError(401, 'Se requiere Authorization: Bearer <TAMV_ADMIN_TOKEN>')
  }
  const recibido = Buffer.from(authorization.slice(7), 'utf8')
  const esperado = Buffer.from(secreto, 'utf8')
  if (recibido.length !== esperado.length || !timingSafeEqual(recibido, esperado)) {
    throw new HttpError(401, 'Token inválido')
  }
}

export function digest(valor: string): string {
  return createHash('sha256').update(valor, 'utf8').digest('hex')
}

export function digestBytes(valor: Uint8Array): string {
  return createHash('sha256').update(valor).digest('hex')
}

/** JSON canónico: claves ordenadas, sin espacios, mismo separador que el paquete Python. */
export function canonico(valor: unknown): string {
  if (valor === null || typeof valor !== 'object') return JSON.stringify(valor)
  if (Array.isArray(valor)) {
    return `[${valor.map((v) => (v === undefined ? 'null' : canonico(v))).join(',')}]`
  }
  const obj = valor as Record<string, unknown>
  const claves = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort()
  return `{${claves.map((k) => `${JSON.stringify(k)}:${canonico(obj[k])}`).join(',')}}`
}

export function appendEvento(db: DatabaseSync, kind: string, body: unknown): string {
  const ultimo = db.prepare('SELECT hash FROM ledger ORDER BY seq DESC LIMIT 1').get() as
    | { hash: string }
    | undefined
  const previo = ultimo?.hash ?? CERO
  const datos = canonico(body)
  const eid = randomUUID()
  const marca = Math.floor(Date.now() / 1000)
  const hash = digest(`${previo}|${kind}|${datos}`)
  db.prepare(
    'INSERT INTO ledger (event_id, kind, body, previous_hash, hash, created) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(eid, kind, datos, previo, hash, marca)
  return eid
}

export function verificarLedger(db: DatabaseSync): {
  valid: boolean
  entries?: number
  head?: string
  failed_seq?: number
} {
  const filas = db
    .prepare('SELECT seq, kind, body, previous_hash, hash FROM ledger ORDER BY seq')
    .all() as unknown as Array<{ seq: number; kind: string; body: string; previous_hash: string; hash: string }>
  let previo = CERO
  let entradas = 0
  for (const fila of filas) {
    if (
      fila.previous_hash !== previo ||
      fila.hash !== digest(`${previo}|${fila.kind}|${fila.body}`)
    ) {
      return { valid: false, failed_seq: Number(fila.seq) }
    }
    previo = fila.hash
    entradas += 1
  }
  return { valid: true, entries: entradas, head: previo }
}

export function ahoraSegundos(): number {
  return Math.floor(Date.now() / 1000)
}
