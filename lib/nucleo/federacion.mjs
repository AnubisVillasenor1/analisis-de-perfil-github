/**
 * MD-X4 · Federación de nodos con aislamiento de fallos.
 * Implementa reintentos, timeout, circuit breaker y degradación elegante
 * conforme a la Spec A del inventario TAMV.
 */
import { ahoraIso, huella, idTAMV } from './protocolo.mjs'
import { aplicarPoliticaSoberania } from './contratos.mjs'

export function crearNodo({ id = idTAMV('NDO'), nombre, zona, umbral = 3, enfriamientoMs = 60000 }) {
  return {
    id,
    nombre: nombre || id,
    zona: zona || 'local',
    umbral,
    enfriamientoMs,
    fallos: 0,
    estado: 'cerrado', // cerrado | abierto | semiabierto
    abiertoHasta: null,
    ultimoError: null,
    entregas: 0,
  }
}

export function permiteConexion(nodo, ahora = Date.now()) {
  if (nodo.estado === 'cerrado') return { semiabierto: false, permitido: true }
  if (nodo.estado === 'abierto') {
    if (nodo.abiertoHasta && ahora >= nodo.abiertoHasta) {
      return { semiabierto: true, permitido: true }
    }
    return { semiabierto: false, permitido: false }
  }
  return { semiabierto: false, permitido: true }
}

export function registrarFallo(nodo, motivo, ahora = Date.now()) {
  const fallos = nodo.estado === 'semiabierto' ? nodo.umbral : nodo.fallos + 1
  const abierto = fallos >= nodo.umbral
  return {
    ...nodo,
    fallos,
    estado: abierto ? 'abierto' : 'cerrado',
    abiertoHasta: abierto ? ahora + nodo.enfriamientoMs : null,
    ultimoError: motivo,
  }
}

export function registrarExito(nodo) {
  return { ...nodo, fallos: 0, estado: 'cerrado', abiertoHasta: null, ultimoError: null, entregas: nodo.entregas + 1 }
}

/**
 * Transporte determinista: el llamador puede inyectar `transporte({ nodo, transmitido, intento })`
 * para probar fallos reales sin abrir sockets. Si no se inyecta, se entrega localmente.
 */
export async function transmitir(nodo, contrato, payload, opciones = {}) {
  const {
    destino = nodo.id,
    transporte,
    reintentos = 2,
    timeoutMs = 1000,
    clave,
    autorizacionSoberana,
    ahora = Date.now(),
  } = opciones

  const politica = aplicarPoliticaSoberania(contrato, payload, destino, { clave, autorizacionSoberana })
  if (!politica.permitido) {
    return {
      estado: 'bloqueado_soberania',
      nodo: nodo.id,
      motivo: politica.motivo,
      intentos: 0,
      huella: null,
      ts: ahoraIso(),
    }
  }

  const compuerta = permiteConexion(nodo, ahora)
  if (!compuerta.permitido) {
    return {
      estado: 'rechazado_circuit_breaker',
      nodo: nodo.id,
      motivo: `Circuit breaker abierto hasta ${new Date(nodo.abiertoHasta).toISOString()}`,
      intentos: 0,
      huella: politica.huella,
      ts: ahoraIso(),
    }
  }

  let estadoNodo = compuerta.semiabierto ? { ...nodo, estado: 'semiabierto', fallos: 0 } : nodo
  let ultimoError = null
  const maxIntentos = 1 + Math.max(0, Math.min(reintentos, 3))

  for (let intento = 1; intento <= maxIntentos; intento++) {
    try {
      const ejecutar = transporte
        ? Promise.resolve(transporte({ nodo: estadoNodo, transmitido: politica.transmitido, intento }))
        : Promise.resolve({ ok: true, resultado: 'entrega_local_simulada' })
      let temporizador
      const conTimeout = new Promise((_, rechazar) => {
        temporizador = setTimeout(() => rechazar(new Error(`Timeout de ${timeoutMs} ms`)), Math.max(1, timeoutMs))
      })
      let resultado
      try {
        resultado = await Promise.race([ejecutar, conTimeout])
      } finally {
        clearTimeout(temporizador)
      }
      if (resultado && resultado.ok === false) throw new Error(resultado.motivo || 'Rechazo del nodo')
      estadoNodo = registrarExito(estadoNodo)
      return {
        estado: 'entregado',
        nodo: estadoNodo.id,
        intentos: intento,
        huella: politica.huella,
        resultado: resultado?.resultado ?? 'ok',
        ts: ahoraIso(),
        nodoActualizado: estadoNodo,
      }
    } catch (error) {
      ultimoError = error instanceof Error ? error.message : String(error)
      estadoNodo = registrarFallo(estadoNodo, ultimoError, ahora)
    }
  }

  return {
    estado: 'agotado',
    nodo: estadoNodo.id,
    motivo: ultimoError,
    intentos: maxIntentos,
    huella: politica.huella,
    circuito: estadoNodo.estado,
    ts: ahoraIso(),
    nodoActualizado: estadoNodo,
  }
}

/** Federación concurrente: el fallo de un nodo no contamina a los demás. */
export async function sincronizarNodos(nodos, contrato, payload, opciones = {}) {
  const resultados = await Promise.all(
    nodos.map((n) => transmitir(n, contrato, payload, { ...opciones, destino: n.id })),
  )
  return {
    total: resultados.length,
    entregados: resultados.filter((r) => r.estado === 'entregado').length,
    bloqueados: resultados.filter((r) => r.estado === 'bloqueado_soberania').length,
    fallidos: resultados.filter((r) => r.estado === 'agotado' || r.estado === 'rechazado_circuit_breaker').length,
    resultados,
    huellaLote: huella({ contrato: contrato.id, resultados: resultados.map((r) => [r.nodo, r.estado, r.huella]) }),
    ts: ahoraIso(),
  }
}
