/**
 * Lectura de unificación: cómo los 27 proyectos del hub se ordenan en capas.
 * La agrupación es de este hub (lectura editorial); los slugs son los del
 * catálogo de origen para no duplicar identidad.
 */
export interface Capa {
  codigo: string
  nombre: string
  tesis: string
  slugs: string[]
}

export const CAPAS: Capa[] = [
  {
    codigo: 'L0',
    nombre: 'Kernel',
    tesis:
      'La capa estructural sobre la que pueden existir aplicaciones, universidades, metaversos y nodos territoriales completos.',
    slugs: ['md-x4-md-x5', 'tamv-os', 'atlas-transcendence', 'litle'],
  },
  {
    codigo: 'L1',
    nombre: 'Gobernanza e IA',
    tesis:
      'La gobernanza es el centro y la inteligencia artificial es un servicio: ninguna operación con efectos se decide sólo porque un modelo la proponga.',
    slugs: [
      'isabella-villasenor-ai',
      'isabellacore-kec',
      'anubis-sentinel',
      'dekateotl-system',
      'omnisentinel-ai',
      'synergy-guard-ai',
    ],
  },
  {
    codigo: 'L2',
    nombre: 'Evidencia y economía',
    tesis:
      'Autoría e integridad como objetivo arquitectónico: marcas de tiempo encadenadas, consentimiento con hash y derechos ejecutables, no prometidos.',
    slugs: ['bookpi', 'msr-ledger', 'xclusive', 'nubiwallet', 'oracle-sentinel-economy', 'ember-stream', 'aurabid'],
  },
  {
    codigo: 'L3',
    nombre: 'Territorio y experiencia',
    tesis:
      'El laboratorio territorial donde todo se prueba primero: amplificar la realidad de Real del Monte en lugar de sustituirla.',
    slugs: ['rdm-digital-hub', 'dreamspaces', 'echo-chamber-ai', 'phoenix-protocol', 'synapse-ai', 'kaos-audio-3d', 'chrysalis-ai'],
  },
  {
    codigo: 'L4',
    nombre: 'Academia y creadores',
    tesis:
      'Ciencia abierta y formación sin fraude académico; herramientas de creación con atribución de origen y gobernanza de habilidades.',
    slugs: ['utamv-campus-online', 'tamv-creator-intelligence', 'play-and-go'],
  },
]

export const CONTRATO_EVIDENCIA = ['Especificado', 'Implementado', 'Probado', 'En producción']

export const RUBRICA = [
  { dimension: 'Código e integración', peso: 30, puntaje: 26 },
  { dimension: 'CI y pruebas del SHA candidato', peso: 15, puntaje: 9 },
  { dimension: 'Seguridad y gobernanza activas', peso: 15, puntaje: 8 },
  { dimension: 'Base de datos, migraciones y recuperación', peso: 15, puntaje: 4 },
  { dimension: 'Despliegue, smoke test y rollback', peso: 15, puntaje: 5 },
  { dimension: 'Observabilidad, cumplimiento y operación', peso: 10, puntaje: 2 },
]
