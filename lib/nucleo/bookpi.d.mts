export const CADENA_CAUSAL: readonly string[]
export function crearGrafo(): Record<string, any>
export function validarDecisionBPI(decision: any): { valido: boolean; faltantes: string[] }
export function registrarCausal(grafo: any, evento: any): Record<string, any>
export function verificarIntegridad(grafo: any): Record<string, any>
export function exigirRegistroVersion(version: string, decisiones?: any[]): Record<string, any>
export function verificarPostMortem(incidente: any, ahora?: number): Record<string, any>
