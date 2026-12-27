import { NextResponse } from 'next/server'
import { anubis, ecosistema, federaciones, funciones, inventario, localCorpus, perfil, totales } from '@/lib/datos'
import { CAPAS } from '@/lib/unificacion'

export const dynamic = 'force-static'

export async function GET() {
  return NextResponse.json({
    hub: 'TAMV ONLINE NETWORK — hub unificado',
    corte: '2026-12-26',
    origen: ['https://github.com/OsoPanda1', 'https://github.com/AnubisVillasenor1'],
    titularidad: {
      titular: inventario.propiedad.titular,
      nombreArtistico: inventario.propiedad.nombreArtistico,
      declaracion: 'Propiedad exclusiva. Sin socios, sin copropietarios, sin cesionarios.',
      orcid: inventario.propiedad.orcid,
      isni: inventario.propiedad.isni,
    },
    contrato: 'especificado ≠ implementado ≠ probado ≠ en producción',
    totales: {
      ...totales,
      proyectos: ecosistema.proyectos.length,
      reposAnubis: anubis.repos.length,
      corpusLocal: localCorpus.meta.total,
      corpusLocalBytes: localCorpus.meta.totalBytes,
    },
    capas: CAPAS.map((c) => ({ codigo: c.codigo, nombre: c.nombre, proyectos: c.slugs })),
    proyectos: ecosistema.proyectos.map((p) => ({
      slug: p.slug,
      titulo: p.titulo,
      subtitulo: p.subtitulo,
      madurez: p.madurez,
      categoria: p.categoria,
      verificacion: p.verificacion,
      urlFuente: p.urlFuente,
    })),
    federaciones: federaciones.lecturas,
    subsistemas: federaciones.subsistemas,
    funciones: {
      corte: funciones.meta.corte,
      total: funciones.meta.total,
      porEstado: funciones.meta.conteo,
    },
    inventario: {
      corte: inventario.meta.corte,
      reposConfirmados: inventario.repositorios.length,
      modulos: inventario.modulos.length,
      dependencias: inventario.dependencias.length,
      especificaciones: inventario.especificaciones.length,
      fasesPlan: inventario.planUnificacion.fases.length,
    },
    perfilOsoPanda1: {
      login: perfil.usuario.login,
      propios: perfil.metricas.propios,
      forks: perfil.metricas.forks,
      porTema: perfil.metricas.porTema,
      porAnio: perfil.metricas.porAnio,
    },
    perfilAnubisVillasenor1: {
      login: anubis.perfil.login,
      name: anubis.perfil.name,
      public_repos: anubis.perfil.public_repos,
      url: anubis.perfil.url,
    },
  })
}
