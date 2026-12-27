/**
 * SDK de gobernanza y release gates.
 * `createPermitGovernance` restaura la exportación documentada en PR #60
 * (tamv-creator-intelligence) con tipos de permisos alineados a Supabase.
 * `releaseGates` implementa las puertas de VELIA-RUNWAY (PR #3, #5) y la
 * gate reutilizable de gobernanza (PR #155, #201).
 */
import { ahoraIso, huella } from './protocolo.mjs'

/**
 * @typedef {Object} PermisoGobernanza
 * @property {string} sujeto
 * @property {string} rol
 * @property {string} accion
 * @property {string} recurso
 * @property {Record<string, unknown>} [condiciones]
 */

export function createPermitGovernance(configuracion = {}) {
  const politicas = configuracion.politicas || [
    { rol: 'gobernanza', accion: '*', recurso: '*', condicion: null },
    { rol: 'operador', accion: 'expedientes:*', recurso: 'rdm-tos:*', condicion: 'contexto.territorio' },
    { rol: 'auditor', accion: '*:leer', recurso: '*', condicion: null },
    { rol: 'territorio', accion: 'expedientes:crear', recurso: 'rdm-tos:Real del Monte', condicion: 'contexto.territorio' },
  ]
  const auditoria = []

  function coincidir(patron, valor) {
    if (patron === '*' || patron === valor) return true
    const rx = new RegExp(
      `^${String(patron).split('*').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`,
    )
    return rx.test(String(valor || ''))
  }

  function evaluar(permit) {
    const p = /** @type {PermisoGobernanza} */ (permit || {})
    const candidatas = politicas.filter(
      (pol) => pol.rol === p.rol && coincidir(pol.accion, p.accion) && coincidir(pol.recurso, p.recurso),
    )
    let resultado
    if (candidatas.length === 0) {
      resultado = { permitido: false, motivo: 'Sin política que autorice la acción solicitada' }
    } else if (candidatas.some((pol) => pol.condicion === 'contexto.territorio' && !p.condiciones?.territorio)) {
      resultado = { permitido: false, motivo: 'Falta contexto.territorio exigido por la política' }
    } else {
      resultado = { permitido: true, motivo: 'Permiso concedido por política de gobernanza', politica: candidatas.length }
    }
    const registro = {
      ts: ahoraIso(),
      sujeto: p.sujeto || 'anónimo',
      rol: p.rol || null,
      accion: p.accion || null,
      recurso: p.recurso || null,
      ...resultado,
      huella: huella({ p, resultado }),
    }
    auditoria.push(registro)
    return registro
  }

  return {
    version: '1.0.0',
    exportacion: 'createPermitGovernance',
    tiposSupabase: ['PermitSubject', 'GovernancePolicy', 'PermitAuditLog'],
    politicas,
    evaluar,
    auditoria,
  }
}

/** Puertas de liberación: TypeScript, CodeQL, Supabase live, regresión, BookPI. */
export function releaseGates({
  typescript = false,
  codeql = false,
  supabaseAuditoria = false,
  pruebasRegresion = false,
  decisionBPI = false,
  evidenciaProduccion = false,
} = {}) {
  const puertas = [
    { id: 'typescript', etiqueta: 'Verificación TypeScript (PR #3)', pasado: Boolean(typescript), obligatoria: true },
    { id: 'codeql', etiqueta: 'Análisis estático CodeQL (PR #3)', pasado: Boolean(codeql), obligatoria: true },
    { id: 'supabase', etiqueta: 'Auditoría de seguridad Supabase (PR #5)', pasado: Boolean(supabaseAuditoria), obligatoria: true },
    { id: 'regresion', etiqueta: 'Pruebas de regresión (PR #5/#156)', pasado: Boolean(pruebasRegresion), obligatoria: true },
    { id: 'bookpi', etiqueta: 'Registro causal BookPI / governance gate (PR #155/#201)', pasado: Boolean(decisionBPI), obligatoria: true },
    { id: 'produccion', etiqueta: 'Evidencia de despliegue productivo', pasado: Boolean(evidenciaProduccion), obligatoria: false },
  ]
  const fallos = puertas.filter((p) => p.obligatoria && !p.pasado).map((p) => p.id)
  return {
    aprobado: fallos.length === 0,
    fallos,
    total: puertas.length,
    obligatorias: puertas.filter((p) => p.obligatoria).length,
    superadas: puertas.filter((p) => p.pasado).length,
    puertas,
    nota: 'Gate local del hub; no certifica CI externo ni despliegue en producción.',
  }
}
