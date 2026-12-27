import { abrirDb, ahoraSegundos, appendEvento, enTransaccion } from './core'
import { booleano, texto, textoOpcional } from './validacion'

interface FilaConsentimiento {
  subject: string
  purpose: string
  granted: number
  version: string
  updated: number
}

export function registrarConsentimiento(datos: Record<string, unknown>) {
  const subject = texto(datos, 'subject', 1, 128)
  const purpose = texto(datos, 'purpose', 1, 128)
  const granted = booleano(datos, 'granted')
  const version = textoOpcional(datos, 'version', 'v1', 1, 64)
  const updated = ahoraSegundos()

  const audit_id = enTransaccion((db) => {
    db.prepare(
      `INSERT INTO consent (subject, purpose, granted, version, updated)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(subject, purpose) DO UPDATE SET
         granted = excluded.granted,
         version = excluded.version,
         updated = excluded.updated`,
    ).run(subject, purpose, granted ? 1 : 0, version, updated)
    return appendEvento(db, 'consent.changed', { subject, purpose, granted, version })
  })

  return { audit_id, granted }
}

export function listarConsentimientos(subject: string) {
  const filas = abrirDb()
    .prepare('SELECT subject, purpose, granted, version, updated FROM consent WHERE subject = ?')
    .all(subject) as unknown as FilaConsentimiento[]
  return filas.map((fila) => ({
    subject: fila.subject,
    purpose: fila.purpose,
    granted: Boolean(fila.granted),
    version: fila.version,
    updated: Number(fila.updated),
  }))
}
