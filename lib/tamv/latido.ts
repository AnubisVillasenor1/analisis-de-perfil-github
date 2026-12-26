import { abrirDb } from './core'

export function metricasLatido() {
  const db = abrirDb()
  const contar = (tabla: string) => {
    const fila = db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number } | undefined
    return Number(fila?.n ?? 0)
  }
  return {
    records: contar('records'),
    audit_entries: contar('ledger'),
    consents: contar('consent'),
    sonic_jobs: contar('sonic_jobs'),
    sonic_assets: contar('sonic_assets'),
    metrics_type: 'database_counts_only',
  }
}
