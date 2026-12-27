export const CONTRATO_EVIDENCIA: readonly string[]
export const NO_CONSTA: string
export const AVISO_EVIDENCIA: string
export const TITULARIDAD: Readonly<Record<string, any>>
export function declararEvidencia(args: any): Record<string, any>
export function evaluarAfirmacion(texto: string): { aceptable: boolean; alertas: string[]; aviso: string }
export function esNoConsta(valor: unknown): boolean
