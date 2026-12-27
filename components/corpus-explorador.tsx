'use client'

import { useMemo, useState } from 'react'
import type { ItemLocal } from '@/lib/tipos'

function humanBytes(bytes: number) {
  if (bytes < 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

export function CorpusExplorador({ items }: { items: ItemLocal[] }) {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todas')
  const [solo, setSolo] = useState<'todo' | 'dir' | 'file'>('todo')

  const categorias = useMemo(() => {
    const c = new Map<string, number>()
    items.forEach((i) => c.set(i.categoria, (c.get(i.categoria) ?? 0) + 1))
    return ['Todas', ...Array.from(c.keys()).sort((a, b) => (c.get(b) ?? 0) - (c.get(a) ?? 0))]
  }, [items])

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return items.filter((i) => {
      const cOk = categoria === 'Todas' || i.categoria === categoria
      const tOk = solo === 'todo' || i.kind === solo
      const qOk = q.length === 0 || `${i.name} ${i.ext} ${i.categoria}`.toLowerCase().includes(q)
      return cOk && tOk && qOk
    })
  }, [items, categoria, busqueda, solo])

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <label htmlFor="buscar-local" className="rotulo mb-2 block">Buscar en corpus local</label>
          <input
            id="buscar-local"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="isabella, docx, sql, patch…"
            className="h-10 w-full border border-linea bg-panel px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-teal focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="tipo-local" className="rotulo">Tipo</label>
          <select
            id="tipo-local"
            value={solo}
            onChange={(e) => setSolo(e.target.value as 'todo' | 'dir' | 'file')}
            className="h-10 border border-linea bg-panel px-3 text-sm text-foreground focus:border-teal focus:outline-none"
          >
            <option value="todo">Todo</option>
            <option value="dir">Carpetas</option>
            <option value="file">Archivos</option>
          </select>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {visibles.length} de {items.length}
          </p>
        </div>
      </div>

      <div role="group" aria-label="Filtrar por categoría" className="mt-4 flex flex-wrap gap-2">
        {categorias.map((t) => {
          const activo = categoria === t
          return (
            <button
              key={t}
              type="button"
              onClick={() => setCategoria(t)}
              aria-pressed={activo}
              className={`border px-2.5 py-1.5 font-mono text-[11px] tracking-[0.06em] transition-colors ${
                activo
                  ? 'border-teal bg-teal/10 text-teal'
                  : 'border-linea text-muted-foreground hover:border-linea-fuerte hover:text-foreground'
              }`}
            >
              {t}
            </button>
          )
        })}
      </div>

      <div className="mt-5 max-h-[34rem] overflow-auto border border-linea">
        <table className="w-full min-w-[44rem] border-collapse text-left">
          <caption className="sr-only">Inventario del corpus local de soporte TAMV</caption>
          <thead className="sticky top-0 z-10 bg-panel">
            <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-normal">Nombre</th>
              <th scope="col" className="px-4 py-3 font-normal">Categoría</th>
              <th scope="col" className="px-4 py-3 font-normal">Tipo</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Tamaño</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((r) => (
              <tr key={`${r.kind}-${r.name}`} className="border-t border-linea align-top hover:bg-panel">
                <td className="px-4 py-3 font-mono text-[12px] text-foreground break-all">{r.name}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-plata">{r.categoria}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-muted-foreground">
                  {r.kind === 'dir' ? 'Carpeta' : (r.ext || 'archivo')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[11px] text-muted-foreground">
                  {humanBytes(r.bytes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
