import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EtiquetaMadurez } from '@/components/evidencia'
import { MADUREZ, ecosistema, entregaDeProyecto } from '@/lib/datos'

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return ecosistema.proyectos.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const proyecto = ecosistema.proyectos.find((p) => p.slug === slug)
  if (!proyecto) return { title: 'Proyecto no encontrado' }
  return {
    title: `${proyecto.titulo} · ${MADUREZ[proyecto.madurez].etiqueta}`,
    description: proyecto.descripcion.slice(0, 180),
  }
}

export default async function ProyectoPage({ params }: Props) {
  const { slug } = await params
  const proyecto = ecosistema.proyectos.find((p) => p.slug === slug)

  if (!proyecto) notFound()

  const entregaReciente = entregaDeProyecto(proyecto.slug)

  const mismos = ecosistema.proyectos.filter(
    (p) => p.slug !== proyecto.slug && p.madurez === proyecto.madurez,
  )

  return (
    <article>
      <header className="border-b border-linea">
        <div className="mx-auto max-w-4xl px-5 pb-12 pt-10 sm:px-8 lg:pt-14">
          <nav aria-label="Ruta" className="font-mono text-[11px] uppercase tracking-[0.14em]">
            <Link href="/ecosistema" className="text-muted-foreground hover:text-teal">
              Ecosistema
            </Link>
            <span aria-hidden="true" className="mx-2 text-muted-foreground/60">
              /
            </span>
            <span className="text-plata">{proyecto.categoria || 'proyecto'}</span>
          </nav>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <EtiquetaMadurez madurez={proyecto.madurez} />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {MADUREZ[proyecto.madurez].descripcion}
            </span>
          </div>

          <h1 className="mt-5 text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl">
            {proyecto.titulo}
          </h1>
          <p className="mt-3 text-lg text-teal text-pretty">{proyecto.subtitulo}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-4xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_16rem]">
        <div>
          <h2 className="rotulo">Qué es</h2>
          <p className="mt-4 whitespace-pre-line text-[17px] leading-relaxed text-foreground text-pretty">
            {proyecto.descripcion}
          </p>

          {proyecto.limites && (
            <section className="mt-10 border-l-2 border-oro/60 bg-panel p-6" aria-labelledby="limites">
              <h2 id="limites" className="rotulo text-oro">
                Límites declarados
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-plata">
                {proyecto.limites}
              </p>
            </section>
          )}

          {entregaReciente && (
            <section
              className="mt-10 border border-linea bg-panel p-6"
              aria-labelledby="entrega-reciente"
            >
              <h2 id="entrega-reciente" className="rotulo text-teal">
                Entrega técnica v1.0 · 26 dic 2026
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-plata text-pretty">
                {entregaReciente.nota}
              </p>
              <Link
                href="/entregas"
                className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-teal hover:text-foreground"
              >
                Ver inventario y verificación <span aria-hidden="true">→</span>
              </Link>
            </section>
          )}

          <p className="mt-10 font-mono text-[11px] leading-relaxed text-muted-foreground">
            Ficha reproducida sin edición del catálogo de origen del hub · corte{' '}
            {ecosistema.meta.corte}. La presencia en el catálogo no equivale a implementación,
            prueba ni despliegue.
          </p>
        </div>

        <aside>
          <dl className="border-t border-linea">
            <div className="border-b border-linea py-3">
              <dt className="rotulo">Madurez declarada</dt>
              <dd className="mt-1 text-sm text-foreground">{MADUREZ[proyecto.madurez].etiqueta}</dd>
            </div>
            <div className="border-b border-linea py-3">
              <dt className="rotulo">Categoría</dt>
              <dd className="mt-1 text-sm text-foreground">{proyecto.categoria || '—'}</dd>
            </div>
            <div className="border-b border-linea py-3">
              <dt className="rotulo">Verificación</dt>
              <dd className="mt-1 font-mono text-[12px] text-oro">{proyecto.verificacion}</dd>
            </div>
            <div className="border-b border-linea py-3">
              <dt className="rotulo">Identificador</dt>
              <dd className="mt-1 break-all font-mono text-[12px] text-muted-foreground">
                {proyecto.slug}
              </dd>
            </div>
          </dl>

          {proyecto.urlFuente ? (
            <a
              href={proyecto.urlFuente}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 border border-teal px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-teal transition-colors hover:bg-teal hover:text-primary-foreground"
            >
              Fuente citada <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <p className="mt-5 font-mono text-[11px] leading-relaxed text-muted-foreground">
              Sin URL de fuente individual en el catálogo de origen.
            </p>
          )}

          <Link
            href="/ecosistema"
            className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 border border-linea px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-plata hover:border-linea-fuerte hover:text-foreground"
          >
            Volver al catálogo
          </Link>
        </aside>
      </div>

      {mismos.length > 0 && (
        <section className="border-t border-linea">
          <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
            <h2 className="rotulo">Otros proyectos con madurez {MADUREZ[proyecto.madurez].etiqueta.toLowerCase()}</h2>
            <ul className="mt-5 rejilla sm:grid-cols-2">
              {mismos.map((p) => (
                <li key={p.slug} className="bg-background">
                  <Link
                    href={`/ecosistema/${p.slug}`}
                    className="flex h-full flex-col p-5 transition-colors hover:bg-panel"
                  >
                    <span className="text-base font-semibold tracking-tight">{p.titulo}</span>
                    <span className="mt-1 text-[13px] text-muted-foreground">{p.subtitulo}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  )
}
