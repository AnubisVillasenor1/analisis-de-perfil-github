import { NextResponse } from 'next/server'
import { obtenerEstado, reiniciarEstado, instantanea } from '@/lib/nucleo/estado.mjs'
import { AVISO_EVIDENCIA, CONTRATO_EVIDENCIA, NO_CONSTA, evaluarAfirmacion, declararEvidencia } from '@/lib/nucleo/evidencia.mjs'
import { crearContrato, validarContrato, aplicarPoliticaSoberania, compatibilidadContratos } from '@/lib/nucleo/contratos.mjs'
import { crearNodo, transmitir, sincronizarNodos } from '@/lib/nucleo/federacion.mjs'
import { crearExpediente, actualizarExpediente, evaluarAcceso, emitirAlerta, registrarDinamicaEconomica, ROLES } from '@/lib/nucleo/rdm-tos.mjs'
import { invocar, verificarHeartbeat, aislarPrompt } from '@/lib/nucleo/isabella.mjs'
import { crearGrafo, validarDecisionBPI, registrarCausal, verificarIntegridad, exigirRegistroVersion, verificarPostMortem, CADENA_CAUSAL } from '@/lib/nucleo/bookpi.mjs'
import { createPermitGovernance, releaseGates } from '@/lib/nucleo/gobernanza.mjs'
import { ejecutarCadenaCausal, TOPOLOGIA } from '@/lib/nucleo/topologia.mjs'
import {
  COMPONENTES, diagnosticarEntorno, ejecutarCapacidad, redactarReporte,
  evaluarSkillCandidato, planificarAKS, preguntasGrillado, planAutoResearch,
  planNavegacion, adaptadorHF, adaptadorGH, adaptadorOpenCode, registrarCapacidad,
} from '@/lib/nucleo/capacidades.mjs'
import { ADAPTADOS, manifiesto, ejecutarAdaptado } from '@/lib/nucleo/corpus-adaptado.mjs'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ modulo: string }> }

const MODULOS = [
  'contratos', 'federacion', 'rdm-tos', 'isabella', 'bookpi',
  'gobernanza', 'topologia', 'capacidades', 'estado', 'evidencia', 'adaptado',
]

function error(mensaje: string, status = 400) {
  return NextResponse.json({ ok: false, error: mensaje, aviso: AVISO_EVIDENCIA }, { status })
}

export async function GET(_req: Request, ctx: Ctx) {
  const { modulo } = await ctx.params
  const estado = obtenerEstado()

  switch (modulo) {
    case 'evidencia':
      return NextResponse.json({ contrato: CONTRATO_EVIDENCIA, noConsta: NO_CONSTA, aviso: AVISO_EVIDENCIA })
    case 'estado':
      return NextResponse.json(instantanea())
    case 'contratos':
      return NextResponse.json({ contratos: estado.contratos, total: estado.contratos.length })
    case 'federacion':
      return NextResponse.json({ nodos: estado.nodos })
    case 'rdm-tos':
      return NextResponse.json({ roles: ROLES, expedientes: estado.expedientes })
    case 'isabella':
      return NextResponse.json({ latidos: estado.latidos, total: estado.latidos.length })
    case 'bookpi':
      return NextResponse.json({ cadena: CADENA_CAUSAL, grafo: estado.grafo, integridad: verificarIntegridad(estado.grafo) })
    case 'gobernanza':
      return NextResponse.json({ politicas: estado.gobernanza.politicas, auditoria: estado.gobernanza.auditoria })
    case 'topologia':
      return NextResponse.json(TOPOLOGIA)
    case 'capacidades':
      return NextResponse.json(diagnosticarEntorno())
    case 'adaptado': {
      const m = manifiesto()
      return NextResponse.json({ total: m.total, porCategoria: m.porCategoria, modulos: ADAPTADOS, aviso: m.aviso, titularidad: m.titularidad })
    }
    default:
      return error(`Módulo desconocido: ${modulo}. Disponibles: ${MODULOS.join(', ')}`, 404)
  }
}

export async function POST(req: Request, ctx: Ctx) {
  const { modulo } = await ctx.params
  let cuerpo: Record<string, any>
  try {
    cuerpo = (await req.json()) ?? {}
  } catch {
    return error('Cuerpo JSON inválido')
  }
  const { accion, ...args } = cuerpo
  const estado = obtenerEstado()

  try {
    switch (modulo) {
      case 'contratos': {
        if (accion === 'crear') {
          const c = crearContrato(args)
          estado.contratos.push(c)
          return NextResponse.json({ ok: true, contrato: c, validacion: validarContrato(c) })
        }
        if (accion === 'validar') return NextResponse.json(validarContrato(args.contrato || estado.contratos.at(-1), args.clave))
        if (accion === 'soberania') {
          return NextResponse.json(aplicarPoliticaSoberania(args.contrato || estado.contratos.at(-1), args.payload || {}, args.destino, args))
        }
        if (accion === 'compatibilidad') {
          return NextResponse.json(compatibilidadContratos(args.actual, args.propuesta))
        }
        return error(`Acción no soportada en contratos: ${accion}`)
      }

      case 'federacion': {
        if (accion === 'nodo') {
          const n = crearNodo(args)
          estado.nodos.push(n)
          return NextResponse.json({ ok: true, nodo: n })
        }
        if (accion === 'transmitir') {
          const nodo = estado.nodos.find((n: any) => n.id === args.nodoId) || estado.nodos[0]
          const contrato = args.contrato || estado.contratos.at(-1)
          if (!contrato) return error('No existe contrato firmado; créelo primero en /api/nucleo/contratos')
          const r = await transmitir(nodo, contrato, args.payload || {}, { ...args, destino: args.destino || nodo.id, reintentos: 0 })
          const idx = estado.nodos.findIndex((n: any) => n.id === nodo.id)
          if (r.nodoActualizado) estado.nodos[idx] = r.nodoActualizado
          return NextResponse.json({ ok: r.estado === 'entregado', ...r })
        }
        if (accion === 'sincronizar') {
          const contrato = args.contrato || estado.contratos.at(-1)
          if (!contrato) return error('No existe contrato firmado')
          const r = await sincronizarNodos(estado.nodos, contrato, args.payload || {}, { ...args, reintentos: 0 })
          return NextResponse.json({ ok: r.entregados > 0, ...r })
        }
        return error(`Acción no soportada en federacion: ${accion}`)
      }

      case 'rdm-tos': {
        if (accion === 'acceso') return NextResponse.json(evaluarAcceso(args))
        if (accion === 'expediente') {
          const e = crearExpediente(args)
          estado.expedientes.push(e)
          return NextResponse.json({ ok: true, expediente: e })
        }
        if (accion === 'actualizar') {
          const e = estado.expedientes.find((x: any) => x.id === args.expedienteId) || estado.expedientes.at(-1)
          if (!e) return error('No existe expediente; créelo primero')
          const r = actualizarExpediente(e, { ...args, cambios: args.cambios || {} })
          if (r.ok) {
            const idx = estado.expedientes.findIndex((x: any) => x.id === e.id)
            estado.expedientes[idx] = r.expediente
          }
          return NextResponse.json(r)
        }
        if (accion === 'alerta') {
          const e = estado.expedientes.find((x: any) => x.id === args.expedienteId) || estado.expedientes.at(-1)
          if (!e) return error('No existe expediente')
          return NextResponse.json(emitirAlerta(e, args))
        }
        if (accion === 'economia') {
          const e = estado.expedientes.find((x: any) => x.id === args.expedienteId) || estado.expedientes.at(-1)
          if (!e) return error('No existe expediente')
          return NextResponse.json(registrarDinamicaEconomica(e, args))
        }
        return error(`Acción no soportada en rdm-tos: ${accion}`)
      }

      case 'isabella': {
        if (accion === 'aislar_prompt') return NextResponse.json(aislarPrompt(args))
        if (accion === 'invocar') {
          const r = await invocar({ ...args, secuencia: estado.latidos.length + 1 })
          if (r.ok) estado.latidos.push(r.registroAuditoria)
          return NextResponse.json(r)
        }
        if (accion === 'verificar_heartbeat') return NextResponse.json(verificarHeartbeat(args.registro || estado.latidos.at(-1), args.clave))
        return error(`Acción no soportada en isabella: ${accion}`)
      }

      case 'bookpi': {
        if (accion === 'validar_decision') return NextResponse.json(validarDecisionBPI(args.decision || {}))
        if (accion === 'registrar') {
          const r = registrarCausal(estado.grafo, args)
          if (r.ok) estado.grafo = r.grafo
          return NextResponse.json(r)
        }
        if (accion === 'integridad') return NextResponse.json(verificarIntegridad(estado.grafo))
        if (accion === 'version') {
          const decisiones = Array.isArray(args.decisiones) ? args.decisiones : []
          return NextResponse.json(exigirRegistroVersion(args.version, decisiones))
        }
        if (accion === 'postmortem') return NextResponse.json(verificarPostMortem(args.incidente || {}))
        if (accion === 'reiniciar') {
          estado.grafo = crearGrafo()
          return NextResponse.json({ ok: true, grafo: estado.grafo })
        }
        return error(`Acción no soportada en bookpi: ${accion}`)
      }

      case 'gobernanza': {
        if (accion === 'permiso') return NextResponse.json(estado.gobernanza.evaluar(args))
        if (accion === 'gates') return NextResponse.json(releaseGates(args))
        if (accion === 'crear_sdk') {
          estado.gobernanza = createPermitGovernance(args.configuracion || {})
          return NextResponse.json({ ok: true, exportacion: estado.gobernanza.exportacion, politicas: estado.gobernanza.politicas })
        }
        return error(`Acción no soportada en gobernanza: ${accion}`)
      }

      case 'topologia': {
        if (accion === 'ejecutar') {
          const r = await ejecutarCadenaCausal(args)
          estado.ejecuciones.push({ ts: new Date().toISOString(), ok: r.ok, huella: r.grafo?.huellaActual })
          return NextResponse.json(r)
        }
        return error(`Acción no soportada en topologia: ${accion}`)
      }

      case 'capacidades': {
        const tabla: Record<string, () => unknown> = {
          diagnostico: () => diagnosticarEntorno(),
          ejecutar: () => ejecutarCapacidad(args.id, Number(args.indice || 0)),
          reporte: () => redactarReporte(args),
          skill: () => evaluarSkillCandidato(args),
          aks: () => planificarAKS(args),
          grillado: () => preguntasGrillado(args.afirmacion || ''),
          orx: () => planAutoResearch(args),
          navegacion: () => planNavegacion(args),
          hf: () => adaptadorHF(args.operacion || 'version'),
          gh: () => adaptadorGH(args.operacion || 'version'),
          opencode: () => adaptadorOpenCode(args.operacion || 'version'),
          registrar: () => registrarCapacidad(args),
        }
        if (!tabla[accion]) return error(`Acción no soportada en capacidades: ${accion}. Disponibles: ${Object.keys(tabla).join(', ')}`)
        return NextResponse.json(tabla[accion]())
      }

      case 'adaptado':
        return NextResponse.json(await ejecutarAdaptado(accion, args))

      case 'estado': {
        if (accion === 'reiniciar') return NextResponse.json(reiniciarEstado())
        return NextResponse.json(instantanea())
      }

      case 'evidencia': {
        if (accion === 'evaluar_afirmacion') return NextResponse.json(evaluarAfirmacion(args.texto || ''))
        if (accion === 'declarar') return NextResponse.json(declararEvidencia(args))
        return error(`Acción no soportada en evidencia: ${accion}`)
      }

      default:
        return error(`Módulo desconocido: ${modulo}`, 404)
    }
  } catch (e) {
    return error(e instanceof Error ? e.message : String(e))
  }
}
