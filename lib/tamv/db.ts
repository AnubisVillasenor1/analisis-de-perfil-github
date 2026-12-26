import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

/**
 * Persistencia del núcleo sobre el archivo indicado por TAMV_DB.
 * Es la misma variable de entorno del paquete Python original (allí SQLite vía
 * sqlite3; aquí SQLite vía node:sqlite). No se admite una URL de base de datos:
 * este núcleo no es un cliente de Postgres ni de un servicio gestionado.
 */

export class ErrorConfiguracion extends Error {}

const CLAVE_GLOBAL = '__tamvNucleoDb'

interface EstadoDb {
  db: DatabaseSync
  ruta: string
  configurada: boolean
  esquemaListo: boolean
}

function resolverRuta(): { ruta: string; configurada: boolean } {
  const crudo = (process.env.TAMV_DB ?? '').trim()
  if (!crudo) {
    return { ruta: '/tmp/tamv-nucleo.db', configurada: false }
  }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(crudo)) {
    throw new ErrorConfiguracion(
      'TAMV_DB debe ser una ruta de archivo SQLite; este núcleo no se conecta a URL de base de datos.',
    )
  }
  const ruta = crudo.startsWith('file:') ? crudo.slice(5) : crudo
  if (!ruta) {
    throw new ErrorConfiguracion('TAMV_DB está definido pero no contiene una ruta utilizable.')
  }
  return { ruta, configurada: true }
}

function obtenerEstado(): EstadoDb {
  const global = globalThis as unknown as Record<string, EstadoDb | undefined>
  const existente = global[CLAVE_GLOBAL]
  if (existente) return existente

  const { ruta, configurada } = resolverRuta()
  if (ruta !== ':memory:') {
    try {
      mkdirSync(dirname(ruta), { recursive: true })
    } catch {
      throw new ErrorConfiguracion('No se pudo preparar el directorio de TAMV_DB.')
    }
  }

  let db: DatabaseSync
  try {
    db = new DatabaseSync(ruta)
  } catch {
    throw new ErrorConfiguracion('No se pudo abrir el archivo SQLite indicado por TAMV_DB.')
  }

  db.exec('PRAGMA busy_timeout = 5000')
  db.exec('PRAGMA foreign_keys = ON')
  if (ruta !== ':memory:') {
    try {
      db.exec('PRAGMA journal_mode = WAL')
    } catch {
      // Algunos sistemas de archivos no admiten WAL; el núcleo sigue en modo diario.
    }
  }

  const estado: EstadoDb = { db, ruta, configurada, esquemaListo: false }
  global[CLAVE_GLOBAL] = estado
  return estado
}

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('citizen','manager','auditor','admin')),
  password_hash TEXT NOT NULL,
  creado INTEGER NOT NULL,
  deshabilitado INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  creado INTEGER NOT NULL,
  expira INTEGER NOT NULL,
  ultimo_uso INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expira ON sessions(expira);

CREATE TABLE IF NOT EXISTS auth_throttle (
  clave TEXT PRIMARY KEY,
  fallos INTEGER NOT NULL,
  ventana INTEGER NOT NULL,
  bloqueado_hasta INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  propietario TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  creado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_records_owner ON records(owner_id);

CREATE TABLE IF NOT EXISTS ledger (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  body TEXT NOT NULL,
  previous_hash TEXT NOT NULL,
  hash TEXT NOT NULL,
  creado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS consent (
  subject TEXT NOT NULL,
  purpose TEXT NOT NULL,
  granted INTEGER NOT NULL,
  version TEXT NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (subject, purpose)
);

CREATE TABLE IF NOT EXISTS sonic_jobs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  request TEXT NOT NULL,
  estado TEXT NOT NULL,
  detalle TEXT NOT NULL,
  creado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sonic_jobs_actor ON sonic_jobs(actor_id);
`

export function conexion(): DatabaseSync {
  const estado = obtenerEstado()
  if (!estado.esquemaListo) {
    estado.db.exec(ESQUEMA)
    estado.esquemaListo = true
  }
  return estado.db
}

export function enTransaccion<T>(fn: (db: DatabaseSync) => T): T {
  const db = conexion()
  db.exec('BEGIN IMMEDIATE')
  try {
    const resultado = fn(db)
    db.exec('COMMIT')
    return resultado
  } catch (error) {
    try {
      db.exec('ROLLBACK')
    } catch {
      // Si el rollback falla, se propaga el error original.
    }
    throw error
  }
}

export function estadoPersistencia(): {
  motor: string
  configurada: boolean
  disponible: boolean
} {
  try {
    const db = conexion()
    db.prepare('SELECT 1 AS ok').get()
    const { configurada } = obtenerEstado()
    return { motor: 'sqlite (node:sqlite)', configurada, disponible: true }
  } catch {
    return { motor: 'sqlite (node:sqlite)', configurada: false, disponible: false }
  }
}

/** Sólo para pruebas: cierra la conexión y olvida el singleton. */
export function cerrarDbParaPruebas(): void {
  const global = globalThis as unknown as Record<string, EstadoDb | undefined>
  const estado = global[CLAVE_GLOBAL]
  if (!estado) return
  try {
    estado.db.close()
  } catch {
    // ya cerrada
  }
  delete global[CLAVE_GLOBAL]
}
