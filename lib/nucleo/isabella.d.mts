export function aislarPrompt(args: any): Record<string, any>
export function verificarConsentimientoML(consentimiento: any): { valido: boolean; motivo: string; alcance?: string }
export function verificarAutorizacionHumana(autorizacion: any): { valido: boolean; motivo: string }
export function invocar(args: any): Promise<Record<string, any>>
export function verificarHeartbeat(registro: any, clave?: string): { valido: boolean; motivo: string; huella?: string }
