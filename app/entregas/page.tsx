import type { Metadata } from 'next'
import Link from 'next/link'
import { PaqueteEntregaCard } from '@/components/paquete-entrega'
import { entregas, totales } from '@/lib/datos'

export const metadata: Metadata = {
  title: 'Entregas técnicas',
  description:
    'Inventario trazable de la entrega TAMV ONLINE NETWORK del 26 de diciembre de 2026: dos paquetes Python con URL, SHA-256, lo verificado en local y lo que sigue sin comprobar.',
}

const archivosZip = entregas.paquetes.reduce((acc, p) => acc + p.archivos, 0)

export default function EntregasPage() {
  const { meta, verificacion, paquetes, pendientes } = entregas

  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Registro de entregas · corte {meta.corte}</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Entregas técnicas
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-plata text-pretty">
            {meta.entrega}
          </p>

          <blockquote className="mt-8 max-w-3xl border-l-2 border-teal pl-6">
            <p className="text-lg leading-relaxed text-plata text-pretty sm:text-xl">
              «{meta.dictamen}»
            </p>
            <footer className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Dictamen de la entrega · {meta.fecha}
            </footer>
          </blockquote>

          <p className="mt-6 max-w-3xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            {meta.nota}
          </p>
        </div>
      </section>

      {/* CIFRAS */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <dl className="rejilla sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: 'Paquetes recibidos', v: paquetes.length, n: 'ZIP con URL y SHA-256', t: 'text-foreground' },
              { k: 'Archivos en los ZIP', v: archivosZip, n: 'incluye cachés del entorno del autor', t: 'text-foreground' },
              { k: 'Verificados en local', v: paquetes.filter((p) => p.nivel === 2).length, n: 'nivel máximo atribuido: E2', t: 'text-teal' },
              { k: 'En producción', v: totales.entregasEnProduccion, n: 'ninguno verificado en entorno real', t: 'text-oro' },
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

      {/* AVISO DE SEGURIDAD */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <div className="flex flex-col gap-3 border border-alerta/40 bg-alerta/5 p-6 sm:flex-row sm:items-start sm:gap-5">
            <span
              aria-hidden="true"
              className="mt-1 inline-flex shrink-0 border border-alerta px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-alerta"
            >
              Aviso
            </span>
            <div>
              <p className="text-base font-medium leading-relaxed text-foreground text-pretty">
                {meta.avisoSeguridad}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                El paquete no implementa autenticación multiusuario, roles verificados ni aislamiento de
                permisos. La evaluación de gobernanza es informativa y no bloquea las mutaciones. Este
                hub no despliega el servicio ni lo expone en ninguna ruta.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PAQUETES */}
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="rotulo">Inventario de paquetes · {paquetes.length}</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Los dos ZIP, uno por uno
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Para cada paquete se conserva la URL de descarga, el SHA-256 del ZIP, lo que el texto de la
            entrega declara y lo que el hub pudo reproducir por su cuenta.
          </p>
          <p className="mt-3 max-w-2xl font-mono text-[11px] leading-relaxed text-muted-foreground">
            Método · {verificacion.metodo} Entorno: {verificacion.entorno}. {verificacion.nota}
          </p>

          <div className="mt-10 grid gap-8">
            {paquetes.map((p) => (
              <PaqueteEntregaCard key={p.id} paquete={p} />
            ))}
          </div>
        </div>
      </section>

      {/* PENDIENTES */}
      <section className="border-b border-linea bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="rotulo text-oro">Pendientes declarados</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Lo que la entrega no sustituye
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                El texto de la entrega enumera estos frentes como trabajo pendiente. Ninguno se
                atribuye a los dos paquetes, y este hub no eleva su nivel de evidencia por su
                presencia en la lista.
              </p>
            </div>
            <ul className="rejilla sm:grid-cols-2">
              {pendientes.map((p) => (
                <li
                  key={p}
                  className="flex items-start gap-3 bg-background p-4 text-sm leading-relaxed text-plata"
                >
                  <span aria-hidden="true" className="mt-1.5 h-[5px] w-[7px] shrink-0 bg-oro" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ALCANCE */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="rotulo">Alcance en este hub</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Evidencia registrada, código no portado
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                El código Python de ambos paquetes no se copia a rutas de Next.js ni se ejecuta en
                producción. Sólo se registran los hechos comprobados: la API y sus skills, tools y
                ledger local; la biblioteca de audio con sus pruebas unitarias. Todo lo demás sigue
                en el nivel que tenía.
              </p>
              <Link
                href="/estado"
                className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-teal hover:text-foreground"
              >
                Ver el registro de funciones <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="border border-linea bg-background p-6">
              <p className="rotulo">Escala aplicada</p>
              <ul className="mt-4 grid gap-3">
                {[
                  'E0 · Especificado: documentado o contratado, sin implementación verificable.',
                  'E1 · En código: presente, con pruebas automatizadas o sin recorrido completo.',
                  'E2 · Probado local: el hub lo ejecutó en su sandbox o con pruebas automatizadas.',
                  'E3 · Producción: no se atribuye a ninguna de las dos entregas.',
                ].map((t) => (
                  <li key={t} className="border-b border-linea pb-3 font-mono text-[12px] leading-relaxed text-plata last:border-b-0">
                    {t}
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
