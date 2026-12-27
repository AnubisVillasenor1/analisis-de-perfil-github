import type { Metadata } from 'next'
import { Barras } from '@/components/barras'
import { AnalizadorPerfilGithub } from '@/components/analizador-perfil-github'
import { ReposExplorador } from '@/components/repos-explorador'
import { anubis, perfil, inventario } from '@/lib/datos'

export const metadata: Metadata = {
  title: 'Perfiles y análisis',
  description:
    'Análisis unificado de los perfiles públicos de GitHub OsoPanda1 y AnubisVillasenor1 (Edwin Oswaldo Castillo Trejo): repositorios, épocas, lenguajes y relación con el ecosistema TAMV.',
}

const m = perfil.metricas
const p = inventario.propiedad

const HALLAZGOS = [
  {
    titulo: 'Un solo titular, dos perfiles públicos',
    texto: `OsoPanda1 (creado 2022-12-10, ${perfil.usuario.reposPublicos} repos públicos) y AnubisVillasenor1 (creado 2026-10-16, ${anubis.perfil.public_repos} repos públicos) corresponden al mismo titular: ${p.titular} (${p.nombreArtistico}). La identidad se confirma por ORCID ${p.orcid}, bio, ubicación (Hidalgo/Mineral del Monte) y la autoría declarada en los repositorios.`,
  },
  {
    titulo: 'Dos épocas en OsoPanda1',
    texto: `Entre 2020 y 2024 el perfil concentra ${m.eraTelegram} repositorios de la era Telegram (bots/automatización, mayormente forks). Desde 2025 aparecen ${m.eraTamv} repositorios de la era TAMV: TypeScript, Next.js, monorepo, contratos y pruebas. El salto es de método y de dominio.`,
  },
  {
    titulo: 'El hub unificado ya existe: es un monorepo',
    texto:
      'desarrollo-tamv-online-network concentra la web pública, las APIs v1/v2, Isabella, la evidencia MSR/BookPI y las migraciones: 95 páginas, 220 rutas de API y 69 migraciones SQL. Absorbió el hub HTML de 5,8 MB con 27 proyectos y lo repartió en rutas y datos tipados.',
  },
  {
    titulo: 'La documentación es ciudadana de primera',
    texto:
      'Existen repositorios de documentación pura y el monorepo mantiene docs de arquitectura, ADR, auditorías, runbooks y enciclopedia. La web institucional es bilingüe con pipeline i18n reproducible. El corpus local suma manuales, auditorías, compendios, SQL y parches de soporte.',
  },
  {
    titulo: 'Riesgo: concentración y solapamiento',
    texto: `Hay ${m.repos} repositorios públicos en OsoPanda1 para un ecosistema que el hub reduce a 27 proyectos: varias plataformas territoriales repiten dominio y pesan cientos de MB. La unificación debe consolidar, no sumar. La titularidad es única (sin socios ni copropietarios), lo cual concentra también la responsabilidad de mantenimiento.`,
  },
]

function fmtDate(iso: string) {
  if (!iso) return '—'
  return iso.slice(0, 10)
}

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
          <p className="rotulo">Análisis unificado · perfiles públicos de GitHub</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Perfiles del titular TAMV
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-plata text-pretty">
            Dos perfiles públicos, un mismo titular: <span className="text-foreground">{p.titular}</span>{' '}
            (<span className="text-foreground">{p.nombreArtistico}</span>). Propiedad exclusiva, sin
            socios, sin copropietarios y sin cesionarios.
          </p>
        </div>
      </section>

      {/* PROPIEDAD */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <div className="border border-teal/40 bg-background p-6">
            <p className="rotulo text-teal">Declaración de titularidad</p>
            <p className="mt-3 max-w-4xl text-sm leading-relaxed text-plata">{p.declaracion}</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] text-muted-foreground">
              <span>ORCID: <span className="text-plata">{p.orcid}</span></span>
              <span>ISNI: <span className="text-plata">{p.isni}</span></span>
              <span>Contacto: <span className="text-plata">{p.contactoPublico}</span></span>
            </div>
          </div>
        </div>
      </section>

      <AnalizadorPerfilGithub />

      {/* DOS PERFILES */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <p className="rotulo">Identidades públicas (mismo titular)</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <article className="border border-linea bg-background p-6">
              <div className="flex items-center gap-5">
                <img src="https://avatars.githubusercontent.com/u/120252809?v=4" alt="Avatar de OsoPanda1 en GitHub" width={72} height={72} className="h-[72px] w-[72px] border border-linea object-cover" />
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal">@{perfil.usuario.login}</p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight">{perfil.usuario.nombre}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{perfil.usuario.empresa} · {perfil.usuario.ubicacion}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-plata">{perfil.usuario.bio}</p>
              <dl className="mt-5 grid grid-cols-2 gap-3 font-mono text-[11px] sm:grid-cols-4">
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">Repos</dt><dd className="mt-1 text-lg text-foreground">{perfil.usuario.reposPublicos}</dd></div>
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">Gists</dt><dd className="mt-1 text-lg text-foreground">{perfil.usuario.gists}</dd></div>
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">Creado</dt><dd className="mt-1 text-plata">{perfil.usuario.creado}</dd></div>
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">Perfil</dt><dd className="mt-1"><a className="text-teal underline decoration-teal/40 underline-offset-4" href="https://github.com/OsoPanda1" target="_blank" rel="noreferrer">github.com/OsoPanda1</a></dd></div>
              </dl>
            </article>

            <article className="border border-linea bg-background p-6">
              <div className="flex items-center gap-5">
                <img src="https://avatars.githubusercontent.com/u/343427840?v=4" alt="Avatar de AnubisVillasenor1 en GitHub" width={72} height={72} className="h-[72px] w-[72px] border border-linea object-cover" />
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal">@{anubis.perfil.login}</p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight">{anubis.perfil.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{anubis.perfil.company} · {anubis.perfil.location}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-plata">{anubis.perfil.bio}</p>
              <dl className="mt-5 grid grid-cols-2 gap-3 font-mono text-[11px] sm:grid-cols-4">
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">Repos</dt><dd className="mt-1 text-lg text-foreground">{anubis.perfil.public_repos}</dd></div>
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">ORCID</dt><dd className="mt-1 text-plata">{anubis.perfil.orcid}</dd></div>
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">Creado</dt><dd className="mt-1 text-plata">{anubis.perfil.created_at}</dd></div>
                <div><dt className="text-muted-foreground uppercase tracking-[0.12em]">Perfil</dt><dd className="mt-1"><a className="text-teal underline decoration-teal/40 underline-offset-4" href={anubis.perfil.url} target="_blank" rel="noreferrer">github.com/AnubisVillasenor1</a></dd></div>
              </dl>
            </article>
          </div>
        </div>
      </section>

      {/* MÉTRICAS OSOPANDA */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <p className="rotulo">Métricas agregadas · OsoPanda1 (perfil principal)</p>
          <dl className="mt-4 rejilla sm:grid-cols-3 lg:grid-cols-6">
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

      {/* REPOS ANUBIS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Repositorios públicos · AnubisVillasenor1</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">{anubis.repos.length} repositorios (perfil titular)</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Repos públicos del perfil AnubisVillasenor1 (mismo titular). Incluye el hub de análisis, auditorías, compilaciones Isabella y el proyecto TAMV creator intelligence.
          </p>
          <div className="mt-6 overflow-x-auto border border-linea">
            <table className="w-full min-w-[44rem] border-collapse text-left">
              <caption className="sr-only">Repositorios públicos de AnubisVillasenor1</caption>
              <thead className="bg-panel">
                <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-normal">Repositorio</th>
                  <th scope="col" className="px-4 py-3 font-normal">Lenguaje</th>
                  <th scope="col" className="px-4 py-3 font-normal">Descripción</th>
                  <th scope="col" className="px-4 py-3 font-normal">Push</th>
                </tr>
              </thead>
              <tbody>
                {anubis.repos.map((r) => (
                  <tr key={r.name} className="border-t border-linea align-top hover:bg-panel">
                    <td className="px-4 py-3 font-mono text-[12px]">
                      <a className="text-foreground hover:text-teal" href={r.url} target="_blank" rel="noreferrer">{r.name}</a>
                      {r.fork && <span className="ml-2 font-mono text-[10px] text-muted-foreground">(fork)</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground whitespace-nowrap">{r.language ?? '—'}</td>
                    <td className="px-4 py-3 text-[13px] text-muted-foreground">{r.description ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground whitespace-nowrap">{fmtDate(r.pushed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ÉPOCAS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Dos épocas (OsoPanda1)</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            De los bots de Telegram al ecosistema TAMV
          </h2>
          <div className="mt-10 rejilla md:grid-cols-2">
            <article className="bg-background p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight">Era Telegram</h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">2020 – 2024</span>
              </div>
              <p className="mt-3 font-mono text-5xl font-medium tracking-tight text-plata">{m.eraTelegram}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">repositorios</p>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                Bots, userbots y utilidades de administración de grupos. Mayoritariamente forks en Python. Se documenta como antecedente; no forma parte del proyecto unificado.
              </p>
            </article>
            <article className="bg-background p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight text-teal">Era TAMV</h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">2025 – 2026</span>
              </div>
              <p className="mt-3 font-mono text-5xl font-medium tracking-tight text-teal">{m.eraTamv}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">repositorios</p>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                El ecosistema: kernel MD-X4, Isabella, RDM Digital Hub, UTAMV, Play &amp; Go, Creator Intelligence, VELIA Runway y el hub unificado. TypeScript/Next.js como denominador común.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* DISTRIBUCIÓN */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Distribución (OsoPanda1)</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Qué hay dentro de los {m.repos} repositorios</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            <div>
              <h3 className="rotulo">Último envío por año</h3>
              <div className="mt-5"><Barras items={anios} /></div>
            </div>
            <div>
              <h3 className="rotulo">Tema estimado del repositorio</h3>
              <div className="mt-5"><Barras items={temas} /></div>
              <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted-foreground">Clasificación por palabras clave del nombre y la descripción; asignación al primer tema coincidente.</p>
            </div>
            <div>
              <h3 className="rotulo">Lenguaje principal</h3>
              <div className="mt-5">
                <Barras items={lenguajes.map((l, i) => ({ ...l, tono: i === 0 ? 'bg-teal' : i === 1 ? 'bg-plata' : 'bg-chart-4' }))} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HALLAZGOS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Lectura</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Cinco hallazgos de la unificación</h2>
          <ul className="mt-10 rejilla md:grid-cols-2 lg:grid-cols-3">
            {HALLAZGOS.map((h, i) => (
              <li key={h.titulo} className={`bg-background p-7 ${i === 0 ? 'lg:col-span-2' : ''} ${i === 3 ? 'lg:col-span-2' : ''}`}>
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
          <p className="rotulo">Los {m.repos} repositorios de OsoPanda1, uno por uno</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Explorador del perfil</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Datos de la API pública de GitHub (corte {anubis.corte}). Los repositorios se enlazan a su origen; su estado no se interpreta como producción verificada.
          </p>
          <div className="mt-8">
            <ReposExplorador repos={perfil.repos} />
          </div>
        </div>
      </section>
    </>
  )
}
