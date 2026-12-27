/**
 * Puente ejecutable hacia el código real incorporado desde el corpus local.
 * Todas las acciones son deterministas, locales y fail-closed. El motor Python
 * AEGIS se invoca únicamente por modulo allow-listado con entrada acotada.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

import { DEPLOYMENT_GATES, assessDeployment } from '../corpus-adaptado/ts/deployment-gates.ts'
import { DOMAINS, CONTROLS, GATE_COUNT, getAllGates, getGateEvidence, verifySameCommit } from '../corpus-adaptado/ts/gates-500.ts'
import { createTerritoryPack, verifyTerritoryPack } from '../corpus-adaptado/ts/territory.ts'
import { sha256Hex } from '../corpus-adaptado/ts/sha256.ts'
import { TransparencyLog, verifyInclusion, verifyConsistency, verifySignedTreeHead } from '../corpus-adaptado/ts/bookpi-transparency.ts'
import { MemoryLedger, recordDecision, verifyChain, hashRecord } from '../corpus-adaptado/ts/decision-ledger.ts'
import { decisionDisclosure } from '../corpus-adaptado/ts/ai-disclosure.ts'
import { CONSTITUTION_POLICY_VERSION, ISABELLA_CONSTITUTION, evaluateConstitution } from '../corpus-adaptado/ts/constitution.ts'
import { ROLES as RBAC_ROLES, PERMISSIONS, checkPermission, grantedPermissions, identityHasPermission, resolveRoleChain } from '../corpus-adaptado/ts/rbac.ts'
import { DEFAULT_ABAC_POLICIES, evaluateAbac } from '../corpus-adaptado/ts/abac.ts'
import { canonicalBookPiPayload } from '../corpus-adaptado/ts/bookpi-canonical-payload.ts'
import { MATURITY_ORDER } from '../corpus-adaptado/ts/governance-contracts.ts'
import { TAMV_INTEGRITY_ALGORITHM, TAMV_INTEGRITY_ITERATIONS, assertTamvAttributionIntegrity, createIntegrityEnvelope, verifyIntegrityEnvelope } from '../corpus-adaptado/ts/sovereign-core.ts'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const MANIFIESTO = join(RAIZ, 'data', 'corpus-adaptado.json')
const PY = join(RAIZ, 'lib', 'corpus-adaptado', 'python')
const SQL = join(RAIZ, 'lib', 'corpus-adaptado', 'sql')
const PY_MODULO_PERMITIDO = 'latam_aegis.run_pipeline'
const LIMITE_TEXTO = 65536

export const ADAPTADOS = [
  { id: 'deploy_gates', origen: 'isabella-anubis/src/governance/deployment-gates.ts', descripcion: 'Gates de despliegue fail-closed (10 gates)' },
  { id: 'gates_500', origen: 'isabella-anubis/src/lib/lib/governance/500-gates.ts', descripcion: 'Matriz 20 dominios × 25 controles = 500 gates evidence-gated' },
  { id: 'territorio', origen: 'isabella-anubis/src/federation/territory.ts', descripcion: 'Paquetes territoriales con huella SHA-256' },
  { id: 'sha256', origen: 'isabella-anubis/src/lib/sha256.ts', descripcion: 'Huella SHA-256' },
  { id: 'transparencia', origen: 'isabella-anubis/src/bookpi/transparency.ts', descripcion: 'Transparency Log Merkle RFC 9162, inclusión y consistencia' },
  { id: 'ledger', origen: 'isabella-anubis/src/lib/lib/governance/decision-ledger.ts', descripcion: 'Ledger encadenado SHA3-512 de decisiones' },
  { id: 'divulgacion', origen: 'isabella-anubis/src/lib/lib/governance/ai-disclosure.ts', descripcion: 'Divulgación obligatoria por nivel de riesgo L0–L4' },
  { id: 'constitucion', origen: 'isabella-anubis/src/lib/lib/policy/constitution.ts', descripcion: 'Evaluación constitucional y readiness' },
  { id: 'rbac', origen: 'isabella-anubis/src/lib/lib/rbac.ts', descripcion: 'Matriz RBAC y permisos' },
  { id: 'abac', origen: 'isabella-anubis/src/lib/lib/abac.ts', descripcion: 'Políticas ABAC por atributos y aislamiento de tenant' },
  { id: 'payload_canonico', origen: 'isabella-anubis/src/lib/lib/bookpi/canonical-payload.ts', descripcion: 'Canonización de payload BlockPI' },
  { id: 'madurez', origen: 'tamv-creator-intelligence-skill/core/governance/contracts.ts', descripcion: 'Escala M0–M5 y estados de afirmación' },
  { id: 'soberania', origen: '_zip-tci/.../tamv-pack/core/tamv-sovereign-core.ts', descripcion: 'Sobre PBKDF2-SHA384 + HMAC-SHA384 con digest de atribución' },
  { id: 'aegis', origen: 'isabella-anubis/latam-aegis-x/src/latam_aegis/', descripcion: 'Pipeline Python AEGIS de evaluación de eventos' },
  { id: 'sql', origen: 'isabella-anubis/**/migrations/*.sql', descripcion: 'Catálogo de migraciones SQL reales (solo lectura, no ejecución)' },
]

export function manifiesto() {
  if (!existsSync(MANIFIESTO)) return { total: 0, archivos: [] }
  return JSON.parse(readFileSync(MANIFIESTO, 'utf8'))
}

function sqlArchivos() {
  if (!existsSync(SQL)) return []
  return readdirSync(SQL).filter((f) => f.endsWith('.sql')).sort()
}

function leerAdaptado(destino) {
  const m = manifiesto()
  const entrada = m.archivos.find((a) => a.destino === destino)
  if (!entrada) return null
  const ruta = resolve(RAIZ, destino)
  if (!ruta.startsWith(resolve(RAIZ, 'lib', 'corpus-adaptado') + '\\') && !ruta.startsWith(resolve(RAIZ, 'lib', 'corpus-adaptado') + '/')) return null
  if (!existsSync(ruta)) return null
  const texto = readFileSync(ruta, 'utf8')
  return { ...entrada, contenido: texto.slice(0, LIMITE_TEXTO), truncado: texto.length > LIMITE_TEXTO }
}

/** Ejecuta el pipeline Python AEGIS con allow-list fijo y cuerpo acotado. */
function ejecutarAegis(evento) {
  const entrada = JSON.stringify(evento ?? {})
  if (Buffer.byteLength(entrada) > 8192) throw new Error('Evento AEGIS excede 8192 bytes')
  const p = spawnSync('python', ['-m', PY_MODULO_PERMITIDO], {
    cwd: PY,
    input: entrada,
    encoding: 'utf8',
    timeout: 8000,
    windowsHide: true,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' },
  })
  if (p.error) throw new Error(`AEGIS no disponible: ${p.error.message}`)
  let resultado = null
  try { resultado = JSON.parse(p.stdout) } catch { resultado = { salida: p.stdout?.slice(0, 2000) } }
  return {
    ok: p.status === 0,
    moduloPermitido: PY_MODULO_PERMITIDO,
    codigoSalida: p.status,
    resultado,
    error: p.stderr?.slice(0, 2000) || null,
    evidencia: 'Ejecución local acotada; NO constituye despliegue productivo',
  }
}

export async function ejecutarAdaptado(accion, args = {}) {
  switch (accion) {
    case 'manifiesto': {
      const m = manifiesto()
      return { total: m.total, porCategoria: m.porCategoria, titularidad: m.titularidad, aviso: m.aviso, modulos: ADAPTADOS }
    }
    case 'archivo': {
      const a = leerAdaptado(String(args.destino || ''))
      if (!a) throw new Error('Archivo adaptado no encontrado fuera del alcance permitido')
      return a
    }
    case 'deploy_gates':
      return assessDeployment(args.target || { layer: 'tamv-app', provider: 'self-hosted' }, args.gates || {}, { dnsRecords: args.dnsRecords || [] })
    case 'gates_500': {
      if (args.lista === 'dominios') return { dominios: DOMAINS, controles: CONTROLS, total: GATE_COUNT }
      if (args.gate) return getGateEvidence(args.dominio, args.control, String(args.commit || 'local'))
      const gates = getAllGates(String(args.commit || 'local'))
      return { total: gates.length, evidenceGated: gates.filter((g) => g.status === 'EVIDENCE_GATED').length, mismoCommit: verifySameCommit(gates, String(args.commit || 'local')), muestra: gates.slice(0, 5) }
    }
    case 'territorio_crear': {
      const pack = createTerritoryPack({
        id: String(args.id || 'territorio-local'),
        version: String(args.version || '1.0.0'),
        jurisdiction: String(args.jurisdiction || 'MX-Real del Monte'),
        locale: String(args.locale || 'es-MX'),
        languages: args.languages || ['es-MX'],
        policyIds: args.policyIds || ['soberania-local'],
        sourceIds: args.sourceIds || ['corpus-local'],
        createdAt: String(args.createdAt || new Date().toISOString()),
      })
      return { pack, valido: verifyTerritoryPack(pack) }
    }
    case 'territorio_verificar':
      return { valido: verifyTerritoryPack(args.pack || {}) }
    case 'sha256':
      return { algoritmo: 'SHA-256', huella: sha256Hex(String(args.texto ?? '')) }
    case 'transparencia': {
      const log = new TransparencyLog()
      const entradas = Array.isArray(args.entradas) && args.entradas.length ? args.entradas.slice(0, 64) : ['TAMV:genesis', 'TAMV:corpus-adaptado']
      for (const e of entradas) log.append(String(e))
      const size = log.size
      const raiz = log.rootHash(size)
      const index = Math.min(Math.max(0, Number(args.indice || 0)), size - 1)
      const prueba = log.inclusionProof(index, size)
      const verificacion = verifyInclusion({ leafHash: log.leafHash(index), index, treeSize: size, proof: prueba, rootHash: raiz })
      let consistencia = null
      if (size >= 2) {
        const first = size - 1
        const cp = log.consistencyProof(first, size)
        consistencia = {
          first,
          segundo: size,
          prueba: cp,
          valida: verifyConsistency({ firstSize: first, secondSize: size, firstRoot: log.rootHash(first), secondRoot: raiz, proof: cp }),
        }
      }
      return { tamano: size, raiz, indice: index, inclusion: { prueba, valida: verificacion }, consistencia }
    }
    case 'ledger_decision': {
      const store = new MemoryLedger()
      const base = {
        id: String(args.id || 'DEC-LOCAL-1'),
        tenantId: String(args.tenantId || 'tamv-local'),
        actorId: String(args.actorId || 'Edwin Oswaldo Castillo Trejo'),
        authority: String(args.authority || 'humano'),
        capability: String(args.capability || 'corpus:ejecutar'),
        policy: String(args.policy || 'local-fail-closed'),
        risk: args.risk || 'LOW',
        modelId: args.modelId || undefined,
        inputHash: sha256Hex(JSON.stringify(args.input ?? {})),
        outputHash: sha256Hex(JSON.stringify(args.output ?? {})),
        result: args.result || 'ALLOW',
        timestamp: String(args.timestamp || new Date().toISOString()),
        evidenceIds: args.evidenceIds || ['corpus-local'],
      }
      const primer = await recordDecision(store, base)
      const segundo = await recordDecision(store, { ...base, id: `${base.id}-2`, previousHash: undefined })
      return { registros: store.list(), cadenaValida: verifyChain(store.list()), hashPrimerRegistro: hashRecord({ ...base, previousHash: 'GENESIS' }), primerId: primer.id, segundoId: segundo.id }
    }
    case 'ledger_verificar':
      return { valida: verifyChain(args.registros || []) }
    case 'divulgacion':
      return decisionDisclosure(args.risk || 'L2')
    case 'constitucion':
      return { versionPolitica: CONSTITUTION_POLICY_VERSION, constitucion: ISABELLA_CONSTITUTION, evaluacion: evaluateConstitution(args.input || {}) }
    case 'rbac': {
      const rol = args.rol || 'Guest'
      const permiso = args.permiso || 'tool:list'
      return {
        roles: RBAC_ROLES,
        permisos: PERMISSIONS,
        rol,
        cadena: resolveRoleChain(rol),
        otorgados: [...grantedPermissions(rol)],
        autorizado: checkPermission({ role: rol }, permiso),
        identidad: args.identidad ? identityHasPermission({ role: rol, id: args.identidad }, permiso) : undefined,
      }
    }
    case 'abac': {
      const ctx = {
        role: args.role || 'Guest',
        subjectTenant: args.subjectTenant || 'tamv-local',
        resource: args.resource || 'expediente:Real del Monte',
        action: args.action || 'leer',
        resourceTenant: args.resourceTenant || 'tamv-local',
        resourceOwner: args.resourceOwner || '',
        subject: args.subject || 'edwin',
        risk: Number(args.risk || 0),
        authenticated: args.authenticated !== false,
        time: args.time || new Date().toISOString(),
        ...(args.extra || {}),
      }
      return { contexto: ctx, politicas: DEFAULT_ABAC_POLICIES.length, decision: evaluateAbac(ctx) }
    }
    case 'payload_canonico':
      return { payload: canonicalBookPiPayload(args.payload || {}) }
    case 'madurez':
      return { escala: MATURITY_ORDER, aviso: 'M0 declarado ≠ M1 contratado ≠ M2 implementado ≠ M3 probado ≠ M4 operado ≠ M5 auditado' }
    case 'soberania_integridad': {
      await assertTamvAttributionIntegrity()
      const secreto = String(args.secreto || 'demostracion-local-sin-uso-productivo-00000')
      const archivos = args.archivos || { 'manifiesto.json': '{"origen":"corpus-local"}' }
      const sobre = await createIntegrityEnvelope({
        packageName: args.packageName || 'tamv-hub',
        version: args.version || '1.0.0',
        attribution: args.attribution || 'Proyecto impulsado con colaboración de tecnología latinoamericana TAMV ONLINE NETWORK Orgullosamente Realmontenses.',
        files: archivos,
      }, secreto)
      let verificacion = { valido: true }
      try {
        await verifyIntegrityEnvelope(sobre, secreto, archivos)
      } catch (e) {
        verificacion = { valido: false, motivo: e.message }
      }
      return {
        algoritmo: TAMV_INTEGRITY_ALGORITHM,
        iteraciones: TAMV_INTEGRITY_ITERATIONS,
        atribucionCanonicaVerificada: true,
        sobre,
        verificacion,
        aviso: 'Atribución canónica heredada del paquete de origen; NO define titularidad de personas ni despliegue productivo.',
      }
    }
    case 'aegis':
      return ejecutarAegis(args.evento || args)
    case 'sql': {
      const archivos = sqlArchivos()
      const q = String(args.q || '').toLowerCase()
      const filtrados = archivos.filter((f) => !q || f.toLowerCase().includes(q))
      if (args.archivo) {
        const nombre = basename(String(args.archivo))
        if (!archivos.includes(nombre)) throw new Error('Migración SQL fuera del catálogo adaptado')
        return { archivo: nombre, sql: readFileSync(join(SQL, nombre), 'utf8').slice(0, LIMITE_TEXTO) }
      }
      return { total: archivos.length, coincide: filtrados.length, archivos: filtrados.slice(0, Number(args.limite || 30)), nota: 'Catálogo de lectura; las migraciones NO se ejecutan contra base de datos desde el hub.' }
    }
    default:
      throw new Error(`Acción adaptada desconocida: ${accion}. Disponibles: ${ADAPTADOS.map((a) => a.id).join(', ')}, manifiesto, archivo`)
  }
}
