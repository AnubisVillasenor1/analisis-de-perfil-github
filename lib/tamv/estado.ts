import { CONTRATO, abrirDb, dbConfigurada, verificarLedger } from './core'
import { HttpError } from './errores'
import { metricasLatido } from './latido'
import {
  BACKENDS_SONIC,
  NOTA_AUTH,
  NOTA_PERSISTENCIA,
  NOTA_SONIC,
  PENDIENTES_NUCLEO,
  PIEZAS,
} from './registro'
import type { EstadoNucleo } from './tipos'

/** Agregado de sólo lectura para el hub. No expone expedientes, consentimientos ni textos. */
export function estadoNucleo(): EstadoNucleo {
  const tokenConfigurado = Boolean((process.env.TAMV_ADMIN_TOKEN ?? '').trim())
  const configurada = dbConfigurada()

  const estado: EstadoNucleo = {
    nombre: 'Núcleo ejecutable TAMV',
    contrato: CONTRATO,
    generado: new Date().toISOString(),
    runtime: {
      node: process.version,
      entorno: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? 'desconocido',
    },
    persistencia: {
      variable: 'TAMV_DB',
      configurada,
      motor: 'sqlite (node:sqlite)',
      estado: configurada ? 'error' : 'sin_configurar',
      conteos: null,
      detalle: null,
      nota: NOTA_PERSISTENCIA,
    },
    auth: {
      variable: 'TAMV_ADMIN_TOKEN',
      configurada: tokenConfigurado,
      esquema: 'bearer_token_admin',
      multiusuario: false,
      nota: NOTA_AUTH,
    },
    ledger: null,
    sonic: {
      backends: BACKENDS_SONIC,
      generacion: 'pendiente',
      ingesta: 'operativa',
      nota: NOTA_SONIC,
    },
    piezas: PIEZAS,
    pendientes: PENDIENTES_NUCLEO,
  }

  if (!configurada) return estado

  try {
    const db = abrirDb()
    const metricas = metricasLatido()
    const verificacion = verificarLedger(db)
    estado.persistencia = {
      ...estado.persistencia,
      estado: 'operativa',
      conteos: {
        records: metricas.records,
        ledger: metricas.audit_entries,
        consent: metricas.consents,
        sonic_jobs: metricas.sonic_jobs,
        sonic_assets: metricas.sonic_assets,
      },
    }
    estado.ledger = verificacion
  } catch (error) {
    const noSoportada = error instanceof HttpError && /motor distinto/i.test(error.detail)
    estado.persistencia = {
      ...estado.persistencia,
      estado: noSoportada ? 'no_soportada' : 'error',
      detalle:
        error instanceof HttpError ? error.detail : 'No se pudo abrir o leer la base TAMV_DB.',
    }
  }

  return estado
}
