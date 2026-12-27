/**
 * Contrato de evidencia del ecosistema TAMV.
 * Regla transversal: especificado ≠ implementado ≠ probado ≠ en producción.
 * Toda declaración del hub debe distinguir el estado de la fuente del estado
 * de la implementación local y jamás atribuir despliegue productivo sin prueba.
 */
export const CONTRATO_EVIDENCIA = Object.freeze([
  'especificado',
  'implementado',
  'probado',
  'en_produccion',
])

export const NO_CONSTA = 'NO CONSTA EN LA FUENTE'

export const AVISO_EVIDENCIA =
  'especificado ≠ implementado ≠ probado ≠ en producción. Este módulo ejecuta lógica local verificable; no certifica despliegue ni revisión independiente de repositorios externos.'

export const TITULARIDAD = Object.freeze({
  titular: 'Edwin Oswaldo Castillo Trejo',
  nombreArtistico: 'Anubis Villaseñor',
  orcid: '0009-0008-5050-1539',
  isni: '0000000531699229',
  exclusiva: true,
})

/** Normaliza y valida una declaración de evidencia sin sobredeclarar. */
export function declararEvidencia({ nivel, fuente, prueba, despliegue }) {
  const idx = CONTRATO_EVIDENCIA.indexOf(nivel)
  if (idx < 0) {
    throw new Error(`Nivel de evidencia desconocido: ${nivel}`)
  }
  if (nivel === 'probado' && !prueba) {
    throw new Error('No se puede declarar «probado» sin referencia a una prueba verificable')
  }
  if (nivel === 'en_produccion' && (!despliegue || !prueba)) {
    throw new Error('No se puede declarar «en producción» sin despliegue y prueba verificables')
  }
  return {
    nivel,
    indice: idx,
    fuente: fuente || NO_CONSTA,
    prueba: prueba || NO_CONSTA,
    despliegue: despliegue || NO_CONSTA,
    aviso: AVISO_EVIDENCIA,
    titularidad: TITULARIDAD.titular,
  }
}

/** Detecta afirmaciones que saltan el contrato de evidencia. */
export function evaluarAfirmacion(texto) {
  const t = String(texto || '')
  const alertas = []
  if (/en\s+producci[oó]n|desplegado|operativo\s+en\s+vivo/i.test(t)) {
    alertas.push('Afirmación de producción: requiere despliegue y prueba verificables')
  }
  if (/certificad[oa]|revisi[oó]n\s+independiente|auditad[oa]\s+por/i.test(t)) {
    alertas.push('Afirmación de certificación: no consta revisión independiente en la fuente')
  }
  if (/soci[oa]s?|copropietari[oa]|cofundador/i.test(t) && !/sin\s+soci|ninguna\s+otra\s+persona/i.test(t)) {
    alertas.push('Afirmación de titularidad compartida: contradice la propiedad exclusiva declarada')
  }
  return {
    aceptable: alertas.length === 0,
    alertas,
    aviso: AVISO_EVIDENCIA,
  }
}

export function esNoConsta(valor) {
  return typeof valor === 'string' && valor.trim().toUpperCase() === NO_CONSTA
}
