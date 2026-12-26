import type { Metadata } from 'next'
import { EcosistemaExplorador } from '@/components/ecosistema-explorador'
import { ecosistema, fundador } from '@/lib/datos'

export const metadata: Metadata = {
  title: 'Ecosistema · 27 proyectos',
  description:
    'Catálogo unificado de los 27 proyectos del hub TAMV: núcleo, activos y alfa, con su madurez declarada, límites y fuente.',
}

export default function EcosistemaPage() {
  const { meta, proyectos, topicos } = ecosistema

  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Catálogo unificado · {meta.total} proyectos</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Todo el ecosistema en un solo índice
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-plata text-pretty">
            Los proyectos que el hub de TAMV describe en su catálogo de origen, con la misma ficha:
            qué es, qué límites declara y cuánta evidencia tiene.
          </p>
          <p className="mt-4 max-w-3xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            Fuente: {meta.fuente} · corte {meta.corte}. La madurez (núcleo, activo, alfa) es la que
            declara el hub original; no es prueba de despliegue, certificación ni validación
            externa.
          </p>
        </div>
      </section>

      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <EcosistemaExplorador proyectos={proyectos} />
        </div>
      </section>

      {/* TEMAS ABIERTOS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Ciencia abierta</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Seis temas de investigación abiertos a cualquiera
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Del mismo catálogo: preguntas de investigación con formato, colaboradores y modos de
            participación declarados (unirse, cocrear, publicar).
          </p>

          <ul className="mt-10 rejilla md:grid-cols-2 lg:grid-cols-3">
            {topicos.map((t) => (
              <li key={t.slug} className="flex flex-col bg-background p-6">
                <span className="rotulo">{t.area}</span>
                <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight">{t.titulo}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-plata">{t.pregunta}</p>
                <dl className="mt-5 space-y-2 border-t border-linea pt-4 text-[12px] leading-relaxed">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      Formato
                    </dt>
                    <dd className="text-muted-foreground">{t.formato}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      Quién participa
                    </dt>
                    <dd className="text-muted-foreground">{t.colaboradores}</dd>
                  </div>
                </dl>
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-teal">
                  {t.modos.join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FUNDADOR */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-8 border border-linea bg-panel p-8 md:grid-cols-[1fr_1fr] md:gap-12">
            <div>
              <p className="rotulo">Perfil de investigación asociado</p>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">{fundador.nombre}</h2>
              <p className="mt-1 text-sm text-teal">
                {fundador.rol} · {fundador.afiliacion}
              </p>
              <dl className="mt-6 space-y-1 font-mono text-[11px] text-muted-foreground">
                <div className="flex gap-3">
                  <dt className="w-14">ORCID</dt>
                  <dd className="text-plata">{fundador.orcid}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-14">ISNI</dt>
                  <dd className="text-plata">{fundador.isni}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-14">Registro</dt>
                  <dd className="text-plata">verificación {fundador.verificacion}</dd>
                </div>
              </dl>
            </div>
            <div>
              <p className="rotulo">Líneas de investigación declaradas</p>
              <ul className="mt-4 grid gap-2">
                {fundador.lineas.map((l) => (
                  <li key={l} className="flex gap-3 border-b border-linea pb-2 text-sm text-plata">
                    <span aria-hidden="true" className="text-teal">
                      —
                    </span>
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
