export const DOMINIOS_MDX4 = ['governance', 'rdm', 'isabella', 'tools', 'bookpi', 'consent'] as const

export interface DominioMdx4 {
  dominio: (typeof DOMINIOS_MDX4)[number]
  proyecto: string
  prefijo: string
  queResuelve: string
}

export const MAPA_DOMINIOS: DominioMdx4[] = [
  {
    dominio: 'governance',
    proyecto: 'md-x4-md-x5',
    prefijo: '/api/tamv/v1/governance',
    queResuelve: 'Evaluación estática de políticas CROWN; informativa, sin enforcement.',
  },
  {
    dominio: 'rdm',
    proyecto: 'rdm-digital-hub',
    prefijo: '/api/tamv/v1/rdm',
    queResuelve: 'Expedientes RDM-TOS con payload JSON en SQLite.',
  },
  {
    dominio: 'isabella',
    proyecto: 'isabella-villasenor-ai',
    prefijo: '/api/tamv/v1/isabella',
    queResuelve: 'Skills deterministas sin modelo ni memoria.',
  },
  {
    dominio: 'tools',
    proyecto: 'tamv-os',
    prefijo: '/api/tamv/v1/tools',
    queResuelve: 'Herramientas locales sin red ni efectos.',
  },
  {
    dominio: 'bookpi',
    proyecto: 'bookpi',
    prefijo: '/api/tamv/v1/bookpi',
    queResuelve: 'Ledger local con cadena SHA-256 y verificación de integridad.',
  },
  {
    dominio: 'consent',
    proyecto: 'rdm-digital-hub',
    prefijo: '/api/tamv/v1/consents',
    queResuelve: 'Registro de consentimiento por sujeto y finalidad.',
  },
]

export function rutasMdx4() {
  return {
    domains: [...DOMINIOS_MDX4],
    federation_runtime: 'not_implemented' as const,
    nota: 'Catálogo de dominios del núcleo. No es un orquestador federado, un registro de servicios ni una implementación de la heptafederación.',
    dominios: MAPA_DOMINIOS,
  }
}
