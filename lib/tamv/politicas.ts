/**
 * Políticas CROWN del núcleo TAMV, portadas del paquete de entrega y ampliadas
 * para autorizar por rol y por propietario. Módulo puro: lo usan el servidor
 * (guardia de cada operación) y la interfaz (matriz de permisos).
 */

export const ROLES = ['citizen', 'manager', 'auditor', 'admin'] as const
export type Rol = (typeof ROLES)[number]

export const ETIQUETA_ROL: Record<Rol, string> = {
  citizen: 'Ciudadano',
  manager: 'Gestor',
  auditor: 'Auditor',
  admin: 'Administrador',
}

export const DESCRIPCION_ROL: Record<Rol, string> = {
  citizen: 'Cuenta propia. Sólo opera sobre sus propios registros y consentimientos.',
  manager: 'Opera expedientes, consentimientos y herramientas; puede evaluar y ejecutar skills.',
  auditor: 'Lectura amplia y verificación; no crea expedientes ni ejecuta herramientas.',
  admin: 'Todas las operaciones, incluida la gestión de roles de otras cuentas.',
}

export interface Politica {
  recurso: string
  accion: string
  roles: Rol[]
  /** Para el rol citizen: la operación sólo se permite sobre recursos propios. */
  propioObligatorio?: boolean
  nota?: string
}

export const POLITICAS: Politica[] = [
  {
    recurso: 'mdx4.routes',
    accion: 'read',
    roles: [...ROLES],
    nota: 'Catálogo de dominios de la API; la federación distribuida sigue sin implementarse.',
  },
  {
    recurso: 'governance',
    accion: 'read',
    roles: [...ROLES],
    nota: 'Consulta de la matriz de políticas.',
  },
  {
    recurso: 'governance',
    accion: 'evaluate',
    roles: [...ROLES],
    nota: 'Evalúa el rol real de la sesión; no acepta un rol simulado en la petición.',
  },
  {
    recurso: 'consent',
    accion: 'write',
    roles: ['citizen', 'manager', 'admin'],
    propioObligatorio: true,
    nota: 'Ciudadano sólo sobre sí mismo; gestor y administrador pueden registrar para otro sujeto.',
  },
  {
    recurso: 'consent',
    accion: 'read',
    roles: [...ROLES],
    propioObligatorio: true,
    nota: 'Ciudadano sólo lee sus consentimientos; auditor lee los de cualquier sujeto.',
  },
  {
    recurso: 'rdm.record',
    accion: 'create',
    roles: ['manager', 'admin'],
    nota: 'Alta de expediente RDM-TOS; queda ligada a la cuenta que la crea.',
  },
  {
    recurso: 'rdm.record',
    accion: 'read',
    roles: [...ROLES],
    propioObligatorio: true,
    nota: 'Ciudadano sólo lee expedientes propios; gestor, auditor y administrador leen todos.',
  },
  {
    recurso: 'isabella.skill',
    accion: 'read',
    roles: [...ROLES],
    nota: 'Catálogo de skills deterministas.',
  },
  {
    recurso: 'isabella.skill',
    accion: 'execute',
    roles: ['citizen', 'manager', 'admin'],
    nota: 'Skills sin modelo ni red: echo, extractive_summary y keywords.',
  },
  {
    recurso: 'tool',
    accion: 'read',
    roles: [...ROLES],
    nota: 'Catálogo de herramientas locales.',
  },
  {
    recurso: 'tool',
    accion: 'execute',
    roles: ['manager', 'admin'],
    nota: 'Herramientas locales sin red: sha256, word_count y json_validate.',
  },
  {
    recurso: 'bookpi',
    accion: 'read',
    roles: [...ROLES],
    nota: 'Lectura de la cadena de auditoría local.',
  },
  {
    recurso: 'bookpi',
    accion: 'verify',
    roles: [...ROLES],
    nota: 'Verificación de integridad de la cadena local.',
  },
  {
    recurso: 'latido',
    accion: 'read',
    roles: ['manager', 'auditor', 'admin'],
    nota: 'Contadores de la base del núcleo; no es observabilidad distribuida.',
  },
  {
    recurso: 'sonic.backend',
    accion: 'read',
    roles: [...ROLES],
    nota: 'Registro de motores musicales previstos y su disponibilidad real.',
  },
  {
    recurso: 'sonic.job',
    accion: 'read',
    roles: [...ROLES],
    propioObligatorio: true,
    nota: 'Ciudadano sólo ve sus propios intentos de generación.',
  },
  {
    recurso: 'sonic.job',
    accion: 'create',
    roles: ['citizen', 'manager', 'admin'],
    nota: 'Los intentos se registran y se responden como no implementados mientras no haya runtime de modelos.',
  },
  {
    recurso: 'user',
    accion: 'manage',
    roles: ['admin'],
    nota: 'Listar cuentas y asignar roles. Sólo administrador o token de administración.',
  },
]

export function politicaDe(recurso: string, accion: string): Politica | undefined {
  return POLITICAS.find((p) => p.recurso === recurso && p.accion === accion)
}

export type MotivoEvaluacion =
  | 'PERMITTED'
  | 'DENIED_UNKNOWN_POLICY'
  | 'DENIED_ROLE'
  | 'DENIED_OWNERSHIP'

export interface EvaluacionPolitica {
  permitido: boolean
  motivo: MotivoEvaluacion
  recurso: string
  accion: string
  rol: Rol
  esPropio: boolean
  rolesPermitidos: Rol[]
}

export function evaluarPolitica(
  rol: Rol,
  recurso: string,
  accion: string,
  esPropio = false,
): EvaluacionPolitica {
  const politica = politicaDe(recurso, accion)
  if (!politica) {
    return {
      permitido: false,
      motivo: 'DENIED_UNKNOWN_POLICY',
      recurso,
      accion,
      rol,
      esPropio,
      rolesPermitidos: [],
    }
  }

  const base = {
    recurso,
    accion,
    rol,
    esPropio,
    rolesPermitidos: politica.roles,
  }

  if (!politica.roles.includes(rol)) {
    return { ...base, permitido: false, motivo: 'DENIED_ROLE' }
  }

  if (politica.propioObligatorio && rol === 'citizen' && !esPropio) {
    return { ...base, permitido: false, motivo: 'DENIED_OWNERSHIP' }
  }

  return { ...base, permitido: true, motivo: 'PERMITTED' }
}

export interface PermisoDeRol {
  recurso: string
  accion: string
  propioObligatorio: boolean
}

export function permisosDeRol(rol: Rol): PermisoDeRol[] {
  return POLITICAS.filter((p) => p.roles.includes(rol)).map((p) => ({
    recurso: p.recurso,
    accion: p.accion,
    propioObligatorio: Boolean(p.propioObligatorio),
  }))
}
