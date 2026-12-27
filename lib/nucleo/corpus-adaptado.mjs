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
import { createEgressPolicy, evaluateEgressUrl } from '../corpus-adaptado/ts/egress-policy.ts'
import { detectPii, redactText, curpCheckDigit, clabeCheckDigit } from '../corpus-adaptado/ts/pii-redactor.ts'
import { verifyAgentSdkApp } from '../corpus-adaptado/ts/verifier.ts'
import { buildTaskGraph } from '../corpus-adaptado/ts/task-graph.ts'
import { compressContext, estimateTokens } from '../corpus-adaptado/ts/context-budget.ts'
import { createMLJob, detectDrift, auditFairness } from '../corpus-adaptado/ts/governed-ml.ts'
import { CATALOG_ENTRIES, getCatalogForDomain } from '../corpus-adaptado/ts/api-catalog.ts'
import { encodeShards, decodeShards, DATA_SHARDS, TOTAL_SHARDS, ERASURE_ALGORITHM } from '../corpus-adaptado/ts/erasure-code.ts'
import { signJwtHs256, verifyJwt } from '../corpus-adaptado/ts/jwt-verifier.ts'
import { HF_HUB_METHOD_ID, HF_HUB_TASKS, HF_VERIFIED_REFERENCES, hfHubSummary, hfTaskDomain, hfTaskLabel } from '../corpus-adaptado/ts/hf-hub-catalog.ts'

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
  { id: 'egress', origen: 'isabella-anubis/src/security/egress-policy.ts', descripcion: 'Política de egress allow-list fail-closed' },
  { id: 'pii', origen: 'isabella-anubis/src/privacy/pii-redactor.ts', descripcion: 'Detección y redacción de PII mexicana' },
  { id: 'verificador_sdk', origen: 'isabella-anubis/src/governance/verifier.ts', descripcion: 'Verificación concreta de aplicación Agent SDK' },
  { id: 'grafo_tareas', origen: 'isabella-anubis/src/pipeline/task-graph.ts', descripcion: 'Validación DAG y orden topológico de tareas' },
  { id: 'contexto_presupuesto', origen: 'isabella-anubis/src/inference/context-budget.ts', descripcion: 'Presupuesto de tokens y compresión de contexto' },
  { id: 'ml_gobernado', origen: 'isabella-anubis/src/lib/lib/native-ml/governed-ml.ts', descripcion: 'Trabajos ML gobernados, deriva y equidad' },
  { id: 'catalogo_api', origen: 'isabella-anubis/src/lib/lib/api-catalog.ts', descripcion: 'Catálogo de métodos API y estado de contrato' },
  { id: 'erasure', origen: 'isabella-anubis/src/terminus/erasure-code.ts', descripcion: 'Codificación de borrado GF256 6/9 con recuperación' },
  { id: 'jwt', origen: 'isabella-anubis/src/lib/lib/jwt-verifier.ts', descripcion: 'Firma y verificación JWT HS256/RS256' },
  { id: 'hf_catalogo', origen: 'isabella-anubis/src/hf-hub/catalog.ts', descripcion: 'Catálogo y referencias verificadas de Hugging Face Hub' },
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
    timeout: 30000,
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
    case 'territorio':
      return ejecutarAdaptado('territorio_crear', args)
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
    case 'ledger':
      return ejecutarAdaptado('ledger_decision', args)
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
    case 'soberania':
      return ejecutarAdaptado('soberania_integridad', args)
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
    case 'egress': {
      const politica = createEgressPolicy({
        allowedHosts: args.hosts || ['huggingface.co', 'api.github.com'],
        schemes: ['https'],
        ports: args.ports || [443],
      })
      return { politica, decision: evaluateEgressUrl(String(args.url || 'https://huggingface.co/api/models'), politica), bloqueoEjemplo: evaluateEgressUrl(String(args.urlBloqueo || 'http://169.254.169.254/latest/meta-data'), politica) }
    }
    case 'pii': {
      const curpEjemplo = `GOCR800101HDFRRS0${curpCheckDigit('GOCR800101HDFRRS0')}`
      const clabeEjemplo = `01218000123456789${clabeCheckDigit('01218000123456789')}`
      const texto = String(args.texto || `CURP ${curpEjemplo} RFC GOCR800101AB1 CLABE ${clabeEjemplo}`)
      return { detectados: detectPii(texto).length, ...redactText(texto) }
    }
    case 'verificador_sdk':
      return verifyAgentSdkApp(args.input || { isAgentSdkApp: true, sdkVersion: '1.0.0', hasRequirements: true, hasEnvExample: true, hasGitignore: true, secretPatternsFound: 0, importErrors: [], syntaxErrors: [] })
    case 'grafo_tareas': {
      const espec = Array.isArray(args.tareas) && args.tareas.length ? args.tareas : [
        { id: 'territorio' }, { id: 'isabella', dependsOn: ['territorio'] },
        { id: 'md-x4', dependsOn: ['isabella'] }, { id: 'rdm-tos', dependsOn: ['md-x4'] },
        { id: 'bookpi', dependsOn: ['rdm-tos'] },
      ]
      const grafo = buildTaskGraph(espec.map((t) => ({ id: String(t.id), dependsOn: Array.isArray(t.dependsOn) ? t.dependsOn.map(String) : [] })))
      return { orden: grafo.order, capas: grafo.layers, tareas: grafo.order.length }
    }
    case 'contexto_presupuesto': {
      const mensajes = Array.isArray(args.messages) && args.messages.length ? args.messages : [
        { role: 'system', content: 'TAMV: regla de evidencia y titularidad exclusiva.' },
        { role: 'user', content: 'Analizar procedencia del expediente de Real del Monte con contexto territorial conservado.' },
        { role: 'assistant', content: 'Procedencia verificada localmente; sin despliegue ni producción declarada.' },
      ]
      return { tokensEstimados: estimateTokens(JSON.stringify(mensajes)), ...compressContext(mensajes, { maxInputTokens: Number(args.maxInputTokens || 1600), keepLast: Number(args.keepLast || 4) }) }
    }
    case 'ml_gobernado': {
      const tipo = args.tipo || 'supervised'
      return {
        trabajo: createMLJob(tipo, String(args.tenantId || 'tamv-local')),
        deriva: detectDrift(args.baseline || [0.9, 0.91, 0.89], args.current || [0.6, 0.62, 0.59], Number(args.umbral || 0.15)),
        equidad: auditFairness(args.scores || [{ group: 'A', score: 0.9 }, { group: 'B', score: 0.88 }]),
      }
    }
    case 'catalogo_api': {
      const dominio = args.dominio ? String(args.dominio) : null
      const entradas = dominio ? getCatalogForDomain(dominio) : CATALOG_ENTRIES
      return { total: CATALOG_ENTRIES.length, coincide: entradas.length, porEstado: CATALOG_ENTRIES.reduce((acc, e) => { acc[e.status] = (acc[e.status] ?? 0) + 1; return acc }, {}), entradas: entradas.slice(0, Number(args.limite || 12)) }
    }
    case 'erasure': {
      const texto = Buffer.from(String(args.texto || 'TAMV ·erosión local GF256 6/9 · verificación de recuperación'), 'utf8')
      if (texto.length > 256) throw new Error('Texto de prueba excede 256 bytes')
      const cod = encodeShards(new Uint8Array(texto))
      const conservados = cod.shards
        .map((bytes, index) => ({ index, bytes }))
        .filter((p) => p.index < 3 || p.index >= DATA_SHARDS)
      const recuperado = decodeShards(conservados, texto.length)
      return { algoritmo: ERASURE_ALGORITHM, dataShards: DATA_SHARDS, totalShards: TOTAL_SHARDS, shardsConservados: conservados.length, integral: Buffer.from(recuperado).equals(texto), longitud: texto.length }
    }
    case 'jwt': {
      const secreto = String(args.secreto || 'demostracion-local-jwt-sin-uso-productivo-000000')
      const ahora = Math.floor(Date.now() / 1000)
      const claims = { sub: 'edwin', iss: 'tamv-local', aud: 'nucleo-local', iat: ahora, nbf: ahora, exp: ahora + 300, ...(args.claims || {}) }
      const token = signJwtHs256(claims, secreto)
      const valido = verifyJwt(token, { key: secreto, algorithm: 'HS256', issuer: 'tamv-local', audiences: ['nucleo-local'] })
      const alterado = verifyJwt(`${token.slice(0, -2)}xx`, { key: secreto, algorithm: 'HS256' })
      return { token, verificacion: valido, tamperRechazado: !alterado.ok }
    }
    case 'hf_catalogo': {
      const tarea = String(args.tarea || 'text-generation')
      return { methodId: HF_HUB_METHOD_ID, resumen: hfHubSummary(), tareas: HF_HUB_TASKS.length, tarea, dominio: hfTaskDomain(tarea), etiqueta: hfTaskLabel(tarea), referenciasVerificadas: HF_VERIFIED_REFERENCES.length, muestra: HF_VERIFIED_REFERENCES.slice(0, 5), aviso: 'Descubrimiento de catálogo; NO carga pesos ni ejecuta inferencia.' }
    }
    default:
      throw new Error(`Acción adaptada desconocida: ${accion}. Disponibles: ${ADAPTADOS.map((a) => a.id).join(', ')}, manifiesto, archivo`)
  }
}
