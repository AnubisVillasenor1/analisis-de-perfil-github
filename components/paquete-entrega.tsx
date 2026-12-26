import Link from 'next/link'
import type { PaqueteEntrega } from '@/lib/tipos'
import { ecosistema } from '@/lib/datos'
import { EvidenciaTicks } from './evidencia'

const formatoBytes = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB (${bytes.toLocaleString('es-MX')} bytes)`

export function PaqueteEntregaCard({ paquete }: { paquete: PaqueteEntrega }) {
  const proyectos = paquete.aplicaA
    .map((slug) => ecosistema.proyectos.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <article id={paquete.id} className="scroll-mt-24 border border-linea bg-background">
      <header className="border-b border-linea p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rotulo text-teal">{paquete.lenguaje}</span>
          <span className="font-mono text-[11px] text-muted-foreground">versión {paquete.version}</span>
        </div>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {paquete.titulo}
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-plata text-pretty">
          {paquete.resumen}
        </p>

        <div className="mt-6 flex flex-col gap-3 border-t border-linea pt-5 sm:flex-row sm:items-start sm:gap-6">
          <span className="inline-flex shrink-0 items-center border border-linea px-2.5 py-1.5">
            <EvidenciaTicks nivel={paquete.nivel} etiqueta />
          </span>
          <p className="max-w-2xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            {paquete.nivelNota}
          </p>
        </div>
      </header>

      {/* RASTREO */}
      <section className="border-b border-linea p-6 sm:p-8" aria-labelledby={`${paquete.id}-rastreo`}>
        <h3 id={`${paquete.id}-rastreo`} className="rotulo">
          Rastreo del paquete
        </h3>
        <dl className="mt-5 grid gap-x-10 gap-y-4 sm:grid-cols-[10rem_1fr]">
          <dt className="rotulo pt-1">Archivo</dt>
          <dd className="text-sm text-foreground">{paquete.nombreArchivo}</dd>

          <dt className="rotulo pt-1">SHA-256</dt>
          <dd className="break-all font-mono text-[12px] leading-relaxed text-plata">{paquete.sha256}</dd>

          <dt className="rotulo pt-1">Tamaño</dt>
          <dd className="font-mono text-[12px] text-plata">{formatoBytes(paquete.bytes)}</dd>

          <dt className="rotulo pt-1">Contenido del ZIP</dt>
          <dd className="font-mono text-[12px] text-plata">
            {paquete.archivos} archivos
            {paquete.archivosFuente ? ` · ${paquete.archivosFuente} de código y documentación` : ''} · raíz{' '}
            {paquete.zip}/
          </dd>

          <dt className="rotulo pt-1">Descarga</dt>
          <dd>
            <a
              href={paquete.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-teal underline decoration-teal/40 underline-offset-4 hover:text-foreground"
            >
              Abrir ZIP original <span aria-hidden="true">↗</span>
            </a>
            <code className="mt-2 block break-all font-mono text-[10px] leading-relaxed text-muted-foreground">
              {paquete.url}
            </code>
          </dd>
        </dl>
      </section>

      {/* CONTENIDO */}
      <section className="border-b border-linea p-6 sm:p-8" aria-labelledby={`${paquete.id}-contenido`}>
        <h3 id={`${paquete.id}-contenido`} className="rotulo">
          Qué contiene
        </h3>
        <ul className="mt-5 grid gap-2">
          {paquete.contenido.map((c) => (
            <li
              key={c}
              className="flex gap-3 border-b border-linea pb-2 font-mono text-[12px] leading-relaxed text-plata last:border-b-0"
            >
              <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-teal" />
              {c}
            </li>
          ))}
        </ul>
      </section>

      {/* DECLARADO */}
      <section className="border-b border-linea p-6 sm:p-8" aria-labelledby={`${paquete.id}-declarado`}>
        <h3 id={`${paquete.id}-declarado`} className="rotulo">
          Lo que declara la entrega
        </h3>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div className="border border-linea p-5">
            <h4 className="rotulo text-teal">Validado según el texto de la entrega</h4>
            <ul className="mt-4 grid gap-2">
              {paquete.declaradoValidado.map((d) => (
                <li key={d} className="flex gap-3 text-sm leading-relaxed text-plata">
                  <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-teal" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-linea p-5">
            <h4 className="rotulo text-oro">Declarado como no comprobado</h4>
            <ul className="mt-4 grid gap-2">
              {paquete.declaradoNoComprobado.map((d) => (
                <li key={d} className="flex gap-3 text-sm leading-relaxed text-plata">
                  <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-oro" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* VERIFICADO POR EL HUB */}
      <section className="border-b border-linea p-6 sm:p-8" aria-labelledby={`${paquete.id}-verificado`}>
        <h3 id={`${paquete.id}-verificado`} className="rotulo text-teal">
          Verificación reproducida por el hub · {paquete.titulo}
        </h3>
        <div className="mt-5 overflow-x-auto border border-linea">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <caption className="sr-only">
              Hechos comprobados por el hub sobre {paquete.titulo} y su resultado
            </caption>
            <thead className="bg-panel">
              <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-normal">
                  Hecho comprobado
                </th>
                <th scope="col" className="px-4 py-3 font-normal">
                  Resultado observado
                </th>
              </tr>
            </thead>
            <tbody>
              {paquete.verificadoHub.map((v) => (
                <tr key={v.hecho} className="border-t border-linea align-top">
                  <td className="px-4 py-3 text-[13px] font-medium leading-relaxed text-foreground">
                    {v.hecho}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] leading-relaxed text-plata">
                    {v.resultado}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* NO VERIFICADO + AVISOS */}
      <section className="border-b border-linea p-6 sm:p-8" aria-labelledby={`${paquete.id}-no-verificado`}>
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 id={`${paquete.id}-no-verificado`} className="rotulo text-alerta">
              No verificado por el hub
            </h3>
            <ul className="mt-4 grid gap-2">
              {paquete.noVerificado.map((n) => (
                <li key={n} className="flex gap-3 border-b border-linea pb-2 text-sm leading-relaxed text-muted-foreground last:border-b-0">
                  <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-alerta" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="rotulo text-oro">Avisos del paquete</h3>
            <ul className="mt-4 grid gap-2">
              {paquete.avisos.map((a) => (
                <li key={a} className="flex gap-3 border-b border-linea pb-2 text-sm leading-relaxed text-plata last:border-b-0">
                  <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-oro" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {proyectos.length > 0 && (
        <footer className="p-6 sm:p-8">
          <h3 className="rotulo">Fichas del ecosistema que toca</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {proyectos.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/ecosistema/${p.slug}`}
                  className="inline-flex border border-linea px-2.5 py-1.5 font-mono text-[11px] text-plata transition-colors hover:border-teal hover:text-teal"
                >
                  {p.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </footer>
      )}
    </article>
  )
}
