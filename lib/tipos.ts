export type Madurez = 'core' | 'active' | 'alpha'

export interface Proyecto {
  slug: string
  titulo: string
  subtitulo: string
  descripcion: string
  limites: string
  madurez: Madurez
  categoria: string
  urlFuente: string | null
  verificacion: string
}

export interface Topico {
  slug: string
  titulo: string
  area: string
  pregunta: string
  formato: string
  colaboradores: string
  modos: string[]
  estado: string
}

export interface Ecosistema {
  meta: {
    titulo: string
    fuente: string
    fuenteUrl: string
    corte: string
    nota: string
    total: number
    madurez: Record<Madurez, number>
  }
  proyectos: Proyecto[]
  topicos: Topico[]
  fundador: {
    nombre: string
    rol: string
    afiliacion: string
    orcid: string
    isni: string
    lineas: string[]
    verificacion: string
  }
}

export interface FederacionIsabella {
  id: string
  nombre: string
  responsabilidad: string
  enRepo: string
}

export interface FederacionTrki {
  id: string
  nombre: string
  foco: string
}

export interface Subsistema {
  id: string
  nombre: string
  federacion: string
  plano: string
  responsabilidad: string
  estado: 'specified' | 'partial' | 'implemented' | 'not_implemented'
  mapeo: string
}

export interface Federaciones {
  meta: {
    fuente: string
    fuenteUrl: string
    corte: string
    estadoTrki: Record<string, number>
  }
  lecturas: { isabella: FederacionIsabella[]; trki: FederacionTrki[] }
  relaciones: string[]
  subsistemas: Subsistema[]
  cadena: string[]
  principio: string
  objetivoNoImplementado: string[]
}

export interface Funcion {
  area: string
  funcion: string
  estado: string
  evidencia: string
}

export interface Funciones {
  meta: {
    titulo: string
    fuente: string
    fuenteUrl: string
    corte: string
    total: number
    conteo: Record<string, number>
    nota?: string
  }
  funciones: Funcion[]
}

export interface HechoVerificado {
  hecho: string
  resultado: string
}

export interface PaqueteEntrega {
  id: string
  titulo: string
  nombreArchivo: string
  url: string
  zip: string
  sha256: string
  bytes: number
  archivos: number
  archivosFuente?: number
  version: string
  lenguaje: string
  resumen: string
  contenido: string[]
  declaradoValidado: string[]
  declaradoNoComprobado: string[]
  verificadoHub: HechoVerificado[]
  noVerificado: string[]
  avisos: string[]
  nivel: 0 | 1 | 2 | 3
  nivelNota: string
  aplicaA: string[]
}

export interface EntregaProyecto {
  slug: string
  nota: string
}

export interface Entregas {
  meta: {
    titulo: string
    entrega: string
    fecha: string
    corte: string
    regla: string
    dictamen: string
    avisoSeguridad: string
    nota: string
  }
  verificacion: {
    fecha: string
    entorno: string
    metodo: string
    nota: string
  }
  paquetes: PaqueteEntrega[]
  pendientes: string[]
  aplicaA: {
    proyectos: EntregaProyecto[]
    federaciones: string
    isabella: string
  }
}

export interface Repo {
  nombre: string
  lenguaje: string
  mb: number
  fork: boolean
  push: string
  creado: string
  descripcion: string
  estrellas: number
  tema: string
}

export interface Destacado {
  nombre: string
  rol: string
  nota: string
  lenguaje: string
  mb: number
  push: string
  url: string
}

export interface Perfil {
  usuario: {
    login: string
    nombre: string
    empresa: string
    ubicacion: string
    blog: string
    bio: string
    creado: string
    reposPublicos: number
    gists: number
  }
  metricas: {
    repos: number
    propios: number
    forks: number
    tamanoMB: number
    conDescripcion: number
    estrellas: number
    porLenguaje: Record<string, number>
    porAnio: Record<string, number>
    porTema: Record<string, number>
    eraTelegram: number
    eraTamv: number
  }
  destacados: Destacado[]
  repos: Repo[]
}
