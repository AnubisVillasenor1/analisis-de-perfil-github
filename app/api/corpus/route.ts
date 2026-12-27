import { NextResponse } from 'next/server'
import { localCorpus } from '@/lib/datos'

export const dynamic = 'force-static'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const q = (url.searchParams.get('q') || '').trim().toLowerCase()
  const categoria = url.searchParams.get('categoria') || ''
  const kind = url.searchParams.get('kind') || ''
  const limite = Math.min(500, Math.max(1, Number(url.searchParams.get('limite') || 100)))

  const filtrados = localCorpus.items.filter((i) => {
    if (categoria && i.categoria !== categoria) return false
    if (kind && i.kind !== kind) return false
    if (q && !`${i.name} ${i.ext} ${i.categoria}`.toLowerCase().includes(q)) return false
    return true
  })

  return NextResponse.json({
    total: localCorpus.meta.total,
    coincide: filtrados.length,
    categorias: Object.keys(localCorpus.meta.porCategoria),
    items: filtrados.slice(0, limite),
    nota: 'Índice de evidencia local del corpus; no se exponen contenidos de archivos ni rutas absolutas.',
  })
}
