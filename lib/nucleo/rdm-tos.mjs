/**
 * RDM-TOS · Sistema Operativo Territorial (Spec B).
 * Expedientes estructurados, roles + contexto, conservación del contexto
 * territorial, versionado, retención, alertas y registros económicos locales.
 */
import { ahoraIso, huella, idTAMV } from './protocolo.mjs'

export const ROLES = Object.freeze(['territorio', 'operador', 'auditor', 'gobernanza'])

const MATRIZ = {
  'expedientes:leer': ['territorio', 'operador', 'auditor', 'gobernanza'],
  'expedientes:crear': ['territorio', 'operador', 'gobernanza'],
  'expedientes:actualizar': ['operador', 'gobernanza'],
  'alertas:emitir': ['operador', 'gobernanza'],
  'economia:registrar': ['territorio', 'operador'],
}

export function evaluarAcceso({ rol, contexto, accion, recurso }) {
  const permitidos = MATRIZ[accion]
  if (!permitidos) return { permitido: false, motivo: `Acción desconocida: ${accion}` }
  if (!ROLES.includes(rol) || !permitidos.includes(rol)) {
    return { permitido: false, motivo: `Rol «${rol || '(ausente)'}» sin permiso para ${accion}` }
  }
  if (accion !== 'expedientes:leer' && (!contexto || typeof contexto.territorio !== 'string')) {
    return { permitido: false, motivo: 'Se requiere contexto territorial explícito' }
  }
  if (contexto?.territorio && contexto.territorio !== recurso?.territorio && recurso?.territorio) {
    return { permitido: false, motivo: 'El contexto territorial no coincide con el recurso' }
  }
  return { permitido: true, motivo: `Acceso autorizado por rol y contexto (${rol})` }
}

export function crearExpediente({
  id = idTAMV('EXP'),
  titulo,
  territorio = 'Real del Monte',
  clasificacion = 'comunitario',
  contenido,
  autor,
  retencionDias = 365,
  contexto = {},
}) {
  if (!titulo || !contenido) throw new Error('Expediente requiere título y contenido')
  if (!autor) throw new Error('Todo expediente requiere autoría declarada')
  const base = {
    id,
    titulo,
    territorio,
    clasificacion,
    contenido,
    autor,
    version: 1,
    retencionDias,
    contextoTerritorial: { ...contexto, territorio, conservado: true },
    creado: ahoraIso(),
    actualizado: ahoraIso(),
    historial: [],
  }
  return { ...base, huella: huella(base) }
}

export function actualizarExpediente(expediente, { cambios, autor, rol, contexto }) {
  const acceso = evaluarAcceso({
    rol,
    contexto,
    accion: 'expedientes:actualizar',
    recurso: { territorio: expediente.territorio },
  })
  if (!acceso.permitido) return { ok: false, motivo: acceso.motivo, expediente }

  const entrada = {
    version: expediente.version + 1,
    cambios,
    autor,
    rol,
    contexto: { ...contexto, territorio: contexto.territorio },
    ts: ahoraIso(),
    huellaAnterior: expediente.huella,
  }
  const siguiente = {
    ...expediente,
    contenido: { ...expediente.contenido, ...cambios },
    version: entrada.version,
    actualizado: entrada.ts,
    historial: [...expediente.historial, entrada],
  }
  return {
    ok: true,
    motivo: acceso.motivo,
    expediente: { ...siguiente, huella: huella(siguiente) },
  }
}

export function emitirAlerta(expediente, { severidad = 'informativa', descripcion, autor, rol, contexto }) {
  const acceso = evaluarAcceso({
    rol,
    contexto,
    accion: 'alertas:emitir',
    recurso: { territorio: expediente.territorio },
  })
  if (!acceso.permitido) return { ok: false, motivo: acceso.motivo }
  if (!descripcion) return { ok: false, motivo: 'La alerta requiere descripción' }
  const alerta = {
    id: idTAMV('ALT'),
    expediente: expediente.id,
    territorio: expediente.territorio,
    severidad,
    descripcion,
    autor,
    ts: ahoraIso(),
    huella: huella({ expediente: expediente.huella, severidad, descripcion, autor }),
  }
  return { ok: true, alerta }
}

export function registrarDinamicaEconomica(expediente, { monto, moneda = 'MXN', sector, descripcion, autor, rol, contexto }) {
  const acceso = evaluarAcceso({
    rol,
    contexto,
    accion: 'economia:registrar',
    recurso: { territorio: expediente.territorio },
  })
  if (!acceso.permitido) return { ok: false, motivo: acceso.motivo }
  if (typeof monto !== 'number' || !Number.isFinite(monto)) return { ok: false, motivo: 'Monto numérico requerido' }
  const registro = {
    id: idTAMV('ECO'),
    expediente: expediente.id,
    territorio: expediente.territorio,
    monto,
    moneda,
    sector: sector || 'general',
    descripcion: descripcion || '',
    autor,
    ts: ahoraIso(),
    huella: huella({ expediente: expediente.huella, monto, moneda, sector, autor }),
  }
  return { ok: true, registro }
}
