import { NextResponse, type NextRequest } from 'next/server'
import { ErrorConfiguracion } from './db'

export const CABECERAS_NUCLEO = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

export class ErrorHttp extends Error {
  estado: number
  codigo: string
  extra?: Record<string, unknown>

  constructor(estado: number, codigo: string, mensaje: string, extra?: Record<string, unknown>) {
    super(mensaje)
    this.name = 'ErrorHttp'
    this.estado = estado
    this.codigo = codigo
    this.extra = extra
  }
}

export function responder(datos: unknown, estado = 200): NextResponse {
  return NextResponse.json(datos, { status: estado, headers: CABECERAS_NUCLEO })
}

export function respuestaError(error: unknown): NextResponse {
  if (error instanceof ErrorHttp) {
    return NextResponse.json(
      { error: error.codigo, detalle: error.message, ...(error.extra ?? {}) },
      { status: error.estado, headers: CABECERAS_NUCLEO },
    )
  }
  if (error instanceof ErrorConfiguracion) {
    return NextResponse.json(
      { error: 'configuracion_tamv_db', detalle: error.message },
      { status: 503, headers: CABECERAS_NUCLEO },
    )
  }
  console.error('[tamv/nucleo] error no controlado', error)
  return NextResponse.json(
    { error: 'error_interno', detalle: 'Error interno del núcleo.' },
    { status: 500, headers: CABECERAS_NUCLEO },
  )
}

export async function leerJson(req: NextRequest): Promise<Record<string, unknown>> {
  const tipo = (req.headers.get('content-type') ?? '').toLowerCase()
  if (!tipo.includes('application/json')) {
    throw new ErrorHttp(415, 'content_type', 'Se requiere Content-Type: application/json.')
  }
  const crudo = await req.text()
  if (crudo.length > 64_000) {
    throw new ErrorHttp(413, 'cuerpo_demasiado_grande', 'El cuerpo supera el límite de 64 KB.')
  }
  let valor: unknown
  try {
    valor = JSON.parse(crudo)
  } catch {
    throw new ErrorHttp(400, 'json_invalido', 'El cuerpo no es JSON válido.')
  }
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    throw new ErrorHttp(400, 'cuerpo_invalido', 'El cuerpo debe ser un objeto JSON.')
  }
  return valor as Record<string, unknown>
}

function errorValidacion(mensaje: string): ErrorHttp {
  return new ErrorHttp(400, 'validacion', mensaje)
}

export function textoRequerido(
  objeto: Record<string, unknown>,
  campo: string,
  min = 1,
  max = 200,
): string {
  const valor = objeto[campo]
  if (typeof valor !== 'string') throw errorValidacion(`El campo «${campo}» es obligatorio y debe ser texto.`)
  const limpio = valor.trim()
  if (limpio.length < min) throw errorValidacion(`El campo «${campo}» debe tener al menos ${min} caracteres.`)
  if (limpio.length > max) throw errorValidacion(`El campo «${campo}» no puede superar ${max} caracteres.`)
  return limpio
}

export function textoOpcional(
  objeto: Record<string, unknown>,
  campo: string,
  porDefecto: string,
  max: number,
): string {
  const valor = objeto[campo]
  if (valor === undefined || valor === null || valor === '') return porDefecto
  if (typeof valor !== 'string') throw errorValidacion(`El campo «${campo}» debe ser texto.`)
  const limpio = valor.trim()
  if (limpio.length > max) throw errorValidacion(`El campo «${campo}» no puede superar ${max} caracteres.`)
  return limpio === '' ? porDefecto : limpio
}

export function booleanoRequerido(objeto: Record<string, unknown>, campo: string): boolean {
  const valor = objeto[campo]
  if (typeof valor !== 'boolean') throw errorValidacion(`El campo «${campo}» es obligatorio y debe ser booleano.`)
  return valor
}

export function numeroOpcional(
  objeto: Record<string, unknown>,
  campo: string,
  porDefecto: number,
  min: number,
  max: number,
  mensajeRango: string,
): number {
  const valor = objeto[campo]
  if (valor === undefined || valor === null) return porDefecto
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw errorValidacion(`El campo «${campo}» debe ser numérico.`)
  }
  if (valor < min || valor > max) throw errorValidacion(mensajeRango)
  return valor
}

export function objetoPlanoRequerido(
  objeto: Record<string, unknown>,
  campo: string,
  maxCaracteres: number,
): Record<string, unknown> {
  const valor = objeto[campo]
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    throw errorValidacion(`El campo «${campo}» es obligatorio y debe ser un objeto JSON.`)
  }
  const texto = JSON.stringify(valor)
  if (texto.length > maxCaracteres) {
    throw errorValidacion(`El campo «${campo}» no puede superar ${maxCaracteres} caracteres serializado.`)
  }
  return valor as Record<string, unknown>
}

export function limiteDeQuery(req: NextRequest, porDefecto: number, max: number): number {
  const crudo = req.nextUrl.searchParams.get('limite')
  if (!crudo) return porDefecto
  const numero = Number(crudo)
  if (!Number.isInteger(numero) || numero < 1) return porDefecto
  return Math.min(numero, max)
}
