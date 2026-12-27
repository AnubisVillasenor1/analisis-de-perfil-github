export const ROLES: readonly string[]
export function evaluarAcceso(args: any): { permitido: boolean; motivo: string }
export function crearExpediente(args: any): Record<string, any>
export function actualizarExpediente(expediente: any, args: any): Record<string, any>
export function emitirAlerta(expediente: any, args: any): Record<string, any>
export function registrarDinamicaEconomica(expediente: any, args: any): Record<string, any>
