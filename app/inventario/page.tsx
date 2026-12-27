import type { Metadata } from 'next'
import { inventario } from '@/lib/datos'

export const metadata: Metadata = {
  title: 'Inventario y especificación',
  description:
    'Inventario literal del ecosistema TAMV: repositorios confirmados, módulos, dependencias, especificación funcional y plan de unificación basado en hechos. Propiedad exclusiva de Edwin Oswaldo Castillo Trejo (Anubis Villaseñor).',
}

const p = inventario.propiedad

export default function InventarioPage() {
  const inv = inventario
  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Inventario literal · especificación funcional · plan de unificación</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Inventario y especificación
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-plata text-pretty">
            Lectura literal del ecosistema TAMV a partir de fuentes confirmadas. Solo se incluye lo
            que la fuente respalda; cuando falta un dato se marca explícitamente como{' '}
            <span className="text-oro">NO CONSTA EN LA FUENTE</span>.
          </p>
          <p className="mt-4 max-w-3xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            Corte: {inv.meta.corte}. Fuente: {inv.meta.fuente}.
          </p>
        </div>
      </section>

      {/* PROPIEDAD */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <div className="border border-teal/40 bg-background p-7">
            <p className="rotulo text-teal">Titularidad y propiedad</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">
              {p.titular} <span className="text-muted-foreground">(conocido como {p.nombreArtistico})</span>
            </h2>
            <p className="mt-4 max-w-4xl text-sm leading-relaxed text-plata">{p.declaracion}</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono text-[11px]">
              <div>
                <dt className="uppercase tracking-[0.14em] text-muted-foreground">ORCID</dt>
                <dd className="mt-1 text-plata">{p.orcid}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.14em] text-muted-foreground">ISNI</dt>
                <dd className="mt-1 text-plata">{p.isni}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.14em] text-muted-foreground">Contacto público</dt>
                <dd className="mt-1 text-plata break-all">{p.contactoPublico}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.14em] text-muted-foreground">Estatus</dt>
                <dd className="mt-1 text-teal">Propietario único · sin socios · sin copropietarios</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* REPOS CONFIRMADOS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">1. Inventario literal completo</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Repositorios confirmados</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Repos confirmados en el perfil OsoPanda1 / @TAMV-ONLINE-NET. {inv.repositorios.length} repositorios.
          </p>
          <ol className="mt-8 grid gap-4">
            {inv.repositorios.map((r, i) => (
              <li key={r.nombre} className="border border-linea bg-background p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-[11px] text-teal">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="font-mono text-[13px] font-medium text-foreground break-all">{r.nombre}</h3>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">Stack: <span className={r.stack.includes('NO CONSTA') ? 'text-oro' : 'text-plata'}>{r.stack}</span></p>
                    </div>
                  </div>
                  <span className="border border-linea px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-plata">{r.estadoEvidencia}</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-plata">{r.funcion}</p>
                <p className="mt-3 font-mono text-[11px] text-muted-foreground">Evidencia: {r.evidencia}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* MODULOS / ARCHIVOS / RAMAS / HERRAMIENTAS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="rotulo">Módulos y componentes de arquitectura</p>
              <ul className="mt-5 space-y-3">
                {inv.modulos.map((m) => (
                  <li key={m.nombre} className="border-b border-linea pb-3">
                    <p className="text-sm font-medium text-foreground">{m.nombre}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{m.funcion}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-10">
              <div>
                <p className="rotulo">Archivos y estructura documentados</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {inv.archivosDocumentados.map((a) => (
                    <li key={a} className="border border-linea bg-background px-2.5 py-1.5 font-mono text-[11px] text-plata">{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="rotulo">Ramas de trabajo identificadas</p>
                <div className="mt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Convencionales</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {inv.ramas.convencionales.map((r) => (
                      <span key={r} className="border border-linea bg-background px-2 py-1 font-mono text-[11px] text-plata">{r}</span>
                    ))}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Específicas (PRs)</p>
                  <ul className="mt-2 space-y-1">
                    {inv.ramas.especificas.map((r) => (
                      <li key={r} className="font-mono text-[11px] text-muted-foreground break-all">· {r}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <p className="rotulo">Herramientas y servicios confirmados</p>
                <div className="mt-4 space-y-4">
                  {inv.herramientas.map((g) => (
                    <div key={g.tipo}>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{g.tipo}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {g.items.map((it) => (
                          <span key={it} className="border border-linea bg-background px-2 py-1 font-mono text-[11px] text-plata">{it}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEPENDENCIAS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">2. Relaciones y dependencias explícitas</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Dependencias confirmadas</h2>
          <div className="mt-8 overflow-x-auto border border-linea">
            <table className="w-full min-w-[56rem] border-collapse text-left">
              <caption className="sr-only">Relaciones y dependencias explícitas entre módulos TAMV</caption>
              <thead className="bg-panel">
                <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-normal">Origen</th>
                  <th scope="col" className="px-4 py-3 font-normal">Destino</th>
                  <th scope="col" className="px-4 py-3 font-normal">Detalle</th>
                  <th scope="col" className="px-4 py-3 font-normal">Evidencia</th>
                </tr>
              </thead>
              <tbody>
                {inv.dependencias.map((d, idx) => (
                  <tr key={idx} className="border-t border-linea align-top">
                    <td className="px-4 py-3 font-mono text-[11px] text-teal">{d.origen}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-plata">{d.destino}</td>
                    <td className="px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">{d.detalle}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-plata whitespace-nowrap">{d.evidencia}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 font-mono text-[11px] text-muted-foreground">
            Nota: la dependencia 11 describe la topología causal declarada (Territorio → Isabella → MD-X4 → RDM-TOS → MSR/BookPI y retroalimentaciones).
          </p>
        </div>
      </section>

      {/* ESPECIFICACIONES */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">3. Especificación funcional real (sin código inventado)</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Fichas funcionales por módulo</h2>
          <div className="mt-8 grid gap-6">
            {inv.especificaciones.map((sp) => (
              <article key={sp.id} className="border border-linea bg-background p-6">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm text-teal">{sp.id}.</span>
                  <h3 className="text-xl font-semibold tracking-tight">{sp.nombre}</h3>
                </div>
                <div className="mt-5 grid gap-6 md:grid-cols-2">
                  <div>
                    <p className="rotulo">Entradas requeridas</p>
                    <ul className="mt-2 space-y-1">
                      {sp.entradas.map((x) => (<li key={x} className="flex gap-2 text-[13px] text-plata"><span aria-hidden="true" className="text-teal">→</span>{x}</li>))}
                    </ul>
                  </div>
                  <div>
                    <p className="rotulo">Salidas / efectos esperados</p>
                    <ul className="mt-2 space-y-1">
                      {sp.salidas.map((x) => (<li key={x} className="flex gap-2 text-[13px] text-plata"><span aria-hidden="true" className="text-teal">←</span>{x}</li>))}
                    </ul>
                  </div>
                </div>
                <div className="mt-5">
                  <p className="rotulo">Reglas de negocio y validaciones explícitas</p>
                  <ul className="mt-2 space-y-2">
                    {sp.reglas.map((x) => (<li key={x} className="flex gap-3 border-b border-linea pb-2 text-[13px] leading-relaxed text-muted-foreground last:border-b-0"><span aria-hidden="true" className="mt-[8px] h-[5px] w-[7px] shrink-0 bg-teal" />{x}</li>))}
                  </ul>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="rotulo">Dependencias de infraestructura</p>
                    <p className="mt-2 text-[13px] text-plata">{sp.dependencias.join(' · ')}</p>
                  </div>
                  {sp.noConsta && (
                    <div>
                      <p className="rotulo text-oro">No consta en la fuente</p>
                      <p className="mt-2 text-[13px] text-oro/90">{sp.noConsta}</p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PLAN */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">4. Plan de unificación basado en hechos</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Duplicidades, fragmentaciones y orden de consolidación</h2>

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="rotulo text-oro">A. Duplicidades / fragmentaciones / tareas abiertas</h3>
              <ul className="mt-4 space-y-4">
                {inv.planUnificacion.duplicidades.map((d, i) => (
                  <li key={i} className="border border-linea bg-background p-5">
                    <p className="text-sm font-medium text-foreground">{d.titulo}</p>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{d.detalle}</p>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-teal">Evidencia: {d.evidencia}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="rotulo">B. Orden técnico exacto de consolidación</h3>
              <ol className="mt-4 space-y-4">
                {inv.planUnificacion.fases.map((f) => (
                  <li key={f.fase} className="border border-linea bg-background p-5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-2xl font-medium text-teal">F{f.fase}</span>
                      <p className="text-sm font-semibold text-foreground">{f.nombre}</p>
                    </div>
                    <ul className="mt-3 space-y-2">
                      {f.acciones.map((a) => (
                        <li key={a} className="flex gap-3 text-[13px] leading-relaxed text-muted-foreground">
                          <span aria-hidden="true" className="mt-[8px] h-[5px] w-[7px] shrink-0 bg-teal" />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-10 border border-oro/30 bg-background p-7">
            <h3 className="rotulo text-oro">C. Información faltante para código de producción sin adivinar (NO CONSTA EN LA FUENTE)</h3>
            <ul className="mt-4 space-y-3">
              {inv.planUnificacion.faltantes.map((x, i) => (
                <li key={i} className="flex gap-3 border-b border-linea pb-3 text-sm leading-relaxed text-plata last:border-b-0">
                  <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-oro" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
            Este inventario es una transcripción estructurada de hechos confirmados por la fuente. No inventa código, esquemas ni despliegues. Propiedad exclusiva de {p.titular} ({p.nombreArtistico}).
          </p>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
            Para consultar los archivos, carpetas, documentos, SQL y parches locales que complementan este plan, véase{' '}
            <a href="/corpus" className="text-teal underline decoration-teal/40 underline-offset-4">
              Corpus local
            </a>
            .
          </p>
        </div>
      </section>
    </>
  )
}
