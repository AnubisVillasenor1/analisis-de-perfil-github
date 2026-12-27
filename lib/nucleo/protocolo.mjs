/**
 * Primitivas criptográficas y de protocolo del núcleo TAMV.
 * Implementación local determinista: canonicalización, huella SHA-256,
 * firma HMAC-SHA256, verificación y límites de cuerpo acotados
 * (consistente con la spec C / PR #166, #167 y #199).
 */
import { createHash, createHmac, timingSafeEqual, randomUUID } from 'node:crypto'

/** Clave de demostración local. NO es una clave de producción. */
const CLAVE_DEMO_LOCAL = 'TAMV-LOCAL-DEMO-NO-PRODUCCION'
const LIMITE_CUERPO_PREDETERMINADO = 16 * 1024

export function claveDeFirma() {
  return process.env.TAMV_CLAVE_FIRMA || CLAVE_DEMO_LOCAL
}

export function ahoraIso() {
  return new Date().toISOString()
}

export function idTAMV(prefijo = 'TAMV') {
  return `${prefijo}-${randomUUID()}`
}

/** Serialización canónica: claves ordenadas recursivamente, sin espacios. */
export function canonizar(valor) {
  if (valor === null || typeof valor !== 'object') return JSON.stringify(valor)
  if (Array.isArray(valor)) return `[${valor.map(canonizar).join(',')}]`
  const claves = Object.keys(valor).sort()
  return `{${claves
    .filter((k) => valor[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonizar(valor[k])}`)
    .join(',')}}`
}

export function huella(valor) {
  return createHash('sha256').update(canonizar(valor), 'utf8').digest('hex')
}

export function firmar(payload, clave = claveDeFirma()) {
  const huellaPayload = huella(payload)
  const firma = createHmac('sha256', clave).update(huellaPayload, 'utf8').digest('hex')
  return {
    algoritmo: 'HMAC-SHA256',
    huella: huellaPayload,
    firma,
    // La clave nunca sale del proceso ni se incluye en el objeto firmado.
    demostracionLocal: clave === CLAVE_DEMO_LOCAL,
  }
}

export function verificarFirma(payload, sobre, clave = claveDeFirma()) {
  if (!sobre || typeof sobre.firma !== 'string' || sobre.algoritmo !== 'HMAC-SHA256') {
    return { valido: false, motivo: 'Sobre de firma ausente o algoritmo no soportado' }
  }
  const esperado = firmar(payload, clave)
  const a = Buffer.from(esperado.firma, 'hex')
  const b = Buffer.from(sobre.firma, 'hex')
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { valido: false, motivo: 'Firma no coincide con el payload canónico' }
  }
  if (sobre.huella && sobre.huella !== esperado.huella) {
    return { valido: false, motivo: 'Huella del payload no coincide' }
  }
  return { valido: true, motivo: 'Firma verificada', huella: esperado.huella }
}

/** Verificación de cuerpos de API acotados (bounded API bodies). */
export function limitarCuerpo(payload, limiteBytes = LIMITE_CUERPO_PREDETERMINADO) {
  const texto = canonizar(payload)
  const bytes = Buffer.byteLength(texto, 'utf8')
  return {
    ok: bytes <= limiteBytes,
    bytes,
    limiteBytes,
    exceso: Math.max(0, bytes - limiteBytes),
  }
}

/** Comparación semver mínima para control de compatibilidad de contratos. */
export function compararVersiones(a, b) {
  const pa = String(a || '').split('.').map(Number)
  const pb = String(b || '').split('.').map(Number)
  if (pa.length !== 3 || pb.length !== 3 || pa.some(Number.isNaN) || pb.some(Number.isNaN)) {
    return { valido: false, incompatible: true, motivo: 'Versión no semver (MAJOR.MINOR.PATCH)' }
  }
  for (let i = 0; i < 3; i++) {
    if (pa[i] > pb[i]) return { valido: true, relacion: 'posterior' }
    if (pa[i] < pb[i]) return { valido: true, relacion: 'anterior' }
  }
  return { valido: true, relacion: 'igual' }
}
