import { randomUUID } from 'node:crypto'
import {
  abrirDb,
  ahoraSegundos,
  appendEvento,
  digestBytes,
  enTransaccion,
} from './core'
import { HttpError } from './errores'
import { BACKENDS_SONIC } from './registro'
import type { BackendSonic, CatalogoBackend } from './tipos'
import {
  enteroOpcional,
  numeroOpcional,
  objeto,
  texto,
  textoOpcional,
} from './validacion'

const MAX_WAV_BYTES = 3 * 1024 * 1024
const MAX_WAV_BASE64 = 6_000_000
const NOMBRE_WAV = /^[A-Za-z0-9][A-Za-z0-9._-]*\.wav$/i

export interface SolicitudGeneracion {
  prompt: string
  duration: number
  backend: BackendSonic
  model: string
  seed: number
  device: string
  steps: number
}

const catalogoPorId = new Map(BACKENDS_SONIC.map((b) => [b.id, b]))

export function listarBackends(): CatalogoBackend[] {
  return BACKENDS_SONIC
}

function esBackend(valor: string): valor is BackendSonic {
  return catalogoPorId.has(valor as BackendSonic)
}

/**
 * Mismas reglas que GenerationRequest.validate() del paquete Python.
 * seed se restringe a enteros seguros de JSON (2^53 - 1) en lugar de 2^63.
 */
export function validarSolicitud(crudo: Record<string, unknown>): SolicitudGeneracion {
  const prompt = texto(crudo, 'prompt', 0, 4000)
  if (prompt.trim() === '') throw new HttpError(422, 'prompt: no puede estar vacío')

  const duration = numeroOpcional(crudo, 'duration', 8)
  if (!Number.isFinite(duration) || duration <= 0 || duration > 300) {
    throw new HttpError(422, 'duration: debe ser mayor que 0 y hasta 300 segundos')
  }

  const backend = textoOpcional(crudo, 'backend', 'transformers', 1, 32)
  if (!esBackend(backend)) throw new HttpError(422, `backend: desconocido (${backend})`)

  const model = textoOpcional(crudo, 'model', '', 0, 200)
  const seed = enteroOpcional(crudo, 'seed', 42)
  if (seed < 0) throw new HttpError(422, 'seed: entero no negativo')

  const steps = enteroOpcional(crudo, 'steps', 50)
  if (steps < 1 || steps > 500) throw new HttpError(422, 'steps: entre 1 y 500')

  const device = textoOpcional(crudo, 'device', 'auto', 1, 32)

  const catalogo = catalogoPorId.get(backend) as CatalogoBackend
  if (duration > catalogo.duracionMaximaS) {
    throw new HttpError(422, `duration: ${backend} admite hasta ${catalogo.duracionMaximaS} s`)
  }

  return { prompt, duration, backend, model, seed, device, steps }
}

interface FilaSolicitud {
  id: string
  subject: string
  request: string
  backend: string
  status: string
  reason: string
  created: number
}

function aSolicitud(fila: FilaSolicitud) {
  return {
    id: fila.id,
    subject: fila.subject,
    request: JSON.parse(fila.request) as SolicitudGeneracion,
    backend: fila.backend,
    status: fila.status,
    reason: fila.reason,
    created: Number(fila.created),
  }
}

/**
 * Registra una solicitud de generación. Ningún backend puede ejecutarse en este
 * hub, así que la solicitud queda bloqueada con el motivo explícito: no se
 * fabrica audio ni se marca como completada.
 */
export function encolarSolicitud(datos: Record<string, unknown>) {
  const subject = texto(datos, 'subject', 1, 128)
  const peticion = validarSolicitud(objeto(datos, 'request'))
  const catalogo = catalogoPorId.get(peticion.backend) as CatalogoBackend

  const motivo =
    catalogo.estado === 'no_implementado'
      ? 'Magenta RealTime requiere una sesión de streaming dedicada; no hay adaptador offline.'
      : `El adaptador ${peticion.backend} requiere un runtime Python con torch y pesos del modelo; este hub (Node.js) no lo ejecuta.`

  const id = randomUUID()
  const created = ahoraSegundos()

  const audit_id = enTransaccion((db) => {
    db.prepare(
      'INSERT INTO sonic_jobs (id, subject, request, backend, status, reason, created) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).run(id, subject, JSON.stringify(peticion), peticion.backend, 'blocked', motivo, created)
    return appendEvento(db, 'sonic.job.blocked', {
      id,
      subject,
      backend: peticion.backend,
      estado: catalogo.estado,
    })
  })

  return {
    id,
    subject,
    request: peticion,
    backend: peticion.backend,
    status: 'blocked' as const,
    backend_estado: catalogo.estado,
    reason: motivo,
    audit_id,
    created,
  }
}

export function listarSolicitudes(limiteCrudo: number) {
  const limite = Math.max(1, Math.min(Number.isFinite(limiteCrudo) ? Math.trunc(limiteCrudo) : 50, 200))
  const filas = abrirDb()
    .prepare('SELECT * FROM sonic_jobs ORDER BY created DESC LIMIT ?')
    .all(limite) as unknown as FilaSolicitud[]
  return filas.map(aSolicitud)
}

export function obtenerSolicitud(id: string) {
  const fila = abrirDb().prepare('SELECT * FROM sonic_jobs WHERE id = ?').get(id) as
    | unknown
    | undefined
  if (!fila) throw new HttpError(404, 'Solicitud no encontrada')
  return aSolicitud(fila as FilaSolicitud)
}

/* ---------- Contrato WAV (porte de save_audio) ---------- */

export function decodificarWav(buffer: Buffer): { sampleRate: number; canales: Float32Array[] } {
  if (
    buffer.length < 12 ||
    buffer.toString('ascii', 0, 4) !== 'RIFF' ||
    buffer.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    throw new HttpError(422, 'wav: cabecera RIFF/WAVE inválida')
  }

  let offset = 12
  let fmt: { formato: number; canales: number; sampleRate: number; bits: number } | null = null
  let datos: Buffer | null = null

  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4)
    const tamano = buffer.readUInt32LE(offset + 4)
    const inicio = offset + 8
    const fin = Math.min(buffer.length, inicio + tamano)

    if (id === 'fmt ') {
      if (fin - inicio < 16) throw new HttpError(422, 'wav: bloque fmt incompleto')
      let formato = buffer.readUInt16LE(inicio)
      const canales = buffer.readUInt16LE(inicio + 2)
      const sampleRate = buffer.readUInt32LE(inicio + 4)
      const bits = buffer.readUInt16LE(inicio + 14)
      if (formato === 0xfffe && fin - inicio >= 26) {
        formato = buffer.readUInt16LE(inicio + 24)
      }
      fmt = { formato, canales, sampleRate, bits }
    } else if (id === 'data') {
      datos = buffer.subarray(inicio, fin)
    }

    offset = inicio + tamano + (tamano % 2)
  }

  if (!fmt) throw new HttpError(422, 'wav: falta el bloque fmt')
  if (!datos) throw new HttpError(422, 'wav: falta el bloque data')

  const { formato, canales, sampleRate, bits } = fmt
  if (canales < 1 || canales > 8) throw new HttpError(422, 'wav: canales no soportados (1–8)')
  if (!Number.isInteger(sampleRate) || sampleRate <= 0 || sampleRate > 384000) {
    throw new HttpError(422, 'wav: frecuencia de muestreo inválida')
  }

  const esPcm16 = formato === 1 && bits === 16
  const esFloat32 = formato === 3 && bits === 32
  if (!esPcm16 && !esFloat32) {
    throw new HttpError(422, 'wav: sólo se admite PCM 16 bits o float32; la salida siempre es PCM 16')
  }

  const bytesMuestra = bits / 8
  const marco = canales * bytesMuestra
  const marcos = Math.floor(datos.length / marco)
  if (marcos === 0) throw new HttpError(422, 'wav: sin muestras')

  const salida = Array.from({ length: canales }, () => new Float32Array(marcos))
  for (let i = 0; i < marcos; i++) {
    for (let c = 0; c < canales; c++) {
      const p = i * marco + c * bytesMuestra
      salida[c][i] = esPcm16 ? datos.readInt16LE(p) / 32768 : datos.readFloatLE(p)
    }
  }

  return { sampleRate, canales: salida }
}

export function procesarAudio(canales: Float32Array[], sampleRate: number, duration: number) {
  if (!Number.isInteger(sampleRate) || sampleRate <= 0) {
    throw new HttpError(422, 'sample_rate inválida')
  }
  if (canales.length === 0 || canales.some((c) => c.length === 0)) {
    throw new HttpError(422, 'audio: no puede estar vacío')
  }
  for (const canal of canales) {
    for (let i = 0; i < canal.length; i++) {
      if (!Number.isFinite(canal[i])) throw new HttpError(422, 'audio: contiene muestras no finitas')
    }
  }

  const marcosDisponibles = Math.min(...canales.map((c) => c.length))
  const marcos = Math.min(marcosDisponibles, Math.max(1, Math.round(duration * sampleRate)))
  const recortado = canales.map((c) => c.subarray(0, marcos))

  let pico = 0
  for (const canal of recortado) {
    for (let i = 0; i < canal.length; i++) pico = Math.max(pico, Math.abs(canal[i]))
  }
  const factor = pico > 1 ? 1 / pico : 1
  const normalizado = recortado.map((canal) => {
    const salida = new Float32Array(canal.length)
    for (let i = 0; i < canal.length; i++) salida[i] = canal[i] * factor
    return salida
  })

  return {
    canales: normalizado,
    frames: marcos,
    picoOriginal: pico,
    normalizado: factor !== 1,
  }
}

export function codificarWavPcm16(canales: Float32Array[], sampleRate: number): Buffer {
  const nCanales = canales.length
  const frames = canales[0]?.length ?? 0
  const bytesDatos = frames * nCanales * 2
  const buf = Buffer.alloc(44 + bytesDatos)

  buf.write('RIFF', 0, 'ascii')
  buf.writeUInt32LE(36 + bytesDatos, 4)
  buf.write('WAVE', 8, 'ascii')
  buf.write('fmt ', 12, 'ascii')
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(nCanales, 22)
  buf.writeUInt32LE(sampleRate, 24)
  buf.writeUInt32LE(sampleRate * nCanales * 2, 28)
  buf.writeUInt16LE(nCanales * 2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36, 'ascii')
  buf.writeUInt32LE(bytesDatos, 40)

  let p = 44
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < nCanales; c++) {
      const v = Math.max(-1, Math.min(1, canales[c][i]))
      buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), p)
      p += 2
    }
  }
  return buf
}

function decodificarBase64(valor: string): Buffer {
  const limpio = valor.replace(/\s+/g, '')
  if (limpio.length === 0 || limpio.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(limpio)) {
    throw new HttpError(422, 'wav_base64: se esperaba base64 estándar con relleno')
  }
  return Buffer.from(limpio, 'base64')
}

export function ingestarActivo(datos: Record<string, unknown>) {
  const subject = texto(datos, 'subject', 1, 128)
  const filename = texto(datos, 'filename', 1, 120)
  if (!NOMBRE_WAV.test(filename)) {
    throw new HttpError(422, 'filename: nombre simple terminado en .wav (sin rutas)')
  }
  const wavBase64 = texto(datos, 'wav_base64', 1, MAX_WAV_BASE64)
  const peticion = validarSolicitud(objeto(datos, 'request'))

  const entrada = decodificarBase64(wavBase64)
  if (entrada.length > MAX_WAV_BYTES) {
    throw new HttpError(413, 'wav: excede el límite de 3 MB')
  }

  const decodificado = decodificarWav(entrada)
  const procesado = procesarAudio(decodificado.canales, decodificado.sampleRate, peticion.duration)
  const wav = codificarWavPcm16(procesado.canales, decodificado.sampleRate)
  const sha256 = digestBytes(wav)

  const metadata = {
    request: peticion,
    timestamp_utc: new Date().toISOString(),
    sha256,
    sample_rate: decodificado.sampleRate,
    samples: procesado.frames,
    channels: procesado.canales.length,
    source: 'ingest' as const,
    model_license_review_required: true,
    normalized: procesado.normalizado,
    input_sha256: digestBytes(entrada),
  }

  const id = randomUUID()
  const created = ahoraSegundos()

  const audit_id = enTransaccion((db) => {
    db.prepare(
      `INSERT INTO sonic_assets
        (id, subject, filename, request, sample_rate, samples, channels, sha256, metadata, wav, created)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      subject,
      filename,
      JSON.stringify(peticion),
      decodificado.sampleRate,
      procesado.frames,
      procesado.canales.length,
      sha256,
      JSON.stringify(metadata),
      wav,
      created,
    )
    return appendEvento(db, 'sonic.asset.ingested', { id, subject, filename, sha256 })
  })

  return {
    id,
    subject,
    filename,
    ...metadata,
    metadata,
    audit_id,
    audio_url: `/api/tamv/v1/sonic/assets/${id}?formato=wav`,
    created,
  }
}

interface FilaActivo {
  id: string
  subject: string
  filename: string
  request: string
  sample_rate: number
  samples: number
  channels: number
  sha256: string
  metadata: string
  created: number
}

export function listarActivos(limiteCrudo: number) {
  const limite = Math.max(1, Math.min(Number.isFinite(limiteCrudo) ? Math.trunc(limiteCrudo) : 50, 200))
  const filas = abrirDb()
    .prepare(
      'SELECT id, subject, filename, request, sample_rate, samples, channels, sha256, metadata, created FROM sonic_assets ORDER BY created DESC LIMIT ?',
    )
    .all(limite) as unknown as FilaActivo[]
  return filas.map((fila) => ({
    id: fila.id,
    subject: fila.subject,
    filename: fila.filename,
    request: JSON.parse(fila.request) as SolicitudGeneracion,
    sample_rate: Number(fila.sample_rate),
    samples: Number(fila.samples),
    channels: Number(fila.channels),
    sha256: fila.sha256,
    metadata: JSON.parse(fila.metadata) as Record<string, unknown>,
    created: Number(fila.created),
    audio_url: `/api/tamv/v1/sonic/assets/${fila.id}?formato=wav`,
  }))
}

export function obtenerActivo(id: string) {
  const fila = abrirDb()
    .prepare(
      'SELECT id, subject, filename, request, sample_rate, samples, channels, sha256, metadata, created FROM sonic_assets WHERE id = ?',
    )
    .get(id) as unknown as FilaActivo | undefined
  if (!fila) throw new HttpError(404, 'Activo no encontrado')
  return {
    id: fila.id,
    subject: fila.subject,
    filename: fila.filename,
    request: JSON.parse(fila.request) as SolicitudGeneracion,
    sample_rate: Number(fila.sample_rate),
    samples: Number(fila.samples),
    channels: Number(fila.channels),
    sha256: fila.sha256,
    metadata: JSON.parse(fila.metadata) as Record<string, unknown>,
    created: Number(fila.created),
    audio_url: `/api/tamv/v1/sonic/assets/${fila.id}?formato=wav`,
  }
}

export function leerWavActivo(id: string): { wav: Buffer; filename: string; sha256: string } {
  const fila = abrirDb()
    .prepare('SELECT filename, sha256, wav FROM sonic_assets WHERE id = ?')
    .get(id) as unknown as { filename: string; sha256: string; wav: Uint8Array } | undefined
  if (!fila) throw new HttpError(404, 'Activo no encontrado')
  return { wav: Buffer.from(fila.wav), filename: fila.filename, sha256: fila.sha256 }
}
