'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { MADUREZ, ecosistema } from '@/lib/datos'
import type { Madurez, Proyecto } from '@/lib/tipos'
import { EtiquetaMadurez } from './evidencia'

const RADIO: Record<Madurez, number> = { core: 15, active: 30, alpha: 45 }
const DIAMETRO: Record<Madurez, number> = { core: 22, active: 15, alpha: 9 }

interface Nodo {
  proyecto: Proyecto
  indice: number
  x: number
  y: number
}

function construirNodos(proyectos: Proyecto[]): Nodo[] {
  const nodos: Nodo[] = []
  const grupos: Record<Madurez, Proyecto[]> = { core: [], active: [], alpha: [] }
  proyectos.forEach((p) => grupos[p.madurez].push(p))

  ;(['core', 'active', 'alpha'] as Madurez[]).forEach((madurez, giro) => {
    const lista = grupos[madurez]
    const offset = -Math.PI / 2 + giro * 0.55
    lista.forEach((proyecto, i) => {
      const angulo = offset + (i / lista.length) * Math.PI * 2
      nodos.push({
        proyecto,
        indice: nodos.length,
        x: 50 + Math.cos(angulo) * RADIO[madurez],
        y: 50 + Math.sin(angulo) * RADIO[madurez],
      })
    })
  })

  return nodos
}

export function Constelacion() {
  const nodos = useMemo(() => construirNodos(ecosistema.proyectos), [])
  const [activo, setActivo] = useState<number | null>(null)
  const proyectoActivo = activo === null ? null : nodos[activo].proyecto

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
      {/* Mapa: solo a partir de md para que los nodos sean alcanzables */}
      <div className="relative hidden aspect-square w-full md:block" onMouseLeave={() => setActivo(null)}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {(['alpha', 'active', 'core'] as Madurez[]).map((m) => (
            <circle
              key={m}
              cx="50"
              cy="50"
              r={RADIO[m]}
              fill="none"
              stroke="rgba(233,231,226,0.09)"
              strokeDasharray={m === 'alpha' ? '0.6 1.4' : undefined}
            />
          ))}
          {nodos.map((n) => (
            <line
              key={n.proyecto.slug}
              x1="50"
              y1="50"
              x2={n.x}
              y2={n.y}
              stroke={activo === n.indice ? 'rgba(56,183,166,0.55)' : 'rgba(233,231,226,0.07)'}
              strokeWidth={activo === n.indice ? 0.35 : 0.15}
            />
          ))}
          <circle cx="50" cy="50" r="1.6" fill="#38b7a6" />
        </svg>

        {nodos.map((n) => {
          const m = n.proyecto.madurez
          const esActivo = activo === n.indice
          const base =
            m === 'core'
              ? 'bg-foreground'
              : m === 'active'
                ? 'bg-teal'
                : 'bg-oro/70 hover:bg-oro'
          return (
            <Link
              key={n.proyecto.slug}
              href={`/ecosistema/${n.proyecto.slug}`}
              onMouseEnter={() => setActivo(n.indice)}
              onFocus={() => setActivo(n.indice)}
              onBlur={() => setActivo((v) => (v === n.indice ? null : v))}
              aria-label={`${n.proyecto.titulo} — ${MADUREZ[m].etiqueta}`}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
            >
              <span
                className={`block rounded-full transition-transform duration-200 ${base} ${
                  esActivo ? 'scale-150 ring-2 ring-teal/40 ring-offset-2 ring-offset-background' : 'scale-100'
                }`}
                style={{ width: DIAMETRO[m], height: DIAMETRO[m] }}
              />
              {(m !== 'alpha' || esActivo) && (
                <span
                  className={`pointer-events-none absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap pt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
                    esActivo ? 'text-teal' : 'text-muted-foreground'
                  }`}
                >
                  {n.proyecto.titulo}
                </span>
              )}
            </Link>
          )
        })}
      </div>

      {/* Panel de lectura */}
      <div className="hidden flex-col justify-between gap-6 md:flex">
        <div
          aria-live="polite"
          className="min-h-[168px] border border-linea bg-panel p-6"
        >
          {proyectoActivo ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="rotulo">{proyectoActivo.categoria || 'Proyecto'}</span>
                <EtiquetaMadurez madurez={proyectoActivo.madurez} />
              </div>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight text-balance">
                {proyectoActivo.titulo}
              </h3>
              <p className="mt-1 text-sm text-teal">{proyectoActivo.subtitulo}</p>
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {proyectoActivo.descripcion}
              </p>
              <Link
                href={`/ecosistema/${proyectoActivo.slug}`}
                className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
              >
                Ver ficha <span aria-hidden="true">→</span>
              </Link>
            </>
          ) : (
            <>
              <span className="rotulo">Lectura</span>
              <p className="mt-4 text-lg font-medium tracking-tight text-balance">
                Cada nodo es un proyecto del hub. El anillo indica su madurez declarada.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Pasa el cursor o navega con el teclado por los nodos para leer su ficha. El centro es
                el núcleo; afuera, lo que todavía es propuesta.
              </p>
            </>
          )}
        </div>

        <div>
          <ul className="grid gap-2">
            {(['core', 'active', 'alpha'] as Madurez[]).map((m) => (
              <li key={m} className="flex items-center justify-between border-b border-linea pb-2">
                <span className="flex items-center gap-3 text-sm">
                  <span
                    aria-hidden="true"
                    className={`inline-block rounded-full ${
                      m === 'core' ? 'bg-foreground' : m === 'active' ? 'bg-teal' : 'bg-oro/70'
                    }`}
                    style={{ width: DIAMETRO[m] * 0.6, height: DIAMETRO[m] * 0.6 }}
                  />
                  <span className="font-medium">{MADUREZ[m].etiqueta}</span>
                  <span className="text-muted-foreground">{MADUREZ[m].descripcion}</span>
                </span>
                <span className="font-mono text-sm text-plata">{ecosistema.meta.madurez[m]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
            Madurez declarada por el hub de origen; no es un nivel de evidencia ni una prueba de
            despliegue.
          </p>
        </div>
      </div>

      {/* Lista compacta para móvil */}
      <nav aria-label="Proyectos del ecosistema" className="md:hidden">
        {(['core', 'active', 'alpha'] as Madurez[]).map((m) => (
          <div key={m} className="mb-6">
            <p className="rotulo mb-2">
              {MADUREZ[m].etiqueta} · {ecosistema.meta.madurez[m]}
            </p>
            <ul className="border-t border-linea">
              {ecosistema.proyectos
                .filter((p) => p.madurez === m)
                .map((p) => (
                  <li key={p.slug} className="border-b border-linea">
                    <Link
                      href={`/ecosistema/${p.slug}`}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <span className="font-medium">{p.titulo}</span>
                      <span aria-hidden="true" className="text-teal">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}
