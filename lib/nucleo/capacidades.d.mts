export const COMPONENTES: readonly Record<string, any>[]
export function estaInstalado(comando: string): boolean
export function ejecutarAllowlist(argv: string[], timeoutMs?: number): Record<string, any>
export function diagnosticarEntorno(): Record<string, any>
export function ejecutarCapacidad(id: string, indice?: number): Record<string, any>
export function redactarReporte(diagnostico?: any): Record<string, any>
export function evaluarSkillCandidato(skill?: any): Record<string, any>
export function planificarAKS(args?: any): Record<string, any>
export function preguntasGrillado(afirmacion: string): Record<string, any>
export function planAutoResearch(args?: any): Record<string, any>
export function planNavegacion(args?: any): Record<string, any>
export function adaptadorHF(operacion?: string): Record<string, any>
export function adaptadorGH(operacion?: string): Record<string, any>
export function adaptadorOpenCode(operacion?: string): Record<string, any>
export function registrarCapacidad(args: any): Record<string, any>
