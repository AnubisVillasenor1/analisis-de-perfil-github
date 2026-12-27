export function claveDeFirma(): string
export function ahoraIso(): string
export function idTAMV(prefijo?: string): string
export function canonizar(valor: unknown): string
export function huella(valor: unknown): string
export function firmar(payload: unknown, clave?: string): Record<string, any>
export function verificarFirma(payload: unknown, sobre: any, clave?: string): { valido: boolean; motivo: string; huella?: string }
export function limitarCuerpo(payload: unknown, limiteBytes?: number): { ok: boolean; bytes: number; limiteBytes: number; exceso: number }
export function compararVersiones(a: string, b: string): { valido: boolean; incompatible?: boolean; motivo?: string; relacion?: string }
