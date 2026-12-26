import { ESCALA_EVIDENCIA, MADUREZ, type NivelEvidencia } from '@/lib/datos'
import type { Madurez } from '@/lib/tipos'

const RELLENO: Record<NivelEvidencia, string> = {
  0: 'bg-oro',
  1: 'bg-plata',
  2: 'bg-teal',
  3: 'bg-teal',
}

const TEXTO: Record<NivelEvidencia, string> = {
  0: 'text-oro',
  1: 'text-plata',
  2: 'text-teal',
  3: 'text-teal',
}

export function EvidenciaTicks({
  nivel,
  etiqueta = false,
  className = '',
}: {
  nivel: NivelEvidencia
  etiqueta?: boolean
  className?: string
}) {
  const e = ESCALA_EVIDENCIA[nivel]
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden="true" className="flex items-center gap-[3px]">
        {ESCALA_EVIDENCIA.map((s) => (
          <span
            key={s.nivel}
            className={`h-[5px] w-[7px] ${s.nivel <= nivel ? RELLENO[nivel] : 'bg-linea-fuerte'}`}
          />
        ))}
      </span>
      {etiqueta && (
        <span className={`font-mono text-[10px] uppercase tracking-[0.12em] ${TEXTO[nivel]}`}>
          {e.codigo} · {e.nombre}
        </span>
      )}
      <span className="sr-only">
        Evidencia {e.codigo}: {e.nombre}
      </span>
    </span>
  )
}

const ESTILO_MADUREZ: Record<Madurez, string> = {
  core: 'border-foreground/40 text-foreground',
  active: 'border-teal/50 text-teal',
  alpha: 'border-oro/45 text-oro',
}

export function EtiquetaMadurez({ madurez, className = '' }: { madurez: Madurez; className?: string }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-[3px] font-mono text-[10px] uppercase tracking-[0.16em] ${ESTILO_MADUREZ[madurez]} ${className}`}
    >
      {MADUREZ[madurez].etiqueta}
    </span>
  )
}

export function EscalaEvidencia() {
  return (
    <ol className="rejilla overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
      {ESCALA_EVIDENCIA.map((e) => (
        <li key={e.nivel} className="bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <span className={`font-mono text-[11px] uppercase tracking-[0.16em] ${TEXTO[e.nivel as NivelEvidencia]}`}>
              {e.codigo}
            </span>
            <EvidenciaTicks nivel={e.nivel as NivelEvidencia} />
          </div>
          <p className="mt-3 text-sm font-semibold tracking-tight">{e.nombre}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{e.detalle}</p>
        </li>
      ))}
    </ol>
  )
}
