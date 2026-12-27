import type { Metadata } from 'next'
import Link from 'next/link'
import { Barras } from '@/components/barras'
import { EvidenciaTicks } from '@/components/evidencia'
import { FuncionesTabla } from '@/components/funciones-tabla'
import { ESTADO_FUNCION_CORTO, entregas, federaciones, funciones, totales } from '@/lib/datos'
import { RUBRICA } from '@/lib/unificacion'

export const metadata: Metadata = {
  title: 'Estado y evidencia',
  description: `El registro versionado de funciones del hub TAMV: ${totales.funciones} funciones, ${totales.funcionesConstruidas} construidas, ${totales.funcionesLocales} comprobadas en servidor local, la rúbrica operativa de 54/100, las brechas declaradas y ${entregas.paquetes.length} entregas técnicas verificadas en local.`,
}

const ORDEN = [
  'Comprobada en un servidor local',
  'Implementada con pruebas automatizadas, sin recorrido de extremo a extremo',
  'Implementada, requiere configurar un servicio externo',
  'Parcial',
  'No implementada',
]

const TONO_BARRA: Record<string, string> = {
  'Comprobada en un servidor local': 'bg-teal',
  'Implementada con pruebas automatizadas, sin recorrido de extremo a extremo': 'bg-plata',
  'Implementada, requiere configurar un servicio externo': 'bg-chart-4',
  Parcial: 'bg-oro',
  'No implementada': 'bg-alerta',
}

const NO_IMPLEMENTADAS = [
  'Eliminación de la cuenta por la propia persona',
  'Modelo de lenguaje propio entrenado',
  'Emisión de DOI',
  'Anclaje externo con sello de tiempo',
  'Correo y notificaciones push',
  'Criptografía poscuántica',
  'Federación distribuida con consenso, Kafka y Kubernetes',
]

const PARCIALES = [
  'Social Relay',
  'Motor de evolución',
  'Atlas Cognitivo: hipergrafo interactivo y simulación 2026–2050',
  'MSR-F: votos Ed25519, bloqueo de equívocos y certificados por quórum',
  'MSR-F: anclaje HWM monotónico y rechazo N5',
  'Estado federativo persistido y consulta autenticada F1–F7',
  'BookPI: adaptador PostgreSQL append-only con runtime pendiente',
  'Entrega v1.0: evaluación estática CROWN informativa, sin enforcement sobre mutaciones',
  'Entrega v1.0: MD-X4 como catálogo de rutas y LATIDO-G como contadores SQLite',
  'Entrega v1.0: empaquetado con Dockerfile, CI y scripts (Docker no ejecutado)',
]

const COMANDOS = [
  'pnpm typecheck',
  'pnpm test',
  'pnpm audit:gaps --strict',
  'pnpm audit:functional -- --strict',
  'pnpm media:check',
  'pnpm derived:check',
  'pnpm smoke:pages',
  'pnpm smoke:forum',
  'pnpm build',
]

export default function EstadoPage() {
  const puntaje = RUBRICA.reduce((acc, r) => acc + r.puntaje, 0)
  const peso = RUBRICA.reduce((acc, r) => acc + r.peso, 0)
  const pctConstruidas = Math.round((totales.funcionesConstruidas / totales.funciones) * 100)
  const pctLocales = Math.round((totales.funcionesLocales / totales.funciones) * 100)

  const barras = ORDEN.map((e) => ({
    etiqueta: ESTADO_FUNCION_CORTO[e] ?? e,
    valor: funciones.meta.conteo[e] ?? 0,
    tono: TONO_BARRA[e],
  }))

  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Registro versionado · corte documental {funciones.meta.corte}</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Estado y evidencia
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-plata text-pretty">
            Lo que el repositorio declara, sin redondear: {totales.funciones} funciones registradas,{' '}
            {totales.funcionesConstruidas} construidas según el inventario y {totales.funcionesLocales}{' '}
            comprobadas en un servidor local.
          </p>
          <p className="mt-4 max-w-3xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            El conteo no está ponderado por tamaño ni importancia y no mide por sí solo el estado de
            producción. Fuente: bloque functional-status del README del hub más {entregas.paquetes.length}{' '}
            entregas técnicas del {entregas.meta.fecha}, verificadas por separado en local.
          </p>
        </div>
      </section>

      {/* CIFRAS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <dl className="rejilla sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: 'Funciones registradas', v: totales.funciones, n: 'inventario completo', t: 'text-foreground' },
              { k: 'Construidas', v: `${pctConstruidas} %`, n: `${totales.funcionesConstruidas} de ${totales.funciones}`, t: 'text-teal' },
              { k: 'Comprobadas en local', v: `${pctLocales} %`, n: `${totales.funcionesLocales} de ${totales.funciones}`, t: 'text-teal' },
              { k: 'No implementadas', v: funciones.meta.conteo['No implementada'] ?? 0, n: 'declaradas como pendientes', t: 'text-alerta' },
            ].map((x) => (
              <div key={x.k} className="bg-background p-6">
                <dt className="rotulo">{x.k}</dt>
                <dd className={`mt-3 font-mono text-5xl font-medium tracking-tight ${x.t}`}>{x.v}</dd>
                <dd className="mt-2 font-mono text-[11px] text-muted-foreground">{x.n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* DISTRIBUCIÓN + RÚBRICA */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="rotulo">Distribución por estado declarado</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Dónde está parado cada función
              </h2>
              <div className="mt-8">
                <Barras items={barras} />
              </div>
              <p className="mt-5 font-mono text-[11px] leading-relaxed text-muted-foreground">
                «Comprobada en un servidor local» es el nivel más alto que el registro atribuye a una
                función. Ninguna se declara verificada en producción.
              </p>
            </div>

            <div>
              <p className="rotulo">Rúbrica de madurez operativa · {peso} puntos</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                {puntaje}/100 de preparación, no de avance
              </h2>

              <ul className="mt-8 border-t border-linea">
                {RUBRICA.map((r) => (
                  <li key={r.dimension} className="border-b border-linea py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm text-plata">{r.dimension}</span>
                      <span className="shrink-0 font-mono text-[12px] text-foreground">
                        {r.puntaje}
                        <span className="text-muted-foreground">/{r.peso}</span>
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 w-full bg-linea" aria-hidden="true">
                      <div
                        className="h-full bg-teal"
                        style={{ width: `${(r.puntaje / r.peso) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
                <li className="flex items-baseline justify-between gap-4 py-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    Total ponderado registrado
                  </span>
                  <span className="font-mono text-2xl text-foreground">
                    {puntaje}
                    <span className="text-muted-foreground">/{peso}</span>
                  </span>
                </li>
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Puntuación documental de preparación operativa, no porcentaje de funciones
                terminadas, disponibilidad ni seguridad garantizada. Debe recalcularse cuando exista
                evidencia nueva del mismo SHA y entorno.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BRECHAS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Auditoría de deuda técnica</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Brechas declaradas por el propio inventario
          </h2>

          <div className="mt-10 rejilla lg:grid-cols-2">
            <div className="bg-background p-7">
              <h3 className="rotulo text-alerta">No implementadas · {NO_IMPLEMENTADAS.length}</h3>
              <ul className="mt-4 grid gap-2">
                {NO_IMPLEMENTADAS.map((x) => (
                  <li key={x} className="flex gap-3 border-b border-linea pb-2 text-sm text-plata last:border-b-0">
                    <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-alerta" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-background p-7">
              <h3 className="rotulo text-oro">Parciales · {PARCIALES.length}</h3>
              <ul className="mt-4 grid gap-2">
                {PARCIALES.map((x) => (
                  <li key={x} className="flex gap-3 border-b border-linea pb-2 text-sm text-plata last:border-b-0">
                    <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-oro" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border border-linea bg-background p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Contrato TRKI: <span className="text-plata">{totales.subsistemas}</span> subsistemas,{' '}
              <span className="text-alerta">0</span> completos,{' '}
              <span className="text-plata">{totales.subsistemasParciales}</span> parciales,{' '}
              <span className="text-oro">{totales.subsistemasEspecificados}</span> especificados.
            </p>
            <Link
              href="/federaciones"
              className="ml-auto inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
            >
              Ver detalle <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ENTREGAS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="rotulo">Evidencia nueva · entrega {entregas.meta.fecha}</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                {entregas.meta.entrega}
              </h2>
            </div>
            <Link
              href="/entregas"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
            >
              Inventario y SHA-256 <span aria-hidden="true">→</span>
            </Link>
          </div>

          <blockquote className="mt-8 max-w-3xl border-l-2 border-teal pl-6">
            <p className="text-lg leading-relaxed text-plata text-pretty">
              «{entregas.meta.dictamen}»
            </p>
            <footer className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Dictamen de la entrega · {entregas.meta.fecha}
            </footer>
          </blockquote>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {entregas.paquetes.map((p) => (
              <div key={p.id} className="flex flex-col border border-linea bg-background p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold tracking-tight text-balance">{p.titulo}</h3>
                  <EvidenciaTicks nivel={p.nivel} etiqueta />
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-plata text-pretty">{p.resumen}</p>
                <dl className="mt-4 grid gap-1.5 border-t border-linea pt-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  <div className="flex gap-3">
                    <dt className="w-20 shrink-0">SHA-256</dt>
                    <dd className="break-all text-plata">{p.sha256}</dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-20 shrink-0">Reproducido</dt>
                    <dd className="text-plata">{p.verificadoHub.length} hechos comprobados en local</dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-20 shrink-0">Sin comprobar</dt>
                    <dd className="text-plata">{p.noVerificado.length} frentes declarados</dd>
                  </div>
                </dl>
                <Link
                  href={`/entregas#${p.id}`}
                  className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-teal hover:text-foreground"
                >
                  Ver detalle <span aria-hidden="true">→</span>
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 border border-alerta/40 bg-alerta/5 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-3xl text-sm leading-relaxed text-plata">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-alerta">
                Aviso ·{' '}
              </span>
              {entregas.meta.avisoSeguridad}
            </p>
            <Link
              href="/entregas"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
            >
              Leer la entrega <span aria-hidden="true">→</span>
            </Link>
          </div>

          <p className="mt-4 max-w-4xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            {entregas.pendientes.length} pendientes declarados por la propia entrega: Isabella AI Genesis,
            heptafederación y sus siete dominios, runtimes multimodales duales, Hyper Core Turbo, HAAL,
            MD-X4 federado, CROWN obligatoria, autenticación multiusuario, RAG híbrido, Supabase,
            LATIDO-G con observabilidad, BookPI con preservación externa, frontend y XR.
          </p>
        </div>
      </section>

      {/* TABLA DE FUNCIONES */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Las {totales.funciones} funciones, una por una</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Inventario versionado
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Cada fila trae el estado declarado y la evidencia que lo respalda. Filtra por estado o
            por área del sistema.
          </p>
          <div className="mt-8">
            <FuncionesTabla funciones={funciones.funciones} />
          </div>
        </div>
      </section>

      {/* VERIFICACIÓN */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="rotulo">Cómo se verifica</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Comandos que el repositorio declara
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                La presencia de archivos de prueba no equivale a resultado PASS del SHA actual. Estos
                son los comandos que el README pide ejecutar contra el SHA candidato antes de
                afirmar que CI o producción están validados.
              </p>
              <ul className="mt-6 rejilla">
                {COMANDOS.map((c) => (
                  <li key={c} className="bg-background px-4 py-2.5 font-mono text-[12px] text-plata">
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="rotulo">Lo que este hub no afirma</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Límites explícitos
              </h2>
              <ul className="mt-6 grid gap-3">
                {[
                  'Despliegue productivo verificado.',
                  'Migraciones aplicadas en producción.',
                  'Auditoría externa cerrada o «cero deuda».',
                  'Seguridad completa o cumplimiento certificado.',
                  'Respaldo institucional, revisión por pares o acreditación académica.',
                  'Operación federada distribuida con consenso, Kafka o Kubernetes.',
                ].map((t) => (
                  <li key={t} className="flex gap-3 border-b border-linea pb-3 text-sm text-muted-foreground">
                    <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-oro" />
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Fuente: {funciones.meta.fuente} ·{' '}
                <a
                  href={funciones.meta.fuenteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-plata underline decoration-linea-fuerte underline-offset-4 hover:text-teal"
                >
                  abrir en GitHub
                </a>
                . Federaciones: {federaciones.lecturas.trki.length} lecturas canónicas.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
