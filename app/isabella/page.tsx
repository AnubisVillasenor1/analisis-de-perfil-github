import type { Metadata } from 'next'
import Link from 'next/link'
import { entregas, federaciones } from '@/lib/datos'

export const metadata: Metadata = {
  title: 'Isabella Villaseñor AI',
  description:
    'Isabella como sistema federado de IA gobernada: motor cognitivo nativo, TINA fail-closed, BookPI, MLOps y los subsistemas C.R.O.W.N.',
}

const RECORRIDO_COGNITIVO = [
  'entrada',
  'normalización',
  'comprensión',
  'planificación',
  'razonamiento',
  'decisión',
  'salida',
]

const RECORRIDO_OPERATIVO = [
  'decisión',
  'validación',
  'políticas',
  'seguridad',
  'orquestación',
  'ejecución',
  'auditoría',
]

const SUBSISTEMAS = [
  {
    nombre: 'NODO',
    rol: 'Multi-Provider Adapter Layer',
    ruta: 'src/lib/nodo/provider.ts',
    texto:
      'Router multi-proveedor con cadena de fallback, health checks automáticos y métricas por proveedor. Normaliza mensajes, herramientas y respuestas.',
  },
  {
    nombre: 'PRISMA',
    rol: 'Skill Registry',
    ruta: 'src/lib/prisma/index.ts',
    texto:
      'Registro extensible de habilidades con riesgo y ciclo de vida (activa, obsoleta, archivada, fijada). Incluye memoria, búsqueda web, análisis de código, política y territorio.',
  },
  {
    nombre: 'MEMORIA',
    rol: 'Session Memory',
    ruta: 'src/lib/memoria/index.ts',
    texto:
      'Memoria con búsqueda full-text por ámbitos (turno, sesión, proyecto, territorial, histórico), niveles de sensibilidad y tiempo de vida para evicción.',
  },
  {
    nombre: 'ESCUDO',
    rol: 'Security Perimeter',
    ruta: 'src/lib/escudo/index.ts',
    texto:
      'Autorización en cascada: autenticación, permisos, límite de tasa y aprobación requerida, con registro de eventos de auditoría.',
  },
  {
    nombre: 'TEMA',
    rol: 'Skin Engine',
    ruta: 'src/lib/tema/index.ts',
    texto:
      'Motor de pieles tipadas. La paleta declarada Isabella Platinum va de azul marino y petróleo a platino, perla, terracota y cobre.',
  },
]

const MLOPS = [
  'Registro gobernado con AIBOM SPDX 3.0 firmado con Ed25519',
  'Promoción de modelos con quórum heptafederado F1–F7',
  'Detección de drift KS / PSI / MMD con cuarentena automática',
  'Cola durable con leases, fencing y dead-letter',
  'Inferencia gobernada con ecuación ALLOW y recibos encadenados',
  'Marca de agua criptográfica ILWP para documentos y su verificación',
  'Compuerta SVP de ejecución y auditoría estática AST',
]

const TINA = [
  ['Riesgo mínimo por acción', 'write / publish → high · transfer / delete / execute y acciones desconocidas → critical'],
  ['Elevar, nunca reducir', 'el cliente puede subir el riesgo declarado; nunca bajarlo del mínimo'],
  ['Compuerta fail-closed', 'ante duda no autoriza y nunca concede efectos secundarios'],
  ['Razón de Estado Digital', 'riesgo = impacto (1–5) × probabilidad (0–1) · prioridad = beneficio − costo − riesgo'],
  ['Credencial visible', 'una operación que parece contener una credencial se bloquea'],
  ['Ejecución', 'la etapa de ejecución siempre responde no_ejecutada'],
]

export default function IsabellaPage() {
  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">isabella-s-core-intelligence · isabella-ai-tina · terminus v6</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[0.98] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Isabella Villaseñor AI
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-plata text-pretty">
            Un runtime con gobernanza determinista que orquesta modelos externos. El repositorio lo
            dice sin adornos: no es un chatbot, no es un modelo fundacional propio y no decide sola.
          </p>
          <p className="mt-4 max-w-3xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            TINA — Trusted Intelligence, Native &amp; Adaptive · FGAIS, sistema federado de IA
            gobernada · C.R.O.W.N., terminal cognitivo v5
          </p>
        </div>
      </section>

      {/* ES / NO ES */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="rejilla md:grid-cols-2">
            <div className="bg-background p-7">
              <h2 className="rotulo text-teal">Qué es</h2>
              <ul className="mt-5 grid gap-3">
                {[
                  'Runtime web operativo y sistema federado de IA gobernada.',
                  'Gobernanza determinista, memoria jerárquica y orquestación de LLM externos.',
                  'Módulos y rutas reales en el monorepo: política, capability gate, SVP, auditoría estática, AIBOM, drift y MLOps.',
                  'Motor cognitivo nativo Choice / Noul / Score con hash canónico verificable.',
                  'TINA: clasifica la acción antes de evaluar la política.',
                  'BookPI: registro de evidencias con digest SHA-256 y adaptador PostgreSQL append-only.',
                ].map((t) => (
                  <li key={t} className="flex gap-3 border-b border-linea pb-3 text-sm leading-relaxed text-plata last:border-b-0">
                    <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-teal" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-background p-7">
              <h2 className="rotulo text-oro">Qué no es</h2>
              <ul className="mt-5 grid gap-3">
                {[
                  'Un modelo fundacional propio entrenado.',
                  'Un chatbot.',
                  'Conciencia, autonomía jurídica ni autoridad propia.',
                  'Un sistema multimodal conectado en la API web.',
                  'Operación productiva verificada: la persistencia de BookPI sigue pendiente de aplicar y validar la migración 0065.',
                ].map((t) => (
                  <li key={t} className="flex gap-3 border-b border-linea pb-3 text-sm leading-relaxed text-muted-foreground last:border-b-0">
                    <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-oro" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* DOBLE RECORRIDO */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Doble recorrido</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Una decisión se recorre dos veces: para pensar y para responder
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {[
              { titulo: 'Recorrido cognitivo', pasos: RECORRIDO_COGNITIVO, color: 'border-teal' },
              { titulo: 'Recorrido operativo', pasos: RECORRIDO_OPERATIVO, color: 'border-oro' },
            ].map((r) => (
              <div key={r.titulo} className="border border-linea bg-background p-6">
                <h3 className="rotulo">{r.titulo}</h3>
                <ol className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-3">
                  {r.pasos.map((paso, i) => (
                    <li key={paso} className="flex items-center gap-2">
                      <span
                        className={`border-l-2 ${r.color} bg-panel px-3 py-1.5 font-mono text-[12px] text-plata`}
                      >
                        {paso}
                      </span>
                      {i < r.pasos.length - 1 && (
                        <span aria-hidden="true" className="font-mono text-muted-foreground/60">
                          →
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            El recorrido operativo es la <Link href="/federaciones" className="text-teal underline decoration-teal/40 underline-offset-4">cadena obligatoria</Link>{' '}
            completa: autenticación, ámbitos de inquilino, CROWN, consentimiento, riesgo, modo
            HyperCore, caché autorizada, recuperación, ejecución, Veritas, autorización final,
            recibo BookPI/MSR y entrega.
          </p>
        </div>
      </section>

      {/* TINA */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="rotulo">TINA · política determinista fail-closed</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance">
                El riesgo se clasifica antes de evaluar
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                TINA es la capa que decide si una acción puede siquiera evaluarse. Es determinista y
                falla cerrada: si no puede clasificar, no concede. Sus reglas están en{' '}
                <code className="font-mono text-[12px] text-plata">lib/isabella/cognitive/tina-router.ts</code>.
              </p>
            </div>

            <dl className="border-t border-linea">
              {TINA.map(([k, v]) => (
                <div key={k} className="grid gap-1 border-b border-linea py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-teal">{k}</dt>
                  <dd className="font-mono text-[12px] leading-relaxed text-plata">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* SUBSISTEMAS CROWN */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Terminal Cognitivo C.R.O.W.N. · subsistemas</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Los subsistemas que sostienen la terminal
          </h2>

          <ul className="mt-10 rejilla sm:grid-cols-2 lg:grid-cols-3">
            {SUBSISTEMAS.map((s) => (
              <li key={s.nombre} className="flex flex-col bg-background p-6">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal">
                  {s.nombre}
                </span>
                <h3 className="mt-2 text-lg font-semibold tracking-tight">{s.rol}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{s.texto}</p>
                <code className="mt-4 block border-t border-linea pt-3 font-mono text-[11px] text-plata/80">
                  {s.ruta}
                </code>
              </li>
            ))}
            <li className="flex flex-col bg-background p-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-oro">
                TAMVKernel
              </span>
              <h3 className="mt-2 text-lg font-semibold tracking-tight">Federación y eventos</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                FederationBus, eventos cívicos y EventStore: el bus sobre el que las siete
                federaciones intercambian hechos y quedan registrados.
              </p>
              <code className="mt-4 block border-t border-linea pt-3 font-mono text-[11px] text-plata/80">
                src/lib/tamv/
              </code>
            </li>
          </ul>
        </div>
      </section>

      {/* MLOPS */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="rotulo">Isabella ML · MLOps gobernado</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance">
                Un modelo no entra a producción porque se vea bien
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Registro, evaluación, drift y promoción son rutas del monorepo. El repositorio las
                marca como implementadas con pruebas automatizadas o pendientes de configurar un
                servicio externo; ninguna como producción verificada.
              </p>
              <Link
                href="/estado"
                className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
              >
                Ver el estado por función <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ul className="rejilla sm:grid-cols-2">
              {MLOPS.map((m) => (
                <li key={m} className="flex items-start gap-3 bg-background p-4 text-sm leading-relaxed text-plata">
                  <span aria-hidden="true" className="mt-[9px] h-[5px] w-[7px] shrink-0 bg-teal" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ENTREGA v1.0 */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="rotulo text-teal">Entrega técnica v1.0 · {entregas.meta.fecha}</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Lo que la entrega añade a Isabella y lo que deja pendiente
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
                {entregas.aplicaA.isabella}
              </p>
              <Link
                href="/entregas"
                className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
              >
                Ver inventario y verificación <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="border border-linea bg-background p-6">
              <p className="rotulo">Superficie verificada en local</p>
              <dl className="mt-4 grid gap-4">
                <div className="border-b border-linea pb-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-teal">
                    Skills · 3
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-plata">
                    echo · extractive_summary · keywords. Deterministas, sin red y con{' '}
                    <code className="font-mono text-[12px]">model_used: false</code>.
                  </dd>
                </div>
                <div className="border-b border-linea pb-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-teal">
                    Tools · 3
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-plata">
                    sha256 · word_count · json_validate. Registro local sin acceso a red ni efectos.
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-oro">
                    Pendiente declarado
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Runtime cognitivo real de Isabella AI Genesis, RAG híbrido y memoria avanzada. La
                    entrega no sustituye al motor cognitivo nativo del monorepo.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* FUENTES */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <p className="rotulo">Repositorios de Isabella en el perfil</p>
          <ul className="mt-5 rejilla sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['isabella-s-core-intelligence', 'Terminal C.R.O.W.N. v5 · 26 MB'],
              ['ISABELLA-VERSION-TERMINUS-V6', 'Génesis Ω∞ · FGAIS · 59 MB'],
              ['isabella-ai-tina', 'Isabella AI Genesis · 56 MB'],
              ['isabella-s-genesis-ai', 'Workspace unificado · 6 MB'],
            ].map(([nombre, nota]) => (
              <li key={nombre} className="bg-background">
                <a
                  href={`https://github.com/OsoPanda1/${nombre}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-full flex-col p-5 transition-colors hover:bg-panel"
                >
                  <span className="font-mono text-[12px] text-teal">{nombre}</span>
                  <span className="mt-2 text-[13px] text-muted-foreground">{nota}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 font-mono text-[11px] leading-relaxed text-muted-foreground">
            Federaciones vigentes: {federaciones.lecturas.isabella.map((f) => `${f.id} ${f.nombre}`).join(' · ')}.
          </p>
        </div>
      </section>
    </>
  )
}
