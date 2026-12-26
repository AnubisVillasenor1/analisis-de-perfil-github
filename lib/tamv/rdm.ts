import { randomUUID } from 'node:crypto'
import { abrirDb, ahoraSegundos, appendEvento, enTransaccion } from './core'
import { HttpError } from './errores'
import { objetoOpcional, texto } from './validacion'

interface FilaRecord {
  id: string
  title: string
  owner: string
  payload: string
  created: number
}

function aExpediente(fila: FilaRecord) {
  let payload: unknown = fila.payload
  try {
    payload = JSON.parse(fila.payload)
  } catch {
    // Se conserva la cadena almacenada si no es JSON válido.
  }
  return { id: fila.id, title: fila.title, owner: fila.owner, payload, created: Number(fila.created) }
}

export function crearExpediente(datos: Record<string, unknown>) {
  const title = texto(datos, 'title', 1, 200)
  const owner = texto(datos, 'owner', 1, 128)
  const payload = objetoOpcional(datos, 'payload')
  const id = randomUUID()
  const created = ahoraSegundos()

  const audit_id = enTransaccion((db) => {
    db.prepare('INSERT INTO records (id, title, owner, payload, created) VALUES (?, ?, ?, ?, ?)').run(
      id,
      title,
      owner,
      JSON.stringify(payload),
      created,
    )
    return appendEvento(db, 'rdm.record.created', { id, owner })
  })

  return { id, audit_id }
}

export function listarExpedientes(limiteCrudo: number) {
  const limite = Math.max(1, Math.min(Number.isFinite(limiteCrudo) ? Math.trunc(limiteCrudo) : 50, 100))
  const filas = abrirDb()
    .prepare('SELECT * FROM records ORDER BY created DESC LIMIT ?')
    .all(limite) as unknown as FilaRecord[]
  return filas.map(aExpediente)
}

export function obtenerExpediente(id: string) {
  const fila = abrirDb().prepare('SELECT * FROM records WHERE id = ?').get(id) as
    | unknown
    | undefined
  if (!fila) throw new HttpError(404, 'Expediente no encontrado')
  return aExpediente(fila as FilaRecord)
}
