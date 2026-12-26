import { NextResponse } from 'next/server'
import { ecosistema, entregas, federaciones, funciones, perfil, totales } from '@/lib/datos'
import { CAPAS } from '@/lib/unificacion'

export const dynamic = 'force-static'

export async function GET() {
  return NextResponse.json({
    hub: 'TAMV ONLINE NETWORK — hub unificado',
    corte: '2026-12-26',
    origen: 'https://github.com/OsoPanda1',
    contrato: 'especificado ≠ implementado ≠ probado ≠ en producción',
    totales: { ...totales, proyectos: ecosistema.proyectos.length },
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
    entregas: {
      entrega: entregas.meta.entrega,
      fecha: entregas.meta.fecha,
      dictamen: entregas.meta.dictamen,
      avisoSeguridad: entregas.meta.avisoSeguridad,
      paquetes: entregas.paquetes.map((p) => ({
        id: p.id,
        titulo: p.titulo,
        version: p.version,
        lenguaje: p.lenguaje,
        url: p.url,
        sha256: p.sha256,
        bytes: p.bytes,
        archivos: p.archivos,
        nivel: p.nivel,
        nivelNota: p.nivelNota,
        declaradoNoComprobado: p.declaradoNoComprobado,
        noVerificado: p.noVerificado,
        aplicaA: p.aplicaA,
      })),
      pendientes: entregas.pendientes,
    },
    perfil: {
      login: perfil.usuario.login,
      propios: perfil.metricas.propios,
      forks: perfil.metricas.forks,
      porTema: perfil.metricas.porTema,
      porAnio: perfil.metricas.porAnio,
    },
  })
}
