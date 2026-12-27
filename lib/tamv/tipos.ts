export type EvidenciaNivel = 0 | 1 | 2 | 3

export type EstadoPieza = 'operativo' | 'parcial' | 'pendiente'

export type BackendSonic = 'transformers' | 'diffusers' | 'audiocraft' | 'stabletools' | 'magenta'

export interface CatalogoBackend {
  id: BackendSonic
  modeloPorDefecto: string | null
  duracionMaximaS: number
  estado: 'pendiente_runtime_externo' | 'no_implementado'
  requisitos: string[]
  nota: string
}

export interface PiezaNucleo {
  id: string
  nombre: string
  queHace: string
  limite: string
  proyecto: string
  rutaApi: string
  estado: EstadoPieza
  evidencia: EvidenciaNivel
  evidenciaNota: string
}

export interface EndpointNucleo {
  metodo: 'GET' | 'POST'
  ruta: string
  auth: boolean
  descripcion: string
}

export interface ConteosNucleo {
  records: number
  ledger: number
  consent: number
  sonic_jobs: number
  sonic_assets: number
}

export interface VerificacionLedger {
  valid: boolean
  entries?: number
  head?: string
  failed_seq?: number
}

export interface EstadoNucleo {
  nombre: string
  contrato: string
  generado: string
  runtime: {
    node: string
    entorno: string
  }
  persistencia: {
    variable: 'TAMV_DB'
    configurada: boolean
    motor: string
    estado: 'sin_configurar' | 'operativa' | 'error' | 'no_soportada'
    conteos: ConteosNucleo | null
    detalle: string | null
    nota: string
  }
  auth: {
    variable: 'TAMV_ADMIN_TOKEN'
    configurada: boolean
    esquema: string
    multiusuario: boolean
    nota: string
  }
  ledger: VerificacionLedger | null
  sonic: {
    backends: CatalogoBackend[]
    generacion: 'pendiente'
    ingesta: 'operativa'
    nota: string
  }
  piezas: PiezaNucleo[]
  pendientes: string[]
}
