/**
 * Estado efímero en memoria del proceso del servidor del hub.
 * NO es persistencia ni base de datos: sirve para ejercitar los módulos
 * funcionales de forma verificable en sesión local.
 */
import { crearGrafo } from './bookpi.mjs'
import { crearNodo } from './federacion.mjs'
import { createPermitGovernance } from './gobernanza.mjs'

const estado = {
  contratos: [],
  nodos: [crearNodo({ id: 'rdm-tos-local', nombre: 'RDM-TOS local', zona: 'territorio' })],
  expedientes: [],
  grafo: crearGrafo(),
  gobernanza: createPermitGovernance(),
  latidos: [],
  ejecuciones: [],
}

export function obtenerEstado() {
  return estado
}

export function reiniciarEstado() {
  estado.contratos = []
  estado.nodos = [crearNodo({ id: 'rdm-tos-local', nombre: 'RDM-TOS local', zona: 'territorio' })]
  estado.expedientes = []
  estado.grafo = crearGrafo()
  estado.gobernanza = createPermitGovernance()
  estado.latidos = []
  estado.ejecuciones = []
  return { reiniciado: true, ts: new Date().toISOString() }
}

export function instantanea() {
  return {
    nota: 'Estado efímero en memoria del proceso; sin persistencia ni despliegue productivo.',
    contratos: estado.contratos.length,
    nodos: estado.nodos.map((n) => ({ id: n.id, estado: n.estado, fallos: n.fallos, entregas: n.entregas })),
    expedientes: estado.expedientes.map((e) => ({ id: e.id, version: e.version, territorio: e.territorio, huella: e.huella })),
    grafo: { nodos: estado.grafo.nodos.length, huellaActual: estado.grafo.huellaActual || estado.grafo.huellaGenesis },
    auditoriaPermisos: estado.gobernanza.auditoria.length,
    latidos: estado.latidos.length,
    ejecuciones: estado.ejecuciones.length,
  }
}
