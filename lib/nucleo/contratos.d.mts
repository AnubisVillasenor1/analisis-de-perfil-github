export function crearContrato(args: any): Record<string, any>
export function validarContrato(contrato: any, clave?: string): { valido: boolean; motivo: string; huella?: string; version?: string }
export function compatibilidadContratos(actual: any, propuesta: any): Record<string, any>
export function aplicarPoliticaSoberania(contrato: any, payload: any, destino: any, opciones?: any): Record<string, any>
