import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-linea">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">TAMV Online Network</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Tecnología Avanzada Mexicana Versátil. Hub de lectura y unificación del ecosistema a
            partir de los perfiles públicos de{' '}
            <a
              href="https://github.com/OsoPanda1"
              target="_blank"
              rel="noreferrer"
              className="text-plata underline decoration-linea-fuerte underline-offset-4 hover:text-teal"
            >
              OsoPanda1
            </a>{' '}
            y{' '}
            <a
              href="https://github.com/AnubisVillasenor1"
              target="_blank"
              rel="noreferrer"
              className="text-plata underline decoration-linea-fuerte underline-offset-4 hover:text-teal"
            >
              AnubisVillasenor1
            </a>
            .
          </p>
          <p className="mt-4 max-w-sm font-mono text-[10px] leading-relaxed text-muted-foreground">
            Propiedad exclusiva de Edwin Oswaldo Castillo Trejo (Anubis Villaseñor). Sin socios,
            copropietarios ni cesionarios.
          </p>
        </div>

        <nav aria-label="Secciones del hub">
          <p className="rotulo">Secciones</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/perfil" className="text-plata hover:text-teal">Perfiles y análisis</Link></li>
            <li><Link href="/ecosistema" className="text-plata hover:text-teal">Ecosistema · 27 proyectos</Link></li>
            <li><Link href="/federaciones" className="text-plata hover:text-teal">Federaciones F1–F7</Link></li>
            <li><Link href="/isabella" className="text-plata hover:text-teal">Isabella · IA gobernada</Link></li>
            <li><Link href="/inventario" className="text-plata hover:text-teal">Inventario y especificación</Link></li>
            <li><Link href="/corpus" className="text-plata hover:text-teal">Corpus local</Link></li>
            <li><Link href="/estado" className="text-plata hover:text-teal">Estado y evidencia</Link></li>
          </ul>
        </nav>

        <div>
          <p className="rotulo">Fuentes</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href="https://github.com/OsoPanda1/desarrollo-tamv-online-network" target="_blank" rel="noreferrer" className="text-plata hover:text-teal">
                desarrollo-tamv-online-network
              </a>
            </li>
            <li>
              <a href="https://github.com/OsoPanda1/isabella-s-core-intelligence" target="_blank" rel="noreferrer" className="text-plata hover:text-teal">
                isabella-s-core-intelligence
              </a>
            </li>
            <li>
              <a href="https://github.com/OsoPanda1/ISABELLA-VERSION-TERMINUS-V6" target="_blank" rel="noreferrer" className="text-plata hover:text-teal">
                ISABELLA-VERSION-TERMINUS-V6
              </a>
            </li>
            <li>
              <a href="https://github.com/AnubisVillasenor1" target="_blank" rel="noreferrer" className="text-plata hover:text-teal">
                Perfil AnubisVillasenor1
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-linea">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 font-mono text-[11px] leading-relaxed text-muted-foreground sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>
            Titularidad: Edwin Oswaldo Castillo Trejo (Anubis Villaseñor). Código presente ≠ integrado ≠ probado ≠ en producción.
            Este hub cita el estado declarado en cada fuente; no certifica despliegue ni revisión independiente.
          </p>
          <p className="shrink-0 text-plata/70">Corte de datos · 26 dic 2026</p>
        </div>
      </div>
    </footer>
  )
}
