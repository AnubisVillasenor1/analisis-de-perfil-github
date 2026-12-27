import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'

function scrypt(
  password: string,
  salt: Uint8Array,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, keylen, options, (error, derivedKey) => {
      if (error) reject(error)
      else resolve(derivedKey)
    })
  })
}

const SCRYPT_N = 16384
const SCRYPT_R = 8
const SCRYPT_P = 1
const SCRYPT_MAXMEM = 64 * 1024 * 1024

export function sha256Hex(datos: string | Uint8Array): string {
  return createHash('sha256').update(datos).digest('hex')
}

/**
 * Serialización JSON con claves ordenadas, equivalente a
 * `json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False)`.
 * Es la forma canónica sobre la que se encadena el ledger.
 */
export function canonico(valor: unknown): string {
  if (valor === null || typeof valor !== 'object') {
    return JSON.stringify(valor) ?? 'null'
  }
  if (Array.isArray(valor)) {
    return `[${valor.map((v) => canonico(v)).join(',')}]`
  }
  const objeto = valor as Record<string, unknown>
  const claves = Object.keys(objeto)
    .filter((k) => objeto[k] !== undefined)
    .sort()
  return `{${claves.map((k) => `${JSON.stringify(k)}:${canonico(objeto[k])}`).join(',')}}`
}

/** Comparación en tiempo constante; se comparan los SHA-256 para no filtrar longitudes. */
export function compararConstante(a: string, b: string): boolean {
  const da = createHash('sha256').update(a).digest()
  const db = createHash('sha256').update(b).digest()
  return timingSafeEqual(da, db)
}

export async function hashearPassword(password: string): Promise<string> {
  const sal = randomBytes(16)
  const derivada = (await scrypt(password, sal, 32, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM,
  })) as Buffer
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${sal.toString('hex')}$${derivada.toString('hex')}`
}

export async function verificarPassword(password: string, almacenado: string): Promise<boolean> {
  const partes = almacenado.split('$')
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false
  const [, n, r, p, salHex, hashHex] = partes
  try {
    const derivada = (await scrypt(password, Buffer.from(salHex, 'hex'), Buffer.from(hashHex, 'hex').length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem: SCRYPT_MAXMEM,
    })) as Buffer
    const esperada = Buffer.from(hashHex, 'hex')
    return derivada.length === esperada.length && timingSafeEqual(derivada, esperada)
  } catch {
    return false
  }
}

/**
 * Hash señuelo con el mismo costo que uno real: se verifica contra él cuando la
 * cuenta no existe, para no revelar por tiempo qué usuarios están registrados.
 */
export const HASH_SENUELO = `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${'00'.repeat(16)}$${'00'.repeat(32)}`
