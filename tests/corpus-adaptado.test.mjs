import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { ADAPTADOS, manifiesto, ejecutarAdaptado } from '../lib/nucleo/corpus-adaptado.mjs'

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)))

test('manifiesto: 47 archivos adaptados e integridad SHA-256 verificable', () => {
  const m = manifiesto()
  assert.ok(m.total >= 47)
  assert.equal(m.archivos.length, m.total)
  assert.equal(m.titularidad, 'Edwin Oswaldo Castillo Trejo (Anubis Villaseñor)')
  for (const a of m.archivos) {
    const contenido = readFileSync(join(RAIZ, a.destino))
    assert.equal(createHash('sha256').update(contenido).digest('hex'), a.sha256Destino, a.destino)
  }
})

test('deploy_gates y gates_500: fail-closed y evidencia bloqueada', async () => {
  const d = await ejecutarAdaptado('deploy_gates', {})
  assert.equal(d.deployable, false)
  assert.ok(d.blockers.includes('secret_scan'))
  const dns = await ejecutarAdaptado('deploy_gates', { gates: Object.fromEntries((await import('../lib/corpus-adaptado/ts/deployment-gates.ts')).DEPLOYMENT_GATES.map((g) => [g, 'passed'])), dnsRecords: ['203.0.113.10'] })
  assert.equal(dns.deployable, false)
  assert.ok(dns.blockers.includes('dns_example_value_in_production'))
  const g = await ejecutarAdaptado('gates_500', { commit: 'test-local' })
  assert.equal(g.total, 500)
  assert.equal(g.evidenceGated, 500)
})

test('territorio y sha256: huella y rechazo de manipulación', async () => {
  const t = await ejecutarAdaptado('territorio_crear', { id: 'terr-1' })
  assert.equal(t.valido, true)
  const v = await ejecutarAdaptado('territorio_verificar', { pack: { ...t.pack, jurisdiction: 'otra' } })
  assert.equal(v.valido, false)
  const h = await ejecutarAdaptado('sha256', { texto: 'TAMV' })
  assert.match(h.huella, /^[0-9a-f]{64}$/)
})

test('transparencia: prueba de inclusión y consistencia RFC 9162', async () => {
  const r = await ejecutarAdaptado('transparencia', { entradas: ['a', 'b', 'c'], indice: 1 })
  assert.equal(r.tamano, 3)
  assert.equal(r.inclusion.valida, true)
  assert.equal(r.consistencia.valida, true)
  const transp = await import('../lib/corpus-adaptado/ts/bookpi-transparency.ts')
  const falsa = transp.verifyInclusion({
    leafHash: '0'.repeat(64), index: 1, treeSize: 3, proof: r.inclusion.prueba, rootHash: r.raiz,
  })
  assert.equal(falsa, false)
})

test('decision-ledger y divulgación: cadena encadenada y HITL', async () => {
  const r = await ejecutarAdaptado('ledger_decision', { id: 'DEC-TEST-1' })
  assert.equal(r.cadenaValida, true)
  assert.equal(r.registros.length, 2)
  const d = await ejecutarAdaptado('divulgacion', { risk: 'L3' })
  assert.equal(d.requiresHumanReview, true)
  assert.equal(d.automaticExecutionAllowed, false)
})

test('constitución, RBAC y ABAC: control fail-closed y aislamiento de tenant', async () => {
  const c = await ejecutarAdaptado('constitucion', { input: {} })
  assert.equal(c.evaluacion.ok, false)
  const rbac = await ejecutarAdaptado('rbac', { rol: 'SovereignOwner', permiso: 'system:admin' })
  assert.equal(rbac.autorizado.allowed, true)
  const guest = await ejecutarAdaptado('rbac', { rol: 'Guest', permiso: 'system:admin' })
  assert.equal(guest.autorizado.allowed, false)
  const abac = await ejecutarAdaptado('abac', { subjectTenant: 'A', resourceTenant: 'B', role: 'Operator', action: 'leer', risk: 0.9 })
  assert.notEqual(abac.decision.decision, 'allow')
})

test('soberanía: sobre PBKDF2/HMAC válido y rechazo de alteración', async () => {
  const archivos = { 'a.txt': 'contenido', 'b.txt': 'otro' }
  const r = await ejecutarAdaptado('soberania_integridad', { archivos })
  assert.equal(r.atribucionCanonicaVerificada, true)
  assert.equal(r.verificacion.valido, true)
  const soberania = await import('../lib/corpus-adaptado/ts/sovereign-core.ts')
  await assert.rejects(() => soberania.verifyIntegrityEnvelope(r.sobre, 'demostracion-local-sin-uso-productivo-00000', { ...archivos, 'a.txt': 'alterado' }), /huella de archivo/)
})

test('AEGIS Python: motor real allow-listado y validación de entrada', async () => {
  const ok = await ejecutarAdaptado('aegis', { event_id: 'evt-local-0001', event_type: 'api_request', actor: 'edwin', source: 'local', action: 'leer', resource_class: 'expediente' })
  assert.equal(ok.ok, true)
  assert.equal(ok.moduloPermitido, 'latam_aegis.run_pipeline')
  assert.equal(ok.resultado.decision, 'allow')
  const mal = await ejecutarAdaptado('aegis', { event_id: 'x' })
  assert.equal(mal.ok, false)
})

test('SQL: catálogo de lectura y bloqueo de rutas fuera del alcance', async () => {
  const lista = await ejecutarAdaptado('sql', {})
  assert.equal(lista.total, 18)
  const uno = await ejecutarAdaptado('sql', { archivo: lista.archivos[0] })
  assert.match(uno.sql, /--|CREATE|ALTER|INSERT/i)
  await assert.rejects(() => ejecutarAdaptado('sql', { archivo: '../../../secret.sql' }), /catálogo adaptado/)
  await assert.rejects(() => ejecutarAdaptado('archivo', { destino: '../../../package.json' }), /alcance permitido/)
})

test('registro de capacidades adaptadas: 15 entradas y sin duplicados', () => {
  assert.equal(ADAPTADOS.length, 15)
  assert.equal(new Set(ADAPTADOS.map((a) => a.id)).size, ADAPTADOS.length)
})
