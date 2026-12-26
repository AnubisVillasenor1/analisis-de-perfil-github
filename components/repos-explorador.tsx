'use client'

import { useMemo, useState } from 'react'
import type { Repo } from '@/lib/tipos'

export function ReposExplorador({ repos }: { repos: Repo[] }) {
  const [busqueda, setBusqueda] = useState('')
  const [tema, setTema] = useState('Todos')

  const temas = useMemo(() => {
    const conteo = new Map<string, number>()
    repos.forEach((r) => conteo.set(r.tema, (conteo.get(r.tema) ?? 0) + 1))
    return ['Todos', ...Array.from(conteo.keys()).sort((a, b) => (conteo.get(b) ?? 0) - (conteo.get(a) ?? 0))]
  }, [repos])

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return repos.filter((r) => {
      const coincideTema = tema === 'Todos' || r.tema === tema
      const coincideTexto =
        q.length === 0 || `${r.nombre} ${r.descripcion} ${r.lenguaje}`.toLowerCase().includes(q)
      return coincideTema && coincideTexto
    })
  }, [repos, tema, busqueda])

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <label htmlFor="buscar-repo" className="rotulo mb-2 block">
            Buscar repositorio
          </label>
          <input
            id="buscar-repo"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="isabella, rdm, utamv…"
            className="h-10 w-full border border-linea bg-panel px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-teal focus:outline-none"
          />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {visibles.length} de {repos.length}
        </p>
      </div>

      <div role="group" aria-label="Filtrar por tema" className="mt-4 flex flex-wrap gap-2">
        {temas.map((t) => {
          const activo = tema === t
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTema(t)}
              aria-pressed={activo}
              className={`border px-2.5 py-1.5 font-mono text-[11px] tracking-[0.06em] transition-colors ${
                activo
                  ? 'border-teal bg-teal/10 text-teal'
                  : 'border-linea text-muted-foreground hover:border-linea-fuerte hover:text-foreground'
              }`}
            >
              {t}
            </button>
          )
        })}
      </div>

      <div className="mt-5 max-h-[30rem] overflow-auto border border-linea">
        <table className="w-full min-w-[44rem] border-collapse text-left">
          <caption className="sr-only">
            Repositorios públicos del perfil OsoPanda1, ordenados por fecha de último envío
          </caption>
          <thead className="sticky top-0 z-10 bg-panel">
            <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-normal">
                Repositorio
              </th>
              <th scope="col" className="px-4 py-3 font-normal">
                Tema
              </th>
              <th scope="col" className="px-4 py-3 font-normal">
                Lenguaje
              </th>
              <th scope="col" className="px-4 py-3 text-right font-normal">
                MB
              </th>
              <th scope="col" className="px-4 py-3 font-normal">
                Último envío
              </th>
              <th scope="col" className="px-4 py-3 font-normal">
                Tipo
              </th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((r) => (
              <tr key={r.nombre} className="border-t border-linea align-top hover:bg-panel">
                <td className="px-4 py-3">
                  <a
                    href={`https://github.com/OsoPanda1/${r.nombre}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[12px] text-foreground hover:text-teal"
                  >
                    {r.nombre}
                  </a>
                  {r.descripcion && (
                    <p className="mt-1 max-w-md text-[12px] leading-relaxed text-muted-foreground">
                      {r.descripcion}
                    </p>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-plata">{r.tema}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-muted-foreground">
                  {r.lenguaje}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[11px] text-muted-foreground">
                  {r.mb}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-muted-foreground">
                  {r.push}
                </td>
                <td
                  className={`whitespace-nowrap px-4 py-3 font-mono text-[10px] uppercase tracking-[0.1em] ${
                    r.fork ? 'text-muted-foreground' : 'text-teal'
                  }`}
                >
                  {r.fork ? 'Fork' : 'Propio'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
