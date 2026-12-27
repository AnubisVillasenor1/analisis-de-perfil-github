export function crearNodo(args: any): Record<string, any>
export function permiteConexion(nodo: any, ahora?: number): { semiabierto: boolean; permitido: boolean }
export function registrarFallo(nodo: any, motivo: string, ahora?: number): Record<string, any>
export function registrarExito(nodo: any): Record<string, any>
export function transmitir(nodo: any, contrato: any, payload: any, opciones?: any): Promise<Record<string, any>>
export function sincronizarNodos(nodos: any[], contrato: any, payload: any, opciones?: any): Promise<Record<string, any>>
