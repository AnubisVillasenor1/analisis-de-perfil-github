import { appendEvento, enTransaccion } from './core'
import { texto, textoOpcional } from './validacion'

export interface Politica {
  resource: string
  action: string
  roles: string[]
}

export const POLITICAS: Politica[] = [
  { resource: 'rdm.record', action: 'create', roles: ['admin', 'manager'] },
  { resource: 'rdm.record', action: 'read', roles: ['admin', 'auditor', 'citizen', 'manager'] },
  { resource: 'isabella.skill', action: 'execute', roles: ['admin', 'citizen', 'manager'] },
  { resource: 'tool', action: 'execute', roles: ['admin', 'manager'] },
]

const indice = new Map(POLITICAS.map((p) => [`${p.resource}|${p.action}`, new Set(p.roles)]))

export function listarPoliticas(): Politica[] {
  return POLITICAS
}

export function evaluarDecision(datos: Record<string, unknown>) {
  const subject = texto(datos, 'subject', 1, 128)
  const role = texto(datos, 'role', 1, 32)
  const resource = texto(datos, 'resource', 1, 128)
  const action = texto(datos, 'action', 1, 64)
  const purpose = textoOpcional(datos, 'purpose', 'operations', 1, 128)
  void purpose

  const permitido = indice.get(`${resource}|${action}`)?.has(role) ?? false
  const audit_id = enTransaccion((db) =>
    appendEvento(db, 'governance.evaluated', {
      subject,
      resource,
      action,
      allowed: permitido,
    }),
  )

  return {
    allowed: permitido,
    reason: permitido ? 'PERMITTED' : 'DENIED',
    audit_id,
    enforcement: 'advisory_only' as const,
    role_verified: false,
  }
}
