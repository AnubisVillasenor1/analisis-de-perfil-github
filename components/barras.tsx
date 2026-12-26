export interface ItemBarra {
  etiqueta: string
  valor: number
  tono?: string
}

/** Medidor de barras horizontal. Los valores son siempre texto visible: no depende del color. */
export function Barras({ items, maximo }: { items: ItemBarra[]; maximo?: number }) {
  const tope = maximo ?? Math.max(...items.map((i) => i.valor), 1)
  return (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li
          key={item.etiqueta}
          className="grid grid-cols-[minmax(0,8.5rem)_1fr_2.25rem] items-center gap-4"
        >
          <span className="truncate font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            {item.etiqueta}
          </span>
          <span className="h-1.5 w-full bg-linea" aria-hidden="true">
            <span
              className={`block h-full ${item.tono ?? 'bg-teal'}`}
              style={{ width: `${Math.max((item.valor / tope) * 100, 1.5)}%` }}
            />
          </span>
          <span className="text-right font-mono text-xs text-plata">{item.valor}</span>
        </li>
      ))}
    </ul>
  )
}
