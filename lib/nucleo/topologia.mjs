/**
 * Topología causal ejecutable del ecosistema TAMV.
 * Cadena declarada en el inventario:
 * Territorio → Isabella → MD-X4 → RDM-TOS → MSR/BookPI
 * con realimentación BookPI → MD-X4, MD-X4 → Isabella y RDM-TOS → Territorio.
 */
import { ahoraIso, huella } from './protocolo.mjs'
import { crearExpediente, actualizarExpediente, evaluarAcceso } from './rdm-tos.mjs'
import { invocar } from './isabella.mjs'
import { crearContrato, aplicarPoliticaSoberania } from './contratos.mjs'
import { transmitir, crearNodo } from './federacion.mjs'
import { crearGrafo, registrarCausal } from './bookpi.mjs'

export const TOPOLOGIA = Object.freeze({
  cadena: ['Territorio', 'Isabella', 'MD-X4', 'RDM-TOS', 'MSR/BookPI'],
  aristas: [
    'Territorio → Isabella: identidad, necesidades, cultura, señales',
    'Isabella → MD-X4: interpretación, verificación, coordinación',
    'MD-X4 → RDM-TOS: contratos, políticas, runtime, federación',
    'RDM-TOS → MSR/BookPI: eventos, estados, expedientes, resultados',
    'MSR/BookPI → MD-X4: evidencia, memoria, aprendizaje',
    'MD-X4 → Isabella: contexto operativo y límites',
    'RDM-TOS → Territorio: servicios, capacidades, retorno comunitario',
  ],
  evidencia: 'Diagrama de topología causal declarado (inventario.json)',
})

function paso(traza, nombre, estado, detalle) {
  traza.push({ nombre, estado, detalle, ts: ahoraIso() })
}

/** Ejecuta la cadena completa de forma determinista y auditable. */
export async function ejecutarCadenaCausal({
  señalTerritorial,
  territorio = 'Real del Monte',
  consentimientoML,
  clave,
  autor = 'Titular TAMV',
} = {}) {
  const traza = []
  let grafo = crearGrafo()
  const registrar = (tipo, titulo, referencia) => {
    const r = registrarCausal(grafo, { tipo, titulo, referencia })
    if (r.ok) grafo = r.grafo
  }

  // 1. Territorio: creación de expediente con contexto conservado
  const expediente = crearExpediente({
    titulo: `Señal territorial · ${territorio}`,
    territorio,
    contenido: { señal: señalTerritorial || 'Sin señal declarada' },
    autor,
    contexto: { origen: 'territorio', conservado: true },
  })
  paso(traza, 'Territorio', 'completado', { expediente: expediente.id, huella: expediente.huella })
  registrar('decision', 'Registro de señal territorial', expediente.id)

  // 2. Isabella: capa cognitiva gobernada con procedencia
  const respuesta = await invocar({
    peticion: `Interpretar y verificar señal territorial: ${señalTerritorial || '(sin señal)'}`,
    contexto: JSON.stringify(expediente.contextoTerritorial),
    fuentes: ['inventario.json / topología causal declarada'],
    herramientas: [{ id: 'verificar-contexto-territorial', origen: 'lib/nucleo/rdm-tos.mjs', version: '1.0.0' }],
    consentimientoML,
    clave,
  })
  if (!respuesta.ok) {
    paso(traza, 'Isabella', 'bloqueado', { motivo: respuesta.motivo })
    return { ok: false, motivo: respuesta.motivo, traza, grafo }
  }
  paso(traza, 'Isabella', 'completado', {
    incertidumbre: respuesta.respuesta.incertidumbre,
    heartbeat: respuesta.registroAuditoria.heartbeatFirmado.huella,
  })
  registrar('cambio', 'Interpretación gobernada de la señal', respuesta.registroAuditoria.id)

  // 3. MD-X4: contrato firmado + política de soberanía + federación
  const contrato = crearContrato({
    nombre: 'transporte-territorio-rdm',
    productor: 'Isabella / ISA-API',
    consumidor: 'RDM-TOS',
    campos: ['expediente', 'interpretacion'],
    clasificacion: 'soberano',
    destinosPermitidos: ['rdm-tos-local'],
    clave,
  })
  const politica = aplicarPoliticaSoberania(
    contrato,
    { expediente: expediente.id, interpretacion: respuesta.respuesta.incertidumbre },
    'rdm-tos-local',
    { clave, autorizacionSoberana: true },
  )
  const nodo = crearNodo({ id: 'rdm-tos-local', nombre: 'RDM-TOS local' })
  const entrega = await transmitir(nodo, contrato, { expediente: expediente.id, interpretacion: respuesta.respuesta.incertidumbre }, {
    clave,
    autorizacionSoberana: true,
  })
  paso(traza, 'MD-X4', entrega.estado === 'entregado' ? 'completado' : 'bloqueado', {
    contrato: contrato.id,
    politica: politica.motivo,
    entrega: entrega.estado,
  })
  registrar('codigo', 'Contrato firmado y transmisión soberana', contrato.id)

  // 4. RDM-TOS: acceso por rol/contexto y actualización versionada
  const acceso = evaluarAcceso({
    rol: 'operador',
    contexto: { territorio },
    accion: 'expedientes:actualizar',
    recurso: { territorio },
  })
  const actualizacion = acceso.permitido
    ? actualizarExpediente(expediente, {
        cambios: { interpretacion: respuesta.respuesta.incertidumbre, contrato: contrato.id },
        autor,
        rol: 'operador',
        contexto: { territorio },
      })
    : { ok: false, motivo: acceso.motivo }
  paso(traza, 'RDM-TOS', actualizacion.ok ? 'completado' : 'bloqueado', {
    acceso: acceso.motivo,
    version: actualizacion.ok ? actualizacion.expediente.version : null,
  })
  registrar('evidencia', 'Expediente versionado con contexto territorial', expediente.id)

  // 5. MSR/BookPI: cierre del grafo causal
  registrar('despliegue', 'Registro local del hub (sin despliegue productivo)', 'hub-local')
  registrar('resultado', 'Cadena causal completada con trazabilidad', expediente.id)
  paso(traza, 'MSR/BookPI', 'completado', {
    nodos: grafo.nodos.length,
    huellaActual: grafo.huellaActual,
  })

  return {
    ok: true,
    topologia: TOPOLOGIA,
    traza,
    grafo,
    artefactos: {
      expediente: actualizacion.ok ? actualizacion.expediente : expediente,
      contrato,
      heartbeat: respuesta.registroAuditoria.heartbeatFirmado,
    },
    aviso: 'Ejecución local determinista del hub: no acredita despliegue productivo ni revisión independiente.',
  }
}
