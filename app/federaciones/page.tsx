import type { Metadata } from 'next'
import Link from 'next/link'
import { EvidenciaTicks } from '@/components/evidencia'
import { entregas, federaciones, nivelDeSubsistema, totales } from '@/lib/datos'

export const metadata: Metadata = {
  title: 'Federaciones F1–F7',
  description:
    'Las siete federaciones de TAMV en sus dos lecturas reconciliadas, la cadena de autorización y los 24 subsistemas del contrato TRKI con su estado.',
}

const PLANOS: Record<string, string> = {
  'identity-governance': 'Identidad y gobernanza',
  'knowledge-data': 'Conocimiento y datos',
  'intelligence-crypto': 'Inteligencia y cripto',
  'federation-operation': 'Federación y operación',
}

const ESTADO_SUB: Record<string, { etiqueta: string; tono: string }> = {
  specified: { etiqueta: 'Especificado', tono: 'text-oro' },
  partial: { etiqueta: 'Parcial', tono: 'text-plata' },
  implemented: { etiqueta: 'Implementado', tono: 'text-teal' },
  not_implemented: { etiqueta: 'No implementado', tono: 'text-alerta' },
}

export default function FederacionesPage() {
  const { lecturas, relaciones, subsistemas, cadena, principio, objetivoNoImplementado, meta } =
    federaciones

  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Gobernanza · arquitectura heptafederada</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Siete federaciones
          </h1>
          <blockquote className="mt-8 max-w-3xl border-l-2 border-teal pl-6">
            <p className="text-xl leading-relaxed text-plata text-pretty sm:text-2xl">
              «{principio}»
            </p>
            <footer className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              docs/isabella/heptafederacion.md
            </footer>
          </blockquote>
        </div>
      </section>

      {/* DOS LECTURAS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Dos lecturas reconciliadas</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Las mismas siete letras, dos formas de leerlas
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            La lectura funcional es la de Isabella: qué hace cada federación dentro del sistema. La
            lectura canónica es la del contrato TRKI: qué dominio del conocimiento cubre. El
            repositorio advierte que la primera es una lectura de la propuesta y que no sustituye al
            mapa canónico.
          </p>

          <div className="mt-10 overflow-x-auto border border-linea">
            <table className="w-full min-w-[46rem] border-collapse text-left">
              <caption className="sr-only">
                Las siete federaciones en su lectura funcional de Isabella y su lectura canónica TRKI
              </caption>
              <thead className="bg-panel">
                <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-normal">
                    Federación
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Lectura funcional · Isabella
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Lectura canónica · TRKI
                  </th>
                </tr>
              </thead>
              <tbody>
                {lecturas.isabella.map((fi, i) => {
                  const ft = lecturas.trki[i]
                  return (
                    <tr key={fi.id} className="border-t border-linea align-top">
                      <td className="px-4 py-5 font-mono text-sm text-teal">{fi.id}</td>
                      <td className="px-4 py-5">
                        <h3 className="text-lg font-semibold tracking-tight">{fi.nombre}</h3>
                        <p className="mt-1 text-sm text-plata">{fi.responsabilidad}</p>
                        <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                          en el repo: {fi.enRepo}
                        </p>
                      </td>
                      <td className="px-4 py-5">
                        <h3 className="text-lg font-semibold tracking-tight">{ft.nombre}</h3>
                        <p className="mt-1 font-mono text-[12px] text-plata">{ft.foco}</p>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="rotulo mr-2">Relaciones previstas</span>
            {relaciones.map((r) => (
              <span
                key={r}
                className="border border-linea px-2 py-1 font-mono text-[11px] text-plata"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CADENA */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">TRKI + HyperCore Turbo · decisión de arquitectura</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            La cadena obligatoria para operaciones sensibles
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            TRKI es la capa institucional de conocimiento. HyperCore Turbo es la capa transversal de
            ejecución y optimización gobernada: no es un subsistema más ni una autoridad. Isabella es
            el motor de inteligencia conectado, sujeto a compuertas; no autoriza por sí misma.
          </p>

          <ol className="mt-10 rejilla sm:grid-cols-2 lg:grid-cols-7">
            {cadena.map((paso, i) => (
              <li key={paso} className="bg-background p-4">
                <span className="font-mono text-[11px] text-teal/80">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="mt-2 font-mono text-[12px] leading-snug text-plata">{paso}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* LECTURA DESDE LA ENTREGA */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <div className="flex flex-col gap-5 border border-linea bg-panel p-6 md:flex-row md:items-start md:justify-between md:gap-10">
            <div className="max-w-3xl">
              <p className="rotulo text-teal">
                Lectura desde la entrega técnica v1.0 · {entregas.meta.fecha}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-plata text-pretty">
                {entregas.aplicaA.federaciones}
              </p>
            </div>
            <Link
              href="/entregas"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
            >
              Ver la entrega <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SUBSISTEMAS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Contrato TRKI · 24 subsistemas</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            El catálogo ejecutable de la consolidación
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Contrato <code className="font-mono text-[12px] text-plata">tamv.trki.contract.v1</code>{' '}
            en <code className="font-mono text-[12px] text-plata">lib/trki/contract.ts</code>. El
            mapeo es honesto: cada subsistema declara qué superficie existente de TAMV lo cubre y
            cuánto falta.
          </p>

          <dl className="mt-8 rejilla sm:grid-cols-3">
            <div className="bg-background p-6">
              <dt className="rotulo">Implementación completa</dt>
              <dd className="mt-2 font-mono text-4xl font-medium tracking-tight text-alerta">0</dd>
            </div>
            <div className="bg-background p-6">
              <dt className="rotulo">Parcial · mapeado a TAMV</dt>
              <dd className="mt-2 font-mono text-4xl font-medium tracking-tight text-plata">
                {totales.subsistemasParciales}
              </dd>
            </div>
            <div className="bg-background p-6">
              <dt className="rotulo">Especificado · sin implementar</dt>
              <dd className="mt-2 font-mono text-4xl font-medium tracking-tight text-oro">
                {totales.subsistemasEspecificados}
              </dd>
            </div>
          </dl>

          <div className="mt-8 overflow-x-auto border border-linea">
            <table className="w-full min-w-[56rem] border-collapse text-left">
              <caption className="sr-only">
                Los 24 subsistemas del contrato TRKI con su federación, plano, responsabilidad,
                estado y mapeo en TAMV
              </caption>
              <thead className="bg-panel">
                <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-normal">
                    ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Subsistema
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Fed.
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Plano
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Responsabilidad
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Estado
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Mapeo TAMV
                  </th>
                </tr>
              </thead>
              <tbody>
                {subsistemas.map((s) => {
                  const e = ESTADO_SUB[s.estado] ?? ESTADO_SUB.specified
                  return (
                    <tr key={s.id} className="border-t border-linea align-top">
                      <td className="px-4 py-3 font-mono text-[11px] text-teal">{s.id}</td>
                      <td className="px-4 py-3 text-sm font-medium text-foreground">{s.nombre}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-plata">{s.federacion}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-muted-foreground">
                        {PLANOS[s.plano] ?? s.plano}
                      </td>
                      <td className="px-4 py-3 text-[13px] leading-relaxed text-plata">
                        {s.responsabilidad}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-2">
                          <EvidenciaTicks nivel={nivelDeSubsistema(s.estado)} />
                          <span className={`font-mono text-[10px] uppercase tracking-[0.1em] ${e.tono}`}>
                            {e.etiqueta}
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                        {s.mapeo}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* OBJETIVO NO IMPLEMENTADO */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="rotulo text-oro">Objetivo no implementado</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Lo que la arquitectura describe y el código todavía no sostiene
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                El documento de referencia es explícito: nada de esta lista debe describirse como
                operativo. El principio de supervivencia pide no depender de un solo modelo, nube,
                proveedor, región o base de datos; hoy se cumple para el modelo y no para el
                alojamiento ni la base.
              </p>
            </div>
            <ul className="rejilla sm:grid-cols-2">
              {objetivoNoImplementado.map((o) => (
                <li key={o} className="flex items-start gap-3 bg-background p-4 text-sm text-plata">
                  <span aria-hidden="true" className="mt-1.5 h-[5px] w-[7px] shrink-0 bg-oro" />
                  {o}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-10 font-mono text-[11px] leading-relaxed text-muted-foreground">
            Fuente: {meta.fuente} · corte {meta.corte}. Estado del contrato TRKI:{' '}
            {Object.entries(meta.estadoTrki)
              .map(([k, v]) => `${k}: ${v}`)
              .join(' · ')}
            .
          </p>
        </div>
      </section>
    </>
  )
}
