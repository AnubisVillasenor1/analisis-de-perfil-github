import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Archivo, IBM_Plex_Mono } from 'next/font/google'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-archivo',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
})

export const metadata: Metadata = {
  title: {
    default: 'TAMV ONLINE NETWORK — Hub unificado del ecosistema',
    template: '%s · TAMV ONLINE NETWORK',
  },
  description:
    'Hub unificado del ecosistema TAMV (propiedad de Edwin Oswaldo Castillo Trejo / Anubis Villaseñor) a partir de los perfiles públicos de GitHub OsoPanda1 y AnubisVillasenor1: 27 proyectos, 7 federaciones, 24 subsistemas TRKI, 57 funciones y corpus local de evidencia.',
  generator: 'v0.app',
  keywords: [
    'TAMV Online Network',
    'OsoPanda1',
    'AnubisVillasenor1',
    'Edwin Oswaldo Castillo Trejo',
    'Anubis Villaseñor',
    'Isabella Villaseñor AI',
    'RDM Digital Hub',
    'Real del Monte',
    'gobernanza de IA',
    'ciencia abierta',
  ],
  openGraph: {
    title: 'TAMV ONLINE NETWORK — Hub unificado del ecosistema',
    description:
      'Un solo ecosistema TAMV unificado: perfiles, proyectos, federaciones, Isabella, inventario literal y corpus local. Propiedad exclusiva de Edwin Oswaldo Castillo Trejo (Anubis Villaseñor).',
    type: 'website',
    locale: 'es_MX',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0b0d11',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${archivo.variable} ${plexMono.variable} bg-background`}>
      <body className="min-h-screen antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-teal focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:text-primary-foreground"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido">{children}</main>
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
