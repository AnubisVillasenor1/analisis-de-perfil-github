import type { Metadata } from 'next'
import Link from 'next/link'
import { NucleoConsola } from '@/components/nucleo-consola'
import { manifiesto } from '@/lib/nucleo/corpus-adaptado.mjs'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Núcleo ejecutable',
  description:
    'Consola funcional del núcleo TAMV: contratos MD-X4, federación, RDM-TOS, ISA-API, MSR/BookPI, gobernanza y 58 archivos de código real adaptados del corpus local.',
}

export default function NucleoPage() {
  const m = manifiesto()
  return (
    <>
      <section className="border-b border-linea">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-12 sm:px-8 lg:pt-16">
          <p className="rotulo">Ejecución funcional · núcleo local</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
            Núcleo ejecutable
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-plata text-pretty">
            Módulos con código real que puede ejecutar y verificar aquí mismo: contratos firmados,
            federación con circuit breaker, expedientes RDM-TOS, ISA-API con heartbeat, grafo causal
            BookPI, gates de gobernanza y {m.total} archivos funcionales incorporados del corpus local.
          </p>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
            Titularidad exclusiva: Edwin Oswaldo Castillo Trejo (Anubis Villaseñor) ·{' '}
            {m.porCategoria?.typescript ?? 0} TypeScript · {m.porCategoria?.python ?? 0} Python ·{' '}
            {m.porCategoria?.sql ?? 0} SQL ·{' '}
            <Link href="/inventario" className="text-teal underline underline-offset-4">
              ver inventario
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <NucleoConsola />
      </section>
    </>
  )
}
