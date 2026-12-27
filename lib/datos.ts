import ecosistemaJson from '@/data/ecosistema.json'
import entregasJson from '@/data/entregas.json'
import federacionesJson from '@/data/federaciones.json'
import funcionesJson from '@/data/funciones.json'
import perfilJson from '@/data/perfil.json'
import inventarioJson from '@/data/inventario.json'
import anubisJson from '@/data/anubis.json'
import localJson from '@/data/local.json'
import type { Ecosistema, Entregas, Federaciones, Funciones, Inventario, LocalCorpus, Madurez, Perfil, PerfilAnubis } from './tipos'

export const ecosistema = ecosistemaJson as Ecosistema
export const entregas = entregasJson as Entregas
export const federaciones = federacionesJson as Federaciones
export const funciones = funcionesJson as Funciones
export const perfil = perfilJson as Perfil
export const inventario = inventarioJson as unknown as Inventario
export const anubis = anubisJson as unknown as PerfilAnubis
export const localCorpus = localJson as unknown as LocalCorpus

export const MADUREZ: Record<Madurez, { etiqueta: string; descripcion: string }> = {
  core: { etiqueta: 'Núcleo', descripcion: 'Piezas estructurales del ecosistema' },
  active: { etiqueta: 'Activo', descripcion: 'En desarrollo y uso vigente' },
  alpha: { etiqueta: 'Alfa', descripcion: 'Propuesta o diseño temprano' },
}

export const ORDEN_MADUREZ: Madurez[] = ['core', 'active', 'alpha']

/**
 * Escala de evidencia del propio proyecto:
 * «Código presente ≠ integrado ≠ probado end-to-end ≠ desplegado en producción».
 * El nivel 3 no se atribuye a ninguna pieza: el repositorio no declara operación
 * productiva verificada.
 */
export const ESCALA_EVIDENCIA = [
  {
    nivel: 0,
    codigo: 'E0',
    nombre: 'Especificado',
    detalle: 'Documentado o contratado; sin implementación verificable.',
  },
  {
    nivel: 1,
    codigo: 'E1',
    nombre: 'En código',
    detalle: 'Presente en el repositorio; sin recorrido de extremo a extremo.',
  },
  {
    nivel: 2,
    codigo: 'E2',
    nombre: 'Probado local',
    detalle: 'Comprobado en servidor local o con pruebas automatizadas.',
  },
  {
    nivel: 3,
    codigo: 'E3',
    nombre: 'Producción',
    detalle: 'Verificado en el entorno real. Ninguna pieza lo declara.',
  },
] as const

export type NivelEvidencia = 0 | 1 | 2 | 3

export const ESTADO_FUNCION_CORTO: Record<string, string> = {
  'Comprobada en un servidor local': 'Comprobada local',
  'Implementada con pruebas automatizadas, sin recorrido de extremo a extremo': 'Con pruebas',
  'Implementada, requiere configurar un servicio externo': 'Requiere servicio',
  Parcial: 'Parcial',
  'No implementada': 'No implementada',
}

export function nivelDeFuncion(estado: string): NivelEvidencia {
  if (estado.startsWith('Comprobada')) return 2
  if (estado === 'No implementada') return 0
  return 1
}

export function nivelDeSubsistema(estado: string): NivelEvidencia {
  if (estado === 'implemented') return 2
  if (estado === 'partial') return 1
  return 0
}

/** Áreas del inventario de funciones, en el orden en que aparecen. */
export const AREAS_FUNCIONES = Array.from(new Set(funciones.funciones.map((f) => f.area)))

export function proyectoPorSlug(slug: string) {
  return ecosistema.proyectos.find((p) => p.slug === slug)
}

export function entregaPorId(id: string) {
  return entregas.paquetes.find((p) => p.id === id)
}

export function entregaDeProyecto(slug: string) {
  return entregas.aplicaA.proyectos.find((p) => p.slug === slug)
}

export const fundador = ecosistema.fundador

export const totales = {
  proyectos: ecosistema.proyectos.length,
  funciones: funciones.funciones.length,
  funcionesConstruidas: funciones.funciones.filter(
    (f) => !f.estado.startsWith('No implementada') && f.estado !== 'Parcial',
  ).length,
  funcionesLocales: funciones.funciones.filter((f) => f.estado.startsWith('Comprobada')).length,
  subsistemas: federaciones.subsistemas.length,
  subsistemasParciales: federaciones.subsistemas.filter((s) => s.estado === 'partial').length,
  subsistemasEspecificados: federaciones.subsistemas.filter((s) => s.estado === 'specified').length,
  entregas: entregas.paquetes.length,
  entregasEnProduccion: entregas.paquetes.filter((p) => p.nivel >= 3).length,
}
