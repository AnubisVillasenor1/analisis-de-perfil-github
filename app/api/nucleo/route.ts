import { NextResponse } from 'next/server'
import { AVISO_EVIDENCIA, CONTRATO_EVIDENCIA, NO_CONSTA, TITULARIDAD } from '@/lib/nucleo/evidencia.mjs'
import { instantanea } from '@/lib/nucleo/estado.mjs'
import { TOPOLOGIA } from '@/lib/nucleo/topologia.mjs'
import { COMPONENTES } from '@/lib/nucleo/capacidades.mjs'
import { ADAPTADOS, manifiesto } from '@/lib/nucleo/corpus-adaptado.mjs'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    nucleo: 'TAMV · módulos funcionales ejecutables del hub',
    titularidad: TITULARIDAD,
    contratoEvidencia: CONTRATO_EVIDENCIA,
    noConsta: NO_CONSTA,
    aviso: AVISO_EVIDENCIA,
    topologiaCausal: TOPOLOGIA,
    modulos: [
      { id: 'contratos', spec: 'A · MD-X4', functions: ['crear', 'validar', 'soberania', 'compatibilidad'] },
      { id: 'federacion', spec: 'A · MD-X4', functions: ['nodo', 'transmitir', 'sincronizar'] },
      { id: 'rdm-tos', spec: 'B · RDM-TOS', functions: ['acceso', 'expediente', 'actualizar', 'alerta', 'economia'] },
      { id: 'isabella', spec: 'C · ISA-API', functions: ['aislar_prompt', 'invocar', 'verificar_heartbeat'] },
      { id: 'bookpi', spec: 'D · MSR/BookPI', functions: ['validar_decision', 'registrar', 'integridad', 'version', 'postmortem', 'reiniciar'] },
      { id: 'gobernanza', spec: 'E/F · SDK + Gates', functions: ['permiso', 'gates', 'crear_sdk'] },
      { id: 'topologia', spec: 'Cadena causal', functions: ['ejecutar'] },
      { id: 'capacidades', spec: 'Tools y skills', functions: COMPONENTES.map((c) => c.id) },
      { id: 'estado', spec: 'Memoria efímera', functions: ['instantanea', 'reiniciar'] },
      { id: 'evidencia', spec: 'Rule of evidence', functions: ['evaluar_afirmacion', 'declarar'] },
      { id: 'adaptado', spec: `Corpus local funcional (${manifiesto().total} archivos)`, functions: ADAPTADOS.map((a) => a.id) },
    ],
    estadoActual: instantanea(),
    uso: 'GET /api/nucleo/[modulo] para consultar; POST /api/nucleo/[modulo] con { "accion": "..." } para ejecutar.',
  })
}
