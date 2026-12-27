'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const NAV = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/perfil', etiqueta: 'Perfiles' },
  { href: '/ecosistema', etiqueta: 'Ecosistema' },
  { href: '/federaciones', etiqueta: 'Federaciones' },
  { href: '/isabella', etiqueta: 'Isabella' },
  { href: '/inventario', etiqueta: 'Inventario' },
  { href: '/corpus', etiqueta: 'Corpus local' },
  { href: '/nucleo', etiqueta: 'Núcleo' },
  { href: '/estado', etiqueta: 'Estado' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [abierto, setAbierto] = useState(false)

  useEffect(() => {
    setAbierto(false)
  }, [pathname])

  const activo = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-50 border-b border-linea bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="TAMV ONLINE NETWORK — inicio">
          <span className="flex h-8 w-8 items-center justify-center border border-teal/60 font-mono text-[11px] font-semibold tracking-tight text-teal">
            T4
          </span>
          <span className="leading-none">
            <span className="block text-[15px] font-semibold tracking-tight">TAMV ONLINE</span>
            <span className="rotulo block text-[10px] tracking-[0.22em] text-muted-foreground">
              Hub unificado
            </span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={activo(item.href) ? 'page' : undefined}
              className={`px-3 py-2 font-mono text-[12px] uppercase tracking-[0.12em] transition-colors ${
                activo(item.href)
                  ? 'text-teal'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.etiqueta}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="nav-movil"
          className="flex h-9 items-center gap-2 border border-linea-fuerte px-3 font-mono text-[11px] uppercase tracking-[0.14em] text-plata md:hidden"
        >
          {abierto ? 'Cerrar' : 'Menú'}
        </button>
      </div>

      {abierto && (
        <nav
          id="nav-movil"
          aria-label="Navegación principal móvil"
          className="border-t border-linea bg-background px-5 pb-4 md:hidden"
        >
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={activo(item.href) ? 'page' : undefined}
                  className={`flex items-center justify-between border-b border-linea py-3 font-mono text-[12px] uppercase tracking-[0.12em] ${
                    activo(item.href) ? 'text-teal' : 'text-plata'
                  }`}
                >
                  {item.etiqueta}
                  <span aria-hidden="true" className="text-muted-foreground">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
