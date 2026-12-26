import type { Metadata } from 'next'
import { Barras } from '@/components/barras'
import { ReposExplorador } from '@/components/repos-explorador'
import { perfil, totales } from '@/lib/datos'

export const metadata: Metadata = {
  title: 'Análisis del perfil',
  description:
    'Lectura del perfil público de GitHub OsoPanda1: 149 repositorios en dos épocas, temas, lenguajes, repositorios destacados y hallazgos del ecosistema TAMV.',
}

const m = perfil.metricas

const HALLAZGOS = [
  {
    titulo: 'Un autor, dos épocas',
    texto: `Entre 2020 y 2024 el perfil es una caja de herramientas de Telegram: ${m.eraTelegram} repositorios, sobre todo forks de bots y automatización. Desde 2025 son ${m.eraTamv} repositorios con un método distinto — TypeScript, Next.js, monorepo, contratos y pruebas. El salto no es de tema: es de forma de trabajar.`,
  },
  {
    titulo: 'El hub unificado ya existe: es un monorepo',
    texto:
      'desarrollo-tamv-online-network concentra la web pública, las APIs v1/v2, Isabella, la evidencia MSR/BookPI y las migraciones: 95 páginas, 220 rutas de API y 69 migraciones SQL. Absorbió el hub HTML de 5,8 MB con 27 proyectos y lo repartió en rutas y datos tipados en lugar de un volcado monolítico.',
  },
  {
    titulo: 'La documentación es ciudadana de primera',
    texto:
      'Seis repositorios son documentación pura y el monorepo mantiene docs de arquitectura, ADR, auditorías, runbooks y una enciclopedia. La web institucional es bilingüe con pipeline i18n reproducible. Poco común en proyectos de un solo autor.',
  },
  {
    titulo: 'La evidencia funciona como interfaz',
    texto: `El repositorio prohíbe confundir estados: especificado, en código, probado y en producción son categorías distintas y se etiquetan. De ${totales.funciones} funciones registradas, ${totales.funcionesConstruidas} están construidas y sólo ${totales.funcionesLocales} se declaran comprobadas en servidor local. La rúbrica operativa se puntúa en 54/100.`,
  },
  {
    titulo: 'Riesgo: concentración y solapamiento',
    texto: `Hay ${m.repos} repositorios para un ecosistema que el propio hub reduce a 27 proyectos: varias plataformas territoriales pesan cientos de megabytes cada una (rdm-live-web, 565 MB) y repiten dominio. Un solo autor es también un solo punto de falla. La unificación tiene que consolidar, no sumar.`,
  },
]

export default function PerfilPage() {
  const anios = Object.entries(m.porAnio).map(([etiqueta, valor]) => ({ etiqueta, valor }))
  const temas = Object.entries(m.porTema).map(([etiqueta, valor]) => ({ etiqueta, valor }))
  const lenguajes = Object.entries(m.porLenguaje)
    .map(([etiqueta, valor]) => ({ etiqueta: etiqueta === '—' ? 'Sin lenguaje' : etiqueta, valor }))
    .slice(0, 8)

  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Análisis · perfil público de GitHub</p>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="text-4xl font-bold leading-[0.98] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
                OsoPanda1
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-plata text-pretty">
                {perfil.usuario.bio}
              </p>
              <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px] text-muted-foreground">
                <div>
                  <dt className="sr-only">Nombre</dt>
                  <dd>{perfil.usuario.nombre}</dd>
                </div>
                <div>
                  <dt className="sr-only">Empresa</dt>
                  <dd>{perfil.usuario.empresa}</dd>
                </div>
                <div>
                  <dt className="sr-only">Ubicación</dt>
                  <dd>{perfil.usuario.ubicacion}, México</dd>
                </div>
                <div>
                  <dt className="sr-only">En GitHub desde</dt>
                  <dd>en GitHub desde {perfil.usuario.creado}</dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center gap-5 border border-linea bg-panel p-5">
              <img
                src="https://avatars.githubusercontent.com/u/120252809?v=4"
                alt="Avatar de OsoPanda1 en GitHub"
                width={72}
                height={72}
                className="h-[72px] w-[72px] border border-linea object-cover"
              />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal">
                  @{perfil.usuario.login}
                </p>
                <p className="mt-2 text-sm text-plata">
                  {perfil.usuario.reposPublicos} repos públicos · {perfil.usuario.gists} gists
                </p>
                <a
                  href="https://github.com/OsoPanda1"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block font-mono text-[11px] text-muted-foreground underline decoration-linea-fuerte underline-offset-4 hover:text-teal"
                >
                  github.com/OsoPanda1
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MÉTRICAS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <dl className="rejilla sm:grid-cols-3 lg:grid-cols-6">
            {[
              { k: 'Repositorios', v: m.repos },
              { k: 'Propios', v: m.propios },
              { k: 'Forks', v: m.forks },
              { k: 'Con descripción', v: m.conDescripcion },
              { k: 'Estrellas', v: m.estrellas },
              { k: 'Tamaño (MB)', v: m.tamanoMB.toLocaleString('es-MX') },
            ].map((x) => (
              <div key={x.k} className="bg-background p-5">
                <dt className="rotulo">{x.k}</dt>
                <dd className="mt-2 font-mono text-3xl font-medium tracking-tight">{x.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ÉPOCAS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Dos épocas</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            De los bots de Telegram al ecosistema TAMV
          </h2>

          <div className="mt-10 rejilla md:grid-cols-2">
            <article className="bg-background p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight">Era Telegram</h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  2020 – 2024
                </span>
              </div>
              <p className="mt-3 font-mono text-5xl font-medium tracking-tight text-plata">
                {m.eraTelegram}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                repositorios
              </p>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                Bots, userbots y utilidades de administración de grupos. Mayoritariamente forks de
                proyectos de terceros, escritos en Python. Se documenta como antecedente: ninguna de
                esas piezas forma parte del proyecto unificado y este hub no las cataloga.
              </p>
            </article>

            <article className="bg-background p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight text-teal">Era TAMV</h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  2025 – 2026
                </span>
              </div>
              <p className="mt-3 font-mono text-5xl font-medium tracking-tight text-teal">
                {m.eraTamv}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                repositorios
              </p>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                El ecosistema: kernel MD-X4, Isabella, RDM Digital Hub, UTAMV, Play &amp; Go, Creator
                Intelligence, VELIA Runway y el hub unificado. TypeScript y Next.js en 80 de ellos;
                2026 concentra el 72 % de todo el envío del perfil.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* GRÁFICAS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Distribución</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Qué hay dentro de los {m.repos} repositorios
          </h2>

          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            <div>
              <h3 className="rotulo">Último envío por año</h3>
              <div className="mt-5">
                <Barras items={anios} />
              </div>
            </div>
            <div>
              <h3 className="rotulo">Tema estimado del repositorio</h3>
              <div className="mt-5">
                <Barras items={temas} />
              </div>
              <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Clasificación por palabras clave del nombre y la descripción; un repositorio puede
                encajar en más de un tema y se asigna al primero.
              </p>
            </div>
            <div>
              <h3 className="rotulo">Lenguaje principal</h3>
              <div className="mt-5">
                <Barras
                  items={lenguajes.map((l, i) => ({
                    ...l,
                    tono: i === 0 ? 'bg-teal' : i === 1 ? 'bg-plata' : 'bg-chart-4',
                  }))}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Repositorios que sostienen el relato</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Dieciséis piezas que explican el ecosistema
          </h2>

          <ul className="mt-10 rejilla md:grid-cols-2">
            {perfil.destacados.map((d) => (
              <li key={d.nombre} className="flex flex-col bg-background p-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-teal">
                    {d.rol}
                  </span>
                  <span className="whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                    {d.mb} MB
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-semibold tracking-tight">{d.nombre}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{d.nota}</p>
                <div className="mt-5 flex items-center justify-between gap-4 border-t border-linea pt-4 font-mono text-[11px] text-muted-foreground">
                  <span>
                    {d.lenguaje} · {d.push}
                  </span>
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-plata underline decoration-linea-fuerte underline-offset-4 hover:text-teal"
                  >
                    Abrir en GitHub
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HALLAZGOS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Lectura</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Cinco hallazgos antes de unificar
          </h2>

          <ul className="mt-10 rejilla md:grid-cols-2 lg:grid-cols-3">
            {HALLAZGOS.map((h, i) => (
              <li
                key={h.titulo}
                className={`bg-background p-7 ${i === 0 ? 'lg:col-span-2' : ''} ${i === 3 ? 'lg:col-span-2' : ''}`}
              >
                <span aria-hidden="true" className="block h-[3px] w-8 bg-teal" />
                <h3 className="mt-5 text-xl font-semibold tracking-tight">{h.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{h.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* EXPLORADOR */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Los {m.repos} repositorios, uno por uno</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Explorador del perfil
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Datos de la API pública de GitHub al 26 de diciembre de 2026. Los repositorios se
            enlazan a su origen; su estado no se interpreta como parte del ecosistema unificado.
          </p>
          <div className="mt-8">
            <ReposExplorador repos={perfil.repos} />
          </div>
        </div>
      </section>
    </>
  )
}
