#!/usr/bin/env node
/**
 * CLI funcional del núcleo TAMV.
 * Uso: node scripts/tamv.mjs <comando> [opciones]
 * Comandos: capacidades | verificar | topologia | contrato | gates | bookpi | reporte | aks | grillado | orx | corpus | hf | opencode
 *           adaptado | ejecutar | gh | egress | pii | erasure | jwt | verificador_sdk | grafo_tareas | hf_catalogo
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { diagnosticarEntorno, ejecutarCapacidad, redactarReporte, planificarAKS, preguntasGrillado, planAutoResearch, adaptadorHF, adaptadorGH, adaptadorOpenCode } from '../lib/nucleo/capacidades.mjs'
import { crearContrato, validarContrato } from '../lib/nucleo/contratos.mjs'
import { ejecutarCadenaCausal } from '../lib/nucleo/topologia.mjs'
import { releaseGates } from '../lib/nucleo/gobernanza.mjs'
import { crearGrafo, registrarCausal, verificarIntegridad, validarDecisionBPI } from '../lib/nucleo/bookpi.mjs'
import { AVISO_EVIDENCIA, evaluarAfirmacion, NO_CONSTA } from '../lib/nucleo/evidencia.mjs'
import { ADAPTADOS, ejecutarAdaptado, manifiesto } from '../lib/nucleo/corpus-adaptado.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const COMANDOS = [
  'capacidades', 'verificar', 'topologia', 'contrato', 'gates', 'bookpi', 'reporte', 'aks',
  'grillado', 'orx', 'corpus', 'hf', 'gh', 'opencode', 'adaptado', 'ejecutar',
  'aegis', 'sql', 'gates500', 'transparencia', 'rbac', 'abac', 'constitucion',
  'territorio', 'soberania', 'egress', 'pii', 'erasure', 'jwt', 'verificador_sdk',
  'grafo_tareas', 'contexto_presupuesto', 'ml_gobernado', 'catalogo_api', 'hf_catalogo', 'ayuda',
]

function imprimir(datos) {
  console.log(typeof datos === 'string' ? datos : JSON.stringify(datos, null, 2))
}

function argumentos(argv) {
  return Object.fromEntries(
    argv.map((a) => {
      const [k, ...v] = a.replace(/^--/, '').split('=')
      return [k, v.length ? v.join('=') : true]
    }),
  )
}

/** Verifica integridad estructural del hub y respeta el contrato de evidencia. */
function verificar() {
  const datos = ['ecosistema', 'federaciones', 'funciones', 'perfil', 'inventario', 'anubis', 'local']
  const informes = datos.map((nombre) => {
    const ruta = join(RAIZ, 'data', `${nombre}.json`)
    if (!existsSync(ruta)) return { dataset: nombre, ok: false, motivo: 'archivo ausente' }
    try {
      const obj = JSON.parse(readFileSync(ruta, 'utf8'))
      const texto = JSON.stringify(obj)
      const mojibake = /[A-Za-záéíóúñ]\?[A-Za-z]/.test(texto) || texto.includes('\uFFFD')
      return { dataset: nombre, ok: !mojibake, bytes: Buffer.byteLength(texto), mojibake }
    } catch (e) {
      return { dataset: nombre, ok: false, motivo: e.message }
    }
  })
  const paginas = []
  const recorrer = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name)
      if (e.isDirectory()) recorrer(p)
      else if (/\.(ts|tsx|mjs|json|md|css)$/.test(e.name)) {
        const s = readFileSync(p, 'utf8')
        if (/[A-Za-záéíóúñ]\?[A-Za-z]/.test(s) || s.includes('\uFFFD')) {
          paginas.push({ archivo: p.replace(`${RAIZ}\\`, '').replace(`${RAIZ}/`, ''), problema: 'carácter corrupto' })
        }
      }
    }
  }
  for (const carpeta of ['app', 'components', 'lib', 'data', 'scripts', 'tests']) {
    const ruta = join(RAIZ, carpeta)
    if (existsSync(ruta)) recorrer(ruta)
  }
  const titulares = ['Edwin Oswaldo Castillo Trejo', 'Anubis Villaseñor']
  return {
    ok: informes.every((i) => i.ok) && paginas.length === 0,
    datasets: informes,
    codigoConMojibake: paginas,
    titularidadDeclarada: titulares,
    noConsta: NO_CONSTA,
    aviso: AVISO_EVIDENCIA,
  }
}

async function main() {
  const [comando, ...resto] = process.argv.slice(2)
  const args = argumentos(resto)

  switch (comando) {
    case 'ayuda':
    case undefined:
      imprimir({ comandos: COMANDOS, uso: 'node scripts/tamv.mjs <comando> [--clave=valor]', aviso: AVISO_EVIDENCIA })
      return
    case 'capacidades':
      imprimir(diagnosticarEntorno())
      return
    case 'verificar':
      imprimir(verificar())
      return
    case 'topologia': {
      const r = await ejecutarCadenaCausal({
        señalTerritorial: args.senal || 'verificación local de la cadena causal',
        consentimientoML: {
          estado: 'otorgado', titular: 'Edwin Oswaldo Castillo Trejo',
          alcance: 'verificacion_local', fecha: new Date().toISOString().slice(0, 10), hash: 'local',
        },
      })
      imprimir(r)
      return
    }
    case 'contrato': {
      const c = crearContrato({
        nombre: args.nombre || 'contrato-local',
        productor: 'Isabella / ISA-API', consumidor: 'RDM-TOS',
        campos: ['expediente'], destinosPermitidos: [args.destino || 'rdm-tos-local'],
      })
      imprimir({ contrato: c, validacion: validarContrato(c) })
      return
    }
    case 'gates':
      imprimir(releaseGates({
        typescript: Boolean(args.ts), codeql: Boolean(args.codeql),
        supabaseAuditoria: Boolean(args.supabase), pruebasRegresion: Boolean(args.regresion),
        decisionBPI: Boolean(args.bpi), evidenciaProduccion: Boolean(args.produccion),
      }))
      return
    case 'bookpi': {
      let grafo = crearGrafo()
      for (const tipo of ['decision', 'cambio', 'codigo', 'evidencia', 'despliegue', 'resultado']) {
        grafo = registrarCausal(grafo, { tipo, titulo: args.titulo || `Eslabón ${tipo}`, referencia: 'CLI local' }).grafo
      }
      const plantilla = validarDecisionBPI({
        id: 'BPI-2026-0001', title: 'Ejemplo', status: 'accepted', date: '2026-12-26',
        context: { problem: 'x', trigger: 'y', affected_components: ['z'] },
        decision: { selected_option: 'a', rationale: 'b' },
        risks: [{ description: 'r', mitigation: 'm' }],
        validation: { tests: ['t'], evidence: ['e'] },
        rollback: { procedure: 'p' },
        links: { issues: [], pull_requests: [], commits: [] },
      })
      imprimir({ integridad: verificarIntegridad(grafo), plantillaEjemplo: plantilla })
      return
    }
    case 'reporte':
      imprimir(redactarReporte({ area: args.area || 'general', sintoma: args.sintoma || 'pendiente' }))
      return
    case 'aks':
      imprimir(planificarAKS({ skipToStep: Number(args.desde || 1) }))
      return
    case 'grillado':
      imprimir(preguntasGrillado(String(args.afirmacion || '')))
      return
    case 'orx':
      imprimir(planAutoResearch({ gpuDisponible: Number(args.gpu || 0) }))
      return
    case 'corpus': {
      const local = JSON.parse(readFileSync(join(RAIZ, 'data', 'local.json'), 'utf8'))
      const q = String(args.q || '').toLowerCase()
      const items = local.items.filter((i) => !q || `${i.name} ${i.categoria}`.toLowerCase().includes(q))
      imprimir({ total: local.meta.total, coincide: items.length, categorias: local.meta.porCategoria, muestra: items.slice(0, 30) })
      return
    }
    case 'hf':
      imprimir(adaptadorHF(String(args.operacion || 'version')))
      return
    case 'gh':
      imprimir(adaptadorGH(String(args.operacion || 'version')))
      return
    case 'opencode':
      imprimir(adaptadorOpenCode())
      return
    case 'adaptado': {
      const m = manifiesto()
      imprimir({ total: m.total, porCategoria: m.porCategoria, modulos: ADAPTADOS, aviso: m.aviso })
      return
    }
    case 'ejecutar': {
      const { accion: objetivo, json, ...resto } = args
      let argumentosAccion = {}
      if (json && json !== true) argumentosAccion = JSON.parse(String(json))
      else if (Object.keys(resto).length) argumentosAccion = resto
      imprimir(await ejecutarAdaptado(String(objetivo || 'manifiesto'), argumentosAccion))
      return
    }
    case 'aegis':
      imprimir(await ejecutarAdaptado('aegis', {
        event_id: args.id || `evt-tamv-${Date.now()}`,
        event_type: args.tipo || 'api_request',
        actor: args.actor || 'edwin',
        source: args.origen || 'cli-local',
        action: args.accion || 'leer',
        resource_class: args.recurso || 'expediente',
      }))
      return
    case 'sql':
      imprimir(await ejecutarAdaptado('sql', { q: args.q, archivo: args.archivo }))
      return
    case 'gates500':
      imprimir(await ejecutarAdaptado('gates_500', { commit: args.commit || 'local' }))
      return
    case 'transparencia':
      imprimir(await ejecutarAdaptado('transparencia', { entradas: args.entradas ? String(args.entradas).split(',') : undefined, indice: Number(args.indice || 0) }))
      return
    case 'rbac':
      imprimir(await ejecutarAdaptado('rbac', { rol: args.rol, permiso: args.permiso }))
      return
    case 'abac':
      imprimir(await ejecutarAdaptado('abac', { ...args }))
      return
    case 'constitucion':
      imprimir(await ejecutarAdaptado('constitucion', { input: { providerAvailable: Boolean(args.provider), classicalOk: Boolean(args.clasico), postQuantumOk: Boolean(args.pq), policyOk: Boolean(args.politica), hashOk: Boolean(args.hash), runAsNonRoot: Boolean(args.nonroot), readinessProbe: '/api/health/ready', sensitivity: 'restricted', sealed: true, domain: 'tamv-local' } }))
      return
    case 'territorio':
      imprimir(await ejecutarAdaptado('territorio_crear', { id: args.id, jurisdiction: args.jurisdiccion }))
      return
    case 'soberania':
      imprimir(await ejecutarAdaptado('soberania_integridad', {}))
      return
    case 'egress':
      imprimir(await ejecutarAdaptado('egress', { url: args.url, hosts: args.hosts ? String(args.hosts).split(',') : undefined }))
      return
    case 'pii':
      imprimir(await ejecutarAdaptado('pii', { texto: args.texto }))
      return
    case 'erasure':
      imprimir(await ejecutarAdaptado('erasure', { texto: args.texto }))
      return
    case 'jwt':
      imprimir(await ejecutarAdaptado('jwt', {}))
      return
    case 'verificador_sdk':
      imprimir(await ejecutarAdaptado('verificador_sdk', {}))
      return
    case 'grafo_tareas':
      imprimir(await ejecutarAdaptado('grafo_tareas', {}))
      return
    case 'contexto_presupuesto':
      imprimir(await ejecutarAdaptado('contexto_presupuesto', { maxInputTokens: Number(args.max || 1600) }))
      return
    case 'ml_gobernado':
      imprimir(await ejecutarAdaptado('ml_gobernado', { tipo: args.tipo }))
      return
    case 'catalogo_api':
      imprimir(await ejecutarAdaptado('catalogo_api', { dominio: args.dominio, limite: Number(args.limite || 12) }))
      return
    case 'hf_catalogo':
      imprimir(await ejecutarAdaptado('hf_catalogo', { tarea: args.tarea }))
      return
    default:
      imprimir({ error: `Comando desconocido: ${comando}`, comandos: COMANDOS })
      process.exitCode = 1
  }
}

main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
