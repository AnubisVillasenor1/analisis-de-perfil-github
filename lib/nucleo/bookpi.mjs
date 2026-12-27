/**
 * MSR / BookPI · Grafo causal inalterable y auditoría (Spec D).
 * Trazabilidad Decisión ↔ Cambio ↔ Código ↔ Evidencia ↔ Despliegue ↔ Resultado,
 * plantilla BPI-YYYY-XXXX, gate de versión MAJOR y post-mortem de 72 h.
 */
import { ahoraIso, huella, idTAMV } from './protocolo.mjs'

export const CADENA_CAUSAL = ['decision', 'cambio', 'codigo', 'evidencia', 'despliegue', 'resultado']

export function crearGrafo() {
  return { nodos: [], aristas: [], huellaGenesis: huella({ cadena: CADENA_CAUSAL, genesis: true }) }
}

export function validarDecisionBPI(decision) {
  const requeridos = [
    'id', 'title', 'status', 'date',
    'context.problem', 'context.trigger', 'context.affected_components',
    'decision.selected_option', 'decision.rationale',
    'validation.tests', 'validation.evidence',
    'rollback.procedure',
    'links.issues', 'links.pull_requests', 'links.commits',
  ]
  const faltantes = requeridos.filter((ruta) => {
    const partes = ruta.split('.')
    let actual = decision
    for (const p of partes) {
      if (actual == null || actual[p] === undefined || actual[p] === '') return true
      actual = actual[p]
    }
    return false
  })
  const idOk = /^BPI-\d{4}-\d{4}$/.test(String(decision?.id || ''))
  const riesgosOk = Array.isArray(decision?.risks) && decision.risks.length > 0
  return {
    valido: faltantes.length === 0 && idOk && riesgosOk,
    faltantes: [...faltantes, ...(idOk ? [] : ['id con formato BPI-YYYY-XXXX']), ...(riesgosOk ? [] : ['risks (al menos uno)'])],
  }
}

/** Registra un eslabón encadenado por huella, inalterable por construcción. */
export function registrarCausal(grafo, evento) {
  const tipo = evento?.tipo
  if (!CADENA_CAUSAL.includes(tipo)) {
    return { ok: false, motivo: `Tipo de evento fuera de la cadena causal: ${tipo}` }
  }
  const anterior = grafo.nodos[grafo.nodos.length - 1]?.huella || grafo.huellaGenesis
  const nodo = {
    id: idTAMV('BPI'),
    tipo,
    titulo: evento.titulo || tipo,
    referencia: evento.referencia || 'NO CONSTA EN LA FUENTE',
    decisionId: evento.decisionId || null,
    ts: ahoraIso(),
    huellaAnterior: anterior,
  }
  nodo.huella = huella(nodo)
  const nodos = [...grafo.nodos, nodo]
  const aristas = grafo.aristas.length
    ? [...grafo.aristas, { desde: anterior, hacia: nodo.huella, relacion: tipo }]
    : [{ desde: grafo.huellaGenesis, hacia: nodo.huella, relacion: tipo }]
  return {
    ok: true,
    nodo,
    grafo: { ...grafo, nodos, aristas, huellaActual: nodo.huella },
  }
}

export function verificarIntegridad(grafo) {
  let anterior = grafo?.huellaGenesis
  for (let i = 0; i < (grafo?.nodos?.length ?? 0); i++) {
    const nodo = grafo.nodos[i]
    const { huella: _h, ...cuerpo } = nodo
    if (nodo.huellaAnterior !== anterior) {
      return { valido: false, enNodo: i, motivo: 'Ruptura en el encadenamiento de huellas' }
    }
    if (huella(cuerpo) !== nodo.huella) {
      return { valido: false, enNodo: i, motivo: 'Contenido del nodo alterado' }
    }
    anterior = nodo.huella
  }
  return { valido: true, nodos: grafo?.nodos?.length ?? 0, huellaActual: anterior }
}

/** Un cambio MAJOR (N.0.0) exige registro de decisión BPI válido. */
export function exigirRegistroVersion(version, decisiones = []) {
  const partes = String(version || '').split('.').map(Number)
  const esMajor = partes.length === 3 && partes[1] === 0 && partes[2] === 0 && partes[0] >= 1
  if (!esMajor) return { exigido: false, cumplido: true, motivo: 'Cambio no MAJOR' }
  const cumplido = decisiones.some((d) => validarDecisionBPI(d).valido)
  return {
    exigido: true,
    cumplido,
    motivo: cumplido
      ? 'Versión MAJOR con decisión BPI válida'
      : 'Versión MAJOR sin decisión BPI válida: bloqueada por gobernanza',
  }
}

/** Los incidentes HOTFIX / EMERGENCY requieren post-mortem dentro de 72 h. */
export function verificarPostMortem(incidente, ahora = Date.now()) {
  const critico = /^(HOTFIX|EMERGENCY)$/i.test(String(incidente?.tipo || ''))
  if (!critico) return { exigido: false, cumplido: true, motivo: 'Incidente no crítico' }
  if (!incidente.postMortem) return { exigido: true, cumplido: false, motivo: 'Post-mortem pendiente (límite 72 h)' }
  const horas = (ahora - Date.parse(incidente.postMortem.ts)) / 3600000
  return {
    exigido: true,
    cumplido: horas >= 0 && horas <= 72,
    horas: Number(horas.toFixed(2)),
    motivo: horas >= 0 && horas <= 72 ? 'Post-mortem dentro del plazo de 72 h' : 'Post-mortem fuera del plazo de 72 h',
  }
}
