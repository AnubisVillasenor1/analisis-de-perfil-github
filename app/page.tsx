import Link from 'next/link'
import { Constelacion } from '@/components/constelacion'
import { EscalaEvidencia } from '@/components/evidencia'
import { anubis, ecosistema, entregas, federaciones, fundador, inventario, localCorpus, perfil, totales } from '@/lib/datos'
import { CAPAS, RUBRICA } from '@/lib/unificacion'

const proyectosPorSlug = new Map(ecosistema.proyectos.map((p) => [p.slug, p]))
const puntajeRubrica = RUBRICA.reduce((acc, r) => acc + r.puntaje, 0)

const ACTA = [
  {
    clave: 'Proyectos catalogados',
    valor: String(totales.proyectos),
    nota: `${ecosistema.meta.madurez.core} núcleo · ${ecosistema.meta.madurez.active} activos · ${ecosistema.meta.madurez.alpha} alfa`,
  },
  {
    clave: 'Funciones registradas',
    valor: String(totales.funciones),
    nota: `${totales.funcionesConstruidas} construidas · ${totales.funcionesLocales} comprobadas en local`,
  },
  {
    clave: 'Subsistemas TRKI',
    valor: String(totales.subsistemas),
    nota: `0 completos · ${totales.subsistemasParciales} parciales · ${totales.subsistemasEspecificados} especificados`,
  },
  {
    clave: 'Entregas técnicas',
    valor: String(entregas.paquetes.length),
    nota: `paquetes Python del ${entregas.meta.fecha} · verificados en local, ninguno en producción`,
  },
  {
    clave: 'Federaciones',
    valor: '7',
    nota: 'F1–F7 · dos lecturas reconciliadas',
  },
  {
    clave: 'Preparación operativa',
    valor: `${puntajeRubrica}/100`,
    nota: 'rúbrica documental · no es avance de funciones',
  },
  {
    clave: 'Línea base global',
    valor: '77 %',
    nota: 'cifra comunicada por TAMV · rúbrica propia',
  },
]

export default function Inicio() {
  return (
    <>
      {/* HERO */}
      <section className="border-b border-linea">
        <div className="retícula">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:pb-20 lg:pt-20">
            <div className="anim-aparecer">
              <p className="rotulo">
                perfiles OsoPanda1 + AnubisVillasenor1 · 163 repos públicos · corpus local 763 elementos · corte 26 · 12 · 2026
              </p>
              <h1 className="mt-6 text-[clamp(2.75rem,7vw,4.75rem)] font-bold leading-[0.92] tracking-[-0.03em] text-balance">
                TAMV
                <br />
                ONLINE
                <br />
                <span className="text-teal">NETWORK</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-plata text-pretty">
                Tecnología Avanzada Mexicana Versátil. Un ecosistema descrito en{' '}
                <span className="text-foreground">{perfil.metricas.repos} repositorios</span> (OsoPanda1) +{' '}
                <span className="text-foreground">{anubis.perfil.public_repos} repositorios</span>{' '}
                (AnubisVillasenor1), unificado aquí como una sola arquitectura: kernel, gobernanza,
                evidencia, territorio y academia.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Infraestructura digital soberana y ciencia abierta desde Real del Monte, Hidalgo.
                Propiedad exclusiva de Edwin Oswaldo Castillo Trejo (Anubis Villaseñor). Sin socios ni
                copropietarios. El hub no promete lo que los repositorios no declaran: cada dato lleva
                su nivel de evidencia.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/ecosistema"
                  className="inline-flex h-11 items-center gap-2 bg-teal px-5 font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-teal/85"
                >
                  Explorar el ecosistema <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/perfil"
                  className="inline-flex h-11 items-center gap-2 border border-linea-fuerte px-5 font-mono text-[12px] uppercase tracking-[0.14em] text-plata transition-colors hover:border-teal hover:text-teal"
                >
                  Análisis de perfiles
                </Link>
                <Link
                  href="/inventario"
                  className="inline-flex h-11 items-center gap-2 border border-linea-fuerte px-5 font-mono text-[12px] uppercase tracking-[0.14em] text-plata transition-colors hover:border-teal hover:text-teal"
                >
                  Inventario y plan
                </Link>
                <Link
                  href="/corpus"
                  className="inline-flex h-11 items-center gap-2 border border-linea-fuerte px-5 font-mono text-[12px] uppercase tracking-[0.14em] text-plata transition-colors hover:border-teal hover:text-teal"
                >
                  Corpus local
                </Link>
              </div>

              <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[11px] text-muted-foreground">
                <div>
                  <dt className="sr-only">Fundador</dt>
                  <dd>{fundador.nombre}</dd>
                </div>
                <div>
                  <dt className="sr-only">ORCID</dt>
                  <dd>ORCID {fundador.orcid}</dd>
                </div>
                <div>
                  <dt className="sr-only">ISNI</dt>
                  <dd>ISNI {fundador.isni}</dd>
                </div>
                <div>
                  <dt className="sr-only">Titularidad</dt>
                  <dd className="text-teal">Propietario único: {inventario.propiedad.titular}</dd>
                </div>
              </dl>
            </div>

            {/* ACTA */}
            <aside className="anim-aparecer self-start border border-linea bg-panel" style={{ animationDelay: '120ms' }}>
              <div className="flex items-center justify-between border-b border-linea px-5 py-4">
                <h2 className="rotulo text-teal">Acta de estado</h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  declarado en origen
                </span>
              </div>
              <dl>
                {ACTA.map((fila) => (
                  <div
                    key={fila.clave}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-linea px-5 py-4 last:border-b-0"
                  >
                    <dt className="text-sm text-plata">{fila.clave}</dt>
                    <dd className="font-mono text-2xl font-medium tracking-tight text-foreground">
                      {fila.valor}
                    </dd>
                    <dd className="col-span-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                      {fila.nota}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="border-t border-linea px-5 py-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Cifras tomadas del README y del catálogo del hub al corte. No sustituyen una
                auditoría ni una prueba de despliegue.
              </p>
            </aside>
          </div>
        </div>
      </section>

      {/* CONTRATO DE EVIDENCIA */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="rotulo">La regla que ordena todo</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-balance">
                Especificado no es implementado. Implementado no es probado. Probado no es producción.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              El propio ecosistema distingue estos estados. Este hub los convierte en una escala
              visible en cada ficha.
            </p>
          </div>
          <div className="mt-8">
            <EscalaEvidencia />
          </div>
        </div>
      </section>

      {/* CONSTELACIÓN */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="rotulo">El mapa</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                {totales.proyectos} proyectos, un solo campo
              </h2>
            </div>
            <Link
              href="/ecosistema"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
            >
              Ver catálogo completo <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="mt-10">
            <Constelacion />
          </div>
        </div>
      </section>

      {/* CAPAS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <p className="rotulo">Cómo se unifica</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Cinco capas que explican por qué los repositorios son un mismo proyecto
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            El hub de origen reparte los proyectos en núcleo, activos y alfa. Leídos por función, se
            ordenan como una pila: del kernel hacia arriba. Agrupación editorial de este hub; los
            slugs y las fichas son los del catálogo original.
          </p>

          <ol className="mt-12 border-t border-linea">
            {CAPAS.map((capa) => (
              <li
                key={capa.codigo}
                className="grid gap-6 border-b border-linea py-8 md:grid-cols-[7rem_1fr_1.1fr] md:gap-10"
              >
                <div>
                  <p className="font-mono text-2xl font-medium text-teal">{capa.codigo}</p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    capa
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{capa.nombre}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                    {capa.tesis}
                  </p>
                </div>
                <ul className="flex flex-wrap content-start gap-2 self-center">
                  {capa.slugs.map((slug) => {
                    const p = proyectosPorSlug.get(slug)
                    if (!p) return null
                    return (
                      <li key={slug}>
                        <Link
                          href={`/ecosistema/${slug}`}
                          className="inline-flex border border-linea px-2.5 py-1.5 font-mono text-[11px] text-plata transition-colors hover:border-teal hover:text-teal"
                        >
                          {p.titulo}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FEDERACIONES */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="rotulo">Gobernanza</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Siete federaciones, dos lecturas reconciliadas
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Isabella las lee como funciones (cognitiva, memoria, gobernanza…). El contrato TRKI
                las lee como dominios (identidad, catálogo, bóveda…). El repositorio declara que
                ambas lecturas coexisten y no se sustituyen.
              </p>
            </div>
            <Link
              href="/federaciones"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
            >
              Ver las federaciones <span aria-hidden="true">→</span>
            </Link>
          </div>

          <ol className="mt-10 border-t border-linea">
            {federaciones.lecturas.isabella.map((fi, i) => {
              const ft = federaciones.lecturas.trki[i]
              return (
                <li
                  key={fi.id}
                  className="grid gap-1 border-b border-linea py-4 sm:grid-cols-[3.5rem_1fr_1fr] sm:items-baseline sm:gap-6"
                >
                  <span className="font-mono text-sm text-teal">{fi.id}</span>
                  <span className="text-base font-medium text-foreground">
                    {fi.nombre}
                    <span className="block text-[13px] font-normal text-muted-foreground">
                      {fi.responsabilidad}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] leading-relaxed text-plata">
                    TRKI · {ft.nombre}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* PERFIL TEASER */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <p className="rotulo">El perfil detrás del ecosistema</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Tres años de Telegram. Un año de ecosistema.
          </h2>

          <div className="mt-10 rejilla sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-background p-6">
              <p className="font-mono text-4xl font-medium tracking-tight text-foreground">
                {perfil.metricas.eraTelegram}
              </p>
              <p className="mt-2 text-sm font-medium">repositorios de la era Telegram</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                Bots y automatización entre 2020 y 2024, en su mayoría forks. Ajenos al ecosistema
                unificado.
              </p>
            </div>
            <div className="bg-background p-6">
              <p className="font-mono text-4xl font-medium tracking-tight text-teal">
                {perfil.metricas.eraTamv}
              </p>
              <p className="mt-2 text-sm font-medium">repositorios de la era TAMV</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                De 2025 a hoy: TypeScript y Next.js como denominador común del ecosistema.
              </p>
            </div>
            <div className="bg-background p-6">
              <p className="font-mono text-4xl font-medium tracking-tight text-foreground">
                {perfil.metricas.propios}
              </p>
              <p className="mt-2 text-sm font-medium">repositorios propios</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                Frente a {perfil.metricas.forks} forks. Un autor, un método: el hub reúne lo propio y
                cita lo heredado.
              </p>
            </div>
            <div className="bg-background p-6">
              <p className="font-mono text-4xl font-medium tracking-tight text-oro">
                {perfil.metricas.tamanoMB.toLocaleString('es-MX')}
                <span className="ml-1 text-lg">MB</span>
              </p>
              <p className="mt-2 text-sm font-medium">de código y documentación</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                La mayor parte concentrada en las plataformas territoriales y el hub unificado.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/perfil"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
            >
              Leer el análisis completo <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
