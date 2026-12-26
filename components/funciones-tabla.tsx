'use client'

import { useMemo, useState } from 'react'
import { AREAS_FUNCIONES, ESTADO_FUNCION_CORTO, nivelDeFuncion } from '@/lib/datos'
import type { Funcion } from '@/lib/tipos'
import { EvidenciaTicks } from './evidencia'

const ORDEN_ESTADOS = [
  'Comprobada en un servidor local',
  'Implementada con pruebas automatizadas, sin recorrido de extremo a extremo',
  'Implementada, requiere configurar un servicio externo',
  'Parcial',
  'No implementada',
]

const TONO_ESTADO: Record<string, string> = {
  'Comprobada en un servidor local': 'text-teal border-teal/40',
  'Implementada con pruebas automatizadas, sin recorrido de extremo a extremo': 'text-plata border-linea-fuerte',
  'Implementada, requiere configurar un servicio externo': 'text-plata/85 border-linea-fuerte',
  Parcial: 'text-oro border-oro/40',
  'No implementada': 'text-alerta border-alerta/40',
}

export function FuncionesTabla({ funciones }: { funciones: Funcion[] }) {
  const [estado, setEstado] = useState('Todos')
  const [area, setArea] = useState('Todas')

  const conteo = useMemo(() => {
    const c: Record<string, number> = {}
    funciones.forEach((f) => {
      c[f.estado] = (c[f.estado] ?? 0) + 1
    })
    return c
  }, [funciones])

  const visibles = useMemo(
    () =>
      funciones.filter(
        (f) => (estado === 'Todos' || f.estado === estado) && (area === 'Todas' || f.area === area),
      ),
    [funciones, estado, area],
  )

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label="Filtrar por estado de la función" className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEstado('Todos')}
            aria-pressed={estado === 'Todos'}
            className={`border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] ${
              estado === 'Todos'
                ? 'border-teal bg-teal/10 text-teal'
                : 'border-linea text-muted-foreground hover:border-linea-fuerte hover:text-foreground'
            }`}
          >
            Todos {funciones.length}
          </button>
          {ORDEN_ESTADOS.map((e) => {
            const activo = estado === e
            return (
              <button
                key={e}
                type="button"
                onClick={() => setEstado(e)}
                aria-pressed={activo}
                className={`flex items-center gap-2 border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] ${
                  activo
                    ? 'border-teal bg-teal/10 text-teal'
                    : 'border-linea text-muted-foreground hover:border-linea-fuerte hover:text-foreground'
                }`}
              >
                {ESTADO_FUNCION_CORTO[e]}
                <span className="text-plata/70">{conteo[e] ?? 0}</span>
              </button>
            )
          })}
        </div>

        <div>
          <label htmlFor="filtro-area" className="rotulo mb-2 block">
            Área
          </label>
          <select
            id="filtro-area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-10 min-w-44 border border-linea bg-panel px-3 text-sm text-foreground focus:border-teal focus:outline-none"
          >
            <option value="Todas">Todas las áreas</option>
            {AREAS_FUNCIONES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {visibles.length} de {funciones.length} funciones
      </p>

      <div className="mt-4 overflow-x-auto border border-linea">
        <table className="w-full min-w-[48rem] border-collapse text-left">
          <caption className="sr-only">
            Registro versionado de funciones del hub con su estado declarado y su evidencia
          </caption>
          <thead className="bg-panel">
            <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-normal">
                Área
              </th>
              <th scope="col" className="px-4 py-3 font-normal">
                Función
              </th>
              <th scope="col" className="px-4 py-3 font-normal">
                Estado declarado
              </th>
              <th scope="col" className="px-4 py-3 font-normal">
                Evidencia
              </th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((f) => {
              const nivel = nivelDeFuncion(f.estado)
              return (
                <tr key={`${f.area}-${f.funcion}`} className="border-t border-linea align-top">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                    {f.area}
                  </td>
                  <td className="px-4 py-3 text-[13px] leading-relaxed text-foreground">{f.funcion}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-2 whitespace-nowrap border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
                        TONO_ESTADO[f.estado] ?? 'text-plata border-linea-fuerte'
                      }`}
                    >
                      <EvidenciaTicks nivel={nivel} />
                      {ESTADO_FUNCION_CORTO[f.estado] ?? f.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                    {f.evidencia.replace(/`/g, '')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
