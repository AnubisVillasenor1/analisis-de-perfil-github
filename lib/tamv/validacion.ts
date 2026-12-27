import { HttpError } from './errores'

export function texto(
  datos: Record<string, unknown>,
  campo: string,
  min = 1,
  max = Number.POSITIVE_INFINITY,
): string {
  const valor = datos[campo]
  if (typeof valor !== 'string') throw new HttpError(422, `${campo}: se esperaba texto`)
  if (valor.length < min) throw new HttpError(422, `${campo}: longitud mínima ${min}`)
  if (valor.length > max) throw new HttpError(422, `${campo}: longitud máxima ${max}`)
  return valor
}

export function textoOpcional(
  datos: Record<string, unknown>,
  campo: string,
  porDefecto: string,
  min = 0,
  max = Number.POSITIVE_INFINITY,
): string {
  const valor = datos[campo]
  if (valor === undefined || valor === null) return porDefecto
  return texto(datos, campo, min, max)
}

export function booleano(datos: Record<string, unknown>, campo: string): boolean {
  const valor = datos[campo]
  if (typeof valor !== 'boolean') throw new HttpError(422, `${campo}: se esperaba booleano`)
  return valor
}

export function numeroOpcional(
  datos: Record<string, unknown>,
  campo: string,
  porDefecto: number,
): number {
  const valor = datos[campo]
  if (valor === undefined || valor === null) return porDefecto
  if (typeof valor !== 'number') throw new HttpError(422, `${campo}: se esperaba número`)
  return valor
}

export function enteroOpcional(
  datos: Record<string, unknown>,
  campo: string,
  porDefecto: number,
): number {
  const valor = numeroOpcional(datos, campo, porDefecto)
  if (!Number.isSafeInteger(valor)) {
    throw new HttpError(422, `${campo}: se esperaba un entero seguro (hasta 2^53 - 1 en JSON)`)
  }
  return valor
}

export function objeto(
  datos: Record<string, unknown>,
  campo: string,
): Record<string, unknown> {
  const valor = datos[campo]
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    throw new HttpError(422, `${campo}: se esperaba un objeto JSON`)
  }
  return valor as Record<string, unknown>
}

export function objetoOpcional(
  datos: Record<string, unknown>,
  campo: string,
): Record<string, unknown> {
  const valor = datos[campo]
  if (valor === undefined || valor === null) return {}
  if (typeof valor !== 'object' || Array.isArray(valor)) {
    throw new HttpError(422, `${campo}: se esperaba un objeto JSON`)
  }
  return valor as Record<string, unknown>
}

export function parametroEntero(crudo: string | null, porDefecto: number): number {
  if (crudo === null || crudo.trim() === '') return porDefecto
  const n = Number(crudo)
  return Number.isFinite(n) ? Math.trunc(n) : porDefecto
}
