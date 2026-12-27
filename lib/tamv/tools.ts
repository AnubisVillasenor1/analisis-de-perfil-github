import { appendEvento, digest, enTransaccion } from './core'
import { HttpError } from './errores'
import { texto } from './validacion'

export interface HerramientaCatalogo {
  side_effects: false
  network: false
}

export const TOOLS: Record<string, HerramientaCatalogo> = {
  sha256: { side_effects: false, network: false },
  word_count: { side_effects: false, network: false },
  json_validate: { side_effects: false, network: false },
}

export function ejecutarHerramienta(datos: Record<string, unknown>) {
  const subject = texto(datos, 'subject', 1, 128)
  const tool = texto(datos, 'tool', 1, 64)
  const contenido = texto(datos, 'content', 0, 12000)
  if (!Object.prototype.hasOwnProperty.call(TOOLS, tool)) {
    throw new HttpError(404, 'Herramienta no registrada')
  }

  let result: Record<string, unknown>
  if (tool === 'sha256') {
    result = { sha256: digest(contenido) }
  } else if (tool === 'word_count') {
    const limpio = contenido.trim()
    result = { words: limpio === '' ? 0 : limpio.split(/\s+/).length }
  } else {
    try {
      result = { valid: true, value: JSON.parse(contenido) }
    } catch (error) {
      result = { valid: false, error: error instanceof Error ? error.message : String(error) }
    }
  }

  const audit_id = enTransaccion((db) =>
    appendEvento(db, 'tool.executed', {
      subject,
      tool,
      content_hash: digest(contenido),
    }),
  )

  return { result, audit_id }
}
