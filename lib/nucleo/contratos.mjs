/**
 * MD-X4 · Kernel de Soberanía y Federación (Spec A).
 * Contratos de datos e interfaces intermodulares: firma, versionado,
 * validación y aplicación de políticas de soberanía antes de transmitir.
 */
import { ahoraIso, compararVersiones, firmar, huella, idTAMV, verificarFirma } from './protocolo.mjs'
import { NO_CONSTA } from './evidencia.mjs'

export function crearContrato({
  id = idTAMV('CTR'),
  nombre,
  version = '1.0.0',
  productor,
  consumidor,
  campos = [],
  clasificacion = 'interno',
  destinosPermitidos = [],
  validoHasta,
  clave,
}) {
  if (!nombre || !productor || !consumidor) {
    throw new Error('Contrato requiere nombre, productor y consumidor')
  }
  if (compararVersiones(version, '0.0.0').valido === false) {
    throw new Error('Versión de contrato inválida')
  }
  const cuerpo = {
    id,
    nombre,
    version,
    productor,
    consumidor,
    campos: [...new Set(campos)],
    clasificacion,
    // Lista vacía => sin destino autorizado (fail-closed).
    destinosPermitidos: [...new Set(destinosPermitidos)],
    emitido: ahoraIso(),
    validoHasta: validoHasta || null,
    esquemaEspecificado: NO_CONSTA,
    estado: 'firmado',
  }
  const sobre = firmar(cuerpo, clave)
  return { ...cuerpo, ...sobre }
}

export function validarContrato(contrato, clave) {
  const { algoritmo, huella: _h, firma: _f, demostracionLocal: _d, ...cuerpo } = contrato || {}
  const firmaOk = verificarFirma(cuerpo, contrato, clave)
  if (!firmaOk.valido) return { valido: false, motivo: firmaOk.motivo }
  if (contrato.validoHasta && Date.parse(contrato.validoHasta) < Date.now()) {
    return { valido: false, motivo: 'Contrato expirado' }
  }
  if (!Array.isArray(contrato.campos) || contrato.campos.length === 0) {
    return { valido: false, motivo: 'Contrato sin campos declarados' }
  }
  if (!Array.isArray(contrato.destinosPermitidos) || contrato.destinosPermitidos.length === 0) {
    return { valido: false, motivo: 'Contrato sin destinos permitidos (política fail-closed)' }
  }
  return {
    valido: true,
    motivo: 'Contrato firmado, vigente y con política de destino',
    huella: firmaOk.huella,
    version: contrato.version,
  }
}

/** Comprueba si una actualización de versión es compatible. */
export function compatibilidadContratos(actual, propuesta) {
  const cmp = compararVersiones(actual.version, propuesta.version)
  if (!cmp.valido) return cmp
  if (actual.version === propuesta.version) {
    return huella(actual) === huella(propuesta)
      ? { valido: true, compatible: true, cambio: 'ninguno' }
      : { valido: false, compatible: false, cambio: 'misma versión con contenido distinto' }
  }
  const [aMayor] = String(actual.version).split('.').map(Number)
  const [bMayor] = String(propuesta.version).split('.').map(Number)
  return {
    valido: true,
    compatible: aMayor === bMayor,
    cambio: aMayor === bMayor ? 'evolución menor o parche' : 'cambio MAJOR: requiere registro BookPI',
  }
}

/**
 * Aplica la política de soberanía antes de cualquier transmisión.
 * Fail-closed: destino no listado, campos no declarados o clasificación
 * restringida sin autorización impiden la transmisión.
 */
export function aplicarPoliticaSoberania(contrato, payload, destino, opciones = {}) {
  const validacion = validarContrato(contrato, opciones.clave)
  if (!validacion.valido) {
    return { permitido: false, motivo: validacion.motivo, huella: null }
  }
  if (!destino || !contrato.destinosPermitidos.includes(destino)) {
    return {
      permitido: false,
      motivo: `Destino «${destino || '(ausente)'}» fuera de la política de soberanía del contrato`,
      huella: null,
    }
  }
  const camposPayload = Object.keys(payload || {})
  const noDeclarados = camposPayload.filter((c) => !contrato.campos.includes(c))
  if (noDeclarados.length > 0) {
    return {
      permitido: false,
      motivo: `Campos no declarados en el contrato: ${noDeclarados.join(', ')}`,
      huella: null,
    }
  }
  if (contrato.clasificacion === 'soberano' && !opciones.autorizacionSoberana) {
    return {
      permitido: false,
      motivo: 'Datos clasificados como soberanos requieren autorización explícita',
      huella: null,
    }
  }
  const transmitido = {
    contrato: contrato.id,
    version: contrato.version,
    destino,
    productor: contrato.productor,
    consumidor: contrato.consumidor,
    payload: camposPayload.reduce((acc, k) => ({ ...acc, [k]: payload[k] }), {}),
  }
  return {
    permitido: true,
    motivo: 'Transmisión validada por política de soberanía',
    huella: huella(transmitido),
    transmitido,
  }
}
