import type { Metadata } from 'next'
import { CorpusExplorador } from '@/components/corpus-explorador'
import { localCorpus, inventario } from '@/lib/datos'
import { Barras } from '@/components/barras'

export const metadata: Metadata = {
  title: 'Corpus local',
  description:
    'Inventario de todos los archivos y carpetas locales usados como evidencia y soporte de unificación del ecosistema TAMV. Propiedad exclusiva de Edwin Oswaldo Castillo Trejo (Anubis Villaseñor).',
}

function humanBytes(bytes: number) {
  if (bytes < 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

export default function CorpusPage() {
  const meta = localCorpus.meta
  const items = localCorpus.items
  const porCategoria = Object.entries(meta.porCategoria).map(([etiqueta, valor]) => ({ etiqueta, valor }))
  const totalDirs = items.filter((i) => i.kind === 'dir').length
  const totalFiles = items.filter((i) => i.kind === 'file').length
  const docs = items.filter((i) => i.categoria.startsWith('Documento'))
  const sql = items.filter((i) => i.categoria.includes('SQL'))
  const parches = items.filter((i) => i.categoria.includes('Parche'))
  const proyectos = items.filter((i) => i.categoria === 'Proyecto TAMV' || i.categoria === 'Proyecto Isabella' || i.categoria === 'Hub de unificación')

  const FASES_LOCALES: { fase: number; nombres: string[] }[] = [
    {
      fase: 1,
      nombres: ['desarrollo-tamv-online-network', 'tamv-debt-reduction', 'tamv-main-audit', 'tamv-recovery'],
    },
    {
      fase: 2,
      nombres: [
        'compilacion-isabella',
        'isabella-anubis',
        'isabella-audit',
        'isabella-gov-evolution',
        'isabella-oso',
        'isabella-terminus-v6',
        'isabella-wip-backup-2026-11-12',
      ],
    },
    {
      fase: 3,
      nombres: ['tamv-creator-intelligence', 'tamv-creator-intelligence-skill', '_audit-tci', '_zip-tci', 'tamv-fed-registry'],
    },
    {
      fase: 4,
      nombres: [
        'ugc-con-estilo',
        'xclusive-by-TAMV-Online-main',
        'tamvonline-weboficial-com',
        'rdm digital',
        'respaldo-tamv-online-network',
        'tamv-onex-native',
        'tamv-ahp',
        'AEGIS-VAULT-PROPUESTA',
      ],
    },
  ]
  const carpetasPorNombre = new Map(items.filter((i) => i.kind === 'dir').map((i) => [i.name, i]))

  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Corpus local · evidencia de soporte · {meta.corte}</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Corpus local de unificación
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-plata text-pretty">
            Inventario completo de los archivos y carpetas locales usados para complementar y
            unificar el ecosistema TAMV. Este hub integra el corpus local como evidencia de soporte;
            no altera los archivos originales.
          </p>
          <p className="mt-4 max-w-3xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            Base: {meta.base} · {meta.total} elementos · {humanBytes(meta.totalBytes)} totales.
          </p>
        </div>
      </section>

      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <dl className="rejilla sm:grid-cols-2 lg:grid-cols-6">
            {[
              { k: 'Elementos totales', v: meta.total },
              { k: 'Carpetas', v: totalDirs },
              { k: 'Archivos', v: totalFiles },
              { k: 'Documentos', v: docs.length },
              { k: 'SQL / parches', v: sql.length + parches.length },
              { k: 'Tamaño total', v: humanBytes(meta.totalBytes) },
            ].map((x) => (
              <div key={x.k} className="bg-background p-5">
                <dt className="rotulo">{x.k}</dt>
                <dd className="mt-2 font-mono text-3xl font-medium tracking-tight">{x.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="rotulo">Distribución por categoría</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">Qué contiene el corpus local</h2>
              <div className="mt-6">
                <Barras items={porCategoria.slice(0, 12)} />
              </div>
            </div>
            <div>
              <p className="rotulo">Carpetas de proyecto detectadas</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">Proyectos y respaldos locales</h2>
              <ul className="mt-6 space-y-2">
                {proyectos.map((it) => (
                  <li key={it.name} className="flex items-center justify-between gap-4 border-b border-linea pb-2">
                    <div>
                      <p className="font-mono text-[12px] text-foreground break-all">{it.name}</p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{it.categoria}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-plata">{humanBytes(it.bytes)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Las carpetas locales (repos clonados, respaldos, auditorías, compilaciones Isabella, etc.) se usan como referencia de unificación. No se modifican.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Correspondencia documental · fases de unificación</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">Carpetas locales por fase del plan</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Correspondencia de consulta entre las carpetas presentes en el corpus local y las cuatro
            fases del plan de unificación. Es una indexación de evidencia disponible, no una
            certificación de implementación ni de despliegue.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {inventario.planUnificacion.fases.map((f) => {
              const carpeta = FASES_LOCALES.find((x) => x.fase === f.fase)
              const detectadas = (carpeta?.nombres ?? [])
                .map((n) => carpetasPorNombre.get(n))
                .filter((x): x is NonNullable<typeof x> => Boolean(x))
              return (
                <article key={f.fase} className="border border-linea bg-background p-6">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-2xl text-teal">F{f.fase}</span>
                    <h3 className="text-sm font-semibold text-foreground">{f.nombre}</h3>
                  </div>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    {detectadas.length} carpetas locales indexadas
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {detectadas.map((d) => (
                      <li key={d.name} className="flex items-center justify-between gap-3 border-b border-linea pb-1.5">
                        <span className="font-mono text-[11px] text-plata break-all">{d.name}</span>
                        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">{humanBytes(d.bytes)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Documentos clave (muestra del corpus)</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">Documentos, SQL y parches locales</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Selección de archivos documentales/técnicos presentes localmente que complementan el TAMV (especificaciones, manuales, auditorías, SQL, parches).
          </p>
          <div className="mt-6 overflow-x-auto border border-linea">
            <table className="w-full min-w-[44rem] border-collapse text-left">
              <caption className="sr-only">Documentos y artefactos técnicos locales</caption>
              <thead className="bg-panel">
                <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-normal">Archivo</th>
                  <th scope="col" className="px-4 py-3 font-normal">Categoría</th>
                  <th scope="col" className="px-4 py-3 text-right font-normal">Tamaño</th>
                </tr>
              </thead>
              <tbody>
                {items.filter((i) => ['Documento (Word)', 'Documento (md/txt)', 'Documento (PDF)', 'Base de datos (SQL)', 'Parche / diff'].includes(i.categoria)).slice(0, 80).map((r) => (
                  <tr key={r.name} className="border-t border-linea align-top hover:bg-panel">
                    <td className="px-4 py-3 font-mono text-[12px] text-foreground break-all">{r.name}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-plata">{r.categoria}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[11px] text-muted-foreground">{humanBytes(r.bytes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[11px] text-muted-foreground">Mostrando hasta 80 documentos/artefactos técnicos de {docs.length + sql.length + parches.length} detectados. El explorador inferior incluye el corpus completo.</p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Explorador completo</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Todos los archivos y carpetas locales</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Inventario completo ({items.length} elementos) indexado para apoyar la unificación TAMV. Propiedad exclusiva de {inventario.propiedad.titular} ({inventario.propiedad.nombreArtistico}).
          </p>
          <div className="mt-8">
            <CorpusExplorador items={items} />
          </div>
        </div>
      </section>
    </>
  )
}
