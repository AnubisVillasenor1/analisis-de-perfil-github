'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { MADUREZ, ORDEN_MADUREZ } from '@/lib/datos'
import type { Madurez, Proyecto } from '@/lib/tipos'
import { EtiquetaMadurez } from './evidencia'

type Filtro = 'todas' | Madurez

export function EcosistemaExplorador({ proyectos }: { proyectos: Proyecto[] }) {
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [busqueda, setBusqueda] = useState('')

  const conteo = useMemo(
    () => ({
      todas: proyectos.length,
      core: proyectos.filter((p) => p.madurez === 'core').length,
      active: proyectos.filter((p) => p.madurez === 'active').length,
      alpha: proyectos.filter((p) => p.madurez === 'alpha').length,
    }),
    [proyectos],
  )

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return proyectos.filter((p) => {
      const coincideMadurez = filtro === 'todas' || p.madurez === filtro
      const coincideTexto =
        q.length === 0 ||
        `${p.titulo} ${p.subtitulo} ${p.descripcion} ${p.categoria}`.toLowerCase().includes(q)
      return coincideMadurez && coincideTexto
    })
  }, [proyectos, filtro, busqueda])

  const opciones: { valor: Filtro; etiqueta: string }[] = [
    { valor: 'todas', etiqueta: 'Todos' },
    ...ORDEN_MADUREZ.map((m) => ({ valor: m as Filtro, etiqueta: MADUREZ[m].etiqueta })),
  ]

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-linea pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label="Filtrar por madurez declarada" className="flex flex-wrap gap-2">
          {opciones.map((o) => {
            const activo = filtro === o.valor
            return (
              <button
                key={o.valor}
                type="button"
                onClick={() => setFiltro(o.valor)}
                aria-pressed={activo}
                className={`flex items-center gap-2 border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  activo
                    ? 'border-teal bg-teal/10 text-teal'
                    : 'border-linea text-muted-foreground hover:border-linea-fuerte hover:text-foreground'
                }`}
              >
                {o.etiqueta}
                <span className={activo ? 'text-teal/80' : 'text-plata/70'}>{conteo[o.valor]}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-end gap-3">
          <div className="w-full lg:w-72">
            <label htmlFor="buscar-proyecto" className="rotulo mb-2 block">
              Buscar proyecto
            </label>
            <input
              id="buscar-proyecto"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Isabella, territorio, kernel…"
              className="h-10 w-full border border-linea bg-panel px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-teal focus:outline-none"
            />
          </div>
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {visibles.length} de {proyectos.length} proyectos
      </p>

      {visibles.length === 0 ? (
        <div className="mt-6 border border-linea bg-panel p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Ningún proyecto coincide con «{busqueda}». Prueba con otra palabra o quita el filtro.
          </p>
        </div>
      ) : (
        <ul className="mt-6 rejilla sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((p) => (
            <li key={p.slug} className="group relative flex flex-col bg-background p-6 transition-colors hover:bg-panel">
              <div className="flex items-start justify-between gap-3">
                <span className="rotulo">{p.categoria || 'proyecto'}</span>
                <EtiquetaMadurez madurez={p.madurez} />
              </div>
              <h3 className="mt-4 text-xl font-semibold leading-tight tracking-tight">
                <Link
                  href={`/ecosistema/${p.slug}`}
                  className="after:absolute after:inset-0 after:content-[''] group-hover:text-teal"
                >
                  {p.titulo}
                </Link>
              </h3>
              <p className="mt-1 text-[13px] text-teal/90">{p.subtitulo}</p>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {p.descripcion}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground group-hover:text-teal">
                Ver ficha <span aria-hidden="true">→</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
